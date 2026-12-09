/* Neon Pen — track a neon yellow pen with the webcam and draw with it.
   Everything runs locally: color thresholding (HSV) on a small copy of each
   frame, keep the biggest connected blob, take its tip, smooth it, draw. */

(() => {
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage'), video = $('#video'), ink = $('#ink'), hud = $('#hud');
  const core = $('#core');
  const ictx = ink.getContext('2d'), cctx = core.getContext('2d'), hctx = hud.getContext('2d');
  const maskView = $('#maskView'), mctx = maskView.getContext('2d');
  const statusEl = $('#status'), statusText = statusEl.querySelector('span');

  // Small processing canvas: tracking runs at this resolution.
  const PW = 256;
  let PH = 144;
  // The GPU canvas shrinks the camera frame; only the tiny result is read back to the CPU.
  const gpu = document.createElement('canvas');
  const gctx = gpu.getContext('2d');
  const proc = document.createElement('canvas');
  const pctx = proc.getContext('2d', { willReadFrequently: true });
  let fps = 0, fpsCount = 0, fpsT = 0;
  let mask, labels, stack;

  // ---------- settings ----------
  const DEFAULT_COLOR = { hue: 68, sMin: 0.42 };
  const S = {
    hue: DEFAULT_COLOR.hue,   // degrees, neon yellow / chartreuse
    sMin: DEFAULT_COLOR.sMin,
    tol: 18,                   // hue tolerance in degrees
    vMin: 0.42,
    smooth: 30,
    width: 9,                  // px at 1000px stage width
    glow: 100,
    fadeSec: 4,
    fade: false,
    ink: true,
    mode: 'tip',               // tip = writing end, back = cap end, center
    flip: false,               // start from the upper end instead of the lower one
    reach: 15,                 // % of the visible yellow length to extend past the end
    mirror: true,
    bg: 'dim',
    showMask: false,
  };
  const NEON = '#dfff00';
  const CORE = '#f8ffc8';

  // ---------- state ----------
  let strokes = [];      // [{w, pts:[{x,y,t}]}], coords normalized 0..1
  let current = null;
  let lost = 99;
  let pen = null;        // smoothed {x,y} normalized, or null
  let axis = null;       // {a, b} pen body line for the HUD (b = tracked end)
  let lastEnd = null;    // tracked end last frame, in processing pixels
  let picking = false;
  let W = 0, H = 0, dpr = 1;

  // ---------- One Euro filter (smooth when slow, responsive when fast) ----------
  class LowPass { constructor() { this.y = null; } f(x, a) { this.y = this.y == null ? x : a * x + (1 - a) * this.y; return this.y; } }
  class OneEuro {
    constructor() { this.x = new LowPass(); this.dx = new LowPass(); this.t = null; }
    reset() { this.x = new LowPass(); this.dx = new LowPass(); this.t = null; }
    alpha(cut, dt) { const tau = 1 / (2 * Math.PI * cut); return 1 / (1 + tau / dt); }
    filter(v, t, minCut, beta) {
      const dt = this.t == null ? 1 / 60 : Math.max(1e-3, (t - this.t) / 1000);
      const prev = this.x.y;
      this.t = t;
      const d = prev == null ? 0 : (v - prev) / dt;
      const ed = this.dx.f(d, this.alpha(1, dt));
      const cut = minCut + beta * Math.abs(ed);
      return this.x.f(v, this.alpha(cut, dt));
    }
  }
  const fx = new OneEuro(), fy = new OneEuro();

  // ---------- camera ----------
  async function start() {
    const err = $('#err');
    err.textContent = '';
    if (!navigator.mediaDevices?.getUserMedia) {
      err.textContent = 'This browser cannot open the camera. Try Chrome or Safari over https.';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        // Ask for 60fps: halves the wait for each new frame on cameras that support it.
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 }, facingMode: 'user' },
        audio: false,
      });
      video.srcObject = stream;
      await video.play();
      $('#intro').classList.add('hide');
      layout();
      scheduleTrack();
      requestAnimationFrame(renderLoop);
    } catch (e) {
      err.textContent = e.name === 'NotAllowedError'
        ? 'Camera permission was blocked. Allow it in the address bar and try again.'
        : 'Could not start the camera: ' + (e.message || e.name);
    }
  }

  function layout() {
    const vw = video.videoWidth || 1280, vh = video.videoHeight || 720;
    const ar = vw / vh;
    let w = innerWidth, h = innerWidth / ar;
    if (h > innerHeight) { h = innerHeight; w = h * ar; }
    stage.style.width = w + 'px';
    stage.style.height = h + 'px';
    // Capped at 1.5x: the glow is soft anyway, and fewer pixels = cheaper glow every frame.
    dpr = Math.min(1.5, devicePixelRatio || 1);
    W = Math.round(w * dpr); H = Math.round(h * dpr);
    for (const c of [ink, core, hud]) { c.width = W; c.height = H; }
    PH = Math.round(PW / ar);
    proc.width = gpu.width = PW; proc.height = gpu.height = PH;
    maskView.width = PW; maskView.height = PH;
    mask = new Uint8Array(PW * PH);
    labels = new Int32Array(PW * PH);
    stack = new Int32Array(PW * PH);
    redrawAll();
  }
  addEventListener('resize', () => { if (video.srcObject) layout(); });

  // ---------- tracking ----------
  function hsv(r, g, b) {
    const max = r > g ? (r > b ? r : b) : (g > b ? g : b);
    const min = r < g ? (r < b ? r : b) : (g < b ? g : b);
    const d = max - min;
    let h = 0;
    if (d) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [h, max ? d / max : 0, max / 255];
  }

  function track() {
    gctx.drawImage(video, 0, 0, PW, PH);
    pctx.drawImage(gpu, 0, 0);
    const img = pctx.getImageData(0, 0, PW, PH);
    const d = img.data;
    const { hue, tol, sMin, vMin } = S;
    const vMin255 = vMin * 255;
    const n = PW * PH;

    for (let i = 0, p = 0; i < n; i++, p += 4) {
      const r = d[p], g = d[p + 1], b = d[p + 2];
      const max = r > g ? (r > b ? r : b) : (g > b ? g : b);
      if (max < vMin255) { mask[i] = 0; continue; }
      const min = r < g ? (r < b ? r : b) : (g < b ? g : b);
      const dd = max - min;
      if (!dd || dd / max < sMin) { mask[i] = 0; continue; }
      let h;
      if (max === r) h = ((g - b) / dd) % 6;
      else if (max === g) h = (b - r) / dd + 2;
      else h = (r - g) / dd + 4;
      h *= 60; if (h < 0) h += 360;
      let dh = Math.abs(h - hue); if (dh > 180) dh = 360 - dh;
      mask[i] = dh <= tol ? 1 : 0;
    }

    // Connected components (4-neighbour flood fill), keep the biggest.
    labels.fill(0);
    let label = 0, best = 0, bestCount = 0;
    let B = null; // stats of the biggest blob
    for (let i = 0; i < n; i++) {
      if (!mask[i] || labels[i]) continue;
      label++;
      let sp = 0, count = 0, minY = PH, maxY = 0, minX = PW, maxX = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
      stack[sp++] = i; labels[i] = label;
      while (sp) {
        const j = stack[--sp];
        const x = j % PW, y = (j / PW) | 0;
        count++; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (x > 0 && mask[j - 1] && !labels[j - 1]) { labels[j - 1] = label; stack[sp++] = j - 1; }
        if (x < PW - 1 && mask[j + 1] && !labels[j + 1]) { labels[j + 1] = label; stack[sp++] = j + 1; }
        if (y > 0 && mask[j - PW] && !labels[j - PW]) { labels[j - PW] = label; stack[sp++] = j - PW; }
        if (y < PH - 1 && mask[j + PW] && !labels[j + PW]) { labels[j + PW] = label; stack[sp++] = j + PW; }
      }
      if (count > bestCount) { bestCount = count; best = label; B = { minY, maxY, minX, maxX, sx, sy, sxx, syy, sxy }; }
    }

    if (S.showMask) drawMask(img, best);

    const minPixels = Math.max(12, n * 0.0006);
    if (!best || bestCount < minPixels) { lastEnd = null; return null; }

    const mx = B.sx / bestCount, my = B.sy / bestCount;
    const toNorm = (x, y) => {
      let nx = (x + 0.5) / PW;
      if (S.mirror) nx = 1 - nx;
      return { x: nx, y: (y + 0.5) / PH };
    };
    if (S.mode === 'center') { lastEnd = null; return { ...toNorm(mx, my), axis: null }; }

    // Pen direction = principal axis of the blob (covariance / PCA).
    const cxx = B.sxx / bestCount - mx * mx;
    const cyy = B.syy / bestCount - my * my;
    const cxy = B.sxy / bestCount - mx * my;
    const th = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
    const ux = Math.cos(th), uy = Math.sin(th);
    const half = (cxx + cyy) / 2, disc = Math.sqrt(Math.max(0, half * half - (cxx * cyy - cxy * cxy)));
    const l1 = half + disc, l2 = Math.max(1e-3, half - disc);
    const elongated = l1 / l2 > 4; // clearly a stick, not a round smudge

    // Project every blob pixel on the axis to find the two ends.
    let tMin = Infinity, tMax = -Infinity;
    for (let y = B.minY; y <= B.maxY; y++) {
      const row = y * PW;
      for (let x = B.minX; x <= B.maxX; x++) {
        if (labels[row + x] !== best) continue;
        const t = (x - mx) * ux + (y - my) * uy;
        if (t < tMin) tMin = t;
        if (t > tMax) tMax = t;
      }
    }
    // Average the pixels near each end so the point doesn't flicker.
    const band = Math.max(1.5, (tMax - tMin) * 0.04);
    let ax = 0, ay = 0, ac = 0, bx = 0, by = 0, bc = 0;
    for (let y = B.minY; y <= B.maxY; y++) {
      const row = y * PW;
      for (let x = B.minX; x <= B.maxX; x++) {
        if (labels[row + x] !== best) continue;
        const t = (x - mx) * ux + (y - my) * uy;
        if (t > tMax - band) { ax += x; ay += y; ac++; }
        if (t < tMin + band) { bx += x; by += y; bc++; }
      }
    }
    const endA = { x: ax / ac, y: ay / ac, dx: ux, dy: uy };
    const endB = { x: bx / bc, y: by / bc, dx: -ux, dy: -uy };

    // Which end is the writing tip? Stick with the end we followed last frame;
    // when the pen first shows up, take the lower end (or the upper one if flipped).
    let tip;
    if (lastEnd) {
      const da = Math.hypot(endA.x - lastEnd.x, endA.y - lastEnd.y);
      const db = Math.hypot(endB.x - lastEnd.x, endB.y - lastEnd.y);
      tip = da <= db ? endA : endB;
    } else {
      const lower = endA.y >= endB.y ? endA : endB;
      tip = S.flip ? (lower === endA ? endB : endA) : lower;
    }
    lastEnd = { x: tip.x, y: tip.y };
    const back = tip === endA ? endB : endA;
    const chosen = S.mode === 'back' ? back : tip;
    const other = chosen === tip ? back : tip;

    // The real nib sticks out past the yellow body (grip + metal tip), so reach a bit further.
    const len = tMax - tMin;
    const reach = elongated && S.mode === 'tip' ? (S.reach / 100) * len : 0;
    const px = chosen.x + chosen.dx * reach, py = chosen.y + chosen.dy * reach;
    return { ...toNorm(px, py), axis: { a: toNorm(other.x, other.y), b: toNorm(px, py) } };
  }

  function drawMask(img, best) {
    const d = img.data;
    const out = mctx.createImageData(PW, PH);
    const o = out.data;
    for (let i = 0, p = 0; i < PW * PH; i++, p += 4) {
      const gray = (d[p] + d[p + 1] + d[p + 2]) / 3 * 0.25;
      if (labels[i] && labels[i] === best) { o[p] = 223; o[p + 1] = 255; o[p + 2] = 0; }
      else if (mask[i]) { o[p] = o[p + 1] = o[p + 2] = 140; }
      else { o[p] = o[p + 1] = o[p + 2] = gray; }
      o[p + 3] = 255;
    }
    mctx.putImageData(out, 0, 0);
    maskView.style.transform = S.mirror ? 'scaleX(-1)' : '';
  }

  // ---------- main loop ----------
  // Tracking runs once per NEW camera frame (requestVideoFrameCallback), the moment it
  // arrives, instead of on a screen timer that could wait up to a frame longer.
  function scheduleTrack() {
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback((now) => { trackStep(now); scheduleTrack(); });
    else requestAnimationFrame((now) => { trackStep(now); scheduleTrack(); });
  }

  function trackStep(now) {
    if (video.readyState < 2 || !W) return;
    fpsCount++;
    if (now - fpsT > 1000) { fps = Math.round(fpsCount * 1000 / (now - fpsT)); fpsCount = 0; fpsT = now; }

    const raw = track();
    if (raw) {
      const k = 1 - S.smooth / 100;                 // 0 = smoothest, 1 = rawest
      const minCut = 0.3 + k * 6;                   // Hz of smoothing when the pen is slow
      const beta = 0.01 + k * 0.05;                 // how fast smoothing lets go when it moves
      if (lost > 5) { fx.reset(); fy.reset(); }
      const sx = fx.filter(raw.x * 1000, now, minCut, beta) / 1000;
      const sy = fy.filter(raw.y * 1000, now, minCut, beta) / 1000;
      pen = { x: sx, y: sy };
      axis = raw.axis;
      lost = 0;
      addPoint(pen, now);
    } else {
      lost++;
      if (lost > 5) { current = null; pen = null; }
    }
  }

  function renderLoop(now) {
    requestAnimationFrame(renderLoop);
    setStatus();
    if (S.fade) renderFade(now);
    drawHud(now);
  }

  function addPoint(p, now) {
    if (!S.ink) { current = null; return; }
    if (current) {
      const last = current.pts[current.pts.length - 1];
      const dist = Math.hypot(p.x - last.x, p.y - last.y);
      if (dist > 0.18) current = null;                  // big jump = probably a glitch
      else if (dist < 0.0015) { last.t = now; return; } // ignore jitter while still
    }
    if (!current) {
      current = { w: S.width, pts: [] };
      strokes.push(current);
    }
    current.pts.push({ x: p.x, y: p.y, t: now });
    if (!S.fade) drawSegment(current, current.pts.length - 1); // only the new bit, not everything
  }

  // ---------- drawing ----------
  // Neon goes on one canvas and the pale core on another above it, so new segments
  // can be added one at a time without the neon covering the core at the joins.
  function prep(ctx, lw) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = lw; }

  function linePath(ctx, pts, from, w, h) {
    ctx.beginPath();
    const a = pts[Math.max(0, from - 1)];
    ctx.moveTo(a.x * w, a.y * h);
    if (pts.length === 1) { ctx.lineTo(a.x * w + 0.01, a.y * h); return; }
    for (let i = Math.max(1, from); i < pts.length; i++) ctx.lineTo(pts[i].x * w, pts[i].y * h);
  }

  function drawSegment(s, i) {
    const lw = s.w * (W / 1000);
    const p = s.pts, a = p[Math.max(0, i - 1)], b = p[i];
    for (const [ctx, col, width] of [[ictx, NEON, lw], [cctx, CORE, lw * 0.38]]) {
      prep(ctx, width); ctx.strokeStyle = col;
      ctx.beginPath(); ctx.moveTo(a.x * W, a.y * H); ctx.lineTo(b.x * W + (i ? 0 : 0.01), b.y * H); ctx.stroke();
    }
  }

  // Full strokes onto (neonCtx, coreCtx); pass the same context twice for export.
  function paintSolid(nctx, kctx, w, h) {
    for (const s of strokes) {
      const lw = s.w * (w / 1000);
      prep(nctx, lw); nctx.strokeStyle = NEON; linePath(nctx, s.pts, 0, w, h); nctx.stroke();
      prep(kctx, lw * 0.38); kctx.strokeStyle = CORE; linePath(kctx, s.pts, 0, w, h); kctx.stroke();
    }
  }

  function paintFading(nctx, kctx, w, h, now) {
    const life = S.fadeSec * 1000;
    for (const s of strokes) {
      const lw = s.w * (w / 1000), pts = s.pts;
      for (let i = 0; i < pts.length; i++) {
        const a = 1 - (now - pts[i].t) / life;
        if (a <= 0) continue;
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i];
        for (const [ctx, col, width] of [[nctx, NEON, lw * (0.4 + 0.6 * a)], [kctx, CORE, lw * 0.38 * a]]) {
          prep(ctx, width); ctx.strokeStyle = col; ctx.globalAlpha = Math.min(1, a * 1.4);
          ctx.beginPath(); ctx.moveTo(p0.x * w, p0.y * h); ctx.lineTo(p1.x * w + (i ? 0 : 0.01), p1.y * h); ctx.stroke();
        }
      }
    }
    nctx.globalAlpha = kctx.globalAlpha = 1;
  }

  function redrawAll() {
    if (!W) return;
    ictx.clearRect(0, 0, W, H); cctx.clearRect(0, 0, W, H);
    if (!S.fade) paintSolid(ictx, cctx, W, H);
  }

  function renderFade(now) {
    const life = S.fadeSec * 1000;
    strokes = strokes.filter((s) => s === current || now - s.pts[s.pts.length - 1].t < life);
    if (current) { // drop points that are fully faded from the live stroke
      let k = 0;
      while (k < current.pts.length - 2 && now - current.pts[k].t > life) k++;
      if (k) current.pts.splice(0, k);
    }
    ictx.clearRect(0, 0, W, H); cctx.clearRect(0, 0, W, H);
    paintFading(ictx, cctx, W, H, now);
  }

  function drawHud(now) {
    hctx.clearRect(0, 0, W, H);
    if (!pen) return;
    const x = pen.x * W, y = pen.y * H;
    if (axis) { // faint line along the pen so you can see which end is drawing
      hctx.strokeStyle = 'rgba(255,255,255,.28)';
      hctx.lineWidth = 1.5 * dpr;
      hctx.setLineDash([3 * dpr, 5 * dpr]);
      hctx.beginPath(); hctx.moveTo(axis.a.x * W, axis.a.y * H); hctx.lineTo(x, y); hctx.stroke();
      hctx.setLineDash([]);
    }
    const r = (10 + S.width * 0.6) * dpr;
    hctx.lineWidth = 2 * dpr;
    if (S.ink) {
      hctx.strokeStyle = 'rgba(223,255,0,.9)';
      hctx.setLineDash([]);
    } else {
      hctx.strokeStyle = 'rgba(255,255,255,.75)';
      hctx.setLineDash([4 * dpr, 4 * dpr]);
      hctx.lineDashOffset = -now / 40;
    }
    hctx.beginPath(); hctx.arc(x, y, r, 0, Math.PI * 2); hctx.stroke();
    hctx.setLineDash([]);
    if (!S.ink) {
      hctx.fillStyle = 'rgba(255,255,255,.8)';
      hctx.beginPath(); hctx.arc(x, y, 2.5 * dpr, 0, Math.PI * 2); hctx.fill();
    }
  }

  function setStatus() {
    statusEl.classList.toggle('found', !!pen && S.ink);
    statusEl.classList.toggle('inkoff', !S.ink);
    statusText.textContent = picking ? 'Click on the pen…'
      : !S.ink ? (pen ? 'Ink lifted · Space to draw' : 'Ink lifted')
      : pen ? 'Pen found · drawing' : 'Looking for the pen…';
    if (fps) statusText.textContent += ' · ' + fps + ' fps';
  }

  // ---------- color picking ----------
  stage.addEventListener('click', (e) => {
    if (!picking) return;
    const rect = stage.getBoundingClientRect();
    let nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    if (S.mirror) nx = 1 - nx;
    const cx = Math.round(nx * PW), cy = Math.round(ny * PH);
    const d = pctx.getImageData(Math.max(0, cx - 2), Math.max(0, cy - 2), 5, 5).data;
    let r = 0, g = 0, b = 0, c = 0;
    for (let p = 0; p < d.length; p += 4) { r += d[p]; g += d[p + 1]; b += d[p + 2]; c++; }
    const [h, s, v] = hsv(r / c, g / c, b / c);
    picking = false;
    stage.style.cursor = '';
    if (s < 0.15) { toast('That spot has no color. Try the yellow part.'); return; }
    S.hue = Math.round(h);
    S.sMin = Math.max(0.2, Math.min(0.6, s * 0.55));
    S.vMin = Math.max(0.15, Math.min(0.8, v * 0.5));
    $('#vmin').value = Math.round(S.vMin * 100);
    syncLabels();
    toast('Color locked');
  });

  // ---------- export ----------
  function save() {
    const vw = video.videoWidth || 1280, vh = video.videoHeight || 720;
    const scale = Math.max(1, 1920 / vw);
    const w = Math.round(vw * scale), h = Math.round(vh * scale);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    if (S.bg !== 'black') {
      ctx.save();
      if (S.mirror) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      if (S.bg === 'dim') ctx.filter = 'saturate(.55) brightness(.75)';
      ctx.globalAlpha = S.bg === 'dim' ? 0.55 : 1;
      ctx.drawImage(video, 0, 0, w, h);
      ctx.restore();
    }
    // Glow layers, then crisp lines on top.
    const now = performance.now();
    const g = S.glow / 100;
    const layer = document.createElement('canvas'); layer.width = w; layer.height = h;
    const lctx = layer.getContext('2d');
    if (S.fade) paintFading(lctx, lctx, w, h, now); else paintSolid(lctx, lctx, w, h);
    if (g > 0) {
      for (const blur of [26, 10, 3]) {
        ctx.filter = `blur(${blur * g * (w / 1000)}px)`;
        ctx.drawImage(layer, 0, 0);
      }
      ctx.filter = 'none';
    }
    ctx.drawImage(layer, 0, 0);
    const a = document.createElement('a');
    a.download = 'neon-pen-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.png';
    a.href = c.toDataURL('image/png');
    a.click();
    toast('Saved PNG');
  }

  // ---------- UI ----------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1400);
  }

  function setInk(on) { S.ink = on; $('#inkBtn').classList.toggle('on', on); if (!on) current = null; }
  function undo() { if (strokes.length) { strokes.pop(); current = null; redrawAll(); } }
  function clear() { strokes = []; current = null; redrawAll(); }
  function setFade(on) { S.fade = on; $('#fadeBtn').classList.toggle('on', on); redrawAll(); }
  function setMask(on) { S.showMask = on; $('#maskBtn').classList.toggle('on', on); maskView.classList.toggle('show', on); }

  function syncLabels() {
    $('#tolV').textContent = '±' + S.tol + '°';
    $('#vminV').textContent = Math.round(S.vMin * 100) + '%';
    $('#smoothV').textContent = S.smooth + '%';
    $('#widthV').textContent = S.width + 'px';
    $('#glowV').textContent = S.glow + '%';
    $('#fadeV').textContent = S.fadeSec + 's';
    $('#reachV').textContent = S.reach + '%';
    const col = `hsl(${S.hue} 100% 50%)`;
    $('#swatch').style.background = col;
    $('#swatch').style.boxShadow = `0 0 10px ${col}`;
    $('#swatchText').textContent = `Tracking hue ${S.hue}°`;
    document.documentElement.style.setProperty('--glow', S.glow / 100);
  }

  const bindRange = (id, key, f = (v) => v) => {
    const el = $('#' + id);
    el.addEventListener('input', () => { S[key] = f(+el.value); syncLabels(); });
  };
  bindRange('tol', 'tol');
  bindRange('vmin', 'vMin', (v) => v / 100);
  bindRange('smooth', 'smooth');
  bindRange('width', 'width');
  bindRange('glow', 'glow');
  bindRange('fade', 'fadeSec');
  bindRange('reach', 'reach');

  // Swap which end of the pen draws (if it grabbed the cap end).
  function flipEnd() {
    S.flip = !S.flip;
    if (lastEnd) lastEnd = null; // re-pick from the other side next frame
    current = null; fx.reset(); fy.reset();
    toast(S.flip ? 'Drawing from the upper end' : 'Drawing from the lower end');
  }
  $('#flipBtn').addEventListener('click', flipEnd);

  const bindSeg = (id, fn) => {
    const el = $('#' + id);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      el.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      fn(b.dataset.v);
    });
  };
  bindSeg('pointMode', (v) => { S.mode = v; current = null; lastEnd = null; fx.reset(); fy.reset(); });
  bindSeg('bgMode', (v) => { S.bg = v; stage.dataset.bg = v; });
  bindSeg('mirrorMode', (v) => { S.mirror = v === '1'; stage.classList.toggle('mirror', S.mirror); current = null; fx.reset(); fy.reset(); });

  $('#startBtn').addEventListener('click', start);
  $('#inkBtn').addEventListener('click', () => setInk(!S.ink));
  $('#undoBtn').addEventListener('click', undo);
  $('#clearBtn').addEventListener('click', clear);
  $('#fadeBtn').addEventListener('click', () => setFade(!S.fade));
  $('#maskBtn').addEventListener('click', () => setMask(!S.showMask));
  $('#saveBtn').addEventListener('click', save);
  $('#setBtn').addEventListener('click', () => { $('#panel').classList.toggle('open'); $('#setBtn').classList.toggle('on'); });
  $('#pickBtn').addEventListener('click', () => { picking = true; stage.style.cursor = 'copy'; setMask(true); });
  $('#resetColor').addEventListener('click', () => {
    Object.assign(S, DEFAULT_COLOR, { vMin: 0.42, tol: 18 });
    $('#vmin').value = 42; $('#tol').value = 18;
    syncLabels(); toast('Back to neon yellow');
  });

  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); setInk(!S.ink); }
    else if (k === 'z') undo();
    else if (k === 'c') clear();
    else if (k === 'f') setFade(!S.fade);
    else if (k === 'm') setMask(!S.showMask);
    else if (k === 'x') flipEnd();
    else if (k === 's') save();
    else if (k === 'escape') { picking = false; stage.style.cursor = ''; $('#panel').classList.remove('open'); $('#setBtn').classList.remove('on'); }
  });

  syncLabels();
  setStatus();
})();
