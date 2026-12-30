(() => {
  "use strict";

  const CHECKLIST = [
    { key: "stand", label: "Sele Üstü (W)", check: () => et.stand > 0.65 },
    { key: "knee",  label: "Diz Kır (S)", check: () => et.knee > 0.65 },
    { key: "side",  label: "Yan Oturuş (F)", check: () => (et.side || 0) > 0.62 },
    { key: "cross", label: "Çapraz (C)", check: () => (et.cross || 0) > 0.7 },
    { key: "fob",   label: "Ayak Gidona (V)", check: () => (et.fob || 0) > 0.7 },
    { key: "bsurf", label: "Motor Sörfü (G)", check: () => (et.bsurf || 0) > 0.7 },
  ];

  const state = {
    active: false,
    speed: 1,
    done: new Set(),
    panel: null,
  };

  function ensurePanel() {
    if (state.panel) return state.panel;
    const p = document.createElement("aside");
    p.id = "kzPracticeHUD";
    p.className = "kz-practice-hud";
    p.hidden = true;
    p.innerHTML = `
      <div class="kz-pr-head">
        <span class="kz-pr-badge">PRATİK</span>
        <button type="button" class="kz-pr-close" id="kzPrExit" title="Pratik modundan çık">×</button>
      </div>
      <div class="kz-pr-speeds" role="group" aria-label="Pratik hızı">
        <button type="button" data-spd="1" aria-pressed="true">100%</button>
        <button type="button" data-spd="0.75">75%</button>
        <button type="button" data-spd="0.5">50%</button>
        <button type="button" data-spd="0.25">25%</button>
      </div>
      <div class="kz-pr-list">
        ${CHECKLIST.map((c) => `<div class="kz-pr-item" data-pk="${c.key}"><i></i><span>${c.label}</span></div>`).join("")}
      </div>
      <button type="button" class="kz-pr-reset" id="kzPrReset">Anında Sıfırla <kbd>⌫</kbd></button>
    `;
    const app = document.getElementById("app") || document.body;
    app.appendChild(p);

    p.querySelector(".kz-pr-speeds").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-spd]");
      if (!btn) return;
      state.speed = parseFloat(btn.dataset.spd) || 1;
      syncPanel();
      if (typeof ns !== "undefined" && ns.click) ns.click();
    });

    p.querySelector("#kzPrReset").addEventListener("click", () => {
      instantReset();
    });

    p.querySelector("#kzPrExit").addEventListener("click", () => {
      disable();
      if (typeof ns !== "undefined" && ns.click) ns.click();
    });

    state.panel = p;
    return p;
  }

  function syncPauseButtonLabel() {
    const pauseBtn = document.getElementById("bPausePractice");
    if (!pauseBtn) return;
    const span = pauseBtn.querySelector("span");
    if (span) {
      span.textContent = state.active ? "Pratik Modu: Açık (Kapat)" : "Pratik Modu (Ağır Çekim)";
    }
    pauseBtn.classList.toggle("active", state.active);
  }

  function syncPanel() {
    syncPauseButtonLabel();
    if (!state.panel) return;
    const inPlay = typeof Hs !== "undefined" && (Hs.state === "play" || Hs.state === "crashed");
    state.panel.hidden = !state.active || !inPlay;
    state.panel.querySelectorAll("button[data-spd]").forEach((b) => {
      b.setAttribute("aria-pressed", Math.abs(parseFloat(b.dataset.spd) - state.speed) < 0.01 ? "true" : "false");
    });
    state.panel.querySelectorAll(".kz-pr-item").forEach((el) => {
      el.classList.toggle("done", state.done.has(el.dataset.pk));
    });
  }

  function enable(startPlay) {
    state.active = true;
    state.done.clear();
    ensurePanel();
    syncPanel();
    if (startPlay && typeof $s === "function") {
      $s("free");
    }
    if (typeof ds !== "undefined" && ds.add) {
      ds.add("PRATİK MODU · Ağır çekim ve anında sıfırlama açık", "#B8FF2C");
    }
  }

  function disable() {
    const wasActive = state.active;
    state.active = false;
    state.speed = 1;
    if (typeof Hs !== "undefined") {
      Hs.scaleT = 1;
      Hs.scale = 1;
      Hs.slowT = 0;
    }
    syncPanel();
    if (wasActive && typeof ds !== "undefined" && ds.add && typeof Hs !== "undefined" && Hs.state === "play") {
      ds.add("Normal sürüş moduna dönüldü", "#F1F0EC");
    }
  }

  function instantReset() {
    if (!state.active) return;
    if (typeof $s === "function") {
      $s("free");
    }
    if (typeof Hs !== "undefined") {
      Hs.scaleT = state.speed;
      Hs.slowT = 999;
    }
    syncPanel();
  }

  function tick() {
    requestAnimationFrame(tick);
    if (typeof Hs === "undefined") return;

    // Eğer ana menüye veya garaja dönüldüyse pratik modunu otomatik kapat
    if (state.active && (Hs.state === "title" || Hs.state === "garage")) {
      disable();
      return;
    }

    if (!state.panel && !state.active) return;

    if (state.active && (Hs.state === "play" || Hs.state === "crashed")) {
      Hs.scaleT = state.speed;
      Hs.slowT = 999;

      if (typeof et !== "undefined" && !et.crashed) {
        let changed = false;
        for (const c of CHECKLIST) {
          if (!state.done.has(c.key)) {
            let ok = false;
            try { ok = !!c.check(); } catch (_) {}
            if (ok) {
              state.done.add(c.key);
              changed = true;
              if (window.KRAZON_VFX && window.KRAZON_VFX.playFanfare) {
                window.KRAZON_VFX.playFanfare();
              }
            }
          }
        }
        if (changed) syncPanel();
      }
      if (state.panel && state.panel.hidden) syncPanel();
    } else if (state.panel && !state.panel.hidden) {
      state.panel.hidden = true;
    }
  }

  function bindButtons() {
    // Ana menüdeki normal oyna butonuna basınca pratik modu kesinlikle kapansın
    const freeBtn = document.getElementById("bFree");
    if (freeBtn && !freeBtn.__kzPrClear) {
      freeBtn.__kzPrClear = true;
      freeBtn.addEventListener("click", () => {
        disable();
      }, true);
    }

    // Ana menüye dönüş butonları da pratik modunu kapatsın
    for (const id of ["bQuit", "bMenu", "bEndGarage", "bGarage"]) {
      const el = document.getElementById(id);
      if (el && !el.__kzPrClear) {
        el.__kzPrClear = true;
        el.addEventListener("click", () => {
          disable();
        }, true);
      }
    }

    // Tekrar dene (bitiş ekranı) sadece pratik aktif değilse normal açsın; pratikteyse kapat
    const againBtn = document.getElementById("bAgain");
    if (againBtn && !againBtn.__kzPrClear) {
      againBtn.__kzPrClear = true;
      againBtn.addEventListener("click", () => {
        if (!state.active) {
          if (typeof Hs !== "undefined") { Hs.scaleT = 1; Hs.slowT = 0; }
        }
      }, true);
    }

    // Pratik başlatma butonu
    const titleBtn = document.getElementById("bPractice");
    if (titleBtn && !titleBtn.__kzBound) {
      titleBtn.__kzBound = true;
      titleBtn.addEventListener("click", () => {
        if (typeof ns !== "undefined") { ns.unlock(); ns.click(); }
        if (typeof bs === "function") bs(() => enable(true));
        else enable(true);
      });
    }

    // Duraklatma menüsü Pratik aç/kapa
    const pauseBtn = document.getElementById("bPausePractice");
    if (pauseBtn && !pauseBtn.__kzBound) {
      pauseBtn.__kzBound = true;
      pauseBtn.addEventListener("click", () => {
        if (typeof ns !== "undefined" && ns.click) ns.click();
        if (state.active) {
          disable();
          if (typeof Is === "function") Is();
        } else {
          enable(false);
          if (typeof Is === "function") Is();
        }
      });
    }

    // Çekirdek js() (Ana Menüye dönüş) çağrılırsa pratik otomatik kapansın
    if (typeof window.js === "function" && !window.js.__kzPrWrapped) {
      const origJs = window.js;
      const wrapped = function () {
        disable();
        return origJs.apply(this, arguments);
      };
      wrapped.__kzPrWrapped = true;
      window.js = wrapped;
    }

    if (!window.__kzPrKeys) {
      window.__kzPrKeys = true;
      window.addEventListener("keydown", (e) => {
        if (e.code === "Enter" && typeof Hs !== "undefined" && Hs.state === "title") {
          disable();
          return;
        }
        if (!state.active) return;
        if (e.code === "Backspace" && typeof Hs !== "undefined" && (Hs.state === "play" || Hs.state === "crashed")) {
          e.preventDefault();
          instantReset();
        }
      }, true);
    }

    syncPauseButtonLabel();
  }

  window.KRAZON_PRACTICE = {
    enable,
    disable,
    isActive: () => state.active,
    instantReset,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindButtons);
  } else {
    bindButtons();
  }
  window.addEventListener("load", bindButtons);
  requestAnimationFrame(tick);
})();
