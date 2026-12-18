# JAM Batch 1.1: Staging Documentation & Configuration Corrections Report

## 1. Initial Repository State and Git Status

- Branch: main
- HEAD: fdb1add
- 6 files modified (uncommitted)
- 2 untracked directories/files

### Modified files
| File | Changes |
|---|---|
| .env.example | +14 lines (media storage/S3 variables) |
| backend/Dockerfile | Gunicorn-only CMD, no auto-migrations |
| backend/config/settings.py | Functional S3 storage config |
| backend/requirements.lock.txt | Added boto3, django-storages |
| backend/requirements.txt | Added django-storages[boto3] |
| backend/test_settings.py | Added STORAGES setting |

### Untracked
- JAM_FREE_STAGING_DEPLOYMENT_ASSESSMENT.md
- docs/deployment/ (STAGING_PREPARATION.md, STAGING_OPERATIONS.md)

No commits, pushes, or external connections have been made.


## 5. Canonical Object Storage Environment-Variable Table

| Variable | Required (S3 mode) | Purpose |
|---|---|---|
| DEFAULT_FILE_STORAGE_BACKEND | Yes | Switch: django.core.files.storage.FileSystemStorage (default) or storages.backends.s3boto3.S3Boto3Storage |
| AWS_STORAGE_BUCKET_NAME | Yes | S3 bucket name |
| AWS_ACCESS_KEY_ID | Yes | S3 access key ID |
| AWS_SECRET_ACCESS_KEY | Yes | S3 secret access key |
| AWS_S3_ENDPOINT_URL | No | Custom S3-compatible endpoint URL (e.g., for non-AWS providers) |
| AWS_S3_REGION_NAME | No | S3 region |
| AWS_S3_CUSTOM_DOMAIN | No | Custom domain for media URLs (optional) |
| AWS_DEFAULT_ACL | No | Default ACL for uploaded objects (optional) |

### Filesystem mode (default)
- DEFAULT_FILE_STORAGE_BACKEND = django.core.files.storage.FileSystemStorage
- No S3 credentials required
- Django standard FileSystemStorage used
- Local uploads work exactly as before

### S3-compatible mode
- DEFAULT_FILE_STORAGE_BACKEND = storages.backends.s3boto3.S3Boto3Storage
- All three required: AWS_STORAGE_BUCKET_NAME, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
- If any missing, application fails to start with ImproperlyConfigured
- django-storages uses boto3-backed S3 storage
- media-proxy API route continues to work (MEDIA_URL stays /media/)


## 6. Local Compose vs. Render Staging Command Distinction

| Operation | Local Docker Compose | Render Staging |
|---|---|---|
| Migrations | docker compose exec backend python manage.py migrate --noinput | Render dashboard Run console: python manage.py migrate --noinput (one-off) |
| Collectstatic | docker compose exec backend python manage.py collectstatic --noinput | Built at Docker image build time; or one-off command in Render dashboard |
| Admin promotion | docker compose exec backend python manage.py make_admin --phone +989xxxxxxxxx | Render one-off execution: python manage.py make_admin --phone +989xxxxxxxxx |
| Logs | docker compose logs backend | Render dashboard Logs tab or render logs CLI |
| Restart | docker compose restart backend | Render dashboard Restart or Redeploy |
| Health check | curl http://localhost:8000/api/health/ready/ | curl https://<service>.onrender.com/api/health/ready/ |
| PostgreSQL check | docker compose exec backend python manage.py shell -c "..." | Render one-off: python manage.py shell -c "..." |
| Redis check | docker compose exec backend python manage.py shell -c "..." | Render one-off: python manage.py shell -c "..." |
| S3 config check | docker compose exec backend python manage.py shell -c "..." | Render one-off: python manage.py shell -c "..." |

### Render migration requirements
- Run once after first deploy
- Single instance at a time
- Verify with python manage.py show_migrations before and after
- Dockerfile no longer runs migrations automatically


