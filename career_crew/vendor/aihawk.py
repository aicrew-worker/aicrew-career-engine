"""Adapted AIHawk resume reader and Plugin, MIT; see THIRD_PARTY.md.
No browser execution, telemetry, job database, or remote AI calls are included.
"""
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlsplit
import re
import zipfile
from xml.etree import ElementTree

class ConfigError(ValueError):
    pass

@dataclass(frozen=True)
class Plugin:
    name: str
    hosts: tuple
    instructions: str = ""
    apply_path: str = ""
    always: bool = False

    def matches(self, url: str) -> bool:
        host = (urlsplit(url).hostname or "").lower()
        return any(host == known or host.endswith("." + known) for known in self.hosts)

    def form_url(self, url: str) -> str:
        if not self.apply_path:
            return url
        parts = urlsplit(url)
        path = parts.path.rstrip("/")
        if not path.endswith(self.apply_path):
            path += self.apply_path
        return parts._replace(path=path).geturl()


def read_resume(path: Path) -> str:
    """AIHawk reader adapted: local text/DOCX, optional pypdf for PDF."""
    if not path.is_file():
        raise ConfigError("Resume file does not exist")
    suffix = path.suffix.lower()
    try:
        if suffix == ".pdf":
            try:
                from pypdf import PdfReader
            except ImportError as error:
                raise ConfigError("PDF import needs optional pypdf; use UTF-8 text or DOCX instead") from error
            text = "\n".join(page.extract_text() or "" for page in PdfReader(path).pages)
        elif suffix == ".docx":
            with zipfile.ZipFile(path) as archive:
                root = ElementTree.fromstring(archive.read("word/document.xml"))
            ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
            text = "\n".join("".join(node.text or "" for node in para.iter(ns + "t")) for para in root.iter(ns + "p"))
        elif suffix in (".doc", ".html", ".htm"):
            raise ConfigError("Export a plain-text, PDF, or DOCX resume first")
        else:
            text = path.read_text(encoding="utf-8-sig", errors="strict")
    except (OSError, UnicodeError, zipfile.BadZipFile, KeyError, ElementTree.ParseError) as error:
        raise ConfigError("Resume cannot be read") from error
    text = re.sub(r"\n\s*\n+", "\n\n", text).strip()
    if len(text) < 50:
        raise ConfigError("Resume must contain at least 50 characters of extractable text")
    return text
