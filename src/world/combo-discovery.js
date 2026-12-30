(() => {
  "use strict";

  const COMBOS = [
    {
      id: "king_stand",
      name: "Kral Denge",
      seq: "Sele Üstü + Tek El",
      bonus: 450,
      check: () => et.stand > 0.65 && (et.oh > 0.55 || et.ohL > 0.55) && et.th > 0.35,
    },
    {
      id: "no_hands_stand",
      name: "Efsane Denge",
      seq: "Sele Üstü + Eller Serbest",
      bonus: 850,
      check: () => et.stand > 0.65 && et.oh > 0.55 && et.ohL > 0.55,
    },
    {
      id: "surf_god",
      name: "Sörf Ustası",
      seq: "Motor Sörfü + Yüksek Açı",
      bonus: 700,
      check: () => (et.bsurf || 0) > 0.72 && et.th > 0.42,
    },
    {
      id: "side_flow",
      name: "Sokak Stili",
      seq: "Yan Oturuş + Tek El",
      bonus: 500,
      check: () => (et.side || 0) > 0.65 && (et.oh > 0.55 || et.ohL > 0.55),
    },
    {
      id: "knee_one",
      name: "Keskin Diz",
      seq: "Diz Kır + Tek El",
      bonus: 400,
      check: () => et.knee > 0.65 && (et.oh > 0.55 || et.ohL > 0.55),
    },
    {
      id: "fob_combo",
      name: "Gidon Şovu",
      seq: "Ayak Gidona + Tek El",
      bonus: 650,
      check: () => (et.fob || 0) > 0.72 && (et.oh > 0.55 || et.ohL > 0.55),
    },
    {
      id: "cross_clean",
      name: "Çapraz Akış",
      seq: "Çapraz + Uzun Tek Teker",
      bonus: 550,
      check: () => (et.cross || 0) > 0.72 && typeof Mt !== "undefined" && (Mt.wDist || 0) >= 35,
    },
    {
      id: "big_wheelie",
      name: "Asfalt Hakimi",
      seq: "100m+ Kesintisiz Tek Teker",
      bonus: 600,
      check: () => typeof Mt !== "undefined" && Mt.wActive && (Mt.wDist || 0) >= 100,
    },
  ];

  let toastEl = null;
  let toastTimer = 0;
  let lastEvalMs = 0;
  let discoveredThisRun = new Set();

  function getStore() {
    if (typeof W === "undefined" || !W.data) return {};
    if (!W.data.combos || typeof W.data.combos !== "object") {
      W.data.combos = {};
    }
    return W.data.combos;
  }

  function ensureToast() {
    if (toastEl) return toastEl;
    toastEl = document.createElement("div");
    toastEl.id = "kzComboToast";
    toastEl.className = "kz-combo-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    toastEl.hidden = true;
    toastEl.innerHTML = `
      <span class="kz-ct-tag">YENİ KOMBO KEŞFEDİLDİ</span>
      <b class="kz-ct-name"></b>
      <span class="kz-ct-seq"></span>
      <i class="kz-ct-pts"></i>
    `;
    const app = document.getElementById("app") || document.body;
    app.appendChild(toastEl);
    return toastEl;
  }

  function showToast(combo) {
    const el = ensureToast();
    el.querySelector(".kz-ct-name").textContent = combo.name;
    el.querySelector(".kz-ct-seq").textContent = combo.seq;
    el.querySelector(".kz-ct-pts").textContent = `+${combo.bonus} puan`;
    el.hidden = false;
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => { el.hidden = true; }, 260);
    }, 2800);
  }

  function tick() {
    requestAnimationFrame(tick);
    if (typeof Hs === "undefined" || Hs.state !== "play" || Hs.autopilot) return;
    if (typeof et === "undefined" || et.crashed) return;

    const now = performance.now();
    if (now - lastEvalMs < 140) return;
    lastEvalMs = now;

    if (Hs.time < 0.5) discoveredThisRun.clear();

    const store = getStore();
    for (const c of COMBOS) {
      if (store[c.id] || discoveredThisRun.has(c.id)) continue;
      let hit = false;
      try { hit = !!c.check(); } catch (_) { hit = false; }
      if (!hit) continue;

      discoveredThisRun.add(c.id);
      store[c.id] = true;
      if (typeof Mt !== "undefined" && typeof Mt.score === "number") {
        Mt.score += c.bonus;
      }
      if (typeof Et !== "undefined" && Et.burst) {
        try { Et.burst(et.x + 0.3, (et.hr || 0) + 0.85, "spark", 14); } catch (_) {}
      }
      if (window.KRAZON_VFX && window.KRAZON_VFX.playFanfare) {
        window.KRAZON_VFX.playFanfare();
      }
      showToast(c);
      if (typeof W !== "undefined" && W.save) {
        try { W.save(); } catch (_) {}
      }
      break;
    }
  }

  window.KRAZON_COMBOS = {
    list: () => COMBOS,
    count: () => Object.keys(getStore()).length,
    total: () => COMBOS.length,
  };

  requestAnimationFrame(tick);
})();
