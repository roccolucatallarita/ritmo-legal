/* Banner cookie + Google Analytics 4 del sito ritmoapp.it, solo dopo il consenso (stesso schema di partymixer.it).
   Uso: <script src="/assets/consent.js" data-ga="G-XXXX" defer></script>
   Finché il visitatore non accetta, gtag.js non viene scaricato: nessun cookie, nessuna richiesta a Google.
   La scelta resta in localStorage ("ritmo-consent" = granted | denied) e si cambia da "Preferenze cookie".
   Riguarda solo il sito: l'app Ritmo non ha accesso a Internet e non contiene analytics. */
(function () {
  var me = document.currentScript, GA = me && me.dataset.ga, KEY = 'ritmo-consent';
  if (!GA) return;
  var T = {
    it: ['Questo sito usa cookie statistici (Google Analytics) per contare le visite e capire quali pagine si leggono. Partono solo se accetti. L\'app Ritmo non usa nessun tracciamento.', 'Accetta', 'Rifiuta', 'Privacy'],
    en: ['This website uses analytics cookies (Google Analytics) to count visits and see which pages are read. They only run if you accept. The Ritmo app uses no tracking at all.', 'Accept', 'Reject', 'Privacy']
  };
  function lang() {
    var h = location.hash.slice(1);
    if (T[h]) return h;
    var n = (navigator.language || 'it').slice(0, 2);
    return T[n] ? n : 'en';
  }

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 60 * 60 * 24 * 425 });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    document.head.appendChild(s);
  }
  function clearGa() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) ['', '.' + location.hostname, location.hostname].forEach(function (d) {
        document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  var bar;
  var CSS = '.consent{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:50;max-width:40rem;margin:0 auto;background:var(--card,#f7f2f6);color:var(--fg,#1f1b24);border:1px solid var(--ln,#ddd5dc);border-radius:14px;padding:1rem 1.1rem;box-shadow:0 10px 34px rgba(0,0,0,.18);font:15px/1.5 var(--body,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif)}.consent p{margin:0 0 .75rem}.consent a{color:var(--ac,#9a2f6b)}.consent-btns{display:flex;gap:.6rem;flex-wrap:wrap;justify-content:flex-end}.consent button{padding:.5rem 1.1rem;cursor:pointer;font:inherit;font-weight:600;background:transparent;color:inherit;border:1px solid var(--ln,#ddd5dc);border-radius:10px}.consent button:hover{border-color:var(--ac,#9a2f6b)}.consent[hidden]{display:none!important}';
  function show() {
    var t = T[lang()];
    if (bar) bar.remove();
    if (!document.getElementById('consent-css')) {
      var st = document.createElement('style'); st.id = 'consent-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    bar = document.createElement('div');
    bar.className = 'consent'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-live', 'polite');
    bar.setAttribute('aria-label', 'Cookie');
    var p = document.createElement('p'); p.textContent = t[0] + ' ';
    var a = document.createElement('a'); a.href = '/privacy/#' + lang(); a.textContent = t[3]; p.appendChild(a);
    var row = document.createElement('div'); row.className = 'consent-btns';
    function btn(label, v) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.addEventListener('click', function () {
        var was = get(); set(v); bar.hidden = true;
        if (v === 'granted') load();
        else if (was === 'granted') { clearGa(); location.reload(); }
      });
      return b;
    }
    // stesso peso visivo per le due scelte
    row.appendChild(btn(t[2], 'denied'));
    row.appendChild(btn(t[1], 'granted'));
    bar.appendChild(p); bar.appendChild(row);
    document.body.appendChild(bar);
  }

  function init() {
    document.querySelectorAll('[data-consent-open]').forEach(function (el) {
      el.hidden = false;
      el.addEventListener('click', function (e) { e.preventDefault(); show(); });
    });
    var c = get();
    if (c === 'granted') load(); else if (c !== 'denied') show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
