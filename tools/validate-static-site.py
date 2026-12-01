#!/usr/bin/env python3
"""Dependency-free checks for the Rota Global static web app."""
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]

class ScriptCollector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.in_script = False
        self.current = []
        self.scripts = []
        self.refs = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("script", "style"):
            if tag == "script" and not attrs.get("src"):
                self.in_script = True
                self.current = []
        if tag in ("link", "script", "img"):
            value = attrs.get("href") if tag == "link" else attrs.get("src")
            if value and not value.startswith(("http://", "https://", "data:", "#", "//")):
                self.refs.append(value.split("?", 1)[0])
    def handle_endtag(self, tag):
        if tag == "script" and self.in_script:
            self.scripts.append("".join(self.current))
            self.in_script = False
    def handle_data(self, data):
        if self.in_script:
            self.current.append(data)

errors = []
for name in ("index.html", "familias.html"):
    path = ROOT / name
    if not path.exists():
        errors.append(f"Missing required page: {name}")
        continue
    parser = ScriptCollector()
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    for ref in parser.refs:
        target = (ROOT / ref.lstrip("/")).resolve()
        if not target.exists():
            errors.append(f"{name}: missing local asset {ref}")
    for i, script in enumerate(parser.scripts, 1):
        if not script.strip():
            continue
        with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8") as temp:
            temp.write(script)
            temp.flush()
            result = subprocess.run(["node", "--check", temp.name], capture_output=True, text=True)
            if result.returncode:
                errors.append(f"{name}: inline script {i} syntax error: {result.stderr.strip()}")

manifest_path = ROOT / "manifest.webmanifest"
try:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if manifest.get("start_url") != "/" or manifest.get("display") != "standalone":
        errors.append("PWA manifest must use root start_url and standalone display")
    for icon in manifest.get("icons", []):
        if not (ROOT / icon["src"].lstrip("/")).exists():
            errors.append(f"Missing PWA icon: {icon['src']}")
except Exception as exc:
    errors.append(f"Invalid PWA manifest: {exc}")

# Check standalone JavaScript and Python collector syntax.
for script in ("service-worker.js", "assets/rota-global-screen-layouts.js", "assets/rota-global-live-modules.js", "assets/rota-global-country-dossier.js", "assets/rota-global-onboarding.js", "assets/rota-global-benefits.js", "assets/rota-global-job-tracker.js", "assets/rota-global-family-roster.js", "assets/rota-global-notification-preferences.js"):
    result = subprocess.run(["node", "--check", str(ROOT / script)], capture_output=True, text=True)
    if result.returncode:
        errors.append(f"{script}: syntax error: {result.stderr.strip()}")
result = subprocess.run([sys.executable, "-m", "py_compile", str(ROOT / "tools/collect-immigration-updates.py")], capture_output=True, text=True)
if result.returncode:
    errors.append(f"collector Python syntax error: {result.stderr.strip()}")

data_path = ROOT / "data" / "immigration-updates.json"
try:
    payload = json.loads(data_path.read_text(encoding="utf-8"))
    if payload.get("schema_version") != 1 or not isinstance(payload.get("items"), list) or not isinstance(payload.get("sources"), list):
        errors.append("Official immigration updates JSON has an invalid schema")
except Exception as exc:
    errors.append(f"Invalid official immigration updates JSON: {exc}")

for required in ("assets/rota-global-reference.css", "assets/rota-global-icon.svg", "service-worker.js"):
    if not (ROOT / required).exists():
        errors.append(f"Missing required PWA/theme asset: {required}")


# Validate the reference design system and responsive app shell.
theme_path = ROOT / "assets" / "rota-global-reference.css"
try:
    theme = theme_path.read_text(encoding="utf-8")
    required_tokens = ("#64764A", "#24352D", "#F4F1E8", "#FFFFFF", "Inter", "Manrope")
    for token in required_tokens:
        if token not in theme:
            errors.append(f"Reference theme is missing required token: {token}")
    # CSS braces must balance; the stylesheet contains no brace-delimited template strings.
    if theme.count("{") != theme.count("}"):
        errors.append("Reference theme contains unbalanced CSS braces")
except Exception as exc:
    errors.append(f"Could not validate reference theme: {exc}")

for name, required in (
    ("index.html", ('class="rg-main-app"', 'id="rgGlobalSearch"', 'id="nav"', 'id="updates"')),
    ("familias.html", ('class="rg-family-app"', 'id="overview"', 'id="profiles"'))
):
    content = (ROOT / name).read_text(encoding="utf-8")
    for token in required:
        if token not in content:
            errors.append(f"{name}: missing app-shell requirement {token}")
    if "rota-global-reference.css?v=3" not in content:
        errors.append(f"{name}: reference theme cache version is not current")


# Country directory and comparator are real DOM-backed interactions, not static buttons.
main_html = (ROOT / "index.html").read_text(encoding="utf-8")
for token in (
    'id="rgCountrySearch"', 'id="rgCountryDirectory"',
    'id="compararPaises"', 'id="rgCompareCountryA"',
    'id="rgCompareCountryB"', 'id="rgCompareCountryC"', 'function filterCountryDirectory()',
    'function initCountryComparator()', 'id="rgGlobalSearch"',
    'id="rgMobileMore"', 'function rgRunGlobalSearch()'
):
    if token not in main_html:
        errors.append(f"Main app is missing required interactive module: {token}")
if 'url.pathname === "/data/immigration-updates.json"' not in (ROOT / "service-worker.js").read_text(encoding="utf-8"):
    errors.append("PWA official updates feed must use network-first caching")

if errors:
    print("\n".join("ERROR: " + item for item in errors))
    raise SystemExit(1)
print("Rota Global static validation passed: pages, local assets, inline JavaScript syntax and PWA manifest.")
