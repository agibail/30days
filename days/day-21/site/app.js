/* Music Atlas — Day 21
   Globe of recent releases. MusicBrainz is fetched live (it allows browser
   requests); U.S. Copyright Office registrations come from copyright.js, a
   snapshot made by fetch-copyright.sh because that API blocks browsers. */

(() => {
  const $ = (s) => document.querySelector(s);
  const canvas = $('#globe');
  const ctx = canvas.getContext('2d');
  const TAU = Math.PI * 2;
  const DEG = 180 / Math.PI;

  const COLORS = { mb: '#ffb04a', cr: '#5fe3cf' };
  const VARIOUS = '89ad4ac3-39f7-470e-963a-56509c546377';
  const CITYISH = /^(City|Municipality|District)$/;

  // ---------- state ----------
  const S = {
    w: 0, h: 0, dpr: 1, base: 300,
    rot: [-15, -28, 0], scale: 300,
    lensOn: true, k: 4, R: 140,
    mouse: null, touchLens: false, dragging: false,
    windowDays: 30,
    mode: 'recent',      // 'recent' | 'year' | 'decade'
    year: 1975,
    playing: false,
    show: { mb: true, cr: true },
    selected: null,      // country cca2 chosen by click
    lastInteract: 0,
  };
  const items = [];               // every placed or unplaced release
  const byId = new Map();
  let land110, borders110, land50, borders50, statesMesh, us48;
  const countryFeat = new Map();  // ccn3 -> feature
  const stateFeat = new Map();    // state name -> feature

  // ---------- lookup tables ----------
  const C = new Map();            // cca2 -> {cca2, ccn3, name, latlng}
  const alias = new Map();        // lowercase name -> cca2
  for (const [cca2, ccn3, name, latlng, names] of window.COUNTRIES) {
    C.set(cca2, { cca2, ccn3, name, latlng });
    for (const n of names) if (n.length > 2 && !alias.has(n)) alias.set(n, cca2);
  }
  alias.set('uk', 'GB'); alias.set('england', 'GB'); alias.set('scotland', 'GB'); alias.set('wales', 'GB');
  alias.set('northern ireland', 'GB'); alias.set('korea', 'KR'); alias.set('republic of korea', 'KR');
  alias.set('the netherlands', 'NL'); alias.set('usa', 'US'); alias.set('u.s.a', 'US'); alias.set('u.s', 'US');
  alias.set('puerto rico', 'PR');

  const STATES = { AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',
    DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',
    KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',
    MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',
    NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',
    SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',
    WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming' };
  const stateByName = new Map(Object.values(STATES).map((n) => [n.toLowerCase(), n]));
  const CITY_STATE = { brooklyn: 'New York', manhattan: 'New York', 'new york city': 'New York', nyc: 'New York',
    'los angeles': 'California', 'nashville': 'Tennessee', 'atlanta': 'Georgia', 'chicago': 'Illinois' };
  const NOISE = /not known|unknown|^n\/?a$|^none$|^-+$/i;

  // ---------- helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (n) => n.toLocaleString('en-US');
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const isoDay = (d) => d.toISOString().slice(0, 10);
  const today = () => isoDay(new Date());
  const daysAgo = (n) => isoDay(new Date(Date.now() - n * 864e5));
  const prettyDate = (s) => {
    if (!s) return '';
    if (s.length === 4) return s;
    if (s.length === 7) { const d = new Date(s + '-15T12:00:00'); return isNaN(d) ? s : d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }); }
    const d = new Date(s + (s.length === 10 ? 'T12:00:00' : ''));
    if (isNaN(d)) return s;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: s.slice(0, 4) === today().slice(0, 4) ? undefined : 'numeric' });
  };
  const titleCase = (s) => (s && s === s.toUpperCase() && s.length > 3) ? s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : s;

  // Random point inside a polygon (seeded, so a release always lands in the same spot).
  function pointIn(feature, rand, fallback) {
    if (!feature) return fallback ? [fallback[1] + (rand() - .5) * .6, fallback[0] + (rand() - .5) * .6] : null;
    if (!feature._b) feature._b = d3.geoBounds(feature);
    const [[x0, y0], [x1, y1]] = feature._b;
    const x1b = x1 < x0 ? x1 + 360 : x1;
    for (let i = 0; i < 40; i++) {
      let lon = x0 + rand() * (x1b - x0); if (lon > 180) lon -= 360;
      const lat = y0 + rand() * (y1 - y0);
      if (d3.geoContains(feature, [lon, lat])) return [lon, lat];
    }
    return d3.geoCentroid(feature);
  }

  // ---------- city geocoding (Open-Meteo, free, no key) ----------
  const geo = new Map();          // "CC|state|city" -> [lon, lat] | null
  try {
    const g = JSON.parse(localStorage.getItem('musicAtlas.geo') || 'null');
    if (g) for (const [k, v] of g) geo.set(k, v);
  } catch (e) {}
  const geoWaiting = new Map();   // key -> items waiting for it
  const geoTodo = [];
  let geoActive = 0, geoDone = 0, geoTimer = 0;
  const geoKey = (it) => it.city && it.cc ? `${it.cc}|${it.state || ''}|${it.city.toLowerCase()}` : null;
  function queueGeo(key, item) {
    if (!geoWaiting.has(key)) { geoWaiting.set(key, []); geoTodo.push(key); }
    geoWaiting.get(key).push(item);
    while (geoActive < 3 && geoTodo.length) geoWorker();
  }
  async function geoWorker() {
    geoActive++;
    while (geoTodo.length) {
      const key = geoTodo.shift();
      const [cc, state, city] = key.split('|');
      let ll = null;
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&format=json&countryCode=${cc}&name=${encodeURIComponent(city)}`);
        if (r.status === 429) { geoTodo.push(key); await sleep(4000); continue; }
        const j = await r.json();
        const res = (j.results || []).filter((x) => x.country_code === cc);
        const best = (state && res.find((x) => x.admin1 === state)) || res[0];
        if (best) ll = [best.longitude, best.latitude];
      } catch (e) { await sleep(1000); }
      geo.set(key, ll);
      for (const it of geoWaiting.get(key) || []) place(it);
      geoWaiting.delete(key);
      if (++geoDone % 40 === 0) saveGeo();
      if (!geoTimer) geoTimer = setTimeout(() => { geoTimer = 0; dirty(); schedulePanel(); }, 250);
    }
    geoActive--;
    if (!geoActive) saveGeo();
  }
  function saveGeo() { try { localStorage.setItem('musicAtlas.geo', JSON.stringify([...geo.entries()].slice(-20000))); } catch (e) {} }

  function place(item) {
    const rand = rng(hash(item.id));
    const gk = geoKey(item);
    if (gk) {
      const hit = geo.get(gk);
      if (hit) { item.ll = [hit[0] + (rand() - .5) * .07, hit[1] + (rand() - .5) * .05]; item.exact = true; return; }
      if (hit === undefined) queueGeo(gk, item);
    }
    item.exact = false;
    if (item.cc === 'US') {
      const st = item.state && stateFeat.get(item.state);
      item.ll = pointIn(st || us48, rand, C.get('US').latlng);
    } else if (item.cc && C.has(item.cc)) {
      const c = C.get(item.cc);
      item.ll = pointIn(countryFeat.get(c.ccn3), rand, c.latlng);
    } else item.ll = null;
  }

  function add(item) {
    if (byId.has(item.id)) return false;
    byId.set(item.id, item); items.push(item);
    if (land110) place(item);
    return true;
  }

  // ---------- copyright snapshot ----------
  function resolveCopyrightPlace(tail) {
    if (!tail) return {};
    const toks = tail.filter((t) => !NOISE.test(t.trim()));
    let cc = null, state = null; const rest = [];
    for (let i = toks.length - 1; i >= 0; i--) {
      const t = toks[i].trim(), lo = t.toLowerCase().replace(/\.$/, '');
      if (!state && (!cc || cc === 'US')) {
        if (t.length === 2 && STATES[t.toUpperCase()]) { state = STATES[t.toUpperCase()]; cc = 'US'; continue; }
        if (stateByName.has(lo)) { state = stateByName.get(lo); cc = 'US'; continue; }
      }
      if (!cc && alias.has(lo)) { cc = alias.get(lo); continue; }
      if (!cc && t.length === 2 && C.has(t.toUpperCase())) { cc = t.toUpperCase(); continue; }
      rest.unshift(titleCase(t));
    }
    if (!cc && rest.length) { const s = CITY_STATE[rest[rest.length - 1].toLowerCase()]; if (s) { cc = 'US'; state = s; } }
    const city = rest.length ? rest[rest.length - 1] : null;
    const label = [city, state || (cc && cc !== 'US' ? C.get(cc)?.name : null)].filter(Boolean).join(', ') + (cc === 'US' && state ? '' : '');
    return { cc, state, city, placeName: label || (cc ? C.get(cc)?.name : null) };
  }

  for (const r of window.COPYRIGHT || []) {
    const p = resolveCopyrightPlace(r.place);
    add({
      id: 'cr:' + r.id, src: 'cr', title: titleCase(r.title), who: r.claimant, date: r.registered,
      kind: r.kind + (r.published ? ' · published ' + prettyDate(r.published) : ' · unpublished'),
      reg: r.id, cc: p.cc, state: p.state, city: p.city, placeName: p.placeName,
      url: r.rid ? 'https://publicrecords.copyright.gov/detailed-record/' + encodeURIComponent(r.rid) : 'https://publicrecords.copyright.gov/',
    });
  }

  // ---------- MusicBrainz + ListenBrainz (live) ----------
  // ListenBrainz "fresh releases" lists every MusicBrainz release with an exact
  // date in the window, in one request. Most digital releases are marked
  // "Worldwide", so each release is placed where its artist is from, looked up
  // in MusicBrainz 100 artists at a time.
  const MB = 'https://musicbrainz.org/ws/2/';
  const LB = 'https://api.listenbrainz.org/1/explore/fresh-releases/';
  let mbQueue = Promise.resolve(), mbLast = 0, mbGen = 0;
  function mb(path) {
    const run = async () => {
      for (let attempt = 0; attempt < 6; attempt++) {
        const wait = mbLast + 1100 - Date.now(); if (wait > 0) await sleep(wait);
        mbLast = Date.now();
        try {
          const r = await fetch(MB + path, { headers: { Accept: 'application/json' } });
          if (r.status === 503 || r.status === 429) { await sleep(1500 * (attempt + 1)); continue; }
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return await r.json();
        } catch (e) { if (attempt === 5) throw e; await sleep(1500); }
      }
      throw new Error('MusicBrainz is busy');
    };
    const p = mbQueue.then(run, run); mbQueue = p.catch(() => {}); return p;
  }

  // artist id -> {cc, placeName} or null (looked up, no country). Kept between visits.
  const artistInfo = new Map();
  try {
    const saved = JSON.parse(localStorage.getItem('musicAtlas.artists2') || 'null');
    if (saved && Date.now() - saved.t < 14 * 864e5) for (const [k, v] of saved.a) artistInfo.set(k, v);
  } catch (e) {}
  function saveArtists() {
    try {
      const a = [...artistInfo.entries()].slice(-30000);
      localStorage.setItem('musicAtlas.artists2', JSON.stringify({ t: Date.now(), a }));
    } catch (e) {}
  }

  function applyArtist(it) {
    const info = artistInfo.get(it.artistId);
    if (info === undefined) return;
    it.looked = true;
    if (info && info.cc) { it.cc = info.cc; it.city = info.city; it.state = info.state; it.placeName = info.placeName; it.via = 'artist'; if (land110) place(it); }
  }

  const mbState = { total: 0, days: 0, loading: false, looked: 0, toLook: 0 };

  async function loadFresh(days) {
    const gen = ++mbGen;
    mbState.loading = true;
    setStatus(`Asking ListenBrainz for every release in the last ${days} days…`);
    let j;
    try {
      const r = await fetch(`${LB}?days=${days}&past=true&future=false&sort=release_date`);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      j = await r.json();
    } catch (e) { setStatus('ListenBrainz didn’t answer (' + esc(e.message) + '). Reload to try again.'); mbState.loading = false; return; }
    if (gen !== mbGen) return;
    const rels = (j.payload && j.payload.releases) || [];
    mbState.total = Math.max(mbState.total, rels.length); mbState.days = Math.max(mbState.days, days);
    for (const r of rels) {
      if (!r.release_date || r.release_date > today()) continue;
      const it = {
        id: 'mb:' + r.release_mbid, src: 'mb', title: r.release_name, who: r.artist_credit_name, date: r.release_date,
        kind: [r.release_group_primary_type, r.release_group_secondary_type].filter(Boolean).join(' · '),
        artistId: (r.artist_mbids || [])[0], cc: null, placeName: null,
        listens: r.listen_count,
        url: 'https://musicbrainz.org/release/' + r.release_mbid,
        cover: r.caa_id ? `https://coverartarchive.org/release/${r.caa_release_mbid}/${r.caa_id}-250.jpg` : null,
      };
      if (add(it)) applyArtist(it);
    }
    refresh();
    await resolveArtists(gen);
    mbState.loading = false;
    if (gen === mbGen) setStatus(statusLine());
  }

  // ---------- all time: sample MusicBrainz year by year ----------
  // A year can hold tens of thousands of releases, but MusicBrainz search only
  // hands out the first few hundred of any query. So each year is sampled
  // country by country: one worldwide page, then a page per country in turn.
  const periods = new Map();      // "y1975" / "d1970" -> {count, done:Set of query keys}
  const SAMPLE_ORDER = ['', 'JP', 'BR', 'GB', 'DE', 'FR', 'NG', 'IN', 'MX', 'RU', 'IT', 'JM', 'AR', 'KR', 'SE', 'NL', 'ZA', 'TR',
    'CU', 'GH', 'EG', 'ES', 'CA', 'AU', 'PL', 'GR', 'IR', 'ID', 'PH', 'CO', 'FI', 'NO', 'DK', 'BE', 'PT', 'HU', 'CZ', 'RS', 'KE',
    'SN', 'CL', 'PE', 'VE', 'TW', 'HK', 'CN', 'TH', 'VN', 'NZ', 'IE', 'AT', 'CH', 'RO', 'BG', 'UA', 'IL', 'LB', 'PK', 'DZ', 'MA',
    'CD', 'ML', 'ET', 'TZ', 'US'];
  // Historic codes MusicBrainz still uses -> today's country
  const OLD_CC = { SU: 'RU', DD: 'DE', YU: 'RS', CS: 'CZ' };
  const queryCountry = (cc, y) => y < 1992 ? ({ RU: 'SU', RS: 'YU', CZ: 'CS' }[cc] || cc) : cc;
  const decadeOf = (y) => Math.floor(y / 10) * 10;
  const periodKey = () => S.mode === 'decade' ? 'd' + decadeOf(S.year) : 'y' + S.year;
  function periodLabel() {
    if (S.mode === 'recent') return `the last ${S.windowDays} days`;
    return S.mode === 'decade' ? `the ${decadeOf(S.year)}s` : String(S.year);
  }
  const BAD_CC = new Set(['XW', 'XE', 'XU', 'XG']);

  function fromSearch(r) {
    const ev = (r['release-events'] || [])[0];
    let cc = r.country || ev?.area?.['iso-3166-1-codes']?.[0] || null;
    if (OLD_CC[cc]) cc = OLD_CC[cc];
    if (BAD_CC.has(cc) || !C.has(cc)) cc = null;
    const credit = (r['artist-credit'] || []).map((a) => a.name + (a.joinphrase || '')).join('');
    const rg = r['release-group'] || {};
    return {
      id: 'mb:' + r.id, src: 'mb', title: r.title, who: credit, date: r.date,
      kind: [rg['primary-type'], ...(rg['secondary-types'] || []), (r.media || [])[0]?.format].filter(Boolean).join(' · '),
      artistId: (r['artist-credit'] || [])[0]?.artist?.id,
      cc, placeName: cc ? C.get(cc).name : null, via: cc ? 'release' : null,
      url: 'https://musicbrainz.org/release/' + r.id,
      cover: 'https://coverartarchive.org/release/' + r.id + '/front-250',
    };
  }

  async function loadPeriod(pages, opts = {}) {
    const gen = ++mbGen;
    const key = periodKey(), label = periodLabel();
    const dq = S.mode === 'decade' ? `date:[${decadeOf(S.year)} TO ${decadeOf(S.year) + 9}]` : `date:${S.year}`;
    const P = periods.get(key) || { count: null, done: new Set() };
    periods.set(key, P);
    mbState.loading = true;
    const todo = SAMPLE_ORDER.filter((c) => !P.done.has(c)).slice(0, pages);
    let fails = 0;
    for (let i = 0; i < todo.length; i++) {
      if (gen !== mbGen) return;
      const cc = todo[i];
      setStatus(`Sampling <b>${esc(label)}</b> · ${cc ? esc(C.get(cc).name) : 'worldwide'} (${i + 1} of ${todo.length})…`);
      try {
        const q = dq + (cc ? ` AND country:${queryCountry(cc, S.year)}` : '');
        const j = await mb(`release?fmt=json&limit=100&query=${encodeURIComponent(q)}`);
        if (gen !== mbGen) return;
        if (!cc) P.count = j.count;
        P.done.add(cc); fails = 0;
        for (const r of j.releases || []) {
          if (!r.date) continue;
          const it = fromSearch(r);
          if (add(it)) applyArtist(it);
        }
        refresh();
      } catch (e) {
        if (++fails >= 3) { if (gen === mbGen) setStatus('MusicBrainz is busy right now. Give it a minute, then press load more.'); break; }
      }
    }
    if (gen !== mbGen) return;
    if (!opts.skipArtists) await resolveArtists(gen);
    mbState.loading = false;
    if (gen === mbGen) setStatus(statusLine());
  }

  async function resolveArtists(gen) {
    // releases in the period on screen first, newest first
    const todo = [];
    const seen = new Set();
    for (const it of items.filter((i) => i.src === 'mb' && i.artistId && !artistInfo.has(i.artistId) && inWindow(i)).sort((a, b) => b.date.localeCompare(a.date))) {
      if (it.artistId === VARIOUS) { artistInfo.set(VARIOUS, null); continue; }
      if (!seen.has(it.artistId)) { seen.add(it.artistId); todo.push(it.artistId); }
    }
    mbState.toLook = todo.length; mbState.looked = 0;
    for (let i = 0; i < todo.length && gen === mbGen; i += 100) {
      const ids = todo.slice(i, i + 100);
      setStatus(`Finding where the artists are from · <b>${fmt(Math.min(i + 100, todo.length))}</b> of ${fmt(todo.length)} looked up in MusicBrainz…`);
      try {
        const j = await mb('artist?fmt=json&limit=100&query=' + encodeURIComponent('arid:(' + ids.join(' OR ') + ')'));
        for (const a of j.artists || []) {
          let cc = a.country || a.area?.['iso-3166-1-codes']?.[0] || alias.get((a.area?.name || '').toLowerCase()) || null;
          if (cc && !C.has(cc)) cc = null;
          const cname = cc && C.get(cc).name;
          const cityArea = [a['begin-area'], a.area].find((x) => x && CITYISH.test(x.type || ''));
          const sub = [a['begin-area'], a.area].find((x) => x && /Subdivision|County/.test(x.type || ''));
          const city = cityArea ? cityArea.name : null;
          const state = cc === 'US' && sub && stateByName.has(sub.name.toLowerCase()) ? sub.name : null;
          artistInfo.set(a.id, cc ? { cc, city, state, placeName: [city, state, cname].filter(Boolean).join(', ') } : null);
        }
        ids.forEach((id) => { if (!artistInfo.has(id)) artistInfo.set(id, null); });
        for (const it of items) if (it.src === 'mb' && !it.looked && ids.includes(it.artistId)) applyArtist(it);
        mbState.looked = i + ids.length;
        refresh();
        if ((i / 100) % 5 === 4) saveArtists();
      } catch (e) { console.warn(e); await sleep(3000); }
    }
    saveArtists();
  }

  function statusLine() {
    const mbs = items.filter((i) => i.src === 'mb' && inWindow(i));
    const placed = mbs.filter((i) => i.ll).length;
    let s;
    if (S.mode === 'recent') {
      s = `<b>${fmt(mbs.length)}</b> releases in the last ${S.windowDays} days · <b>${fmt(placed)}</b> placed by where the artist is from`;
    } else {
      const P = periods.get(periodKey());
      s = `<b>${fmt(mbs.length)}</b> releases from ${esc(periodLabel())}` +
        (P && P.count ? `, sampled country by country from the ${fmt(P.count)} MusicBrainz knows` : '') +
        ` · <b>${fmt(placed)}</b> placed`;
      if (P && P.done.size < SAMPLE_ORDER.length) s += ` · <button class="linkish" id="more">sample 6 more countries</button>`;
    }
    if (mbs.length - placed) s += ` · ${fmt(mbs.length - placed)} with no known place`;
    const cr = window.COPYRIGHT_FETCHED ? ` · copyright snapshot ${prettyDate(window.COPYRIGHT_FETCHED)}` : '';
    return s + cr;
  }
  let statusEl = $('#status');
  function setStatus(html) { statusEl.innerHTML = html; }

  function inWindow(it) {
    if (!it.date) return false;
    if (S.mode === 'recent') { const from = daysAgo(S.windowDays); return it.date >= from.slice(0, it.date.length); }
    const y = +it.date.slice(0, 4);
    return S.mode === 'decade' ? decadeOf(y) === decadeOf(S.year) : y === S.year;
  }
  const visible = (it) => S.show[it.src] && inWindow(it);

  // ---------- geometry ----------
  const proj = d3.geoOrthographic().precision(0.4).clipAngle(90);
  const path = d3.geoPath(proj, ctx);
  const graticule = d3.geoGraticule10();
  const graticuleFine = d3.geoGraticule().step([2, 2])();

  function resize() {
    S.dpr = Math.min(window.devicePixelRatio || 1, 2);
    S.w = innerWidth; S.h = innerHeight;
    canvas.width = S.w * S.dpr; canvas.height = S.h * S.dpr;
    const narrow = S.w <= 820;
    const old = S.base;
    S.base = narrow ? Math.min(S.w * .44, S.h * .26) : Math.min((S.w - 380) * .42, S.h * .40);
    S.scale = S.scale / old * S.base || S.base;
    S.R = narrow ? 96 : 140;
    dirty();
  }
  function center() {
    const narrow = S.w <= 820;
    return narrow ? [S.w / 2, S.h * .34] : [(S.w - 360) / 2 + 10, S.h / 2];
  }
  function setupProj() { proj.rotate(S.rot).scale(S.scale).translate(center()); }

  // ---------- drawing ----------
  let needs = true;
  const dirty = () => { needs = true; };

  // Filled dots: placed at the artist's / claimant's city.
  // Rings: only the country is known, so the spot inside it is arbitrary.
  function drawDots(p, list, r, glow) {
    ctx.globalCompositeOperation = 'lighter';
    const c = p.rotate(); const cen = [-c[0], -c[1]];
    const lim = p === proj ? Math.PI / 2 : p._ang;
    for (const src of ['cr', 'mb']) {
      for (const exact of [true, false]) {
        if (glow && !exact) continue;
        ctx.fillStyle = ctx.strokeStyle = COLORS[src];
        ctx.globalAlpha = glow ? .22 : exact ? .9 : .5;
        ctx.lineWidth = Math.max(.8, r * .45);
        const rr = exact ? r : r * .85;
        ctx.beginPath();
        for (const it of list) {
          if (it.src !== src || !it.ll || !!it.exact !== exact) continue;
          if (d3.geoDistance(it.ll, cen) > lim) continue;
          const [x, y] = p(it.ll);
          ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, TAU);
        }
        exact ? ctx.fill() : ctx.stroke();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  function draw() {
    setupProj();
    const W = S.w, H = S.h, [cx, cy] = center();
    ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // atmosphere
    const g = ctx.createRadialGradient(cx, cy, S.scale * .9, cx, cy, S.scale * 1.35);
    g.addColorStop(0, 'rgba(120,140,200,.16)'); g.addColorStop(1, 'rgba(120,140,200,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.beginPath(); path({ type: 'Sphere' });
    const og = ctx.createRadialGradient(cx - S.scale * .3, cy - S.scale * .35, S.scale * .1, cx, cy, S.scale);
    og.addColorStop(0, '#141b2b'); og.addColorStop(1, '#0a0e18');
    ctx.fillStyle = og; ctx.fill();

    ctx.beginPath(); path(graticule); ctx.strokeStyle = 'rgba(233,230,223,.05)'; ctx.lineWidth = 1; ctx.stroke();

    const zoomed = S.scale > S.base * 2.6 && land50;
    if (land110) {
      ctx.beginPath(); path(zoomed ? land50 : land110); ctx.fillStyle = '#1c2232'; ctx.fill();
      ctx.beginPath(); path(zoomed ? borders50 : borders110); ctx.strokeStyle = 'rgba(233,230,223,.16)'; ctx.lineWidth = .6; ctx.stroke();
      if (statesMesh && S.scale > S.base * 1.8) { ctx.beginPath(); path(statesMesh); ctx.strokeStyle = 'rgba(233,230,223,.08)'; ctx.stroke(); }
    }
    if (S.selected) {
      const f = countryFeat.get(C.get(S.selected)?.ccn3);
      if (f) { ctx.beginPath(); path(f); ctx.strokeStyle = 'rgba(233,230,223,.6)'; ctx.lineWidth = 1.2; ctx.stroke(); }
    }

    const list = items.filter(visible);
    const zr = Math.sqrt(S.scale / S.base);
    drawDots(proj, list, Math.min(7, 3.2 * zr), true);
    drawDots(proj, list, Math.min(3.2, 1.1 * zr), false);

    ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = 'rgba(233,230,223,.18)'; ctx.lineWidth = 1; ctx.stroke();

    if (lensActive()) drawLens(list);
  }

  function lensGeo() {
    if (!S.mouse) return null;
    setupProj();
    const g = proj.invert(S.mouse);
    if (!g || isNaN(g[0])) return null;
    // invert returns a point even outside the disc; check it's on the visible side
    const c = proj.rotate();
    if (d3.geoDistance(g, [-c[0], -c[1]]) > Math.PI / 2 - 1e-3) return null;
    const [x, y] = proj(g); if (Math.hypot(x - S.mouse[0], y - S.mouse[1]) > 1) return null;
    return g;
  }
  const lensActive = () => S.lensOn && S.mouse && !S.dragging && lensGeo();

  function lensProjection(g) {
    const sc = S.scale * S.k;
    const ang = Math.min(Math.PI / 2, (S.R / sc) * 1.15);
    const L = d3.geoOrthographic().rotate([-g[0], -g[1]]).scale(sc).translate(S.mouse).clipAngle(ang * DEG).precision(0.25);
    L._ang = ang;
    return L;
  }

  function placeAt(g) {
    for (const f of stateFeat.values()) if (S.scale * S.k > S.base * 3 && d3.geoContains(f, g)) return f.properties.name + ', United States';
    for (const f of countryFeat.values()) if (d3.geoContains(f, g)) return f.properties.name;
    return null;
  }

  function drawLens(list) {
    const g = lensGeo(); if (!g) return;
    const [mx, my] = S.mouse, R = S.R;
    const L = lensProjection(g), lp = d3.geoPath(L, ctx);

    ctx.save();
    // shadow
    ctx.beginPath(); ctx.arc(mx, my + 6, R + 2, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.filter = 'blur(10px)'; ctx.fill(); ctx.filter = 'none';
    ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.clip();
    ctx.fillStyle = '#05060a'; ctx.fillRect(mx - R, my - R, R * 2, R * 2);
    ctx.beginPath(); lp({ type: 'Sphere' }); ctx.fillStyle = '#111a2c'; ctx.fill();
    ctx.beginPath(); lp(S.scale * S.k > S.base * 8 ? graticuleFine : graticule); ctx.strokeStyle = 'rgba(233,230,223,.07)'; ctx.lineWidth = 1; ctx.stroke();
    const L50 = land50 || land110, B50 = borders50 || borders110;
    if (L50) {
      ctx.beginPath(); lp(L50); ctx.fillStyle = '#262f45'; ctx.fill();
      ctx.beginPath(); lp(B50); ctx.strokeStyle = 'rgba(233,230,223,.35)'; ctx.lineWidth = .8; ctx.stroke();
      if (statesMesh) { ctx.beginPath(); lp(statesMesh); ctx.strokeStyle = 'rgba(233,230,223,.18)'; ctx.lineWidth = .7; ctx.stroke(); }
    }

    const inLens = list.filter((it) => it.ll && d3.geoDistance(it.ll, g) < L._ang);
    drawDots(L, inLens, 8, true);
    drawDots(L, inLens, 3.2, false);

    // labels for the newest releases under the glass
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    const taken = [];
    const sorted = inLens.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 60);
    let shown = 0;
    for (const it of sorted) {
      if (shown >= 14) break;
      const [x, y] = L(it.ll);
      if (Math.hypot(x - mx, y - my) > R - 12) continue;
      let text = it.title.length > 24 ? it.title.slice(0, 23) + '…' : it.title;
      const w = ctx.measureText(text).width + 8;
      const box = [x + 6, y - 7, w, 14];
      if (box[0] + w > mx + R - 4) box[0] = x - 6 - w;
      if (taken.some((t) => box[0] < t[0] + t[2] && box[0] + w > t[0] && box[1] < t[1] + t[3] && box[1] + 14 > t[1])) continue;
      taken.push(box);
      ctx.fillStyle = 'rgba(6,7,11,.78)'; ctx.fillRect(box[0], box[1], box[2], box[3]);
      ctx.fillStyle = COLORS[it.src]; ctx.fillText(text, box[0] + 4, y);
      shown++;
    }
    // glass sheen
    const sh = ctx.createLinearGradient(mx - R, my - R, mx + R * .2, my + R * .2);
    sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = sh; ctx.fillRect(mx - R, my - R, R * 2, R * 2);
    ctx.restore();

    ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.strokeStyle = 'rgba(233,230,223,.85)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(mx, my, R + 4, 0, TAU); ctx.strokeStyle = 'rgba(233,230,223,.15)'; ctx.lineWidth = 6; ctx.stroke();
    // crosshair
    ctx.strokeStyle = 'rgba(233,230,223,.5)'; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(mx - 5, my); ctx.lineTo(mx + 5, my); ctx.moveTo(mx, my - 5); ctx.lineTo(mx, my + 5); ctx.stroke();

    // caption under the lens
    const key = lensKey(g);
    if (key !== lensCache.key) { lensCache.key = key; lensCache.place = placeAt(g); }
    const name = lensCache.place || nearName(inLens) || 'Open water';
    const cap = `${name} · ${inLens.length} here · ${S.k}×`;
    ctx.font = '500 11px "JetBrains Mono", monospace';
    const cw = ctx.measureText(cap).width + 18;
    let cyy = my + R + 18; if (cyy > S.h - 12) cyy = my - R - 18;
    ctx.fillStyle = 'rgba(6,7,11,.85)'; roundRect(mx - cw / 2, cyy - 11, cw, 22, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(233,230,223,.25)'; ctx.stroke();
    ctx.fillStyle = '#e9e6df'; ctx.textAlign = 'center'; ctx.fillText(cap, mx, cyy + .5); ctx.textAlign = 'left';
  }
  function nearName(rows) {
    const n = new Map();
    for (const r of rows) if (r.cc) n.set(r.cc, (n.get(r.cc) || 0) + 1);
    const top = [...n.entries()].sort((a, b) => b[1] - a[1])[0];
    return top ? 'Off ' + C.get(top[0]).name : null;
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  // ---------- panel ----------
  const lensCache = { key: '', place: null, t: 0 };
  const lensKey = (g) => Math.round(g[0] * 8) + ',' + Math.round(g[1] * 8) + ',' + S.k;
  let panelKey = '';
  const listEl = $('#list');

  function refresh() { dirty(); updateCounts(); schedulePanel(); }
  function updateCounts() {
    $('#n-mb').textContent = fmt(items.filter((i) => i.src === 'mb' && inWindow(i)).length);
    $('#n-cr').textContent = fmt(items.filter((i) => i.src === 'cr' && inWindow(i)).length);
  }

  let panelTimer = 0;
  function schedulePanel() { if (!panelTimer) panelTimer = setTimeout(() => { panelTimer = 0; renderPanel(); }, 120); }

  function renderPanel() {
    const list = items.filter(visible);
    const g = lensActive() ? lensGeo() : null;
    let kicker, title, sub = '', rows, count, showBars = false;

    if (g) {
      const ang = lensProjection(g)._ang;
      rows = list.filter((it) => it.ll && d3.geoDistance(it.ll, g) < ang);
      const key = lensKey(g);
      if (key !== lensCache.key) { lensCache.key = key; lensCache.place = placeAt(g); }
      kicker = 'Under the lens'; title = lensCache.place || nearName(rows) || 'Open water';
      count = rows.length;
      const cities = new Map();
      for (const r of rows) if (r.exact && r.city) cities.set(r.city, (cities.get(r.city) || 0) + 1);
      const top = [...cities.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4).map(([c, n]) => `${esc(c)} ${n}`);
      sub = `${g[1].toFixed(2)}°, ${g[0].toFixed(2)}° · about ${fmt(Math.round(ang * 6371 * 2))} km across` + (top.length ? `<br>${top.join(' · ')}` : '');
    } else if (S.selected) {
      const c = C.get(S.selected);
      rows = list.filter((it) => it.cc === S.selected);
      kicker = 'Country'; title = c.name; count = rows.length;
      sub = `<button id="fly">Show it on the globe</button> · <button id="clear">Back to the whole world</button>`;
    } else {
      rows = list; kicker = S.mode === 'recent' ? 'Newest everywhere' : 'Released in ' + periodLabel(); title = 'The whole world'; count = rows.length; showBars = true;
      sub = `${fmt(new Set(rows.map((r) => r.cc).filter(Boolean)).size)} countries · hover the globe to look closer`;
    }
    rows = rows.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.id.localeCompare(b.id));

    const key = [kicker, title, count, rows.slice(0, 60).map((r) => r.id).join('|'), sub].join('#');
    if (key === panelKey) return; panelKey = key;

    $('#p-kicker').textContent = kicker;
    $('#p-title').textContent = title;
    $('#p-count').textContent = count ? fmt(count) + (count === 1 ? ' release' : ' releases') : '';
    $('#p-sub').innerHTML = sub;

    let html = '';
    if (showBars) html += barsHTML(rows);
    if (!rows.length) html += `<div class="empty">${g ? 'Nothing logged right here. Zoom out the lens or drift toward a city.' : (mbState.loading ? 'Loading…' : 'Nothing yet for this window.')}</div>`;
    for (const it of rows.slice(0, 60)) html += itemHTML(it);
    if (rows.length > 60) html += `<div class="empty">+ ${fmt(rows.length - 60)} more. Zoom in to narrow it down.</div>`;
    listEl.innerHTML = html;
    if (!g) listEl.scrollTop = 0;
  }

  function barsHTML(rows) {
    const counts = new Map();
    for (const r of rows) if (r.cc) { const c = counts.get(r.cc) || { mb: 0, cr: 0 }; c[r.src]++; counts.set(r.cc, c); }
    const top = [...counts.entries()].map(([cc, c]) => [cc, c, c.mb + c.cr]).sort((a, b) => b[2] - a[2]).slice(0, 8);
    if (!top.length) return '';
    const max = top[0][2];
    return '<div class="bars">' + top.map(([cc, c, n]) => `
      <button class="bar" data-cc="${cc}"><span class="name">${esc(C.get(cc).name)}</span><span class="n">${fmt(n)}</span>
        <span class="track"><i style="width:${c.mb / max * 100}%;background:var(--mb)"></i><i style="width:${c.cr / max * 100}%;background:var(--cr)"></i></span></button>`).join('') + '</div>';
  }

  function itemHTML(it) {
    let pn = it.placeName;
    if (it.via === 'artist' && it.city && geo.get(geoKey(it)) === null) pn = [it.state, C.get(it.cc).name].filter(Boolean).join(', ');
    const where = pn ? (it.via === 'artist' ? `artist from ${pn}` : it.via === 'release' ? `released in ${pn}` : pn) : 'place unknown';
    const srcName = it.src === 'mb' ? 'MusicBrainz' : 'U.S. copyright ' + esc(it.reg);
    return `<a class="item" href="${esc(it.url)}" target="_blank" rel="noopener">
      <span class="art ${it.src}">${it.cover ? `<img loading="lazy" alt="" src="${esc(it.cover)}" onerror="this.remove()">` : ''}</span>
      <span><div class="t">${esc(it.title)}</div>
      <div class="m">${esc(it.who || '')}</div>
      <div class="m">${esc(prettyDate(it.date))} · ${esc(where)}${it.kind ? ' · ' + esc(it.kind) : ''}</div>
      <div class="m"><span class="src ${it.src}">${srcName}</span></div></span></a>`;
  }

  listEl.addEventListener('click', (e) => {
    const bar = e.target.closest('.bar'); if (bar) { selectCountry(bar.dataset.cc, true); return; }
  });
  $('#p-sub').addEventListener('click', (e) => {
    if (e.target.id === 'clear') { S.selected = null; panelKey = ''; refresh(); }
    if (e.target.id === 'fly' && S.selected) selectCountry(S.selected, true);
  });

  function selectCountry(cc, fly) {
    S.selected = cc; panelKey = '';
    if (fly) {
      const c = C.get(cc), f = countryFeat.get(c.ccn3);
      const target = f ? d3.geoCentroid(f) : [c.latlng[1], c.latlng[0]];
      flyTo(target, Math.max(S.scale, S.base * 2.4));
    }
    refresh();
  }

  function flyTo([lon, lat], scale) {
    const r0 = S.rot.slice(), s0 = S.scale;
    let dl = (-lon - r0[0]); dl = ((dl + 540) % 360) - 180;
    const r1 = [r0[0] + dl, -lat, 0];
    const t0 = performance.now(), dur = 1100;
    S.lastInteract = t0;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = d3.easeCubicInOut(k);
      S.rot = [r0[0] + (r1[0] - r0[0]) * e, r0[1] + (r1[1] - r0[1]) * e, 0];
      S.scale = s0 * Math.pow(scale / s0, e);
      S.lastInteract = performance.now(); dirty();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- interaction ----------
  const pointers = new Map();
  let downAt = null, pinch = null;

  function clampScale(s) { return Math.max(S.base * .8, Math.min(S.base * 60, s)); }
  function zoomAt(factor, at) {
    setupProj();
    const g = at && proj.invert(at);
    S.scale = clampScale(S.scale * factor);
    if (g && !isNaN(g[0])) {
      // keep the point under the cursor in place
      for (let i = 0; i < 3; i++) {
        setupProj();
        const p = proj(g); if (!p) break;
        S.rot[0] += (at[0] - p[0]) / S.scale * DEG * .9;
        S.rot[1] = Math.max(-90, Math.min(90, S.rot[1] - (at[1] - p[1]) / S.scale * DEG * .9));
      }
    }
    S.lastInteract = performance.now(); dirty(); schedulePanel();
  }

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    if (e.shiftKey && S.lensOn) { setPower(S.k * Math.exp(-d * .004)); return; }
    zoomAt(Math.exp(-d * (e.ctrlKey ? .012 : .0022)), [e.clientX, e.clientY]);
  }, { passive: false });

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    downAt = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, type: e.pointerType };
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: S.scale }; }
  });
  canvas.addEventListener('pointermove', (e) => {
    const prev = pointers.get(e.pointerId);
    if (e.pointerType === 'mouse') S.mouse = [e.clientX, e.clientY];
    if (prev) {
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        S.scale = clampScale(pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d);
      } else {
        const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
        if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4) { downAt.moved = true; S.dragging = true; canvas.classList.add('dragging'); }
        if (S.dragging) {
          const k = DEG / S.scale;
          S.rot[0] += dx * k; S.rot[1] = Math.max(-90, Math.min(90, S.rot[1] - dy * k));
          if (e.pointerType !== 'mouse') S.touchLens = false, S.mouse = null;
        }
      }
      S.lastInteract = performance.now();
    }
    canvas.classList.toggle('lens', !!(S.lensOn && lensGeo()) && !S.dragging);
    dirty(); schedulePanel();
  });
  const end = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (downAt && !downAt.moved && pointers.size === 0) {
      const at = [e.clientX, e.clientY];
      if (downAt.type !== 'mouse') { S.mouse = at; S.touchLens = true; }
      setupProj();
      const g = proj.invert(at);
      if (g && !isNaN(g[0])) {
        const f = [...countryFeat.values()].find((f) => d3.geoContains(f, g));
        const cc = f && f.cca2;
        if (cc && downAt.type === 'mouse') selectCountry(cc, false);
        else if (cc && downAt.type !== 'mouse') { S.selected = cc; panelKey = ''; }
      }
    }
    if (pointers.size === 0) { S.dragging = false; canvas.classList.remove('dragging'); downAt = null; }
    dirty(); schedulePanel();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { S.mouse = null; dirty(); schedulePanel(); } });

  function setPower(k) {
    S.k = Math.round(Math.max(2, Math.min(12, k)) * 2) / 2;
    $('#lens-power').value = S.k; $('#lens-x').textContent = S.k + '×';
    dirty(); schedulePanel();
  }
  $('#lens-power').addEventListener('input', (e) => setPower(+e.target.value));
  function setLens(on) { S.lensOn = on; $('#lens-toggle').setAttribute('aria-pressed', on); $('#lens-toggle').textContent = on ? 'On' : 'Off'; canvas.classList.toggle('lens', on && !!lensGeo()); dirty(); schedulePanel(); }
  $('#lens-toggle').addEventListener('click', () => setLens(!S.lensOn));
  addEventListener('keydown', (e) => {
    if (e.target.matches('input')) return;
    if (e.key === 'l' || e.key === 'L') setLens(!S.lensOn);
    if (e.key === ']' || e.key === '=') setPower(S.k + .5);
    if (e.key === '[' || e.key === '-') setPower(S.k - .5);
    if (e.key === 'Escape') { S.selected = null; panelKey = ''; refresh(); }
  });

  document.querySelectorAll('[data-src]').forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on); S.show[b.dataset.src] = on; panelKey = ''; refresh();
  }));
  const eraEl = $('#era'), yearEl = $('#year'), spanEl = $('#span'), playEl = $('#play'), timelineEl = $('#timeline');
  function showEra() {
    eraEl.textContent = S.mode === 'recent' ? '' : S.mode === 'decade' ? decadeOf(S.year) + 's' : S.year;
    timelineEl.hidden = S.mode === 'recent';
    yearEl.value = S.year;
    spanEl.setAttribute('aria-pressed', S.mode === 'decade');
  }
  function periodChanged(pages) {
    panelKey = ''; showEra(); refresh();
    const P = periods.get(periodKey());
    if (!P || !P.done.size) loadPeriod(pages);
    else { mbGen++; setStatus(statusLine()); resolveArtists(mbGen).then(() => setStatus(statusLine())); }
  }
  document.querySelectorAll('[data-window]').forEach((b) => b.addEventListener('click', () => {
    stopPlay();
    document.querySelectorAll('[data-window]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    if (b.dataset.window === 'all') {
      if (S.mode !== 'recent') return;
      S.mode = S.lastHistMode || 'year';
      periodChanged(6);
      return;
    }
    const days = +b.dataset.window;
    if (S.mode !== 'recent') S.lastHistMode = S.mode;
    const wasRecent = S.mode === 'recent';
    if (wasRecent && days === S.windowDays) return;
    S.mode = 'recent'; S.windowDays = days; panelKey = ''; showEra();
    if (days > mbState.days) loadFresh(days);
    else { const g = ++mbGen; resolveArtists(g).then(() => { if (g === mbGen) setStatus(statusLine()); }); setStatus(statusLine()); }
    refresh();
  }));
  let yearTimer = 0;
  yearEl.addEventListener('input', () => {
    stopPlay();
    S.year = +yearEl.value; showEra(); panelKey = ''; refresh();
    clearTimeout(yearTimer); yearTimer = setTimeout(() => periodChanged(5), 350);
  });
  spanEl.addEventListener('click', () => {
    stopPlay();
    S.mode = S.mode === 'decade' ? 'year' : 'decade';
    periodChanged(S.mode === 'decade' ? 8 : 5);
  });
  function stopPlay() { if (!S.playing) return; S.playing = false; playEl.textContent = '▶ Play'; playEl.setAttribute('aria-pressed', false); }
  playEl.addEventListener('click', async () => {
    if (S.playing) { stopPlay(); periodChanged(5); return; }
    S.playing = true; playEl.textContent = '❚❚ Pause'; playEl.setAttribute('aria-pressed', true);
    const step = S.mode === 'decade' ? 10 : 1;
    if (S.year + step > 2026) S.year = S.mode === 'decade' ? 1900 : 1950;
    while (S.playing) {
      const t0 = Date.now();
      panelKey = ''; showEra(); refresh();
      const P = periods.get(periodKey());
      if (!P || !P.done.size) await loadPeriod(2, { skipArtists: true });
      await sleep(Math.max(0, 1800 - (Date.now() - t0)));
      if (!S.playing) break;
      if (S.year + step > 2026) { stopPlay(); periodChanged(5); break; }
      S.year += step;
    }
  });
  $('#status').addEventListener('click', (e) => { if (e.target.id === 'more') { e.target.remove(); loadPeriod(6); } });

  addEventListener('resize', resize);

  // ---------- loop ----------
  function frame(t) {
    const idle = t - S.lastInteract > 3500 && !S.dragging && !S.mouse && !S.touchLens && S.scale < S.base * 1.6;
    if (idle) { S.rot[0] += 0.06; needs = true; }
    if (needs) { needs = false; draw(); }
    requestAnimationFrame(frame);
  }

  // ---------- boot ----------
  async function boot() {
    resize();
    requestAnimationFrame(frame);
    updateCounts(); renderPanel();
    const [w110, us] = await Promise.all([
      d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json'),
      d3.json('https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json'),
    ]);
    land110 = topojson.feature(w110, w110.objects.land);
    borders110 = topojson.mesh(w110, w110.objects.countries, (a, b) => a !== b);
    const ccnToCca2 = new Map([...C.values()].map((c) => [c.ccn3, c.cca2]));
    for (const f of topojson.feature(w110, w110.objects.countries).features) {
      f.cca2 = ccnToCca2.get(String(f.id).padStart(3, '0'));
      countryFeat.set(String(f.id).padStart(3, '0'), f);
    }
    for (const f of topojson.feature(us, us.objects.states).features) stateFeat.set(f.properties.name, f);
    statesMesh = topojson.mesh(us, us.objects.states, (a, b) => a !== b);
    us48 = topojson.merge(us, us.objects.states.geometries.filter((g) => !['Alaska', 'Hawaii', 'Puerto Rico', 'Guam', 'American Samoa',
      'Commonwealth of the Northern Mariana Islands', 'United States Virgin Islands'].includes(g.properties.name)));
    us48 = { type: 'Feature', geometry: us48 };
    items.forEach(place);
    refresh();
    setStatus('Reading MusicBrainz…');
    loadFresh(S.windowDays);
    d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json').then((w50) => {
      land50 = topojson.feature(w50, w50.objects.land);
      borders50 = topojson.mesh(w50, w50.objects.countries, (a, b) => a !== b);
      dirty();
    });
  }
  boot().catch((e) => { console.error(e); setStatus('Couldn’t load the map: ' + esc(e.message)); });
})();
