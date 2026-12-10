// Try a House funnel events: home → cta → start → attempt → fail/ok. No cookies: a random id per browser tab.
// ?ref=<client id> ("Made with Try a House" link in a client's configurator) is kept for the visit (sessionStorage),
// sent with every event and with the upload, and taken out of the address bar.
(function () {
  var me = false; try { me = !!localStorage.getItem('tah-me'); } catch (e) {}
  var v = ''; try { v = sessionStorage.getItem('tah-v') || ''; if (!v) { v = Math.random().toString(36).slice(2, 12); sessionStorage.setItem('tah-v', v); } } catch (e) { v = Math.random().toString(36).slice(2, 12); }
  var ref = '';
  try {
    var u = new URL(location.href), q = (u.searchParams.get('ref') || '').toLowerCase();
    if (/^[a-z0-9_-]{1,40}$/.test(q)) sessionStorage.setItem('tah-ref', q);
    if (u.searchParams.has('ref')) { u.searchParams.delete('ref'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
    ref = sessionStorage.getItem('tah-ref') || '';
  } catch (e) {}
  window.tahRef = ref;
  window.tahEv = function (s, d) {
    if (me) return;
    var body = JSON.stringify({ v: v, s: s, d: d || '', p: location.pathname, r: document.referrer || '', src: ref });
    try { if (navigator.sendBeacon && navigator.sendBeacon('/api/tah/ev', new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch('/api/tah/ev', { method: 'POST', body: body, keepalive: true }); } catch (e) {}
  };
})();
