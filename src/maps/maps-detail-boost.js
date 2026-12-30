(() => {
  "use strict";

  const KM = window.KRAZON_MAPS;
  if (!KM || typeof KM.draw !== "function") return;

  const origDraw = KM.draw.bind(KM);

  function wrapMod(v, m) {
    return ((v % m) + m) % m;
  }

  function drawSunRays(cx, cy, maxR, rgb, count, alpha, speed) {
    Lt.save();
    Lt.translate(cx, cy);
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.92 + (i / Math.max(1, count - 1)) * Math.PI * 0.84 + Math.sin(Bt.t * speed + i) * 0.03;
      const w = 0.055 + 0.03 * r(i + 3.1);
      const g = Lt.createRadialGradient(0, 0, 12 * Gt, 0, 0, maxR);
      g.addColorStop(0, `rgba(${rgb},${alpha})`);
      g.addColorStop(0.55, `rgba(${rgb},${(alpha * 0.32).toFixed(3)})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      Lt.fillStyle = g;
      Lt.beginPath();
      Lt.moveTo(0, 0);
      Lt.lineTo(Math.cos(ang - w) * maxR, Math.sin(ang - w) * maxR);
      Lt.lineTo(Math.cos(ang + w) * maxR, Math.sin(ang + w) * maxR);
      Lt.closePath();
      Lt.fill();
    }
    Lt.restore();
  }

  function drawMistBand(yTop, h, rgb, alpha, scrollMul) {
    const g = Lt.createLinearGradient(0, yTop, 0, yTop + h);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(0.5, `rgba(${rgb},${alpha})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    Lt.fillStyle = g;
    Lt.fillRect(0, yTop, Dt, h);

    // Soft drifting mist puffs
    const step = 280 * Gt;
    const sc = wrapMod(Bt.x * Ot * scrollMul + Bt.t * 10 * Gt, step);
    for (let x = -sc - step; x < Dt + step; x += step) {
      const px = x + step * 0.5;
      const py = yTop + h * 0.5;
      const rg = Lt.createRadialGradient(px, py, 6 * Gt, px, py, 140 * Gt);
      rg.addColorStop(0, `rgba(${rgb},${(alpha * 0.55).toFixed(3)})`);
      rg.addColorStop(1, `rgba(${rgb},0)`);
      Lt.fillStyle = rg;
      Lt.beginPath();
      Lt.ellipse(px, py, 140 * Gt, h * 0.65, 0, 0, Math.PI * 2);
      Lt.fill();
    }
  }

  function drawFestoonString(x0, x1, y, sag, count, color, glowRgb) {
    Lt.strokeStyle = "rgba(24,20,28,0.48)";
    Lt.lineWidth = Math.max(1, 1.2 * Gt);
    Lt.beginPath();
    Lt.moveTo(x0, y);
    Lt.quadraticCurveTo((x0 + x1) * 0.5, y + sag, x1, y);
    Lt.stroke();

    for (let i = 1; i < count; i++) {
      const t = i / count;
      const bx = x0 + (x1 - x0) * t;
      const by = y + 4 * sag * t * (1 - t);
      const pulse = 0.72 + 0.28 * Math.sin(Bt.t * 2.8 + i * 1.4);
      Lt.fillStyle = `rgba(${glowRgb},${(0.24 * pulse).toFixed(3)})`;
      Lt.beginPath();
      Lt.arc(bx, by, 5.5 * Gt, 0, Math.PI * 2);
      Lt.fill();
      Lt.fillStyle = color;
      Lt.beginPath();
      Lt.arc(bx, by, 2 * Gt, 0, Math.PI * 2);
      Lt.fill();
    }
  }

  function boostBeach(hy, wallTop, walkTop, roadTop) {
    const sun = Ht.sun || { x: 0.22 * Dt, y: hy * 0.34 };
    drawSunRays(sun.x, Math.min(sun.y || hy * 0.34, hy * 0.65), Dt * 0.65, "255,244,205", 6, 0.085, 0.35);

    // Distant coastal island lighthouse with sweeping white beam
    const lhPeriod = 1480 * Gt;
    const lhSc = Bt.x * Ot * 0.032;
    for (let i = Math.floor((lhSc - 200) / lhPeriod); i <= Math.ceil((lhSc + Dt + 200) / lhPeriod); i++) {
      const lx = i * lhPeriod - lhSc + 360 * Gt;
      const ly = hy + 2 * Gt;
      // Headland mound
      Lt.fillStyle = "#5F8D8E";
      Lt.beginPath();
      Lt.moveTo(lx - 42 * Gt, ly + 4 * Gt);
      Lt.quadraticCurveTo(lx, ly - 16 * Gt, lx + 44 * Gt, ly + 4 * Gt);
      Lt.closePath();
      Lt.fill();
      // Lighthouse tower
      Lt.fillStyle = "#F5EFE4";
      Lt.fillRect(lx - 4 * Gt, ly - 32 * Gt, 8 * Gt, 22 * Gt);
      Lt.fillStyle = "#E11D2A";
      Lt.fillRect(lx - 4.2 * Gt, ly - 24 * Gt, 8.4 * Gt, 5.5 * Gt);
      Lt.fillStyle = "#2A3240";
      Lt.fillRect(lx - 5 * Gt, ly - 35 * Gt, 10 * Gt, 3.5 * Gt);
      // Rotating soft light beam
      const beam = Math.sin(Bt.t * 1.15 + i);
      const bLen = (65 + 45 * Math.abs(beam)) * Gt;
      const dir = beam >= 0 ? 1 : -1;
      const bg = Lt.createLinearGradient(lx, ly - 33 * Gt, lx + dir * bLen, ly - 33 * Gt);
      bg.addColorStop(0, "rgba(255,250,220,0.42)");
      bg.addColorStop(1, "rgba(255,250,220,0)");
      Lt.fillStyle = bg;
      Lt.beginPath();
      Lt.moveTo(lx, ly - 34 * Gt);
      Lt.lineTo(lx + dir * bLen, ly - 44 * Gt);
      Lt.lineTo(lx + dir * bLen, ly - 22 * Gt);
      Lt.closePath();
      Lt.fill();
    }

    // Distant drifting hot-air balloon
    const balX = wrapMod(0.45 * Dt + Bt.t * 4 * Gt - Bt.x * Ot * 0.01, Dt + 240 * Gt) - 120 * Gt;
    const balY = hy * 0.36 + Math.sin(Bt.t * 0.7) * 6 * Gt;
    Lt.fillStyle = "rgba(255,112,84,0.82)";
    Lt.beginPath();
    Lt.arc(balX, balY, 10 * Gt, 0, Math.PI * 2);
    Lt.fill();
    Lt.fillStyle = "rgba(255,222,120,0.86)";
    Lt.beginPath();
    Lt.ellipse(balX, balY, 5 * Gt, 9.8 * Gt, 0, 0, Math.PI * 2);
    Lt.fill();
    Lt.fillStyle = "#5D4037";
    Lt.fillRect(balX - 2.5 * Gt, balY + 12 * Gt, 5 * Gt, 3.5 * Gt);

    // Subtle sunlit promenade warm rim glow right above curb
    const rim = Lt.createLinearGradient(0, walkTop - 10 * Gt, 0, roadTop);
    rim.addColorStop(0, "rgba(255,235,190,0)");
    rim.addColorStop(1, "rgba(255,235,190,0.12)");
    Lt.fillStyle = rim;
    Lt.fillRect(0, walkTop - 10 * Gt, Dt, roadTop - walkTop + 10 * Gt);
  }

  function boostSunset(hy, wallTop, walkTop, roadTop) {
    const sun = Ht.sunsetSun || { x: 0.62 * Dt, y: hy - 0.035 * Wt };
    drawSunRays(sun.x, sun.y || hy - 0.035 * Wt, Dt * 0.72, "255,192,128", 7, 0.11, 0.25);

    // Warm cliff mist drifting along horizon
    drawMistBand(hy - 6 * Gt, 34 * Gt, "255,148,132", 0.16, 0.04);

    // Warm vintage cliff lantern halos along the stone parapet
    const lStep = 210 * Gt;
    const lSc = Bt.x * Ot * 0.62;
    for (let i = Math.floor((lSc - 80) / lStep); i <= Math.ceil((lSc + Dt + 80) / lStep); i++) {
      const lx = i * lStep - lSc + 60 * Gt;
      const ly = wallTop - 18 * Gt;
      const pulse = 0.8 + 0.2 * Math.sin(Bt.t * 2.4 + i * 1.9);
      // Lantern post
      Lt.fillStyle = "#3E2634";
      Lt.fillRect(lx - 2 * Gt, ly, 4 * Gt, 20 * Gt);
      Lt.fillStyle = "#FFE29A";
      Lt.fillRect(lx - 3.2 * Gt, ly - 5 * Gt, 6.4 * Gt, 6 * Gt);
      // Warm halo
      const hg = Lt.createRadialGradient(lx, ly - 2 * Gt, 2 * Gt, lx, ly - 2 * Gt, 38 * Gt);
      hg.addColorStop(0, `rgba(255,205,120,${(0.32 * pulse).toFixed(3)})`);
      hg.addColorStop(1, "rgba(255,150,90,0)");
      Lt.fillStyle = hg;
      Lt.beginPath();
      Lt.arc(lx, ly - 2 * Gt, 38 * Gt, 0, Math.PI * 2);
      Lt.fill();
    }

    // Floating warm golden embers / sea mist sparkles
    if (KM.fx && KM.fx.addFloatingParticles) {
      KM.fx.addFloatingParticles(12, hy * 0.5, walkTop, "255,212,155", 10);
    }
  }

  function boostDocks(hy, wallTop, walkTop, roadTop) {
    // Sweeping harbor security searchlights piercing night mist
    for (let b = 0; b < 2; b++) {
      const bx = (b === 0 ? 0.24 : 0.76) * Dt;
      const ang = Math.sin(Bt.t * (0.38 + 0.1 * b) + b * 2.2) * 0.36;
      Lt.save();
      Lt.translate(bx, hy + 24 * Gt);
      Lt.rotate(ang);
      const sg = Lt.createLinearGradient(0, 0, 0, -hy * 1.1);
      sg.addColorStop(0, "rgba(220,235,255,0.16)");
      sg.addColorStop(0.6, "rgba(195,218,255,0.05)");
      sg.addColorStop(1, "rgba(195,218,255,0)");
      Lt.fillStyle = sg;
      Lt.beginPath();
      Lt.moveTo(-4 * Gt, 0);
      Lt.lineTo(4 * Gt, 0);
      Lt.lineTo(44 * Gt, -hy * 1.1);
      Lt.lineTo(-44 * Gt, -hy * 1.1);
      Lt.closePath();
      Lt.fill();
      Lt.restore();
    }

    // Soft rising steam plumes from distant ships
    const shipSc = Bt.x * Ot * 0.04;
    const shipGap = 900 * Gt;
    for (let idx = Math.floor((shipSc - 200) / shipGap); idx <= Math.ceil((shipSc + Dt + 200) / shipGap); idx++) {
      if (r(idx + 8.3) < 0.35) continue;
      const fx = idx * shipGap - shipSc + 285 * Gt;
      const fy = hy - 28 * Gt;
      for (let p = 0; p < 4; p++) {
        const phase = (Bt.t * 0.35 + p * 0.25 + r(idx)) % 1;
        const px = fx - phase * 42 * Gt;
        const py = fy - phase * 32 * Gt;
        Lt.fillStyle = `rgba(180,195,215,${((1 - phase) * 0.14).toFixed(3)})`;
        Lt.beginPath();
        Lt.arc(px, py, (5 + phase * 14) * Gt, 0, Math.PI * 2);
        Lt.fill();
      }
    }

    // Low misty harbor fog band drifting across quay behind containers
    drawMistBand(hy + 10 * Gt, 48 * Gt, "170,195,220", 0.11, 0.08);
  }

  function boostUnderpass(hy, wallTop, walkTop, roadTop) {
    // Rhythmic overhead volumetric sodium-amber light shafts
    const step = 7.5 * Ot;
    const sc = Bt.x * Ot * 0.9;
    const ceilY = 0.17 * Wt;
    for (let i = Math.floor((sc - 180) / step); i <= Math.ceil((sc + Dt + 180) / step); i++) {
      const lx = i * step - sc + 35 * Gt;
      const flick = r(i + 4.1) > 0.85 ? (0.86 + 0.14 * Math.sin(Bt.t * 17 + i * 3)) : 1;
      const g = Lt.createLinearGradient(lx, ceilY + 10 * Gt, lx, walkTop);
      g.addColorStop(0, `rgba(255,190,100,${(0.22 * flick).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(255,168,78,${(0.08 * flick).toFixed(3)})`);
      g.addColorStop(1, "rgba(255,150,60,0)");
      Lt.fillStyle = g;
      Lt.beginPath();
      Lt.moveTo(lx - 14 * Gt, ceilY + 10 * Gt);
      Lt.lineTo(lx + 14 * Gt, ceilY + 10 * Gt);
      Lt.lineTo(lx + 96 * Gt, walkTop);
      Lt.lineTo(lx - 96 * Gt, walkTop);
      Lt.closePath();
      Lt.fill();
    }

    // Subtle passing vehicle headlight wash along lower concrete wall
    const passX = wrapMod(Bt.t * 210 * Gt - Bt.x * Ot * 0.35, Dt + 520 * Gt) - 260 * Gt;
    const pg = Lt.createRadialGradient(passX, walkTop - 24 * Gt, 10 * Gt, passX, walkTop - 24 * Gt, 130 * Gt);
    pg.addColorStop(0, "rgba(255,225,165,0.14)");
    pg.addColorStop(1, "rgba(255,225,165,0)");
    Lt.fillStyle = pg;
    Lt.beginPath();
    Lt.ellipse(passX, walkTop - 24 * Gt, 130 * Gt, 38 * Gt, 0, 0, Math.PI * 2);
    Lt.fill();

    // Floating dust motes illuminated inside the tunnel
    if (KM.fx && KM.fx.addFloatingParticles) {
      KM.fx.addFloatingParticles(18, ceilY + 24 * Gt, walkTop - 6 * Gt, "255,212,155", 6);
    }
  }

  function boostDowntown(hy, wallTop, walkTop, roadTop) {
    // Distant elevated commuter train gliding behind mid-ground buildings
    const railY = hy + 18 * Gt;
    Lt.fillStyle = "rgba(38,32,52,0.75)";
    Lt.fillRect(0, railY + 9 * Gt, Dt, 4 * Gt);
    const tx = wrapMod(Bt.t * 68 * Gt - Bt.x * Ot * 0.14, Dt + 520 * Gt) - 260 * Gt;
    Lt.fillStyle = "#292338";
    Lt.fillRect(tx, railY, 168 * Gt, 10 * Gt);
    Lt.fillStyle = "#F5C05A";
    for (let w = 0; w < 9; w++) {
      Lt.fillRect(tx + (8 + w * 17) * Gt, railY + 2.5 * Gt, 11 * Gt, 4 * Gt);
    }
    Lt.fillStyle = "#FF4D4D";
    Lt.fillRect(tx + 1, railY + 3 * Gt, 3 * Gt, 4 * Gt);

    // Warm festoon string lights stretched between avenue poles
    const pStep = 260 * Gt;
    const pSc = Bt.x * Ot * 0.56;
    for (let i = Math.floor((pSc - pStep) / pStep); i <= Math.ceil((pSc + Dt + pStep) / pStep); i++) {
      const x0 = i * pStep - pSc;
      drawFestoonString(x0, x0 + pStep, walkTop - 52 * Gt, 16 * Gt, 7, "#FFE5A3", "255,198,110");
    }

    // Twilight atmospheric separation haze
    drawMistBand(hy - 18 * Gt, 54 * Gt, "235,165,145", 0.1, 0.03);
  }

  function boostHighway(hy, wallTop, walkTop, roadTop) {
    // Distant rotating wind turbines along night hillside
    const tStep = 520 * Gt;
    const tSc = Bt.x * Ot * 0.06;
    for (let i = Math.floor((tSc - 160) / tStep); i <= Math.ceil((tSc + Dt + 160) / tStep); i++) {
      if (r(i + 2.2) < 0.35) continue;
      const wx = i * tStep - tSc + 120 * Gt;
      const wy = hy - 22 * Gt;
      Lt.fillStyle = "#1D2436";
      Lt.fillRect(wx - 1.5 * Gt, wy, 3 * Gt, 42 * Gt);
      const hubY = wy;
      for (let b = 0; b < 3; b++) {
        const ang = Bt.t * 0.9 + i + (b * Math.PI * 2) / 3;
        Lt.strokeStyle = "#2E3952";
        Lt.lineWidth = Math.max(1.2, 2.2 * Gt);
        Lt.beginPath();
        Lt.moveTo(wx, hubY);
        Lt.lineTo(wx + Math.cos(ang) * 26 * Gt, hubY + Math.sin(ang) * 26 * Gt);
        Lt.stroke();
      }
      // Red aviation tip beacon
      Lt.fillStyle = Math.sin(Bt.t * 2.5 + i) > 0 ? "#FF3B30" : "rgba(120,24,24,0.4)";
      Lt.beginPath();
      Lt.arc(wx, hubY, 2 * Gt, 0, Math.PI * 2);
      Lt.fill();
    }

    // Distant highway light-trail ribbons (amber headlights & crimson taillights)
    const laneY = hy + 32 * Gt;
    for (let k = 0; k < 6; k++) {
      const goRight = k % 2 === 0;
      const spd = (95 + k * 28) * Gt;
      const raw = Bt.t * spd * (goRight ? 1 : -1) - Bt.x * Ot * 0.16 + k * 220 * Gt;
      const lx = wrapMod(raw, Dt + 320 * Gt) - 160 * Gt;
      const len = (32 + k * 8) * Gt;
      const col = goRight ? "255,220,150" : "255,70,70";
      const g = Lt.createLinearGradient(lx, laneY, lx + (goRight ? -len : len), laneY);
      g.addColorStop(0, `rgba(${col},0.72)`);
      g.addColorStop(1, `rgba(${col},0)`);
      Lt.fillStyle = g;
      Lt.fillRect(Math.min(lx, lx + (goRight ? -len : len)), laneY + (goRight ? -3 : 3) * Gt, len, 2.2 * Gt);
    }

    // Subtle cool night valley mist behind highway sound barriers
    drawMistBand(hy + 12 * Gt, 42 * Gt, "140,165,210", 0.09, 0.05);
  }

  function boostDoku(hy, wallTop, walkTop, roadTop) {
    // Gliding neon skyrail / drone beacons between towers
    const railY = hy - 28 * Gt;
    for (let d = 0; d < 4; d++) {
      const goRight = d % 2 === 0;
      const dx = wrapMod(Bt.t * (48 + d * 16) * Gt * (goRight ? 1 : -1) - Bt.x * Ot * 0.09 + d * 290 * Gt, Dt + 240 * Gt) - 120 * Gt;
      const dy = railY + (d % 3) * 20 * Gt + Math.sin(Bt.t * 1.6 + d) * 3 * Gt;
      const col = goRight ? "92,242,255" : "255,85,196";
      const g = Lt.createLinearGradient(dx, dy, dx + (goRight ? -42 : 42) * Gt, dy);
      g.addColorStop(0, `rgba(${col},0.85)`);
      g.addColorStop(1, `rgba(${col},0)`);
      Lt.fillStyle = g;
      Lt.fillRect(Math.min(dx, dx + (goRight ? -42 : 42) * Gt), dy - 1.2 * Gt, 42 * Gt, 2.4 * Gt);
      Lt.fillStyle = "#FFFFFF";
      Lt.beginPath();
      Lt.arc(dx, dy, 2.1 * Gt, 0, Math.PI * 2);
      Lt.fill();
    }

    // Pulsing geometric neon equalizer accents on mid-ground buildings
    const bStep = 190 * Gt;
    const bSc = Bt.x * Ot * 0.34;
    for (let i = Math.floor((bSc - 120) / bStep); i <= Math.ceil((bSc + Dt + 120) / bStep); i++) {
      if (r(i + 5.3) < 0.3) continue;
      const bx = i * bStep - bSc + 40 * Gt;
      const by = walkTop - 62 * Gt;
      const bars = 4;
      for (let k = 0; k < bars; k++) {
        const bh = (6 + Math.abs(Math.sin(Bt.t * 3.8 + i + k * 0.9)) * 18) * Gt;
        Lt.fillStyle = k % 2 === 0 ? "rgba(79,240,255,0.68)" : "rgba(255,88,205,0.68)";
        Lt.fillRect(bx + k * 5 * Gt, by - bh, 3.2 * Gt, bh);
      }
    }

    // Warm neon lantern strings draped across street level
    const sStep = 240 * Gt;
    const sSc = Bt.x * Ot * 0.58;
    for (let i = Math.floor((sSc - sStep) / sStep); i <= Math.ceil((sSc + Dt + sStep) / sStep); i++) {
      const x0 = i * sStep - sSc;
      drawFestoonString(x0, x0 + sStep, walkTop - 46 * Gt, 14 * Gt, 6, "#FFD6E8", "255,115,205");
    }

    // Dreamy magenta-lavender horizon bloom tying skyline to neon road
    drawMistBand(hy - 8 * Gt, 46 * Gt, "220,105,210", 0.12, 0.04);
  }

  const BOOSTERS = {
    beach: boostBeach,
    sunset: boostSunset,
    docks: boostDocks,
    underpass: boostUnderpass,
    downtown: boostDowntown,
    highway: boostHighway,
    doku: boostDoku,
  };

  KM.draw = function drawDetailed(id) {
    const drawn = origDraw(id);
    if (!drawn) return false;

    const booster = BOOSTERS[id];
    if (booster) {
      const { roadTop, walkTop, wallTop, hy } = Xt();
      Lt.save();
      booster(hy, wallTop, walkTop, roadTop);
      Lt.restore();
    }
    return true;
  };
})();
