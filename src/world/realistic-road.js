(() => {
  "use strict";

  const THEMES = {
    beach: {
      roadTop: "#5E5A54",
      roadMid: "#4E4B46",
      roadBot: "#3E3B37",
      curbTop: "#E6CFA6",
      curbFace: "#C7AB7E",
      curbJoint: "rgba(110,82,48,0.34)",
      edgeLine: "rgba(246,240,224,0.82)",
      dashLine: "#F0BE42",
      sheenRgb: "255,228,175",
      sheenAlpha: 0.16,
      sandDrift: true,
      crackColor: "rgba(32,26,22,0.38)",
      grainAlpha: 0.92,
      lightPools: null,
      neonPools: false,
      hazardCurb: false,
      rumbleStrip: false,
      grates: true,
      bottomFade: "rgba(26,22,18,0.38)",
    },
    sunset: {
      roadTop: "#5B4A52",
      roadMid: "#483A44",
      roadBot: "#362B34",
      curbTop: "#D2A78A",
      curbFace: "#9E7668",
      curbJoint: "rgba(65,38,44,0.42)",
      edgeLine: "rgba(255,225,190,0.68)",
      dashLine: "#F5C05A",
      sheenRgb: "255,158,122",
      sheenAlpha: 0.22,
      sandDrift: false,
      crackColor: "rgba(28,18,26,0.42)",
      grainAlpha: 0.85,
      lightPools: { rgb: "255,205,130", step: 16.5, alpha: 0.14, rx: 46, ry: 22 },
      neonPools: false,
      hazardCurb: false,
      rumbleStrip: false,
      grates: true,
      bottomFade: "rgba(22,12,24,0.46)",
    },
    docks: {
      roadTop: "#3B3E45",
      roadMid: "#2E3138",
      roadBot: "#22252B",
      curbTop: "#7E838C",
      curbFace: "#4C5058",
      curbJoint: "rgba(18,20,26,0.52)",
      edgeLine: "rgba(230,192,74,0.72)",
      dashLine: "#E2B236",
      sheenRgb: "255,176,105",
      sheenAlpha: 0.12,
      sandDrift: false,
      crackColor: "rgba(14,16,20,0.52)",
      grainAlpha: 0.72,
      lightPools: { rgb: "255,202,135", step: 19.0, alpha: 0.13, rx: 52, ry: 24 },
      neonPools: false,
      hazardCurb: true,
      rumbleStrip: false,
      grates: true,
      bottomFade: "rgba(6,8,12,0.58)",
    },
    underpass: {
      roadTop: "#36373B",
      roadMid: "#2A2B2F",
      roadBot: "#1F2024",
      curbTop: "#6F7075",
      curbFace: "#45464B",
      curbJoint: "rgba(12,12,15,0.56)",
      edgeLine: "rgba(240,178,78,0.62)",
      dashLine: "#E8E4DA",
      sheenRgb: "255,178,92",
      sheenAlpha: 0.14,
      sandDrift: false,
      crackColor: "rgba(10,10,14,0.58)",
      grainAlpha: 0.75,
      lightPools: { rgb: "255,182,88", step: 12.2, alpha: 0.24, rx: 58, ry: 28 },
      neonPools: false,
      hazardCurb: false,
      rumbleStrip: false,
      grates: true,
      reflectors: "#FF9F2E",
      bottomFade: "rgba(6,6,10,0.55)",
    },
    doku: {
      roadTop: "#3A314C",
      roadMid: "#2C243C",
      roadBot: "#20192D",
      curbTop: "#6A5B82",
      curbFace: "#3E3452",
      curbJoint: "rgba(18,12,32,0.5)",
      edgeLine: "rgba(130,235,255,0.55)",
      dashLine: "#F5C45A",
      sheenRgb: "235,120,230",
      sheenAlpha: 0.18,
      sandDrift: false,
      crackColor: "rgba(14,10,24,0.48)",
      grainAlpha: 0.68,
      lightPools: null,
      neonPools: true,
      hazardCurb: false,
      rumbleStrip: false,
      grates: true,
      reflectors: "#4FF0FF",
      bottomFade: "rgba(12,8,20,0.56)",
    },
    downtown: {
      roadTop: "#555052",
      roadMid: "#444042",
      roadBot: "#343033",
      curbTop: "#B7ACA2",
      curbFace: "#7F7670",
      curbJoint: "rgba(42,36,34,0.42)",
      edgeLine: "rgba(242,236,226,0.72)",
      dashLine: "#F0BE42",
      sheenRgb: "255,196,138",
      sheenAlpha: 0.16,
      sandDrift: false,
      crackColor: "rgba(24,20,22,0.44)",
      grainAlpha: 0.88,
      lightPools: { rgb: "255,204,132", step: 15.5, alpha: 0.14, rx: 46, ry: 22 },
      neonPools: false,
      hazardCurb: false,
      rumbleStrip: false,
      grates: true,
      bottomFade: "rgba(20,16,20,0.46)",
    },
    highway: {
      roadTop: "#3D4048",
      roadMid: "#30333B",
      roadBot: "#24272E",
      curbTop: "#898E96",
      curbFace: "#565A62",
      curbJoint: "rgba(18,20,26,0.48)",
      edgeLine: "rgba(238,240,244,0.82)",
      dashLine: "#EAE6DD",
      sheenRgb: "255,212,150",
      sheenAlpha: 0.18,
      sandDrift: false,
      crackColor: "rgba(12,14,18,0.52)",
      grainAlpha: 0.72,
      lightPools: { rgb: "255,208,136", step: 14.5, alpha: 0.18, rx: 56, ry: 26 },
      neonPools: false,
      hazardCurb: false,
      rumbleStrip: true,
      grates: false,
      reflectors: "#FFD166",
      bottomFade: "rgba(8,10,14,0.56)",
    },
  };

  let hdAsphaltPat = null;
  let hdAsphaltCanvas = null;

  function ensureAsphaltPattern() {
    if (hdAsphaltPat) return hdAsphaltPat;
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");

    // Deterministic pseudo-random generator
    let seed = 1337;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Fine mineral aggregate speckle (dark & light pebbles)
    for (let i = 0; i < 4200; i++) {
      const x = rnd() * 512;
      const y = rnd() * 128;
      const sz = 0.8 + rnd() * 1.6;
      const bright = rnd();
      if (bright < 0.45) {
        ctx.fillStyle = `rgba(0,0,0,${(0.10 + rnd() * 0.22).toFixed(2)})`;
      } else if (bright < 0.82) {
        ctx.fillStyle = `rgba(255,248,236,${(0.05 + rnd() * 0.12).toFixed(2)})`;
      } else {
        ctx.fillStyle = `rgba(180,185,195,${(0.08 + rnd() * 0.10).toFixed(2)})`;
      }
      ctx.fillRect(x, y, sz, sz * (0.7 + rnd() * 0.5));
    }

    // Subtle coarse patches (weathered road repair mottling)
    for (let i = 0; i < 16; i++) {
      const px = rnd() * 512;
      const py = rnd() * 128;
      const pw = 24 + rnd() * 68;
      const ph = 8 + rnd() * 20;
      ctx.fillStyle = rnd() < 0.5 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.035)";
      ctx.beginPath();
      ctx.ellipse(px, py, pw * 0.5, ph * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Organic hairline tar cracks
    ctx.strokeStyle = "rgba(18,16,16,0.32)";
    ctx.lineWidth = 1.05;
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      let cx = rnd() * 512;
      let cy = rnd() * 128;
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 8; s++) {
        cx += 10 + rnd() * 18;
        cy += (rnd() - 0.5) * 14;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    hdAsphaltCanvas = c;
    hdAsphaltPat = Lt.createPattern(c, "repeat");
    return hdAsphaltPat;
  }

  function drawCurb(th, roadTop, scale) {
    const curbH = 9 * scale;
    const curbY = roadTop - curbH;
    const faceH = 4.2 * scale;
    const topH = curbH - faceH;

    // 1. Soft map-to-curb contact shadow so the painted wall blends naturally into the curb
    const blendG = Lt.createLinearGradient(0, curbY - 12 * scale, 0, curbY + 1 * scale);
    blendG.addColorStop(0, "rgba(0,0,0,0)");
    blendG.addColorStop(1, "rgba(0,0,0,0.28)");
    Lt.fillStyle = blendG;
    Lt.fillRect(0, curbY - 12 * scale, Dt, 13 * scale);

    // 2. Curb top bevel
    Lt.fillStyle = th.curbTop;
    Lt.fillRect(0, curbY, Dt, topH + 1);

    // Subtle highlight line along curb front lip
    Lt.fillStyle = "rgba(255,255,255,0.24)";
    Lt.fillRect(0, curbY + topH - 1 * scale, Dt, Math.max(1, 1.1 * scale));

    // 3. Curb vertical face (shaded)
    Lt.fillStyle = th.curbFace;
    Lt.fillRect(0, curbY + topH, Dt, faceH + 1);

    // 4. Hazard stripes on Konteyner Limanı quay curb
    const scrollX = (_t(0) % (34 * scale) + 34 * scale) % (34 * scale);
    if (th.hazardCurb) {
      const seg = 34 * scale;
      Lt.save();
      Lt.beginPath();
      Lt.rect(0, curbY + topH, Dt, faceH);
      Lt.clip();
      for (let x = scrollX - seg * 2; x < Dt + seg; x += seg) {
        Lt.fillStyle = "rgba(232,184,38,0.68)";
        Lt.beginPath();
        Lt.moveTo(x, curbY + topH);
        Lt.lineTo(x + seg * 0.48, curbY + topH);
        Lt.lineTo(x + seg * 0.36, curbY + curbH);
        Lt.lineTo(x - seg * 0.12, curbY + curbH);
        Lt.closePath();
        Lt.fill();
        Lt.fillStyle = "rgba(18,20,24,0.62)";
        Lt.beginPath();
        Lt.moveTo(x + seg * 0.48, curbY + topH);
        Lt.lineTo(x + seg, curbY + topH);
        Lt.lineTo(x + seg * 0.88, curbY + curbH);
        Lt.lineTo(x + seg * 0.36, curbY + curbH);
        Lt.closePath();
        Lt.fill();
      }
      Lt.restore();
    }

    // 5. Scrolling stone/concrete curb joints (1:1 world locked)
    const jointStep = 1.6 * Vt;
    const jOff = ((_t(0) % jointStep) + jointStep) % jointStep;
    Lt.fillStyle = th.curbJoint;
    for (let x = jOff - jointStep; x < Dt; x += jointStep) {
      Lt.fillRect(x, curbY, Math.max(1, 1.5 * scale), curbH);
    }

    // 6. Optional curb cat-eye reflectors (underpass / doku / highway)
    if (th.reflectors) {
      const rStep = 6.2 * Vt;
      const rOff = ((_t(0) % rStep) + rStep) % rStep;
      Lt.fillStyle = th.reflectors;
      for (let x = rOff - rStep; x < Dt; x += rStep) {
        Lt.globalAlpha = 0.82;
        Lt.fillRect(x, curbY + topH + 1.1 * scale, 5.5 * scale, 2.1 * scale);
        Lt.globalAlpha = 0.18;
        Lt.fillRect(x - 3 * scale, curbY + topH, 11.5 * scale, 4.2 * scale);
      }
      Lt.globalAlpha = 1;
    }

    // 7. Ambient occlusion gutter shadow directly beneath curb onto asphalt
    const gutG = Lt.createLinearGradient(0, roadTop, 0, roadTop + 13 * scale);
    gutG.addColorStop(0, "rgba(0,0,0,0.44)");
    gutG.addColorStop(0.4, "rgba(0,0,0,0.16)");
    gutG.addColorStop(1, "rgba(0,0,0,0)");
    Lt.fillStyle = gutG;
    Lt.fillRect(0, roadTop, Dt, 13 * scale);
  }

  function drawRoadSurface(stage, roadTop, roadBot, gy0) {
    const id = Z.stageId || "beach";
    const th = THEMES[id] || THEMES.beach;
    const scale = Gt;
    const h = roadBot - roadTop;

    // 1. Base multi-stop road gradient matched to map lighting
    const baseG = Lt.createLinearGradient(0, roadTop, 0, roadBot);
    baseG.addColorStop(0, th.roadTop);
    baseG.addColorStop(0.45, th.roadMid);
    baseG.addColorStop(1, th.roadBot);
    Lt.fillStyle = baseG;
    Lt.fillRect(0, roadTop, Dt, h);

    // 2. High-detail seamless scrolling asphalt grain & cracks
    const pat = ensureAsphaltPattern();
    if (pat) {
      const pOff = ((_t(0) % 512) + 512) % 512;
      Lt.save();
      Lt.globalAlpha = th.grainAlpha;
      Lt.translate(pOff - 512, roadTop);
      Lt.fillStyle = pat;
      Lt.fillRect(0, 0, Dt + 1024, h);
      Lt.restore();
    }

    // 3. Dual tire-wear tracks (realistic darker/slightly polished wheel paths)
    const track1Y = roadTop + h * 0.34;
    const track2Y = roadTop + h * 0.68;
    const trackH = h * 0.16;
    Lt.fillStyle = "rgba(0,0,0,0.14)";
    Lt.fillRect(0, track1Y, Dt, trackH);
    Lt.fillRect(0, track2Y, Dt, trackH);
    Lt.fillStyle = "rgba(255,255,255,0.035)";
    Lt.fillRect(0, track1Y + trackH * 0.25, Dt, trackH * 0.5);
    Lt.fillRect(0, track2Y + trackH * 0.25, Dt, trackH * 0.5);

    // 4. Atmospheric sky/horizon sheen across asphalt
    const sheenG = Lt.createLinearGradient(0, roadTop, 0, roadBot);
    sheenG.addColorStop(0, `rgba(${th.sheenRgb},${th.sheenAlpha})`);
    sheenG.addColorStop(0.55, `rgba(${th.sheenRgb},${(th.sheenAlpha * 0.28).toFixed(3)})`);
    sheenG.addColorStop(1, "rgba(0,0,0,0)");
    Lt.fillStyle = sheenG;
    Lt.fillRect(0, roadTop, Dt, h);

    const xMin = Bt.x - Ut / Vt;
    const xMax = Bt.x + (Dt - Ut) / Vt;

    // 5. Rhythmic warm streetlamp / tunnel light pools on road surface
    if (th.lightPools) {
      const lp = th.lightPools;
      Lt.save();
      Lt.beginPath();
      Lt.rect(0, roadTop, Dt, h);
      Lt.clip();
      for (let i = Math.floor(xMin / lp.step) - 1; i <= Math.ceil(xMax / lp.step) + 1; i++) {
        const lx = _t(i * lp.step + 2.4);
        const ly = roadTop + h * 0.28;
        const rg = Lt.createRadialGradient(lx, ly, 4 * scale, lx, ly, lp.rx * scale * 1.45);
        rg.addColorStop(0, `rgba(${lp.rgb},${lp.alpha})`);
        rg.addColorStop(0.55, `rgba(${lp.rgb},${(lp.alpha * 0.35).toFixed(3)})`);
        rg.addColorStop(1, `rgba(${lp.rgb},0)`);
        Lt.fillStyle = rg;
        Lt.beginPath();
        Lt.ellipse(lx, ly, lp.rx * scale * 1.45, lp.ry * scale * 1.3, 0, 0, Math.PI * 2);
        Lt.fill();
      }
      Lt.restore();
    }

    // 6. Neon reflections on Doku Şehri road
    if (th.neonPools) {
      const nStep = 9.5;
      const neonCols = ["255,80,210", "70,235,255", "185,110,255", "255,196,90"];
      Lt.save();
      Lt.beginPath();
      Lt.rect(0, roadTop, Dt, h);
      Lt.clip();
      for (let i = Math.floor(xMin / nStep) - 1; i <= Math.ceil(xMax / nStep) + 1; i++) {
        const nx = _t(i * nStep + 1.5);
        const col = neonCols[((i % neonCols.length) + neonCols.length) % neonCols.length];
        const ny = roadTop + h * (0.22 + (Math.abs(Math.sin(i * 1.7)) * 0.25));
        const ng = Lt.createRadialGradient(nx, ny, 2 * scale, nx, ny, 62 * scale);
        ng.addColorStop(0, `rgba(${col},0.22)`);
        ng.addColorStop(0.5, `rgba(${col},0.08)`);
        ng.addColorStop(1, `rgba(${col},0)`);
        Lt.fillStyle = ng;
        Lt.beginPath();
        Lt.ellipse(nx, ny, 62 * scale, 22 * scale, 0, 0, Math.PI * 2);
        Lt.fill();
      }
      Lt.restore();
    }

    // 7. Concrete expansion seams & subtle skewed crack joints
    Lt.fillStyle = th.crackColor;
    for (let i = Math.floor(xMin / 6.1) - 1; i <= Math.ceil(xMax / 6.1) + 1; i++) {
      const ex = _t(6.1 * i + 0.8 * r(i));
      Lt.beginPath();
      Lt.moveTo(ex + 10 * scale, roadTop);
      Lt.lineTo(ex + 12.2 * scale, roadTop);
      Lt.lineTo(ex + 1.5, roadBot);
      Lt.lineTo(ex - 0.6, roadBot);
      Lt.fill();
    }

    // 8. Storm drain grates recessed right along the gutter
    if (th.grates) {
      const gStep = 18.0;
      for (let i = Math.floor(xMin / gStep) - 1; i <= Math.ceil(xMax / gStep) + 1; i++) {
        const gx = _t(i * gStep + 4.2);
        const gy = roadTop + 2.2 * scale;
        const gw = 26 * scale;
        const gh = 8.5 * scale;
        Lt.fillStyle = "rgba(12,14,18,0.85)";
        Lt.fillRect(gx, gy, gw, gh);
        Lt.fillStyle = "rgba(110,115,124,0.45)";
        for (let k = 0; k < 5; k++) {
          Lt.fillRect(gx + (3 + k * 4.8) * scale, gy + 1 * scale, 2 * scale, gh - 2 * scale);
        }
      }
    }

    // 9. Solid shoulder edge line near the curb + optional highway rumble strips
    const edgeY = roadTop + 9 * scale;
    Lt.fillStyle = th.edgeLine;
    Lt.fillRect(0, edgeY, Dt, Math.max(1.5, 2.4 * scale));

    if (th.rumbleStrip) {
      const rsStep = 0.72;
      Lt.fillStyle = "rgba(0,0,0,0.28)";
      for (let i = Math.floor(xMin / rsStep) - 1; i <= Math.ceil(xMax / rsStep) + 1; i++) {
        const rx = _t(i * rsStep);
        Lt.fillRect(rx, roadTop + 3.2 * scale, 8 * scale, 3.6 * scale);
      }
    }

    // 10. Crisp weathered dashed center lane line
    Lt.fillStyle = th.dashLine;
    const dashPeriod = 12.19;
    const dashLen = 3.05;
    const dashY = roadTop + h * 0.48;
    const dashH = Math.max(2.5, 5.2 * scale);
    for (let i = Math.floor(xMin / dashPeriod) - 1; i <= Math.ceil(xMax / dashPeriod) + 1; i++) {
      const x0 = _t(i * dashPeriod);
      const x1 = _t(i * dashPeriod + dashLen);
      Lt.beginPath();
      Lt.moveTo(x0 + 6 * scale, dashY);
      Lt.lineTo(x1 + 6 * scale, dashY);
      Lt.lineTo(x1, dashY + dashH);
      Lt.lineTo(x0, dashY + dashH);
      Lt.closePath();
      Lt.fill();
      // Subtle top paint highlight
      Lt.fillStyle = "rgba(255,255,255,0.20)";
      Lt.fillRect(x0 + 6 * scale, dashY, Math.max(0, x1 - x0), 1.1 * scale);
      Lt.fillStyle = th.dashLine;
    }

    // 11. Scattered golden sand drifts along the beach gutter
    if (th.sandDrift) {
      const sStep = 8.4;
      for (let i = Math.floor(xMin / sStep) - 1; i <= Math.ceil(xMax / sStep) + 1; i++) {
        if (r(i + 9.2) < 0.35) continue;
        const sx = _t(i * sStep + r(i) * 4);
        const sw = (38 + r(i + 2) * 56) * scale;
        const sg = Lt.createRadialGradient(sx, roadTop + 3 * scale, 2, sx, roadTop + 4 * scale, sw * 0.6);
        sg.addColorStop(0, "rgba(228,198,142,0.52)");
        sg.addColorStop(0.6, "rgba(218,184,124,0.20)");
        sg.addColorStop(1, "rgba(218,184,124,0)");
        Lt.fillStyle = sg;
        Lt.beginPath();
        Lt.ellipse(sx, roadTop + 4 * scale, sw * 0.6, 12 * scale, 0, 0, Math.PI * 2);
        Lt.fill();
      }
    }

    // 12. Subtle bottom foreground vignette edge grounding roadBot into the lower border
    const botG = Lt.createLinearGradient(0, roadBot - 16 * scale, 0, roadBot);
    botG.addColorStop(0, "rgba(0,0,0,0)");
    botG.addColorStop(1, th.bottomFade);
    Lt.fillStyle = botG;
    Lt.fillRect(0, roadBot - 16 * scale, Dt, 16 * scale);

    // 13. Crisp solid lower road shoulder line
    Lt.fillStyle = th.edgeLine;
    Lt.globalAlpha = 0.45;
    Lt.fillRect(0, roadBot - 6 * scale, Dt, Math.max(1.2, 2 * scale));
    Lt.globalAlpha = 1;

    // 14. Draw the beveled 3D curb + gutter AO on top of the map↔road seam!
    drawCurb(th, roadTop, scale);

    return true;
  }

  window.KRAZON_ROAD = {
    drawSurface: drawRoadSurface,
    themes: THEMES,
  };
})();
