#!/usr/bin/env python3
"""يولّد index.html من shell.template.html + صفحات الموقع.

الاستخدام:  python3 build.py
لا تعدّل index.html يدويًا؛ عدّل الصفحات (home.html, Venus.html, ...) ثم شغّل هذا السكربت.
"""
import json
from pathlib import Path

ROOT = Path(__file__).parent
# اسم الصفحة داخل الموقع -> ملف المصدر
PAGES = {
    "index.html": "home.html",
    "Sanchi.html": "Sanchi.html",
    "Venus.html": "Venus.html",
    "breakers.html": "breakers.html",
    "cables.html": "cables.html",
    "cart.html": "cart.html",
    "hoses.html": "hoses.html",
    "kyon.html": "kyon.html",
    "lighting.html": "lighting.html",
    "magnetic-led.html": "magnetic-led.html",
    "order-admin.html": "order-admin.html",
    "order-track.html": "order-track.html",
    "profile.html": "profile.html",
    "tools.html": "tools.html",
}
MARK = "/*__PAGES__*/\n"


def encode(obj):
    text = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    return text.replace("<", "\\u003c").replace(">", "\\u003e")


def main():
    template = (ROOT / "shell.template.html").read_text(encoding="utf-8")
    if MARK not in template:
        raise SystemExit("علامة الصفحات غير موجودة في shell.template.html")
    pages = {name: (ROOT / src).read_text(encoding="utf-8") for name, src in PAGES.items()}
    out = template.replace(MARK, "const pages=" + encode(pages) + ";\n")
    (ROOT / "index.html").write_text(out, encoding="utf-8", newline="")
    print(f"تم بناء index.html من {len(pages)} صفحة")


if __name__ == "__main__":
    main()
