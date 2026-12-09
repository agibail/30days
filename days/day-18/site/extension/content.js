// No Feed content script. Runs on every supported site at document_start.
(() => {
  const host = location.hostname;
  const site = NOFEED_SITES.find((s) => s.hosts.some((h) => host === h || host.endsWith('.' + h)));
  if (!site) return;

  const DEFAULTS = { enabled: true, sites: {}, pausedUntil: 0, blocked: 0 };
  const root = document.documentElement;
  let state = { ...DEFAULTS };
  let peekUrl = null;      // "show this feed once" lasts until you navigate away
  let shownFor = null;     // url the overlay was last counted for
  let overlay = null;

  // Recommendation blocks: one rule per selector so a selector a browser
  // doesn't understand can't knock out the rest.
  const css = document.createElement('style');
  css.id = 'nofeed-style';
  css.textContent = site.hide.map((s) => `html.nofeed-on ${s}{display:none!important}`).join('\n') +
    '\nhtml.nofeed-blocking body{visibility:hidden!important;overflow:hidden!important}';
  root.appendChild(css);

  const isActive = () =>
    state.enabled && state.sites[site.id] !== false && !(state.pausedUntil > Date.now());

  function update() {
    const on = isActive();
    root.classList.toggle('nofeed-on', on);
    if (!css.isConnected) root.appendChild(css);

    const url = new URL(location.href);
    if (on && site.redirect) {
      const to = site.redirect(url);
      if (to) { location.replace(to); return; }
    }
    const block = on && site.feed(url) && peekUrl !== location.href;
    if (peekUrl && peekUrl !== location.href) peekUrl = null;

    if (block) showOverlay(); else hideOverlay();
    if (on && site.tick) { try { site.tick(url); } catch (e) { /* page changed under us */ } }
  }

  // ---------- the search-instead screen ----------
  function showOverlay() {
    root.classList.add('nofeed-blocking');
    pauseMedia();
    if (!overlay) overlay = buildOverlay();
    if (!overlay.isConnected) root.appendChild(overlay);
    if (shownFor !== location.href) {
      shownFor = location.href;
      chrome.storage.local.get({ blocked: 0 }, (s) => chrome.storage.local.set({ blocked: s.blocked + 1 }));
      setTimeout(() => overlay.shadowRoot.querySelector('input').focus(), 50);
    }
  }

  function hideOverlay() {
    root.classList.remove('nofeed-blocking');
    if (overlay && overlay.isConnected) overlay.remove();
    shownFor = null;
  }

  function pauseMedia() {
    document.querySelectorAll('video, audio').forEach((m) => { if (!m.paused) m.pause(); });
  }

  function buildOverlay() {
    const el = document.createElement('nofeed-overlay');
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:block;';
    // Keep the site's keyboard shortcuts from eating what you type.
    ['keydown', 'keyup', 'keypress'].forEach((t) => el.addEventListener(t, (e) => e.stopPropagation()));
    const sh = el.attachShadow({ mode: 'open' });
    const alts = (site.alts || []).map((a) => `<a class="alt" href="${a.href}">${a.label} →</a>`).join('');
    sh.innerHTML = `
      <style>
        :host { all: initial; }
        .wrap { position: fixed; inset: 0; display: grid; place-items: center; padding: 24px;
          background: #f3f1ea; color: #111; font: 16px/1.45 -apple-system, BlinkMacSystemFont, "Helvetica Neue", system-ui, sans-serif; }
        @media (prefers-color-scheme: dark) { .wrap { background: #111; color: #f3f1ea; } input { background: #1c1c1c !important; color: #f3f1ea !important; border-color: #f3f1ea !important; } .peek { color: #9a968c !important; } }
        .box { width: min(560px, 100%); }
        .tag { display: inline-flex; gap: 8px; align-items: center; font: 600 11px/1 ui-monospace, Menlo, monospace;
          letter-spacing: .12em; text-transform: uppercase; }
        .dot { width: 9px; height: 9px; border-radius: 50%; background: #2ee66f; box-shadow: 0 0 0 3px rgba(46,230,111,.25); }
        h1 { font-size: clamp(28px, 5vw, 44px); line-height: 1.05; letter-spacing: -.03em; margin: 18px 0 8px; font-weight: 800; }
        p { margin: 0 0 22px; opacity: .7; }
        form { display: flex; gap: 8px; }
        input { flex: 1; min-width: 0; font: inherit; font-size: 18px; padding: 14px 16px; border: 2px solid #111;
          border-radius: 12px; background: #fff; color: #111; outline: none; }
        input:focus { box-shadow: 0 0 0 4px rgba(46,230,111,.45); }
        button { font: inherit; font-weight: 700; padding: 0 20px; border: 0; border-radius: 12px; background: #2ee66f; color: #111; cursor: pointer; }
        .alts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
        .alt { font-size: 14px; color: inherit; text-decoration: none; border: 1.5px solid currentColor; border-radius: 999px; padding: 6px 12px; }
        .alt:hover { background: #2ee66f; color: #111; border-color: #2ee66f; }
        .peek { display: inline-block; margin-top: 34px; font-size: 13px; color: #6b675e; background: none; padding: 0;
          text-decoration: underline; font-weight: 400; }
      </style>
      <div class="wrap"><div class="box">
        <span class="tag"><span class="dot"></span>No Feed is on</span>
        <h1>What are you looking for on ${site.name}?</h1>
        <p>The recommended feed is hidden. You'll see what you search for, not what's picked for you.</p>
        <form><input type="search" placeholder="Search ${site.name}" autocomplete="off" aria-label="Search ${site.name}"><button type="submit">Search</button></form>
        ${alts ? `<div class="alts">${alts}</div>` : ''}
        <button class="peek" type="button">Show the feed this once</button>
      </div></div>`;
    sh.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = sh.querySelector('input').value.trim();
      if (q) location.href = site.search.replace('%s', encodeURIComponent(q));
    });
    sh.querySelector('.peek').addEventListener('click', () => { peekUrl = location.href; update(); });
    return el;
  }

  // ---------- state + navigation ----------
  chrome.storage.local.get(DEFAULTS, (s) => { state = s; update(); });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const k in changes) state[k] = changes[k].newValue;
    update();
  });

  // Single-page sites change the URL without reloading, so keep checking.
  let last = location.href;
  setInterval(() => {
    if (location.href !== last) { last = location.href; update(); }
    else if (isActive()) {
      if (overlay && overlay.isConnected) pauseMedia();
      if (site.tick) { try { site.tick(new URL(location.href)); } catch (e) {} }
    }
    // A snooze ending is a time change, not a storage change on this side.
    root.classList.toggle('nofeed-on', isActive());
  }, 400);
  addEventListener('popstate', update);
})();
