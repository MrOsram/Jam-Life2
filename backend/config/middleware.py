class CacheHeadersMiddleware:
    """Keep API responses out of caches and allow public media to be cached.

    The frontend proxies `/api/*` (and `/api/media-proxy/*` -> `/media/*`) as a
    rewrite, so response caching must be decided here rather than in a proxy
    handler. Private business/order/auth payloads are never cacheable.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        path = request.path_info
        if path.startswith("/api/"):
            response["Cache-Control"] = "no-store"
        elif path.startswith("/media/") and "Cache-Control" not in response:
            response["Cache-Control"] = "public, max-age=86400"
        return response
