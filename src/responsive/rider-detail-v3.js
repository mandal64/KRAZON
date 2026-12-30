(() => {
  "use strict";

  // Helper: body scale matching rider-enhancements.js
  function bodyScale(e) {
    const bt = (e && e.bodytype) || "athletic";
    return bt === "heavy" ? 1.22 : bt === "lean" ? 0.89 : 1.05;
  }

  // Smooth perpendicular linear-gradient cylindrical shading along a segment
  function smoothLimbGrad(x1, y1, x2, y2, halfW, darkAlpha, lightAlpha) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const len = Math.hypot(vx, vy) || 1;
    const nx = -vy / len;
    const ny = vx / len;
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    const g = Lt.createLinearGradient(
      mx - nx * halfW, my - ny * halfW,
      mx + nx * halfW, my + ny * halfW
    );
    g.addColorStop(0, `rgba(0,0,0,${darkAlpha})`);
    g.addColorStop(0.45, "rgba(0,0,0,0)");
    g.addColorStop(0.82, `rgba(255,255,255,${lightAlpha})`);
    g.addColorStop(1, `rgba(255,255,255,${(lightAlpha * 0.5).toFixed(3)})`);
    return g;
  }

  // Helper: draw soft rounded capsule stroke for subtle smooth limb shading
  function softEdgeShade(x1, y1, x2, y2, offsetDist, width, color, alpha) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const len = Math.hypot(vx, vy) || 1;
    const nx = -vy / len;
    const ny = vx / len;
    Lt.save();
    Lt.globalAlpha *= alpha;
    Lt.strokeStyle = color;
    Lt.lineWidth = width;
    Lt.lineCap = "round";
    Lt.beginPath();
    Lt.moveTo(x1 + nx * offsetDist, y1 + ny * offsetDist);
    Lt.lineTo(x2 + nx * offsetDist, y2 + ny * offsetDist);
    Lt.stroke();
    Lt.restore();
  }

  // =========================================================================
  // 1. ULTRA-DETAILED EYE & SCULPTED BROW (ko)
  // =========================================================================
  window.ko = function (t, e, o) {
    Lt.save();
    // Soft eye socket shadow
    Lt.fillStyle = "rgba(40,20,12,0.18)";
    Lt.beginPath();
    Lt.ellipse(e, o + 0.004, 0.016, 0.011, -0.04, 0, Math.PI * 2);
    Lt.fill();

    // Almond sclera
    Lt.fillStyle = "#F7F9FC";
    Lt.beginPath();
    Lt.ellipse(e, o, 0.0132, 0.007, -0.04, 0, Math.PI * 2);
    Lt.fill();

    Lt.save();
    Lt.beginPath();
    Lt.ellipse(e, o, 0.0132, 0.007, -0.04, 0, Math.PI * 2);
    Lt.clip();
    // Upper eyelid shadow cast on sclera
    Lt.fillStyle = "rgba(18,22,30,0.22)";
    Lt.fillRect(e - 0.02, o + 0.0028, 0.04, 0.01);

    // Layered iris
    Lt.fillStyle = "#1E1610";
    Lt.beginPath();
    Lt.arc(e + 0.0024, o - 0.0002, 0.0056, 0, Math.PI * 2);
    Lt.fill();
    Lt.fillStyle = "#4E3724";
    Lt.beginPath();
    Lt.arc(e + 0.0024, o - 0.0005, 0.0042, 0, Math.PI * 2);
    Lt.fill();

    // Deep pupil
    Lt.fillStyle = "#06070A";
    Lt.beginPath();
    Lt.arc(e + 0.0028, o - 0.0002, 0.0027, 0, Math.PI * 2);
    Lt.fill();

    // Dual catchlights
    Lt.fillStyle = "#FFFFFF";
    Lt.beginPath();
    Lt.arc(e + 0.0048, o + 0.0024, 0.0016, 0, Math.PI * 2);
    Lt.fill();
    Lt.beginPath();
    Lt.arc(e + 0.0008, o - 0.0022, 0.00085, 0, Math.PI * 2);
    Lt.fill();
    Lt.restore();

    // Bold upper eyelid / lash line
    Lt.strokeStyle = "rgba(14,12,14,0.92)";
    Lt.lineWidth = 0.0028;
    Lt.lineCap = "round";
    Lt.beginPath();
    Lt.moveTo(e - 0.0135, o + 0.0012);
    Lt.quadraticCurveTo(e + 0.001, o + 0.0085, e + 0.014, o + 0.0004);
    Lt.stroke();

    // Lower lid contour
    Lt.strokeStyle = "rgba(60,32,22,0.34)";
    Lt.lineWidth = 0.0015;
    Lt.beginPath();
    Lt.moveTo(e - 0.009, o - 0.0052);
    Lt.quadraticCurveTo(e + 0.002, o - 0.0074, e + 0.011, o - 0.0046);
    Lt.stroke();

    // Sculpted tapered eyebrow
    Lt.fillStyle = "rgba(22,15,12,0.92)";
    Lt.beginPath();
    Lt.moveTo(e - 0.018, o + 0.018);
    Lt.quadraticCurveTo(e + 0.001, o + 0.0255, e + 0.0195, o + 0.0155);
    Lt.lineTo(e + 0.0185, o + 0.0118);
    Lt.quadraticCurveTo(e + 0.001, o + 0.0195, e - 0.017, o + 0.0132);
    Lt.closePath();
    Lt.fill();
    Lt.restore();
  };

  // =========================================================================
  // 2. DETAILED HEAD, FACE, EAR, JAW & NOSE CONTOUR (xo)
  // =========================================================================
  window.xo = function (t) {
    const e = uo(t);
    const fullBalaclava = "on" === t.mask || "twopiece" === t.mask;
    const headPoly = [
      -0.105, 0.02, -0.11, -0.05, -0.07, -0.1, -0.02, -0.125, 0.04, -0.13,
      0.085, -0.122, 0.1, -0.1, 0.103, -0.082, 0.112, -0.074, 0.11, -0.06,
      0.12, -0.048, 0.134, -0.028, 0.124, -0.012, 0.112, 0.004, 0.112, 0.03,
      0.106, 0.07, 0.085, 0.12, 0.02, 0.152, -0.06, 0.14, -0.105, 0.085,
    ];
    oo(headPoly, e, true);

    Lt.save();
    Pe(headPoly);
    Lt.clip();
    const faceGrad = Lt.createLinearGradient(-0.08, -0.11, 0.12, 0.11);
    faceGrad.addColorStop(0, "rgba(0,0,0,0.20)");
    faceGrad.addColorStop(0.45, "rgba(0,0,0,0.03)");
    faceGrad.addColorStop(0.82, "rgba(255,235,215,0.12)");
    faceGrad.addColorStop(1, "rgba(255,245,235,0.22)");
    Lt.fillStyle = faceGrad;
    Lt.fillRect(-0.14, -0.16, 0.3, 0.34);

    if (!fullBalaclava) {
      Lt.fillStyle = "rgba(255,230,205,0.14)";
      Lt.beginPath();
      Lt.ellipse(0.066, -0.026, 0.032, 0.022, -0.22, 0, Math.PI * 2);
      Lt.fill();
      Lt.strokeStyle = "rgba(255,242,225,0.22)";
      Lt.lineWidth = 0.004;
      Lt.lineCap = "round";
      Lt.beginPath();
      Lt.moveTo(0.108, 0.006);
      Lt.lineTo(0.126, -0.026);
      Lt.stroke();
      Lt.fillStyle = "rgba(0,0,0,0.18)";
      Lt.beginPath();
      Lt.ellipse(0.015, -0.118, 0.075, 0.022, 0.12, 0, Math.PI * 2);
      Lt.fill();
    }
    Lt.restore();

    if (!fullBalaclava) {
      Lt.save();
      Lt.strokeStyle = f(t.skin, "#000000", 0.28);
      Lt.lineWidth = 0.0052;
      Lt.lineCap = "round";
      Lt.beginPath();
      Lt.moveTo(-0.028, -0.075);
      Lt.quadraticCurveTo(0.04, -0.112, 0.094, -0.098);
      Lt.stroke();

      Lt.strokeStyle = f(t.skin, "#000000", 0.14);
      Lt.lineWidth = 0.0036;
      Lt.beginPath();
      Lt.moveTo(0.026, -0.045);
      Lt.quadraticCurveTo(0.056, -0.052, 0.082, -0.04);
      Lt.stroke();

      // Detailed ear
      Lt.fillStyle = f(t.skin, "#000000", 0.08);
      Lt.beginPath();
      Lt.ellipse(-0.018, -0.012, 0.015, 0.024, -0.18, 0, Math.PI * 2);
      Lt.fill();
      Lt.fillStyle = f(t.skin, "#000000", 0.22);
      Lt.beginPath();
      Lt.ellipse(-0.017, -0.013, 0.0075, 0.013, -0.18, 0, Math.PI * 2);
      Lt.fill();
      Lt.strokeStyle = f(t.skin, "#000000", 0.34);
      Lt.lineWidth = 0.004;
      Lt.beginPath();
      Lt.arc(-0.018, -0.012, 0.016, 0.75, 4.45);
      Lt.stroke();
      Lt.strokeStyle = "rgba(255,235,215,0.28)";
      Lt.lineWidth = 0.0024;
      Lt.beginPath();
      Lt.arc(-0.018, -0.008, 0.011, 1.4, 3.6);
      Lt.stroke();

      if ("off" === (t.mask || "off")) {
        Lt.fillStyle = f(t.skin, "#000000", 0.36);
        Lt.beginPath();
        Lt.ellipse(0.118, -0.036, 0.0045, 0.0024, -0.25, 0, Math.PI * 2);
        Lt.fill();
        Lt.strokeStyle = "rgba(75,35,28,0.68)";
        Lt.lineWidth = 0.0046;
        Lt.lineCap = "round";
        Lt.beginPath();
        Lt.moveTo(0.083, -0.078);
        Lt.quadraticCurveTo(0.097, -0.075, 0.109, -0.076);
        Lt.stroke();
        Lt.strokeStyle = "rgba(0,0,0,0.18)";
        Lt.lineWidth = 0.0028;
        Lt.beginPath();
        Lt.moveTo(0.091, -0.087);
        Lt.lineTo(0.104, -0.086);
        Lt.stroke();
      }
      Lt.restore();
    }

    ko(0, 0.088, 0.004);
    mo(t, 0.09, 0.006);
  };

  // =========================================================================
  // 3. ANATOMICAL ARMS, FOREARMS, SLEEVES & ARTICULATED GLOVES (ho)
  // =========================================================================
  window.ho = function (t, e, o, a, i, l) {
    const n = l || 0;
    if (n > 0.01) o = { x: o.x + 0.01 * n, y: o.y + 0.012 * n };
    const r = a.top || "tee";
    const h = i ? a.jerseyFar : a.jersey;
    const c = i ? a.skinFar : a.skin;
    const d = "off" === a.glove ? c : i ? a.glovesFar : a.gloves;
    const p = !i;
    const bs = bodyScale(a);

    if (Je(r)) {
      Ze(
        [
          [t.x, t.y, e.x, e.y, 0.075 * bs, 0.062 * bs, 0.011],
          [e.x, e.y, o.x, o.y, 0.062 * bs, 0.047 * bs, 0.011],
        ],
        c,
        p
      );

      // Subtle smooth anatomical muscle contour (no harsh stripe!)
      if (!i) {
        Lt.save();
        // Smooth bicep/tricep shadow gradient along arm
        softEdgeShade(t.x, t.y, e.x, e.y, -0.018 * bs, 0.024 * bs, "rgba(0,0,0,1)", 0.07);
        softEdgeShade(e.x, e.y, o.x, o.y, -0.014 * bs, 0.019 * bs, "rgba(0,0,0,1)", 0.06);

        // Delicate bicep peak contour line
        Lt.strokeStyle = f(c, "#000000", 0.24);
        Lt.lineWidth = 0.0036;
        Lt.lineCap = "round";
        Lt.beginPath();
        Lt.moveTo(s(t.x, e.x, 0.34), s(t.y, e.y, 0.34) - 0.007 * bs);
        Lt.quadraticCurveTo(
          s(t.x, e.x, 0.58),
          s(t.y, e.y, 0.58) - 0.013 * bs,
          s(t.x, e.x, 0.86),
          s(t.y, e.y, 0.86) - 0.005 * bs
        );
        Lt.stroke();

        // Forearm tendon line
        Lt.strokeStyle = f(c, "#000000", 0.19);
        Lt.lineWidth = 0.003;
        Lt.beginPath();
        Lt.moveTo(s(e.x, o.x, 0.18), s(e.y, o.y, 0.18) - 0.005);
        Lt.quadraticCurveTo(
          s(e.x, o.x, 0.48),
          s(e.y, o.y, 0.48) - 0.008,
          s(e.x, o.x, 0.78),
          s(e.y, o.y, 0.78) - 0.003
        );
        Lt.stroke();

        // Soft elbow crease highlight
        Lt.strokeStyle = "rgba(255,240,220,0.18)";
        Lt.lineWidth = 0.0035;
        Lt.beginPath();
        Lt.arc(e.x, e.y, 0.013 * bs, -0.7, 0.7);
        Lt.stroke();

        // Sleek sport wristwatch
        const wx = s(e.x, o.x, 0.83);
        const wy = s(e.y, o.y, 0.83);
        const wang = Math.atan2(o.y - e.y, o.x - e.x);
        Lt.save();
        Lt.translate(wx, wy);
        Lt.rotate(wang);
        Lt.fillStyle = "#161920";
        Me(-0.011, -0.028 * bs, 0.022, 0.056 * bs, 0.005);
        Lt.fill();
        Lt.fillStyle = "#D4DAE3";
        Me(-0.0085, -0.0135, 0.017, 0.027, 0.0045);
        Lt.fill();
        Lt.strokeStyle = "#101217";
        Lt.lineWidth = 0.002;
        Lt.stroke();
        Lt.fillStyle = "#0F1218";
        Me(-0.006, -0.01, 0.012, 0.02, 0.003);
        Lt.fill();
        Lt.strokeStyle = "rgba(255,255,255,0.45)";
        Lt.lineWidth = 0.0018;
        Lt.beginPath();
        Lt.moveTo(-0.004, 0.007);
        Lt.lineTo(0.004, -0.004);
        Lt.stroke();
        Lt.fillStyle = "#C5CCD8";
        Lt.fillRect(-0.002, -0.016, 0.004, 0.003);
        Lt.restore();
        Lt.restore();
      }

      // Short sleeve with smooth natural drape folds & stitched cuff
      const ax = s(t.x, e.x, 0.65);
      const ay = s(t.y, e.y, 0.65);
      Ze([[t.x, t.y, ax, ay, 0.135 * bs, 0.122 * bs, 0.006, 1]], h, p, false);

      if (!i) {
        // Very subtle soft sleeve contour gradient
        Lt.save();
        const svx = ax - t.x;
        const svy = ay - t.y;
        const slen = Math.hypot(svx, svy) || 1;
        const snx = -svy / slen;
        const sny = svx / slen;
        Lt.strokeStyle = smoothLimbGrad(t.x, t.y, ax, ay, 0.062 * bs, 0.12, 0.08);
        Lt.lineWidth = 0.118 * bs;
        Lt.lineCap = "round";
        Lt.beginPath();
        Lt.moveTo(t.x, t.y);
        Lt.lineTo(ax, ay);
        Lt.stroke();

        // Crisp natural sleeve crease folds
        Lt.strokeStyle = "rgba(0,0,0,0.18)";
        Lt.lineWidth = 0.0032;
        Lt.lineCap = "round";
        for (const fOff of [-0.016, 0.014]) {
          Lt.beginPath();
          Lt.moveTo(s(t.x, ax, 0.42) + snx * fOff, s(t.y, ay, 0.42) + sny * fOff);
          Lt.quadraticCurveTo(
            s(t.x, ax, 0.68) + snx * (fOff + 0.005),
            s(t.y, ay, 0.68) + sny * (fOff + 0.005),
            s(t.x, ax, 0.91) + snx * (fOff * 0.65),
            s(t.y, ay, 0.91) + sny * (fOff * 0.65)
          );
          Lt.stroke();
        }
        // Double-stitched cuff hem
        Lt.strokeStyle = "rgba(0,0,0,0.28)";
        Lt.lineWidth = 0.003;
        Lt.beginPath();
        Lt.moveTo(ax - snx * 0.056 * bs, ay - sny * 0.056 * bs);
        Lt.lineTo(ax + snx * 0.056 * bs, ay + sny * 0.056 * bs);
        Lt.stroke();
        Lt.strokeStyle = "rgba(0,0,0,0.14)";
        Lt.lineWidth = 0.002;
        Lt.setLineDash([0.007, 0.005]);
        Lt.beginPath();
        Lt.moveTo(ax - snx * 0.054 * bs - (svx / slen) * 0.01, ay - sny * 0.054 * bs - (svy / slen) * 0.01);
        Lt.lineTo(ax + snx * 0.054 * bs - (svx / slen) * 0.01, ay + sny * 0.054 * bs - (svy / slen) * 0.01);
        Lt.stroke();
        Lt.setLineDash([]);
        Lt.restore();
      }
    } else {
      // Long sleeve
      const sleeveBase = r === "azflag" ? (i ? "#0082A3" : "#00B5E2") : h;
      Ze(
        [
          [t.x, t.y, e.x, e.y, (Xe(r) ? 0.1 : 0.087) * bs, (Xe(r) ? 0.086 : 0.073) * bs, 0.012],
          [e.x, e.y, o.x, o.y, (Xe(r) ? 0.086 : 0.073) * bs, 0.062 * bs, 0.012],
        ],
        sleeveBase,
        p
      );

      // Subtle elbow creases
      if (!i) {
        Lt.save();
        Lt.strokeStyle = "rgba(0,0,0,0.18)";
        Lt.lineWidth = 0.0034;
        Lt.lineCap = "round";
        for (const df of [-0.015, 0, 0.015]) {
          Lt.beginPath();
          Lt.moveTo(s(t.x, e.x, 0.86) - 0.013, s(t.y, e.y, 0.86) + df);
          Lt.quadraticCurveTo(e.x, e.y + df + 0.007, s(e.x, o.x, 0.18) + 0.009, s(e.y, o.y, 0.18) + df * 0.8);
          Lt.stroke();
        }
        Lt.restore();
      }

      const dx = o.x - e.x;
      const dy = o.y - e.y;
      if (r === "tech" || r === "track" || r === "qarabag" || r === "baku" || r === "azflag") {
        const p1 = { x: e.x + 0.8 * dx, y: e.y + 0.8 * dy };
        const p2 = { x: e.x + 0.93 * dx, y: e.y + 0.93 * dy };
        Lt.strokeStyle =
          r === "azflag" ? (i ? "#A81D26" : "#EF3340") : i ? f(a.jersey2, "#1C2230", 0.38) : a.jersey2;
        Lt.lineWidth = 0.068 * bs;
        Lt.lineCap = "butt";
        Lt.beginPath();
        Lt.moveTo(p1.x, p1.y);
        Lt.lineTo(p2.x, p2.y);
        Lt.stroke();
      }
      if (r === "track" || r === "qarabag") {
        const stripeCol = i ? f(a.jersey2, "#1C2230", 0.38) : a.jersey2;
        Lt.strokeStyle = stripeCol;
        Lt.lineWidth = 0.007;
        Lt.lineCap = "round";
        for (const off of [0.018, 0.034]) {
          const perp = (pA, pB) => {
            const vx = pB.x - pA.x;
            const vy = pB.y - pA.y;
            const len = Math.hypot(vx, vy) || 1;
            return { x: (-vy / len) * off, y: (vx / len) * off };
          };
          const a1 = perp(t, e);
          const a2 = perp(e, o);
          Lt.beginPath();
          Lt.moveTo(t.x + a1.x, t.y + a1.y);
          Lt.lineTo(e.x + (a1.x + a2.x) / 2, e.y + (a1.y + a2.y) / 2);
          Lt.lineTo(e.x + 0.8 * dx + a2.x, e.y + 0.8 * dy + a2.y);
          Lt.stroke();
        }
      }
    }

    // Articulated Hand / Armored Moto Glove
    const ang = 0.8 * n - 0.3;
    Lt.save();
    Lt.translate(o.x + 0.004, o.y + 0.008);
    Lt.rotate(ang);

    if ("off" === a.glove) {
      Lt.fillStyle = c;
      Lt.beginPath();
      Lt.moveTo(-0.028, -0.022);
      Lt.quadraticCurveTo(0.01, -0.032, 0.04, -0.018);
      Lt.quadraticCurveTo(0.052, 0, 0.042, 0.022);
      Lt.quadraticCurveTo(0.015, 0.034, -0.026, 0.022);
      Lt.closePath();
      Lt.fill();
      if (p) {
        Lt.strokeStyle = Ve;
        Lt.lineWidth = 0.0055;
        Lt.stroke();
      }
      Lt.fillStyle = f(c, "#000000", 0.06);
      Lt.beginPath();
      Lt.ellipse(0.004, -0.028, 0.018, 0.011, 0.45, 0, Math.PI * 2);
      Lt.fill();
      if (p) {
        Lt.strokeStyle = Ve;
        Lt.lineWidth = 0.0042;
        Lt.stroke();
      }
      Lt.strokeStyle = f(c, "#000000", 0.32);
      Lt.lineWidth = 0.0028;
      for (const fy of [-0.01, 0.002, 0.013]) {
        Lt.beginPath();
        Lt.moveTo(0.022, fy);
        Lt.lineTo(0.043, fy - 0.002);
        Lt.stroke();
      }
    } else {
      const gStyle = a.glovestyle || "mx";
      Lt.fillStyle = d;
      Lt.beginPath();
      Lt.moveTo(-0.038, -0.024);
      Lt.lineTo(0.018, -0.033);
      Lt.quadraticCurveTo(0.048, -0.026, 0.052, -0.004);
      Lt.quadraticCurveTo(0.051, 0.026, 0.022, 0.034);
      Lt.lineTo(-0.038, 0.025);
      Lt.closePath();
      Lt.fill();
      if (p) {
        Lt.strokeStyle = Ve;
        Lt.lineWidth = 0.0058;
        Lt.stroke();
      }
      // Thumb
      Lt.fillStyle = f(d, "#000000", 0.14);
      Lt.beginPath();
      Lt.ellipse(0.002, -0.03, 0.02, 0.011, 0.48, 0, Math.PI * 2);
      Lt.fill();
      if (p) {
        Lt.strokeStyle = Ve;
        Lt.lineWidth = 0.0042;
        Lt.stroke();
      }
      // Neoprene wrist cuff + Velcro strap + alloy snap
      Lt.fillStyle = f(d, "#000000", 0.42);
      Me(-0.044, -0.027, 0.022, 0.054, 0.006);
      Lt.fill();
      Lt.fillStyle = f(d, "#ffffff", 0.12);
      Me(-0.041, -0.011, 0.016, 0.022, 0.004);
      Lt.fill();
      Lt.fillStyle = "#CFD6E2";
      Lt.beginPath();
      Lt.arc(-0.033, 0, 0.0032, 0, Math.PI * 2);
      Lt.fill();

      if (gStyle === "mx") {
        // Armored carbon/TPU knuckle pods
        Lt.fillStyle = "#161920";
        Me(-0.006, 0.004, 0.036, 0.024, 0.007);
        Lt.fill();
        for (const kx of [0.001, 0.012, 0.022]) {
          Lt.fillStyle = "#2E3440";
          Lt.beginPath();
          Lt.ellipse(kx, 0.016, 0.0052, 0.0085, 0, 0, Math.PI * 2);
          Lt.fill();
          Lt.fillStyle = "rgba(255,255,255,0.38)";
          Lt.beginPath();
          Lt.arc(kx + 0.0015, 0.019, 0.0022, 0, Math.PI * 2);
          Lt.fill();
        }
        Lt.fillStyle = f(d, "#000000", 0.35);
        Me(-0.006, -0.018, 0.028, 0.014, 0.004);
        Lt.fill();
      } else {
        Lt.strokeStyle = "rgba(255,255,255,0.3)";
        Lt.lineWidth = 0.0036;
        Lt.beginPath();
        Lt.moveTo(-0.012, -0.014);
        Lt.lineTo(0.028, -0.014);
        Lt.moveTo(-0.012, 0.014);
        Lt.lineTo(0.026, 0.014);
        Lt.stroke();
      }

      Lt.strokeStyle = "rgba(0,0,0,0.58)";
      Lt.lineWidth = 0.0034;
      for (const fy of [-0.013, -0.001, 0.011]) {
        Lt.beginPath();
        Lt.moveTo(0.022, fy);
        Lt.quadraticCurveTo(0.036, fy + 0.002, 0.049, fy - 0.002);
        Lt.stroke();
      }
      Lt.strokeStyle = "rgba(255,255,255,0.16)";
      Lt.lineWidth = 0.0024;
      Lt.beginPath();
      Lt.moveTo(0.03, 0.022);
      Lt.lineTo(0.044, 0.016);
      Lt.stroke();
    }
    Lt.restore();
  };

  // =========================================================================
  // 4. ATHLETIC 3D-SHADED TORSO, FOLDS, SEAMS & COLLAR DEPTH (fo)
  // =========================================================================
  window.fo = function (t, e) {
    const o = t.torsoA;
    const sSin = Math.sin(o);
    const aCos = Math.cos(o);
    const i = aCos;
    const l = -sSin;
    const n = t.hip;
    const r = t.sh;
    const h = e.top || "tee";
    const bs = bodyScale(e);

    if (!((t.stand || 0) > 0.3)) {
      Lt.fillStyle = e.pants;
      Lt.beginPath();
      Lt.ellipse(n.x + 0.014 * i, n.y + 0.015, 0.095 * bs, 0.082, o, 0, Math.PI * 2);
      Lt.fill();
      Lt.strokeStyle = Ve;
      Lt.lineWidth = 0.006;
      Lt.stroke();
    }

    // Clean, compact, natural human neck seated seamlessly between collar and jaw/helmet
    const neckCol = "on" === e.mask ? e.maskc : e.skin;
    const nScale = Math.min(1.06, bs);
    const nx1 = r.x + 0.008 * i;
    const ny1 = r.y + 0.008 * l;
    const nx2 = t.head.x;
    const ny2 = t.head.y - 0.008;
    const ndx = nx2 - nx1, ndy = ny2 - ny1;
    const nLen = Math.hypot(ndx, ndy) || 0.095;
    const nux = ndx / nLen, nuy = ndy / nLen;
    const npx = nuy, npy = -nux;
    const halfBase = 0.056 * nScale;
    const halfTop  = 0.044 * nScale;
    Lt.save();
    Lt.beginPath();
    Lt.moveTo(nx1 - npx * (halfBase * 1.15) - nux * 0.018, ny1 - npy * (halfBase * 1.15) - nuy * 0.018);
    Lt.lineTo(nx2 - npx * halfTop + nux * 0.014, ny2 - npy * halfTop + nuy * 0.014);
    Lt.lineTo(nx2 + npx * halfTop + nux * 0.014, ny2 + npy * halfTop + nuy * 0.014);
    Lt.lineTo(nx1 + npx * (halfBase * 1.05) - nux * 0.018, ny1 + npy * (halfBase * 1.05) - nuy * 0.018);
    Lt.closePath();
    Lt.fillStyle = neckCol;
    Lt.fill();
    // Soft cylindrical lighting + natural cast jaw shadow (zero harsh cartoon strokes)
    const neckG = Lt.createLinearGradient(
      (nx1 + nx2) * 0.5 - npx * halfBase, (ny1 + ny2) * 0.5 - npy * halfBase,
      (nx1 + nx2) * 0.5 + npx * halfBase, (ny1 + ny2) * 0.5 + npy * halfBase
    );
    neckG.addColorStop(0.0, "rgba(0,0,0,0.28)");
    neckG.addColorStop(0.46, "rgba(0,0,0,0.05)");
    neckG.addColorStop(0.84, "rgba(255,242,228,0.10)");
    neckG.addColorStop(1.0, "rgba(255,248,238,0.16)");
    Lt.fillStyle = neckG;
    Lt.fill();
    const jawG = Lt.createLinearGradient(nx2, ny2, nx1, ny1);
    jawG.addColorStop(0.0, "rgba(0,0,0,0.34)");
    jawG.addColorStop(0.50, "rgba(0,0,0,0.08)");
    jawG.addColorStop(1.0, "rgba(0,0,0,0.0)");
    Lt.fillStyle = jawG;
    Lt.fill();
    Lt.restore();

    const c = (arr, u, v) => arr.push(n.x + i * u * bs + sSin * v, n.y + l * u * bs + aCos * v);
    const d = (arr, u, v) => arr.push(r.x + i * u * bs + sSin * v, r.y + l * u * bs + aCos * v);
    const p = [];

    if ("jersey" === h) {
      c(p, -0.098, -0.02); c(p, -0.118, 0.22); d(p, -0.1, -0.038); d(p, -0.06, 0.044);
      d(p, 0.052, 0.028); d(p, 0.142, -0.05); c(p, 0.132, 0.22); c(p, 0.12, 0.05);
      c(p, 0.112, -0.04); c(p, 0, -0.055); c(p, -0.11, -0.02);
    } else if (Xe(h)) {
      c(p, -0.114, -0.03); c(p, -0.144, 0.22); d(p, -0.114, -0.038); d(p, -0.068, 0.052);
      d(p, 0.058, 0.038); d(p, 0.146, -0.052); c(p, 0.132, 0.22); c(p, 0.124, 0.05);
      c(p, 0.118, -0.05); c(p, 0, -0.075);
    } else {
      c(p, -0.11, -0.05); c(p, -0.132, 0.22); d(p, -0.105, -0.042); d(p, -0.062, 0.044);
      d(p, 0.048, 0.032); d(p, 0.135, -0.062); c(p, 0.124, 0.22); c(p, 0.119, 0.05);
      c(p, 0.114, -0.07); c(p, 0, -0.085); c(p, -0.11, -0.05);
    }

    const baseFill = h === "azflag" ? "#EF3340" : e.jersey;
    Ye(p, baseFill);
    Lt.save();
    Lt.clip();

    // Smooth continuous directional lighting (no harsh step band!)
    const shadeG = Lt.createLinearGradient(
      r.x - 0.145 * i, r.y - 0.145 * l,
      r.x + 0.155 * i, r.y + 0.155 * l
    );
    shadeG.addColorStop(0, "rgba(0,0,0,0.22)");
    shadeG.addColorStop(0.38, "rgba(0,0,0,0.06)");
    shadeG.addColorStop(0.72, "rgba(255,255,255,0.06)");
    shadeG.addColorStop(1, "rgba(255,255,255,0.14)");
    Lt.fillStyle = shadeG;
    Lt.fillRect(Math.min(n.x, r.x) - 0.35, Math.min(n.y, r.y) - 0.35, 0.7, 0.7);

    // Subtle chest/pectoral curve, shoulder seam & waist fabric folds for realism
    Lt.strokeStyle = "rgba(0,0,0,0.16)";
    Lt.lineWidth = 0.0055;
    Lt.lineCap = "round";
    Lt.beginPath();
    // Pectoral / chest depth shadow
    Lt.moveTo(r.x + i * 0.015 * bs - sSin * 0.14, r.y + l * 0.015 * bs - aCos * 0.14);
    Lt.quadraticCurveTo(r.x + i * 0.075 * bs - sSin * 0.165, r.y + l * 0.075 * bs - aCos * 0.165, r.x + i * 0.118 * bs - sSin * 0.125, r.y + l * 0.118 * bs - aCos * 0.125);
    // Natural waist fold crease
    Lt.moveTo(n.x - i * 0.075 * bs + sSin * 0.10, n.y - l * 0.075 * bs + aCos * 0.10);
    Lt.quadraticCurveTo(n.x + i * 0.010 * bs + sSin * 0.08, n.y + l * 0.010 * bs + aCos * 0.08, n.x + i * 0.088 * bs + sSin * 0.11, n.y + l * 0.088 * bs + aCos * 0.11);
    Lt.stroke();
    // Subtle ribbed collar band around base of neck
    Lt.strokeStyle = "rgba(0,0,0,0.28)";
    Lt.lineWidth = 0.010;
    Lt.beginPath();
    Lt.moveTo(r.x - i * 0.068 * bs + sSin * 0.022, r.y - l * 0.068 * bs + aCos * 0.022);
    Lt.quadraticCurveTo(r.x + i * 0.002 * bs - sSin * 0.012, r.y + l * 0.002 * bs - aCos * 0.012, r.x + i * 0.066 * bs + sSin * 0.014, r.y + l * 0.066 * bs + aCos * 0.014);
    Lt.stroke();

    // Special outfit graphics (preserved 100%)
    if ("azflag" === h) {
      const bTop = [];
      d(bTop, -0.22, 0.12); d(bTop, 0.22, 0.12); d(bTop, 0.22, -0.09); d(bTop, -0.22, -0.09);
      Fe(bTop); Lt.fillStyle = "#00B5E2"; Lt.fill();
      const bBot = [];
      c(bBot, -0.22, 0.14); c(bBot, 0.22, 0.14); c(bBot, 0.22, -0.15); c(bBot, -0.22, -0.15);
      Fe(bBot); Lt.fillStyle = "#009739"; Lt.fill();
      const cx = r.x + 0.042 * i * bs - 0.155 * sSin;
      const cy = r.y + 0.042 * l * bs - 0.155 * aCos;
      Lt.save();
      Lt.translate(cx, cy);
      Lt.rotate(-o);
      Lt.fillStyle = e.jersey2 || "#FFFFFF";
      Lt.beginPath(); Lt.arc(-0.008, 0, 0.028, 0, Math.PI * 2); Lt.fill();
      Lt.restore();
    } else if ("qarabag" === h) {
      const st = [];
      d(st, -0.2, -0.13); d(st, 0.2, -0.13); d(st, 0.2, -0.165); d(st, -0.2, -0.165);
      Fe(st); Lt.fillStyle = e.jersey2 || "#D4AF37"; Lt.fill();
      const cx = r.x + 0.055 * i * bs - 0.135 * sSin;
      const cy = r.y + 0.055 * l * bs - 0.135 * aCos;
      Lt.save();
      Lt.translate(cx, cy); Lt.rotate(-o);
      Lt.fillStyle = e.jersey2 || "#D4AF37";
      Lt.beginPath();
      Lt.moveTo(-0.022, 0.026); Lt.lineTo(0.022, 0.026); Lt.lineTo(0.022, -0.008);
      Lt.lineTo(0, -0.032); Lt.lineTo(-0.022, -0.008); Lt.closePath(); Lt.fill();
      Lt.fillStyle = "#101216";
      Lt.font = `900 0.022px ${g}`; Lt.textAlign = "center"; Lt.textBaseline = "middle";
      Lt.scale(1, -1); Lt.fillText("Q", 0, 0.002);
      Lt.restore();
    } else if ("baku" === h) {
      const sl = [];
      c(sl, -0.18, 0.24); c(sl, 0.18, 0.04); c(sl, 0.18, -0.04); c(sl, -0.18, 0.16);
      Fe(sl); Lt.fillStyle = e.jersey2 || "#FF4733";
      Lt.globalAlpha *= 0.85; Lt.fill(); Lt.globalAlpha /= 0.85;
      const cx = r.x + 0.048 * i * bs - 0.145 * sSin;
      const cy = r.y + 0.048 * l * bs - 0.145 * aCos;
      Lt.save();
      Lt.translate(cx, cy); Lt.rotate(-o);
      Lt.fillStyle = "#FFB800";
      for (const [fx, fh] of [[-0.018, 0.042], [0, 0.054], [0.018, 0.038]]) {
        Lt.beginPath();
        Lt.moveTo(fx - 0.007, -0.02);
        Lt.quadraticCurveTo(fx - 0.002, fh * 0.4, fx + 0.004, fh - 0.02);
        Lt.quadraticCurveTo(fx + 0.009, 0, fx + 0.007, -0.02);
        Lt.closePath(); Lt.fill();
      }
      Lt.restore();
    } else if ("xaribulbul" === h) {
      const cx = r.x + 0.048 * i * bs - 0.145 * sSin;
      const cy = r.y + 0.048 * l * bs - 0.145 * aCos;
      Lt.save();
      Lt.translate(cx, cy); Lt.rotate(-o);
      Lt.fillStyle = e.jersey2 || "#F2EFE9";
      Lt.beginPath();
      Lt.ellipse(0, 0.018, 0.01, 0.02, 0, 0, Math.PI * 2);
      Lt.ellipse(-0.018, -0.002, 0.018, 0.009, -0.4, 0, Math.PI * 2);
      Lt.ellipse(0.018, -0.002, 0.018, 0.009, 0.4, 0, Math.PI * 2);
      Lt.fill();
      Lt.fillStyle = "#D4AF37";
      Lt.beginPath(); Lt.arc(0, 0, 0.008, 0, Math.PI * 2); Lt.fill();
      Lt.restore();
    } else if ("jersey" === h) {
      Lt.fillStyle = e.jersey2;
      Lt.beginPath();
      const tArr = [];
      c(tArr, -0.2, 0); c(tArr, -0.04, 0); d(tArr, -0.02, -0.15); d(tArr, -0.2, -0.1);
      Fe(tArr); Lt.fill();
    } else if ("world" === h) {
      // Detailed Earth/World emblem graphic tee ("Dünya armalı tişört")
      const cx = r.x + 0.046 * i * bs - 0.148 * sSin;
      const cy = r.y + 0.046 * l * bs - 0.148 * aCos;
      Lt.save();
      Lt.translate(cx, cy);
      Lt.rotate(-o);
      // Outer subtle badge ring
      Lt.strokeStyle = e.jersey2 || "#38BDF8";
      Lt.lineWidth = 0.0032;
      Lt.beginPath(); Lt.arc(0, 0, 0.044, 0, Math.PI * 2); Lt.stroke();
      // Ocean radial gradient globe
      const og = Lt.createRadialGradient(-0.014, 0.014, 0.004, 0, 0, 0.039);
      og.addColorStop(0, "#38BDF8");
      og.addColorStop(0.55, "#0284C7");
      og.addColorStop(1, "#0C4A6E");
      Lt.fillStyle = og;
      Lt.beginPath(); Lt.arc(0, 0, 0.038, 0, Math.PI * 2); Lt.fill();
      // Continents silhouette
      Lt.save();
      Lt.beginPath(); Lt.arc(0, 0, 0.038, 0, Math.PI * 2); Lt.clip();
      Lt.fillStyle = "#34D399";
      Lt.beginPath();
      Lt.ellipse(-0.016, 0.008, 0.014, 0.018, 0.35, 0, Math.PI * 2);
      Lt.ellipse(0.018, 0.004, 0.016, 0.020, -0.25, 0, Math.PI * 2);
      Lt.ellipse(0.002, -0.026, 0.015, 0.008, 0.1, 0, Math.PI * 2);
      Lt.fill();
      // Latitude & longitude arcs
      Lt.strokeStyle = "rgba(255,255,255,0.40)";
      Lt.lineWidth = 0.0018;
      Lt.beginPath();
      Lt.ellipse(0, 0, 0.038, 0.014, 0, 0, Math.PI * 2);
      Lt.moveTo(-0.038, 0); Lt.lineTo(0.038, 0);
      Lt.moveTo(0, -0.038); Lt.lineTo(0, 0.038);
      Lt.stroke();
      Lt.restore();
      // Diagonal orbit ring highlight
      Lt.strokeStyle = "rgba(255,255,255,0.72)";
      Lt.lineWidth = 0.0022;
      Lt.beginPath(); Lt.ellipse(0, 0, 0.049, 0.014, -0.35, 0, Math.PI * 2); Lt.stroke();
      Lt.restore();
    } else if ("heart" === h) {
      // Detailed 3D glossy Heart emblem graphic tee ("Kalpli tişört")
      const cx = r.x + 0.048 * i * bs - 0.148 * sSin;
      const cy = r.y + 0.048 * l * bs - 0.148 * aCos;
      Lt.save();
      Lt.translate(cx, cy);
      Lt.rotate(-o);
      const hg = Lt.createRadialGradient(-0.012, 0.018, 0.004, 0, 0, 0.044);
      hg.addColorStop(0, "#FF85A1");
      hg.addColorStop(0.45, "#FF2D55");
      hg.addColorStop(1, "#9F1239");
      Lt.fillStyle = hg;
      Lt.beginPath();
      Lt.moveTo(0, -0.034);
      Lt.bezierCurveTo(-0.044, -0.004, -0.048, 0.032, -0.020, 0.036);
      Lt.bezierCurveTo(-0.006, 0.038, 0, 0.022, 0, 0.018);
      Lt.bezierCurveTo(0, 0.022, 0.006, 0.038, 0.020, 0.036);
      Lt.bezierCurveTo(0.048, 0.032, 0.044, -0.004, 0, -0.034);
      Lt.closePath();
      Lt.fill();
      Lt.strokeStyle = "rgba(255,255,255,0.35)";
      Lt.lineWidth = 0.0022;
      Lt.stroke();
      // Glossy heart specular glint
      Lt.fillStyle = "rgba(255,255,255,0.58)";
      Lt.beginPath(); Lt.ellipse(-0.015, 0.017, 0.0085, 0.0042, 0.55, 0, Math.PI * 2); Lt.fill();
      Lt.restore();
    } else if ("hoodie" === h) {
      // Kangaroo pocket seam & braided hoodie drawstrings
      Lt.strokeStyle = "rgba(0,0,0,0.30)";
      Lt.lineWidth = 0.0042;
      Lt.beginPath();
      Lt.moveTo(n.x + i * 0.02 * bs + sSin * 0.06, n.y + l * 0.02 * bs + aCos * 0.06);
      Lt.lineTo(n.x + i * 0.11 * bs + sSin * 0.05, n.y + l * 0.11 * bs + aCos * 0.05);
      Lt.lineTo(n.x + i * 0.11 * bs + sSin * 0.14, n.y + l * 0.11 * bs + aCos * 0.14);
      Lt.stroke();
      // Braided drawstrings
      Lt.strokeStyle = e.jersey2 || "rgba(255,255,255,0.82)";
      Lt.lineWidth = 0.0040;
      Lt.lineCap = "round";
      Lt.beginPath();
      Lt.moveTo(r.x + i * 0.05 * bs - sSin * 0.01, r.y + l * 0.05 * bs - aCos * 0.01);
      Lt.lineTo(r.x + i * 0.06 * bs - sSin * 0.12, r.y + l * 0.06 * bs - aCos * 0.12);
      Lt.moveTo(r.x + i * 0.09 * bs - sSin * 0.01, r.y + l * 0.09 * bs - aCos * 0.01);
      Lt.lineTo(r.x + i * 0.10 * bs - sSin * 0.10, r.y + l * 0.10 * bs - aCos * 0.10);
      Lt.stroke();
    } else if ("tech" === h) {
      Lt.fillStyle = e.jersey2;
      Lt.beginPath();
      const tArr = [];
      c(tArr, -0.2, -0.1); c(tArr, 0.02, -0.1); c(tArr, 0, 0.1); d(tArr, -0.04, -0.2); d(tArr, -0.2, -0.12);
      Fe(tArr); Lt.globalAlpha *= 0.85; Lt.fill(); Lt.globalAlpha /= 0.85;
      // Technical waterproof chest zipper seam
      Lt.strokeStyle = "rgba(0,0,0,0.45)";
      Lt.lineWidth = 0.0045;
      Lt.beginPath();
      Lt.moveTo(r.x + i * 0.075 * bs - sSin * 0.03, r.y + l * 0.075 * bs - aCos * 0.03);
      Lt.lineTo(n.x + i * 0.075 * bs + sSin * 0.05, n.y + l * 0.075 * bs + aCos * 0.05);
      Lt.stroke();
    } else if ("ghood" === h) {
      go("goth", t, e);
    } else if ("track" === h) {
      Lt.strokeStyle = e.jersey2;
      Lt.lineWidth = 0.012;
      for (const uOff of [-0.03, 0]) {
        Lt.beginPath();
        const tArr = [];
        c(tArr, uOff, -0.08); d(tArr, uOff - 0.01, -0.06);
        Lt.moveTo(tArr[0], tArr[1]); Lt.lineTo(tArr[2], tArr[3]); Lt.stroke();
      }
    } else if ("tee" !== h) {
      go(h, t, e);
    }

    // Subtle shoulder yoke seam
    const shPt = [];
    d(shPt, -0.12, -0.055); d(shPt, 0.14, -0.075);
    Lt.strokeStyle = "rgba(0,0,0,0.14)";
    Lt.lineWidth = 0.0034;
    Lt.lineCap = "round";
    Lt.beginPath();
    Lt.moveTo(shPt[0], shPt[1]);
    Lt.quadraticCurveTo((shPt[0] + shPt[2]) / 2, (shPt[1] + shPt[3]) / 2 + 0.012, shPt[2], shPt[3]);
    Lt.stroke();

    // Subtle pectoral drape line
    const chestX1 = r.x + 0.022 * i * bs - 0.132 * sSin;
    const chestY1 = r.y + 0.022 * l * bs - 0.132 * aCos;
    const chestX2 = r.x + 0.106 * i * bs - 0.126 * sSin;
    const chestY2 = r.y + 0.106 * l * bs - 0.126 * aCos;
    Lt.strokeStyle = "rgba(0,0,0,0.16)";
    Lt.lineWidth = 0.0038;
    Lt.beginPath();
    Lt.moveTo(chestX1, chestY1);
    Lt.quadraticCurveTo((chestX1 + chestX2) / 2, (chestY1 + chestY2) / 2 - 0.014, chestX2, chestY2);
    Lt.stroke();

    // Vertical side seam stitch
    const sideSeam = [];
    d(sideSeam, -0.025, -0.05); c(sideSeam, -0.02, -0.02);
    Lt.strokeStyle = "rgba(0,0,0,0.11)";
    Lt.lineWidth = 0.0026;
    Lt.setLineDash([0.012, 0.008]);
    Lt.beginPath();
    Lt.moveTo(sideSeam[0], sideSeam[1]);
    Lt.lineTo(sideSeam[2], sideSeam[3]);
    Lt.stroke();
    Lt.setLineDash([]);

    // Natural lower waist fabric drape folds
    Lt.strokeStyle = "rgba(0,0,0,0.14)";
    Lt.lineWidth = 0.0032;
    for (const [fv, fu1, fu2] of [[0.09, -0.08, 0.04], [0.045, -0.04, 0.085]]) {
      const fp = [];
      c(fp, fu1, fv); c(fp, fu2, fv - 0.014);
      Lt.beginPath();
      Lt.moveTo(fp[0], fp[1]);
      Lt.quadraticCurveTo((fp[0] + fp[2]) / 2, (fp[1] + fp[3]) / 2 - 0.008, fp[2], fp[3]);
      Lt.stroke();
    }

    // Double-stitched waist hem band
    const hem = [];
    c(hem, -0.145, 0.01); c(hem, 0.145, 0.01); c(hem, 0.145, -0.095); c(hem, -0.145, -0.095);
    Fe(hem);
    Lt.fillStyle = "rgba(0,0,0,0.15)";
    Lt.fill();
    const hLine = [];
    c(hLine, -0.145, 0.01); c(hLine, 0.145, 0.01);
    Lt.strokeStyle = "rgba(0,0,0,0.16)";
    Lt.lineWidth = 0.0022;
    Lt.setLineDash([0.008, 0.005]);
    Lt.beginPath();
    Lt.moveTo(hLine[0], hLine[1]);
    Lt.lineTo(hLine[2], hLine[3]);
    Lt.stroke();
    Lt.setLineDash([]);

    if (Xe(h)) {
      Lt.beginPath();
      const pkt = [];
      c(pkt, 0.02, 0.05); c(pkt, 0.148, 0.06); c(pkt, 0.148, 0.205); c(pkt, 0.055, 0.205);
      Fe(pkt); Lt.closePath();
      Lt.fillStyle = "rgba(0,0,0,0.2)"; Lt.fill();
      Lt.strokeStyle = "rgba(255,255,255,0.16)"; Lt.lineWidth = 0.0035; Lt.stroke();

      Lt.strokeStyle = e.jersey2 || "#F2F2EE";
      Lt.lineWidth = 0.006; Lt.lineCap = "round";
      for (const dt of [0.04, 0.072]) {
        const x1 = r.x + i * dt * bs;
        const y1 = r.y + l * dt * bs;
        const x2 = r.x + i * (dt + 0.01) * bs - 0.135 * sSin;
        const y2 = r.y + l * (dt + 0.01) * bs - 0.135 * aCos;
        Lt.beginPath(); Lt.moveTo(x1, y1); Lt.lineTo(x2, y2); Lt.stroke();
        Lt.fillStyle = "#D4D8E0";
        Lt.beginPath(); Lt.arc(x2, y2, 0.0046, 0, Math.PI * 2); Lt.fill();
      }
    }
    Lt.restore();

    if (Xe(h)) {
      const hoodCol = h === "azflag" ? "#00B5E2" : e.jersey;
      Ye(
        [
          r.x - 0.13 * i * bs + 0.02 * sSin, r.y - 0.13 * l * bs + 0.02 * aCos,
          r.x - 0.155 * i * bs + 0.11 * sSin, r.y - 0.155 * l * bs + 0.11 * aCos,
          r.x - 0.05 * i * bs + 0.088 * sSin, r.y - 0.05 * l * bs + 0.088 * aCos,
          r.x - 0.018 * i * bs + 0.042 * sSin, r.y - 0.018 * l * bs + 0.042 * aCos,
          r.x - 0.06 * i * bs, r.y - 0.06 * l * bs,
        ],
        hoodCol
      );
      Lt.save();
      Lt.strokeStyle = "rgba(0,0,0,0.22)";
      Lt.lineWidth = 0.0045;
      Lt.beginPath();
      Lt.moveTo(r.x - 0.135 * i * bs + 0.055 * sSin, r.y - 0.135 * l * bs + 0.055 * aCos);
      Lt.quadraticCurveTo(
        r.x - 0.09 * i * bs + 0.082 * sSin,
        r.y - 0.09 * l * bs + 0.082 * aCos,
        r.x - 0.04 * i * bs + 0.05 * sSin,
        r.y - 0.04 * l * bs + 0.05 * aCos
      );
      Lt.stroke();
      Lt.restore();
    }

    // Ribbed crew collar with inner shadow
    Lt.save();
    Lt.fillStyle = "rgba(0,0,0,0.26)";
    Lt.beginPath();
    Lt.ellipse(r.x + 0.015 * i, r.y + 0.015 * l, 0.036 * bs, 0.014, o, 0, Math.PI * 2);
    Lt.fill();
    Lt.strokeStyle = "jersey" === h ? e.jersey2 : e.jerseyLo;
    Lt.lineWidth = 0.011;
    Lt.beginPath();
    Lt.ellipse(r.x + 0.015 * i, r.y + 0.015 * l, 0.04 * bs, 0.018, o, 0, Math.PI * 2);
    Lt.stroke();
    Lt.restore();

    if ("on" === e.chain) {
      const cx = r.x + 0.022 * i - 0.022 * sSin;
      const cy = r.y + 0.022 * l - 0.022 * aCos;
      Lt.strokeStyle = "rgba(0,0,0,0.52)";
      Lt.lineWidth = 0.0125;
      Lt.lineCap = "round";
      Lt.beginPath();
      Lt.arc(cx, cy, 0.041, 0.16, Math.PI - 0.16);
      Lt.stroke();
      Lt.strokeStyle = "#ECEFF6";
      Lt.lineWidth = 0.008;
      Lt.setLineDash([0.009, 0.004]);
      Lt.beginPath();
      Lt.arc(cx, cy, 0.041, 0.16, Math.PI - 0.16);
      Lt.stroke();
      Lt.setLineDash([]);
      Lt.fillStyle = "#FFFFFF";
      Lt.beginPath();
      Lt.arc(cx + 0.022, cy + 0.034, 0.0032, 0, Math.PI * 2);
      Lt.fill();
    }
  };

  // =========================================================================
  // 5. CLEAN DETAILED LEGS, POCKETS, KNEE FOLDS & CUFFS (no harsh stripes!)
  // =========================================================================
  const prevRo = window.ro;
  window.ro = function (t, e, o, a) {
    prevRo(t, e, o, a);
    const d = e.pstyle || "jeans";
    // Subtle outer seam & knee highlight for realistic pants texture
    if (o && a && (d === "jeans" || d === "baggy" || d === "stacked" || d === "jorts")) {
      Lt.save();
      Lt.strokeStyle = d === "jeans" ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.18)";
      Lt.lineWidth = 0.0045;
      Lt.lineCap = "round";
      Lt.beginPath();
      Lt.moveTo(o.x, o.y);
      Lt.lineTo(a.x, a.y);
      Lt.stroke();
      Lt.restore();
    }
    const i = void 0 !== a ? a : !o;
    const l = o;
    if (l) return; // keep far leg clean

    const r = i ? t.knee : t.kneeF;
    const h = i ? t.ank : t.ankF;
    const hipPt = i && t.hipN ? t.hipN : !i && t.hipF ? t.hipF : t.hip;
    const c = e.pants;
    const isShort = d === "shorts" || d === "jorts" || d === "sweatshorts";

    const tx = r.x - hipPt.x;
    const ty = r.y - hipPt.y;
    const tLen = Math.hypot(tx, ty) || 1;
    const tnx = -ty / tLen;
    const tny = tx / tLen;

    const sx = h.x - r.x;
    const sy = h.y + 0.028 - r.y;
    const sLen = Math.hypot(sx, sy) || 1;
    const snx = -sy / sLen;
    const sny = sx / sLen;

    Lt.save();
    // Waistband seam
    Lt.strokeStyle = f(c, "#000000", 0.34);
    Lt.lineWidth = 0.005;
    Lt.beginPath();
    Lt.moveTo(hipPt.x - tnx * 0.056, hipPt.y - tny * 0.056);
    Lt.lineTo(hipPt.x + tnx * 0.056, hipPt.y + tny * 0.056);
    Lt.stroke();

    // Curved front pocket seam + metallic rivet
    const pStartX = s(hipPt.x, r.x, 0.08) + tnx * 0.044;
    const pStartY = s(hipPt.y, r.y, 0.08) + tny * 0.044;
    const pEndX = s(hipPt.x, r.x, 0.24) + tnx * 0.006;
    const pEndY = s(hipPt.y, r.y, 0.24) + tny * 0.006;
    Lt.strokeStyle = f(c, "#000000", 0.38);
    Lt.lineWidth = 0.0036;
    Lt.lineCap = "round";
    Lt.beginPath();
    Lt.moveTo(pStartX, pStartY);
    Lt.quadraticCurveTo(
      (pStartX + pEndX) / 2 - tnx * 0.012,
      (pStartY + pEndY) / 2 - tny * 0.012,
      pEndX,
      pEndY
    );
    Lt.stroke();
    Lt.fillStyle = "#C9CDD8";
    Lt.beginPath();
    Lt.arc(pEndX, pEndY, 0.0036, 0, Math.PI * 2);
    Lt.fill();

    if (!isShort) {
      // Crisp double-stitched outer outseam
      Lt.strokeStyle = f(c, "#000000", 0.22);
      Lt.lineWidth = 0.0026;
      Lt.setLineDash([0.014, 0.007]);
      Lt.beginPath();
      Lt.moveTo(hipPt.x + tnx * 0.004, hipPt.y + tny * 0.004);
      Lt.lineTo(r.x + tnx * 0.004, r.y + tny * 0.004);
      Lt.lineTo(h.x + snx * 0.004, h.y + 0.032 + sny * 0.004);
      Lt.stroke();
      Lt.setLineDash([]);

      // Articulated knee crease folds
      Lt.strokeStyle = f(c, "#000000", 0.24);
      Lt.lineWidth = 0.0034;
      for (const kf of [-0.014, 0.013]) {
        Lt.beginPath();
        Lt.moveTo(r.x - tnx * 0.042 + (tx / tLen) * kf, r.y - tny * 0.042 + (ty / tLen) * kf);
        Lt.quadraticCurveTo(
          r.x + (tx / tLen) * (kf + 0.005),
          r.y + (ty / tLen) * (kf + 0.005),
          r.x + tnx * 0.034 + (tx / tLen) * kf,
          r.y + tny * 0.034 + (ty / tLen) * kf
        );
        Lt.stroke();
      }

      // Double-stitched ankle cuff hem
      Lt.strokeStyle = f(c, "#000000", 0.34);
      Lt.lineWidth = 0.0045;
      Lt.beginPath();
      Lt.moveTo(h.x - snx * 0.048, h.y + 0.031 - sny * 0.048);
      Lt.lineTo(h.x + snx * 0.048, h.y + 0.031 + sny * 0.048);
      Lt.stroke();
      Lt.strokeStyle = "rgba(255,255,255,0.22)";
      Lt.lineWidth = 0.002;
      Lt.beginPath();
      Lt.moveTo(h.x - snx * 0.044, h.y + 0.042 - sny * 0.044);
      Lt.lineTo(h.x + snx * 0.044, h.y + 0.042 + sny * 0.044);
      Lt.stroke();
    }
    Lt.restore();
  };

  // =========================================================================
  // 6. PRO-GRADE FULL-FACE MX HELMET + FLUSH AERO SPOILER (Io)
  // =========================================================================
  const LENS_GRADS = {
    iridium: ["#00E5FF", "#7B2CBF", "#FF2A6D"],
    smoke: ["#4A5568", "#1A1D24", "#090A0D"],
    amber: ["#FFE066", "#FF8C00", "#8A2B00"],
    clear: ["rgba(225,245,255,0.45)", "rgba(180,210,235,0.25)", "rgba(120,150,180,0.35)"],
  };

  const prevIo = window.Io;
  window.Io = function (t, e) {
    const hs = e.hstyle || "full";
    if (hs !== "full") {
      prevIo(t, e);
      if (hs === "half" || hs === "lid" || hs === "german") {
        Lt.save();
        Lt.translate(t.head.x, t.head.y);
        Lt.rotate(t.headRot);
        // 3D clearcoat dome volume sheen
        const sheen = Lt.createLinearGradient(0, 0.04, 0, 0.148);
        sheen.addColorStop(0, "rgba(255,255,255,0)");
        sheen.addColorStop(0.65, "rgba(255,255,255,0.22)");
        sheen.addColorStop(1, "rgba(255,255,255,0.48)");
        Lt.fillStyle = sheen;
        Lt.beginPath();
        Lt.ellipse(-0.018, 0.096, 0.098, 0.033, -0.08, 0, Math.PI * 2);
        Lt.fill();
        // Leather rubberized edge trim + chin-strap stitching
        Lt.strokeStyle = "rgba(18,20,24,0.88)";
        Lt.lineWidth = 0.0095;
        Lt.lineCap = "round";
        Lt.beginPath();
        Lt.moveTo(-0.125, -0.008);
        Lt.quadraticCurveTo(-0.01, -0.022, 0.105, 0.032);
        Lt.stroke();
        // Chin strap descending neatly under jaw
        Lt.strokeStyle = "#14161A";
        Lt.lineWidth = 0.0065;
        Lt.beginPath();
        Lt.moveTo(0.012, 0.008);
        Lt.quadraticCurveTo(0.040, -0.068, 0.056, -0.108);
        Lt.stroke();
        // Brushed chrome ear-pad rivet & side vent dot
        for (const [rx, ry, rr] of [[0.012, 0.014, 0.0055], [-0.048, 0.026, 0.0040]]) {
          Lt.fillStyle = "#E2E8F0";
          Lt.beginPath();
          Lt.arc(rx, ry, rr, 0, Math.PI * 2);
          Lt.fill();
          Lt.strokeStyle = "#0F1115";
          Lt.lineWidth = 0.0018;
          Lt.stroke();
        }
        Lt.restore();
      }
      return;
    }

    Lt.save();
    Lt.translate(t.head.x, t.head.y);
    Lt.rotate(t.headRot);
    const pt = (arr) => eo(arr, bo.ox, bo.oy, bo.s, false);
    const shellPoly = pt(So);
    const solidMode = e.hsolid || "off";
    const secCol = solidMode === "on" ? e.helmet : e.helmet2;

    // 1) Main 3D Contoured Shell (clean sleek silhouette, NO floating knob!)
    oo(shellPoly, e.helmet, true);
    Lt.save();
    Pe(shellPoly);
    Lt.clip();

    if (solidMode === "carbon") {
      Lt.fillStyle = "rgba(0,0,0,0.42)";
      for (let gx = -0.2; gx < 0.22; gx += 0.013) {
        Lt.fillRect(gx, -0.16, 0.0065, 0.34);
      }
      Lt.fillStyle = "rgba(255,255,255,0.08)";
      for (let gy = -0.16; gy < 0.18; gy += 0.013) {
        Lt.fillRect(-0.2, gy, 0.42, 0.0065);
      }
    } else if (solidMode === "off") {
      Pe(pt(vo));
      Lt.fillStyle = secCol;
      Lt.fill();
      Lt.strokeStyle = "rgba(255,255,255,0.22)";
      Lt.lineWidth = 0.004;
      Pe(pt(vo));
      Lt.stroke();
    }

    // 3D shell volume gradient
    const volG = Lt.createLinearGradient(-0.08, -0.14, 0.04, 0.15);
    volG.addColorStop(0, "rgba(0,0,0,0.42)");
    volG.addColorStop(0.45, "rgba(0,0,0,0.08)");
    volG.addColorStop(0.8, "rgba(255,255,255,0.12)");
    volG.addColorStop(1, "rgba(255,255,255,0.28)");
    Lt.fillStyle = volG;
    Lt.fillRect(-0.22, -0.18, 0.46, 0.38);

    // Glossy crown specular arc
    const sheen = Lt.createLinearGradient(0, 0.04, 0, 0.135);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(1, "rgba(255,255,255,0.44)");
    Lt.fillStyle = sheen;
    Lt.beginPath();
    Lt.ellipse(-0.022, 0.072, 0.135, 0.048, -0.09, 0, Math.PI * 2);
    Lt.fill();

    // Sculpted side aero crease
    Lt.strokeStyle = "rgba(255,255,255,0.16)";
    Lt.lineWidth = 0.004;
    Lt.beginPath();
    Lt.moveTo(-0.142, 0.018);
    Lt.quadraticCurveTo(-0.03, -0.01, 0.068, -0.044);
    Lt.stroke();

    // Crown & brow aero intake vent
    Lt.fillStyle = "rgba(8,10,14,0.82)";
    Lt.beginPath();
    Lt.ellipse(-0.018, 0.098, 0.036, 0.0085, 0.1, 0, Math.PI * 2);
    Lt.fill();
    Lt.strokeStyle = "rgba(255,255,255,0.28)";
    Lt.lineWidth = 0.0022;
    Lt.stroke();

    // Integrated flush rear exhaust vent scoop
    Lt.fillStyle = "rgba(8,10,14,0.82)";
    Me(-0.136, 0.028, 0.034, 0.012, 0.004);
    Lt.fill();
    Lt.restore();

    // 2) Padded lower neck roll + D-ring rivet hint
    Lt.fillStyle = "#16191F";
    Lt.beginPath();
    Lt.moveTo(-0.125, -0.072);
    Lt.quadraticCurveTo(-0.04, -0.142, 0.078, -0.128);
    Lt.lineTo(0.088, -0.11);
    Lt.quadraticCurveTo(-0.03, -0.12, -0.11, -0.06);
    Lt.closePath();
    Lt.fill();
    Lt.strokeStyle = Ve;
    Lt.lineWidth = 0.004;
    Lt.stroke();
    Lt.fillStyle = "#CFD6E2";
    Lt.beginPath();
    Lt.arc(-0.018, -0.108, 0.0048, 0, Math.PI * 2);
    Lt.fill();

    // 3) Eye-port with dark gasket OR Pro Goggles
    const frontGog = "on" === e.goggles && "front" === (e.gogpos || "front");
    if (!frontGog) {
      Lt.fillStyle = "#14161C";
      Pe(pt(To));
      Lt.fill();
      Lt.strokeStyle = "rgba(255,255,255,0.16)";
      Lt.lineWidth = 0.0028;
      Lt.stroke();

      Lt.save();
      Pe(pt(Fo));
      Lt.clip();
      Lt.fillStyle = uo(e);
      Lt.fillRect(0, -0.1, 0.2, 0.2);
      Lt.fillStyle = "rgba(0,0,0,0.22)";
      Lt.fillRect(0.02, 0.036, 0.14, 0.025);
      const gx = (283 - bo.ox) * bo.s;
      const gy = (bo.oy - 190) * bo.s;
      mo(e, gx + 0.006, gy);
      ko(0, gx + 0.012, gy);
      Lt.restore();
    } else {
      const gc = e.goggc || "#16181D";
      const gx = 0.09;
      const gy = 0.006;
      const gw = 0.082;
      const gh = 0.066;

      Lt.save();
      Pe(shellPoly);
      Lt.clip();
      Lt.strokeStyle = f(gc, "#000000", 0.34);
      Lt.lineWidth = 0.038;
      Lt.lineCap = "butt";
      Lt.beginPath();
      Lt.moveTo(gx - gw / 2 + 0.006, gy + 0.002);
      Lt.quadraticCurveTo(-0.02, gy + 0.032, -0.175, gy + 0.012);
      Lt.stroke();
      Lt.strokeStyle = "rgba(255,255,255,0.26)";
      Lt.lineWidth = 0.0042;
      Lt.beginPath();
      Lt.moveTo(gx - gw / 2 + 0.006, gy + 0.015);
      Lt.quadraticCurveTo(-0.02, gy + 0.044, -0.175, gy + 0.024);
      Lt.stroke();
      Lt.restore();

      Lt.save();
      Lt.translate(gx, gy);
      Lt.fillStyle = gc;
      Me(-gw / 2, -gh / 2, gw, gh, 0.022);
      Lt.fill();
      Lt.strokeStyle = Ve;
      Lt.lineWidth = 0.0052;
      Lt.stroke();

      const lensStops = LENS_GRADS[e.goglens || "iridium"] || LENS_GRADS.iridium;
      const lg = Lt.createLinearGradient(-0.012, gh / 2, 0.026, -gh / 2);
      lg.addColorStop(0, lensStops[0]);
      lg.addColorStop(0.5, lensStops[1]);
      lg.addColorStop(1, lensStops[2]);
      Lt.fillStyle = lg;
      Me(gw / 2 - 0.025, -gh / 2 + 0.005, 0.029, gh - 0.01, 0.01);
      Lt.fill();
      Lt.strokeStyle = "rgba(255,255,255,0.38)";
      Lt.lineWidth = 0.003;
      Lt.stroke();
      Lt.fillStyle = "rgba(255,255,255,0.58)";
      Lt.fillRect(gw / 2 - 0.013, -gh / 2 + 0.01, 0.0048, 0.45 * gh);
      Lt.fillStyle = "rgba(255,255,255,0.32)";
      Lt.fillRect(gw / 2 - 0.006, -gh / 2 + 0.018, 0.0024, 0.34 * gh);
      Lt.restore();
    }

    // 4) Chin-bar vent grille + silver mesh slats
    const chinPts = pt(Mo);
    Lt.fillStyle = "#12151B";
    Pe(chinPts);
    Lt.fill();
    Lt.strokeStyle = "rgba(255,255,255,0.22)";
    Lt.lineWidth = 0.003;
    Lt.stroke();
    Lt.strokeStyle = "#AEB6C4";
    Lt.lineWidth = 0.0028;
    for (let vi = 0; vi < 5; vi++) {
      const vp = pt([307 + 7 * vi, 265, 311 + 7 * vi, 285]);
      Lt.beginPath();
      Lt.moveTo(vp[0], vp[1]);
      Lt.lineTo(vp[2], vp[3]);
      Lt.stroke();
    }

    // 5) MX Visor peak + underside shadow + twin alloy screws
    const peakPts = pt(wo);
    Lt.save();
    Lt.translate(0.004, -0.011);
    Lt.fillStyle = "rgba(0,0,0,0.30)";
    Pe(peakPts);
    Lt.fill();
    Lt.restore();

    oo(peakPts, secCol, true);
    Lt.save();
    Pe(peakPts);
    Lt.clip();
    const pkG = Lt.createLinearGradient(peakPts[0], peakPts[1] - 0.02, peakPts[0], peakPts[1] + 0.02);
    pkG.addColorStop(0, "rgba(0,0,0,0.25)");
    pkG.addColorStop(1, "rgba(255,255,255,0.32)");
    Lt.fillStyle = pkG;
    Lt.fillRect(-0.1, -0.05, 0.45, 0.28);
    Lt.strokeStyle = "rgba(255,255,255,0.45)";
    Lt.lineWidth = 0.0038;
    Lt.beginPath();
    Lt.moveTo(peakPts[0] + 0.008, peakPts[1] - 0.003);
    Lt.lineTo(peakPts[6] - 0.004, peakPts[7] - 0.005);
    Lt.stroke();
    Lt.restore();

    for (const [bx, by, br] of [[236, 120, 0.0068], [202, 134, 0.0048]]) {
      const bPt = pt([bx, by]);
      Lt.fillStyle = "#D8DDE6";
      Lt.beginPath();
      Lt.arc(bPt[0], bPt[1], br, 0, Math.PI * 2);
      Lt.fill();
      Lt.strokeStyle = "#14161A";
      Lt.lineWidth = 0.002;
      Lt.stroke();
      Lt.strokeStyle = "#4A5160";
      Lt.lineWidth = 0.0014;
      Lt.beginPath();
      Lt.moveTo(bPt[0] - br * 0.55, bPt[1]);
      Lt.lineTo(bPt[0] + br * 0.55, bPt[1]);
      Lt.stroke();
    }

    Lt.restore();
  };
})();
