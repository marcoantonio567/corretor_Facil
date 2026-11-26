"""Configurações do Corretor Fácil.

Tudo que muda entre o computador e o servidor vem de variáveis de ambiente
(veja .env.example). Sem nada configurado, roda em modo de desenvolvimento
com SQLite.
"""
import os
from pathlib import Path

import dj_database_url

BASE_DIR = Path(__file__).resolve().parent.parent


def env_bool(name, default=False):
    return os.environ.get(name, str(default)).strip().lower() in ("1", "true", "sim", "yes")


def env_list(name, default=""):
    return [x.strip() for x in os.environ.get(name, default).split(",") if x.strip()]


# Carrega um arquivo .env simples, se existir (CHAVE=valor por linha).
_env_file = BASE_DIR / ".env"
if _env_file.exists():
    for _line in _env_file.read_text(encoding="utf-8").splitlines():
        _line = _line.strip()
        if _line and not _line.startswith("#") and "=" in _line:
            _k, _v = _line.split("=", 1)
            os.environ.setdefault(_k.strip(), _v.strip())

DEBUG = env_bool("DJANGO_DEBUG", True)
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "")
if not SECRET_KEY:
    if not DEBUG:
        raise RuntimeError("Defina DJANGO_SECRET_KEY em produção.")
    SECRET_KEY = "dev-inseguro-troque-em-producao"

ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1,[::1]")
CSRF_TRUSTED_ORIGINS = env_list("DJANGO_CSRF_TRUSTED_ORIGINS")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "imoveis",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    *([] if DEBUG else ["whitenoise.middleware.WhiteNoiseMiddleware"]),
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# Banco: DATABASE_URL (ex.: postgres://usuario:senha@host:5432/corretor) ou SQLite local.
# Na Vercel cada requisição pode cair numa máquina nova: não reaproveita conexão
# (use a URL do "pooler" do Supabase, porta 6543).
NA_VERCEL = bool(os.environ.get("VERCEL"))


def _url_banco():
    """DATABASE_URL, ou POSTGRES_URL criada pela integração Supabase da Vercel.
    Tira da URL parâmetros que o psycopg não entende (ex.: supa=base-pooler.x)."""
    from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
    url = os.environ.get("DATABASE_URL") or os.environ.get("POSTGRES_URL") or ""
    if not url.startswith("postgres"):
        return url
    p = urlsplit(url)
    q = [(k, v) for k, v in parse_qsl(p.query) if k in ("sslmode", "connect_timeout", "application_name")]
    return urlunsplit((p.scheme, p.netloc, p.path, urlencode(q), ""))


_URL_BANCO = _url_banco()
DATABASES = {
    "default": dj_database_url.parse(_URL_BANCO, conn_max_age=0 if NA_VERCEL else 600, ssl_require=True)
    if _URL_BANCO
    else dj_database_url.parse(f"sqlite:///{BASE_DIR / 'db.sqlite3'}")
}
if NA_VERCEL:
    DATABASES["default"]["DISABLE_SERVER_SIDE_CURSORS"] = True

# PBKDF2 para senhas novas. O bcrypt aceita as senhas importadas do Supabase;
# no primeiro login o Django troca sozinho para PBKDF2.
PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.PBKDF2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2SHA1PasswordHasher",
    "django.contrib.auth.hashers.BCryptSHA256PasswordHasher",
    "django.contrib.auth.hashers.BCryptPasswordHasher",
    "django.contrib.auth.hashers.ScryptPasswordHasher",
]

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 6}},
]

LANGUAGE_CODE = "pt-br"
TIME_ZONE = "America/Belem"
USE_I18N = True
USE_TZ = True

STATIC_URL = "/static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"
        if DEBUG
        else "whitenoise.storage.CompressedManifestStaticFilesStorage"
    },
}

# Arquivos no Supabase Storage (obrigatório na Vercel, que apaga o que é salvo em disco).
# Bucket "fotos" público para as fotos dos imóveis; bucket "carteirinhas" privado.
SUPABASE_URL = (os.environ.get("SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL") or "").rstrip("/")
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
if SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY and not os.environ.get("SUPABASE_S3_ACCESS_KEY_ID"):
    _sb = {"url": SUPABASE_URL, "key": SUPABASE_SERVICE_ROLE_KEY}
    STORAGES["default"] = {"BACKEND": "imoveis.storage_supabase.SupabaseStorage",
                           "OPTIONS": {**_sb, "bucket": "fotos", "public": True}}
    STORAGES["privado"] = {"BACKEND": "imoveis.storage_supabase.SupabaseStorage",
                           "OPTIONS": {**_sb, "bucket": "carteirinhas", "public": False}}
elif SUPABASE_URL and os.environ.get("SUPABASE_S3_ACCESS_KEY_ID"):
    _s3 = {
        "endpoint_url": f"{SUPABASE_URL}/storage/v1/s3",
        "region_name": os.environ.get("SUPABASE_S3_REGION", "sa-east-1"),
        "access_key": os.environ["SUPABASE_S3_ACCESS_KEY_ID"],
        "secret_key": os.environ.get("SUPABASE_S3_SECRET_ACCESS_KEY", ""),
        "addressing_style": "path",
        "signature_version": "s3v4",
        "file_overwrite": False,
        "default_acl": None,
    }
    _host = SUPABASE_URL.split("://", 1)[-1]
    STORAGES["default"] = {
        "BACKEND": "storages.backends.s3.S3Storage",
        "OPTIONS": {**_s3, "bucket_name": "fotos", "querystring_auth": False,
                    "custom_domain": f"{_host}/storage/v1/object/public/fotos"},
    }
    STORAGES["privado"] = {
        "BACKEND": "storages.backends.s3.S3Storage",
        "OPTIONS": {**_s3, "bucket_name": "carteirinhas", "querystring_auth": True},
    }

# Fotos dos imóveis (públicas).
MEDIA_URL = "/media/"
MEDIA_ROOT = Path(os.environ.get("DJANGO_MEDIA_ROOT", BASE_DIR / "media"))
# Serve /media/ pelo próprio Django. Em produção com nginx, deixe 0 e sirva a pasta pelo nginx.
SERVE_MEDIA = env_bool("DJANGO_SERVE_MEDIA", "privado" not in STORAGES)

# Fotos das carteirinhas do CRECI (privadas: nunca ficam em /media/).
PRIVATE_MEDIA_ROOT = Path(os.environ.get("DJANGO_PRIVATE_MEDIA_ROOT", BASE_DIR / "privado"))

MAX_UPLOAD_BYTES = 10 * 1024 * 1024
DATA_UPLOAD_MAX_MEMORY_SIZE = 60 * 1024 * 1024

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# E-mail (recuperação de senha). Sem SMTP configurado, o e-mail aparece no terminal.
if os.environ.get("EMAIL_HOST"):
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
    EMAIL_HOST = os.environ["EMAIL_HOST"]
    EMAIL_PORT = int(os.environ.get("EMAIL_PORT", 587))
    EMAIL_HOST_USER = os.environ.get("EMAIL_HOST_USER", "")
    EMAIL_HOST_PASSWORD = os.environ.get("EMAIL_HOST_PASSWORD", "")
    EMAIL_USE_TLS = env_bool("EMAIL_USE_TLS", True)
else:
    EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
DEFAULT_FROM_EMAIL = os.environ.get("DEFAULT_FROM_EMAIL", "Corretor Fácil <nao-responda@localhost>")

SESSION_COOKIE_AGE = 60 * 60 * 24 * 60  # 60 dias logado
if not DEBUG:
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_CONTENT_TYPE_NOSNIFF = True
