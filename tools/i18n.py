#!/usr/bin/env python3
"""Try a House: translated copies of the English pages (Eva 16.12).

The English page is the only source. This tool
  extract <page>   lists every text unit of a page as JSON (for i18n/en/<name>.json)
  build            writes tryahouse/<lang>/<path> for every page and language from i18n/<lang>/<name>.json
  missing          lists units that have no translation yet

A unit is a run of text with its inline tags (em, b, a, br …) — a whole sentence, so a translator can reorder words —
or an attribute (alt, title, placeholder, aria-label, meta content), or a quoted JS string. Inside JS template
literals ${…} becomes ⟦0⟧, ⟦1⟧ … and inline tags lose their attributes in the key (<em style=…> → <em>); the build puts
them back in order. A translation keeps the same tags and ⟦n⟧.
"""
import json, os, re, sys, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, 'tryahouse')
I18N = os.path.join(ROOT, 'i18n')
LANGS = ['et', 'fi', 'sv', 'no', 'de']
HTML_LANG = {'en': 'en', 'et': 'et', 'fi': 'fi', 'sv': 'sv', 'no': 'nb', 'de': 'de'}
# name → source path (relative to tryahouse/). The copies go to tryahouse/<lang>/<path>.
PAGES = {
    'home': 'index.html', 'start': 'start/index.html', 'go': 'go/index.html', 'account': 'account/index.html',
    'terms': 'terms/index.html', 'privacy': 'privacy/index.html', 'refunds': 'refunds/index.html', 'dpa': 'dpa/index.html',
    'compare': 'compare/index.html', 'contact': 'contact/index.html', 'check': 'check/index.html',
    # the homepage's design components: a copy per language (their texts, and ./a/ files one level up)
    'dc-ArPlot3': 'ArPlot3.dc.html', 'dc-Morph2': 'Morph2.dc.html', 'dc-Viewer3': 'Viewer3.dc.html', 'dc-Qr': 'Qr.dc.html',
}
INLINE = {'em', 'b', 'strong', 'i', 'u', 'small', 'a', 'br', 'code', 'sup', 'kbd'}
ATTRS = ('alt', 'title', 'placeholder', 'aria-label')
TAG = re.compile(r'<(/?)([a-zA-Z][\w-]*)((?:[^<>"\']|"[^"]*"|\'[^\']*\')*)>')
LETTER = re.compile(r'[A-Za-zÀ-ÿ]')

def norm_ws(s):
    return re.sub(r'\s+', ' ', s).strip()

# ---- the JS side: template literals and quoted strings --------------------------------------------------------------
def js_scan(code, base):
    """Yields ('tpl', start, end, parts) for template literal text pieces and ('str', start, end, q) for quoted strings.
    parts: [(text_start, text_end) | ('expr', start, end)] in absolute offsets."""
    i, n = 0, len(code)
    out = []
    def skip_comment(i):
        if code.startswith('//', i):
            j = code.find('\n', i); return n if j < 0 else j
        if code.startswith('/*', i):
            j = code.find('*/', i + 2); return n if j < 0 else j + 2
        return None
    def tpl(i):   # i at the opening backtick; returns end index after the closing backtick
        j = i + 1; pieces = []; start = j
        while j < n:
            c = code[j]
            if c == '\\': j += 2; continue
            if c == '`': pieces.append((start, j)); out.append(('tpl', i, j + 1, pieces)); return j + 1
            if code.startswith('${', j):
                pieces.append((start, j)); k = expr(j + 2); pieces.append(('expr', j, k)); j = k; start = j; continue
            j += 1
        return n
    def expr(j):   # j after '${'; returns index after the matching '}'
        depth = 1
        while j < n:
            c = code[j]
            sc = skip_comment(j) if c == '/' else None
            if sc is not None: j = sc; continue
            if c == '/' and regex_at(j): j = rstr(j); continue
            if c in '\'"': j = qstr(j); continue
            if c == '`': j = tpl(j); continue
            if c == '{': depth += 1
            elif c == '}':
                depth -= 1
                if depth == 0: return j + 1
            j += 1
        return n
    def regex_at(j):   # a '/' that starts a regex literal (not a division): decided by what comes before it
        k = j - 1
        while k >= 0 and code[k] in ' \t\n': k -= 1
        if k < 0 or code[k] in '(,=:[!&|?{};+-*%<>~^': return True
        m = re.search(r'(return|typeof|case|in|of)$', code[max(0, k - 6):k + 1])
        return bool(m)
    def rstr(j):   # skip a regex literal
        k, cls = j + 1, False
        while k < n and code[k] != '\n':
            c = code[k]
            if c == '\\': k += 2; continue
            if c == '[': cls = True
            elif c == ']': cls = False
            elif c == '/' and not cls: return k + 1
            k += 1
        return k
    def qstr(j):
        q = code[j]; k = j + 1
        while k < n and code[k] != q:
            if code[k] == '\\': k += 1
            if code[k] == '\n': break
            k += 1
        out.append(('str', j, k + 1, q)); return k + 1
    while i < n:
        c = code[i]
        sc = skip_comment(i) if c == '/' else None
        if sc is not None: i = sc; continue
        if c == '/' and regex_at(i): i = rstr(i); continue
        if c in '\'"': i = qstr(i); continue
        if c == '`': i = tpl(i); continue
        i += 1
    return [(k, a + base, b + base, x if k == 'str' else [(p if p[0] != 'expr' else ('expr', p[1] + base, p[2] + base)) if isinstance(p[0], str) else (p[0] + base, p[1] + base) for p in x]) for (k, a, b, x) in out]

