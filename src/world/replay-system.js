(() => {
  "use strict";

  const MAX_FRAMES = 600; // ~10 sn @ 60Hz
  const frames = [];
  let recordAcc = 0;
  let playing = false;
  let paused = false;
  let cursor = 0;
  let speed = 1;
  let lastTs = 0;
  let uiBar = null;
  let overlayCv = null;
  let overlayCtx = null;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function resetBuffer() {
    frames.length = 0;
    recordAcc = 0;
  }

  function pushSnapshot() {
    if (typeof et === "undefined" || typeof Hs === "undefined") return;
    frames.push({
      t: Hs.time || 0,
      x: et.x || 0,
      hr: et.hr || 0,
      th: et.th || 0,
      sp: et.sp || 0,
      v: et.v || 0,
      thr: et.thr || 0,
      brk: et.brk || 0,
      air: !!et.air,
      stand: et.stand || 0,
      knee: et.knee || 0,
      side: et.side || 0,
      cross: et.cross || 0,
      fob: et.fob || 0,
      bsurf: et.bsurf || 0,
      oh: et.oh || 0,
      ohL: et.ohL || 0,
      crashed: !!et.crashed,
    });
    if (frames.length > MAX_FRAMES) frames.shift();
  }

  function ensureUI() {
    if (!overlayCv) {
      overlayCv = document.createElement("canvas");
      overlayCv.id = "kzReplayCanvas";
      overlayCv.className = "kz-replay-canvas";
      overlayCv.hidden = true;
      const app = document.getElementById("app") || document.body;
      app.appendChild(overlayCv);
      overlayCtx = overlayCv.getContext("2d");
    }
    if (!uiBar) {
      uiBar = document.createElement("div");
      uiBar.id = "kzReplayBar";
      uiBar.className = "kz-replay-bar";
      uiBar.hidden = true;
      uiBar.innerHTML = `
        <div class="kz-rp-row">
          <button type="button" class="kz-rp-btn" id="kzRpToggle">Duraklat</button>
          <input type="range" id="kzRpScrub" min="0" max="100" value="0" aria-label="Tekrar konumu">
          <span class="kz-rp-time" id="kzRpTime">0.0s / 0.0s</span>
        </div>
        <div class="kz-rp-row">
          <div class="kz-rp-speeds" role="group" aria-label="Tekrar hızı">
            <button type="button" data-rs="1" aria-pressed="true">1×</button>
            <button type="button" data-rs="0.5">½×</button>
            <button type="button" data-rs="0.25">¼×</button>
          </div>
          <button type="button" class="kz-rp-btn primary" id="kzRpExit">Çık</button>
        </div>
      `;
      const app = document.getElementById("app") || document.body;
      app.appendChild(uiBar);

      uiBar.querySelector("#kzRpToggle").addEventListener("click", () => {
        paused = !paused;
        uiBar.querySelector("#kzRpToggle").textContent = paused ? "Oynat" : "Duraklat";
      });
      uiBar.querySelector("#kzRpScrub").addEventListener("input", (e) => {
        const idx = parseInt(e.target.value, 10) || 0;
        cursor = clamp(idx, 0, Math.max(0, frames.length - 1));
      });
      uiBar.querySelector(".kz-rp-speeds").addEventListener("click", (e) => {
        const b = e.target.closest("button[data-rs]");
        if (!b) return;
        speed = parseFloat(b.dataset.rs) || 1;
        uiBar.querySelectorAll("button[data-rs]").forEach((x) => {
          x.setAttribute("aria-pressed", Math.abs(parseFloat(x.dataset.rs) - speed) < 0.01 ? "true" : "false");
        });
      });
      uiBar.querySelector("#kzRpExit").addEventListener("click", close);
    }
  }

  function renderReplayFrame(f) {
    if (!overlayCv || !overlayCtx || !f) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (overlayCv.width !== Math.round(w * dpr) || overlayCv.height !== Math.round(h * dpr)) {
      overlayCv.width = Math.round(w * dpr);
      overlayCv.height = Math.round(h * dpr);
    }
    const ctx = overlayCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Dark cinema backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0A0C12");
    bg.addColorStop(0.65, "#151924");
    bg.addColorStop(1, "#0B0D12");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Road line + scrolling markers based on f.x
    const roadY = h * 0.66;
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, roadY);
    ctx.lineTo(w, roadY);
    ctx.stroke();

    const spacing = 120;
    const offset = ((f.x * 55) % spacing + spacing) % spacing;
    ctx.fillStyle = "rgba(255,90,31,0.45)";
    for (let x = -offset; x < w + spacing; x += spacing) {
      ctx.fillRect(x, roadY + 12, 42, 4);
    }

    // Center bike pose visualization
    const cx = w * 0.5;
    const cy = roadY - 42 - f.hr * 85;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-f.th);

    // Wheels
    ctx.strokeStyle = "#F1F0EC";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-44, 24, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(44, 24, 22, 0, Math.PI * 2);
    ctx.stroke();

    // Frame
    ctx.strokeStyle = "#FF5A1F";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-44, 24);
    ctx.lineTo(-8, -8);
    ctx.lineTo(32, -16);
    ctx.lineTo(44, 24);
    ctx.moveTo(-8, -8);
    ctx.lineTo(10, 22);
    ctx.lineTo(-44, 24);
    ctx.stroke();

    // Rider silhouette indicating active stunt
    const standing = f.stand > 0.5 || f.bsurf > 0.5;
    const headY = standing ? -82 : -58;
    ctx.strokeStyle = f.crashed ? "#FF3B2F" : "#B8FF2C";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-14, standing ? -22 : -10);
    ctx.lineTo(-10, headY + 18);
    ctx.stroke();
    ctx.fillStyle = f.crashed ? "#FF3B2F" : "#B8FF2C";
    ctx.beginPath();
    ctx.arc(-10, headY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Telemetry strip on top
    const deg = Math.round((f.th * 180) / Math.PI);
    const spd = Math.round(f.v * 3.6);
    ctx.fillStyle = "rgba(10,12,18,0.75)";
    ctx.fillRect(0, 0, w, 58);
    ctx.font = "800 13px Archivo, system-ui, sans-serif";
    ctx.fillStyle = "#FF5A1F";
    ctx.textAlign = "left";
    ctx.fillText("TEKRAR OYNATMA (REPLAY)", 22, 34);
    ctx.fillStyle = "#F1F0EC";
    ctx.textAlign = "right";
    ctx.fillText(`Açı: ${deg}°   Hız: ${spd} km/sa   Gaz: ${Math.round(f.thr * 100)}%   Fren: ${Math.round(f.brk * 100)}%`, w - 22, 34);

    // Active stunt label
    const tags = [];
    if (f.bsurf > 0.6) tags.push("SÖRF");
    else if (f.fob > 0.6) tags.push("AYAK GİDONA");
    else if (f.stand > 0.6) tags.push("SELE ÜSTÜ");
    else if (f.cross > 0.6) tags.push("ÇAPRAZ");
    else if (f.side > 0.6) tags.push("YAN OTURUŞ");
    else if (f.knee > 0.6) tags.push("DİZ KIR");
    if (f.oh > 0.5 && f.ohL > 0.5) tags.push("ELLER SERBEST");
    else if (f.oh > 0.5 || f.ohL > 0.5) tags.push("TEK EL");
    if (tags.length) {
      ctx.font = "900 18px Archivo, system-ui, sans-serif";
      ctx.fillStyle = "#B8FF2C";
      ctx.textAlign = "center";
      ctx.fillText(tags.join(" · "), w * 0.5, 96);
    }

    // Mini angle bar
    const barW = Math.min(340, w - 48);
    const bx = (w - barW) * 0.5;
    const by = h - 118;
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(bx, by, barW, 8);
    ctx.fillStyle = "#B8FF2C";
    ctx.fillRect(bx, by, barW * clamp(f.thr, 0, 1), 8);
    ctx.fillStyle = "rgba(255,59,47,0.85)";
    ctx.fillRect(bx, by + 12, barW * clamp(f.brk, 0, 1), 5);
  }

  function open() {
    if (frames.length < 5) return;
    ensureUI();
    playing = true;
    paused = false;
    cursor = 0;
    lastTs = performance.now();
    overlayCv.hidden = false;
    uiBar.hidden = false;
    uiBar.querySelector("#kzRpScrub").max = String(frames.length - 1);
    uiBar.querySelector("#kzRpToggle").textContent = "Duraklat";
  }

  function close() {
    playing = false;
    if (overlayCv) overlayCv.hidden = true;
    if (uiBar) uiBar.hidden = true;
  }

  function tick(ts) {
    requestAnimationFrame(tick);
    if (playing) {
      const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 1 / 60;
      lastTs = ts;
      if (!paused) {
        cursor += dt * 60 * speed;
        if (cursor >= frames.length - 1) {
          cursor = frames.length - 1;
          paused = true;
          if (uiBar) uiBar.querySelector("#kzRpToggle").textContent = "Oynat";
        }
      }
      const idx = Math.floor(cursor);
      const f = frames[idx] || frames[frames.length - 1];
      renderReplayFrame(f);
      if (uiBar) {
        uiBar.querySelector("#kzRpScrub").value = String(idx);
        const curSec = (idx / 60).toFixed(1);
        const totSec = (frames.length / 60).toFixed(1);
        uiBar.querySelector("#kzRpTime").textContent = `${curSec}s / ${totSec}s`;
      }
      return;
    }

    lastTs = ts;
    if (typeof Hs === "undefined") return;
    if (Hs.state === "play" && !Hs.autopilot) {
      if (Hs.time < 0.08) resetBuffer();
      recordAcc += 1;
      if (recordAcc >= 1) {
        recordAcc = 0;
        pushSnapshot();
      }
    }
    const rpBtn = document.getElementById("bEndReplay");
    if (rpBtn) {
      rpBtn.hidden = frames.length < 15;
    }
  }

  function bindButtons() {
    const rpBtn = document.getElementById("bEndReplay");
    if (rpBtn && !rpBtn.__kzBound) {
      rpBtn.__kzBound = true;
      rpBtn.addEventListener("click", () => {
        if (typeof ns !== "undefined" && ns.click) ns.click();
        open();
      });
    }
  }

  window.KRAZON_REPLAY = {
    open,
    close,
    frameCount: () => frames.length,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindButtons);
  } else {
    bindButtons();
  }
  window.addEventListener("load", bindButtons);
  requestAnimationFrame(tick);
})();