## 7. PostgreSQL and Redis Verification Procedures

### PostgreSQL - Application-level check
Uses Django's configured database connection. Executes harmless SELECT 1.
Does not print credentials, connection URL, or stack traces.

```bash
# Local Docker Compose
docker compose exec backend python manage.py shell -c "
from django.db import connection
with connection.cursor() as cursor:
    cursor.execute('SELECT 1')
    print('PostgreSQL OK:', cursor.fetchone()[0])
"

# Render Staging - one-off web service execution
python manage.py shell -c "
from django.db import connection
with connection.cursor() as cursor:
    cursor.execute('SELECT 1')
    print('PostgreSQL OK:', cursor.fetchone()[0])
"
```

Expected output: PostgreSQL OK: 1

### Redis - Application-level check
Uses Django's configured cache backend (Redis or LocMemCache).
Does not print the Redis URL or credentials.

```bash
# Local Docker Compose
docker compose exec backend python manage.py shell -c "
from django.core.cache import cache
cache.set('jam-redis-check', 'ok', timeout=5)
print('Cache OK:', cache.get('jam-redis-check'))
"

# Render Staging - one-off web service execution
python manage.py shell -c "
from django.core.cache import cache
cache.set('jam-redis-check', 'ok', timeout=5)
print('Cache OK:', cache.get('jam-redis-check'))
"
```

Expected output: Cache OK: ok

### Distinguishing Redis states
| State | CACHES backend | cache.set/get result | Meaning |
|-------|----------------|----------------------|---------|
| Upstash Redis connected | django_redis.cache.RedisCache | ok | External Redis is reachable |
| Upstash Redis unreachable | django_redis.cache.RedisCache | None or exception | Redis is down; cache unavailable |
| No REDIS_URL set | django.core.cache.backends.locmem.LocMemCache | ok | Local in-memory fallback - NOT external Redis |

A successful cache.set/get with LocMemCache does NOT prove Upstash Redis connectivity.

### Health endpoint
GET /api/health/ready/ already performs both checks. Returns:
{"status": "ready", "checks": {"database": "ok", "cache": "ok"}}
or not_ready with status 503 if either check fails. Safe to call repeatedly.

### Local-only Redis check (Compose only)
docker compose exec redis redis-cli ping
This only verifies the local Compose Redis container, NOT the application configured Upstash connection.


## 8. S3 Configuration-Only and Integration Verification Procedures

### A. Configuration-only verification (no external credentials required)
Verifies S3 storage backend is selected and initializes correctly. No network request.

```bash
# Local Docker Compose
docker compose exec backend python manage.py shell -c "
from django.conf import settings
print('Storage backend:', settings.STORAGES.get('default', {}).get('BACKEND', 'not configured'))
print('Bucket:', settings.S3_BUCKET_NAME or '(not set)')
print('Endpoint:', settings.S3_AWS_ENDPOINT_URL or '(not set)')
print('Region:', settings.S3_AWS_REGION_NAME or '(not set)')
print('S3 access key set:', bool(settings.S3_AWS_ACCESS_KEY_ID))
print('S3 secret key set:', bool(settings.S3_AWS_SECRET_ACCESS_KEY))
"
```

Expected output (filesystem mode):
Storage backend: django.core.files.storage.FileSystemStorage
Bucket: (not set)
Endpoint: (not set)
Region: (not set)
S3 access key set: False
S3 secret key set: False

Expected output (S3 mode with credentials):
Storage backend: storages.backends.s3boto3.S3Boto3Storage
Bucket: <bucket-name>
Endpoint: <endpoint-url>
Region: <region-name>
S3 access key set: True
S3 secret key set: True

If DEFAULT_FILE_STORAGE_BACKEND points to a non-filesystem backend but
AWS_STORAGE_BUCKET_NAME, AWS_ACCESS_KEY_ID, or AWS_SECRET_ACCESS_KEY is missing,
the application fails to start with ImproperlyConfigured.

