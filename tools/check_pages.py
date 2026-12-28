"""Checks every tryahouse.com page before it goes out (Eva 28.12, after the homepage script broke).

    python3 tools/check_pages.py        exit 1 and a list of what is broken, else "pages ok"

- every inline <script> (no src) must parse: node --check (type="module" as a module; the dc template script too)
- every <script type="application/ld+json"> must be valid JSON
Run by tools/i18n.py build and by the Cloudflare Pages build (build command), so a broken page is not published.
"""
import glob, json, os, re, subprocess, sys, tempfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tryahouse')
SCRIPT = re.compile(r'<script\b([^>]*)>(.*?)</script>', re.S | re.I)
SKIP_TYPES = ('text/template', 'text/plain', 'application/json', 'importmap', 'speculationrules')


def check():
    bad = []
    files = sorted(glob.glob(os.path.join(ROOT, '**', '*.html'), recursive=True))
    with tempfile.TemporaryDirectory() as tmp:
        for f in files:
            html = open(f, encoding='utf-8').read()
            rel = os.path.relpath(f, ROOT)
            for n, m in enumerate(SCRIPT.finditer(html)):
                attrs, body = m.group(1), m.group(2)
                if re.search(r'\bsrc\s*=', attrs) or not body.strip():
                    continue
                t = (re.search(r'\btype\s*=\s*["\']([^"\']+)', attrs) or [None, ''])[1].lower()
                line = html.count('\n', 0, m.start()) + 1
                if t == 'application/ld+json':
                    try: json.loads(body)
                    except Exception as e: bad.append(f'{rel}:{line} JSON-LD: {e}')
                    continue
                if t in SKIP_TYPES:
                    continue
                ext = '.mjs' if t == 'module' else '.js'
                p = os.path.join(tmp, f'{n}{ext}')
                open(p, 'w', encoding='utf-8').write(body)
                r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
                if r.returncode:
                    err = [x for x in r.stderr.splitlines() if 'Error' in x] or r.stderr.splitlines()[-1:]
                    m2 = re.search(r':(\d+)\n', r.stderr)
                    at = line + int(m2.group(1)) - 1 if m2 else line
                    bad.append(f'{rel}:{at} script ({t or "js"}): {err[0] if err else "syntax error"}')
    return files, bad


if __name__ == '__main__':
    files, bad = check()
    if bad:
        print('BROKEN PAGES – do not publish:\n  ' + '\n  '.join(bad))
        sys.exit(1)
    print(f'pages ok ({len(files)} files)')