# ---- units -------------------------------------------------------------------------------------------------------------
class Unit:
    def __init__(self, kind, raw, key, start, end, tags=None, exprs=None, quote=None):
        self.kind, self.raw, self.key, self.start, self.end = kind, raw, key, start, end
        self.tags, self.exprs, self.quote = tags or [], exprs or [], quote

def runs_in(src, segs):
    """HTML text runs inside one region. segs: [(a, b) text | ('expr', a, b)] covering one template literal (or a
    plain HTML region). ${…} are masked so tags that contain them are still tags."""
    a0 = segs[0][1] if segs[0][0] == 'expr' else segs[0][0]
    b0 = segs[-1][2] if segs[-1][0] == 'expr' else segs[-1][1]
    exprs_at = [(p[1], p[2]) for p in segs if p[0] == 'expr']
    masked = list(src[a0:b0])
    for (x, y) in exprs_at:
        for k in range(x, y): masked[k - a0] = 'X'
    masked = ''.join(masked)
    toks, pos = [], 0
    for m in TAG.finditer(masked):
        if m.start() > pos: toks.append(('text', a0 + pos, a0 + m.start()))
        toks.append(('tag', a0 + m.start(), a0 + m.end(), m.group(1) == '/', m.group(2).lower()))
        pos = m.end()
    if pos < len(masked): toks.append(('text', a0 + pos, b0))
    units, cur = [], []
    def text_key(x, y, exprs):
        out, k = '', x
        for (ea, eb) in exprs_at:
            if eb <= x or ea >= y: continue
            out += src[k:ea] + '⟦%d⟧' % len(exprs); exprs.append(src[ea:eb]); k = eb
        return out + src[k:y]
    def flush():
        while cur and (cur[0][0] == 'tag' and (cur[0][3] or cur[0][4] == 'br') or cur[0][0] == 'text' and not src[cur[0][1]:cur[0][2]].strip()):
            cur.pop(0)
        while cur and (cur[-1][0] == 'text' and not src[cur[-1][1]:cur[-1][2]].strip() or (cur[-1][0] == 'tag' and not cur[-1][3])):
            cur.pop()
        if not cur: cur.clear(); return
        a, b = cur[0][1], cur[-1][2]
        texts = [t for t in cur if t[0] == 'text']
        visible = re.sub(r'\{\{[^}]*\}\}', '', ''.join(re.sub(r'X{2,}', '', masked[t[1] - a0:t[2] - a0]) for t in texts))
        if LETTER.search(visible):
            tags, exprs, key = [], [], ''
            for t in cur:
                if t[0] == 'text': key += text_key(t[1], t[2], exprs)
                else:
                    key += '<%s%s>' % ('/' if t[3] else '', t[4])
                    if not t[3]: tags.append((t[4], src[t[1]:t[2]]))
            # an inline tag that opens in the run must close in it (else the run is cut at the open tag)
            opened = [t[4] for t in cur if t[0] == 'tag' and not t[3] and t[4] != 'br']
            closed = [t[4] for t in cur if t[0] == 'tag' and t[3]]
            if sorted(opened) == sorted(closed):
                units.append(Unit('run', src[a:b], norm_ws(key), a, b, tags, exprs))
        cur.clear()
    for t in toks:
        if t[0] == 'tag' and t[4] not in INLINE: flush()
        else: cur.append(t)
    flush()
    return units

