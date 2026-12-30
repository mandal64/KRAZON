(() => {
  "use strict";

  const HIDDEN_IDS = ["hud", "hudBar", "touch"];

  function forceHideInGameUI() {
    for (const id of HIDDEN_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (!el.hidden) el.hidden = true;
      if (el.style.display !== "none" || el.style.getPropertyPriority("display") !== "important") {
        el.style.setProperty("display", "none", "important");
      }
    }
  }

  function installCleanPlay() {
    forceHideInGameUI();

    if (typeof cs !== "undefined" && cs && !cs.__cleanHudStubbed) {
      cs.__cleanHudStubbed = true;
      cs.updateHud = function () {};
    }

    if (!window.__krazonCleanKeys) {
      window.__krazonCleanKeys = true;
      window.addEventListener("keydown", (e) => {
        if (typeof Hs === "undefined") return;
        if (e.repeat) return;

        // ESC or P toggles compact pause menu during gameplay
        if (Hs.state === "play" && (e.code === "Escape" || e.code === "KeyP")) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (typeof zs === "function") zs();
          return;
        }
        if (Hs.state === "paused" && (e.code === "Escape" || e.code === "KeyP")) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (typeof Is === "function") Is();
          forceHideInGameUI();
          return;
        }

        // Compact Kaybettin menu keyboard shortcuts
        if (Hs.state === "end") {
          if (e.code === "KeyR" || e.code === "Enter" || e.code === "Space") {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (typeof $s === "function") $s(Hs.mode || "free");
            forceHideInGameUI();
          } else if (e.code === "Escape") {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (typeof js === "function") js();
            forceHideInGameUI();
          }
        }
      }, true);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installCleanPlay);
  } else {
    installCleanPlay();
  }
  window.addEventListener("load", installCleanPlay);
})();
