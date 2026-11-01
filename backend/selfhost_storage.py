"""Fallback przechowywania plików dla WŁASNEGO serwera (poza platformą Emergent).

Używany tylko gdy EMERGENT_LLM_KEY nie jest ustawiony, a LOCAL_UPLOAD_DIR jest.
Na platformie Emergent ten moduł nigdy nie jest używany — pliki idą do object storage.
"""
import mimetypes
import os
from pathlib import Path

_UPLOAD_DIR = Path(os.environ["LOCAL_UPLOAD_DIR"]) if os.environ.get("LOCAL_UPLOAD_DIR") else None


def is_enabled() -> bool:
    return _UPLOAD_DIR is not None


def put_file(path: str, data: bytes) -> dict:
    dest = _UPLOAD_DIR / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    return {"path": path}


def get_file(path: str):
    local = _UPLOAD_DIR / path
    if not local.exists():
        return None, None
    return local.read_bytes(), mimetypes.guess_type(str(local))[0] or "application/octet-stream"


def delete_file(path: str):
    local = _UPLOAD_DIR / path
    if local.exists():
        local.unlink()