def attr_units(src, a, b):
    out = []
    for m in TAG.finditer(src, a, b):
        attrs = m.group(3)
        for am in re.finditer(r'\b(%s|content)\s*=\s*"([^"]*)"' % '|'.join(ATTRS), attrs):
            name, val = am.group(1), am.group(2)
            if name == 'content' and not re.search(r'(name|property)="(description|og:title|og:description|twitter:title|twitter:description)"', attrs): continue
            if '${' in val or not LETTER.search(re.sub(r'\{\{[^}]*\}\}', '', val)): continue
            s = m.start(3) + am.start(2)
            out.append(Unit('attr', val, norm_ws(html.unescape(val)), s, s + len(val)))
    return out

def is_text(v):
    """a quoted JS string that is something a person reads (not code, CSS, a URL, an id)"""
    v = v.strip()
    if len(v) < 2 or not LETTER.search(v) or '<' in v and '>' in v and not re.search(r'[A-Za-z]{3,} [a-z]', re.sub(r'<[^>]*>', '', v)): return False
    if re.search(r'\d(px|em|rem|vw|vh|ms|s|deg)\b|[;{}]|^https?:|^[./#\[]|^[\w-]+:\s|=>|\$\{|^#[0-9a-fA-F]{3,8}$|^\w+\(|^[a-z][\w-]*$|^[A-Z_]+$|^[\w.-]+@[\w.-]+$|^[a-z]+(-[a-z]+)+$|^\w+/\w+', v): return False
    if re.fullmatch(r'(solid|transparent|inherit|none|auto|center|left|right|block|flex|grid|pointer|nowrap|hidden|absolute|relative)( [\w#.()-]+)*', v): return False
    return True

def units_of(src):
    out = []
    # regions: <style> skipped; <script> = JS (template literals hold HTML); x-dc template script = HTML; rest = HTML
    pos = 0
    for m in re.finditer(r'<(script|style)\b([^>]*)>(.*?)</\1>', src, re.S):
        if m.start() > pos: out += runs_in(src, [(pos, m.start())]) + attr_units(src, pos, m.start())
        kind, attrs, a, b = m.group(1), m.group(2), m.start(3), m.end(3)
        if kind == 'script' and 'src=' not in attrs and 'importmap' not in attrs and 'ld+json' not in attrs:
            if 'text/x-dc' in attrs and 'data-dc-script' not in attrs:
                out += runs_in(src, [(a, b)]) + attr_units(src, a, b)
            else:
                for k, s, e, x in js_scan(src[a:b], a):
                    if k == 'tpl':
                        out += runs_in(src, x)
                        for p in x:
                            if p[0] != 'expr': out += attr_units(src, p[0], p[1])
                    else:
                        inner = src[s + 1:e - 1]
                        marked = src[max(0, s - 2):s] == '_('   # _('…') in a page = always a text, even one word
                        if marked or is_text(inner):
                            out.append(Unit('str', inner, norm_ws(inner.encode().decode('unicode_escape') if '\\u' in inner else inner), s + 1, e - 1, quote=x))
        pos = m.end()
    if pos < len(src): out += runs_in(src, [(pos, len(src))]) + attr_units(src, pos, len(src))
    # <title>
    return out

