(() => {
  "use strict";

  // KRAZON UI Shell V4 — Sekmeli ayarlar, canlı saat, tam ekran modallar ve gerçekçi oyun içi HUD telemetrisi
  const SET_CATS = [
    { id: "all", label: "Tümü" },
    { id: "ride", label: "Sürüş" },
    { id: "visual", label: "Görsel" },
    { id: "audio", label: "Ses" },
    { id: "ctrl", label: "Kontrol" },
  ];

  const ITEM_CAT = {
    segGhost: "visual",
    segUnits: "ride",
    segQual: "visual",
    rSfx: "audio",
    rMus: "audio",
    segCam: "visual",
    rHold: "ctrl",
    segWeather: "visual",
    segTod: "visual",
    rTod: "visual",
    segAssist: "ride",
    segTouchMode: "ctrl",
    segFakeOnline: "visual",
    segTouchLayout: "ctrl",
    bHud: "ctrl",
    bAdminMode: "ride",
  };

  function setupSettingsTabs() {
    const scr = document.getElementById("scrSet");
    if (!scr || scr.dataset.kzTabsInit) return;
    const grid = scr.querySelector(".set");
    if (!grid) return;
    scr.dataset.kzTabsInit = "1";

    const children = Array.from(grid.children);
    const pairs = [];
    for (let i = 0; i < children.length; i += 2) {
      if (children[i] && children[i + 1]) pairs.push([children[i], children[i + 1]]);
    }

    const cardsWrap = document.createElement("div");
    cardsWrap.className = "kz-set-cards";

    for (const [labelEl, ctrlEl] of pairs) {
      const card = document.createElement("div");
      card.className = "kz-set-card";
      if (labelEl.classList.contains("touch-only") || ctrlEl.classList.contains("touch-only")) {
        card.classList.add("touch-only");
      }
      const key =
        ctrlEl.id ||
        (ctrlEl.querySelector && ctrlEl.querySelector("[id]") ? ctrlEl.querySelector("[id]").id : "");
      card.dataset.cat = ITEM_CAT[key] || "ride";

      const meta = document.createElement("div");
      meta.className = "kz-set-label";
      meta.appendChild(labelEl);

      const action = document.createElement("div");
      action.className = "kz-set-ctrl";
      action.appendChild(ctrlEl);

      card.appendChild(meta);
      card.appendChild(action);
      cardsWrap.appendChild(card);
    }

    grid.replaceWith(cardsWrap);

    const tabBar = document.createElement("div");
    tabBar.className = "kz-set-tabs";
    tabBar.setAttribute("role", "tablist");
    tabBar.setAttribute("aria-label", "Ayar kategorileri");

    const applyFilter = (catId) => {
      tabBar.querySelectorAll(".kz-set-tab").forEach((b) => {
        const active = b.dataset.cat === catId;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      cardsWrap.querySelectorAll(".kz-set-card").forEach((card) => {
        const show = catId === "all" || card.dataset.cat === catId;
        card.style.display = show ? "" : "none";
      });
    };

    for (const c of SET_CATS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "kz-set-tab" + (c.id === "all" ? " active" : "");
      btn.dataset.cat = c.id;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", c.id === "all" ? "true" : "false");
      btn.textContent = c.label;
      btn.addEventListener("click", () => {
        if (typeof ns !== "undefined" && ns.click) ns.click();
        applyFilter(c.id);
      });
      tabBar.appendChild(btn);
    }

    cardsWrap.parentNode.insertBefore(tabBar, cardsWrap);
  }

  function setupClock() {
    const el = document.getElementById("kzClock");
    if (!el) return;
    const tick = () => {
      const d = new Date();
      el.textContent = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    };
    tick();
    setInterval(tick, 15000);
  }


  function ensureMapButtons() {
    const spots = document.getElementById("spots");
    if (!spots) return;

    const mapList = (typeof L !== "undefined" && Array.isArray(L) && L.length)
      ? L
      : ["docks", "underpass", "beach", "sunset", "downtown", "highway", "doku"];
    const mapNames = (typeof R !== "undefined" && R) ? R : {
      docks: { name: "Konteyner Limanı" },
      underpass: { name: "Alt Geçit" },
      beach: { name: "Sahil Bulvarı" },
      sunset: { name: "Gün Batımı Kayalıkları" },
      downtown: { name: "Şehir Merkezi" },
      highway: { name: "Otoyol" },
      doku: { name: "Doku Şehri" },
    };

    const currentStage = (typeof W !== "undefined" && W.data && W.data.stage) ? W.data.stage : mapList[0];

    if (!spots.querySelector("button")) {
      spots.innerHTML = mapList.map((id) => {
        const label = (mapNames[id] && mapNames[id].name) ? mapNames[id].name : id;
        const active = id === currentStage ? "true" : "false";
        const cls = id === currentStage ? "spot on" : "spot";
        return `<button type="button" class="${cls}" data-v="${id}" aria-pressed="${active}">${label}</button>`;
      }).join("");
    }

    const syncActive = (stageId) => {
      spots.querySelectorAll("button").forEach((b) => {
        const on = b.dataset.v === stageId;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.classList.toggle("on", on);
      });
      const tSpot = document.getElementById("tSpot");
      if (tSpot && mapNames[stageId]) {
        tSpot.textContent = mapNames[stageId].name;
      }
    };

    syncActive(currentStage);

    if (!spots.__kzMapSync) {
      spots.__kzMapSync = true;
      spots.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-v]");
        if (!btn) return;
        const id = btn.dataset.v;
        if (typeof W !== "undefined" && W.data && W.data.stage !== id) {
          W.data.stage = id;
          try { W.save(); } catch (_) {}
          if (typeof ns !== "undefined" && ns.click) ns.click();
          if (typeof cs !== "undefined" && cs.syncSettings) cs.syncSettings();
          if (typeof bs === "function" && typeof js === "function") bs(() => js());
          else if (typeof js === "function") js();
        }
        syncActive(id);
      });
    }
  }

  function init() {
    setupSettingsTabs();
    setupClock();
    ensureMapButtons();
  }
  window.addEventListener("load", ensureMapButtons);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
