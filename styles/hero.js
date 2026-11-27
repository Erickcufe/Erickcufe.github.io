// Portada: lecturas de secuenciación simuladas, alineadas a una referencia (estilo visor genómico).
// Las lecturas "llegan" una sola vez al cargar; con movimiento reducido se dibujan directamente.
(function () {
  var canvas = document.getElementById("pileup");
  if (!canvas || !canvas.getContext) { return; }
  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var reads = [], depth = [], cols = 0, rows = 0, cell = 7, rowH = 10, covH = 60, top = 18;
  var variant = 0, others = [];

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";
  }

  // Generador pseudoaleatorio con semilla: el mismo alineamiento en cada visita
  function seeded(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function build() {
    var rand = seeded(7412);
    var W = canvas.clientWidth, H = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cell = W < 700 ? 5 : 7;
    rowH = cell + 3;
    covH = Math.round(H * 0.17);
    cols = Math.ceil(W / cell);
    rows = Math.max(4, Math.floor((H - covH - top - 10) / rowH));

    variant = Math.floor(cols * 0.70);                       // rs7412 (C>T)
    others = [[Math.floor(cols * 0.52), "G", 0.48], [Math.floor(cols * 0.88), "A", 0.5]];

    var ends = [];
    for (var i = 0; i < rows; i++) { ends.push(-999); }
    reads = []; depth = [];
    for (var c = 0; c < cols; c++) { depth.push(0); }

    var x = -45;
    for (var guard = 0; guard < 20000 && x < cols; guard++) {
      var len = 16 + Math.floor(rand() * 24);
      var row = -1;
      for (var r = 0; r < rows; r++) { if (ends[r] < x - 1) { row = r; break; } }
      if (row < 0) { x += 1; continue; }
      ends[row] = x + len;

      var mismatches = [];
      if (variant >= x && variant < x + len && rand() < 0.5) { mismatches.push([variant, "T"]); }
      for (var k = 0; k < others.length; k++) {
        var o = others[k];
        if (o[0] >= x && o[0] < x + len && rand() < o[2]) { mismatches.push([o[0], o[1]]); }
      }
      if (rand() < 0.22) {                                   // error de secuenciación aislado
        mismatches.push([x + Math.floor(rand() * len), "ACGT".charAt(Math.floor(rand() * 4))]);
      }
      reads.push({ x: x, len: len, row: row, mm: mismatches, at: rand() });
      for (var p = Math.max(0, x); p < Math.min(cols, x + len); p++) { depth[p] += 1; }
      x += Math.floor(rand() * 2);
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  function draw(progress) {
    var W = canvas.clientWidth, H = canvas.clientHeight;
    ctx.clearRect(0, 0, W, H);
    var readColor = cssVar("--read");
    var base = { A: cssVar("--base-a"), C: cssVar("--base-c"), G: cssVar("--base-g"), T: cssVar("--base-t") };

    for (var i = 0; i < reads.length; i++) {
      var rd = reads[i];
      if (rd.at > progress) { continue; }
      var y = top + rd.row * rowH;
      ctx.fillStyle = readColor;
      roundRect(rd.x * cell, y, rd.len * cell - 1.5, cell, Math.min(2.5, cell / 2));
      for (var m = 0; m < rd.mm.length; m++) {
        ctx.fillStyle = base[rd.mm[m][1]];
        ctx.fillRect(rd.mm[m][0] * cell, y, cell - 1.5, cell);
      }
    }

    // Pista de cobertura
    var maxDepth = 1;
    for (var c = 0; c < cols; c++) { if (depth[c] > maxDepth) { maxDepth = depth[c]; } }
    var grow = Math.min(1, progress * 1.15);
    for (c = 0; c < cols; c++) {
      var h = (depth[c] / maxDepth) * (covH - 14) * grow;
      ctx.fillStyle = (c === variant) ? base.T : cssVar("--coverage");
      ctx.fillRect(c * cell, H - h, cell - 1, h);
    }

    // Etiqueta de la variante
    if (progress >= 1) {
      var vx = variant * cell + cell / 2;
      ctx.strokeStyle = base.T; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(vx, 4); ctx.lineTo(vx, top - 3); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = "500 12px 'IBM Plex Mono', monospace";
      ctx.fillStyle = cssVar("--ink-muted");
      ctx.textBaseline = "top";
      var label = "rs7412 C>T";
      var tw = ctx.measureText(label).width;
      ctx.fillText(label, vx + tw + 10 > W ? vx - tw - 6 : vx + 6, 2);
    }
  }

  function animate() {
    if (reduceMotion) { draw(1); return; }
    var start = null, duration = 1700;
    function frame(now) {
      if (start === null) { start = now; }
      var t = Math.min(1, (now - start) / duration);
      draw(1 - Math.pow(1 - t, 3));
      if (t < 1) { window.requestAnimationFrame(frame); }
    }
    window.requestAnimationFrame(frame);
  }

  build();
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  fontsReady.then(animate);

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () { build(); draw(1); }, 150);
  });

  // Redibujar con los colores del tema al cambiar entre modo claro y oscuro
  if (window.MutationObserver) {
    new MutationObserver(function () { window.setTimeout(function () { draw(1); }, 30); })
      .observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
})();