# ---- translate one unit ---------------------------------------------------------------------------------------------
def render(u, tr):
    if u.kind == 'attr': return html.escape(tr, quote=True).replace('&#x27;', "'")
    if u.kind == 'str':
        q = u.quote; return tr.replace('\\', '\\\\').replace(q, '\\' + q).replace('\n', '\\n')
    used = {}
    def tag(m):
        closing, name = m.group(1), m.group(2).lower()
        if closing: return '</%s>' % name
        k = used.get(name, 0); used[name] = k + 1
        opens = [t for t in u.tags if t[0] == name]
        return opens[k][1] if k < len(opens) else '<%s>' % name
    out = re.sub(r'<(/?)(%s)>' % '|'.join(INLINE), tag, tr)
    out = re.sub(r'⟦(\d+)⟧', lambda m: u.exprs[int(m.group(1))], out)
    return out

def load(lang, name):
    p = os.path.join(I18N, lang, name + '.json')
    return json.load(open(p)) if os.path.exists(p) else {}

def page_src(name):
    return open(os.path.join(SITE, PAGES[name]), encoding='utf-8').read()

def wanted(name):
    """The curated English list: only these units are translated (the tool finds more than needs translating)."""
    return load('en', name)

def translate(name, lang, src=None):
    src = src if src is not None else page_src(name)
    want, tr = wanted(name), {**load(lang, '_all'), **load(lang, name)}
    units = sorted([u for u in units_of(src) if u.key in want], key=lambda u: u.start)
    out, pos, miss = [], 0, []
    for u in units:
        if u.start < pos: continue   # nested (an attribute inside a run already replaced)
        t = tr.get(u.key)
        if t is None: miss.append(u.key); continue
        out.append(src[pos:u.start]); out.append(render(u, t)); pos = u.end
    out.append(src[pos:])
    out = ''.join(out)
    # wanted keys that are not a unit by themselves (e.g. 'TUESDAY' in a JS array): their quoted copies
    found = {u.key for u in units}
    for k in want:
        if k in found or k.startswith('__') or k not in tr: continue
        for q in ("'", '"'):
            out = out.replace(q + k + q, q + tr[k].replace(q, '\\' + q) + q)
    return out, miss

def localize_links(s, lang):
    """Links inside the site go to the same language: /start/ → /et/start/ … (only to pages that exist in it)"""
    paths = '|'.join(re.escape('/' + os.path.dirname(p) + '/') for n, p in PAGES.items() if os.path.dirname(p) and load(lang, n) and wanted(n))
    if not paths: return s
    s = re.sub(r'''((?:href|action)=["'`]|location\.href\s*=\s*['"`]|['"`])(%s)''' % paths, lambda m: m.group(1) + '/' + lang + m.group(2), s)
    s = re.sub(r'''(href=["'])/(["'#])''', r'\1/%s/\2' % lang, s)
    return s

def head_tags(s, name, lang):
    path = os.path.dirname(PAGES[name])
    url = lambda l: 'https://tryahouse.com/' + ('' if l == 'en' else l + '/') + (path + '/' if path else '')
    s = re.sub(r'<html lang="[^"]*"', '<html lang="%s"' % HTML_LANG[lang], s, count=1)
    alt = ''.join('<link rel="alternate" hreflang="%s" href="%s">' % (HTML_LANG[l], url(l)) for l in ['en'] + LANGS) + \
          '<link rel="alternate" hreflang="x-default" href="%s">' % url('en')
    s = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">', '', s)
    s = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % url(lang), s)
    s = re.sub(r'<meta property="og:(url|locale)" content="[^"]*">', '', s)
    og = '<meta property="og:url" content="%s"><meta property="og:locale" content="%s">' % (url(lang), OG_LOCALE[lang]) if 'og:title' in s else ''
    s = s.replace('</head>', alt + og + '\n</head>', 1)
    if name == 'home': s = with_ld(s, lang)
    if name == 'compare': s = page_ld(s, lang, url(lang))
    return s

# who is behind Try a House, for search engines and AI answers (Eva 28.12); sameAs gets G2, Capterra, LinkedIn when they exist
ORG = {'@context': 'https://schema.org', '@type': 'Organization', '@id': 'https://tryahouse.com/#org', 'name': 'Try a House', 'legalName': 'Second Sun OÜ',
       'url': 'https://tryahouse.com/', 'logo': 'https://tryahouse.com/icon-512.png', 'email': 'hello@tryahouse.com',
       'address': {'@type': 'PostalAddress', 'streetAddress': 'Kõrkja tee 3', 'postalCode': '74009', 'addressLocality': 'Viimsi', 'addressCountry': 'EE'},
       'sameAs': []}
