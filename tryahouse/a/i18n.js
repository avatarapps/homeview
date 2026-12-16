// Try a House: languages on every page (Eva 16.12). en, et, fi, sv, no, de; English is the fallback for anything missing.
// A page's texts are a dictionary per language: { en: {key: 'text'}, et: {…} }. In a text, {name} is a value and
// *word* is set in the accent colour (em). tahI18n.t(dict)(key, values) → the text in the current language.
(function () {
  var LANGS = ['en', 'et', 'fi', 'sv', 'no', 'de'];
  var NAMES = { en: 'English', et: 'Eesti', fi: 'Suomi', sv: 'Svenska', no: 'Norsk', de: 'Deutsch' };
  var LOCALE = { en: 'en-IE', et: 'et-EE', fi: 'fi-FI', sv: 'sv-SE', no: 'nb-NO', de: 'de-DE' };
  var HTML = { en: 'en', et: 'et', fi: 'fi', sv: 'sv', no: 'nb', de: 'de' };
  var ok = function (l) { return LANGS.indexOf(l) >= 0; };
  var norm = function (x) { x = String(x || '').toLowerCase().slice(0, 2); return x === 'nb' || x === 'nn' ? 'no' : x; };
  // the visitor's languages in order of preference, as ours
  var browser = function () { var a = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']); return a.map(norm).filter(ok); };
  // pick: ?lang= → a saved choice (key) → the browser → the first of the allowed list
  function pick(allowed, saveKey) {
    allowed = (allowed && allowed.length ? allowed : LANGS).filter(ok); if (!allowed.length) allowed = ['en'];
    var q = ''; try { q = norm(new URL(location.href).searchParams.get('lang')); } catch (e) {}
    if (allowed.indexOf(q) >= 0) { if (saveKey) save(saveKey, q); return q; }
    var s = saveKey ? load(saveKey) : ''; if (allowed.indexOf(s) >= 0) return s;
    var b = browser(); for (var i = 0; i < b.length; i++) if (allowed.indexOf(b[i]) >= 0) return b[i];
    return allowed[0];
  }
  function save(k, v) { try { localStorage.setItem('tah-lang-' + k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem('tah-lang-' + k) || ''; } catch (e) { return ''; } }
  var cur = 'en';
  function set(l) { cur = ok(l) ? l : 'en'; document.documentElement.lang = HTML[cur]; return cur; }
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // t(dict)(key, vals): plain text; th(dict)(key, vals): HTML (values escaped, *x* → <em>x</em>, **x** → <b>x</b>)
  function raw(dict, k) { var d = dict[cur] || {}; return d[k] != null ? d[k] : (dict.en || {})[k] != null ? dict.en[k] : k; }
  function fill(s, v, e) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return v && v[k] != null ? (e ? esc(v[k]) : v[k]) : ''; }); }
  function t(dict) { return function (k, v) { var s = raw(dict, k); return typeof s === 'string' ? fill(s, v, false).replace(/\*\*?([^*]+)\*\*?/g, '$1') : s; }; }
  function th(dict) { return function (k, v) { var s = raw(dict, k); return fill(esc(s), v, true).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<em>$1</em>'); }; }
  var nf = function (o) { try { return new Intl.NumberFormat(LOCALE[cur], o); } catch (e) { return new Intl.NumberFormat('en-IE', o); } };
  window.tahI18n = {
    LANGS: LANGS, NAMES: NAMES, ok: ok, norm: norm, pick: pick, save: save, set: set, get lang() { return cur; }, t: t, th: th, esc: esc,
    num: function (n, d) { return nf({ minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).format(n); },
    eur: function (n) { return nf({ style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n); },
    m2: function (n, d) { return nf({ minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).format(n) + ' m²'; },
    // a small <select> to switch between the allowed languages (only if there is more than one)
    picker: function (allowed, onPick, cls) {
      allowed = (allowed || []).filter(ok); if (allowed.length < 2) return null;
      var s = document.createElement('select'); s.className = cls || 'tah-lang'; s.setAttribute('aria-label', 'Language');
      allowed.forEach(function (l) { var o = document.createElement('option'); o.value = l; o.textContent = NAMES[l]; if (l === cur) o.selected = true; s.appendChild(o); });
      s.onchange = function () { onPick(s.value); };
      return s;
    },
  };
})();
