(() => {
  // src/audio.ts
  var SoundEngine = class {
    ctx = null;
    bgm = null;
    muted = false;
    unlocked = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      try {
        const audio = new Audio("assets/audio/bgm_blueprint.mp3");
        audio.loop = true;
        audio.volume = 0.28;
        audio.preload = "auto";
        this.bgm = audio;
      } catch {
        this.bgm = null;
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm) {
        this.bgm.muted = muted;
        if (!muted && this.unlocked && this.bgm.paused) {
          this.bgm.play().catch(() => {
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
          try {
            this.ctx = new AudioCtx();
          } catch {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      this.unlocked = true;
      if (this.bgm && !this.muted && this.bgm.paused) {
        this.bgm.muted = false;
        this.bgm.play().catch(() => {
        });
      }
    }
    playBondSnap(order) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const baseFreq = order === 0 ? 220 : 340 + order * 110;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = order === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(order === 0 ? 150 : baseFreq * 1.45, now + 0.085);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.11);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    playElectronTick(adding, count) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freq = adding ? 540 + count * 95 : 420;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(adding ? freq * 1.25 : freq * 0.72, now + 0.065);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.075);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    playBudgetEmpty() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(105, now + 0.09);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    }
    playZap() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.28);
      oscGain.gain.setValueAtTime(0.18, now);
      oscGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.3);
      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.31);
      const sampleCount = Math.floor(this.ctx.sampleRate * 0.24);
      const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1800, now);
      filter.Q.setValueAtTime(1.8, now);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.22, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);
    }
    playChainReaction() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const t = now + idx * 0.065;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.42);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.44);
      });
    }
    playFusePurge() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.34);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.36);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.37);
    }
    playUiClick() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.04);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  };

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "lewis_dot_circuit_v1";
  var DEFAULT_PROGRESS = {
    bestScore: 0,
    bestCleared: 0,
    muted: false
  };
  function readLocalFallback(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  }
  function writeLocalFallback(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }
  async function loadProgress() {
    try {
      const pfStorage = window.pillowfort?.storage;
      let raw = null;
      if (pfStorage?.get) {
        raw = await Promise.race([
          pfStorage.get(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = readLocalFallback(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_PROGRESS };
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        bestCleared: typeof parsed.bestCleared === "number" ? parsed.bestCleared : 0,
        muted: typeof parsed.muted === "boolean" ? parsed.muted : false
      };
    } catch {
      return { ...DEFAULT_PROGRESS };
    }
  }
  async function saveProgress(progress) {
    const serialized = JSON.stringify(progress);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.set) {
        await pfStorage.set(STORAGE_KEY, serialized);
      } else {
        writeLocalFallback(STORAGE_KEY, serialized);
      }
    } catch {
      writeLocalFallback(STORAGE_KEY, serialized);
    }
  }
  function vibrate(ms) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/puzzles.ts
  var PUZZLES = [
    {
      id: "h2o",
      formula: "H\u2082O",
      name: "Water",
      charge: 0,
      totalValence: 8,
      minAbsFCSum: 0,
      hint: "Oxygen needs 8 e\u207B (2 single bonds + 2 lone pairs). Hydrogen needs 2 e\u207B.",
      atoms: [
        { id: 0, symbol: "O", valence: 6, targetElectrons: 8, nx: 0, ny: -0.14, isCentral: true },
        { id: 1, symbol: "H", valence: 1, targetElectrons: 2, nx: -0.52, ny: 0.28 },
        { id: 2, symbol: "H", valence: 1, targetElectrons: 2, nx: 0.52, ny: 0.28 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 },
        { id: 1, from: 0, to: 2 }
      ]
    },
    {
      id: "ch4",
      formula: "CH\u2084",
      name: "Methane",
      charge: 0,
      totalValence: 8,
      minAbsFCSum: 0,
      hint: "Carbon forms 4 single bonds to complete its octet with zero formal charge.",
      atoms: [
        { id: 0, symbol: "C", valence: 4, targetElectrons: 8, nx: 0, ny: 0, isCentral: true },
        { id: 1, symbol: "H", valence: 1, targetElectrons: 2, nx: 0, ny: -0.58 },
        { id: 2, symbol: "H", valence: 1, targetElectrons: 2, nx: 0.58, ny: 0 },
        { id: 3, symbol: "H", valence: 1, targetElectrons: 2, nx: 0, ny: 0.58 },
        { id: 4, symbol: "H", valence: 1, targetElectrons: 2, nx: -0.58, ny: 0 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 },
        { id: 1, from: 0, to: 2 },
        { id: 2, from: 0, to: 3 },
        { id: 3, from: 0, to: 4 }
      ]
    },
    {
      id: "nh3",
      formula: "NH\u2083",
      name: "Ammonia",
      charge: 0,
      totalValence: 8,
      minAbsFCSum: 0,
      hint: "Nitrogen uses 3 single bonds and 1 lone pair to reach 8 e\u207B and FC 0.",
      atoms: [
        { id: 0, symbol: "N", valence: 5, targetElectrons: 8, nx: 0, ny: -0.1, isCentral: true },
        { id: 1, symbol: "H", valence: 1, targetElectrons: 2, nx: -0.56, ny: 0.26 },
        { id: 2, symbol: "H", valence: 1, targetElectrons: 2, nx: 0, ny: 0.56 },
        { id: 3, symbol: "H", valence: 1, targetElectrons: 2, nx: 0.56, ny: 0.26 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 },
        { id: 1, from: 0, to: 2 },
        { id: 2, from: 0, to: 3 }
      ]
    },
    {
      id: "co2",
      formula: "CO\u2082",
      name: "Carbon Dioxide",
      charge: 0,
      totalValence: 16,
      minAbsFCSum: 0,
      hint: "Use symmetric double bonds (O=C=O) to minimize all formal charges to 0.",
      atoms: [
        { id: 0, symbol: "O", valence: 6, targetElectrons: 8, nx: -0.66, ny: 0 },
        { id: 1, symbol: "C", valence: 4, targetElectrons: 8, nx: 0, ny: 0, isCentral: true },
        { id: 2, symbol: "O", valence: 6, targetElectrons: 8, nx: 0.66, ny: 0 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 },
        { id: 1, from: 1, to: 2 }
      ]
    },
    {
      id: "n2",
      formula: "N\u2082",
      name: "Nitrogen Gas",
      charge: 0,
      totalValence: 10,
      minAbsFCSum: 0,
      hint: "Two nitrogens share a triple bond plus 1 lone pair each.",
      atoms: [
        { id: 0, symbol: "N", valence: 5, targetElectrons: 8, nx: -0.42, ny: 0, isCentral: true },
        { id: 1, symbol: "N", valence: 5, targetElectrons: 8, nx: 0.42, ny: 0 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 }
      ]
    },
    {
      id: "hcn",
      formula: "HCN",
      name: "Hydrogen Cyanide",
      charge: 0,
      totalValence: 10,
      minAbsFCSum: 0,
      hint: "Single bond H\u2013C, triple bond C\u2261N, and 1 lone pair on Nitrogen.",
      atoms: [
        { id: 0, symbol: "H", valence: 1, targetElectrons: 2, nx: -0.68, ny: 0 },
        { id: 1, symbol: "C", valence: 4, targetElectrons: 8, nx: -0.06, ny: 0, isCentral: true },
        { id: 2, symbol: "N", valence: 5, targetElectrons: 8, nx: 0.62, ny: 0 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 },
        { id: 1, from: 1, to: 2 }
      ]
    },
    {
      id: "ch2o",
      formula: "CH\u2082O",
      name: "Formaldehyde",
      charge: 0,
      totalValence: 12,
      minAbsFCSum: 0,
      hint: "Double bond C=O with 2 lone pairs on O, plus two C\u2013H single bonds.",
      atoms: [
        { id: 0, symbol: "C", valence: 4, targetElectrons: 8, nx: 0, ny: 0.08, isCentral: true },
        { id: 1, symbol: "O", valence: 6, targetElectrons: 8, nx: 0, ny: -0.54 },
        { id: 2, symbol: "H", valence: 1, targetElectrons: 2, nx: -0.54, ny: 0.44 },
        { id: 3, symbol: "H", valence: 1, targetElectrons: 2, nx: 0.54, ny: 0.44 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 },
        { id: 1, from: 0, to: 2 },
        { id: 2, from: 0, to: 3 }
      ]
    },
    {
      id: "o3",
      formula: "O\u2083",
      name: "Ozone",
      charge: 0,
      totalValence: 18,
      minAbsFCSum: 2,
      hint: "Resonance: one O=O double bond, one O\u2013O single bond, 1 lone pair on central O.",
      atoms: [
        { id: 0, symbol: "O", valence: 6, targetElectrons: 8, nx: 0, ny: -0.22, isCentral: true },
        { id: 1, symbol: "O", valence: 6, targetElectrons: 8, nx: -0.58, ny: 0.28 },
        { id: 2, symbol: "O", valence: 6, targetElectrons: 8, nx: 0.58, ny: 0.28 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 },
        { id: 1, from: 0, to: 2 }
      ]
    },
    {
      id: "no3",
      formula: "NO\u2083\u207B",
      name: "Nitrate Ion",
      charge: -1,
      totalValence: 24,
      minAbsFCSum: 3,
      hint: "Polyatomic ion (1\u2212): one N=O double bond and two N\u2013O single bonds.",
      atoms: [
        { id: 0, symbol: "N", valence: 5, targetElectrons: 8, nx: 0, ny: 0.06, isCentral: true },
        { id: 1, symbol: "O", valence: 6, targetElectrons: 8, nx: 0, ny: -0.56 },
        { id: 2, symbol: "O", valence: 6, targetElectrons: 8, nx: -0.56, ny: 0.38 },
        { id: 3, symbol: "O", valence: 6, targetElectrons: 8, nx: 0.56, ny: 0.38 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 },
        { id: 1, from: 0, to: 2 },
        { id: 2, from: 0, to: 3 }
      ]
    },
    {
      id: "co3",
      formula: "CO\u2083\xB2\u207B",
      name: "Carbonate Ion",
      charge: -2,
      totalValence: 24,
      minAbsFCSum: 2,
      hint: "Polyatomic ion (2\u2212): one C=O double bond (FC 0) and two C\u2013O\u207B single bonds.",
      atoms: [
        { id: 0, symbol: "C", valence: 4, targetElectrons: 8, nx: 0, ny: 0.06, isCentral: true },
        { id: 1, symbol: "O", valence: 6, targetElectrons: 8, nx: 0, ny: -0.56 },
        { id: 2, symbol: "O", valence: 6, targetElectrons: 8, nx: -0.56, ny: 0.38 },
        { id: 3, symbol: "O", valence: 6, targetElectrons: 8, nx: 0.56, ny: 0.38 }
      ],
      bonds: [
        { id: 0, from: 0, to: 1 },
        { id: 1, from: 0, to: 2 },
        { id: 2, from: 0, to: 3 }
      ]
    }
  ];
  function computeUsedElectrons(atoms, bonds) {
    let total = 0;
    for (const b of bonds) {
      total += b.order * 2;
    }
    for (const a of atoms) {
      total += a.lonePairs * 2;
    }
    return total;
  }
  function recalcChemistry(atoms, bonds) {
    for (const atom of atoms) {
      let bondOrderSum = 0;
      for (const bond of bonds) {
        if (bond.spec.from === atom.spec.id || bond.spec.to === atom.spec.id) {
          bondOrderSum += bond.order;
        }
      }
      const nonBonding = atom.lonePairs * 2;
      atom.electrons = nonBonding + bondOrderSum * 2;
      atom.formalCharge = atom.spec.valence - nonBonding - bondOrderSum;
      if (atom.electrons < atom.spec.targetElectrons) {
        atom.octetState = "incomplete";
      } else if (atom.electrons === atom.spec.targetElectrons) {
        atom.octetState = "satisfied";
      } else {
        atom.octetState = "overfilled";
      }
    }
  }
  function inspectStructure(puzzle, atoms, bonds) {
    recalcChemistry(atoms, bonds);
    const used = computeUsedElectrons(atoms, bonds);
    const remaining = puzzle.totalValence - used;
    const unlinkedBonds = bonds.filter((b) => b.order === 0);
    if (unlinkedBonds.length > 0) {
      const unstableAtoms = /* @__PURE__ */ new Set();
      for (const b of unlinkedBonds) {
        unstableAtoms.add(b.spec.from);
        unstableAtoms.add(b.spec.to);
      }
      return {
        valid: false,
        reason: "BROKEN CIRCUIT: Bond all adjacent atoms",
        unstableAtomIds: [...unstableAtoms],
        unstableBondIds: unlinkedBonds.map((b) => b.spec.id)
      };
    }
    if (remaining > 0) {
      const incomplete = atoms.filter((a) => a.octetState !== "satisfied").map((a) => a.spec.id);
      return {
        valid: false,
        reason: `STRAY BUDGET: ${remaining} valence e\u207B left unplaced`,
        unstableAtomIds: incomplete.length > 0 ? incomplete : atoms.map((a) => a.spec.id),
        unstableBondIds: []
      };
    }
    if (remaining < 0) {
      return {
        valid: false,
        reason: `OVERLOAD: ${-remaining} excess e\u207B over budget`,
        unstableAtomIds: atoms.map((a) => a.spec.id),
        unstableBondIds: []
      };
    }
    const badOctetAtoms = atoms.filter((a) => a.octetState !== "satisfied");
    if (badOctetAtoms.length > 0) {
      const first = badOctetAtoms[0];
      const kind = first.spec.symbol === "H" ? "duet" : "octet";
      const verb = first.octetState === "overfilled" ? "Overfilled" : "Incomplete";
      return {
        valid: false,
        reason: `${verb.toUpperCase()} ${kind.toUpperCase()} on ${first.spec.symbol} (${first.electrons}/${first.spec.targetElectrons} e\u207B)`,
        unstableAtomIds: badOctetAtoms.map((a) => a.spec.id),
        unstableBondIds: []
      };
    }
    const absFCSum = atoms.reduce((sum, a) => sum + Math.abs(a.formalCharge), 0);
    if (absFCSum > puzzle.minAbsFCSum) {
      const nonZero = atoms.filter((a) => a.formalCharge !== 0).map((a) => a.spec.id);
      return {
        valid: false,
        reason: `HIGH FORMAL CHARGE: Reduce |FC| to ${puzzle.minAbsFCSum} (now ${absFCSum})`,
        unstableAtomIds: nonZero,
        unstableBondIds: []
      };
    }
    return {
      valid: true,
      reason: `${puzzle.formula} STABILIZED \u2014 Octets & formal charge optimal!`,
      unstableAtomIds: [],
      unstableBondIds: []
    };
  }

  // src/renderer.ts
  var COLORS = {
    navyDeep: "#0A1628",
    navyMid: "#0F213E",
    navyPlate: "rgba(11, 25, 48, 0.90)",
    gridMinor: "rgba(56, 152, 226, 0.08)",
    gridMajor: "rgba(56, 152, 226, 0.19)",
    teal: "#00F5D4",
    tealDim: "rgba(0, 245, 212, 0.35)",
    tealGlow: "rgba(0, 245, 212, 0.22)",
    gold: "#FFD166",
    goldDim: "rgba(255, 209, 102, 0.38)",
    cyanLight: "#A8DCFF",
    textPrimary: "#F0F7FF",
    textMuted: "#89B4D8",
    warnAmber: "#FFB703",
    alertRed: "#FF4D6D",
    borderBlueprint: "rgba(84, 179, 243, 0.38)"
  };
  function computeBoardMetrics(width, height) {
    const compact = width < 760 || height < 480;
    const topBarH = compact ? 52 : 64;
    const bottomBarH = compact ? 58 : 70;
    const safeTop = topBarH + 14;
    const safeBottom = bottomBarH + 14;
    const availW = Math.max(240, width - (compact ? 48 : 96));
    const availH = Math.max(180, height - safeTop - safeBottom);
    const boardScale = Math.min(availW * 0.44, availH * 0.46, compact ? 155 : 225);
    return {
      width,
      height,
      compact,
      topBarH,
      bottomBarH,
      centerX: width * 0.5,
      centerY: safeTop + availH * 0.5,
      boardScale
    };
  }
  function layoutAtoms(atoms, metrics) {
    const baseRadius = Math.max(26, Math.min(40, metrics.boardScale * 0.19));
    for (const atom of atoms) {
      atom.x = metrics.centerX + atom.spec.nx * metrics.boardScale;
      atom.y = metrics.centerY + atom.spec.ny * metrics.boardScale;
      atom.radius = atom.spec.symbol === "H" ? baseRadius * 0.84 : baseRadius;
    }
  }
  function computeUiButtons(screen, metrics) {
    const { width, height, compact } = metrics;
    const buttons = [];
    if (screen === "title") {
      const btnW = compact ? 220 : 260;
      const btnH2 = compact ? 48 : 54;
      const cardH = compact ? Math.min(height - 32, 310) : 390;
      const cardY = (height - cardH) * 0.5;
      buttons.push({
        id: "start",
        x: width * 0.5 - btnW * 0.5,
        y: cardY + cardH - btnH2 - (compact ? 18 : 26),
        w: btnW,
        h: btnH2
      });
      return buttons;
    }
    if (screen === "gameover") {
      const btnW = compact ? 210 : 250;
      const btnH2 = compact ? 48 : 54;
      const cardH = compact ? Math.min(height - 32, 310) : 370;
      const cardY = (height - cardH) * 0.5;
      buttons.push({
        id: "restart",
        x: width * 0.5 - btnW * 0.5,
        y: cardY + cardH - btnH2 - (compact ? 18 : 26),
        w: btnW,
        h: btnH2
      });
      return buttons;
    }
    const muteSize = 44;
    const pad = compact ? 10 : 16;
    buttons.push({
      id: "mute",
      x: width - pad - muteSize,
      y: pad + (metrics.topBarH - muteSize) * 0.5 - 4,
      w: muteSize,
      h: muteSize
    });
    const btnH = 44;
    const btnY = height - pad - btnH;
    const gap = compact ? 6 : 10;
    const inspectW = compact ? 112 : 148;
    const purgeW = compact ? 86 : 114;
    const eraseW = compact ? 74 : 92;
    const hintW = compact ? 64 : 80;
    let curX = width - pad;
    curX -= inspectW;
    buttons.push({ id: "inspect", x: curX, y: btnY, w: inspectW, h: btnH });
    curX -= gap + purgeW;
    buttons.push({ id: "purge", x: curX, y: btnY, w: purgeW, h: btnH });
    curX -= gap + eraseW;
    buttons.push({ id: "erase", x: curX, y: btnY, w: eraseW, h: btnH });
    curX -= gap + hintW;
    buttons.push({ id: "hint", x: curX, y: btnY, w: hintW, h: btnH });
    return buttons;
  }
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }
  function pickLonePairAngles(atom, atoms, bonds) {
    const bondAngles = [];
    for (const b of bonds) {
      let otherId = -1;
      if (b.spec.from === atom.spec.id) otherId = b.spec.to;
      else if (b.spec.to === atom.spec.id) otherId = b.spec.from;
      if (otherId >= 0) {
        const other = atoms.find((a) => a.spec.id === otherId);
        if (other) {
          bondAngles.push(Math.atan2(other.y - atom.y, other.x - atom.x));
        }
      }
    }
    const candidates = [];
    if (bondAngles.length === 1) {
      const opp = bondAngles[0] + Math.PI;
      candidates.push(opp, opp - Math.PI * 0.5, opp + Math.PI * 0.5, opp - Math.PI * 0.72);
    } else if (bondAngles.length === 2 && atom.lonePairs === 2) {
      const a1 = bondAngles[0];
      const a2 = bondAngles[1];
      const sx = Math.cos(a1) + Math.cos(a2);
      const sy = Math.sin(a1) + Math.sin(a2);
      const openBisector = Math.hypot(sx, sy) > 0.15 ? Math.atan2(-sy, -sx) : a1 + Math.PI * 0.5;
      if (Math.hypot(sx, sy) > 0.15) {
        candidates.push(openBisector - 0.52, openBisector + 0.52);
      } else {
        candidates.push(openBisector, openBisector + Math.PI);
      }
    } else {
      const step = Math.PI * 2 / 36;
      const occupied = [...bondAngles];
      for (let k = 0; k < 4; k++) {
        let bestAngle = -Math.PI * 0.5;
        let bestDist = -1;
        for (let i = 0; i < 36; i++) {
          const ang = -Math.PI * 0.5 + i * step;
          let minDiff = Math.PI;
          for (const occ of occupied) {
            const d = Math.abs(Math.atan2(Math.sin(ang - occ), Math.cos(ang - occ)));
            if (d < minDiff) minDiff = d;
          }
          if (minDiff > bestDist) {
            bestDist = minDiff;
            bestAngle = ang;
          }
        }
        candidates.push(bestAngle);
        occupied.push(bestAngle);
      }
    }
    return candidates.slice(0, atom.lonePairs);
  }
  function formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  function renderGame(ctx, state, metrics, buttons) {
    const { width, height } = metrics;
    ctx.save();
    if (state.shakeTime > 0) {
      const mag = state.shakeMagnitude * Math.min(1, state.shakeTime * 4);
      const sx = (Math.random() * 2 - 1) * mag;
      const sy = (Math.random() * 2 - 1) * mag;
      ctx.translate(sx, sy);
    }
    drawBlueprintBackground(ctx, state, metrics);
    drawSatelliteNodes(ctx, state, metrics);
    if (state.screen !== "title" && state.puzzle.charge !== 0) {
      drawIonBrackets(ctx, state, metrics);
    }
    if (state.screen === "title") {
      drawTitleShowcaseMolecule(ctx, state, metrics);
    } else {
      drawBonds(ctx, state);
      drawDragTether(ctx, state);
      drawAtoms(ctx, state);
    }
    drawEffects(ctx, state);
    if (!state.isCoarsePointer && state.pointerActive) {
      drawStylus(ctx, state);
    }
    ctx.restore();
    if (state.screen === "title") {
      drawTitleOverlay(ctx, state, metrics, buttons);
    } else if (state.screen === "gameover") {
      drawHud(ctx, state, metrics, buttons);
      drawGameOverOverlay(ctx, state, metrics, buttons);
    } else {
      drawHud(ctx, state, metrics, buttons);
    }
  }
  function drawBlueprintBackground(ctx, state, metrics) {
    const { width, height } = metrics;
    ctx.fillStyle = COLORS.navyDeep;
    ctx.fillRect(0, 0, width, height);
    if (state.bgImage && state.bgImage.complete && state.bgImage.naturalWidth > 0) {
      const imgRatio = state.bgImage.naturalWidth / state.bgImage.naturalHeight;
      const viewRatio = width / height;
      let drawW = width;
      let drawH = height;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        drawH = width / imgRatio;
        dy = (height - drawH) * 0.5;
      } else {
        drawW = height * imgRatio;
        dx = (width - drawW) * 0.5;
      }
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.drawImage(state.bgImage, dx, dy, drawW, drawH);
      ctx.restore();
    }
    const minor = metrics.compact ? 24 : 32;
    const major = minor * 4;
    const offsetX = metrics.centerX % minor;
    const offsetY = metrics.centerY % minor;
    ctx.lineWidth = 1;
    ctx.strokeStyle = COLORS.gridMinor;
    ctx.beginPath();
    for (let x = offsetX; x < width; x += minor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = offsetY; y < height; y += minor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();
    const majOffsetX = metrics.centerX % major;
    const majOffsetY = metrics.centerY % major;
    ctx.strokeStyle = COLORS.gridMajor;
    ctx.beginPath();
    for (let x = majOffsetX; x < width; x += major) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = majOffsetY; y < height; y += major) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();
    const grad = ctx.createRadialGradient(
      metrics.centerX,
      metrics.centerY,
      20,
      metrics.centerX,
      metrics.centerY,
      Math.max(width, height) * 0.55
    );
    grad.addColorStop(0, "rgba(0, 245, 212, 0.045)");
    grad.addColorStop(1, "rgba(6, 13, 25, 0.35)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }
  function drawSatelliteNodes(ctx, state, metrics) {
    const { centerX, centerY, boardScale } = metrics;
    const spanX = Math.max(boardScale * 1.48, metrics.width * 0.36);
    const spanY = Math.max(boardScale * 1.12, metrics.height * 0.28);
    for (const sat of state.satellites) {
      const curNx = sat.nx + (sat.targetNx - sat.nx) * sat.snapped;
      const curNy = sat.ny + (sat.targetNy - sat.ny) * sat.snapped;
      const x = centerX + curNx * spanX;
      const y = centerY + curNy * spanY;
      const tx = centerX + sat.targetNx * spanX;
      const ty = centerY + sat.targetNy * spanY;
      ctx.save();
      const active = sat.snapped > 0.05;
      ctx.strokeStyle = active ? `rgba(0, 245, 212, ${0.25 + sat.snapped * 0.55})` : "rgba(84, 179, 243, 0.16)";
      ctx.lineWidth = active ? 2 : 1;
      ctx.setLineDash(active ? [] : [4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tx + Math.cos(sat.traceAngle) * 34, ty + Math.sin(sat.traceAngle) * 34);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = active ? "rgba(0, 245, 212, 0.22)" : "rgba(15, 33, 62, 0.75)";
      ctx.strokeStyle = active ? COLORS.teal : "rgba(84, 179, 243, 0.28)";
      ctx.lineWidth = active ? 2 : 1.2;
      ctx.beginPath();
      ctx.arc(x, y, sat.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = active ? COLORS.gold : "rgba(137, 180, 216, 0.35)";
      ctx.beginPath();
      ctx.arc(x, y, active ? 3.2 : 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  function drawIonBrackets(ctx, state, metrics) {
    const padX = metrics.boardScale * 0.92;
    const padY = metrics.boardScale * 0.84;
    const left = metrics.centerX - padX;
    const right = metrics.centerX + padX;
    const top = metrics.centerY - padY;
    const bottom = metrics.centerY + padY;
    const hook = 18;
    ctx.save();
    ctx.strokeStyle = "rgba(0, 245, 212, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(left + hook, top);
    ctx.lineTo(left, top);
    ctx.lineTo(left, bottom);
    ctx.lineTo(left + hook, bottom);
    ctx.moveTo(right - hook, top);
    ctx.lineTo(right, top);
    ctx.lineTo(right, bottom);
    ctx.lineTo(right - hook, bottom);
    ctx.stroke();
    const chargeText = state.puzzle.charge === -1 ? "1\u2212" : state.puzzle.charge === -2 ? "2\u2212" : `${state.puzzle.charge}`;
    ctx.font = `700 ${metrics.compact ? 18 : 22}px "Space Mono", monospace`;
    ctx.fillStyle = COLORS.gold;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(chargeText, right + 8, top - 6);
    ctx.restore();
  }
  function drawTitleShowcaseMolecule(ctx, state, metrics) {
    const cx = metrics.centerX;
    const cy = metrics.centerY;
    const r = Math.min(metrics.width, metrics.height) * 0.34;
    const rot = state.time * 0.14;
    ctx.save();
    ctx.globalAlpha = 0.28;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    ctx.strokeStyle = COLORS.teal;
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % 6];
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      if (i % 2 === 0) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        ctx.beginPath();
        ctx.moveTo(p1.x + nx * 9, p1.y + ny * 9);
        ctx.lineTo(p2.x + nx * 9, p2.y + ny * 9);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 6; i++) {
      const p = pts[i];
      ctx.fillStyle = COLORS.navyMid;
      ctx.strokeStyle = COLORS.teal;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const outAng = rot + i * Math.PI / 3;
      const ex = p.x + Math.cos(outAng) * 29;
      const ey = p.y + Math.sin(outAng) * 29;
      ctx.fillStyle = COLORS.gold;
      ctx.beginPath();
      ctx.arc(ex, ey, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function drawBonds(ctx, state) {
    for (const bond of state.bonds) {
      const a = state.atoms.find((at) => at.spec.id === bond.spec.from);
      const b = state.atoms.find((at) => at.spec.id === bond.spec.to);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const nx = -uy;
      const ny = ux;
      const startX = a.x + ux * (a.radius + 4);
      const startY = a.y + uy * (a.radius + 4);
      const endX = b.x - ux * (b.radius + 4);
      const endY = b.y - uy * (b.radius + 4);
      const midX = (startX + endX) * 0.5;
      const midY = (startY + endY) * 0.5;
      const isHovered = state.hoveredBondId === bond.spec.id;
      const isZapped = bond.zapFlash > 0.05;
      ctx.save();
      if (bond.order === 0) {
        ctx.strokeStyle = isZapped ? COLORS.alertRed : isHovered ? COLORS.teal : "rgba(84, 179, 243, 0.36)";
        ctx.lineWidth = isHovered ? 2.5 : 1.8;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isHovered ? "rgba(0, 245, 212, 0.22)" : "rgba(15, 33, 62, 0.9)";
        ctx.strokeStyle = isZapped ? COLORS.alertRed : isHovered ? COLORS.teal : "rgba(84, 179, 243, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(midX, midY, isHovered ? 13 : 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isHovered ? COLORS.teal : COLORS.textMuted;
        ctx.font = '700 14px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("+", midX, midY + 0.5);
      } else {
        const spacing = bond.order === 3 ? 8.5 : 9.5;
        const offsets = bond.order === 1 ? [0] : bond.order === 2 ? [-spacing * 0.55, spacing * 0.55] : [-spacing, 0, spacing];
        const strokeCol = isZapped ? COLORS.alertRed : COLORS.teal;
        ctx.strokeStyle = isZapped ? "rgba(255, 77, 109, 0.35)" : isHovered || bond.snapGlow > 0.1 ? "rgba(0, 245, 212, 0.42)" : "rgba(0, 245, 212, 0.18)";
        ctx.lineWidth = 10 + bond.snapGlow * 6;
        ctx.lineCap = "round";
        for (const off of offsets) {
          ctx.beginPath();
          ctx.moveTo(startX + nx * off, startY + ny * off);
          ctx.lineTo(endX + nx * off, endY + ny * off);
          ctx.stroke();
        }
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = isHovered ? 4 : 3.2;
        for (const off of offsets) {
          ctx.beginPath();
          ctx.moveTo(startX + nx * off, startY + ny * off);
          ctx.lineTo(endX + nx * off, endY + ny * off);
          ctx.stroke();
        }
        const pulseT = (state.time * 0.75 + bond.spec.id * 0.37) % 1;
        const px = startX + (endX - startX) * pulseT;
        const py = startY + (endY - startY) * pulseT;
        ctx.fillStyle = "#E6FFFA";
        for (const off of offsets) {
          ctx.beginPath();
          ctx.arc(px + nx * off, py + ny * off, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }
  function drawDragTether(ctx, state) {
    if (state.dragFromAtomId === null) return;
    const fromAtom = state.atoms.find((a) => a.spec.id === state.dragFromAtomId);
    if (!fromAtom) return;
    ctx.save();
    ctx.strokeStyle = COLORS.teal;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(fromAtom.x, fromAtom.y);
    ctx.lineTo(state.pointerX, state.pointerY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(state.pointerX, state.pointerY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function drawAtoms(ctx, state) {
    for (const atom of state.atoms) {
      const isHovered = state.hoveredAtomId === atom.spec.id;
      const isZapped = atom.zapFlash > 0.05;
      const r = atom.radius;
      ctx.save();
      const ringR = r + 7;
      if (atom.octetState === "satisfied" && !isZapped) {
        ctx.strokeStyle = "rgba(0, 245, 212, 0.25)";
        ctx.lineWidth = 7 + atom.snapGlow * 5;
        ctx.beginPath();
        ctx.arc(atom.x, atom.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = COLORS.teal;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(atom.x, atom.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
      } else if (atom.octetState === "overfilled" || isZapped) {
        const pulse = 0.55 + 0.45 * Math.sin(state.time * 10 + atom.pulsePhase);
        ctx.strokeStyle = `rgba(255, 77, 109, ${0.45 + pulse * 0.55})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(atom.x, atom.y, ringR + pulse * 2, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = "rgba(137, 180, 216, 0.25)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(atom.x, atom.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        const frac = Math.min(1, atom.electrons / atom.spec.targetElectrons);
        if (frac > 0) {
          ctx.strokeStyle = COLORS.warnAmber;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(atom.x, atom.y, ringR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
          ctx.stroke();
        }
      }
      ctx.fillStyle = isZapped ? "#3D1022" : isHovered ? "#15315C" : "#0E203D";
      ctx.strokeStyle = isZapped ? COLORS.alertRed : isHovered ? COLORS.gold : atom.octetState === "satisfied" ? COLORS.teal : "#4EA8DE";
      ctx.lineWidth = isHovered ? 3 : 2.2;
      ctx.beginPath();
      ctx.arc(atom.x, atom.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(168, 220, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(atom.x, atom.y, r - 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = COLORS.textPrimary;
      ctx.font = `700 ${Math.round(r * 0.72)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(atom.spec.symbol, atom.x, atom.y - r * 0.14);
      ctx.fillStyle = atom.octetState === "satisfied" ? COLORS.teal : atom.octetState === "overfilled" ? COLORS.alertRed : COLORS.warnAmber;
      ctx.font = `700 ${Math.max(10, Math.round(r * 0.34))}px "Space Mono", monospace`;
      ctx.fillText(`${atom.electrons}/${atom.spec.targetElectrons}`, atom.x, atom.y + r * 0.44);
      if (atom.lonePairs > 0) {
        const angles = pickLonePairAngles(atom, state.atoms, state.bonds);
        const orbitR = r + 17;
        const dotSep = 6.2;
        for (const ang of angles) {
          const cx = atom.x + Math.cos(ang) * orbitR;
          const cy = atom.y + Math.sin(ang) * orbitR;
          const tx = -Math.sin(ang) * dotSep;
          const ty = Math.cos(ang) * dotSep;
          for (const sign of [-1, 1]) {
            const dx = cx + tx * sign;
            const dy = cy + ty * sign;
            ctx.fillStyle = "rgba(255, 209, 102, 0.28)";
            ctx.beginPath();
            ctx.arc(dx, dy, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = COLORS.gold;
            ctx.beginPath();
            ctx.arc(dx, dy, 4.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#FFF7D6";
            ctx.beginPath();
            ctx.arc(dx - 1.2, dy - 1.2, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      const fc = atom.formalCharge;
      const fcLabel = fc === 0 ? "FC 0" : fc > 0 ? `FC +${fc}` : `FC ${fc}`;
      const sideDir = atom.spec.nx < -0.1 ? -1 : 1;
      const badgeX = atom.x + sideDir * (r * 0.96);
      const badgeY = atom.y - r * 0.96;
      const badgeW = 46;
      const badgeH = 19;
      const fcBg = fc === 0 ? "rgba(0, 74, 72, 0.92)" : Math.abs(fc) === 1 ? "rgba(92, 58, 8, 0.94)" : "rgba(110, 16, 36, 0.95)";
      const fcBorder = fc === 0 ? COLORS.teal : Math.abs(fc) === 1 ? COLORS.warnAmber : COLORS.alertRed;
      const fcTextCol = fc === 0 ? COLORS.teal : Math.abs(fc) === 1 ? COLORS.gold : "#FF8FA3";
      drawRoundedRect(ctx, badgeX - badgeW * 0.5, badgeY - badgeH * 0.5, badgeW, badgeH, 6);
      ctx.fillStyle = fcBg;
      ctx.fill();
      ctx.strokeStyle = fcBorder;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = fcTextCol;
      ctx.font = '700 10.5px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(fcLabel, badgeX, badgeY + 0.5);
      ctx.restore();
    }
  }
  function drawEffects(ctx, state) {
    for (const p of state.particles) {
      const t = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = t;
      if (p.kind === "ring") {
        const radius = p.size * (1 + (1 - t) * 2.6);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5 * t;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    for (const arc of state.arcs) {
      if (arc.points.length < 2) continue;
      const alpha = Math.max(0, arc.life / arc.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 4.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(arc.points[0].x, arc.points[0].y);
      for (let i = 1; i < arc.points.length; i++) {
        ctx.lineTo(arc.points[i].x, arc.points[i].y);
      }
      ctx.stroke();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
  }
  function drawStylus(ctx, state) {
    if (state.stylusTrail.length > 1) {
      ctx.save();
      for (let i = 1; i < state.stylusTrail.length; i++) {
        const p0 = state.stylusTrail[i - 1];
        const p1 = state.stylusTrail[i];
        const alpha = Math.max(0, 1 - p1.age / 0.25) * 0.45;
        if (alpha <= 0.01) continue;
        ctx.strokeStyle = `rgba(0, 245, 212, ${alpha})`;
        ctx.lineWidth = 2.2 * (1 - p1.age / 0.25);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    const x = state.pointerX;
    const y = state.pointerY;
    ctx.save();
    ctx.strokeStyle = state.eraseMode ? COLORS.warnAmber : COLORS.teal;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = state.eraseMode ? COLORS.warnAmber : COLORS.gold;
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function drawHud(ctx, state, metrics, buttons) {
    const { width, height, compact } = metrics;
    const pad = compact ? 10 : 16;
    const barH = metrics.topBarH;
    const leftOffset = compact ? 54 : pad;
    const leftW = compact ? Math.min(200, width * 0.28) : 265;
    drawRoundedRect(ctx, leftOffset, pad, leftW, barH - 8, 8);
    ctx.fillStyle = COLORS.navyPlate;
    ctx.fill();
    ctx.strokeStyle = COLORS.borderBlueprint;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = COLORS.teal;
    ctx.font = `700 ${compact ? 11 : 12}px "Space Mono", monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(
      `BLUEPRINT ${String(state.levelIndex + 1).padStart(2, "0")}/${String(state.totalLevels).padStart(2, "0")}`,
      leftOffset + 12,
      pad + 7
    );
    ctx.fillStyle = COLORS.textPrimary;
    ctx.font = `700 ${compact ? 15 : 19}px "Chakra Petch", sans-serif`;
    ctx.fillText(`${state.puzzle.formula} \xB7 ${state.puzzle.name}`, leftOffset + 12, pad + (compact ? 22 : 25));
    const budgetW = compact ? Math.min(220, width * 0.3) : 290;
    const budgetX = width * 0.5 - budgetW * 0.5;
    drawRoundedRect(ctx, budgetX, pad, budgetW, barH - 8, 8);
    ctx.fillStyle = COLORS.navyPlate;
    ctx.fill();
    ctx.strokeStyle = state.remainingElectrons === 0 ? COLORS.teal : COLORS.goldDim;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.font = `700 ${compact ? 11 : 12}px "Space Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(
      `VALENCE BUDGET: ${state.remainingElectrons} / ${state.puzzle.totalValence} e\u207B`,
      width * 0.5,
      pad + 7
    );
    const maxPips = Math.min(state.puzzle.totalValence, 24);
    const pipSpacing = Math.min(10.5, (budgetW - 28) / Math.max(1, maxPips));
    const pipStartX = width * 0.5 - (maxPips - 1) * pipSpacing * 0.5;
    const pipY = pad + (compact ? 31 : 38);
    for (let i = 0; i < maxPips; i++) {
      const filled = i < state.remainingElectrons;
      ctx.fillStyle = filled ? COLORS.gold : "rgba(137, 180, 216, 0.22)";
      ctx.beginPath();
      ctx.arc(pipStartX + i * pipSpacing, pipY, compact ? 3 : 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    const muteBtn = buttons.find((b) => b.id === "mute");
    const rightEnd = muteBtn ? muteBtn.x - 8 : width - pad;
    const rightW = compact ? 148 : 196;
    const rightX = rightEnd - rightW;
    const lowTime = state.shiftTime <= 20;
    drawRoundedRect(ctx, rightX, pad, rightW, barH - 8, 8);
    ctx.fillStyle = COLORS.navyPlate;
    ctx.fill();
    ctx.strokeStyle = lowTime ? COLORS.alertRed : COLORS.borderBlueprint;
    ctx.lineWidth = lowTime ? 2 : 1.4;
    ctx.stroke();
    ctx.fillStyle = lowTime ? COLORS.alertRed : COLORS.textPrimary;
    ctx.font = `700 ${compact ? 15 : 18}px "Space Mono", monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(formatTime(state.shiftTime), rightX + 12, pad + (barH - 8) * 0.5);
    ctx.fillStyle = COLORS.teal;
    ctx.font = `700 ${compact ? 13 : 15}px "Space Mono", monospace`;
    ctx.textAlign = "right";
    ctx.fillText(`${state.score} PT`, rightX + rightW - 12, pad + (barH - 8) * 0.5);
    const inspectBtn = buttons.find((b) => b.id === "inspect");
    const hintBtn = buttons.find((b) => b.id === "hint");
    const statusRight = hintBtn ? hintBtn.x - 10 : width * 0.5;
    const statusW = Math.max(140, statusRight - pad);
    const statusH = 44;
    const statusY = height - pad - statusH;
    drawRoundedRect(ctx, pad, statusY, statusW, statusH, 8);
    ctx.fillStyle = COLORS.navyPlate;
    ctx.fill();
    const statusBorder = state.statusTone === "error" ? COLORS.alertRed : state.statusTone === "success" ? COLORS.teal : state.statusTone === "warn" ? COLORS.warnAmber : COLORS.borderBlueprint;
    ctx.strokeStyle = statusBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const statusText = state.showHint ? `HINT: ${state.puzzle.hint}` : state.statusMessage;
    ctx.fillStyle = state.statusTone === "error" ? "#FF8FA3" : state.statusTone === "success" ? COLORS.teal : state.showHint ? COLORS.gold : COLORS.cyanLight;
    ctx.font = `600 ${compact ? 12 : 14}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad + 10, statusY, statusW - 20, statusH);
    ctx.clip();
    ctx.fillText(statusText, pad + 12, statusY + statusH * 0.5);
    ctx.restore();
    for (const btn of buttons) {
      const hovered = state.hoveredButtonId === btn.id;
      drawHudButton(ctx, btn, state, hovered, compact);
    }
    void inspectBtn;
  }
  function drawHudButton(ctx, btn, state, hovered, compact) {
    ctx.save();
    drawRoundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    let bg = "rgba(15, 34, 64, 0.94)";
    let border = COLORS.borderBlueprint;
    let textCol = COLORS.textPrimary;
    let label = "";
    if (btn.id === "inspect") {
      bg = hovered ? "#00F5D4" : "rgba(0, 245, 212, 0.18)";
      border = COLORS.teal;
      textCol = hovered ? "#061524" : COLORS.teal;
      label = compact ? "INSPECT" : "INSPECT CIRCUIT";
    } else if (btn.id === "purge") {
      const low = state.shiftTime <= 20;
      bg = hovered ? "rgba(255, 77, 109, 0.28)" : low ? "rgba(255, 77, 109, 0.18)" : bg;
      border = low || hovered ? COLORS.alertRed : "rgba(255, 183, 3, 0.55)";
      textCol = low ? "#FF8FA3" : COLORS.gold;
      label = compact ? "PURGE" : "PURGE FUSE";
    } else if (btn.id === "erase") {
      bg = state.eraseMode ? "rgba(255, 183, 3, 0.26)" : hovered ? "rgba(84, 179, 243, 0.22)" : bg;
      border = state.eraseMode ? COLORS.warnAmber : COLORS.borderBlueprint;
      textCol = state.eraseMode ? COLORS.gold : COLORS.cyanLight;
      label = state.eraseMode ? "ERASE ON" : "ERASE";
    } else if (btn.id === "hint") {
      bg = state.showHint ? "rgba(255, 209, 102, 0.22)" : hovered ? "rgba(84, 179, 243, 0.22)" : bg;
      border = state.showHint ? COLORS.gold : COLORS.borderBlueprint;
      textCol = state.showHint ? COLORS.gold : COLORS.cyanLight;
      label = "HINT";
    } else if (btn.id === "mute") {
      bg = hovered ? "rgba(84, 179, 243, 0.24)" : COLORS.navyPlate;
      border = state.muted ? COLORS.alertRed : COLORS.borderBlueprint;
      textCol = state.muted ? "#FF8FA3" : COLORS.teal;
      label = state.muted ? "OFF" : "SFX";
    }
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = btn.id === "inspect" ? 2 : 1.5;
    ctx.stroke();
    ctx.fillStyle = textCol;
    ctx.font = `700 ${compact ? 12 : 13.5}px "Chakra Petch", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, btn.x + btn.w * 0.5, btn.y + btn.h * 0.5 + 0.5);
    ctx.restore();
  }
  function drawTitleOverlay(ctx, state, metrics, buttons) {
    const { width, height, compact } = metrics;
    const cardW = Math.min(width - 32, compact ? 480 : 580);
    const cardH = compact ? Math.min(height - 32, 310) : 390;
    const cardX = (width - cardW) * 0.5;
    const cardY = (height - cardH) * 0.5;
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.fillStyle = "rgba(8, 19, 38, 0.92)";
    ctx.fill();
    ctx.strokeStyle = COLORS.teal;
    ctx.lineWidth = 2;
    ctx.stroke();
    const tick = 12;
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX + 10, cardY + 10 + tick);
    ctx.lineTo(cardX + 10, cardY + 10);
    ctx.lineTo(cardX + 10 + tick, cardY + 10);
    ctx.moveTo(cardX + cardW - 10 - tick, cardY + 10);
    ctx.lineTo(cardX + cardW - 10, cardY + 10);
    ctx.lineTo(cardX + cardW - 10, cardY + 10 + tick);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.font = `700 ${compact ? 11 : 13}px "Space Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("HS CHEMISTRY \xB7 LEWIS STRUCTURES & FORMAL CHARGE", width * 0.5, cardY + (compact ? 20 : 30));
    ctx.fillStyle = COLORS.textPrimary;
    ctx.font = `700 ${compact ? 30 : 44}px "Chakra Petch", sans-serif`;
    ctx.fillText("LEWIS DOT CIRCUIT", width * 0.5, cardY + (compact ? 42 : 56));
    ctx.fillStyle = COLORS.cyanLight;
    ctx.font = `400 ${compact ? 13 : 16}px "Chakra Petch", sans-serif`;
    ctx.fillText(
      "Wire valence electrons into stable octets and minimal formal charges.",
      width * 0.5,
      cardY + (compact ? 82 : 114)
    );
    const chipY = cardY + (compact ? 118 : 164);
    const chipH = compact ? 64 : 84;
    const chipGap = compact ? 8 : 14;
    const chipW = (cardW - 44 - chipGap * 2) / 3;
    const items = [
      { title: "BONDS", desc: "Tap/drag link\n1 / 2 / 3 order", color: COLORS.teal },
      { title: "LONE PAIRS", desc: "Tap atom node\n+2 gold e\u207B", color: COLORS.gold },
      { title: "INSPECT", desc: "Satisfy octets\nMinimize |FC|", color: "#5AC8FA" }
    ];
    items.forEach((item, idx) => {
      const cx = cardX + 22 + idx * (chipW + chipGap);
      drawRoundedRect(ctx, cx, chipY, chipW, chipH, 8);
      ctx.fillStyle = "rgba(15, 35, 66, 0.85)";
      ctx.fill();
      ctx.strokeStyle = "rgba(84, 179, 243, 0.32)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = item.color;
      ctx.font = `700 ${compact ? 12 : 14}px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(item.title, cx + chipW * 0.5, chipY + (compact ? 9 : 14));
      ctx.fillStyle = COLORS.textMuted;
      ctx.font = `400 ${compact ? 11 : 13}px "Chakra Petch", sans-serif`;
      const lines = item.desc.split("\n");
      lines.forEach((ln, li) => {
        ctx.fillText(ln, cx + chipW * 0.5, chipY + (compact ? 28 : 38) + li * (compact ? 14 : 18));
      });
    });
    if (state.bestScore > 0) {
      ctx.fillStyle = COLORS.textMuted;
      ctx.font = `700 12px "Space Mono", monospace`;
      ctx.fillText(`BEST SHIFT: ${state.bestScore} PT`, width * 0.5, chipY + chipH + (compact ? 10 : 16));
    }
    const startBtn = buttons.find((b) => b.id === "start");
    if (startBtn) {
      const hovered = state.hoveredButtonId === "start";
      drawRoundedRect(ctx, startBtn.x, startBtn.y, startBtn.w, startBtn.h, 10);
      ctx.fillStyle = hovered ? "#29FFE3" : COLORS.teal;
      ctx.fill();
      ctx.fillStyle = "#061524";
      ctx.font = `700 ${compact ? 17 : 20}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("START SHIFT", startBtn.x + startBtn.w * 0.5, startBtn.y + startBtn.h * 0.5 + 1);
    }
    ctx.restore();
  }
  function drawGameOverOverlay(ctx, state, metrics, buttons) {
    const { width, height, compact } = metrics;
    const allCleared = state.completedCount >= state.totalLevels;
    const cardW = Math.min(width - 32, compact ? 450 : 520);
    const cardH = compact ? Math.min(height - 32, 310) : 370;
    const cardX = (width - cardW) * 0.5;
    const cardY = (height - cardH) * 0.5;
    ctx.save();
    ctx.fillStyle = "rgba(4, 10, 20, 0.65)";
    ctx.fillRect(0, 0, width, height);
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.fillStyle = "rgba(8, 19, 38, 0.96)";
    ctx.fill();
    ctx.strokeStyle = allCleared ? COLORS.teal : COLORS.warnAmber;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = allCleared ? COLORS.teal : COLORS.gold;
    ctx.font = `700 ${compact ? 12 : 14}px "Space Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(allCleared ? "ALL BLUEPRINTS STABILIZED" : "SHIFT FUSE BLOWN", width * 0.5, cardY + 24);
    ctx.fillStyle = COLORS.textPrimary;
    ctx.font = `700 ${compact ? 28 : 38}px "Chakra Petch", sans-serif`;
    ctx.fillText(allCleared ? "SHIFT COMPLETE" : "SHIFT TIMEOUT", width * 0.5, cardY + 48);
    const stats = [
      { label: "STABILIZED", val: `${state.completedCount} / ${state.totalLevels}` },
      { label: "FINAL SCORE", val: `${state.score} PT` },
      { label: "CIRCUIT ZAPS", val: `${state.zaps}` },
      { label: "BEST SCORE", val: `${Math.max(state.score, state.bestScore)} PT` }
    ];
    const gridY = cardY + (compact ? 102 : 124);
    const cellW = (cardW - 56) * 0.5;
    const cellH = compact ? 54 : 66;
    const gap = 12;
    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = cardX + 22 + col * (cellW + gap);
      const sy = gridY + row * (cellH + gap);
      drawRoundedRect(ctx, sx, sy, cellW, cellH, 8);
      ctx.fillStyle = "rgba(15, 35, 66, 0.85)";
      ctx.fill();
      ctx.strokeStyle = "rgba(84, 179, 243, 0.3)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = COLORS.textMuted;
      ctx.font = `700 11px "Space Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(st.label, sx + cellW * 0.5, sy + 10);
      ctx.fillStyle = COLORS.gold;
      ctx.font = `700 ${compact ? 17 : 21}px "Space Mono", monospace`;
      ctx.fillText(st.val, sx + cellW * 0.5, sy + (compact ? 26 : 31));
    });
    const restartBtn = buttons.find((b) => b.id === "restart");
    if (restartBtn) {
      const hovered = state.hoveredButtonId === "restart";
      drawRoundedRect(ctx, restartBtn.x, restartBtn.y, restartBtn.w, restartBtn.h, 10);
      ctx.fillStyle = hovered ? "#29FFE3" : COLORS.teal;
      ctx.fill();
      ctx.fillStyle = "#061524";
      ctx.font = `700 ${compact ? 16 : 19}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("NEW SHIFT", restartBtn.x + restartBtn.w * 0.5, restartBtn.y + restartBtn.h * 0.5 + 1);
    }
    ctx.restore();
  }

  // src/game.ts
  var INITIAL_SHIFT_TIME = 180;
  var ZAP_TIME_PENALTY = 10;
  var LewisDotCircuitGame = class {
    canvas;
    ctx;
    sound;
    screen = "title";
    levelIndex = 0;
    score = 0;
    bestScore = 0;
    bestCleared = 0;
    zaps = 0;
    completedCount = 0;
    shiftTime = INITIAL_SHIFT_TIME;
    atoms = [];
    bonds = [];
    satellites = [];
    particles = [];
    arcs = [];
    stylusTrail = [];
    metrics;
    buttons = [];
    time = 0;
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    pointerX = 0;
    pointerY = 0;
    pointerActive = false;
    isCoarsePointer = false;
    hoveredAtomId = null;
    hoveredBondId = null;
    hoveredButtonId = null;
    dragFromAtomId = null;
    dragMoved = false;
    pointerDownX = 0;
    pointerDownY = 0;
    eraseMode = false;
    showHint = false;
    statusMessage = "Tap atoms for lone pairs \xB7 Tap or drag links for bonds";
    statusTone = "neutral";
    shakeTime = 0;
    shakeMagnitude = 0;
    chainTimer = 0;
    bgImage = null;
    boundResize;
    boundKeyDown;
    boundPointerDown;
    boundPointerMove;
    boundPointerUp;
    boundContextMenu;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = ctx;
      this.sound = new SoundEngine(false);
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.metrics = computeBoardMetrics(window.innerWidth || 1280, window.innerHeight || 720);
      const img = new Image();
      img.src = "assets/backgrounds/blueprint_bg.png";
      this.bgImage = img;
      this.boundResize = () => this.handleResize();
      this.boundKeyDown = (e) => this.handleKeyDown(e);
      this.boundPointerDown = (e) => this.handlePointerDown(e);
      this.boundPointerMove = (e) => this.handlePointerMove(e);
      this.boundPointerUp = (e) => this.handlePointerUp(e);
      this.boundContextMenu = (e) => this.handleContextMenu(e);
      window.addEventListener("resize", this.boundResize);
      window.addEventListener("keydown", this.boundKeyDown);
      this.canvas.addEventListener("pointerdown", this.boundPointerDown);
      window.addEventListener("pointermove", this.boundPointerMove);
      window.addEventListener("pointerup", this.boundPointerUp);
      this.canvas.addEventListener("contextmenu", this.boundContextMenu);
      this.loadLevel(0);
      this.handleResize();
      this.registerWindowHandle();
      loadProgress().then((saved) => {
        this.bestScore = saved.bestScore;
        this.bestCleared = saved.bestCleared;
        this.sound.setMuted(saved.muted);
      });
    }
    start() {
      this.lastTimestamp = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1e3));
        this.lastTimestamp = now;
        if (!this.paused) {
          this.step(dt);
        }
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }
    destroy() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this.boundResize);
      window.removeEventListener("keydown", this.boundKeyDown);
      this.canvas.removeEventListener("pointerdown", this.boundPointerDown);
      window.removeEventListener("pointermove", this.boundPointerMove);
      window.removeEventListener("pointerup", this.boundPointerUp);
      this.canvas.removeEventListener("contextmenu", this.boundContextMenu);
    }
    registerWindowHandle() {
      const handle = {
        get state() {
          return self.getSnapshot();
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.render();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTimestamp = performance.now();
        },
        startShift: () => this.startShift(),
        inspectCircuit: () => this.inspectCircuit(),
        purgeFuse: () => this.purgeFuse(),
        solveCurrentForTest: () => this.solveCurrentForTest()
      };
      const self = this;
      window.game = handle;
    }
    getSnapshot() {
      const puzzle = PUZZLES[this.levelIndex] ?? PUZZLES[0];
      const used = computeUsedElectrons(this.atoms, this.bonds);
      const stabilized = this.atoms.filter((a) => a.octetState === "satisfied").length;
      return {
        screen: this.screen === "level_clear" ? "playing" : this.screen,
        score: this.score,
        lives: Math.max(0, Math.ceil(this.shiftTime / 30)),
        levelIndex: this.levelIndex,
        totalLevels: PUZZLES.length,
        formula: puzzle.formula,
        remainingElectrons: puzzle.totalValence - used,
        totalValence: puzzle.totalValence,
        shiftTime: Number(this.shiftTime.toFixed(2)),
        zaps: this.zaps,
        completedCount: this.completedCount,
        eraseMode: this.eraseMode,
        muted: this.sound.isMuted(),
        player: {
          x: Math.round(this.pointerX),
          y: Math.round(this.pointerY),
          atomsStabilized: stabilized,
          totalAtoms: this.atoms.length
        }
      };
    }
    handleResize() {
      const w = Math.max(320, window.innerWidth || 1280);
      const h = Math.max(240, window.innerHeight || 720);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.metrics = computeBoardMetrics(w, h);
      layoutAtoms(this.atoms, this.metrics);
      this.buttons = computeUiButtons(this.screen, this.metrics);
      this.render();
    }
    loadLevel(index) {
      this.levelIndex = Math.max(0, Math.min(PUZZLES.length - 1, index));
      const puzzle = PUZZLES[this.levelIndex];
      this.atoms = puzzle.atoms.map((spec, idx) => ({
        spec,
        lonePairs: 0,
        x: 0,
        y: 0,
        radius: 34,
        electrons: 0,
        formalCharge: spec.valence,
        octetState: "incomplete",
        pulsePhase: idx * 1.1,
        zapFlash: 0,
        snapGlow: 0
      }));
      this.bonds = puzzle.bonds.map((spec) => ({
        spec,
        order: 0,
        zapFlash: 0,
        snapGlow: 0,
        hoverAmount: 0
      }));
      const satAngles = [-0.46, 0, 0.46, Math.PI - 0.46, Math.PI, Math.PI + 0.46];
      this.satellites = satAngles.map((ang) => {
        const targetNx = Math.cos(ang) * 0.96;
        const targetNy = Math.sin(ang) * 0.84;
        return {
          nx: targetNx * 1.18,
          ny: targetNy * 1.18,
          targetNx,
          targetNy,
          snapped: 0,
          radius: 7,
          traceAngle: ang
        };
      });
      recalcChemistry(this.atoms, this.bonds);
      layoutAtoms(this.atoms, this.metrics);
      this.showHint = false;
      this.eraseMode = false;
      this.statusTone = "neutral";
      this.statusMessage = this.isCoarsePointer ? "Tap links for bonds \xB7 Tap atoms for lone pairs" : "Click/drag links for bonds \xB7 Click atoms for lone pairs \xB7 Right-click removes";
    }
    startShift() {
      this.sound.unlock();
      this.sound.playUiClick();
      this.screen = "playing";
      this.score = 0;
      this.zaps = 0;
      this.completedCount = 0;
      this.shiftTime = INITIAL_SHIFT_TIME;
      this.particles = [];
      this.arcs = [];
      this.chainTimer = 0;
      this.loadLevel(0);
      this.buttons = computeUiButtons(this.screen, this.metrics);
    }
    getRemainingElectrons() {
      const puzzle = PUZZLES[this.levelIndex];
      return puzzle.totalValence - computeUsedElectrons(this.atoms, this.bonds);
    }
    modifyBond(bond, decrement) {
      if (this.screen !== "playing") return;
      this.sound.unlock();
      if (decrement) {
        if (bond.order > 0) {
          bond.order = bond.order - 1;
          recalcChemistry(this.atoms, this.bonds);
          this.sound.playBondSnap(bond.order);
          this.spawnBondSparks(bond, "#FFD166", 6);
          vibrate(10);
        }
        return;
      }
      const remaining = this.getRemainingElectrons();
      if (bond.order < 3 && remaining >= 2) {
        bond.order = bond.order + 1;
        bond.snapGlow = 0.8;
        recalcChemistry(this.atoms, this.bonds);
        this.sound.playBondSnap(bond.order);
        this.spawnBondSparks(bond, "#00F5D4", 8);
        vibrate(12);
      } else if (bond.order > 0) {
        bond.order = 0;
        recalcChemistry(this.atoms, this.bonds);
        this.sound.playBondSnap(0);
        this.spawnBondSparks(bond, "#FFD166", 6);
        vibrate(8);
      } else {
        this.sound.playBudgetEmpty();
        this.setStatus("NO ELECTRONS LEFT: Remove a bond or lone pair to reallocate", "warn");
      }
    }
    modifyAtomLonePairs(atom, decrement) {
      if (this.screen !== "playing") return;
      this.sound.unlock();
      const maxPairs = atom.spec.symbol === "H" ? 1 : 4;
      if (decrement) {
        if (atom.lonePairs > 0) {
          atom.lonePairs -= 1;
          recalcChemistry(this.atoms, this.bonds);
          this.sound.playElectronTick(false, atom.lonePairs);
          this.spawnRadialSparks(atom.x, atom.y, "#FFD166", 5);
          vibrate(8);
        }
        return;
      }
      const remaining = this.getRemainingElectrons();
      if (atom.lonePairs < maxPairs && remaining >= 2) {
        atom.lonePairs += 1;
        recalcChemistry(this.atoms, this.bonds);
        this.sound.playElectronTick(true, atom.lonePairs);
        this.spawnRadialSparks(atom.x, atom.y, "#FFD166", 7);
        vibrate(10);
      } else if (atom.lonePairs > 0) {
        atom.lonePairs = 0;
        recalcChemistry(this.atoms, this.bonds);
        this.sound.playElectronTick(false, 0);
        this.spawnRadialSparks(atom.x, atom.y, "#89B4D8", 5);
        vibrate(8);
      } else {
        this.sound.playBudgetEmpty();
        this.setStatus("NO ELECTRONS LEFT: Remove a bond or lone pair to reallocate", "warn");
      }
    }
    purgeFuse() {
      if (this.screen !== "playing") return;
      this.sound.unlock();
      this.sound.playFusePurge();
      vibrate(25);
      for (const atom of this.atoms) {
        if (atom.lonePairs > 0) {
          this.spawnRadialSparks(atom.x, atom.y, "#FFD166", 10);
          atom.lonePairs = 0;
        }
        atom.zapFlash = 0.5;
      }
      for (const bond of this.bonds) {
        if (bond.order > 0) {
          this.spawnBondSparks(bond, "#00F5D4", 10);
          bond.order = 0;
        }
        bond.zapFlash = 0.5;
      }
      recalcChemistry(this.atoms, this.bonds);
      this.shakeTime = 0.28;
      this.shakeMagnitude = 7;
      this.setStatus("FUSE PURGED: All valence electrons scattered back to budget", "warn");
    }
    inspectCircuit() {
      if (this.screen !== "playing") return null;
      this.sound.unlock();
      const puzzle = PUZZLES[this.levelIndex];
      const result = inspectStructure(puzzle, this.atoms, this.bonds);
      if (result.valid) {
        this.completedCount += 1;
        const basePoints = 250 + this.levelIndex * 50;
        const timeBonus = Math.round(Math.min(120, this.shiftTime * 0.5));
        this.score += basePoints + timeBonus;
        this.shiftTime = Math.min(INITIAL_SHIFT_TIME, this.shiftTime + 15);
        this.sound.playChainReaction();
        vibrate(30);
        this.setStatus(`${result.reason} (+${basePoints + timeBonus} PT, +15s)`, "success");
        for (const atom of this.atoms) {
          atom.snapGlow = 1;
          this.spawnRadialSparks(atom.x, atom.y, "#00F5D4", 14);
          this.particles.push({
            x: atom.x,
            y: atom.y,
            vx: 0,
            vy: 0,
            life: 0.65,
            maxLife: 0.65,
            color: "#00F5D4",
            size: atom.radius,
            kind: "ring"
          });
        }
        for (const bond of this.bonds) {
          bond.snapGlow = 1;
        }
        this.screen = "level_clear";
        this.chainTimer = 1.35;
        this.persistBest();
      } else {
        this.zaps += 1;
        this.shiftTime = Math.max(0, this.shiftTime - ZAP_TIME_PENALTY);
        this.sound.playZap();
        vibrate(40);
        this.shakeTime = 0.35;
        this.shakeMagnitude = 10;
        this.setStatus(`ZAP (-${ZAP_TIME_PENALTY}s): ${result.reason}`, "error");
        for (const atomId of result.unstableAtomIds) {
          const atom = this.atoms.find((a) => a.spec.id === atomId);
          if (atom) {
            atom.zapFlash = 1;
            this.spawnRadialSparks(atom.x, atom.y, "#FF4D6D", 12);
            this.spawnLightningArc(atom.x, atom.y, atom.x + (Math.random() - 0.5) * 90, atom.y + (Math.random() - 0.5) * 90, "#FF4D6D");
          }
        }
        for (const bondId of result.unstableBondIds) {
          const bond = this.bonds.find((b) => b.spec.id === bondId);
          if (bond) {
            bond.zapFlash = 1;
            const a = this.atoms.find((at) => at.spec.id === bond.spec.from);
            const b = this.atoms.find((at) => at.spec.id === bond.spec.to);
            if (a && b) {
              this.spawnLightningArc(a.x, a.y, b.x, b.y, "#FF4D6D");
            }
          }
        }
        if (this.shiftTime <= 0) {
          this.triggerShiftTimeout();
        }
      }
      return result;
    }
    triggerShiftTimeout() {
      this.sound.playFusePurge();
      this.screen = "gameover";
      this.buttons = computeUiButtons(this.screen, this.metrics);
      this.persistBest();
    }
    persistBest() {
      if (this.score > this.bestScore || this.completedCount > this.bestCleared) {
        this.bestScore = Math.max(this.bestScore, this.score);
        this.bestCleared = Math.max(this.bestCleared, this.completedCount);
        saveProgress({
          bestScore: this.bestScore,
          bestCleared: this.bestCleared,
          muted: this.sound.isMuted()
        });
      }
    }
    setStatus(message, tone) {
      this.statusMessage = message;
      this.statusTone = tone;
    }
    spawnRadialSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 145;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: 2.5 + Math.random() * 2.5,
          kind: "spark"
        });
      }
    }
    spawnBondSparks(bond, color, count) {
      const a = this.atoms.find((at) => at.spec.id === bond.spec.from);
      const b = this.atoms.find((at) => at.spec.id === bond.spec.to);
      if (!a || !b) return;
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      this.spawnRadialSparks(mx, my, color, count);
    }
    spawnLightningArc(x1, y1, x2, y2, color) {
      const segments = 6;
      const pts = [{ x: x1, y: y1 }];
      for (let i = 1; i < segments; i++) {
        const t = i / segments;
        pts.push({
          x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 26,
          y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 26
        });
      }
      pts.push({ x: x2, y: y2 });
      this.arcs.push({ points: pts, life: 0.28, maxLife: 0.28, color });
    }
    solveCurrentForTest() {
      const puzzle = PUZZLES[this.levelIndex];
      for (const b of this.bonds) b.order = 0;
      for (const a of this.atoms) a.lonePairs = 0;
      switch (puzzle.id) {
        case "h2o":
          this.bonds[0].order = 1;
          this.bonds[1].order = 1;
          this.atoms[0].lonePairs = 2;
          break;
        case "ch4":
          this.bonds.forEach((b) => b.order = 1);
          break;
        case "nh3":
          this.bonds.forEach((b) => b.order = 1);
          this.atoms[0].lonePairs = 1;
          break;
        case "co2":
          this.bonds[0].order = 2;
          this.bonds[1].order = 2;
          this.atoms[0].lonePairs = 2;
          this.atoms[2].lonePairs = 2;
          break;
        case "n2":
          this.bonds[0].order = 3;
          this.atoms[0].lonePairs = 1;
          this.atoms[1].lonePairs = 1;
          break;
        case "hcn":
          this.bonds[0].order = 1;
          this.bonds[1].order = 3;
          this.atoms[2].lonePairs = 1;
          break;
        case "ch2o":
          this.bonds[0].order = 2;
          this.bonds[1].order = 1;
          this.bonds[2].order = 1;
          this.atoms[1].lonePairs = 2;
          break;
        case "o3":
          this.bonds[0].order = 2;
          this.bonds[1].order = 1;
          this.atoms[0].lonePairs = 1;
          this.atoms[1].lonePairs = 2;
          this.atoms[2].lonePairs = 3;
          break;
        case "no3":
          this.bonds[0].order = 2;
          this.bonds[1].order = 1;
          this.bonds[2].order = 1;
          this.atoms[1].lonePairs = 2;
          this.atoms[2].lonePairs = 3;
          this.atoms[3].lonePairs = 3;
          break;
        case "co3":
          this.bonds[0].order = 2;
          this.bonds[1].order = 1;
          this.bonds[2].order = 1;
          this.atoms[1].lonePairs = 2;
          this.atoms[2].lonePairs = 3;
          this.atoms[3].lonePairs = 3;
          break;
      }
      recalcChemistry(this.atoms, this.bonds);
    }
    step(dt) {
      this.time += dt;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
      }
      if (this.screen === "playing") {
        this.shiftTime = Math.max(0, this.shiftTime - dt);
        if (this.shiftTime <= 0) {
          this.triggerShiftTimeout();
        }
      } else if (this.screen === "level_clear") {
        this.chainTimer -= dt;
        for (const sat of this.satellites) {
          sat.snapped = Math.min(1, sat.snapped + dt * 2.6);
        }
        if (this.chainTimer <= 0) {
          if (this.levelIndex + 1 < PUZZLES.length) {
            this.screen = "playing";
            this.loadLevel(this.levelIndex + 1);
            this.buttons = computeUiButtons(this.screen, this.metrics);
          } else {
            this.screen = "gameover";
            this.buttons = computeUiButtons(this.screen, this.metrics);
            this.persistBest();
          }
        }
      }
      for (const atom of this.atoms) {
        atom.zapFlash = Math.max(0, atom.zapFlash - dt * 2.2);
        atom.snapGlow = Math.max(0, atom.snapGlow - dt * 1.4);
      }
      for (const bond of this.bonds) {
        bond.zapFlash = Math.max(0, bond.zapFlash - dt * 2.2);
        bond.snapGlow = Math.max(0, bond.snapGlow - dt * 1.4);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        this.arcs[i].life -= dt;
        if (this.arcs[i].life <= 0) {
          this.arcs.splice(i, 1);
        }
      }
      for (let i = this.stylusTrail.length - 1; i >= 0; i--) {
        this.stylusTrail[i].age += dt;
        if (this.stylusTrail[i].age > 0.26) {
          this.stylusTrail.splice(i, 1);
        }
      }
      this.pollGamepad();
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      if (pad.buttons[0]?.pressed) {
        if (this.screen === "title" || this.screen === "gameover") {
          this.startShift();
        }
      }
    }
    hitTestButton(x, y) {
      for (const btn of this.buttons) {
        if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
          return btn;
        }
      }
      return null;
    }
    hitTestAtom(x, y) {
      for (const atom of this.atoms) {
        const dist = Math.hypot(x - atom.x, y - atom.y);
        if (dist <= atom.radius + 14) {
          return atom;
        }
      }
      return null;
    }
    hitTestBond(x, y) {
      let best = null;
      let bestDist = 28;
      for (const bond of this.bonds) {
        const a = this.atoms.find((at) => at.spec.id === bond.spec.from);
        const b = this.atoms.find((at) => at.spec.id === bond.spec.to);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const lenSq = dx * dx + dy * dy;
        if (lenSq < 1) continue;
        let t = ((x - a.x) * dx + (y - a.y) * dy) / lenSq;
        t = Math.max(0.18, Math.min(0.82, t));
        const px = a.x + t * dx;
        const py = a.y + t * dy;
        const d = Math.hypot(x - px, y - py);
        if (d < bestDist) {
          bestDist = d;
          best = bond;
        }
      }
      return best;
    }
    getCanvasCoords(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
    handlePointerMove(e) {
      const { x, y } = this.getCanvasCoords(e);
      this.pointerX = x;
      this.pointerY = y;
      this.pointerActive = true;
      if (e.pointerType === "touch") {
        this.isCoarsePointer = true;
      }
      this.stylusTrail.push({ x, y, age: 0 });
      if (this.stylusTrail.length > 20) {
        this.stylusTrail.shift();
      }
      if (this.dragFromAtomId !== null) {
        if (Math.hypot(x - this.pointerDownX, y - this.pointerDownY) > 16) {
          this.dragMoved = true;
        }
      }
      const btn = this.hitTestButton(x, y);
      this.hoveredButtonId = btn ? btn.id : null;
      if (btn || this.screen !== "playing") {
        this.hoveredAtomId = null;
        this.hoveredBondId = null;
        return;
      }
      const atom = this.hitTestAtom(x, y);
      if (atom) {
        this.hoveredAtomId = atom.spec.id;
        this.hoveredBondId = null;
      } else {
        this.hoveredAtomId = null;
        const bond = this.hitTestBond(x, y);
        this.hoveredBondId = bond ? bond.spec.id : null;
      }
    }
    handlePointerDown(e) {
      this.sound.unlock();
      const { x, y } = this.getCanvasCoords(e);
      this.pointerX = x;
      this.pointerY = y;
      this.pointerDownX = x;
      this.pointerDownY = y;
      this.pointerActive = true;
      this.dragMoved = false;
      if (e.pointerType === "touch") {
        this.isCoarsePointer = true;
      }
      const isRightClick = e.button === 2;
      const btn = this.hitTestButton(x, y);
      if (btn) {
        this.handleButtonAction(btn.id);
        return;
      }
      if (this.screen !== "playing") {
        return;
      }
      const atom = this.hitTestAtom(x, y);
      if (atom) {
        if (isRightClick || this.eraseMode) {
          this.modifyAtomLonePairs(atom, true);
        } else {
          this.dragFromAtomId = atom.spec.id;
        }
        return;
      }
      const bond = this.hitTestBond(x, y);
      if (bond) {
        this.modifyBond(bond, isRightClick || this.eraseMode);
      }
    }
    handlePointerUp(e) {
      if (this.dragFromAtomId === null) return;
      const fromId = this.dragFromAtomId;
      this.dragFromAtomId = null;
      if (this.screen !== "playing") return;
      const { x, y } = this.getCanvasCoords(e);
      const targetAtom = this.hitTestAtom(x, y);
      if (this.dragMoved && targetAtom && targetAtom.spec.id !== fromId) {
        const bond = this.bonds.find(
          (b) => b.spec.from === fromId && b.spec.to === targetAtom.spec.id || b.spec.from === targetAtom.spec.id && b.spec.to === fromId
        );
        if (bond) {
          this.modifyBond(bond, false);
          return;
        }
      }
      if (!this.dragMoved || targetAtom && targetAtom.spec.id === fromId) {
        const atom = this.atoms.find((a) => a.spec.id === fromId);
        if (atom) {
          this.modifyAtomLonePairs(atom, false);
        }
      }
    }
    handleContextMenu(e) {
      e.preventDefault();
    }
    handleButtonAction(id) {
      this.sound.unlock();
      switch (id) {
        case "start":
        case "restart":
          this.startShift();
          break;
        case "inspect":
          this.inspectCircuit();
          break;
        case "purge":
          this.purgeFuse();
          break;
        case "erase":
          this.eraseMode = !this.eraseMode;
          this.sound.playUiClick();
          this.setStatus(
            this.eraseMode ? "ERASE MODE ON: Tap any bond or atom to refund 2 e\u207B" : "ERASE MODE OFF: Tap links for bonds \xB7 Tap atoms for lone pairs",
            "neutral"
          );
          break;
        case "hint":
          this.showHint = !this.showHint;
          this.sound.playUiClick();
          break;
        case "mute": {
          const muted = this.sound.toggleMute();
          saveProgress({
            bestScore: this.bestScore,
            bestCleared: this.bestCleared,
            muted
          });
          break;
        }
      }
    }
    handleKeyDown(e) {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        if (this.screen === "title" || this.screen === "gameover") {
          this.startShift();
        } else if (this.screen === "playing") {
          this.inspectCircuit();
        }
      } else if (e.code === "KeyR" || e.code === "Backspace") {
        if (this.screen === "playing") {
          e.preventDefault();
          this.purgeFuse();
        }
      } else if (e.code === "KeyE") {
        if (this.screen === "playing") {
          this.handleButtonAction("erase");
        }
      } else if (e.code === "KeyH") {
        if (this.screen === "playing") {
          this.handleButtonAction("hint");
        }
      } else if (e.code === "KeyM") {
        this.handleButtonAction("mute");
      }
    }
    render() {
      const puzzle = PUZZLES[this.levelIndex] ?? PUZZLES[0];
      renderGame(
        this.ctx,
        {
          screen: this.screen,
          time: this.time,
          puzzle,
          levelIndex: this.levelIndex,
          totalLevels: PUZZLES.length,
          atoms: this.atoms,
          bonds: this.bonds,
          satellites: this.satellites,
          particles: this.particles,
          arcs: this.arcs,
          stylusTrail: this.stylusTrail,
          pointerX: this.pointerX,
          pointerY: this.pointerY,
          pointerActive: this.pointerActive,
          isCoarsePointer: this.isCoarsePointer,
          hoveredAtomId: this.hoveredAtomId,
          hoveredBondId: this.hoveredBondId,
          hoveredButtonId: this.hoveredButtonId,
          dragFromAtomId: this.dragFromAtomId,
          remainingElectrons: this.getRemainingElectrons(),
          shiftTime: this.shiftTime,
          score: this.score,
          bestScore: this.bestScore,
          zaps: this.zaps,
          completedCount: this.completedCount,
          eraseMode: this.eraseMode,
          showHint: this.showHint,
          muted: this.sound.isMuted(),
          statusMessage: this.statusMessage,
          statusTone: this.statusTone,
          shakeTime: this.shakeTime,
          shakeMagnitude: this.shakeMagnitude,
          chainProgress: this.screen === "level_clear" ? 1 - Math.max(0, this.chainTimer / 1.35) : 0,
          bgImage: this.bgImage
        },
        this.metrics,
        this.buttons
      );
    }
  };

  // src/main.ts
  async function bootstrap() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) {
      throw new Error("Missing #game-canvas element");
    }
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const game = new LewisDotCircuitGame(canvas);
    game.start();
  }
  bootstrap().catch((err) => {
    console.error("Failed to initialize Lewis Dot Circuit:", err);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvcHV6emxlcy50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL2dhbWUudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImV4cG9ydCBjbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9ibHVlcHJpbnQubXAzJyk7XG4gICAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnZvbHVtZSA9IDAuMjg7XG4gICAgICBhdWRpby5wcmVsb2FkID0gJ2F1dG8nO1xuICAgICAgdGhpcy5iZ20gPSBhdWRpbztcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLm11dGVkID0gbXV0ZWQ7XG4gICAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20ucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5tdXRlZCAmJiB0aGlzLmJnbS5wYXVzZWQpIHtcbiAgICAgIHRoaXMuYmdtLm11dGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5Qm9uZFNuYXAob3JkZXI6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gb3JkZXIgPT09IDAgPyAyMjAgOiAzNDAgKyBvcmRlciAqIDExMDtcblxuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gb3JkZXIgPT09IDAgPyAndHJpYW5nbGUnIDogJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKG9yZGVyID09PSAwID8gMTUwIDogYmFzZUZyZXEgKiAxLjQ1LCBub3cgKyAwLjA4NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIG5vdyArIDAuMDEpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjExKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMik7XG4gIH1cblxuICBwdWJsaWMgcGxheUVsZWN0cm9uVGljayhhZGRpbmc6IGJvb2xlYW4sIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxID0gYWRkaW5nID8gNTQwICsgY291bnQgKiA5NSA6IDQyMDtcblxuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGFkZGluZyA/IGZyZXEgKiAxLjI1IDogZnJlcSAqIDAuNzIsIG5vdyArIDAuMDY1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgbm93ICsgMC4wMDgpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA3NSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlCdWRnZXRFbXB0eSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxMDUsIG5vdyArIDAuMDkpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMSk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTEpO1xuICB9XG5cbiAgcHVibGljIHBsYXlaYXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBFbGVjdHJpYyBidXp6IG9zY2lsbGF0b3JcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3Qgb3NjR2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxOTUsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDYyLCBub3cgKyAwLjI4KTtcblxuICAgIG9zY0dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIG9zY0dhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjMpO1xuXG4gICAgb3NjLmNvbm5lY3Qob3NjR2Fpbik7XG4gICAgb3NjR2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjMxKTtcblxuICAgIC8vIEZpbHRlcmVkIGNyYWNrbGUgbm9pc2UgYnVyc3RcbiAgICBjb25zdCBzYW1wbGVDb3VudCA9IE1hdGguZmxvb3IodGhpcy5jdHguc2FtcGxlUmF0ZSAqIDAuMjQpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlcigxLCBzYW1wbGVDb3VudCwgdGhpcy5jdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZUNvdW50OyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqICgxIC0gaSAvIHNhbXBsZUNvdW50KTtcbiAgICB9XG5cbiAgICBjb25zdCBub2lzZSA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE4MDAsIG5vdyk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMS44LCBub3cpO1xuXG4gICAgY29uc3QgbkdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgbkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIyLCBub3cpO1xuICAgIG5HYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNCk7XG5cbiAgICBub2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QobkdhaW4pO1xuICAgIG5HYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNoYWluUmVhY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgOTg3Ljc3LCAxMTc0LjY2XTsgLy8gQzUgRTUgRzUgQjUgRDZcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA2NTtcbiAgICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgdCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40Mik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjQ0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RnVzZVB1cmdlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg3NSwgbm93ICsgMC4zNCk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zNik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMzcpO1xuICB9XG5cbiAgcHVibGljIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzYwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg1MjAsIG5vdyArIDAuMDQpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA0NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1KTtcbiAgfVxufVxuIiwgImNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIGJlc3RDbGVhcmVkOiBudW1iZXI7XG4gIG11dGVkOiBib29sZWFuO1xufVxuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdsZXdpc19kb3RfY2lyY3VpdF92MSc7XG5cbmNvbnN0IERFRkFVTFRfUFJPR1JFU1M6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdENsZWFyZWQ6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtb3J5RmFsbGJhY2suZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiB2b2lkIHtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZSBhY2Nlc3M7IG1lbW9yeUZhbGxiYWNrIHJldGFpbnMgc3RhdGUuXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRQcm9ncmVzcygpOiBQcm9taXNlPFNhdmVkUHJvZ3Jlc3M+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBsZXQgcmF3OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBpZiAocGZTdG9yYWdlPy5nZXQpIHtcbiAgICAgIHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmU3RvcmFnZS5nZXQoU1RPUkFHRV9LRVkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSByZWFkTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSk7XG4gICAgfVxuICAgIGlmICghcmF3KSByZXR1cm4geyAuLi5ERUZBVUxUX1BST0dSRVNTIH07XG4gICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz47XG4gICAgcmV0dXJuIHtcbiAgICAgIGJlc3RTY29yZTogdHlwZW9mIHBhcnNlZC5iZXN0U2NvcmUgPT09ICdudW1iZXInID8gcGFyc2VkLmJlc3RTY29yZSA6IDAsXG4gICAgICBiZXN0Q2xlYXJlZDogdHlwZW9mIHBhcnNlZC5iZXN0Q2xlYXJlZCA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdENsZWFyZWQgOiAwLFxuICAgICAgbXV0ZWQ6IHR5cGVvZiBwYXJzZWQubXV0ZWQgPT09ICdib29sZWFuJyA/IHBhcnNlZC5tdXRlZCA6IGZhbHNlLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfUFJPR1JFU1MgfTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKHByb2dyZXNzOiBTYXZlZFByb2dyZXNzKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShwcm9ncmVzcyk7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZT8uc2V0KSB7XG4gICAgICBhd2FpdCBwZlN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgd3JpdGVMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIHdyaXRlTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZpYnJhdGUobXM6IG51bWJlcik6IHZvaWQge1xuICB0cnkge1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4obXMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgdW5zdXBwb3J0ZWQgZGV2aWNlc1xuICB9XG59XG4iLCAiaW1wb3J0IHsgUHV6emxlU3BlYywgUnVudGltZUF0b20sIFJ1bnRpbWVCb25kLCBJbnNwZWN0aW9uUmVzdWx0IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQVVpaTEVTOiBQdXp6bGVTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ2gybycsXG4gICAgZm9ybXVsYTogJ0hcdTIwODJPJyxcbiAgICBuYW1lOiAnV2F0ZXInLFxuICAgIGNoYXJnZTogMCxcbiAgICB0b3RhbFZhbGVuY2U6IDgsXG4gICAgbWluQWJzRkNTdW06IDAsXG4gICAgaGludDogJ094eWdlbiBuZWVkcyA4IGVcdTIwN0IgKDIgc2luZ2xlIGJvbmRzICsgMiBsb25lIHBhaXJzKS4gSHlkcm9nZW4gbmVlZHMgMiBlXHUyMDdCLicsXG4gICAgYXRvbXM6IFtcbiAgICAgIHsgaWQ6IDAsIHN5bWJvbDogJ08nLCB2YWxlbmNlOiA2LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAwLCBueTogLTAuMTQsIGlzQ2VudHJhbDogdHJ1ZSB9LFxuICAgICAgeyBpZDogMSwgc3ltYm9sOiAnSCcsIHZhbGVuY2U6IDEsIHRhcmdldEVsZWN0cm9uczogMiwgbng6IC0wLjUyLCBueTogMC4yOCB9LFxuICAgICAgeyBpZDogMiwgc3ltYm9sOiAnSCcsIHZhbGVuY2U6IDEsIHRhcmdldEVsZWN0cm9uczogMiwgbng6IDAuNTIsIG55OiAwLjI4IH0sXG4gICAgXSxcbiAgICBib25kczogW1xuICAgICAgeyBpZDogMCwgZnJvbTogMCwgdG86IDEgfSxcbiAgICAgIHsgaWQ6IDEsIGZyb206IDAsIHRvOiAyIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2g0JyxcbiAgICBmb3JtdWxhOiAnQ0hcdTIwODQnLFxuICAgIG5hbWU6ICdNZXRoYW5lJyxcbiAgICBjaGFyZ2U6IDAsXG4gICAgdG90YWxWYWxlbmNlOiA4LFxuICAgIG1pbkFic0ZDU3VtOiAwLFxuICAgIGhpbnQ6ICdDYXJib24gZm9ybXMgNCBzaW5nbGUgYm9uZHMgdG8gY29tcGxldGUgaXRzIG9jdGV0IHdpdGggemVybyBmb3JtYWwgY2hhcmdlLicsXG4gICAgYXRvbXM6IFtcbiAgICAgIHsgaWQ6IDAsIHN5bWJvbDogJ0MnLCB2YWxlbmNlOiA0LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAwLCBueTogMCwgaXNDZW50cmFsOiB0cnVlIH0sXG4gICAgICB7IGlkOiAxLCBzeW1ib2w6ICdIJywgdmFsZW5jZTogMSwgdGFyZ2V0RWxlY3Ryb25zOiAyLCBueDogMCwgbnk6IC0wLjU4IH0sXG4gICAgICB7IGlkOiAyLCBzeW1ib2w6ICdIJywgdmFsZW5jZTogMSwgdGFyZ2V0RWxlY3Ryb25zOiAyLCBueDogMC41OCwgbnk6IDAgfSxcbiAgICAgIHsgaWQ6IDMsIHN5bWJvbDogJ0gnLCB2YWxlbmNlOiAxLCB0YXJnZXRFbGVjdHJvbnM6IDIsIG54OiAwLCBueTogMC41OCB9LFxuICAgICAgeyBpZDogNCwgc3ltYm9sOiAnSCcsIHZhbGVuY2U6IDEsIHRhcmdldEVsZWN0cm9uczogMiwgbng6IC0wLjU4LCBueTogMCB9LFxuICAgIF0sXG4gICAgYm9uZHM6IFtcbiAgICAgIHsgaWQ6IDAsIGZyb206IDAsIHRvOiAxIH0sXG4gICAgICB7IGlkOiAxLCBmcm9tOiAwLCB0bzogMiB9LFxuICAgICAgeyBpZDogMiwgZnJvbTogMCwgdG86IDMgfSxcbiAgICAgIHsgaWQ6IDMsIGZyb206IDAsIHRvOiA0IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmgzJyxcbiAgICBmb3JtdWxhOiAnTkhcdTIwODMnLFxuICAgIG5hbWU6ICdBbW1vbmlhJyxcbiAgICBjaGFyZ2U6IDAsXG4gICAgdG90YWxWYWxlbmNlOiA4LFxuICAgIG1pbkFic0ZDU3VtOiAwLFxuICAgIGhpbnQ6ICdOaXRyb2dlbiB1c2VzIDMgc2luZ2xlIGJvbmRzIGFuZCAxIGxvbmUgcGFpciB0byByZWFjaCA4IGVcdTIwN0IgYW5kIEZDIDAuJyxcbiAgICBhdG9tczogW1xuICAgICAgeyBpZDogMCwgc3ltYm9sOiAnTicsIHZhbGVuY2U6IDUsIHRhcmdldEVsZWN0cm9uczogOCwgbng6IDAsIG55OiAtMC4xLCBpc0NlbnRyYWw6IHRydWUgfSxcbiAgICAgIHsgaWQ6IDEsIHN5bWJvbDogJ0gnLCB2YWxlbmNlOiAxLCB0YXJnZXRFbGVjdHJvbnM6IDIsIG54OiAtMC41Niwgbnk6IDAuMjYgfSxcbiAgICAgIHsgaWQ6IDIsIHN5bWJvbDogJ0gnLCB2YWxlbmNlOiAxLCB0YXJnZXRFbGVjdHJvbnM6IDIsIG54OiAwLCBueTogMC41NiB9LFxuICAgICAgeyBpZDogMywgc3ltYm9sOiAnSCcsIHZhbGVuY2U6IDEsIHRhcmdldEVsZWN0cm9uczogMiwgbng6IDAuNTYsIG55OiAwLjI2IH0sXG4gICAgXSxcbiAgICBib25kczogW1xuICAgICAgeyBpZDogMCwgZnJvbTogMCwgdG86IDEgfSxcbiAgICAgIHsgaWQ6IDEsIGZyb206IDAsIHRvOiAyIH0sXG4gICAgICB7IGlkOiAyLCBmcm9tOiAwLCB0bzogMyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvMicsXG4gICAgZm9ybXVsYTogJ0NPXHUyMDgyJyxcbiAgICBuYW1lOiAnQ2FyYm9uIERpb3hpZGUnLFxuICAgIGNoYXJnZTogMCxcbiAgICB0b3RhbFZhbGVuY2U6IDE2LFxuICAgIG1pbkFic0ZDU3VtOiAwLFxuICAgIGhpbnQ6ICdVc2Ugc3ltbWV0cmljIGRvdWJsZSBib25kcyAoTz1DPU8pIHRvIG1pbmltaXplIGFsbCBmb3JtYWwgY2hhcmdlcyB0byAwLicsXG4gICAgYXRvbXM6IFtcbiAgICAgIHsgaWQ6IDAsIHN5bWJvbDogJ08nLCB2YWxlbmNlOiA2LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAtMC42Niwgbnk6IDAgfSxcbiAgICAgIHsgaWQ6IDEsIHN5bWJvbDogJ0MnLCB2YWxlbmNlOiA0LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAwLCBueTogMCwgaXNDZW50cmFsOiB0cnVlIH0sXG4gICAgICB7IGlkOiAyLCBzeW1ib2w6ICdPJywgdmFsZW5jZTogNiwgdGFyZ2V0RWxlY3Ryb25zOiA4LCBueDogMC42Niwgbnk6IDAgfSxcbiAgICBdLFxuICAgIGJvbmRzOiBbXG4gICAgICB7IGlkOiAwLCBmcm9tOiAwLCB0bzogMSB9LFxuICAgICAgeyBpZDogMSwgZnJvbTogMSwgdG86IDIgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICduMicsXG4gICAgZm9ybXVsYTogJ05cdTIwODInLFxuICAgIG5hbWU6ICdOaXRyb2dlbiBHYXMnLFxuICAgIGNoYXJnZTogMCxcbiAgICB0b3RhbFZhbGVuY2U6IDEwLFxuICAgIG1pbkFic0ZDU3VtOiAwLFxuICAgIGhpbnQ6ICdUd28gbml0cm9nZW5zIHNoYXJlIGEgdHJpcGxlIGJvbmQgcGx1cyAxIGxvbmUgcGFpciBlYWNoLicsXG4gICAgYXRvbXM6IFtcbiAgICAgIHsgaWQ6IDAsIHN5bWJvbDogJ04nLCB2YWxlbmNlOiA1LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAtMC40Miwgbnk6IDAsIGlzQ2VudHJhbDogdHJ1ZSB9LFxuICAgICAgeyBpZDogMSwgc3ltYm9sOiAnTicsIHZhbGVuY2U6IDUsIHRhcmdldEVsZWN0cm9uczogOCwgbng6IDAuNDIsIG55OiAwIH0sXG4gICAgXSxcbiAgICBib25kczogW1xuICAgICAgeyBpZDogMCwgZnJvbTogMCwgdG86IDEgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoY24nLFxuICAgIGZvcm11bGE6ICdIQ04nLFxuICAgIG5hbWU6ICdIeWRyb2dlbiBDeWFuaWRlJyxcbiAgICBjaGFyZ2U6IDAsXG4gICAgdG90YWxWYWxlbmNlOiAxMCxcbiAgICBtaW5BYnNGQ1N1bTogMCxcbiAgICBoaW50OiAnU2luZ2xlIGJvbmQgSFx1MjAxM0MsIHRyaXBsZSBib25kIENcdTIyNjFOLCBhbmQgMSBsb25lIHBhaXIgb24gTml0cm9nZW4uJyxcbiAgICBhdG9tczogW1xuICAgICAgeyBpZDogMCwgc3ltYm9sOiAnSCcsIHZhbGVuY2U6IDEsIHRhcmdldEVsZWN0cm9uczogMiwgbng6IC0wLjY4LCBueTogMCB9LFxuICAgICAgeyBpZDogMSwgc3ltYm9sOiAnQycsIHZhbGVuY2U6IDQsIHRhcmdldEVsZWN0cm9uczogOCwgbng6IC0wLjA2LCBueTogMCwgaXNDZW50cmFsOiB0cnVlIH0sXG4gICAgICB7IGlkOiAyLCBzeW1ib2w6ICdOJywgdmFsZW5jZTogNSwgdGFyZ2V0RWxlY3Ryb25zOiA4LCBueDogMC42Miwgbnk6IDAgfSxcbiAgICBdLFxuICAgIGJvbmRzOiBbXG4gICAgICB7IGlkOiAwLCBmcm9tOiAwLCB0bzogMSB9LFxuICAgICAgeyBpZDogMSwgZnJvbTogMSwgdG86IDIgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaDJvJyxcbiAgICBmb3JtdWxhOiAnQ0hcdTIwODJPJyxcbiAgICBuYW1lOiAnRm9ybWFsZGVoeWRlJyxcbiAgICBjaGFyZ2U6IDAsXG4gICAgdG90YWxWYWxlbmNlOiAxMixcbiAgICBtaW5BYnNGQ1N1bTogMCxcbiAgICBoaW50OiAnRG91YmxlIGJvbmQgQz1PIHdpdGggMiBsb25lIHBhaXJzIG9uIE8sIHBsdXMgdHdvIENcdTIwMTNIIHNpbmdsZSBib25kcy4nLFxuICAgIGF0b21zOiBbXG4gICAgICB7IGlkOiAwLCBzeW1ib2w6ICdDJywgdmFsZW5jZTogNCwgdGFyZ2V0RWxlY3Ryb25zOiA4LCBueDogMCwgbnk6IDAuMDgsIGlzQ2VudHJhbDogdHJ1ZSB9LFxuICAgICAgeyBpZDogMSwgc3ltYm9sOiAnTycsIHZhbGVuY2U6IDYsIHRhcmdldEVsZWN0cm9uczogOCwgbng6IDAsIG55OiAtMC41NCB9LFxuICAgICAgeyBpZDogMiwgc3ltYm9sOiAnSCcsIHZhbGVuY2U6IDEsIHRhcmdldEVsZWN0cm9uczogMiwgbng6IC0wLjU0LCBueTogMC40NCB9LFxuICAgICAgeyBpZDogMywgc3ltYm9sOiAnSCcsIHZhbGVuY2U6IDEsIHRhcmdldEVsZWN0cm9uczogMiwgbng6IDAuNTQsIG55OiAwLjQ0IH0sXG4gICAgXSxcbiAgICBib25kczogW1xuICAgICAgeyBpZDogMCwgZnJvbTogMCwgdG86IDEgfSxcbiAgICAgIHsgaWQ6IDEsIGZyb206IDAsIHRvOiAyIH0sXG4gICAgICB7IGlkOiAyLCBmcm9tOiAwLCB0bzogMyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ28zJyxcbiAgICBmb3JtdWxhOiAnT1x1MjA4MycsXG4gICAgbmFtZTogJ096b25lJyxcbiAgICBjaGFyZ2U6IDAsXG4gICAgdG90YWxWYWxlbmNlOiAxOCxcbiAgICBtaW5BYnNGQ1N1bTogMixcbiAgICBoaW50OiAnUmVzb25hbmNlOiBvbmUgTz1PIGRvdWJsZSBib25kLCBvbmUgT1x1MjAxM08gc2luZ2xlIGJvbmQsIDEgbG9uZSBwYWlyIG9uIGNlbnRyYWwgTy4nLFxuICAgIGF0b21zOiBbXG4gICAgICB7IGlkOiAwLCBzeW1ib2w6ICdPJywgdmFsZW5jZTogNiwgdGFyZ2V0RWxlY3Ryb25zOiA4LCBueDogMCwgbnk6IC0wLjIyLCBpc0NlbnRyYWw6IHRydWUgfSxcbiAgICAgIHsgaWQ6IDEsIHN5bWJvbDogJ08nLCB2YWxlbmNlOiA2LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAtMC41OCwgbnk6IDAuMjggfSxcbiAgICAgIHsgaWQ6IDIsIHN5bWJvbDogJ08nLCB2YWxlbmNlOiA2LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAwLjU4LCBueTogMC4yOCB9LFxuICAgIF0sXG4gICAgYm9uZHM6IFtcbiAgICAgIHsgaWQ6IDAsIGZyb206IDAsIHRvOiAxIH0sXG4gICAgICB7IGlkOiAxLCBmcm9tOiAwLCB0bzogMiB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ25vMycsXG4gICAgZm9ybXVsYTogJ05PXHUyMDgzXHUyMDdCJyxcbiAgICBuYW1lOiAnTml0cmF0ZSBJb24nLFxuICAgIGNoYXJnZTogLTEsXG4gICAgdG90YWxWYWxlbmNlOiAyNCxcbiAgICBtaW5BYnNGQ1N1bTogMyxcbiAgICBoaW50OiAnUG9seWF0b21pYyBpb24gKDFcdTIyMTIpOiBvbmUgTj1PIGRvdWJsZSBib25kIGFuZCB0d28gTlx1MjAxM08gc2luZ2xlIGJvbmRzLicsXG4gICAgYXRvbXM6IFtcbiAgICAgIHsgaWQ6IDAsIHN5bWJvbDogJ04nLCB2YWxlbmNlOiA1LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAwLCBueTogMC4wNiwgaXNDZW50cmFsOiB0cnVlIH0sXG4gICAgICB7IGlkOiAxLCBzeW1ib2w6ICdPJywgdmFsZW5jZTogNiwgdGFyZ2V0RWxlY3Ryb25zOiA4LCBueDogMCwgbnk6IC0wLjU2IH0sXG4gICAgICB7IGlkOiAyLCBzeW1ib2w6ICdPJywgdmFsZW5jZTogNiwgdGFyZ2V0RWxlY3Ryb25zOiA4LCBueDogLTAuNTYsIG55OiAwLjM4IH0sXG4gICAgICB7IGlkOiAzLCBzeW1ib2w6ICdPJywgdmFsZW5jZTogNiwgdGFyZ2V0RWxlY3Ryb25zOiA4LCBueDogMC41Niwgbnk6IDAuMzggfSxcbiAgICBdLFxuICAgIGJvbmRzOiBbXG4gICAgICB7IGlkOiAwLCBmcm9tOiAwLCB0bzogMSB9LFxuICAgICAgeyBpZDogMSwgZnJvbTogMCwgdG86IDIgfSxcbiAgICAgIHsgaWQ6IDIsIGZyb206IDAsIHRvOiAzIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY28zJyxcbiAgICBmb3JtdWxhOiAnQ09cdTIwODNcdTAwQjJcdTIwN0InLFxuICAgIG5hbWU6ICdDYXJib25hdGUgSW9uJyxcbiAgICBjaGFyZ2U6IC0yLFxuICAgIHRvdGFsVmFsZW5jZTogMjQsXG4gICAgbWluQWJzRkNTdW06IDIsXG4gICAgaGludDogJ1BvbHlhdG9taWMgaW9uICgyXHUyMjEyKTogb25lIEM9TyBkb3VibGUgYm9uZCAoRkMgMCkgYW5kIHR3byBDXHUyMDEzT1x1MjA3QiBzaW5nbGUgYm9uZHMuJyxcbiAgICBhdG9tczogW1xuICAgICAgeyBpZDogMCwgc3ltYm9sOiAnQycsIHZhbGVuY2U6IDQsIHRhcmdldEVsZWN0cm9uczogOCwgbng6IDAsIG55OiAwLjA2LCBpc0NlbnRyYWw6IHRydWUgfSxcbiAgICAgIHsgaWQ6IDEsIHN5bWJvbDogJ08nLCB2YWxlbmNlOiA2LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAwLCBueTogLTAuNTYgfSxcbiAgICAgIHsgaWQ6IDIsIHN5bWJvbDogJ08nLCB2YWxlbmNlOiA2LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAtMC41Niwgbnk6IDAuMzggfSxcbiAgICAgIHsgaWQ6IDMsIHN5bWJvbDogJ08nLCB2YWxlbmNlOiA2LCB0YXJnZXRFbGVjdHJvbnM6IDgsIG54OiAwLjU2LCBueTogMC4zOCB9LFxuICAgIF0sXG4gICAgYm9uZHM6IFtcbiAgICAgIHsgaWQ6IDAsIGZyb206IDAsIHRvOiAxIH0sXG4gICAgICB7IGlkOiAxLCBmcm9tOiAwLCB0bzogMiB9LFxuICAgICAgeyBpZDogMiwgZnJvbTogMCwgdG86IDMgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVVc2VkRWxlY3Ryb25zKGF0b21zOiBSdW50aW1lQXRvbVtdLCBib25kczogUnVudGltZUJvbmRbXSk6IG51bWJlciB7XG4gIGxldCB0b3RhbCA9IDA7XG4gIGZvciAoY29uc3QgYiBvZiBib25kcykge1xuICAgIHRvdGFsICs9IGIub3JkZXIgKiAyO1xuICB9XG4gIGZvciAoY29uc3QgYSBvZiBhdG9tcykge1xuICAgIHRvdGFsICs9IGEubG9uZVBhaXJzICogMjtcbiAgfVxuICByZXR1cm4gdG90YWw7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWNhbGNDaGVtaXN0cnkoYXRvbXM6IFJ1bnRpbWVBdG9tW10sIGJvbmRzOiBSdW50aW1lQm9uZFtdKTogdm9pZCB7XG4gIGZvciAoY29uc3QgYXRvbSBvZiBhdG9tcykge1xuICAgIGxldCBib25kT3JkZXJTdW0gPSAwO1xuICAgIGZvciAoY29uc3QgYm9uZCBvZiBib25kcykge1xuICAgICAgaWYgKGJvbmQuc3BlYy5mcm9tID09PSBhdG9tLnNwZWMuaWQgfHwgYm9uZC5zcGVjLnRvID09PSBhdG9tLnNwZWMuaWQpIHtcbiAgICAgICAgYm9uZE9yZGVyU3VtICs9IGJvbmQub3JkZXI7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IG5vbkJvbmRpbmcgPSBhdG9tLmxvbmVQYWlycyAqIDI7XG4gICAgYXRvbS5lbGVjdHJvbnMgPSBub25Cb25kaW5nICsgYm9uZE9yZGVyU3VtICogMjtcbiAgICBhdG9tLmZvcm1hbENoYXJnZSA9IGF0b20uc3BlYy52YWxlbmNlIC0gbm9uQm9uZGluZyAtIGJvbmRPcmRlclN1bTtcbiAgICBpZiAoYXRvbS5lbGVjdHJvbnMgPCBhdG9tLnNwZWMudGFyZ2V0RWxlY3Ryb25zKSB7XG4gICAgICBhdG9tLm9jdGV0U3RhdGUgPSAnaW5jb21wbGV0ZSc7XG4gICAgfSBlbHNlIGlmIChhdG9tLmVsZWN0cm9ucyA9PT0gYXRvbS5zcGVjLnRhcmdldEVsZWN0cm9ucykge1xuICAgICAgYXRvbS5vY3RldFN0YXRlID0gJ3NhdGlzZmllZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGF0b20ub2N0ZXRTdGF0ZSA9ICdvdmVyZmlsbGVkJztcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGluc3BlY3RTdHJ1Y3R1cmUoXG4gIHB1enpsZTogUHV6emxlU3BlYyxcbiAgYXRvbXM6IFJ1bnRpbWVBdG9tW10sXG4gIGJvbmRzOiBSdW50aW1lQm9uZFtdLFxuKTogSW5zcGVjdGlvblJlc3VsdCB7XG4gIHJlY2FsY0NoZW1pc3RyeShhdG9tcywgYm9uZHMpO1xuXG4gIGNvbnN0IHVzZWQgPSBjb21wdXRlVXNlZEVsZWN0cm9ucyhhdG9tcywgYm9uZHMpO1xuICBjb25zdCByZW1haW5pbmcgPSBwdXp6bGUudG90YWxWYWxlbmNlIC0gdXNlZDtcblxuICAvLyAxLiBDaGVjayBicm9rZW4gYm9uZHMgKHVubGlua2VkIHNrZWxldGFsIHBhaXJzKVxuICBjb25zdCB1bmxpbmtlZEJvbmRzID0gYm9uZHMuZmlsdGVyKChiKSA9PiBiLm9yZGVyID09PSAwKTtcbiAgaWYgKHVubGlua2VkQm9uZHMubGVuZ3RoID4gMCkge1xuICAgIGNvbnN0IHVuc3RhYmxlQXRvbXMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdW5saW5rZWRCb25kcykge1xuICAgICAgdW5zdGFibGVBdG9tcy5hZGQoYi5zcGVjLmZyb20pO1xuICAgICAgdW5zdGFibGVBdG9tcy5hZGQoYi5zcGVjLnRvKTtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIHJlYXNvbjogJ0JST0tFTiBDSVJDVUlUOiBCb25kIGFsbCBhZGphY2VudCBhdG9tcycsXG4gICAgICB1bnN0YWJsZUF0b21JZHM6IFsuLi51bnN0YWJsZUF0b21zXSxcbiAgICAgIHVuc3RhYmxlQm9uZElkczogdW5saW5rZWRCb25kcy5tYXAoKGIpID0+IGIuc3BlYy5pZCksXG4gICAgfTtcbiAgfVxuXG4gIC8vIDIuIENoZWNrIGVsZWN0cm9uIGJ1ZGdldCBhbGxvY2F0aW9uXG4gIGlmIChyZW1haW5pbmcgPiAwKSB7XG4gICAgY29uc3QgaW5jb21wbGV0ZSA9IGF0b21zLmZpbHRlcigoYSkgPT4gYS5vY3RldFN0YXRlICE9PSAnc2F0aXNmaWVkJykubWFwKChhKSA9PiBhLnNwZWMuaWQpO1xuICAgIHJldHVybiB7XG4gICAgICB2YWxpZDogZmFsc2UsXG4gICAgICByZWFzb246IGBTVFJBWSBCVURHRVQ6ICR7cmVtYWluaW5nfSB2YWxlbmNlIGVcdTIwN0IgbGVmdCB1bnBsYWNlZGAsXG4gICAgICB1bnN0YWJsZUF0b21JZHM6IGluY29tcGxldGUubGVuZ3RoID4gMCA/IGluY29tcGxldGUgOiBhdG9tcy5tYXAoKGEpID0+IGEuc3BlYy5pZCksXG4gICAgICB1bnN0YWJsZUJvbmRJZHM6IFtdLFxuICAgIH07XG4gIH1cbiAgaWYgKHJlbWFpbmluZyA8IDApIHtcbiAgICByZXR1cm4ge1xuICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgcmVhc29uOiBgT1ZFUkxPQUQ6ICR7LXJlbWFpbmluZ30gZXhjZXNzIGVcdTIwN0Igb3ZlciBidWRnZXRgLFxuICAgICAgdW5zdGFibGVBdG9tSWRzOiBhdG9tcy5tYXAoKGEpID0+IGEuc3BlYy5pZCksXG4gICAgICB1bnN0YWJsZUJvbmRJZHM6IFtdLFxuICAgIH07XG4gIH1cblxuICAvLyAzLiBDaGVjayBkdWV0L29jdGV0IG9uIGV2ZXJ5IGF0b21cbiAgY29uc3QgYmFkT2N0ZXRBdG9tcyA9IGF0b21zLmZpbHRlcigoYSkgPT4gYS5vY3RldFN0YXRlICE9PSAnc2F0aXNmaWVkJyk7XG4gIGlmIChiYWRPY3RldEF0b21zLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBmaXJzdCA9IGJhZE9jdGV0QXRvbXNbMF07XG4gICAgY29uc3Qga2luZCA9IGZpcnN0LnNwZWMuc3ltYm9sID09PSAnSCcgPyAnZHVldCcgOiAnb2N0ZXQnO1xuICAgIGNvbnN0IHZlcmIgPSBmaXJzdC5vY3RldFN0YXRlID09PSAnb3ZlcmZpbGxlZCcgPyAnT3ZlcmZpbGxlZCcgOiAnSW5jb21wbGV0ZSc7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIHJlYXNvbjogYCR7dmVyYi50b1VwcGVyQ2FzZSgpfSAke2tpbmQudG9VcHBlckNhc2UoKX0gb24gJHtmaXJzdC5zcGVjLnN5bWJvbH0gKCR7Zmlyc3QuZWxlY3Ryb25zfS8ke2ZpcnN0LnNwZWMudGFyZ2V0RWxlY3Ryb25zfSBlXHUyMDdCKWAsXG4gICAgICB1bnN0YWJsZUF0b21JZHM6IGJhZE9jdGV0QXRvbXMubWFwKChhKSA9PiBhLnNwZWMuaWQpLFxuICAgICAgdW5zdGFibGVCb25kSWRzOiBbXSxcbiAgICB9O1xuICB9XG5cbiAgLy8gNC4gQ2hlY2sgZm9ybWFsIGNoYXJnZSBtaW5pbWl6YXRpb25cbiAgY29uc3QgYWJzRkNTdW0gPSBhdG9tcy5yZWR1Y2UoKHN1bSwgYSkgPT4gc3VtICsgTWF0aC5hYnMoYS5mb3JtYWxDaGFyZ2UpLCAwKTtcbiAgaWYgKGFic0ZDU3VtID4gcHV6emxlLm1pbkFic0ZDU3VtKSB7XG4gICAgY29uc3Qgbm9uWmVybyA9IGF0b21zLmZpbHRlcigoYSkgPT4gYS5mb3JtYWxDaGFyZ2UgIT09IDApLm1hcCgoYSkgPT4gYS5zcGVjLmlkKTtcbiAgICByZXR1cm4ge1xuICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgcmVhc29uOiBgSElHSCBGT1JNQUwgQ0hBUkdFOiBSZWR1Y2UgfEZDfCB0byAke3B1enpsZS5taW5BYnNGQ1N1bX0gKG5vdyAke2Fic0ZDU3VtfSlgLFxuICAgICAgdW5zdGFibGVBdG9tSWRzOiBub25aZXJvLFxuICAgICAgdW5zdGFibGVCb25kSWRzOiBbXSxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICB2YWxpZDogdHJ1ZSxcbiAgICByZWFzb246IGAke3B1enpsZS5mb3JtdWxhfSBTVEFCSUxJWkVEIFx1MjAxNCBPY3RldHMgJiBmb3JtYWwgY2hhcmdlIG9wdGltYWwhYCxcbiAgICB1bnN0YWJsZUF0b21JZHM6IFtdLFxuICAgIHVuc3RhYmxlQm9uZElkczogW10sXG4gIH07XG59XG4iLCAiaW1wb3J0IHtcbiAgTGlnaHRuaW5nQXJjLFxuICBQdXp6bGVTcGVjLFxuICBSdW50aW1lQXRvbSxcbiAgUnVudGltZUJvbmQsXG4gIFNhdGVsbGl0ZU5vZGUsXG4gIFNjcmVlblN0YXRlLFxuICBTcGFya1BhcnRpY2xlLFxuICBTdHlsdXNUcmFpbFBvaW50LFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVaUJ1dHRvblJlY3Qge1xuICBpZDogJ3N0YXJ0JyB8ICdyZXN0YXJ0JyB8ICdpbnNwZWN0JyB8ICdwdXJnZScgfCAnZXJhc2UnIHwgJ2hpbnQnIHwgJ211dGUnO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQm9hcmRNZXRyaWNzIHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIHRvcEJhckg6IG51bWJlcjtcbiAgYm90dG9tQmFySDogbnVtYmVyO1xuICBjZW50ZXJYOiBudW1iZXI7XG4gIGNlbnRlclk6IG51bWJlcjtcbiAgYm9hcmRTY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJlbmRlckNvbnRleHRTdGF0ZSB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGU7XG4gIHRpbWU6IG51bWJlcjtcbiAgcHV6emxlOiBQdXp6bGVTcGVjO1xuICBsZXZlbEluZGV4OiBudW1iZXI7XG4gIHRvdGFsTGV2ZWxzOiBudW1iZXI7XG4gIGF0b21zOiBSdW50aW1lQXRvbVtdO1xuICBib25kczogUnVudGltZUJvbmRbXTtcbiAgc2F0ZWxsaXRlczogU2F0ZWxsaXRlTm9kZVtdO1xuICBwYXJ0aWNsZXM6IFNwYXJrUGFydGljbGVbXTtcbiAgYXJjczogTGlnaHRuaW5nQXJjW107XG4gIHN0eWx1c1RyYWlsOiBTdHlsdXNUcmFpbFBvaW50W107XG4gIHBvaW50ZXJYOiBudW1iZXI7XG4gIHBvaW50ZXJZOiBudW1iZXI7XG4gIHBvaW50ZXJBY3RpdmU6IGJvb2xlYW47XG4gIGlzQ29hcnNlUG9pbnRlcjogYm9vbGVhbjtcbiAgaG92ZXJlZEF0b21JZDogbnVtYmVyIHwgbnVsbDtcbiAgaG92ZXJlZEJvbmRJZDogbnVtYmVyIHwgbnVsbDtcbiAgaG92ZXJlZEJ1dHRvbklkOiBVaUJ1dHRvblJlY3RbJ2lkJ10gfCBudWxsO1xuICBkcmFnRnJvbUF0b21JZDogbnVtYmVyIHwgbnVsbDtcbiAgcmVtYWluaW5nRWxlY3Ryb25zOiBudW1iZXI7XG4gIHNoaWZ0VGltZTogbnVtYmVyO1xuICBzY29yZTogbnVtYmVyO1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgemFwczogbnVtYmVyO1xuICBjb21wbGV0ZWRDb3VudDogbnVtYmVyO1xuICBlcmFzZU1vZGU6IGJvb2xlYW47XG4gIHNob3dIaW50OiBib29sZWFuO1xuICBtdXRlZDogYm9vbGVhbjtcbiAgc3RhdHVzTWVzc2FnZTogc3RyaW5nO1xuICBzdGF0dXNUb25lOiAnbmV1dHJhbCcgfCAnZXJyb3InIHwgJ3N1Y2Nlc3MnIHwgJ3dhcm4nO1xuICBzaGFrZVRpbWU6IG51bWJlcjtcbiAgc2hha2VNYWduaXR1ZGU6IG51bWJlcjtcbiAgY2hhaW5Qcm9ncmVzczogbnVtYmVyOyAvLyAwLi4xIHdoZW4gbGV2ZWxfY2xlYXJcbiAgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG59XG5cbmNvbnN0IENPTE9SUyA9IHtcbiAgbmF2eURlZXA6ICcjMEExNjI4JyxcbiAgbmF2eU1pZDogJyMwRjIxM0UnLFxuICBuYXZ5UGxhdGU6ICdyZ2JhKDExLCAyNSwgNDgsIDAuOTApJyxcbiAgZ3JpZE1pbm9yOiAncmdiYSg1NiwgMTUyLCAyMjYsIDAuMDgpJyxcbiAgZ3JpZE1ham9yOiAncmdiYSg1NiwgMTUyLCAyMjYsIDAuMTkpJyxcbiAgdGVhbDogJyMwMEY1RDQnLFxuICB0ZWFsRGltOiAncmdiYSgwLCAyNDUsIDIxMiwgMC4zNSknLFxuICB0ZWFsR2xvdzogJ3JnYmEoMCwgMjQ1LCAyMTIsIDAuMjIpJyxcbiAgZ29sZDogJyNGRkQxNjYnLFxuICBnb2xkRGltOiAncmdiYSgyNTUsIDIwOSwgMTAyLCAwLjM4KScsXG4gIGN5YW5MaWdodDogJyNBOERDRkYnLFxuICB0ZXh0UHJpbWFyeTogJyNGMEY3RkYnLFxuICB0ZXh0TXV0ZWQ6ICcjODlCNEQ4JyxcbiAgd2FybkFtYmVyOiAnI0ZGQjcwMycsXG4gIGFsZXJ0UmVkOiAnI0ZGNEQ2RCcsXG4gIGJvcmRlckJsdWVwcmludDogJ3JnYmEoODQsIDE3OSwgMjQzLCAwLjM4KScsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUJvYXJkTWV0cmljcyh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IEJvYXJkTWV0cmljcyB7XG4gIGNvbnN0IGNvbXBhY3QgPSB3aWR0aCA8IDc2MCB8fCBoZWlnaHQgPCA0ODA7XG4gIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gNTIgOiA2NDtcbiAgY29uc3QgYm90dG9tQmFySCA9IGNvbXBhY3QgPyA1OCA6IDcwO1xuICBjb25zdCBzYWZlVG9wID0gdG9wQmFySCArIDE0O1xuICBjb25zdCBzYWZlQm90dG9tID0gYm90dG9tQmFySCArIDE0O1xuICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyNDAsIHdpZHRoIC0gKGNvbXBhY3QgPyA0OCA6IDk2KSk7XG4gIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE4MCwgaGVpZ2h0IC0gc2FmZVRvcCAtIHNhZmVCb3R0b20pO1xuICBjb25zdCBib2FyZFNjYWxlID0gTWF0aC5taW4oYXZhaWxXICogMC40NCwgYXZhaWxIICogMC40NiwgY29tcGFjdCA/IDE1NSA6IDIyNSk7XG5cbiAgcmV0dXJuIHtcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgY29tcGFjdCxcbiAgICB0b3BCYXJILFxuICAgIGJvdHRvbUJhckgsXG4gICAgY2VudGVyWDogd2lkdGggKiAwLjUsXG4gICAgY2VudGVyWTogc2FmZVRvcCArIGF2YWlsSCAqIDAuNSxcbiAgICBib2FyZFNjYWxlLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGF5b3V0QXRvbXMoYXRvbXM6IFJ1bnRpbWVBdG9tW10sIG1ldHJpY3M6IEJvYXJkTWV0cmljcyk6IHZvaWQge1xuICBjb25zdCBiYXNlUmFkaXVzID0gTWF0aC5tYXgoMjYsIE1hdGgubWluKDQwLCBtZXRyaWNzLmJvYXJkU2NhbGUgKiAwLjE5KSk7XG4gIGZvciAoY29uc3QgYXRvbSBvZiBhdG9tcykge1xuICAgIGF0b20ueCA9IG1ldHJpY3MuY2VudGVyWCArIGF0b20uc3BlYy5ueCAqIG1ldHJpY3MuYm9hcmRTY2FsZTtcbiAgICBhdG9tLnkgPSBtZXRyaWNzLmNlbnRlclkgKyBhdG9tLnNwZWMubnkgKiBtZXRyaWNzLmJvYXJkU2NhbGU7XG4gICAgYXRvbS5yYWRpdXMgPSBhdG9tLnNwZWMuc3ltYm9sID09PSAnSCcgPyBiYXNlUmFkaXVzICogMC44NCA6IGJhc2VSYWRpdXM7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVVaUJ1dHRvbnMoc2NyZWVuOiBTY3JlZW5TdGF0ZSwgbWV0cmljczogQm9hcmRNZXRyaWNzKTogVWlCdXR0b25SZWN0W10ge1xuICBjb25zdCB7IHdpZHRoLCBoZWlnaHQsIGNvbXBhY3QgfSA9IG1ldHJpY3M7XG4gIGNvbnN0IGJ1dHRvbnM6IFVpQnV0dG9uUmVjdFtdID0gW107XG5cbiAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMjIwIDogMjYwO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDggOiA1NDtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyBNYXRoLm1pbihoZWlnaHQgLSAzMiwgMzEwKSA6IDM5MDtcbiAgICBjb25zdCBjYXJkWSA9IChoZWlnaHQgLSBjYXJkSCkgKiAwLjU7XG4gICAgYnV0dG9ucy5wdXNoKHtcbiAgICAgIGlkOiAnc3RhcnQnLFxuICAgICAgeDogd2lkdGggKiAwLjUgLSBidG5XICogMC41LFxuICAgICAgeTogY2FyZFkgKyBjYXJkSCAtIGJ0bkggLSAoY29tcGFjdCA/IDE4IDogMjYpLFxuICAgICAgdzogYnRuVyxcbiAgICAgIGg6IGJ0bkgsXG4gICAgfSk7XG4gICAgcmV0dXJuIGJ1dHRvbnM7XG4gIH1cblxuICBpZiAoc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAyMTAgOiAyNTA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0OCA6IDU0O1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IE1hdGgubWluKGhlaWdodCAtIDMyLCAzMTApIDogMzcwO1xuICAgIGNvbnN0IGNhcmRZID0gKGhlaWdodCAtIGNhcmRIKSAqIDAuNTtcbiAgICBidXR0b25zLnB1c2goe1xuICAgICAgaWQ6ICdyZXN0YXJ0JyxcbiAgICAgIHg6IHdpZHRoICogMC41IC0gYnRuVyAqIDAuNSxcbiAgICAgIHk6IGNhcmRZICsgY2FyZEggLSBidG5IIC0gKGNvbXBhY3QgPyAxOCA6IDI2KSxcbiAgICAgIHc6IGJ0blcsXG4gICAgICBoOiBidG5ILFxuICAgIH0pO1xuICAgIHJldHVybiBidXR0b25zO1xuICB9XG5cbiAgLy8gTXV0ZSBidXR0b24gaW4gdG9wLXJpZ2h0XG4gIGNvbnN0IG11dGVTaXplID0gNDQ7XG4gIGNvbnN0IHBhZCA9IGNvbXBhY3QgPyAxMCA6IDE2O1xuICBidXR0b25zLnB1c2goe1xuICAgIGlkOiAnbXV0ZScsXG4gICAgeDogd2lkdGggLSBwYWQgLSBtdXRlU2l6ZSxcbiAgICB5OiBwYWQgKyAobWV0cmljcy50b3BCYXJIIC0gbXV0ZVNpemUpICogMC41IC0gNCxcbiAgICB3OiBtdXRlU2l6ZSxcbiAgICBoOiBtdXRlU2l6ZSxcbiAgfSk7XG5cbiAgLy8gQm90dG9tIGFjdGlvbiBidXR0b25zIChyaWdodC1hbGlnbmVkKVxuICBjb25zdCBidG5IID0gNDQ7XG4gIGNvbnN0IGJ0blkgPSBoZWlnaHQgLSBwYWQgLSBidG5IO1xuICBjb25zdCBnYXAgPSBjb21wYWN0ID8gNiA6IDEwO1xuXG4gIGNvbnN0IGluc3BlY3RXID0gY29tcGFjdCA/IDExMiA6IDE0ODtcbiAgY29uc3QgcHVyZ2VXID0gY29tcGFjdCA/IDg2IDogMTE0O1xuICBjb25zdCBlcmFzZVcgPSBjb21wYWN0ID8gNzQgOiA5MjtcbiAgY29uc3QgaGludFcgPSBjb21wYWN0ID8gNjQgOiA4MDtcblxuICBsZXQgY3VyWCA9IHdpZHRoIC0gcGFkO1xuXG4gIGN1clggLT0gaW5zcGVjdFc7XG4gIGJ1dHRvbnMucHVzaCh7IGlkOiAnaW5zcGVjdCcsIHg6IGN1clgsIHk6IGJ0blksIHc6IGluc3BlY3RXLCBoOiBidG5IIH0pO1xuXG4gIGN1clggLT0gZ2FwICsgcHVyZ2VXO1xuICBidXR0b25zLnB1c2goeyBpZDogJ3B1cmdlJywgeDogY3VyWCwgeTogYnRuWSwgdzogcHVyZ2VXLCBoOiBidG5IIH0pO1xuXG4gIGN1clggLT0gZ2FwICsgZXJhc2VXO1xuICBidXR0b25zLnB1c2goeyBpZDogJ2VyYXNlJywgeDogY3VyWCwgeTogYnRuWSwgdzogZXJhc2VXLCBoOiBidG5IIH0pO1xuXG4gIGN1clggLT0gZ2FwICsgaGludFc7XG4gIGJ1dHRvbnMucHVzaCh7IGlkOiAnaGludCcsIHg6IGN1clgsIHk6IGJ0blksIHc6IGhpbnRXLCBoOiBidG5IIH0pO1xuXG4gIHJldHVybiBidXR0b25zO1xufVxuXG5mdW5jdGlvbiBkcmF3Um91bmRlZFJlY3QoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIHI6IG51bWJlcixcbik6IHZvaWQge1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5yb3VuZFJlY3QoeCwgeSwgdywgaCwgcik7XG59XG5cbi8qKlxuICogQ29tcHV0ZSBvcHRpbWFsIG5vbi1vdmVybGFwcGluZyBhbmd1bGFyIGRpcmVjdGlvbnMgZm9yIGFuIGF0b20ncyBsb25lIHBhaXJzXG4gKiBieSBhdm9pZGluZyBkaXJlY3Rpb25zIG9jY3VwaWVkIGJ5IGF0dGFjaGVkIGJvbmRzLlxuICovXG5mdW5jdGlvbiBwaWNrTG9uZVBhaXJBbmdsZXMoYXRvbTogUnVudGltZUF0b20sIGF0b21zOiBSdW50aW1lQXRvbVtdLCBib25kczogUnVudGltZUJvbmRbXSk6IG51bWJlcltdIHtcbiAgY29uc3QgYm9uZEFuZ2xlczogbnVtYmVyW10gPSBbXTtcbiAgZm9yIChjb25zdCBiIG9mIGJvbmRzKSB7XG4gICAgbGV0IG90aGVySWQgPSAtMTtcbiAgICBpZiAoYi5zcGVjLmZyb20gPT09IGF0b20uc3BlYy5pZCkgb3RoZXJJZCA9IGIuc3BlYy50bztcbiAgICBlbHNlIGlmIChiLnNwZWMudG8gPT09IGF0b20uc3BlYy5pZCkgb3RoZXJJZCA9IGIuc3BlYy5mcm9tO1xuICAgIGlmIChvdGhlcklkID49IDApIHtcbiAgICAgIGNvbnN0IG90aGVyID0gYXRvbXMuZmluZCgoYSkgPT4gYS5zcGVjLmlkID09PSBvdGhlcklkKTtcbiAgICAgIGlmIChvdGhlcikge1xuICAgICAgICBib25kQW5nbGVzLnB1c2goTWF0aC5hdGFuMihvdGhlci55IC0gYXRvbS55LCBvdGhlci54IC0gYXRvbS54KSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gR2VuZXJhdGUgY2xlYW4gc3ltbWV0cmljIGNhbmRpZGF0ZSBhbmdsZXMgYXZvaWRpbmcgYm9uZCBkaXJlY3Rpb25zXG4gIGNvbnN0IGNhbmRpZGF0ZXM6IG51bWJlcltdID0gW107XG4gIGlmIChib25kQW5nbGVzLmxlbmd0aCA9PT0gMSkge1xuICAgIC8vIFRlcm1pbmFsIGF0b206IG9wcG9zaXRlIHRoZSBib25kIGZpcnN0LCB0aGVuICsvLSA5MCBkZWcsIHRoZW4gKy8tIDEzNSBkZWdcbiAgICBjb25zdCBvcHAgPSBib25kQW5nbGVzWzBdICsgTWF0aC5QSTtcbiAgICBjYW5kaWRhdGVzLnB1c2gob3BwLCBvcHAgLSBNYXRoLlBJICogMC41LCBvcHAgKyBNYXRoLlBJICogMC41LCBvcHAgLSBNYXRoLlBJICogMC43Mik7XG4gIH0gZWxzZSBpZiAoYm9uZEFuZ2xlcy5sZW5ndGggPT09IDIgJiYgYXRvbS5sb25lUGFpcnMgPT09IDIpIHtcbiAgICAvLyBCZW50L2xpbmVhciBhdG9tIHdpdGggMiBsb25lIHBhaXJzOiBwbGFjZSBzeW1tZXRyaWNhbGx5IG9uIHRoZSBvcGVuIGJpc2VjdG9yXG4gICAgY29uc3QgYTEgPSBib25kQW5nbGVzWzBdO1xuICAgIGNvbnN0IGEyID0gYm9uZEFuZ2xlc1sxXTtcbiAgICBjb25zdCBzeCA9IE1hdGguY29zKGExKSArIE1hdGguY29zKGEyKTtcbiAgICBjb25zdCBzeSA9IE1hdGguc2luKGExKSArIE1hdGguc2luKGEyKTtcbiAgICBjb25zdCBvcGVuQmlzZWN0b3IgPSBNYXRoLmh5cG90KHN4LCBzeSkgPiAwLjE1ID8gTWF0aC5hdGFuMigtc3ksIC1zeCkgOiBhMSArIE1hdGguUEkgKiAwLjU7XG4gICAgaWYgKE1hdGguaHlwb3Qoc3gsIHN5KSA+IDAuMTUpIHtcbiAgICAgIGNhbmRpZGF0ZXMucHVzaChvcGVuQmlzZWN0b3IgLSAwLjUyLCBvcGVuQmlzZWN0b3IgKyAwLjUyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTGluZWFyIChlLmcuIENPMiBjZW50cmFsIGF0b20pOiB0b3AgYW5kIGJvdHRvbVxuICAgICAgY2FuZGlkYXRlcy5wdXNoKG9wZW5CaXNlY3Rvciwgb3BlbkJpc2VjdG9yICsgTWF0aC5QSSk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIC8vIEdlbmVyYWwgbXVsdGktYm9uZGVkIGF0b206IHRlc3QgMzYgYW5nbGVzIGFuZCBncmVlZGlseSBwaWNrIGZhcnRoZXN0IGZyb20gZXhpc3RpbmcgYm9uZHMgJiBjaG9zZW4gcGFpcnNcbiAgICBjb25zdCBzdGVwID0gKE1hdGguUEkgKiAyKSAvIDM2O1xuICAgIGNvbnN0IG9jY3VwaWVkID0gWy4uLmJvbmRBbmdsZXNdO1xuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSB7XG4gICAgICBsZXQgYmVzdEFuZ2xlID0gLU1hdGguUEkgKiAwLjU7XG4gICAgICBsZXQgYmVzdERpc3QgPSAtMTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSAtTWF0aC5QSSAqIDAuNSArIGkgKiBzdGVwO1xuICAgICAgICBsZXQgbWluRGlmZiA9IE1hdGguUEk7XG4gICAgICAgIGZvciAoY29uc3Qgb2NjIG9mIG9jY3VwaWVkKSB7XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguYWJzKE1hdGguYXRhbjIoTWF0aC5zaW4oYW5nIC0gb2NjKSwgTWF0aC5jb3MoYW5nIC0gb2NjKSkpO1xuICAgICAgICAgIGlmIChkIDwgbWluRGlmZikgbWluRGlmZiA9IGQ7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG1pbkRpZmYgPiBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gbWluRGlmZjtcbiAgICAgICAgICBiZXN0QW5nbGUgPSBhbmc7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGNhbmRpZGF0ZXMucHVzaChiZXN0QW5nbGUpO1xuICAgICAgb2NjdXBpZWQucHVzaChiZXN0QW5nbGUpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBjYW5kaWRhdGVzLnNsaWNlKDAsIGF0b20ubG9uZVBhaXJzKTtcbn1cblxuZnVuY3Rpb24gZm9ybWF0VGltZShzZWNvbmRzOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBzID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHNlY29uZHMpKTtcbiAgY29uc3QgbWlucyA9IE1hdGguZmxvb3IocyAvIDYwKTtcbiAgY29uc3Qgc2VjcyA9IHMgJSA2MDtcbiAgcmV0dXJuIGAke1N0cmluZyhtaW5zKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzZWNzKS5wYWRTdGFydCgyLCAnMCcpfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJHYW1lKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSxcbiAgbWV0cmljczogQm9hcmRNZXRyaWNzLFxuICBidXR0b25zOiBVaUJ1dHRvblJlY3RbXSxcbik6IHZvaWQge1xuICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IG1ldHJpY3M7XG5cbiAgY3R4LnNhdmUoKTtcblxuICAvLyBBcHBseSBzdWJ0bGUgY2FtZXJhIHNoYWtlIG9uIHphcCAvIHB1cmdlXG4gIGlmIChzdGF0ZS5zaGFrZVRpbWUgPiAwKSB7XG4gICAgY29uc3QgbWFnID0gc3RhdGUuc2hha2VNYWduaXR1ZGUgKiBNYXRoLm1pbigxLCBzdGF0ZS5zaGFrZVRpbWUgKiA0KTtcbiAgICBjb25zdCBzeCA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogbWFnO1xuICAgIGNvbnN0IHN5ID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBtYWc7XG4gICAgY3R4LnRyYW5zbGF0ZShzeCwgc3kpO1xuICB9XG5cbiAgLy8gMS4gQmFja2dyb3VuZCBkcmFmdGluZyBzdXJmYWNlICsgYmx1ZXByaW50IGdyaWRcbiAgZHJhd0JsdWVwcmludEJhY2tncm91bmQoY3R4LCBzdGF0ZSwgbWV0cmljcyk7XG5cbiAgLy8gMi4gQW1iaWVudCBwZXJpbWV0ZXIgc2F0ZWxsaXRlIG5vZGVzIChzbmFwIGludG8gcGxhY2Ugb24gY2hhaW4gcmVhY3Rpb24pXG4gIGRyYXdTYXRlbGxpdGVOb2RlcyhjdHgsIHN0YXRlLCBtZXRyaWNzKTtcblxuICAvLyAzLiBQb2x5YXRvbWljIGlvbiBicmFja2V0cyBpZiBjaGFyZ2VkXG4gIGlmIChzdGF0ZS5zY3JlZW4gIT09ICd0aXRsZScgJiYgc3RhdGUucHV6emxlLmNoYXJnZSAhPT0gMCkge1xuICAgIGRyYXdJb25CcmFja2V0cyhjdHgsIHN0YXRlLCBtZXRyaWNzKTtcbiAgfVxuXG4gIC8vIDQuIE1vbGVjdWxhciBncmFwaCAoYm9uZHMgKyBkcmFnIHByZXZpZXcgKyBhdG9tcyArIGxvbmUgcGFpcnMgKyBGQyBiYWRnZXMpXG4gIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICBkcmF3VGl0bGVTaG93Y2FzZU1vbGVjdWxlKGN0eCwgc3RhdGUsIG1ldHJpY3MpO1xuICB9IGVsc2Uge1xuICAgIGRyYXdCb25kcyhjdHgsIHN0YXRlKTtcbiAgICBkcmF3RHJhZ1RldGhlcihjdHgsIHN0YXRlKTtcbiAgICBkcmF3QXRvbXMoY3R4LCBzdGF0ZSk7XG4gIH1cblxuICAvLyA1LiBQYXJ0aWNsZXMgJiBsaWdodG5pbmcgYXJjc1xuICBkcmF3RWZmZWN0cyhjdHgsIHN0YXRlKTtcblxuICAvLyA2LiBMdW1pbm91cyBzdHlsdXMgdHJhaWwgJiByZXRpY2xlIChkZXNrdG9wIHBvaW50ZXIpXG4gIGlmICghc3RhdGUuaXNDb2Fyc2VQb2ludGVyICYmIHN0YXRlLnBvaW50ZXJBY3RpdmUpIHtcbiAgICBkcmF3U3R5bHVzKGN0eCwgc3RhdGUpO1xuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyA3LiBIVUQgb3IgT3ZlcmxheSAodW5zaGFrZW4gZm9yIGNyaXNwIHJlYWRhYmlsaXR5KVxuICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgZHJhd1RpdGxlT3ZlcmxheShjdHgsIHN0YXRlLCBtZXRyaWNzLCBidXR0b25zKTtcbiAgfSBlbHNlIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICBkcmF3SHVkKGN0eCwgc3RhdGUsIG1ldHJpY3MsIGJ1dHRvbnMpO1xuICAgIGRyYXdHYW1lT3Zlck92ZXJsYXkoY3R4LCBzdGF0ZSwgbWV0cmljcywgYnV0dG9ucyk7XG4gIH0gZWxzZSB7XG4gICAgZHJhd0h1ZChjdHgsIHN0YXRlLCBtZXRyaWNzLCBidXR0b25zKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3Qmx1ZXByaW50QmFja2dyb3VuZChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUsXG4gIG1ldHJpY3M6IEJvYXJkTWV0cmljcyxcbik6IHZvaWQge1xuICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IG1ldHJpY3M7XG5cbiAgLy8gQmFzZSBkZWVwIG5hdnkgZmlsbFxuICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLm5hdnlEZWVwO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG5cbiAgLy8gR2VuZXJhdGVkIGJsdWVwcmludCBkcmFmdGluZyBwYXBlciB0ZXh0dXJlXG4gIGlmIChzdGF0ZS5iZ0ltYWdlICYmIHN0YXRlLmJnSW1hZ2UuY29tcGxldGUgJiYgc3RhdGUuYmdJbWFnZS5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgY29uc3QgaW1nUmF0aW8gPSBzdGF0ZS5iZ0ltYWdlLm5hdHVyYWxXaWR0aCAvIHN0YXRlLmJnSW1hZ2UubmF0dXJhbEhlaWdodDtcbiAgICBjb25zdCB2aWV3UmF0aW8gPSB3aWR0aCAvIGhlaWdodDtcbiAgICBsZXQgZHJhd1cgPSB3aWR0aDtcbiAgICBsZXQgZHJhd0ggPSBoZWlnaHQ7XG4gICAgbGV0IGR4ID0gMDtcbiAgICBsZXQgZHkgPSAwO1xuICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgZHJhd0ggPSB3aWR0aCAvIGltZ1JhdGlvO1xuICAgICAgZHkgPSAoaGVpZ2h0IC0gZHJhd0gpICogMC41O1xuICAgIH0gZWxzZSB7XG4gICAgICBkcmF3VyA9IGhlaWdodCAqIGltZ1JhdGlvO1xuICAgICAgZHggPSAod2lkdGggLSBkcmF3VykgKiAwLjU7XG4gICAgfVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMC44MjtcbiAgICBjdHguZHJhd0ltYWdlKHN0YXRlLmJnSW1hZ2UsIGR4LCBkeSwgZHJhd1csIGRyYXdIKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gQ3Jpc3Agc3VidGxlIGN5YW4gYmx1ZXByaW50IGdyaWQgbGluZXNcbiAgY29uc3QgbWlub3IgPSBtZXRyaWNzLmNvbXBhY3QgPyAyNCA6IDMyO1xuICBjb25zdCBtYWpvciA9IG1pbm9yICogNDtcbiAgY29uc3Qgb2Zmc2V0WCA9IG1ldHJpY3MuY2VudGVyWCAlIG1pbm9yO1xuICBjb25zdCBvZmZzZXRZID0gbWV0cmljcy5jZW50ZXJZICUgbWlub3I7XG5cbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGN0eC5zdHJva2VTdHlsZSA9IENPTE9SUy5ncmlkTWlub3I7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgeCA9IG9mZnNldFg7IHggPCB3aWR0aDsgeCArPSBtaW5vcikge1xuICAgIGN0eC5tb3ZlVG8oeCArIDAuNSwgMCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgMC41LCBoZWlnaHQpO1xuICB9XG4gIGZvciAobGV0IHkgPSBvZmZzZXRZOyB5IDwgaGVpZ2h0OyB5ICs9IG1pbm9yKSB7XG4gICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICBjdHgubGluZVRvKHdpZHRoLCB5ICsgMC41KTtcbiAgfVxuICBjdHguc3Ryb2tlKCk7XG5cbiAgY29uc3QgbWFqT2Zmc2V0WCA9IG1ldHJpY3MuY2VudGVyWCAlIG1ham9yO1xuICBjb25zdCBtYWpPZmZzZXRZID0gbWV0cmljcy5jZW50ZXJZICUgbWFqb3I7XG4gIGN0eC5zdHJva2VTdHlsZSA9IENPTE9SUy5ncmlkTWFqb3I7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgeCA9IG1hak9mZnNldFg7IHggPCB3aWR0aDsgeCArPSBtYWpvcikge1xuICAgIGN0eC5tb3ZlVG8oeCArIDAuNSwgMCk7XG4gICAgY3R4LmxpbmVUbyh4ICsgMC41LCBoZWlnaHQpO1xuICB9XG4gIGZvciAobGV0IHkgPSBtYWpPZmZzZXRZOyB5IDwgaGVpZ2h0OyB5ICs9IG1ham9yKSB7XG4gICAgY3R4Lm1vdmVUbygwLCB5ICsgMC41KTtcbiAgICBjdHgubGluZVRvKHdpZHRoLCB5ICsgMC41KTtcbiAgfVxuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gU3VidGxlIHJhZGlhbCBkcmFmdGluZyBzcG90bGlnaHQgaW4gY2VudGVyXG4gIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgbWV0cmljcy5jZW50ZXJYLFxuICAgIG1ldHJpY3MuY2VudGVyWSxcbiAgICAyMCxcbiAgICBtZXRyaWNzLmNlbnRlclgsXG4gICAgbWV0cmljcy5jZW50ZXJZLFxuICAgIE1hdGgubWF4KHdpZHRoLCBoZWlnaHQpICogMC41NSxcbiAgKTtcbiAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMCwgMjQ1LCAyMTIsIDAuMDQ1KScpO1xuICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg2LCAxMywgMjUsIDAuMzUpJyk7XG4gIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdTYXRlbGxpdGVOb2RlcyhcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUsXG4gIG1ldHJpY3M6IEJvYXJkTWV0cmljcyxcbik6IHZvaWQge1xuICBjb25zdCB7IGNlbnRlclgsIGNlbnRlclksIGJvYXJkU2NhbGUgfSA9IG1ldHJpY3M7XG4gIGNvbnN0IHNwYW5YID0gTWF0aC5tYXgoYm9hcmRTY2FsZSAqIDEuNDgsIG1ldHJpY3Mud2lkdGggKiAwLjM2KTtcbiAgY29uc3Qgc3BhblkgPSBNYXRoLm1heChib2FyZFNjYWxlICogMS4xMiwgbWV0cmljcy5oZWlnaHQgKiAwLjI4KTtcblxuICBmb3IgKGNvbnN0IHNhdCBvZiBzdGF0ZS5zYXRlbGxpdGVzKSB7XG4gICAgY29uc3QgY3VyTnggPSBzYXQubnggKyAoc2F0LnRhcmdldE54IC0gc2F0Lm54KSAqIHNhdC5zbmFwcGVkO1xuICAgIGNvbnN0IGN1ck55ID0gc2F0Lm55ICsgKHNhdC50YXJnZXROeSAtIHNhdC5ueSkgKiBzYXQuc25hcHBlZDtcbiAgICBjb25zdCB4ID0gY2VudGVyWCArIGN1ck54ICogc3Bhblg7XG4gICAgY29uc3QgeSA9IGNlbnRlclkgKyBjdXJOeSAqIHNwYW5ZO1xuICAgIGNvbnN0IHR4ID0gY2VudGVyWCArIHNhdC50YXJnZXROeCAqIHNwYW5YO1xuICAgIGNvbnN0IHR5ID0gY2VudGVyWSArIHNhdC50YXJnZXROeSAqIHNwYW5ZO1xuXG4gICAgLy8gQmx1ZXByaW50IHRyYWNlIHN0dWJcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGFjdGl2ZSA9IHNhdC5zbmFwcGVkID4gMC4wNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBhY3RpdmVcbiAgICAgID8gYHJnYmEoMCwgMjQ1LCAyMTIsICR7MC4yNSArIHNhdC5zbmFwcGVkICogMC41NX0pYFxuICAgICAgOiAncmdiYSg4NCwgMTc5LCAyNDMsIDAuMTYpJztcbiAgICBjdHgubGluZVdpZHRoID0gYWN0aXZlID8gMiA6IDE7XG4gICAgY3R4LnNldExpbmVEYXNoKGFjdGl2ZSA/IFtdIDogWzQsIDRdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICBjdHgubGluZVRvKHR4ICsgTWF0aC5jb3Moc2F0LnRyYWNlQW5nbGUpICogMzQsIHR5ICsgTWF0aC5zaW4oc2F0LnRyYWNlQW5nbGUpICogMzQpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gU2F0ZWxsaXRlIHBhZFxuICAgIGN0eC5maWxsU3R5bGUgPSBhY3RpdmUgPyAncmdiYSgwLCAyNDUsIDIxMiwgMC4yMiknIDogJ3JnYmEoMTUsIDMzLCA2MiwgMC43NSknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjdGl2ZSA/IENPTE9SUy50ZWFsIDogJ3JnYmEoODQsIDE3OSwgMjQzLCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGFjdGl2ZSA/IDIgOiAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgc2F0LnJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgZG90XG4gICAgY3R4LmZpbGxTdHlsZSA9IGFjdGl2ZSA/IENPTE9SUy5nb2xkIDogJ3JnYmEoMTM3LCAxODAsIDIxNiwgMC4zNSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHgsIHksIGFjdGl2ZSA/IDMuMiA6IDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0lvbkJyYWNrZXRzKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSxcbiAgbWV0cmljczogQm9hcmRNZXRyaWNzLFxuKTogdm9pZCB7XG4gIGNvbnN0IHBhZFggPSBtZXRyaWNzLmJvYXJkU2NhbGUgKiAwLjkyO1xuICBjb25zdCBwYWRZID0gbWV0cmljcy5ib2FyZFNjYWxlICogMC44NDtcbiAgY29uc3QgbGVmdCA9IG1ldHJpY3MuY2VudGVyWCAtIHBhZFg7XG4gIGNvbnN0IHJpZ2h0ID0gbWV0cmljcy5jZW50ZXJYICsgcGFkWDtcbiAgY29uc3QgdG9wID0gbWV0cmljcy5jZW50ZXJZIC0gcGFkWTtcbiAgY29uc3QgYm90dG9tID0gbWV0cmljcy5jZW50ZXJZICsgcGFkWTtcbiAgY29uc3QgaG9vayA9IDE4O1xuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDAsIDI0NSwgMjEyLCAwLjQ1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgLy8gTGVmdCBicmFja2V0XG4gIGN0eC5tb3ZlVG8obGVmdCArIGhvb2ssIHRvcCk7XG4gIGN0eC5saW5lVG8obGVmdCwgdG9wKTtcbiAgY3R4LmxpbmVUbyhsZWZ0LCBib3R0b20pO1xuICBjdHgubGluZVRvKGxlZnQgKyBob29rLCBib3R0b20pO1xuICAvLyBSaWdodCBicmFja2V0XG4gIGN0eC5tb3ZlVG8ocmlnaHQgLSBob29rLCB0b3ApO1xuICBjdHgubGluZVRvKHJpZ2h0LCB0b3ApO1xuICBjdHgubGluZVRvKHJpZ2h0LCBib3R0b20pO1xuICBjdHgubGluZVRvKHJpZ2h0IC0gaG9vaywgYm90dG9tKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIENoYXJnZSBzdXBlcnNjcmlwdFxuICBjb25zdCBjaGFyZ2VUZXh0ID0gc3RhdGUucHV6emxlLmNoYXJnZSA9PT0gLTEgPyAnMVx1MjIxMicgOiBzdGF0ZS5wdXp6bGUuY2hhcmdlID09PSAtMiA/ICcyXHUyMjEyJyA6IGAke3N0YXRlLnB1enpsZS5jaGFyZ2V9YDtcbiAgY3R4LmZvbnQgPSBgNzAwICR7bWV0cmljcy5jb21wYWN0ID8gMTggOiAyMn1weCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgY3R4LmZpbGxTdHlsZSA9IENPTE9SUy5nb2xkO1xuICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gIGN0eC5maWxsVGV4dChjaGFyZ2VUZXh0LCByaWdodCArIDgsIHRvcCAtIDYpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3VGl0bGVTaG93Y2FzZU1vbGVjdWxlKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSxcbiAgbWV0cmljczogQm9hcmRNZXRyaWNzLFxuKTogdm9pZCB7XG4gIC8vIFN1YnRsZSBhbmltYXRlZCBiYWNrZ3JvdW5kIGJsdWVwcmludCBiZW56ZW5lL2NpcmN1aXQgcmluZyBiZWhpbmQgdGhlIHRpdGxlIGNhcmRcbiAgY29uc3QgY3ggPSBtZXRyaWNzLmNlbnRlclg7XG4gIGNvbnN0IGN5ID0gbWV0cmljcy5jZW50ZXJZO1xuICBjb25zdCByID0gTWF0aC5taW4obWV0cmljcy53aWR0aCwgbWV0cmljcy5oZWlnaHQpICogMC4zNDtcbiAgY29uc3Qgcm90ID0gc3RhdGUudGltZSAqIDAuMTQ7XG5cbiAgY3R4LnNhdmUoKTtcbiAgY3R4Lmdsb2JhbEFscGhhID0gMC4yODtcbiAgY29uc3QgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgY29uc3QgYSA9IHJvdCArIChpICogTWF0aC5QSSkgLyAzO1xuICAgIHB0cy5wdXNoKHsgeDogY3ggKyBNYXRoLmNvcyhhKSAqIHIsIHk6IGN5ICsgTWF0aC5zaW4oYSkgKiByIH0pO1xuICB9XG5cbiAgLy8gQm9uZHNcbiAgY3R4LnN0cm9rZVN0eWxlID0gQ09MT1JTLnRlYWw7XG4gIGN0eC5saW5lV2lkdGggPSAzO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgIGNvbnN0IHAxID0gcHRzW2ldO1xuICAgIGNvbnN0IHAyID0gcHRzWyhpICsgMSkgJSA2XTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICBjdHgubGluZVRvKHAyLngsIHAyLnkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGlmIChpICUgMiA9PT0gMCkge1xuICAgICAgY29uc3QgZHggPSBwMi54IC0gcDEueDtcbiAgICAgIGNvbnN0IGR5ID0gcDIueSAtIHAxLnk7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAgIGNvbnN0IG54ID0gLWR5IC8gbGVuO1xuICAgICAgY29uc3QgbnkgPSBkeCAvIGxlbjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocDEueCArIG54ICogOSwgcDEueSArIG55ICogOSk7XG4gICAgICBjdHgubGluZVRvKHAyLnggKyBueCAqIDksIHAyLnkgKyBueSAqIDkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIC8vIE5vZGVzICsgZ29sZCBlbGVjdHJvbiBkb3RzXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgY29uc3QgcCA9IHB0c1tpXTtcbiAgICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLm5hdnlNaWQ7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gQ09MT1JTLnRlYWw7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocC54LCBwLnksIDE4LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBvdXRBbmcgPSByb3QgKyAoaSAqIE1hdGguUEkpIC8gMztcbiAgICBjb25zdCBleCA9IHAueCArIE1hdGguY29zKG91dEFuZykgKiAyOTtcbiAgICBjb25zdCBleSA9IHAueSArIE1hdGguc2luKG91dEFuZykgKiAyOTtcbiAgICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLmdvbGQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoZXgsIGV5LCA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3Qm9uZHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgZm9yIChjb25zdCBib25kIG9mIHN0YXRlLmJvbmRzKSB7XG4gICAgY29uc3QgYSA9IHN0YXRlLmF0b21zLmZpbmQoKGF0KSA9PiBhdC5zcGVjLmlkID09PSBib25kLnNwZWMuZnJvbSk7XG4gICAgY29uc3QgYiA9IHN0YXRlLmF0b21zLmZpbmQoKGF0KSA9PiBhdC5zcGVjLmlkID09PSBib25kLnNwZWMudG8pO1xuICAgIGlmICghYSB8fCAhYikgY29udGludWU7XG5cbiAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICBjb25zdCBkeSA9IGIueSAtIGEueTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgY29uc3QgdXkgPSBkeSAvIGRpc3Q7XG4gICAgY29uc3QgbnggPSAtdXk7XG4gICAgY29uc3QgbnkgPSB1eDtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IGEueCArIHV4ICogKGEucmFkaXVzICsgNCk7XG4gICAgY29uc3Qgc3RhcnRZID0gYS55ICsgdXkgKiAoYS5yYWRpdXMgKyA0KTtcbiAgICBjb25zdCBlbmRYID0gYi54IC0gdXggKiAoYi5yYWRpdXMgKyA0KTtcbiAgICBjb25zdCBlbmRZID0gYi55IC0gdXkgKiAoYi5yYWRpdXMgKyA0KTtcbiAgICBjb25zdCBtaWRYID0gKHN0YXJ0WCArIGVuZFgpICogMC41O1xuICAgIGNvbnN0IG1pZFkgPSAoc3RhcnRZICsgZW5kWSkgKiAwLjU7XG5cbiAgICBjb25zdCBpc0hvdmVyZWQgPSBzdGF0ZS5ob3ZlcmVkQm9uZElkID09PSBib25kLnNwZWMuaWQ7XG4gICAgY29uc3QgaXNaYXBwZWQgPSBib25kLnphcEZsYXNoID4gMC4wNTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICBpZiAoYm9uZC5vcmRlciA9PT0gMCkge1xuICAgICAgLy8gVW5saW5rZWQgYmx1ZXByaW50IGd1aWRlIHNsb3RcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzWmFwcGVkXG4gICAgICAgID8gQ09MT1JTLmFsZXJ0UmVkXG4gICAgICAgIDogaXNIb3ZlcmVkXG4gICAgICAgICAgPyBDT0xPUlMudGVhbFxuICAgICAgICAgIDogJ3JnYmEoODQsIDE3OSwgMjQzLCAwLjM2KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNIb3ZlcmVkID8gMi41IDogMS44O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs3LCA2XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHN0YXJ0WCwgc3RhcnRZKTtcbiAgICAgIGN0eC5saW5lVG8oZW5kWCwgZW5kWSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBJbnRlcmFjdGl2ZSBtaWRwb2ludCBub2RlXG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNIb3ZlcmVkID8gJ3JnYmEoMCwgMjQ1LCAyMTIsIDAuMjIpJyA6ICdyZ2JhKDE1LCAzMywgNjIsIDAuOSknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNaYXBwZWQgPyBDT0xPUlMuYWxlcnRSZWQgOiBpc0hvdmVyZWQgPyBDT0xPUlMudGVhbCA6ICdyZ2JhKDg0LCAxNzksIDI0MywgMC41NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobWlkWCwgbWlkWSwgaXNIb3ZlcmVkID8gMTMgOiAxMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzSG92ZXJlZCA/IENPTE9SUy50ZWFsIDogQ09MT1JTLnRleHRNdXRlZDtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxNHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KCcrJywgbWlkWCwgbWlkWSArIDAuNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIENvdmFsZW50IGJvbmQgdHJhY2VzICgxLCAyLCBvciAzIHBhcmFsbGVsIG5lb24gdGVhbCBsaW5lcylcbiAgICAgIGNvbnN0IHNwYWNpbmcgPSBib25kLm9yZGVyID09PSAzID8gOC41IDogOS41O1xuICAgICAgY29uc3Qgb2Zmc2V0cyA9XG4gICAgICAgIGJvbmQub3JkZXIgPT09IDEgPyBbMF0gOiBib25kLm9yZGVyID09PSAyID8gWy1zcGFjaW5nICogMC41NSwgc3BhY2luZyAqIDAuNTVdIDogWy1zcGFjaW5nLCAwLCBzcGFjaW5nXTtcblxuICAgICAgY29uc3Qgc3Ryb2tlQ29sID0gaXNaYXBwZWQgPyBDT0xPUlMuYWxlcnRSZWQgOiBDT0xPUlMudGVhbDtcblxuICAgICAgLy8gU29mdCBvdXRlciBnbG93XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1phcHBlZFxuICAgICAgICA/ICdyZ2JhKDI1NSwgNzcsIDEwOSwgMC4zNSknXG4gICAgICAgIDogaXNIb3ZlcmVkIHx8IGJvbmQuc25hcEdsb3cgPiAwLjFcbiAgICAgICAgICA/ICdyZ2JhKDAsIDI0NSwgMjEyLCAwLjQyKSdcbiAgICAgICAgICA6ICdyZ2JhKDAsIDI0NSwgMjEyLCAwLjE4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTAgKyBib25kLnNuYXBHbG93ICogNjtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGZvciAoY29uc3Qgb2ZmIG9mIG9mZnNldHMpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHN0YXJ0WCArIG54ICogb2ZmLCBzdGFydFkgKyBueSAqIG9mZik7XG4gICAgICAgIGN0eC5saW5lVG8oZW5kWCArIG54ICogb2ZmLCBlbmRZICsgbnkgKiBvZmYpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyaXNwIGNvcmUgdHJhY2VcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZUNvbDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgPyA0IDogMy4yO1xuICAgICAgZm9yIChjb25zdCBvZmYgb2Ygb2Zmc2V0cykge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oc3RhcnRYICsgbnggKiBvZmYsIHN0YXJ0WSArIG55ICogb2ZmKTtcbiAgICAgICAgY3R4LmxpbmVUbyhlbmRYICsgbnggKiBvZmYsIGVuZFkgKyBueSAqIG9mZik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQW5pbWF0ZWQgY3VycmVudCBwdWxzZSB0cmF2ZWxsaW5nIGFsb25nIGJvbmRcbiAgICAgIGNvbnN0IHB1bHNlVCA9IChzdGF0ZS50aW1lICogMC43NSArIGJvbmQuc3BlYy5pZCAqIDAuMzcpICUgMTtcbiAgICAgIGNvbnN0IHB4ID0gc3RhcnRYICsgKGVuZFggLSBzdGFydFgpICogcHVsc2VUO1xuICAgICAgY29uc3QgcHkgPSBzdGFydFkgKyAoZW5kWSAtIHN0YXJ0WSkgKiBwdWxzZVQ7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNFNkZGRkEnO1xuICAgICAgZm9yIChjb25zdCBvZmYgb2Ygb2Zmc2V0cykge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHggKyBueCAqIG9mZiwgcHkgKyBueSAqIG9mZiwgMi4zLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3RHJhZ1RldGhlcihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSk6IHZvaWQge1xuICBpZiAoc3RhdGUuZHJhZ0Zyb21BdG9tSWQgPT09IG51bGwpIHJldHVybjtcbiAgY29uc3QgZnJvbUF0b20gPSBzdGF0ZS5hdG9tcy5maW5kKChhKSA9PiBhLnNwZWMuaWQgPT09IHN0YXRlLmRyYWdGcm9tQXRvbUlkKTtcbiAgaWYgKCFmcm9tQXRvbSkgcmV0dXJuO1xuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9IENPTE9SUy50ZWFsO1xuICBjdHgubGluZVdpZHRoID0gMi41O1xuICBjdHguc2V0TGluZURhc2goWzYsIDRdKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKGZyb21BdG9tLngsIGZyb21BdG9tLnkpO1xuICBjdHgubGluZVRvKHN0YXRlLnBvaW50ZXJYLCBzdGF0ZS5wb2ludGVyWSk7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLmdvbGQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhzdGF0ZS5wb2ludGVyWCwgc3RhdGUucG9pbnRlclksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd0F0b21zKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gIGZvciAoY29uc3QgYXRvbSBvZiBzdGF0ZS5hdG9tcykge1xuICAgIGNvbnN0IGlzSG92ZXJlZCA9IHN0YXRlLmhvdmVyZWRBdG9tSWQgPT09IGF0b20uc3BlYy5pZDtcbiAgICBjb25zdCBpc1phcHBlZCA9IGF0b20uemFwRmxhc2ggPiAwLjA1O1xuICAgIGNvbnN0IHIgPSBhdG9tLnJhZGl1cztcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyAxLiBPdXRlciBPY3RldCAvIER1ZXQgUmluZ1xuICAgIGNvbnN0IHJpbmdSID0gciArIDc7XG4gICAgaWYgKGF0b20ub2N0ZXRTdGF0ZSA9PT0gJ3NhdGlzZmllZCcgJiYgIWlzWmFwcGVkKSB7XG4gICAgICAvLyBHbG93aW5nIHNhdGlzZmllZCBuZW9uIHRlYWwgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMCwgMjQ1LCAyMTIsIDAuMjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA3ICsgYXRvbS5zbmFwR2xvdyAqIDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGF0b20ueCwgYXRvbS55LCByaW5nUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBDT0xPUlMudGVhbDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGF0b20ueCwgYXRvbS55LCByaW5nUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH0gZWxzZSBpZiAoYXRvbS5vY3RldFN0YXRlID09PSAnb3ZlcmZpbGxlZCcgfHwgaXNaYXBwZWQpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbihzdGF0ZS50aW1lICogMTAgKyBhdG9tLnB1bHNlUGhhc2UpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCA3NywgMTA5LCAkezAuNDUgKyBwdWxzZSAqIDAuNTV9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMy4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhhdG9tLngsIGF0b20ueSwgcmluZ1IgKyBwdWxzZSAqIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSW5jb21wbGV0ZTogc3VidGxlIHRyYWNrICsgcHJvZ3Jlc3MgYXJjXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzcsIDE4MCwgMjE2LCAwLjI1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhhdG9tLngsIGF0b20ueSwgcmluZ1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIGNvbnN0IGZyYWMgPSBNYXRoLm1pbigxLCBhdG9tLmVsZWN0cm9ucyAvIGF0b20uc3BlYy50YXJnZXRFbGVjdHJvbnMpO1xuICAgICAgaWYgKGZyYWMgPiAwKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IENPTE9SUy53YXJuQW1iZXI7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhhdG9tLngsIGF0b20ueSwgcmluZ1IsIC1NYXRoLlBJICogMC41LCAtTWF0aC5QSSAqIDAuNSArIE1hdGguUEkgKiAyICogZnJhYyk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBBdG9tIENpcmN1aXQgUGFkXG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzWmFwcGVkXG4gICAgICA/ICcjM0QxMDIyJ1xuICAgICAgOiBpc0hvdmVyZWRcbiAgICAgICAgPyAnIzE1MzE1QydcbiAgICAgICAgOiAnIzBFMjAzRCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNaYXBwZWRcbiAgICAgID8gQ09MT1JTLmFsZXJ0UmVkXG4gICAgICA6IGlzSG92ZXJlZFxuICAgICAgICA/IENPTE9SUy5nb2xkXG4gICAgICAgIDogYXRvbS5vY3RldFN0YXRlID09PSAnc2F0aXNmaWVkJ1xuICAgICAgICAgID8gQ09MT1JTLnRlYWxcbiAgICAgICAgICA6ICcjNEVBOERFJztcbiAgICBjdHgubGluZVdpZHRoID0gaXNIb3ZlcmVkID8gMyA6IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhhdG9tLngsIGF0b20ueSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgYmx1ZXByaW50IHJpbmcgZGV0YWlsXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTY4LCAyMjAsIDI1NSwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGF0b20ueCwgYXRvbS55LCByIC0gNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDMuIEVsZW1lbnQgU3ltYm9sICsgRWxlY3Ryb24gY291bnRcbiAgICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLnRleHRQcmltYXJ5O1xuICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQociAqIDAuNzIpfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGF0b20uc3BlYy5zeW1ib2wsIGF0b20ueCwgYXRvbS55IC0gciAqIDAuMTQpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICBhdG9tLm9jdGV0U3RhdGUgPT09ICdzYXRpc2ZpZWQnXG4gICAgICAgID8gQ09MT1JTLnRlYWxcbiAgICAgICAgOiBhdG9tLm9jdGV0U3RhdGUgPT09ICdvdmVyZmlsbGVkJ1xuICAgICAgICAgID8gQ09MT1JTLmFsZXJ0UmVkXG4gICAgICAgICAgOiBDT0xPUlMud2FybkFtYmVyO1xuICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDEwLCBNYXRoLnJvdW5kKHIgKiAwLjM0KSl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxUZXh0KGAke2F0b20uZWxlY3Ryb25zfS8ke2F0b20uc3BlYy50YXJnZXRFbGVjdHJvbnN9YCwgYXRvbS54LCBhdG9tLnkgKyByICogMC40NCk7XG5cbiAgICAvLyA0LiBMb25lIFBhaXJzIChHb2xkIGVsZWN0cm9uIGRvdHMgYXJyYW5nZWQgYXdheSBmcm9tIGJvbmRzKVxuICAgIGlmIChhdG9tLmxvbmVQYWlycyA+IDApIHtcbiAgICAgIGNvbnN0IGFuZ2xlcyA9IHBpY2tMb25lUGFpckFuZ2xlcyhhdG9tLCBzdGF0ZS5hdG9tcywgc3RhdGUuYm9uZHMpO1xuICAgICAgY29uc3Qgb3JiaXRSID0gciArIDE3O1xuICAgICAgY29uc3QgZG90U2VwID0gNi4yO1xuICAgICAgZm9yIChjb25zdCBhbmcgb2YgYW5nbGVzKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gYXRvbS54ICsgTWF0aC5jb3MoYW5nKSAqIG9yYml0UjtcbiAgICAgICAgY29uc3QgY3kgPSBhdG9tLnkgKyBNYXRoLnNpbihhbmcpICogb3JiaXRSO1xuICAgICAgICBjb25zdCB0eCA9IC1NYXRoLnNpbihhbmcpICogZG90U2VwO1xuICAgICAgICBjb25zdCB0eSA9IE1hdGguY29zKGFuZykgKiBkb3RTZXA7XG5cbiAgICAgICAgZm9yIChjb25zdCBzaWduIG9mIFstMSwgMV0pIHtcbiAgICAgICAgICBjb25zdCBkeCA9IGN4ICsgdHggKiBzaWduO1xuICAgICAgICAgIGNvbnN0IGR5ID0gY3kgKyB0eSAqIHNpZ247XG5cbiAgICAgICAgICAvLyBHbG93IGhhbG9cbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyMDksIDEwMiwgMC4yOCknO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKGR4LCBkeSwgOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgICAgICAvLyBHb2xkIGNvcmUgZG90XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IENPTE9SUy5nb2xkO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKGR4LCBkeSwgNC4zLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAgIC8vIFNwZWN1bGFyIGhpZ2hsaWdodFxuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjdENic7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoZHggLSAxLjIsIGR5IC0gMS4yLCAxLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gTGl2ZSBGb3JtYWwgQ2hhcmdlIFBpbGwgQmFkZ2UgKHBsYWNlZCBvdXR3YXJkIGF3YXkgZnJvbSBpbnRlcmlvciBib25kIGxpbmtzKVxuICAgIGNvbnN0IGZjID0gYXRvbS5mb3JtYWxDaGFyZ2U7XG4gICAgY29uc3QgZmNMYWJlbCA9IGZjID09PSAwID8gJ0ZDIDAnIDogZmMgPiAwID8gYEZDICske2ZjfWAgOiBgRkMgJHtmY31gO1xuICAgIGNvbnN0IHNpZGVEaXIgPSBhdG9tLnNwZWMubnggPCAtMC4xID8gLTEgOiAxO1xuICAgIGNvbnN0IGJhZGdlWCA9IGF0b20ueCArIHNpZGVEaXIgKiAociAqIDAuOTYpO1xuICAgIGNvbnN0IGJhZGdlWSA9IGF0b20ueSAtIHIgKiAwLjk2O1xuICAgIGNvbnN0IGJhZGdlVyA9IDQ2O1xuICAgIGNvbnN0IGJhZGdlSCA9IDE5O1xuXG4gICAgY29uc3QgZmNCZyA9XG4gICAgICBmYyA9PT0gMFxuICAgICAgICA/ICdyZ2JhKDAsIDc0LCA3MiwgMC45MiknXG4gICAgICAgIDogTWF0aC5hYnMoZmMpID09PSAxXG4gICAgICAgICAgPyAncmdiYSg5MiwgNTgsIDgsIDAuOTQpJ1xuICAgICAgICAgIDogJ3JnYmEoMTEwLCAxNiwgMzYsIDAuOTUpJztcbiAgICBjb25zdCBmY0JvcmRlciA9XG4gICAgICBmYyA9PT0gMCA/IENPTE9SUy50ZWFsIDogTWF0aC5hYnMoZmMpID09PSAxID8gQ09MT1JTLndhcm5BbWJlciA6IENPTE9SUy5hbGVydFJlZDtcbiAgICBjb25zdCBmY1RleHRDb2wgPVxuICAgICAgZmMgPT09IDAgPyBDT0xPUlMudGVhbCA6IE1hdGguYWJzKGZjKSA9PT0gMSA/IENPTE9SUy5nb2xkIDogJyNGRjhGQTMnO1xuXG4gICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgYmFkZ2VYIC0gYmFkZ2VXICogMC41LCBiYWRnZVkgLSBiYWRnZUggKiAwLjUsIGJhZGdlVywgYmFkZ2VILCA2KTtcbiAgICBjdHguZmlsbFN0eWxlID0gZmNCZztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGZjQm9yZGVyO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjM7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGZjVGV4dENvbDtcbiAgICBjdHguZm9udCA9ICc3MDAgMTAuNXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGZjTGFiZWwsIGJhZGdlWCwgYmFkZ2VZICsgMC41KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0VmZmVjdHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgLy8gU3BhcmtzICYgcmluZ3NcbiAgZm9yIChjb25zdCBwIG9mIHN0YXRlLnBhcnRpY2xlcykge1xuICAgIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gdDtcbiAgICBpZiAocC5raW5kID09PSAncmluZycpIHtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IHAuc2l6ZSAqICgxICsgKDEgLSB0KSAqIDIuNik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNSAqIHQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUgKiAoMC40ICsgMC42ICogdCksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICAvLyBKYWdnZWQgZWxlY3RyaWMgbGlnaHRuaW5nIGFyY3NcbiAgZm9yIChjb25zdCBhcmMgb2Ygc3RhdGUuYXJjcykge1xuICAgIGlmIChhcmMucG9pbnRzLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgYXJjLmxpZmUgLyBhcmMubWF4TGlmZSk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBhcmMuY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGFyYy5wb2ludHNbMF0ueCwgYXJjLnBvaW50c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IGFyYy5wb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGN0eC5saW5lVG8oYXJjLnBvaW50c1tpXS54LCBhcmMucG9pbnRzW2ldLnkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3U3R5bHVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gIC8vIEZhZGluZyBzdHlsdXMgdHJhaWxcbiAgaWYgKHN0YXRlLnN0eWx1c1RyYWlsLmxlbmd0aCA+IDEpIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc3RhdGUuc3R5bHVzVHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHAwID0gc3RhdGUuc3R5bHVzVHJhaWxbaSAtIDFdO1xuICAgICAgY29uc3QgcDEgPSBzdGF0ZS5zdHlsdXNUcmFpbFtpXTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAxLmFnZSAvIDAuMjUpICogMC40NTtcbiAgICAgIGlmIChhbHBoYSA8PSAwLjAxKSBjb250aW51ZTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDAsIDI0NSwgMjEyLCAke2FscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMiAqICgxIC0gcDEuYWdlIC8gMC4yNSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgICAgY3R4LmxpbmVUbyhwMS54LCBwMS55KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIEx1bWlub3VzIHByZWNpc2lvbiBzdHlsdXMgcmV0aWNsZVxuICBjb25zdCB4ID0gc3RhdGUucG9pbnRlclg7XG4gIGNvbnN0IHkgPSBzdGF0ZS5wb2ludGVyWTtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUuZXJhc2VNb2RlID8gQ09MT1JTLndhcm5BbWJlciA6IENPTE9SUy50ZWFsO1xuICBjdHgubGluZVdpZHRoID0gMS41O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoeCwgeSwgMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSBzdGF0ZS5lcmFzZU1vZGUgPyBDT0xPUlMud2FybkFtYmVyIDogQ09MT1JTLmdvbGQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyh4LCB5LCAyLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd0h1ZChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUsXG4gIG1ldHJpY3M6IEJvYXJkTWV0cmljcyxcbiAgYnV0dG9uczogVWlCdXR0b25SZWN0W10sXG4pOiB2b2lkIHtcbiAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0LCBjb21wYWN0IH0gPSBtZXRyaWNzO1xuICBjb25zdCBwYWQgPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgY29uc3QgYmFySCA9IG1ldHJpY3MudG9wQmFySDtcblxuICAvLyAtLS0gVE9QIEJBUiAtLS1cbiAgLy8gTGVmdCBCbHVlcHJpbnQgUGxhdGUgKHNoaWZ0ZWQgc2xpZ2h0bHkgcmlnaHQgb24gY29tcGFjdCBwaG9uZSB2aWV3cG9ydHMgdG8gY2xlYXIgaG9zdCBQbGF5IG1lbnUpXG4gIGNvbnN0IGxlZnRPZmZzZXQgPSBjb21wYWN0ID8gNTQgOiBwYWQ7XG4gIGNvbnN0IGxlZnRXID0gY29tcGFjdCA/IE1hdGgubWluKDIwMCwgd2lkdGggKiAwLjI4KSA6IDI2NTtcbiAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgbGVmdE9mZnNldCwgcGFkLCBsZWZ0VywgYmFySCAtIDgsIDgpO1xuICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLm5hdnlQbGF0ZTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gQ09MT1JTLmJvcmRlckJsdWVwcmludDtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSBDT0xPUlMudGVhbDtcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExIDogMTJ9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KFxuICAgIGBCTFVFUFJJTlQgJHtTdHJpbmcoc3RhdGUubGV2ZWxJbmRleCArIDEpLnBhZFN0YXJ0KDIsICcwJyl9LyR7U3RyaW5nKHN0YXRlLnRvdGFsTGV2ZWxzKS5wYWRTdGFydCgyLCAnMCcpfWAsXG4gICAgbGVmdE9mZnNldCArIDEyLFxuICAgIHBhZCArIDcsXG4gICk7XG5cbiAgY3R4LmZpbGxTdHlsZSA9IENPTE9SUy50ZXh0UHJpbWFyeTtcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDE1IDogMTl9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gIGN0eC5maWxsVGV4dChgJHtzdGF0ZS5wdXp6bGUuZm9ybXVsYX0gXHUwMEI3ICR7c3RhdGUucHV6emxlLm5hbWV9YCwgbGVmdE9mZnNldCArIDEyLCBwYWQgKyAoY29tcGFjdCA/IDIyIDogMjUpKTtcblxuICAvLyBDZW50ZXIgVmFsZW5jZSBFbGVjdHJvbiBCdWRnZXQgUGxhdGVcbiAgY29uc3QgYnVkZ2V0VyA9IGNvbXBhY3QgPyBNYXRoLm1pbigyMjAsIHdpZHRoICogMC4zMCkgOiAyOTA7XG4gIGNvbnN0IGJ1ZGdldFggPSB3aWR0aCAqIDAuNSAtIGJ1ZGdldFcgKiAwLjU7XG4gIGRyYXdSb3VuZGVkUmVjdChjdHgsIGJ1ZGdldFgsIHBhZCwgYnVkZ2V0VywgYmFySCAtIDgsIDgpO1xuICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLm5hdnlQbGF0ZTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUucmVtYWluaW5nRWxlY3Ryb25zID09PSAwID8gQ09MT1JTLnRlYWwgOiBDT0xPUlMuZ29sZERpbTtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSBDT0xPUlMuZ29sZDtcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExIDogMTJ9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICBjdHguZmlsbFRleHQoXG4gICAgYFZBTEVOQ0UgQlVER0VUOiAke3N0YXRlLnJlbWFpbmluZ0VsZWN0cm9uc30gLyAke3N0YXRlLnB1enpsZS50b3RhbFZhbGVuY2V9IGVcdTIwN0JgLFxuICAgIHdpZHRoICogMC41LFxuICAgIHBhZCArIDcsXG4gICk7XG5cbiAgLy8gVmlzdWFsIGdvbGQgZWxlY3Ryb24gcGlwcyByb3dcbiAgY29uc3QgbWF4UGlwcyA9IE1hdGgubWluKHN0YXRlLnB1enpsZS50b3RhbFZhbGVuY2UsIDI0KTtcbiAgY29uc3QgcGlwU3BhY2luZyA9IE1hdGgubWluKDEwLjUsIChidWRnZXRXIC0gMjgpIC8gTWF0aC5tYXgoMSwgbWF4UGlwcykpO1xuICBjb25zdCBwaXBTdGFydFggPSB3aWR0aCAqIDAuNSAtICgobWF4UGlwcyAtIDEpICogcGlwU3BhY2luZykgKiAwLjU7XG4gIGNvbnN0IHBpcFkgPSBwYWQgKyAoY29tcGFjdCA/IDMxIDogMzgpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG1heFBpcHM7IGkrKykge1xuICAgIGNvbnN0IGZpbGxlZCA9IGkgPCBzdGF0ZS5yZW1haW5pbmdFbGVjdHJvbnM7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGZpbGxlZCA/IENPTE9SUy5nb2xkIDogJ3JnYmEoMTM3LCAxODAsIDIxNiwgMC4yMiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBpcFN0YXJ0WCArIGkgKiBwaXBTcGFjaW5nLCBwaXBZLCBjb21wYWN0ID8gMyA6IDMuNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICAvLyBSaWdodCBUaW1lciAmIFNjb3JlIFBsYXRlIChsZWZ0IG9mIG11dGUgYnV0dG9uKVxuICBjb25zdCBtdXRlQnRuID0gYnV0dG9ucy5maW5kKChiKSA9PiBiLmlkID09PSAnbXV0ZScpO1xuICBjb25zdCByaWdodEVuZCA9IG11dGVCdG4gPyBtdXRlQnRuLnggLSA4IDogd2lkdGggLSBwYWQ7XG4gIGNvbnN0IHJpZ2h0VyA9IGNvbXBhY3QgPyAxNDggOiAxOTY7XG4gIGNvbnN0IHJpZ2h0WCA9IHJpZ2h0RW5kIC0gcmlnaHRXO1xuICBjb25zdCBsb3dUaW1lID0gc3RhdGUuc2hpZnRUaW1lIDw9IDIwO1xuXG4gIGRyYXdSb3VuZGVkUmVjdChjdHgsIHJpZ2h0WCwgcGFkLCByaWdodFcsIGJhckggLSA4LCA4KTtcbiAgY3R4LmZpbGxTdHlsZSA9IENPTE9SUy5uYXZ5UGxhdGU7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9IGxvd1RpbWUgPyBDT0xPUlMuYWxlcnRSZWQgOiBDT0xPUlMuYm9yZGVyQmx1ZXByaW50O1xuICBjdHgubGluZVdpZHRoID0gbG93VGltZSA/IDIgOiAxLjQ7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBUaW1lclxuICBjdHguZmlsbFN0eWxlID0gbG93VGltZSA/IENPTE9SUy5hbGVydFJlZCA6IENPTE9SUy50ZXh0UHJpbWFyeTtcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDE1IDogMTh9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgY3R4LmZpbGxUZXh0KGZvcm1hdFRpbWUoc3RhdGUuc2hpZnRUaW1lKSwgcmlnaHRYICsgMTIsIHBhZCArIChiYXJIIC0gOCkgKiAwLjUpO1xuXG4gIC8vIFNjb3JlXG4gIGN0eC5maWxsU3R5bGUgPSBDT0xPUlMudGVhbDtcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEzIDogMTV9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBjdHguZmlsbFRleHQoYCR7c3RhdGUuc2NvcmV9IFBUYCwgcmlnaHRYICsgcmlnaHRXIC0gMTIsIHBhZCArIChiYXJIIC0gOCkgKiAwLjUpO1xuXG4gIC8vIC0tLSBCT1RUT00gQUNUSU9OIEJBUiAtLS1cbiAgY29uc3QgaW5zcGVjdEJ0biA9IGJ1dHRvbnMuZmluZCgoYikgPT4gYi5pZCA9PT0gJ2luc3BlY3QnKTtcbiAgY29uc3QgaGludEJ0biA9IGJ1dHRvbnMuZmluZCgoYikgPT4gYi5pZCA9PT0gJ2hpbnQnKTtcbiAgY29uc3Qgc3RhdHVzUmlnaHQgPSBoaW50QnRuID8gaGludEJ0bi54IC0gMTAgOiB3aWR0aCAqIDAuNTtcbiAgY29uc3Qgc3RhdHVzVyA9IE1hdGgubWF4KDE0MCwgc3RhdHVzUmlnaHQgLSBwYWQpO1xuICBjb25zdCBzdGF0dXNIID0gNDQ7XG4gIGNvbnN0IHN0YXR1c1kgPSBoZWlnaHQgLSBwYWQgLSBzdGF0dXNIO1xuXG4gIC8vIFN0YXR1cyAvIEZlZWRiYWNrIC8gSGludCBQbGF0ZVxuICBkcmF3Um91bmRlZFJlY3QoY3R4LCBwYWQsIHN0YXR1c1ksIHN0YXR1c1csIHN0YXR1c0gsIDgpO1xuICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLm5hdnlQbGF0ZTtcbiAgY3R4LmZpbGwoKTtcbiAgY29uc3Qgc3RhdHVzQm9yZGVyID1cbiAgICBzdGF0ZS5zdGF0dXNUb25lID09PSAnZXJyb3InXG4gICAgICA/IENPTE9SUy5hbGVydFJlZFxuICAgICAgOiBzdGF0ZS5zdGF0dXNUb25lID09PSAnc3VjY2VzcydcbiAgICAgICAgPyBDT0xPUlMudGVhbFxuICAgICAgICA6IHN0YXRlLnN0YXR1c1RvbmUgPT09ICd3YXJuJ1xuICAgICAgICAgID8gQ09MT1JTLndhcm5BbWJlclxuICAgICAgICAgIDogQ09MT1JTLmJvcmRlckJsdWVwcmludDtcbiAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdHVzQm9yZGVyO1xuICBjdHgubGluZVdpZHRoID0gMS41O1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgY29uc3Qgc3RhdHVzVGV4dCA9IHN0YXRlLnNob3dIaW50ID8gYEhJTlQ6ICR7c3RhdGUucHV6emxlLmhpbnR9YCA6IHN0YXRlLnN0YXR1c01lc3NhZ2U7XG4gIGN0eC5maWxsU3R5bGUgPVxuICAgIHN0YXRlLnN0YXR1c1RvbmUgPT09ICdlcnJvcidcbiAgICAgID8gJyNGRjhGQTMnXG4gICAgICA6IHN0YXRlLnN0YXR1c1RvbmUgPT09ICdzdWNjZXNzJ1xuICAgICAgICA/IENPTE9SUy50ZWFsXG4gICAgICAgIDogc3RhdGUuc2hvd0hpbnRcbiAgICAgICAgICA/IENPTE9SUy5nb2xkXG4gICAgICAgICAgOiBDT0xPUlMuY3lhbkxpZ2h0O1xuICBjdHguZm9udCA9IGA2MDAgJHtjb21wYWN0ID8gMTIgOiAxNH1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gIC8vIFNhZmUgY2xpcCBpbnNpZGUgc3RhdHVzIHBsYXRlXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LnJlY3QocGFkICsgMTAsIHN0YXR1c1ksIHN0YXR1c1cgLSAyMCwgc3RhdHVzSCk7XG4gIGN0eC5jbGlwKCk7XG4gIGN0eC5maWxsVGV4dChzdGF0dXNUZXh0LCBwYWQgKyAxMiwgc3RhdHVzWSArIHN0YXR1c0ggKiAwLjUpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIC8vIFJlbmRlciBpbnRlcmFjdGl2ZSBIVUQgYnV0dG9uc1xuICBmb3IgKGNvbnN0IGJ0biBvZiBidXR0b25zKSB7XG4gICAgY29uc3QgaG92ZXJlZCA9IHN0YXRlLmhvdmVyZWRCdXR0b25JZCA9PT0gYnRuLmlkO1xuICAgIGRyYXdIdWRCdXR0b24oY3R4LCBidG4sIHN0YXRlLCBob3ZlcmVkLCBjb21wYWN0KTtcbiAgfVxuXG4gIC8vIFN1cHByZXNzIHVudXNlZCB3YXJuaW5nXG4gIHZvaWQgaW5zcGVjdEJ0bjtcbn1cblxuZnVuY3Rpb24gZHJhd0h1ZEJ1dHRvbihcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGJ0bjogVWlCdXR0b25SZWN0LFxuICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICBob3ZlcmVkOiBib29sZWFuLFxuICBjb21wYWN0OiBib29sZWFuLFxuKTogdm9pZCB7XG4gIGN0eC5zYXZlKCk7XG4gIGRyYXdSb3VuZGVkUmVjdChjdHgsIGJ0bi54LCBidG4ueSwgYnRuLncsIGJ0bi5oLCA4KTtcblxuICBsZXQgYmcgPSAncmdiYSgxNSwgMzQsIDY0LCAwLjk0KSc7XG4gIGxldCBib3JkZXIgPSBDT0xPUlMuYm9yZGVyQmx1ZXByaW50O1xuICBsZXQgdGV4dENvbCA9IENPTE9SUy50ZXh0UHJpbWFyeTtcbiAgbGV0IGxhYmVsID0gJyc7XG5cbiAgaWYgKGJ0bi5pZCA9PT0gJ2luc3BlY3QnKSB7XG4gICAgYmcgPSBob3ZlcmVkID8gJyMwMEY1RDQnIDogJ3JnYmEoMCwgMjQ1LCAyMTIsIDAuMTgpJztcbiAgICBib3JkZXIgPSBDT0xPUlMudGVhbDtcbiAgICB0ZXh0Q29sID0gaG92ZXJlZCA/ICcjMDYxNTI0JyA6IENPTE9SUy50ZWFsO1xuICAgIGxhYmVsID0gY29tcGFjdCA/ICdJTlNQRUNUJyA6ICdJTlNQRUNUIENJUkNVSVQnO1xuICB9IGVsc2UgaWYgKGJ0bi5pZCA9PT0gJ3B1cmdlJykge1xuICAgIGNvbnN0IGxvdyA9IHN0YXRlLnNoaWZ0VGltZSA8PSAyMDtcbiAgICBiZyA9IGhvdmVyZWQgPyAncmdiYSgyNTUsIDc3LCAxMDksIDAuMjgpJyA6IGxvdyA/ICdyZ2JhKDI1NSwgNzcsIDEwOSwgMC4xOCknIDogYmc7XG4gICAgYm9yZGVyID0gbG93IHx8IGhvdmVyZWQgPyBDT0xPUlMuYWxlcnRSZWQgOiAncmdiYSgyNTUsIDE4MywgMywgMC41NSknO1xuICAgIHRleHRDb2wgPSBsb3cgPyAnI0ZGOEZBMycgOiBDT0xPUlMuZ29sZDtcbiAgICBsYWJlbCA9IGNvbXBhY3QgPyAnUFVSR0UnIDogJ1BVUkdFIEZVU0UnO1xuICB9IGVsc2UgaWYgKGJ0bi5pZCA9PT0gJ2VyYXNlJykge1xuICAgIGJnID0gc3RhdGUuZXJhc2VNb2RlID8gJ3JnYmEoMjU1LCAxODMsIDMsIDAuMjYpJyA6IGhvdmVyZWQgPyAncmdiYSg4NCwgMTc5LCAyNDMsIDAuMjIpJyA6IGJnO1xuICAgIGJvcmRlciA9IHN0YXRlLmVyYXNlTW9kZSA/IENPTE9SUy53YXJuQW1iZXIgOiBDT0xPUlMuYm9yZGVyQmx1ZXByaW50O1xuICAgIHRleHRDb2wgPSBzdGF0ZS5lcmFzZU1vZGUgPyBDT0xPUlMuZ29sZCA6IENPTE9SUy5jeWFuTGlnaHQ7XG4gICAgbGFiZWwgPSBzdGF0ZS5lcmFzZU1vZGUgPyAnRVJBU0UgT04nIDogJ0VSQVNFJztcbiAgfSBlbHNlIGlmIChidG4uaWQgPT09ICdoaW50Jykge1xuICAgIGJnID0gc3RhdGUuc2hvd0hpbnQgPyAncmdiYSgyNTUsIDIwOSwgMTAyLCAwLjIyKScgOiBob3ZlcmVkID8gJ3JnYmEoODQsIDE3OSwgMjQzLCAwLjIyKScgOiBiZztcbiAgICBib3JkZXIgPSBzdGF0ZS5zaG93SGludCA/IENPTE9SUy5nb2xkIDogQ09MT1JTLmJvcmRlckJsdWVwcmludDtcbiAgICB0ZXh0Q29sID0gc3RhdGUuc2hvd0hpbnQgPyBDT0xPUlMuZ29sZCA6IENPTE9SUy5jeWFuTGlnaHQ7XG4gICAgbGFiZWwgPSAnSElOVCc7XG4gIH0gZWxzZSBpZiAoYnRuLmlkID09PSAnbXV0ZScpIHtcbiAgICBiZyA9IGhvdmVyZWQgPyAncmdiYSg4NCwgMTc5LCAyNDMsIDAuMjQpJyA6IENPTE9SUy5uYXZ5UGxhdGU7XG4gICAgYm9yZGVyID0gc3RhdGUubXV0ZWQgPyBDT0xPUlMuYWxlcnRSZWQgOiBDT0xPUlMuYm9yZGVyQmx1ZXByaW50O1xuICAgIHRleHRDb2wgPSBzdGF0ZS5tdXRlZCA/ICcjRkY4RkEzJyA6IENPTE9SUy50ZWFsO1xuICAgIGxhYmVsID0gc3RhdGUubXV0ZWQgPyAnT0ZGJyA6ICdTRlgnO1xuICB9XG5cbiAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBib3JkZXI7XG4gIGN0eC5saW5lV2lkdGggPSBidG4uaWQgPT09ICdpbnNwZWN0JyA/IDIgOiAxLjU7XG4gIGN0eC5zdHJva2UoKTtcblxuICBjdHguZmlsbFN0eWxlID0gdGV4dENvbDtcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEyIDogMTMuNX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gIGN0eC5maWxsVGV4dChsYWJlbCwgYnRuLnggKyBidG4udyAqIDAuNSwgYnRuLnkgKyBidG4uaCAqIDAuNSArIDAuNSk7XG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdUaXRsZU92ZXJsYXkoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICBtZXRyaWNzOiBCb2FyZE1ldHJpY3MsXG4gIGJ1dHRvbnM6IFVpQnV0dG9uUmVjdFtdLFxuKTogdm9pZCB7XG4gIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgY29tcGFjdCB9ID0gbWV0cmljcztcbiAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3aWR0aCAtIDMyLCBjb21wYWN0ID8gNDgwIDogNTgwKTtcbiAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gTWF0aC5taW4oaGVpZ2h0IC0gMzIsIDMxMCkgOiAzOTA7XG4gIGNvbnN0IGNhcmRYID0gKHdpZHRoIC0gY2FyZFcpICogMC41O1xuICBjb25zdCBjYXJkWSA9IChoZWlnaHQgLSBjYXJkSCkgKiAwLjU7XG5cbiAgY3R4LnNhdmUoKTtcbiAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDgsIDE5LCAzOCwgMC45MiknO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBDT0xPUlMudGVhbDtcbiAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBUZWNobmljYWwgY29ybmVyIHRpY2tzXG4gIGNvbnN0IHRpY2sgPSAxMjtcbiAgY3R4LnN0cm9rZVN0eWxlID0gQ09MT1JTLmdvbGQ7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oY2FyZFggKyAxMCwgY2FyZFkgKyAxMCArIHRpY2spO1xuICBjdHgubGluZVRvKGNhcmRYICsgMTAsIGNhcmRZICsgMTApO1xuICBjdHgubGluZVRvKGNhcmRYICsgMTAgKyB0aWNrLCBjYXJkWSArIDEwKTtcbiAgY3R4Lm1vdmVUbyhjYXJkWCArIGNhcmRXIC0gMTAgLSB0aWNrLCBjYXJkWSArIDEwKTtcbiAgY3R4LmxpbmVUbyhjYXJkWCArIGNhcmRXIC0gMTAsIGNhcmRZICsgMTApO1xuICBjdHgubGluZVRvKGNhcmRYICsgY2FyZFcgLSAxMCwgY2FyZFkgKyAxMCArIHRpY2spO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gRXllYnJvdyBiYWRnZVxuICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLmdvbGQ7XG4gIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgY3R4LmZpbGxUZXh0KCdIUyBDSEVNSVNUUlkgXHUwMEI3IExFV0lTIFNUUlVDVFVSRVMgJiBGT1JNQUwgQ0hBUkdFJywgd2lkdGggKiAwLjUsIGNhcmRZICsgKGNvbXBhY3QgPyAyMCA6IDMwKSk7XG5cbiAgLy8gTWFpbiBUaXRsZVxuICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLnRleHRQcmltYXJ5O1xuICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMzAgOiA0NH1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgY3R4LmZpbGxUZXh0KCdMRVdJUyBET1QgQ0lSQ1VJVCcsIHdpZHRoICogMC41LCBjYXJkWSArIChjb21wYWN0ID8gNDIgOiA1NikpO1xuXG4gIC8vIFN1YnRpdGxlXG4gIGN0eC5maWxsU3R5bGUgPSBDT0xPUlMuY3lhbkxpZ2h0O1xuICBjdHguZm9udCA9IGA0MDAgJHtjb21wYWN0ID8gMTMgOiAxNn1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgY3R4LmZpbGxUZXh0KFxuICAgICdXaXJlIHZhbGVuY2UgZWxlY3Ryb25zIGludG8gc3RhYmxlIG9jdGV0cyBhbmQgbWluaW1hbCBmb3JtYWwgY2hhcmdlcy4nLFxuICAgIHdpZHRoICogMC41LFxuICAgIGNhcmRZICsgKGNvbXBhY3QgPyA4MiA6IDExNCksXG4gICk7XG5cbiAgLy8gMyBjb25jaXNlIGxlZ2VuZCBjaGlwc1xuICBjb25zdCBjaGlwWSA9IGNhcmRZICsgKGNvbXBhY3QgPyAxMTggOiAxNjQpO1xuICBjb25zdCBjaGlwSCA9IGNvbXBhY3QgPyA2NCA6IDg0O1xuICBjb25zdCBjaGlwR2FwID0gY29tcGFjdCA/IDggOiAxNDtcbiAgY29uc3QgY2hpcFcgPSAoY2FyZFcgLSA0NCAtIGNoaXBHYXAgKiAyKSAvIDM7XG4gIGNvbnN0IGl0ZW1zID0gW1xuICAgIHsgdGl0bGU6ICdCT05EUycsIGRlc2M6ICdUYXAvZHJhZyBsaW5rXFxuMSAvIDIgLyAzIG9yZGVyJywgY29sb3I6IENPTE9SUy50ZWFsIH0sXG4gICAgeyB0aXRsZTogJ0xPTkUgUEFJUlMnLCBkZXNjOiAnVGFwIGF0b20gbm9kZVxcbisyIGdvbGQgZVx1MjA3QicsIGNvbG9yOiBDT0xPUlMuZ29sZCB9LFxuICAgIHsgdGl0bGU6ICdJTlNQRUNUJywgZGVzYzogJ1NhdGlzZnkgb2N0ZXRzXFxuTWluaW1pemUgfEZDfCcsIGNvbG9yOiAnIzVBQzhGQScgfSxcbiAgXTtcblxuICBpdGVtcy5mb3JFYWNoKChpdGVtLCBpZHgpID0+IHtcbiAgICBjb25zdCBjeCA9IGNhcmRYICsgMjIgKyBpZHggKiAoY2hpcFcgKyBjaGlwR2FwKTtcbiAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCBjeCwgY2hpcFksIGNoaXBXLCBjaGlwSCwgOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAzNSwgNjYsIDAuODUpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDg0LCAxNzksIDI0MywgMC4zMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGl0ZW0uY29sb3I7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEyIDogMTR9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFRleHQoaXRlbS50aXRsZSwgY3ggKyBjaGlwVyAqIDAuNSwgY2hpcFkgKyAoY29tcGFjdCA/IDkgOiAxNCkpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IENPTE9SUy50ZXh0TXV0ZWQ7XG4gICAgY3R4LmZvbnQgPSBgNDAwICR7Y29tcGFjdCA/IDExIDogMTN9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY29uc3QgbGluZXMgPSBpdGVtLmRlc2Muc3BsaXQoJ1xcbicpO1xuICAgIGxpbmVzLmZvckVhY2goKGxuLCBsaSkgPT4ge1xuICAgICAgY3R4LmZpbGxUZXh0KGxuLCBjeCArIGNoaXBXICogMC41LCBjaGlwWSArIChjb21wYWN0ID8gMjggOiAzOCkgKyBsaSAqIChjb21wYWN0ID8gMTQgOiAxOCkpO1xuICAgIH0pO1xuICB9KTtcblxuICAvLyBCZXN0IHNjb3JlIGxpbmUgaWYgcGxheWVkIGJlZm9yZVxuICBpZiAoc3RhdGUuYmVzdFNjb3JlID4gMCkge1xuICAgIGN0eC5maWxsU3R5bGUgPSBDT0xPUlMudGV4dE11dGVkO1xuICAgIGN0eC5mb250ID0gYDcwMCAxMnB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgIGN0eC5maWxsVGV4dChgQkVTVCBTSElGVDogJHtzdGF0ZS5iZXN0U2NvcmV9IFBUYCwgd2lkdGggKiAwLjUsIGNoaXBZICsgY2hpcEggKyAoY29tcGFjdCA/IDEwIDogMTYpKTtcbiAgfVxuXG4gIC8vIFN0YXJ0IGJ1dHRvblxuICBjb25zdCBzdGFydEJ0biA9IGJ1dHRvbnMuZmluZCgoYikgPT4gYi5pZCA9PT0gJ3N0YXJ0Jyk7XG4gIGlmIChzdGFydEJ0bikge1xuICAgIGNvbnN0IGhvdmVyZWQgPSBzdGF0ZS5ob3ZlcmVkQnV0dG9uSWQgPT09ICdzdGFydCc7XG4gICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgc3RhcnRCdG4ueCwgc3RhcnRCdG4ueSwgc3RhcnRCdG4udywgc3RhcnRCdG4uaCwgMTApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBob3ZlcmVkID8gJyMyOUZGRTMnIDogQ09MT1JTLnRlYWw7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA2MTUyNCc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDE3IDogMjB9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoJ1NUQVJUIFNISUZUJywgc3RhcnRCdG4ueCArIHN0YXJ0QnRuLncgKiAwLjUsIHN0YXJ0QnRuLnkgKyBzdGFydEJ0bi5oICogMC41ICsgMSk7XG4gIH1cblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3R2FtZU92ZXJPdmVybGF5KFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSxcbiAgbWV0cmljczogQm9hcmRNZXRyaWNzLFxuICBidXR0b25zOiBVaUJ1dHRvblJlY3RbXSxcbik6IHZvaWQge1xuICBjb25zdCB7IHdpZHRoLCBoZWlnaHQsIGNvbXBhY3QgfSA9IG1ldHJpY3M7XG4gIGNvbnN0IGFsbENsZWFyZWQgPSBzdGF0ZS5jb21wbGV0ZWRDb3VudCA+PSBzdGF0ZS50b3RhbExldmVscztcbiAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3aWR0aCAtIDMyLCBjb21wYWN0ID8gNDUwIDogNTIwKTtcbiAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gTWF0aC5taW4oaGVpZ2h0IC0gMzIsIDMxMCkgOiAzNzA7XG4gIGNvbnN0IGNhcmRYID0gKHdpZHRoIC0gY2FyZFcpICogMC41O1xuICBjb25zdCBjYXJkWSA9IChoZWlnaHQgLSBjYXJkSCkgKiAwLjU7XG5cbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDEwLCAyMCwgMC42NSknO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG5cbiAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDgsIDE5LCAzOCwgMC45NiknO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBhbGxDbGVhcmVkID8gQ09MT1JTLnRlYWwgOiBDT0xPUlMud2FybkFtYmVyO1xuICBjdHgubGluZVdpZHRoID0gMjtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSBhbGxDbGVhcmVkID8gQ09MT1JTLnRlYWwgOiBDT0xPUlMuZ29sZDtcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEyIDogMTR9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICBjdHguZmlsbFRleHQoYWxsQ2xlYXJlZCA/ICdBTEwgQkxVRVBSSU5UUyBTVEFCSUxJWkVEJyA6ICdTSElGVCBGVVNFIEJMT1dOJywgd2lkdGggKiAwLjUsIGNhcmRZICsgMjQpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSBDT0xPUlMudGV4dFByaW1hcnk7XG4gIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAyOCA6IDM4fXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICBjdHguZmlsbFRleHQoYWxsQ2xlYXJlZCA/ICdTSElGVCBDT01QTEVURScgOiAnU0hJRlQgVElNRU9VVCcsIHdpZHRoICogMC41LCBjYXJkWSArIDQ4KTtcblxuICAvLyBTdGF0cyBncmlkICgyeDIpXG4gIGNvbnN0IHN0YXRzID0gW1xuICAgIHsgbGFiZWw6ICdTVEFCSUxJWkVEJywgdmFsOiBgJHtzdGF0ZS5jb21wbGV0ZWRDb3VudH0gLyAke3N0YXRlLnRvdGFsTGV2ZWxzfWAgfSxcbiAgICB7IGxhYmVsOiAnRklOQUwgU0NPUkUnLCB2YWw6IGAke3N0YXRlLnNjb3JlfSBQVGAgfSxcbiAgICB7IGxhYmVsOiAnQ0lSQ1VJVCBaQVBTJywgdmFsOiBgJHtzdGF0ZS56YXBzfWAgfSxcbiAgICB7IGxhYmVsOiAnQkVTVCBTQ09SRScsIHZhbDogYCR7TWF0aC5tYXgoc3RhdGUuc2NvcmUsIHN0YXRlLmJlc3RTY29yZSl9IFBUYCB9LFxuICBdO1xuXG4gIGNvbnN0IGdyaWRZID0gY2FyZFkgKyAoY29tcGFjdCA/IDEwMiA6IDEyNCk7XG4gIGNvbnN0IGNlbGxXID0gKGNhcmRXIC0gNTYpICogMC41O1xuICBjb25zdCBjZWxsSCA9IGNvbXBhY3QgPyA1NCA6IDY2O1xuICBjb25zdCBnYXAgPSAxMjtcblxuICBzdGF0cy5mb3JFYWNoKChzdCwgaWR4KSA9PiB7XG4gICAgY29uc3QgY29sID0gaWR4ICUgMjtcbiAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGlkeCAvIDIpO1xuICAgIGNvbnN0IHN4ID0gY2FyZFggKyAyMiArIGNvbCAqIChjZWxsVyArIGdhcCk7XG4gICAgY29uc3Qgc3kgPSBncmlkWSArIHJvdyAqIChjZWxsSCArIGdhcCk7XG5cbiAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCBzeCwgc3ksIGNlbGxXLCBjZWxsSCwgOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAzNSwgNjYsIDAuODUpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDg0LCAxNzksIDI0MywgMC4zKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLnRleHRNdXRlZDtcbiAgICBjdHguZm9udCA9IGA3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dChzdC5sYWJlbCwgc3ggKyBjZWxsVyAqIDAuNSwgc3kgKyAxMCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLmdvbGQ7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDE3IDogMjF9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxUZXh0KHN0LnZhbCwgc3ggKyBjZWxsVyAqIDAuNSwgc3kgKyAoY29tcGFjdCA/IDI2IDogMzEpKTtcbiAgfSk7XG5cbiAgY29uc3QgcmVzdGFydEJ0biA9IGJ1dHRvbnMuZmluZCgoYikgPT4gYi5pZCA9PT0gJ3Jlc3RhcnQnKTtcbiAgaWYgKHJlc3RhcnRCdG4pIHtcbiAgICBjb25zdCBob3ZlcmVkID0gc3RhdGUuaG92ZXJlZEJ1dHRvbklkID09PSAncmVzdGFydCc7XG4gICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgcmVzdGFydEJ0bi54LCByZXN0YXJ0QnRuLnksIHJlc3RhcnRCdG4udywgcmVzdGFydEJ0bi5oLCAxMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhvdmVyZWQgPyAnIzI5RkZFMycgOiBDT0xPUlMudGVhbDtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDYxNTI0JztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTYgOiAxOX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCgnTkVXIFNISUZUJywgcmVzdGFydEJ0bi54ICsgcmVzdGFydEJ0bi53ICogMC41LCByZXN0YXJ0QnRuLnkgKyByZXN0YXJ0QnRuLmggKiAwLjUgKyAxKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRQcm9ncmVzcywgc2F2ZVByb2dyZXNzLCB2aWJyYXRlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBjb21wdXRlVXNlZEVsZWN0cm9ucywgaW5zcGVjdFN0cnVjdHVyZSwgUFVaWkxFUywgcmVjYWxjQ2hlbWlzdHJ5IH0gZnJvbSAnLi9wdXp6bGVzJztcbmltcG9ydCB7XG4gIEJvYXJkTWV0cmljcyxcbiAgY29tcHV0ZUJvYXJkTWV0cmljcyxcbiAgY29tcHV0ZVVpQnV0dG9ucyxcbiAgbGF5b3V0QXRvbXMsXG4gIHJlbmRlckdhbWUsXG4gIFVpQnV0dG9uUmVjdCxcbn0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQge1xuICBHYW1lSGFuZGxlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgSW5zcGVjdGlvblJlc3VsdCxcbiAgTGlnaHRuaW5nQXJjLFxuICBSdW50aW1lQXRvbSxcbiAgUnVudGltZUJvbmQsXG4gIFNhdGVsbGl0ZU5vZGUsXG4gIFNjcmVlblN0YXRlLFxuICBTcGFya1BhcnRpY2xlLFxuICBTdHlsdXNUcmFpbFBvaW50LFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgSU5JVElBTF9TSElGVF9USU1FID0gMTgwOyAvLyAzOjAwIHNoaWZ0XG5jb25zdCBaQVBfVElNRV9QRU5BTFRZID0gMTA7XG5cbmV4cG9ydCBjbGFzcyBMZXdpc0RvdENpcmN1aXRHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZEVuZ2luZTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RDbGVhcmVkID0gMDtcbiAgcHJpdmF0ZSB6YXBzID0gMDtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRDb3VudCA9IDA7XG4gIHByaXZhdGUgc2hpZnRUaW1lID0gSU5JVElBTF9TSElGVF9USU1FO1xuXG4gIHByaXZhdGUgYXRvbXM6IFJ1bnRpbWVBdG9tW10gPSBbXTtcbiAgcHJpdmF0ZSBib25kczogUnVudGltZUJvbmRbXSA9IFtdO1xuICBwcml2YXRlIHNhdGVsbGl0ZXM6IFNhdGVsbGl0ZU5vZGVbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgYXJjczogTGlnaHRuaW5nQXJjW10gPSBbXTtcbiAgcHJpdmF0ZSBzdHlsdXNUcmFpbDogU3R5bHVzVHJhaWxQb2ludFtdID0gW107XG5cbiAgcHJpdmF0ZSBtZXRyaWNzOiBCb2FyZE1ldHJpY3M7XG4gIHByaXZhdGUgYnV0dG9uczogVWlCdXR0b25SZWN0W10gPSBbXTtcblxuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcblxuICBwcml2YXRlIHBvaW50ZXJYID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IDA7XG4gIHByaXZhdGUgcG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuICBwcml2YXRlIGhvdmVyZWRBdG9tSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWRCb25kSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWRCdXR0b25JZDogVWlCdXR0b25SZWN0WydpZCddIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ0Zyb21BdG9tSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBvaW50ZXJEb3duWCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlckRvd25ZID0gMDtcblxuICBwcml2YXRlIGVyYXNlTW9kZSA9IGZhbHNlO1xuICBwcml2YXRlIHNob3dIaW50ID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhdHVzTWVzc2FnZSA9ICdUYXAgYXRvbXMgZm9yIGxvbmUgcGFpcnMgXHUwMEI3IFRhcCBvciBkcmFnIGxpbmtzIGZvciBib25kcyc7XG4gIHByaXZhdGUgc3RhdHVzVG9uZTogJ25ldXRyYWwnIHwgJ2Vycm9yJyB8ICdzdWNjZXNzJyB8ICd3YXJuJyA9ICduZXV0cmFsJztcblxuICBwcml2YXRlIHNoYWtlVGltZSA9IDA7XG4gIHByaXZhdGUgc2hha2VNYWduaXR1ZGUgPSAwO1xuICBwcml2YXRlIGNoYWluVGltZXIgPSAwO1xuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGJvdW5kUmVzaXplOiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kS2V5RG93bjogKGU6IEtleWJvYXJkRXZlbnQpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRQb2ludGVyRG93bjogKGU6IFBvaW50ZXJFdmVudCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZFBvaW50ZXJNb3ZlOiAoZTogUG9pbnRlckV2ZW50KSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kUG9pbnRlclVwOiAoZTogUG9pbnRlckV2ZW50KSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kQ29udGV4dE1lbnU6IChlOiBNb3VzZUV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLnNvdW5kID0gbmV3IFNvdW5kRW5naW5lKGZhbHNlKTtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy5tZXRyaWNzID0gY29tcHV0ZUJvYXJkTWV0cmljcyh3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLCB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwKTtcblxuICAgIC8vIExvYWQgZ2VuZXJhdGVkIGJsdWVwcmludCBkcmFmdGluZyBzdXJmYWNlXG4gICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgaW1nLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvYmx1ZXByaW50X2JnLnBuZyc7XG4gICAgdGhpcy5iZ0ltYWdlID0gaW1nO1xuXG4gICAgLy8gQmluZCBsaXN0ZW5lcnNcbiAgICB0aGlzLmJvdW5kUmVzaXplID0gKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLmJvdW5kS2V5RG93biA9IChlKSA9PiB0aGlzLmhhbmRsZUtleURvd24oZSk7XG4gICAgdGhpcy5ib3VuZFBvaW50ZXJEb3duID0gKGUpID0+IHRoaXMuaGFuZGxlUG9pbnRlckRvd24oZSk7XG4gICAgdGhpcy5ib3VuZFBvaW50ZXJNb3ZlID0gKGUpID0+IHRoaXMuaGFuZGxlUG9pbnRlck1vdmUoZSk7XG4gICAgdGhpcy5ib3VuZFBvaW50ZXJVcCA9IChlKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJVcChlKTtcbiAgICB0aGlzLmJvdW5kQ29udGV4dE1lbnUgPSAoZSkgPT4gdGhpcy5oYW5kbGVDb250ZXh0TWVudShlKTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMuYm91bmRLZXlEb3duKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHRoaXMuYm91bmRQb2ludGVyRG93bik7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5ib3VuZFBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5ib3VuZFBvaW50ZXJVcCk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignY29udGV4dG1lbnUnLCB0aGlzLmJvdW5kQ29udGV4dE1lbnUpO1xuXG4gICAgdGhpcy5sb2FkTGV2ZWwoMCk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgc3RhcnR1cFxuICAgIGxvYWRQcm9ncmVzcygpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHNhdmVkLmJlc3RTY29yZTtcbiAgICAgIHRoaXMuYmVzdENsZWFyZWQgPSBzYXZlZC5iZXN0Q2xlYXJlZDtcbiAgICAgIHRoaXMuc291bmQuc2V0TXV0ZWQoc2F2ZWQubXV0ZWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IGxvb3AgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwKSk7XG4gICAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBub3c7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmJvdW5kS2V5RG93bik7XG4gICAgdGhpcy5jYW52YXMucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB0aGlzLmJvdW5kUG9pbnRlckRvd24pO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIHRoaXMuYm91bmRQb2ludGVyTW92ZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHRoaXMuYm91bmRQb2ludGVyVXApO1xuICAgIHRoaXMuY2FudmFzLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NvbnRleHRtZW51JywgdGhpcy5ib3VuZENvbnRleHRNZW51KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5sYXN0VGltZXN0YW1wID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRTaGlmdDogKCkgPT4gdGhpcy5zdGFydFNoaWZ0KCksXG4gICAgICBpbnNwZWN0Q2lyY3VpdDogKCkgPT4gdGhpcy5pbnNwZWN0Q2lyY3VpdCgpLFxuICAgICAgcHVyZ2VGdXNlOiAoKSA9PiB0aGlzLnB1cmdlRnVzZSgpLFxuICAgICAgc29sdmVDdXJyZW50Rm9yVGVzdDogKCkgPT4gdGhpcy5zb2x2ZUN1cnJlbnRGb3JUZXN0KCksXG4gICAgfTtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHB1enpsZSA9IFBVWlpMRVNbdGhpcy5sZXZlbEluZGV4XSA/PyBQVVpaTEVTWzBdO1xuICAgIGNvbnN0IHVzZWQgPSBjb21wdXRlVXNlZEVsZWN0cm9ucyh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgICBjb25zdCBzdGFiaWxpemVkID0gdGhpcy5hdG9tcy5maWx0ZXIoKGEpID0+IGEub2N0ZXRTdGF0ZSA9PT0gJ3NhdGlzZmllZCcpLmxlbmd0aDtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbiA9PT0gJ2xldmVsX2NsZWFyJyA/ICdwbGF5aW5nJyA6IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMuc2hpZnRUaW1lIC8gMzApKSxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIHRvdGFsTGV2ZWxzOiBQVVpaTEVTLmxlbmd0aCxcbiAgICAgIGZvcm11bGE6IHB1enpsZS5mb3JtdWxhLFxuICAgICAgcmVtYWluaW5nRWxlY3Ryb25zOiBwdXp6bGUudG90YWxWYWxlbmNlIC0gdXNlZCxcbiAgICAgIHRvdGFsVmFsZW5jZTogcHV6emxlLnRvdGFsVmFsZW5jZSxcbiAgICAgIHNoaWZ0VGltZTogTnVtYmVyKHRoaXMuc2hpZnRUaW1lLnRvRml4ZWQoMikpLFxuICAgICAgemFwczogdGhpcy56YXBzLFxuICAgICAgY29tcGxldGVkQ291bnQ6IHRoaXMuY29tcGxldGVkQ291bnQsXG4gICAgICBlcmFzZU1vZGU6IHRoaXMuZXJhc2VNb2RlLFxuICAgICAgbXV0ZWQ6IHRoaXMuc291bmQuaXNNdXRlZCgpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wb2ludGVyWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5wb2ludGVyWSksXG4gICAgICAgIGF0b21zU3RhYmlsaXplZDogc3RhYmlsaXplZCxcbiAgICAgICAgdG90YWxBdG9tczogdGhpcy5hdG9tcy5sZW5ndGgsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMjQwLCB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwKTtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcblxuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh3ICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKGggKiBkcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG5cbiAgICB0aGlzLm1ldHJpY3MgPSBjb21wdXRlQm9hcmRNZXRyaWNzKHcsIGgpO1xuICAgIGxheW91dEF0b21zKHRoaXMuYXRvbXMsIHRoaXMubWV0cmljcyk7XG4gICAgdGhpcy5idXR0b25zID0gY29tcHV0ZVVpQnV0dG9ucyh0aGlzLnNjcmVlbiwgdGhpcy5tZXRyaWNzKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFBVWlpMRVMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBwdXp6bGUgPSBQVVpaTEVTW3RoaXMubGV2ZWxJbmRleF07XG5cbiAgICB0aGlzLmF0b21zID0gcHV6emxlLmF0b21zLm1hcCgoc3BlYywgaWR4KSA9PiAoe1xuICAgICAgc3BlYyxcbiAgICAgIGxvbmVQYWlyczogMCxcbiAgICAgIHg6IDAsXG4gICAgICB5OiAwLFxuICAgICAgcmFkaXVzOiAzNCxcbiAgICAgIGVsZWN0cm9uczogMCxcbiAgICAgIGZvcm1hbENoYXJnZTogc3BlYy52YWxlbmNlLFxuICAgICAgb2N0ZXRTdGF0ZTogJ2luY29tcGxldGUnLFxuICAgICAgcHVsc2VQaGFzZTogaWR4ICogMS4xLFxuICAgICAgemFwRmxhc2g6IDAsXG4gICAgICBzbmFwR2xvdzogMCxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmJvbmRzID0gcHV6emxlLmJvbmRzLm1hcCgoc3BlYykgPT4gKHtcbiAgICAgIHNwZWMsXG4gICAgICBvcmRlcjogMCxcbiAgICAgIHphcEZsYXNoOiAwLFxuICAgICAgc25hcEdsb3c6IDAsXG4gICAgICBob3ZlckFtb3VudDogMCxcbiAgICB9KSk7XG5cbiAgICAvLyBDcmVhdGUgNiBhbWJpZW50IHBlcmltZXRlciBzYXRlbGxpdGUgbm9kZXMgb24gbGVmdC9yaWdodCBmbGFua3MgY2xlYXIgb2YgSFVEIGJhcnNcbiAgICBjb25zdCBzYXRBbmdsZXMgPSBbLTAuNDYsIDAsIDAuNDYsIE1hdGguUEkgLSAwLjQ2LCBNYXRoLlBJLCBNYXRoLlBJICsgMC40Nl07XG4gICAgdGhpcy5zYXRlbGxpdGVzID0gc2F0QW5nbGVzLm1hcCgoYW5nKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXROeCA9IE1hdGguY29zKGFuZykgKiAwLjk2O1xuICAgICAgY29uc3QgdGFyZ2V0TnkgPSBNYXRoLnNpbihhbmcpICogMC44NDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG54OiB0YXJnZXROeCAqIDEuMTgsXG4gICAgICAgIG55OiB0YXJnZXROeSAqIDEuMTgsXG4gICAgICAgIHRhcmdldE54LFxuICAgICAgICB0YXJnZXROeSxcbiAgICAgICAgc25hcHBlZDogMCxcbiAgICAgICAgcmFkaXVzOiA3LFxuICAgICAgICB0cmFjZUFuZ2xlOiBhbmcsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgcmVjYWxjQ2hlbWlzdHJ5KHRoaXMuYXRvbXMsIHRoaXMuYm9uZHMpO1xuICAgIGxheW91dEF0b21zKHRoaXMuYXRvbXMsIHRoaXMubWV0cmljcyk7XG5cbiAgICB0aGlzLnNob3dIaW50ID0gZmFsc2U7XG4gICAgdGhpcy5lcmFzZU1vZGUgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXR1c1RvbmUgPSAnbmV1dHJhbCc7XG4gICAgdGhpcy5zdGF0dXNNZXNzYWdlID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgID8gJ1RhcCBsaW5rcyBmb3IgYm9uZHMgXHUwMEI3IFRhcCBhdG9tcyBmb3IgbG9uZSBwYWlycydcbiAgICAgIDogJ0NsaWNrL2RyYWcgbGlua3MgZm9yIGJvbmRzIFx1MDBCNyBDbGljayBhdG9tcyBmb3IgbG9uZSBwYWlycyBcdTAwQjcgUmlnaHQtY2xpY2sgcmVtb3Zlcyc7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnphcHMgPSAwO1xuICAgIHRoaXMuY29tcGxldGVkQ291bnQgPSAwO1xuICAgIHRoaXMuc2hpZnRUaW1lID0gSU5JVElBTF9TSElGVF9USU1FO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5hcmNzID0gW107XG4gICAgdGhpcy5jaGFpblRpbWVyID0gMDtcbiAgICB0aGlzLmxvYWRMZXZlbCgwKTtcbiAgICB0aGlzLmJ1dHRvbnMgPSBjb21wdXRlVWlCdXR0b25zKHRoaXMuc2NyZWVuLCB0aGlzLm1ldHJpY3MpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRSZW1haW5pbmdFbGVjdHJvbnMoKTogbnVtYmVyIHtcbiAgICBjb25zdCBwdXp6bGUgPSBQVVpaTEVTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgcmV0dXJuIHB1enpsZS50b3RhbFZhbGVuY2UgLSBjb21wdXRlVXNlZEVsZWN0cm9ucyh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgfVxuXG4gIHByaXZhdGUgbW9kaWZ5Qm9uZChib25kOiBSdW50aW1lQm9uZCwgZGVjcmVtZW50OiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuXG4gICAgaWYgKGRlY3JlbWVudCkge1xuICAgICAgaWYgKGJvbmQub3JkZXIgPiAwKSB7XG4gICAgICAgIGJvbmQub3JkZXIgPSAoYm9uZC5vcmRlciAtIDEpIGFzIDAgfCAxIHwgMiB8IDM7XG4gICAgICAgIHJlY2FsY0NoZW1pc3RyeSh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Qm9uZFNuYXAoYm9uZC5vcmRlcik7XG4gICAgICAgIHRoaXMuc3Bhd25Cb25kU3BhcmtzKGJvbmQsICcjRkZEMTY2JywgNik7XG4gICAgICAgIHZpYnJhdGUoMTApO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMuZ2V0UmVtYWluaW5nRWxlY3Ryb25zKCk7XG4gICAgaWYgKGJvbmQub3JkZXIgPCAzICYmIHJlbWFpbmluZyA+PSAyKSB7XG4gICAgICBib25kLm9yZGVyID0gKGJvbmQub3JkZXIgKyAxKSBhcyAwIHwgMSB8IDIgfCAzO1xuICAgICAgYm9uZC5zbmFwR2xvdyA9IDAuODtcbiAgICAgIHJlY2FsY0NoZW1pc3RyeSh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgICAgIHRoaXMuc291bmQucGxheUJvbmRTbmFwKGJvbmQub3JkZXIpO1xuICAgICAgdGhpcy5zcGF3bkJvbmRTcGFya3MoYm9uZCwgJyMwMEY1RDQnLCA4KTtcbiAgICAgIHZpYnJhdGUoMTIpO1xuICAgIH0gZWxzZSBpZiAoYm9uZC5vcmRlciA+IDApIHtcbiAgICAgIC8vIEN5Y2xlIGJhY2sgdG8gMCB0byByZWZ1bmQgZWxlY3Ryb25zXG4gICAgICBib25kLm9yZGVyID0gMDtcbiAgICAgIHJlY2FsY0NoZW1pc3RyeSh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgICAgIHRoaXMuc291bmQucGxheUJvbmRTbmFwKDApO1xuICAgICAgdGhpcy5zcGF3bkJvbmRTcGFya3MoYm9uZCwgJyNGRkQxNjYnLCA2KTtcbiAgICAgIHZpYnJhdGUoOCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc291bmQucGxheUJ1ZGdldEVtcHR5KCk7XG4gICAgICB0aGlzLnNldFN0YXR1cygnTk8gRUxFQ1RST05TIExFRlQ6IFJlbW92ZSBhIGJvbmQgb3IgbG9uZSBwYWlyIHRvIHJlYWxsb2NhdGUnLCAnd2FybicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbW9kaWZ5QXRvbUxvbmVQYWlycyhhdG9tOiBSdW50aW1lQXRvbSwgZGVjcmVtZW50OiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuXG4gICAgY29uc3QgbWF4UGFpcnMgPSBhdG9tLnNwZWMuc3ltYm9sID09PSAnSCcgPyAxIDogNDtcbiAgICBpZiAoZGVjcmVtZW50KSB7XG4gICAgICBpZiAoYXRvbS5sb25lUGFpcnMgPiAwKSB7XG4gICAgICAgIGF0b20ubG9uZVBhaXJzIC09IDE7XG4gICAgICAgIHJlY2FsY0NoZW1pc3RyeSh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5RWxlY3Ryb25UaWNrKGZhbHNlLCBhdG9tLmxvbmVQYWlycyk7XG4gICAgICAgIHRoaXMuc3Bhd25SYWRpYWxTcGFya3MoYXRvbS54LCBhdG9tLnksICcjRkZEMTY2JywgNSk7XG4gICAgICAgIHZpYnJhdGUoOCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgcmVtYWluaW5nID0gdGhpcy5nZXRSZW1haW5pbmdFbGVjdHJvbnMoKTtcbiAgICBpZiAoYXRvbS5sb25lUGFpcnMgPCBtYXhQYWlycyAmJiByZW1haW5pbmcgPj0gMikge1xuICAgICAgYXRvbS5sb25lUGFpcnMgKz0gMTtcbiAgICAgIHJlY2FsY0NoZW1pc3RyeSh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgICAgIHRoaXMuc291bmQucGxheUVsZWN0cm9uVGljayh0cnVlLCBhdG9tLmxvbmVQYWlycyk7XG4gICAgICB0aGlzLnNwYXduUmFkaWFsU3BhcmtzKGF0b20ueCwgYXRvbS55LCAnI0ZGRDE2NicsIDcpO1xuICAgICAgdmlicmF0ZSgxMCk7XG4gICAgfSBlbHNlIGlmIChhdG9tLmxvbmVQYWlycyA+IDApIHtcbiAgICAgIC8vIEN5Y2xlIGJhY2sgdG8gMCB0byByZWZ1bmRcbiAgICAgIGF0b20ubG9uZVBhaXJzID0gMDtcbiAgICAgIHJlY2FsY0NoZW1pc3RyeSh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgICAgIHRoaXMuc291bmQucGxheUVsZWN0cm9uVGljayhmYWxzZSwgMCk7XG4gICAgICB0aGlzLnNwYXduUmFkaWFsU3BhcmtzKGF0b20ueCwgYXRvbS55LCAnIzg5QjREOCcsIDUpO1xuICAgICAgdmlicmF0ZSg4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5QnVkZ2V0RW1wdHkoKTtcbiAgICAgIHRoaXMuc2V0U3RhdHVzKCdOTyBFTEVDVFJPTlMgTEVGVDogUmVtb3ZlIGEgYm9uZCBvciBsb25lIHBhaXIgdG8gcmVhbGxvY2F0ZScsICd3YXJuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHB1cmdlRnVzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5RnVzZVB1cmdlKCk7XG4gICAgdmlicmF0ZSgyNSk7XG5cbiAgICAvLyBTY2F0dGVyIGFsbCBwbGFjZWQgZWxlY3Ryb25zIGJhY2sgdG8gYnVkZ2V0IHdpdGggZHJhbWF0aWMgc3BhcmtzXG4gICAgZm9yIChjb25zdCBhdG9tIG9mIHRoaXMuYXRvbXMpIHtcbiAgICAgIGlmIChhdG9tLmxvbmVQYWlycyA+IDApIHtcbiAgICAgICAgdGhpcy5zcGF3blJhZGlhbFNwYXJrcyhhdG9tLngsIGF0b20ueSwgJyNGRkQxNjYnLCAxMCk7XG4gICAgICAgIGF0b20ubG9uZVBhaXJzID0gMDtcbiAgICAgIH1cbiAgICAgIGF0b20uemFwRmxhc2ggPSAwLjU7XG4gICAgfVxuICAgIGZvciAoY29uc3QgYm9uZCBvZiB0aGlzLmJvbmRzKSB7XG4gICAgICBpZiAoYm9uZC5vcmRlciA+IDApIHtcbiAgICAgICAgdGhpcy5zcGF3bkJvbmRTcGFya3MoYm9uZCwgJyMwMEY1RDQnLCAxMCk7XG4gICAgICAgIGJvbmQub3JkZXIgPSAwO1xuICAgICAgfVxuICAgICAgYm9uZC56YXBGbGFzaCA9IDAuNTtcbiAgICB9XG5cbiAgICByZWNhbGNDaGVtaXN0cnkodGhpcy5hdG9tcywgdGhpcy5ib25kcyk7XG4gICAgdGhpcy5zaGFrZVRpbWUgPSAwLjI4O1xuICAgIHRoaXMuc2hha2VNYWduaXR1ZGUgPSA3O1xuICAgIHRoaXMuc2V0U3RhdHVzKCdGVVNFIFBVUkdFRDogQWxsIHZhbGVuY2UgZWxlY3Ryb25zIHNjYXR0ZXJlZCBiYWNrIHRvIGJ1ZGdldCcsICd3YXJuJyk7XG4gIH1cblxuICBwdWJsaWMgaW5zcGVjdENpcmN1aXQoKTogSW5zcGVjdGlvblJlc3VsdCB8IG51bGwge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gbnVsbDtcbiAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuXG4gICAgY29uc3QgcHV6emxlID0gUFVaWkxFU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIGNvbnN0IHJlc3VsdCA9IGluc3BlY3RTdHJ1Y3R1cmUocHV6emxlLCB0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcblxuICAgIGlmIChyZXN1bHQudmFsaWQpIHtcbiAgICAgIC8vIENoYWluIHJlYWN0aW9uIGNvbXBsZXRpb24hXG4gICAgICB0aGlzLmNvbXBsZXRlZENvdW50ICs9IDE7XG4gICAgICBjb25zdCBiYXNlUG9pbnRzID0gMjUwICsgdGhpcy5sZXZlbEluZGV4ICogNTA7XG4gICAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKE1hdGgubWluKDEyMCwgdGhpcy5zaGlmdFRpbWUgKiAwLjUpKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYmFzZVBvaW50cyArIHRpbWVCb251cztcbiAgICAgIHRoaXMuc2hpZnRUaW1lID0gTWF0aC5taW4oSU5JVElBTF9TSElGVF9USU1FLCB0aGlzLnNoaWZ0VGltZSArIDE1KTsgLy8gKzE1cyBzaGlmdCBib251c1xuXG4gICAgICB0aGlzLnNvdW5kLnBsYXlDaGFpblJlYWN0aW9uKCk7XG4gICAgICB2aWJyYXRlKDMwKTtcbiAgICAgIHRoaXMuc2V0U3RhdHVzKGAke3Jlc3VsdC5yZWFzb259ICgrJHtiYXNlUG9pbnRzICsgdGltZUJvbnVzfSBQVCwgKzE1cylgLCAnc3VjY2VzcycpO1xuXG4gICAgICBmb3IgKGNvbnN0IGF0b20gb2YgdGhpcy5hdG9tcykge1xuICAgICAgICBhdG9tLnNuYXBHbG93ID0gMS4wO1xuICAgICAgICB0aGlzLnNwYXduUmFkaWFsU3BhcmtzKGF0b20ueCwgYXRvbS55LCAnIzAwRjVENCcsIDE0KTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogYXRvbS54LFxuICAgICAgICAgIHk6IGF0b20ueSxcbiAgICAgICAgICB2eDogMCxcbiAgICAgICAgICB2eTogMCxcbiAgICAgICAgICBsaWZlOiAwLjY1LFxuICAgICAgICAgIG1heExpZmU6IDAuNjUsXG4gICAgICAgICAgY29sb3I6ICcjMDBGNUQ0JyxcbiAgICAgICAgICBzaXplOiBhdG9tLnJhZGl1cyxcbiAgICAgICAgICBraW5kOiAncmluZycsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBib25kIG9mIHRoaXMuYm9uZHMpIHtcbiAgICAgICAgYm9uZC5zbmFwR2xvdyA9IDEuMDtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zY3JlZW4gPSAnbGV2ZWxfY2xlYXInO1xuICAgICAgdGhpcy5jaGFpblRpbWVyID0gMS4zNTtcbiAgICAgIHRoaXMucGVyc2lzdEJlc3QoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRWxlY3RyaWNhbCB6YXAgKyB0aW1lIHBlbmFsdHkhXG4gICAgICB0aGlzLnphcHMgKz0gMTtcbiAgICAgIHRoaXMuc2hpZnRUaW1lID0gTWF0aC5tYXgoMCwgdGhpcy5zaGlmdFRpbWUgLSBaQVBfVElNRV9QRU5BTFRZKTtcbiAgICAgIHRoaXMuc291bmQucGxheVphcCgpO1xuICAgICAgdmlicmF0ZSg0MCk7XG4gICAgICB0aGlzLnNoYWtlVGltZSA9IDAuMzU7XG4gICAgICB0aGlzLnNoYWtlTWFnbml0dWRlID0gMTA7XG5cbiAgICAgIHRoaXMuc2V0U3RhdHVzKGBaQVAgKC0ke1pBUF9USU1FX1BFTkFMVFl9cyk6ICR7cmVzdWx0LnJlYXNvbn1gLCAnZXJyb3InKTtcblxuICAgICAgZm9yIChjb25zdCBhdG9tSWQgb2YgcmVzdWx0LnVuc3RhYmxlQXRvbUlkcykge1xuICAgICAgICBjb25zdCBhdG9tID0gdGhpcy5hdG9tcy5maW5kKChhKSA9PiBhLnNwZWMuaWQgPT09IGF0b21JZCk7XG4gICAgICAgIGlmIChhdG9tKSB7XG4gICAgICAgICAgYXRvbS56YXBGbGFzaCA9IDEuMDtcbiAgICAgICAgICB0aGlzLnNwYXduUmFkaWFsU3BhcmtzKGF0b20ueCwgYXRvbS55LCAnI0ZGNEQ2RCcsIDEyKTtcbiAgICAgICAgICB0aGlzLnNwYXduTGlnaHRuaW5nQXJjKGF0b20ueCwgYXRvbS55LCBhdG9tLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MCwgYXRvbS55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTAsICcjRkY0RDZEJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGZvciAoY29uc3QgYm9uZElkIG9mIHJlc3VsdC51bnN0YWJsZUJvbmRJZHMpIHtcbiAgICAgICAgY29uc3QgYm9uZCA9IHRoaXMuYm9uZHMuZmluZCgoYikgPT4gYi5zcGVjLmlkID09PSBib25kSWQpO1xuICAgICAgICBpZiAoYm9uZCkge1xuICAgICAgICAgIGJvbmQuemFwRmxhc2ggPSAxLjA7XG4gICAgICAgICAgY29uc3QgYSA9IHRoaXMuYXRvbXMuZmluZCgoYXQpID0+IGF0LnNwZWMuaWQgPT09IGJvbmQuc3BlYy5mcm9tKTtcbiAgICAgICAgICBjb25zdCBiID0gdGhpcy5hdG9tcy5maW5kKChhdCkgPT4gYXQuc3BlYy5pZCA9PT0gYm9uZC5zcGVjLnRvKTtcbiAgICAgICAgICBpZiAoYSAmJiBiKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduTGlnaHRuaW5nQXJjKGEueCwgYS55LCBiLngsIGIueSwgJyNGRjRENkQnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2hpZnRUaW1lIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyU2hpZnRUaW1lb3V0KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNoaWZ0VGltZW91dCgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnBsYXlGdXNlUHVyZ2UoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5idXR0b25zID0gY29tcHV0ZVVpQnV0dG9ucyh0aGlzLnNjcmVlbiwgdGhpcy5tZXRyaWNzKTtcbiAgICB0aGlzLnBlcnNpc3RCZXN0KCk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RCZXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUgfHwgdGhpcy5jb21wbGV0ZWRDb3VudCA+IHRoaXMuYmVzdENsZWFyZWQpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5iZXN0Q2xlYXJlZCA9IE1hdGgubWF4KHRoaXMuYmVzdENsZWFyZWQsIHRoaXMuY29tcGxldGVkQ291bnQpO1xuICAgICAgc2F2ZVByb2dyZXNzKHtcbiAgICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgICAgYmVzdENsZWFyZWQ6IHRoaXMuYmVzdENsZWFyZWQsXG4gICAgICAgIG11dGVkOiB0aGlzLnNvdW5kLmlzTXV0ZWQoKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0U3RhdHVzKG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ25ldXRyYWwnIHwgJ2Vycm9yJyB8ICdzdWNjZXNzJyB8ICd3YXJuJyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzTWVzc2FnZSA9IG1lc3NhZ2U7XG4gICAgdGhpcy5zdGF0dXNUb25lID0gdG9uZTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SYWRpYWxTcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDE0NTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgbWF4TGlmZTogMC42LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAga2luZDogJ3NwYXJrJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Cb25kU3BhcmtzKGJvbmQ6IFJ1bnRpbWVCb25kLCBjb2xvcjogc3RyaW5nLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuYXRvbXMuZmluZCgoYXQpID0+IGF0LnNwZWMuaWQgPT09IGJvbmQuc3BlYy5mcm9tKTtcbiAgICBjb25zdCBiID0gdGhpcy5hdG9tcy5maW5kKChhdCkgPT4gYXQuc3BlYy5pZCA9PT0gYm9uZC5zcGVjLnRvKTtcbiAgICBpZiAoIWEgfHwgIWIpIHJldHVybjtcbiAgICBjb25zdCBteCA9IChhLnggKyBiLngpICogMC41O1xuICAgIGNvbnN0IG15ID0gKGEueSArIGIueSkgKiAwLjU7XG4gICAgdGhpcy5zcGF3blJhZGlhbFNwYXJrcyhteCwgbXksIGNvbG9yLCBjb3VudCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTGlnaHRuaW5nQXJjKHgxOiBudW1iZXIsIHkxOiBudW1iZXIsIHgyOiBudW1iZXIsIHkyOiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBzZWdtZW50cyA9IDY7XG4gICAgY29uc3QgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW3sgeDogeDEsIHk6IHkxIH1dO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc2VnbWVudHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBzZWdtZW50cztcbiAgICAgIHB0cy5wdXNoKHtcbiAgICAgICAgeDogeDEgKyAoeDIgLSB4MSkgKiB0ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYsXG4gICAgICAgIHk6IHkxICsgKHkyIC0geTEpICogdCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgfSk7XG4gICAgfVxuICAgIHB0cy5wdXNoKHsgeDogeDIsIHk6IHkyIH0pO1xuICAgIHRoaXMuYXJjcy5wdXNoKHsgcG9pbnRzOiBwdHMsIGxpZmU6IDAuMjgsIG1heExpZmU6IDAuMjgsIGNvbG9yIH0pO1xuICB9XG5cbiAgcHVibGljIHNvbHZlQ3VycmVudEZvclRlc3QoKTogdm9pZCB7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBoZWxwZXIgZm9yIGF1dG9tYXRlZCB2ZXJpZmljYXRpb25cbiAgICBjb25zdCBwdXp6bGUgPSBQVVpaTEVTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9uZHMpIGIub3JkZXIgPSAwO1xuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmF0b21zKSBhLmxvbmVQYWlycyA9IDA7XG5cbiAgICBzd2l0Y2ggKHB1enpsZS5pZCkge1xuICAgICAgY2FzZSAnaDJvJzpcbiAgICAgICAgdGhpcy5ib25kc1swXS5vcmRlciA9IDE7XG4gICAgICAgIHRoaXMuYm9uZHNbMV0ub3JkZXIgPSAxO1xuICAgICAgICB0aGlzLmF0b21zWzBdLmxvbmVQYWlycyA9IDI7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY2g0JzpcbiAgICAgICAgdGhpcy5ib25kcy5mb3JFYWNoKChiKSA9PiAoYi5vcmRlciA9IDEpKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICduaDMnOlxuICAgICAgICB0aGlzLmJvbmRzLmZvckVhY2goKGIpID0+IChiLm9yZGVyID0gMSkpO1xuICAgICAgICB0aGlzLmF0b21zWzBdLmxvbmVQYWlycyA9IDE7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY28yJzpcbiAgICAgICAgdGhpcy5ib25kc1swXS5vcmRlciA9IDI7XG4gICAgICAgIHRoaXMuYm9uZHNbMV0ub3JkZXIgPSAyO1xuICAgICAgICB0aGlzLmF0b21zWzBdLmxvbmVQYWlycyA9IDI7XG4gICAgICAgIHRoaXMuYXRvbXNbMl0ubG9uZVBhaXJzID0gMjtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICduMic6XG4gICAgICAgIHRoaXMuYm9uZHNbMF0ub3JkZXIgPSAzO1xuICAgICAgICB0aGlzLmF0b21zWzBdLmxvbmVQYWlycyA9IDE7XG4gICAgICAgIHRoaXMuYXRvbXNbMV0ubG9uZVBhaXJzID0gMTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdoY24nOlxuICAgICAgICB0aGlzLmJvbmRzWzBdLm9yZGVyID0gMTtcbiAgICAgICAgdGhpcy5ib25kc1sxXS5vcmRlciA9IDM7XG4gICAgICAgIHRoaXMuYXRvbXNbMl0ubG9uZVBhaXJzID0gMTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdjaDJvJzpcbiAgICAgICAgdGhpcy5ib25kc1swXS5vcmRlciA9IDI7XG4gICAgICAgIHRoaXMuYm9uZHNbMV0ub3JkZXIgPSAxO1xuICAgICAgICB0aGlzLmJvbmRzWzJdLm9yZGVyID0gMTtcbiAgICAgICAgdGhpcy5hdG9tc1sxXS5sb25lUGFpcnMgPSAyO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ28zJzpcbiAgICAgICAgdGhpcy5ib25kc1swXS5vcmRlciA9IDI7XG4gICAgICAgIHRoaXMuYm9uZHNbMV0ub3JkZXIgPSAxO1xuICAgICAgICB0aGlzLmF0b21zWzBdLmxvbmVQYWlycyA9IDE7XG4gICAgICAgIHRoaXMuYXRvbXNbMV0ubG9uZVBhaXJzID0gMjtcbiAgICAgICAgdGhpcy5hdG9tc1syXS5sb25lUGFpcnMgPSAzO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ25vMyc6XG4gICAgICAgIHRoaXMuYm9uZHNbMF0ub3JkZXIgPSAyO1xuICAgICAgICB0aGlzLmJvbmRzWzFdLm9yZGVyID0gMTtcbiAgICAgICAgdGhpcy5ib25kc1syXS5vcmRlciA9IDE7XG4gICAgICAgIHRoaXMuYXRvbXNbMV0ubG9uZVBhaXJzID0gMjtcbiAgICAgICAgdGhpcy5hdG9tc1syXS5sb25lUGFpcnMgPSAzO1xuICAgICAgICB0aGlzLmF0b21zWzNdLmxvbmVQYWlycyA9IDM7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnY28zJzpcbiAgICAgICAgdGhpcy5ib25kc1swXS5vcmRlciA9IDI7XG4gICAgICAgIHRoaXMuYm9uZHNbMV0ub3JkZXIgPSAxO1xuICAgICAgICB0aGlzLmJvbmRzWzJdLm9yZGVyID0gMTtcbiAgICAgICAgdGhpcy5hdG9tc1sxXS5sb25lUGFpcnMgPSAyO1xuICAgICAgICB0aGlzLmF0b21zWzJdLmxvbmVQYWlycyA9IDM7XG4gICAgICAgIHRoaXMuYXRvbXNbM10ubG9uZVBhaXJzID0gMztcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuICAgIHJlY2FsY0NoZW1pc3RyeSh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWUgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZSA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIENvdW50ZG93biBzaGlmdCB0aW1lciBkdXJpbmcgYWN0aXZlIHBsYXlcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaGlmdFRpbWUgPSBNYXRoLm1heCgwLCB0aGlzLnNoaWZ0VGltZSAtIGR0KTtcbiAgICAgIGlmICh0aGlzLnNoaWZ0VGltZSA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclNoaWZ0VGltZW91dCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdsZXZlbF9jbGVhcicpIHtcbiAgICAgIHRoaXMuY2hhaW5UaW1lciAtPSBkdDtcbiAgICAgIC8vIFNuYXAgcGVyaW1ldGVyIHNhdGVsbGl0ZSBub2RlcyBzbW9vdGhseSBpbnRvIGxvY2tlZCBjaXJjdWl0IHBvc2l0aW9uXG4gICAgICBmb3IgKGNvbnN0IHNhdCBvZiB0aGlzLnNhdGVsbGl0ZXMpIHtcbiAgICAgICAgc2F0LnNuYXBwZWQgPSBNYXRoLm1pbigxLCBzYXQuc25hcHBlZCArIGR0ICogMi42KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmNoYWluVGltZXIgPD0gMCkge1xuICAgICAgICBpZiAodGhpcy5sZXZlbEluZGV4ICsgMSA8IFBVWlpMRVMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSk7XG4gICAgICAgICAgdGhpcy5idXR0b25zID0gY29tcHV0ZVVpQnV0dG9ucyh0aGlzLnNjcmVlbiwgdGhpcy5tZXRyaWNzKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgdGhpcy5idXR0b25zID0gY29tcHV0ZVVpQnV0dG9ucyh0aGlzLnNjcmVlbiwgdGhpcy5tZXRyaWNzKTtcbiAgICAgICAgICB0aGlzLnBlcnNpc3RCZXN0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEZWNheSBhdG9tL2JvbmQgZmxhc2hlc1xuICAgIGZvciAoY29uc3QgYXRvbSBvZiB0aGlzLmF0b21zKSB7XG4gICAgICBhdG9tLnphcEZsYXNoID0gTWF0aC5tYXgoMCwgYXRvbS56YXBGbGFzaCAtIGR0ICogMi4yKTtcbiAgICAgIGF0b20uc25hcEdsb3cgPSBNYXRoLm1heCgwLCBhdG9tLnNuYXBHbG93IC0gZHQgKiAxLjQpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGJvbmQgb2YgdGhpcy5ib25kcykge1xuICAgICAgYm9uZC56YXBGbGFzaCA9IE1hdGgubWF4KDAsIGJvbmQuemFwRmxhc2ggLSBkdCAqIDIuMik7XG4gICAgICBib25kLnNuYXBHbG93ID0gTWF0aC5tYXgoMCwgYm9uZC5zbmFwR2xvdyAtIGR0ICogMS40KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnggKj0gMC45NDtcbiAgICAgIHAudnkgKj0gMC45NDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGxpZ2h0bmluZyBhcmNzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYXJjcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5hcmNzW2ldLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hcmNzW2ldLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmFyY3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzdHlsdXMgdHJhaWxcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zdHlsdXNUcmFpbC5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5zdHlsdXNUcmFpbFtpXS5hZ2UgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zdHlsdXNUcmFpbFtpXS5hZ2UgPiAwLjI2KSB7XG4gICAgICAgIHRoaXMuc3R5bHVzVHJhaWwuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuICAgIC8vIEEgYnV0dG9uICgwKSBzdGFydHMgb3IgaW5zcGVjdHNcbiAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhpdFRlc3RCdXR0b24oeDogbnVtYmVyLCB5OiBudW1iZXIpOiBVaUJ1dHRvblJlY3QgfCBudWxsIHtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmJ1dHRvbnMpIHtcbiAgICAgIGlmICh4ID49IGJ0bi54ICYmIHggPD0gYnRuLnggKyBidG4udyAmJiB5ID49IGJ0bi55ICYmIHkgPD0gYnRuLnkgKyBidG4uaCkge1xuICAgICAgICByZXR1cm4gYnRuO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgaGl0VGVzdEF0b20oeDogbnVtYmVyLCB5OiBudW1iZXIpOiBSdW50aW1lQXRvbSB8IG51bGwge1xuICAgIGZvciAoY29uc3QgYXRvbSBvZiB0aGlzLmF0b21zKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh4IC0gYXRvbS54LCB5IC0gYXRvbS55KTtcbiAgICAgIGlmIChkaXN0IDw9IGF0b20ucmFkaXVzICsgMTQpIHtcbiAgICAgICAgcmV0dXJuIGF0b207XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBoaXRUZXN0Qm9uZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IFJ1bnRpbWVCb25kIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFJ1bnRpbWVCb25kIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gMjg7XG4gICAgZm9yIChjb25zdCBib25kIG9mIHRoaXMuYm9uZHMpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmF0b21zLmZpbmQoKGF0KSA9PiBhdC5zcGVjLmlkID09PSBib25kLnNwZWMuZnJvbSk7XG4gICAgICBjb25zdCBiID0gdGhpcy5hdG9tcy5maW5kKChhdCkgPT4gYXQuc3BlYy5pZCA9PT0gYm9uZC5zcGVjLnRvKTtcbiAgICAgIGlmICghYSB8fCAhYikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgICAgY29uc3QgZHkgPSBiLnkgLSBhLnk7XG4gICAgICBjb25zdCBsZW5TcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgaWYgKGxlblNxIDwgMSkgY29udGludWU7XG4gICAgICBsZXQgdCA9ICgoeCAtIGEueCkgKiBkeCArICh5IC0gYS55KSAqIGR5KSAvIGxlblNxO1xuICAgICAgdCA9IE1hdGgubWF4KDAuMTgsIE1hdGgubWluKDAuODIsIHQpKTtcbiAgICAgIGNvbnN0IHB4ID0gYS54ICsgdCAqIGR4O1xuICAgICAgY29uc3QgcHkgPSBhLnkgKyB0ICogZHk7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh4IC0gcHgsIHkgLSBweSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IGJvbmQ7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDYW52YXNDb29yZHMoZTogUG9pbnRlckV2ZW50IHwgTW91c2VFdmVudCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICB5OiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZShlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuZ2V0Q2FudmFzQ29vcmRzKGUpO1xuICAgIHRoaXMucG9pbnRlclggPSB4O1xuICAgIHRoaXMucG9pbnRlclkgPSB5O1xuICAgIHRoaXMucG9pbnRlckFjdGl2ZSA9IHRydWU7XG4gICAgaWYgKGUucG9pbnRlclR5cGUgPT09ICd0b3VjaCcpIHtcbiAgICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID0gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLnN0eWx1c1RyYWlsLnB1c2goeyB4LCB5LCBhZ2U6IDAgfSk7XG4gICAgaWYgKHRoaXMuc3R5bHVzVHJhaWwubGVuZ3RoID4gMjApIHtcbiAgICAgIHRoaXMuc3R5bHVzVHJhaWwuc2hpZnQoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnRnJvbUF0b21JZCAhPT0gbnVsbCkge1xuICAgICAgaWYgKE1hdGguaHlwb3QoeCAtIHRoaXMucG9pbnRlckRvd25YLCB5IC0gdGhpcy5wb2ludGVyRG93blkpID4gMTYpIHtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGJ0biA9IHRoaXMuaGl0VGVzdEJ1dHRvbih4LCB5KTtcbiAgICB0aGlzLmhvdmVyZWRCdXR0b25JZCA9IGJ0biA/IGJ0bi5pZCA6IG51bGw7XG4gICAgaWYgKGJ0biB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmhvdmVyZWRBdG9tSWQgPSBudWxsO1xuICAgICAgdGhpcy5ob3ZlcmVkQm9uZElkID0gbnVsbDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBhdG9tID0gdGhpcy5oaXRUZXN0QXRvbSh4LCB5KTtcbiAgICBpZiAoYXRvbSkge1xuICAgICAgdGhpcy5ob3ZlcmVkQXRvbUlkID0gYXRvbS5zcGVjLmlkO1xuICAgICAgdGhpcy5ob3ZlcmVkQm9uZElkID0gbnVsbDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ob3ZlcmVkQXRvbUlkID0gbnVsbDtcbiAgICAgIGNvbnN0IGJvbmQgPSB0aGlzLmhpdFRlc3RCb25kKHgsIHkpO1xuICAgICAgdGhpcy5ob3ZlcmVkQm9uZElkID0gYm9uZCA/IGJvbmQuc3BlYy5pZCA6IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyRG93bihlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgIGNvbnN0IHsgeCwgeSB9ID0gdGhpcy5nZXRDYW52YXNDb29yZHMoZSk7XG4gICAgdGhpcy5wb2ludGVyWCA9IHg7XG4gICAgdGhpcy5wb2ludGVyWSA9IHk7XG4gICAgdGhpcy5wb2ludGVyRG93blggPSB4O1xuICAgIHRoaXMucG9pbnRlckRvd25ZID0geTtcbiAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgICBpZiAoZS5wb2ludGVyVHlwZSA9PT0gJ3RvdWNoJykge1xuICAgICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB0cnVlO1xuICAgIH1cblxuICAgIGNvbnN0IGlzUmlnaHRDbGljayA9IGUuYnV0dG9uID09PSAyO1xuXG4gICAgLy8gMS4gQ2hlY2sgVUkgYnV0dG9ucyBmaXJzdFxuICAgIGNvbnN0IGJ0biA9IHRoaXMuaGl0VGVzdEJ1dHRvbih4LCB5KTtcbiAgICBpZiAoYnRuKSB7XG4gICAgICB0aGlzLmhhbmRsZUJ1dHRvbkFjdGlvbihidG4uaWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gdGl0bGUgY2FyZCAvIGdhbWVvdmVyIHRvIHN0YXJ0IGlmIGRlc2lyZWQ/IEtlZXAgZXhwbGljaXQgQ1RBIGNyaXNwLlxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hlY2sgQXRvbSBub2RlXG4gICAgY29uc3QgYXRvbSA9IHRoaXMuaGl0VGVzdEF0b20oeCwgeSk7XG4gICAgaWYgKGF0b20pIHtcbiAgICAgIGlmIChpc1JpZ2h0Q2xpY2sgfHwgdGhpcy5lcmFzZU1vZGUpIHtcbiAgICAgICAgdGhpcy5tb2RpZnlBdG9tTG9uZVBhaXJzKGF0b20sIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU3RhcnQgcG90ZW50aWFsIGRyYWctdG8tYm9uZDsgaWYgcmVsZWFzZWQgb24gc2FtZSBhdG9tLCBhZGRzIGxvbmUgcGFpciFcbiAgICAgICAgdGhpcy5kcmFnRnJvbUF0b21JZCA9IGF0b20uc3BlYy5pZDtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAzLiBDaGVjayBCb25kIHNsb3RcbiAgICBjb25zdCBib25kID0gdGhpcy5oaXRUZXN0Qm9uZCh4LCB5KTtcbiAgICBpZiAoYm9uZCkge1xuICAgICAgdGhpcy5tb2RpZnlCb25kKGJvbmQsIGlzUmlnaHRDbGljayB8fCB0aGlzLmVyYXNlTW9kZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZHJhZ0Zyb21BdG9tSWQgPT09IG51bGwpIHJldHVybjtcbiAgICBjb25zdCBmcm9tSWQgPSB0aGlzLmRyYWdGcm9tQXRvbUlkO1xuICAgIHRoaXMuZHJhZ0Zyb21BdG9tSWQgPSBudWxsO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IHsgeCwgeSB9ID0gdGhpcy5nZXRDYW52YXNDb29yZHMoZSk7XG4gICAgY29uc3QgdGFyZ2V0QXRvbSA9IHRoaXMuaGl0VGVzdEF0b20oeCwgeSk7XG5cbiAgICBpZiAodGhpcy5kcmFnTW92ZWQgJiYgdGFyZ2V0QXRvbSAmJiB0YXJnZXRBdG9tLnNwZWMuaWQgIT09IGZyb21JZCkge1xuICAgICAgLy8gRHJhZ2dlZCBiZXR3ZWVuIHR3byBhZGphY2VudCBhdG9tcyBcdTIxOTIgaW5jcmVtZW50IGNvbm5lY3RpbmcgYm9uZCFcbiAgICAgIGNvbnN0IGJvbmQgPSB0aGlzLmJvbmRzLmZpbmQoXG4gICAgICAgIChiKSA9PlxuICAgICAgICAgIChiLnNwZWMuZnJvbSA9PT0gZnJvbUlkICYmIGIuc3BlYy50byA9PT0gdGFyZ2V0QXRvbS5zcGVjLmlkKSB8fFxuICAgICAgICAgIChiLnNwZWMuZnJvbSA9PT0gdGFyZ2V0QXRvbS5zcGVjLmlkICYmIGIuc3BlYy50byA9PT0gZnJvbUlkKSxcbiAgICAgICk7XG4gICAgICBpZiAoYm9uZCkge1xuICAgICAgICB0aGlzLm1vZGlmeUJvbmQoYm9uZCwgZmFsc2UpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2ltcGxlIGNsaWNrL3RhcCBvbiBhdG9tIFx1MjE5MiBjeWNsZS9hZGQgbG9uZSBwYWlyXG4gICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCB8fCAodGFyZ2V0QXRvbSAmJiB0YXJnZXRBdG9tLnNwZWMuaWQgPT09IGZyb21JZCkpIHtcbiAgICAgIGNvbnN0IGF0b20gPSB0aGlzLmF0b21zLmZpbmQoKGEpID0+IGEuc3BlYy5pZCA9PT0gZnJvbUlkKTtcbiAgICAgIGlmIChhdG9tKSB7XG4gICAgICAgIHRoaXMubW9kaWZ5QXRvbUxvbmVQYWlycyhhdG9tLCBmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb250ZXh0TWVudShlOiBNb3VzZUV2ZW50KTogdm9pZCB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVCdXR0b25BY3Rpb24oaWQ6IFVpQnV0dG9uUmVjdFsnaWQnXSk6IHZvaWQge1xuICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgc3dpdGNoIChpZCkge1xuICAgICAgY2FzZSAnc3RhcnQnOlxuICAgICAgY2FzZSAncmVzdGFydCc6XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2luc3BlY3QnOlxuICAgICAgICB0aGlzLmluc3BlY3RDaXJjdWl0KCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAncHVyZ2UnOlxuICAgICAgICB0aGlzLnB1cmdlRnVzZSgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2VyYXNlJzpcbiAgICAgICAgdGhpcy5lcmFzZU1vZGUgPSAhdGhpcy5lcmFzZU1vZGU7XG4gICAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5zZXRTdGF0dXMoXG4gICAgICAgICAgdGhpcy5lcmFzZU1vZGVcbiAgICAgICAgICAgID8gJ0VSQVNFIE1PREUgT046IFRhcCBhbnkgYm9uZCBvciBhdG9tIHRvIHJlZnVuZCAyIGVcdTIwN0InXG4gICAgICAgICAgICA6ICdFUkFTRSBNT0RFIE9GRjogVGFwIGxpbmtzIGZvciBib25kcyBcdTAwQjcgVGFwIGF0b21zIGZvciBsb25lIHBhaXJzJyxcbiAgICAgICAgICAnbmV1dHJhbCcsXG4gICAgICAgICk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnaGludCc6XG4gICAgICAgIHRoaXMuc2hvd0hpbnQgPSAhdGhpcy5zaG93SGludDtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ211dGUnOiB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHNhdmVQcm9ncmVzcyh7XG4gICAgICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgICAgICBiZXN0Q2xlYXJlZDogdGhpcy5iZXN0Q2xlYXJlZCxcbiAgICAgICAgICBtdXRlZCxcbiAgICAgICAgfSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmluc3BlY3RDaXJjdWl0KCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlSJyB8fCBlLmNvZGUgPT09ICdCYWNrc3BhY2UnKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMucHVyZ2VGdXNlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlFJykge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVCdXR0b25BY3Rpb24oJ2VyYXNlJyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlIJykge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVCdXR0b25BY3Rpb24oJ2hpbnQnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICB0aGlzLmhhbmRsZUJ1dHRvbkFjdGlvbignbXV0ZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHB1enpsZSA9IFBVWlpMRVNbdGhpcy5sZXZlbEluZGV4XSA/PyBQVVpaTEVTWzBdO1xuICAgIHJlbmRlckdhbWUoXG4gICAgICB0aGlzLmN0eCxcbiAgICAgIHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgdGltZTogdGhpcy50aW1lLFxuICAgICAgICBwdXp6bGUsXG4gICAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgICAgdG90YWxMZXZlbHM6IFBVWlpMRVMubGVuZ3RoLFxuICAgICAgICBhdG9tczogdGhpcy5hdG9tcyxcbiAgICAgICAgYm9uZHM6IHRoaXMuYm9uZHMsXG4gICAgICAgIHNhdGVsbGl0ZXM6IHRoaXMuc2F0ZWxsaXRlcyxcbiAgICAgICAgcGFydGljbGVzOiB0aGlzLnBhcnRpY2xlcyxcbiAgICAgICAgYXJjczogdGhpcy5hcmNzLFxuICAgICAgICBzdHlsdXNUcmFpbDogdGhpcy5zdHlsdXNUcmFpbCxcbiAgICAgICAgcG9pbnRlclg6IHRoaXMucG9pbnRlclgsXG4gICAgICAgIHBvaW50ZXJZOiB0aGlzLnBvaW50ZXJZLFxuICAgICAgICBwb2ludGVyQWN0aXZlOiB0aGlzLnBvaW50ZXJBY3RpdmUsXG4gICAgICAgIGlzQ29hcnNlUG9pbnRlcjogdGhpcy5pc0NvYXJzZVBvaW50ZXIsXG4gICAgICAgIGhvdmVyZWRBdG9tSWQ6IHRoaXMuaG92ZXJlZEF0b21JZCxcbiAgICAgICAgaG92ZXJlZEJvbmRJZDogdGhpcy5ob3ZlcmVkQm9uZElkLFxuICAgICAgICBob3ZlcmVkQnV0dG9uSWQ6IHRoaXMuaG92ZXJlZEJ1dHRvbklkLFxuICAgICAgICBkcmFnRnJvbUF0b21JZDogdGhpcy5kcmFnRnJvbUF0b21JZCxcbiAgICAgICAgcmVtYWluaW5nRWxlY3Ryb25zOiB0aGlzLmdldFJlbWFpbmluZ0VsZWN0cm9ucygpLFxuICAgICAgICBzaGlmdFRpbWU6IHRoaXMuc2hpZnRUaW1lLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgICAgemFwczogdGhpcy56YXBzLFxuICAgICAgICBjb21wbGV0ZWRDb3VudDogdGhpcy5jb21wbGV0ZWRDb3VudCxcbiAgICAgICAgZXJhc2VNb2RlOiB0aGlzLmVyYXNlTW9kZSxcbiAgICAgICAgc2hvd0hpbnQ6IHRoaXMuc2hvd0hpbnQsXG4gICAgICAgIG11dGVkOiB0aGlzLnNvdW5kLmlzTXV0ZWQoKSxcbiAgICAgICAgc3RhdHVzTWVzc2FnZTogdGhpcy5zdGF0dXNNZXNzYWdlLFxuICAgICAgICBzdGF0dXNUb25lOiB0aGlzLnN0YXR1c1RvbmUsXG4gICAgICAgIHNoYWtlVGltZTogdGhpcy5zaGFrZVRpbWUsXG4gICAgICAgIHNoYWtlTWFnbml0dWRlOiB0aGlzLnNoYWtlTWFnbml0dWRlLFxuICAgICAgICBjaGFpblByb2dyZXNzOiB0aGlzLnNjcmVlbiA9PT0gJ2xldmVsX2NsZWFyJyA/IDEgLSBNYXRoLm1heCgwLCB0aGlzLmNoYWluVGltZXIgLyAxLjM1KSA6IDAsXG4gICAgICAgIGJnSW1hZ2U6IHRoaXMuYmdJbWFnZSxcbiAgICAgIH0sXG4gICAgICB0aGlzLm1ldHJpY3MsXG4gICAgICB0aGlzLmJ1dHRvbnMsXG4gICAgKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExld2lzRG90Q2lyY3VpdEdhbWUgfSBmcm9tICcuL2dhbWUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgaWYgKCFjYW52YXMpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI2dhbWUtY2FudmFzIGVsZW1lbnQnKTtcbiAgfVxuXG4gIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBPRkwgQGZvbnQtZmFjZSBmb250cyB0byBiZSByZWFkeSBiZWZvcmUgZmlyc3QgY2FudmFzIHJlbmRlclxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH1cblxuICBjb25zdCBnYW1lID0gbmV3IExld2lzRG90Q2lyY3VpdEdhbWUoY2FudmFzKTtcbiAgZ2FtZS5zdGFydCgpO1xufVxuXG5ib290c3RyYXAoKS5jYXRjaCgoZXJyKSA9PiB7XG4gIGNvbnNvbGUuZXJyb3IoJ0ZhaWxlZCB0byBpbml0aWFsaXplIExld2lzIERvdCBDaXJjdWl0OicsIGVycik7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBQU8sTUFBTSxjQUFOLE1BQWtCO0FBQUEsSUFDZixNQUEyQjtBQUFBLElBQzNCLE1BQStCO0FBQUEsSUFDL0IsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBRW5CLFlBQVksZUFBZSxPQUFPO0FBQ2hDLFdBQUssUUFBUTtBQUNiLFVBQUk7QUFDRixjQUFNLFFBQVEsSUFBSSxNQUFNLGdDQUFnQztBQUN4RCxjQUFNLE9BQU87QUFDYixjQUFNLFNBQVM7QUFDZixjQUFNLFVBQVU7QUFDaEIsYUFBSyxNQUFNO0FBQUEsTUFDYixRQUFRO0FBQ04sYUFBSyxNQUFNO0FBQUEsTUFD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LFFBQ0YsS0FBSztBQUNILGVBQUssTUFBTSxRQUFRLENBQUMsTUFBTyxFQUFFLFFBQVEsQ0FBRTtBQUN2QyxlQUFLLE1BQU0sQ0FBQyxFQUFFLFlBQVk7QUFDMUI7QUFBQSxRQUNGLEtBQUs7QUFDSCxlQUFLLE1BQU0sQ0FBQyxFQUFFLFFBQVE7QUFDdEIsZUFBSyxNQUFNLENBQUMsRUFBRSxRQUFRO0FBQ3RCLGVBQUssTUFBTSxDQUFDLEVBQUUsWUFBWTtBQUMxQixlQUFLLE1BQU0sQ0FBQyxFQUFFLFlBQVk7QUFDMUI7QUFBQSxRQUNGLEtBQUs7QUFDSCxlQUFLLE1BQU0sQ0FBQyxFQUFFLFFBQVE7QUFDdEIsZUFBSyxNQUFNLENBQUMsRUFBRSxZQUFZO0FBQzFCLGVBQUssTUFBTSxDQUFDLEVBQUUsWUFBWTtBQUMxQjtBQUFBLFFBQ0YsS0FBSztBQUNILGVBQUssTUFBTSxDQUFDLEVBQUUsUUFBUTtBQUN0QixlQUFLLE1BQU0sQ0FBQyxFQUFFLFFBQVE7QUFDdEIsZUFBSyxNQUFNLENBQUMsRUFBRSxZQUFZO0FBQzFCO0FBQUEsUUFDRixLQUFLO0FBQ0gsZUFBSyxNQUFNLENBQUMsRUFBRSxRQUFRO0FBQ3RCLGVBQUssTUFBTSxDQUFDLEVBQUUsUUFBUTtBQUN0QixlQUFLLE1BQU0sQ0FBQyxFQUFFLFFBQVE7QUFDdEIsZUFBSyxNQUFNLENBQUMsRUFBRSxZQUFZO0FBQzFCO0FBQUEsUUFDRixLQUFLO0FBQ0gsZUFBSyxNQUFNLENBQUMsRUFBRSxRQUFRO0FBQ3RCLGVBQUssTUFBTSxDQUFDLEVBQUUsUUFBUTtBQUN0QixlQUFLLE1BQU0sQ0FBQyxFQUFFLFlBQVk7QUFDMUIsZUFBSyxNQUFNLENBQUMsRUFBRSxZQUFZO0FBQzFCLGVBQUssTUFBTSxDQUFDLEVBQUUsWUFBWTtBQUMxQjtBQUFBLFFBQ0YsS0FBSztBQUNILGVBQUssTUFBTSxDQUFDLEVBQUUsUUFBUTtBQUN0QixlQUFLLE1BQU0sQ0FBQyxFQUFFLFFBQVE7QUFDdEIsZUFBSyxNQUFNLENBQUMsRUFBRSxRQUFRO0FBQ3RCLGVBQUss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
