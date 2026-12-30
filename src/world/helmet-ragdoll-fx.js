(() => {
  "use strict";

  let prevCrashed = false;
  let lastImpactMs = 0;
  let dustTimer = 0;
  let installed = false;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  // Kaza / ragdoll fiziğine ekstra canlı sekme, sürtünme ve toz/kıvılcım tepkisi
  function enhanceRagdoll(dt) {
    if (typeof Hs === "undefined" || typeof et === "undefined" || typeof kt === "undefined") return;
    if (!et.crashed) {
      prevCrashed = false;
      dustTimer = 0;
      return;
    }

    const now = performance.now();
    const safeDt = dt > 0 && dt < 0.08 ? dt : 1 / 60;
    const pts = kt.pts || [];

    // Kaza ilk anında ekstra kamera sarsıntısı + kıvılcım patlaması
    if (!prevCrashed) {
      prevCrashed = true;
      lastImpactMs = now;
      if (typeof Bt !== "undefined") {
        Bt.trauma = Math.min(1, Math.max(Bt.trauma || 0, 0.58));
      }
      const head = pts.find((p) => p.n === "head");
      if (head && typeof Et !== "undefined" && Et.burst) {
        try {
          Et.burst(head.x, Math.max(0.08, head.y), "spark", 12);
          Et.burst(head.x, Math.max(0.05, head.y), "smoke", 8);
        } catch (_) {}
      }
    }

    // Ragdoll eklemleri yere temas ettiğinde gerçekçi sekme sönümlemesi + toz izi
    dustTimer += safeDt;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (!p) continue;
      const vx = p.x - (p.rx || p.x);
      const vy = p.y - (p.ry || p.y);
      const speed = Math.hypot(vx, vy);

      // Kask ve eklemler yere çarpınca hafif kıvılcım / toz
      if (p.y <= 0.11 && speed > 0.015) {
        // Sürtünmeyle kontrollü yavaşlama + doğal sekme
        const drag = p.n === "head" ? 0.88 : 0.84;
        p.rx = p.x - vx * drag;
        if (Math.abs(vy) > 0.028) {
          p.ry = p.y + vy * 0.28;
        }

        if (dustTimer > 0.075 && now - lastImpactMs > 80 && typeof Et !== "undefined" && Et.burst) {
          try {
            if (p.n === "head" && speed > 0.04) {
              Et.burst(p.x, 0.08, "spark", 4);
            } else if (speed > 0.03) {
              Et.burst(p.x, 0.04, "smoke", 2);
            }
          } catch (_) {}
          dustTimer = 0;
        }
      }
    }
  }

  // Sürüşte kask vizöründe dinamik parlaklık yansıması (kask tipine göre hafif ışık çizgisi)
  function drawHelmetVisorShine() {
    if (typeof Lt === "undefined" || typeof et === "undefined" || typeof W === "undefined") return;
    if (typeof Hs === "undefined" || (Hs.state !== "play" && Hs.state !== "title")) return;
    if (et.crashed) return;
    if (typeof _t !== "function" || typeof Jt !== "function" || typeof Vt === "undefined") return;
    if (!W.data || !W.data.rider) return;

    const hs = W.data.rider.hstyle || "full";
    if (hs === "none" || hs === "cap" || hs === "capback" || hs === "beanie") return;

    const ang = clamp(et.th || 0, -0.4, 1.3);
    const hx = et.x + Math.cos(ang) * 0.34 - Math.sin(ang) * 1.18;
    const hy = (et.hr || 0) + Math.sin(ang) * 0.34 + Math.cos(ang) * 1.18;
    const sx = _t(hx);
    const sy = Jt(hy);
    const pulse = 0.22 + 0.14 * Math.sin((typeof Bt !== "undefined" ? Bt.t : 0) * 3.1);

    Lt.save();
    Lt.globalCompositeOperation = "lighter";
    const g = Lt.createRadialGradient(sx, sy, 1, sx, sy, 16 * (typeof Gt !== "undefined" ? Gt : 1));
    g.addColorStop(0, `rgba(255,255,255,${pulse.toFixed(2)})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    Lt.fillStyle = g;
    Lt.beginPath();
    Lt.arc(sx, sy, 16 * (typeof Gt !== "undefined" ? Gt : 1), 0, Math.PI * 2);
    Lt.fill();
    Lt.restore();
  }

  function install() {
    if (installed || typeof window.Yt !== "function") return;
    installed = true;
    const origYt = window.Yt;
    window.Yt = function (t, dt) {
      try { enhanceRagdoll(dt); } catch (_) {}
      origYt(t, dt);
      try { drawHelmetVisorShine(); } catch (_) {}
    };
  }

  window.KRAZON_RAGDOLL_FX = {
    version: "1.0",
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", install);
  } else {
    install();
  }
  window.addEventListener("load", install);
})();
