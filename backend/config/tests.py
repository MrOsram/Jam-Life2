from unittest.mock import patch

from django.http import HttpResponse
from django.test import RequestFactory, TestCase, override_settings

from config.health import LiveView, ReadyView, cache_status
from config.middleware import CacheHeadersMiddleware

LOCMEM_CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "jam-health-test",
    }
}
REDIS_CACHES = {
    "default": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": "redis://127.0.0.1:6399/0",
        "OPTIONS": {"CLIENT_CLASS": "django_redis.client.DefaultClient"},
    }
}


class HealthEndpointTests(TestCase):
    def test_liveness_returns_ok(self):
        response = self.client.get("/api/health/live/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "live"})

    def test_readiness_returns_ok_when_dependencies_are_available(self):
        response = self.client.get("/api/health/ready/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ready")

    def test_health_checks_bypass_api_throttles(self):
        self.assertEqual(LiveView.throttle_classes, [])
        self.assertEqual(ReadyView.throttle_classes, [])

    def test_repeated_health_checks_are_not_rate_limited(self):
        for _ in range(150):
            response = self.client.get("/api/health/ready/")
            self.assertEqual(response.status_code, 200)


class CacheHeadersMiddlewareTests(TestCase):
    def _response(self, path, initial=None):
        def view(_request):
            response = HttpResponse("ok")
            if initial:
                response["Cache-Control"] = initial
            return response

        middleware = CacheHeadersMiddleware(view)
        return middleware(RequestFactory().get(path))

    def test_api_responses_are_never_cacheable(self):
        response = self._response("/api/subscriptions/products/")
        self.assertEqual(response["Cache-Control"], "no-store")

    def test_api_cache_header_overrides_a_permissive_upstream_value(self):
        response = self._response("/api/auth/me/", initial="public, max-age=600")
        self.assertEqual(response["Cache-Control"], "no-store")

    def test_public_media_is_cacheable_for_one_day(self):
        response = self._response("/media/logos/shop.png")
        self.assertEqual(response["Cache-Control"], "public, max-age=86400")

    def test_public_media_keeps_an_existing_cache_header(self):
        response = self._response("/media/logos/shop.png", initial="public, max-age=60")
        self.assertEqual(response["Cache-Control"], "public, max-age=60")

    def test_non_api_pages_are_not_modified(self):
        response = self._response("/login/")
        self.assertNotIn("Cache-Control", response)


class CacheStatusTests(TestCase):
    def test_locmem_is_accepted_only_as_the_local_debug_fallback(self):
        with override_settings(
            DEBUG=True, REDIS_URL="", CACHE_REQUIRE_REDIS=False, CACHES=LOCMEM_CACHES
        ):
            self.assertEqual(cache_status(), "ok")

    def test_locmem_is_rejected_outside_the_local_fallback(self):
        with override_settings(
            DEBUG=False, REDIS_URL="", CACHE_REQUIRE_REDIS=True, CACHES=LOCMEM_CACHES
        ):
            self.assertEqual(cache_status(), "unavailable")

    def test_redis_backend_without_redis_url_is_rejected(self):
        with override_settings(DEBUG=False, REDIS_URL="", CACHES=REDIS_CACHES):
            with patch("config.health.cache") as fake_cache:
                self.assertEqual(cache_status(), "unavailable")
                fake_cache.set.assert_not_called()

    def test_redis_backend_with_readback_is_accepted(self):
        with override_settings(
            DEBUG=False,
            REDIS_URL="redis://127.0.0.1:6399/0",
            CACHES=REDIS_CACHES,
        ):
            with patch("config.health.cache") as fake_cache:
                fake_cache.get.return_value = "ok"
                self.assertEqual(cache_status(), "ok")
                fake_cache.set.assert_called_once()

    def test_redis_backend_connection_failure_is_rejected(self):
        with override_settings(
            DEBUG=False,
            REDIS_URL="redis://127.0.0.1:6399/0",
            CACHES=REDIS_CACHES,
        ):
            with patch("config.health.cache") as fake_cache:
                fake_cache.set.side_effect = ConnectionError("redis unreachable")
                self.assertEqual(cache_status(), "unavailable")

    def test_readiness_reports_locmem_fallback_as_unavailable_in_staging(self):
        with override_settings(
            DEBUG=False, REDIS_URL="", CACHE_REQUIRE_REDIS=True, CACHES=LOCMEM_CACHES
        ):
            response = self.client.get("/api/health/ready/")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["status"], "not_ready")
        self.assertEqual(response.json()["checks"]["database"], "ok")
        self.assertEqual(response.json()["checks"]["cache"], "unavailable")
        self.assertEqual(set(response.json()["checks"]), {"database", "cache"})
