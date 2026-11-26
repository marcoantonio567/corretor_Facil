"""Guarda arquivos no Supabase Storage pela API REST, usando a chave de serviço.

Usado quando o Supabase foi ligado pela integração da Vercel (que cria SUPABASE_URL e
SUPABASE_SERVICE_ROLE_KEY sozinha). Os nomes dos arquivos já levam um uuid, então não
há risco de um arquivo sobrescrever outro.
"""
import json
import mimetypes
import urllib.error
import urllib.parse
import urllib.request

from django.core.files.base import ContentFile
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible


@deconstructible
class SupabaseStorage(Storage):
    def __init__(self, url="", key="", bucket="fotos", public=True):
        self.base, self.key, self.bucket, self.public = url.rstrip("/"), key, bucket, public

    # --- HTTP ---
    def _req(self, method, path, data=None, headers=None):
        h = {"Authorization": f"Bearer {self.key}", "apikey": self.key, **(headers or {})}
        r = urllib.request.Request(f"{self.base}/storage/v1/{path}", data=data, method=method, headers=h)
        with urllib.request.urlopen(r, timeout=30) as resp:
            return resp.read()

    def _obj(self, name):
        return f"object/{self.bucket}/{urllib.parse.quote(name)}"

    # --- Storage API ---
    def _save(self, name, content):
        name = name.replace("\\", "/")
        if hasattr(content, "seek"):
            content.seek(0)
        tipo = getattr(content, "content_type", None) or mimetypes.guess_type(name)[0] or "application/octet-stream"
        self._req("POST", self._obj(name), content.read(), {"Content-Type": tipo, "x-upsert": "false"})
        return name

    def _open(self, name, mode="rb"):
        return ContentFile(self._req("GET", self._obj(name)), name=name)

    def delete(self, name):
        if not name:
            return
        try:
            self._req("DELETE", f"object/{self.bucket}", json.dumps({"prefixes": [name]}).encode(),
                      {"Content-Type": "application/json"})
        except urllib.error.HTTPError:
            pass

    def exists(self, name):
        return False  # nomes com uuid: nunca colidem

    def url(self, name):
        if not self.public:
            raise NotImplementedError("Arquivo privado: use o admin para ver.")
        return f"{self.base}/storage/v1/object/public/{self.bucket}/{urllib.parse.quote(name)}"

    def size(self, name):
        return len(self._open(name).read())

    def criar_bucket(self):
        """Cria o bucket se ainda não existir (usado pelo comando preparar_supabase)."""
        try:
            self._req("POST", "bucket", json.dumps({"id": self.bucket, "name": self.bucket, "public": self.public}).encode(),
                      {"Content-Type": "application/json"})
            return True
        except urllib.error.HTTPError as e:
            if e.code in (400, 409):  # já existe
                return False
            raise
