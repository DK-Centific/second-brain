/*
 * Procedural landscape painter for the cards.
 * Each scene is drawn once into a <canvas> at 2x card size: layered ridgelines
 * with atmospheric haze, skies, water, dunes, trees, stars and film grain.
 * Deterministic (seeded), original artwork — no third-party photos.
 */
(() => {
  "use strict";

  const W = 600;
  const H = 780;

  /* ---------- tiny utils ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);

  function noise1D(r, n = 64) {
    const v = Array.from({ length: n + 1 }, r);
    return (x) => {
      x = ((x % n) + n) % n;
      const i = Math.floor(x);
      return lerp(v[i], v[i + 1], smooth(x - i));
    };
  }
  function fbm(r, octaves = 5) {
    const ns = Array.from({ length: octaves }, () => noise1D(r));
    return (x) => {
      let s = 0, a = 1, f = 1, norm = 0;
      for (const n of ns) { s += n(x * f) * a; norm += a; a *= 0.5; f *= 2.03; }
      return s / norm; // 0..1
    };
  }

  function vgrad(ctx, y0, y1, stops) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    return g;
  }

  /* ---------- primitives ---------- */
  function sky(ctx, stops) {
    ctx.fillStyle = vgrad(ctx, 0, H, stops);
    ctx.fillRect(0, 0, W, H);
  }

  function glow(ctx, x, y, r, color, alpha = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }

  function stars(ctx, r, count, maxY) {
    for (let i = 0; i < count; i++) {
      const x = r() * W, y = r() ** 1.4 * maxY, s = r() * 1.3 + 0.2;
      ctx.globalAlpha = 0.25 + r() * 0.75 * (1 - y / maxY);
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // A ridgeline filled downward. `stops` colour the body top→bottom.
  function ridge(ctx, r, { y, amp, freq = 3, oct = 5, stops, sharp = 0, tilt = 0 }) {
    const f = fbm(r, oct);
    const off = r() * 50;
    ctx.beginPath();
    ctx.moveTo(0, H);
    let top = H;
    for (let x = 0; x <= W; x += 3) {
      // fbm clusters around 0.5; stretch it so ridgelines really rise and fall.
      let n = Math.min(1, Math.max(0, (f(off + (x / W) * freq) - 0.28) / 0.44));
      if (sharp) n = lerp(n, 1 - Math.abs(n * 2 - 1), sharp); // craggy peaks
      const yy = y - n * amp + (x / W - 0.5) * tilt;
      top = Math.min(top, yy);
      ctx.lineTo(x, yy);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = vgrad(ctx, top, H, stops);
    ctx.fill();
  }

  function haze(ctx, y, h, color, alpha = 0.6) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = vgrad(ctx, y - h, y + h, [[0, "rgba(0,0,0,0)"], [0.5, color], [1, "rgba(0,0,0,0)"]]);
    ctx.fillRect(0, y - h, W, h * 2);
    ctx.globalAlpha = 1;
  }

  function water(ctx, r, y, stops, shimmer = "rgba(255,255,255,0.18)") {
    ctx.fillStyle = vgrad(ctx, y, H, stops);
    ctx.fillRect(0, y, W, H - y);
    ctx.strokeStyle = shimmer;
    for (let i = 0; i < 140; i++) {
      const yy = y + (r() ** 1.6) * (H - y);
      const len = 6 + r() * 40 * (yy - y) / (H - y) + 4;
      const x = r() * W;
      ctx.globalAlpha = 0.3 + r() * 0.5;
      ctx.lineWidth = 0.6 + (yy - y) / (H - y) * 1.4;
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + len, yy); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function conifers(ctx, r, { y0, y1, count, color, minH = 30, maxH = 90 }) {
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const x = r() * W, base = lerp(y0, y1, r()), h = lerp(minH, maxH, r()), w = h * 0.28;
      ctx.beginPath();
      ctx.moveTo(x, base - h);
      for (let k = 1; k <= 5; k++) {
        const ty = base - h + (h * k) / 5;
        ctx.lineTo(x + (w * k) / 5 + 2, ty);
        ctx.lineTo(x + (w * k) / 8, ty - 3);
      }
      ctx.lineTo(x, base);
      for (let k = 5; k >= 1; k--) {
        const ty = base - h + (h * k) / 5;
        ctx.lineTo(x - (w * k) / 8, ty - 3);
        ctx.lineTo(x - (w * k) / 5 - 2, ty);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  function branch(ctx, r, x, y, len, ang, width, depth, color) {
    if (depth === 0 || len < 3) return;
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo((x + x2) / 2 + (r() - 0.5) * len * 0.3, (y + y2) / 2, x2, y2);
    ctx.stroke();
    const n = depth > 6 ? 2 : 2 + (r() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      branch(ctx, r, x2, y2, len * (0.62 + r() * 0.2), ang + (r() - 0.5) * 1.3, width * 0.66, depth - 1, color);
    }
  }

  function foliage(ctx, r, cx, cy, rad, dark, light) {
    for (let i = 0; i < 900; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad;
      const x = cx + Math.cos(a) * d * 1.1, y = cy + Math.sin(a) * d * 0.85;
      const lit = (cx - x + cy - y) / rad; // light from top-left
      ctx.fillStyle = lit > 0.3 && r() < 0.6 ? light : dark;
      ctx.globalAlpha = 0.5 + r() * 0.5;
      ctx.beginPath(); ctx.arc(x, y, 2 + r() * 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function dunes(ctx, r, { y, amp, light, shade, count = 3 }) {
    for (let k = 0; k < count; k++) {
      const yy = y + k * ((H - y) / count) * 0.8;
      const crest = W * (0.2 + r() * 0.6);
      ctx.beginPath();
      ctx.moveTo(-10, H);
      ctx.lineTo(-10, yy + amp * 0.6);
      const peak = yy - amp * (0.4 + r() * 0.4);
      ctx.bezierCurveTo(crest * 0.45, yy + amp * 0.3, crest * 0.8, peak, crest, peak);
      ctx.bezierCurveTo(crest + 30, peak, crest + W * 0.18, yy + amp * 0.1, W + 10, yy + amp * (0.2 + r() * 0.5));
      ctx.lineTo(W + 10, H);
      ctx.closePath();
      ctx.fillStyle = vgrad(ctx, yy - amp, H, light);
      ctx.fill();
      // shadowed lee side
      ctx.save();
      ctx.clip();
      ctx.globalAlpha = 0.6;
      const g = ctx.createLinearGradient(crest - 30, 0, crest + 220, 0);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.14, shade);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(crest - 30, yy - amp * 2, W, H);
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }

  function ripples(ctx, r, y, color, alpha = 0.35) {
    ctx.strokeStyle = color;
    for (let row = y; row < H + 20; row += 7 + (row - y) * 0.035) {
      ctx.globalAlpha = alpha * (0.5 + r() * 0.5);
      ctx.lineWidth = 0.8 + (row - y) / (H - y) * 2;
      ctx.beginPath();
      const ph = r() * 10, fr = 0.02 + r() * 0.015, a = 3 + (row - y) * 0.02;
      for (let x = -10; x <= W + 10; x += 6) ctx.lineTo(x, row + Math.sin(x * fr + ph) * a);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function streaks(ctx, r, x0, x1, y0, y1, color, n = 60) {
    ctx.strokeStyle = color;
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, r());
      ctx.globalAlpha = 0.03 + r() * 0.08;
      ctx.lineWidth = 2 + r() * 6;
      ctx.beginPath();
      ctx.moveTo(x, lerp(y0, y1, r() * 0.4));
      ctx.lineTo(x + (r() - 0.5) * 20, lerp(y0, y1, 0.5 + r() * 0.5));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function grain(ctx, r, amount = 14) {
    const img = ctx.getImageData(0, 0, W, H);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (r() - 0.5) * amount;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
  }

  function vignette(ctx, strength = 0.35) {
    const g = ctx.createRadialGradient(W * 0.5, H * 0.45, H * 0.25, W * 0.5, H * 0.5, H * 0.75);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  /* ---------- scenes ---------- */
  const SCENES = {
    alpine(ctx, r) {
      sky(ctx, [[0, "#9aa7ae"], [0.5, "#c4c7c0"], [1, "#b8b59f"]]);
      ridge(ctx, r, { y: 300, amp: 230, freq: 1.6, sharp: 0.5, tilt: 160, stops: [[0, "#b3aa98"], [0.4, "#8d8676"], [1, "#5d5a4c"]] });
      streaks(ctx, r, 0, W * 0.7, 120, 520, "#e8e2d2", 90);
      haze(ctx, 470, 60, "#c9cdc6", 0.5);
      ridge(ctx, r, { y: 560, amp: 70, freq: 2.5, stops: [[0, "#36492e"], [1, "#22301c"]] });
      conifers(ctx, r, { y0: 520, y1: 600, count: 60, color: "#1d2a19", minH: 50, maxH: 130 });
      ridge(ctx, r, { y: 690, amp: 30, freq: 3, stops: [[0, "#5d6b33"], [1, "#3d4421"]] });
      vignette(ctx, 0.35);
    },
    lake(ctx, r) {
      sky(ctx, [[0, "#7d97ab"], [0.45, "#b9c4c8"], [1, "#d6d6cc"]]);
      ridge(ctx, r, { y: 330, amp: 170, freq: 1.8, sharp: 0.6, stops: [[0, "#8a8c86"], [0.5, "#6a6c64"], [1, "#4a4e45"]] });
      streaks(ctx, r, W * 0.2, W, 170, 420, "#d9d6cc", 50);
      ridge(ctx, r, { y: 430, amp: 50, freq: 3, stops: [[0, "#2c3a2a"], [1, "#1f2a1e"]] });
      conifers(ctx, r, { y0: 410, y1: 445, count: 70, color: "#18221a", minH: 18, maxH: 45 });
      water(ctx, r, 445, [[0, "#3fa49a"], [0.4, "#2b8a83"], [1, "#16514d"]], "rgba(210,255,245,0.25)");
      vignette(ctx, 0.3);
    },
    mist(ctx, r) {
      sky(ctx, [[0, "#c2c5c7"], [1, "#9ea2a4"]]);
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        ridge(ctx, r, { y: 300 + i * 95, amp: 80 - i * 8, freq: 2, stops: [[0, `rgb(${170 - t * 80},${174 - t * 80},${177 - t * 78})`], [1, `rgb(${150 - t * 80},${154 - t * 80},${158 - t * 78})`]] });
        haze(ctx, 300 + i * 95 + 20, 60, "#d5d8da", 0.6 - t * 0.3);
      }
      vignette(ctx, 0.25);
    },
    cliff(ctx, r) {
      sky(ctx, [[0, "#c6ccd1"], [0.6, "#dfe1df"], [1, "#a39c8e"]]);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(W * 0.35, H);
      const f = fbm(r, 5);
      for (let y = H; y >= 120; y -= 4) ctx.lineTo(W * 0.32 + f(y / 90) * 70 - (H - y) * 0.06, y);
      ctx.lineTo(W, 100); ctx.lineTo(W, H); ctx.closePath();
      ctx.fillStyle = vgrad(ctx, 100, H, [[0, "#c9c6bd"], [0.4, "#9b978b"], [1, "#4d4637"]]);
      ctx.fill();
      ctx.clip();
      streaks(ctx, r, W * 0.3, W, 100, 700, "#f2efe6", 110);
      ctx.restore();
      haze(ctx, 260, 140, "#eef0ef", 0.7);
      ridge(ctx, r, { y: 690, amp: 60, freq: 3, sharp: 0.5, stops: [[0, "#6d5e47"], [1, "#3b3226"]] });
      vignette(ctx, 0.3);
    },
    glacier(ctx, r) {
      sky(ctx, [[0, "#5f6f80"], [0.35, "#9eafbd"], [0.6, "#c7d2da"], [1, "#4b5965"]]);
      for (let i = 0; i < 8; i++) glow(ctx, r() * W, 80 + r() * 200, 120 + r() * 80, "rgba(230,236,240,0.6)", 0.6);
      ctx.beginPath();
      ctx.moveTo(40, 560);
      ctx.lineTo(160, 470); ctx.lineTo(260, 420); ctx.lineTo(380, 190); ctx.lineTo(420, 240);
      ctx.lineTo(450, 300); ctx.lineTo(520, 440); ctx.lineTo(W, 500); ctx.lineTo(W, 580); ctx.lineTo(40, 580);
      ctx.closePath();
      ctx.fillStyle = vgrad(ctx, 190, 580, [[0, "#9fd0ff"], [0.3, "#3d8fe0"], [0.7, "#1d5fb0"], [1, "#123f7a"]]);
      ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath(); ctx.moveTo(380, 190); ctx.lineTo(300, 580); ctx.lineTo(230, 580); ctx.lineTo(260, 420); ctx.closePath(); ctx.fill();
      streaks(ctx, r, 200, W, 200, 580, "#dff1ff", 60);
      ctx.restore();
      water(ctx, r, 575, [[0, "#3b4c5a"], [1, "#1c252e"]], "rgba(190,220,255,0.25)");
      vignette(ctx, 0.35);
    },
    fog(ctx, r) {
      sky(ctx, [[0, "#d8d1c5"], [0.5, "#cbc3b4"], [1, "#a39d92"]]);
      for (let i = 0; i < 4; i++) {
        const t = i / 3;
        ridge(ctx, r, { y: 430 + i * 90, amp: 70, freq: 1.8, stops: [[0, `rgb(${190 - t * 120},${183 - t * 115},${170 - t * 110})`], [1, `rgb(${170 - t * 120},${164 - t * 115},${152 - t * 110})`]] });
        haze(ctx, 430 + i * 90 + 25, 50, "#e2dbcf", 0.55 - t * 0.3);
      }
      vignette(ctx, 0.3);
    },
    dune(ctx, r) {
      sky(ctx, [[0, "#d9cdb8"], [0.6, "#e6d8bf"], [1, "#c9a87a"]]);
      dunes(ctx, r, { y: 360, amp: 120, light: [[0, "#e2bf85"], [0.5, "#c08a4b"], [1, "#7a4d24"]], shade: "#5a351a" });
      ripples(ctx, r, 560, "#f3d9a8", 0.3);
      vignette(ctx, 0.3);
    },
    sky(ctx, r) {
      sky(ctx, [[0, "#5b7fb8"], [0.5, "#8ca8d2"], [0.85, "#c8d1dd"], [1, "#e9d6cc"]]);
      for (let i = 0; i < 6; i++) glow(ctx, r() * W, 450 + r() * 200, 160, "rgba(255,240,235,0.35)", 0.6);
      ridge(ctx, r, { y: 720, amp: 25, freq: 2, stops: [[0, "#9aa6bb"], [1, "#7e8aa0"]] });
      vignette(ctx, 0.2);
    },
    sand(ctx, r) {
      sky(ctx, [[0, "#d3d3d1"], [0.25, "#efefed"], [1, "#9a9a98"]]);
      dunes(ctx, r, { y: 220, amp: 160, light: [[0, "#f4f4f2"], [0.5, "#c9c9c7"], [1, "#77777a"]], shade: "#2e2e30", count: 2 });
      ripples(ctx, r, 330, "#3a3a3c", 0.4);
      vignette(ctx, 0.35);
    },
    bloom(ctx, r) {
      sky(ctx, [[0, "#3b4d9e"], [0.35, "#6b5cb3"], [0.65, "#b57bc0"], [1, "#e7a6c7"]]);
      glow(ctx, W * 0.6, 520, 260, "rgba(255,190,220,0.6)");
      ridge(ctx, r, { y: 600, amp: 40, freq: 2, stops: [[0, "#7d4c86"], [1, "#4b2b52"]] });
      ridge(ctx, r, { y: 700, amp: 20, freq: 3, stops: [[0, "#8e5463"], [1, "#4d2a33"]] });
      branch(ctx, r, W * 0.48, 720, 150, -Math.PI / 2 + 0.12, 26, 9, "#3a1d22");
      vignette(ctx, 0.35);
    },
    tree(ctx, r) {
      sky(ctx, [[0, "#cfd9de"], [0.6, "#e5ebec"], [1, "#d7d2c2"]]);
      ridge(ctx, r, { y: 600, amp: 18, freq: 2, stops: [[0, "#c8b892"], [1, "#9f8c64"]] });
      branch(ctx, r, W * 0.5, 610, 70, -Math.PI / 2, 22, 6, "#3b3426");
      foliage(ctx, r, W * 0.5, 360, 190, "#25361f", "#4f6b37");
      vignette(ctx, 0.25);
    },
    lagoon(ctx, r) {
      sky(ctx, [[0, "#1f8fd0"], [0.35, "#58b9e3"], [0.45, "#a8dcea"], [1, "#a8dcea"]]);
      water(ctx, r, 330, [[0, "#2bb0d6"], [0.4, "#5ccfd5"], [0.75, "#a6e3d6"], [1, "#e3d2b4"]], "rgba(255,255,255,0.45)");
      ripples(ctx, r, 470, "#ffffff", 0.35);
      vignette(ctx, 0.2);
    },

    /* --- app scenes --- */
    atlas(ctx, r) {
      sky(ctx, [[0, "#0a2342"], [0.45, "#1d4a77"], [0.7, "#2f6d84"], [1, "#163f3c"]]);
      stars(ctx, r, 220, 420);
      glow(ctx, W * 0.62, 150, 70, "rgba(200,225,255,0.35)");
      ctx.fillStyle = "#f4f7ff";
      ctx.beginPath(); ctx.arc(W * 0.62, 150, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1d4a77";
      ctx.beginPath(); ctx.arc(W * 0.62 + 4, 147, 8, 0, Math.PI * 2); ctx.fill();
      ridge(ctx, r, { y: 470, amp: 90, freq: 2, stops: [[0, "#24506a"], [1, "#183747"]] });
      haze(ctx, 480, 50, "#5f8fa6", 0.4);
      ridge(ctx, r, { y: 560, amp: 70, freq: 2.4, stops: [[0, "#173b3c"], [1, "#0f2a2a"]] });
      ridge(ctx, r, { y: 660, amp: 40, freq: 3, stops: [[0, "#1f5a3d"], [1, "#0e2e1f"]] });
      streaks(ctx, r, 0, W, 640, H, "#5fae74", 120);
      vignette(ctx, 0.4);
    },
    lotus(ctx, r) {
      sky(ctx, [[0, "#f3c6d8"], [0.45, "#d79ec0"], [0.7, "#9e6fa6"], [1, "#4e3a6a"]]);
      glow(ctx, W * 0.4, 330, 220, "rgba(255,230,240,0.7)");
      ridge(ctx, r, { y: 430, amp: 90, freq: 1.6, stops: [[0, "#a97aa8"], [1, "#7c5683"]] });
      haze(ctx, 440, 40, "#f2cfe0", 0.5);
      water(ctx, r, 450, [[0, "#c895b9"], [0.5, "#8a5f97"], [1, "#3f2c55"]], "rgba(255,225,240,0.35)");
      // lily pads
      for (let i = 0; i < 18; i++) {
        const y = 520 + r() * 240, x = r() * W, s = 6 + (y - 500) * 0.08;
        ctx.fillStyle = r() < 0.5 ? "#4f7a5a" : "#3f6550";
        ctx.beginPath(); ctx.ellipse(x, y, s * 1.6, s * 0.5, 0, 0.3, Math.PI * 2); ctx.fill();
        if (r() < 0.35) { ctx.fillStyle = "#ffd1e4"; ctx.beginPath(); ctx.ellipse(x, y - s * 0.4, s * 0.45, s * 0.4, 0, 0, Math.PI * 2); ctx.fill(); }
      }
      vignette(ctx, 0.35);
    },
    sesame(ctx, r) {
      sky(ctx, [[0, "#e8d6b4"], [0.4, "#e7c48c"], [0.7, "#d39a54"], [1, "#a86a2e"]]);
      glow(ctx, W * 0.7, 300, 200, "rgba(255,240,200,0.8)");
      dunes(ctx, r, { y: 400, amp: 140, light: [[0, "#e8b56c"], [0.5, "#c07f3a"], [1, "#6c3e18"]], shade: "#4a2a10" });
      ripples(ctx, r, 600, "#f6d39a", 0.3);
      vignette(ctx, 0.35);
    },
    twilight(ctx, r) {
      sky(ctx, [[0, "#1f1d4a"], [0.35, "#4a3a7d"], [0.6, "#a2577a"], [0.78, "#ec9a5e"], [1, "#f6c27a"]]);
      stars(ctx, r, 90, 220);
      glow(ctx, W * 0.55, 560, 220, "rgba(255,190,120,0.75)");
      ridge(ctx, r, { y: 560, amp: 120, freq: 1.7, sharp: 0.4, stops: [[0, "#4b2f55"], [1, "#2c1d3a"]] });
      haze(ctx, 600, 50, "#e48a6a", 0.35);
      ridge(ctx, r, { y: 660, amp: 70, freq: 2.4, stops: [[0, "#24182e"], [1, "#140d1a"]] });
      ridge(ctx, r, { y: 740, amp: 30, freq: 3, stops: [[0, "#100a14"], [1, "#07040a"]] });
      vignette(ctx, 0.35);
    },
  };

  function paintScene(canvas, key) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const r = rng(hash(key));
    (SCENES[key] || SCENES.mist)(ctx, r);
    grain(ctx, r, 12);
  }

  window.paintScene = paintScene;
  window.SCENE_KEYS = Object.keys(SCENES);
})();
