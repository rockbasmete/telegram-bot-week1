#!/usr/bin/env python3
"""Рендерит .puml файлы в PNG через публичный сервер PlantUML."""
import sys
import zlib
import urllib.request
from pathlib import Path

ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"


def plantuml_encode(text: str) -> str:
    data = zlib.compress(text.encode("utf-8"))[2:-4]  # raw deflate
    # pad to multiple of 3
    padded = data + b"\x00" * ((-len(data)) % 3)
    out = []
    for i in range(0, len(padded), 3):
        b1, b2, b3 = padded[i], padded[i + 1], padded[i + 2]
        out.append(ALPHABET[b1 >> 2])
        out.append(ALPHABET[((b1 & 0x3) << 4) | (b2 >> 4)])
        out.append(ALPHABET[((b2 & 0xF) << 2) | (b3 >> 6)])
        out.append(ALPHABET[b3 & 0x3F])
    return "".join(out)


def render(puml_path: Path) -> None:
    text = puml_path.read_text(encoding="utf-8")
    url = "https://www.plantuml.com/plantuml/png/" + plantuml_encode(text)
    out_path = puml_path.with_suffix(".png")
    req = urllib.request.Request(url, headers={"User-Agent": "curl/8"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        payload = resp.read()
    out_path.write_bytes(payload)
    print(f"OK {out_path.name} ({len(payload)} bytes)")


if __name__ == "__main__":
    for name in sys.argv[1:]:
        render(Path(name))