### B. S3 integration verification (DEFERRED - requires owner authorization)
Must be executed only after owner has provisioned the bucket and explicitly
authorized credential configuration. Makes real API calls to external storage.

Procedure verifies:
1. Authentication to the configured S3-compatible endpoint
2. Uploading a small temporary test object
3. Confirming that the object exists
4. Reading the object back and verifying contents
5. Deleting only that exact temporary test object
6. Confirming the temporary object is no longer present

```bash
# Run only after owner authorization and bucket provisioning.
# Credentials are read from environment variables - never hardcode them.
python manage.py shell -c "
import os, uuid
from django.conf import settings
from django.core.files.storage import default_storage

test_key = f'jam-staging-verify/{uuid.uuid4().hex}.txt'
test_content = b'JAM staging verification - safe to delete'

# 1. Upload
default_storage.save(test_key, test_content)

# 2. Confirm exists
assert default_storage.exists(test_key), 'Object not found after upload'

# 3. Read back
with default_storage.open(test_key, 'rb') as f:
    data = f.read()
assert data == test_content, 'Content mismatch'

# 4. Delete
default_storage.delete(test_key)

# 5. Confirm deleted
assert not default_storage.exists(test_key), 'Object still exists after delete'

print('S3 integration verification PASSED')
"
```

Safety requirements:
- Credentials read from environment variables or Django configured storage backend
- Never place credentials in command arguments, documentation, logs, or source code
- Never print secret values
- Use unique, clearly namespaced temporary key (e.g., jam-staging-verify/)
- Never overwrite or delete user media
- Use actual configured storage backend (default_storage)
- This procedure must NOT be run in this task

### Distinguishing verification levels
| Check | Proves |
|-------|--------|
| Configuration-only (A) | Backend selected, settings present, no network |
| S3 integration (C) | Upload, read, delete via configured backend |
| Media proxy (D) | Frontend to backend to media URL delivery |

Do not assume that a successful list_objects call proves upload, retrieval,
or media delivery. Each level must be verified independently.


## 9. Tests Executed and Exact Results

### Django system checks
$ cd backend && DJANGO_DEBUG=false DJANGO_SECRET_KEY='test-secret-key-not-real' OTPY_API_KEY='test-otpy-key' python3 manage.py check --settings=config.test_settings
System check identified no issues (0 silenced).

### Backend test suite
$ DJANGO_DEBUG=false DJANGO_SECRET_KEY='test-secret-key-not-real' OTPY_API_KEY='test-otpy-key' TEST_DB_NAME=':memory:' python3 manage.py test --settings=config.test_settings --verbosity=0
Ran 230 tests in 0.680s
OK (skipped=17)

### S3 configuration verification - filesystem mode (no credentials)
$ DJANGO_DEBUG=false DJANGO_SECRET_KEY='test-secret-key-not-real' OTPY_API_KEY='test-otpy-key' python3 manage.py shell -c "..."
Storage backend: django.core.files.storage.FileSystemStorage
Bucket: (not set)
Endpoint: (not set)
Region: (not set)
S3 access key set: False
S3 secret key set: False

### S3 configuration verification - S3 mode with credentials
$ DJANGO_DEBUG=false DJANGO_SECRET_KEY='test-secret-key-not-real' OTPY_API_KEY='test-otpy-key' AWS_STORAGE_BUCKET_NAME='test-bucket' AWS_ACCESS_KEY_ID='test-key' AWS_SECRET_ACCESS_KEY='test-secret' python3 manage.py shell -c "..."
Storage backend: storages.backends.s3boto3.S3Boto3Storage
Bucket: test-bucket
Endpoint: (not set)
Region: (not set)
S3 access key set: True
S3 secret key set: True

