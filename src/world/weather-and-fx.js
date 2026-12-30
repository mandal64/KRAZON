(() => {
  "use strict";

  const WEATHER_MODES = [
    ["auto", "Otomatik"],
    ["clear", "Açık"],
    ["rain", "Yağmur"],
    ["hrain", "Fırtına"],
    ["fog", "Sis"],
    ["snow", "Kar"],
  ];

  const particles = [];
  const splashes = [];
  let flashAlpha = 0;
  let flashCooldown = 4.5;
  let installed = false;
  let lastW = 0;
  let lastH = 0;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function getSavedWeather() {
    if (typeof W !== "undefined" && W.data && W.data.weather) return W.data.weather;
    return "auto";
  }

  function getEffectiveWeather() {
    const mode = getSavedWeather();
    if (mode !== "auto") return mode;
    const stId = typeof Z !== "undefined" ? Z.stageId : "";
    if (stId === "highway") return "rain";
    if (stId === "docks") return "fog";
    return "clear";
  }


  function ensureParticles(count, w, h) {
    if (lastW !== w || lastH !== h) {
      lastW = w;
      lastH = h;
      particles.length = 0;
    }
    while (particles.length < count) {
      particles.push({
        x: Math.random() * (w + 180) - 90,
        y: Math.random() * h,
        spd: 0.75 + Math.random() * 0.65,
        len: 12 + Math.random() * 18,
        r: 1.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
    if (particles.length > count) particles.length = count;
  }


  function drawWeather(dt) {
    if (typeof Lt === "undefined" || typeof Dt === "undefined" || typeof Wt === "undefined") return;
    if (typeof Hs === "undefined" || (Hs.state !== "play" && Hs.state !== "title" && Hs.state !== "paused")) return;
    if (typeof W !== "undefined" && W.data && W.data.quality === "low") return;

    const wx = getEffectiveWeather();
    if (wx === "clear") return;

    const safeDt = dt > 0 && dt < 0.1 ? dt : 1 / 60;
    const speed = typeof et !== "undefined" ? Math.max(0, et.v || 0) : 0;
    const gScale = typeof Gt !== "undefined" ? Gt : 1;
    const roadY = typeof Qt !== "undefined" ? Qt : Wt * 0.72;

    if (wx === "fog") {
      Lt.save();
      const fg = Lt.createLinearGradient(0, Wt * 0.25, 0, Wt);
      fg.addColorStop(0, "rgba(205,214,226,0)");
      fg.addColorStop(0.55, "rgba(195,206,220,0.22)");
      fg.addColorStop(1, "rgba(180,192,208,0.34)");
      Lt.fillStyle = fg;
      Lt.fillRect(0, Wt * 0.25, Dt, Wt * 0.75);
      Lt.restore();
      return;
    }

    if (wx === "rain" || wx === "hrain") {
      const heavy = wx === "hrain";
      const count = heavy ? 170 : 95;
      ensureParticles(count, Dt, Wt);

      const windX = (heavy ? -260 : -140) - speed * 14;
      const fallY = heavy ? 1150 : 880;

      Lt.save();
      Lt.strokeStyle = heavy ? "rgba(210,226,245,0.44)" : "rgba(205,220,240,0.30)";
      Lt.lineWidth = heavy ? 1.5 : 1.1;
      Lt.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += windX * p.spd * safeDt;
        p.y += fallY * p.spd * safeDt;

        if (p.y > roadY + 18 * gScale) {
          if (splashes.length < (heavy ? 48 : 24) && Math.random() < (heavy ? 0.55 : 0.35)) {
            splashes.push({ x: p.x, y: roadY + (Math.random() - 0.5) * 16 * gScale, r: 1, max: heavy ? 0.22 : 0.16, life: heavy ? 0.22 : 0.16 });
          }
          p.y = -20 - Math.random() * 60;
          p.x = Math.random() * (Dt + 240) - 40;
        }
        if (p.x < -80) p.x += Dt + 160;

        const dx = windX * 0.018 * (heavy ? 1.25 : 1);
        const dy = p.len * gScale * (heavy ? 1.25 : 0.95);
        Lt.moveTo(p.x, p.y);
        Lt.lineTo(p.x - dx, p.y - dy);
      }
      Lt.stroke();

      // Road splash ripples
      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.life -= safeDt;
        if (sp.life <= 0) {
          splashes.splice(i, 1);
          continue;
        }
        const t = 1 - sp.life / sp.max;
        Lt.strokeStyle = `rgba(220,235,250,${((1 - t) * 0.45).toFixed(2)})`;
        Lt.lineWidth = 1;
        Lt.beginPath();
        Lt.ellipse(sp.x, sp.y, (3 + t * 11) * gScale, (1 + t * 3) * gScale, 0, 0, Math.PI * 2);
        Lt.stroke();
      }

      // Storm lightning flash
      if (heavy) {
        Lt.fillStyle = "rgba(18,26,44,0.16)";
        Lt.fillRect(0, 0, Dt, Wt);
        flashCooldown -= safeDt;
        if (flashCooldown <= 0) {
          flashAlpha = 0.34;
          flashCooldown = 6 + Math.random() * 9;
        }
        if (flashAlpha > 0.005) {
          Lt.fillStyle = `rgba(235,244,255,${flashAlpha.toFixed(3)})`;
          Lt.fillRect(0, 0, Dt, Wt);
          flashAlpha *= Math.exp(-safeDt * 12);
        }
      }
      Lt.restore();
      return;
    }

    if (wx === "snow") {
      ensureParticles(120, Dt, Wt);
      Lt.save();
      Lt.fillStyle = "rgba(245,249,255,0.78)";
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += safeDt * (1.2 + p.spd * 0.8);
        p.x += (Math.sin(p.phase) * 28 - speed * 8 - 22) * safeDt;
        p.y += (65 + p.spd * 55) * gScale * safeDt;
        if (p.y > Wt + 10) {
          p.y = -10;
          p.x = Math.random() * (Dt + 120);
        }
        if (p.x < -40) p.x += Dt + 80;
        Lt.beginPath();
        Lt.arc(p.x, p.y, p.r * gScale * 0.8, 0, Math.PI * 2);
        Lt.fill();
      }
      Lt.restore();
    }
  }

  function syncSettingsUI() {
    const wx = getSavedWeather();
    const wxWrap = document.getElementById("segWeather");
    if (wxWrap) {
      wxWrap.querySelectorAll("button").forEach((b) => {
        b.setAttribute("aria-pressed", b.dataset.v === wx ? "true" : "false");
      });
    }
  }

  function bindSettingsUI() {
    const wxWrap = document.getElementById("segWeather");
    if (wxWrap && !wxWrap.__kzBound) {
      wxWrap.__kzBound = true;
      wxWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;
        if (typeof W !== "undefined" && W.data) {
          W.data.weather = btn.dataset.v;
          try { W.save(); } catch (_) {}
        }
        if (typeof ns !== "undefined" && ns.click) ns.click();
        syncSettingsUI();
      });
    }
    syncSettingsUI();
  }

  function installHook() {
    if (installed || typeof window.Yt !== "function") return;
    installed = true;
    const origYt = window.Yt;
    window.Yt = function (t, dt) {
      origYt(t, dt);
      try {
        drawWeather(dt);
      } catch (_) {}
    };
  }

  window.KRAZON_WEATHER = {
    modes: WEATHER_MODES,
    getEffectiveWeather,
    syncSettingsUI,
  };

  function boot() {
    installHook();
    bindSettingsUI();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  window.addEventListener("load", boot);
})();