OG_LOCALE = {'en': 'en_GB', 'et': 'et_EE', 'fi': 'fi_FI', 'sv': 'sv_SE', 'no': 'nb_NO', 'de': 'de_DE'}
MONTHS = {m: i + 1 for i, m in enumerate(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])}
def page_ld(s, lang, url):
    """The comparison page as a WebPage with dateModified = its „Last updated“ date (read from the English page)"""
    m = re.search(r'Last updated: (\d{1,2}) ([A-Z][a-z]{2}) (\d{4})', page_src('compare'))
    title = re.search(r'<title>([^<]*)</title>', s)
    ld = {'@context': 'https://schema.org', '@type': 'WebPage', 'name': title.group(1) if title else 'Try a House', 'url': url, 'inLanguage': HTML_LANG[lang],
          'isPartOf': {'@type': 'WebSite', 'name': 'Try a House', 'url': 'https://tryahouse.com/'}, 'publisher': {'@id': 'https://tryahouse.com/#org'}}
    if m: ld['dateModified'] = '%s-%02d-%02d' % (m.group(3), MONTHS[m.group(2)], int(m.group(1)))
    out = [ld]
    # the questions under the table (H2 + answer), as on the page (Eva 28.12)
    tr = {} if lang == 'en' else {**load(lang, '_all'), **load(lang, 'compare')}
    t = lambda k: tr.get(k, k)
    keys = list(wanted('compare'))
    qa = [{'@type': 'Question', 'name': t(k), 'acceptedAnswer': {'@type': 'Answer', 'text': t(keys[i + 1])}}
          for i, k in enumerate(keys) if k.endswith('?') and i + 1 < len(keys) and not keys[i + 1].endswith('?')]
    if qa: out.append({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': HTML_LANG[lang], 'mainEntity': qa})
    s = re.sub(r'\s*<script type="application/ld\+json" id="ld">.*?</script>', '', s, flags=re.S)
    return s.replace('</head>', '<script type="application/ld+json" id="ld">%s</script>\n</head>' % json.dumps(out, ensure_ascii=False), 1)

def with_ld(s, lang):
    """JSON-LD for search engines: the product and the FAQ, in the page's language"""
    tr = {} if lang == 'en' else {**load(lang, '_all'), **load(lang, 'home')}
    t = lambda k: tr.get(k, k)
    keys = list(wanted('home'))
    qa = []
    for i, k in enumerate(keys):
        if k.endswith('?') and i + 1 < len(keys) and k[0].isupper() and len(k) < 80 and not keys[i + 1].endswith('?'):
            ans = t(keys[i + 1]).replace('<a>', '<a href="https://tryahouse.com/%scompare/">' % ('' if lang == 'en' else lang + '/'))   # the comparison link (Eva 18.12)
            qa.append({'@type': 'Question', 'name': t(k), 'acceptedAnswer': {'@type': 'Answer', 'text': ans}})
    desc = [k for k in keys if k.startswith('Your houses on your website in 3D')]
    ld = [{'@context': 'https://schema.org', '@type': 'SoftwareApplication', 'name': 'Try a House', 'applicationCategory': 'BusinessApplication',
           'operatingSystem': 'Web, iOS, Android', 'url': 'https://tryahouse.com/' + ('' if lang == 'en' else lang + '/'), 'inLanguage': HTML_LANG[lang],
           'description': t(desc[0]) if desc else '', 'offers': {'@type': 'Offer', 'price': '149', 'priceCurrency': 'EUR'},
           'publisher': {'@id': 'https://tryahouse.com/#org'}},
          ORG,
          {'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': HTML_LANG[lang], 'mainEntity': qa}]
    s = re.sub(r'\s*<script type="application/ld\+json" id="ld">.*?</script>', '', s, flags=re.S)
    return s.replace('</head>', '<script type="application/ld+json" id="ld">%s</script>\n</head>' % json.dumps(ld, ensure_ascii=False), 1)

def sitemap():
    """tryahouse/sitemap.xml: the homepage and the legal pages in every language, with their alternates"""
    rows = []
    for name in ['home', 'check', 'compare', 'contact', 'terms', 'privacy', 'refunds']:
        path = os.path.dirname(PAGES[name])
        u = lambda l: 'https://tryahouse.com/' + ('' if l == 'en' else l + '/') + (path + '/' if path else '')
        langs = ['en'] + [l for l in LANGS if load(l, name)]
        alts = ''.join('<xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (HTML_LANG[l], u(l)) for l in langs)
        for l in langs: rows.append('<url><loc>%s</loc>%s</url>' % (u(l), alts))
    open(os.path.join(SITE, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(rows) + '\n</urlset>\n')

def build():
    report = {}
    for name, rel in PAGES.items():
        if name.startswith('dc-'):
            src = page_src(name)
            for lang in LANGS:
                out, miss = translate(name, lang, src) if wanted(name) and load(lang, name) else (src, [])
                out = re.sub(r'''(["'(])\./''', r'\1../', out)
                for a, b in load(lang, name).get('__raw__', []): out = out.replace(a, b)
                dst = os.path.join(SITE, lang, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
                open(dst, 'w', encoding='utf-8').write(out)
                if miss: report.setdefault(lang, {})[name] = miss
            continue
        if not wanted(name): continue
        src = page_src(name)
        # the English page also gets hreflang (it is the x-default)
        en = head_tags(src, name, 'en')
        if en != src: open(os.path.join(SITE, rel), 'w', encoding='utf-8').write(en); src = en
        for lang in LANGS:
            if not load(lang, name): continue
            out, miss = translate(name, lang, src)
            out = head_tags(localize_links(out, lang), name, lang)
            out = out.replace("window.TAH_PAGE_LANG = 'en'", "window.TAH_PAGE_LANG = '%s'" % lang)
            for a, b in load(lang, name).get('__raw__', []) + load(lang, '_all').get('__raw__', []): out = out.replace(a, b)
            # assets next to the page (./a/…, ./support.js) live one level up from /<lang>/
            # relative files next to the source page (hero-desk.jpg …) stay where they are
            base = '/' + os.path.dirname(rel) + '/' if os.path.dirname(rel) else '/'
            if base != '/':
                out = re.sub(r'''\b(src|srcset|href)="(?!/|https?:|#|data:|mailto:|tel:|javascript:|\{\{|\$\{)([^"]+)"''', lambda m: '%s="%s%s"' % (m.group(1), base, m.group(2)), out)
            if name == 'home':
                out = re.sub(r'''(["'(])\./''', r'\1../', out)
                # the design components (*.dc.html) are fetched relative to the page: point them one level up
                dcs = sorted(f for f in os.listdir(SITE) if f.endswith('.dc.html'))
                out = out.replace('<script src="../support.js"></script>', '<script>window.__resources = %s;</script>\n<script src="../support.js"></script>' % json.dumps({'./' + f: '/%s/%s' % (lang, f) for f in dcs}), 1)
            dst = os.path.join(SITE, lang, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            open(dst, 'w', encoding='utf-8').write(out)
            if miss: report.setdefault(lang, {})[name] = miss
    return report

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'extract':
        name = sys.argv[2]
        keys = []
        for u in units_of(page_src(name)):
            if u.key not in keys: keys.append(u.key)
        print(json.dumps({k: k for k in keys}, ensure_ascii=False, indent=1))
    elif cmd == 'build':
        r = build(); sitemap()
        print(json.dumps({l: {p: len(m) for p, m in x.items()} for l, x in r.items()}, indent=1) if r else 'all translated')
        import check_pages   # every inline script must parse and every JSON-LD must be JSON, or nothing is published (Eva 28.12)
        _, bad = check_pages.check()
        if bad: print('BROKEN PAGES – do not publish:\n  ' + '\n  '.join(bad), file=sys.stderr); sys.exit(1)
    elif cmd == 'missing':
        for name in PAGES:
            w = wanted(name)
            for lang in LANGS:
                tr = load(lang, name); m = [k for k in w if k not in tr]
                if w and m: print(name, lang, len(m))
    else:
        print(__doc__)
