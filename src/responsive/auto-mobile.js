(() => {
  "use strict";

  const root = document.documentElement;
  const MOBILE_UA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  let rotateHintEl = null;

  function isTouchDevice() {
    return (
      "ontouchstart" in window ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)
    );
  }

  function isMobileDevice() {
    const w = window.innerWidth || 1024;
    const h = window.innerHeight || 768;
    const shortSide = Math.min(w, h);
    return (
      MOBILE_UA.test(navigator.userAgent || "") ||
      (isTouchDevice() && shortSide <= 900) ||
      w <= 820
    );
  }

  function ensureRotateHint() {
    if (rotateHintEl || !document.body) return;
    rotateHintEl = document.createElement("div");
    rotateHintEl.id = "kzRotateHint";
    rotateHintEl.setAttribute("role", "dialog");
    rotateHintEl.setAttribute("aria-label", "Ekranı yatay çevirin");
    rotateHintEl.innerHTML =
      '<div class="kz-rh-card">' +
      '<div class="kz-rh-icon">📱</div>' +
      "<h3>Yatay Ekran Önerilir</h3>" +
      "<p>En iyi sürüş, garaj ve dokunmatik kontrol deneyimi için telefonunu yatay çevir.</p>" +
      '<button type="button" id="kzRotateDismiss">Yine de Dikey Oyna</button>' +
      "</div>";
    document.body.appendChild(rotateHintEl);
    const btn = document.getElementById("kzRotateDismiss");
    if (btn) {
      btn.addEventListener("click", () => {
        root.classList.add("kz-rotate-dismissed");
        try { sessionStorage.setItem("kz_rotate_ok", "1"); } catch (_) {}
      });
    }
    try {
      if (sessionStorage.getItem("kz_rotate_ok") === "1") {
        root.classList.add("kz-rotate-dismissed");
      }
    } catch (_) {}
  }

  function updateViewportAndClasses() {
    const mobile = isMobileDevice();
    const touch = isTouchDevice();
    const w = (window.visualViewport && window.visualViewport.width) || window.innerWidth || 1024;
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 768;
    const portrait = h > w * 1.05;

    root.style.setProperty("--kz-vh", `${(h * 0.01).toFixed(3)}px`);
    root.classList.toggle("kz-mobile", mobile);
    root.classList.toggle("kz-touch", !!touch);
    root.classList.toggle("kz-compact", w <= 900 || h <= 520);
    root.classList.toggle("kz-portrait", portrait);
    root.classList.toggle("kz-landscape", !portrait);

    if (mobile) {
      ensureRotateHint();
      // Enable touch toggle automatically on mobile devices
      if (typeof W !== "undefined" && W.data && !W.data.__kzAutoMobileInit) {
        W.data.__kzAutoMobileInit = true;
        W.data.touchToggle = "on";
        // Protect mid/low RAM phones from frame drops automatically
        if (navigator.deviceMemory && navigator.deviceMemory <= 3 && W.data.quality === "high") {
          W.data.quality = "medium";
        }
        try { W.save(); } catch (_) {}
      }
      // Show touch controls element if present during gameplay
      const touchEl = document.getElementById("touch");
      if (touchEl && typeof Hs !== "undefined" && Hs.state === "play") {
        touchEl.hidden = false;
      }
    }
  }

  function bindTouchHapticsAndGuards() {
    // Prevent accidental pinch/double-tap zoom on iOS Safari during gameplay
    document.addEventListener(
      "gesturestart",
      (e) => {
        if (root.classList.contains("kz-mobile")) e.preventDefault();
      },
      { passive: false }
    );

    // Subtle haptic tap feedback on mobile buttons
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (!root.classList.contains("kz-mobile")) return;
        const btn = e.target && e.target.closest ? e.target.closest("button, .spot") : null;
        if (btn && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          try { navigator.vibrate(10); } catch (_) {}
        }
      },
      { passive: true }
    );

    // Try locking orientation gently when entering fullscreen on Android
    const tryLandscapeLock = () => {
      if (!isMobileDevice()) return;
      try {
        if (screen.orientation && typeof screen.orientation.lock === "function") {
          screen.orientation.lock("landscape").catch(() => {});
        }
      } catch (_) {}
    };
    document.addEventListener("fullscreenchange", tryLandscapeLock);
  }

  function init() {
    updateViewportAndClasses();
    bindTouchHapticsAndGuards();

    window.addEventListener("resize", updateViewportAndClasses, { passive: true });
    window.addEventListener("orientationchange", () => {
      setTimeout(updateViewportAndClasses, 80);
      setTimeout(updateViewportAndClasses, 280);
    }, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", updateViewportAndClasses, { passive: true });
    }
  }

  window.KRAZON_MOBILE = {
    isMobile: isMobileDevice,
    isTouch: isTouchDevice,
    refresh: updateViewportAndClasses,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
