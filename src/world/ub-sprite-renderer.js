(() => {
  "use strict";

  // =========================================================================
  // V3 UNIVERSAL SPRITE RECOLOR ENGINE (window.KRAZON_SPRITE_RECOLOR)
  // Smoothstep soft masks, ink-line preservation, exclusive per-part priority,
  // independent plastic2 fender, accentOff, hub/spokes/rim concentric bands,
  // shock coil/body, seat tint, frame/sub subtle chassis tint, finish shader
  // (gloss/matte/metallic), and silhouette-clipped decals (source-atop).
  // =========================================================================
    // Nano Banana class-specific transparent PNG rear fender & tail-tidy sprites
  const kzExtFenderImgs = {
    mx: Object.assign(new Image(), { src: "assets/parts/ext-rear-fender.png" }),
    sm: Object.assign(new Image(), { src: "assets/parts/ext-fender-sm.png" }),
    sport: Object.assign(new Image(), { src: "assets/parts/ext-fender-sport.png" }),
  };
  const kzTailTidyImg = Object.assign(new Image(), { src: "assets/parts/tail-tidy.png" });
  const kzFenderTintCache = Object.create(null);

  // Per-bike custom rear fender style, width & exact mounting anchor tuning
  const kzBikeTailCfg = {
    mx:    { key: "mx",    w: 0.285, offX: 0.86, offY: 0.34 },
    sm:    { key: "sm",    w: 0.34,  offX: 0.82, offY: 0.28 },
    sport: { key: "sport", w: 0.35,  offX: 0.78, offY: 0.42 },
  };

  function kzPickTailStyle(cfg) {
    const s = (cfg && cfg.src) || "";
    if (s.includes("r1m")) return kzBikeTailCfg.sport;
    if (s.includes("ktm450") || s.includes("rogue") || s.includes("varg")) return kzBikeTailCfg.sm;
    return kzBikeTailCfg.mx;
  }

  function kzGetTintedExtFender(styleKey, hexColor) {
    const img = kzExtFenderImgs[styleKey] || kzExtFenderImgs.mx;
    if (!img.complete || !img.naturalWidth) return null;
    const key = styleKey + "|" + (hexColor || "#E5E7EB").toLowerCase();
    if (kzFenderTintCache[key]) return kzFenderTintCache[key];
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const c = document.createElement("canvas");
    c.width = iw;
    c.height = ih;
    const cx = c.getContext("2d");
    cx.drawImage(img, 0, 0, iw, ih);
    cx.globalCompositeOperation = "multiply";
    cx.fillStyle = (hexColor || "#E5E7EB").toLowerCase();
    cx.fillRect(0, 0, iw, ih);
    cx.globalCompositeOperation = "destination-in";
    cx.drawImage(img, 0, 0, iw, ih);
    cx.globalCompositeOperation = "source-over";
    kzFenderTintCache[key] = c;
    return c;
  }
  function kzCaliperColor(val) {
    if (!val || val === "stock" || val === "none") return null;
    if (typeof val === "string") {
      if (val.startsWith("#")) return val;
      const k = val.toLowerCase();
      if (k.includes("gold")) return "#D9A438";
      if (k.includes("blue")) return "#2563EB";
      if (k.includes("silver") || k.includes("cnc")) return "#CBD5E1";
      if (k.includes("black")) return "#1E293B";
      if (k.includes("green")) return "#22C55E";
      if (k.includes("orange")) return "#F97316";
      if (k.includes("purple")) return "#9333EA";
      if (k.includes("pink")) return "#EC4899";
    }
    return "#E11D2A";
  }
  function kzDrawAxleCaliper(ctx, x, y, r, angle, color, isFront) {
    if (!color) return;
    const rad = Math.max(0.055, r);
    const cw = isFront ? 0.068 : 0.060;
    const ch = isFront ? 0.036 : 0.032;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const cx = rad * 0.85 - cw * 0.35;
    const cy = -ch * 0.5;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(cx - 0.003, cy - 0.003, cw + 0.006, ch + 0.006);
    ctx.fillStyle = color;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 0.0035;
    ctx.strokeRect(cx, cy, cw, ch);
    ctx.fillStyle = "#F1F5F9";
    ctx.beginPath();
    ctx.arc(cx + cw * 0.3, 0, 0.005, 0, Math.PI * 2);
    ctx.arc(cx + cw * 0.7, 0, 0.005, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function smoothstep(e0, e1, x) {
    const t = clamp01((x - e0) / (e1 - e0 || 1e-6));
    return t * t * (3 - 2 * t);
  }
  function hexToRgb(hex) {
    if (!hex || typeof hex !== "string") return null;
    let h = hex.trim().replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return null;
    const n = parseInt(h, 16);
    if (!Number.isFinite(n)) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) * 0.5;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return [h, s, l];
  }

  function hue2rgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }

  function hslToRgb(h, s, l) {
    if (s <= 0.001) {
      const v = Math.round(clamp01(l) * 255);
      return [v, v, v];
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [
      Math.round(clamp01(hue2rgb(p, q, h + 1 / 3)) * 255),
      Math.round(clamp01(hue2rgb(p, q, h)) * 255),
      Math.round(clamp01(hue2rgb(p, q, h - 1 / 3)) * 255),
    ];
  }

  function normHex(h, fallback) {
    return (h && typeof h === "string" ? h.trim().toUpperCase() : fallback);
  }

  function toHsl(hex) {
    const rgb = hexToRgb(hex);
    return rgb ? rgbToHsl(rgb[0], rgb[1], rgb[2]) : null;
  }

  // Smooth continuous hue proximity weight (0..1) — eliminates speckled borders
  function hueDistDeg(a, b) {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  }

  function hueMatchWeight(mode, ph, ps, pl) {
    const lFade = smoothstep(0.08, 0.16, pl) * (1 - smoothstep(0.84, 0.94, pl));
    if (lFade <= 0.001) return 0;
    let hW = 0, sW = 0;
    if (mode === "gold") {
      hW = 1 - smoothstep(18, 32, hueDistDeg(ph, 45));
      sW = smoothstep(0.16, 0.30, ps);
    } else if (mode === "orange") {
      hW = 1 - smoothstep(16, 28, hueDistDeg(ph, 24));
      sW = smoothstep(0.18, 0.34, ps);
    } else if (mode === "red") {
      hW = 1 - smoothstep(16, 28, hueDistDeg(ph, 2));
      sW = smoothstep(0.18, 0.34, ps);
    } else if (mode === "blue") {
      hW = 1 - smoothstep(24, 38, hueDistDeg(ph, 202));
      sW = smoothstep(0.17, 0.32, ps);
    }
    return hW * sW * lFade;
  }

  function createRecolorCache(img, cfg) {
    let baseData = null;
    let w = 0, h = 0;
    const cache = new Map();
    const spr = cfg.spr;

    function ensureBase() {
      if (baseData) return true;
      if (!img.complete || !img.naturalWidth) return false;
      w = img.naturalWidth;
      h = img.naturalHeight;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      try { baseData = ctx.getImageData(0, 0, w, h).data; } catch (err) { return false; }
      return true;
    }

    function blendColor(d, i, targetHsl, weight, sMix, lBias, baseL, finish) {
      if (weight <= 0.004) return;
      const r0 = d[i], g0 = d[i + 1], b0 = d[i + 2];
      const hsl = rgbToHsl(r0, g0, b0);
      const th = targetHsl[0];
      let ts = targetHsl[1];
      const tl = targetHsl[2];
      if (finish === "matte") ts = Math.min(1, ts * 0.84);
      else if (finish === "metallic") ts = Math.min(1, ts * 1.12);

      const outS = clamp01(hsl[1] * (1 - sMix) + ts * sMix);
      // Vivid cel-shaded lightness mapping: keeps swatches TRUE (no muddy dark maroon/brown!)
      let shade = baseL > 0 ? Math.max(0.58, Math.min(1.42, hsl[2] / baseL)) : (0.65 + hsl[2] * 0.6);
      if (finish === "matte") shade = 0.88 + (shade - 0.88) * 0.55;
      else if (finish === "metallic") shade = Math.pow(shade, 1.12) * 1.05;
      else if (finish === "gloss") shade = shade * 1.03;

      const mappedL = Math.max(0.08, Math.min(0.95, tl * shade));
      const outL = Math.max(0.06, Math.min(0.95, hsl[2] * (1 - lBias) + mappedL * lBias));
      const rgb = hslToRgb(th, outS, outL);
      const w1 = clamp01(weight);
      d[i]     = Math.round(r0 + (rgb[0] - r0) * w1);
      d[i + 1] = Math.round(g0 + (rgb[1] - g0) * w1);
      d[i + 2] = Math.round(b0 + (rgb[2] - b0) * w1);
    }

    function desaturatePixel(d, i, weight) {
      if (weight <= 0.004) return;
      const r0 = d[i], g0 = d[i + 1], b0 = d[i + 2];
      const lum = Math.round((r0 * 0.299 + g0 * 0.587 + b0 * 0.114) * 0.62);
      const w1 = clamp01(weight);
      d[i]     = Math.round(r0 + (lum - r0) * w1);
      d[i + 1] = Math.round(g0 + (lum - g0) * w1);
      d[i + 2] = Math.round(b0 + (lum - b0) * w1);
    }

    function applyFinishOnly(d, i, finish, weight) {
      if (!finish || finish === "gloss" || weight <= 0.004) return;
      const r0 = d[i], g0 = d[i + 1], b0 = d[i + 2];
      const hsl = rgbToHsl(r0, g0, b0);
      let s = hsl[1], l = hsl[2];
      if (finish === "matte") {
        s *= 0.80;
        l = 0.28 + (l - 0.28) * 0.78;
      } else if (finish === "metallic") {
        s = Math.min(1, s * 1.15);
        l = Math.max(0.05, Math.min(0.95, Math.pow(l, 0.92) * 1.06));
      }
      const rgb = hslToRgb(hsl[0], clamp01(s), clamp01(l));
      const w1 = clamp01(weight);
      d[i]     = Math.round(r0 + (rgb[0] - r0) * w1);
      d[i + 1] = Math.round(g0 + (rgb[1] - g0) * w1);
      d[i + 2] = Math.round(b0 + (rgb[2] - b0) * w1);
    }

    function plasticWeight(plasticMode, ph, ps, pl) {
      if (plasticMode === "white") {
        // Unified white/pearl shrouds: captures light panels & mid-gray shadow folds cleanly
        return smoothstep(0.26, 0.38, pl) * (1 - smoothstep(0.22, 0.34, ps));
      }
      if (plasticMode === "orange" || plasticMode === "blue" || plasticMode === "red" || plasticMode === "gold") {
        // Colored main-body plastics (e.g. ktm450 orange, zoma cyan): paint the colored fairings!
        return hueMatchWeight(plasticMode, ph, ps, pl);
      }
      // Dark gloss/matte panels: protects crisp ink lines (<0.10) & bright bare metal (>0.52)
      return smoothstep(0.10, 0.16, pl) * (1 - smoothstep(0.44, 0.54, pl)) * (1 - smoothstep(0.15, 0.24, ps));
    }

    return {
      get(key, colors) {
        if (cache.has(key)) return cache.get(key);
        if (!ensureBase()) return img;

        const out = document.createElement("canvas");
        out.width = w; out.height = h;
        const ctx = out.getContext("2d");
        const imgData = ctx.createImageData(w, h);
        const d = imgData.data;
        d.set(baseData);

        const plasticHsl   = colors.plastic   ? toHsl(colors.plastic)   : null;
        const plastic2Hsl  = colors.plastic2  ? toHsl(colors.plastic2)  : null;
        const accentHsl    = colors.accent    ? toHsl(colors.accent)    : null;
        const accentOff    = !!colors.accentOff;
        const forkHsl      = colors.fork      ? toHsl(colors.fork)      : null;
        const armHsl       = colors.arm       ? toHsl(colors.arm)       : null;
        const rimHsl       = colors.rim       ? toHsl(colors.rim)       : null;
        const hubHsl       = colors.hub       ? toHsl(colors.hub)       : null;
        const spokesHsl    = colors.spokes    ? toHsl(colors.spokes)    : null;
        const shockHsl     = colors.shock     ? toHsl(colors.shock)     : null;
        const shockBodyHsl = colors.shockBody ? toHsl(colors.shockBody) : null;
        const seatHsl      = colors.seat      ? toHsl(colors.seat)      : null;
        const frameHsl     = colors.frame     ? toHsl(colors.frame)     : null;
        const finish       = colors.finish    || "gloss";

        const plasticMode = cfg.plasticMode || (cfg.whitePlastic ? "white" : "dark");
        const isColoredPlastic = (plasticMode === "orange" || plasticMode === "blue" || plasticMode === "red" || plasticMode === "gold");
        const accentMode = cfg.accentMode || "gold";
        const forkMode = cfg.forkMode || accentMode;
        const pBaseL = plasticMode === "white" ? 0.68 : (isColoredPlastic ? 0.48 : 0.24);


        // --- PASS 1: BODY (exclusive priority: ink -> accent -> seat -> plastic -> subtle frame) ---
        if (spr.body) {
          const [x0, y0, rw, rh] = spr.body;
          const x1 = x0 + rw, y1 = y0 + rh;
          const seatMinX = x0 + rw * 0.08;
          const seatMaxX = x0 + rw * 0.62;
          const seatMaxY = y0 + rh * 0.34;
          for (let y = y0; y < y1; y++) {
            const rowOff = y * w;
            for (let x = x0; x < x1; x++) {
              const idx = (rowOff + x) * 4;
              const a = d[idx + 3];
              if (a < 40) continue;
              const hsl = rgbToHsl(d[idx], d[idx + 1], d[idx + 2]);
              const ph = hsl[0] * 360, ps = hsl[1], pl = hsl[2];
              const inkKeep = smoothstep(0.05, 0.12, pl);
              if (inkKeep <= 0.01) continue;

              if (!isColoredPlastic) {
                const acW = hueMatchWeight(accentMode, ph, ps, pl) * inkKeep;
                if (acW > 0.25) {
                  if (accentOff) desaturatePixel(d, idx, acW);
                  else if (accentHsl) blendColor(d, idx, accentHsl, acW, 0.96, 0.72, 0.48, finish);
                  continue;
                }
              }

              const plW = plasticWeight(plasticMode, ph, ps, pl) * inkKeep;

              // Seat strip (top area, matte dark neutral) when user explicitly picked a seat color
              if (seatHsl && y < seatMaxY && x >= seatMinX && x <= seatMaxX && ps < 0.16 && pl >= 0.09 && pl <= 0.26) {
                const sW = smoothstep(0.09, 0.13, pl) * (1 - smoothstep(0.20, 0.26, pl)) * (1 - smoothstep(0.10, 0.16, ps)) * inkKeep;
                blendColor(d, idx, seatHsl, sW * 0.92, 0.94, 0.80, 0.17, "matte");
                continue;
              }

              if (plW > 0.02) {
                if (plasticHsl) {
                  blendColor(d, idx, plasticHsl, plW, 0.97, 0.94, pBaseL, finish);
                } else if (finish !== "gloss") {
                  applyFinishOnly(d, idx, finish, plW);
                }
              } else if (frameHsl && ps < 0.15 && pl >= 0.12 && pl <= 0.34 && y > y0 + rh * 0.25) {
                // Gentle structural chassis tint for dark neutral tubes/subframe
                const fW = (1 - smoothstep(0.08, 0.15, ps)) * smoothstep(0.12, 0.18, pl) * (1 - smoothstep(0.28, 0.34, pl)) * inkKeep;
                blendColor(d, idx, frameHsl, fW * 0.72, 0.88, 0.72, 0.22, "matte");
              }
            }
          }
        }

        // --- PASS 1B: REAL PIXEL-ACCURATE REAR FENDER CUT (noRear / tidy) & SEAT RIBS (ribs) ---
        if (spr.body && (colors.noRear || colors.tidy || (colors.ribs && colors.ribsColor))) {
          const [bx0, by0, brw, brh] = spr.body;
          if (colors.noRear || colors.tidy) {
            // Erase real rear fender tail pixels on the far-left edge of spr.body
            const cutFrac = colors.noRear ? 0.145 : 0.085;
            const cutW = Math.round(brw * cutFrac);
            const cutY1 = by0 + Math.round(brh * 0.50);
            for (let y = by0; y < cutY1; y++) {
              const rowOff = y * w;
              for (let x = bx0; x < bx0 + cutW; x++) {
                // Smooth angled bob-cut edge (stunt look)
                const relY = (y - by0) / Math.max(1, cutY1 - by0);
                const edgeX = bx0 + cutW - Math.round(relY * 18);
                if (x < edgeX) {
                  const pIdx = (rowOff + x) * 4;
                  if (d[pIdx + 3] > 0) d[pIdx + 3] = 0;
                }
              }
            }
          }
          if (colors.ribs && colors.ribsColor) {
            const rc = hexToRgb(colors.ribsColor) || [255, 85, 0];
            // Detect real seat top curve across bike's actual opaque pixels
            const isSport = brw > 660;
            const xStart = bx0 + Math.round(brw * (isSport ? 0.17 : 0.24));
            const xEnd   = bx0 + Math.round(brw * (isSport ? 0.44 : 0.54));
            const ribCount = 5;
            const spanX = xEnd - xStart;
            const stripeThick = Math.max(5, Math.round(brw * 0.015));
            const stripeDepth = Math.max(22, Math.round(brh * 0.085));
            for (let k = 0; k < ribCount; k++) {
              const cx = xStart + Math.round(((k + 0.5) / ribCount) * spanX);
              // Find topmost opaque pixel of real seat at cx
              let topY = -1;
              for (let y = by0; y < by0 + Math.round(brh * 0.45); y++) {
                if (d[(y * w + cx) * 4 + 3] > 120) { topY = y; break; }
              }
              if (topY < 0) continue;
              // Paint tilted gripper rib strictly inside opaque seat pixels
              for (let dy = 0; dy < stripeDepth; dy++) {
                const py = topY + dy;
                if (py >= by0 + brh) break;
                const skew = Math.round(dy * 0.42);
                const rowOff = py * w;
                for (let dx = -stripeThick; dx <= stripeThick; dx++) {
                  const px = cx + dx - skew;
                  if (px < bx0 || px >= bx0 + brw) continue;
                  const pIdx = (rowOff + px) * 4;
                  if (d[pIdx + 3] < 120) continue;
                  // Keep dark ink outlines intact
                  const lum = (d[pIdx] * 0.299 + d[pIdx + 1] * 0.587 + d[pIdx + 2] * 0.114) / 255;
                  if (lum < 0.06) continue;
                  const edgeFade = 1 - Math.abs(dx) / (stripeThick + 0.5);
                  const depthFade = 1 - (dy / stripeDepth) * 0.45;
                  const mix = clamp01(edgeFade * depthFade * 0.92);
                  d[pIdx]     = Math.round(d[pIdx]     * (1 - mix) + rc[0] * mix);
                  d[pIdx + 1] = Math.round(d[pIdx + 1] * (1 - mix) + rc[1] * mix);
                  d[pIdx + 2] = Math.round(d[pIdx + 2] * (1 - mix) + rc[2] * mix);
                }
              }
            }
          }
        }

        // --- PASS 2: FRONT FENDER (independent plastic2 OR fallback to plastic) ---
        if (spr.fender) {
          const fenderHsl = plastic2Hsl || plasticHsl;
          const [x0, y0, rw, rh] = spr.fender;
          const x1 = x0 + rw, y1 = y0 + rh;
          for (let y = y0; y < y1; y++) {
            const rowOff = y * w;
            for (let x = x0; x < x1; x++) {
              const idx = (rowOff + x) * 4;
              const a = d[idx + 3];
              if (a < 40) continue;
              const hsl = rgbToHsl(d[idx], d[idx + 1], d[idx + 2]);
              const ph = hsl[0] * 360, ps = hsl[1], pl = hsl[2];
              const inkKeep = smoothstep(0.05, 0.12, pl);
              if (inkKeep <= 0.01) continue;

              if (!isColoredPlastic) {
                const acW = hueMatchWeight(accentMode, ph, ps, pl) * inkKeep;
                if (acW > 0.25) {
                  if (accentOff) desaturatePixel(d, idx, acW);
                  else if (accentHsl) blendColor(d, idx, accentHsl, acW, 0.96, 0.72, 0.48, finish);
                  continue;
                }
              }

              const plW = plasticWeight(plasticMode, ph, ps, pl) * inkKeep;
              if (plW > 0.02) {
                if (fenderHsl) {
                  blendColor(d, idx, fenderHsl, plW, 0.97, 0.94, pBaseL, finish);
                } else if (finish !== "gloss") {
                  applyFinishOnly(d, idx, finish, plW);
                }
              }
            }
          }
        }

        // --- PASS 3: FORK UPPER TUBES (hue-matched anodized OR neutral silver/black tubes) ---
        if (spr.forkUp && forkHsl) {
          const [x0, y0, rw, rh] = spr.forkUp;
          const x1 = x0 + rw, y1 = y0 + rh;
          for (let y = y0; y < y1; y++) {
            const rowOff = y * w;
            for (let x = x0; x < x1; x++) {
              const idx = (rowOff + x) * 4;
              if (d[idx + 3] < 40) continue;
              const hsl = rgbToHsl(d[idx], d[idx + 1], d[idx + 2]);
              const ph = hsl[0] * 360, ps = hsl[1], pl = hsl[2];
              const inkKeep = smoothstep(0.06, 0.13, pl);
              if (inkKeep <= 0.01) continue;
              const hw = hueMatchWeight(forkMode, ph, ps, pl);
              if (hw > 0.15) {
                blendColor(d, idx, forkHsl, hw * inkKeep, 0.96, 0.62, 0.48, "metallic");
              } else if (ps < 0.20 && pl >= 0.14 && pl <= 0.86) {
                const nw = smoothstep(0.14, 0.20, pl) * (1 - smoothstep(0.80, 0.88, pl)) * (1 - smoothstep(0.12, 0.20, ps));
                blendColor(d, idx, forkHsl, nw * inkKeep * 0.90, 0.92, 0.78, 0.50, "metallic");
              }
            }
          }
        }

        // --- PASS 4: SWINGARM (dark alloy & brushed aluminum + accent decals) ---
        if (spr.arm && (armHsl || accentHsl || accentOff)) {
          const [x0, y0, rw, rh] = spr.arm;
          const x1 = x0 + rw, y1 = y0 + rh;
          for (let y = y0; y < y1; y++) {
            const rowOff = y * w;
            for (let x = x0; x < x1; x++) {
              const idx = (rowOff + x) * 4;
              if (d[idx + 3] < 40) continue;
              const hsl = rgbToHsl(d[idx], d[idx + 1], d[idx + 2]);
              const ph = hsl[0] * 360, ps = hsl[1], pl = hsl[2];
              const inkKeep = smoothstep(0.06, 0.13, pl);
              if (inkKeep <= 0.01) continue;

              const acW = hueMatchWeight(accentMode, ph, ps, pl) * inkKeep;
              if (acW > 0.22) {
                if (accentOff) desaturatePixel(d, idx, acW);
                else if (accentHsl) blendColor(d, idx, accentHsl, acW, 0.96, 0.60, 0.48, "metallic");
                continue;
              }
              if (armHsl && ps < 0.22 && pl >= 0.14 && pl <= 0.88) {
                const aw = smoothstep(0.14, 0.20, pl) * (1 - smoothstep(0.82, 0.89, pl)) * (1 - smoothstep(0.14, 0.22, ps));
                blendColor(d, idx, armHsl, aw * inkKeep, 0.93, 0.84, 0.48, "metallic");
              }
            }
          }
        }

        // --- PASS 5: REAR SHOCK (coil spring vs shock body) ---
        if (spr.shock && (shockHsl || shockBodyHsl || accentHsl || accentOff)) {
          const [x0, y0, rw, rh] = spr.shock;
          const x1 = x0 + rw, y1 = y0 + rh;
          const springTarget = shockHsl || accentHsl;
          for (let y = y0; y < y1; y++) {
            const rowOff = y * w;
            for (let x = x0; x < x1; x++) {
              const idx = (rowOff + x) * 4;
              if (d[idx + 3] < 40) continue;
              const hsl = rgbToHsl(d[idx], d[idx + 1], d[idx + 2]);
              const ph = hsl[0] * 360, ps = hsl[1], pl = hsl[2];
              const inkKeep = smoothstep(0.06, 0.13, pl);
              if (inkKeep <= 0.01) continue;

              const acW = hueMatchWeight(accentMode, ph, ps, pl) * inkKeep;
              if (acW > 0.18 || (springTarget && shockHsl && pl > 0.34 && pl < 0.85)) {
                if (accentOff && !shockHsl) desaturatePixel(d, idx, acW);
                else if (springTarget) {
                  const sw = Math.max(acW, shockHsl ? smoothstep(0.32, 0.44, pl) * (1 - smoothstep(0.80, 0.90, pl)) : 0);
                  blendColor(d, idx, springTarget, sw * inkKeep, 0.95, 0.72, 0.50, "gloss");
                }
              } else if (shockBodyHsl && ps < 0.18 && pl >= 0.12 && pl <= 0.42) {
                blendColor(d, idx, shockBodyHsl, inkKeep * 0.85, 0.90, 0.72, 0.25, "metallic");
              }
            }
          }
        }

        // --- PASS 6: CONCENTRIC WHEEL ZONES (Hub / Spokes / Tight Rim Hoop — ZERO rubber tire bleed!) ---
        function tintWheel(rect, cx, cy, diam) {
          if (!rect || (!rimHsl && !hubHsl && !spokesHsl && !accentHsl && !accentOff)) return;
          const rHubOut   = diam * 0.135;
          const rSpokeIn  = diam * 0.205;
          const rRimIn    = diam * 0.305;
          const rRimOut   = diam * 0.365;
          const [x0, y0, rw, rh] = rect;
          const x1 = x0 + rw, y1 = y0 + rh;
          for (let y = y0; y < y1; y++) {
            const dy = y - cy;
            const rowOff = y * w;
            for (let x = x0; x < x1; x++) {
              const dist = Math.hypot(x - cx, dy);
              if (dist > rRimOut) continue; // Rubber tire sidewall 100% protected!
              const idx = (rowOff + x) * 4;
              if (d[idx + 3] < 40) continue;
              const hsl = rgbToHsl(d[idx], d[idx + 1], d[idx + 2]);
              const ph = hsl[0] * 360, ps = hsl[1], pl = hsl[2];
              const inkKeep = smoothstep(0.06, 0.13, pl);
              if (inkKeep <= 0.01) continue;

              // Hub zone
              if (dist <= rHubOut) {
                if (hubHsl && pl > 0.12 && pl < 0.85) {
                  blendColor(d, idx, hubHsl, inkKeep * 0.92, 0.94, 0.76, 0.45, "metallic");
                } else if (accentOff || accentHsl) {
                  const acW = hueMatchWeight(accentMode, ph, ps, pl) * inkKeep;
                  if (acW > 0.22) {
                    if (accentOff) desaturatePixel(d, idx, acW);
                    else blendColor(d, idx, accentHsl, acW, 0.95, 0.62, 0.48, "metallic");
                  }
                }
                continue;
              }

              // Spokes band
              if (dist >= rSpokeIn && dist < rRimIn) {
                if (spokesHsl && ps < 0.20 && pl > 0.20 && pl < 0.88) {
                  blendColor(d, idx, spokesHsl, inkKeep * 0.88, 0.92, 0.74, 0.50, "metallic");
                }
                continue;
              }

              // Tight metal rim hoop ONLY
              if (dist >= rRimIn && dist <= rRimOut) {
                if (rimHsl && pl > 0.12 && pl < 0.82) {
                  const isStripe = ps >= 0.22;
                  blendColor(d, idx, rimHsl, inkKeep * (isStripe ? 0.96 : 0.90), isStripe ? 0.96 : 0.88, isStripe ? 0.70 : 0.76, isStripe ? 0.50 : 0.32, "metallic");
                } else if (accentOff || accentHsl) {
                  const acW = hueMatchWeight(accentMode, ph, ps, pl) * inkKeep;
                  if (acW > 0.22) {
                    if (accentOff) desaturatePixel(d, idx, acW);
                    else blendColor(d, idx, accentHsl, acW, 0.96, 0.60, 0.48, "metallic");
                  }
                }
              }
            }
          }
        }
        tintWheel(spr.wheelR, cfg.wheelRCenter[0], cfg.wheelRCenter[1], cfg.wheelRDiam);
        tintWheel(spr.wheelF, cfg.wheelFCenter[0], cfg.wheelFCenter[1], cfg.wheelFDiam);

        ctx.putImageData(imgData, 0, 0);

        if (cache.size >= 32) cache.clear();
        cache.set(key, out);
        return out;
      },
      clear() { cache.clear(); },
    };
  }

  window.KRAZON_SPRITE_RECOLOR = { createRecolorCache, hexToRgb, rgbToHsl, hslToRgb };

  // =========================================================================
  // GENERIC ARTICULATED SPRITE BIKE FACTORY
  // =========================================================================
  function drawPart(ctx, img, spr, name, wx, wy, anchorX, anchorY, scaleMPerPx, rotRad, flipX) {
    const r = spr[name];
    if (!r) return;
    const sx = r[0], sy = r[1], sw = r[2], sh = r[3];
    const ax = anchorX - sx;
    const ay = anchorY - sy;
    ctx.save();
    ctx.translate(wx, wy);
    if (rotRad) ctx.rotate(rotRad);
    ctx.scale(flipX ? -scaleMPerPx : scaleMPerPx, -scaleMPerPx);
    ctx.drawImage(img, sx, sy, sw, sh, flipX ? -(sw - ax) : -ax, -ay, sw, sh);
    ctx.restore();
  }

  function createBikeSpriteRenderer(cfg) {
    const sheet = new Image();
    let ready = false;
    sheet.onload = () => { ready = sheet.naturalWidth > 0; };
    sheet.onerror = () => { ready = false; };
    sheet.src = cfg.src;

    const spr = cfg.spr;
    const recolorer = createRecolorCache(sheet, cfg);

    const forkSpriteAng = Math.atan2(cfg.forkSeal[0] - cfg.forkTop[0], cfg.forkSeal[1] - cfg.forkTop[1]);
    const armDxRaw = (cfg.armAxle[0] - cfg.armPivot[0]) * (cfg.armFlipX ? -1 : 1);
    const armDyRaw = cfg.armPivot[1] - cfg.armAxle[1]; // y-up
    const armSpriteLen = Math.hypot(armDxRaw, armDyRaw) || 1;
    const armSpriteAng = Math.atan2(armDyRaw, armDxRaw);

    function resolveSheet(o, tSpec) {
      if (!o) return sheet;
      const st = cfg.stock;
      const stP2  = st.plastic2 || st.plastic;
      const stRim = st.rim || "#16181D";
      const stHub = st.hub || "";
      const stSpk = st.spokes || "";
      const stShk = st.shock || "";
      const stShb = st.shockBody || "";
      const stSt  = st.seat || "";
      const stFrm = st.frame || "";
      const stFin = st.finish || "gloss";

      const p   = normHex(o.plastic,   st.plastic);
      const p2  = normHex(o.plastic2,  stP2);
      const ac  = normHex(o.accent,    st.accent);
      const acOff = o.accentOff === "off" || o.accentOff === true;
      const fk  = normHex(o.fork,      st.fork);
      const ar  = normHex(o.arm,       st.arm);
      const rm  = normHex(o.rim,       stRim);
      const hb  = normHex(o.hub,       stHub);
      const spk = normHex(o.spokes,    stSpk);
      const shk = normHex(o.shock,     stShk);
      const shb = normHex(o.shockBody, stShb);
      const sea = normHex(o.seat,      stSt);
      const frm = normHex(o.frame,     stFrm);
      const fin = (o.finish || stFin).toLowerCase();

      const pChanged   = p   !== normHex(st.plastic, "");
      const p2Changed  = p2  !== normHex(stP2, "");
      const acChanged  = ac  !== normHex(st.accent, "");
      const fkChanged  = fk  !== normHex(st.fork, "");
      const arChanged  = ar  !== normHex(st.arm, "");
      const rmChanged  = rm  !== normHex(stRim, "");
      const hbChanged  = !!o.hub && hb !== normHex(stHub, "");
      const spkChanged = !!o.spokes && spk !== normHex(stSpk, "");
      const shkChanged = !!o.shock && shk !== normHex(stShk, "");
      const shbChanged = !!o.shockBody && shb !== normHex(stShb, "");
      const seaChanged = !!o.seat && sea !== normHex(stSt, "");
      const frmChanged = !!o.frame && frm !== normHex(stFrm, "");
      const finChanged = fin !== stFin;

      const isNoRear = !!(tSpec && tSpec.noRear && !cfg.isScooter && !cfg.isBicycle);
      const isTidy   = !!(tSpec && tSpec.tidy && !cfg.isScooter && !cfg.isBicycle);
      const isRibs   = !!(tSpec && tSpec.ribs && !cfg.isScooter && !cfg.isBicycle);
      const ribsCol  = isRibs ? normHex((o && (o.ribs || o.accent)) || st.accent || "#FF5500", "#FF5500") : "";

      if (!pChanged && !p2Changed && !acChanged && !acOff && !fkChanged && !arChanged &&
          !rmChanged && !hbChanged && !spkChanged && !shkChanged && !shbChanged &&
          !seaChanged && !frmChanged && !finChanged && !isNoRear && !isTidy && !isRibs) {
        return sheet;
      }

      const key = `${p}|${p2}|${ac}|${acOff?1:0}|${fk}|${ar}|${rm}|${hb}|${spk}|${shk}|${shb}|${sea}|${frm}|${fin}|nr:${isNoRear?1:0}|td:${isTidy?1:0}|rb:${ribsCol}`;
      return recolorer.get(key, {
        plastic:    pChanged   ? p   : null,
        plastic2:   p2Changed  ? p2  : null,
        accent:     acChanged  ? ac  : null,
        accentOff:  acOff,
        fork:       fkChanged  ? fk  : null,
        arm:        arChanged  ? ar  : null,
        rim:        rmChanged  ? rm  : null,
        hub:        hbChanged  ? hb  : null,
        spokes:     spkChanged ? spk : null,
        shock:      shkChanged ? shk : null,
        shockBody:  shbChanged ? shb : null,
        seat:       seaChanged ? sea : null,
        frame:      frmChanged ? frm : null,
        finish:     fin,
        noRear:     isNoRear,
        tidy:       isTidy,
        ribs:       isRibs,
        ribsColor:  ribsCol,
      });
    }

    function draw(t, e, o, a, i) {
      if (!ready || !sheet.complete || !sheet.naturalWidth) return false;
      if (typeof Lt === "undefined" || !Lt || !t || !e || !e.ra || !e.fa) return false;

      const ctx = Lt;
      const b = t.b;
      const ra = e.ra;
      const fa = e.fa;
      const pivot = t.pivot || cfg.defaultPivot;
      const rR = b.rR || cfg.defaultRR;
      const rF = b.rF || cfg.defaultRF;
      const activeSheet = resolveSheet(o, t);
      const bs = cfg.bodyScale;

      // Subtle living idle animation when stationary or in garage showroom
      const nowT = (typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.001;
      const isGarage = typeof Hs !== "undefined" && Hs.state === "garage";
      const spd = typeof et !== "undefined" ? Math.abs(et.vx || 0) : 0;
      const idleAmp = (isGarage || spd < 1.2) ? 1 : 0;
      const breatheY = idleAmp * Math.sin(nowT * 2.6) * 0.0045;
      const vibY = idleAmp * Math.sin(nowT * 31.0) * 0.0010;

      // ---- DEDICATED E-SCOOTER RENDER BRANCH ----
      if (cfg.isScooter) {
        const armDx = ra.x - pivot.x;
        const armDy = ra.y - pivot.y;
        const armLen = Math.hypot(armDx, armDy) || 0.22;
        const armAngWorld = Math.atan2(armDy, armDx);
        const headX = pivot.x + (cfg.bodyHead[0] - cfg.bodyPivot[0]) * bs;
        const headY = pivot.y + (cfg.bodyPivot[1] - cfg.bodyHead[1]) * bs + breatheY;
        const forkDx = fa.x - headX;
        const forkDy = fa.y - headY;
        const forkAngFromDown = Math.atan2(forkDx, -forkDy);
        const forkRot = forkAngFromDown - forkSpriteAng;
        const shockTopX = pivot.x + (cfg.bodyShock[0] - cfg.bodyPivot[0]) * bs;
        const shockTopY = pivot.y + (cfg.bodyPivot[1] - cfg.bodyShock[1]) * bs + breatheY;
        const shockBotX = pivot.x + armDx * 0.42;
        const shockBotY = pivot.y + armDy * 0.42 + 0.01;
        const sDx = shockBotX - shockTopX;
        const sDy = shockBotY - shockTopY;
        const sLen = Math.max(0.05, Math.hypot(sDx, sDy));
        const sAng = Math.atan2(sDx, -sDy);
        const bikeScale = cfg.bikeScale || 1.0;
        const groundY = ra.y - rR;
        ctx.save();
        if (bikeScale !== 1.0) {
          ctx.translate(ra.x, groundY);
          ctx.scale(bikeScale, bikeScale);
          ctx.translate(-ra.x, -groundY);
        }
        // Layer 1: Mini coil-over rear shock
        drawPart(ctx, activeSheet, spr, "shock", shockTopX, shockTopY, cfg.shockTop[0], cfg.shockTop[1], sLen / cfg.shockLen, sAng, false);
        // Layer 2: Rear hub-motor wheel
        drawPart(ctx, activeSheet, spr, "wheelR", ra.x, ra.y, cfg.wheelRCenter[0], cfg.wheelRCenter[1], (2 * rR) / cfg.wheelRDiam, -a, false);
        // Layer 3: Front hub-motor wheel
        drawPart(ctx, activeSheet, spr, "wheelF", fa.x, fa.y, cfg.wheelFCenter[0], cfg.wheelFCenter[1], (2 * rF) / cfg.wheelFDiam, -i, false);
        // Layer 4: Rear aluminum swingarm + mini fender
        drawPart(ctx, activeSheet, spr, "arm", pivot.x, pivot.y, cfg.armPivot[0], cfg.armPivot[1], armLen / armSpriteLen, armAngWorld - armSpriteAng, false);
        // Layer 5: Front dual hydraulic fork — uniform angle-matched alignment straight onto front axle
        const forkLen = Math.hypot(forkDx, forkDy) || 0.36;
        const forkScale = Math.max(0.00118, Math.min(0.00148, forkLen / cfg.forkSpriteLen));
        drawPart(ctx, activeSheet, spr, "forkUp", fa.x, fa.y, cfg.forkAxle[0], cfg.forkAxle[1], forkScale, forkRot, false);
        // Layer 6: Main deck + battery + tall stem + handlebars
        drawPart(ctx, activeSheet, spr, "body", pivot.x, pivot.y + breatheY, cfg.bodyPivot[0], cfg.bodyPivot[1], bs, 0, false);
        // Subtle under-deck neon accent glow when riding
        if (!isGarage || true) {
          ctx.save();
          ctx.globalAlpha = 0.22 + 0.08 * Math.sin(nowT * 4.5);
          ctx.strokeStyle = (o && o.accent) ? o.accent : "#84CC16";
          ctx.lineWidth = 0.018;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(pivot.x + 0.08, pivot.y - 0.02 + breatheY);
          ctx.lineTo(headX - 0.14, pivot.y - 0.02 + breatheY);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        return true;
      }

      // ---- DEDICATED BICYCLE (BMX) RENDER BRANCH ----
      if (cfg.isBicycle) {
        const headX = ra.x + (cfg.bodyHead[0] - cfg.bodyPivot[0]) * bs;
        const headY = ra.y + (cfg.bodyPivot[1] - cfg.bodyHead[1]) * bs;
        const crankX = ra.x + (cfg.bodyCrank[0] - cfg.bodyPivot[0]) * bs;
        const crankY = ra.y + (cfg.bodyPivot[1] - cfg.bodyCrank[1]) * bs;
        const forkDx = fa.x - headX;
        const forkDy = fa.y - headY;
        const forkAngFromDown = Math.atan2(forkDx, -forkDy);
        const forkRot = forkAngFromDown - forkSpriteAng;
        const forkLen = Math.hypot(forkDx, forkDy) || 0.42;
        const pedalAng = (typeof window.KRAZON_BMX_PEDAL_ANG === "number") ? window.KRAZON_BMX_PEDAL_ANG : 0;
        const bikeScale = cfg.bikeScale || 1.0;
        const groundY = ra.y - rR;
        ctx.save();
        if (bikeScale !== 1.0) {
          ctx.translate(ra.x, groundY);
          ctx.scale(bikeScale, bikeScale);
          ctx.translate(-ra.x, -groundY);
        }
        // Layer 1: Rear spoked wheel with cassette
        drawPart(ctx, activeSheet, spr, "wheelR", ra.x, ra.y, cfg.wheelRCenter[0], cfg.wheelRCenter[1], (2 * rR) / cfg.wheelRDiam, -a, false);
        // Layer 2: Front spoked wheel
        drawPart(ctx, activeSheet, spr, "wheelF", fa.x, fa.y, cfg.wheelFCenter[0], cfg.wheelFCenter[1], (2 * rF) / cfg.wheelFDiam, -i, false);
        // Layer 3: Live drive chain connecting chainring to rear cassette
        ctx.save();
        ctx.strokeStyle = (o && o.chain) ? o.chain : "#D4AF37";
        ctx.lineWidth = 0.0085;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(crankX, crankY + 0.052);
        ctx.lineTo(ra.x, ra.y + 0.036);
        ctx.moveTo(crankX, crankY - 0.052);
        ctx.lineTo(ra.x, ra.y - 0.036);
        ctx.stroke();
        ctx.restore();
        // Layer 4: Far crank arm (opposite phase, slightly darker)
        ctx.save();
        ctx.globalAlpha = 0.85;
        drawPart(ctx, activeSheet, spr, "arm", crankX, crankY, cfg.crankPivot[0], cfg.crankPivot[1], cfg.crankScale, pedalAng + Math.PI, false);
        ctx.restore();
        // Layer 5: Rigid front BMX fork with disc caliper
        drawPart(ctx, activeSheet, spr, "forkUp", headX, headY, cfg.forkTop[0], cfg.forkTop[1], forkLen / cfg.forkSpriteLen, forkRot, false);
        // Layer 6: Main diamond aluminum frame + saddle + high-rise BMX bars
        drawPart(ctx, activeSheet, spr, "body", ra.x, ra.y, cfg.bodyPivot[0], cfg.bodyPivot[1], bs, 0, false);
        // Layer 7: Near crank arm + platform pedal synced to rider's foot!
        drawPart(ctx, activeSheet, spr, "arm", crankX, crankY, cfg.crankPivot[0], cfg.crankPivot[1], cfg.crankScale, pedalAng, false);
        ctx.restore();
        return true;
      }

      // Swingarm vector
      const armDx = ra.x - pivot.x;
      const armDy = ra.y - pivot.y;
      const armLen = Math.hypot(armDx, armDy) || 0.5;
      const armAngWorld = Math.atan2(armDy, armDx);

      // Steering head tube bottom world position
      const headX = pivot.x + (cfg.bodyHead[0] - cfg.bodyPivot[0]) * bs;
      const headY = pivot.y + (cfg.bodyPivot[1] - cfg.bodyHead[1]) * bs + breatheY + vibY;

      // Dynamic fork vector
      const forkDx = fa.x - headX;
      const forkDy = fa.y - headY;
      const forkAngFromDown = Math.atan2(forkDx, -forkDy);
      const forkRot = forkAngFromDown - forkSpriteAng;

      // Dynamic rear shock vector
      const shockTopX = pivot.x + (cfg.bodyShock[0] - cfg.bodyPivot[0]) * bs;
      const shockTopY = pivot.y + (cfg.bodyPivot[1] - cfg.bodyShock[1]) * bs + breatheY;
      const shockBotX = pivot.x + armDx * 0.28;
      const shockBotY = pivot.y + armDy * 0.28 + 0.025;
      const sDx = shockBotX - shockTopX;
      const sDy = shockBotY - shockTopY;
      const sLen = Math.max(0.08, Math.hypot(sDx, sDy));
      const sAng = Math.atan2(sDx, -sDy);

      // Uniform bike scale anchored at rear tire ground contact
      const bikeScale = cfg.bikeScale || 1.0;
      const groundY = ra.y - rR;
      ctx.save();
      if (bikeScale !== 1.0) {
        ctx.translate(ra.x, groundY);
        ctx.scale(bikeScale, bikeScale);
        ctx.translate(-ra.x, -groundY);
      }

      // Layer 1: Rear coil-over shock
      drawPart(ctx, activeSheet, spr, "shock", shockTopX, shockTopY, cfg.shockTop[0], cfg.shockTop[1], sLen / cfg.shockLen, sAng, false);

      // Layer 2: Rear wheel (spins cleanly with -a, ZERO baked-in chain!)
      drawPart(ctx, activeSheet, spr, "wheelR", ra.x, ra.y, cfg.wheelRCenter[0], cfg.wheelRCenter[1], (2 * rR) / cfg.wheelRDiam, -a, false);

      // Layer 3: Front wheel (spins cleanly with -i)
      drawPart(ctx, activeSheet, spr, "wheelF", fa.x, fa.y, cfg.wheelFCenter[0], cfg.wheelFCenter[1], (2 * rF) / cfg.wheelFDiam, -i, false);

      // Layer 3.5: Non-spinning live drive chain behind swingarm
      ctx.save();
      ctx.strokeStyle = (o && o.chain) ? o.chain : "#2A2C31";
      ctx.lineWidth = 0.008;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pivot.x + 0.02, pivot.y - 0.028);
      ctx.lineTo(ra.x, ra.y - 0.055);
      ctx.moveTo(pivot.x + 0.02, pivot.y + 0.028);
      ctx.lineTo(ra.x, ra.y + 0.055);
      ctx.stroke();
      ctx.restore();

      // Layer 4: Rear swingarm
      drawPart(ctx, activeSheet, spr, "arm", pivot.x, pivot.y, cfg.armPivot[0], cfg.armPivot[1], armLen / armSpriteLen, armAngWorld - armSpriteAng, !!cfg.armFlipX);

      // Layer 5: Single coaxial inner chrome stanchion (seamless, zero double-pipe protrusion)
      const shift = cfg.forkUpShift !== undefined ? cfg.forkUpShift : 0.03;
      const forkTopX = headX - Math.sin(forkAngFromDown) * shift;
      const forkTopY = headY + Math.cos(forkAngFromDown) * shift;
      const sinF = Math.sin(forkAngFromDown);
      const cosF = Math.cos(forkAngFromDown);
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "#1A1C21";
      ctx.lineWidth = 0.026;
      ctx.beginPath();
      ctx.moveTo(forkTopX + sinF * 0.14, forkTopY - cosF * 0.14);
      ctx.lineTo(fa.x, fa.y);
      ctx.stroke();
      ctx.strokeStyle = "#C5CCD4";
      ctx.lineWidth = 0.016;
      ctx.beginPath();
      ctx.moveTo(forkTopX + sinF * 0.14, forkTopY - cosF * 0.14);
      ctx.lineTo(fa.x, fa.y);
      ctx.stroke();
      ctx.restore();

      // Layer 5b: Lower fork slider
      drawPart(ctx, activeSheet, spr, "forkLow", fa.x, fa.y, cfg.forkAxle[0], cfg.forkAxle[1], cfg.forkLowScale || bs * 1.04, forkRot, false);

      // Layer 6: Upper USD fork outer tubes + number plate
      drawPart(ctx, activeSheet, spr, "forkUp", forkTopX, forkTopY, cfg.forkTop[0], cfg.forkTop[1], cfg.forkUpScale || bs, forkRot, false);

      // Layer 7: Front fender — ONLY responds to t.noFront (never extFender/tidy!)
      if (!t.noFront) {
        if (cfg.fenderOnWheel) {
          drawPart(ctx, activeSheet, spr, "fender", fa.x + (cfg.fenderOffX || 0.0), fa.y + (cfg.fenderOffY || rF * 0.72), cfg.fenderAnchor[0], cfg.fenderAnchor[1], cfg.fenderScale, cfg.fenderAng || 0, false);
        } else {
          drawPart(ctx, activeSheet, spr, "fender", headX + (cfg.fenderOffX || -0.03), headY + (cfg.fenderOffY || -0.04), cfg.fenderAnchor[0], cfg.fenderAnchor[1], cfg.fenderScale, cfg.fenderAng || (6 * Math.PI / 180), false);
        }
      }

      // Real axle-locked brake calipers (zero floating, scales per bike!)
      const kzCalR = kzCaliperColor(t.calR);
      const kzCalF = kzCaliperColor(t.calF);
      if (kzCalR) kzDrawAxleCaliper(ctx, ra.x, ra.y, rR * 0.38, 2.35, kzCalR, false);
      if (kzCalF) kzDrawAxleCaliper(ctx, fa.x, fa.y, rF * 0.42, 2.75, kzCalF, true);

      // Layer 8: Main body / chassis on top (slam lowers stance cleanly!)
      const kzSlamOff = t.slam ? -0.022 : 0;
      const bodyY = pivot.y + breatheY + vibY + kzSlamOff;
      drawPart(ctx, activeSheet, spr, "body", pivot.x, bodyY, cfg.bodyPivot[0], cfg.bodyPivot[1], bs, 0, false);

      // Nano Banana real transparent PNG Rear Fender extension (extFender) or LED tail-tidy (tidy)
      if (!cfg.isScooter && !cfg.isBicycle && spr.body && (t.extFender || t.tidy)) {
        const [bx0, by0, brw, brh] = spr.body;
        const tailPixY = (brw > 660) ? 74 : Math.round(brh * 0.285);
        const attachX = pivot.x + (bx0 + (t.tidy ? brw * 0.095 : 32) - cfg.bodyPivot[0]) * bs;
        const attachY = bodyY + (cfg.bodyPivot[1] - (by0 + tailPixY)) * bs;
        if (t.extFender) {
          const fc = (o && (o.plastic2 || o.plastic)) || cfg.stock.plastic || "#E5E7EB";
          const stCfg = kzPickTailStyle(cfg);
          const tinted = kzGetTintedExtFender(stCfg.key, fc);
          if (tinted) {
            const fw = stCfg.w;
            const fh = fw * (tinted.height / tinted.width);
            ctx.save();
            ctx.translate(attachX, attachY);
            ctx.scale(1, -1);
            ctx.drawImage(tinted, -fw * stCfg.offX, -fh * stCfg.offY, fw, fh);
            ctx.restore();
          }
        } else if (t.tidy && kzTailTidyImg.complete && kzTailTidyImg.naturalWidth) {
          const tw = 0.175;
          const th = tw * (kzTailTidyImg.naturalHeight / kzTailTidyImg.naturalWidth);
          ctx.save();
          ctx.translate(attachX, attachY);
          ctx.scale(1, -1);
          ctx.drawImage(kzTailTidyImg, -tw * 0.72, -th * 0.28, tw, th);
          ctx.restore();
        }
      }

      ctx.restore();
      return true;
    }

    return {
      draw,
      isReady: () => ready,
      clearCache: () => recolorer.clear(),
    };
  }

  // =========================================================================
  // 1. HORNET GT (ub, was Ultra Wasp) — Matte black + Gold USD fork (~8% smaller)
  // =========================================================================
  const ubRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_UB_SHEET_SRC || "assets/ub-spritesheet.png",
    accentMode: "gold", forkMode: "gold", bikeScale: 0.92, bodyScale: 0.00248,
    defaultPivot: { x: 0.458, y: 0.207 }, defaultRR: 0.318, defaultRF: 0.327,
    stock: { plastic: "#1A1C21", plastic2: "#16181D", frame: "#2A2D33", arm: "#23262C", fork: "#A8822F", rim: "#16181D", seat: "#16181D", accent: "#C9A24E", finish: "matte" },
    spr: {
      body: [67,27,613,404], fender: [943,52,282,119],
      forkUp: [906,223,135,226], forkLow: [972,428,110,134],
      wheelR: [50,448,288,290], wheelF: [533,433,303,305],
      arm: [897,594,261,87], shock: [1219,521,45,199],
    },
    bodyPivot: [398,380], bodyHead: [646,182], bodyShock: [415,252],
    forkTop: [932,235], forkSeal: [1008,432], forkAxle: [1048,540], forkLowScale: 0.00262, forkUpShift: 0.03,
    fenderAnchor: [965,135], fenderScale: 0.00195,
    wheelRCenter: [193.5,592.5], wheelRDiam: 289, wheelFCenter: [684,585], wheelFDiam: 304,
    armPivot: [1142,612], armAxle: [924,657], shockTop: [1241,532], shockLen: 176,
  });

  // =========================================================================
  // 2. HORNET X (lbx, was Wasp X) — Uses clean chain-free wheelF for BOTH wheels!
  // =========================================================================
  const lbxRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_LBX_SHEET_SRC || "assets/lbx-spritesheet.png",
    accentMode: "red", forkMode: "gold", bikeScale: 0.96, bodyScale: 0.00222,
    defaultPivot: { x: 0.54, y: 0.14 }, defaultRR: 0.305, defaultRF: 0.309,
    stock: { plastic: "#2A2D33", plastic2: "#1C1E23", frame: "#25282E", arm: "#1F2227", fork: "#1A1C20", rim: "#141518", seat: "#1A1B1F", accent: "#C8352B", finish: "matte" },
    spr: {
      body: [148,38,539,404], fender: [893,56,280,128],
      forkUp: [1010,195,135,226], forkLow: [1076,400,110,134],
      // Use clean chain-free wheelF rect for rear wheel so no baked-in chain spins!
      wheelR: [583,442,280,281], wheelF: [583,442,280,281],
      arm: [923,613,260,91], shock: [1229,532,64,182],
    },
    bodyPivot: [395,368], bodyHead: [652,185], bodyShock: [435,222],
    forkTop: [1036,207], forkSeal: [1112,404], forkAxle: [1152,512],
    forkUpScale: 0.00220, forkLowScale: 0.00220, forkUpShift: 0.035,
    fenderAnchor: [912,145], fenderScale: 0.00178, fenderOffX: -0.02, fenderOffY: -0.04,
    wheelRCenter: [722.5,582], wheelRDiam: 280.5, wheelFCenter: [722.5,582], wheelFDiam: 280.5,
    armPivot: [1162,650], armAxle: [943,652], shockTop: [1246,542], shockLen: 162,
  });

  // =========================================================================
  // 3. COBRA S3 (tal, was Viper X3) — Uses clean chain-free wheelF for BOTH wheels!
  // =========================================================================
  const talRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_TAL_SHEET_SRC || "assets/tal-spritesheet.png",
    accentMode: "gold", forkMode: "gold", bikeScale: 0.96, bodyScale: 0.00228,
    defaultPivot: { x: 0.408, y: 0.153 }, defaultRR: 0.306, defaultRF: 0.321,
    stock: { plastic: "#1E2025", plastic2: "#16181D", frame: "#2B2F36", arm: "#2B2F36", fork: "#1E2126", rim: "#16181D", seat: "#16181D", accent: "#C9A24E", finish: "matte" },
    spr: {
      body: [153,35,547,386], fender: [844,68,236,115],
      forkUp: [935,195,135,226], forkLow: [1001,400,110,134],
      // Use clean chain-free wheelF rect for rear wheel so no baked-in chain spins!
      wheelR: [523,422,298,302], wheelF: [523,422,298,302],
      arm: [885,608,268,94], shock: [1210,505,43,200],
    },
    bodyPivot: [418,349], bodyHead: [660,168], bodyShock: [430,224],
    forkTop: [961,207], forkSeal: [1037,404], forkAxle: [1077,512],
    forkUpScale: 0.00225, forkLowScale: 0.00225, forkUpShift: 0.035,
    fenderAnchor: [865,146], fenderScale: 0.00182, fenderOffX: -0.02, fenderOffY: -0.04,
    wheelRCenter: [671.5,572.5], wheelRDiam: 300, wheelFCenter: [671.5,572.5], wheelFDiam: 300,
    armPivot: [1138,646], armAxle: [905,647], shockTop: [1231,515], shockLen: 180,
  });

  // =========================================================================
  // 4. TITAN 80 (varg, was Optic EX) — Pearl white Stark Varg MX monster
  // =========================================================================
  const vargRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_VARG_SHEET_SRC || "assets/varg-spritesheet.png",
    whitePlastic: true, accentMode: "gold", forkMode: "gold", bikeScale: 0.94, bodyScale: 0.00246,
    defaultPivot: { x: 0.5, y: 0.115 }, defaultRR: 0.34, defaultRF: 0.347,
    stock: { plastic: "#E6EAEC", plastic2: "#E6EAEC", frame: "#1E2126", arm: "#BFC4C9", fork: "#C9CDD2", rim: "#16181D", seat: "#5B6168", accent: "#C9A24E", finish: "gloss" },
    spr: {
      body: [62,35,612,382], fender: [920,66,305,136],
      forkUp: [1010,195,135,226], forkLow: [1076,400,110,134],
      wheelR: [53,456,267,267], wheelF: [53,456,267,267],
      arm: [931,620,236,91], shock: [1200,518,69,198],
    },
    bodyPivot: [370,350], bodyHead: [628,175], bodyShock: [376,226],
    forkTop: [1036,207], forkSeal: [1112,404], forkAxle: [1152,512],
    forkUpScale: 0.00240, forkLowScale: 0.00240, forkUpShift: 0.035,
    fenderAnchor: [945,148], fenderScale: 0.00192, fenderOffX: -0.02, fenderOffY: -0.04,
    wheelRCenter: [186,589], wheelRDiam: 267, wheelFCenter: [186,589], wheelFDiam: 267,
    armPivot: [1152,650], armAxle: [948,660], shockTop: [1248,530], shockLen: 175,
  });

  // =========================================================================
  // 5. VORTEX MINI (tut, was Flare01) — Compact black + vivid orange pit bike
  // =========================================================================
  const tutRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_TUT_SHEET_SRC || "assets/tut-spritesheet.png",
    accentMode: "orange", forkMode: "orange", bikeScale: 0.96, bodyScale: 0.00180,
    defaultPivot: { x: 0.393, y: 0.079 }, defaultRR: 0.235, defaultRF: 0.245,
    stock: { plastic: "#1A1B1F", plastic2: "#1A1B1F", frame: "#1E2024", arm: "#1E2024", fork: "#E8702A", rim: "#E8702A", seat: "#16171A", accent: "#E8702A", finish: "matte" },
    spr: {
      body: [118,38,552,398], fender: [874,68,289,137],
      forkUp: [975,195,135,226], forkLow: [1041,400,110,134],
      wheelR: [569,438,282,284], wheelF: [569,438,282,284],
      arm: [932,603,217,89], shock: [1211,521,45,183],
    },
    bodyPivot: [390,378], bodyHead: [626,214], bodyShock: [406,256],
    forkTop: [1001,207], forkSeal: [1077,404], forkAxle: [1117,512],
    forkUpScale: 0.00178, forkLowScale: 0.00178, forkUpShift: 0.03,
    fenderAnchor: [894,158], fenderScale: 0.00148, fenderOffX: -0.02, fenderOffY: -0.03,
    wheelRCenter: [709.5,579.5], wheelRDiam: 283, wheelFCenter: [709.5,579.5], wheelFDiam: 283,
    armPivot: [1135,626], armAxle: [950,645], shockTop: [1233,530], shockLen: 162,
  });

  // =========================================================================
  // 6. APEX 3.0 (eride, was Swift 3.0) — Slate grey + crimson red + gold USD fork
  // =========================================================================
  const erideRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_ERIDE_SHEET_SRC || "assets/eride-spritesheet.png",
    accentMode: "red", forkMode: "gold", bikeScale: 0.96, bodyScale: 0.00222,
    defaultPivot: { x: 0.54, y: 0.14 }, defaultRR: 0.305, defaultRF: 0.309,
    stock: { plastic: "#3A3D44", plastic2: "#16171B", frame: "#1C1D21", arm: "#1C1D21", fork: "#17181C", rim: "#141518", seat: "#2B2E34", accent: "#B8322A", finish: "matte" },
    spr: {
      body: [102,37,569,395], fender: [901,46,282,176],
      forkUp: [1005,195,135,226], forkLow: [1071,400,110,134],
      wheelR: [552,420,301,302], wheelF: [552,420,301,302],
      arm: [910,599,263,82], shock: [1220,511,44,195],
    },
    bodyPivot: [396,356], bodyHead: [648,182], bodyShock: [435,222],
    forkTop: [1031,207], forkSeal: [1107,404], forkAxle: [1147,512],
    forkUpScale: 0.00220, forkLowScale: 0.00220, forkUpShift: 0.03,
    fenderAnchor: [935,148], fenderScale: 0.00178, fenderOffX: -0.02, fenderOffY: -0.04,
    wheelRCenter: [702,570.5], wheelRDiam: 301.5, wheelFCenter: [702,570.5], wheelFDiam: 301.5,
    armPivot: [926,645], armAxle: [1152,645], armFlipX: false,
    shockTop: [1242,520], shockLen: 175,
  });

  // =========================================================================
  // 7. SPARK R1 (etm, was Blitz R) — Factory white + electric sky blue pit bike
  // =========================================================================
  const etmRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_ETM_SHEET_SRC || "assets/etm-spritesheet.png",
    whitePlastic: true, accentMode: "blue", forkMode: "blue", bikeScale: 0.96, bodyScale: 0.00190,
    defaultPivot: { x: 0.405, y: 0.135 }, defaultRR: 0.233, defaultRF: 0.24,
    stock: { plastic: "#F1F2F4", plastic2: "#F1F2F4", frame: "#EEF0F2", arm: "#D3D7DC", fork: "#C5CAD0", rim: "#16181D", seat: "#26282E", accent: "#2BA6E0", hub: "#C9CED4", finish: "gloss" },
    spr: {
      body: [108,35,586,398], fender: [935,59,267,132],
      forkUp: [1015,203,163,230], forkLow: [1050,420,128,140],
      wheelR: [618,446,276,276], wheelF: [618,446,276,276],
      arm: [942,604,243,88], shock: [1227,528,43,183],
    },
    bodyPivot: [406,368], bodyHead: [656,192], bodyShock: [418,242],
    forkTop: [1042,226], forkSeal: [1095,420], forkAxle: [1154,534],
    forkUpScale: 0.00188, forkLowScale: 0.00188, forkUpShift: 0.03,
    fenderAnchor: [956,144], fenderScale: 0.00150, fenderOffX: -0.02, fenderOffY: -0.03,
    wheelRCenter: [755.5,583.5], wheelRDiam: 276, wheelFCenter: [755.5,583.5], wheelFDiam: 276,
    armPivot: [958,632], armAxle: [1166,632], armFlipX: false,
    shockTop: [1248,538], shockLen: 162,
  });


  // =========================================================================
  // 8. NITRO 450 SM (ktm450) — Brand-new White/Black/Orange Factory 450 Supermoto (Pure 2D!)
  // =========================================================================
  const ktm450Renderer = createBikeSpriteRenderer({
    src: window.KRAZON_KTM450_SHEET_SRC || "assets/ktm450-spritesheet.png",
    plasticMode: "orange", accentMode: "orange", forkMode: "gold", bikeScale: 0.96, bodyScale: 0.00215,
    defaultPivot: { x: 0.46, y: 0.14 }, defaultRR: 0.315, defaultRF: 0.315,
    stock: { plastic: "#F2F2EE", plastic2: "#16181E", frame: "#FF5A1F", arm: "#C9CED6", fork: "#C9A24E", rim: "#14161B", spokes: "#D0D5DD", hub: "#FF5A1F", seat: "#191B20", accent: "#FF5500", shock: "#FFFFFF", shockBody: "#C9CED6", finish: "gloss" },
    spr: {
      body: [50,20,596,390], fender: [880,30,320,159],
      forkUp: [910,230,35,226], forkLow: [1010,230,74,208],
      wheelR: [50,460,265,264], wheelF: [410,460,265,265],
      arm: [820,520,302,62], shock: [1200,460,47,206],
    },
    bodyPivot: [295,335], bodyHead: [565,140], bodyShock: [330,195],
    forkTop: [927,238], forkSeal: [927,448], forkAxle: [1048,425],
    forkUpScale: 0.00225, forkLowScale: 0.00218, forkUpShift: 0.03,
    fenderAnchor: [995,82], fenderScale: 0.00160, fenderOffX: 0.03, fenderOffY: -0.02, fenderAng: 0.06,
    wheelRCenter: [182.5,592.0], wheelRDiam: 264.5, wheelFCenter: [542.5,592.5], wheelFDiam: 265.0,
    armPivot: [1102,550], armAxle: [842,555], armFlipX: false,
    shockTop: [1223,476], shockLen: 175,
  });

  // =========================================================================
  // 9. PHANTOM 1000R (r1m) — BIG-BODIED 1000cc Racing Superbike (Pure 2D!)
  // =========================================================================
  const r1mRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_R1M_SHEET_SRC || "assets/r1m-spritesheet.png",
    accentMode: "red", forkMode: "gold", bikeScale: 0.99, bodyScale: 0.00215,
    defaultPivot: { x: 0.47, y: 0.13 }, defaultRR: 0.315, defaultRF: 0.315,
    stock: { plastic: "#14161D", plastic2: "#E11D2A", frame: "#262A34", arm: "#B8BFC8", fork: "#D4AF37", rim: "#0F1116", spokes: "#E11D2A", hub: "#E11D2A", seat: "#15171C", accent: "#FFFFFF", shock: "#D4AF37", shockBody: "#242730", finish: "gloss" },
    spr: {
      body: [60,20,714,427], fender: [900,30,216,155],
      forkUp: [920,240,21,203], forkLow: [1010,240,55,195],
      wheelR: [60,470,264,264], wheelF: [420,470,259,259],
      arm: [840,520,322,159], shock: [1220,470,50,203],
    },
    bodyPivot: [345,355], bodyHead: [615,195], bodyShock: [365,215],
    forkTop: [930,248], forkSeal: [930,435], forkAxle: [1038,425],
    forkUpScale: 0.00228, forkLowScale: 0.00225, forkUpShift: 0.03,
    fenderOnWheel: true, fenderAnchor: [1008,108], fenderScale: 0.00182, fenderOffX: 0.00, fenderOffY: 0.135, fenderAng: 0.0,
    wheelRCenter: [192.0,602.0], wheelRDiam: 264.0, wheelFCenter: [549.5,599.5], wheelFDiam: 259.0,
    armPivot: [860,600], armAxle: [1135,605], armFlipX: false,
    shockTop: [1245,485], shockLen: 175,
  });

  // =========================================================================
  // 10. VOLT K9 (zoma) — Compact street-style electric mini pit bike (Pure 2D!)
  // =========================================================================
  const zomaRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_ZOMA_SHEET_SRC || "assets/zoma-spritesheet.png",
    plasticMode: "blue", accentMode: "blue", forkMode: "gold", bikeScale: 0.96, bodyScale: 0.00192,
    defaultPivot: { x: 0.381, y: 0.104 }, defaultRR: 0.241, defaultRF: 0.249,
    stock: { plastic: "#F2F2EE", plastic2: "#16171B", frame: "#222327", arm: "#B9BFC6", fork: "#C9A24E", rim: "#16181D", seat: "#D3242C", accent: "#1ECBE1", finish: "gloss" },
    spr: {
      body: [50,20,523,390], fender: [880,30,271,122],
      forkUp: [910,230,32,240], forkLow: [1010,230,40,240],
      wheelR: [50,460,259,258], wheelF: [410,460,258,258],
      arm: [820,520,283,50], shock: [1200,460,45,195],
    },
    bodyPivot: [275,355], bodyHead: [515,175], bodyShock: [270,220],
    forkTop: [926,238], forkSeal: [926,458], forkAxle: [1030,458],
    forkUpScale: 0.00195, forkLowScale: 0.00195, forkUpShift: 0.025,
    fenderAnchor: [970,82], fenderScale: 0.00148, fenderOffX: 0.02, fenderOffY: -0.02, fenderAng: 0.06,
    wheelRCenter: [179.5,589.0], wheelRDiam: 258.5, wheelFCenter: [539.0,589.0], wheelFDiam: 258.0,
    armPivot: [1085,545], armAxle: [840,545], armFlipX: false,
    shockTop: [1222,475], shockLen: 165,
  });

  // =========================================================================
  // 11. SHADOW X1 (rogue) — Tube-frame stunt pit bike (Pure 2D!)
  // =========================================================================
  const rogueRenderer = createBikeSpriteRenderer({
    src: window.KRAZON_ROGUE_SHEET_SRC || "assets/rogue-spritesheet.png",
    accentMode: "red", forkMode: "gold", bikeScale: 0.96, bodyScale: 0.00188,
    defaultPivot: { x: 0.395, y: 0.111 }, defaultRR: 0.241, defaultRF: 0.257,
    stock: { plastic: "#2E3138", plastic2: "#16171B", frame: "#16171B", arm: "#B9BFC6", fork: "#C9A24E", rim: "#16181D", seat: "#F2C318", accent: "#E11D2A", finish: "gloss" },
    spr: {
      body: [50,20,543,376], fender: [880,30,307,144],
      forkUp: [910,230,34,221], forkLow: [1010,230,55,236],
      wheelR: [50,460,254,256], wheelF: [410,460,255,256],
      arm: [820,520,276,54], shock: [1200,460,42,185],
    },
    bodyPivot: [295,350], bodyHead: [540,175], bodyShock: [285,215],
    forkTop: [927,238], forkSeal: [927,442], forkAxle: [1038,452],
    forkUpScale: 0.00195, forkLowScale: 0.00195, forkUpShift: 0.025,
    fenderAnchor: [990,85], fenderScale: 0.00145, fenderOffX: 0.02, fenderOffY: -0.02, fenderAng: 0.06,
    wheelRCenter: [177.0,588.0], wheelRDiam: 255.0, wheelFCenter: [537.5,588.0], wheelFDiam: 255.5,
    armPivot: [1078,547], armAxle: [840,547], armFlipX: false,
    shockTop: [1221,475], shockLen: 155,
  });

  // =========================================================================
  // 12. VOLTGLIDE S2 (escooter) — Dual-motor 72V E-Scooter (Nano Banana 2D!)
  // =========================================================================
  const escooterRenderer = createBikeSpriteRenderer({
    isScooter: true,
    src: window.KRAZON_ESCOOTER_SHEET_SRC || "assets/escooter-spritesheet.png",
    accentMode: "gold", forkMode: "gold", bikeScale: 1.0, bodyScale: 0.00192,
    defaultPivot: { x: 0.22, y: 0.14 }, defaultRR: 0.165, defaultRF: 0.165,
    stock: { plastic: "#1F2329", plastic2: "#14161B", frame: "#262B32", arm: "#2B3038", fork: "#C9A24E", rim: "#14161B", seat: "#191B20", accent: "#84CC16", shock: "#DC2626", finish: "matte" },
    spr: {
      body: [251, 39, 455, 467],
      forkUp: [958, 117, 149, 338],
      wheelR: [163, 542, 179, 179],
      wheelF: [613, 542, 179, 179],
      arm: [933, 556, 181, 124],
      shock: [1137, 573, 44, 105],
    },
    bodyPivot: [311, 468], bodyHead: [662, 275], bodyShock: [350, 448],
    forkTop: [994, 178], forkSeal: [1035, 310], forkAxle: [1076, 442], forkSpriteLen: 276,
    wheelRCenter: [252.5, 631.5], wheelRDiam: 179,
    wheelFCenter: [702.5, 631.5], wheelFDiam: 179,
    armPivot: [1089, 620], armAxle: [951, 661],
    shockTop: [1152, 581], shockLen: 90,
  });

  // =========================================================================
  // 13. APEX BMX PRO (bmx) — 26" Stunt Wheelie Bicycle (Nano Banana 2D!)
  // =========================================================================
  const bmxRenderer = createBikeSpriteRenderer({
    isBicycle: true,
    src: window.KRAZON_BMX_SHEET_SRC || "assets/bmx-spritesheet.png",
    accentMode: "blue", forkMode: "blue", bikeScale: 1.0, bodyScale: 0.00215,
    defaultPivot: { x: 0.0, y: 0.325 }, defaultRR: 0.325, defaultRF: 0.325,
    stock: { plastic: "#22B8CF", plastic2: "#16181D", frame: "#22B8CF", arm: "#1E2228", fork: "#1E2228", rim: "#14161B", seat: "#191B20", accent: "#22B8CF", finish: "gloss" },
    spr: {
      body: [263, 35, 451, 379],
      forkUp: [1020, 95, 111, 287],
      wheelR: [136, 433, 291, 289],
      wheelF: [590, 433, 292, 289],
      arm: [1074, 565, 134, 32],
      shock: [1074, 565, 1, 1],
    },
    bodyPivot: [268, 378], bodyHead: [677, 204], bodyCrank: [458, 376], bodyShock: [268, 378],
    forkTop: [1050, 165], forkSeal: [1082, 267], forkAxle: [1114, 369], forkSpriteLen: 214,
    wheelRCenter: [281.5, 577.5], wheelRDiam: 290,
    wheelFCenter: [736.0, 577.5], wheelFDiam: 290,
    armPivot: [1089, 581], armAxle: [1185, 581],
    crankPivot: [1089, 581], crankScale: 0.00178,
    shockTop: [1074, 565], shockLen: 100,
  });

  window.KRAZON_SPRITE_BIKES = {
    ub:     ubRenderer,
    lbx:    lbxRenderer,
    tal:    talRenderer,
    varg:   vargRenderer,
    tut:    tutRenderer,
    eride:  erideRenderer,
    etm:    etmRenderer,
    ktm450: ktm450Renderer,
    r1m:    r1mRenderer,
    zoma:   zomaRenderer,
    rogue:    rogueRenderer,
    escooter: escooterRenderer,
    bmx:      bmxRenderer,
  };
  window.KRAZON_UB_SPRITE = ubRenderer;
})();
