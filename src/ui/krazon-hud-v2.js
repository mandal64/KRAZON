(() => {
  "use strict";

  const WHEELIE_MILESTONES_M = [50, 100, 150, 200, 300, 500];

  const BIKE_META = {
    r1m:    { name: "PHANTOM 1000R",     accent: "#38BDF8" },
    ktm450: { name: "NITRO 450 SM",  accent: "#FF6B1A" },
    varg:   { name: "TITAN 80",   accent: "#FF3B2F" },
    lbx:    { name: "HORNET X",       accent: "#D7B56D" },
    eride:  { name: "APEX 3.0",   accent: "#4AD7FF" },
    ub:     { name: "HORNET GT",   accent: "#E5C158" },
    tal:    { name: "COBRA S3",      accent: "#FF4D4D" },
    tut:    { name: "VORTEX MINI",       accent: "#FF3B47" },
    etm:    { name: "SPARK R1",      accent: "#5CE1E6" },
    zoma:   { name: "VOLT K9",         accent: "#FF3B47" },
    rogue:    { name: "SHADOW X1",        accent: "#3DDC84" },
    escooter: { name: "VOLTGLIDE S2",     accent: "#84CC16" },
    bmx:      { name: "APEX BMX PRO",     accent: "#22B8CF" },
  };

  // Garajda .gpanel alt rafta tam genişlikte olduğu için,
  // orijinal ss() fonksiyonu Dt - panelW() = ~32px sanıp motoru 9px küçültüyor ve siyah görünüyordu.
  function fixGarageShowroom() {
    if (typeof os !== "undefined" && os && !os.__kzGarageFixed) {
      os.__kzGarageFixed = true;
      const origPanelW = typeof os.panelW === "function" ? os.panelW.bind(os) : () => 0;
      os.panelW = function () {
        const panel = document.querySelector(".gpanel");
        if (!panel) return 0;
        const rect = panel.getBoundingClientRect();
        // Alt rafa yayılmış geniş panel ise yan boşluktan düşme!
        if (rect.width > window.innerWidth * 0.55) return 0;
        return origPanelW();
      };
    }
  }

  function flagsHtml() {
    return `<div class="kc-flags">
      <span class="kc-flag" data-f="whl">TKR</span>
      <span class="kc-flag" data-f="tc">ÇKŞ</span>
      <span class="kc-flag brk" data-f="brk">FRN</span>
    </div>`;
  }

  function shifterHtml(names) {
    const pills = names.map((n, i) => `<button type="button" class="kc-pill" data-idx="${i}">${n}</button>`).join("");
    return `<div class="kc-shift">
      <button type="button" class="kc-sbtn" data-act="down" aria-label="Modu düşür">−</button>
      <div class="kc-pills">${pills}</div>
      <button type="button" class="kc-sbtn" data-act="up" aria-label="Modu yükselt">+</button>
    </div>`;
  }

  function pillsOnlyHtml(names) {
    return `<div class="kc-pills">${names.map((n, i) => `<button type="button" class="kc-pill" data-idx="${i}">${n}</button>`).join("")}</div>`;
  }

  function ledsHtml(n, clsFn) {
    let h = "";
    for (let i = 0; i < n; i++) h += `<i class="${clsFn ? clsFn(i) : ""}" data-led="${i}"></i>`;
    return h;
  }

  // Her bir motor için TAMAMEN FARKLI kokpit HTML şablonları
  function buildClusterMarkup(bikeId, names) {
    if (bikeId === "r1m") {
      return `
        <div class="kc kc-r1m" data-kind="r1m">
          <div class="kc-r1m-top">
            <div><div class="kc-brand">PHANTOM 1000R</div><div class="kc-sub">TRACK TFT · MOTOGP</div></div>
            ${flagsHtml()}
          </div>
          <div class="kc-r1m-shiftleds">${ledsHtml(10, i => i >= 8 ? "red" : i >= 5 ? "amb" : "")}</div>
          <svg class="kc-r1m-svg" viewBox="0 0 260 72">
            <path d="M16 62 A116 116 0 0 1 244 62" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="10" stroke-linecap="round"/>
            <path data-arc="292" d="M16 62 A116 116 0 0 1 244 62" fill="none" stroke="url(#r1mGrad)" stroke-width="10" stroke-linecap="round" stroke-dasharray="292" stroke-dashoffset="292"/>
            <defs><linearGradient id="r1mGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#38BDF8"/><stop offset="68%" stop-color="#FFB800"/><stop offset="100%" stop-color="#FF2A38"/></linearGradient></defs>
          </svg>
          <div class="kc-r1m-mid">
            <div style="display:flex;align-items:baseline;gap:6px"><span class="kc-spd" data-spd>0</span><span class="kc-unit" data-unit>KM/SA</span></div>
            <span class="kc-r1m-mode" data-mode>${names[0]}</span>
          </div>
          <div class="kc-thr" style="margin-bottom:8px"><i data-thr></i></div>
          ${shifterHtml(names)}
        </div>`;
    }

    if (bikeId === "ktm450") {
      return `
        <div class="kc kc-ktm450" data-kind="ktm450">
          <span class="kc-bolt tl"></span><span class="kc-bolt tr"></span><span class="kc-bolt bl"></span><span class="kc-bolt br"></span>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div><div class="kc-brand">NITRO 450 SM</div><div class="kc-sub">CNC SUPERMOTO</div></div>
            ${flagsHtml()}
          </div>
          <div class="kc-ktm-bar">${ledsHtml(14, i => i >= 11 ? "red" : "")}</div>
          <div class="kc-ktm-row">
            <div style="display:flex;align-items:baseline;gap:5px"><span class="kc-spd" data-spd>0</span><span class="kc-unit" data-unit>KM/SA</span></div>
            <div class="kc-ktm-side">
              <span class="kc-ktm-temp" data-extra="temp">82°C</span>
              <span class="kc-brand" style="color:#FF6B1A" data-mode>${names[0]}</span>
            </div>
          </div>
          <div class="kc-thr" style="margin-bottom:8px"><i data-thr></i></div>
          ${shifterHtml(names)}
        </div>`;
    }

    if (bikeId === "varg") {
      return `
        <div class="kc kc-varg" data-kind="varg">
          <div class="kc-varg-dial">
            <svg viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="58" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="10"/>
              <circle data-arc="274" cx="70" cy="70" r="58" fill="none" stroke="#FF3B2F" stroke-width="10" stroke-linecap="round"
                stroke-dasharray="274 365" stroke-dashoffset="274" transform="rotate(135 70 70)"/>
              <circle cx="70" cy="70" r="46" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
            </svg>
            <div class="kc-varg-center">
              <span class="kc-unit" data-unit>KM/SA</span>
              <span class="kc-spd" data-spd>0</span>
              <span class="kc-varg-hp" data-mode>${names[0]}</span>
            </div>
          </div>
          <div class="kc-varg-side">
            <div><div class="kc-brand">TITAN 80</div><div class="kc-sub">CNC MAP SWITCH</div></div>
            ${flagsHtml()}
            <div class="kc-varg-rocker">
              <button type="button" class="kc-varg-btn" data-act="down" aria-label="Güç azalt">−</button>
              <button type="button" class="kc-varg-btn" data-act="up" aria-label="Güç artır">+</button>
            </div>
            ${pillsOnlyHtml(names)}
            <div class="kc-thr"><i data-thr></i></div>
          </div>
        </div>`;
    }

    if (bikeId === "lbx") {
      return `
        <div class="kc kc-lbx" data-kind="lbx">
          <span class="kc-bolt tl"></span><span class="kc-bolt tr"></span>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div><div class="kc-brand">HORNET X</div><div class="kc-sub">AMBER LCD</div></div>
            ${flagsHtml()}
          </div>
          <div class="kc-lbx-lcd">
            <div class="kc-lbx-ghost">888</div>
            <div style="display:flex;justify-content:space-between;align-items:flex-end">
              <span class="kc-spd" data-spd>0</span>
              <div style="text-align:right">
                <div class="kc-unit" data-unit>KM/SA</div>
                <div style="font-size:10px;font-weight:900;color:#ebd08c" data-mode>${names[0]}</div>
              </div>
            </div>
            <div class="kc-lbx-segs">${ledsHtml(10)}</div>
          </div>
          <div class="kc-thr" style="margin-bottom:8px"><i data-thr></i></div>
          ${shifterHtml(names)}
        </div>`;
    }

    if (bikeId === "eride") {
      return `
        <div class="kc kc-eride" data-kind="eride">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div><div class="kc-brand">APEX 3.0</div><div class="kc-sub">RACE TELEMETRY</div></div>
            ${flagsHtml()}
          </div>
          <div class="kc-eride-grid">
            <div>
              <span class="kc-spd" data-spd>0</span>
              <div class="kc-unit" data-unit>KM/SA</div>
            </div>
            <div class="kc-eride-cells">
              <div class="kc-eride-cell"><span>GÜÇ</span><b data-extra="kw">0.0 kW</b></div>
              <div class="kc-eride-cell"><span>MOD</span><b data-mode>${names[0]}</b></div>
            </div>
          </div>
          <div class="kc-thr" style="margin-bottom:8px"><i data-thr></i></div>
          ${shifterHtml(names)}
        </div>`;
    }

    if (bikeId === "ub") {
      return `
        <div class="kc kc-ub" data-kind="ub">
          <div class="kc-ub-dial">
            <svg viewBox="0 0 130 130">
              <circle cx="65" cy="65" r="56" fill="rgba(8,10,14,0.85)" stroke="rgba(229,193,88,0.35)" stroke-width="2"/>
              <path d="M22 96 A52 52 0 1 1 108 96" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="5" stroke-linecap="round"/>
              <path data-arc="220" d="M22 96 A52 52 0 1 1 108 96" fill="none" stroke="#E5C158" stroke-width="5" stroke-linecap="round" stroke-dasharray="220" stroke-dashoffset="220"/>
              <g data-needle transform="rotate(-120 65 65)">
                <line x1="65" y1="65" x2="65" y2="20" stroke="#FF4D4D" stroke-width="3" stroke-linecap="round"/>
              </g>
              <circle cx="65" cy="65" r="5" fill="#E5C158"/>
            </svg>
            <div class="kc-ub-read">
              <div class="kc-spd" data-spd>0</div>
              <div class="kc-unit" data-unit>KM/SA</div>
            </div>
          </div>
          <div class="kc-ub-panel">
            <div><div class="kc-brand">HORNET GT</div><div class="kc-sub" data-mode>${names[0]}</div></div>
            ${flagsHtml()}
            <div class="kc-thr"><i data-thr></i></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
              <button type="button" class="kc-sbtn" data-act="down">−</button>
              <button type="button" class="kc-sbtn" data-act="up">+</button>
            </div>
            ${pillsOnlyHtml(names)}
          </div>
        </div>`;
    }

    if (bikeId === "tal") {
      return `
        <div class="kc kc-tal" data-kind="tal">
          <svg class="kc-tal-svg" viewBox="0 0 170 170">
            <circle cx="85" cy="85" r="76" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="7"/>
            <circle data-arc="358" cx="85" cy="85" r="76" fill="none" stroke="#FF4D4D" stroke-width="7" stroke-linecap="round"
              stroke-dasharray="358 480" stroke-dashoffset="358" transform="rotate(135 85 85)"/>
          </svg>
          <div class="kc-tal-inner">
            <span class="kc-sub">COBRA S3 OLED</span>
            <span class="kc-spd" data-spd>0</span>
            <span class="kc-unit" data-unit>KM/SA</span>
            <div class="kc-thr" style="width:76%;margin:2px 0"><i data-thr></i></div>
            ${pillsOnlyHtml(names)}
            ${flagsHtml()}
          </div>
        </div>`;
    }

    if (bikeId === "tut") {
      return `
        <div class="kc kc-tut" data-kind="tut">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div><div class="kc-brand">VORTEX MINI</div><div class="kc-sub">SPORT STRIP</div></div>
            ${flagsHtml()}
          </div>
          <div class="kc-tut-row">
            <div><span class="kc-spd" data-spd>0</span> <span class="kc-unit" data-unit>KM/SA</span></div>
            <div class="kc-tut-stairs">${ledsHtml(9)}</div>
          </div>
          <div class="kc-thr" style="margin-bottom:7px"><i data-thr></i></div>
          ${shifterHtml(names)}
        </div>`;
    }

    if (bikeId === "etm") {
      return `
        <div class="kc kc-etm" data-kind="etm">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div><div class="kc-brand">SPARK R1</div><div class="kc-sub">STREET AERO</div></div>
            ${flagsHtml()}
          </div>
          <svg class="kc-etm-svg" viewBox="0 0 230 92">
            <path d="M20 82 A95 95 0 0 1 210 82" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="8" stroke-linecap="round"/>
            <path data-arc="298" d="M20 82 A95 95 0 0 1 210 82" fill="none" stroke="#5CE1E6" stroke-width="8" stroke-linecap="round" stroke-dasharray="298" stroke-dashoffset="298"/>
            <g data-needle transform="rotate(-90 115 82)">
              <line x1="115" y1="82" x2="115" y2="18" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
            </g>
            <circle cx="115" cy="82" r="4.5" fill="#5CE1E6"/>
          </svg>
          <div class="kc-etm-read">
            <span class="kc-spd" data-spd>0</span>
            <span class="kc-unit" data-unit>KM/SA</span>
            <span class="kc-brand" style="color:#5CE1E6" data-mode>${names[0]}</span>
          </div>
          <div class="kc-thr" style="margin-bottom:7px"><i data-thr></i></div>
          ${shifterHtml(names)}
        </div>`;
    }

    if (bikeId === "zoma") {
      return `
        <div class="kc kc-zoma" data-kind="zoma">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div><div class="kc-brand">VOLT K9</div><div class="kc-sub">FORGED CARBON</div></div>
            ${flagsHtml()}
          </div>
          <div class="kc-zoma-ladder">${ledsHtml(12)}</div>
          <div class="kc-zoma-main">
            <span class="kc-spd" data-spd>0</span>
            <div style="text-align:right">
              <div class="kc-unit" data-unit>KM/SA</div>
              <div class="kc-brand" style="color:#FF3B47" data-mode>${names[0]}</div>
            </div>
          </div>
          <div class="kc-thr" style="margin-bottom:7px"><i data-thr></i></div>
          ${shifterHtml(names)}
        </div>`;
    }

    if (bikeId === "escooter") {
      return `
        <div class="kc kc-escooter" data-kind="escooter">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div><div class="kc-brand" style="color:#A3E635">VOLTGLIDE S2</div><div class="kc-sub">DUAL HUB · 72V 35AH</div></div>
            ${flagsHtml()}
          </div>
          <div class="kc-es-shiftbar">
            <span class="kc-es-gear" data-extra="gear">ECO</span>
            <div class="kc-es-leds">${ledsHtml(12, i => i >= 9 ? "hi" : i >= 6 ? "mid" : "")}</div>
          </div>
          <div class="kc-es-main">
            <div>
              <span class="kc-spd" data-spd>0</span>
              <span class="kc-unit" data-unit>KM/SA</span>
            </div>
            <div class="kc-es-metrics">
              <div><small>GÜÇ</small><b data-extra="kw">0.0 kW</b></div>
              <div><small>BATARYA</small><b data-extra="bat">96%</b></div>
              <div><small>AÇI</small><b data-extra="ang">0°</b></div>
            </div>
          </div>
          <div class="kc-thr" style="margin-bottom:7px"><i data-thr></i></div>
          ${shifterHtml(names)}
        </div>`;
    }

    if (bikeId === "bmx") {
      return `
        <div class="kc kc-bmx" data-kind="bmx">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div><div class="kc-brand" style="color:#22B8CF">APEX BMX PRO</div><div class="kc-sub">26″ WHEELIE · 36T / 16T</div></div>
            ${flagsHtml()}
          </div>
          <div class="kc-bmx-mid">
            <svg class="kc-bmx-svg" viewBox="0 0 96 96">
              <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(34,184,207,0.16)" stroke-width="6"/>
              <circle data-arc="251" cx="48" cy="48" r="40" fill="none" stroke="#22B8CF" stroke-width="6" stroke-linecap="round"
                stroke-dasharray="251 255" stroke-dashoffset="251" transform="rotate(-90 48 48)"/>
              <text x="48" y="45" text-anchor="middle" fill="#66E0F5" font-size="14" font-weight="900" data-extra="cad">0</text>
              <text x="48" y="59" text-anchor="middle" fill="#9AA3B2" font-size="8" font-weight="800" letter-spacing="1">RPM</text>
            </svg>
            <div class="kc-bmx-info">
              <span class="kc-spd" data-spd>0</span>
              <span class="kc-unit" data-unit>KM/SA</span>
              <span class="kc-bmx-phase" data-extra="gear">CRUISE</span>
            </div>
          </div>
          <div class="kc-es-metrics" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 8px">
            <div><small>WATT</small><b data-extra="watt">0 W</b></div>
            <div><small>VİTES</small><b>36/16</b></div>
            <div><small>AÇI</small><b data-extra="ang">0°</b></div>
          </div>
          <div class="kc-thr" style="margin-bottom:7px"><i data-thr></i></div>
        </div>`;
    }

    // rogue & default: taktik asit-yeşil karbon HUD
    return `
      <div class="kc kc-rogue" data-kind="rogue">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div><div class="kc-brand">SHADOW X1</div><div class="kc-sub">TACTICAL CARBON</div></div>
          ${flagsHtml()}
        </div>
        <div class="kc-rogue-mid">
          <svg class="kc-rogue-svg" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r="38" fill="none" stroke="rgba(61,220,132,0.16)" stroke-width="6"/>
            <circle data-arc="238" cx="45" cy="45" r="38" fill="none" stroke="#3DDC84" stroke-width="6" stroke-linecap="butt"
              stroke-dasharray="238 240" stroke-dashoffset="238" transform="rotate(-90 45 45)"/>
            <line x1="45" y1="15" x2="45" y2="25" stroke="rgba(61,220,132,0.5)" stroke-width="1.5"/>
            <line x1="45" y1="65" x2="45" y2="75" stroke="rgba(61,220,132,0.5)" stroke-width="1.5"/>
            <line x1="15" y1="45" x2="25" y2="45" stroke="rgba(61,220,132,0.5)" stroke-width="1.5"/>
            <line x1="65" y1="45" x2="75" y2="45" stroke="rgba(61,220,132,0.5)" stroke-width="1.5"/>
            <text x="45" y="49" text-anchor="middle" fill="#7BFFB1" font-size="11" font-weight="900" data-extra="pct">0%</text>
          </svg>
          <div class="kc-rogue-info">
            <span class="kc-spd" data-spd>0</span>
            <span class="kc-unit" data-unit>KM/SA</span>
            <span class="kc-brand" style="color:#3DDC84" data-mode>${names[0]}</span>
          </div>
        </div>
        <div class="kc-thr" style="margin-bottom:7px"><i data-thr></i></div>
        ${shifterHtml(names)}
      </div>`;
  }

  const state = {
    root: null,
    builtBike: null,
    displayScore: 0,
    lastTargetScore: 0,
    lastCash: -1,
    lastDistStr: "",
    lastMult: -1,
    lastSpdStr: "",
    lastUnitStr: "",
    lastModeIdx: -1,
    lastMuted: null,
    lastWheelieMilestone: 0,
    prevFlags: { stand: false, knee: false, side: false, cross: false, fob: false, bsurf: false, nh: false },
    startX: 0,
    lastState: "",
    openedSettingsFromRide: false,
    bumpTimer: 0,
    cashPulseTimer: 0,
    hooksInstalled: false,
  };

  const dom = {
    cash: null, bikeName: null, dist: null, score: null, mult: null, toasts: null,
    dashHost: null, clusterEl: null, spd: null, unit: null, mode: null, thr: null,
    flagWhl: null, flagTc: null, flagBrk: null, leds: [], pills: [],
    arc: null, arcLen: 0, needle: null, extraKw: null, extraPct: null, extraTemp: null,
    btnMute: null, btnSet: null, btnHome: null,
  };

  function pushToast(opts) {
    if (!dom.toasts) return;
    const { kind = "stunt", kicker = "HAREKET", title = "", reward = "", color = "#38BDF8", icon = "★", duration = 2800 } = opts || {};
    if (!title) return;
    while (dom.toasts.children.length >= 4) dom.toasts.removeChild(dom.toasts.firstChild);

    const card = document.createElement("div");
    card.className = "kz-toast " + kind;
    card.style.setProperty("--t-col", color);

    const badge = document.createElement("div");
    badge.className = "kz-toast-badge";
    badge.textContent = icon;

    const body = document.createElement("div");
    body.className = "kz-toast-body";
    const k = document.createElement("span");
    k.className = "kz-toast-kicker";
    k.textContent = kicker;
    const t = document.createElement("b");
    t.className = "kz-toast-title";
    t.textContent = title;
    body.appendChild(k);
    body.appendChild(t);
    card.appendChild(badge);
    card.appendChild(body);

    if (reward) {
      const r = document.createElement("span");
      r.className = "kz-toast-reward";
      r.textContent = reward;
      card.appendChild(r);
    }

    dom.toasts.appendChild(card);
    window.setTimeout(() => {
      card.classList.add("leaving");
      window.setTimeout(() => card.parentNode && card.parentNode.removeChild(card), 300);
    }, duration);
  }

  function syncMuteIcon() {
    if (!dom.btnMute) return;
    const muted = typeof W !== "undefined" && W.data ? !!W.data.muted : false;
    if (muted === state.lastMuted) return;
    state.lastMuted = muted;
    dom.btnMute.classList.toggle("muted", muted);
    dom.btnMute.setAttribute("aria-label", muted ? "Sesi Aç" : "Sesi Kapat");
    dom.btnMute.title = muted ? "Sesi Aç (M)" : "Sesi Kapat (M)";
    dom.btnMute.innerHTML = muted
      ? `<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
      : `<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  }

  function ensureDom() {
    if (state.root) return state.root;
    const host = document.getElementById("app") || document.body;

    const root = document.createElement("div");
    root.id = "kzPlayHud";
    root.hidden = true;
    root.innerHTML = `
      <header class="kz-top-bar" aria-label="Sürüş telemetrisi">
        <div class="kz-tb-item">
          <span class="kz-tb-lbl">Kazanılan</span>
          <div class="kz-tb-val"><span class="kz-tb-cash" id="kzTbCash">+$0</span></div>
        </div>
        <div class="kz-tb-item">
          <span class="kz-tb-lbl">Motor</span>
          <div class="kz-tb-val kz-tb-bike"><i class="kz-tb-bike-dot" id="kzTbDot"></i><span id="kzTbBike">Hornet X</span></div>
        </div>
        <div class="kz-tb-item">
          <span class="kz-tb-lbl">Mesafe</span>
          <div class="kz-tb-val kz-tb-dist"><span id="kzTbDist">0.00</span><small>km</small></div>
        </div>
        <div class="kz-tb-item kz-tb-score-wrap">
          <span class="kz-tb-lbl">Skor</span>
          <div class="kz-tb-val">
            <span class="kz-tb-score" id="kzTbScore">0</span>
            <span class="kz-tb-mult" id="kzTbMult" hidden>×1</span>
          </div>
        </div>
      </header>

      <div class="kz-toast-stack" id="kzToastStack" aria-live="polite"></div>

      <div class="kc-host" id="kcHost"></div>

      <div class="kz-right-actions" aria-label="Hızlı işlemler">
        <button type="button" class="kz-act-btn" id="kzBtnMute" title="Sesi Kapat / Aç (M)" aria-label="Sesi Kapat"></button>
        <button type="button" class="kz-act-btn" id="kzBtnSet" title="Ayarlar" aria-label="Ayarlar">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.42 1.09H21a2 2 0 1 1 0 4h-.09c-.65.07-1.16.49-1.51 1.09z"/></svg>
        </button>
        <button type="button" class="kz-act-btn" id="kzBtnHome" title="Ana Menü" aria-label="Ana Menü">
          <svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3V10.5z"/></svg>
        </button>
      </div>
    `;

    host.appendChild(root);
    state.root = root;

    dom.cash = root.querySelector("#kzTbCash");
    dom.bikeName = root.querySelector("#kzTbBike");
    dom.dist = root.querySelector("#kzTbDist");
    dom.score = root.querySelector("#kzTbScore");
    dom.mult = root.querySelector("#kzTbMult");
    dom.toasts = root.querySelector("#kzToastStack");
    dom.dashHost = root.querySelector("#kcHost");
    dom.btnMute = root.querySelector("#kzBtnMute");
    dom.btnSet = root.querySelector("#kzBtnSet");
    dom.btnHome = root.querySelector("#kzBtnHome");

    dom.btnMute.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof W !== "undefined" && W.data) {
        W.data.muted = !W.data.muted;
        try { W.save(); } catch (_) {}
      }
      if (typeof ns !== "undefined" && ns.setMuted && typeof W !== "undefined" && W.data) {
        ns.setMuted(W.data.muted);
      } else if (typeof ns !== "undefined" && ns.toggleMute) {
        ns.toggleMute();
      }
      syncMuteIcon();
    });

    dom.btnSet.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof ns !== "undefined" && ns.click) ns.click();
      if (typeof Hs !== "undefined" && Hs.state === "play") {
        Hs.state = "paused";
        state.openedSettingsFromRide = true;
      }
      if (typeof cs !== "undefined" && cs.show) {
        cs.returnTo = "scrPause";
        if (cs.syncSettings) cs.syncSettings();
        cs.show("scrSet");
      }
    });

    dom.btnHome.addEventListener("click", (e) => {
      e.stopPropagation();
      if (typeof ns !== "undefined" && ns.click) ns.click();
      if (typeof Hs !== "undefined" && typeof Hs.bank === "function") {
        try { Hs.bank(); } catch (_) {}
      }
      state.openedSettingsFromRide = false;
      if (typeof js === "function") js();
    });

    document.querySelectorAll("#scrSet [data-back]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.openedSettingsFromRide) {
          state.openedSettingsFromRide = false;
          window.setTimeout(() => {
            if (typeof cs !== "undefined" && cs.show) cs.show(null);
            if (typeof Hs !== "undefined") Hs.state = "play";
            if (typeof _ !== "undefined" && _.keys) {
              for (const k in _.keys) _.keys[k] = false;
            }
          }, 0);
        }
      }, true);
    });

    syncMuteIcon();
    return root;
  }

  function buildDash(bikeId) {
    ensureDom();
    state.builtBike = bikeId;
    const meta = BIKE_META[bikeId] || { name: bikeId.toUpperCase(), accent: "#FF5A1F" };
    const spec = typeof ys !== "undefined" && ys[bikeId] ? ys[bikeId] : { names: ["ECO", "SPORT"] };

    state.root.style.setProperty("--bike-accent", meta.accent);
    dom.bikeName.textContent = meta.name;

    dom.dashHost.innerHTML = buildClusterMarkup(bikeId, spec.names);
    const el = dom.dashHost.firstElementChild;

    dom.clusterEl = el;
    dom.spd = el.querySelector("[data-spd]");
    dom.unit = el.querySelector("[data-unit]");
    dom.mode = el.querySelector("[data-mode]");
    dom.thr = el.querySelector("[data-thr]");
    dom.flagWhl = el.querySelector('[data-f="whl"]');
    dom.flagTc = el.querySelector('[data-f="tc"]');
    dom.flagBrk = el.querySelector('[data-f="brk"]');
    dom.leds = Array.from(el.querySelectorAll("[data-led]"));
    dom.pills = Array.from(el.querySelectorAll(".kc-pill"));
    dom.arc = el.querySelector("[data-arc]");
    dom.arcLen = dom.arc ? Number(dom.arc.getAttribute("data-arc")) || 0 : 0;
    dom.needle = el.querySelector("[data-needle]");
    dom.extraKw = el.querySelector('[data-extra="kw"]');
    dom.extraPct = el.querySelector('[data-extra="pct"]');
    dom.extraTemp = el.querySelector('[data-extra="temp"]');

    // Tuttio merdiven çubuğu yükseklikleri
    if (bikeId === "tut") {
      dom.leds.forEach((led, i) => {
        led.style.height = (25 + i * 9) + "%";
      });
    }

    dom.extraGear = el.querySelector('[data-extra="gear"]');
    dom.extraAng  = el.querySelector('[data-extra="ang"]');
    dom.extraCad  = el.querySelector('[data-extra="cad"]');
    dom.extraWatt = el.querySelector('[data-extra="watt"]');
    dom.extraBat  = el.querySelector('[data-extra="bat"]');
    if (bikeId !== "escooter" && bikeId !== "bmx") {
      const kcEl = el.querySelector(".kc");
      if (kcEl && !kcEl.querySelector(".kc-gear-strip")) {
        const gs = document.createElement("div");
        gs.className = "kc-gear-strip";
        const isPetrol = (bikeId === "r1m" || bikeId === "ktm450");
        gs.innerHTML = `<span class="kc-gs-badge" data-gs-gear>N</span>
          <div class="kc-gs-right">
            <div class="kc-gs-leds">${ledsHtml(8, i => i >= 6 ? "red" : i >= 4 ? "amb" : "")}</div>
            <div class="kc-gs-meta">
              <span data-gs-rpm>${isPetrol ? "1.2K RPM" : "0.0 kW"}</span>
              <span data-gs-ang>0°</span>
            </div>
          </div>`;
        const thrEl = kcEl.querySelector(".kc-thr");
        if (thrEl && thrEl.parentNode) thrEl.parentNode.insertBefore(gs, thrEl);
        else kcEl.appendChild(gs);
      }
      dom.gsGear = el.querySelector("[data-gs-gear]");
      dom.gsRpm  = el.querySelector("[data-gs-rpm]");
      dom.gsAng  = el.querySelector("[data-gs-ang]");
      dom.gsLeds = Array.from(el.querySelectorAll(".kc-gs-leds i"));
    } else {
      dom.gsGear = null; dom.gsRpm = null; dom.gsAng = null; dom.gsLeds = [];
      if (bikeId === "escooter") {
        dom.leds = Array.from(el.querySelectorAll(".kc-es-leds i"));
      }
    }

    // Vites / Mod butonları
    el.querySelectorAll("[data-act]").forEach((b) => {
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (typeof gs !== "undefined" && gs.step) {
          if (typeof ns !== "undefined" && ns.unlock) ns.unlock();
          gs.step(b.dataset.act === "up" ? 1 : -1);
          refreshModeUI(true);
        }
      });
    });

    dom.pills.forEach((b) => {
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = Number(b.dataset.idx);
        if (typeof gs !== "undefined" && gs.set) {
          if (typeof ns !== "undefined" && ns.unlock) ns.unlock();
          gs.set(bikeId, idx);
          refreshModeUI(true);
        }
      });
    });

    state.lastModeIdx = -1;
    state.lastSpdStr = "";
    state.lastUnitStr = "";
    refreshModeUI(false);
  }

  function refreshModeUI(flash) {
    const bikeId = state.builtBike;
    if (!bikeId) return;
    const spec = typeof ys !== "undefined" && ys[bikeId] ? ys[bikeId] : { names: ["ECO", "SPORT"] };
    const idx = typeof gs !== "undefined" && gs.idx ? gs.idx(bikeId) : 0;

    if (idx !== state.lastModeIdx) {
      state.lastModeIdx = idx;
      if (dom.mode) dom.mode.textContent = spec.names[idx] || spec.names[0];
      dom.pills.forEach((btn, i) => btn.classList.toggle("active", i === idx));
    }
    if (flash && dom.clusterEl) {
      dom.clusterEl.classList.remove("flash");
      void dom.clusterEl.offsetWidth;
      dom.clusterEl.classList.add("flash");
      window.setTimeout(() => dom.clusterEl && dom.clusterEl.classList.remove("flash"), 260);
    }
  }

  function installNotificationHooks() {
    if (state.hooksInstalled) return;
    state.hooksInstalled = true;

    if (typeof ds !== "undefined" && typeof ds.add === "function" && !ds.add.__kzHooked) {
      const origDsAdd = ds.add.bind(ds);
      const wrappedDsAdd = function (txt, col) {
        const s = String(txt || "");
        if (s.includes("GÖREV TAMAMLANDI:")) {
          const name = s.replace("GÖREV TAMAMLANDI:", "").replace(/!+$/, "").trim();
          pushToast({ kind: "mission", kicker: "GÖREV YAPILDI", title: name, reward: "✓", color: "#3DDC84", icon: "✓", duration: 3800 });
        } else if (typeof Hs !== "undefined" && Hs.state === "play" && s.length > 0 && s.length <= 44) {
          pushToast({ kind: "stunt", kicker: "BİLDİRİM", title: s, color: col || "#38BDF8", icon: "⚡", duration: 2100 });
        }
        return origDsAdd(txt, col);
      };
      wrappedDsAdd.__kzHooked = true;
      ds.add = wrappedDsAdd;
    }

    if (typeof Pt !== "undefined" && typeof Pt.add === "function" && !Pt.add.__kzHooked) {
      const origPtAdd = Pt.add.bind(Pt);
      const wrappedPtAdd = function (txt, col, scale) {
        const s = String(txt || "");
        if (typeof Hs !== "undefined" && Hs.state === "play" && s && !s.includes("ADMIN MODE")) {
          const isStage = typeof Z !== "undefined" && Z.stage && s === Z.stage.name;
          if (!isStage) {
            pushToast({ kind: "stunt", kicker: "AKROBASİ", title: s, color: col || "#FFD166", icon: "★", duration: 2400 });
          }
        }
        return origPtAdd(txt, col, scale);
      };
      wrappedPtAdd.__kzHooked = true;
      Pt.add = wrappedPtAdd;
    }
  }

  function resetRunTracking() {
    state.displayScore = 0;
    state.lastTargetScore = 0;
    state.lastCash = -1;
    state.lastDistStr = "";
    state.lastMult = -1;
    state.lastWheelieMilestone = 0;
    state.startX = typeof et !== "undefined" ? et.x || 0 : 0;
    for (const k in state.prevFlags) state.prevFlags[k] = false;
    if (dom.toasts) dom.toasts.innerHTML = "";
  }

  function checkLiveMiniEvents() {
    if (typeof et === "undefined" || typeof Mt === "undefined" || et.crashed) return;
    const wDist = Mt.wActive ? Mt.wDist || 0 : 0;
    if (!Mt.wActive) {
      state.lastWheelieMilestone = 0;
    } else {
      for (const m of WHEELIE_MILESTONES_M) {
        if (wDist >= m && state.lastWheelieMilestone < m) {
          state.lastWheelieMilestone = m;
          pushToast({ kind: "stunt", kicker: "UZUN TEK TEKER", title: `${m} m Tek Teker!`, color: m >= 200 ? "#FFD166" : "#38BDF8", icon: "▲", duration: 2500 });
        }
      }
    }

    const flags = {
      stand: (et.stand || 0) > 0.72 && et.th > 0.14,
      knee: (et.knee || 0) > 0.72 && et.th > 0.14,
      side: (et.side || 0) > 0.72 && et.th > 0.14,
      cross: (et.cross || 0) > 0.72 && et.th > 0.14,
      fob: (et.fob || 0) > 0.72 && et.th > 0.12,
      bsurf: (et.bsurf || 0) > 0.72 && et.v > 2,
      nh: (et.oh || 0) > 0.65 && (et.ohL || 0) > 0.65 && et.th > 0.12,
    };
    const labels = {
      stand: ["SELE ÜSTÜ", "#FFC651", "↑"],
      knee: ["DİZ KIR", "#1DD1A1", "◆"],
      side: ["YAN OTURUŞ", "#54A0FF", "▸"],
      cross: ["ÇAPRAZ POZ", "#A855F7", "✕"],
      fob: ["AYAK GİDONA", "#FF9F43", "✦"],
      bsurf: ["MOTOR SÖRFÜ", "#38E8FF", "≈"],
      nh: ["ELLER SERBEST!", "#FF5A36", "★"],
    };
    for (const k in flags) {
      if (flags[k] && !state.prevFlags[k]) {
        const [title, color, icon] = labels[k];
        pushToast({ kind: "stunt", kicker: "HAREKET", title, color, icon, duration: 2000 });
      }
      state.prevFlags[k] = flags[k];
    }
  }

  function tick(dt) {
    fixGarageShowroom();
    if (typeof Hs === "undefined") return;
    const gEl = document.getElementById("garage"); const isPlaying = (Hs.state === "play" || Hs.state === "crashed") && (!gEl || gEl.hidden);
    const root = ensureDom();

    if (isPlaying !== !root.hidden) root.hidden = !isPlaying;
    if (Hs.state === "play" && state.lastState !== "play" && !state.openedSettingsFromRide) resetRunTracking();
    state.lastState = Hs.state;
    if (!isPlaying) return;

    installNotificationHooks();
    const bikeId = typeof W !== "undefined" && W.data ? W.data.bike : "lbx";
    if (state.builtBike !== bikeId) buildDash(bikeId);

    // 1. Üst orta bar
    if (typeof Mt !== "undefined") {
      const cash = typeof Mt.payout === "function" ? Mt.payout() : 0;
      if (cash !== state.lastCash) {
        if (state.lastCash >= 0 && cash > state.lastCash) {
          state.cashPulseTimer = 0.22;
          dom.cash.classList.add("pulse");
        }
        state.lastCash = cash;
        dom.cash.textContent = "+$" + cash.toLocaleString();
      }
      if (state.cashPulseTimer > 0) {
        state.cashPulseTimer -= dt;
        if (state.cashPulseTimer <= 0) dom.cash.classList.remove("pulse");
      }

      const targetScore = Math.round(Mt.score || 0);
      if (targetScore > state.lastTargetScore + 25) {
        state.bumpTimer = 0.18;
        dom.score.classList.add("bump");
      }
      state.lastTargetScore = targetScore;
      const diff = targetScore - state.displayScore;
      state.displayScore = Math.abs(diff) < 1 ? targetScore : state.displayScore + diff * Math.min(1, dt * 12);
      dom.score.textContent = Math.round(state.displayScore).toLocaleString();

      if (state.bumpTimer > 0) {
        state.bumpTimer -= dt;
        if (state.bumpTimer <= 0) dom.score.classList.remove("bump");
      }

      const mult = Mt.mult || 1;
      if (mult !== state.lastMult) {
        state.lastMult = mult;
        dom.mult.hidden = mult <= 1;
        dom.mult.textContent = "×" + mult;
      }
    }

    // 2. Mesafe + Motora özel kokpit güncellemeleri
    if (typeof et !== "undefined") {
      const km = Math.max(0, ((et.x || 0) - state.startX) / 1000);
      const distStr = km.toFixed(2);
      if (distStr !== state.lastDistStr) {
        state.lastDistStr = distStr;
        dom.dist.textContent = distStr;
      }

      const spdVal = typeof G !== "undefined" && G.speed ? G.speed(et.v || 0) : (et.v || 0) * 3.6;
      const spdStr = String(Math.round(spdVal));
      if (spdStr !== state.lastSpdStr && dom.spd) {
        state.lastSpdStr = spdStr;
        dom.spd.textContent = spdStr;
      }
      const unitStr = typeof G !== "undefined" && G.speedLabel ? G.speedLabel().toUpperCase() : "KM/SA";
      if (unitStr !== state.lastUnitStr && dom.unit) {
        state.lastUnitStr = unitStr;
        dom.unit.textContent = unitStr;
      }

      const topSpd = typeof tt !== "undefined" && tt && tt.b && tt.b.top ? tt.b.top : 30;
      const thr = Math.max(0, Math.min(1, typeof _ !== "undefined" && _.throttle ? _.throttle() : et.thr || 0));
      const brk = typeof _ !== "undefined" && _.brake ? _.brake() : et.brk || 0;
      const ratio = Math.min(1, Math.max((et.v || 0) / topSpd, thr * 0.72));

      if (dom.thr) dom.thr.style.width = Math.round(thr * 100) + "%";
      if (dom.flagWhl) dom.flagWhl.classList.toggle("on", !!(typeof Mt !== "undefined" && Mt.wActive));
      if (dom.flagTc) dom.flagTc.classList.toggle("on", !!(typeof _ !== "undefined" && _.tc));
      if (dom.flagBrk) dom.flagBrk.classList.toggle("on", brk > 0.08);

      if (dom.leds.length) {
        const lit = Math.round(ratio * dom.leds.length);
        for (let i = 0; i < dom.leds.length; i++) dom.leds[i].classList.toggle("on", i < lit);
      }
      if (dom.arc && dom.arcLen > 0) {
        dom.arc.setAttribute("stroke-dashoffset", String(Math.round(dom.arcLen * (1 - ratio))));
      }
      if (dom.needle) {
        if (bikeId === "ub") {
          dom.needle.setAttribute("transform", `rotate(${(-120 + ratio * 240).toFixed(1)} 65 65)`);
        } else if (bikeId === "etm") {
          dom.needle.setAttribute("transform", `rotate(${(-90 + ratio * 180).toFixed(1)} 115 82)`);
        }
      }
      const wDeg = Math.round(Math.abs((et.th || 0) * 180 / Math.PI));
      const vRatio = Math.max(0, Math.min(1, (et.v || 0) / Math.max(1, topSpd)));
      if (dom.extraKw) dom.extraKw.textContent = (bikeId === "escooter" ? (ratio * 6.8).toFixed(1) : (ratio * 16.5).toFixed(1)) + " kW";
      if (dom.extraPct) dom.extraPct.textContent = Math.round(ratio * 100) + "%";
      if (dom.extraTemp) dom.extraTemp.textContent = Math.round(78 + ratio * 22) + "°C";
      if (dom.extraAng) dom.extraAng.textContent = wDeg + "°";
      if (dom.extraBat) dom.extraBat.textContent = Math.max(12, Math.round(98 - km * 4.5)) + "%";
      if (bikeId === "escooter" && dom.extraGear) {
        const esModes = ["ECO", "DRIVE", "TURBO"];
        const mIdx = Math.max(0, Math.min(2, (typeof gs !== "undefined" && gs.idx ? gs.idx(bikeId) : 0)));
        dom.extraGear.textContent = vRatio > 0.78 ? "TURBO" : (vRatio > 0.42 ? "DRIVE" : esModes[mIdx]);
        dom.extraGear.classList.toggle("hot", vRatio > 0.78);
      }
      if (bikeId === "bmx") {
        const cad = (et.thr > 0.06 && !et.air) ? Math.round(45 + vRatio * 88) : 0;
        const watts = (et.thr > 0.06 && !et.air) ? Math.round(120 + ratio * 740) : 0;
        if (dom.extraCad) dom.extraCad.textContent = String(cad);
        if (dom.extraWatt) dom.extraWatt.textContent = watts + " W";
        if (dom.extraGear) dom.extraGear.textContent = wDeg >= 8 ? "MANUAL" : (thr > 0.55 ? "PUMP" : "CRUISE");
        if (dom.arc && dom.arcLen > 0) {
          const cadRatio = Math.min(1, cad / 135);
          dom.arc.setAttribute("stroke-dashoffset", String(Math.round(dom.arcLen * (1 - cadRatio))));
        }
      }
      // Live realistic Gear-Shift & RPM sweep for ALL 11 motorcycles!
      if (dom.gsGear && dom.gsRpm && dom.gsAng) {
        const isPetrol = (bikeId === "r1m" || bikeId === "ktm450");
        const maxGears = bikeId === "r1m" ? 6 : (bikeId === "ktm450" ? 5 : 3);
        let gearStr = "N", gearFrac = 0;
        if ((et.v || 0) > 0.6) {
          const gPos = vRatio * maxGears;
          const gNum = Math.min(maxGears, Math.max(1, Math.floor(gPos) + 1));
          gearStr = isPetrol ? String(gNum) : ("M" + gNum);
          gearFrac = gPos - Math.floor(gPos);
          if (gNum === maxGears && vRatio > 0.92) gearFrac = 0.88 + (vRatio - 0.92) * 1.5;
        }
        const rpmRatio = (et.v || 0) <= 0.6 ? (0.12 + thr * 0.65) : Math.min(1, 0.28 + gearFrac * 0.72);
        const shiftHot = rpmRatio > 0.84;
        dom.gsGear.textContent = gearStr;
        dom.gsGear.classList.toggle("shift-hot", shiftHot);
        if (isPetrol) {
          const maxRpm = bikeId === "r1m" ? 16.5 : 11.2;
          dom.gsRpm.textContent = (1.2 + rpmRatio * (maxRpm - 1.2)).toFixed(1) + "K RPM";
        } else {
          const maxKw = bikeId === "varg" ? 60 : (bikeId === "ub" ? 18 : 12.5);
          dom.gsRpm.textContent = (ratio * maxKw).toFixed(1) + " kW";
        }
        dom.gsAng.textContent = wDeg + "°";
        if (dom.gsLeds && dom.gsLeds.length) {
          const lit = Math.round(rpmRatio * dom.gsLeds.length);
          for (let i = 0; i < dom.gsLeds.length; i++) {
            dom.gsLeds[i].classList.toggle("on", i < lit);
            dom.gsLeds[i].classList.toggle("flash", shiftHot && i >= 6);
          }
        }
      }
    }

    refreshModeUI(false);
    syncMuteIcon();
    if (Hs.state === "play") checkLiveMiniEvents();
  }

  let lastTs = 0;
  function rafLoop(ts) {
    const dt = lastTs > 0 ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
    lastTs = ts;
    try { tick(dt); } catch (_) {}
    window.requestAnimationFrame(rafLoop);
  }


  // Garajda "Sürücü" sekmesindeyken motoru gizle, sürücüyü canlı idle animasyonuyla ayakta göster
  function buildStandingIdlePose(t) {
    const breath = Math.sin(t * 2.1);       // nefes alma (yavaş ve doğal)
    const sway   = Math.sin(t * 0.95);      // hafif ağırlık kaydırma
    const armS   = Math.sin(t * 1.35 + 0.6);// kolların rahat salınımı
    const headB  = Math.sin(t * 1.7 + 1.1); // hafif baş hareketi

    const hipX = 0.015 * sway;
    const hipY = 0.90 + 0.006 * breath;

    const torsoA = 0.035 + 0.022 * sway;
    const shX = hipX + Math.sin(torsoA) * 0.50;
    const shY = hipY + Math.cos(torsoA) * 0.50 + 0.012 * breath;

    const headX = shX + 0.015 + 0.006 * sway;
    const headY = shY + 0.165 + 0.010 * breath + 0.005 * headB;
    const headRot = 0.04 * headB - 0.025 * sway;

    // Bacaklar: biri hafif önde rahat duruş (toe & toeF dahil!)
    const knee  = { x:  0.045 + 0.010 * sway, y: 0.49 };
    const ank   = { x:  0.025,                y: 0.085 };
    const toe   = { x:  0.195,                y: 0.025 };
    const kneeF = { x: -0.055 + 0.008 * sway, y: 0.49 };
    const ankF  = { x: -0.095,                y: 0.085 };
    const toeF  = { x:  0.075,                y: 0.025 };

    // Kollar: dirsekler hafif kırık, omuzlardan doğal sarkıyor
    const elb   = { x: shX + 0.095 + 0.012 * armS, y: shY - 0.255 + 0.008 * breath };
    const hand  = { x: shX + 0.135 + 0.020 * armS, y: shY - 0.495 + 0.012 * breath };
    const elbF  = { x: shX - 0.085 - 0.010 * armS, y: shY - 0.260 + 0.008 * breath };
    const handF = { x: shX - 0.115 - 0.016 * armS, y: shY - 0.500 + 0.010 * breath };

    return {
      hip:   { x: hipX, y: hipY },
      hipN:  { x: hipX + 0.015, y: hipY },
      hipF:  { x: hipX - 0.015, y: hipY },
      sh:    { x: shX,  y: shY },
      head:  { x: headX, y: headY },
      headRot,
      torsoA,
      knee, ank, toe, kneeF, ankF, toeF,
      elb, hand, elbF, handF,
      stand: 1, side: 0, cross: 0, fob: 0, fobN: 0, tuck: 0, twist: 0,
      knee2: 0, oh: 0, ohL: 0,
    };
  }

  function renderRiderIdleShowroom(dt) {
    const e = os;
    e.t = (e.t || 0) + dt;
    Lt.setTransform(qt, 0, 0, qt, 0, 0);

    const o = e.panelW();
    const a = Dt - o;
    const floorY = 0.78 * Wt;
    const cx = 0.5 * a;

    // Arka plan & showroom ışığı
    Lt.fillStyle = "#08080A";
    Lt.fillRect(0, 0, Dt, Wt);
    let r = Lt.createRadialGradient(cx, floorY - 0.16 * Wt, 10, cx, floorY - 0.16 * Wt, 0.72 * Math.max(a, Wt));
    r.addColorStop(0, "#2A2B32");
    r.addColorStop(0.52, "#14151A");
    r.addColorStop(1, "#08080A");
    Lt.fillStyle = r;
    Lt.fillRect(0, 0, Dt, floorY);

    // Tavan spot ışığı konisi
    Lt.save();
    Lt.globalCompositeOperation = "lighter";
    r = Lt.createLinearGradient(0, 0, 0, floorY);
    r.addColorStop(0, "rgba(255,255,255,0.12)");
    r.addColorStop(1, "rgba(255,255,255,0.02)");
    Lt.fillStyle = r;
    Lt.beginPath();
    Lt.moveTo(cx - 0.08 * a, 0);
    Lt.lineTo(cx + 0.08 * a, 0);
    Lt.lineTo(cx + 0.40 * a, floorY);
    Lt.lineTo(cx - 0.40 * a, floorY);
    Lt.fill();
    Lt.restore();

    // Zemin
    r = Lt.createLinearGradient(0, floorY, 0, Wt);
    r.addColorStop(0, "#17181E");
    r.addColorStop(1, "#060608");
    Lt.fillStyle = r;
    Lt.fillRect(0, floorY, Dt, Wt - floorY);
    Lt.fillStyle = "rgba(255,255,255,0.09)";
    Lt.fillRect(0, floorY, a, 1);

    // Spot zemin parlaması
    r = Lt.createRadialGradient(cx, floorY, 0, cx, floorY, 0.36 * a);
    r.addColorStop(0, "rgba(255,255,255,0.11)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    Lt.fillStyle = r;
    Lt.beginPath();
    Lt.ellipse(cx, floorY + 5 * Gt, 0.36 * a, 28 * Gt, 0, 0, Math.PI * 2);
    Lt.fill();

    // Sürücü ölçeği (motorsuz olduğu için net, heybetli ve rahat görünür)
    const scale = Math.min(0.62 * floorY / 1.75, 0.56 * a / 1.0);
    const pose = buildStandingIdlePose(e.t);
    const look = V.v;
    const dummyN = { ohL: 0 };

    // Yansıma (zemin altında yumuşak — try/finally ile clip sızıntısı engellendi)
    Lt.save();
    try {
      Lt.beginPath();
      Lt.rect(0, floorY, a, Wt - floorY);
      Lt.clip();
      Lt.globalAlpha = 0.16;
      Lt.translate(cx, floorY);
      Lt.scale(scale, scale);
      if (typeof Jo === "function") Jo(pose, look, dummyN);
      if (typeof Xo === "function") Xo(pose, look);
    } finally {
      Lt.restore();
      Lt.globalAlpha = 1;
    }

    // Zemin temas gölgesi (nefes aldıkça hafif oynar)
    const shW = (0.28 + 0.012 * Math.sin(e.t * 2.1)) * scale;
    Lt.fillStyle = "rgba(0,0,0,0.62)";
    Lt.beginPath();
    Lt.ellipse(cx, floorY + 2 * Gt, shW, 0.045 * scale, 0, 0, Math.PI * 2);
    Lt.fill();

    // Ayakta duran sürücü (motorsuz, canlı idle animasyonlu)
    Lt.save();
    try {
      Lt.translate(cx, floorY);
      Lt.scale(scale, -scale);
      if (typeof Jo === "function") Jo(pose, look, dummyN);
      if (typeof Xo === "function") Xo(pose, look);
    } finally {
      Lt.restore();
    }
  }

  function installRiderOnlyGarageHook() {
    if (typeof window.ss !== "function" || window.ss.__kzRiderOnlyWrapped) return;
    if (typeof os === "undefined" || typeof Jo !== "function" || typeof Xo !== "function" || typeof V === "undefined") return;
    const origSs = window.ss;
    const wrappedSs = function (dt) {
      if (typeof Lt !== "undefined" && Lt && Lt.save) Lt.save();
      try {
        if (os.tab === "rider") {
          renderRiderIdleShowroom(dt || 1 / 60);
          return;
        }
        return origSs(dt);
      } catch (err) {
        console.error("KRAZON garage render:", err);
      } finally {
        if (typeof Lt !== "undefined" && Lt && Lt.restore) {
          Lt.restore();
          if (typeof qt !== "undefined") Lt.setTransform(qt, 0, 0, qt, 0, 0);
          Lt.globalAlpha = 1;
        }
      }
    };
    wrappedSs.__kzRiderOnlyWrapped = true;
    window.ss = wrappedSs;
  }

  function init() {
    fixGarageShowroom();
    installRiderOnlyGarageHook();
    if (typeof window.Yt === "function" && !window.Yt.__kzSafeCanvas) {
      const origYt = window.Yt;
      const safeYt = function (interp, dt) {
        if (typeof Lt !== "undefined" && Lt && Lt.save) Lt.save();
        try {
          return origYt(interp, dt);
        } catch (err) {
          console.error("KRAZON render:", err);
        } finally {
          if (typeof Lt !== "undefined" && Lt && Lt.restore) {
            Lt.restore();
            Lt.globalAlpha = 1;
          }
        }
      };
      safeYt.__kzSafeCanvas = true;
      window.Yt = safeYt;
    }
    ensureDom();
    installNotificationHooks();
    window.requestAnimationFrame(rafLoop);
  }

  window.KRAZON_HUD_V2 = { pushToast, buildDash, refreshMode: () => refreshModeUI(true) };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
