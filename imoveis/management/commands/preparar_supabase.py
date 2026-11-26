"""Cria as tabelas e os buckets do Supabase de uma vez.

    python manage.py preparar_supabase
"""
from django.conf import settings
from django.core.files.storage import storages
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Roda as migrações e cria os buckets 'fotos' (público) e 'carteirinhas' (privado)."

    def handle(self, *args, **opts):
        if settings.DATABASES["default"]["ENGINE"].endswith("sqlite3"):
            raise CommandError("Sem DATABASE_URL/POSTGRES_URL: isto ainda está no SQLite local.")
        call_command("migrate", interactive=False)
        for nome in ("default", "privado"):
            st = storages[nome] if nome in settings.STORAGES else None
            if st is not None and hasattr(st, "criar_bucket"):
                criado = st.criar_bucket()
                self.stdout.write(f"Bucket {st.bucket}: {'criado' if criado else 'já existia'}")
        self.stdout.write(self.style.SUCCESS("Supabase pronto."))
