// Try a House funnel events: home → cta → start → attempt → fail/ok. No cookies: a random id per browser tab.
(function () {
  var me = false; try { me = !!localStorage.getItem('tah-me'); } catch (e) {}
  var v = ''; try { v = sessionStorage.getItem('tah-v') || ''; if (!v) { v = Math.random().toString(36).slice(2, 12); sessionStorage.setItem('tah-v', v); } } catch (e) { v = Math.random().toString(36).slice(2, 12); }
  window.tahEv = function (s, d) {
    if (me) return;
    var body = JSON.stringify({ v: v, s: s, d: d || '', p: location.pathname, r: document.referrer || '' });
    try { if (navigator.sendBeacon && navigator.sendBeacon('/api/tah/ev', new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch('/api/tah/ev', { method: 'POST', body: body, keepalive: true }); } catch (e) {}
  };
})();