### S3 mode fails closed when credentials missing
$ DJANGO_DEBUG=false DJANGO_SECRET_KEY='test-secret-key-not-real' OTPY_API_KEY='test-otpy-key' DEFAULT_FILE_STORAGE_BACKEND='storages.backends.s3boto3.S3Boto3Storage' python3 manage.py shell -c "..."
OK - S3 mode fails closed when credentials missing: ImproperlyConfigured

### S3 mode works with DEFAULT_FILE_STORAGE_BACKEND explicitly set
$ DJANGO_DEBUG=false DJANGO_SECRET_KEY='test-secret-key-not-real' OTPY_API_KEY='test-otpy-key' DEFAULT_FILE_STORAGE_BACKEND='storages.backends.s3boto3.S3Boto3Storage' AWS_STORAGE_BUCKET_NAME='test-bucket' AWS_ACCESS_KEY_ID='test-key' AWS_SECRET_ACCESS_KEY='test-secret' python3 manage.py shell -c "..."
Storage backend: storages.backends.s3boto3.S3Boto3Storage
Bucket: test-bucket
Endpoint: (not set)
Region: (not set)
S3 access key set: True
S3 secret key set: True

### Documentation consistency review
- Environment-variable names match implementation across all files
- Commands match the deployment environment they describe
- Local Compose instructions clearly labeled as local-only
- Staging instructions do not depend on local Docker Compose service
- Admin creation/promotion wording consistent
- PostgreSQL and Redis checks are independent and meaningful
- S3 configuration and integration checks clearly separated
- Telegram remains disabled
- ZarinPal remains unconfigured
- No production-readiness claim introduced
- No external infrastructure assumed to exist


## 10. Tests Deferred Due to Missing Credentials or External Infrastructure

| Test | Reason deferred |
|---|---|
| S3 integration verification (upload/read/delete) | Requires provisioned S3 bucket and authorized credentials |
| PostgreSQL connectivity against Neon | Requires Neon project and authorized credentials |
| Redis connectivity against Upstash | Requires Upstash Redis instance and authorized credentials |
| Media proxy verification against Render | Requires deployed Render services |
| Telegram bot startup | Requires TELEGRAM_BOT_TOKEN; intentionally not started |
| ZarinPal payment flow | Requires ZarinPal merchant credentials; intentionally not configured |
| Real OTP verification | Requires OTPy API key with real provider |

## 11. Confirmation: No External Services Were Created or Contacted

- No Render, Neon, Upstash, or S3 resources were created
- No external database, Redis instance, or storage bucket was contacted
- No credentials were entered, generated, or requested
- No real uploads, payments, OTP requests, or Telegram operations were performed
- The Telegram bot was not started
- No webhook registrations were created

## 12. Confirmation: No Migrations, Commits, Pushes, or Deployments Occurred

- No Django migrations were created (git diff shows no new migration files)
- No commits were made (git status shows all changes as uncommitted)
- No pushes were performed
- No tags or releases were created
- No deployments were executed
- No external infrastructure was provisioned

## 13. Remaining Blockers and Recommendations for Batch 2

### Blockers requiring owner action before Batch 2
1. Owner must provision Render free web services (frontend + backend)
2. Owner must provision Neon PostgreSQL free project
3. Owner must provision Upstash Redis free database
4. Owner must provision S3-compatible Object Storage bucket
5. Owner must configure environment variables with real credentials on each platform
6. Owner must authorize running migrations against the Staging database
7. Owner must authorize S3 integration verification procedure

### Recommendations for Batch 2
- Run migrations via Render one-off execution before first deploy
- Verify PostgreSQL connectivity using the documented application-level check
- Verify Redis connectivity using the documented application-level check
- Run S3 configuration-only verification before integration testing
- Run S3 integration verification only after explicit owner authorization
- Verify health endpoint GET /api/health/ready/ returns ready status
- Keep Telegram bot disabled
- Keep ZarinPal unconfigured
