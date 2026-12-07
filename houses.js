// Gingerbread house + hand-piped icing renderer (SVG).
(function () {
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function j(a) { return (rnd() - 0.5) * a; }

  // Shared defs: icing filter (glossy raised bead + slight hand wobble), wall textures, gumdrop shading.
  var defs =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<filter id="icing" x="-20%" y="-20%" width="140%" height="140%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="w"/>' +
    '<feGaussianBlur in="w" stdDeviation="0.9" result="b"/>' +
    '<feSpecularLighting in="b" surfaceScale="2.4" specularConstant="1.1" specularExponent="22" lighting-color="#ffffff" result="s"><feDistantLight azimuth="225" elevation="48"/></feSpecularLighting>' +
    '<feComposite in="s" in2="w" operator="in" result="s2"/>' +
    '<feDiffuseLighting in="b" surfaceScale="2.4" diffuseConstant="1.2" lighting-color="#ffffff" result="d"><feDistantLight azimuth="225" elevation="55"/></feDiffuseLighting>' +
    '<feComposite in="w" in2="d" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="shaded"/>' +
    '<feComposite in="shaded" in2="w" operator="in" result="sh2"/>' +
    '<feComposite in="sh2" in2="s2" operator="arithmetic" k1="0" k2="1" k3="0.9" k4="0" result="lit"/>' +
    '<feDropShadow dx="0.8" dy="1.4" stdDeviation="0.7" flood-color="#2a160a" flood-opacity="0.55"/>' +
    '</filter>' +
    '<filter id="icingRoof" x="-10%" y="-10%" width="120%" height="120%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="8" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="w"/>' +
    '<feGaussianBlur in="w" stdDeviation="0.75" result="b"/>' +
    '<feSpecularLighting in="b" surfaceScale="3" specularConstant=".45" specularExponent="28" lighting-color="#f4ffe9" result="s"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>' +
    '<feComposite in="s" in2="w" operator="in" result="s2"/>' +
    '<feDiffuseLighting in="b" surfaceScale="3" diffuseConstant="1.2" lighting-color="#ffffff" result="d"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting>' +
    '<feComposite in="w" in2="d" operator="arithmetic" k1="0.7" k2="0.38" k3="0" k4="0" result="shaded"/>' +
    '<feComposite in="shaded" in2="w" operator="in" result="sh2"/>' +
    '<feComposite in="sh2" in2="s2" operator="arithmetic" k1="0" k2="1" k3="0.7" k4="0"/>' +
    '</filter>' +
    '<filter id="frost" x="-5%" y="-5%" width="110%" height="110%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="2" seed="5" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.3" xChannelSelector="R" yChannelSelector="G" result="w"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="2" result="g"/>' +
    '<feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.1 1.05" result="gm"/>' +
    '<feComposite in="w" in2="gm" operator="arithmetic" k1="0.13" k2="0.9" k3="0" k4="0" result="gr"/>' +
    '<feComposite in="gr" in2="w" operator="in"/>' +
    '</filter>' +
    '<filter id="blurT" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.75"/></filter>' +
    '<filter id="blurH" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.45"/></filter>' +
    '<filter id="blurS" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.1"/></filter>' +
    '<filter id="bake" x="0" y="0" width="100%" height="100%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="11" result="n"/>' +
    '<feDiffuseLighting in="n" surfaceScale="1.4" diffuseConstant="1.05" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="60"/></feDiffuseLighting>' +
    '<feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0" result="m"/>' +
    '<feComposite in="m" in2="SourceGraphic" operator="in"/>' +
    '</filter>' +
    '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#1b0e05" flood-opacity=".45"/></filter>' +
    '<pattern id="speck" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="4" cy="6" r=".9" fill="#5e3315" opacity=".5"/><circle cx="15" cy="3" r=".7" fill="#5e3315" opacity=".45"/><circle cx="11" cy="14" r="1" fill="#5e3315" opacity=".4"/><circle cx="19" cy="18" r=".7" fill="#e8b47c" opacity=".5"/><circle cx="3" cy="18" r=".6" fill="#e8b47c" opacity=".5"/></pattern>' +
    '<linearGradient id="wallFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c27a3c"/><stop offset="1" stop-color="#9b5a26"/></linearGradient>' +
    '<linearGradient id="wallSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4c1f"/><stop offset="1" stop-color="#6e3a15"/></linearGradient>' +
    '<linearGradient id="roofA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b86f33"/><stop offset="1" stop-color="#8d4f20"/></linearGradient>' +
    '<linearGradient id="roofB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a5524"/><stop offset="1" stop-color="#6b3815"/></linearGradient>' +
    '<linearGradient id="edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4219"/><stop offset="1" stop-color="#57290c"/></linearGradient>' +
    '<radialGradient id="glow" cx=".5" cy=".55" r=".65"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#f0a83c"/></radialGradient>' +
    gum("gR", "#ff4a5e", "#c8102e", "#7d0718") +
    gum("gG", "#5fcf63", "#2e7d32", "#14451a") +
    gum("gW", "#ffffff", "#e9e2d6", "#b4a994") +
    '</defs></svg>';

  function gum(id, a, b, c) {
    return '<radialGradient id="' + id + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="' + a + '"/><stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>';
  }

  // Path helpers --------------------------------------------------------
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function pts2d(ps) {
    var d = "M" + ps[0][0].toFixed(1) + " " + ps[0][1].toFixed(1);
    for (var i = 1; i < ps.length - 1; i++) {
      var m = lerp(ps[i], ps[i + 1], 0.5);
      d += "Q" + ps[i][0].toFixed(1) + " " + ps[i][1].toFixed(1) + " " + m[0].toFixed(1) + " " + m[1].toFixed(1);
    }
    var l = ps[ps.length - 1];
    return d + "L" + l[0].toFixed(1) + " " + l[1].toFixed(1);
  }
  // Hand-piped straight line (slight wobble).
  function line(a, b, wob) {
    var n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10)), ps = [];
    for (var i = 0; i <= n; i++) { var p = lerp(a, b, i / n); ps.push([p[0] + j(wob || 1), p[1] + j(wob || 1)]); }
    return pts2d(ps);
  }
  // Cursive loops along a->b (trochoid), the classic piped border.
  function loops(a, b, size, side) {
    var L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    var ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy * (side || 1), ny = ux * (side || 1);
    var r = size, turns = Math.max(2, Math.round(L / (r * 1.5))), ps = [];
    var k = L / (turns * 2 * Math.PI);
    for (var t = 0; t <= turns * 2 * Math.PI + 0.01; t += 0.35) {
      var x = k * t - r * Math.sin(t) * 0.9, y = r * (1 - Math.cos(t)) * 0.75;
      ps.push([a[0] + ux * x + nx * y + j(0.5), a[1] + uy * x + ny * y + j(0.5)]);
    }
    return pts2d(ps);
  }
  // Scallops (drapes) along a->b.
  function scallops(a, b, depth, count, side) {
    var L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    var ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy * (side || 1), ny = ux * (side || 1);
    var d = "M" + a[0].toFixed(1) + " " + a[1].toFixed(1);
    for (var i = 0; i < count; i++) {
      var s = lerp(a, b, (i + 0.5) / count), e = lerp(a, b, (i + 1) / count);
      d += "Q" + (s[0] + nx * depth * 2 + j(1)).toFixed(1) + " " + (s[1] + ny * depth * 2 + j(1)).toFixed(1) + " " + e[0].toFixed(1) + " " + e[1].toFixed(1);
    }
    return d;
  }
  function zigzag(a, b, h, count) {
    var ps = [];
    for (var i = 0; i <= count * 2; i++) { var p = lerp(a, b, i / (count * 2)); ps.push([p[0] + j(0.6), p[1] + (i % 2 ? -h : 0) + j(0.6)]); }
    return "M" + ps.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L");
  }
  function dots(a, b, count, r) {
    var s = "";
    for (var i = 0; i < count; i++) { var p = lerp(a, b, (i + 0.5) / count); s += '<circle cx="' + (p[0] + j(0.6)).toFixed(1) + '" cy="' + (p[1] + j(0.6)).toFixed(1) + '" r="' + (r * (0.85 + rnd() * 0.3)).toFixed(2) + '"/>'; }
    return s;
  }
  function pipe(d, w) {
    return '<path d="' + d + '" fill="none" stroke="#f7efe2" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function icing(inner) { return '<g filter="url(#icing)" fill="#f7efe2">' + inner + "</g>"; }
  function gumdrop(x, y, s, fill) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')" filter="url(#soft)">' +
      '<path d="M-9 6C-9-5-5-11 0-11S9-5 9 6C9 8 6 9 0 9S-9 8-9 6z" fill="url(#' + fill + ')"/>' +
      '<g fill="#fff" opacity=".85"><circle cx="-4" cy="-3" r=".8"/><circle cx="2" cy="-6" r=".6"/><circle cx="4" cy="1" r=".7"/><circle cx="-1" cy="4" r=".6"/><circle cx="-6" cy="3" r=".5"/><circle cx="6" cy="-2" r=".5"/></g>' +
      '<ellipse cx="-3.5" cy="-6" rx="2.2" ry="1.3" fill="#fff" opacity=".55" transform="rotate(-30 -3.5 -6)"/></g>';
  }
  function peppermint(x, y, r) {
    var s = '<g transform="translate(' + x + " " + y + ')" filter="url(#soft)"><circle r="' + r + '" fill="#fff"/>';
    for (var i = 0; i < 6; i++) { var a0 = i * Math.PI / 3, a1 = a0 + Math.PI / 6; s += '<path d="M0 0L' + (r * Math.cos(a0)).toFixed(1) + " " + (r * Math.sin(a0)).toFixed(1) + "A" + r + " " + r + " 0 0 1 " + (r * Math.cos(a1)).toFixed(1) + " " + (r * Math.sin(a1)).toFixed(1) + 'Z" fill="#d7192f"/>'; }
    return s + '<circle r="' + r + '" fill="none" stroke="#b50f24" stroke-width=".8"/><ellipse cx="' + (-r * .35) + '" cy="' + (-r * .4) + '" rx="' + r * .35 + '" ry="' + r * .18 + '" fill="#fff" opacity=".6" transform="rotate(-35)"/></g>';
  }
  function cane(x, y, h, flip) {
    var d = "M" + x + " " + (y + h) + "V" + (y + 8) + (flip ? "a7 7 0 0 0 -14 0" : "a7 7 0 0 1 14 0");
    return '<g filter="url(#soft)"><path d="' + d + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#d7192f" stroke-width="5" stroke-dasharray="3 4"/></g>';
  }

  // One continuous piped line that doubles back on itself (tight back-and-forth squiggle),
  // travelling from a to b while swinging along "dir". Like icing piped by hand from a bag.
  function serp(a, b, dir, amp, pitch, lean) {
    var L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    var ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    var dl = Math.hypot(dir[0], dir[1]), vx = dir[0] / dl, vy = dir[1] / dl;
    var k = pitch / Math.PI, T = L / k, ps = [], A = amp, half = -1;
    for (var t = 0; t <= T; t += 0.2) {
      var h = Math.floor(t / Math.PI);
      if (h !== half) { half = h; A = amp * (0.8 + rnd() * 0.35); } // each swing a little different
      var sn = Math.sin(t), y = A * (sn < 0 ? -1 : 1) * Math.pow(Math.abs(sn), 0.55), x = k * t + y * (lean || 0.3);
      ps.push([a[0] + ux * x + vx * y + j(0.35), a[1] + uy * x + vy * y + j(0.35)]);
    }
    return pts2d(ps);
  }

  // A piped line drawn as a round tube of icing lit from the top-left:
  // soft shadow on the cookie, darker sides, lighter crown, a narrow wet-looking glint.
  function tube(d, w, c) {
    var o = function (k) { return ' transform="translate(' + (-k * w).toFixed(2) + " " + (-k * w).toFixed(2) + ')"'; };
    var p = function (col, width, extra) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + width.toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || "") + "/>"; };
    return '<g filter="url(#blurS)" opacity=".5">' + p("#2a1305", w * 1.05, ' transform="translate(' + (w * .28).toFixed(2) + " " + (w * .42).toFixed(2) + ')"') + "</g>" +
      p(c[0], w) +
      '<g filter="url(#blurT)">' + p(c[1], w * 0.78, o(0.07)) + p(c[2], w * 0.5, o(0.15)) + "</g>" +
      '<g filter="url(#blurH)">' + p(c[3], w * 0.16, o(0.24) + ' opacity=".55"') + "</g>";
  }
  var GREEN = ["#1d6524", "#2b7f32", "#3e9944", "#c4ecc0"];
  var WHITE = ["#cfc2ab", "#ebe2d2", "#faf6ee", "#ffffff"];
  window.tubeIcing = function (d, w, c) { return '<g filter="url(#frost)">' + tube(d, w, c || WHITE) + "</g>"; };

  // Roof plane: baked gingerbread underneath, then rows of green piped squiggle laid one line at a
  // time, ridge to eave. Each new row sits on (and shadows) the one above; small gaps show the cookie.
  function greenRoof(poly, r0, r1, e0, e1, id, shade) {
    var cid = "roofclip-" + id + "-" + Math.round(rnd() * 1e6);
    var g = '<clipPath id="' + cid + '"><path d="M' + poly + 'z"/></clipPath><g clip-path="url(#' + cid + ')">';
    g += '<path d="M' + poly + 'z" fill="#a8632e" filter="url(#bake)"/>';
    var slope = [e0[0] - r0[0], e0[1] - r0[1]], depth = Math.hypot(slope[0], slope[1]);
    var amp = 6.2, rows = "", d = amp * 0.4;
    while (d < depth + amp) {
      var t = d / depth, a = lerp(r0, e0, t), b = lerp(r1, e1, t);
      var dx = b[0] - a[0], dy = b[1] - a[1];
      a = [a[0] - dx * 0.06, a[1] - dy * 0.06]; b = [b[0] + dx * 0.06, b[1] + dy * 0.06];
      rows += tube(serp(a, b, slope, amp, 7.6, 0.4), 5.4 + rnd() * 0.5, GREEN);
      d += amp * 2 + 0.6 + rnd() * 2.4;
    }
    g += '<g filter="url(#frost)">' + rows + "</g>";
    if (shade) g += '<path d="M' + poly + 'z" fill="#000" opacity="' + shade + '"/>';
    return g + "</g>";
  }

  // 3/4 view house --------------------------------------------------------
  window.houseIso = function (opt) {
    opt = opt || {};
    seed = opt.seed || 5;
    var gums = opt.gums || ["gR", "gG", "gW"];
    var V = [68, -30];
    function add(p, k) { k = k || 1; return [p[0] + V[0] * k, p[1] + V[1] * k]; }
    var BL = [30, 200], BR = [120, 200], TR = [120, 125], TL = [30, 125], PK = [75, 72];
    function P(ps) { return ps.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L"); }
    var s = '<svg viewBox="0 0 220 225" class="' + (opt.cls || "") + '" aria-hidden="true">';
    s += '<ellipse cx="115" cy="196" rx="100" ry="16" fill="#5a2c0f" opacity=".28"/>';
    // Side wall
    s += '<path d="M' + P([BR, add(BR), add(TR), TR]) + 'z" fill="url(#wallSide)"/><path d="M' + P([BR, add(BR), add(TR), TR]) + 'z" fill="url(#speck)"/>';
    // Side windows (parallelograms)
    [[0.22, 0.5], [0.6, 0.5]].forEach(function (w) {
      var a = lerp(TR, add(TR), w[0]), o = [a[0], a[1] + 20];
      var q = [o, [o[0] + 18, o[1] - 8], [o[0] + 18, o[1] + 14], [o[0], o[1] + 22]];
      s += '<path d="M' + P(q) + 'z" fill="url(#glow)"/>';
      s += icing(pipe("M" + P(q) + "Z", 2.3) + pipe(line(lerp(q[0], q[1], .5), lerp(q[3], q[2], .5), .4), 1.5));
    });
    // Roof: back-left plane (darker), right plane (lit), with thickness
    var o = 9; // overhang
    var pk = [PK[0], PK[1] - 4], pkb = add(pk), eL = [TL[0] - o, TL[1] + 4], eR = [TR[0] + o, TR[1] + 4];
    s += '<path d="M' + P([pk, pkb, add(eL), eL]) + 'z" fill="#1d5a22"/>';
    s += greenRoof(P([pk, pkb, add(eL), eL]), pk, pkb, eL, add(eL), "bk", 0.25);
    s += '<path d="M' + P([eR, add(eR), [add(eR)[0], add(eR)[1] + 7], [eR[0], eR[1] + 7]]) + 'z" fill="url(#edge)"/>';
    s += greenRoof(P([pk, pkb, add(eR), eR]), pk, pkb, eR, add(eR), "fr", 0);
    s += tubeIcing(serp(eR, add(eR), [0, 1], 3.8, 4, 0.35), 4.4) + tubeIcing(serp(pk, pkb, [0, 1], 3.2, 3.8, 0.35), 4.4);
    // Front gable wall
    s += '<path d="M' + P([BL, BR, TR, PK, TL]) + 'z" fill="url(#wallFront)"/><path d="M' + P([BL, BR, TR, PK, TL]) + 'z" fill="url(#speck)"/>';
    // Front roof edge (thickness band following gable)
    s += '<path d="M' + P([eL, pk, eR, [eR[0], eR[1] + 7], [pk[0], pk[1] + 8], [eL[0], eL[1] + 7]]) + 'z" fill="url(#edge)"/>';
    s += tubeIcing(serp(eL, pk, [pk[1] - eL[1], eL[0] - pk[0]], 3.8, 4, 0.35), 4.4) + tubeIcing(serp(pk, eR, [eR[1] - pk[1], pk[0] - eR[0]], 3.8, 4, 0.35), 4.4);
    // Round gable window
    s += '<circle cx="75" cy="108" r="9" fill="url(#glow)"/>';
    s += icing(pipe("M66 108a9 9 0 1 0 18 0a9 9 0 1 0 -18 0", 2.4) + pipe(line([75, 99.5], [75, 116.5], .3) + line([66.5, 108], [83.5, 108], .3), 1.4));
    // Door
    s += '<path d="M62 200v-30a13 13 0 0 1 26 0v30z" fill="#5a2c0f"/>';
    s += icing(pipe("M62 200v-30a13 13 0 0 1 26 0v30", 2.5) + '<circle cx="82" cy="184" r="1.8"/>' + pipe(scallops([56, 150], [94, 150], 2.5, 4, 1), 2.2));
    // Front windows
    [[36, 150], [98, 150]].forEach(function (w) {
      s += '<rect x="' + w[0] + '" y="' + w[1] + '" width="16" height="18" rx="2" fill="url(#glow)"/>';
      s += icing(pipe("M" + w[0] + " " + w[1] + "h16v18h-16z", 2.2) + pipe(line([w[0] + 8, w[1] + 1], [w[0] + 8, w[1] + 17], .3), 1.4));
    });
    s += icing(pipe(zigzag(BL, BR, 4, 10), 2) + pipe(zigzag(BR, add(BR), 4, 8), 2) + dots(TL, BL, 8, 1.8) + dots(TR, BR, 8, 1.8));
    // Gumdrops on ridge
    for (var i = 0; i < 5; i++) { var g = lerp(pk, pkb, (i + 0.5) / 5); s += gumdrop(g[0], g[1] - 6, 0.6, gums[i % gums.length]); }
    s += gumdrop(eL[0] + 2, eL[1] - 2, .55, gums[2]) + gumdrop(BL[0] - 4, BL[1] - 4, .6, gums[0]) + gumdrop(add(BR)[0] + 2, add(BR)[1] - 4, .6, gums[1]);
    s += peppermint(BR[0] + 4, BR[1] - 6, 8);
    return s + "</svg>";
  };

  // Piped border overlay for a card (sized to element).
  // Continuous looped piping around a rounded rectangle (one unbroken line).
  function loopRect(x, y, w, h, rad, size) {
    var per = [], step = 1;
    function arc(cx, cy, a0, a1) { var n = Math.ceil(Math.abs(a1 - a0) * rad / step); for (var i = 0; i < n; i++) { var a = a0 + (a1 - a0) * i / n; per.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); } }
    function seg(a, b) { var n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step); for (var i = 0; i < n; i++) per.push(lerp(a, b, i / n)); }
    seg([x + rad, y], [x + w - rad, y]); arc(x + w - rad, y + rad, -Math.PI / 2, 0);
    seg([x + w, y + rad], [x + w, y + h - rad]); arc(x + w - rad, y + h - rad, 0, Math.PI / 2);
    seg([x + w - rad, y + h], [x + rad, y + h]); arc(x + rad, y + h - rad, Math.PI / 2, Math.PI);
    seg([x, y + h - rad], [x, y + rad]); arc(x + rad, y + rad, Math.PI, Math.PI * 1.5);
    var L = per.length, turns = Math.round(L / (size * 1.5)), k = L / (turns * 2 * Math.PI), ps = [];
    for (var t = 0; t <= turns * 2 * Math.PI; t += 0.33) {
      var sArc = k * t - size * Math.sin(t) * 0.9, off = size * (1 - Math.cos(t)) * 0.75 - size * 0.75;
      var i0 = ((Math.round(sArc) % L) + L) % L, p = per[i0], q = per[(i0 + 2) % L];
      var tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty) || 1, nx = ty / tl, ny = -tx / tl;
      ps.push([p[0] + nx * off + j(0.5), p[1] + ny * off + j(0.5)]);
    }
    return pts2d(ps);
  }

  function drawBorder(el) {
    el.querySelectorAll(":scope > .pipe-border, :scope > .corner-gums").forEach(function (n) { n.remove(); });
    var w = el.offsetWidth, h = el.offsetHeight, m = 11;
    seed = 3;
    var svg = '<svg class="pipe-border" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">' + icing(pipe(loopRect(m, m, w - 2 * m, h - 2 * m, 20, 5), 3.2)) + "</svg>";
    el.insertAdjacentHTML("afterbegin", svg);
    el.insertAdjacentHTML("beforeend", '<div class="corner-gums" aria-hidden="true">' + gumdropSvg("gR", "cg tl") + gumdropSvg("gG", "cg tr") + gumdropSvg("gG", "cg bl") + gumdropSvg("gR", "cg br") + "</div>");
  }

  // Piped icing around a card; redrawn whenever the card changes size.
  window.pipeBorder = function (el) {
    var lastW = 0, lastH = 0;
    function check() {
      if (el.offsetWidth !== lastW || el.offsetHeight !== lastH) {
        lastW = el.offsetWidth; lastH = el.offsetHeight;
        drawBorder(el);
      }
    }
    check();
    if (window.ResizeObserver) new ResizeObserver(check).observe(el);
  };

  window.gumdropSvg = function (fill, cls) {
    return '<svg viewBox="-12 -14 24 26" class="' + (cls || "") + '" aria-hidden="true">' + gumdrop(0, 0, 1, fill) + "</svg>";
  };
  window.HOUSE_DEFS = defs;
  document.body.insertAdjacentHTML("afterbegin", defs);
})();
