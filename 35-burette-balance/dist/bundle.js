(() => {
  // src/audio.ts
  var SFX_FILES = {
    drop: "assets/audio/drop.wav",
    stopcock: "assets/audio/stopcock.wav",
    swirl: "assets/audio/swirl.wav",
    draft: "assets/audio/draft.wav",
    equiv_chime: "assets/audio/equiv_chime.wav",
    sparkle_3star: "assets/audio/sparkle_3star.wav",
    overshoot: "assets/audio/overshoot.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var LabAudio = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    lastDropSfxTime = 0;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmEl) {
        this.bgmEl.muted = muted;
        if (!muted && this.unlocked && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadBuffers();
      }
      if (!this.bgmEl) {
        const el = new Audio("assets/audio/lab_ambience.mp3");
        el.loop = true;
        el.volume = 0.24;
        el.muted = this.muted;
        this.bgmEl = el;
      }
      this.unlocked = true;
      if (!this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    async preloadBuffers() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_FILES);
      await Promise.all(
        entries.map(async ([key, url]) => {
          try {
            const resp = await fetch(url);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            if (!this.ctx) return;
            const decoded = await this.ctx.decodeAudioData(arr);
            this.buffers.set(key, decoded);
          } catch {
          }
        })
      );
    }
    play(key, volume = 0.7, playbackRate = 1) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const now = this.ctx.currentTime;
        if (key === "drop") {
          if (now - this.lastDropSfxTime < 0.055) return;
          this.lastDropSfxTime = now;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = playbackRate;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
      } catch {
      }
    }
    playDrop(proximity01) {
      const rate = 0.92 + proximity01 * 0.28 + (Math.random() - 0.5) * 0.04;
      this.play("drop", 0.45, rate);
    }
  };

  // src/platform.ts
  var SAVE_KEY = "burette_balance_save_v1";
  var HIGH_SCORE_KEY = "high_score";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestStars: {},
    highScore: 0,
    muted: false,
    highestUnlocked: 0
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const mem = memoryFallback.get(key);
      return mem ? JSON.parse(mem) : null;
    }
  }
  function writeLocalFallback(key, value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      memoryFallback.set(key, serialized);
    }
  }
  async function loadSaveData() {
    let raw = null;
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 600));
        raw = await Promise.race([storage.get(SAVE_KEY, void 0), timeout]);
      } catch {
        raw = null;
      }
    } else {
      raw = readLocalFallback(SAVE_KEY);
    }
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const bestStars = {};
    if (obj.bestStars && typeof obj.bestStars === "object") {
      for (const [k, v] of Object.entries(obj.bestStars)) {
        const idx = Number(k);
        if (Number.isInteger(idx) && typeof v === "number" && Number.isFinite(v)) {
          bestStars[idx] = Math.max(0, Math.min(3, Math.round(v)));
        }
      }
    }
    return {
      schemaVersion: 1,
      bestStars,
      highScore: typeof obj.highScore === "number" && Number.isFinite(obj.highScore) ? obj.highScore : 0,
      muted: Boolean(obj.muted),
      highestUnlocked: typeof obj.highestUnlocked === "number" && Number.isFinite(obj.highestUnlocked) ? Math.max(0, Math.floor(obj.highestUnlocked)) : 0
    };
  }
  async function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, data);
        await storage.set(HIGH_SCORE_KEY, data.highScore);
      } catch {
      }
    } else {
      writeLocalFallback(SAVE_KEY, data);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => {
          const snap = getSnapshot();
          return {
            [SAVE_KEY]: snap,
            [HIGH_SCORE_KEY]: snap.highScore
          };
        },
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/chemistry.ts
  var DROP_VOLUME_ML = 0.05;
  var MAX_BURETTE_ML = 50;
  function makeShipment(id, code, acidFormula, acidName, acidType, acidVolumeMl, baseMolarity, trueMolarity, draftFrequency, hint, pKa) {
    const equivalenceMl = Number((trueMolarity * acidVolumeMl / baseMolarity).toFixed(3));
    return {
      id,
      code,
      acidFormula,
      acidName,
      acidType,
      pKa,
      acidVolumeMl,
      baseMolarity,
      trueMolarity,
      equivalenceMl,
      draftFrequency,
      hint
    };
  }
  var SHIPMENTS = [
    makeShipment(
      0,
      "SHIP-A01",
      "HCl",
      "Hydrochloric Acid",
      "strong",
      25,
      0.1,
      0.08,
      0.15,
      "Strong acid \u2014 watch for the sharp pH jump and warm tip glow near equivalence."
    ),
    makeShipment(
      1,
      "SHIP-B02",
      "HNO\u2083",
      "Nitric Acid",
      "strong",
      25,
      0.1,
      0.112,
      0.35,
      "Higher concentration \u2014 use Fast Stream early, then switch to +1 Drop as pink swirls linger."
    ),
    makeShipment(
      2,
      "SHIP-C03",
      "HBr",
      "Hydrobromic Acid",
      "strong",
      20,
      0.1,
      0.075,
      0.55,
      "Smaller 20.0 mL sample \u2014 equivalence arrives sooner than you think!"
    ),
    makeShipment(
      3,
      "SHIP-D04",
      "CH\u2083COOH",
      "Acetic Acid",
      "weak",
      25,
      0.1,
      0.092,
      0.7,
      "Weak acid buffer curve \u2014 pH rises gradually before a slightly basic equivalence (~8.7).",
      4.76
    ),
    makeShipment(
      4,
      "SHIP-E05",
      "HCl",
      "Industrial HCl",
      "strong",
      25,
      0.125,
      0.145,
      0.85,
      "Concentrated 0.125 M NaOH titrant \u2014 stray lab drafts are more frequent here."
    ),
    makeShipment(
      5,
      "SHIP-F06",
      "HCOOH",
      "Formic Acid",
      "weak",
      20,
      0.1,
      0.128,
      1,
      "Final certification: weak acid with brisk drafts. Steady the balance and nail the pale pink!",
      3.75
    )
  ];
  function getShipment(index) {
    if (index < SHIPMENTS.length) {
      return SHIPMENTS[index];
    }
    const seed = index * 137 + 29;
    const pseudo = (n) => {
      const x = Math.sin(seed + n * 43.17) * 1e4;
      return x - Math.floor(x);
    };
    const isWeak = index % 2 === 1;
    const acidVolumeMl = pseudo(1) > 0.5 ? 25 : 20;
    const baseMolarity = pseudo(2) > 0.65 ? 0.125 : 0.1;
    const targetEq = 14 + Math.floor(pseudo(3) * 18);
    const rawM = targetEq * baseMolarity / acidVolumeMl;
    const trueMolarity = Number((Math.round(rawM * 250) / 250).toFixed(3));
    const code = `SHIP-X${String(index + 1).padStart(2, "0")}`;
    return makeShipment(
      index,
      code,
      isWeak ? "CH\u2083COOH" : "HCl",
      isWeak ? "Mystery Weak Acid" : "Mystery Strong Acid",
      isWeak ? "weak" : "strong",
      acidVolumeMl,
      baseMolarity,
      trueMolarity,
      Math.min(1.15, 0.7 + (index - 5) * 0.08),
      isWeak ? "Endless weak acid assay \u2014 watch the buffer shoulder and tip glow." : "Endless strong acid assay \u2014 precision drops earn 3 stars.",
      isWeak ? 4.76 : void 0
    );
  }
  function computePh(shipment, vBaseMl) {
    const Kw = 1e-14;
    const Va = shipment.acidVolumeMl;
    const Vb = Math.max(0, vBaseMl);
    const Vtot = Va + Vb;
    const Ca = shipment.trueMolarity * Va / Vtot;
    const Cb = shipment.baseMolarity * Vb / Vtot;
    if (shipment.acidType === "strong") {
      const delta = Ca - Cb;
      const hPlus = 0.5 * (delta + Math.sqrt(delta * delta + 4 * Kw));
      return clampPh(-Math.log10(Math.max(hPlus, 1e-15)));
    }
    const Ka = Math.pow(10, -(shipment.pKa ?? 4.76));
    let lo = 0;
    let hi = 14;
    for (let i = 0; i < 36; i++) {
      const mid = 0.5 * (lo + hi);
      const H = Math.pow(10, -mid);
      const f = H + Cb - Kw / H - Ca * Ka / (H + Ka);
      if (f > 0) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return clampPh(0.5 * (lo + hi));
  }
  function clampPh(ph) {
    return Math.max(0, Math.min(14, ph));
  }
  function computeIndicatorColor(shipment, vBaseMl, ph, transientPink = 0) {
    const diffMl = vBaseMl - shipment.equivalenceMl;
    const dropsPast = diffMl / DROP_VOLUME_ML;
    const clearR = 224;
    const clearG = 242;
    const clearB = 254;
    const clearA = 0.24;
    const paleR = 249;
    const paleG = 168;
    const paleB = 212;
    const paleA = 0.52;
    const magR = 225;
    const magG = 29;
    const magB = 116;
    const magA = 0.82;
    if (dropsPast >= 1.8 || ph >= 10.35) {
      const t = Math.min(1, Math.max(0, (dropsPast - 1.5) / 2));
      return {
        r: Math.round(paleR + (magR - paleR) * (0.65 + 0.35 * t)),
        g: Math.round(paleG + (magG - paleG) * (0.65 + 0.35 * t)),
        b: Math.round(paleB + (magB - paleB) * (0.65 + 0.35 * t)),
        alpha: paleA + (magA - paleA) * (0.65 + 0.35 * t),
        label: "BRIGHT MAGENTA (OVERSHOT)",
        state: "overshot"
      };
    }
    if (dropsPast >= -1.2 && dropsPast < 1.8 && ph >= 6.8) {
      const t = Math.min(1, Math.max(0, (dropsPast + 1.2) / 2.2));
      return {
        r: Math.round(clearR + (paleR - clearR) * (0.45 + 0.55 * t)),
        g: Math.round(clearG + (paleG - clearG) * (0.45 + 0.55 * t)),
        b: Math.round(clearB + (paleB - clearB) * (0.45 + 0.55 * t)),
        alpha: clearA + (paleA - clearA) * (0.45 + 0.55 * t),
        label: "PALE PINK ENDPOINT",
        state: "endpoint"
      };
    }
    const flash = Math.min(0.65, Math.max(0, transientPink));
    if (flash > 0.04) {
      return {
        r: Math.round(clearR + (paleR - clearR) * flash),
        g: Math.round(clearG + (paleG - clearG) * flash),
        b: Math.round(clearB + (paleB - clearB) * flash),
        alpha: clearA + (paleA - clearA) * flash * 0.8,
        label: "FAINT PINK SWIRL",
        state: "faint"
      };
    }
    return {
      r: clearR,
      g: clearG,
      b: clearB,
      alpha: clearA,
      label: "COLORLESS (ACIDIC)",
      state: "clear"
    };
  }
  function buildMolarityChoices(shipment, measuredVolumeMl) {
    const safeVb = Math.max(0.05, measuredVolumeMl);
    const exactMa = shipment.baseMolarity * safeVb / shipment.acidVolumeMl;
    const roundedExact = Number(exactMa.toFixed(4));
    const candidates = /* @__PURE__ */ new Set([roundedExact]);
    const distractors = [
      // Common mistake 1: inverted ratio (M_b * V_a) / V_b
      shipment.baseMolarity * shipment.acidVolumeMl / safeVb,
      // Common mistake 2: off by ~18%
      exactMa * 1.18,
      // Common mistake 3: off by ~16% lower
      exactMa * 0.84,
      // Common mistake 4: half/double factor
      exactMa * 0.5,
      exactMa * 1.35
    ];
    for (const d of distractors) {
      if (candidates.size >= 4) break;
      const r = Number(Math.max(5e-3, Math.min(0.45, d)).toFixed(4));
      if (Math.abs(r - roundedExact) >= 4e-3) {
        candidates.add(r);
      }
    }
    while (candidates.size < 4) {
      const r = Number((roundedExact + 0.015 * candidates.size).toFixed(4));
      candidates.add(r);
    }
    const list = Array.from(candidates).map((val) => ({
      value: val,
      label: `${val.toFixed(3)} M`,
      isCorrect: Math.abs(val - roundedExact) < 1e-6
    }));
    const seed = Math.round(safeVb * 100) + shipment.id * 31;
    list.sort((a, b) => {
      const ha = Math.sin(a.value * 9173 + seed) * 1e3;
      const hb = Math.sin(b.value * 9173 + seed) * 1e3;
      return ha - hb;
    });
    return list;
  }
  function evaluateShipment(shipment, measuredVolumeMl, selectedMolarity, calculationCorrect) {
    const diffMl = measuredVolumeMl - shipment.equivalenceMl;
    const dropError = diffMl / DROP_VOLUME_ML;
    const absDropError = Math.abs(dropError);
    const overshotMagenta = dropError >= 1.8;
    const measuredMolarity = shipment.baseMolarity * measuredVolumeMl / shipment.acidVolumeMl;
    let stars = 1;
    let verdictTitle = "Endpoint Off Target";
    let verdictDetail = "";
    if (!overshotMagenta && absDropError <= 1.5 && calculationCorrect) {
      stars = 3;
      verdictTitle = "Crystal Pale-Pink Equivalence!";
      verdictDetail = absDropError < 0.35 ? "Pinpoint drop accuracy \u2014 textbook analytical chemistry!" : `Within ${absDropError.toFixed(1)} drops of exact equivalence.`;
    } else if (!overshotMagenta && absDropError <= 3.5) {
      stars = 2;
      verdictTitle = calculationCorrect ? "Close Endpoint" : "Good Titration, Check Math";
      verdictDetail = calculationCorrect ? `Stopped ${Math.abs(dropError).toFixed(1)} drops ${dropError >= 0 ? "past" : "before"} equivalence.` : `Great drop control, but M_a = (M_b \xD7 V_b) / V_a gave ${measuredMolarity.toFixed(3)} M.`;
    } else if (overshotMagenta && absDropError <= 3.2 && calculationCorrect) {
      stars = 2;
      verdictTitle = "Slightly Overshot (Magenta)";
      verdictDetail = `Overshot by ${dropError.toFixed(1)} drops \u2014 phenolphthalein turned bright magenta.`;
    } else {
      stars = 1;
      verdictTitle = overshotMagenta ? "Overshot \u2014 Bright Magenta!" : "Stopped Too Early";
      verdictDetail = overshotMagenta ? `Overshot by ${dropError.toFixed(1)} drops. Switch to +1 Drop when the tip glows amber.` : `Stopped ${Math.abs(dropError).toFixed(1)} drops short of the equivalence point.`;
    }
    const accuracyPoints = Math.max(100, Math.round(900 - absDropError * 110));
    const calcBonus = calculationCorrect ? 250 : 0;
    const starBonus = stars === 3 ? 350 : stars === 2 ? 150 : 0;
    const pointsEarned = accuracyPoints + calcBonus + starBonus;
    return {
      shipment,
      measuredVolumeMl,
      equivalenceMl: shipment.equivalenceMl,
      dropError,
      absDropError,
      measuredMolarity,
      trueMolarity: shipment.trueMolarity,
      selectedMolarity,
      calculationCorrect,
      overshotMagenta,
      stars,
      pointsEarned,
      verdictTitle,
      verdictDetail
    };
  }

  // src/renderer.ts
  var LabRenderer = class {
    ctx;
    layout;
    constructor(canvas2) {
      const ctx = canvas2.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.layout = this.computeLayout(canvas2.clientWidth || 1280, canvas2.clientHeight || 720);
    }
    computeLayout(width, height) {
      const isPortrait = height > width * 1.05;
      const topSafe = isPortrait ? 64 : 68;
      const bottomSafe = isPortrait ? 132 : 88;
      const usableH = Math.max(220, height - topSafe - bottomSafe);
      if (isPortrait) {
        const labCenterX2 = width * 0.34;
        const buretteTopY2 = topSafe + usableH * 0.03;
        const buretteBottomY2 = topSafe + usableH * 0.43;
        const buretteWidth2 = Math.max(22, Math.min(34, width * 0.075));
        const stopcockY2 = buretteBottomY2 + usableH * 0.035;
        const tipY2 = stopcockY2 + usableH * 0.055;
        const flaskTopY2 = tipY2 + usableH * 0.055;
        const flaskBottomY2 = topSafe + usableH * 0.84;
        const flaskBaseWidth2 = Math.max(82, Math.min(138, width * 0.32));
        const flaskNeckWidth2 = flaskBaseWidth2 * 0.28;
        const balanceW2 = flaskBaseWidth2 * 1.38;
        const balanceH2 = Math.max(40, usableH * 0.12);
        const balanceRect2 = {
          x: labCenterX2 - balanceW2 / 2,
          y: flaskBottomY2 + 2,
          w: balanceW2,
          h: balanceH2
        };
        const plotX = width * 0.56;
        const plotW2 = width - plotX - 12;
        const plotH2 = Math.min(usableH * 0.62, 340);
        const plotY2 = topSafe + (usableH - plotH2) * 0.42;
        return {
          width,
          height,
          isPortrait,
          labCenterX: labCenterX2,
          buretteTopY: buretteTopY2,
          buretteBottomY: buretteBottomY2,
          buretteWidth: buretteWidth2,
          stopcockY: stopcockY2,
          tipY: tipY2,
          flaskTopY: flaskTopY2,
          flaskBottomY: flaskBottomY2,
          flaskBaseWidth: flaskBaseWidth2,
          flaskNeckWidth: flaskNeckWidth2,
          balanceRect: balanceRect2,
          plotterRect: { x: plotX, y: plotY2, w: plotW2, h: plotH2 },
          stopcockHit: {
            x: labCenterX2 - 42,
            y: stopcockY2 - 26,
            w: 84,
            h: 52
          },
          flaskHit: {
            x: labCenterX2 - flaskBaseWidth2 * 0.6,
            y: flaskTopY2,
            w: flaskBaseWidth2 * 1.2,
            h: flaskBottomY2 - flaskTopY2
          }
        };
      }
      const labCenterX = width * 0.28;
      const buretteTopY = topSafe + usableH * 0.02;
      const buretteBottomY = topSafe + usableH * 0.44;
      const buretteWidth = Math.max(24, Math.min(38, usableH * 0.068));
      const stopcockY = buretteBottomY + usableH * 0.045;
      const tipY = stopcockY + usableH * 0.06;
      const flaskTopY = tipY + usableH * 0.045;
      const flaskBottomY = topSafe + usableH * 0.83;
      const flaskBaseWidth = Math.max(96, Math.min(168, usableH * 0.29));
      const flaskNeckWidth = flaskBaseWidth * 0.27;
      const balanceW = Math.max(176, flaskBaseWidth * 1.48);
      const balanceH = Math.max(40, Math.min(62, usableH * 0.145));
      const balanceRect = {
        x: labCenterX - balanceW / 2,
        y: flaskBottomY + 2,
        w: balanceW,
        h: balanceH
      };
      const plotLeft = Math.max(labCenterX + balanceW * 0.62 + 18, width * 0.49);
      const plotRight = width - Math.max(18, width * 0.03);
      const plotW = Math.max(220, plotRight - plotLeft);
      const plotH = Math.min(usableH * 0.88, 430);
      const plotY = topSafe + (usableH - plotH) * 0.48;
      return {
        width,
        height,
        isPortrait,
        labCenterX,
        buretteTopY,
        buretteBottomY,
        buretteWidth,
        stopcockY,
        tipY,
        flaskTopY,
        flaskBottomY,
        flaskBaseWidth,
        flaskNeckWidth,
        balanceRect,
        plotterRect: { x: plotLeft, y: plotY, w: plotW, h: plotH },
        stopcockHit: {
          x: labCenterX - 48,
          y: stopcockY - 28,
          w: 96,
          h: 56
        },
        flaskHit: {
          x: labCenterX - flaskBaseWidth * 0.6,
          y: flaskTopY,
          w: flaskBaseWidth * 1.2,
          h: flaskBottomY - flaskTopY
        }
      };
    }
    resize(width, height) {
      this.layout = this.computeLayout(width, height);
    }
    render(sim2) {
      const ctx = this.ctx;
      const L = this.layout;
      ctx.save();
      this.drawBackdrop(ctx, L, sim2);
      this.drawBuretteStand(ctx, L);
      this.drawBalanceScale(ctx, L, sim2);
      this.drawFallingStreamAndDrops(ctx, L, sim2);
      this.drawErlenmeyerFlask(ctx, L, sim2);
      this.drawBurette(ctx, L, sim2);
      this.drawDraftStreaks(ctx, L, sim2);
      this.drawPhPlotter(ctx, L, sim2);
      this.drawSparkles(ctx, L, sim2);
      ctx.restore();
    }
    drawBackdrop(ctx, L, sim2) {
      const bg = ctx.createRadialGradient(
        L.labCenterX,
        L.height * 0.38,
        20,
        L.width * 0.5,
        L.height * 0.5,
        Math.max(L.width, L.height) * 0.85
      );
      bg.addColorStop(0, "#16273b");
      bg.addColorStop(0.55, "#0e1928");
      bg.addColorStop(1, "#080e17");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, L.width, L.height);
      ctx.strokeStyle = "rgba(148, 197, 255, 0.035)";
      ctx.lineWidth = 1;
      const step = 36;
      ctx.beginPath();
      for (let x = L.labCenterX % step; x < L.width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, L.height);
      }
      for (let y = 0; y < L.height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(L.width, y);
      }
      ctx.stroke();
      const benchY = L.balanceRect.y + L.balanceRect.h - 4;
      const benchGrad = ctx.createLinearGradient(0, benchY, 0, L.height);
      benchGrad.addColorStop(0, "#172536");
      benchGrad.addColorStop(0.15, "#101b29");
      benchGrad.addColorStop(1, "#09101a");
      ctx.fillStyle = benchGrad;
      ctx.fillRect(0, benchY, L.width, L.height - benchY);
      ctx.strokeStyle = "rgba(148, 210, 255, 0.16)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, benchY);
      ctx.lineTo(L.width, benchY);
      ctx.stroke();
      const ind = sim2.getIndicator();
      const glowGrad = ctx.createRadialGradient(
        L.labCenterX,
        L.flaskBottomY,
        8,
        L.labCenterX,
        L.flaskBottomY,
        L.flaskBaseWidth * 1.15
      );
      glowGrad.addColorStop(0, `rgba(${ind.r}, ${ind.g}, ${ind.b}, ${ind.state === "clear" ? 0.12 : 0.28})`);
      glowGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glowGrad;
      ctx.fillRect(
        L.labCenterX - L.flaskBaseWidth * 1.2,
        L.flaskBottomY - 40,
        L.flaskBaseWidth * 2.4,
        90
      );
    }
    drawBuretteStand(ctx, L) {
      const rodX = L.labCenterX - L.flaskBaseWidth * 0.72;
      const rodTop = L.buretteTopY - 12;
      const rodBottom = L.balanceRect.y + L.balanceRect.h;
      const rodGrad = ctx.createLinearGradient(rodX - 5, 0, rodX + 5, 0);
      rodGrad.addColorStop(0, "#334155");
      rodGrad.addColorStop(0.45, "#94a3b8");
      rodGrad.addColorStop(1, "#1e293b");
      ctx.fillStyle = rodGrad;
      ctx.fillRect(rodX - 4.5, rodTop, 9, rodBottom - rodTop);
      const clampY = L.buretteTopY + (L.buretteBottomY - L.buretteTopY) * 0.42;
      ctx.fillStyle = "#475569";
      ctx.fillRect(rodX - 7, clampY - 7, 14, 14);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(rodX + 5, clampY - 3, L.labCenterX - rodX - L.buretteWidth * 0.5 - 3, 6);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(L.labCenterX - L.buretteWidth * 0.56, clampY - 6);
      ctx.lineTo(L.labCenterX - L.buretteWidth * 0.56, clampY + 6);
      ctx.moveTo(L.labCenterX + L.buretteWidth * 0.56, clampY - 6);
      ctx.lineTo(L.labCenterX + L.buretteWidth * 0.56, clampY + 6);
      ctx.stroke();
    }
    drawBurette(ctx, L, sim2) {
      const cx = L.labCenterX;
      const bw = L.buretteWidth;
      const left = cx - bw / 2;
      const right = cx + bw / 2;
      const topY = L.buretteTopY;
      const botY = L.buretteBottomY;
      const bodyH = botY - topY;
      const fracRemaining = Math.max(0, Math.min(1, 1 - sim2.volumeAddedMl / MAX_BURETTE_ML));
      const liqTopY = topY + 12 + (1 - fracRemaining) * (bodyH - 18);
      const liqGrad = ctx.createLinearGradient(left, 0, right, 0);
      liqGrad.addColorStop(0, "rgba(125, 211, 252, 0.28)");
      liqGrad.addColorStop(0.35, "rgba(224, 242, 254, 0.34)");
      liqGrad.addColorStop(0.8, "rgba(56, 189, 248, 0.22)");
      liqGrad.addColorStop(1, "rgba(186, 230, 253, 0.30)");
      ctx.fillStyle = liqGrad;
      ctx.fillRect(left + 2.5, liqTopY, bw - 5, botY - liqTopY + (L.tipY - botY) * 0.65);
      ctx.strokeStyle = "rgba(224, 242, 254, 0.92)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left + 3, liqTopY - 2);
      ctx.quadraticCurveTo(cx, liqTopY + 5, right - 3, liqTopY - 2);
      ctx.stroke();
      if (sim2.screen === "playing" || sim2.screen === "analyze") {
        const tagX = right + 10;
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
        ctx.lineWidth = 1;
        const tagW = 68;
        const tagH = 20;
        const tagY = Math.max(topY + 4, Math.min(botY - tagH - 2, liqTopY - tagH / 2));
        this.roundRect(ctx, tagX, tagY, tagW, tagH, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#7dd3fc";
        ctx.font = '700 11px "Space Mono", monospace';
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(`${sim2.volumeAddedMl.toFixed(2)}mL`, tagX + 6, tagY + tagH / 2 + 0.5);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
        ctx.beginPath();
        ctx.moveTo(right + 1, liqTopY);
        ctx.lineTo(tagX, tagY + tagH / 2);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(226, 242, 255, 0.75)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(left - 3, topY);
      ctx.lineTo(left, topY + 5);
      ctx.lineTo(left, botY);
      ctx.lineTo(cx - 3.5, L.tipY);
      ctx.moveTo(right + 3, topY);
      ctx.lineTo(right, topY + 5);
      ctx.lineTo(right, botY);
      ctx.lineTo(cx + 3.5, L.tipY);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(left + 4.5, topY + 8);
      ctx.lineTo(left + 4.5, botY - 4);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(right - 4, topY + 8);
      ctx.lineTo(right - 4, botY - 4);
      ctx.stroke();
      ctx.font = '400 9px "Space Mono", monospace';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let ml = 0; ml <= 50; ml += 2) {
        const y = topY + 12 + ml / MAX_BURETTE_ML * (bodyH - 18);
        const isMajor = ml % 10 === 0;
        const tickLen = isMajor ? bw * 0.42 : bw * 0.22;
        ctx.strokeStyle = isMajor ? "rgba(226, 242, 255, 0.72)" : "rgba(226, 242, 255, 0.34)";
        ctx.lineWidth = isMajor ? 1.2 : 0.9;
        ctx.beginPath();
        ctx.moveTo(left + 2, y);
        ctx.lineTo(left + 2 + tickLen, y);
        ctx.stroke();
        if (isMajor && !L.isPortrait) {
          ctx.fillStyle = "rgba(186, 214, 240, 0.65)";
          ctx.fillText(`${ml}`, left - 5, y);
        }
      }
      if (sim2.tipGlow > 0.02) {
        const glowRadius = 18 + sim2.tipGlow * 22;
        const tipGrad = ctx.createRadialGradient(cx, L.tipY, 1, cx, L.tipY, glowRadius);
        tipGrad.addColorStop(0, `rgba(254, 240, 138, ${0.85 * sim2.tipGlow})`);
        tipGrad.addColorStop(0.45, `rgba(251, 191, 36, ${0.52 * sim2.tipGlow})`);
        tipGrad.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = tipGrad;
        ctx.beginPath();
        ctx.arc(cx, L.tipY, glowRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(254, 243, 199, ${0.5 + 0.5 * sim2.tipGlow})`;
        ctx.beginPath();
        ctx.arc(cx, L.tipY - 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      this.drawStopcock(ctx, cx, L.stopcockY, bw, sim2.valveOpen);
    }
    drawStopcock(ctx, cx, cy, bw, valveOpen) {
      ctx.fillStyle = "rgba(30, 41, 59, 0.92)";
      ctx.strokeStyle = "rgba(148, 210, 255, 0.7)";
      ctx.lineWidth = 1.6;
      this.roundRect(ctx, cx - bw * 0.56, cy - 7, bw * 1.12, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(cx + bw * 0.58, cy);
      const angle = valveOpen * (Math.PI / 2);
      ctx.rotate(angle);
      const handleColor = valveOpen > 0.65 ? "#38bdf8" : valveOpen > 0.05 ? "#34d399" : "#cbd5e1";
      ctx.fillStyle = handleColor;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, -18, -4.5, 36, 9, 4.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawFallingStreamAndDrops(ctx, L, sim2) {
      const cx = L.labCenterX;
      const liquidSurfaceY = this.getFlaskLiquidSurfaceY(L, sim2);
      if (sim2.screen === "playing" && sim2.valveOpen >= 0.65 && sim2.volumeAddedMl < MAX_BURETTE_ML) {
        const streamW = 2.2 + (sim2.valveOpen - 0.65) * 4.2;
        const sway = sim2.draftActive && sim2.shieldTimer <= 0 ? Math.sin(sim2.elapsed * 16) * 2.4 : 0;
        const grad = ctx.createLinearGradient(0, L.tipY, 0, liquidSurfaceY);
        grad.addColorStop(0, "rgba(224, 242, 254, 0.92)");
        grad.addColorStop(1, "rgba(125, 211, 252, 0.65)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = streamW;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, L.tipY + 1);
        ctx.quadraticCurveTo(cx + sway, (L.tipY + liquidSurfaceY) * 0.5, cx + sway * 0.5, liquidSurfaceY);
        ctx.stroke();
      }
      for (const d of sim2.fallingDrops) {
        const x = cx + d.x * 26;
        const y = L.tipY + 2 + d.y * (liquidSurfaceY - L.tipY - 2);
        ctx.fillStyle = "rgba(224, 242, 254, 0.92)";
        ctx.beginPath();
        ctx.moveTo(x, y - d.radius * 1.45);
        ctx.quadraticCurveTo(x + d.radius, y, x, y + d.radius);
        ctx.quadraticCurveTo(x - d.radius, y, x, y - d.radius * 1.45);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
        ctx.beginPath();
        ctx.arc(x - d.radius * 0.25, y, d.radius * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    getFlaskLiquidSurfaceY(L, sim2) {
      const neckEndY = L.flaskTopY + (L.flaskBottomY - L.flaskTopY) * 0.34;
      const bodyH = L.flaskBottomY - neckEndY;
      const fillFrac = Math.min(0.76, 0.34 + sim2.volumeAddedMl / MAX_BURETTE_ML * 0.38);
      return L.flaskBottomY - bodyH * fillFrac;
    }
    drawErlenmeyerFlask(ctx, L, sim2) {
      const cx = L.labCenterX;
      const topY = L.flaskTopY;
      const botY = L.flaskBottomY;
      const neckHalf = L.flaskNeckWidth / 2;
      const baseHalf = L.flaskBaseWidth / 2;
      const neckEndY = topY + (botY - topY) * 0.34;
      const liqY = this.getFlaskLiquidSurfaceY(L, sim2);
      const traceFlaskPath = (inset = 0) => {
        ctx.beginPath();
        ctx.moveTo(cx - neckHalf + inset, topY);
        ctx.lineTo(cx - neckHalf + inset, neckEndY);
        ctx.lineTo(cx - baseHalf + inset, botY - 12);
        ctx.quadraticCurveTo(cx - baseHalf + inset, botY - inset, cx - baseHalf + 14 + inset, botY - inset);
        ctx.lineTo(cx + baseHalf - 14 - inset, botY - inset);
        ctx.quadraticCurveTo(cx + baseHalf - inset, botY - inset, cx + baseHalf - inset, botY - 12);
        ctx.lineTo(cx + neckHalf - inset, neckEndY);
        ctx.lineTo(cx + neckHalf - inset, topY);
      };
      ctx.save();
      traceFlaskPath(3);
      ctx.closePath();
      ctx.clip();
      const ind = sim2.getIndicator();
      const tiltWave = Math.sin(sim2.swirlAngle) * (2.2 + sim2.swirlEnergy * 5.2);
      const liqGrad = ctx.createLinearGradient(0, liqY, 0, botY);
      liqGrad.addColorStop(0, `rgba(${ind.r}, ${ind.g}, ${ind.b}, ${Math.min(0.95, ind.alpha * 0.85)})`);
      liqGrad.addColorStop(1, `rgba(${Math.max(0, ind.r - 22)}, ${Math.max(0, ind.g - 24)}, ${Math.max(0, ind.b - 12)}, ${Math.min(0.95, ind.alpha + 0.14)})`);
      ctx.fillStyle = liqGrad;
      ctx.beginPath();
      ctx.moveTo(cx - baseHalf - 10, botY + 10);
      ctx.lineTo(cx - baseHalf - 10, liqY + tiltWave);
      ctx.bezierCurveTo(
        cx - baseHalf * 0.35,
        liqY - tiltWave * 1.1,
        cx + baseHalf * 0.35,
        liqY + tiltWave * 1.1,
        cx + baseHalf + 10,
        liqY - tiltWave
      );
      ctx.lineTo(cx + baseHalf + 10, botY + 10);
      ctx.closePath();
      ctx.fill();
      for (const p of sim2.pinkPlumes) {
        const fade = Math.max(0, 1 - p.life / p.maxLife);
        const px = cx + Math.cos(p.angle) * p.x * baseHalf * 0.85;
        const py = liqY + p.y * (botY - liqY) * 0.8;
        const pr = p.radius * baseHalf * 0.65;
        const plumeGrad = ctx.createRadialGradient(px, py, 2, px, py, pr);
        plumeGrad.addColorStop(0, `rgba(244, 114, 182, ${p.alpha * fade})`);
        plumeGrad.addColorStop(0.6, `rgba(249, 168, 212, ${p.alpha * fade * 0.45})`);
        plumeGrad.addColorStop(1, "rgba(249, 168, 212, 0)");
        ctx.fillStyle = plumeGrad;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      const liqHalfAtSurface = neckHalf + (liqY - neckEndY) / Math.max(1, botY - neckEndY) * (baseHalf - neckHalf);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.32 + Math.min(0.35, sim2.swirlEnergy * 0.25)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cx, liqY, Math.max(8, liqHalfAtSurface - 4), 4.5 + sim2.swirlEnergy * 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (const r of sim2.swirlRipples) {
        const t = r.life / r.maxLife;
        const rx = (0.2 + t * 0.78) * Math.max(10, liqHalfAtSurface - 4);
        const ry = 2 + t * 5;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - t) * 0.55 * r.amplitude})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, liqY + 1, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      traceFlaskPath(0);
      ctx.strokeStyle = "rgba(226, 242, 255, 0.82)";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.strokeStyle = "rgba(226, 242, 255, 0.9)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - neckHalf - 4, topY);
      ctx.lineTo(cx + neckHalf + 4, topY);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - neckHalf + 4, neckEndY + 6);
      ctx.lineTo(cx - baseHalf + 14, botY - 16);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + neckHalf - 5, neckEndY + 10);
      ctx.lineTo(cx + baseHalf - 16, botY - 22);
      ctx.stroke();
      ctx.strokeStyle = "rgba(226, 242, 255, 0.42)";
      ctx.lineWidth = 1.1;
      const markYs = [botY - (botY - neckEndY) * 0.25, botY - (botY - neckEndY) * 0.5, botY - (botY - neckEndY) * 0.72];
      for (const my of markYs) {
        ctx.beginPath();
        ctx.moveTo(cx + 10, my);
        ctx.lineTo(cx + 22, my);
        ctx.stroke();
      }
      if (sim2.shieldTimer > 0) {
        const shieldAlpha = Math.min(0.45, sim2.shieldTimer * 0.25);
        ctx.strokeStyle = `rgba(52, 211, 153, ${shieldAlpha})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        this.roundRect(
          ctx,
          cx - baseHalf - 16,
          topY - 8,
          (baseHalf + 16) * 2,
          botY - topY + 14,
          10
        );
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    drawBalanceScale(ctx, L, sim2) {
      const b = L.balanceRect;
      ctx.fillStyle = "#64748b";
      this.roundRect(ctx, b.x + b.w * 0.12, b.y - 4, b.w * 0.76, 6, 3);
      ctx.fill();
      const bodyGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
      bodyGrad.addColorStop(0, "#1e293b");
      bodyGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = sim2.draftActive && sim2.shieldTimer <= 0 ? "rgba(251, 191, 36, 0.8)" : "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, b.x, b.y + 2, b.w, b.h - 2, 8);
      ctx.fill();
      ctx.stroke();
      const lcdPad = 8;
      const lcdH = Math.max(22, b.h - 16);
      const lcdW = b.w - lcdPad * 2;
      const lcdX = b.x + lcdPad;
      const lcdY = b.y + (b.h - lcdH) / 2 + 1;
      ctx.fillStyle = "#07131e";
      this.roundRect(ctx, lcdX, lcdY, lcdW, lcdH, 4);
      ctx.fill();
      const isUnstable = sim2.draftActive && sim2.shieldTimer <= 0;
      const isShielded = sim2.shieldTimer > 0;
      const statusColor = isUnstable ? "#fbbf24" : isShielded ? "#34d399" : "#38bdf8";
      const statusLabel = isUnstable ? "DRAFT" : isShielded ? "SHIELD" : "STABLE";
      ctx.fillStyle = statusColor;
      ctx.beginPath();
      ctx.arc(lcdX + 10, lcdY + lcdH / 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(statusLabel, lcdX + 16, lcdY + lcdH / 2 + 0.5);
      ctx.fillStyle = isUnstable ? "#fde68a" : "#e0f2fe";
      const massFontSize = b.w < 190 ? 11 : L.isPortrait ? 12 : 14;
      ctx.font = `700 ${massFontSize}px "Space Mono", monospace`;
      ctx.textAlign = "right";
      ctx.fillText(`${sim2.balanceDisplayGrams.toFixed(2)} g`, lcdX + lcdW - 8, lcdY + lcdH / 2 + 0.5);
    }
    drawDraftStreaks(ctx, L, sim2) {
      if (sim2.draftStreaks.length === 0) return;
      ctx.save();
      for (const st of sim2.draftStreaks) {
        const x0 = st.x * L.width;
        const y0 = st.y * L.height;
        const len = st.length * L.width;
        const grad = ctx.createLinearGradient(x0, y0, x0 + len, y0);
        grad.addColorStop(0, "rgba(186, 230, 253, 0)");
        grad.addColorStop(0.5, `rgba(186, 230, 253, ${st.alpha})`);
        grad.addColorStop(1, "rgba(186, 230, 253, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x0 + len * 0.5, y0 - 8, x0 + len, y0 + 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawPhPlotter(ctx, L, sim2) {
      const p = L.plotterRect;
      const compact = p.w < 240 || p.h < 220;
      ctx.fillStyle = "rgba(10, 18, 30, 0.84)";
      ctx.strokeStyle = "rgba(148, 197, 255, 0.25)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, p.x, p.y, p.w, p.h, 12);
      ctx.fill();
      ctx.stroke();
      const headerH = compact ? 38 : 48;
      ctx.fillStyle = "rgba(15, 29, 46, 0.75)";
      this.roundRect(ctx, p.x + 1, p.y + 1, p.w - 2, headerH, 11);
      ctx.fill();
      const ind = sim2.getIndicator();
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = "#94a3b8";
      ctx.font = `700 ${compact ? 10 : 11}px "Chakra Petch", sans-serif`;
      ctx.fillText("LIVE pH CURVE", p.x + 12, p.y + (compact ? 12 : 15));
      ctx.fillStyle = "#38bdf8";
      ctx.font = `700 ${compact ? 12 : 16}px "Space Mono", monospace`;
      ctx.fillText(`pH ${sim2.currentPh.toFixed(2)}`, p.x + 12, p.y + (compact ? 27 : 33));
      const badgeColor = ind.state === "overshot" ? "#f43f5e" : ind.state === "endpoint" ? "#f9a8d4" : ind.state === "faint" ? "#fbcfe8" : "#cbd5e1";
      ctx.textAlign = "right";
      ctx.fillStyle = badgeColor;
      ctx.font = `700 ${compact ? 9 : 11}px "Space Mono", monospace`;
      const shortLabel = compact ? ind.state === "overshot" ? "MAGENTA!" : ind.state === "endpoint" ? "PALE PINK" : ind.state === "faint" ? "FAINT PINK" : "CLEAR" : ind.label;
      ctx.fillText(shortLabel, p.x + p.w - 12, p.y + (compact ? 27 : 33));
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `700 ${compact ? 10 : 11}px "Space Mono", monospace`;
      ctx.fillText(`Vb ${sim2.volumeAddedMl.toFixed(2)} mL`, p.x + p.w - 12, p.y + (compact ? 12 : 15));
      const padL = compact ? 30 : 42;
      const padR = 14;
      const padT = headerH + 14;
      const padB = compact ? 26 : 34;
      const gx = p.x + padL;
      const gy = p.y + padT;
      const gw = p.w - padL - padR;
      const gh = p.h - padT - padB;
      if (gw < 40 || gh < 40) return;
      const maxX = Math.max(40, Math.ceil((sim2.volumeAddedMl + 5) / 10) * 10);
      const toX = (vMl) => gx + Math.min(maxX, vMl) / maxX * gw;
      const toY = (ph) => gy + (1 - Math.max(0, Math.min(14, ph)) / 14) * gh;
      const y10 = toY(10);
      const y82 = toY(8.2);
      ctx.fillStyle = "rgba(249, 168, 212, 0.14)";
      ctx.fillRect(gx, y10, gw, y82 - y10);
      ctx.strokeStyle = "rgba(249, 168, 212, 0.55)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(gx, y82);
      ctx.lineTo(gx + gw, y82);
      ctx.stroke();
      ctx.setLineDash([]);
      if (!compact) {
        ctx.fillStyle = "rgba(249, 168, 212, 0.78)";
        ctx.font = '700 9px "Space Mono", monospace';
        ctx.textAlign = "right";
        ctx.fillText("Phenolphthalein 8.2", gx + gw - 4, y82 - 6);
      }
      ctx.strokeStyle = "rgba(148, 197, 255, 0.12)";
      ctx.lineWidth = 1;
      ctx.font = '400 10px "Space Mono", monospace';
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let ph = 0; ph <= 14; ph += 2) {
        const y = toY(ph);
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx + gw, y);
        ctx.stroke();
        if (!compact || ph % 4 === 0 || ph === 14) {
          ctx.fillText(`${ph}`, gx - 6, y);
        }
      }
      const xStep = maxX <= 40 ? 10 : 15;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let v = 0; v <= maxX; v += xStep) {
        const x = toX(v);
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x, gy + gh);
        ctx.stroke();
        ctx.fillText(`${v}`, x, gy + gh + 5);
      }
      ctx.strokeStyle = "rgba(148, 197, 255, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(gx, gy, gw, gh);
      if (!compact) {
        ctx.fillStyle = "#64748b";
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("NaOH Added (mL)", gx + gw / 2, gy + gh + 18);
      }
      if (sim2.phHistory.length > 0) {
        const curveGrad = ctx.createLinearGradient(0, gy + gh, 0, gy);
        curveGrad.addColorStop(0, "#38bdf8");
        curveGrad.addColorStop(0.58, "#f9a8d4");
        curveGrad.addColorStop(0.8, "#e11d74");
        curveGrad.addColorStop(1, "#be123c");
        ctx.strokeStyle = curveGrad;
        ctx.lineWidth = 2.8;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let i = 0; i < sim2.phHistory.length; i++) {
          const pt = sim2.phHistory[i];
          const px = toX(pt.vMl);
          const py = toY(pt.ph);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        const curX = toX(sim2.volumeAddedMl);
        const curY = toY(sim2.currentPh);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        const dotColor = ind.state === "overshot" ? "#fb7185" : ind.state === "endpoint" ? "#fbcfe8" : "#7dd3fc";
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(curX, curY, 6.5 + Math.sin(sim2.elapsed * 6) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    drawSparkles(ctx, L, sim2) {
      if (sim2.sparkles.length === 0) return;
      const originX = L.labCenterX;
      const originY = (L.flaskTopY + L.flaskBottomY) * 0.52;
      ctx.save();
      for (const s of sim2.sparkles) {
        if (s.life < 0) continue;
        ctx.globalAlpha = s.alpha;
        const px = originX + s.x;
        const py = originY + s.y;
        if (s.kind === "ring") {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(px, py, s.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (s.kind === "star") {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(s.rotation);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          const rOuter = s.size;
          const rInner = s.size * 0.32;
          for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? rOuter : rInner;
            const a = Math.PI * i / 4;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(px, py, s.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }
  };

  // src/simulation.ts
  var TitrationSimulation = class {
    screen = "title";
    shipmentIndex = 0;
    shipment = getShipment(0);
    // Titration state
    volumeAddedMl = 0;
    pendingDropMl = 0;
    currentPh = 1;
    phHistory = [];
    // Valve state (0 = closed, 0.35 = slow drip, 1.0 = fast stream)
    valveTarget = 0;
    valveOpen = 0;
    streamAccumMl = 0;
    dripTimer = 0;
    // Visual dynamics
    elapsed = 0;
    swirlEnergy = 0;
    swirlAngle = 0;
    transientPink = 0;
    tipGlow = 0;
    tipPulsePhase = 0;
    fallingDrops = [];
    pinkPlumes = [];
    swirlRipples = [];
    sparkles = [];
    draftStreaks = [];
    // Stray lab drafts & analytical balance
    draftActive = false;
    draftStrength = 0;
    draftTimer = 0;
    nextDraftIn = 6.5;
    shieldTimer = 0;
    balanceBaseGrams = 98.4;
    // Empty flask tare + acid mass
    balanceDisplayGrams = 123.4;
    balanceWobble = 0;
    // Audio cue guards
    equivChimed = false;
    overshootSounded = false;
    titleDemoTimer = 0;
    // Score & progression
    score = 0;
    totalStars = 0;
    lastResult = null;
    molarityChoices = [];
    paused = false;
    audio;
    callbacks;
    constructor(audio2, callbacks = {}) {
      this.audio = audio2;
      this.callbacks = callbacks;
      this.loadShipment(0, false);
    }
    loadShipment(index, switchToPlaying = true) {
      this.shipmentIndex = Math.max(0, index);
      this.shipment = getShipment(this.shipmentIndex);
      this.volumeAddedMl = 0;
      this.pendingDropMl = 0;
      this.currentPh = computePh(this.shipment, 0);
      this.phHistory = [{ vMl: 0, ph: this.currentPh }];
      this.valveTarget = 0;
      this.valveOpen = 0;
      this.streamAccumMl = 0;
      this.dripTimer = 0;
      this.swirlEnergy = 0.25;
      this.transientPink = 0;
      this.tipGlow = 0;
      this.fallingDrops = [];
      this.pinkPlumes = [];
      this.swirlRipples = [];
      this.sparkles = [];
      this.draftStreaks = [];
      this.draftActive = false;
      this.draftStrength = 0;
      this.draftTimer = 0;
      this.shieldTimer = 0;
      this.nextDraftIn = this.shipment.draftFrequency > 0 ? 5.5 + (1 - Math.min(1, this.shipment.draftFrequency)) * 5 : 999;
      this.balanceBaseGrams = 98.4 + this.shipment.acidVolumeMl * 1.005;
      this.balanceDisplayGrams = this.balanceBaseGrams;
      this.balanceWobble = 0;
      this.equivChimed = false;
      this.overshootSounded = false;
      this.lastResult = null;
      this.molarityChoices = [];
      if (switchToPlaying) {
        this.setScreen("playing");
      }
    }
    setScreen(next) {
      this.screen = next;
      this.callbacks.onScreenChange?.(next);
    }
    startLab(shipmentIdx = 0) {
      this.audio.unlock();
      this.audio.play("ui_click", 0.65);
      this.loadShipment(shipmentIdx, true);
    }
    setValveTarget(target, playSfx = false) {
      const clamped = Math.max(0, Math.min(1, target));
      if (playSfx && Math.abs(clamped - this.valveTarget) > 0.12) {
        this.audio.play("stopcock", 0.55, 0.92 + clamped * 0.22);
      }
      this.valveTarget = clamped;
    }
    addSingleDrop() {
      if (this.screen !== "playing") return;
      if (this.volumeAddedMl + this.pendingDropMl >= MAX_BURETTE_ML) return;
      this.audio.play("stopcock", 0.35, 1.15);
      this.spawnVisualDrop(DROP_VOLUME_ML);
    }
    swirlAndSteady() {
      if (this.screen !== "playing") return;
      this.swirlEnergy = Math.min(1.35, this.swirlEnergy + 0.85);
      this.shieldTimer = 4.2;
      this.swirlRipples.push({
        phase: Math.random() * Math.PI * 2,
        amplitude: 1,
        life: 0,
        maxLife: 1.2
      });
      this.transientPink *= 0.45;
      for (const p of this.pinkPlumes) {
        p.life += (p.maxLife - p.life) * 0.45;
      }
      this.audio.play("swirl", 0.65);
    }
    lockEndpoint() {
      if (this.screen !== "playing") return;
      this.valveTarget = 0;
      this.valveOpen = 0;
      if (this.fallingDrops.length > 0) {
        for (const d of this.fallingDrops) {
          this.applyVolumeDelta(d.volumeMl, false);
        }
        this.fallingDrops = [];
        this.pendingDropMl = 0;
      }
      this.molarityChoices = buildMolarityChoices(this.shipment, this.volumeAddedMl);
      this.audio.play("ui_click", 0.7);
      this.setScreen("analyze");
    }
    submitMolarityChoice(choice) {
      const result = evaluateShipment(
        this.shipment,
        this.volumeAddedMl,
        choice.value,
        choice.isCorrect
      );
      this.lastResult = result;
      this.score += result.pointsEarned;
      this.setScreen("result");
      if (result.stars === 3) {
        this.spawnThreeStarBurst();
        this.audio.play("sparkle_3star", 0.85);
      } else if (result.overshotMagenta) {
        this.audio.play("overshoot", 0.7);
      } else {
        this.audio.play("equiv_chime", 0.7);
      }
      this.callbacks.onResultReady?.(result);
      return result;
    }
    getProximity01() {
      const dist = Math.abs(this.shipment.equivalenceMl - this.volumeAddedMl);
      if (this.volumeAddedMl > this.shipment.equivalenceMl + 0.25) {
        return 0;
      }
      return Math.max(0, Math.min(1, 1 - dist / 3.2));
    }
    getIndicator() {
      return computeIndicatorColor(
        this.shipment,
        this.volumeAddedMl,
        this.currentPh,
        this.transientPink
      );
    }
    spawnVisualDrop(volumeMl) {
      this.pendingDropMl += volumeMl;
      const draftPush = this.draftActive && this.shieldTimer <= 0 ? (Math.random() - 0.5) * 0.25 : 0;
      this.fallingDrops.push({
        x: 0,
        y: 0,
        // normalized 0 = burette tip, 1 = liquid surface
        vy: 2.2,
        radius: 3.4 + Math.min(1.6, volumeMl * 12),
        volumeMl,
        wobbleX: draftPush
      });
    }
    applyVolumeDelta(deltaMl, allowAudio = true) {
      if (deltaMl <= 0) return;
      this.volumeAddedMl = Math.min(MAX_BURETTE_ML, this.volumeAddedMl + deltaMl);
      this.currentPh = computePh(this.shipment, this.volumeAddedMl);
      const lastPt = this.phHistory[this.phHistory.length - 1];
      if (!lastPt || this.volumeAddedMl - lastPt.vMl >= 0.045 || Math.abs(this.currentPh - lastPt.ph) >= 0.12) {
        this.phHistory.push({ vMl: this.volumeAddedMl, ph: this.currentPh });
      }
      this.swirlEnergy = Math.min(1.2, this.swirlEnergy + 0.12);
      if (this.swirlRipples.length < 6) {
        this.swirlRipples.push({
          phase: Math.random() * Math.PI * 2,
          amplitude: 0.45 + Math.min(0.45, deltaMl * 5),
          life: 0,
          maxLife: 0.75
        });
      }
      const distBeforeEq = this.shipment.equivalenceMl - this.volumeAddedMl;
      if (distBeforeEq > 0 && distBeforeEq < 3.6) {
        const closeness = 1 - distBeforeEq / 3.6;
        this.transientPink = Math.min(0.85, this.transientPink + 0.16 + closeness * 0.35);
        if (this.pinkPlumes.length < 14) {
          this.pinkPlumes.push({
            x: (Math.random() - 0.5) * 0.32,
            y: 0.12 + Math.random() * 0.22,
            radius: 0.16 + closeness * 0.28,
            alpha: 0.35 + closeness * 0.45,
            life: 0,
            maxLife: 0.55 + closeness * 1.45,
            angle: Math.random() * Math.PI * 2
          });
        }
      }
      const dropsPast = (this.volumeAddedMl - this.shipment.equivalenceMl) / DROP_VOLUME_ML;
      if (allowAudio) {
        this.audio.playDrop(this.getProximity01());
        if (!this.equivChimed && dropsPast >= -1.1 && dropsPast <= 1.6) {
          this.equivChimed = true;
          this.audio.play("equiv_chime", 0.6);
        }
        if (!this.overshootSounded && dropsPast >= 1.85) {
          this.overshootSounded = true;
          this.audio.play("overshoot", 0.65);
        }
      }
    }
    spawnThreeStarBurst() {
      const colors = ["#fde047", "#fbbf24", "#fef08a", "#ffffff", "#f9a8d4"];
      for (let i = 0; i < 68; i++) {
        const angle = Math.PI * 2 * i / 68 + (Math.random() - 0.5) * 0.25;
        const speed = 90 + Math.random() * 280;
        this.sparkles.push({
          x: 0,
          // centered around flask in renderer coords
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 65,
          size: 4 + Math.random() * 9,
          alpha: 1,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.95,
          color: colors[i % colors.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 6,
          kind: i % 3 === 0 ? "star" : "dot"
        });
      }
      for (let r = 0; r < 3; r++) {
        this.sparkles.push({
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          size: 20 + r * 24,
          alpha: 0.85,
          life: -r * 0.14,
          maxLife: 0.85,
          color: "#fde047",
          rotation: 0,
          vRot: 0,
          kind: "ring"
        });
      }
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      this.elapsed += clampedDt;
      this.swirlAngle += clampedDt * (1.4 + this.swirlEnergy * 4.5);
      this.swirlEnergy = Math.max(0.08, this.swirlEnergy - clampedDt * 0.42);
      if (this.screen === "title") {
        this.titleDemoTimer += clampedDt;
        if (this.titleDemoTimer >= 1.35) {
          this.titleDemoTimer = 0;
          this.fallingDrops.push({
            x: 0,
            y: 0,
            vy: 2,
            radius: 3.8,
            volumeMl: 0,
            wobbleX: 0
          });
        }
        this.tipPulsePhase += clampedDt * 2.4;
        this.tipGlow = 0.35 + 0.25 * Math.sin(this.tipPulsePhase);
      }
      const valveDiff = this.valveTarget - this.valveOpen;
      this.valveOpen += valveDiff * Math.min(1, clampedDt * 14);
      if (Math.abs(this.valveOpen) < 5e-3 && this.valveTarget === 0) {
        this.valveOpen = 0;
      }
      if (this.screen === "playing") {
        if (this.valveOpen > 0.06 && this.volumeAddedMl + this.pendingDropMl < MAX_BURETTE_ML) {
          if (this.valveOpen >= 0.65) {
            const rate = 1.2 + (this.valveOpen - 0.65) * 6.3;
            const addMl = rate * clampedDt;
            this.streamAccumMl += addMl;
            if (this.streamAccumMl >= 0.05) {
              const chunk = this.streamAccumMl;
              this.streamAccumMl = 0;
              this.applyVolumeDelta(chunk, true);
            }
          } else {
            const dropsPerSec = 1.8 + this.valveOpen * 9.5;
            this.dripTimer += clampedDt * dropsPerSec;
            while (this.dripTimer >= 1) {
              this.dripTimer -= 1;
              if (this.volumeAddedMl + this.pendingDropMl < MAX_BURETTE_ML) {
                this.spawnVisualDrop(DROP_VOLUME_ML);
              }
            }
          }
        } else {
          this.dripTimer = 0;
          this.streamAccumMl = 0;
        }
        const prox = this.getProximity01();
        const pulseSpeed = 2.6 + prox * 6.8;
        this.tipPulsePhase += clampedDt * pulseSpeed;
        const targetGlow = prox > 0.02 ? prox * (0.58 + 0.42 * Math.sin(this.tipPulsePhase)) : 0;
        this.tipGlow += (targetGlow - this.tipGlow) * Math.min(1, clampedDt * 10);
        const distBefore = Math.max(0, this.shipment.equivalenceMl - this.volumeAddedMl);
        const decayRate = distBefore < 1.2 ? 0.28 : 0.72;
        this.transientPink = Math.max(0, this.transientPink - clampedDt * decayRate);
        if (this.shieldTimer > 0) {
          this.shieldTimer = Math.max(0, this.shieldTimer - clampedDt);
        }
        this.updateDrafts(clampedDt);
        const trueMass = this.balanceBaseGrams + this.volumeAddedMl * 1.004;
        const shieldDamp = this.shieldTimer > 0 ? 0.08 : 1;
        const targetWobble = this.draftActive ? Math.sin(this.elapsed * 7.5) * 0.14 * this.draftStrength * shieldDamp + Math.cos(this.elapsed * 13.1) * 0.05 * this.draftStrength * shieldDamp : Math.sin(this.elapsed * 2.1) * 4e-3;
        this.balanceWobble += (targetWobble - this.balanceWobble) * Math.min(1, clampedDt * 8);
        this.balanceDisplayGrams = trueMass + this.balanceWobble;
      }
      for (let i = this.fallingDrops.length - 1; i >= 0; i--) {
        const d = this.fallingDrops[i];
        d.vy += 9.5 * clampedDt;
        d.y += d.vy * clampedDt;
        d.x += d.wobbleX * clampedDt;
        if (d.y >= 1) {
          this.fallingDrops.splice(i, 1);
          if (d.volumeMl > 0) {
            this.pendingDropMl = Math.max(0, this.pendingDropMl - d.volumeMl);
            this.applyVolumeDelta(d.volumeMl, true);
          } else {
            this.swirlRipples.push({
              phase: Math.random() * Math.PI * 2,
              amplitude: 0.45,
              life: 0,
              maxLife: 0.85
            });
          }
        }
      }
      for (let i = this.pinkPlumes.length - 1; i >= 0; i--) {
        const p = this.pinkPlumes[i];
        p.life += clampedDt;
        p.radius += clampedDt * 0.18;
        p.angle += clampedDt * (1.2 + this.swirlEnergy * 2.4);
        if (p.life >= p.maxLife) {
          this.pinkPlumes.splice(i, 1);
        }
      }
      for (let i = this.swirlRipples.length - 1; i >= 0; i--) {
        const r = this.swirlRipples[i];
        r.life += clampedDt;
        r.phase += clampedDt * 8.5;
        if (r.life >= r.maxLife) {
          this.swirlRipples.splice(i, 1);
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += clampedDt;
        if (s.life < 0) continue;
        if (s.kind === "ring") {
          s.size += clampedDt * 240;
        } else {
          s.x += s.vx * clampedDt;
          s.y += s.vy * clampedDt;
          s.vy += 190 * clampedDt;
          s.vx *= 1 - clampedDt * 1.1;
          s.rotation += s.vRot * clampedDt;
        }
        s.alpha = Math.max(0, 1 - s.life / s.maxLife);
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
    }
    updateDrafts(dt) {
      if (this.shipment.draftFrequency <= 0) return;
      if (!this.draftActive) {
        this.nextDraftIn -= dt;
        if (this.nextDraftIn <= 0) {
          this.draftActive = true;
          this.draftTimer = 2.4 + Math.random() * 1.4;
          this.draftStrength = 0.65 + this.shipment.draftFrequency * 0.55;
          this.audio.play("draft", 0.45);
          for (let i = 0; i < 6; i++) {
            this.draftStreaks.push({
              x: -0.2 - Math.random() * 0.5,
              y: 0.25 + Math.random() * 0.52,
              length: 0.14 + Math.random() * 0.18,
              speed: 0.55 + Math.random() * 0.45,
              alpha: 0.2 + Math.random() * 0.25
            });
          }
        }
      } else {
        this.draftTimer -= dt;
        if (this.draftTimer <= 0) {
          this.draftActive = false;
          this.draftStrength = 0;
          const baseCooldown = Math.max(4.5, 11.5 - this.shipment.draftFrequency * 5.2);
          this.nextDraftIn = baseCooldown + Math.random() * 3.5;
        }
      }
      for (let i = this.draftStreaks.length - 1; i >= 0; i--) {
        const st = this.draftStreaks[i];
        st.x += st.speed * dt;
        if (st.x > 1.3) {
          this.draftStreaks.splice(i, 1);
        }
      }
    }
  };

  // src/main.ts
  var canvas = document.getElementById("game-canvas");
  var titleOverlay = document.getElementById("title-overlay");
  var topHud = document.getElementById("top-hud");
  var controlDeck = document.getElementById("control-deck");
  var analyzePanel = document.getElementById("analyze-panel");
  var resultPanel = document.getElementById("result-panel");
  var hudShipCode = document.getElementById("hud-ship-code");
  var hudAcidName = document.getElementById("hud-acid-name");
  var hudBaseSpec = document.getElementById("hud-base-spec");
  var hudStars = document.getElementById("hud-stars");
  var hudScore = document.getElementById("hud-score");
  var btnStart = document.getElementById("btn-start");
  var btnMute = document.getElementById("btn-mute");
  var btnRetryTop = document.getElementById("btn-retry-top");
  var btnStream = document.getElementById("btn-stream");
  var btnDrip = document.getElementById("btn-drip");
  var btnDrop = document.getElementById("btn-drop");
  var btnSwirl = document.getElementById("btn-swirl");
  var btnLock = document.getElementById("btn-lock");
  var analyzeSub = document.getElementById("analyze-substitution");
  var molarityChoicesEl = document.getElementById("molarity-choices");
  var resultKicker = document.getElementById("result-kicker");
  var resultTitle = document.getElementById("result-title");
  var resultStarsEl = document.getElementById("result-stars");
  var resultDetail = document.getElementById("result-detail");
  var statDropErr = document.getElementById("stat-drop-err");
  var statTrueM = document.getElementById("stat-true-m");
  var statVol = document.getElementById("stat-vol");
  var statPts = document.getElementById("stat-pts");
  var btnRetryResult = document.getElementById("btn-retry-result");
  var btnNextShipment = document.getElementById("btn-next-shipment");
  var saveData = structuredClone(DEFAULT_SAVE);
  var audio = new LabAudio(false);
  var renderer = new LabRenderer(canvas);
  function computeTotalStars(bestStars) {
    return Object.values(bestStars).reduce((sum, s) => sum + s, 0);
  }
  var sim = new TitrationSimulation(audio, {
    onScreenChange: (screen) => syncScreenUI(screen),
    onResultReady: (res) => handleResultReady(res)
  });
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(240, window.innerHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    renderer.resize(w, h);
  }
  function updateHud() {
    const s = sim.shipment;
    hudShipCode.textContent = s.code;
    hudAcidName.textContent = `${s.acidFormula} \u2022 ${s.acidVolumeMl.toFixed(1)} mL`;
    hudBaseSpec.innerHTML = `<span class="chip-dim">NaOH</span> ${s.baseMolarity.toFixed(3)} M`;
    hudStars.textContent = `\u2605 ${sim.totalStars}`;
    hudScore.textContent = `${sim.score} PTS`;
    btnMute.textContent = audio.isMuted() ? "SFX OFF" : "SFX ON";
  }
  function syncScreenUI(screen) {
    titleOverlay.classList.toggle("hidden", screen !== "title");
    topHud.classList.toggle("hidden", screen === "title");
    controlDeck.classList.toggle("hidden", screen !== "playing");
    analyzePanel.classList.toggle("hidden", screen !== "analyze");
    resultPanel.classList.toggle("hidden", screen !== "result");
    if (screen === "playing") {
      updateHud();
    } else if (screen === "analyze") {
      renderAnalyzePanel();
    }
    syncGameHandleState();
  }
  function renderAnalyzePanel() {
    const s = sim.shipment;
    analyzeSub.innerHTML = `M<sub>a</sub> = (${s.baseMolarity.toFixed(3)} M \xD7 ${sim.volumeAddedMl.toFixed(2)} mL) / ${s.acidVolumeMl.toFixed(1)} mL`;
    molarityChoicesEl.innerHTML = "";
    for (const choice of sim.molarityChoices) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = choice.label;
      btn.addEventListener("click", () => {
        audio.unlock();
        sim.submitMolarityChoice(choice);
      });
      molarityChoicesEl.appendChild(btn);
    }
  }
  function handleResultReady(res) {
    const prevBest = saveData.bestStars[res.shipment.id] ?? 0;
    if (res.stars > prevBest) {
      saveData.bestStars[res.shipment.id] = res.stars;
    }
    saveData.highScore = Math.max(saveData.highScore, sim.score);
    saveData.highestUnlocked = Math.max(saveData.highestUnlocked, res.shipment.id + 1);
    sim.totalStars = computeTotalStars(saveData.bestStars);
    void persistSaveData(saveData);
    updateHud();
    resultKicker.textContent = `${res.shipment.code} \u2022 ${res.shipment.acidName.toUpperCase()}`;
    resultTitle.textContent = res.verdictTitle;
    resultDetail.textContent = res.verdictDetail;
    resultStarsEl.innerHTML = "";
    for (let i = 1; i <= 3; i++) {
      const span = document.createElement("span");
      span.textContent = "\u2605";
      span.className = i <= res.stars ? "star-on" : "star-off";
      resultStarsEl.appendChild(span);
    }
    const sign = res.dropError > 0.05 ? "+" : "";
    statDropErr.textContent = res.absDropError < 0.25 ? "EXACT!" : `${sign}${res.dropError.toFixed(1)} drops`;
    statTrueM.textContent = `${res.trueMolarity.toFixed(3)} M`;
    statVol.textContent = `${res.measuredVolumeMl.toFixed(2)} mL`;
    statPts.textContent = `+${res.pointsEarned}`;
  }
  var streamHeld = false;
  var dripHeld = false;
  var draggingStopcock = false;
  function refreshValveFromInputs() {
    if (sim.screen !== "playing") {
      sim.setValveTarget(0, false);
      btnStream.classList.remove("active");
      btnDrip.classList.remove("active");
      return;
    }
    if (draggingStopcock) return;
    if (streamHeld) {
      sim.setValveTarget(1, true);
      btnStream.classList.add("active");
      btnDrip.classList.remove("active");
    } else if (dripHeld) {
      sim.setValveTarget(0.36, true);
      btnDrip.classList.add("active");
      btnStream.classList.remove("active");
    } else {
      sim.setValveTarget(0, false);
      btnStream.classList.remove("active");
      btnDrip.classList.remove("active");
    }
  }
  function bindHoldButton(btn, onHold) {
    const start = (e) => {
      e.preventDefault();
      audio.unlock();
      onHold(true);
      refreshValveFromInputs();
    };
    const end = () => {
      onHold(false);
      refreshValveFromInputs();
    };
    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointerleave", end);
    btn.addEventListener("pointercancel", end);
  }
  bindHoldButton(btnStream, (v) => {
    streamHeld = v;
  });
  bindHoldButton(btnDrip, (v) => {
    dripHeld = v;
  });
  btnDrop.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    audio.unlock();
    sim.addSingleDrop();
    navigator.vibrate?.(10);
  });
  btnSwirl.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    audio.unlock();
    sim.swirlAndSteady();
    navigator.vibrate?.(12);
  });
  btnLock.addEventListener("click", () => {
    audio.unlock();
    streamHeld = false;
    dripHeld = false;
    sim.lockEndpoint();
  });
  btnStart.addEventListener("click", () => {
    sim.startLab(0);
  });
  btnRetryTop.addEventListener("click", () => {
    audio.unlock();
    audio.play("ui_click", 0.6);
    streamHeld = false;
    dripHeld = false;
    sim.loadShipment(sim.shipmentIndex, true);
  });
  btnRetryResult.addEventListener("click", () => {
    audio.unlock();
    audio.play("ui_click", 0.6);
    sim.loadShipment(sim.shipmentIndex, true);
  });
  btnNextShipment.addEventListener("click", () => {
    audio.unlock();
    audio.play("ui_click", 0.65);
    sim.loadShipment(sim.shipmentIndex + 1, true);
  });
  btnMute.addEventListener("click", () => {
    audio.unlock();
    const muted = audio.toggleMute();
    saveData.muted = muted;
    void persistSaveData(saveData);
    updateHud();
  });
  canvas.addEventListener("pointerdown", (e) => {
    audio.unlock();
    if (sim.screen !== "playing") return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const L = renderer.layout;
    if (x >= L.stopcockHit.x && x <= L.stopcockHit.x + L.stopcockHit.w && y >= L.stopcockHit.y && y <= L.stopcockHit.y + L.stopcockHit.h) {
      draggingStopcock = true;
      canvas.setPointerCapture(e.pointerId);
      sim.setValveTarget(0.35, true);
      return;
    }
    if (x >= L.flaskHit.x && x <= L.flaskHit.x + L.flaskHit.w && y >= L.flaskHit.y && y <= L.flaskHit.y + L.flaskHit.h) {
      sim.swirlAndSteady();
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!draggingStopcock || sim.screen !== "playing") return;
    const rect = canvas.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const dy = y - renderer.layout.stopcockY;
    const val = Math.max(0, Math.min(1, (dy + 18) / 52));
    sim.setValveTarget(val, false);
  });
  function releaseStopcockDrag() {
    if (draggingStopcock) {
      draggingStopcock = false;
      sim.setValveTarget(0, true);
    }
  }
  canvas.addEventListener("pointerup", releaseStopcockDrag);
  canvas.addEventListener("pointercancel", releaseStopcockDrag);
  window.addEventListener("keydown", (e) => {
    if (e.repeat && (e.code === "Space" || e.code === "Enter")) return;
    audio.unlock();
    if (sim.screen === "title") {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        sim.startLab(0);
      }
      return;
    }
    if (sim.screen === "result") {
      if (e.code === "Enter" || e.code === "Space") {
        e.preventDefault();
        sim.loadShipment(sim.shipmentIndex + 1, true);
      } else if (e.code === "KeyR") {
        sim.loadShipment(sim.shipmentIndex, true);
      }
      return;
    }
    if (sim.screen !== "playing") return;
    if (e.code === "KeyF" || e.code === "ArrowUp") {
      streamHeld = true;
      refreshValveFromInputs();
    } else if (e.code === "KeyD" || e.code === "ArrowRight") {
      dripHeld = true;
      refreshValveFromInputs();
    } else if (e.code === "Space") {
      e.preventDefault();
      sim.addSingleDrop();
    } else if (e.code === "KeyS") {
      sim.swirlAndSteady();
    } else if (e.code === "Enter") {
      e.preventDefault();
      streamHeld = false;
      dripHeld = false;
      sim.lockEndpoint();
    } else if (e.code === "KeyR") {
      streamHeld = false;
      dripHeld = false;
      sim.loadShipment(sim.shipmentIndex, true);
    } else if (e.code === "KeyM") {
      const muted = audio.toggleMute();
      saveData.muted = muted;
      updateHud();
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "KeyF" || e.code === "ArrowUp") {
      streamHeld = false;
      refreshValveFromInputs();
    } else if (e.code === "KeyD" || e.code === "ArrowRight") {
      dripHeld = false;
      refreshValveFromInputs();
    }
  });
  var prevPadA = false;
  var prevPadB = false;
  var prevPadStart = false;
  function pollGamepad() {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;
    const btnA = Boolean(pad.buttons[0]?.pressed);
    const btnB = Boolean(pad.buttons[1]?.pressed);
    const btnX = Boolean(pad.buttons[2]?.pressed);
    const btnRT = Boolean(pad.buttons[7]?.pressed || pad.buttons[5]?.pressed);
    const btnStart2 = Boolean(pad.buttons[9]?.pressed || pad.buttons[3]?.pressed);
    if (sim.screen === "title" && (btnA || btnStart2)) {
      sim.startLab(0);
    } else if (sim.screen === "playing") {
      if (btnA && !prevPadA) sim.addSingleDrop();
      if (btnB && !prevPadB) sim.swirlAndSteady();
      if (btnStart2 && !prevPadStart) sim.lockEndpoint();
      if (!streamHeld && !dripHeld && !draggingStopcock) {
        sim.setValveTarget(btnRT ? 1 : btnX ? 0.36 : 0, false);
      }
    } else if (sim.screen === "result" && btnA && !prevPadA) {
      sim.loadShipment(sim.shipmentIndex + 1, true);
    }
    prevPadA = btnA;
    prevPadB = btnB;
    prevPadStart = btnStart2;
  }
  var gameHandleState = {
    screen: "title",
    score: 0,
    lives: 3,
    shipmentIndex: 0,
    shipmentCode: sim.shipment.code,
    volumeAddedMl: 0,
    equivalenceMl: sim.shipment.equivalenceMl,
    currentPh: sim.currentPh,
    valveOpen: 0,
    draftActive: false,
    shieldActive: false,
    starsEarned: 0,
    totalStars: 0,
    player: {
      valve: 0,
      swirlEnergy: 0,
      shieldTimer: 0
    }
  };
  function syncGameHandleState() {
    gameHandleState.screen = sim.screen;
    gameHandleState.score = sim.score;
    gameHandleState.shipmentIndex = sim.shipmentIndex;
    gameHandleState.shipmentCode = sim.shipment.code;
    gameHandleState.volumeAddedMl = Number(sim.volumeAddedMl.toFixed(3));
    gameHandleState.equivalenceMl = sim.shipment.equivalenceMl;
    gameHandleState.currentPh = Number(sim.currentPh.toFixed(3));
    gameHandleState.valveOpen = Number(sim.valveOpen.toFixed(3));
    gameHandleState.draftActive = sim.draftActive;
    gameHandleState.shieldActive = sim.shieldTimer > 0;
    gameHandleState.starsEarned = sim.lastResult?.stars ?? 0;
    gameHandleState.totalStars = sim.totalStars;
    gameHandleState.player.valve = Number(sim.valveOpen.toFixed(3));
    gameHandleState.player.swirlEnergy = Number(sim.swirlEnergy.toFixed(3));
    gameHandleState.player.shieldTimer = Number(sim.shieldTimer.toFixed(2));
  }
  window.game = {
    state: gameHandleState,
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      syncGameHandleState();
      renderer.render(sim);
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startLab() {
      sim.startLab(0);
    },
    addSingleDrop() {
      sim.addSingleDrop();
    },
    lockEndpoint() {
      sim.lockEndpoint();
    }
  };
  var lastFrameTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(1e-3, (now - lastFrameTime) / 1e3));
    lastFrameTime = now;
    pollGamepad();
    sim.step(dt);
    if (sim.screen === "playing") {
      btnSwirl.classList.toggle("draft-alert", sim.draftActive && sim.shieldTimer <= 0);
    }
    syncGameHandleState();
    renderer.render(sim);
    requestAnimationFrame(loop);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  void loadSaveData().then((loaded) => {
    saveData = loaded;
    audio.setMuted(loaded.muted);
    sim.totalStars = computeTotalStars(loaded.bestStars);
    updateHud();
    registerAutoSave(() => saveData);
  });
  var fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 400))]).finally(() => {
    resizeCanvas();
    syncScreenUI("title");
    requestAnimationFrame(loop);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvY2hlbWlzdHJ5LnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnZHJvcCdcbiAgfCAnc3RvcGNvY2snXG4gIHwgJ3N3aXJsJ1xuICB8ICdkcmFmdCdcbiAgfCAnZXF1aXZfY2hpbWUnXG4gIHwgJ3NwYXJrbGVfM3N0YXInXG4gIHwgJ292ZXJzaG9vdCdcbiAgfCAndWlfY2xpY2snO1xuXG5jb25zdCBTRlhfRklMRVM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gIGRyb3A6ICdhc3NldHMvYXVkaW8vZHJvcC53YXYnLFxuICBzdG9wY29jazogJ2Fzc2V0cy9hdWRpby9zdG9wY29jay53YXYnLFxuICBzd2lybDogJ2Fzc2V0cy9hdWRpby9zd2lybC53YXYnLFxuICBkcmFmdDogJ2Fzc2V0cy9hdWRpby9kcmFmdC53YXYnLFxuICBlcXVpdl9jaGltZTogJ2Fzc2V0cy9hdWRpby9lcXVpdl9jaGltZS53YXYnLFxuICBzcGFya2xlXzNzdGFyOiAnYXNzZXRzL2F1ZGlvL3NwYXJrbGVfM3N0YXIud2F2JyxcbiAgb3ZlcnNob290OiAnYXNzZXRzL2F1ZGlvL292ZXJzaG9vdC53YXYnLFxuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0RHJvcFNmeFRpbWUgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLm11dGVkID0gbXV0ZWQ7XG4gICAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ21FbC5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZEJ1ZmZlcnMoKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbUVsKSB7XG4gICAgICBjb25zdCBlbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2xhYl9hbWJpZW5jZS5tcDMnKTtcbiAgICAgIGVsLmxvb3AgPSB0cnVlO1xuICAgICAgZWwudm9sdW1lID0gMC4yNDtcbiAgICAgIGVsLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICAgIHRoaXMuYmdtRWwgPSBlbDtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBwcmVsb2FkQnVmZmVycygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKFNGWF9GSUxFUykgYXMgW1NmeEtleSwgc3RyaW5nXVtdO1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgZW50cmllcy5tYXAoYXN5bmMgKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICBjb25zdCByZXNwID0gYXdhaXQgZmV0Y2godXJsKTtcbiAgICAgICAgICBpZiAoIXJlc3Aub2spIHJldHVybjtcbiAgICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXNwLmFycmF5QnVmZmVyKCk7XG4gICAgICAgICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGRlY29kZWQgPSBhd2FpdCB0aGlzLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyKTtcbiAgICAgICAgICB0aGlzLmJ1ZmZlcnMuc2V0KGtleSwgZGVjb2RlZCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIElnbm9yZSBpbmRpdmlkdWFsIGRlY29kZSBmYWlsdXJlcyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICApO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNywgcGxheWJhY2tSYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgaWYgKGtleSA9PT0gJ2Ryb3AnKSB7XG4gICAgICAgIGlmIChub3cgLSB0aGlzLmxhc3REcm9wU2Z4VGltZSA8IDAuMDU1KSByZXR1cm47XG4gICAgICAgIHRoaXMubGFzdERyb3BTZnhUaW1lID0gbm93O1xuICAgICAgfVxuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgc3JjLnBsYXliYWNrUmF0ZS52YWx1ZSA9IHBsYXliYWNrUmF0ZTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzcmMuc3RhcnQobm93KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgbm8tb3AgaWYgYXVkaW8gY29udGV4dCBpcyB1bmF2YWlsYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5RHJvcChwcm94aW1pdHkwMTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gU3VidGxlIHVwd2FyZCBwaXRjaCBzaGlmdCBhcyB5b3UgYXBwcm9hY2ggZXF1aXZhbGVuY2UgcG9pbnRcbiAgICBjb25zdCByYXRlID0gMC45MiArIHByb3hpbWl0eTAxICogMC4yOCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDQ7XG4gICAgdGhpcy5wbGF5KCdkcm9wJywgMC40NSwgcmF0ZSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2J1cmV0dGVfYmFsYW5jZV9zYXZlX3YxJztcbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ2hpZ2hfc2NvcmUnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFN0YXJzOiB7fSxcbiAgaGlnaFNjb3JlOiAwLFxuICBtdXRlZDogZmFsc2UsXG4gIGhpZ2hlc3RVbmxvY2tlZDogMCxcbn07XG5cbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZnVuY3Rpb24gcmVhZExvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcpOiB1bmtub3duIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICByZXR1cm4gcmF3ID8gSlNPTi5wYXJzZShyYXcpIDogbnVsbDtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KGtleSk7XG4gICAgcmV0dXJuIG1lbSA/IEpTT04ucGFyc2UobWVtKSA6IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCBzZXJpYWxpemVkKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgbGV0IHJhdzogdW5rbm93biA9IG51bGw7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdGltZW91dCA9IG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpO1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtzdG9yYWdlLmdldDxTYXZlRGF0YT4oU0FWRV9LRVksIHVuZGVmaW5lZCksIHRpbWVvdXRdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJhdyA9IG51bGw7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIHJhdyA9IHJlYWRMb2NhbEZhbGxiYWNrKFNBVkVfS0VZKTtcbiAgfVxuXG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG5cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICBjb25zdCBiZXN0U3RhcnM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7fTtcbiAgaWYgKG9iai5iZXN0U3RhcnMgJiYgdHlwZW9mIG9iai5iZXN0U3RhcnMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMob2JqLmJlc3RTdGFycykpIHtcbiAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihrKTtcbiAgICAgIGlmIChOdW1iZXIuaXNJbnRlZ2VyKGlkeCkgJiYgdHlwZW9mIHYgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2KSkge1xuICAgICAgICBiZXN0U3RhcnNbaWR4XSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE1hdGgucm91bmQodikpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmVzdFN0YXJzLFxuICAgIGhpZ2hTY29yZTogdHlwZW9mIG9iai5oaWdoU2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouaGlnaFNjb3JlKSA/IG9iai5oaWdoU2NvcmUgOiAwLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gICAgaGlnaGVzdFVubG9ja2VkOlxuICAgICAgdHlwZW9mIG9iai5oaWdoZXN0VW5sb2NrZWQgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouaGlnaGVzdFVubG9ja2VkKVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLmhpZ2hlc3RVbmxvY2tlZCkpXG4gICAgICAgIDogMCxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBkYXRhKTtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KEhJR0hfU0NPUkVfS0VZLCBkYXRhLmhpZ2hTY29yZSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgc3RvcmFnZSBxdW90YSAvIHRyYW5zaWVudCBpZnJhbWUgSVBDIGVycm9yc1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICB3cml0ZUxvY2FsRmFsbGJhY2soU0FWRV9LRVksIGRhdGEpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+IHtcbiAgICAgICAgY29uc3Qgc25hcCA9IGdldFNuYXBzaG90KCk7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgW1NBVkVfS0VZXTogc25hcCxcbiAgICAgICAgICBbSElHSF9TQ09SRV9LRVldOiBzbmFwLmhpZ2hTY29yZSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IE1vbGFyaXR5Q2hvaWNlLCBTaGlwbWVudENvbmZpZywgU2hpcG1lbnRSZXN1bHQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IERST1BfVk9MVU1FX01MID0gMC4wNTsgLy8gU3RhbmRhcmQgYW5hbHl0aWNhbCBidXJldHRlIGRyb3AgKDAuMDUgbUwpXG5leHBvcnQgY29uc3QgTUFYX0JVUkVUVEVfTUwgPSA1MC4wO1xuXG5mdW5jdGlvbiBtYWtlU2hpcG1lbnQoXG4gIGlkOiBudW1iZXIsXG4gIGNvZGU6IHN0cmluZyxcbiAgYWNpZEZvcm11bGE6IHN0cmluZyxcbiAgYWNpZE5hbWU6IHN0cmluZyxcbiAgYWNpZFR5cGU6ICdzdHJvbmcnIHwgJ3dlYWsnLFxuICBhY2lkVm9sdW1lTWw6IG51bWJlcixcbiAgYmFzZU1vbGFyaXR5OiBudW1iZXIsXG4gIHRydWVNb2xhcml0eTogbnVtYmVyLFxuICBkcmFmdEZyZXF1ZW5jeTogbnVtYmVyLFxuICBoaW50OiBzdHJpbmcsXG4gIHBLYT86IG51bWJlclxuKTogU2hpcG1lbnRDb25maWcge1xuICBjb25zdCBlcXVpdmFsZW5jZU1sID0gTnVtYmVyKCgodHJ1ZU1vbGFyaXR5ICogYWNpZFZvbHVtZU1sKSAvIGJhc2VNb2xhcml0eSkudG9GaXhlZCgzKSk7XG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAgY29kZSxcbiAgICBhY2lkRm9ybXVsYSxcbiAgICBhY2lkTmFtZSxcbiAgICBhY2lkVHlwZSxcbiAgICBwS2EsXG4gICAgYWNpZFZvbHVtZU1sLFxuICAgIGJhc2VNb2xhcml0eSxcbiAgICB0cnVlTW9sYXJpdHksXG4gICAgZXF1aXZhbGVuY2VNbCxcbiAgICBkcmFmdEZyZXF1ZW5jeSxcbiAgICBoaW50LFxuICB9O1xufVxuXG5leHBvcnQgY29uc3QgU0hJUE1FTlRTOiBTaGlwbWVudENvbmZpZ1tdID0gW1xuICBtYWtlU2hpcG1lbnQoXG4gICAgMCxcbiAgICAnU0hJUC1BMDEnLFxuICAgICdIQ2wnLFxuICAgICdIeWRyb2NobG9yaWMgQWNpZCcsXG4gICAgJ3N0cm9uZycsXG4gICAgMjUuMCxcbiAgICAwLjEwMCxcbiAgICAwLjA4MCxcbiAgICAwLjE1LFxuICAgICdTdHJvbmcgYWNpZCBcdTIwMTQgd2F0Y2ggZm9yIHRoZSBzaGFycCBwSCBqdW1wIGFuZCB3YXJtIHRpcCBnbG93IG5lYXIgZXF1aXZhbGVuY2UuJ1xuICApLFxuICBtYWtlU2hpcG1lbnQoXG4gICAgMSxcbiAgICAnU0hJUC1CMDInLFxuICAgICdITk9cdTIwODMnLFxuICAgICdOaXRyaWMgQWNpZCcsXG4gICAgJ3N0cm9uZycsXG4gICAgMjUuMCxcbiAgICAwLjEwMCxcbiAgICAwLjExMixcbiAgICAwLjM1LFxuICAgICdIaWdoZXIgY29uY2VudHJhdGlvbiBcdTIwMTQgdXNlIEZhc3QgU3RyZWFtIGVhcmx5LCB0aGVuIHN3aXRjaCB0byArMSBEcm9wIGFzIHBpbmsgc3dpcmxzIGxpbmdlci4nXG4gICksXG4gIG1ha2VTaGlwbWVudChcbiAgICAyLFxuICAgICdTSElQLUMwMycsXG4gICAgJ0hCcicsXG4gICAgJ0h5ZHJvYnJvbWljIEFjaWQnLFxuICAgICdzdHJvbmcnLFxuICAgIDIwLjAsXG4gICAgMC4xMDAsXG4gICAgMC4wNzUsXG4gICAgMC41NSxcbiAgICAnU21hbGxlciAyMC4wIG1MIHNhbXBsZSBcdTIwMTQgZXF1aXZhbGVuY2UgYXJyaXZlcyBzb29uZXIgdGhhbiB5b3UgdGhpbmshJ1xuICApLFxuICBtYWtlU2hpcG1lbnQoXG4gICAgMyxcbiAgICAnU0hJUC1EMDQnLFxuICAgICdDSFx1MjA4M0NPT0gnLFxuICAgICdBY2V0aWMgQWNpZCcsXG4gICAgJ3dlYWsnLFxuICAgIDI1LjAsXG4gICAgMC4xMDAsXG4gICAgMC4wOTIsXG4gICAgMC43LFxuICAgICdXZWFrIGFjaWQgYnVmZmVyIGN1cnZlIFx1MjAxNCBwSCByaXNlcyBncmFkdWFsbHkgYmVmb3JlIGEgc2xpZ2h0bHkgYmFzaWMgZXF1aXZhbGVuY2UgKH44LjcpLicsXG4gICAgNC43NlxuICApLFxuICBtYWtlU2hpcG1lbnQoXG4gICAgNCxcbiAgICAnU0hJUC1FMDUnLFxuICAgICdIQ2wnLFxuICAgICdJbmR1c3RyaWFsIEhDbCcsXG4gICAgJ3N0cm9uZycsXG4gICAgMjUuMCxcbiAgICAwLjEyNSxcbiAgICAwLjE0NSxcbiAgICAwLjg1LFxuICAgICdDb25jZW50cmF0ZWQgMC4xMjUgTSBOYU9IIHRpdHJhbnQgXHUyMDE0IHN0cmF5IGxhYiBkcmFmdHMgYXJlIG1vcmUgZnJlcXVlbnQgaGVyZS4nXG4gICksXG4gIG1ha2VTaGlwbWVudChcbiAgICA1LFxuICAgICdTSElQLUYwNicsXG4gICAgJ0hDT09IJyxcbiAgICAnRm9ybWljIEFjaWQnLFxuICAgICd3ZWFrJyxcbiAgICAyMC4wLFxuICAgIDAuMTAwLFxuICAgIDAuMTI4LFxuICAgIDEuMCxcbiAgICAnRmluYWwgY2VydGlmaWNhdGlvbjogd2VhayBhY2lkIHdpdGggYnJpc2sgZHJhZnRzLiBTdGVhZHkgdGhlIGJhbGFuY2UgYW5kIG5haWwgdGhlIHBhbGUgcGluayEnLFxuICAgIDMuNzVcbiAgKSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaGlwbWVudChpbmRleDogbnVtYmVyKTogU2hpcG1lbnRDb25maWcge1xuICBpZiAoaW5kZXggPCBTSElQTUVOVFMubGVuZ3RoKSB7XG4gICAgcmV0dXJuIFNISVBNRU5UU1tpbmRleF07XG4gIH1cbiAgLy8gUHJvY2VkdXJhbCBlbmRsZXNzIGNlcnRpZmljYXRpb24gc2hpcG1lbnRzIGFmdGVyIGNvbXBsZXRpbmcgdGhlIDYgY29yZSBvbmVzXG4gIGNvbnN0IHNlZWQgPSBpbmRleCAqIDEzNyArIDI5O1xuICBjb25zdCBwc2V1ZG8gPSAobjogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgeCA9IE1hdGguc2luKHNlZWQgKyBuICogNDMuMTcpICogMTAwMDA7XG4gICAgcmV0dXJuIHggLSBNYXRoLmZsb29yKHgpO1xuICB9O1xuICBjb25zdCBpc1dlYWsgPSBpbmRleCAlIDIgPT09IDE7XG4gIGNvbnN0IGFjaWRWb2x1bWVNbCA9IHBzZXVkbygxKSA+IDAuNSA/IDI1LjAgOiAyMC4wO1xuICBjb25zdCBiYXNlTW9sYXJpdHkgPSBwc2V1ZG8oMikgPiAwLjY1ID8gMC4xMjUgOiAwLjEwMDtcbiAgLy8gQ2hvb3NlIGNsZWFuIDMtZGVjaW1hbCBtb2xhcml0eSBrZWVwaW5nIFZfZXEgYmV0d2VlbiAxMiBtTCBhbmQgMzQgbUxcbiAgY29uc3QgdGFyZ2V0RXEgPSAxNCArIE1hdGguZmxvb3IocHNldWRvKDMpICogMTgpOyAvLyAxNC4uMzEgbUxcbiAgY29uc3QgcmF3TSA9ICh0YXJnZXRFcSAqIGJhc2VNb2xhcml0eSkgLyBhY2lkVm9sdW1lTWw7XG4gIGNvbnN0IHRydWVNb2xhcml0eSA9IE51bWJlcigoTWF0aC5yb3VuZChyYXdNICogMjUwKSAvIDI1MCkudG9GaXhlZCgzKSk7XG4gIGNvbnN0IGNvZGUgPSBgU0hJUC1YJHtTdHJpbmcoaW5kZXggKyAxKS5wYWRTdGFydCgyLCAnMCcpfWA7XG4gIHJldHVybiBtYWtlU2hpcG1lbnQoXG4gICAgaW5kZXgsXG4gICAgY29kZSxcbiAgICBpc1dlYWsgPyAnQ0hcdTIwODNDT09IJyA6ICdIQ2wnLFxuICAgIGlzV2VhayA/ICdNeXN0ZXJ5IFdlYWsgQWNpZCcgOiAnTXlzdGVyeSBTdHJvbmcgQWNpZCcsXG4gICAgaXNXZWFrID8gJ3dlYWsnIDogJ3N0cm9uZycsXG4gICAgYWNpZFZvbHVtZU1sLFxuICAgIGJhc2VNb2xhcml0eSxcbiAgICB0cnVlTW9sYXJpdHksXG4gICAgTWF0aC5taW4oMS4xNSwgMC43ICsgKGluZGV4IC0gNSkgKiAwLjA4KSxcbiAgICBpc1dlYWtcbiAgICAgID8gJ0VuZGxlc3Mgd2VhayBhY2lkIGFzc2F5IFx1MjAxNCB3YXRjaCB0aGUgYnVmZmVyIHNob3VsZGVyIGFuZCB0aXAgZ2xvdy4nXG4gICAgICA6ICdFbmRsZXNzIHN0cm9uZyBhY2lkIGFzc2F5IFx1MjAxNCBwcmVjaXNpb24gZHJvcHMgZWFybiAzIHN0YXJzLicsXG4gICAgaXNXZWFrID8gNC43NiA6IHVuZGVmaW5lZFxuICApO1xufVxuXG4vKipcbiAqIEV4YWN0IGNvbnRpbnVvdXMgcEggY2FsY3VsYXRpb24gZm9yIHN0cm9uZyBvciB3ZWFrIG1vbm9wcm90aWMgYWNpZFxuICogdGl0cmF0ZWQgd2l0aCBzdHJvbmcgYmFzZSAoTmFPSCkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUGgoc2hpcG1lbnQ6IFNoaXBtZW50Q29uZmlnLCB2QmFzZU1sOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBLdyA9IDFlLTE0O1xuICBjb25zdCBWYSA9IHNoaXBtZW50LmFjaWRWb2x1bWVNbDtcbiAgY29uc3QgVmIgPSBNYXRoLm1heCgwLCB2QmFzZU1sKTtcbiAgY29uc3QgVnRvdCA9IFZhICsgVmI7XG4gIGNvbnN0IENhID0gKHNoaXBtZW50LnRydWVNb2xhcml0eSAqIFZhKSAvIFZ0b3Q7XG4gIGNvbnN0IENiID0gKHNoaXBtZW50LmJhc2VNb2xhcml0eSAqIFZiKSAvIFZ0b3Q7XG5cbiAgaWYgKHNoaXBtZW50LmFjaWRUeXBlID09PSAnc3Ryb25nJykge1xuICAgIC8vIENoYXJnZSBiYWxhbmNlOiBbSCtdICsgQ2IgPSBbT0gtXSArIENhID0+IFtIK11eMiAtIChDYSAtIENiKVtIK10gLSBLdyA9IDBcbiAgICBjb25zdCBkZWx0YSA9IENhIC0gQ2I7XG4gICAgY29uc3QgaFBsdXMgPSAwLjUgKiAoZGVsdGEgKyBNYXRoLnNxcnQoZGVsdGEgKiBkZWx0YSArIDQgKiBLdykpO1xuICAgIHJldHVybiBjbGFtcFBoKC1NYXRoLmxvZzEwKE1hdGgubWF4KGhQbHVzLCAxZS0xNSkpKTtcbiAgfVxuXG4gIC8vIFdlYWsgbW9ub3Byb3RpYyBhY2lkIGV4YWN0IGNoYXJnZSBiYWxhbmNlIHZpYSBsb2ctW0grXSBiaXNlY3Rpb246XG4gIC8vIGYoSCkgPSBIICsgQ2IgLSBLdy9IIC0gQ2EgKiBLYSAvIChIICsgS2EpID0gMFxuICBjb25zdCBLYSA9IE1hdGgucG93KDEwLCAtKHNoaXBtZW50LnBLYSA/PyA0Ljc2KSk7XG4gIGxldCBsbyA9IDAuMDsgLy8gcEggMCA9PiBIID0gMVxuICBsZXQgaGkgPSAxNC4wOyAvLyBwSCAxNCA9PiBIID0gMWUtMTRcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgY29uc3QgbWlkID0gMC41ICogKGxvICsgaGkpO1xuICAgIGNvbnN0IEggPSBNYXRoLnBvdygxMCwgLW1pZCk7XG4gICAgY29uc3QgZiA9IEggKyBDYiAtIEt3IC8gSCAtIChDYSAqIEthKSAvIChIICsgS2EpO1xuICAgIC8vIGYgZGVjcmVhc2VzIG1vbm90b25pY2FsbHkgYXMgcEggaW5jcmVhc2VzIChIIGRlY3JlYXNlcylcbiAgICBpZiAoZiA+IDApIHtcbiAgICAgIGxvID0gbWlkO1xuICAgIH0gZWxzZSB7XG4gICAgICBoaSA9IG1pZDtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGNsYW1wUGgoMC41ICogKGxvICsgaGkpKTtcbn1cblxuZnVuY3Rpb24gY2xhbXBQaChwaDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKDE0LCBwaCkpO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEluZGljYXRvclZpc3VhbCB7XG4gIHI6IG51bWJlcjtcbiAgZzogbnVtYmVyO1xuICBiOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHN0YXRlOiAnY2xlYXInIHwgJ2ZhaW50JyB8ICdlbmRwb2ludCcgfCAnb3ZlcnNob3QnO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHBoZW5vbHBodGhhbGVpbiBsaXF1aWQgY29sb3IgYmFzZWQgb24gcEggYW5kIHZvbHVtZSByZWxhdGl2ZSB0byBWX2VxLlxuICogLSBDcnlzdGFsIGNsZWFyIGJlbG93IHBIIDguMFxuICogLSBFeGFjdCBwYWxlLXBpbmsgYmx1c2ggcmlnaHQgYXJvdW5kIGVxdWl2YWxlbmNlICh3aXRoaW4gfjEuNSBkcm9wcyAvIHBIIDguMFx1MjAxMzkuNilcbiAqIC0gQnJpZ2h0IHZpdmlkIG1hZ2VudGEgd2hlbiBvdmVyc2hvdCBieSA+PSAyIGRyb3BzICgrMC4xMCBtTCkgcGFzdCBlcXVpdmFsZW5jZVxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUluZGljYXRvckNvbG9yKFxuICBzaGlwbWVudDogU2hpcG1lbnRDb25maWcsXG4gIHZCYXNlTWw6IG51bWJlcixcbiAgcGg6IG51bWJlcixcbiAgdHJhbnNpZW50UGluayA9IDBcbik6IEluZGljYXRvclZpc3VhbCB7XG4gIGNvbnN0IGRpZmZNbCA9IHZCYXNlTWwgLSBzaGlwbWVudC5lcXVpdmFsZW5jZU1sO1xuICBjb25zdCBkcm9wc1Bhc3QgPSBkaWZmTWwgLyBEUk9QX1ZPTFVNRV9NTDtcblxuICAvLyBCYXNlIGNyeXN0YWwgY2xlYXIgd2F0ZXIgdGludFxuICBjb25zdCBjbGVhclIgPSAyMjQ7XG4gIGNvbnN0IGNsZWFyRyA9IDI0MjtcbiAgY29uc3QgY2xlYXJCID0gMjU0O1xuICBjb25zdCBjbGVhckEgPSAwLjI0O1xuXG4gIC8vIFBhbGUtcGluayBlcXVpdmFsZW5jZSBibHVzaFxuICBjb25zdCBwYWxlUiA9IDI0OTtcbiAgY29uc3QgcGFsZUcgPSAxNjg7XG4gIGNvbnN0IHBhbGVCID0gMjEyO1xuICBjb25zdCBwYWxlQSA9IDAuNTI7XG5cbiAgLy8gVml2aWQgYnJpZ2h0IG1hZ2VudGEgb3ZlcnNob290XG4gIGNvbnN0IG1hZ1IgPSAyMjU7XG4gIGNvbnN0IG1hZ0cgPSAyOTtcbiAgY29uc3QgbWFnQiA9IDExNjtcbiAgY29uc3QgbWFnQSA9IDAuODI7XG5cbiAgaWYgKGRyb3BzUGFzdCA+PSAxLjggfHwgcGggPj0gMTAuMzUpIHtcbiAgICAvLyBPdmVyc2hvdCBieSA+PSAyIGRyb3BzIC0+IGJyaWdodCBtYWdlbnRhXG4gICAgY29uc3QgdCA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIChkcm9wc1Bhc3QgLSAxLjUpIC8gMi4wKSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHI6IE1hdGgucm91bmQocGFsZVIgKyAobWFnUiAtIHBhbGVSKSAqICgwLjY1ICsgMC4zNSAqIHQpKSxcbiAgICAgIGc6IE1hdGgucm91bmQocGFsZUcgKyAobWFnRyAtIHBhbGVHKSAqICgwLjY1ICsgMC4zNSAqIHQpKSxcbiAgICAgIGI6IE1hdGgucm91bmQocGFsZUIgKyAobWFnQiAtIHBhbGVCKSAqICgwLjY1ICsgMC4zNSAqIHQpKSxcbiAgICAgIGFscGhhOiBwYWxlQSArIChtYWdBIC0gcGFsZUEpICogKDAuNjUgKyAwLjM1ICogdCksXG4gICAgICBsYWJlbDogJ0JSSUdIVCBNQUdFTlRBIChPVkVSU0hPVCknLFxuICAgICAgc3RhdGU6ICdvdmVyc2hvdCcsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChkcm9wc1Bhc3QgPj0gLTEuMiAmJiBkcm9wc1Bhc3QgPCAxLjggJiYgcGggPj0gNi44KSB7XG4gICAgLy8gRXF1aXZhbGVuY2UgcGFsZS1waW5rIHdpbmRvdyFcbiAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgKGRyb3BzUGFzdCArIDEuMikgLyAyLjIpKTtcbiAgICByZXR1cm4ge1xuICAgICAgcjogTWF0aC5yb3VuZChjbGVhclIgKyAocGFsZVIgLSBjbGVhclIpICogKDAuNDUgKyAwLjU1ICogdCkpLFxuICAgICAgZzogTWF0aC5yb3VuZChjbGVhckcgKyAocGFsZUcgLSBjbGVhckcpICogKDAuNDUgKyAwLjU1ICogdCkpLFxuICAgICAgYjogTWF0aC5yb3VuZChjbGVhckIgKyAocGFsZUIgLSBjbGVhckIpICogKDAuNDUgKyAwLjU1ICogdCkpLFxuICAgICAgYWxwaGE6IGNsZWFyQSArIChwYWxlQSAtIGNsZWFyQSkgKiAoMC40NSArIDAuNTUgKiB0KSxcbiAgICAgIGxhYmVsOiAnUEFMRSBQSU5LIEVORFBPSU5UJyxcbiAgICAgIHN0YXRlOiAnZW5kcG9pbnQnLFxuICAgIH07XG4gIH1cblxuICAvLyBCZWZvcmUgZXF1aXZhbGVuY2U6IGNsZWFyIHdpdGggb3B0aW9uYWwgdHJhbnNpZW50IHBpbmsgc3dpcmwgYmx1c2hcbiAgY29uc3QgZmxhc2ggPSBNYXRoLm1pbigwLjY1LCBNYXRoLm1heCgwLCB0cmFuc2llbnRQaW5rKSk7XG4gIGlmIChmbGFzaCA+IDAuMDQpIHtcbiAgICByZXR1cm4ge1xuICAgICAgcjogTWF0aC5yb3VuZChjbGVhclIgKyAocGFsZVIgLSBjbGVhclIpICogZmxhc2gpLFxuICAgICAgZzogTWF0aC5yb3VuZChjbGVhckcgKyAocGFsZUcgLSBjbGVhckcpICogZmxhc2gpLFxuICAgICAgYjogTWF0aC5yb3VuZChjbGVhckIgKyAocGFsZUIgLSBjbGVhckIpICogZmxhc2gpLFxuICAgICAgYWxwaGE6IGNsZWFyQSArIChwYWxlQSAtIGNsZWFyQSkgKiBmbGFzaCAqIDAuOCxcbiAgICAgIGxhYmVsOiAnRkFJTlQgUElOSyBTV0lSTCcsXG4gICAgICBzdGF0ZTogJ2ZhaW50JyxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICByOiBjbGVhclIsXG4gICAgZzogY2xlYXJHLFxuICAgIGI6IGNsZWFyQixcbiAgICBhbHBoYTogY2xlYXJBLFxuICAgIGxhYmVsOiAnQ09MT1JMRVNTIChBQ0lESUMpJyxcbiAgICBzdGF0ZTogJ2NsZWFyJyxcbiAgfTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgNCBwbGF1c2libGUgbW9sYXJpdHkgb3B0aW9ucyBmb3IgdGhlIHN0dWRlbnQgdG8gY2FsY3VsYXRlXG4gKiBNX2EgPSAoTV9iICogVl9iKSAvIFZfYSB1c2luZyB0aGVpciBtZWFzdXJlZCBWX2IuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZE1vbGFyaXR5Q2hvaWNlcyhcbiAgc2hpcG1lbnQ6IFNoaXBtZW50Q29uZmlnLFxuICBtZWFzdXJlZFZvbHVtZU1sOiBudW1iZXJcbik6IE1vbGFyaXR5Q2hvaWNlW10ge1xuICBjb25zdCBzYWZlVmIgPSBNYXRoLm1heCgwLjA1LCBtZWFzdXJlZFZvbHVtZU1sKTtcbiAgY29uc3QgZXhhY3RNYSA9IChzaGlwbWVudC5iYXNlTW9sYXJpdHkgKiBzYWZlVmIpIC8gc2hpcG1lbnQuYWNpZFZvbHVtZU1sO1xuICBjb25zdCByb3VuZGVkRXhhY3QgPSBOdW1iZXIoZXhhY3RNYS50b0ZpeGVkKDQpKTtcblxuICBjb25zdCBjYW5kaWRhdGVzID0gbmV3IFNldDxudW1iZXI+KFtyb3VuZGVkRXhhY3RdKTtcbiAgY29uc3QgZGlzdHJhY3RvcnMgPSBbXG4gICAgLy8gQ29tbW9uIG1pc3Rha2UgMTogaW52ZXJ0ZWQgcmF0aW8gKE1fYiAqIFZfYSkgLyBWX2JcbiAgICAoc2hpcG1lbnQuYmFzZU1vbGFyaXR5ICogc2hpcG1lbnQuYWNpZFZvbHVtZU1sKSAvIHNhZmVWYixcbiAgICAvLyBDb21tb24gbWlzdGFrZSAyOiBvZmYgYnkgfjE4JVxuICAgIGV4YWN0TWEgKiAxLjE4LFxuICAgIC8vIENvbW1vbiBtaXN0YWtlIDM6IG9mZiBieSB+MTYlIGxvd2VyXG4gICAgZXhhY3RNYSAqIDAuODQsXG4gICAgLy8gQ29tbW9uIG1pc3Rha2UgNDogaGFsZi9kb3VibGUgZmFjdG9yXG4gICAgZXhhY3RNYSAqIDAuNSxcbiAgICBleGFjdE1hICogMS4zNSxcbiAgXTtcblxuICBmb3IgKGNvbnN0IGQgb2YgZGlzdHJhY3RvcnMpIHtcbiAgICBpZiAoY2FuZGlkYXRlcy5zaXplID49IDQpIGJyZWFrO1xuICAgIGNvbnN0IHIgPSBOdW1iZXIoTWF0aC5tYXgoMC4wMDUsIE1hdGgubWluKDAuNDUsIGQpKS50b0ZpeGVkKDQpKTtcbiAgICBpZiAoTWF0aC5hYnMociAtIHJvdW5kZWRFeGFjdCkgPj0gMC4wMDQpIHtcbiAgICAgIGNhbmRpZGF0ZXMuYWRkKHIpO1xuICAgIH1cbiAgfVxuXG4gIHdoaWxlIChjYW5kaWRhdGVzLnNpemUgPCA0KSB7XG4gICAgY29uc3QgciA9IE51bWJlcigocm91bmRlZEV4YWN0ICsgMC4wMTUgKiBjYW5kaWRhdGVzLnNpemUpLnRvRml4ZWQoNCkpO1xuICAgIGNhbmRpZGF0ZXMuYWRkKHIpO1xuICB9XG5cbiAgY29uc3QgbGlzdDogTW9sYXJpdHlDaG9pY2VbXSA9IEFycmF5LmZyb20oY2FuZGlkYXRlcykubWFwKCh2YWwpID0+ICh7XG4gICAgdmFsdWU6IHZhbCxcbiAgICBsYWJlbDogYCR7dmFsLnRvRml4ZWQoMyl9IE1gLFxuICAgIGlzQ29ycmVjdDogTWF0aC5hYnModmFsIC0gcm91bmRlZEV4YWN0KSA8IDFlLTYsXG4gIH0pKTtcblxuICAvLyBEZXRlcm1pbmlzdGljIHNodWZmbGUgYmFzZWQgb24gc2hpcG1lbnQgaWQgKyB2b2x1bWVcbiAgY29uc3Qgc2VlZCA9IE1hdGgucm91bmQoc2FmZVZiICogMTAwKSArIHNoaXBtZW50LmlkICogMzE7XG4gIGxpc3Quc29ydCgoYSwgYikgPT4ge1xuICAgIGNvbnN0IGhhID0gTWF0aC5zaW4oYS52YWx1ZSAqIDkxNzMgKyBzZWVkKSAqIDEwMDA7XG4gICAgY29uc3QgaGIgPSBNYXRoLnNpbihiLnZhbHVlICogOTE3MyArIHNlZWQpICogMTAwMDtcbiAgICByZXR1cm4gaGEgLSBoYjtcbiAgfSk7XG5cbiAgcmV0dXJuIGxpc3Q7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVNoaXBtZW50KFxuICBzaGlwbWVudDogU2hpcG1lbnRDb25maWcsXG4gIG1lYXN1cmVkVm9sdW1lTWw6IG51bWJlcixcbiAgc2VsZWN0ZWRNb2xhcml0eTogbnVtYmVyLFxuICBjYWxjdWxhdGlvbkNvcnJlY3Q6IGJvb2xlYW5cbik6IFNoaXBtZW50UmVzdWx0IHtcbiAgY29uc3QgZGlmZk1sID0gbWVhc3VyZWRWb2x1bWVNbCAtIHNoaXBtZW50LmVxdWl2YWxlbmNlTWw7XG4gIGNvbnN0IGRyb3BFcnJvciA9IGRpZmZNbCAvIERST1BfVk9MVU1FX01MO1xuICBjb25zdCBhYnNEcm9wRXJyb3IgPSBNYXRoLmFicyhkcm9wRXJyb3IpO1xuICBjb25zdCBvdmVyc2hvdE1hZ2VudGEgPSBkcm9wRXJyb3IgPj0gMS44O1xuICBjb25zdCBtZWFzdXJlZE1vbGFyaXR5ID0gKHNoaXBtZW50LmJhc2VNb2xhcml0eSAqIG1lYXN1cmVkVm9sdW1lTWwpIC8gc2hpcG1lbnQuYWNpZFZvbHVtZU1sO1xuXG4gIGxldCBzdGFyczogMSB8IDIgfCAzID0gMTtcbiAgbGV0IHZlcmRpY3RUaXRsZSA9ICdFbmRwb2ludCBPZmYgVGFyZ2V0JztcbiAgbGV0IHZlcmRpY3REZXRhaWwgPSAnJztcblxuICBpZiAoIW92ZXJzaG90TWFnZW50YSAmJiBhYnNEcm9wRXJyb3IgPD0gMS41ICYmIGNhbGN1bGF0aW9uQ29ycmVjdCkge1xuICAgIHN0YXJzID0gMztcbiAgICB2ZXJkaWN0VGl0bGUgPSAnQ3J5c3RhbCBQYWxlLVBpbmsgRXF1aXZhbGVuY2UhJztcbiAgICB2ZXJkaWN0RGV0YWlsID1cbiAgICAgIGFic0Ryb3BFcnJvciA8IDAuMzVcbiAgICAgICAgPyAnUGlucG9pbnQgZHJvcCBhY2N1cmFjeSBcdTIwMTQgdGV4dGJvb2sgYW5hbHl0aWNhbCBjaGVtaXN0cnkhJ1xuICAgICAgICA6IGBXaXRoaW4gJHthYnNEcm9wRXJyb3IudG9GaXhlZCgxKX0gZHJvcHMgb2YgZXhhY3QgZXF1aXZhbGVuY2UuYDtcbiAgfSBlbHNlIGlmICghb3ZlcnNob3RNYWdlbnRhICYmIGFic0Ryb3BFcnJvciA8PSAzLjUpIHtcbiAgICBzdGFycyA9IDI7XG4gICAgdmVyZGljdFRpdGxlID0gY2FsY3VsYXRpb25Db3JyZWN0ID8gJ0Nsb3NlIEVuZHBvaW50JyA6ICdHb29kIFRpdHJhdGlvbiwgQ2hlY2sgTWF0aCc7XG4gICAgdmVyZGljdERldGFpbCA9IGNhbGN1bGF0aW9uQ29ycmVjdFxuICAgICAgPyBgU3RvcHBlZCAke01hdGguYWJzKGRyb3BFcnJvcikudG9GaXhlZCgxKX0gZHJvcHMgJHtkcm9wRXJyb3IgPj0gMCA/ICdwYXN0JyA6ICdiZWZvcmUnfSBlcXVpdmFsZW5jZS5gXG4gICAgICA6IGBHcmVhdCBkcm9wIGNvbnRyb2wsIGJ1dCBNX2EgPSAoTV9iIFx1MDBENyBWX2IpIC8gVl9hIGdhdmUgJHttZWFzdXJlZE1vbGFyaXR5LnRvRml4ZWQoMyl9IE0uYDtcbiAgfSBlbHNlIGlmIChvdmVyc2hvdE1hZ2VudGEgJiYgYWJzRHJvcEVycm9yIDw9IDMuMiAmJiBjYWxjdWxhdGlvbkNvcnJlY3QpIHtcbiAgICBzdGFycyA9IDI7XG4gICAgdmVyZGljdFRpdGxlID0gJ1NsaWdodGx5IE92ZXJzaG90IChNYWdlbnRhKSc7XG4gICAgdmVyZGljdERldGFpbCA9IGBPdmVyc2hvdCBieSAke2Ryb3BFcnJvci50b0ZpeGVkKDEpfSBkcm9wcyBcdTIwMTQgcGhlbm9scGh0aGFsZWluIHR1cm5lZCBicmlnaHQgbWFnZW50YS5gO1xuICB9IGVsc2Uge1xuICAgIHN0YXJzID0gMTtcbiAgICB2ZXJkaWN0VGl0bGUgPSBvdmVyc2hvdE1hZ2VudGEgPyAnT3ZlcnNob3QgXHUyMDE0IEJyaWdodCBNYWdlbnRhIScgOiAnU3RvcHBlZCBUb28gRWFybHknO1xuICAgIHZlcmRpY3REZXRhaWwgPSBvdmVyc2hvdE1hZ2VudGFcbiAgICAgID8gYE92ZXJzaG90IGJ5ICR7ZHJvcEVycm9yLnRvRml4ZWQoMSl9IGRyb3BzLiBTd2l0Y2ggdG8gKzEgRHJvcCB3aGVuIHRoZSB0aXAgZ2xvd3MgYW1iZXIuYFxuICAgICAgOiBgU3RvcHBlZCAke01hdGguYWJzKGRyb3BFcnJvcikudG9GaXhlZCgxKX0gZHJvcHMgc2hvcnQgb2YgdGhlIGVxdWl2YWxlbmNlIHBvaW50LmA7XG4gIH1cblxuICBjb25zdCBhY2N1cmFjeVBvaW50cyA9IE1hdGgubWF4KDEwMCwgTWF0aC5yb3VuZCg5MDAgLSBhYnNEcm9wRXJyb3IgKiAxMTApKTtcbiAgY29uc3QgY2FsY0JvbnVzID0gY2FsY3VsYXRpb25Db3JyZWN0ID8gMjUwIDogMDtcbiAgY29uc3Qgc3RhckJvbnVzID0gc3RhcnMgPT09IDMgPyAzNTAgOiBzdGFycyA9PT0gMiA/IDE1MCA6IDA7XG4gIGNvbnN0IHBvaW50c0Vhcm5lZCA9IGFjY3VyYWN5UG9pbnRzICsgY2FsY0JvbnVzICsgc3RhckJvbnVzO1xuXG4gIHJldHVybiB7XG4gICAgc2hpcG1lbnQsXG4gICAgbWVhc3VyZWRWb2x1bWVNbCxcbiAgICBlcXVpdmFsZW5jZU1sOiBzaGlwbWVudC5lcXVpdmFsZW5jZU1sLFxuICAgIGRyb3BFcnJvcixcbiAgICBhYnNEcm9wRXJyb3IsXG4gICAgbWVhc3VyZWRNb2xhcml0eSxcbiAgICB0cnVlTW9sYXJpdHk6IHNoaXBtZW50LnRydWVNb2xhcml0eSxcbiAgICBzZWxlY3RlZE1vbGFyaXR5LFxuICAgIGNhbGN1bGF0aW9uQ29ycmVjdCxcbiAgICBvdmVyc2hvdE1hZ2VudGEsXG4gICAgc3RhcnMsXG4gICAgcG9pbnRzRWFybmVkLFxuICAgIHZlcmRpY3RUaXRsZSxcbiAgICB2ZXJkaWN0RGV0YWlsLFxuICB9O1xufVxuIiwgImltcG9ydCB7IE1BWF9CVVJFVFRFX01MIH0gZnJvbSAnLi9jaGVtaXN0cnknO1xuaW1wb3J0IHR5cGUgeyBUaXRyYXRpb25TaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcblxuZXhwb3J0IGludGVyZmFjZSBSZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIExhYkxheW91dCB7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBpc1BvcnRyYWl0OiBib29sZWFuO1xuICBsYWJDZW50ZXJYOiBudW1iZXI7XG4gIGJ1cmV0dGVUb3BZOiBudW1iZXI7XG4gIGJ1cmV0dGVCb3R0b21ZOiBudW1iZXI7XG4gIGJ1cmV0dGVXaWR0aDogbnVtYmVyO1xuICBzdG9wY29ja1k6IG51bWJlcjtcbiAgdGlwWTogbnVtYmVyO1xuICBmbGFza1RvcFk6IG51bWJlcjtcbiAgZmxhc2tCb3R0b21ZOiBudW1iZXI7XG4gIGZsYXNrQmFzZVdpZHRoOiBudW1iZXI7XG4gIGZsYXNrTmVja1dpZHRoOiBudW1iZXI7XG4gIGJhbGFuY2VSZWN0OiBSZWN0O1xuICBwbG90dGVyUmVjdDogUmVjdDtcbiAgc3RvcGNvY2tIaXQ6IFJlY3Q7XG4gIGZsYXNrSGl0OiBSZWN0O1xufVxuXG5leHBvcnQgY2xhc3MgTGFiUmVuZGVyZXIge1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwdWJsaWMgbGF5b3V0OiBMYWJMYXlvdXQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KGNhbnZhcy5jbGllbnRXaWR0aCB8fCAxMjgwLCBjYW52YXMuY2xpZW50SGVpZ2h0IHx8IDcyMCk7XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IExhYkxheW91dCB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGhlaWdodCA+IHdpZHRoICogMS4wNTtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNQb3J0cmFpdCA/IDY0IDogNjg7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzUG9ydHJhaXQgPyAxMzIgOiA4ODtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMjIwLCBoZWlnaHQgLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG5cbiAgICBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgLy8gUG9ydHJhaXQgcGhvbmU6IEJ1cmV0dGUgKyBGbGFzayArIEJhbGFuY2Ugb24gbGVmdC9jZW50ZXItbGVmdCwgY29tcGFjdCBwSCBwbG90dGVyIG9uIHJpZ2h0XG4gICAgICBjb25zdCBsYWJDZW50ZXJYID0gd2lkdGggKiAwLjM0O1xuICAgICAgY29uc3QgYnVyZXR0ZVRvcFkgPSB0b3BTYWZlICsgdXNhYmxlSCAqIDAuMDM7XG4gICAgICBjb25zdCBidXJldHRlQm90dG9tWSA9IHRvcFNhZmUgKyB1c2FibGVIICogMC40MztcbiAgICAgIGNvbnN0IGJ1cmV0dGVXaWR0aCA9IE1hdGgubWF4KDIyLCBNYXRoLm1pbigzNCwgd2lkdGggKiAwLjA3NSkpO1xuICAgICAgY29uc3Qgc3RvcGNvY2tZID0gYnVyZXR0ZUJvdHRvbVkgKyB1c2FibGVIICogMC4wMzU7XG4gICAgICBjb25zdCB0aXBZID0gc3RvcGNvY2tZICsgdXNhYmxlSCAqIDAuMDU1O1xuXG4gICAgICBjb25zdCBmbGFza1RvcFkgPSB0aXBZICsgdXNhYmxlSCAqIDAuMDU1O1xuICAgICAgY29uc3QgZmxhc2tCb3R0b21ZID0gdG9wU2FmZSArIHVzYWJsZUggKiAwLjg0O1xuICAgICAgY29uc3QgZmxhc2tCYXNlV2lkdGggPSBNYXRoLm1heCg4MiwgTWF0aC5taW4oMTM4LCB3aWR0aCAqIDAuMzIpKTtcbiAgICAgIGNvbnN0IGZsYXNrTmVja1dpZHRoID0gZmxhc2tCYXNlV2lkdGggKiAwLjI4O1xuXG4gICAgICBjb25zdCBiYWxhbmNlVyA9IGZsYXNrQmFzZVdpZHRoICogMS4zODtcbiAgICAgIGNvbnN0IGJhbGFuY2VIID0gTWF0aC5tYXgoNDAsIHVzYWJsZUggKiAwLjEyKTtcbiAgICAgIGNvbnN0IGJhbGFuY2VSZWN0OiBSZWN0ID0ge1xuICAgICAgICB4OiBsYWJDZW50ZXJYIC0gYmFsYW5jZVcgLyAyLFxuICAgICAgICB5OiBmbGFza0JvdHRvbVkgKyAyLFxuICAgICAgICB3OiBiYWxhbmNlVyxcbiAgICAgICAgaDogYmFsYW5jZUgsXG4gICAgICB9O1xuXG4gICAgICBjb25zdCBwbG90WCA9IHdpZHRoICogMC41NjtcbiAgICAgIGNvbnN0IHBsb3RXID0gd2lkdGggLSBwbG90WCAtIDEyO1xuICAgICAgY29uc3QgcGxvdEggPSBNYXRoLm1pbih1c2FibGVIICogMC42MiwgMzQwKTtcbiAgICAgIGNvbnN0IHBsb3RZID0gdG9wU2FmZSArICh1c2FibGVIIC0gcGxvdEgpICogMC40MjtcblxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgd2lkdGgsXG4gICAgICAgIGhlaWdodCxcbiAgICAgICAgaXNQb3J0cmFpdCxcbiAgICAgICAgbGFiQ2VudGVyWCxcbiAgICAgICAgYnVyZXR0ZVRvcFksXG4gICAgICAgIGJ1cmV0dGVCb3R0b21ZLFxuICAgICAgICBidXJldHRlV2lkdGgsXG4gICAgICAgIHN0b3Bjb2NrWSxcbiAgICAgICAgdGlwWSxcbiAgICAgICAgZmxhc2tUb3BZLFxuICAgICAgICBmbGFza0JvdHRvbVksXG4gICAgICAgIGZsYXNrQmFzZVdpZHRoLFxuICAgICAgICBmbGFza05lY2tXaWR0aCxcbiAgICAgICAgYmFsYW5jZVJlY3QsXG4gICAgICAgIHBsb3R0ZXJSZWN0OiB7IHg6IHBsb3RYLCB5OiBwbG90WSwgdzogcGxvdFcsIGg6IHBsb3RIIH0sXG4gICAgICAgIHN0b3Bjb2NrSGl0OiB7XG4gICAgICAgICAgeDogbGFiQ2VudGVyWCAtIDQyLFxuICAgICAgICAgIHk6IHN0b3Bjb2NrWSAtIDI2LFxuICAgICAgICAgIHc6IDg0LFxuICAgICAgICAgIGg6IDUyLFxuICAgICAgICB9LFxuICAgICAgICBmbGFza0hpdDoge1xuICAgICAgICAgIHg6IGxhYkNlbnRlclggLSBmbGFza0Jhc2VXaWR0aCAqIDAuNixcbiAgICAgICAgICB5OiBmbGFza1RvcFksXG4gICAgICAgICAgdzogZmxhc2tCYXNlV2lkdGggKiAxLjIsXG4gICAgICAgICAgaDogZmxhc2tCb3R0b21ZIC0gZmxhc2tUb3BZLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBMYW5kc2NhcGUgKGRlc2t0b3AgMTI4MHg3MjAsIGVkaXRvciBwYW5lIH44MjBweCwgcGhvbmUgbGFuZHNjYXBlIDg0NHgzOTApXG4gICAgY29uc3QgbGFiQ2VudGVyWCA9IHdpZHRoICogMC4yODtcbiAgICBjb25zdCBidXJldHRlVG9wWSA9IHRvcFNhZmUgKyB1c2FibGVIICogMC4wMjtcbiAgICBjb25zdCBidXJldHRlQm90dG9tWSA9IHRvcFNhZmUgKyB1c2FibGVIICogMC40NDtcbiAgICBjb25zdCBidXJldHRlV2lkdGggPSBNYXRoLm1heCgyNCwgTWF0aC5taW4oMzgsIHVzYWJsZUggKiAwLjA2OCkpO1xuICAgIGNvbnN0IHN0b3Bjb2NrWSA9IGJ1cmV0dGVCb3R0b21ZICsgdXNhYmxlSCAqIDAuMDQ1O1xuICAgIGNvbnN0IHRpcFkgPSBzdG9wY29ja1kgKyB1c2FibGVIICogMC4wNjtcblxuICAgIGNvbnN0IGZsYXNrVG9wWSA9IHRpcFkgKyB1c2FibGVIICogMC4wNDU7XG4gICAgY29uc3QgZmxhc2tCb3R0b21ZID0gdG9wU2FmZSArIHVzYWJsZUggKiAwLjgzO1xuICAgIGNvbnN0IGZsYXNrQmFzZVdpZHRoID0gTWF0aC5tYXgoOTYsIE1hdGgubWluKDE2OCwgdXNhYmxlSCAqIDAuMjkpKTtcbiAgICBjb25zdCBmbGFza05lY2tXaWR0aCA9IGZsYXNrQmFzZVdpZHRoICogMC4yNztcblxuICAgIGNvbnN0IGJhbGFuY2VXID0gTWF0aC5tYXgoMTc2LCBmbGFza0Jhc2VXaWR0aCAqIDEuNDgpO1xuICAgIGNvbnN0IGJhbGFuY2VIID0gTWF0aC5tYXgoNDAsIE1hdGgubWluKDYyLCB1c2FibGVIICogMC4xNDUpKTtcbiAgICBjb25zdCBiYWxhbmNlUmVjdDogUmVjdCA9IHtcbiAgICAgIHg6IGxhYkNlbnRlclggLSBiYWxhbmNlVyAvIDIsXG4gICAgICB5OiBmbGFza0JvdHRvbVkgKyAyLFxuICAgICAgdzogYmFsYW5jZVcsXG4gICAgICBoOiBiYWxhbmNlSCxcbiAgICB9O1xuXG4gICAgY29uc3QgcGxvdExlZnQgPSBNYXRoLm1heChsYWJDZW50ZXJYICsgYmFsYW5jZVcgKiAwLjYyICsgMTgsIHdpZHRoICogMC40OSk7XG4gICAgY29uc3QgcGxvdFJpZ2h0ID0gd2lkdGggLSBNYXRoLm1heCgxOCwgd2lkdGggKiAwLjAzKTtcbiAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDIyMCwgcGxvdFJpZ2h0IC0gcGxvdExlZnQpO1xuICAgIGNvbnN0IHBsb3RIID0gTWF0aC5taW4odXNhYmxlSCAqIDAuODgsIDQzMCk7XG4gICAgY29uc3QgcGxvdFkgPSB0b3BTYWZlICsgKHVzYWJsZUggLSBwbG90SCkgKiAwLjQ4O1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHdpZHRoLFxuICAgICAgaGVpZ2h0LFxuICAgICAgaXNQb3J0cmFpdCxcbiAgICAgIGxhYkNlbnRlclgsXG4gICAgICBidXJldHRlVG9wWSxcbiAgICAgIGJ1cmV0dGVCb3R0b21ZLFxuICAgICAgYnVyZXR0ZVdpZHRoLFxuICAgICAgc3RvcGNvY2tZLFxuICAgICAgdGlwWSxcbiAgICAgIGZsYXNrVG9wWSxcbiAgICAgIGZsYXNrQm90dG9tWSxcbiAgICAgIGZsYXNrQmFzZVdpZHRoLFxuICAgICAgZmxhc2tOZWNrV2lkdGgsXG4gICAgICBiYWxhbmNlUmVjdCxcbiAgICAgIHBsb3R0ZXJSZWN0OiB7IHg6IHBsb3RMZWZ0LCB5OiBwbG90WSwgdzogcGxvdFcsIGg6IHBsb3RIIH0sXG4gICAgICBzdG9wY29ja0hpdDoge1xuICAgICAgICB4OiBsYWJDZW50ZXJYIC0gNDgsXG4gICAgICAgIHk6IHN0b3Bjb2NrWSAtIDI4LFxuICAgICAgICB3OiA5NixcbiAgICAgICAgaDogNTYsXG4gICAgICB9LFxuICAgICAgZmxhc2tIaXQ6IHtcbiAgICAgICAgeDogbGFiQ2VudGVyWCAtIGZsYXNrQmFzZVdpZHRoICogMC42LFxuICAgICAgICB5OiBmbGFza1RvcFksXG4gICAgICAgIHc6IGZsYXNrQmFzZVdpZHRoICogMS4yLFxuICAgICAgICBoOiBmbGFza0JvdHRvbVkgLSBmbGFza1RvcFksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQod2lkdGgsIGhlaWdodCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNpbTogVGl0cmF0aW9uU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4LCBMLCBzaW0pO1xuICAgIHRoaXMuZHJhd0J1cmV0dGVTdGFuZChjdHgsIEwpO1xuICAgIHRoaXMuZHJhd0JhbGFuY2VTY2FsZShjdHgsIEwsIHNpbSk7XG4gICAgdGhpcy5kcmF3RmFsbGluZ1N0cmVhbUFuZERyb3BzKGN0eCwgTCwgc2ltKTtcbiAgICB0aGlzLmRyYXdFcmxlbm1leWVyRmxhc2soY3R4LCBMLCBzaW0pO1xuICAgIHRoaXMuZHJhd0J1cmV0dGUoY3R4LCBMLCBzaW0pO1xuICAgIHRoaXMuZHJhd0RyYWZ0U3RyZWFrcyhjdHgsIEwsIHNpbSk7XG4gICAgdGhpcy5kcmF3UGhQbG90dGVyKGN0eCwgTCwgc2ltKTtcbiAgICB0aGlzLmRyYXdTcGFya2xlcyhjdHgsIEwsIHNpbSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBMOiBMYWJMYXlvdXQsIHNpbTogVGl0cmF0aW9uU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIC8vIFNsZWVrIG1pbmltYWxpc3QgbGFib3JhdG9yeSBkYXJrLXNsYXRlIHN0dWRpbyBncmFkaWVudFxuICAgIGNvbnN0IGJnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgTC5sYWJDZW50ZXJYLFxuICAgICAgTC5oZWlnaHQgKiAwLjM4LFxuICAgICAgMjAsXG4gICAgICBMLndpZHRoICogMC41LFxuICAgICAgTC5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heChMLndpZHRoLCBMLmhlaWdodCkgKiAwLjg1XG4gICAgKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMCwgJyMxNjI3M2InKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMC41NSwgJyMwZTE5MjgnKTtcbiAgICBiZy5hZGRDb2xvclN0b3AoMSwgJyMwODBlMTcnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIEwud2lkdGgsIEwuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSBzY2llbnRpZmljIGdyaWQgcGF0dGVybiBvbiBsYWIgd2FsbFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTk3LCAyNTUsIDAuMDM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY29uc3Qgc3RlcCA9IDM2O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gKEwubGFiQ2VudGVyWCAlIHN0ZXApOyB4IDwgTC53aWR0aDsgeCArPSBzdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBMLmhlaWdodCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgTC5oZWlnaHQ7IHkgKz0gc3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8oTC53aWR0aCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIExhYiBiZW5jaCBzdXJmYWNlIGhvcml6b25cbiAgICBjb25zdCBiZW5jaFkgPSBMLmJhbGFuY2VSZWN0LnkgKyBMLmJhbGFuY2VSZWN0LmggLSA0O1xuICAgIGNvbnN0IGJlbmNoR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBiZW5jaFksIDAsIEwuaGVpZ2h0KTtcbiAgICBiZW5jaEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMTcyNTM2Jyk7XG4gICAgYmVuY2hHcmFkLmFkZENvbG9yU3RvcCgwLjE1LCAnIzEwMWIyOScpO1xuICAgIGJlbmNoR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwOTEwMWEnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYmVuY2hHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCBiZW5jaFksIEwud2lkdGgsIEwuaGVpZ2h0IC0gYmVuY2hZKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMjEwLCAyNTUsIDAuMTYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIGJlbmNoWSk7XG4gICAgY3R4LmxpbmVUbyhMLndpZHRoLCBiZW5jaFkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNvZnQgaW5kaWNhdG9yIGJvdW5jZSBsaWdodCBvbiBiZW5jaCB1bmRlciBmbGFza1xuICAgIGNvbnN0IGluZCA9IHNpbS5nZXRJbmRpY2F0b3IoKTtcbiAgICBjb25zdCBnbG93R3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIEwubGFiQ2VudGVyWCxcbiAgICAgIEwuZmxhc2tCb3R0b21ZLFxuICAgICAgOCxcbiAgICAgIEwubGFiQ2VudGVyWCxcbiAgICAgIEwuZmxhc2tCb3R0b21ZLFxuICAgICAgTC5mbGFza0Jhc2VXaWR0aCAqIDEuMTVcbiAgICApO1xuICAgIGdsb3dHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgke2luZC5yfSwgJHtpbmQuZ30sICR7aW5kLmJ9LCAke2luZC5zdGF0ZSA9PT0gJ2NsZWFyJyA/IDAuMTIgOiAwLjI4fSlgKTtcbiAgICBnbG93R3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ2xvd0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KFxuICAgICAgTC5sYWJDZW50ZXJYIC0gTC5mbGFza0Jhc2VXaWR0aCAqIDEuMixcbiAgICAgIEwuZmxhc2tCb3R0b21ZIC0gNDAsXG4gICAgICBMLmZsYXNrQmFzZVdpZHRoICogMi40LFxuICAgICAgOTBcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnVyZXR0ZVN0YW5kKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBMOiBMYWJMYXlvdXQpOiB2b2lkIHtcbiAgICBjb25zdCByb2RYID0gTC5sYWJDZW50ZXJYIC0gTC5mbGFza0Jhc2VXaWR0aCAqIDAuNzI7XG4gICAgY29uc3Qgcm9kVG9wID0gTC5idXJldHRlVG9wWSAtIDEyO1xuICAgIGNvbnN0IHJvZEJvdHRvbSA9IEwuYmFsYW5jZVJlY3QueSArIEwuYmFsYW5jZVJlY3QuaDtcblxuICAgIC8vIEJydXNoZWQgc3RlZWwgdmVydGljYWwgcm9kXG4gICAgY29uc3Qgcm9kR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChyb2RYIC0gNSwgMCwgcm9kWCArIDUsIDApO1xuICAgIHJvZEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMzM0MTU1Jyk7XG4gICAgcm9kR3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJyM5NGEzYjgnKTtcbiAgICByb2RHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzFlMjkzYicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSByb2RHcmFkO1xuICAgIGN0eC5maWxsUmVjdChyb2RYIC0gNC41LCByb2RUb3AsIDksIHJvZEJvdHRvbSAtIHJvZFRvcCk7XG5cbiAgICAvLyBDbGFtcCBhcm0gaG9sZGluZyB0aGUgYnVyZXR0ZVxuICAgIGNvbnN0IGNsYW1wWSA9IEwuYnVyZXR0ZVRvcFkgKyAoTC5idXJldHRlQm90dG9tWSAtIEwuYnVyZXR0ZVRvcFkpICogMC40MjtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0NzU1NjknO1xuICAgIGN0eC5maWxsUmVjdChyb2RYIC0gNywgY2xhbXBZIC0gNywgMTQsIDE0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2NDc0OGInO1xuICAgIGN0eC5maWxsUmVjdChyb2RYICsgNSwgY2xhbXBZIC0gMywgTC5sYWJDZW50ZXJYIC0gcm9kWCAtIEwuYnVyZXR0ZVdpZHRoICogMC41IC0gMywgNik7XG5cbiAgICAvLyBDbGFtcCBqYXdzIGFyb3VuZCBidXJldHRlXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM5NGEzYjgnO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKEwubGFiQ2VudGVyWCAtIEwuYnVyZXR0ZVdpZHRoICogMC41NiwgY2xhbXBZIC0gNik7XG4gICAgY3R4LmxpbmVUbyhMLmxhYkNlbnRlclggLSBMLmJ1cmV0dGVXaWR0aCAqIDAuNTYsIGNsYW1wWSArIDYpO1xuICAgIGN0eC5tb3ZlVG8oTC5sYWJDZW50ZXJYICsgTC5idXJldHRlV2lkdGggKiAwLjU2LCBjbGFtcFkgLSA2KTtcbiAgICBjdHgubGluZVRvKEwubGFiQ2VudGVyWCArIEwuYnVyZXR0ZVdpZHRoICogMC41NiwgY2xhbXBZICsgNik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnVyZXR0ZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgTDogTGFiTGF5b3V0LCBzaW06IFRpdHJhdGlvblNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IEwubGFiQ2VudGVyWDtcbiAgICBjb25zdCBidyA9IEwuYnVyZXR0ZVdpZHRoO1xuICAgIGNvbnN0IGxlZnQgPSBjeCAtIGJ3IC8gMjtcbiAgICBjb25zdCByaWdodCA9IGN4ICsgYncgLyAyO1xuICAgIGNvbnN0IHRvcFkgPSBMLmJ1cmV0dGVUb3BZO1xuICAgIGNvbnN0IGJvdFkgPSBMLmJ1cmV0dGVCb3R0b21ZO1xuICAgIGNvbnN0IGJvZHlIID0gYm90WSAtIHRvcFk7XG5cbiAgICAvLyBMaXF1aWQgY29sdW1uIGluc2lkZSBidXJldHRlIChzdGFydHMgYXQgMC4wIG1MIG5lYXIgdG9wLCBkcmFpbnMgZG93biB0byA1MC4wIG1MIG5lYXIgYm90dG9tKVxuICAgIGNvbnN0IGZyYWNSZW1haW5pbmcgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAxIC0gc2ltLnZvbHVtZUFkZGVkTWwgLyBNQVhfQlVSRVRURV9NTCkpO1xuICAgIGNvbnN0IGxpcVRvcFkgPSB0b3BZICsgMTIgKyAoMSAtIGZyYWNSZW1haW5pbmcpICogKGJvZHlIIC0gMTgpO1xuXG4gICAgLy8gQ2xlYXIgTmFPSCBzb2x1dGlvbiBpbnNpZGUgYnVyZXR0ZVxuICAgIGNvbnN0IGxpcUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQobGVmdCwgMCwgcmlnaHQsIDApO1xuICAgIGxpcUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuMjgpJyk7XG4gICAgbGlxR3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMjI0LCAyNDIsIDI1NCwgMC4zNCknKTtcbiAgICBsaXFHcmFkLmFkZENvbG9yU3RvcCgwLjgsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yMiknKTtcbiAgICBsaXFHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjMwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBsaXFHcmFkO1xuICAgIGN0eC5maWxsUmVjdChsZWZ0ICsgMi41LCBsaXFUb3BZLCBidyAtIDUsIGJvdFkgLSBsaXFUb3BZICsgKEwudGlwWSAtIGJvdFkpICogMC42NSk7XG5cbiAgICAvLyBDb25jYXZlIG1lbmlzY3VzIGN1cnZlXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI0LCAyNDIsIDI1NCwgMC45MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGxlZnQgKyAzLCBsaXFUb3BZIC0gMik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3gsIGxpcVRvcFkgKyA1LCByaWdodCAtIDMsIGxpcVRvcFkgLSAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNZW5pc2N1cyByZWFkb3V0IGNhbGxvdXQgYXJyb3cgb24gcmlnaHQgc2lkZSBvZiBidXJldHRlXG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCBzaW0uc2NyZWVuID09PSAnYW5hbHl6ZScpIHtcbiAgICAgIGNvbnN0IHRhZ1ggPSByaWdodCArIDEwO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuODUpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC42NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjb25zdCB0YWdXID0gNjg7XG4gICAgICBjb25zdCB0YWdIID0gMjA7XG4gICAgICBjb25zdCB0YWdZID0gTWF0aC5tYXgodG9wWSArIDQsIE1hdGgubWluKGJvdFkgLSB0YWdIIC0gMiwgbGlxVG9wWSAtIHRhZ0ggLyAyKSk7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHRhZ1gsIHRhZ1ksIHRhZ1csIHRhZ0gsIDQpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjN2RkM2ZjJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChgJHtzaW0udm9sdW1lQWRkZWRNbC50b0ZpeGVkKDIpfW1MYCwgdGFnWCArIDYsIHRhZ1kgKyB0YWdIIC8gMiArIDAuNSk7XG5cbiAgICAgIC8vIFBvaW50ZXIgbGluZSB0byBtZW5pc2N1c1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjcpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocmlnaHQgKyAxLCBsaXFUb3BZKTtcbiAgICAgIGN0eC5saW5lVG8odGFnWCwgdGFnWSArIHRhZ0ggLyAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBCdXJldHRlIGdsYXNzIHdhbGxzICsgdGFwZXIgdG8gdGlwXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI2LCAyNDIsIDI1NSwgMC43NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIC8vIEZsYXJlZCByaW0gYXQgdG9wXG4gICAgY3R4Lm1vdmVUbyhsZWZ0IC0gMywgdG9wWSk7XG4gICAgY3R4LmxpbmVUbyhsZWZ0LCB0b3BZICsgNSk7XG4gICAgY3R4LmxpbmVUbyhsZWZ0LCBib3RZKTtcbiAgICBjdHgubGluZVRvKGN4IC0gMy41LCBMLnRpcFkpO1xuICAgIGN0eC5tb3ZlVG8ocmlnaHQgKyAzLCB0b3BZKTtcbiAgICBjdHgubGluZVRvKHJpZ2h0LCB0b3BZICsgNSk7XG4gICAgY3R4LmxpbmVUbyhyaWdodCwgYm90WSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIDMuNSwgTC50aXBZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDcnlzdGFsIGdsYXNzIHNwZWN1bGFyIHJlZmxlY3Rpb25zIGFsb25nIGJ1cmV0dGUgdHViZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGxlZnQgKyA0LjUsIHRvcFkgKyA4KTtcbiAgICBjdHgubGluZVRvKGxlZnQgKyA0LjUsIGJvdFkgLSA0KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjE2KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhyaWdodCAtIDQsIHRvcFkgKyA4KTtcbiAgICBjdHgubGluZVRvKHJpZ2h0IC0gNCwgYm90WSAtIDQpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEdyYWR1YXRlZCB0aWNrIG1hcmtzICgwIHRvIDUwIG1MKVxuICAgIGN0eC5mb250ID0gJzQwMCA5cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGZvciAobGV0IG1sID0gMDsgbWwgPD0gNTA7IG1sICs9IDIpIHtcbiAgICAgIGNvbnN0IHkgPSB0b3BZICsgMTIgKyAobWwgLyBNQVhfQlVSRVRURV9NTCkgKiAoYm9keUggLSAxOCk7XG4gICAgICBjb25zdCBpc01ham9yID0gbWwgJSAxMCA9PT0gMDtcbiAgICAgIGNvbnN0IHRpY2tMZW4gPSBpc01ham9yID8gYncgKiAwLjQyIDogYncgKiAwLjIyO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNNYWpvciA/ICdyZ2JhKDIyNiwgMjQyLCAyNTUsIDAuNzIpJyA6ICdyZ2JhKDIyNiwgMjQyLCAyNTUsIDAuMzQpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc01ham9yID8gMS4yIDogMC45O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhsZWZ0ICsgMiwgeSk7XG4gICAgICBjdHgubGluZVRvKGxlZnQgKyAyICsgdGlja0xlbiwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGlmIChpc01ham9yICYmICFMLmlzUG9ydHJhaXQpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4NiwgMjE0LCAyNDAsIDAuNjUpJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGAke21sfWAsIGxlZnQgLSA1LCB5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXYXJtIEVxdWl2YWxlbmNlIEluZGljYXRvciBMaWdodCBwdWxzaW5nIGF0IHRoZSBidXJldHRlIHRpcFxuICAgIGlmIChzaW0udGlwR2xvdyA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IGdsb3dSYWRpdXMgPSAxOCArIHNpbS50aXBHbG93ICogMjI7XG4gICAgICBjb25zdCB0aXBHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBMLnRpcFksIDEsIGN4LCBMLnRpcFksIGdsb3dSYWRpdXMpO1xuICAgICAgdGlwR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU0LCAyNDAsIDEzOCwgJHswLjg1ICogc2ltLnRpcEdsb3d9KWApO1xuICAgICAgdGlwR3JhZC5hZGRDb2xvclN0b3AoMC40NSwgYHJnYmEoMjUxLCAxOTEsIDM2LCAkezAuNTIgKiBzaW0udGlwR2xvd30pYCk7XG4gICAgICB0aXBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTEsIDE5MSwgMzYsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdGlwR3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIEwudGlwWSwgZ2xvd1JhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gVGlueSB3YXJtIGpld2VsIExFRCByaW5nIG9uIHRpcCBjb2xsYXJcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTQsIDI0MywgMTk5LCAkezAuNSArIDAuNSAqIHNpbS50aXBHbG93fSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgTC50aXBZIC0gMiwgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIEludGVyYWN0aXZlIFBURkUgR2xhc3MgU3RvcGNvY2sgVmFsdmVcbiAgICB0aGlzLmRyYXdTdG9wY29jayhjdHgsIGN4LCBMLnN0b3Bjb2NrWSwgYncsIHNpbS52YWx2ZU9wZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RvcGNvY2soXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGJ3OiBudW1iZXIsXG4gICAgdmFsdmVPcGVuOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gR2xhc3MgYmFycmVsIGNvbGxhclxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzMCwgNDEsIDU5LCAwLjkyKSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAyMTAsIDI1NSwgMC43KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGN4IC0gYncgKiAwLjU2LCBjeSAtIDcsIGJ3ICogMS4xMiwgMTQsIDQpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUm90YXRpbmcgUFRGRSB2YWx2ZSBoYW5kbGUgKGhvcml6b250YWwgPSBjbG9zZWQgMCwgdmVydGljYWwgPSBmdWxsIHN0cmVhbSAxKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCArIGJ3ICogMC41OCwgY3kpO1xuICAgIGNvbnN0IGFuZ2xlID0gdmFsdmVPcGVuICogKE1hdGguUEkgLyAyKTsgLy8gMCByYWQgKGhvcml6b250YWwgY2xvc2VkKSAtPiBQSS8yIHJhZCAodmVydGljYWwgb3BlbilcbiAgICBjdHgucm90YXRlKGFuZ2xlKTtcblxuICAgIC8vIFN0ZW0gJiBoYW5kbGUgYmFyXG4gICAgY29uc3QgaGFuZGxlQ29sb3IgPSB2YWx2ZU9wZW4gPiAwLjY1ID8gJyMzOGJkZjgnIDogdmFsdmVPcGVuID4gMC4wNSA/ICcjMzRkMzk5JyA6ICcjY2JkNWUxJztcbiAgICBjdHguZmlsbFN0eWxlID0gaGFuZGxlQ29sb3I7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwZjE3MmEnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtMTgsIC00LjUsIDM2LCA5LCA0LjUpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ2VudGVyIGh1YiBzY3Jld1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBmMTcyYSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgMy40LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmFsbGluZ1N0cmVhbUFuZERyb3BzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIEw6IExhYkxheW91dCxcbiAgICBzaW06IFRpdHJhdGlvblNpbXVsYXRpb25cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSBMLmxhYkNlbnRlclg7XG4gICAgY29uc3QgbGlxdWlkU3VyZmFjZVkgPSB0aGlzLmdldEZsYXNrTGlxdWlkU3VyZmFjZVkoTCwgc2ltKTtcblxuICAgIC8vIENvbnRpbnVvdXMgbGFtaW5hciBzdHJlYW0gd2hlbiB2YWx2ZSA+PSAwLjY1XG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzaW0udmFsdmVPcGVuID49IDAuNjUgJiYgc2ltLnZvbHVtZUFkZGVkTWwgPCBNQVhfQlVSRVRURV9NTCkge1xuICAgICAgY29uc3Qgc3RyZWFtVyA9IDIuMiArIChzaW0udmFsdmVPcGVuIC0gMC42NSkgKiA0LjI7XG4gICAgICBjb25zdCBzd2F5ID0gc2ltLmRyYWZ0QWN0aXZlICYmIHNpbS5zaGllbGRUaW1lciA8PSAwID8gTWF0aC5zaW4oc2ltLmVsYXBzZWQgKiAxNikgKiAyLjQgOiAwO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBMLnRpcFksIDAsIGxpcXVpZFN1cmZhY2VZKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDIyNCwgMjQyLCAyNTQsIDAuOTIpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMjUsIDIxMSwgMjUyLCAwLjY1KScpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBzdHJlYW1XO1xuICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCwgTC50aXBZICsgMSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjeCArIHN3YXksIChMLnRpcFkgKyBsaXF1aWRTdXJmYWNlWSkgKiAwLjUsIGN4ICsgc3dheSAqIDAuNSwgbGlxdWlkU3VyZmFjZVkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEluZGl2aWR1YWwgZmFsbGluZyBkcm9wbGV0c1xuICAgIGZvciAoY29uc3QgZCBvZiBzaW0uZmFsbGluZ0Ryb3BzKSB7XG4gICAgICBjb25zdCB4ID0gY3ggKyBkLnggKiAyNjtcbiAgICAgIGNvbnN0IHkgPSBMLnRpcFkgKyAyICsgZC55ICogKGxpcXVpZFN1cmZhY2VZIC0gTC50aXBZIC0gMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjI0LCAyNDIsIDI1NCwgMC45MiknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCB5IC0gZC5yYWRpdXMgKiAxLjQ1KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggKyBkLnJhZGl1cywgeSwgeCwgeSArIGQucmFkaXVzKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHggLSBkLnJhZGl1cywgeSwgeCwgeSAtIGQucmFkaXVzICogMS40NSk7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBUaW55IHNwZWN1bGFyIGhpZ2hsaWdodCBvbiBkcm9wbGV0XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC44KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHggLSBkLnJhZGl1cyAqIDAuMjUsIHksIGQucmFkaXVzICogMC4yOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEZsYXNrTGlxdWlkU3VyZmFjZVkoTDogTGFiTGF5b3V0LCBzaW06IFRpdHJhdGlvblNpbXVsYXRpb24pOiBudW1iZXIge1xuICAgIGNvbnN0IG5lY2tFbmRZID0gTC5mbGFza1RvcFkgKyAoTC5mbGFza0JvdHRvbVkgLSBMLmZsYXNrVG9wWSkgKiAwLjM0O1xuICAgIGNvbnN0IGJvZHlIID0gTC5mbGFza0JvdHRvbVkgLSBuZWNrRW5kWTtcbiAgICBjb25zdCBmaWxsRnJhYyA9IE1hdGgubWluKDAuNzYsIDAuMzQgKyAoc2ltLnZvbHVtZUFkZGVkTWwgLyBNQVhfQlVSRVRURV9NTCkgKiAwLjM4KTtcbiAgICByZXR1cm4gTC5mbGFza0JvdHRvbVkgLSBib2R5SCAqIGZpbGxGcmFjO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RXJsZW5tZXllckZsYXNrKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIEw6IExhYkxheW91dCxcbiAgICBzaW06IFRpdHJhdGlvblNpbXVsYXRpb25cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSBMLmxhYkNlbnRlclg7XG4gICAgY29uc3QgdG9wWSA9IEwuZmxhc2tUb3BZO1xuICAgIGNvbnN0IGJvdFkgPSBMLmZsYXNrQm90dG9tWTtcbiAgICBjb25zdCBuZWNrSGFsZiA9IEwuZmxhc2tOZWNrV2lkdGggLyAyO1xuICAgIGNvbnN0IGJhc2VIYWxmID0gTC5mbGFza0Jhc2VXaWR0aCAvIDI7XG4gICAgY29uc3QgbmVja0VuZFkgPSB0b3BZICsgKGJvdFkgLSB0b3BZKSAqIDAuMzQ7XG4gICAgY29uc3QgbGlxWSA9IHRoaXMuZ2V0Rmxhc2tMaXF1aWRTdXJmYWNlWShMLCBzaW0pO1xuXG4gICAgLy8gSGVscGVyIHBhdGggZm9yIHRoZSBjb25pY2FsIEVybGVubWV5ZXIgaW50ZXJpb3JcbiAgICBjb25zdCB0cmFjZUZsYXNrUGF0aCA9IChpbnNldCA9IDApID0+IHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSBuZWNrSGFsZiArIGluc2V0LCB0b3BZKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggLSBuZWNrSGFsZiArIGluc2V0LCBuZWNrRW5kWSk7XG4gICAgICBjdHgubGluZVRvKGN4IC0gYmFzZUhhbGYgKyBpbnNldCwgYm90WSAtIDEyKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4IC0gYmFzZUhhbGYgKyBpbnNldCwgYm90WSAtIGluc2V0LCBjeCAtIGJhc2VIYWxmICsgMTQgKyBpbnNldCwgYm90WSAtIGluc2V0KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBiYXNlSGFsZiAtIDE0IC0gaW5zZXQsIGJvdFkgLSBpbnNldCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhjeCArIGJhc2VIYWxmIC0gaW5zZXQsIGJvdFkgLSBpbnNldCwgY3ggKyBiYXNlSGFsZiAtIGluc2V0LCBib3RZIC0gMTIpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIG5lY2tIYWxmIC0gaW5zZXQsIG5lY2tFbmRZKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBuZWNrSGFsZiAtIGluc2V0LCB0b3BZKTtcbiAgICB9O1xuXG4gICAgLy8gQ2xpcCB0byBpbnRlcmlvciB0byByZW5kZXIgc3dpcmxpbmcgcGhlbm9scGh0aGFsZWluIGxpcXVpZCAmIHBsdW1lc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgdHJhY2VGbGFza1BhdGgoMyk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBjb25zdCBpbmQgPSBzaW0uZ2V0SW5kaWNhdG9yKCk7XG4gICAgY29uc3QgdGlsdFdhdmUgPSBNYXRoLnNpbihzaW0uc3dpcmxBbmdsZSkgKiAoMi4yICsgc2ltLnN3aXJsRW5lcmd5ICogNS4yKTtcblxuICAgIC8vIExpcXVpZCBib2R5IHdpdGggYW5pbWF0ZWQgd2F2ZSBzdXJmYWNlXG4gICAgY29uc3QgbGlxR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBsaXFZLCAwLCBib3RZKTtcbiAgICBsaXFHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgke2luZC5yfSwgJHtpbmQuZ30sICR7aW5kLmJ9LCAke01hdGgubWluKDAuOTUsIGluZC5hbHBoYSAqIDAuODUpfSlgKTtcbiAgICBsaXFHcmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgke01hdGgubWF4KDAsIGluZC5yIC0gMjIpfSwgJHtNYXRoLm1heCgwLCBpbmQuZyAtIDI0KX0sICR7TWF0aC5tYXgoMCwgaW5kLmIgLSAxMil9LCAke01hdGgubWluKDAuOTUsIGluZC5hbHBoYSArIDAuMTQpfSlgKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBsaXFHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gYmFzZUhhbGYgLSAxMCwgYm90WSArIDEwKTtcbiAgICBjdHgubGluZVRvKGN4IC0gYmFzZUhhbGYgLSAxMCwgbGlxWSArIHRpbHRXYXZlKTtcbiAgICBjdHguYmV6aWVyQ3VydmVUbyhcbiAgICAgIGN4IC0gYmFzZUhhbGYgKiAwLjM1LFxuICAgICAgbGlxWSAtIHRpbHRXYXZlICogMS4xLFxuICAgICAgY3ggKyBiYXNlSGFsZiAqIDAuMzUsXG4gICAgICBsaXFZICsgdGlsdFdhdmUgKiAxLjEsXG4gICAgICBjeCArIGJhc2VIYWxmICsgMTAsXG4gICAgICBsaXFZIC0gdGlsdFdhdmVcbiAgICApO1xuICAgIGN0eC5saW5lVG8oY3ggKyBiYXNlSGFsZiArIDEwLCBib3RZICsgMTApO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQW5pbWF0ZWQgdHJhbnNpZW50IHBoZW5vbHBodGhhbGVpbiBwaW5rIHN3aXJsIHBsdW1lc1xuICAgIGZvciAoY29uc3QgcCBvZiBzaW0ucGlua1BsdW1lcykge1xuICAgICAgY29uc3QgZmFkZSA9IE1hdGgubWF4KDAsIDEgLSBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKHAuYW5nbGUpICogcC54ICogYmFzZUhhbGYgKiAwLjg1O1xuICAgICAgY29uc3QgcHkgPSBsaXFZICsgcC55ICogKGJvdFkgLSBsaXFZKSAqIDAuODtcbiAgICAgIGNvbnN0IHByID0gcC5yYWRpdXMgKiBiYXNlSGFsZiAqIDAuNjU7XG4gICAgICBjb25zdCBwbHVtZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocHgsIHB5LCAyLCBweCwgcHksIHByKTtcbiAgICAgIHBsdW1lR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjQ0LCAxMTQsIDE4MiwgJHtwLmFscGhhICogZmFkZX0pYCk7XG4gICAgICBwbHVtZUdyYWQuYWRkQ29sb3JTdG9wKDAuNiwgYHJnYmEoMjQ5LCAxNjgsIDIxMiwgJHtwLmFscGhhICogZmFkZSAqIDAuNDV9KWApO1xuICAgICAgcGx1bWVHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDksIDE2OCwgMjEyLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBsdW1lR3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlZCBzd2lybCByaXBwbGVzIG9uIGxpcXVpZCBzdXJmYWNlXG4gICAgY29uc3QgbGlxSGFsZkF0U3VyZmFjZSA9XG4gICAgICBuZWNrSGFsZiArICgobGlxWSAtIG5lY2tFbmRZKSAvIE1hdGgubWF4KDEsIGJvdFkgLSBuZWNrRW5kWSkpICogKGJhc2VIYWxmIC0gbmVja0hhbGYpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMjU1LCAyNTUsICR7MC4zMiArIE1hdGgubWluKDAuMzUsIHNpbS5zd2lybEVuZXJneSAqIDAuMjUpfSlgO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKGN4LCBsaXFZLCBNYXRoLm1heCg4LCBsaXFIYWxmQXRTdXJmYWNlIC0gNCksIDQuNSArIHNpbS5zd2lybEVuZXJneSAqIDIuMiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGZvciAoY29uc3QgciBvZiBzaW0uc3dpcmxSaXBwbGVzKSB7XG4gICAgICBjb25zdCB0ID0gci5saWZlIC8gci5tYXhMaWZlO1xuICAgICAgY29uc3QgcnggPSAoMC4yICsgdCAqIDAuNzgpICogTWF0aC5tYXgoMTAsIGxpcUhhbGZBdFN1cmZhY2UgLSA0KTtcbiAgICAgIGNvbnN0IHJ5ID0gMiArIHQgKiA1O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyNTUsIDI1NSwgJHsoMSAtIHQpICogMC41NSAqIHIuYW1wbGl0dWRlfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKGN4LCBsaXFZICsgMSwgcngsIHJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBCb3Jvc2lsaWNhdGUgZ2xhc3Mgb3V0ZXIgb3V0bGluZVxuICAgIHRyYWNlRmxhc2tQYXRoKDApO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyNiwgMjQyLCAyNTUsIDAuODIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEZsYXJlZCBmbGFzayBsaXAgYXQgdG9wXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI2LCAyNDIsIDI1NSwgMC45KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIG5lY2tIYWxmIC0gNCwgdG9wWSk7XG4gICAgY3R4LmxpbmVUbyhjeCArIG5lY2tIYWxmICsgNCwgdG9wWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ3J5c3RhbCBnbGFzcyByZWZsZWN0aW9ucyBhbG9uZyBsZWZ0IGFuZCByaWdodCBjb25pY2FsIHdhbGxzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4zNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIG5lY2tIYWxmICsgNCwgbmVja0VuZFkgKyA2KTtcbiAgICBjdHgubGluZVRvKGN4IC0gYmFzZUhhbGYgKyAxNCwgYm90WSAtIDE2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjE2KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCArIG5lY2tIYWxmIC0gNSwgbmVja0VuZFkgKyAxMCk7XG4gICAgY3R4LmxpbmVUbyhjeCArIGJhc2VIYWxmIC0gMTYsIGJvdFkgLSAyMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3VidGxlIHZvbHVtZXRyaWMgZ3JhZHVhdGlvbiBtYXJraW5ncyBvbiBmbGFzayB3YWxsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI2LCAyNDIsIDI1NSwgMC40MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjE7XG4gICAgY29uc3QgbWFya1lzID0gW2JvdFkgLSAoYm90WSAtIG5lY2tFbmRZKSAqIDAuMjUsIGJvdFkgLSAoYm90WSAtIG5lY2tFbmRZKSAqIDAuNSwgYm90WSAtIChib3RZIC0gbmVja0VuZFkpICogMC43Ml07XG4gICAgZm9yIChjb25zdCBteSBvZiBtYXJrWXMpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggKyAxMCwgbXkpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIDIyLCBteSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gR2xhc3MgZHJhZnQgc2hpZWxkIGF1cmEgd2hlbiBwbGF5ZXIgc3RlYWRpZXMgdGhlIGJhbGFuY2VcbiAgICBpZiAoc2ltLnNoaWVsZFRpbWVyID4gMCkge1xuICAgICAgY29uc3Qgc2hpZWxkQWxwaGEgPSBNYXRoLm1pbigwLjQ1LCBzaW0uc2hpZWxkVGltZXIgKiAwLjI1KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDUyLCAyMTEsIDE1MywgJHtzaGllbGRBbHBoYX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA0XSk7XG4gICAgICB0aGlzLnJvdW5kUmVjdChcbiAgICAgICAgY3R4LFxuICAgICAgICBjeCAtIGJhc2VIYWxmIC0gMTYsXG4gICAgICAgIHRvcFkgLSA4LFxuICAgICAgICAoYmFzZUhhbGYgKyAxNikgKiAyLFxuICAgICAgICBib3RZIC0gdG9wWSArIDE0LFxuICAgICAgICAxMFxuICAgICAgKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFsYW5jZVNjYWxlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIEw6IExhYkxheW91dCxcbiAgICBzaW06IFRpdHJhdGlvblNpbXVsYXRpb25cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYiA9IEwuYmFsYW5jZVJlY3Q7XG5cbiAgICAvLyBTdGFpbmxlc3Mgd2VpZ2hpbmcgcGFuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNjQ3NDhiJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGIueCArIGIudyAqIDAuMTIsIGIueSAtIDQsIGIudyAqIDAuNzYsIDYsIDMpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBNYXR0ZSBzbGF0ZSBob3VzaW5nXG4gICAgY29uc3QgYm9keUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoYi54LCBiLnksIGIueCwgYi55ICsgYi5oKTtcbiAgICBib2R5R3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxZTI5M2InKTtcbiAgICBib2R5R3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwZjE3MmEnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYm9keUdyYWQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc2ltLmRyYWZ0QWN0aXZlICYmIHNpbS5zaGllbGRUaW1lciA8PSAwID8gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjgpJyA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYi54LCBiLnkgKyAyLCBiLncsIGIuaCAtIDIsIDgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRGlnaXRhbCBMQ0Qgc2NyZWVuXG4gICAgY29uc3QgbGNkUGFkID0gODtcbiAgICBjb25zdCBsY2RIID0gTWF0aC5tYXgoMjIsIGIuaCAtIDE2KTtcbiAgICBjb25zdCBsY2RXID0gYi53IC0gbGNkUGFkICogMjtcbiAgICBjb25zdCBsY2RYID0gYi54ICsgbGNkUGFkO1xuICAgIGNvbnN0IGxjZFkgPSBiLnkgKyAoYi5oIC0gbGNkSCkgLyAyICsgMTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA3MTMxZSc7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBsY2RYLCBsY2RZLCBsY2RXLCBsY2RILCA0KTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3RhYmlsaXR5IHN0YXR1cyBkb3QgKyB0ZXh0XG4gICAgY29uc3QgaXNVbnN0YWJsZSA9IHNpbS5kcmFmdEFjdGl2ZSAmJiBzaW0uc2hpZWxkVGltZXIgPD0gMDtcbiAgICBjb25zdCBpc1NoaWVsZGVkID0gc2ltLnNoaWVsZFRpbWVyID4gMDtcbiAgICBjb25zdCBzdGF0dXNDb2xvciA9IGlzVW5zdGFibGUgPyAnI2ZiYmYyNCcgOiBpc1NoaWVsZGVkID8gJyMzNGQzOTknIDogJyMzOGJkZjgnO1xuICAgIGNvbnN0IHN0YXR1c0xhYmVsID0gaXNVbnN0YWJsZSA/ICdEUkFGVCcgOiBpc1NoaWVsZGVkID8gJ1NISUVMRCcgOiAnU1RBQkxFJztcblxuICAgIGN0eC5maWxsU3R5bGUgPSBzdGF0dXNDb2xvcjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhsY2RYICsgMTAsIGxjZFkgKyBsY2RIIC8gMiwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5mb250ID0gJzcwMCA5cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHN0YXR1c0xhYmVsLCBsY2RYICsgMTYsIGxjZFkgKyBsY2RIIC8gMiArIDAuNSk7XG5cbiAgICAvLyBMaXZlIG1hc3MgcmVhZG91dFxuICAgIGN0eC5maWxsU3R5bGUgPSBpc1Vuc3RhYmxlID8gJyNmZGU2OGEnIDogJyNlMGYyZmUnO1xuICAgIGNvbnN0IG1hc3NGb250U2l6ZSA9IGIudyA8IDE5MCA/IDExIDogTC5pc1BvcnRyYWl0ID8gMTIgOiAxNDtcbiAgICBjdHguZm9udCA9IGA3MDAgJHttYXNzRm9udFNpemV9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KGAke3NpbS5iYWxhbmNlRGlzcGxheUdyYW1zLnRvRml4ZWQoMil9IGdgLCBsY2RYICsgbGNkVyAtIDgsIGxjZFkgKyBsY2RIIC8gMiArIDAuNSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEcmFmdFN0cmVha3MoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgTDogTGFiTGF5b3V0LFxuICAgIHNpbTogVGl0cmF0aW9uU2ltdWxhdGlvblxuICApOiB2b2lkIHtcbiAgICBpZiAoc2ltLmRyYWZ0U3RyZWFrcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3Qgc3Qgb2Ygc2ltLmRyYWZ0U3RyZWFrcykge1xuICAgICAgY29uc3QgeDAgPSBzdC54ICogTC53aWR0aDtcbiAgICAgIGNvbnN0IHkwID0gc3QueSAqIEwuaGVpZ2h0O1xuICAgICAgY29uc3QgbGVuID0gc3QubGVuZ3RoICogTC53aWR0aDtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoeDAsIHkwLCB4MCArIGxlbiwgeTApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTg2LCAyMzAsIDI1MywgMCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgYHJnYmEoMTg2LCAyMzAsIDI1MywgJHtzdC5hbHBoYX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxODYsIDIzMCwgMjUzLCAwKScpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgwLCB5MCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4MCArIGxlbiAqIDAuNSwgeTAgLSA4LCB4MCArIGxlbiwgeTAgKyAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BoUGxvdHRlcihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBMOiBMYWJMYXlvdXQsXG4gICAgc2ltOiBUaXRyYXRpb25TaW11bGF0aW9uXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSBMLnBsb3R0ZXJSZWN0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBwLncgPCAyNDAgfHwgcC5oIDwgMjIwO1xuXG4gICAgLy8gRnJvc3RlZCBnbGFzcyBpbnN0cnVtZW50IGZyYW1lXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEwLCAxOCwgMzAsIDAuODQpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE5NywgMjU1LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHAueCwgcC55LCBwLncsIHAuaCwgMTIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSGVhZGVyIHRlbGVtZXRyeSBiYXIgaW5zaWRlIHBsb3R0ZXJcbiAgICBjb25zdCBoZWFkZXJIID0gY29tcGFjdCA/IDM4IDogNDg7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyOSwgNDYsIDAuNzUpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHAueCArIDEsIHAueSArIDEsIHAudyAtIDIsIGhlYWRlckgsIDExKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gTGl2ZSBwSCAmIFZvbHVtZSByZWFkb3V0c1xuICAgIGNvbnN0IGluZCA9IHNpbS5nZXRJbmRpY2F0b3IoKTtcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDExfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC5maWxsVGV4dCgnTElWRSBwSCBDVVJWRScsIHAueCArIDEyLCBwLnkgKyAoY29tcGFjdCA/IDEyIDogMTUpKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEyIDogMTZ9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxUZXh0KGBwSCAke3NpbS5jdXJyZW50UGgudG9GaXhlZCgyKX1gLCBwLnggKyAxMiwgcC55ICsgKGNvbXBhY3QgPyAyNyA6IDMzKSk7XG5cbiAgICAvLyBSaWdodC1hbGlnbmVkIGluZGljYXRvciBjb2xvciBiYWRnZVxuICAgIGNvbnN0IGJhZGdlQ29sb3IgPVxuICAgICAgaW5kLnN0YXRlID09PSAnb3ZlcnNob3QnXG4gICAgICAgID8gJyNmNDNmNWUnXG4gICAgICAgIDogaW5kLnN0YXRlID09PSAnZW5kcG9pbnQnXG4gICAgICAgICAgPyAnI2Y5YThkNCdcbiAgICAgICAgICA6IGluZC5zdGF0ZSA9PT0gJ2ZhaW50J1xuICAgICAgICAgICAgPyAnI2ZiY2ZlOCdcbiAgICAgICAgICAgIDogJyNjYmQ1ZTEnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiYWRnZUNvbG9yO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyA5IDogMTF9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY29uc3Qgc2hvcnRMYWJlbCA9IGNvbXBhY3RcbiAgICAgID8gaW5kLnN0YXRlID09PSAnb3ZlcnNob3QnXG4gICAgICAgID8gJ01BR0VOVEEhJ1xuICAgICAgICA6IGluZC5zdGF0ZSA9PT0gJ2VuZHBvaW50J1xuICAgICAgICAgID8gJ1BBTEUgUElOSydcbiAgICAgICAgICA6IGluZC5zdGF0ZSA9PT0gJ2ZhaW50J1xuICAgICAgICAgICAgPyAnRkFJTlQgUElOSydcbiAgICAgICAgICAgIDogJ0NMRUFSJ1xuICAgICAgOiBpbmQubGFiZWw7XG4gICAgY3R4LmZpbGxUZXh0KHNob3J0TGFiZWwsIHAueCArIHAudyAtIDEyLCBwLnkgKyAoY29tcGFjdCA/IDI3IDogMzMpKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2NiZDVlMSc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEwIDogMTF9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxUZXh0KGBWYiAke3NpbS52b2x1bWVBZGRlZE1sLnRvRml4ZWQoMil9IG1MYCwgcC54ICsgcC53IC0gMTIsIHAueSArIChjb21wYWN0ID8gMTIgOiAxNSkpO1xuXG4gICAgLy8gUGxvdCBhcmVhIGJvdW5kc1xuICAgIGNvbnN0IHBhZEwgPSBjb21wYWN0ID8gMzAgOiA0MjtcbiAgICBjb25zdCBwYWRSID0gMTQ7XG4gICAgY29uc3QgcGFkVCA9IGhlYWRlckggKyAxNDtcbiAgICBjb25zdCBwYWRCID0gY29tcGFjdCA/IDI2IDogMzQ7XG4gICAgY29uc3QgZ3ggPSBwLnggKyBwYWRMO1xuICAgIGNvbnN0IGd5ID0gcC55ICsgcGFkVDtcbiAgICBjb25zdCBndyA9IHAudyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IGdoID0gcC5oIC0gcGFkVCAtIHBhZEI7XG5cbiAgICBpZiAoZ3cgPCA0MCB8fCBnaCA8IDQwKSByZXR1cm47XG5cbiAgICBjb25zdCBtYXhYID0gTWF0aC5tYXgoNDAsIE1hdGguY2VpbCgoc2ltLnZvbHVtZUFkZGVkTWwgKyA1KSAvIDEwKSAqIDEwKTtcbiAgICBjb25zdCB0b1ggPSAodk1sOiBudW1iZXIpID0+IGd4ICsgKE1hdGgubWluKG1heFgsIHZNbCkgLyBtYXhYKSAqIGd3O1xuICAgIGNvbnN0IHRvWSA9IChwaDogbnVtYmVyKSA9PiBneSArICgxIC0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTQsIHBoKSkgLyAxNCkgKiBnaDtcblxuICAgIC8vIFBoZW5vbHBodGhhbGVpbiBwYWxlLXBpbmsgdHJhbnNpdGlvbiBiYW5kIChwSCA4LjIgXHUyMDEzIDEwLjApXG4gICAgY29uc3QgeTEwID0gdG9ZKDEwLjApO1xuICAgIGNvbnN0IHk4MiA9IHRvWSg4LjIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDksIDE2OCwgMjEyLCAwLjE0KSc7XG4gICAgY3R4LmZpbGxSZWN0KGd4LCB5MTAsIGd3LCB5ODIgLSB5MTApO1xuXG4gICAgLy8gRGFzaGVkIGVxdWl2YWxlbmNlIHJlZmVyZW5jZSBsaW5lIGF0IHBIIDguMlxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0OSwgMTY4LCAyMTIsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhneCwgeTgyKTtcbiAgICBjdHgubGluZVRvKGd4ICsgZ3csIHk4Mik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICBpZiAoIWNvbXBhY3QpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDksIDE2OCwgMjEyLCAwLjc4KSc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHguZmlsbFRleHQoJ1BoZW5vbHBodGhhbGVpbiA4LjInLCBneCArIGd3IC0gNCwgeTgyIC0gNik7XG4gICAgfVxuXG4gICAgLy8gR3JpZGxpbmVzIChwSCAwLi4xNCBldmVyeSAyKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTk3LCAyNTUsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguZm9udCA9ICc0MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBmb3IgKGxldCBwaCA9IDA7IHBoIDw9IDE0OyBwaCArPSAyKSB7XG4gICAgICBjb25zdCB5ID0gdG9ZKHBoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZ3gsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhneCArIGd3LCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGlmICghY29tcGFjdCB8fCBwaCAlIDQgPT09IDAgfHwgcGggPT09IDE0KSB7XG4gICAgICAgIGN0eC5maWxsVGV4dChgJHtwaH1gLCBneCAtIDYsIHkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFZlcnRpY2FsIGdyaWRsaW5lcyAobUwpXG4gICAgY29uc3QgeFN0ZXAgPSBtYXhYIDw9IDQwID8gMTAgOiAxNTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGZvciAobGV0IHYgPSAwOyB2IDw9IG1heFg7IHYgKz0geFN0ZXApIHtcbiAgICAgIGNvbnN0IHggPSB0b1godik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8oeCwgZ3kgKyBnaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFRleHQoYCR7dn1gLCB4LCBneSArIGdoICsgNSk7XG4gICAgfVxuXG4gICAgLy8gQXhpcyBib3JkZXJcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE5NywgMjU1LCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguc3Ryb2tlUmVjdChneCwgZ3ksIGd3LCBnaCk7XG5cbiAgICBpZiAoIWNvbXBhY3QpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Yic7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnTmFPSCBBZGRlZCAobUwpJywgZ3ggKyBndyAvIDIsIGd5ICsgZ2ggKyAxOCk7XG4gICAgfVxuXG4gICAgLy8gUGxvdHRlZCBsaXZlIFMtc2hhcGVkIHRpdHJhdGlvbiBjdXJ2ZVxuICAgIGlmIChzaW0ucGhIaXN0b3J5Lmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGN1cnZlR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBneSArIGdoLCAwLCBneSk7XG4gICAgICBjdXJ2ZUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMzhiZGY4Jyk7XG4gICAgICBjdXJ2ZUdyYWQuYWRkQ29sb3JTdG9wKDAuNTgsICcjZjlhOGQ0Jyk7XG4gICAgICBjdXJ2ZUdyYWQuYWRkQ29sb3JTdG9wKDAuOCwgJyNlMTFkNzQnKTtcbiAgICAgIGN1cnZlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNiZTEyM2MnKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY3VydmVHcmFkO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNpbS5waEhpc3RvcnkubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgcHQgPSBzaW0ucGhIaXN0b3J5W2ldO1xuICAgICAgICBjb25zdCBweCA9IHRvWChwdC52TWwpO1xuICAgICAgICBjb25zdCBweSA9IHRvWShwdC5waCk7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgLy8gQ29ubmVjdCB0byBleGFjdCBjdXJyZW50IHBvaW50XG4gICAgICBjb25zdCBjdXJYID0gdG9YKHNpbS52b2x1bWVBZGRlZE1sKTtcbiAgICAgIGNvbnN0IGN1clkgPSB0b1koc2ltLmN1cnJlbnRQaCk7XG4gICAgICBjdHgubGluZVRvKGN1clgsIGN1clkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBDdXJyZW50IGdsb3dpbmcgZG90XG4gICAgICBjb25zdCBkb3RDb2xvciA9XG4gICAgICAgIGluZC5zdGF0ZSA9PT0gJ292ZXJzaG90JyA/ICcjZmI3MTg1JyA6IGluZC5zdGF0ZSA9PT0gJ2VuZHBvaW50JyA/ICcjZmJjZmU4JyA6ICcjN2RkM2ZjJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBkb3RDb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3VyWCwgY3VyWSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjdXJYLCBjdXJZLCA2LjUgKyBNYXRoLnNpbihzaW0uZWxhcHNlZCAqIDYpICogMS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3BhcmtsZXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgTDogTGFiTGF5b3V0LFxuICAgIHNpbTogVGl0cmF0aW9uU2ltdWxhdGlvblxuICApOiB2b2lkIHtcbiAgICBpZiAoc2ltLnNwYXJrbGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IG9yaWdpblggPSBMLmxhYkNlbnRlclg7XG4gICAgY29uc3Qgb3JpZ2luWSA9IChMLmZsYXNrVG9wWSArIEwuZmxhc2tCb3R0b21ZKSAqIDAuNTI7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgcyBvZiBzaW0uc3BhcmtsZXMpIHtcbiAgICAgIGlmIChzLmxpZmUgPCAwKSBjb250aW51ZTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHMuYWxwaGE7XG4gICAgICBjb25zdCBweCA9IG9yaWdpblggKyBzLng7XG4gICAgICBjb25zdCBweSA9IG9yaWdpblkgKyBzLnk7XG5cbiAgICAgIGlmIChzLmtpbmQgPT09ICdyaW5nJykge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBzLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIGlmIChzLmtpbmQgPT09ICdzdGFyJykge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHgudHJhbnNsYXRlKHB4LCBweSk7XG4gICAgICAgIGN0eC5yb3RhdGUocy5yb3RhdGlvbik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGNvbnN0IHJPdXRlciA9IHMuc2l6ZTtcbiAgICAgICAgY29uc3QgcklubmVyID0gcy5zaXplICogMC4zMjtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgICBjb25zdCByID0gaSAlIDIgPT09IDAgPyByT3V0ZXIgOiBySW5uZXI7XG4gICAgICAgICAgY29uc3QgYSA9IChNYXRoLlBJICogaSkgLyA0O1xuICAgICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKE1hdGguY29zKGEpICogciwgTWF0aC5zaW4oYSkgKiByKTtcbiAgICAgICAgICBlbHNlIGN0eC5saW5lVG8oTWF0aC5jb3MoYSkgKiByLCBNYXRoLnNpbihhKSAqIHIpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBzLnNpemUgKiAwLjQ1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWluKHIsIHcgLyAyLCBoIC8gMik7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHJhZGl1cywgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHJhZGl1cywgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcmFkaXVzKTtcbiAgICBjdHgubGluZVRvKHggKyB3LCB5ICsgaCAtIHJhZGl1cyk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHJhZGl1cywgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHJhZGl1cywgeSArIGgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHkgKyBoLCB4LCB5ICsgaCAtIHJhZGl1cyk7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcmFkaXVzKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgcmFkaXVzLCB5KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgRFJPUF9WT0xVTUVfTUwsXG4gIE1BWF9CVVJFVFRFX01MLFxuICBidWlsZE1vbGFyaXR5Q2hvaWNlcyxcbiAgY29tcHV0ZUluZGljYXRvckNvbG9yLFxuICBjb21wdXRlUGgsXG4gIGV2YWx1YXRlU2hpcG1lbnQsXG4gIGdldFNoaXBtZW50LFxufSBmcm9tICcuL2NoZW1pc3RyeSc7XG5pbXBvcnQgdHlwZSB7XG4gIERyYWZ0U3RyZWFrLFxuICBGYWxsaW5nRHJvcCxcbiAgR2FtZVNjcmVlbixcbiAgTW9sYXJpdHlDaG9pY2UsXG4gIFBoUG9pbnQsXG4gIFBpbmtQbHVtZSxcbiAgU2hpcG1lbnRDb25maWcsXG4gIFNoaXBtZW50UmVzdWx0LFxuICBTcGFya2xlUGFydGljbGUsXG4gIFN3aXJsUmlwcGxlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW11bGF0aW9uQ2FsbGJhY2tzIHtcbiAgb25TY3JlZW5DaGFuZ2U/OiAoc2NyZWVuOiBHYW1lU2NyZWVuKSA9PiB2b2lkO1xuICBvblJlc3VsdFJlYWR5PzogKHJlc3VsdDogU2hpcG1lbnRSZXN1bHQpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBUaXRyYXRpb25TaW11bGF0aW9uIHtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzaGlwbWVudEluZGV4ID0gMDtcbiAgcHVibGljIHNoaXBtZW50OiBTaGlwbWVudENvbmZpZyA9IGdldFNoaXBtZW50KDApO1xuXG4gIC8vIFRpdHJhdGlvbiBzdGF0ZVxuICBwdWJsaWMgdm9sdW1lQWRkZWRNbCA9IDA7XG4gIHB1YmxpYyBwZW5kaW5nRHJvcE1sID0gMDtcbiAgcHVibGljIGN1cnJlbnRQaCA9IDEuMDtcbiAgcHVibGljIHBoSGlzdG9yeTogUGhQb2ludFtdID0gW107XG5cbiAgLy8gVmFsdmUgc3RhdGUgKDAgPSBjbG9zZWQsIDAuMzUgPSBzbG93IGRyaXAsIDEuMCA9IGZhc3Qgc3RyZWFtKVxuICBwdWJsaWMgdmFsdmVUYXJnZXQgPSAwO1xuICBwdWJsaWMgdmFsdmVPcGVuID0gMDtcbiAgcHJpdmF0ZSBzdHJlYW1BY2N1bU1sID0gMDtcbiAgcHJpdmF0ZSBkcmlwVGltZXIgPSAwO1xuXG4gIC8vIFZpc3VhbCBkeW5hbWljc1xuICBwdWJsaWMgZWxhcHNlZCA9IDA7XG4gIHB1YmxpYyBzd2lybEVuZXJneSA9IDA7XG4gIHB1YmxpYyBzd2lybEFuZ2xlID0gMDtcbiAgcHVibGljIHRyYW5zaWVudFBpbmsgPSAwO1xuICBwdWJsaWMgdGlwR2xvdyA9IDA7XG4gIHB1YmxpYyB0aXBQdWxzZVBoYXNlID0gMDtcbiAgcHVibGljIGZhbGxpbmdEcm9wczogRmFsbGluZ0Ryb3BbXSA9IFtdO1xuICBwdWJsaWMgcGlua1BsdW1lczogUGlua1BsdW1lW10gPSBbXTtcbiAgcHVibGljIHN3aXJsUmlwcGxlczogU3dpcmxSaXBwbGVbXSA9IFtdO1xuICBwdWJsaWMgc3BhcmtsZXM6IFNwYXJrbGVQYXJ0aWNsZVtdID0gW107XG4gIHB1YmxpYyBkcmFmdFN0cmVha3M6IERyYWZ0U3RyZWFrW10gPSBbXTtcblxuICAvLyBTdHJheSBsYWIgZHJhZnRzICYgYW5hbHl0aWNhbCBiYWxhbmNlXG4gIHB1YmxpYyBkcmFmdEFjdGl2ZSA9IGZhbHNlO1xuICBwdWJsaWMgZHJhZnRTdHJlbmd0aCA9IDA7XG4gIHB1YmxpYyBkcmFmdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBuZXh0RHJhZnRJbiA9IDYuNTtcbiAgcHVibGljIHNoaWVsZFRpbWVyID0gMDtcbiAgcHVibGljIGJhbGFuY2VCYXNlR3JhbXMgPSA5OC40OyAvLyBFbXB0eSBmbGFzayB0YXJlICsgYWNpZCBtYXNzXG4gIHB1YmxpYyBiYWxhbmNlRGlzcGxheUdyYW1zID0gMTIzLjQ7XG4gIHB1YmxpYyBiYWxhbmNlV29iYmxlID0gMDtcblxuICAvLyBBdWRpbyBjdWUgZ3VhcmRzXG4gIHByaXZhdGUgZXF1aXZDaGltZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBvdmVyc2hvb3RTb3VuZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdGl0bGVEZW1vVGltZXIgPSAwO1xuXG4gIC8vIFNjb3JlICYgcHJvZ3Jlc3Npb25cbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIHRvdGFsU3RhcnMgPSAwO1xuICBwdWJsaWMgbGFzdFJlc3VsdDogU2hpcG1lbnRSZXN1bHQgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIG1vbGFyaXR5Q2hvaWNlczogTW9sYXJpdHlDaG9pY2VbXSA9IFtdO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBhdWRpbzogTGFiQXVkaW87XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTaW11bGF0aW9uQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGF1ZGlvOiBMYWJBdWRpbywgY2FsbGJhY2tzOiBTaW11bGF0aW9uQ2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5sb2FkU2hpcG1lbnQoMCwgZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIGxvYWRTaGlwbWVudChpbmRleDogbnVtYmVyLCBzd2l0Y2hUb1BsYXlpbmcgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5zaGlwbWVudEluZGV4ID0gTWF0aC5tYXgoMCwgaW5kZXgpO1xuICAgIHRoaXMuc2hpcG1lbnQgPSBnZXRTaGlwbWVudCh0aGlzLnNoaXBtZW50SW5kZXgpO1xuICAgIHRoaXMudm9sdW1lQWRkZWRNbCA9IDA7XG4gICAgdGhpcy5wZW5kaW5nRHJvcE1sID0gMDtcbiAgICB0aGlzLmN1cnJlbnRQaCA9IGNvbXB1dGVQaCh0aGlzLnNoaXBtZW50LCAwKTtcbiAgICB0aGlzLnBoSGlzdG9yeSA9IFt7IHZNbDogMCwgcGg6IHRoaXMuY3VycmVudFBoIH1dO1xuICAgIHRoaXMudmFsdmVUYXJnZXQgPSAwO1xuICAgIHRoaXMudmFsdmVPcGVuID0gMDtcbiAgICB0aGlzLnN0cmVhbUFjY3VtTWwgPSAwO1xuICAgIHRoaXMuZHJpcFRpbWVyID0gMDtcbiAgICB0aGlzLnN3aXJsRW5lcmd5ID0gMC4yNTtcbiAgICB0aGlzLnRyYW5zaWVudFBpbmsgPSAwO1xuICAgIHRoaXMudGlwR2xvdyA9IDA7XG4gICAgdGhpcy5mYWxsaW5nRHJvcHMgPSBbXTtcbiAgICB0aGlzLnBpbmtQbHVtZXMgPSBbXTtcbiAgICB0aGlzLnN3aXJsUmlwcGxlcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLmRyYWZ0U3RyZWFrcyA9IFtdO1xuICAgIHRoaXMuZHJhZnRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWZ0U3RyZW5ndGggPSAwO1xuICAgIHRoaXMuZHJhZnRUaW1lciA9IDA7XG4gICAgdGhpcy5zaGllbGRUaW1lciA9IDA7XG4gICAgdGhpcy5uZXh0RHJhZnRJbiA9IHRoaXMuc2hpcG1lbnQuZHJhZnRGcmVxdWVuY3kgPiAwID8gNS41ICsgKDEgLSBNYXRoLm1pbigxLCB0aGlzLnNoaXBtZW50LmRyYWZ0RnJlcXVlbmN5KSkgKiA1IDogOTk5O1xuICAgIHRoaXMuYmFsYW5jZUJhc2VHcmFtcyA9IDk4LjQgKyB0aGlzLnNoaXBtZW50LmFjaWRWb2x1bWVNbCAqIDEuMDA1O1xuICAgIHRoaXMuYmFsYW5jZURpc3BsYXlHcmFtcyA9IHRoaXMuYmFsYW5jZUJhc2VHcmFtcztcbiAgICB0aGlzLmJhbGFuY2VXb2JibGUgPSAwO1xuICAgIHRoaXMuZXF1aXZDaGltZWQgPSBmYWxzZTtcbiAgICB0aGlzLm92ZXJzaG9vdFNvdW5kZWQgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RSZXN1bHQgPSBudWxsO1xuICAgIHRoaXMubW9sYXJpdHlDaG9pY2VzID0gW107XG5cbiAgICBpZiAoc3dpdGNoVG9QbGF5aW5nKSB7XG4gICAgICB0aGlzLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW4obmV4dDogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gbmV4dDtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNjcmVlbkNoYW5nZT8uKG5leHQpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TGFiKHNoaXBtZW50SWR4ID0gMCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNjUpO1xuICAgIHRoaXMubG9hZFNoaXBtZW50KHNoaXBtZW50SWR4LCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRWYWx2ZVRhcmdldCh0YXJnZXQ6IG51bWJlciwgcGxheVNmeCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRhcmdldCkpO1xuICAgIGlmIChwbGF5U2Z4ICYmIE1hdGguYWJzKGNsYW1wZWQgLSB0aGlzLnZhbHZlVGFyZ2V0KSA+IDAuMTIpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3RvcGNvY2snLCAwLjU1LCAwLjkyICsgY2xhbXBlZCAqIDAuMjIpO1xuICAgIH1cbiAgICB0aGlzLnZhbHZlVGFyZ2V0ID0gY2xhbXBlZDtcbiAgfVxuXG4gIHB1YmxpYyBhZGRTaW5nbGVEcm9wKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMudm9sdW1lQWRkZWRNbCArIHRoaXMucGVuZGluZ0Ryb3BNbCA+PSBNQVhfQlVSRVRURV9NTCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc3RvcGNvY2snLCAwLjM1LCAxLjE1KTtcbiAgICB0aGlzLnNwYXduVmlzdWFsRHJvcChEUk9QX1ZPTFVNRV9NTCk7XG4gIH1cblxuICBwdWJsaWMgc3dpcmxBbmRTdGVhZHkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnN3aXJsRW5lcmd5ID0gTWF0aC5taW4oMS4zNSwgdGhpcy5zd2lybEVuZXJneSArIDAuODUpO1xuICAgIHRoaXMuc2hpZWxkVGltZXIgPSA0LjI7XG4gICAgdGhpcy5zd2lybFJpcHBsZXMucHVzaCh7XG4gICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgYW1wbGl0dWRlOiAxLjAsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS4yLFxuICAgIH0pO1xuICAgIC8vIFN3aXJsaW5nIHJhcGlkbHkgZGlzc29sdmVzIHRyYW5zaWVudCBwcmUtZXF1aXZhbGVuY2UgcGluayBwbHVtZXNcbiAgICB0aGlzLnRyYW5zaWVudFBpbmsgKj0gMC40NTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5waW5rUGx1bWVzKSB7XG4gICAgICBwLmxpZmUgKz0gKHAubWF4TGlmZSAtIHAubGlmZSkgKiAwLjQ1O1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N3aXJsJywgMC42NSk7XG4gIH1cblxuICBwdWJsaWMgbG9ja0VuZHBvaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy52YWx2ZVRhcmdldCA9IDA7XG4gICAgdGhpcy52YWx2ZU9wZW4gPSAwO1xuICAgIC8vIFNldHRsZSBhbnkgaW4tZmxpZ2h0IGRyb3BsZXRzIGltbWVkaWF0ZWx5IHNvIHRoZSBsb2NrZWQgcmVhZGluZyBpcyBleGFjdFxuICAgIGlmICh0aGlzLmZhbGxpbmdEcm9wcy5sZW5ndGggPiAwKSB7XG4gICAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5mYWxsaW5nRHJvcHMpIHtcbiAgICAgICAgdGhpcy5hcHBseVZvbHVtZURlbHRhKGQudm9sdW1lTWwsIGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZmFsbGluZ0Ryb3BzID0gW107XG4gICAgICB0aGlzLnBlbmRpbmdEcm9wTWwgPSAwO1xuICAgIH1cbiAgICB0aGlzLm1vbGFyaXR5Q2hvaWNlcyA9IGJ1aWxkTW9sYXJpdHlDaG9pY2VzKHRoaXMuc2hpcG1lbnQsIHRoaXMudm9sdW1lQWRkZWRNbCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNyk7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ2FuYWx5emUnKTtcbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXRNb2xhcml0eUNob2ljZShjaG9pY2U6IE1vbGFyaXR5Q2hvaWNlKTogU2hpcG1lbnRSZXN1bHQge1xuICAgIGNvbnN0IHJlc3VsdCA9IGV2YWx1YXRlU2hpcG1lbnQoXG4gICAgICB0aGlzLnNoaXBtZW50LFxuICAgICAgdGhpcy52b2x1bWVBZGRlZE1sLFxuICAgICAgY2hvaWNlLnZhbHVlLFxuICAgICAgY2hvaWNlLmlzQ29ycmVjdFxuICAgICk7XG4gICAgdGhpcy5sYXN0UmVzdWx0ID0gcmVzdWx0O1xuICAgIHRoaXMuc2NvcmUgKz0gcmVzdWx0LnBvaW50c0Vhcm5lZDtcbiAgICB0aGlzLnNldFNjcmVlbigncmVzdWx0Jyk7XG5cbiAgICBpZiAocmVzdWx0LnN0YXJzID09PSAzKSB7XG4gICAgICB0aGlzLnNwYXduVGhyZWVTdGFyQnVyc3QoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3BhcmtsZV8zc3RhcicsIDAuODUpO1xuICAgIH0gZWxzZSBpZiAocmVzdWx0Lm92ZXJzaG90TWFnZW50YSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdvdmVyc2hvb3QnLCAwLjcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2VxdWl2X2NoaW1lJywgMC43KTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3VsdFJlYWR5Py4ocmVzdWx0KTtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHVibGljIGdldFByb3hpbWl0eTAxKCk6IG51bWJlciB7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKHRoaXMuc2hpcG1lbnQuZXF1aXZhbGVuY2VNbCAtIHRoaXMudm9sdW1lQWRkZWRNbCk7XG4gICAgaWYgKHRoaXMudm9sdW1lQWRkZWRNbCA+IHRoaXMuc2hpcG1lbnQuZXF1aXZhbGVuY2VNbCArIDAuMjUpIHtcbiAgICAgIHJldHVybiAwO1xuICAgIH1cbiAgICByZXR1cm4gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIGRpc3QgLyAzLjIpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRJbmRpY2F0b3IoKSB7XG4gICAgcmV0dXJuIGNvbXB1dGVJbmRpY2F0b3JDb2xvcihcbiAgICAgIHRoaXMuc2hpcG1lbnQsXG4gICAgICB0aGlzLnZvbHVtZUFkZGVkTWwsXG4gICAgICB0aGlzLmN1cnJlbnRQaCxcbiAgICAgIHRoaXMudHJhbnNpZW50UGlua1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduVmlzdWFsRHJvcCh2b2x1bWVNbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wZW5kaW5nRHJvcE1sICs9IHZvbHVtZU1sO1xuICAgIGNvbnN0IGRyYWZ0UHVzaCA9IHRoaXMuZHJhZnRBY3RpdmUgJiYgdGhpcy5zaGllbGRUaW1lciA8PSAwID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yNSA6IDA7XG4gICAgdGhpcy5mYWxsaW5nRHJvcHMucHVzaCh7XG4gICAgICB4OiAwLFxuICAgICAgeTogMCwgLy8gbm9ybWFsaXplZCAwID0gYnVyZXR0ZSB0aXAsIDEgPSBsaXF1aWQgc3VyZmFjZVxuICAgICAgdnk6IDIuMixcbiAgICAgIHJhZGl1czogMy40ICsgTWF0aC5taW4oMS42LCB2b2x1bWVNbCAqIDEyKSxcbiAgICAgIHZvbHVtZU1sLFxuICAgICAgd29iYmxlWDogZHJhZnRQdXNoLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVZvbHVtZURlbHRhKGRlbHRhTWw6IG51bWJlciwgYWxsb3dBdWRpbyA9IHRydWUpOiB2b2lkIHtcbiAgICBpZiAoZGVsdGFNbCA8PSAwKSByZXR1cm47XG4gICAgdGhpcy52b2x1bWVBZGRlZE1sID0gTWF0aC5taW4oTUFYX0JVUkVUVEVfTUwsIHRoaXMudm9sdW1lQWRkZWRNbCArIGRlbHRhTWwpO1xuICAgIHRoaXMuY3VycmVudFBoID0gY29tcHV0ZVBoKHRoaXMuc2hpcG1lbnQsIHRoaXMudm9sdW1lQWRkZWRNbCk7XG5cbiAgICBjb25zdCBsYXN0UHQgPSB0aGlzLnBoSGlzdG9yeVt0aGlzLnBoSGlzdG9yeS5sZW5ndGggLSAxXTtcbiAgICBpZiAoXG4gICAgICAhbGFzdFB0IHx8XG4gICAgICB0aGlzLnZvbHVtZUFkZGVkTWwgLSBsYXN0UHQudk1sID49IDAuMDQ1IHx8XG4gICAgICBNYXRoLmFicyh0aGlzLmN1cnJlbnRQaCAtIGxhc3RQdC5waCkgPj0gMC4xMlxuICAgICkge1xuICAgICAgdGhpcy5waEhpc3RvcnkucHVzaCh7IHZNbDogdGhpcy52b2x1bWVBZGRlZE1sLCBwaDogdGhpcy5jdXJyZW50UGggfSk7XG4gICAgfVxuXG4gICAgLy8gU3dpcmwgcmlwcGxlICYgdHJhbnNpZW50IHBpbmsgcGx1bWUgbmVhciBlcXVpdmFsZW5jZVxuICAgIHRoaXMuc3dpcmxFbmVyZ3kgPSBNYXRoLm1pbigxLjIsIHRoaXMuc3dpcmxFbmVyZ3kgKyAwLjEyKTtcbiAgICBpZiAodGhpcy5zd2lybFJpcHBsZXMubGVuZ3RoIDwgNikge1xuICAgICAgdGhpcy5zd2lybFJpcHBsZXMucHVzaCh7XG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGFtcGxpdHVkZTogMC40NSArIE1hdGgubWluKDAuNDUsIGRlbHRhTWwgKiA1KSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43NSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGRpc3RCZWZvcmVFcSA9IHRoaXMuc2hpcG1lbnQuZXF1aXZhbGVuY2VNbCAtIHRoaXMudm9sdW1lQWRkZWRNbDtcbiAgICBpZiAoZGlzdEJlZm9yZUVxID4gMCAmJiBkaXN0QmVmb3JlRXEgPCAzLjYpIHtcbiAgICAgIGNvbnN0IGNsb3NlbmVzcyA9IDEgLSBkaXN0QmVmb3JlRXEgLyAzLjY7IC8vIDAuLjFcbiAgICAgIHRoaXMudHJhbnNpZW50UGluayA9IE1hdGgubWluKDAuODUsIHRoaXMudHJhbnNpZW50UGluayArIDAuMTYgKyBjbG9zZW5lc3MgKiAwLjM1KTtcbiAgICAgIGlmICh0aGlzLnBpbmtQbHVtZXMubGVuZ3RoIDwgMTQpIHtcbiAgICAgICAgdGhpcy5waW5rUGx1bWVzLnB1c2goe1xuICAgICAgICAgIHg6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMzIsXG4gICAgICAgICAgeTogMC4xMiArIE1hdGgucmFuZG9tKCkgKiAwLjIyLFxuICAgICAgICAgIHJhZGl1czogMC4xNiArIGNsb3NlbmVzcyAqIDAuMjgsXG4gICAgICAgICAgYWxwaGE6IDAuMzUgKyBjbG9zZW5lc3MgKiAwLjQ1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC41NSArIGNsb3NlbmVzcyAqIDEuNDUsXG4gICAgICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZHJvcHNQYXN0ID0gKHRoaXMudm9sdW1lQWRkZWRNbCAtIHRoaXMuc2hpcG1lbnQuZXF1aXZhbGVuY2VNbCkgLyBEUk9QX1ZPTFVNRV9NTDtcbiAgICBpZiAoYWxsb3dBdWRpbykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RHJvcCh0aGlzLmdldFByb3hpbWl0eTAxKCkpO1xuICAgICAgaWYgKCF0aGlzLmVxdWl2Q2hpbWVkICYmIGRyb3BzUGFzdCA+PSAtMS4xICYmIGRyb3BzUGFzdCA8PSAxLjYpIHtcbiAgICAgICAgdGhpcy5lcXVpdkNoaW1lZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXF1aXZfY2hpbWUnLCAwLjYpO1xuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLm92ZXJzaG9vdFNvdW5kZWQgJiYgZHJvcHNQYXN0ID49IDEuODUpIHtcbiAgICAgICAgdGhpcy5vdmVyc2hvb3RTb3VuZGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdvdmVyc2hvb3QnLCAwLjY1KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3Bhd25UaHJlZVN0YXJCdXJzdCgpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvcnMgPSBbJyNmZGUwNDcnLCAnI2ZiYmYyNCcsICcjZmVmMDhhJywgJyNmZmZmZmYnLCAnI2Y5YThkNCddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjg7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDY4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yNTtcbiAgICAgIGNvbnN0IHNwZWVkID0gOTAgKyBNYXRoLnJhbmRvbSgpICogMjgwO1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeDogMCwgLy8gY2VudGVyZWQgYXJvdW5kIGZsYXNrIGluIHJlbmRlcmVyIGNvb3Jkc1xuICAgICAgICB5OiAwLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDY1LFxuICAgICAgICBzaXplOiA0ICsgTWF0aC5yYW5kb20oKSAqIDksXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjkgKyBNYXRoLnJhbmRvbSgpICogMC45NSxcbiAgICAgICAgY29sb3I6IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICAgIHJvdGF0aW9uOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYsXG4gICAgICAgIGtpbmQ6IGkgJSAzID09PSAwID8gJ3N0YXInIDogJ2RvdCcsXG4gICAgICB9KTtcbiAgICB9XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCAzOyByKyspIHtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIHZ4OiAwLFxuICAgICAgICB2eTogMCxcbiAgICAgICAgc2l6ZTogMjAgKyByICogMjQsXG4gICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgICBsaWZlOiAtciAqIDAuMTQsXG4gICAgICAgIG1heExpZmU6IDAuODUsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTA0NycsXG4gICAgICAgIHJvdGF0aW9uOiAwLFxuICAgICAgICB2Um90OiAwLFxuICAgICAgICBraW5kOiAncmluZycsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgZHQpKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gY2xhbXBlZER0O1xuICAgIHRoaXMuc3dpcmxBbmdsZSArPSBjbGFtcGVkRHQgKiAoMS40ICsgdGhpcy5zd2lybEVuZXJneSAqIDQuNSk7XG4gICAgdGhpcy5zd2lybEVuZXJneSA9IE1hdGgubWF4KDAuMDgsIHRoaXMuc3dpcmxFbmVyZ3kgLSBjbGFtcGVkRHQgKiAwLjQyKTtcblxuICAgIC8vIFRpdGxlIHNjcmVlbiBnZW50bGUgYW1iaWVudCBhbmltYXRpb25cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVEZW1vVGltZXIgKz0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMudGl0bGVEZW1vVGltZXIgPj0gMS4zNSkge1xuICAgICAgICB0aGlzLnRpdGxlRGVtb1RpbWVyID0gMDtcbiAgICAgICAgdGhpcy5mYWxsaW5nRHJvcHMucHVzaCh7XG4gICAgICAgICAgeDogMCxcbiAgICAgICAgICB5OiAwLFxuICAgICAgICAgIHZ5OiAyLjAsXG4gICAgICAgICAgcmFkaXVzOiAzLjgsXG4gICAgICAgICAgdm9sdW1lTWw6IDAsXG4gICAgICAgICAgd29iYmxlWDogMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnRpcFB1bHNlUGhhc2UgKz0gY2xhbXBlZER0ICogMi40O1xuICAgICAgdGhpcy50aXBHbG93ID0gMC4zNSArIDAuMjUgKiBNYXRoLnNpbih0aGlzLnRpcFB1bHNlUGhhc2UpO1xuICAgIH1cblxuICAgIC8vIFNtb290aCB2YWx2ZSBtb3ZlbWVudFxuICAgIGNvbnN0IHZhbHZlRGlmZiA9IHRoaXMudmFsdmVUYXJnZXQgLSB0aGlzLnZhbHZlT3BlbjtcbiAgICB0aGlzLnZhbHZlT3BlbiArPSB2YWx2ZURpZmYgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAxNCk7XG4gICAgaWYgKE1hdGguYWJzKHRoaXMudmFsdmVPcGVuKSA8IDAuMDA1ICYmIHRoaXMudmFsdmVUYXJnZXQgPT09IDApIHtcbiAgICAgIHRoaXMudmFsdmVPcGVuID0gMDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgLy8gQ29udGludW91cyB2YWx2ZSBmbG93XG4gICAgICBpZiAodGhpcy52YWx2ZU9wZW4gPiAwLjA2ICYmIHRoaXMudm9sdW1lQWRkZWRNbCArIHRoaXMucGVuZGluZ0Ryb3BNbCA8IE1BWF9CVVJFVFRFX01MKSB7XG4gICAgICAgIGlmICh0aGlzLnZhbHZlT3BlbiA+PSAwLjY1KSB7XG4gICAgICAgICAgLy8gRmFzdCBjb250aW51b3VzIHN0cmVhbTogdXAgdG8gMy40IG1ML3NcbiAgICAgICAgICBjb25zdCByYXRlID0gMS4yICsgKHRoaXMudmFsdmVPcGVuIC0gMC42NSkgKiA2LjM7XG4gICAgICAgICAgY29uc3QgYWRkTWwgPSByYXRlICogY2xhbXBlZER0O1xuICAgICAgICAgIHRoaXMuc3RyZWFtQWNjdW1NbCArPSBhZGRNbDtcbiAgICAgICAgICBpZiAodGhpcy5zdHJlYW1BY2N1bU1sID49IDAuMDUpIHtcbiAgICAgICAgICAgIGNvbnN0IGNodW5rID0gdGhpcy5zdHJlYW1BY2N1bU1sO1xuICAgICAgICAgICAgdGhpcy5zdHJlYW1BY2N1bU1sID0gMDtcbiAgICAgICAgICAgIHRoaXMuYXBwbHlWb2x1bWVEZWx0YShjaHVuaywgdHJ1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFNsb3cgZHJpcCBtb2RlOiAyIHRvIDggZHJvcHMvc2VjXG4gICAgICAgICAgY29uc3QgZHJvcHNQZXJTZWMgPSAxLjggKyB0aGlzLnZhbHZlT3BlbiAqIDkuNTtcbiAgICAgICAgICB0aGlzLmRyaXBUaW1lciArPSBjbGFtcGVkRHQgKiBkcm9wc1BlclNlYztcbiAgICAgICAgICB3aGlsZSAodGhpcy5kcmlwVGltZXIgPj0gMS4wKSB7XG4gICAgICAgICAgICB0aGlzLmRyaXBUaW1lciAtPSAxLjA7XG4gICAgICAgICAgICBpZiAodGhpcy52b2x1bWVBZGRlZE1sICsgdGhpcy5wZW5kaW5nRHJvcE1sIDwgTUFYX0JVUkVUVEVfTUwpIHtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3blZpc3VhbERyb3AoRFJPUF9WT0xVTUVfTUwpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kcmlwVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnN0cmVhbUFjY3VtTWwgPSAwO1xuICAgICAgfVxuXG4gICAgICAvLyBXYXJtIGJ1cmV0dGUgdGlwIGVxdWl2YWxlbmNlIHByb3hpbWl0eSBpbmRpY2F0b3JcbiAgICAgIGNvbnN0IHByb3ggPSB0aGlzLmdldFByb3hpbWl0eTAxKCk7XG4gICAgICBjb25zdCBwdWxzZVNwZWVkID0gMi42ICsgcHJveCAqIDYuODtcbiAgICAgIHRoaXMudGlwUHVsc2VQaGFzZSArPSBjbGFtcGVkRHQgKiBwdWxzZVNwZWVkO1xuICAgICAgY29uc3QgdGFyZ2V0R2xvdyA9IHByb3ggPiAwLjAyID8gcHJveCAqICgwLjU4ICsgMC40MiAqIE1hdGguc2luKHRoaXMudGlwUHVsc2VQaGFzZSkpIDogMDtcbiAgICAgIHRoaXMudGlwR2xvdyArPSAodGFyZ2V0R2xvdyAtIHRoaXMudGlwR2xvdykgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAxMCk7XG5cbiAgICAgIC8vIFRyYW5zaWVudCBwaW5rIGRlY2F5IChsaW5nZXJzIGxvbmdlciBjbG9zZSB0byBlcXVpdmFsZW5jZSlcbiAgICAgIGNvbnN0IGRpc3RCZWZvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNoaXBtZW50LmVxdWl2YWxlbmNlTWwgLSB0aGlzLnZvbHVtZUFkZGVkTWwpO1xuICAgICAgY29uc3QgZGVjYXlSYXRlID0gZGlzdEJlZm9yZSA8IDEuMiA/IDAuMjggOiAwLjcyO1xuICAgICAgdGhpcy50cmFuc2llbnRQaW5rID0gTWF0aC5tYXgoMCwgdGhpcy50cmFuc2llbnRQaW5rIC0gY2xhbXBlZER0ICogZGVjYXlSYXRlKTtcblxuICAgICAgLy8gRHJhZnQgc2hpZWxkIHRpbWVyXG4gICAgICBpZiAodGhpcy5zaGllbGRUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5zaGllbGRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZWxkVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBTdHJheSBsYWIgZHJhZnRzXG4gICAgICB0aGlzLnVwZGF0ZURyYWZ0cyhjbGFtcGVkRHQpO1xuXG4gICAgICAvLyBVcGRhdGUgYW5hbHl0aWNhbCBiYWxhbmNlIHJlYWRpbmdcbiAgICAgIGNvbnN0IHRydWVNYXNzID0gdGhpcy5iYWxhbmNlQmFzZUdyYW1zICsgdGhpcy52b2x1bWVBZGRlZE1sICogMS4wMDQ7XG4gICAgICBjb25zdCBzaGllbGREYW1wID0gdGhpcy5zaGllbGRUaW1lciA+IDAgPyAwLjA4IDogMS4wO1xuICAgICAgY29uc3QgdGFyZ2V0V29iYmxlID0gdGhpcy5kcmFmdEFjdGl2ZVxuICAgICAgICA/IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDcuNSkgKiAwLjE0ICogdGhpcy5kcmFmdFN0cmVuZ3RoICogc2hpZWxkRGFtcCArXG4gICAgICAgICAgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMTMuMSkgKiAwLjA1ICogdGhpcy5kcmFmdFN0cmVuZ3RoICogc2hpZWxkRGFtcFxuICAgICAgICA6IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSkgKiAwLjAwNDtcbiAgICAgIHRoaXMuYmFsYW5jZVdvYmJsZSArPSAodGFyZ2V0V29iYmxlIC0gdGhpcy5iYWxhbmNlV29iYmxlKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDgpO1xuICAgICAgdGhpcy5iYWxhbmNlRGlzcGxheUdyYW1zID0gdHJ1ZU1hc3MgKyB0aGlzLmJhbGFuY2VXb2JibGU7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZhbGxpbmcgZHJvcGxldHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mYWxsaW5nRHJvcHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLmZhbGxpbmdEcm9wc1tpXTtcbiAgICAgIGQudnkgKz0gOS41ICogY2xhbXBlZER0O1xuICAgICAgZC55ICs9IGQudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBkLnggKz0gZC53b2JibGVYICogY2xhbXBlZER0O1xuICAgICAgaWYgKGQueSA+PSAxLjApIHtcbiAgICAgICAgdGhpcy5mYWxsaW5nRHJvcHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBpZiAoZC52b2x1bWVNbCA+IDApIHtcbiAgICAgICAgICB0aGlzLnBlbmRpbmdEcm9wTWwgPSBNYXRoLm1heCgwLCB0aGlzLnBlbmRpbmdEcm9wTWwgLSBkLnZvbHVtZU1sKTtcbiAgICAgICAgICB0aGlzLmFwcGx5Vm9sdW1lRGVsdGEoZC52b2x1bWVNbCwgdHJ1ZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gVGl0bGUgZGVtbyBzcGxhc2ggcmlwcGxlXG4gICAgICAgICAgdGhpcy5zd2lybFJpcHBsZXMucHVzaCh7XG4gICAgICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICAgICAgYW1wbGl0dWRlOiAwLjQ1LFxuICAgICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICAgIG1heExpZmU6IDAuODUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGluayBwbHVtZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5waW5rUGx1bWVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5waW5rUGx1bWVzW2ldO1xuICAgICAgcC5saWZlICs9IGNsYW1wZWREdDtcbiAgICAgIHAucmFkaXVzICs9IGNsYW1wZWREdCAqIDAuMTg7XG4gICAgICBwLmFuZ2xlICs9IGNsYW1wZWREdCAqICgxLjIgKyB0aGlzLnN3aXJsRW5lcmd5ICogMi40KTtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGlua1BsdW1lcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHN3aXJsIHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zd2lybFJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnN3aXJsUmlwcGxlc1tpXTtcbiAgICAgIHIubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICByLnBoYXNlICs9IGNsYW1wZWREdCAqIDguNTtcbiAgICAgIGlmIChyLmxpZmUgPj0gci5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3dpcmxSaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZ29sZGVuIHNwYXJrbGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrbGVzW2ldO1xuICAgICAgcy5saWZlICs9IGNsYW1wZWREdDtcbiAgICAgIGlmIChzLmxpZmUgPCAwKSBjb250aW51ZTtcbiAgICAgIGlmIChzLmtpbmQgPT09ICdyaW5nJykge1xuICAgICAgICBzLnNpemUgKz0gY2xhbXBlZER0ICogMjQwO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcy54ICs9IHMudnggKiBjbGFtcGVkRHQ7XG4gICAgICAgIHMueSArPSBzLnZ5ICogY2xhbXBlZER0O1xuICAgICAgICBzLnZ5ICs9IDE5MCAqIGNsYW1wZWREdDsgLy8gZ2VudGxlIHNwYXJrbGUgZ3Jhdml0eVxuICAgICAgICBzLnZ4ICo9IDEgLSBjbGFtcGVkRHQgKiAxLjE7XG4gICAgICAgIHMucm90YXRpb24gKz0gcy52Um90ICogY2xhbXBlZER0O1xuICAgICAgfVxuICAgICAgcy5hbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEcmFmdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNoaXBtZW50LmRyYWZ0RnJlcXVlbmN5IDw9IDApIHJldHVybjtcblxuICAgIGlmICghdGhpcy5kcmFmdEFjdGl2ZSkge1xuICAgICAgdGhpcy5uZXh0RHJhZnRJbiAtPSBkdDtcbiAgICAgIGlmICh0aGlzLm5leHREcmFmdEluIDw9IDApIHtcbiAgICAgICAgdGhpcy5kcmFmdEFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuZHJhZnRUaW1lciA9IDIuNCArIE1hdGgucmFuZG9tKCkgKiAxLjQ7XG4gICAgICAgIHRoaXMuZHJhZnRTdHJlbmd0aCA9IDAuNjUgKyB0aGlzLnNoaXBtZW50LmRyYWZ0RnJlcXVlbmN5ICogMC41NTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdkcmFmdCcsIDAuNDUpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICAgIHRoaXMuZHJhZnRTdHJlYWtzLnB1c2goe1xuICAgICAgICAgICAgeDogLTAuMiAtIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICAgICAgICB5OiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTIsXG4gICAgICAgICAgICBsZW5ndGg6IDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC4xOCxcbiAgICAgICAgICAgIHNwZWVkOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgICAgICBhbHBoYTogMC4yICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmFmdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZHJhZnRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZHJhZnRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5kcmFmdFN0cmVuZ3RoID0gMDtcbiAgICAgICAgY29uc3QgYmFzZUNvb2xkb3duID0gTWF0aC5tYXgoNC41LCAxMS41IC0gdGhpcy5zaGlwbWVudC5kcmFmdEZyZXF1ZW5jeSAqIDUuMik7XG4gICAgICAgIHRoaXMubmV4dERyYWZ0SW4gPSBiYXNlQ29vbGRvd24gKyBNYXRoLnJhbmRvbSgpICogMy41O1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmRyYWZ0U3RyZWFrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLmRyYWZ0U3RyZWFrc1tpXTtcbiAgICAgIHN0LnggKz0gc3Quc3BlZWQgKiBkdDtcbiAgICAgIGlmIChzdC54ID4gMS4zKSB7XG4gICAgICAgIHRoaXMuZHJhZnRTdHJlYWtzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBsb2FkU2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgTGFiUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IFRpdHJhdGlvblNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlU3RhdGUsIEdhbWVTY3JlZW4sIFNhdmVEYXRhLCBTaGlwbWVudFJlc3VsdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbmNvbnN0IHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCB0b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgY29udHJvbERlY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC1kZWNrJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBhbmFseXplUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5hbHl6ZS1wYW5lbCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgcmVzdWx0UGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXBhbmVsJykgYXMgSFRNTEVsZW1lbnQ7XG5cbmNvbnN0IGh1ZFNoaXBDb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaGlwLWNvZGUnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGh1ZEFjaWROYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hY2lkLW5hbWUnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGh1ZEJhc2VTcGVjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXNlLXNwZWMnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGh1ZFN0YXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFycycpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG5cbmNvbnN0IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuUmV0cnlUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5LXRvcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuU3RyZWFtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdHJlYW0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0bkRyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRyaXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0bkRyb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRyb3AnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IGJ0blN3aXJsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zd2lybCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgYnRuTG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9jaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBhbmFseXplU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FuYWx5emUtc3Vic3RpdHV0aW9uJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBtb2xhcml0eUNob2ljZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2xhcml0eS1jaG9pY2VzJykgYXMgSFRNTEVsZW1lbnQ7XG5cbmNvbnN0IHJlc3VsdEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQta2lja2VyJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCByZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IHJlc3VsdFN0YXJzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN0YXJzJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCByZXN1bHREZXRhaWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWRldGFpbCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3Qgc3RhdERyb3BFcnIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1kcm9wLWVycicpIGFzIEhUTUxFbGVtZW50O1xuY29uc3Qgc3RhdFRydWVNID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtdHJ1ZS1tJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBzdGF0Vm9sID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtdm9sJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBzdGF0UHRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtcHRzJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBidG5SZXRyeVJlc3VsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0cnktcmVzdWx0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5jb25zdCBidG5OZXh0U2hpcG1lbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtc2hpcG1lbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxubGV0IHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuY29uc3QgYXVkaW8gPSBuZXcgTGFiQXVkaW8oZmFsc2UpO1xuY29uc3QgcmVuZGVyZXIgPSBuZXcgTGFiUmVuZGVyZXIoY2FudmFzKTtcblxuZnVuY3Rpb24gY29tcHV0ZVRvdGFsU3RhcnMoYmVzdFN0YXJzOiBSZWNvcmQ8bnVtYmVyLCBudW1iZXI+KTogbnVtYmVyIHtcbiAgcmV0dXJuIE9iamVjdC52YWx1ZXMoYmVzdFN0YXJzKS5yZWR1Y2UoKHN1bSwgcykgPT4gc3VtICsgcywgMCk7XG59XG5cbmNvbnN0IHNpbSA9IG5ldyBUaXRyYXRpb25TaW11bGF0aW9uKGF1ZGlvLCB7XG4gIG9uU2NyZWVuQ2hhbmdlOiAoc2NyZWVuKSA9PiBzeW5jU2NyZWVuVUkoc2NyZWVuKSxcbiAgb25SZXN1bHRSZWFkeTogKHJlcykgPT4gaGFuZGxlUmVzdWx0UmVhZHkocmVzKSxcbn0pO1xuXG5mdW5jdGlvbiByZXNpemVDYW52YXMoKTogdm9pZCB7XG4gIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gIGNvbnN0IGggPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gIGNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodyAqIGRwcik7XG4gIGNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKGggKiBkcHIpO1xuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKGN0eCkge1xuICAgIGN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuICB9XG4gIHJlbmRlcmVyLnJlc2l6ZSh3LCBoKTtcbn1cblxuZnVuY3Rpb24gdXBkYXRlSHVkKCk6IHZvaWQge1xuICBjb25zdCBzID0gc2ltLnNoaXBtZW50O1xuICBodWRTaGlwQ29kZS50ZXh0Q29udGVudCA9IHMuY29kZTtcbiAgaHVkQWNpZE5hbWUudGV4dENvbnRlbnQgPSBgJHtzLmFjaWRGb3JtdWxhfSBcdTIwMjIgJHtzLmFjaWRWb2x1bWVNbC50b0ZpeGVkKDEpfSBtTGA7XG4gIGh1ZEJhc2VTcGVjLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImNoaXAtZGltXCI+TmFPSDwvc3Bhbj4gJHtzLmJhc2VNb2xhcml0eS50b0ZpeGVkKDMpfSBNYDtcbiAgaHVkU3RhcnMudGV4dENvbnRlbnQgPSBgXHUyNjA1ICR7c2ltLnRvdGFsU3RhcnN9YDtcbiAgaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzaW0uc2NvcmV9IFBUU2A7XG4gIGJ0bk11dGUudGV4dENvbnRlbnQgPSBhdWRpby5pc011dGVkKCkgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbn1cblxuZnVuY3Rpb24gc3luY1NjcmVlblVJKHNjcmVlbjogR2FtZVNjcmVlbik6IHZvaWQge1xuICB0aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgdG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gIGNvbnRyb2xEZWNrLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgYW5hbHl6ZVBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ2FuYWx5emUnKTtcbiAgcmVzdWx0UGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncmVzdWx0Jyk7XG5cbiAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgdXBkYXRlSHVkKCk7XG4gIH0gZWxzZSBpZiAoc2NyZWVuID09PSAnYW5hbHl6ZScpIHtcbiAgICByZW5kZXJBbmFseXplUGFuZWwoKTtcbiAgfVxuICBzeW5jR2FtZUhhbmRsZVN0YXRlKCk7XG59XG5cbmZ1bmN0aW9uIHJlbmRlckFuYWx5emVQYW5lbCgpOiB2b2lkIHtcbiAgY29uc3QgcyA9IHNpbS5zaGlwbWVudDtcbiAgYW5hbHl6ZVN1Yi5pbm5lckhUTUwgPSBgTTxzdWI+YTwvc3ViPiA9ICgke3MuYmFzZU1vbGFyaXR5LnRvRml4ZWQoMyl9IE0gXHUwMEQ3ICR7c2ltLnZvbHVtZUFkZGVkTWwudG9GaXhlZCgyKX0gbUwpIC8gJHtzLmFjaWRWb2x1bWVNbC50b0ZpeGVkKDEpfSBtTGA7XG4gIG1vbGFyaXR5Q2hvaWNlc0VsLmlubmVySFRNTCA9ICcnO1xuICBmb3IgKGNvbnN0IGNob2ljZSBvZiBzaW0ubW9sYXJpdHlDaG9pY2VzKSB7XG4gICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBidG4uY2xhc3NOYW1lID0gJ2Nob2ljZS1idG4nO1xuICAgIGJ0bi50ZXh0Q29udGVudCA9IGNob2ljZS5sYWJlbDtcbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIHNpbS5zdWJtaXRNb2xhcml0eUNob2ljZShjaG9pY2UpO1xuICAgIH0pO1xuICAgIG1vbGFyaXR5Q2hvaWNlc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gIH1cbn1cblxuZnVuY3Rpb24gaGFuZGxlUmVzdWx0UmVhZHkocmVzOiBTaGlwbWVudFJlc3VsdCk6IHZvaWQge1xuICBjb25zdCBwcmV2QmVzdCA9IHNhdmVEYXRhLmJlc3RTdGFyc1tyZXMuc2hpcG1lbnQuaWRdID8/IDA7XG4gIGlmIChyZXMuc3RhcnMgPiBwcmV2QmVzdCkge1xuICAgIHNhdmVEYXRhLmJlc3RTdGFyc1tyZXMuc2hpcG1lbnQuaWRdID0gcmVzLnN0YXJzO1xuICB9XG4gIHNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHNhdmVEYXRhLmhpZ2hTY29yZSwgc2ltLnNjb3JlKTtcbiAgc2F2ZURhdGEuaGlnaGVzdFVubG9ja2VkID0gTWF0aC5tYXgoc2F2ZURhdGEuaGlnaGVzdFVubG9ja2VkLCByZXMuc2hpcG1lbnQuaWQgKyAxKTtcbiAgc2ltLnRvdGFsU3RhcnMgPSBjb21wdXRlVG90YWxTdGFycyhzYXZlRGF0YS5iZXN0U3RhcnMpO1xuICB2b2lkIHBlcnNpc3RTYXZlRGF0YShzYXZlRGF0YSk7XG4gIHVwZGF0ZUh1ZCgpO1xuXG4gIHJlc3VsdEtpY2tlci50ZXh0Q29udGVudCA9IGAke3Jlcy5zaGlwbWVudC5jb2RlfSBcdTIwMjIgJHtyZXMuc2hpcG1lbnQuYWNpZE5hbWUudG9VcHBlckNhc2UoKX1gO1xuICByZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IHJlcy52ZXJkaWN0VGl0bGU7XG4gIHJlc3VsdERldGFpbC50ZXh0Q29udGVudCA9IHJlcy52ZXJkaWN0RGV0YWlsO1xuXG4gIHJlc3VsdFN0YXJzRWwuaW5uZXJIVE1MID0gJyc7XG4gIGZvciAobGV0IGkgPSAxOyBpIDw9IDM7IGkrKykge1xuICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgc3Bhbi50ZXh0Q29udGVudCA9ICdcdTI2MDUnO1xuICAgIHNwYW4uY2xhc3NOYW1lID0gaSA8PSByZXMuc3RhcnMgPyAnc3Rhci1vbicgOiAnc3Rhci1vZmYnO1xuICAgIHJlc3VsdFN0YXJzRWwuYXBwZW5kQ2hpbGQoc3Bhbik7XG4gIH1cblxuICBjb25zdCBzaWduID0gcmVzLmRyb3BFcnJvciA+IDAuMDUgPyAnKycgOiAnJztcbiAgc3RhdERyb3BFcnIudGV4dENvbnRlbnQgPVxuICAgIHJlcy5hYnNEcm9wRXJyb3IgPCAwLjI1ID8gJ0VYQUNUIScgOiBgJHtzaWdufSR7cmVzLmRyb3BFcnJvci50b0ZpeGVkKDEpfSBkcm9wc2A7XG4gIHN0YXRUcnVlTS50ZXh0Q29udGVudCA9IGAke3Jlcy50cnVlTW9sYXJpdHkudG9GaXhlZCgzKX0gTWA7XG4gIHN0YXRWb2wudGV4dENvbnRlbnQgPSBgJHtyZXMubWVhc3VyZWRWb2x1bWVNbC50b0ZpeGVkKDIpfSBtTGA7XG4gIHN0YXRQdHMudGV4dENvbnRlbnQgPSBgKyR7cmVzLnBvaW50c0Vhcm5lZH1gO1xufVxuXG4vLyBIb2xkLWNvbnRyb2wgaGVscGVycyBmb3IgbW91c2UgJiB0b3VjaFxubGV0IHN0cmVhbUhlbGQgPSBmYWxzZTtcbmxldCBkcmlwSGVsZCA9IGZhbHNlO1xubGV0IGRyYWdnaW5nU3RvcGNvY2sgPSBmYWxzZTtcblxuZnVuY3Rpb24gcmVmcmVzaFZhbHZlRnJvbUlucHV0cygpOiB2b2lkIHtcbiAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgIHNpbS5zZXRWYWx2ZVRhcmdldCgwLCBmYWxzZSk7XG4gICAgYnRuU3RyZWFtLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIGJ0bkRyaXAuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChkcmFnZ2luZ1N0b3Bjb2NrKSByZXR1cm47XG4gIGlmIChzdHJlYW1IZWxkKSB7XG4gICAgc2ltLnNldFZhbHZlVGFyZ2V0KDEuMCwgdHJ1ZSk7XG4gICAgYnRuU3RyZWFtLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgIGJ0bkRyaXAuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gIH0gZWxzZSBpZiAoZHJpcEhlbGQpIHtcbiAgICBzaW0uc2V0VmFsdmVUYXJnZXQoMC4zNiwgdHJ1ZSk7XG4gICAgYnRuRHJpcC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICBidG5TdHJlYW0uY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gIH0gZWxzZSB7XG4gICAgc2ltLnNldFZhbHZlVGFyZ2V0KDAsIGZhbHNlKTtcbiAgICBidG5TdHJlYW0uY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgYnRuRHJpcC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBiaW5kSG9sZEJ1dHRvbihidG46IEhUTUxCdXR0b25FbGVtZW50LCBvbkhvbGQ6IChhY3RpdmU6IGJvb2xlYW4pID0+IHZvaWQpOiB2b2lkIHtcbiAgY29uc3Qgc3RhcnQgPSAoZTogRXZlbnQpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgb25Ib2xkKHRydWUpO1xuICAgIHJlZnJlc2hWYWx2ZUZyb21JbnB1dHMoKTtcbiAgfTtcbiAgY29uc3QgZW5kID0gKCkgPT4ge1xuICAgIG9uSG9sZChmYWxzZSk7XG4gICAgcmVmcmVzaFZhbHZlRnJvbUlucHV0cygpO1xuICB9O1xuICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBzdGFydCk7XG4gIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmQpO1xuICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgZW5kKTtcbiAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmQpO1xufVxuXG5iaW5kSG9sZEJ1dHRvbihidG5TdHJlYW0sICh2KSA9PiB7XG4gIHN0cmVhbUhlbGQgPSB2O1xufSk7XG5iaW5kSG9sZEJ1dHRvbihidG5EcmlwLCAodikgPT4ge1xuICBkcmlwSGVsZCA9IHY7XG59KTtcblxuYnRuRHJvcC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gIGUucHJldmVudERlZmF1bHQoKTtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIHNpbS5hZGRTaW5nbGVEcm9wKCk7XG4gIG5hdmlnYXRvci52aWJyYXRlPy4oMTApO1xufSk7XG5cbmJ0blN3aXJsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICBhdWRpby51bmxvY2soKTtcbiAgc2ltLnN3aXJsQW5kU3RlYWR5KCk7XG4gIG5hdmlnYXRvci52aWJyYXRlPy4oMTIpO1xufSk7XG5cbmJ0bkxvY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBzdHJlYW1IZWxkID0gZmFsc2U7XG4gIGRyaXBIZWxkID0gZmFsc2U7XG4gIHNpbS5sb2NrRW5kcG9pbnQoKTtcbn0pO1xuXG5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgc2ltLnN0YXJ0TGFiKDApO1xufSk7XG5cbmJ0blJldHJ5VG9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjYpO1xuICBzdHJlYW1IZWxkID0gZmFsc2U7XG4gIGRyaXBIZWxkID0gZmFsc2U7XG4gIHNpbS5sb2FkU2hpcG1lbnQoc2ltLnNoaXBtZW50SW5kZXgsIHRydWUpO1xufSk7XG5cbmJ0blJldHJ5UmVzdWx0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjYpO1xuICBzaW0ubG9hZFNoaXBtZW50KHNpbS5zaGlwbWVudEluZGV4LCB0cnVlKTtcbn0pO1xuXG5idG5OZXh0U2hpcG1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNjUpO1xuICBzaW0ubG9hZFNoaXBtZW50KHNpbS5zaGlwbWVudEluZGV4ICsgMSwgdHJ1ZSk7XG59KTtcblxuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICBzYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICB2b2lkIHBlcnNpc3RTYXZlRGF0YShzYXZlRGF0YSk7XG4gIHVwZGF0ZUh1ZCgpO1xufSk7XG5cbi8vIERpcmVjdCBjYW52YXMgaW50ZXJhY3Rpb246IGRyYWcgZ2xhc3Mgc3RvcGNvY2sgdmFsdmUgb3IgdGFwIGZsYXNrIHRvIHN3aXJsXG5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBjb25zdCB4ID0gZS5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICBjb25zdCB5ID0gZS5jbGllbnRZIC0gcmVjdC50b3A7XG4gIGNvbnN0IEwgPSByZW5kZXJlci5sYXlvdXQ7XG5cbiAgaWYgKFxuICAgIHggPj0gTC5zdG9wY29ja0hpdC54ICYmXG4gICAgeCA8PSBMLnN0b3Bjb2NrSGl0LnggKyBMLnN0b3Bjb2NrSGl0LncgJiZcbiAgICB5ID49IEwuc3RvcGNvY2tIaXQueSAmJlxuICAgIHkgPD0gTC5zdG9wY29ja0hpdC55ICsgTC5zdG9wY29ja0hpdC5oXG4gICkge1xuICAgIGRyYWdnaW5nU3RvcGNvY2sgPSB0cnVlO1xuICAgIGNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgc2ltLnNldFZhbHZlVGFyZ2V0KDAuMzUsIHRydWUpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGlmIChcbiAgICB4ID49IEwuZmxhc2tIaXQueCAmJlxuICAgIHggPD0gTC5mbGFza0hpdC54ICsgTC5mbGFza0hpdC53ICYmXG4gICAgeSA+PSBMLmZsYXNrSGl0LnkgJiZcbiAgICB5IDw9IEwuZmxhc2tIaXQueSArIEwuZmxhc2tIaXQuaFxuICApIHtcbiAgICBzaW0uc3dpcmxBbmRTdGVhZHkoKTtcbiAgfVxufSk7XG5cbmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gIGlmICghZHJhZ2dpbmdTdG9wY29jayB8fCBzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgY29uc3QgeSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICBjb25zdCBkeSA9IHkgLSByZW5kZXJlci5sYXlvdXQuc3RvcGNvY2tZO1xuICAvLyBEcmFnZ2luZyBkb3dud2FyZCBvcGVucyBzdG9wY29jayBmcm9tIDAgdG8gMVxuICBjb25zdCB2YWwgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoZHkgKyAxOCkgLyA1MikpO1xuICBzaW0uc2V0VmFsdmVUYXJnZXQodmFsLCBmYWxzZSk7XG59KTtcblxuZnVuY3Rpb24gcmVsZWFzZVN0b3Bjb2NrRHJhZygpOiB2b2lkIHtcbiAgaWYgKGRyYWdnaW5nU3RvcGNvY2spIHtcbiAgICBkcmFnZ2luZ1N0b3Bjb2NrID0gZmFsc2U7XG4gICAgc2ltLnNldFZhbHZlVGFyZ2V0KDAsIHRydWUpO1xuICB9XG59XG5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgcmVsZWFzZVN0b3Bjb2NrRHJhZyk7XG5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHJlbGVhc2VTdG9wY29ja0RyYWcpO1xuXG4vLyBLZXlib2FyZCBjb250cm9sc1xud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICBpZiAoZS5yZXBlYXQgJiYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpKSByZXR1cm47XG4gIGF1ZGlvLnVubG9jaygpO1xuXG4gIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS5zdGFydExhYigwKTtcbiAgICB9XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKHNpbS5zY3JlZW4gPT09ICdyZXN1bHQnKSB7XG4gICAgaWYgKGUuY29kZSA9PT0gJ0VudGVyJyB8fCBlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS5sb2FkU2hpcG1lbnQoc2ltLnNoaXBtZW50SW5kZXggKyAxLCB0cnVlKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICBzaW0ubG9hZFNoaXBtZW50KHNpbS5zaGlwbWVudEluZGV4LCB0cnVlKTtcbiAgICB9XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gIGlmIChlLmNvZGUgPT09ICdLZXlGJyB8fCBlLmNvZGUgPT09ICdBcnJvd1VwJykge1xuICAgIHN0cmVhbUhlbGQgPSB0cnVlO1xuICAgIHJlZnJlc2hWYWx2ZUZyb21JbnB1dHMoKTtcbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlEJyB8fCBlLmNvZGUgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgIGRyaXBIZWxkID0gdHJ1ZTtcbiAgICByZWZyZXNoVmFsdmVGcm9tSW5wdXRzKCk7XG4gIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIHNpbS5hZGRTaW5nbGVEcm9wKCk7XG4gIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UycpIHtcbiAgICBzaW0uc3dpcmxBbmRTdGVhZHkoKTtcbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgc3RyZWFtSGVsZCA9IGZhbHNlO1xuICAgIGRyaXBIZWxkID0gZmFsc2U7XG4gICAgc2ltLmxvY2tFbmRwb2ludCgpO1xuICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgc3RyZWFtSGVsZCA9IGZhbHNlO1xuICAgIGRyaXBIZWxkID0gZmFsc2U7XG4gICAgc2ltLmxvYWRTaGlwbWVudChzaW0uc2hpcG1lbnRJbmRleCwgdHJ1ZSk7XG4gIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5TScpIHtcbiAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBzYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgIHVwZGF0ZUh1ZCgpO1xuICB9XG59KTtcblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgKGUpID0+IHtcbiAgaWYgKGUuY29kZSA9PT0gJ0tleUYnIHx8IGUuY29kZSA9PT0gJ0Fycm93VXAnKSB7XG4gICAgc3RyZWFtSGVsZCA9IGZhbHNlO1xuICAgIHJlZnJlc2hWYWx2ZUZyb21JbnB1dHMoKTtcbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlEJyB8fCBlLmNvZGUgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgIGRyaXBIZWxkID0gZmFsc2U7XG4gICAgcmVmcmVzaFZhbHZlRnJvbUlucHV0cygpO1xuICB9XG59KTtcblxuLy8gSGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nXG5sZXQgcHJldlBhZEEgPSBmYWxzZTtcbmxldCBwcmV2UGFkQiA9IGZhbHNlO1xubGV0IHByZXZQYWRTdGFydCA9IGZhbHNlO1xuZnVuY3Rpb24gcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICBpZiAoIXBhZHMpIHJldHVybjtcbiAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgaWYgKCFwYWQpIHJldHVybjtcblxuICBjb25zdCBidG5BID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gIGNvbnN0IGJ0bkIgPSBCb29sZWFuKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKTtcbiAgY29uc3QgYnRuWCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpO1xuICBjb25zdCBidG5SVCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbN10/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbNV0/LnByZXNzZWQpO1xuICBjb25zdCBidG5TdGFydCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbOV0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbM10/LnByZXNzZWQpO1xuXG4gIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChidG5BIHx8IGJ0blN0YXJ0KSkge1xuICAgIHNpbS5zdGFydExhYigwKTtcbiAgfSBlbHNlIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICBpZiAoYnRuQSAmJiAhcHJldlBhZEEpIHNpbS5hZGRTaW5nbGVEcm9wKCk7XG4gICAgaWYgKGJ0bkIgJiYgIXByZXZQYWRCKSBzaW0uc3dpcmxBbmRTdGVhZHkoKTtcbiAgICBpZiAoYnRuU3RhcnQgJiYgIXByZXZQYWRTdGFydCkgc2ltLmxvY2tFbmRwb2ludCgpO1xuICAgIGlmICghc3RyZWFtSGVsZCAmJiAhZHJpcEhlbGQgJiYgIWRyYWdnaW5nU3RvcGNvY2spIHtcbiAgICAgIHNpbS5zZXRWYWx2ZVRhcmdldChidG5SVCA/IDEuMCA6IGJ0blggPyAwLjM2IDogMCwgZmFsc2UpO1xuICAgIH1cbiAgfSBlbHNlIGlmIChzaW0uc2NyZWVuID09PSAncmVzdWx0JyAmJiBidG5BICYmICFwcmV2UGFkQSkge1xuICAgIHNpbS5sb2FkU2hpcG1lbnQoc2ltLnNoaXBtZW50SW5kZXggKyAxLCB0cnVlKTtcbiAgfVxuXG4gIHByZXZQYWRBID0gYnRuQTtcbiAgcHJldlBhZEIgPSBidG5CO1xuICBwcmV2UGFkU3RhcnQgPSBidG5TdGFydDtcbn1cblxuLy8gRXhwb3NlZCB3aW5kb3cuZ2FtZSBzdGF0ZSAmIGRldGVybWluaXN0aWMgc2ltKCkgaGFuZGxlXG5jb25zdCBnYW1lSGFuZGxlU3RhdGU6IEdhbWVIYW5kbGVTdGF0ZSA9IHtcbiAgc2NyZWVuOiAndGl0bGUnLFxuICBzY29yZTogMCxcbiAgbGl2ZXM6IDMsXG4gIHNoaXBtZW50SW5kZXg6IDAsXG4gIHNoaXBtZW50Q29kZTogc2ltLnNoaXBtZW50LmNvZGUsXG4gIHZvbHVtZUFkZGVkTWw6IDAsXG4gIGVxdWl2YWxlbmNlTWw6IHNpbS5zaGlwbWVudC5lcXVpdmFsZW5jZU1sLFxuICBjdXJyZW50UGg6IHNpbS5jdXJyZW50UGgsXG4gIHZhbHZlT3BlbjogMCxcbiAgZHJhZnRBY3RpdmU6IGZhbHNlLFxuICBzaGllbGRBY3RpdmU6IGZhbHNlLFxuICBzdGFyc0Vhcm5lZDogMCxcbiAgdG90YWxTdGFyczogMCxcbiAgcGxheWVyOiB7XG4gICAgdmFsdmU6IDAsXG4gICAgc3dpcmxFbmVyZ3k6IDAsXG4gICAgc2hpZWxkVGltZXI6IDAsXG4gIH0sXG59O1xuXG5mdW5jdGlvbiBzeW5jR2FtZUhhbmRsZVN0YXRlKCk6IHZvaWQge1xuICBnYW1lSGFuZGxlU3RhdGUuc2NyZWVuID0gc2ltLnNjcmVlbjtcbiAgZ2FtZUhhbmRsZVN0YXRlLnNjb3JlID0gc2ltLnNjb3JlO1xuICBnYW1lSGFuZGxlU3RhdGUuc2hpcG1lbnRJbmRleCA9IHNpbS5zaGlwbWVudEluZGV4O1xuICBnYW1lSGFuZGxlU3RhdGUuc2hpcG1lbnRDb2RlID0gc2ltLnNoaXBtZW50LmNvZGU7XG4gIGdhbWVIYW5kbGVTdGF0ZS52b2x1bWVBZGRlZE1sID0gTnVtYmVyKHNpbS52b2x1bWVBZGRlZE1sLnRvRml4ZWQoMykpO1xuICBnYW1lSGFuZGxlU3RhdGUuZXF1aXZhbGVuY2VNbCA9IHNpbS5zaGlwbWVudC5lcXVpdmFsZW5jZU1sO1xuICBnYW1lSGFuZGxlU3RhdGUuY3VycmVudFBoID0gTnVtYmVyKHNpbS5jdXJyZW50UGgudG9GaXhlZCgzKSk7XG4gIGdhbWVIYW5kbGVTdGF0ZS52YWx2ZU9wZW4gPSBOdW1iZXIoc2ltLnZhbHZlT3Blbi50b0ZpeGVkKDMpKTtcbiAgZ2FtZUhhbmRsZVN0YXRlLmRyYWZ0QWN0aXZlID0gc2ltLmRyYWZ0QWN0aXZlO1xuICBnYW1lSGFuZGxlU3RhdGUuc2hpZWxkQWN0aXZlID0gc2ltLnNoaWVsZFRpbWVyID4gMDtcbiAgZ2FtZUhhbmRsZVN0YXRlLnN0YXJzRWFybmVkID0gc2ltLmxhc3RSZXN1bHQ/LnN0YXJzID8/IDA7XG4gIGdhbWVIYW5kbGVTdGF0ZS50b3RhbFN0YXJzID0gc2ltLnRvdGFsU3RhcnM7XG4gIGdhbWVIYW5kbGVTdGF0ZS5wbGF5ZXIudmFsdmUgPSBOdW1iZXIoc2ltLnZhbHZlT3Blbi50b0ZpeGVkKDMpKTtcbiAgZ2FtZUhhbmRsZVN0YXRlLnBsYXllci5zd2lybEVuZXJneSA9IE51bWJlcihzaW0uc3dpcmxFbmVyZ3kudG9GaXhlZCgzKSk7XG4gIGdhbWVIYW5kbGVTdGF0ZS5wbGF5ZXIuc2hpZWxkVGltZXIgPSBOdW1iZXIoc2ltLnNoaWVsZFRpbWVyLnRvRml4ZWQoMikpO1xufVxuXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IGdhbWVIYW5kbGVTdGF0ZSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgIH1cbiAgICBzeW5jR2FtZUhhbmRsZVN0YXRlKCk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNpbSk7XG4gIH0sXG4gIHBhdXNlKCkge1xuICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICB9LFxuICByZXN1bWUoKSB7XG4gICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICB9LFxuICBzdGFydExhYigpIHtcbiAgICBzaW0uc3RhcnRMYWIoMCk7XG4gIH0sXG4gIGFkZFNpbmdsZURyb3AoKSB7XG4gICAgc2ltLmFkZFNpbmdsZURyb3AoKTtcbiAgfSxcbiAgbG9ja0VuZHBvaW50KCkge1xuICAgIHNpbS5sb2NrRW5kcG9pbnQoKTtcbiAgfSxcbn07XG5cbi8vIE1haW4gckFGIGxvb3BcbmxldCBsYXN0RnJhbWVUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG5mdW5jdGlvbiBsb29wKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIChub3cgLSBsYXN0RnJhbWVUaW1lKSAvIDEwMDApKTtcbiAgbGFzdEZyYW1lVGltZSA9IG5vdztcblxuICBwb2xsR2FtZXBhZCgpO1xuICBzaW0uc3RlcChkdCk7XG5cbiAgLy8gVmlzdWFsIGN1ZSBvbiBTd2lybC9TdGVhZHkgYnV0dG9uIGR1cmluZyBzdHJheSBsYWIgZHJhZnRzXG4gIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICBidG5Td2lybC5jbGFzc0xpc3QudG9nZ2xlKCdkcmFmdC1hbGVydCcsIHNpbS5kcmFmdEFjdGl2ZSAmJiBzaW0uc2hpZWxkVGltZXIgPD0gMCk7XG4gIH1cblxuICBzeW5jR2FtZUhhbmRsZVN0YXRlKCk7XG4gIHJlbmRlcmVyLnJlbmRlcihzaW0pO1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG59XG5cbi8vIEJvb3RcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCByZXNpemVDYW52YXMpO1xucmVzaXplQ2FudmFzKCk7XG5cbnZvaWQgbG9hZFNhdmVEYXRhKCkudGhlbigobG9hZGVkKSA9PiB7XG4gIHNhdmVEYXRhID0gbG9hZGVkO1xuICBhdWRpby5zZXRNdXRlZChsb2FkZWQubXV0ZWQpO1xuICBzaW0udG90YWxTdGFycyA9IGNvbXB1dGVUb3RhbFN0YXJzKGxvYWRlZC5iZXN0U3RhcnMpO1xuICB1cGRhdGVIdWQoKTtcbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBzYXZlRGF0YSk7XG59KTtcblxuY29uc3QgZm9udHNSZWFkeSA9IGRvY3VtZW50LmZvbnRzID8gZG9jdW1lbnQuZm9udHMucmVhZHkgOiBQcm9taXNlLnJlc29sdmUoKTtcblByb21pc2UucmFjZShbZm9udHNSZWFkeSwgbmV3IFByb21pc2UoKHIpID0+IHNldFRpbWVvdXQociwgNDAwKSldKS5maW5hbGx5KCgpID0+IHtcbiAgcmVzaXplQ2FudmFzKCk7XG4gIHN5bmNTY3JlZW5VSSgndGl0bGUnKTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQVVBLE1BQU0sWUFBb0M7QUFBQSxJQUN4QyxNQUFNO0FBQUEsSUFDTixVQUFVO0FBQUEsSUFDVixPQUFPO0FBQUEsSUFDUCxPQUFPO0FBQUEsSUFDUCxhQUFhO0FBQUEsSUFDYixlQUFlO0FBQUEsSUFDZixXQUFXO0FBQUEsSUFDWCxVQUFVO0FBQUEsRUFDWjtBQUVPLE1BQU0sV0FBTixNQUFlO0FBQUEsSUFDWixNQUEyQjtBQUFBLElBQzNCLFVBQVUsb0JBQUksSUFBeUI7QUFBQSxJQUN2QyxRQUFpQztBQUFBLElBQ2pDLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUNSLGlCQUFpQjtBQUFBLElBQ2pCLGtCQUFrQjtBQUFBLElBRTFCLFlBQVksZUFBZSxPQUFPO0FBQ2hDLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFNBQVMsT0FBc0I7QUFDcEMsV0FBSyxRQUFRO0FBQ2IsVUFBSSxLQUFLLE9BQU87QUFDZCxhQUFLLE1BQU0sUUFBUTtBQUNuQixZQUFJLENBQUMsU0FBUyxLQUFLLFlBQVksS0FBSyxNQUFNLFFBQVE7QUFDaEQsZUFBSyxNQUFNLEtBQUssRUFBRSxNQUFNLE1BQU07QUFBQSxVQUFDLENBQUM7QUFBQSxRQUNsQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixXQUFLLFNBQVMsQ0FBQyxLQUFLLEtBQUs7QUFDekIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBZTtBQUNwQixVQUFJLENBQUMsS0FBSyxLQUFLO0FBQ2IsY0FBTSxXQUFXLE9BQU8sZ0JBQWlCLE9BQWtFO0FBQzNHLFlBQUksVUFBVTtBQUNaLGVBQUssTUFBTSxJQUFJLFNBQVM7QUFBQSxRQUMxQjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLEtBQUssT0FBTyxLQUFLLElBQUksVUFBVSxhQUFhO0FBQzlDLGFBQUssSUFBSSxPQUFPLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDbEM7QUFDQSxVQUFJLENBQUMsS0FBSyxnQkFBZ0I7QUFDeEIsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxLQUFLLGVBQWU7QUFBQSxNQUMzQjtBQUNBLFVBQUksQ0FBQyxLQUFLLE9BQU87QUFDZixjQUFNLEtBQUssSUFBSSxNQUFNLCtCQUErQjtBQUNwRCxXQUFHLE9BQU87QUFDVixXQUFHLFNBQVM7QUFDWixXQUFHLFFBQVEsS0FBSztBQUNoQixhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQ0EsV0FBSyxXQUFXO0FBQ2hCLFVBQUksQ0FBQyxLQUFLLFNBQVMsS0FBSyxNQUFNLFFBQVE7QUFDcEMsYUFBSyxNQUFNLEtBQUssRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUNsQztBQUFBLElBQ0Y7QUFBQSxJQUVBLE1BQWMsaUJBQWdDO0FBQzVDLFVBQUksQ0FBQyxLQUFLLElBQUs7QUFDZixZQUFNLFVBQVUsT0FBTyxRQUFRLFNBQVM7QUFDeEMsWUFBTSxRQUFRO0FBQUEsUUFDWixRQUFRLElBQUksT0FBTyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ2hDLGNBQUk7QUFDRixrQkFBTSxPQUFPLE1BQU0sTUFBTSxHQUFHO0FBQzVCLGdCQUFJLENBQUMsS0FBSyxHQUFJO0FBQ2Qsa0JBQU0sTUFBTSxNQUFNLEtBQUssWUFBWTtBQUNuQyxnQkFBSSxDQUFDLEtBQUssSUFBSztBQUNmLGtCQUFNLFVBQVUsTUFBTSxLQUFLLElBQUksZ0JBQWdCLEdBQUc7QUFDbEQsaUJBQUssUUFBUSxJQUFJLEtBQUssT0FBTztBQUFBLFVBQy9CLFFBQVE7QUFBQSxVQUVSO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLEtBQUssS0FBYSxTQUFTLEtBQUssZUFBZSxHQUFXO0FBQy9ELFVBQUksS0FBSyxTQUFTLENBQUMsS0FBSyxZQUFZLENBQUMsS0FBSyxJQUFLO0FBQy9DLFlBQU0sTUFBTSxLQUFLLFFBQVEsSUFBSSxHQUFHO0FBQ2hDLFVBQUksQ0FBQyxJQUFLO0FBQ1YsVUFBSTtBQUNGLGNBQU0sTUFBTSxLQUFLLElBQUk7QUFDckIsWUFBSSxRQUFRLFFBQVE7QUFDbEIsY0FBSSxNQUFNLEtBQUssa0JBQWtCLE1BQU87QUFDeEMsZUFBSyxrQkFBa0I7QUFBQSxRQUN6QjtBQUNBLGNBQU0sTUFBTSxLQUFLLElBQUksbUJBQW1CO0FBQ3hDLFlBQUksU0FBUztBQUNiLFlBQUksYUFBYSxRQUFRO0FBQ3pCLGNBQU0sT0FBTyxLQUFLLElBQUksV0FBVztBQUNqQyxhQUFLLEtBQUssUUFBUTtBQUNsQixZQUFJLFFBQVEsSUFBSTtBQUNoQixhQUFLLFFBQVEsS0FBSyxJQUFJLFdBQVc7QUFDakMsWUFBSSxNQUFNLEdBQUc7QUFBQSxNQUNmLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRU8sU0FBUyxhQUEyQjtBQUV6QyxZQUFNLE9BQU8sT0FBTyxjQUFjLFFBQVEsS0FBSyxPQUFPLElBQUksT0FBTztBQUNqRSxXQUFLLEtBQUssUUFBUSxNQUFNLElBQUk7QUFBQSxJQUM5QjtBQUFBLEVBQ0Y7OztBQzdIQSxNQUFNLFdBQVc7QUFDakIsTUFBTSxpQkFBaUI7QUFFaEIsTUFBTSxlQUF5QjtBQUFBLElBQ3BDLGVBQWU7QUFBQSxJQUNmLFdBQVcsQ0FBQztBQUFBLElBQ1osV0FBVztBQUFBLElBQ1gsT0FBTztBQUFBLElBQ1AsaUJBQWlCO0FBQUEsRUFDbkI7QUFFQSxNQUFNLGlCQUFpQixvQkFBSSxJQUFvQjtBQUUvQyxXQUFTLGtCQUFrQixLQUFzQjtBQUMvQyxRQUFJO0FBQ0YsWUFBTSxNQUFNLE9BQU8sYUFBYSxRQUFRLEdBQUc7QUFDM0MsYUFBTyxNQUFNLEtBQUssTUFBTSxHQUFHLElBQUk7QUFBQSxJQUNqQyxRQUFRO0FBQ04sWUFBTSxNQUFNLGVBQWUsSUFBSSxHQUFHO0FBQ2xDLGFBQU8sTUFBTSxLQUFLLE1BQU0sR0FBRyxJQUFJO0FBQUEsSUFDakM7QUFBQSxFQUNGO0FBRUEsV0FBUyxtQkFBbUIsS0FBYSxPQUFzQjtBQUM3RCxVQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsUUFBSTtBQUNGLGFBQU8sYUFBYSxRQUFRLEtBQUssVUFBVTtBQUFBLElBQzdDLFFBQVE7QUFDTixxQkFBZSxJQUFJLEtBQUssVUFBVTtBQUFBLElBQ3BDO0FBQUEsRUFDRjtBQUVBLGlCQUFzQixlQUFrQztBQUN0RCxRQUFJLE1BQWU7QUFDbkIsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVM7QUFDWCxVQUFJO0FBQ0YsY0FBTSxVQUFVLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUNuRixjQUFNLE1BQU0sUUFBUSxLQUFLLENBQUMsUUFBUSxJQUFjLFVBQVUsTUFBUyxHQUFHLE9BQU8sQ0FBQztBQUFBLE1BQ2hGLFFBQVE7QUFDTixjQUFNO0FBQUEsTUFDUjtBQUFBLElBQ0YsT0FBTztBQUNMLFlBQU0sa0JBQWtCLFFBQVE7QUFBQSxJQUNsQztBQUVBLFFBQUksQ0FBQyxPQUFPLE9BQU8sUUFBUSxVQUFVO0FBQ25DLGFBQU8sZ0JBQWdCLFlBQVk7QUFBQSxJQUNyQztBQUVBLFVBQU0sTUFBTTtBQUNaLFVBQU0sWUFBb0MsQ0FBQztBQUMzQyxRQUFJLElBQUksYUFBYSxPQUFPLElBQUksY0FBYyxVQUFVO0FBQ3RELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQUksU0FBUyxHQUFHO0FBQ2xELGNBQU0sTUFBTSxPQUFPLENBQUM7QUFDcEIsWUFBSSxPQUFPLFVBQVUsR0FBRyxLQUFLLE9BQU8sTUFBTSxZQUFZLE9BQU8sU0FBUyxDQUFDLEdBQUc7QUFDeEUsb0JBQVUsR0FBRyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxDQUFDLENBQUMsQ0FBQztBQUFBLFFBQ3pEO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxXQUFPO0FBQUEsTUFDTCxlQUFlO0FBQUEsTUFDZjtBQUFBLE1BQ0EsV0FBVyxPQUFPLElBQUksY0FBYyxZQUFZLE9BQU8sU0FBUyxJQUFJLFNBQVMsSUFBSSxJQUFJLFlBQVk7QUFBQSxNQUNqRyxPQUFPLFFBQVEsSUFBSSxLQUFLO0FBQUEsTUFDeEIsaUJBQ0UsT0FBTyxJQUFJLG9CQUFvQixZQUFZLE9BQU8sU0FBUyxJQUFJLGVBQWUsSUFDMUUsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLElBQUksZUFBZSxDQUFDLElBQzNDO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7QUFFQSxpQkFBc0IsZ0JBQWdCLE1BQStCO0FBQ25FLFVBQU0sVUFBVSxPQUFPLFlBQVk7QUFDbkMsUUFBSSxTQUFTO0FBQ1gsVUFBSTtBQUNGLGNBQU0sUUFBUSxJQUFJLFVBQVUsSUFBSTtBQUNoQyxjQUFNLFFBQVEsSUFBSSxnQkFBZ0IsS0FBSyxTQUFTO0FBQUEsTUFDbEQsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGLE9BQU87QUFDTCx5QkFBbUIsVUFBVSxJQUFJO0FBQUEsSUFDbkM7QUFBQSxFQUNGO0FBRU8sV0FBUyxpQkFBaUIsYUFBeUM7QUFDeEUsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVMsWUFBWTtBQUN2QixhQUFPLFFBQVE7QUFBQSxRQUNiLE1BQU07QUFDSixnQkFBTSxPQUFPLFlBQVk7QUFDekIsaUJBQU87QUFBQSxZQUNMLENBQUMsUUFBUSxHQUFHO0FBQUEsWUFDWixDQUFDLGNBQWMsR0FBRyxLQUFLO0FBQUEsVUFDekI7QUFBQSxRQUNGO0FBQUEsUUFDQSxFQUFFLFlBQVksS0FBTTtBQUFBLE1BQ3RCO0FBQUEsSUFDRjtBQUNBLFdBQU8sTUFBTTtBQUFBLElBQUM7QUFBQSxFQUNoQjs7O0FDdEdPLE1BQU0saUJBQWlCO0FBQ3ZCLE1BQU0saUJBQWlCO0FBRTlCLFdBQVMsYUFDUCxJQUNBLE1BQ0EsYUFDQSxVQUNBLFVBQ0EsY0FDQSxjQUNBLGNBQ0EsZ0JBQ0EsTUFDQSxLQUNnQjtBQUNoQixVQUFNLGdCQUFnQixRQUFTLGVBQWUsZUFBZ0IsY0FBYyxRQUFRLENBQUMsQ0FBQztBQUN0RixXQUFPO0FBQUEsTUFDTDtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFlBQThCO0FBQUEsSUFDekM7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVPLFdBQVMsWUFBWSxPQUErQjtBQUN6RCxRQUFJLFFBQVEsVUFBVSxRQUFRO0FBQzVCLGFBQU8sVUFBVSxLQUFLO0FBQUEsSUFDeEI7QUFFQSxVQUFNLE9BQU8sUUFBUSxNQUFNO0FBQzNCLFVBQU0sU0FBUyxDQUFDLE1BQWM7QUFDNUIsWUFBTSxJQUFJLEtBQUssSUFBSSxPQUFPLElBQUksS0FBSyxJQUFJO0FBQ3ZDLGFBQU8sSUFBSSxLQUFLLE1BQU0sQ0FBQztBQUFBLElBQ3pCO0FBQ0EsVUFBTSxTQUFTLFFBQVEsTUFBTTtBQUM3QixVQUFNLGVBQWUsT0FBTyxDQUFDLElBQUksTUFBTSxLQUFPO0FBQzlDLFVBQU0sZUFBZSxPQUFPLENBQUMsSUFBSSxPQUFPLFFBQVE7QUFFaEQsVUFBTSxXQUFXLEtBQUssS0FBSyxNQUFNLE9BQU8sQ0FBQyxJQUFJLEVBQUU7QUFDL0MsVUFBTSxPQUFRLFdBQVcsZUFBZ0I7QUFDekMsVUFBTSxlQUFlLFFBQVEsS0FBSyxNQUFNLE9BQU8sR0FBRyxJQUFJLEtBQUssUUFBUSxDQUFDLENBQUM7QUFDckUsVUFBTSxPQUFPLFNBQVMsT0FBTyxRQUFRLENBQUMsRUFBRSxTQUFTLEdBQUcsR0FBRyxDQUFDO0FBQ3hELFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQTtBQUFBLE1BQ0EsU0FBUyxpQkFBWTtBQUFBLE1BQ3JCLFNBQVMsc0JBQXNCO0FBQUEsTUFDL0IsU0FBUyxTQUFTO0FBQUEsTUFDbEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsS0FBSyxJQUFJLE1BQU0sT0FBTyxRQUFRLEtBQUssSUFBSTtBQUFBLE1BQ3ZDLFNBQ0ksMkVBQ0E7QUFBQSxNQUNKLFNBQVMsT0FBTztBQUFBLElBQ2xCO0FBQUEsRUFDRjtBQU1PLFdBQVMsVUFBVSxVQUEwQixTQUF5QjtBQUMzRSxVQUFNLEtBQUs7QUFDWCxVQUFNLEtBQUssU0FBUztBQUNwQixVQUFNLEtBQUssS0FBSyxJQUFJLEdBQUcsT0FBTztBQUM5QixVQUFNLE9BQU8sS0FBSztBQUNsQixVQUFNLEtBQU0sU0FBUyxlQUFlLEtBQU07QUFDMUMsVUFBTSxLQUFNLFNBQVMsZUFBZSxLQUFNO0FBRTFDLFFBQUksU0FBUyxhQUFhLFVBQVU7QUFFbEMsWUFBTSxRQUFRLEtBQUs7QUFDbkIsWUFBTSxRQUFRLE9BQU8sUUFBUSxLQUFLLEtBQUssUUFBUSxRQUFRLElBQUksRUFBRTtBQUM3RCxhQUFPLFFBQVEsQ0FBQyxLQUFLLE1BQU0sS0FBSyxJQUFJLE9BQU8sS0FBSyxDQUFDLENBQUM7QUFBQSxJQUNwRDtBQUlBLFVBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxFQUFFLFNBQVMsT0FBTyxLQUFLO0FBQy9DLFFBQUksS0FBSztBQUNULFFBQUksS0FBSztBQUNULGFBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLFlBQU0sTUFBTSxPQUFPLEtBQUs7QUFDeEIsWUFBTSxJQUFJLEtBQUssSUFBSSxJQUFJLENBQUMsR0FBRztBQUMzQixZQUFNLElBQUksSUFBSSxLQUFLLEtBQUssSUFBSyxLQUFLLE1BQU8sSUFBSTtBQUU3QyxVQUFJLElBQUksR0FBRztBQUNULGFBQUs7QUFBQSxNQUNQLE9BQU87QUFDTCxhQUFLO0FBQUEsTUFDUDtBQUFBLElBQ0Y7QUFDQSxXQUFPLFFBQVEsT0FBTyxLQUFLLEdBQUc7QUFBQSxFQUNoQztBQUVBLFdBQVMsUUFBUSxJQUFvQjtBQUNuQyxXQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLEVBQ3JDO0FBaUJPLFdBQVMsc0JBQ2QsVUFDQSxTQUNBLElBQ0EsZ0JBQWdCLEdBQ0M7QUFDakIsVUFBTSxTQUFTLFVBQVUsU0FBUztBQUNsQyxVQUFNLFlBQVksU0FBUztBQUczQixVQUFNLFNBQVM7QUFDZixVQUFNLFNBQVM7QUFDZixVQUFNLFNBQVM7QUFDZixVQUFNLFNBQVM7QUFHZixVQUFNLFFBQVE7QUFDZCxVQUFNLFFBQVE7QUFDZCxVQUFNLFFBQVE7QUFDZCxVQUFNLFFBQVE7QUFHZCxVQUFNLE9BQU87QUFDYixVQUFNLE9BQU87QUFDYixVQUFNLE9BQU87QUFDYixVQUFNLE9BQU87QUFFYixRQUFJLGFBQWEsT0FBTyxNQUFNLE9BQU87QUFFbkMsWUFBTSxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLFlBQVksT0FBTyxDQUFHLENBQUM7QUFDMUQsYUFBTztBQUFBLFFBQ0wsR0FBRyxLQUFLLE1BQU0sU0FBUyxPQUFPLFVBQVUsT0FBTyxPQUFPLEVBQUU7QUFBQSxRQUN4RCxHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sVUFBVSxPQUFPLE9BQU8sRUFBRTtBQUFBLFFBQ3hELEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxVQUFVLE9BQU8sT0FBTyxFQUFFO0FBQUEsUUFDeEQsT0FBTyxTQUFTLE9BQU8sVUFBVSxPQUFPLE9BQU87QUFBQSxRQUMvQyxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxRQUFJLGFBQWEsUUFBUSxZQUFZLE9BQU8sTUFBTSxLQUFLO0FBRXJELFlBQU0sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxZQUFZLE9BQU8sR0FBRyxDQUFDO0FBQzFELGFBQU87QUFBQSxRQUNMLEdBQUcsS0FBSyxNQUFNLFVBQVUsUUFBUSxXQUFXLE9BQU8sT0FBTyxFQUFFO0FBQUEsUUFDM0QsR0FBRyxLQUFLLE1BQU0sVUFBVSxRQUFRLFdBQVcsT0FBTyxPQUFPLEVBQUU7QUFBQSxRQUMzRCxHQUFHLEtBQUssTUFBTSxVQUFVLFFBQVEsV0FBVyxPQUFPLE9BQU8sRUFBRTtBQUFBLFFBQzNELE9BQU8sVUFBVSxRQUFRLFdBQVcsT0FBTyxPQUFPO0FBQUEsUUFDbEQsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBR0EsVUFBTSxRQUFRLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxHQUFHLGFBQWEsQ0FBQztBQUN2RCxRQUFJLFFBQVEsTUFBTTtBQUNoQixhQUFPO0FBQUEsUUFDTCxHQUFHLEtBQUssTUFBTSxVQUFVLFFBQVEsVUFBVSxLQUFLO0FBQUEsUUFDL0MsR0FBRyxLQUFLLE1BQU0sVUFBVSxRQUFRLFVBQVUsS0FBSztBQUFBLFFBQy9DLEdBQUcsS0FBSyxNQUFNLFVBQVUsUUFBUSxVQUFVLEtBQUs7QUFBQSxRQUMvQyxPQUFPLFVBQVUsUUFBUSxVQUFVLFFBQVE7QUFBQSxRQUMzQyxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxXQUFPO0FBQUEsTUFDTCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFNTyxXQUFTLHFCQUNkLFVBQ0Esa0JBQ2tCO0FBQ2xCLFVBQU0sU0FBUyxLQUFLLElBQUksTUFBTSxnQkFBZ0I7QUFDOUMsVUFBTSxVQUFXLFNBQVMsZUFBZSxTQUFVLFNBQVM7QUFDNUQsVUFBTSxlQUFlLE9BQU8sUUFBUSxRQUFRLENBQUMsQ0FBQztBQUU5QyxVQUFNLGFBQWEsb0JBQUksSUFBWSxDQUFDLFlBQVksQ0FBQztBQUNqRCxVQUFNLGNBQWM7QUFBQTtBQUFBLE1BRWpCLFNBQVMsZUFBZSxTQUFTLGVBQWdCO0FBQUE7QUFBQSxNQUVsRCxVQUFVO0FBQUE7QUFBQSxNQUVWLFVBQVU7QUFBQTtBQUFBLE1BRVYsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLElBQ1o7QUFFQSxlQUFXLEtBQUssYUFBYTtBQUMzQixVQUFJLFdBQVcsUUFBUSxFQUFHO0FBQzFCLFlBQU0sSUFBSSxPQUFPLEtBQUssSUFBSSxNQUFPLEtBQUssSUFBSSxNQUFNLENBQUMsQ0FBQyxFQUFFLFFBQVEsQ0FBQyxDQUFDO0FBQzlELFVBQUksS0FBSyxJQUFJLElBQUksWUFBWSxLQUFLLE1BQU87QUFDdkMsbUJBQVcsSUFBSSxDQUFDO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBRUEsV0FBTyxXQUFXLE9BQU8sR0FBRztBQUMxQixZQUFNLElBQUksUUFBUSxlQUFlLFFBQVEsV0FBVyxNQUFNLFFBQVEsQ0FBQyxDQUFDO0FBQ3BFLGlCQUFXLElBQUksQ0FBQztBQUFBLElBQ2xCO0FBRUEsVUFBTSxPQUF5QixNQUFNLEtBQUssVUFBVSxFQUFFLElBQUksQ0FBQyxTQUFTO0FBQUEsTUFDbEUsT0FBTztBQUFBLE1BQ1AsT0FBTyxHQUFHLElBQUksUUFBUSxDQUFDLENBQUM7QUFBQSxNQUN4QixXQUFXLEtBQUssSUFBSSxNQUFNLFlBQVksSUFBSTtBQUFBLElBQzVDLEVBQUU7QUFHRixVQUFNLE9BQU8sS0FBSyxNQUFNLFNBQVMsR0FBRyxJQUFJLFNBQVMsS0FBSztBQUN0RCxTQUFLLEtBQUssQ0FBQyxHQUFHLE1BQU07QUFDbEIsWUFBTSxLQUFLLEtBQUssSUFBSSxFQUFFLFFBQVEsT0FBTyxJQUFJLElBQUk7QUFDN0MsWUFBTSxLQUFLLEtBQUssSUFBSSxFQUFFLFFBQVEsT0FBTyxJQUFJLElBQUk7QUFDN0MsYUFBTyxLQUFLO0FBQUEsSUFDZCxDQUFDO0FBRUQsV0FBTztBQUFBLEVBQ1Q7QUFFTyxXQUFTLGlCQUNkLFVBQ0Esa0JBQ0Esa0JBQ0Esb0JBQ2dCO0FBQ2hCLFVBQU0sU0FBUyxtQkFBbUIsU0FBUztBQUMzQyxVQUFNLFlBQVksU0FBUztBQUMzQixVQUFNLGVBQWUsS0FBSyxJQUFJLFNBQVM7QUFDdkMsVUFBTSxrQkFBa0IsYUFBYTtBQUNyQyxVQUFNLG1CQUFvQixTQUFTLGVBQWUsbUJBQW9CLFNBQVM7QUFFL0UsUUFBSSxRQUFtQjtBQUN2QixRQUFJLGVBQWU7QUFDbkIsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxDQUFDLG1CQUFtQixnQkFBZ0IsT0FBTyxvQkFBb0I7QUFDakUsY0FBUTtBQUNSLHFCQUFlO0FBQ2Ysc0JBQ0UsZUFBZSxPQUNYLGlFQUNBLFVBQVUsYUFBYSxRQUFRLENBQUMsQ0FBQztBQUFBLElBQ3pDLFdBQVcsQ0FBQyxtQkFBbUIsZ0JBQWdCLEtBQUs7QUFDbEQsY0FBUTtBQUNSLHFCQUFlLHFCQUFxQixtQkFBbUI7QUFDdkQsc0JBQWdCLHFCQUNaLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxRQUFRLENBQUMsQ0FBQyxVQUFVLGFBQWEsSUFBSSxTQUFTLFFBQVEsa0JBQ3JGLDJEQUF3RCxpQkFBaUIsUUFBUSxDQUFDLENBQUM7QUFBQSxJQUN6RixXQUFXLG1CQUFtQixnQkFBZ0IsT0FBTyxvQkFBb0I7QUFDdkUsY0FBUTtBQUNSLHFCQUFlO0FBQ2Ysc0JBQWdCLGVBQWUsVUFBVSxRQUFRLENBQUMsQ0FBQztBQUFBLElBQ3JELE9BQU87QUFDTCxjQUFRO0FBQ1IscUJBQWUsa0JBQWtCLG9DQUErQjtBQUNoRSxzQkFBZ0Isa0JBQ1osZUFBZSxVQUFVLFFBQVEsQ0FBQyxDQUFDLHdEQUNuQyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxJQUMvQztBQUVBLFVBQU0saUJBQWlCLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxNQUFNLGVBQWUsR0FBRyxDQUFDO0FBQ3pFLFVBQU0sWUFBWSxxQkFBcUIsTUFBTTtBQUM3QyxVQUFNLFlBQVksVUFBVSxJQUFJLE1BQU0sVUFBVSxJQUFJLE1BQU07QUFDMUQsVUFBTSxlQUFlLGlCQUFpQixZQUFZO0FBRWxELFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQTtBQUFBLE1BQ0EsZUFBZSxTQUFTO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsY0FBYyxTQUFTO0FBQUEsTUFDdkI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDL1dPLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ2Y7QUFBQSxJQUNEO0FBQUEsSUFFUCxZQUFZQSxTQUEyQjtBQUNyQyxZQUFNLE1BQU1BLFFBQU8sV0FBVyxJQUFJO0FBQ2xDLFVBQUksQ0FBQyxLQUFLO0FBQ1IsY0FBTSxJQUFJLE1BQU0sd0NBQXdDO0FBQUEsTUFDMUQ7QUFDQSxXQUFLLE1BQU07QUFDWCxXQUFLLFNBQVMsS0FBSyxjQUFjQSxRQUFPLGVBQWUsTUFBTUEsUUFBTyxnQkFBZ0IsR0FBRztBQUFBLElBQ3pGO0FBQUEsSUFFTyxjQUFjLE9BQWUsUUFBMkI7QUFDN0QsWUFBTSxhQUFhLFNBQVMsUUFBUTtBQUNwQyxZQUFNLFVBQVUsYUFBYSxLQUFLO0FBQ2xDLFlBQU0sYUFBYSxhQUFhLE1BQU07QUFDdEMsWUFBTSxVQUFVLEtBQUssSUFBSSxLQUFLLFNBQVMsVUFBVSxVQUFVO0FBRTNELFVBQUksWUFBWTtBQUVkLGNBQU1DLGNBQWEsUUFBUTtBQUMzQixjQUFNQyxlQUFjLFVBQVUsVUFBVTtBQUN4QyxjQUFNQyxrQkFBaUIsVUFBVSxVQUFVO0FBQzNDLGNBQU1DLGdCQUFlLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLFFBQVEsS0FBSyxDQUFDO0FBQzdELGNBQU1DLGFBQVlGLGtCQUFpQixVQUFVO0FBQzdDLGNBQU1HLFFBQU9ELGFBQVksVUFBVTtBQUVuQyxjQUFNRSxhQUFZRCxRQUFPLFVBQVU7QUFDbkMsY0FBTUUsZ0JBQWUsVUFBVSxVQUFVO0FBQ3pDLGNBQU1DLGtCQUFpQixLQUFLLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxRQUFRLElBQUksQ0FBQztBQUMvRCxjQUFNQyxrQkFBaUJELGtCQUFpQjtBQUV4QyxjQUFNRSxZQUFXRixrQkFBaUI7QUFDbEMsY0FBTUcsWUFBVyxLQUFLLElBQUksSUFBSSxVQUFVLElBQUk7QUFDNUMsY0FBTUMsZUFBb0I7QUFBQSxVQUN4QixHQUFHWixjQUFhVSxZQUFXO0FBQUEsVUFDM0IsR0FBR0gsZ0JBQWU7QUFBQSxVQUNsQixHQUFHRztBQUFBLFVBQ0gsR0FBR0M7QUFBQSxRQUNMO0FBRUEsY0FBTSxRQUFRLFFBQVE7QUFDdEIsY0FBTUUsU0FBUSxRQUFRLFFBQVE7QUFDOUIsY0FBTUMsU0FBUSxLQUFLLElBQUksVUFBVSxNQUFNLEdBQUc7QUFDMUMsY0FBTUMsU0FBUSxXQUFXLFVBQVVELFVBQVM7QUFFNUMsZUFBTztBQUFBLFVBQ0w7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0EsWUFBQWQ7QUFBQSxVQUNBLGFBQUFDO0FBQUEsVUFDQSxnQkFBQUM7QUFBQSxVQUNBLGNBQUFDO0FBQUEsVUFDQSxXQUFBQztBQUFBLFVBQ0EsTUFBQUM7QUFBQSxVQUNBLFdBQUFDO0FBQUEsVUFDQSxjQUFBQztBQUFBLFVBQ0EsZ0JBQUFDO0FBQUEsVUFDQSxnQkFBQUM7QUFBQSxVQUNBLGFBQUFHO0FBQUEsVUFDQSxhQUFhLEVBQUUsR0FBRyxPQUFPLEdBQUdHLFFBQU8sR0FBR0YsUUFBTyxHQUFHQyxPQUFNO0FBQUEsVUFDdEQsYUFBYTtBQUFBLFlBQ1gsR0FBR2QsY0FBYTtBQUFBLFlBQ2hCLEdBQUdJLGFBQVk7QUFBQSxZQUNmLEdBQUc7QUFBQSxZQUNILEdBQUc7QUFBQSxVQUNMO0FBQUEsVUFDQSxVQUFVO0FBQUEsWUFDUixHQUFHSixjQUFhUSxrQkFBaUI7QUFBQSxZQUNqQyxHQUFHRjtBQUFBLFlBQ0gsR0FBR0Usa0JBQWlCO0FBQUEsWUFDcEIsR0FBR0QsZ0JBQWVEO0FBQUEsVUFDcEI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFlBQU0sYUFBYSxRQUFRO0FBQzNCLFlBQU0sY0FBYyxVQUFVLFVBQVU7QUFDeEMsWUFBTSxpQkFBaUIsVUFBVSxVQUFVO0FBQzNDLFlBQU0sZUFBZSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxVQUFVLEtBQUssQ0FBQztBQUMvRCxZQUFNLFlBQVksaUJBQWlCLFVBQVU7QUFDN0MsWUFBTSxPQUFPLFlBQVksVUFBVTtBQUVuQyxZQUFNLFlBQVksT0FBTyxVQUFVO0FBQ25DLFlBQU0sZUFBZSxVQUFVLFVBQVU7QUFDekMsWUFBTSxpQkFBaUIsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssVUFBVSxJQUFJLENBQUM7QUFDakUsWUFBTSxpQkFBaUIsaUJBQWlCO0FBRXhDLFlBQU0sV0FBVyxLQUFLLElBQUksS0FBSyxpQkFBaUIsSUFBSTtBQUNwRCxZQUFNLFdBQVcsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksVUFBVSxLQUFLLENBQUM7QUFDM0QsWUFBTSxjQUFvQjtBQUFBLFFBQ3hCLEdBQUcsYUFBYSxXQUFXO0FBQUEsUUFDM0IsR0FBRyxlQUFlO0FBQUEsUUFDbEIsR0FBRztBQUFBLFFBQ0gsR0FBRztBQUFBLE1BQ0w7QUFFQSxZQUFNLFdBQVcsS0FBSyxJQUFJLGFBQWEsV0FBVyxPQUFPLElBQUksUUFBUSxJQUFJO0FBQ3pFLFlBQU0sWUFBWSxRQUFRLEtBQUssSUFBSSxJQUFJLFFBQVEsSUFBSTtBQUNuRCxZQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssWUFBWSxRQUFRO0FBQ2hELFlBQU0sUUFBUSxLQUFLLElBQUksVUFBVSxNQUFNLEdBQUc7QUFDMUMsWUFBTSxRQUFRLFdBQVcsVUFBVSxTQUFTO0FBRTVDLGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsYUFBYSxFQUFFLEdBQUcsVUFBVSxHQUFHLE9BQU8sR0FBRyxPQUFPLEdBQUcsTUFBTTtBQUFBLFFBQ3pELGFBQWE7QUFBQSxVQUNYLEdBQUcsYUFBYTtBQUFBLFVBQ2hCLEdBQUcsWUFBWTtBQUFBLFVBQ2YsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFFBQ0w7QUFBQSxRQUNBLFVBQVU7QUFBQSxVQUNSLEdBQUcsYUFBYSxpQkFBaUI7QUFBQSxVQUNqQyxHQUFHO0FBQUEsVUFDSCxHQUFHLGlCQUFpQjtBQUFBLFVBQ3BCLEdBQUcsZUFBZTtBQUFBLFFBQ3BCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLE9BQU8sT0FBZSxRQUFzQjtBQUNqRCxXQUFLLFNBQVMsS0FBSyxjQUFjLE9BQU8sTUFBTTtBQUFBLElBQ2hEO0FBQUEsSUFFTyxPQUFPVSxNQUFnQztBQUM1QyxZQUFNLE1BQU0sS0FBSztBQUNqQixZQUFNLElBQUksS0FBSztBQUVmLFVBQUksS0FBSztBQUNULFdBQUssYUFBYSxLQUFLLEdBQUdBLElBQUc7QUFDN0IsV0FBSyxpQkFBaUIsS0FBSyxDQUFDO0FBQzVCLFdBQUssaUJBQWlCLEtBQUssR0FBR0EsSUFBRztBQUNqQyxXQUFLLDBCQUEwQixLQUFLLEdBQUdBLElBQUc7QUFDMUMsV0FBSyxvQkFBb0IsS0FBSyxHQUFHQSxJQUFHO0FBQ3BDLFdBQUssWUFBWSxLQUFLLEdBQUdBLElBQUc7QUFDNUIsV0FBSyxpQkFBaUIsS0FBSyxHQUFHQSxJQUFHO0FBQ2pDLFdBQUssY0FBYyxLQUFLLEdBQUdBLElBQUc7QUFDOUIsV0FBSyxhQUFhLEtBQUssR0FBR0EsSUFBRztBQUM3QixVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxhQUFhLEtBQStCLEdBQWNBLE1BQWdDO0FBRWhHLFlBQU0sS0FBSyxJQUFJO0FBQUEsUUFDYixFQUFFO0FBQUEsUUFDRixFQUFFLFNBQVM7QUFBQSxRQUNYO0FBQUEsUUFDQSxFQUFFLFFBQVE7QUFBQSxRQUNWLEVBQUUsU0FBUztBQUFBLFFBQ1gsS0FBSyxJQUFJLEVBQUUsT0FBTyxFQUFFLE1BQU0sSUFBSTtBQUFBLE1BQ2hDO0FBQ0EsU0FBRyxhQUFhLEdBQUcsU0FBUztBQUM1QixTQUFHLGFBQWEsTUFBTSxTQUFTO0FBQy9CLFNBQUcsYUFBYSxHQUFHLFNBQVM7QUFDNUIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsRUFBRSxPQUFPLEVBQUUsTUFBTTtBQUdwQyxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFlBQU0sT0FBTztBQUNiLFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSyxFQUFFLGFBQWEsTUFBTyxJQUFJLEVBQUUsT0FBTyxLQUFLLE1BQU07QUFDMUQsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksT0FBTyxHQUFHLEVBQUUsTUFBTTtBQUFBLE1BQ3hCO0FBQ0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxFQUFFLFFBQVEsS0FBSyxNQUFNO0FBQ3ZDLFlBQUksT0FBTyxHQUFHLENBQUM7QUFDZixZQUFJLE9BQU8sRUFBRSxPQUFPLENBQUM7QUFBQSxNQUN2QjtBQUNBLFVBQUksT0FBTztBQUdYLFlBQU0sU0FBUyxFQUFFLFlBQVksSUFBSSxFQUFFLFlBQVksSUFBSTtBQUNuRCxZQUFNLFlBQVksSUFBSSxxQkFBcUIsR0FBRyxRQUFRLEdBQUcsRUFBRSxNQUFNO0FBQ2pFLGdCQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLGdCQUFVLGFBQWEsTUFBTSxTQUFTO0FBQ3RDLGdCQUFVLGFBQWEsR0FBRyxTQUFTO0FBQ25DLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxRQUFRLEVBQUUsT0FBTyxFQUFFLFNBQVMsTUFBTTtBQUVsRCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxHQUFHLE1BQU07QUFDcEIsVUFBSSxPQUFPLEVBQUUsT0FBTyxNQUFNO0FBQzFCLFVBQUksT0FBTztBQUdYLFlBQU0sTUFBTUEsS0FBSSxhQUFhO0FBQzdCLFlBQU0sV0FBVyxJQUFJO0FBQUEsUUFDbkIsRUFBRTtBQUFBLFFBQ0YsRUFBRTtBQUFBLFFBQ0Y7QUFBQSxRQUNBLEVBQUU7QUFBQSxRQUNGLEVBQUU7QUFBQSxRQUNGLEVBQUUsaUJBQWlCO0FBQUEsTUFDckI7QUFDQSxlQUFTLGFBQWEsR0FBRyxRQUFRLElBQUksQ0FBQyxLQUFLLElBQUksQ0FBQyxLQUFLLElBQUksQ0FBQyxLQUFLLElBQUksVUFBVSxVQUFVLE9BQU8sSUFBSSxHQUFHO0FBQ3JHLGVBQVMsYUFBYSxHQUFHLGVBQWU7QUFDeEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUk7QUFBQSxRQUNGLEVBQUUsYUFBYSxFQUFFLGlCQUFpQjtBQUFBLFFBQ2xDLEVBQUUsZUFBZTtBQUFBLFFBQ2pCLEVBQUUsaUJBQWlCO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsaUJBQWlCLEtBQStCLEdBQW9CO0FBQzFFLFlBQU0sT0FBTyxFQUFFLGFBQWEsRUFBRSxpQkFBaUI7QUFDL0MsWUFBTSxTQUFTLEVBQUUsY0FBYztBQUMvQixZQUFNLFlBQVksRUFBRSxZQUFZLElBQUksRUFBRSxZQUFZO0FBR2xELFlBQU0sVUFBVSxJQUFJLHFCQUFxQixPQUFPLEdBQUcsR0FBRyxPQUFPLEdBQUcsQ0FBQztBQUNqRSxjQUFRLGFBQWEsR0FBRyxTQUFTO0FBQ2pDLGNBQVEsYUFBYSxNQUFNLFNBQVM7QUFDcEMsY0FBUSxhQUFhLEdBQUcsU0FBUztBQUNqQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLE9BQU8sS0FBSyxRQUFRLEdBQUcsWUFBWSxNQUFNO0FBR3RELFlBQU0sU0FBUyxFQUFFLGVBQWUsRUFBRSxpQkFBaUIsRUFBRSxlQUFlO0FBQ3BFLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsT0FBTyxHQUFHLFNBQVMsR0FBRyxJQUFJLEVBQUU7QUFDekMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxPQUFPLEdBQUcsU0FBUyxHQUFHLEVBQUUsYUFBYSxPQUFPLEVBQUUsZUFBZSxNQUFNLEdBQUcsQ0FBQztBQUdwRixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxFQUFFLGFBQWEsRUFBRSxlQUFlLE1BQU0sU0FBUyxDQUFDO0FBQzNELFVBQUksT0FBTyxFQUFFLGFBQWEsRUFBRSxlQUFlLE1BQU0sU0FBUyxDQUFDO0FBQzNELFVBQUksT0FBTyxFQUFFLGFBQWEsRUFBRSxlQUFlLE1BQU0sU0FBUyxDQUFDO0FBQzNELFVBQUksT0FBTyxFQUFFLGFBQWEsRUFBRSxlQUFlLE1BQU0sU0FBUyxDQUFDO0FBQzNELFVBQUksT0FBTztBQUFBLElBQ2I7QUFBQSxJQUVRLFlBQVksS0FBK0IsR0FBY0EsTUFBZ0M7QUFDL0YsWUFBTSxLQUFLLEVBQUU7QUFDYixZQUFNLEtBQUssRUFBRTtBQUNiLFlBQU0sT0FBTyxLQUFLLEtBQUs7QUFDdkIsWUFBTSxRQUFRLEtBQUssS0FBSztBQUN4QixZQUFNLE9BQU8sRUFBRTtBQUNmLFlBQU0sT0FBTyxFQUFFO0FBQ2YsWUFBTSxRQUFRLE9BQU87QUFHckIsWUFBTSxnQkFBZ0IsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsSUFBSUEsS0FBSSxnQkFBZ0IsY0FBYyxDQUFDO0FBQ3JGLFlBQU0sVUFBVSxPQUFPLE1BQU0sSUFBSSxrQkFBa0IsUUFBUTtBQUczRCxZQUFNLFVBQVUsSUFBSSxxQkFBcUIsTUFBTSxHQUFHLE9BQU8sQ0FBQztBQUMxRCxjQUFRLGFBQWEsR0FBRywyQkFBMkI7QUFDbkQsY0FBUSxhQUFhLE1BQU0sMkJBQTJCO0FBQ3RELGNBQVEsYUFBYSxLQUFLLDBCQUEwQjtBQUNwRCxjQUFRLGFBQWEsR0FBRywyQkFBMkI7QUFDbkQsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxPQUFPLEtBQUssU0FBUyxLQUFLLEdBQUcsT0FBTyxXQUFXLEVBQUUsT0FBTyxRQUFRLElBQUk7QUFHakYsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sT0FBTyxHQUFHLFVBQVUsQ0FBQztBQUNoQyxVQUFJLGlCQUFpQixJQUFJLFVBQVUsR0FBRyxRQUFRLEdBQUcsVUFBVSxDQUFDO0FBQzVELFVBQUksT0FBTztBQUdYLFVBQUlBLEtBQUksV0FBVyxhQUFhQSxLQUFJLFdBQVcsV0FBVztBQUN4RCxjQUFNLE9BQU8sUUFBUTtBQUNyQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixjQUFNLE9BQU87QUFDYixjQUFNLE9BQU87QUFDYixjQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sR0FBRyxLQUFLLElBQUksT0FBTyxPQUFPLEdBQUcsVUFBVSxPQUFPLENBQUMsQ0FBQztBQUM3RSxhQUFLLFVBQVUsS0FBSyxNQUFNLE1BQU0sTUFBTSxNQUFNLENBQUM7QUFDN0MsWUFBSSxLQUFLO0FBQ1QsWUFBSSxPQUFPO0FBRVgsWUFBSSxZQUFZO0FBQ2hCLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLGVBQWU7QUFDbkIsWUFBSSxTQUFTLEdBQUdBLEtBQUksY0FBYyxRQUFRLENBQUMsQ0FBQyxNQUFNLE9BQU8sR0FBRyxPQUFPLE9BQU8sSUFBSSxHQUFHO0FBR2pGLFlBQUksY0FBYztBQUNsQixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sUUFBUSxHQUFHLE9BQU87QUFDN0IsWUFBSSxPQUFPLE1BQU0sT0FBTyxPQUFPLENBQUM7QUFDaEMsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUdBLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBRWQsVUFBSSxPQUFPLE9BQU8sR0FBRyxJQUFJO0FBQ3pCLFVBQUksT0FBTyxNQUFNLE9BQU8sQ0FBQztBQUN6QixVQUFJLE9BQU8sTUFBTSxJQUFJO0FBQ3JCLFVBQUksT0FBTyxLQUFLLEtBQUssRUFBRSxJQUFJO0FBQzNCLFVBQUksT0FBTyxRQUFRLEdBQUcsSUFBSTtBQUMxQixVQUFJLE9BQU8sT0FBTyxPQUFPLENBQUM7QUFDMUIsVUFBSSxPQUFPLE9BQU8sSUFBSTtBQUN0QixVQUFJLE9BQU8sS0FBSyxLQUFLLEVBQUUsSUFBSTtBQUMzQixVQUFJLE9BQU87QUFHWCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxPQUFPLEtBQUssT0FBTyxDQUFDO0FBQy9CLFVBQUksT0FBTyxPQUFPLEtBQUssT0FBTyxDQUFDO0FBQy9CLFVBQUksT0FBTztBQUVYLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLFFBQVEsR0FBRyxPQUFPLENBQUM7QUFDOUIsVUFBSSxPQUFPLFFBQVEsR0FBRyxPQUFPLENBQUM7QUFDOUIsVUFBSSxPQUFPO0FBR1gsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixlQUFTLEtBQUssR0FBRyxNQUFNLElBQUksTUFBTSxHQUFHO0FBQ2xDLGNBQU0sSUFBSSxPQUFPLEtBQU0sS0FBSyxrQkFBbUIsUUFBUTtBQUN2RCxjQUFNLFVBQVUsS0FBSyxPQUFPO0FBQzVCLGNBQU0sVUFBVSxVQUFVLEtBQUssT0FBTyxLQUFLO0FBQzNDLFlBQUksY0FBYyxVQUFVLDhCQUE4QjtBQUMxRCxZQUFJLFlBQVksVUFBVSxNQUFNO0FBQ2hDLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxPQUFPLEdBQUcsQ0FBQztBQUN0QixZQUFJLE9BQU8sT0FBTyxJQUFJLFNBQVMsQ0FBQztBQUNoQyxZQUFJLE9BQU87QUFFWCxZQUFJLFdBQVcsQ0FBQyxFQUFFLFlBQVk7QUFDNUIsY0FBSSxZQUFZO0FBQ2hCLGNBQUksU0FBUyxHQUFHLEVBQUUsSUFBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQ25DO0FBQUEsTUFDRjtBQUdBLFVBQUlBLEtBQUksVUFBVSxNQUFNO0FBQ3RCLGNBQU0sYUFBYSxLQUFLQSxLQUFJLFVBQVU7QUFDdEMsY0FBTSxVQUFVLElBQUkscUJBQXFCLElBQUksRUFBRSxNQUFNLEdBQUcsSUFBSSxFQUFFLE1BQU0sVUFBVTtBQUM5RSxnQkFBUSxhQUFhLEdBQUcsdUJBQXVCLE9BQU9BLEtBQUksT0FBTyxHQUFHO0FBQ3BFLGdCQUFRLGFBQWEsTUFBTSxzQkFBc0IsT0FBT0EsS0FBSSxPQUFPLEdBQUc7QUFDdEUsZ0JBQVEsYUFBYSxHQUFHLHVCQUF1QjtBQUMvQyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksRUFBRSxNQUFNLFlBQVksR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM5QyxZQUFJLEtBQUs7QUFHVCxZQUFJLFlBQVksdUJBQXVCLE1BQU0sTUFBTUEsS0FBSSxPQUFPO0FBQzlELFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLEVBQUUsT0FBTyxHQUFHLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUMzQyxZQUFJLEtBQUs7QUFBQSxNQUNYO0FBR0EsV0FBSyxhQUFhLEtBQUssSUFBSSxFQUFFLFdBQVcsSUFBSUEsS0FBSSxTQUFTO0FBQUEsSUFDM0Q7QUFBQSxJQUVRLGFBQ04sS0FDQSxJQUNBLElBQ0EsSUFDQSxXQUNNO0FBRU4sVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsV0FBSyxVQUFVLEtBQUssS0FBSyxLQUFLLE1BQU0sS0FBSyxHQUFHLEtBQUssTUFBTSxJQUFJLENBQUM7QUFDNUQsVUFBSSxLQUFLO0FBQ1QsVUFBSSxPQUFPO0FBR1gsVUFBSSxLQUFLO0FBQ1QsVUFBSSxVQUFVLEtBQUssS0FBSyxNQUFNLEVBQUU7QUFDaEMsWUFBTSxRQUFRLGFBQWEsS0FBSyxLQUFLO0FBQ3JDLFVBQUksT0FBTyxLQUFLO0FBR2hCLFlBQU0sY0FBYyxZQUFZLE9BQU8sWUFBWSxZQUFZLE9BQU8sWUFBWTtBQUNsRixVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixXQUFLLFVBQVUsS0FBSyxLQUFLLE1BQU0sSUFBSSxHQUFHLEdBQUc7QUFDekMsVUFBSSxLQUFLO0FBQ1QsVUFBSSxPQUFPO0FBR1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2pDLFVBQUksS0FBSztBQUNULFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLDBCQUNOLEtBQ0EsR0FDQUEsTUFDTTtBQUNOLFlBQU0sS0FBSyxFQUFFO0FBQ2IsWUFBTSxpQkFBaUIsS0FBSyx1QkFBdUIsR0FBR0EsSUFBRztBQUd6RCxVQUFJQSxLQUFJLFdBQVcsYUFBYUEsS0FBSSxhQUFhLFFBQVFBLEtBQUksZ0JBQWdCLGdCQUFnQjtBQUMzRixjQUFNLFVBQVUsT0FBT0EsS0FBSSxZQUFZLFFBQVE7QUFDL0MsY0FBTSxPQUFPQSxLQUFJLGVBQWVBLEtBQUksZUFBZSxJQUFJLEtBQUssSUFBSUEsS0FBSSxVQUFVLEVBQUUsSUFBSSxNQUFNO0FBQzFGLGNBQU0sT0FBTyxJQUFJLHFCQUFxQixHQUFHLEVBQUUsTUFBTSxHQUFHLGNBQWM7QUFDbEUsYUFBSyxhQUFhLEdBQUcsMkJBQTJCO0FBQ2hELGFBQUssYUFBYSxHQUFHLDJCQUEyQjtBQUNoRCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxJQUFJLEVBQUUsT0FBTyxDQUFDO0FBQ3pCLFlBQUksaUJBQWlCLEtBQUssT0FBTyxFQUFFLE9BQU8sa0JBQWtCLEtBQUssS0FBSyxPQUFPLEtBQUssY0FBYztBQUNoRyxZQUFJLE9BQU87QUFBQSxNQUNiO0FBR0EsaUJBQVcsS0FBS0EsS0FBSSxjQUFjO0FBQ2hDLGNBQU0sSUFBSSxLQUFLLEVBQUUsSUFBSTtBQUNyQixjQUFNLElBQUksRUFBRSxPQUFPLElBQUksRUFBRSxLQUFLLGlCQUFpQixFQUFFLE9BQU87QUFDeEQsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxHQUFHLElBQUksRUFBRSxTQUFTLElBQUk7QUFDakMsWUFBSSxpQkFBaUIsSUFBSSxFQUFFLFFBQVEsR0FBRyxHQUFHLElBQUksRUFBRSxNQUFNO0FBQ3JELFlBQUksaUJBQWlCLElBQUksRUFBRSxRQUFRLEdBQUcsR0FBRyxJQUFJLEVBQUUsU0FBUyxJQUFJO0FBQzVELFlBQUksS0FBSztBQUdULFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxFQUFFLFNBQVMsTUFBTSxHQUFHLEVBQUUsU0FBUyxNQUFNLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDL0QsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUF1QixHQUFjQSxNQUFrQztBQUM3RSxZQUFNLFdBQVcsRUFBRSxhQUFhLEVBQUUsZUFBZSxFQUFFLGFBQWE7QUFDaEUsWUFBTSxRQUFRLEVBQUUsZUFBZTtBQUMvQixZQUFNLFdBQVcsS0FBSyxJQUFJLE1BQU0sT0FBUUEsS0FBSSxnQkFBZ0IsaUJBQWtCLElBQUk7QUFDbEYsYUFBTyxFQUFFLGVBQWUsUUFBUTtBQUFBLElBQ2xDO0FBQUEsSUFFUSxvQkFDTixLQUNBLEdBQ0FBLE1BQ007QUFDTixZQUFNLEtBQUssRUFBRTtBQUNiLFlBQU0sT0FBTyxFQUFFO0FBQ2YsWUFBTSxPQUFPLEVBQUU7QUFDZixZQUFNLFdBQVcsRUFBRSxpQkFBaUI7QUFDcEMsWUFBTSxXQUFXLEVBQUUsaUJBQWlCO0FBQ3BDLFlBQU0sV0FBVyxRQUFRLE9BQU8sUUFBUTtBQUN4QyxZQUFNLE9BQU8sS0FBSyx1QkFBdUIsR0FBR0EsSUFBRztBQUcvQyxZQUFNLGlCQUFpQixDQUFDLFFBQVEsTUFBTTtBQUNwQyxZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sS0FBSyxXQUFXLE9BQU8sSUFBSTtBQUN0QyxZQUFJLE9BQU8sS0FBSyxXQUFXLE9BQU8sUUFBUTtBQUMxQyxZQUFJLE9BQU8sS0FBSyxXQUFXLE9BQU8sT0FBTyxFQUFFO0FBQzNDLFlBQUksaUJBQWlCLEtBQUssV0FBVyxPQUFPLE9BQU8sT0FBTyxLQUFLLFdBQVcsS0FBSyxPQUFPLE9BQU8sS0FBSztBQUNsRyxZQUFJLE9BQU8sS0FBSyxXQUFXLEtBQUssT0FBTyxPQUFPLEtBQUs7QUFDbkQsWUFBSSxpQkFBaUIsS0FBSyxXQUFXLE9BQU8sT0FBTyxPQUFPLEtBQUssV0FBVyxPQUFPLE9BQU8sRUFBRTtBQUMxRixZQUFJLE9BQU8sS0FBSyxXQUFXLE9BQU8sUUFBUTtBQUMxQyxZQUFJLE9BQU8sS0FBSyxXQUFXLE9BQU8sSUFBSTtBQUFBLE1BQ3hDO0FBR0EsVUFBSSxLQUFLO0FBQ1QscUJBQWUsQ0FBQztBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLEtBQUs7QUFFVCxZQUFNLE1BQU1BLEtBQUksYUFBYTtBQUM3QixZQUFNLFdBQVcsS0FBSyxJQUFJQSxLQUFJLFVBQVUsS0FBSyxNQUFNQSxLQUFJLGNBQWM7QUFHckUsWUFBTSxVQUFVLElBQUkscUJBQXFCLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFDekQsY0FBUSxhQUFhLEdBQUcsUUFBUSxJQUFJLENBQUMsS0FBSyxJQUFJLENBQUMsS0FBSyxJQUFJLENBQUMsS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJLFFBQVEsSUFBSSxDQUFDLEdBQUc7QUFDakcsY0FBUSxhQUFhLEdBQUcsUUFBUSxLQUFLLElBQUksR0FBRyxJQUFJLElBQUksRUFBRSxDQUFDLEtBQUssS0FBSyxJQUFJLEdBQUcsSUFBSSxJQUFJLEVBQUUsQ0FBQyxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksSUFBSSxFQUFFLENBQUMsS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJLFFBQVEsSUFBSSxDQUFDLEdBQUc7QUFFdkosVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxLQUFLLFdBQVcsSUFBSSxPQUFPLEVBQUU7QUFDeEMsVUFBSSxPQUFPLEtBQUssV0FBVyxJQUFJLE9BQU8sUUFBUTtBQUM5QyxVQUFJO0FBQUEsUUFDRixLQUFLLFdBQVc7QUFBQSxRQUNoQixPQUFPLFdBQVc7QUFBQSxRQUNsQixLQUFLLFdBQVc7QUFBQSxRQUNoQixPQUFPLFdBQVc7QUFBQSxRQUNsQixLQUFLLFdBQVc7QUFBQSxRQUNoQixPQUFPO0FBQUEsTUFDVDtBQUNBLFVBQUksT0FBTyxLQUFLLFdBQVcsSUFBSSxPQUFPLEVBQUU7QUFDeEMsVUFBSSxVQUFVO0FBQ2QsVUFBSSxLQUFLO0FBR1QsaUJBQVcsS0FBS0EsS0FBSSxZQUFZO0FBQzlCLGNBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxJQUFJLEVBQUUsT0FBTyxFQUFFLE9BQU87QUFDL0MsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJLEVBQUUsSUFBSSxXQUFXO0FBQ3JELGNBQU0sS0FBSyxPQUFPLEVBQUUsS0FBSyxPQUFPLFFBQVE7QUFDeEMsY0FBTSxLQUFLLEVBQUUsU0FBUyxXQUFXO0FBQ2pDLGNBQU0sWUFBWSxJQUFJLHFCQUFxQixJQUFJLElBQUksR0FBRyxJQUFJLElBQUksRUFBRTtBQUNoRSxrQkFBVSxhQUFhLEdBQUcsdUJBQXVCLEVBQUUsUUFBUSxJQUFJLEdBQUc7QUFDbEUsa0JBQVUsYUFBYSxLQUFLLHVCQUF1QixFQUFFLFFBQVEsT0FBTyxJQUFJLEdBQUc7QUFDM0Usa0JBQVUsYUFBYSxHQUFHLHdCQUF3QjtBQUNsRCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbEMsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUdBLFlBQU0sbUJBQ0osWUFBYSxPQUFPLFlBQVksS0FBSyxJQUFJLEdBQUcsT0FBTyxRQUFRLEtBQU0sV0FBVztBQUM5RSxVQUFJLGNBQWMsdUJBQXVCLE9BQU8sS0FBSyxJQUFJLE1BQU1BLEtBQUksY0FBYyxJQUFJLENBQUM7QUFDdEYsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksUUFBUSxJQUFJLE1BQU0sS0FBSyxJQUFJLEdBQUcsbUJBQW1CLENBQUMsR0FBRyxNQUFNQSxLQUFJLGNBQWMsS0FBSyxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDdkcsVUFBSSxPQUFPO0FBRVgsaUJBQVcsS0FBS0EsS0FBSSxjQUFjO0FBQ2hDLGNBQU0sSUFBSSxFQUFFLE9BQU8sRUFBRTtBQUNyQixjQUFNLE1BQU0sTUFBTSxJQUFJLFFBQVEsS0FBSyxJQUFJLElBQUksbUJBQW1CLENBQUM7QUFDL0QsY0FBTSxLQUFLLElBQUksSUFBSTtBQUNuQixZQUFJLGNBQWMsd0JBQXdCLElBQUksS0FBSyxPQUFPLEVBQUUsU0FBUztBQUNyRSxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxRQUFRLElBQUksT0FBTyxHQUFHLElBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbkQsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUNBLFVBQUksUUFBUTtBQUdaLHFCQUFlLENBQUM7QUFDaEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU87QUFHWCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxLQUFLLFdBQVcsR0FBRyxJQUFJO0FBQ2xDLFVBQUksT0FBTyxLQUFLLFdBQVcsR0FBRyxJQUFJO0FBQ2xDLFVBQUksT0FBTztBQUdYLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEtBQUssV0FBVyxHQUFHLFdBQVcsQ0FBQztBQUMxQyxVQUFJLE9BQU8sS0FBSyxXQUFXLElBQUksT0FBTyxFQUFFO0FBQ3hDLFVBQUksT0FBTztBQUVYLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLEtBQUssV0FBVyxHQUFHLFdBQVcsRUFBRTtBQUMzQyxVQUFJLE9BQU8sS0FBSyxXQUFXLElBQUksT0FBTyxFQUFFO0FBQ3hDLFVBQUksT0FBTztBQUdYLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsWUFBTSxTQUFTLENBQUMsUUFBUSxPQUFPLFlBQVksTUFBTSxRQUFRLE9BQU8sWUFBWSxLQUFLLFFBQVEsT0FBTyxZQUFZLElBQUk7QUFDaEgsaUJBQVcsTUFBTSxRQUFRO0FBQ3ZCLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxLQUFLLElBQUksRUFBRTtBQUN0QixZQUFJLE9BQU8sS0FBSyxJQUFJLEVBQUU7QUFDdEIsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUdBLFVBQUlBLEtBQUksY0FBYyxHQUFHO0FBQ3ZCLGNBQU0sY0FBYyxLQUFLLElBQUksTUFBTUEsS0FBSSxjQUFjLElBQUk7QUFDekQsWUFBSSxjQUFjLHNCQUFzQixXQUFXO0FBQ25ELFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixhQUFLO0FBQUEsVUFDSDtBQUFBLFVBQ0EsS0FBSyxXQUFXO0FBQUEsVUFDaEIsT0FBTztBQUFBLFdBQ04sV0FBVyxNQUFNO0FBQUEsVUFDbEIsT0FBTyxPQUFPO0FBQUEsVUFDZDtBQUFBLFFBQ0Y7QUFDQSxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDcEI7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFDTixLQUNBLEdBQ0FBLE1BQ007QUFDTixZQUFNLElBQUksRUFBRTtBQUdaLFVBQUksWUFBWTtBQUNoQixXQUFLLFVBQVUsS0FBSyxFQUFFLElBQUksRUFBRSxJQUFJLE1BQU0sRUFBRSxJQUFJLEdBQUcsRUFBRSxJQUFJLE1BQU0sR0FBRyxDQUFDO0FBQy9ELFVBQUksS0FBSztBQUdULFlBQU0sV0FBVyxJQUFJLHFCQUFxQixFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxDQUFDO0FBQ2xFLGVBQVMsYUFBYSxHQUFHLFNBQVM7QUFDbEMsZUFBUyxhQUFhLEdBQUcsU0FBUztBQUNsQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjQSxLQUFJLGVBQWVBLEtBQUksZUFBZSxJQUFJLDRCQUE0QjtBQUN4RixVQUFJLFlBQVk7QUFDaEIsV0FBSyxVQUFVLEtBQUssRUFBRSxHQUFHLEVBQUUsSUFBSSxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksR0FBRyxDQUFDO0FBQ2pELFVBQUksS0FBSztBQUNULFVBQUksT0FBTztBQUdYLFlBQU0sU0FBUztBQUNmLFlBQU0sT0FBTyxLQUFLLElBQUksSUFBSSxFQUFFLElBQUksRUFBRTtBQUNsQyxZQUFNLE9BQU8sRUFBRSxJQUFJLFNBQVM7QUFDNUIsWUFBTSxPQUFPLEVBQUUsSUFBSTtBQUNuQixZQUFNLE9BQU8sRUFBRSxLQUFLLEVBQUUsSUFBSSxRQUFRLElBQUk7QUFFdEMsVUFBSSxZQUFZO0FBQ2hCLFdBQUssVUFBVSxLQUFLLE1BQU0sTUFBTSxNQUFNLE1BQU0sQ0FBQztBQUM3QyxVQUFJLEtBQUs7QUFHVCxZQUFNLGFBQWFBLEtBQUksZUFBZUEsS0FBSSxlQUFlO0FBQ3pELFlBQU0sYUFBYUEsS0FBSSxjQUFjO0FBQ3JDLFlBQU0sY0FBYyxhQUFhLFlBQVksYUFBYSxZQUFZO0FBQ3RFLFlBQU0sY0FBYyxhQUFhLFVBQVUsYUFBYSxXQUFXO0FBRW5FLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksT0FBTyxJQUFJLE9BQU8sT0FBTyxHQUFHLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN2RCxVQUFJLEtBQUs7QUFFVCxVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBQ25CLFVBQUksU0FBUyxhQUFhLE9BQU8sSUFBSSxPQUFPLE9BQU8sSUFBSSxHQUFHO0FBRzFELFVBQUksWUFBWSxhQUFhLFlBQVk7QUFDekMsWUFBTSxlQUFlLEVBQUUsSUFBSSxNQUFNLEtBQUssRUFBRSxhQUFhLEtBQUs7QUFDMUQsVUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM5QixVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEdBQUdBLEtBQUksb0JBQW9CLFFBQVEsQ0FBQyxDQUFDLE1BQU0sT0FBTyxPQUFPLEdBQUcsT0FBTyxPQUFPLElBQUksR0FBRztBQUFBLElBQ2hHO0FBQUEsSUFFUSxpQkFDTixLQUNBLEdBQ0FBLE1BQ007QUFDTixVQUFJQSxLQUFJLGFBQWEsV0FBVyxFQUFHO0FBQ25DLFVBQUksS0FBSztBQUNULGlCQUFXLE1BQU1BLEtBQUksY0FBYztBQUNqQyxjQUFNLEtBQUssR0FBRyxJQUFJLEVBQUU7QUFDcEIsY0FBTSxLQUFLLEdBQUcsSUFBSSxFQUFFO0FBQ3BCLGNBQU0sTUFBTSxHQUFHLFNBQVMsRUFBRTtBQUMxQixjQUFNLE9BQU8sSUFBSSxxQkFBcUIsSUFBSSxJQUFJLEtBQUssS0FBSyxFQUFFO0FBQzFELGFBQUssYUFBYSxHQUFHLHdCQUF3QjtBQUM3QyxhQUFLLGFBQWEsS0FBSyx1QkFBdUIsR0FBRyxLQUFLLEdBQUc7QUFDekQsYUFBSyxhQUFhLEdBQUcsd0JBQXdCO0FBQzdDLFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksRUFBRTtBQUNqQixZQUFJLGlCQUFpQixLQUFLLE1BQU0sS0FBSyxLQUFLLEdBQUcsS0FBSyxLQUFLLEtBQUssQ0FBQztBQUM3RCxZQUFJLE9BQU87QUFBQSxNQUNiO0FBQ0EsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsY0FDTixLQUNBLEdBQ0FBLE1BQ007QUFDTixZQUFNLElBQUksRUFBRTtBQUNaLFlBQU0sVUFBVSxFQUFFLElBQUksT0FBTyxFQUFFLElBQUk7QUFHbkMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsV0FBSyxVQUFVLEtBQUssRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUU7QUFDMUMsVUFBSSxLQUFLO0FBQ1QsVUFBSSxPQUFPO0FBR1gsWUFBTSxVQUFVLFVBQVUsS0FBSztBQUMvQixVQUFJLFlBQVk7QUFDaEIsV0FBSyxVQUFVLEtBQUssRUFBRSxJQUFJLEdBQUcsRUFBRSxJQUFJLEdBQUcsRUFBRSxJQUFJLEdBQUcsU0FBUyxFQUFFO0FBQzFELFVBQUksS0FBSztBQUdULFlBQU0sTUFBTUEsS0FBSSxhQUFhO0FBQzdCLFVBQUksZUFBZTtBQUNuQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksT0FBTyxPQUFPLFVBQVUsS0FBSyxFQUFFO0FBQ25DLFVBQUksU0FBUyxpQkFBaUIsRUFBRSxJQUFJLElBQUksRUFBRSxLQUFLLFVBQVUsS0FBSyxHQUFHO0FBRWpFLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU8sT0FBTyxVQUFVLEtBQUssRUFBRTtBQUNuQyxVQUFJLFNBQVMsTUFBTUEsS0FBSSxVQUFVLFFBQVEsQ0FBQyxDQUFDLElBQUksRUFBRSxJQUFJLElBQUksRUFBRSxLQUFLLFVBQVUsS0FBSyxHQUFHO0FBR2xGLFlBQU0sYUFDSixJQUFJLFVBQVUsYUFDVixZQUNBLElBQUksVUFBVSxhQUNaLFlBQ0EsSUFBSSxVQUFVLFVBQ1osWUFDQTtBQUNWLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPLE9BQU8sVUFBVSxJQUFJLEVBQUU7QUFDbEMsWUFBTSxhQUFhLFVBQ2YsSUFBSSxVQUFVLGFBQ1osYUFDQSxJQUFJLFVBQVUsYUFDWixjQUNBLElBQUksVUFBVSxVQUNaLGVBQ0EsVUFDTixJQUFJO0FBQ1IsVUFBSSxTQUFTLFlBQVksRUFBRSxJQUFJLEVBQUUsSUFBSSxJQUFJLEVBQUUsS0FBSyxVQUFVLEtBQUssR0FBRztBQUVsRSxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPLE9BQU8sVUFBVSxLQUFLLEVBQUU7QUFDbkMsVUFBSSxTQUFTLE1BQU1BLEtBQUksY0FBYyxRQUFRLENBQUMsQ0FBQyxPQUFPLEVBQUUsSUFBSSxFQUFFLElBQUksSUFBSSxFQUFFLEtBQUssVUFBVSxLQUFLLEdBQUc7QUFHL0YsWUFBTSxPQUFPLFVBQVUsS0FBSztBQUM1QixZQUFNLE9BQU87QUFDYixZQUFNLE9BQU8sVUFBVTtBQUN2QixZQUFNLE9BQU8sVUFBVSxLQUFLO0FBQzVCLFlBQU0sS0FBSyxFQUFFLElBQUk7QUFDakIsWUFBTSxLQUFLLEVBQUUsSUFBSTtBQUNqQixZQUFNLEtBQUssRUFBRSxJQUFJLE9BQU87QUFDeEIsWUFBTSxLQUFLLEVBQUUsSUFBSSxPQUFPO0FBRXhCLFVBQUksS0FBSyxNQUFNLEtBQUssR0FBSTtBQUV4QixZQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNQSxLQUFJLGdCQUFnQixLQUFLLEVBQUUsSUFBSSxFQUFFO0FBQ3RFLFlBQU0sTUFBTSxDQUFDLFFBQWdCLEtBQU0sS0FBSyxJQUFJLE1BQU0sR0FBRyxJQUFJLE9BQVE7QUFDakUsWUFBTSxNQUFNLENBQUMsT0FBZSxNQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLElBQUksRUFBRSxDQUFDLElBQUksTUFBTTtBQUc1RSxZQUFNLE1BQU0sSUFBSSxFQUFJO0FBQ3BCLFlBQU0sTUFBTSxJQUFJLEdBQUc7QUFDbkIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxJQUFJLEtBQUssSUFBSSxNQUFNLEdBQUc7QUFHbkMsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sSUFBSSxHQUFHO0FBQ2xCLFVBQUksT0FBTyxLQUFLLElBQUksR0FBRztBQUN2QixVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVksQ0FBQyxDQUFDO0FBRWxCLFVBQUksQ0FBQyxTQUFTO0FBQ1osWUFBSSxZQUFZO0FBQ2hCLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsdUJBQXVCLEtBQUssS0FBSyxHQUFHLE1BQU0sQ0FBQztBQUFBLE1BQzFEO0FBR0EsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixlQUFTLEtBQUssR0FBRyxNQUFNLElBQUksTUFBTSxHQUFHO0FBQ2xDLGNBQU0sSUFBSSxJQUFJLEVBQUU7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksQ0FBQztBQUNoQixZQUFJLE9BQU8sS0FBSyxJQUFJLENBQUM7QUFDckIsWUFBSSxPQUFPO0FBQ1gsWUFBSSxDQUFDLFdBQVcsS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQ3pDLGNBQUksU0FBUyxHQUFHLEVBQUUsSUFBSSxLQUFLLEdBQUcsQ0FBQztBQUFBLFFBQ2pDO0FBQUEsTUFDRjtBQUdBLFlBQU0sUUFBUSxRQUFRLEtBQUssS0FBSztBQUNoQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBQ25CLGVBQVMsSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLLE9BQU87QUFDckMsY0FBTSxJQUFJLElBQUksQ0FBQztBQUNmLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxHQUFHLEVBQUU7QUFDaEIsWUFBSSxPQUFPLEdBQUcsS0FBSyxFQUFFO0FBQ3JCLFlBQUksT0FBTztBQUNYLFlBQUksU0FBUyxHQUFHLENBQUMsSUFBSSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckM7QUFHQSxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksV0FBVyxJQUFJLElBQUksSUFBSSxFQUFFO0FBRTdCLFVBQUksQ0FBQyxTQUFTO0FBQ1osWUFBSSxZQUFZO0FBQ2hCLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsbUJBQW1CLEtBQUssS0FBSyxHQUFHLEtBQUssS0FBSyxFQUFFO0FBQUEsTUFDM0Q7QUFHQSxVQUFJQSxLQUFJLFVBQVUsU0FBUyxHQUFHO0FBQzVCLGNBQU0sWUFBWSxJQUFJLHFCQUFxQixHQUFHLEtBQUssSUFBSSxHQUFHLEVBQUU7QUFDNUQsa0JBQVUsYUFBYSxHQUFHLFNBQVM7QUFDbkMsa0JBQVUsYUFBYSxNQUFNLFNBQVM7QUFDdEMsa0JBQVUsYUFBYSxLQUFLLFNBQVM7QUFDckMsa0JBQVUsYUFBYSxHQUFHLFNBQVM7QUFFbkMsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFdBQVc7QUFDZixZQUFJLFVBQVU7QUFDZCxZQUFJLFVBQVU7QUFDZCxpQkFBUyxJQUFJLEdBQUcsSUFBSUEsS0FBSSxVQUFVLFFBQVEsS0FBSztBQUM3QyxnQkFBTSxLQUFLQSxLQUFJLFVBQVUsQ0FBQztBQUMxQixnQkFBTSxLQUFLLElBQUksR0FBRyxHQUFHO0FBQ3JCLGdCQUFNLEtBQUssSUFBSSxHQUFHLEVBQUU7QUFDcEIsY0FBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLGNBQ3pCLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxRQUN4QjtBQUVBLGNBQU0sT0FBTyxJQUFJQSxLQUFJLGFBQWE7QUFDbEMsY0FBTSxPQUFPLElBQUlBLEtBQUksU0FBUztBQUM5QixZQUFJLE9BQU8sTUFBTSxJQUFJO0FBQ3JCLFlBQUksT0FBTztBQUdYLGNBQU0sV0FDSixJQUFJLFVBQVUsYUFBYSxZQUFZLElBQUksVUFBVSxhQUFhLFlBQVk7QUFDaEYsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxNQUFNLE1BQU0sS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3ZDLFlBQUksS0FBSztBQUVULFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLE1BQU0sTUFBTSxNQUFNLEtBQUssSUFBSUEsS0FBSSxVQUFVLENBQUMsSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDekUsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGFBQ04sS0FDQSxHQUNBQSxNQUNNO0FBQ04sVUFBSUEsS0FBSSxTQUFTLFdBQVcsRUFBRztBQUMvQixZQUFNLFVBQVUsRUFBRTtBQUNsQixZQUFNLFdBQVcsRUFBRSxZQUFZLEVBQUUsZ0JBQWdCO0FBRWpELFVBQUksS0FBSztBQUNULGlCQUFXLEtBQUtBLEtBQUksVUFBVTtBQUM1QixZQUFJLEVBQUUsT0FBTyxFQUFHO0FBQ2hCLFlBQUksY0FBYyxFQUFFO0FBQ3BCLGNBQU0sS0FBSyxVQUFVLEVBQUU7QUFDdkIsY0FBTSxLQUFLLFVBQVUsRUFBRTtBQUV2QixZQUFJLEVBQUUsU0FBUyxRQUFRO0FBQ3JCLGNBQUksY0FBYyxFQUFFO0FBQ3BCLGNBQUksWUFBWTtBQUNoQixjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUksSUFBSSxJQUFJLEVBQUUsTUFBTSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3RDLGNBQUksT0FBTztBQUFBLFFBQ2IsV0FBVyxFQUFFLFNBQVMsUUFBUTtBQUM1QixjQUFJLEtBQUs7QUFDVCxjQUFJLFVBQVUsSUFBSSxFQUFFO0FBQ3BCLGNBQUksT0FBTyxFQUFFLFFBQVE7QUFDckIsY0FBSSxZQUFZLEVBQUU7QUFDbEIsY0FBSSxVQUFVO0FBQ2QsZ0JBQU0sU0FBUyxFQUFFO0FBQ2pCLGdCQUFNLFNBQVMsRUFBRSxPQUFPO0FBQ3hCLG1CQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixrQkFBTSxJQUFJLElBQUksTUFBTSxJQUFJLFNBQVM7QUFDakMsa0JBQU0sSUFBSyxLQUFLLEtBQUssSUFBSztBQUMxQixnQkFBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLEtBQUssSUFBSSxDQUFDLElBQUksR0FBRyxLQUFLLElBQUksQ0FBQyxJQUFJLENBQUM7QUFBQSxnQkFDbkQsS0FBSSxPQUFPLEtBQUssSUFBSSxDQUFDLElBQUksR0FBRyxLQUFLLElBQUksQ0FBQyxJQUFJLENBQUM7QUFBQSxVQUNsRDtBQUNBLGNBQUksVUFBVTtBQUNkLGNBQUksS0FBSztBQUNULGNBQUksUUFBUTtBQUFBLFFBQ2QsT0FBTztBQUNMLGNBQUksWUFBWSxFQUFFO0FBQ2xCLGNBQUksVUFBVTtBQUNkLGNBQUksSUFBSSxJQUFJLElBQUksRUFBRSxPQUFPLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUM3QyxjQUFJLEtBQUs7QUFBQSxRQUNYO0FBQUEsTUFDRjtBQUNBLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLFVBQ04sS0FDQSxHQUNBLEdBQ0EsR0FDQSxHQUNBLEdBQ007QUFDTixZQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQztBQUN2QyxVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sSUFBSSxRQUFRLENBQUM7QUFDeEIsVUFBSSxPQUFPLElBQUksSUFBSSxRQUFRLENBQUM7QUFDNUIsVUFBSSxpQkFBaUIsSUFBSSxHQUFHLEdBQUcsSUFBSSxHQUFHLElBQUksTUFBTTtBQUNoRCxVQUFJLE9BQU8sSUFBSSxHQUFHLElBQUksSUFBSSxNQUFNO0FBQ2hDLFVBQUksaUJBQWlCLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLFFBQVEsSUFBSSxDQUFDO0FBQ3hELFVBQUksT0FBTyxJQUFJLFFBQVEsSUFBSSxDQUFDO0FBQzVCLFVBQUksaUJBQWlCLEdBQUcsSUFBSSxHQUFHLEdBQUcsSUFBSSxJQUFJLE1BQU07QUFDaEQsVUFBSSxPQUFPLEdBQUcsSUFBSSxNQUFNO0FBQ3hCLFVBQUksaUJBQWlCLEdBQUcsR0FBRyxJQUFJLFFBQVEsQ0FBQztBQUN4QyxVQUFJLFVBQVU7QUFBQSxJQUNoQjtBQUFBLEVBQ0Y7OztBQ3o4Qk8sTUFBTSxzQkFBTixNQUEwQjtBQUFBLElBQ3hCLFNBQXFCO0FBQUEsSUFDckIsZ0JBQWdCO0FBQUEsSUFDaEIsV0FBMkIsWUFBWSxDQUFDO0FBQUE7QUFBQSxJQUd4QyxnQkFBZ0I7QUFBQSxJQUNoQixnQkFBZ0I7QUFBQSxJQUNoQixZQUFZO0FBQUEsSUFDWixZQUF1QixDQUFDO0FBQUE7QUFBQSxJQUd4QixjQUFjO0FBQUEsSUFDZCxZQUFZO0FBQUEsSUFDWCxnQkFBZ0I7QUFBQSxJQUNoQixZQUFZO0FBQUE7QUFBQSxJQUdiLFVBQVU7QUFBQSxJQUNWLGNBQWM7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUNiLGdCQUFnQjtBQUFBLElBQ2hCLFVBQVU7QUFBQSxJQUNWLGdCQUFnQjtBQUFBLElBQ2hCLGVBQThCLENBQUM7QUFBQSxJQUMvQixhQUEwQixDQUFDO0FBQUEsSUFDM0IsZUFBOEIsQ0FBQztBQUFBLElBQy9CLFdBQThCLENBQUM7QUFBQSxJQUMvQixlQUE4QixDQUFDO0FBQUE7QUFBQSxJQUcvQixjQUFjO0FBQUEsSUFDZCxnQkFBZ0I7QUFBQSxJQUNoQixhQUFhO0FBQUEsSUFDWixjQUFjO0FBQUEsSUFDZixjQUFjO0FBQUEsSUFDZCxtQkFBbUI7QUFBQTtBQUFBLElBQ25CLHNCQUFzQjtBQUFBLElBQ3RCLGdCQUFnQjtBQUFBO0FBQUEsSUFHZixjQUFjO0FBQUEsSUFDZCxtQkFBbUI7QUFBQSxJQUNuQixpQkFBaUI7QUFBQTtBQUFBLElBR2xCLFFBQVE7QUFBQSxJQUNSLGFBQWE7QUFBQSxJQUNiLGFBQW9DO0FBQUEsSUFDcEMsa0JBQW9DLENBQUM7QUFBQSxJQUNyQyxTQUFTO0FBQUEsSUFFUjtBQUFBLElBQ0E7QUFBQSxJQUVSLFlBQVlDLFFBQWlCLFlBQWlDLENBQUMsR0FBRztBQUNoRSxXQUFLLFFBQVFBO0FBQ2IsV0FBSyxZQUFZO0FBQ2pCLFdBQUssYUFBYSxHQUFHLEtBQUs7QUFBQSxJQUM1QjtBQUFBLElBRU8sYUFBYSxPQUFlLGtCQUFrQixNQUFZO0FBQy9ELFdBQUssZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEtBQUs7QUFDdEMsV0FBSyxXQUFXLFlBQVksS0FBSyxhQUFhO0FBQzlDLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssWUFBWSxVQUFVLEtBQUssVUFBVSxDQUFDO0FBQzNDLFdBQUssWUFBWSxDQUFDLEVBQUUsS0FBSyxHQUFHLElBQUksS0FBSyxVQUFVLENBQUM7QUFDaEQsV0FBSyxjQUFjO0FBQ25CLFdBQUssWUFBWTtBQUNqQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFlBQVk7QUFDakIsV0FBSyxjQUFjO0FBQ25CLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssVUFBVTtBQUNmLFdBQUssZUFBZSxDQUFDO0FBQ3JCLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssZUFBZSxDQUFDO0FBQ3JCLFdBQUssV0FBVyxDQUFDO0FBQ2pCLFdBQUssZUFBZSxDQUFDO0FBQ3JCLFdBQUssY0FBYztBQUNuQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssY0FBYyxLQUFLLFNBQVMsaUJBQWlCLElBQUksT0FBTyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssU0FBUyxjQUFjLEtBQUssSUFBSTtBQUNsSCxXQUFLLG1CQUFtQixPQUFPLEtBQUssU0FBUyxlQUFlO0FBQzVELFdBQUssc0JBQXNCLEtBQUs7QUFDaEMsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxjQUFjO0FBQ25CLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssYUFBYTtBQUNsQixXQUFLLGtCQUFrQixDQUFDO0FBRXhCLFVBQUksaUJBQWlCO0FBQ25CLGFBQUssVUFBVSxTQUFTO0FBQUEsTUFDMUI7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFVLE1BQXdCO0FBQ3ZDLFdBQUssU0FBUztBQUNkLFdBQUssVUFBVSxpQkFBaUIsSUFBSTtBQUFBLElBQ3RDO0FBQUEsSUFFTyxTQUFTLGNBQWMsR0FBUztBQUNyQyxXQUFLLE1BQU0sT0FBTztBQUNsQixXQUFLLE1BQU0sS0FBSyxZQUFZLElBQUk7QUFDaEMsV0FBSyxhQUFhLGFBQWEsSUFBSTtBQUFBLElBQ3JDO0FBQUEsSUFFTyxlQUFlLFFBQWdCLFVBQVUsT0FBYTtBQUMzRCxZQUFNLFVBQVUsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsTUFBTSxDQUFDO0FBQy9DLFVBQUksV0FBVyxLQUFLLElBQUksVUFBVSxLQUFLLFdBQVcsSUFBSSxNQUFNO0FBQzFELGFBQUssTUFBTSxLQUFLLFlBQVksTUFBTSxPQUFPLFVBQVUsSUFBSTtBQUFBLE1BQ3pEO0FBQ0EsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVPLGdCQUFzQjtBQUMzQixVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFVBQUksS0FBSyxnQkFBZ0IsS0FBSyxpQkFBaUIsZUFBZ0I7QUFDL0QsV0FBSyxNQUFNLEtBQUssWUFBWSxNQUFNLElBQUk7QUFDdEMsV0FBSyxnQkFBZ0IsY0FBYztBQUFBLElBQ3JDO0FBQUEsSUFFTyxpQkFBdUI7QUFDNUIsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixXQUFLLGNBQWMsS0FBSyxJQUFJLE1BQU0sS0FBSyxjQUFjLElBQUk7QUFDekQsV0FBSyxjQUFjO0FBQ25CLFdBQUssYUFBYSxLQUFLO0FBQUEsUUFDckIsT0FBTyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxRQUNqQyxXQUFXO0FBQUEsUUFDWCxNQUFNO0FBQUEsUUFDTixTQUFTO0FBQUEsTUFDWCxDQUFDO0FBRUQsV0FBSyxpQkFBaUI7QUFDdEIsaUJBQVcsS0FBSyxLQUFLLFlBQVk7QUFDL0IsVUFBRSxTQUFTLEVBQUUsVUFBVSxFQUFFLFFBQVE7QUFBQSxNQUNuQztBQUNBLFdBQUssTUFBTSxLQUFLLFNBQVMsSUFBSTtBQUFBLElBQy9CO0FBQUEsSUFFTyxlQUFxQjtBQUMxQixVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFdBQUssY0FBYztBQUNuQixXQUFLLFlBQVk7QUFFakIsVUFBSSxLQUFLLGFBQWEsU0FBUyxHQUFHO0FBQ2hDLG1CQUFXLEtBQUssS0FBSyxjQUFjO0FBQ2pDLGVBQUssaUJBQWlCLEVBQUUsVUFBVSxLQUFLO0FBQUEsUUFDekM7QUFDQSxhQUFLLGVBQWUsQ0FBQztBQUNyQixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQ0EsV0FBSyxrQkFBa0IscUJBQXFCLEtBQUssVUFBVSxLQUFLLGFBQWE7QUFDN0UsV0FBSyxNQUFNLEtBQUssWUFBWSxHQUFHO0FBQy9CLFdBQUssVUFBVSxTQUFTO0FBQUEsSUFDMUI7QUFBQSxJQUVPLHFCQUFxQixRQUF3QztBQUNsRSxZQUFNLFNBQVM7QUFBQSxRQUNiLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxNQUNUO0FBQ0EsV0FBSyxhQUFhO0FBQ2xCLFdBQUssU0FBUyxPQUFPO0FBQ3JCLFdBQUssVUFBVSxRQUFRO0FBRXZCLFVBQUksT0FBTyxVQUFVLEdBQUc7QUFDdEIsYUFBSyxvQkFBb0I7QUFDekIsYUFBSyxNQUFNLEtBQUssaUJBQWlCLElBQUk7QUFBQSxNQUN2QyxXQUFXLE9BQU8saUJBQWlCO0FBQ2pDLGFBQUssTUFBTSxLQUFLLGFBQWEsR0FBRztBQUFBLE1BQ2xDLE9BQU87QUFDTCxhQUFLLE1BQU0sS0FBSyxlQUFlLEdBQUc7QUFBQSxNQUNwQztBQUVBLFdBQUssVUFBVSxnQkFBZ0IsTUFBTTtBQUNyQyxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8saUJBQXlCO0FBQzlCLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxTQUFTLGdCQUFnQixLQUFLLGFBQWE7QUFDdEUsVUFBSSxLQUFLLGdCQUFnQixLQUFLLFNBQVMsZ0JBQWdCLE1BQU07QUFDM0QsZUFBTztBQUFBLE1BQ1Q7QUFDQSxhQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLElBQUksT0FBTyxHQUFHLENBQUM7QUFBQSxJQUNoRDtBQUFBLElBRU8sZUFBZTtBQUNwQixhQUFPO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsTUFDUDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFnQixVQUF3QjtBQUM5QyxXQUFLLGlCQUFpQjtBQUN0QixZQUFNLFlBQVksS0FBSyxlQUFlLEtBQUssZUFBZSxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU8sT0FBTztBQUM3RixXQUFLLGFBQWEsS0FBSztBQUFBLFFBQ3JCLEdBQUc7QUFBQSxRQUNILEdBQUc7QUFBQTtBQUFBLFFBQ0gsSUFBSTtBQUFBLFFBQ0osUUFBUSxNQUFNLEtBQUssSUFBSSxLQUFLLFdBQVcsRUFBRTtBQUFBLFFBQ3pDO0FBQUEsUUFDQSxTQUFTO0FBQUEsTUFDWCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsaUJBQWlCLFNBQWlCLGFBQWEsTUFBWTtBQUNqRSxVQUFJLFdBQVcsRUFBRztBQUNsQixXQUFLLGdCQUFnQixLQUFLLElBQUksZ0JBQWdCLEtBQUssZ0JBQWdCLE9BQU87QUFDMUUsV0FBSyxZQUFZLFVBQVUsS0FBSyxVQUFVLEtBQUssYUFBYTtBQUU1RCxZQUFNLFNBQVMsS0FBSyxVQUFVLEtBQUssVUFBVSxTQUFTLENBQUM7QUFDdkQsVUFDRSxDQUFDLFVBQ0QsS0FBSyxnQkFBZ0IsT0FBTyxPQUFPLFNBQ25DLEtBQUssSUFBSSxLQUFLLFlBQVksT0FBTyxFQUFFLEtBQUssTUFDeEM7QUFDQSxhQUFLLFVBQVUsS0FBSyxFQUFFLEtBQUssS0FBSyxlQUFlLElBQUksS0FBSyxVQUFVLENBQUM7QUFBQSxNQUNyRTtBQUdBLFdBQUssY0FBYyxLQUFLLElBQUksS0FBSyxLQUFLLGNBQWMsSUFBSTtBQUN4RCxVQUFJLEtBQUssYUFBYSxTQUFTLEdBQUc7QUFDaEMsYUFBSyxhQUFhLEtBQUs7QUFBQSxVQUNyQixPQUFPLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2pDLFdBQVcsT0FBTyxLQUFLLElBQUksTUFBTSxVQUFVLENBQUM7QUFBQSxVQUM1QyxNQUFNO0FBQUEsVUFDTixTQUFTO0FBQUEsUUFDWCxDQUFDO0FBQUEsTUFDSDtBQUVBLFlBQU0sZUFBZSxLQUFLLFNBQVMsZ0JBQWdCLEtBQUs7QUFDeEQsVUFBSSxlQUFlLEtBQUssZUFBZSxLQUFLO0FBQzFDLGNBQU0sWUFBWSxJQUFJLGVBQWU7QUFDckMsYUFBSyxnQkFBZ0IsS0FBSyxJQUFJLE1BQU0sS0FBSyxnQkFBZ0IsT0FBTyxZQUFZLElBQUk7QUFDaEYsWUFBSSxLQUFLLFdBQVcsU0FBUyxJQUFJO0FBQy9CLGVBQUssV0FBVyxLQUFLO0FBQUEsWUFDbkIsSUFBSSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsWUFDM0IsR0FBRyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsWUFDMUIsUUFBUSxPQUFPLFlBQVk7QUFBQSxZQUMzQixPQUFPLE9BQU8sWUFBWTtBQUFBLFlBQzFCLE1BQU07QUFBQSxZQUNOLFNBQVMsT0FBTyxZQUFZO0FBQUEsWUFDNUIsT0FBTyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUNuQyxDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFFQSxZQUFNLGFBQWEsS0FBSyxnQkFBZ0IsS0FBSyxTQUFTLGlCQUFpQjtBQUN2RSxVQUFJLFlBQVk7QUFDZCxhQUFLLE1BQU0sU0FBUyxLQUFLLGVBQWUsQ0FBQztBQUN6QyxZQUFJLENBQUMsS0FBSyxlQUFlLGFBQWEsUUFBUSxhQUFhLEtBQUs7QUFDOUQsZUFBSyxjQUFjO0FBQ25CLGVBQUssTUFBTSxLQUFLLGVBQWUsR0FBRztBQUFBLFFBQ3BDO0FBQ0EsWUFBSSxDQUFDLEtBQUssb0JBQW9CLGFBQWEsTUFBTTtBQUMvQyxlQUFLLG1CQUFtQjtBQUN4QixlQUFLLE1BQU0sS0FBSyxhQUFhLElBQUk7QUFBQSxRQUNuQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxzQkFBNEI7QUFDakMsWUFBTSxTQUFTLENBQUMsV0FBVyxXQUFXLFdBQVcsV0FBVyxTQUFTO0FBQ3JFLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sUUFBUyxLQUFLLEtBQUssSUFBSSxJQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksT0FBTztBQUMvRCxjQUFNLFFBQVEsS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUNuQyxhQUFLLFNBQVMsS0FBSztBQUFBLFVBQ2pCLEdBQUc7QUFBQTtBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJO0FBQUEsVUFDdEIsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLFFBQVE7QUFBQSxVQUM5QixNQUFNLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMvQixPQUFPLE9BQU8sSUFBSSxPQUFPLE1BQU07QUFBQSxVQUMvQixVQUFVLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ3BDLE9BQU8sS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzlCLE1BQU0sSUFBSSxNQUFNLElBQUksU0FBUztBQUFBLFFBQy9CLENBQUM7QUFBQSxNQUNIO0FBQ0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsYUFBSyxTQUFTLEtBQUs7QUFBQSxVQUNqQixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixNQUFNLEtBQUssSUFBSTtBQUFBLFVBQ2YsT0FBTztBQUFBLFVBQ1AsTUFBTSxDQUFDLElBQUk7QUFBQSxVQUNYLFNBQVM7QUFBQSxVQUNULE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxRQUNSLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRU8sS0FBSyxJQUFrQjtBQUM1QixVQUFJLEtBQUssT0FBUTtBQUNqQixZQUFNLFlBQVksS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLEdBQUcsRUFBRSxDQUFDO0FBQ2hELFdBQUssV0FBVztBQUNoQixXQUFLLGNBQWMsYUFBYSxNQUFNLEtBQUssY0FBYztBQUN6RCxXQUFLLGNBQWMsS0FBSyxJQUFJLE1BQU0sS0FBSyxjQUFjLFlBQVksSUFBSTtBQUdyRSxVQUFJLEtBQUssV0FBVyxTQUFTO0FBQzNCLGFBQUssa0JBQWtCO0FBQ3ZCLFlBQUksS0FBSyxrQkFBa0IsTUFBTTtBQUMvQixlQUFLLGlCQUFpQjtBQUN0QixlQUFLLGFBQWEsS0FBSztBQUFBLFlBQ3JCLEdBQUc7QUFBQSxZQUNILEdBQUc7QUFBQSxZQUNILElBQUk7QUFBQSxZQUNKLFFBQVE7QUFBQSxZQUNSLFVBQVU7QUFBQSxZQUNWLFNBQVM7QUFBQSxVQUNYLENBQUM7QUFBQSxRQUNIO0FBQ0EsYUFBSyxpQkFBaUIsWUFBWTtBQUNsQyxhQUFLLFVBQVUsT0FBTyxPQUFPLEtBQUssSUFBSSxLQUFLLGFBQWE7QUFBQSxNQUMxRDtBQUdBLFlBQU0sWUFBWSxLQUFLLGNBQWMsS0FBSztBQUMxQyxXQUFLLGFBQWEsWUFBWSxLQUFLLElBQUksR0FBRyxZQUFZLEVBQUU7QUFDeEQsVUFBSSxLQUFLLElBQUksS0FBSyxTQUFTLElBQUksUUFBUyxLQUFLLGdCQUFnQixHQUFHO0FBQzlELGFBQUssWUFBWTtBQUFBLE1BQ25CO0FBRUEsVUFBSSxLQUFLLFdBQVcsV0FBVztBQUU3QixZQUFJLEtBQUssWUFBWSxRQUFRLEtBQUssZ0JBQWdCLEtBQUssZ0JBQWdCLGdCQUFnQjtBQUNyRixjQUFJLEtBQUssYUFBYSxNQUFNO0FBRTFCLGtCQUFNLE9BQU8sT0FBTyxLQUFLLFlBQVksUUFBUTtBQUM3QyxrQkFBTSxRQUFRLE9BQU87QUFDckIsaUJBQUssaUJBQWlCO0FBQ3RCLGdCQUFJLEtBQUssaUJBQWlCLE1BQU07QUFDOUIsb0JBQU0sUUFBUSxLQUFLO0FBQ25CLG1CQUFLLGdCQUFnQjtBQUNyQixtQkFBSyxpQkFBaUIsT0FBTyxJQUFJO0FBQUEsWUFDbkM7QUFBQSxVQUNGLE9BQU87QUFFTCxrQkFBTSxjQUFjLE1BQU0sS0FBSyxZQUFZO0FBQzNDLGlCQUFLLGFBQWEsWUFBWTtBQUM5QixtQkFBTyxLQUFLLGFBQWEsR0FBSztBQUM1QixtQkFBSyxhQUFhO0FBQ2xCLGtCQUFJLEtBQUssZ0JBQWdCLEtBQUssZ0JBQWdCLGdCQUFnQjtBQUM1RCxxQkFBSyxnQkFBZ0IsY0FBYztBQUFBLGNBQ3JDO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFBQSxRQUNGLE9BQU87QUFDTCxlQUFLLFlBQVk7QUFDakIsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QjtBQUdBLGNBQU0sT0FBTyxLQUFLLGVBQWU7QUFDakMsY0FBTSxhQUFhLE1BQU0sT0FBTztBQUNoQyxhQUFLLGlCQUFpQixZQUFZO0FBQ2xDLGNBQU0sYUFBYSxPQUFPLE9BQU8sUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssYUFBYSxLQUFLO0FBQ3ZGLGFBQUssWUFBWSxhQUFhLEtBQUssV0FBVyxLQUFLLElBQUksR0FBRyxZQUFZLEVBQUU7QUFHeEUsY0FBTSxhQUFhLEtBQUssSUFBSSxHQUFHLEtBQUssU0FBUyxnQkFBZ0IsS0FBSyxhQUFhO0FBQy9FLGNBQU0sWUFBWSxhQUFhLE1BQU0sT0FBTztBQUM1QyxhQUFLLGdCQUFnQixLQUFLLElBQUksR0FBRyxLQUFLLGdCQUFnQixZQUFZLFNBQVM7QUFHM0UsWUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixlQUFLLGNBQWMsS0FBSyxJQUFJLEdBQUcsS0FBSyxjQUFjLFNBQVM7QUFBQSxRQUM3RDtBQUdBLGFBQUssYUFBYSxTQUFTO0FBRzNCLGNBQU0sV0FBVyxLQUFLLG1CQUFtQixLQUFLLGdCQUFnQjtBQUM5RCxjQUFNLGFBQWEsS0FBSyxjQUFjLElBQUksT0FBTztBQUNqRCxjQUFNLGVBQWUsS0FBSyxjQUN0QixLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSSxPQUFPLEtBQUssZ0JBQWdCLGFBQzNELEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxJQUFJLE9BQU8sS0FBSyxnQkFBZ0IsYUFDNUQsS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHLElBQUk7QUFDbkMsYUFBSyxrQkFBa0IsZUFBZSxLQUFLLGlCQUFpQixLQUFLLElBQUksR0FBRyxZQUFZLENBQUM7QUFDckYsYUFBSyxzQkFBc0IsV0FBVyxLQUFLO0FBQUEsTUFDN0M7QUFHQSxlQUFTLElBQUksS0FBSyxhQUFhLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUN0RCxjQUFNLElBQUksS0FBSyxhQUFhLENBQUM7QUFDN0IsVUFBRSxNQUFNLE1BQU07QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxLQUFLLEVBQUUsVUFBVTtBQUNuQixZQUFJLEVBQUUsS0FBSyxHQUFLO0FBQ2QsZUFBSyxhQUFhLE9BQU8sR0FBRyxDQUFDO0FBQzdCLGNBQUksRUFBRSxXQUFXLEdBQUc7QUFDbEIsaUJBQUssZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEtBQUssZ0JBQWdCLEVBQUUsUUFBUTtBQUNoRSxpQkFBSyxpQkFBaUIsRUFBRSxVQUFVLElBQUk7QUFBQSxVQUN4QyxPQUFPO0FBRUwsaUJBQUssYUFBYSxLQUFLO0FBQUEsY0FDckIsT0FBTyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxjQUNqQyxXQUFXO0FBQUEsY0FDWCxNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsWUFDWCxDQUFDO0FBQUEsVUFDSDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEtBQUssV0FBVyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDcEQsY0FBTSxJQUFJLEtBQUssV0FBVyxDQUFDO0FBQzNCLFVBQUUsUUFBUTtBQUNWLFVBQUUsVUFBVSxZQUFZO0FBQ3hCLFVBQUUsU0FBUyxhQUFhLE1BQU0sS0FBSyxjQUFjO0FBQ2pELFlBQUksRUFBRSxRQUFRLEVBQUUsU0FBUztBQUN2QixlQUFLLFdBQVcsT0FBTyxHQUFHLENBQUM7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksS0FBSyxhQUFhLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUN0RCxjQUFNLElBQUksS0FBSyxhQUFhLENBQUM7QUFDN0IsVUFBRSxRQUFRO0FBQ1YsVUFBRSxTQUFTLFlBQVk7QUFDdkIsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLGVBQUssYUFBYSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUdBLGVBQVMsSUFBSSxLQUFLLFNBQVMsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2xELGNBQU0sSUFBSSxLQUFLLFNBQVMsQ0FBQztBQUN6QixVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsT0FBTyxFQUFHO0FBQ2hCLFlBQUksRUFBRSxTQUFTLFFBQVE7QUFDckIsWUFBRSxRQUFRLFlBQVk7QUFBQSxRQUN4QixPQUFPO0FBQ0wsWUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFlBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxZQUFFLE1BQU0sTUFBTTtBQUNkLFlBQUUsTUFBTSxJQUFJLFlBQVk7QUFDeEIsWUFBRSxZQUFZLEVBQUUsT0FBTztBQUFBLFFBQ3pCO0FBQ0EsVUFBRSxRQUFRLEtBQUssSUFBSSxHQUFHLElBQUksRUFBRSxPQUFPLEVBQUUsT0FBTztBQUM1QyxZQUFJLEVBQUUsUUFBUSxFQUFFLFNBQVM7QUFDdkIsZUFBSyxTQUFTLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDM0I7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBYSxJQUFrQjtBQUNyQyxVQUFJLEtBQUssU0FBUyxrQkFBa0IsRUFBRztBQUV2QyxVQUFJLENBQUMsS0FBSyxhQUFhO0FBQ3JCLGFBQUssZUFBZTtBQUNwQixZQUFJLEtBQUssZUFBZSxHQUFHO0FBQ3pCLGVBQUssY0FBYztBQUNuQixlQUFLLGFBQWEsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUN4QyxlQUFLLGdCQUFnQixPQUFPLEtBQUssU0FBUyxpQkFBaUI7QUFDM0QsZUFBSyxNQUFNLEtBQUssU0FBUyxJQUFJO0FBQzdCLG1CQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixpQkFBSyxhQUFhLEtBQUs7QUFBQSxjQUNyQixHQUFHLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxjQUMxQixHQUFHLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxjQUMxQixRQUFRLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxjQUMvQixPQUFPLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxjQUM5QixPQUFPLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMvQixDQUFDO0FBQUEsVUFDSDtBQUFBLFFBQ0Y7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixlQUFLLGNBQWM7QUFDbkIsZUFBSyxnQkFBZ0I7QUFDckIsZ0JBQU0sZUFBZSxLQUFLLElBQUksS0FBSyxPQUFPLEtBQUssU0FBUyxpQkFBaUIsR0FBRztBQUM1RSxlQUFLLGNBQWMsZUFBZSxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ3BEO0FBQUEsTUFDRjtBQUVBLGVBQVMsSUFBSSxLQUFLLGFBQWEsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ3RELGNBQU0sS0FBSyxLQUFLLGFBQWEsQ0FBQztBQUM5QixXQUFHLEtBQUssR0FBRyxRQUFRO0FBQ25CLFlBQUksR0FBRyxJQUFJLEtBQUs7QUFDZCxlQUFLLGFBQWEsT0FBTyxHQUFHLENBQUM7QUFBQSxRQUMvQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDNWdCQSxNQUFNLFNBQVMsU0FBUyxlQUFlLGFBQWE7QUFDcEQsTUFBTSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzVELE1BQU0sU0FBUyxTQUFTLGVBQWUsU0FBUztBQUNoRCxNQUFNLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFDMUQsTUFBTSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzVELE1BQU0sY0FBYyxTQUFTLGVBQWUsY0FBYztBQUUxRCxNQUFNLGNBQWMsU0FBUyxlQUFlLGVBQWU7QUFDM0QsTUFBTSxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBQzNELE1BQU0sY0FBYyxTQUFTLGVBQWUsZUFBZTtBQUMzRCxNQUFNLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFDcEQsTUFBTSxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBRXBELE1BQU0sV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNwRCxNQUFNLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFDbEQsTUFBTSxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBQzNELE1BQU0sWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUN0RCxNQUFNLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFDbEQsTUFBTSxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQ2xELE1BQU0sV0FBVyxTQUFTLGVBQWUsV0FBVztBQUNwRCxNQUFNLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFFbEQsTUFBTSxhQUFhLFNBQVMsZUFBZSxzQkFBc0I7QUFDakUsTUFBTSxvQkFBb0IsU0FBUyxlQUFlLGtCQUFrQjtBQUVwRSxNQUFNLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFDNUQsTUFBTSxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQzFELE1BQU0sZ0JBQWdCLFNBQVMsZUFBZSxjQUFjO0FBQzVELE1BQU0sZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUM1RCxNQUFNLGNBQWMsU0FBUyxlQUFlLGVBQWU7QUFDM0QsTUFBTSxZQUFZLFNBQVMsZUFBZSxhQUFhO0FBQ3ZELE1BQU0sVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUNsRCxNQUFNLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFDbEQsTUFBTSxpQkFBaUIsU0FBUyxlQUFlLGtCQUFrQjtBQUNqRSxNQUFNLGtCQUFrQixTQUFTLGVBQWUsbUJBQW1CO0FBRW5FLE1BQUksV0FBcUIsZ0JBQWdCLFlBQVk7QUFDckQsTUFBTSxRQUFRLElBQUksU0FBUyxLQUFLO0FBQ2hDLE1BQU0sV0FBVyxJQUFJLFlBQVksTUFBTTtBQUV2QyxXQUFTLGtCQUFrQixXQUEyQztBQUNwRSxXQUFPLE9BQU8sT0FBTyxTQUFTLEVBQUUsT0FBTyxDQUFDLEtBQUssTUFBTSxNQUFNLEdBQUcsQ0FBQztBQUFBLEVBQy9EO0FBRUEsTUFBTSxNQUFNLElBQUksb0JBQW9CLE9BQU87QUFBQSxJQUN6QyxnQkFBZ0IsQ0FBQyxXQUFXLGFBQWEsTUFBTTtBQUFBLElBQy9DLGVBQWUsQ0FBQyxRQUFRLGtCQUFrQixHQUFHO0FBQUEsRUFDL0MsQ0FBQztBQUVELFdBQVMsZUFBcUI7QUFDNUIsVUFBTSxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDcEQsVUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLE9BQU8sVUFBVTtBQUN6QyxVQUFNLElBQUksS0FBSyxJQUFJLEtBQUssT0FBTyxXQUFXO0FBQzFDLFdBQU8sUUFBUSxLQUFLLE1BQU0sSUFBSSxHQUFHO0FBQ2pDLFdBQU8sU0FBUyxLQUFLLE1BQU0sSUFBSSxHQUFHO0FBQ2xDLFVBQU0sTUFBTSxPQUFPLFdBQVcsSUFBSTtBQUNsQyxRQUFJLEtBQUs7QUFDUCxVQUFJLGFBQWEsS0FBSyxHQUFHLEdBQUcsS0FBSyxHQUFHLENBQUM7QUFBQSxJQUN2QztBQUNBLGFBQVMsT0FBTyxHQUFHLENBQUM7QUFBQSxFQUN0QjtBQUVBLFdBQVMsWUFBa0I7QUFDekIsVUFBTSxJQUFJLElBQUk7QUFDZCxnQkFBWSxjQUFjLEVBQUU7QUFDNUIsZ0JBQVksY0FBYyxHQUFHLEVBQUUsV0FBVyxXQUFNLEVBQUUsYUFBYSxRQUFRLENBQUMsQ0FBQztBQUN6RSxnQkFBWSxZQUFZLHNDQUFzQyxFQUFFLGFBQWEsUUFBUSxDQUFDLENBQUM7QUFDdkYsYUFBUyxjQUFjLFVBQUssSUFBSSxVQUFVO0FBQzFDLGFBQVMsY0FBYyxHQUFHLElBQUksS0FBSztBQUNuQyxZQUFRLGNBQWMsTUFBTSxRQUFRLElBQUksWUFBWTtBQUFBLEVBQ3REO0FBRUEsV0FBUyxhQUFhLFFBQTBCO0FBQzlDLGlCQUFhLFVBQVUsT0FBTyxVQUFVLFdBQVcsT0FBTztBQUMxRCxXQUFPLFVBQVUsT0FBTyxVQUFVLFdBQVcsT0FBTztBQUNwRCxnQkFBWSxVQUFVLE9BQU8sVUFBVSxXQUFXLFNBQVM7QUFDM0QsaUJBQWEsVUFBVSxPQUFPLFVBQVUsV0FBVyxTQUFTO0FBQzVELGdCQUFZLFVBQVUsT0FBTyxVQUFVLFdBQVcsUUFBUTtBQUUxRCxRQUFJLFdBQVcsV0FBVztBQUN4QixnQkFBVTtBQUFBLElBQ1osV0FBVyxXQUFXLFdBQVc7QUFDL0IseUJBQW1CO0FBQUEsSUFDckI7QUFDQSx3QkFBb0I7QUFBQSxFQUN0QjtBQUVBLFdBQVMscUJBQTJCO0FBQ2xDLFVBQU0sSUFBSSxJQUFJO0FBQ2QsZUFBVyxZQUFZLG9CQUFvQixFQUFFLGFBQWEsUUFBUSxDQUFDLENBQUMsV0FBUSxJQUFJLGNBQWMsUUFBUSxDQUFDLENBQUMsVUFBVSxFQUFFLGFBQWEsUUFBUSxDQUFDLENBQUM7QUFDM0ksc0JBQWtCLFlBQVk7QUFDOUIsZUFBVyxVQUFVLElBQUksaUJBQWlCO0FBQ3hDLFlBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjLE9BQU87QUFDekIsVUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGNBQU0sT0FBTztBQUNiLFlBQUkscUJBQXFCLE1BQU07QUFBQSxNQUNqQyxDQUFDO0FBQ0Qsd0JBQWtCLFlBQVksR0FBRztBQUFBLElBQ25DO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQTJCO0FBQ3BELFVBQU0sV0FBVyxTQUFTLFVBQVUsSUFBSSxTQUFTLEVBQUUsS0FBSztBQUN4RCxRQUFJLElBQUksUUFBUSxVQUFVO0FBQ3hCLGVBQVMsVUFBVSxJQUFJLFNBQVMsRUFBRSxJQUFJLElBQUk7QUFBQSxJQUM1QztBQUNBLGFBQVMsWUFBWSxLQUFLLElBQUksU0FBUyxXQUFXLElBQUksS0FBSztBQUMzRCxhQUFTLGtCQUFrQixLQUFLLElBQUksU0FBUyxpQkFBaUIsSUFBSSxTQUFTLEtBQUssQ0FBQztBQUNqRixRQUFJLGFBQWEsa0JBQWtCLFNBQVMsU0FBUztBQUNyRCxTQUFLLGdCQUFnQixRQUFRO0FBQzdCLGNBQVU7QUFFVixpQkFBYSxjQUFjLEdBQUcsSUFBSSxTQUFTLElBQUksV0FBTSxJQUFJLFNBQVMsU0FBUyxZQUFZLENBQUM7QUFDeEYsZ0JBQVksY0FBYyxJQUFJO0FBQzlCLGlCQUFhLGNBQWMsSUFBSTtBQUUvQixrQkFBYyxZQUFZO0FBQzFCLGFBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQzNCLFlBQU0sT0FBTyxTQUFTLGNBQWMsTUFBTTtBQUMxQyxXQUFLLGNBQWM7QUFDbkIsV0FBSyxZQUFZLEtBQUssSUFBSSxRQUFRLFlBQVk7QUFDOUMsb0JBQWMsWUFBWSxJQUFJO0FBQUEsSUFDaEM7QUFFQSxVQUFNLE9BQU8sSUFBSSxZQUFZLE9BQU8sTUFBTTtBQUMxQyxnQkFBWSxjQUNWLElBQUksZUFBZSxPQUFPLFdBQVcsR0FBRyxJQUFJLEdBQUcsSUFBSSxVQUFVLFFBQVEsQ0FBQyxDQUFDO0FBQ3pFLGNBQVUsY0FBYyxHQUFHLElBQUksYUFBYSxRQUFRLENBQUMsQ0FBQztBQUN0RCxZQUFRLGNBQWMsR0FBRyxJQUFJLGlCQUFpQixRQUFRLENBQUMsQ0FBQztBQUN4RCxZQUFRLGNBQWMsSUFBSSxJQUFJLFlBQVk7QUFBQSxFQUM1QztBQUdBLE1BQUksYUFBYTtBQUNqQixNQUFJLFdBQVc7QUFDZixNQUFJLG1CQUFtQjtBQUV2QixXQUFTLHlCQUErQjtBQUN0QyxRQUFJLElBQUksV0FBVyxXQUFXO0FBQzVCLFVBQUksZUFBZSxHQUFHLEtBQUs7QUFDM0IsZ0JBQVUsVUFBVSxPQUFPLFFBQVE7QUFDbkMsY0FBUSxVQUFVLE9BQU8sUUFBUTtBQUNqQztBQUFBLElBQ0Y7QUFDQSxRQUFJLGlCQUFrQjtBQUN0QixRQUFJLFlBQVk7QUFDZCxVQUFJLGVBQWUsR0FBSyxJQUFJO0FBQzVCLGdCQUFVLFVBQVUsSUFBSSxRQUFRO0FBQ2hDLGNBQVEsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUNuQyxXQUFXLFVBQVU7QUFDbkIsVUFBSSxlQUFlLE1BQU0sSUFBSTtBQUM3QixjQUFRLFVBQVUsSUFBSSxRQUFRO0FBQzlCLGdCQUFVLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDckMsT0FBTztBQUNMLFVBQUksZUFBZSxHQUFHLEtBQUs7QUFDM0IsZ0JBQVUsVUFBVSxPQUFPLFFBQVE7QUFDbkMsY0FBUSxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQ25DO0FBQUEsRUFDRjtBQUVBLFdBQVMsZUFBZSxLQUF3QixRQUF5QztBQUN2RixVQUFNLFFBQVEsQ0FBQyxNQUFhO0FBQzFCLFFBQUUsZUFBZTtBQUNqQixZQUFNLE9BQU87QUFDYixhQUFPLElBQUk7QUFDWCw2QkFBdUI7QUFBQSxJQUN6QjtBQUNBLFVBQU0sTUFBTSxNQUFNO0FBQ2hCLGFBQU8sS0FBSztBQUNaLDZCQUF1QjtBQUFBLElBQ3pCO0FBQ0EsUUFBSSxpQkFBaUIsZUFBZSxLQUFLO0FBQ3pDLFFBQUksaUJBQWlCLGFBQWEsR0FBRztBQUNyQyxRQUFJLGlCQUFpQixnQkFBZ0IsR0FBRztBQUN4QyxRQUFJLGlCQUFpQixpQkFBaUIsR0FBRztBQUFBLEVBQzNDO0FBRUEsaUJBQWUsV0FBVyxDQUFDLE1BQU07QUFDL0IsaUJBQWE7QUFBQSxFQUNmLENBQUM7QUFDRCxpQkFBZSxTQUFTLENBQUMsTUFBTTtBQUM3QixlQUFXO0FBQUEsRUFDYixDQUFDO0FBRUQsVUFBUSxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFDN0MsTUFBRSxlQUFlO0FBQ2pCLFVBQU0sT0FBTztBQUNiLFFBQUksY0FBYztBQUNsQixjQUFVLFVBQVUsRUFBRTtBQUFBLEVBQ3hCLENBQUM7QUFFRCxXQUFTLGlCQUFpQixlQUFlLENBQUMsTUFBTTtBQUM5QyxNQUFFLGVBQWU7QUFDakIsVUFBTSxPQUFPO0FBQ2IsUUFBSSxlQUFlO0FBQ25CLGNBQVUsVUFBVSxFQUFFO0FBQUEsRUFDeEIsQ0FBQztBQUVELFVBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUN0QyxVQUFNLE9BQU87QUFDYixpQkFBYTtBQUNiLGVBQVc7QUFDWCxRQUFJLGFBQWE7QUFBQSxFQUNuQixDQUFDO0FBRUQsV0FBUyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZDLFFBQUksU0FBUyxDQUFDO0FBQUEsRUFDaEIsQ0FBQztBQUVELGNBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMxQyxVQUFNLE9BQU87QUFDYixVQUFNLEtBQUssWUFBWSxHQUFHO0FBQzFCLGlCQUFhO0FBQ2IsZUFBVztBQUNYLFFBQUksYUFBYSxJQUFJLGVBQWUsSUFBSTtBQUFBLEVBQzFDLENBQUM7QUFFRCxpQkFBZSxpQkFBaUIsU0FBUyxNQUFNO0FBQzdDLFVBQU0sT0FBTztBQUNiLFVBQU0sS0FBSyxZQUFZLEdBQUc7QUFDMUIsUUFBSSxhQUFhLElBQUksZUFBZSxJQUFJO0FBQUEsRUFDMUMsQ0FBQztBQUVELGtCQUFnQixpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLFVBQU0sT0FBTztBQUNiLFVBQU0sS0FBSyxZQUFZLElBQUk7QUFDM0IsUUFBSSxhQUFhLElBQUksZ0JBQWdCLEdBQUcsSUFBSTtBQUFBLEVBQzlDLENBQUM7QUFFRCxVQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDdEMsVUFBTSxPQUFPO0FBQ2IsVUFBTSxRQUFRLE1BQU0sV0FBVztBQUMvQixhQUFTLFFBQVE7QUFDakIsU0FBSyxnQkFBZ0IsUUFBUTtBQUM3QixjQUFVO0FBQUEsRUFDWixDQUFDO0FBR0QsU0FBTyxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFDNUMsVUFBTSxPQUFPO0FBQ2IsUUFBSSxJQUFJLFdBQVcsVUFBVztBQUM5QixVQUFNLE9BQU8sT0FBTyxzQkFBc0I7QUFDMUMsVUFBTSxJQUFJLEVBQUUsVUFBVSxLQUFLO0FBQzNCLFVBQU0sSUFBSSxFQUFFLFVBQVUsS0FBSztBQUMzQixVQUFNLElBQUksU0FBUztBQUVuQixRQUNFLEtBQUssRUFBRSxZQUFZLEtBQ25CLEtBQUssRUFBRSxZQUFZLElBQUksRUFBRSxZQUFZLEtBQ3JDLEtBQUssRUFBRSxZQUFZLEtBQ25CLEtBQUssRUFBRSxZQUFZLElBQUksRUFBRSxZQUFZLEdBQ3JDO0FBQ0EseUJBQW1CO0FBQ25CLGFBQU8sa0JBQWtCLEVBQUUsU0FBUztBQUNwQyxVQUFJLGVBQWUsTUFBTSxJQUFJO0FBQzdCO0FBQUEsSUFDRjtBQUVBLFFBQ0UsS0FBSyxFQUFFLFNBQVMsS0FDaEIsS0FBSyxFQUFFLFNBQVMsSUFBSSxFQUFFLFNBQVMsS0FDL0IsS0FBSyxFQUFFLFNBQVMsS0FDaEIsS0FBSyxFQUFFLFNBQVMsSUFBSSxFQUFFLFNBQVMsR0FDL0I7QUFDQSxVQUFJLGVBQWU7QUFBQSxJQUNyQjtBQUFBLEVBQ0YsQ0FBQztBQUVELFNBQU8saUJBQWlCLGVBQWUsQ0FBQyxNQUFNO0FBQzVDLFFBQUksQ0FBQyxvQkFBb0IsSUFBSSxXQUFXLFVBQVc7QUFDbkQsVUFBTSxPQUFPLE9BQU8sc0JBQXNCO0FBQzFDLFVBQU0sSUFBSSxFQUFFLFVBQVUsS0FBSztBQUMzQixVQUFNLEtBQUssSUFBSSxTQUFTLE9BQU87QUFFL0IsVUFBTSxNQUFNLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxFQUFFLENBQUM7QUFDbkQsUUFBSSxlQUFlLEtBQUssS0FBSztBQUFBLEVBQy9CLENBQUM7QUFFRCxXQUFTLHNCQUE0QjtBQUNuQyxRQUFJLGtCQUFrQjtBQUNwQix5QkFBbUI7QUFDbkIsVUFBSSxlQUFlLEdBQUcsSUFBSTtBQUFBLElBQzVCO0FBQUEsRUFDRjtBQUNBLFNBQU8saUJBQWlCLGFBQWEsbUJBQW1CO0FBQ3hELFNBQU8saUJBQWlCLGlCQUFpQixtQkFBbUI7QUFHNUQsU0FBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsUUFBSSxFQUFFLFdBQVcsRUFBRSxTQUFTLFdBQVcsRUFBRSxTQUFTLFNBQVU7QUFDNUQsVUFBTSxPQUFPO0FBRWIsUUFBSSxJQUFJLFdBQVcsU0FBUztBQUMxQixVQUFJLEVBQUUsU0FBUyxXQUFXLEVBQUUsU0FBUyxTQUFTO0FBQzVDLFVBQUUsZUFBZTtBQUNqQixZQUFJLFNBQVMsQ0FBQztBQUFBLE1BQ2hCO0FBQ0E7QUFBQSxJQUNGO0FBRUEsUUFBSSxJQUFJLFdBQVcsVUFBVTtBQUMzQixVQUFJLEVBQUUsU0FBUyxXQUFXLEVBQUUsU0FBUyxTQUFTO0FBQzVDLFVBQUUsZUFBZTtBQUNqQixZQUFJLGFBQWEsSUFBSSxnQkFBZ0IsR0FBRyxJQUFJO0FBQUEsTUFDOUMsV0FBVyxFQUFFLFNBQVMsUUFBUTtBQUM1QixZQUFJLGFBQWEsSUFBSSxlQUFlLElBQUk7QUFBQSxNQUMxQztBQUNBO0FBQUEsSUFDRjtBQUVBLFFBQUksSUFBSSxXQUFXLFVBQVc7QUFFOUIsUUFBSSxFQUFFLFNBQVMsVUFBVSxFQUFFLFNBQVMsV0FBVztBQUM3QyxtQkFBYTtBQUNiLDZCQUF1QjtBQUFBLElBQ3pCLFdBQVcsRUFBRSxTQUFTLFVBQVUsRUFBRSxTQUFTLGNBQWM7QUFDdkQsaUJBQVc7QUFDWCw2QkFBdUI7QUFBQSxJQUN6QixXQUFXLEVBQUUsU0FBUyxTQUFTO0FBQzdCLFFBQUUsZUFBZTtBQUNqQixVQUFJLGNBQWM7QUFBQSxJQUNwQixXQUFXLEVBQUUsU0FBUyxRQUFRO0FBQzVCLFVBQUksZUFBZTtBQUFBLElBQ3JCLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDN0IsUUFBRSxlQUFlO0FBQ2pCLG1CQUFhO0FBQ2IsaUJBQVc7QUFDWCxVQUFJLGFBQWE7QUFBQSxJQUNuQixXQUFXLEVBQUUsU0FBUyxRQUFRO0FBQzVCLG1CQUFhO0FBQ2IsaUJBQVc7QUFDWCxVQUFJLGFBQWEsSUFBSSxlQUFlLElBQUk7QUFBQSxJQUMxQyxXQUFXLEVBQUUsU0FBUyxRQUFRO0FBQzVCLFlBQU0sUUFBUSxNQUFNLFdBQVc7QUFDL0IsZUFBUyxRQUFRO0FBQ2pCLGdCQUFVO0FBQUEsSUFDWjtBQUFBLEVBQ0YsQ0FBQztBQUVELFNBQU8saUJBQWlCLFNBQVMsQ0FBQyxNQUFNO0FBQ3RDLFFBQUksRUFBRSxTQUFTLFVBQVUsRUFBRSxTQUFTLFdBQVc7QUFDN0MsbUJBQWE7QUFDYiw2QkFBdUI7QUFBQSxJQUN6QixXQUFXLEVBQUUsU0FBUyxVQUFVLEVBQUUsU0FBUyxjQUFjO0FBQ3ZELGlCQUFXO0FBQ1gsNkJBQXVCO0FBQUEsSUFDekI7QUFBQSxFQUNGLENBQUM7QUFHRCxNQUFJLFdBQVc7QUFDZixNQUFJLFdBQVc7QUFDZixNQUFJLGVBQWU7QUFDbkIsV0FBUyxjQUFvQjtBQUMzQixVQUFNLE9BQU8sVUFBVSxjQUFjO0FBQ3JDLFFBQUksQ0FBQyxLQUFNO0FBQ1gsVUFBTSxNQUFNLEtBQUssQ0FBQztBQUNsQixRQUFJLENBQUMsSUFBSztBQUVWLFVBQU0sT0FBTyxRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsT0FBTztBQUM1QyxVQUFNLE9BQU8sUUFBUSxJQUFJLFFBQVEsQ0FBQyxHQUFHLE9BQU87QUFDNUMsVUFBTSxPQUFPLFFBQVEsSUFBSSxRQUFRLENBQUMsR0FBRyxPQUFPO0FBQzVDLFVBQU0sUUFBUSxRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsV0FBVyxJQUFJLFFBQVEsQ0FBQyxHQUFHLE9BQU87QUFDeEUsVUFBTUMsWUFBVyxRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsV0FBVyxJQUFJLFFBQVEsQ0FBQyxHQUFHLE9BQU87QUFFM0UsUUFBSSxJQUFJLFdBQVcsWUFBWSxRQUFRQSxZQUFXO0FBQ2hELFVBQUksU0FBUyxDQUFDO0FBQUEsSUFDaEIsV0FBVyxJQUFJLFdBQVcsV0FBVztBQUNuQyxVQUFJLFFBQVEsQ0FBQyxTQUFVLEtBQUksY0FBYztBQUN6QyxVQUFJLFFBQVEsQ0FBQyxTQUFVLEtBQUksZUFBZTtBQUMxQyxVQUFJQSxhQUFZLENBQUMsYUFBYyxLQUFJLGFBQWE7QUFDaEQsVUFBSSxDQUFDLGNBQWMsQ0FBQyxZQUFZLENBQUMsa0JBQWtCO0FBQ2pELFlBQUksZUFBZSxRQUFRLElBQU0sT0FBTyxPQUFPLEdBQUcsS0FBSztBQUFBLE1BQ3pEO0FBQUEsSUFDRixXQUFXLElBQUksV0FBVyxZQUFZLFFBQVEsQ0FBQyxVQUFVO0FBQ3ZELFVBQUksYUFBYSxJQUFJLGdCQUFnQixHQUFHLElBQUk7QUFBQSxJQUM5QztBQUVBLGVBQVc7QUFDWCxlQUFXO0FBQ1gsbUJBQWVBO0FBQUEsRUFDakI7QUFHQSxNQUFNLGtCQUFtQztBQUFBLElBQ3ZDLFFBQVE7QUFBQSxJQUNSLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLGVBQWU7QUFBQSxJQUNmLGNBQWMsSUFBSSxTQUFTO0FBQUEsSUFDM0IsZUFBZTtBQUFBLElBQ2YsZUFBZSxJQUFJLFNBQVM7QUFBQSxJQUM1QixXQUFXLElBQUk7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLGFBQWE7QUFBQSxJQUNiLGNBQWM7QUFBQSxJQUNkLGFBQWE7QUFBQSxJQUNiLFlBQVk7QUFBQSxJQUNaLFFBQVE7QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxJQUNmO0FBQUEsRUFDRjtBQUVBLFdBQVMsc0JBQTRCO0FBQ25DLG9CQUFnQixTQUFTLElBQUk7QUFDN0Isb0JBQWdCLFFBQVEsSUFBSTtBQUM1QixvQkFBZ0IsZ0JBQWdCLElBQUk7QUFDcEMsb0JBQWdCLGVBQWUsSUFBSSxTQUFTO0FBQzVDLG9CQUFnQixnQkFBZ0IsT0FBTyxJQUFJLGNBQWMsUUFBUSxDQUFDLENBQUM7QUFDbkUsb0JBQWdCLGdCQUFnQixJQUFJLFNBQVM7QUFDN0Msb0JBQWdCLFlBQVksT0FBTyxJQUFJLFVBQVUsUUFBUSxDQUFDLENBQUM7QUFDM0Qsb0JBQWdCLFlBQVksT0FBTyxJQUFJLFVBQVUsUUFBUSxDQUFDLENBQUM7QUFDM0Qsb0JBQWdCLGNBQWMsSUFBSTtBQUNsQyxvQkFBZ0IsZUFBZSxJQUFJLGNBQWM7QUFDakQsb0JBQWdCLGNBQWMsSUFBSSxZQUFZLFNBQVM7QUFDdkQsb0JBQWdCLGFBQWEsSUFBSTtBQUNqQyxvQkFBZ0IsT0FBTyxRQUFRLE9BQU8sSUFBSSxVQUFVLFFBQVEsQ0FBQyxDQUFDO0FBQzlELG9CQUFnQixPQUFPLGNBQWMsT0FBTyxJQUFJLFlBQVksUUFBUSxDQUFDLENBQUM7QUFDdEUsb0JBQWdCLE9BQU8sY0FBYyxPQUFPLElBQUksWUFBWSxRQUFRLENBQUMsQ0FBQztBQUFBLEVBQ3hFO0FBRUEsU0FBTyxPQUFPO0FBQUEsSUFDWixPQUFPO0FBQUEsSUFDUCxJQUFJLFNBQWlCO0FBQ25CLFlBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxZQUFNLEtBQUssVUFBVTtBQUNyQixlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixZQUFJLEtBQUssRUFBRTtBQUFBLE1BQ2I7QUFDQSwwQkFBb0I7QUFDcEIsZUFBUyxPQUFPLEdBQUc7QUFBQSxJQUNyQjtBQUFBLElBQ0EsUUFBUTtBQUNOLFVBQUksU0FBUztBQUFBLElBQ2Y7QUFBQSxJQUNBLFNBQVM7QUFDUCxVQUFJLFNBQVM7QUFBQSxJQUNmO0FBQUEsSUFDQSxXQUFXO0FBQ1QsVUFBSSxTQUFTLENBQUM7QUFBQSxJQUNoQjtBQUFBLElBQ0EsZ0JBQWdCO0FBQ2QsVUFBSSxjQUFjO0FBQUEsSUFDcEI7QUFBQSxJQUNBLGVBQWU7QUFDYixVQUFJLGFBQWE7QUFBQSxJQUNuQjtBQUFBLEVBQ0Y7QUFHQSxNQUFJLGdCQUFnQixZQUFZLElBQUk7QUFDcEMsV0FBUyxLQUFLLEtBQW1CO0FBQy9CLFVBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksT0FBUSxNQUFNLGlCQUFpQixHQUFJLENBQUM7QUFDdkUsb0JBQWdCO0FBRWhCLGdCQUFZO0FBQ1osUUFBSSxLQUFLLEVBQUU7QUFHWCxRQUFJLElBQUksV0FBVyxXQUFXO0FBQzVCLGVBQVMsVUFBVSxPQUFPLGVBQWUsSUFBSSxlQUFlLElBQUksZUFBZSxDQUFDO0FBQUEsSUFDbEY7QUFFQSx3QkFBb0I7QUFDcEIsYUFBUyxPQUFPLEdBQUc7QUFDbkIsMEJBQXNCLElBQUk7QUFBQSxFQUM1QjtBQUdBLFNBQU8saUJBQWlCLFVBQVUsWUFBWTtBQUM5QyxlQUFhO0FBRWIsT0FBSyxhQUFhLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDbkMsZUFBVztBQUNYLFVBQU0sU0FBUyxPQUFPLEtBQUs7QUFDM0IsUUFBSSxhQUFhLGtCQUFrQixPQUFPLFNBQVM7QUFDbkQsY0FBVTtBQUNWLHFCQUFpQixNQUFNLFFBQVE7QUFBQSxFQUNqQyxDQUFDO0FBRUQsTUFBTSxhQUFhLFNBQVMsUUFBUSxTQUFTLE1BQU0sUUFBUSxRQUFRLFFBQVE7QUFDM0UsVUFBUSxLQUFLLENBQUMsWUFBWSxJQUFJLFFBQVEsQ0FBQyxNQUFNLFdBQVcsR0FBRyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsUUFBUSxNQUFNO0FBQy9FLGlCQUFhO0FBQ2IsaUJBQWEsT0FBTztBQUNwQiwwQkFBc0IsSUFBSTtBQUFBLEVBQzVCLENBQUM7IiwKICAibmFtZXMiOiBbImNhbnZhcyIsICJsYWJDZW50ZXJYIiwgImJ1cmV0dGVUb3BZIiwgImJ1cmV0dGVCb3R0b21ZIiwgImJ1cmV0dGVXaWR0aCIsICJzdG9wY29ja1kiLCAidGlwWSIsICJmbGFza1RvcFkiLCAiZmxhc2tCb3R0b21ZIiwgImZsYXNrQmFzZVdpZHRoIiwgImZsYXNrTmVja1dpZHRoIiwgImJhbGFuY2VXIiwgImJhbGFuY2VIIiwgImJhbGFuY2VSZWN0IiwgInBsb3RXIiwgInBsb3RIIiwgInBsb3RZIiwgInNpbSIsICJhdWRpbyIsICJidG5TdGFydCJdCn0K
