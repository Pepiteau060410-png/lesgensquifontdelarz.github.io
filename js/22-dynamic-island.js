/* ===== zone de la dynamic island : continuite avec l'ecran ===== */
(function () {
  "use strict";
  var coarse = false; try { coarse = matchMedia("(pointer: coarse)").matches; } catch (e) {}
  if (!coarse) return;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) { meta = document.createElement("meta"); meta.name = "theme-color"; document.head.appendChild(meta); }
  var last = "";
  function parse(s) { var m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?/.exec(s || ""); if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] }; m = /#([0-9a-f]{6})\b/i.exec(s || ""); if (m) return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4, 6), 16), a: 1 }; return null; }
  function deep(x, y) { var el = document.elementFromPoint(x, y), n = 0; while (el && el.shadowRoot && n++ < 6) { var inner = el.shadowRoot.elementFromPoint(x, y); if (!inner || inner === el) break; el = inner; } return el; }
  function canvasColor(c, x, y) { try { var r = c.getBoundingClientRect(), g = c.getContext("2d"); if (!g) return null; var px = Math.max(0, Math.min(c.width - 1, Math.floor((x - r.left) / r.width * c.width))), py = Math.max(0, Math.min(c.height - 1, Math.floor((y - r.top) / r.height * c.height))), d = g.getImageData(px, py, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; } catch (e) { return null; } }
  function colorAt(x, y) {
    var el = deep(x, y), n = 0;
    while (el && n++ < 40) {
      if (el.tagName === "CANVAS") { var cc = canvasColor(el, x, y); if (cc && cc.a > .5) return cc; }
      var cs = getComputedStyle(el), c = parse(cs.backgroundImage && cs.backgroundImage !== "none" ? cs.backgroundImage : ""), bg = parse(cs.backgroundColor);
      if (c) return c;
      if (bg && bg.a > .6) return bg;
      el = el.parentElement || (el.getRootNode && el.getRootNode().host) || null;
    }
    return null;
  }
  var WHITE = "#ffffff";
  meta.setAttribute("content", WHITE);
  document.documentElement.style.backgroundColor = WHITE;
  var strip = document.createElement("div");
  strip.setAttribute("aria-hidden", "true");
  strip.style.cssText = "position:fixed;left:0;right:0;top:0;height:env(safe-area-inset-top,0px);background:#fff;z-index:2147483647;pointer-events:none";
  document.body.appendChild(strip);
  function tick() { meta.setAttribute("content", WHITE); }
  setInterval(function () { if (!document.hidden) tick(); }, 900); setTimeout(tick, 200);
})();
