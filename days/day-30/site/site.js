(function () {
  "use strict";
  var W = window.YELLO || { net: [], graffiti: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  };
  var plural = function (n, one, many) { return n + " " + (n === 1 ? one : many); };

  /* ---------- tabs (hash routing) ---------- */
  var TABS = ["net", "graffiti", "info"];
  function route() {
    var h = (location.hash || "#net").slice(1).split("/")[0];
    var tab = TABS.indexOf(h) >= 0 ? h : "net"; // "#net-01" etc. land on the net tab
    TABS.forEach(function (t) {
      $("#view-" + t).classList.toggle("on", t === tab);
      var a = $('[data-tab="' + t + '"]');
      if (t === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.title = tab === "net" ? "yello" : "yello · " + tab;
    var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target && target.classList.contains("piece")) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  /* ---------- seeded random so each sketch is stable ---------- */
  function rng(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
  }

  /* ---------- placeholder: a drawn yellow net with clipped work ---------- */
  function sketch(id) {
    var r = rng(id), NS = "http://www.w3.org/2000/svg";
    var Wd = 1600, top = 70, depth = 330, sag = 90 + r() * 60, step = 64;
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 1600 900");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.setAttribute("aria-hidden", "true");
    var map = function (u, v) { // mesh coords -> screen, with a droop in the middle
      var s = Math.sin(Math.PI * u / Wd);
      return [u, top + v + sag * s * (0.35 + v / depth)];
    };
    var path = function (pts) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L"); };
    var g = document.createElementNS(NS, "g");
    g.setAttribute("fill", "none"); g.setAttribute("stroke", "#f2b705"); g.setAttribute("stroke-width", "3");
    g.setAttribute("stroke-linejoin", "round");
    for (var c = -depth; c < Wd + depth; c += step) { // two families of diagonals = diamond mesh
      [1, -1].forEach(function (dir) {
        var pts = [];
        for (var v = 0; v <= depth; v += 10) {
          var u = c + dir * v;
          if (u >= 0 && u <= Wd) pts.push(map(u, v));
        }
        if (pts.length > 1) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", path(pts)); g.appendChild(p); }
      });
    }
    var edge = [];
    for (var u = 0; u <= Wd; u += 20) edge.push(map(u, depth));
    var e = document.createElementNS(NS, "path"); e.setAttribute("d", path(edge)); e.setAttribute("stroke-width", "5"); g.appendChild(e);
    svg.appendChild(g);

    // clipped papers hanging from the bottom edge
    var colors = ["#ffffff", "#f6efe0", "#cfd8dc", "#ffb3a7", "#bfe3c0", "#141414"];
    var n = 9 + Math.floor(r() * 6);
    for (var i = 0; i < n; i++) {
      var x = 90 + r() * (Wd - 180), y = map(x, depth)[1];
      var w = 60 + r() * 80, h = 70 + r() * 120, tilt = (r() - .5) * 14;
      var grp = document.createElementNS(NS, "g");
      grp.setAttribute("transform", "translate(" + x.toFixed(0) + " " + y.toFixed(0) + ") rotate(" + tilt.toFixed(1) + ")");
      var paper = document.createElementNS(NS, "rect");
      paper.setAttribute("x", (-w / 2).toFixed(0)); paper.setAttribute("y", "6");
      paper.setAttribute("width", w.toFixed(0)); paper.setAttribute("height", h.toFixed(0));
      paper.setAttribute("fill", colors[Math.floor(r() * colors.length)]);
      paper.setAttribute("stroke", "rgba(0,0,0,.18)");
      var clip = document.createElementNS(NS, "rect");
      clip.setAttribute("x", "-14"); clip.setAttribute("y", "-6"); clip.setAttribute("width", "28"); clip.setAttribute("height", "20"); clip.setAttribute("rx", "3");
      clip.setAttribute("fill", "#ffd21a"); clip.setAttribute("stroke", "#c99400"); clip.setAttribute("stroke-width", "2");
      grp.appendChild(paper); grp.appendChild(clip);
      svg.appendChild(grp);
    }
    // the sidewalk
    var curb = document.createElementNS(NS, "path");
    curb.setAttribute("d", "M0 820 L1600 820"); curb.setAttribute("stroke", "currentColor"); curb.setAttribute("stroke-opacity", ".25"); curb.setAttribute("stroke-width", "3");
    svg.appendChild(curb);
    return el("div", { class: "sketch" }, [svg, el("span", { class: "mono", text: "sketch · documentation to come" })]);
  }

  /* ---------- net series ---------- */
  function renderNet() {
    var list = $("#net-list"), items = W.net || [];
    $("#net-count").textContent = plural(items.length, "installation", "installations");
    items.forEach(function (p) {
      var photos = (p.photos || []).filter(function (x) { return x && x.src; });
      var dl = el("dl", { class: "mono" }, []);
      [["where", p.place], ["when", p.when]].forEach(function (row) {
        if (!row[1]) return;
        dl.appendChild(el("dt", { text: row[0] })); dl.appendChild(el("dd", { text: row[1] }));
      });
      var meta = el("div", { class: "meta" }, [
        el("h2", { text: p.title || p.id }),
        p.status ? el("span", { class: "status mono", text: p.status }) : null,
        dl,
        p.text ? el("p", { text: p.text }) : null,
      ]);
      var body;
      if (photos.length) {
        body = el("div", { class: "photos" }, photos.map(function (ph, i) {
          var b = el("button", { type: "button", "aria-label": "Open photo " + (i + 1) + " of " + photos.length }, [
            el("img", { src: ph.src, alt: ph.alt || "", loading: i ? "lazy" : "eager", decoding: "async" }),
          ]);
          b.addEventListener("click", function () { openLb(photos.map(function (x) { return { src: x.src, alt: x.alt, cap: (p.title || "") + (x.alt ? " · " + x.alt : "") }; }), i); });
          return b;
        }));
      } else body = sketch(p.id || p.title || "net");
      list.appendChild(el("article", { class: "piece", id: p.id || "" }, [meta, body]));
    });
  }

  /* ---------- graffiti ---------- */
  function renderGraffiti() {
    var wall = $("#wall"), items = (W.graffiti || []).filter(function (x) { return x && x.src; });
    $("#graf-count").textContent = items.length ? plural(items.length, "photograph", "photographs") : "";
    if (!items.length) {
      wall.classList.remove("wall");
      wall.appendChild(el("div", { class: "empty" }, [el("b", { text: "First photographs coming soon." }), el("span", { class: "mono", text: "check back" })]));
      return;
    }
    var slides = items.map(function (g) { return { src: g.src, alt: g.alt, cap: [g.place, g.when].filter(Boolean).join(" · ") }; });
    items.forEach(function (g, i) {
      var b = el("button", { type: "button", "aria-label": "Open photo " + (i + 1) }, [
        el("img", { src: g.src, alt: g.alt || "", loading: "lazy", decoding: "async" }),
      ]);
      b.addEventListener("click", function () { openLb(slides, i); });
      wall.appendChild(el("figure", {}, [b, el("figcaption", { class: "mono" }, [el("span", { text: g.place || "" }), el("span", { text: g.when || "" })])]));
    });
  }

  /* ---------- info ---------- */
  function renderInfo() {
    if (!W.contact) { $("#contact-block").remove(); return; }
    var a = el("a", { href: "mailto:" + W.contact, text: W.contact, rel: "noreferrer" });
    $("#contact").appendChild(a);
  }

  /* ---------- lightbox ---------- */
  var lb = $("#lb"), set = [], at = 0;
  function show() {
    var s = set[at];
    $("#lb-img").src = s.src; $("#lb-img").alt = s.alt || "";
    $("#lb-cap").textContent = s.cap || "";
    $("#lb-n").textContent = (at + 1) + " / " + set.length;
    lb.querySelectorAll('[data-lb="prev"],[data-lb="next"]').forEach(function (b) { b.style.visibility = set.length > 1 ? "visible" : "hidden"; });
  }
  function openLb(slides, i) { set = slides; at = i; show(); lb.showModal(); }
  function go(d) { at = (at + d + set.length) % set.length; show(); }
  lb.addEventListener("click", function (e) {
    var a = e.target.closest("[data-lb]");
    if (a) { var k = a.getAttribute("data-lb"); if (k === "close") lb.close(); else go(k === "next" ? 1 : -1); }
    else if (e.target === lb || e.target.classList.contains("lb-stage")) lb.close();
  });
  document.addEventListener("keydown", function (e) {
    if (!lb.open) return;
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  });
  var x0 = null;
  lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });

  renderNet(); renderGraffiti(); renderInfo(); route();
})();
