(() => {
  // src/audio.ts
  var LabAudio = class {
    ctx = null;
    bgmEl = null;
    unlocked = false;
    muted = false;
    lastWobbleSound = 0;
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          void this.ctx.resume().catch(() => {
          });
        }
        if (!this.muted && this.bgmEl && this.bgmEl.paused) {
          void this.bgmEl.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            void this.ctx.resume().catch(() => {
            });
          }
        }
      } catch {
        this.ctx = null;
      }
      try {
        const audio = new Audio("assets/audio/ambient_lab.mp3");
        audio.loop = true;
        audio.volume = this.muted ? 0 : 0.28;
        this.bgmEl = audio;
        if (!this.muted) {
          void audio.play().catch(() => {
          });
        }
      } catch {
        this.bgmEl = null;
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmEl) {
        this.bgmEl.volume = muted ? 0 : 0.28;
        if (muted) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          void this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    playUiClick() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    }
    playBondSnap(order) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const baseFreq = order === 1 ? 330 : order === 2 ? 440 : 587.33;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc2.type = "sine";
      osc.frequency.setValueAtTime(baseFreq * 0.85, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.06);
      osc2.frequency.setValueAtTime(baseFreq * 1.5, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.24);
      osc2.stop(now + 0.24);
    }
    playBondBreak() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }
    playWobbleWarning() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (now - this.lastWobbleSound < 0.45) return;
      this.lastWobbleSound = now;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(165, now);
      lfo.frequency.setValueAtTime(18, now);
      lfoGain.gain.setValueAtTime(22, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.28);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.3);
      lfo.stop(now + 0.3);
    }
    playDampenerPulse() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.18);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    }
    playStabilizeChime(index = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const startOffset = index % 2 * 1;
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.095;
        const freq = notes[(i + startOffset) % notes.length];
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.7);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.72);
      }
    }
    playLevelCompleteChime() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 987.77, 1046.5];
      chord.forEach((freq, i) => {
        if (!this.ctx) return;
        const t = now + i * 0.085;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.13, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 1.15);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 1.2);
      });
    }
  };

  // src/levels.ts
  var LEVELS = [
    {
      id: 0,
      title: "Level 1: First Bonds",
      subtitle: "Nonpolar vs. Polar Covalent",
      hint: "Drag from atom to atom (or press SPACE near a pair) to share electrons. Stabilize H\u2082 and HCl!",
      worldWidth: 1320,
      worldHeight: 720,
      dampenerCharges: 2,
      atoms: [
        // H2 pair on left
        { element: "H", x: 310, y: 310 },
        { element: "H", x: 465, y: 380 },
        // HCl pair on right
        { element: "H", x: 820, y: 390 },
        { element: "Cl", x: 985, y: 315 }
      ],
      targets: [
        { formula: "H\u2082", name: "Hydrogen Gas", composition: { H: 2 } },
        { formula: "HCl", name: "Hydrogen Chloride", composition: { H: 1, Cl: 1 } }
      ]
    },
    {
      id: 1,
      title: "Level 2: Polar & Double",
      subtitle: "Satisfying the Octet Rule",
      hint: "Drag twice between C and O to form a DOUBLE bond (O=C=O). Glide right to reach all atoms!",
      worldWidth: 1620,
      worldHeight: 720,
      dampenerCharges: 2,
      atoms: [
        // H2O cluster on left
        { element: "H", x: 260, y: 265 },
        { element: "O", x: 420, y: 365 },
        { element: "H", x: 560, y: 270 },
        // CO2 cluster on right
        { element: "O", x: 960, y: 350 },
        { element: "C", x: 1140, y: 360 },
        { element: "O", x: 1320, y: 350 }
      ],
      targets: [
        { formula: "H\u2082O", name: "Water", composition: { H: 2, O: 1 } },
        { formula: "CO\u2082", name: "Carbon Dioxide", composition: { C: 1, O: 2 } }
      ]
    },
    {
      id: 2,
      title: "Level 3: Multi-Bond Lab",
      subtitle: "Ammonia & Methane Octets",
      hint: "Nitrogen needs 3 shared pairs (NH\u2083); Carbon needs 4 shared pairs (CH\u2084). Watch out for over-bonding!",
      worldWidth: 1760,
      worldHeight: 720,
      dampenerCharges: 3,
      atoms: [
        // NH3 cluster
        { element: "N", x: 420, y: 355 },
        { element: "H", x: 280, y: 255 },
        { element: "H", x: 560, y: 260 },
        { element: "H", x: 420, y: 505 },
        // CH4 cluster
        { element: "C", x: 1220, y: 360 },
        { element: "H", x: 1070, y: 250 },
        { element: "H", x: 1370, y: 255 },
        { element: "H", x: 1085, y: 485 },
        { element: "H", x: 1365, y: 485 }
      ],
      targets: [
        { formula: "NH\u2083", name: "Ammonia", composition: { N: 1, H: 3 } },
        { formula: "CH\u2084", name: "Methane", composition: { C: 1, H: 4 } }
      ]
    },
    {
      id: 3,
      title: "Level 4: Triple & Extreme Pull",
      subtitle: "Triple Bonds & Polarity Dampeners",
      hint: "Pair N\u2261N (triple bond). HF has \u0394EN = 1.9 (Ionic Pull)! Press F / Shift to place a Polarity Dampener to calm its wobble!",
      worldWidth: 1620,
      worldHeight: 720,
      dampenerCharges: 3,
      atoms: [
        // N2 pair
        { element: "N", x: 350, y: 355 },
        { element: "N", x: 540, y: 355 },
        // HF extreme polarity pair
        { element: "H", x: 960, y: 355 },
        { element: "F", x: 1140, y: 355 },
        // O2 pair for extra challenge
        { element: "O", x: 1360, y: 250 },
        { element: "O", x: 1360, y: 470 }
      ],
      targets: [
        { formula: "N\u2082", name: "Nitrogen Gas", composition: { N: 2 } },
        { formula: "HF", name: "Hydrogen Fluoride", composition: { H: 1, F: 1 } },
        { formula: "O\u2082", name: "Oxygen Gas", composition: { O: 2 } }
      ]
    },
    {
      id: 4,
      title: "Level 5: Complex Synthesis",
      subtitle: "HCN, H\u2082S & Stabilized HF",
      hint: "Build H\u2013C\u2261N (single + triple bond), H\u2082S, and dampen the wobbling HF bond to prevent chain reactions!",
      worldWidth: 1920,
      worldHeight: 720,
      dampenerCharges: 3,
      atoms: [
        // HCN cluster
        { element: "H", x: 250, y: 360 },
        { element: "C", x: 430, y: 360 },
        { element: "N", x: 620, y: 360 },
        // H2S cluster
        { element: "H", x: 910, y: 250 },
        { element: "S", x: 1060, y: 365 },
        { element: "H", x: 1210, y: 255 },
        // HF volatile cluster nearby
        { element: "H", x: 1490, y: 355 },
        { element: "F", x: 1670, y: 355 }
      ],
      targets: [
        { formula: "HCN", name: "Hydrogen Cyanide", composition: { H: 1, C: 1, N: 1 } },
        { formula: "H\u2082S", name: "Hydrogen Sulfide", composition: { H: 2, S: 1 } },
        { formula: "HF", name: "Hydrogen Fluoride", composition: { H: 1, F: 1 } }
      ]
    },
    {
      id: 5,
      title: "Free-Play Sandbox",
      subtitle: "Open Molecular Playground",
      hint: "Spawn atoms from the bottom bar, drag to form single/double/triple bonds, and test \u0394EN polarity thresholds!",
      worldWidth: 1680,
      worldHeight: 720,
      dampenerCharges: 99,
      isSandbox: true,
      atoms: [
        { element: "C", x: 560, y: 350 },
        { element: "O", x: 740, y: 350 },
        { element: "H", x: 410, y: 270 },
        { element: "H", x: 410, y: 430 },
        { element: "N", x: 1020, y: 350 },
        { element: "F", x: 1200, y: 350 }
      ],
      targets: []
    }
  ];

  // src/platform.ts
  var SAVE_KEY = "bonding_tug_of_war_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    unlockedLevel: 0,
    completedLevels: [],
    muted: false
  };
  var memoryStore = /* @__PURE__ */ new Map();
  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      memoryStore.set(key, value);
    }
  }
  async function loadSaveData() {
    try {
      const storage = window.pillowfort?.storage;
      let raw = null;
      if (storage) {
        raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 800))
        ]);
      } else {
        const str = safeLocalGet(SAVE_KEY);
        if (str) raw = JSON.parse(str);
      }
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_SAVE, completedLevels: [] };
      }
      const obj = raw;
      return {
        schemaVersion: 1,
        highScore: Number.isFinite(obj.highScore) ? Number(obj.highScore) : 0,
        unlockedLevel: Number.isFinite(obj.unlockedLevel) ? Math.max(0, Number(obj.unlockedLevel)) : 0,
        completedLevels: Array.isArray(obj.completedLevels) ? obj.completedLevels.filter((v) => typeof v === "number" && Number.isFinite(v)) : [],
        muted: Boolean(obj.muted)
      };
    } catch {
      return { ...DEFAULT_SAVE, completedLevels: [] };
    }
  }
  async function persistSaveData(data) {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        await storage.set(SAVE_KEY, data);
      } else {
        safeLocalSet(SAVE_KEY, JSON.stringify(data));
      }
    } catch {
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [SAVE_KEY]: getData() }), { intervalMs: 12e3 });
    }
    return () => {
    };
  }
  var HardwareGamepadPoller = class {
    prevBond = false;
    prevBreak = false;
    prevDampener = false;
    poll() {
      const out = {
        moveX: 0,
        moveY: 0,
        bondPressed: false,
        breakPressed: false,
        dampenerPressed: false
      };
      if (typeof navigator === "undefined" || !navigator.getGamepads) return out;
      const pads = navigator.getGamepads();
      for (const pad of pads) {
        if (!pad) continue;
        const ax0 = pad.axes[0] ?? 0;
        const ax1 = pad.axes[1] ?? 0;
        if (Math.abs(ax0) > 0.18) out.moveX = ax0;
        if (Math.abs(ax1) > 0.18) out.moveY = ax1;
        const bondDown = Boolean(pad.buttons[0]?.pressed);
        const breakDown = Boolean(pad.buttons[1]?.pressed);
        const dampDown = Boolean(pad.buttons[2]?.pressed || pad.buttons[3]?.pressed);
        if (bondDown && !this.prevBond) out.bondPressed = true;
        if (breakDown && !this.prevBreak) out.breakPressed = true;
        if (dampDown && !this.prevDampener) out.dampenerPressed = true;
        this.prevBond = bondDown;
        this.prevBreak = breakDown;
        this.prevDampener = dampDown;
        break;
      }
      return out;
    }
  };

  // src/chemistry.ts
  var ELEMENTS = {
    H: {
      symbol: "H",
      name: "Hydrogen",
      atomicNumber: 1,
      valenceElectrons: 1,
      targetShell: 2,
      electronegativity: 2.1,
      radius: 26,
      coreColor: "#38bdf8",
      accentColor: "#bae6fd",
      glowColor: "rgba(56, 189, 248, 0.45)"
    },
    C: {
      symbol: "C",
      name: "Carbon",
      atomicNumber: 6,
      valenceElectrons: 4,
      targetShell: 8,
      electronegativity: 2.5,
      radius: 34,
      coreColor: "#64748b",
      accentColor: "#e2e8f0",
      glowColor: "rgba(148, 163, 184, 0.4)"
    },
    N: {
      symbol: "N",
      name: "Nitrogen",
      atomicNumber: 7,
      valenceElectrons: 5,
      targetShell: 8,
      electronegativity: 3,
      radius: 33,
      coreColor: "#6366f1",
      accentColor: "#c7d2fe",
      glowColor: "rgba(99, 102, 241, 0.45)"
    },
    O: {
      symbol: "O",
      name: "Oxygen",
      atomicNumber: 8,
      valenceElectrons: 6,
      targetShell: 8,
      electronegativity: 3.5,
      radius: 32,
      coreColor: "#f43f5e",
      accentColor: "#fecdd3",
      glowColor: "rgba(244, 63, 94, 0.45)"
    },
    F: {
      symbol: "F",
      name: "Fluorine",
      atomicNumber: 9,
      valenceElectrons: 7,
      targetShell: 8,
      electronegativity: 4,
      radius: 30,
      coreColor: "#a3e635",
      accentColor: "#ecfccb",
      glowColor: "rgba(163, 230, 53, 0.45)"
    },
    Cl: {
      symbol: "Cl",
      name: "Chlorine",
      atomicNumber: 17,
      valenceElectrons: 7,
      targetShell: 8,
      electronegativity: 3,
      radius: 35,
      coreColor: "#10b981",
      accentColor: "#a7f3d0",
      glowColor: "rgba(16, 185, 129, 0.45)"
    },
    S: {
      symbol: "S",
      name: "Sulfur",
      atomicNumber: 16,
      valenceElectrons: 6,
      targetShell: 8,
      electronegativity: 2.5,
      radius: 35,
      coreColor: "#eab308",
      accentColor: "#fef08a",
      glowColor: "rgba(234, 179, 8, 0.45)"
    },
    P: {
      symbol: "P",
      name: "Phosphorus",
      atomicNumber: 15,
      valenceElectrons: 5,
      targetShell: 8,
      electronegativity: 2.1,
      radius: 35,
      coreColor: "#fb923c",
      accentColor: "#fed7aa",
      glowColor: "rgba(251, 146, 60, 0.45)"
    }
  };
  var SANDBOX_ELEMENTS = ["H", "C", "N", "O", "F", "Cl", "S", "P"];
  function computeBondPolarity(enA, enB) {
    const diff = enB - enA;
    const deltaEN = Math.round(Math.abs(diff) * 100) / 100;
    let polarity = "nonpolar";
    if (deltaEN >= 1.7) {
      polarity = "ionic";
    } else if (deltaEN >= 0.4) {
      polarity = "polar";
    }
    const pullDir = Math.abs(diff) < 0.05 ? 0 : diff > 0 ? 1 : -1;
    return { deltaEN, polarity, pullDir };
  }
  function getPolarityLabel(polarity) {
    if (polarity === "nonpolar") return "NONPOLAR";
    if (polarity === "polar") return "POLAR";
    return "IONIC PULL";
  }
  function getRestLength(order, rA, rB) {
    const base = rA + rB;
    if (order === 3) return base + 42;
    if (order === 2) return base + 56;
    return base + 74;
  }
  function getBondStiffness(order) {
    if (order === 3) return 15.5;
    if (order === 2) return 11.5;
    return 8;
  }
  function evaluateAtomOctets(atoms, bonds) {
    const bondOrderSum = /* @__PURE__ */ new Map();
    for (const a of atoms) {
      bondOrderSum.set(a.id, 0);
    }
    for (const b of bonds) {
      bondOrderSum.set(b.atomA, (bondOrderSum.get(b.atomA) ?? 0) + b.order);
      bondOrderSum.set(b.atomB, (bondOrderSum.get(b.atomB) ?? 0) + b.order);
    }
    for (const a of atoms) {
      const def = ELEMENTS[a.element];
      const orders = bondOrderSum.get(a.id) ?? 0;
      a.sharedElectrons = orders * 2;
      a.totalElectrons = def.valenceElectrons + orders;
      a.isSatisfied = a.totalElectrons === def.targetShell;
      a.isOverbonded = a.totalElectrons > def.targetShell;
    }
  }
  var SUBSCRIPTS = {
    "0": "\u2080",
    "1": "\u2081",
    "2": "\u2082",
    "3": "\u2083",
    "4": "\u2084",
    "5": "\u2085",
    "6": "\u2086",
    "7": "\u2087",
    "8": "\u2088",
    "9": "\u2089"
  };
  function toSubscript(n) {
    if (n <= 1) return "";
    return String(n).split("").map((d) => SUBSCRIPTS[d] ?? d).join("");
  }
  function formatFormula(comp) {
    const keys = Object.keys(comp);
    const order = ["C", "H", "N", "P", "S", "O", "Cl", "F"];
    const sorted = keys.sort((a, b) => {
      if (comp.C) {
        return order.indexOf(a) - order.indexOf(b);
      }
      if (comp.N && comp.H && keys.length === 2) {
        return a === "N" ? -1 : 1;
      }
      if (a === "H" && b !== "H") return -1;
      if (b === "H" && a !== "H") return 1;
      return order.indexOf(a) - order.indexOf(b);
    });
    return sorted.map((el) => `${el}${toSubscript(comp[el] ?? 0)}`).join("");
  }
  function analyzeMolecules(atoms, bonds, targets) {
    const atomMap = /* @__PURE__ */ new Map();
    const adj = /* @__PURE__ */ new Map();
    for (const a of atoms) {
      atomMap.set(a.id, a);
      adj.set(a.id, []);
    }
    for (const b of bonds) {
      adj.get(b.atomA)?.push(b);
      adj.get(b.atomB)?.push(b);
    }
    const visited = /* @__PURE__ */ new Set();
    const components = [];
    for (const a of atoms) {
      if (visited.has(a.id)) continue;
      const queue = [a.id];
      visited.add(a.id);
      const atomIds = [];
      const bondIdSet = /* @__PURE__ */ new Set();
      while (queue.length > 0) {
        const cur = queue.shift();
        atomIds.push(cur);
        const edges = adj.get(cur) ?? [];
        for (const e of edges) {
          bondIdSet.add(e.id);
          const next = e.atomA === cur ? e.atomB : e.atomA;
          if (!visited.has(next)) {
            visited.add(next);
            queue.push(next);
          }
        }
      }
      if (atomIds.length < 2) continue;
      const comp = {};
      let allSatisfied = true;
      let cx = 0;
      let cy = 0;
      for (const id of atomIds) {
        const atom = atomMap.get(id);
        comp[atom.element] = (comp[atom.element] ?? 0) + 1;
        if (!atom.isSatisfied || atom.isOverbonded) {
          allSatisfied = false;
        }
        cx += atom.x;
        cy += atom.y;
      }
      let hasHighStress = false;
      const bondIds = Array.from(bondIdSet);
      for (const bid of bondIds) {
        const bond = bonds.find((b) => b.id === bid);
        if (bond && bond.stress > 0.55) {
          hasHighStress = true;
        }
      }
      components.push({
        atomIds,
        bondIds,
        composition: comp,
        allSatisfied,
        hasHighStress,
        centerX: cx / atomIds.length,
        centerY: cy / atomIds.length,
        formula: formatFormula(comp)
      });
    }
    const usedComponents = /* @__PURE__ */ new Set();
    for (const t of targets) {
      t.satisfied = false;
      for (let i = 0; i < components.length; i++) {
        if (usedComponents.has(i)) continue;
        const c = components[i];
        if (!c.allSatisfied || c.hasHighStress) continue;
        if (compositionsMatch(c.composition, t.composition)) {
          t.satisfied = true;
          usedComponents.add(i);
          break;
        }
      }
    }
    return components;
  }
  function compositionsMatch(a, b) {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if ((a[k] ?? 0) !== (b[k] ?? 0)) return false;
    }
    return true;
  }

  // src/renderer.ts
  var LabRenderer = class {
    buttons = [];
    isCoarsePointer = false;
    showLevelMenu = false;
    hoverButtonId = null;
    muted = false;
    completedLevels = [];
    render(ctx, sim, w, h) {
      this.buttons = [];
      ctx.save();
      this.drawBackground(ctx, sim, w, h);
      ctx.save();
      const shakeX = sim.screenShake > 0 ? (Math.random() - 0.5) * sim.screenShake : 0;
      const shakeY = sim.screenShake > 0 ? (Math.random() - 0.5) * sim.screenShake : 0;
      ctx.scale(sim.camZoom, sim.camZoom);
      ctx.translate(-sim.camX + shakeX, -sim.camY + shakeY);
      this.drawWorldGrid(ctx, sim);
      this.drawDampeners(ctx, sim);
      this.drawShockwaves(ctx, sim);
      this.drawProximityPreview(ctx, sim);
      this.drawBonds(ctx, sim);
      this.drawDragTether(ctx, sim);
      this.drawAtoms(ctx, sim);
      this.drawOperator(ctx, sim);
      this.drawParticles(ctx, sim);
      this.drawCallouts(ctx, sim);
      ctx.restore();
      if (sim.screen === "title") {
        this.drawTitleOverlay(ctx, sim, w, h);
      } else {
        this.drawHud(ctx, sim, w, h);
        if (this.showLevelMenu) {
          this.drawLevelMenu(ctx, sim, w, h);
        } else if (sim.screen === "level_complete") {
          this.drawLevelCompleteOverlay(ctx, sim, w, h);
        }
      }
      ctx.restore();
    }
    drawBackground(ctx, sim, w, h) {
      const hueA = 222 - sim.bgHueShift * 48;
      const hueB = 232 - sim.bgHueShift * 44;
      const satA = 46 + sim.bgHueShift * 14;
      const lightA = 8 + sim.bgHueShift * 4;
      const lightB = 13 + sim.bgHueShift * 5;
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      grad.addColorStop(0, `hsl(${hueA.toFixed(1)}, ${satA.toFixed(1)}%, ${lightB.toFixed(1)}%)`);
      grad.addColorStop(1, `hsl(${hueB.toFixed(1)}, 48%, ${lightA.toFixed(1)}%)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      if (sim.bgHueShift > 0.05) {
        const aura = ctx.createRadialGradient(
          w * 0.5,
          h * 0.3,
          10,
          w * 0.5,
          h * 0.3,
          Math.max(w, h) * 0.65
        );
        aura.addColorStop(0, `rgba(52, 211, 153, ${(sim.bgHueShift * 0.14).toFixed(3)})`);
        aura.addColorStop(1, "rgba(52, 211, 153, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);
      }
    }
    drawWorldGrid(ctx, sim) {
      const step = 64;
      const worldW = sim.level.worldWidth;
      const worldH = sim.level.worldHeight;
      ctx.save();
      ctx.strokeStyle = `rgba(148, 163, 184, ${(0.06 + sim.bgHueShift * 0.03).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= worldW; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, worldH);
      }
      for (let y = 0; y <= worldH; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(worldW, y);
      }
      ctx.stroke();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.1 + sim.bgHueShift * 0.06).toFixed(3)})`;
      ctx.beginPath();
      for (let x = step * 2; x < worldW; x += step * 4) {
        for (let y = step * 2; y < worldH; y += step * 4) {
          ctx.moveTo(x - 6, y);
          ctx.lineTo(x + 6, y);
          ctx.moveTo(x, y - 6);
          ctx.lineTo(x, y + 6);
        }
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 64, worldW - 36, worldH - 120);
      ctx.restore();
    }
    drawDampeners(ctx, sim) {
      for (const d of sim.dampeners) {
        ctx.save();
        ctx.translate(d.x, d.y);
        const pulse = 1 + Math.sin(d.pulsePhase) * 0.035;
        const r = d.radius * pulse;
        const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, r);
        grad.addColorStop(0, "rgba(45, 212, 191, 0.22)");
        grad.addColorStop(0.75, "rgba(45, 212, 191, 0.08)");
        grad.addColorStop(1, "rgba(45, 212, 191, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(45, 212, 191, 0.55)";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#0f292e";
        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = Math.PI / 3 * i + d.pulsePhase * 0.2;
          const hx = Math.cos(ang) * 14;
          const hy = Math.sin(ang) * 14;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#5eead4";
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawShockwaves(ctx, sim) {
      for (const sw of sim.shockwaves) {
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, sw.alpha * 0.75);
        ctx.lineWidth = sw.dampened ? 2.5 : 4;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawProximityPreview(ctx, sim) {
      if (sim.screen !== "playing" || sim.dragAtomId !== null) return;
      const pair = sim.getNearestAtomPairToOperator(230);
      if (!pair) return;
      const [a, b] = pair;
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawDragTether(ctx, sim) {
      if (sim.dragAtomId === null) return;
      const a = sim.getAtomById(sim.dragAtomId);
      if (!a) return;
      const targetAtom = sim.hoverAtomId !== null && sim.hoverAtomId !== a.id ? sim.getAtomById(sim.hoverAtomId) : null;
      const tx = targetAtom ? targetAtom.x : sim.pointerWorldX;
      const ty = targetAtom ? targetAtom.y : sim.pointerWorldY;
      ctx.save();
      ctx.strokeStyle = targetAtom ? "#34d399" : "#38bdf8";
      ctx.lineWidth = targetAtom ? 4 : 2.5;
      ctx.setLineDash(targetAtom ? [] : [8, 6]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      if (targetAtom) {
        ctx.strokeStyle = "rgba(52, 211, 153, 0.65)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(targetAtom.x, targetAtom.y, targetAtom.radius + 14, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawBonds(ctx, sim) {
      for (const bond of sim.bonds) {
        const a = sim.getAtomById(bond.atomA);
        const b = sim.getAtomById(bond.atomB);
        if (!a || !b) continue;
        this.drawSingleBond(ctx, sim, bond, a, b);
      }
    }
    drawSingleBond(ctx, sim, bond, a, b) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const angle = Math.atan2(dy, dx);
      const stressT = Math.min(1, bond.stress * 1.15);
      const baseColor = bond.polarity === "ionic" ? [249, 115, 22] : bond.polarity === "polar" ? [99, 102, 241] : [56, 189, 248];
      const hazardColor = [249, 115, 22];
      const r = Math.round(baseColor[0] + (hazardColor[0] - baseColor[0]) * stressT);
      const g = Math.round(baseColor[1] + (hazardColor[1] - baseColor[1]) * stressT);
      const bl = Math.round(baseColor[2] + (hazardColor[2] - baseColor[2]) * stressT);
      const mainRgb = `${r}, ${g}, ${bl}`;
      const wobbleOffset = bond.wobbleAmp > 0.2 ? Math.sin(sim.elapsed * 26 + bond.id * 1.7) * bond.wobbleAmp : 0;
      const skewAmount = bond.pullDir * Math.min(0.42, bond.deltaEN * 0.22);
      const cloudCenterX = dist * (0.5 + skewAmount * 0.55);
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(angle);
      const bulbA = (18 + bond.order * 5) * (1 - skewAmount * 0.85);
      const bulbB = (18 + bond.order * 5) * (1 + skewAmount * 0.95);
      const waist = 13 + bond.order * 4 + Math.abs(wobbleOffset) * 0.3;
      const cloudGrad = ctx.createLinearGradient(0, 0, dist, 0);
      if (bond.pullDir > 0) {
        cloudGrad.addColorStop(0, `rgba(${mainRgb}, 0.14)`);
        cloudGrad.addColorStop(0.55, `rgba(${mainRgb}, 0.34)`);
        cloudGrad.addColorStop(1, `rgba(${mainRgb}, 0.52)`);
      } else if (bond.pullDir < 0) {
        cloudGrad.addColorStop(0, `rgba(${mainRgb}, 0.52)`);
        cloudGrad.addColorStop(0.45, `rgba(${mainRgb}, 0.34)`);
        cloudGrad.addColorStop(1, `rgba(${mainRgb}, 0.14)`);
      } else {
        cloudGrad.addColorStop(0, `rgba(${mainRgb}, 0.28)`);
        cloudGrad.addColorStop(0.5, `rgba(${mainRgb}, 0.40)`);
        cloudGrad.addColorStop(1, `rgba(${mainRgb}, 0.28)`);
      }
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.moveTo(a.radius * 0.55, -bulbA * 0.55);
      ctx.bezierCurveTo(
        dist * 0.32,
        -bulbA + wobbleOffset * 0.7,
        dist * 0.68,
        -bulbB + wobbleOffset * 0.7,
        dist - b.radius * 0.55,
        -bulbB * 0.55
      );
      ctx.lineTo(dist - b.radius * 0.55, bulbB * 0.55);
      ctx.bezierCurveTo(
        dist * 0.68,
        bulbB + wobbleOffset * 0.7,
        dist * 0.32,
        bulbA + wobbleOffset * 0.7,
        a.radius * 0.55,
        bulbA * 0.55
      );
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(${mainRgb}, ${bond.id === sim.hoverBondId ? 0.9 : 0.45})`;
      ctx.lineWidth = bond.id === sim.hoverBondId ? 2.5 : 1.5;
      ctx.stroke();
      const spacing = bond.order === 1 ? 0 : bond.order === 2 ? 9 : 8.5;
      for (let k = 0; k < bond.order; k++) {
        const trackY = (k - (bond.order - 1) / 2) * spacing;
        ctx.strokeStyle = `rgba(${mainRgb}, 0.85)`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(a.radius * 0.75, trackY);
        ctx.quadraticCurveTo(cloudCenterX, trackY + wobbleOffset, dist - b.radius * 0.75, trackY);
        ctx.stroke();
        for (let eIdx = 0; eIdx < 2; eIdx++) {
          const phase = bond.electronPhase + k * 2.1 + eIdx * Math.PI;
          const rawT = 0.5 + Math.sin(phase) * 0.28;
          const biasedT = Math.max(0.2, Math.min(0.8, rawT + skewAmount * 0.42));
          const ex = biasedT * dist;
          const ey = trackY + Math.cos(phase) * 3.2 + wobbleOffset * (1 - Math.abs(biasedT - 0.5) * 2);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex, ey, 3.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${mainRgb}, 0.9)`;
          ctx.beginPath();
          ctx.arc(ex, ey, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (bond.pullDir !== 0 && bond.deltaEN >= 0.4) {
        const arrowY = -(Math.max(bulbA, bulbB) + 15);
        const halfLen = Math.min(34, dist * 0.24);
        const midX = dist * 0.5;
        const startX = bond.pullDir > 0 ? midX - halfLen : midX + halfLen;
        const endX = bond.pullDir > 0 ? midX + halfLen : midX - halfLen;
        const dir = bond.pullDir;
        ctx.strokeStyle = bond.polarity === "ionic" ? "#fb923c" : "#e0e7ff";
        ctx.fillStyle = bond.polarity === "ionic" ? "#fb923c" : "#e0e7ff";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(startX, arrowY);
        ctx.lineTo(endX, arrowY);
        ctx.stroke();
        const crossX = startX + dir * 7;
        ctx.beginPath();
        ctx.moveTo(crossX, arrowY - 5);
        ctx.lineTo(crossX, arrowY + 5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(endX, arrowY);
        ctx.lineTo(endX - dir * 8, arrowY - 4.5);
        ctx.lineTo(endX - dir * 8, arrowY + 4.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const labelSign = perpY >= 0 ? 1 : -1;
      const lx = mx + perpX * (waist + 36) * labelSign;
      const ly = my + perpY * (waist + 36) * labelSign;
      const pillText = `\u0394EN ${bond.deltaEN.toFixed(1)} \xB7 ${getPolarityLabel(bond.polarity)}`;
      ctx.save();
      ctx.font = "700 11px SpaceMono, monospace";
      const tw = ctx.measureText(pillText).width;
      const pw = tw + 14;
      const ph = 20;
      ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
      ctx.strokeStyle = `rgba(${mainRgb}, 0.85)`;
      ctx.lineWidth = 1.4;
      roundRect(ctx, lx - pw * 0.5, ly - ph * 0.5, pw, ph, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = bond.polarity === "ionic" ? "#fdba74" : "#e2e8f0";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pillText, lx, ly + 0.5);
      if (bond.pullDir !== 0 && bond.deltaEN >= 0.4) {
        const plusAtom = bond.pullDir > 0 ? a : b;
        const minusAtom = bond.pullDir > 0 ? b : a;
        ctx.font = "700 12px ChakraPetch, sans-serif";
        ctx.fillStyle = "#38bdf8";
        ctx.fillText("\u03B4+", plusAtom.x, plusAtom.y - plusAtom.radius - 20);
        ctx.fillStyle = bond.polarity === "ionic" ? "#fb923c" : "#c084fc";
        ctx.fillText("\u03B4\u2212", minusAtom.x, minusAtom.y - minusAtom.radius - 20);
      }
      ctx.restore();
    }
    drawAtoms(ctx, sim) {
      for (const atom of sim.atoms) {
        const def = ELEMENTS[atom.element];
        const isHovered = atom.id === sim.hoverAtomId || atom.id === sim.dragAtomId;
        ctx.save();
        ctx.translate(atom.x, atom.y);
        const haloColor = atom.isOverbonded ? "rgba(239, 68, 68, 0.42)" : atom.isSatisfied ? "rgba(52, 211, 153, 0.36)" : def.glowColor;
        const haloR = atom.radius + (atom.isSatisfied ? 22 + Math.sin(atom.pulseTimer) * 3 : 16);
        const halo = ctx.createRadialGradient(0, 0, atom.radius * 0.4, 0, 0, haloR);
        halo.addColorStop(0, haloColor);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, haloR, 0, Math.PI * 2);
        ctx.fill();
        const shellR = atom.radius + 10;
        ctx.strokeStyle = atom.isOverbonded ? "#f97316" : atom.isSatisfied ? "#34d399" : isHovered ? "#38bdf8" : "rgba(148, 163, 184, 0.42)";
        ctx.lineWidth = atom.isSatisfied || isHovered ? 2.4 : 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, shellR, 0, Math.PI * 2);
        ctx.stroke();
        const slots = def.targetShell;
        const filled = Math.min(slots, atom.totalElectrons);
        const overflow = Math.max(0, atom.totalElectrons - slots);
        for (let i = 0; i < slots; i++) {
          const ang = Math.PI * 2 * i / slots - Math.PI / 2 + sim.elapsed * 0.25;
          const sx = Math.cos(ang) * shellR;
          const sy = Math.sin(ang) * shellR;
          if (i < filled) {
            ctx.fillStyle = atom.isOverbonded ? "#f97316" : atom.isSatisfied ? "#34d399" : "#7dd3fc";
            ctx.beginPath();
            ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = "#0f172a";
            ctx.strokeStyle = "rgba(226, 232, 240, 0.65)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        for (let i = 0; i < overflow; i++) {
          const ang = Math.PI * 2 * i / Math.max(1, overflow) + sim.elapsed * 3.5;
          const sx = Math.cos(ang) * (shellR + 7);
          const sy = Math.sin(ang) * (shellR + 7);
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(sx, sy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        const coreGrad = ctx.createRadialGradient(
          -atom.radius * 0.3,
          -atom.radius * 0.3,
          2,
          0,
          0,
          atom.radius
        );
        coreGrad.addColorStop(0, def.accentColor);
        coreGrad.addColorStop(0.55, def.coreColor);
        coreGrad.addColorStop(1, "#0f172a");
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(0, 0, atom.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = atom.isSatisfied ? "#34d399" : atom.isOverbonded ? "#ef4444" : isHovered ? "#ffffff" : "rgba(255,255,255,0.45)";
        ctx.lineWidth = isHovered ? 2.8 : 1.8;
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = `700 ${atom.radius > 30 ? 20 : 17}px ChakraPetch, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(atom.element, 0, -4);
        ctx.fillStyle = "rgba(241, 245, 249, 0.92)";
        ctx.font = "700 10px SpaceMono, monospace";
        ctx.fillText(`EN ${def.electronegativity.toFixed(1)}`, 0, 12);
        const statusText = atom.isOverbonded ? `${atom.totalElectrons}/${def.targetShell} !` : `${atom.totalElectrons}/${def.targetShell} e\u207B`;
        ctx.font = "700 10px SpaceMono, monospace";
        ctx.fillStyle = atom.isOverbonded ? "#fb923c" : atom.isSatisfied ? "#34d399" : "#94a3b8";
        ctx.fillText(statusText, 0, shellR + 14);
        ctx.restore();
      }
    }
    drawOperator(ctx, sim) {
      const op = sim.operator;
      ctx.save();
      ctx.translate(op.x, op.y);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, op.radius + 7 + Math.sin(sim.elapsed * 5) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(op.angle);
      if (op.thrust > 0.05) {
        const tLen = 10 + op.thrust * 18;
        const tGrad = ctx.createLinearGradient(-op.radius, 0, -op.radius - tLen, 0);
        tGrad.addColorStop(0, "rgba(56, 189, 248, 0.85)");
        tGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = tGrad;
        ctx.beginPath();
        ctx.moveTo(-op.radius + 4, -6);
        ctx.lineTo(-op.radius - tLen, 0);
        ctx.lineTo(-op.radius + 4, 6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(op.radius + 4, 0);
      ctx.lineTo(-op.radius + 4, -op.radius * 0.78);
      ctx.lineTo(-op.radius * 0.45, 0);
      ctx.lineTo(-op.radius + 4, op.radius * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = sim.activeTool === "dampener" ? "#2dd4bf" : sim.activeTool === "break" ? "#fb923c" : "#7dd3fc";
      ctx.beginPath();
      ctx.arc(2, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawParticles(ctx, sim) {
      for (const p of sim.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawCallouts(ctx, sim) {
      for (const c of sim.callouts) {
        const alpha = Math.min(1, c.life / c.maxLife * 1.4);
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "700 15px ChakraPetch, sans-serif";
        ctx.fillStyle = "#0b1120";
        ctx.fillText(c.text, c.x + 1, c.y + 1);
        ctx.fillStyle = c.color;
        ctx.fillText(c.text, c.x, c.y);
        if (c.subtext) {
          ctx.font = "700 11px SpaceMono, monospace";
          ctx.fillStyle = "#e2e8f0";
          ctx.fillText(c.subtext, c.x, c.y + 16);
        }
        ctx.restore();
      }
    }
    drawHud(ctx, sim, w, h) {
      const isCompact = w < 900;
      const pad = isCompact ? 12 : 18;
      const topLeftSafe = this.isCoarsePointer ? 60 : pad;
      const levelLabel = sim.level.title;
      ctx.save();
      ctx.font = `700 ${isCompact ? 14 : 16}px ChakraPetch, sans-serif`;
      const lvlW = Math.min(w * 0.34, ctx.measureText(levelLabel).width + 28);
      ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, topLeftSafe, pad, lvlW, 38, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(levelLabel, topLeftSafe + 14, pad + 19);
      if (sim.targets.length > 0) {
        const pillH = 36;
        const gap = 8;
        const pillWidths = sim.targets.map((t) => {
          ctx.font = "700 14px SpaceMono, monospace";
          return Math.max(76, ctx.measureText(`${t.formula} \u25CB`).width + 24);
        });
        const totalW = pillWidths.reduce((a, b) => a + b, 0) + gap * (sim.targets.length - 1);
        let startX = Math.max(topLeftSafe + lvlW + 12, (w - totalW) * 0.5);
        const rightReserve = 240;
        if (startX + totalW > w - rightReserve) {
          startX = Math.max(topLeftSafe + lvlW + 8, w - rightReserve - totalW);
        }
        sim.targets.forEach((t, i) => {
          const pw = pillWidths[i];
          ctx.fillStyle = t.satisfied ? "rgba(16, 185, 129, 0.24)" : "rgba(15, 23, 42, 0.84)";
          ctx.strokeStyle = t.satisfied ? "#34d399" : "rgba(148, 163, 184, 0.45)";
          ctx.lineWidth = t.satisfied ? 2 : 1.4;
          roundRect(ctx, startX, pad + 1, pw, pillH, 18);
          ctx.fill();
          ctx.stroke();
          ctx.font = "700 14px SpaceMono, monospace";
          ctx.fillStyle = t.satisfied ? "#6ee7b7" : "#e2e8f0";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${t.formula} ${t.satisfied ? "\u2713" : "\u25CB"}`, startX + pw * 0.5, pad + 19);
          startX += pw + gap;
        });
      }
      const btnH = 38;
      let rx = w - pad;
      const muteBtn = this.addButton(rx - 44, pad, 44, btnH, "mute", this.muted ? "\u{1F507}" : "\u{1F50A}");
      rx -= 52;
      const resetBtn = this.addButton(rx - 44, pad, 44, btnH, "reset", "\u21BA");
      rx -= 52;
      const levelsBtn = this.addButton(rx - 74, pad, 74, btnH, "levels", "LABS");
      rx -= 82;
      const scoreStr = `PTS ${sim.score}`;
      ctx.font = "700 14px SpaceMono, monospace";
      const scoreW = Math.max(82, ctx.measureText(scoreStr).width + 20);
      ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 1.4;
      roundRect(ctx, rx - scoreW, pad, scoreW, btnH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(scoreStr, rx - scoreW * 0.5, pad + 19);
      this.drawUiButton(ctx, muteBtn);
      this.drawUiButton(ctx, resetBtn);
      this.drawUiButton(ctx, levelsBtn);
      const botY = h - pad - 46;
      if (!sim.level.isSandbox) {
        const hintText = this.isCoarsePointer ? "Drag atom\u2192atom to bond \xB7 Tap space to glide" : sim.level.hint;
        ctx.font = `400 ${isCompact ? 12 : 13}px ChakraPetch, sans-serif`;
        const maxHintW = Math.max(240, w - 380);
        const clippedHint = truncateText(ctx, hintText, maxHintW - 24);
        const plateW = Math.min(maxHintW, ctx.measureText(clippedHint).width + 24);
        ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
        ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
        ctx.lineWidth = 1.2;
        roundRect(ctx, pad, botY + 8, plateW, 38, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#cbd5e1";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(clippedHint, pad + 12, botY + 27);
      } else {
        let sx = pad;
        const elBtnW = isCompact ? 38 : 44;
        for (const el of SANDBOX_ELEMENTS) {
          const def = ELEMENTS[el];
          const b = this.addButton(sx, botY, elBtnW, 44, `spawn_${el}`, `+${el}`, void 0, false, false, def.coreColor);
          this.drawUiButton(ctx, b);
          sx += elBtnW + 6;
        }
      }
      let bx = w - pad;
      const dampLabel = sim.level.isSandbox ? "DAMPEN \u221E" : `DAMPEN (${sim.dampenerCharges})`;
      const dampW = isCompact ? 102 : 118;
      const dampBtn = this.addButton(
        bx - dampW,
        botY,
        dampW,
        44,
        "tool_dampener",
        dampLabel,
        void 0,
        sim.activeTool === "dampener",
        sim.dampenerCharges <= 0 && !sim.level.isSandbox,
        "#2dd4bf"
      );
      bx -= dampW + 8;
      const breakW = isCompact ? 76 : 86;
      const breakBtn = this.addButton(
        bx - breakW,
        botY,
        breakW,
        44,
        "tool_break",
        "BREAK",
        void 0,
        sim.activeTool === "break",
        false,
        "#f97316"
      );
      bx -= breakW + 8;
      const bondW = isCompact ? 76 : 86;
      const bondBtn = this.addButton(
        bx - bondW,
        botY,
        bondW,
        44,
        "tool_tether",
        "BOND",
        void 0,
        sim.activeTool === "tether",
        false,
        "#38bdf8"
      );
      this.drawUiButton(ctx, dampBtn);
      this.drawUiButton(ctx, breakBtn);
      this.drawUiButton(ctx, bondBtn);
      if (!isCompact) {
        const legText = "\u0394EN: <0.4 Nonpolar  |  0.4\u20131.6 Polar  |  \u22651.7 Ionic Pull";
        ctx.font = "700 11px SpaceMono, monospace";
        const lw = ctx.measureText(legText).width + 20;
        ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
        ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
        ctx.lineWidth = 1;
        roundRect(ctx, w - pad - lw, botY - 28, lw, 22, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(legText, w - pad - lw * 0.5, botY - 17);
      }
      ctx.restore();
    }
    drawTitleOverlay(ctx, _sim, w, h) {
      ctx.save();
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      vig.addColorStop(0, "rgba(11, 17, 32, 0.52)");
      vig.addColorStop(1, "rgba(11, 17, 32, 0.86)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.46;
      const isSmall = h < 480 || w < 700;
      const badge = "HS CHEMISTRY \xB7 COVALENT BONDING & POLARITY";
      ctx.font = `700 ${isSmall ? 11 : 13}px SpaceMono, monospace`;
      const bw = ctx.measureText(badge).width + 26;
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, cx - bw * 0.5, cy - (isSmall ? 95 : 126), bw, 28, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7dd3fc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badge, cx, cy - (isSmall ? 81 : 112));
      ctx.font = `700 ${isSmall ? 34 : 52}px ChakraPetch, sans-serif`;
      ctx.fillStyle = "#0b1120";
      ctx.fillText("BONDING TUG OF WAR", cx + 2, cy - (isSmall ? 46 : 62) + 2);
      ctx.fillStyle = "#f8fafc";
      ctx.fillText("BONDING TUG OF WAR", cx, cy - (isSmall ? 46 : 62));
      ctx.font = `400 ${isSmall ? 14 : 18}px ChakraPetch, sans-serif`;
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(
        "Share electron pairs, satisfy octets, and balance electronegativity pull.",
        cx,
        cy - (isSmall ? 12 : 16)
      );
      const btnW = isSmall ? 164 : 190;
      const btnH = isSmall ? 48 : 54;
      const playBtn = this.addButton(
        cx - btnW - 10,
        cy + (isSmall ? 18 : 26),
        btnW,
        btnH,
        "start_play",
        "START LAB",
        void 0,
        true,
        false,
        "#38bdf8"
      );
      const sandboxBtn = this.addButton(
        cx + 10,
        cy + (isSmall ? 18 : 26),
        btnW,
        btnH,
        "start_sandbox",
        "SANDBOX",
        void 0,
        false,
        false,
        "#2dd4bf"
      );
      this.drawUiButton(ctx, playBtn, true);
      this.drawUiButton(ctx, sandboxBtn, true);
      const ctrlText = this.isCoarsePointer ? "Drag between atoms to bond \xB7 Tap space to glide \xB7 Place Polarity Dampeners" : "WASD / Arrows: Glide  \xB7  Drag Atom\u2192Atom or SPACE: Bond  \xB7  Right-Click / Q: Break  \xB7  F / Shift: Dampener";
      ctx.font = `400 ${isSmall ? 12 : 14}px ChakraPetch, sans-serif`;
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(ctrlText, cx, h - (isSmall ? 26 : 38));
      ctx.restore();
    }
    drawLevelCompleteOverlay(ctx, sim, w, h) {
      ctx.save();
      ctx.fillStyle = "rgba(11, 17, 32, 0.65)";
      ctx.fillRect(0, 0, w, h);
      const cardW = Math.min(460, w - 40);
      const cardH = Math.min(270, h - 48);
      const cx = w * 0.5;
      const cy = h * 0.5;
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2.5;
      roundRect(ctx, cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 18);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 13px SpaceMono, monospace";
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText("ALL OCTETS SATISFIED", cx, cy - cardH * 0.5 + 36);
      ctx.font = "700 30px ChakraPetch, sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText("MOLECULES STABILIZED!", cx, cy - 36);
      ctx.font = "400 16px ChakraPetch, sans-serif";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(
        `${sim.level.title} Complete \xB7 Score: ${sim.score}`,
        cx,
        cy + 8
      );
      const hasNext = sim.levelIndex < LEVELS.length - 1;
      const nextLabel = hasNext ? LEVELS[sim.levelIndex + 1].isSandbox ? "FREE SANDBOX" : "NEXT LEVEL" : "PLAY AGAIN";
      const btnW = 160;
      const btnH = 46;
      const nextBtn = this.addButton(
        cx + 8,
        cy + cardH * 0.5 - 68,
        btnW,
        btnH,
        "next_level",
        nextLabel,
        void 0,
        true,
        false,
        "#34d399"
      );
      const replayBtn = this.addButton(
        cx - btnW - 8,
        cy + cardH * 0.5 - 68,
        btnW,
        btnH,
        "replay_level",
        "REPLAY",
        void 0,
        false,
        false,
        "#38bdf8"
      );
      this.drawUiButton(ctx, replayBtn, true);
      this.drawUiButton(ctx, nextBtn, true);
      ctx.restore();
    }
    drawLevelMenu(ctx, sim, w, h) {
      ctx.save();
      ctx.fillStyle = "rgba(11, 17, 32, 0.78)";
      ctx.fillRect(0, 0, w, h);
      const panelW = Math.min(540, w - 36);
      const panelH = Math.min(430, h - 40);
      const px = (w - panelW) * 0.5;
      const py = (h - panelH) * 0.5;
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 2;
      roundRect(ctx, px, py, panelW, panelH, 16);
      ctx.fill();
      ctx.stroke();
      ctx.font = "700 22px ChakraPetch, sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("SELECT CHEMISTRY LAB", px + 22, py + 32);
      const closeBtn = this.addButton(px + panelW - 56, py + 14, 38, 36, "close_levels", "\u2715");
      this.drawUiButton(ctx, closeBtn);
      const rowH = Math.min(52, (panelH - 76) / LEVELS.length - 6);
      LEVELS.forEach((lvl, idx) => {
        const ry = py + 62 + idx * (rowH + 6);
        const done = this.completedLevels.includes(idx);
        const active = sim.levelIndex === idx;
        const b = this.addButton(
          px + 20,
          ry,
          panelW - 40,
          rowH,
          `select_level_${idx}`,
          `${lvl.title}${done ? "  \u2713" : ""}`,
          lvl.subtitle,
          active,
          false,
          done ? "#34d399" : "#38bdf8"
        );
        this.drawUiButton(ctx, b, false, true);
      });
      ctx.restore();
    }
    addButton(x, y, w, h, id, label, sublabel, active = false, disabled = false, accent = "#38bdf8") {
      const rect = { id, x, y, w, h, label, sublabel, active, disabled, accent };
      this.buttons.push(rect);
      return rect;
    }
    drawUiButton(ctx, btn, large = false, leftAlign = false) {
      const hovered = this.hoverButtonId === btn.id && !btn.disabled;
      const accent = btn.accent ?? "#38bdf8";
      ctx.save();
      ctx.fillStyle = btn.disabled ? "rgba(15, 23, 42, 0.45)" : btn.active ? hexToRgba(accent, hovered ? 0.34 : 0.24) : hovered ? "rgba(30, 41, 59, 0.94)" : "rgba(15, 23, 42, 0.86)";
      ctx.strokeStyle = btn.disabled ? "rgba(100, 116, 139, 0.3)" : btn.active || hovered ? accent : "rgba(148, 163, 184, 0.4)";
      ctx.lineWidth = btn.active || hovered ? 2 : 1.4;
      roundRect(ctx, btn.x, btn.y, btn.w, btn.h, large ? 12 : 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = btn.disabled ? "#64748b" : btn.active ? "#ffffff" : "#e2e8f0";
      ctx.font = `700 ${large ? 17 : 13}px ChakraPetch, sans-serif`;
      ctx.textBaseline = "middle";
      if (leftAlign) {
        ctx.textAlign = "left";
        ctx.fillText(btn.label, btn.x + 14, btn.y + (btn.sublabel ? btn.h * 0.36 : btn.h * 0.5));
        if (btn.sublabel) {
          ctx.font = "400 12px ChakraPetch, sans-serif";
          ctx.fillStyle = "#94a3b8";
          ctx.fillText(btn.sublabel, btn.x + 14, btn.y + btn.h * 0.72);
        }
      } else {
        ctx.textAlign = "center";
        ctx.fillText(btn.label, btn.x + btn.w * 0.5, btn.y + btn.h * 0.5 + 0.5);
      }
      ctx.restore();
    }
    hitTestButton(sx, sy) {
      for (let i = this.buttons.length - 1; i >= 0; i--) {
        const b = this.buttons[i];
        if (!b.disabled && sx >= b.x && sx <= b.x + b.w && sy >= b.y && sy <= b.y + b.h) {
          return b;
        }
      }
      return null;
    }
  };
  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
  function truncateText(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    let out = text;
    while (out.length > 4 && ctx.measureText(out + "\u2026").width > maxW) {
      out = out.slice(0, -1);
    }
    return out + "\u2026";
  }
  function hexToRgba(hex, alpha) {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return `rgba(56, 189, 248, ${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // src/simulation.ts
  var BondingSimulation = class {
    screen = "title";
    levelIndex = 0;
    level = LEVELS[0];
    score = 0;
    lives = 3;
    elapsed = 0;
    paused = false;
    atoms = [];
    bonds = [];
    dampeners = [];
    shockwaves = [];
    particles = [];
    callouts = [];
    targets = [];
    components = [];
    operator = {
      x: 420,
      y: 360,
      vx: 0,
      vy: 0,
      angle: 0,
      radius: 20,
      targetX: null,
      targetY: null,
      thrust: 0
    };
    dampenerCharges = 2;
    activeTool = "tether";
    // Camera state (world top-left and zoom)
    camX = 0;
    camY = 0;
    camZoom = 1;
    viewWidth = 1280;
    viewHeight = 720;
    // Hue shift (0 = cool indigo lab, 1 = serene emerald-teal stabilized)
    bgHueShift = 0;
    targetHueShift = 0;
    screenShake = 0;
    levelCompleteTimer = 0;
    stabilizedHoldTimer = 0;
    // Interactive tether drag preview
    dragAtomId = null;
    pointerWorldX = 0;
    pointerWorldY = 0;
    hoverAtomId = null;
    hoverBondId = null;
    // Input flags
    keys = {
      up: false,
      down: false,
      left: false,
      right: false
    };
    gamepadMoveX = 0;
    gamepadMoveY = 0;
    nextId = 1;
    prevSatisfiedSet = /* @__PURE__ */ new Set();
    audio;
    callbacks;
    constructor(audio, callbacks = {}) {
      this.audio = audio;
      this.callbacks = callbacks;
      this.loadLevel(0, false);
      this.setupTitleDemo();
    }
    /**
     * Pre-bond a couple of molecules on the title screen so the live animated
     * backdrop immediately shows stretchy glowing electron clouds and dipole arrows.
     */
    setupTitleDemo() {
      this.screen = "title";
      if (this.atoms.length >= 4) {
        this.formBond(this.atoms[0].id, this.atoms[1].id, true);
        this.formBond(this.atoms[2].id, this.atoms[3].id, true);
      }
    }
    startGame(levelIndex = 0) {
      this.score = 0;
      this.lives = 3;
      this.loadLevel(levelIndex, true);
      this.screen = "playing";
      this.paused = false;
    }
    loadLevel(index, announce = true) {
      const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.levelIndex = safeIdx;
      this.level = LEVELS[safeIdx];
      this.atoms = [];
      this.bonds = [];
      this.dampeners = [];
      this.shockwaves = [];
      this.particles = [];
      this.callouts = [];
      this.prevSatisfiedSet.clear();
      this.nextId = 1;
      this.dampenerCharges = this.level.dampenerCharges;
      this.activeTool = "tether";
      this.dragAtomId = null;
      this.stabilizedHoldTimer = 0;
      this.levelCompleteTimer = 0;
      this.bgHueShift = 0;
      this.targetHueShift = 0;
      this.targets = this.level.targets.map((t) => ({
        ...t,
        composition: { ...t.composition },
        satisfied: false
      }));
      for (const spawn of this.level.atoms) {
        this.spawnAtom(spawn.element, spawn.x, spawn.y);
      }
      const startX = this.atoms.length > 0 ? this.atoms[0].x + 90 : this.level.worldWidth * 0.35;
      const startY = this.level.worldHeight * 0.5;
      this.operator = {
        x: startX,
        y: startY,
        vx: 0,
        vy: 0,
        angle: 0,
        radius: 20,
        targetX: null,
        targetY: null,
        thrust: 0
      };
      evaluateAtomOctets(this.atoms, this.bonds);
      this.components = analyzeMolecules(this.atoms, this.bonds, this.targets);
      this.snapCamera();
      if (announce && this.screen === "playing") {
        this.addCallout(
          this.operator.x,
          this.operator.y - 60,
          this.level.title,
          this.level.subtitle,
          "#38bdf8"
        );
      }
    }
    spawnAtom(element, x, y) {
      const def = ELEMENTS[element];
      const atom = {
        id: this.nextId++,
        element,
        x,
        y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        radius: def.radius,
        sharedElectrons: 0,
        totalElectrons: def.valenceElectrons,
        isSatisfied: false,
        isOverbonded: false,
        stress: 0,
        wobblePhase: Math.random() * Math.PI * 2,
        pulseTimer: 0
      };
      this.atoms.push(atom);
      evaluateAtomOctets(this.atoms, this.bonds);
      return atom;
    }
    getAtomById(id) {
      return this.atoms.find((a) => a.id === id);
    }
    findBondBetween(idA, idB) {
      return this.bonds.find(
        (b) => b.atomA === idA && b.atomB === idB || b.atomA === idB && b.atomB === idA
      );
    }
    /**
     * Form a new covalent bond or upgrade single -> double -> triple.
     */
    formBond(idA, idB, silent = false) {
      if (idA === idB) return false;
      const atomA = this.getAtomById(idA);
      const atomB = this.getAtomById(idB);
      if (!atomA || !atomB) return false;
      const existing = this.findBondBetween(idA, idB);
      if (existing) {
        if (existing.order >= 3) {
          if (!silent) {
            this.addCallout(
              (atomA.x + atomB.x) / 2,
              (atomA.y + atomB.y) / 2 - 24,
              "MAX TRIPLE BOND",
              void 0,
              "#fbbf24"
            );
          }
          return false;
        }
        existing.order = existing.order + 1;
        existing.createdAt = this.elapsed;
        if (!silent) {
          this.audio.playBondSnap(existing.order);
          this.emitBondParticles(atomA, atomB, existing.order === 3 ? "#c084fc" : "#38bdf8", 14);
          const label = existing.order === 2 ? "DOUBLE BOND" : "TRIPLE BOND";
          this.addCallout(
            (atomA.x + atomB.x) / 2,
            (atomA.y + atomB.y) / 2 - 28,
            label,
            `\u0394EN ${existing.deltaEN.toFixed(1)}`,
            "#38bdf8"
          );
        }
        this.recomputeChemistry(!silent);
        return true;
      }
      const defA = ELEMENTS[atomA.element];
      const defB = ELEMENTS[atomB.element];
      const { deltaEN, polarity, pullDir } = computeBondPolarity(
        defA.electronegativity,
        defB.electronegativity
      );
      const mx = (atomA.x + atomB.x) * 0.5;
      const my = (atomA.y + atomB.y) * 0.5;
      const alreadyDampened = this.dampeners.some(
        (d) => Math.hypot(mx - d.x, my - d.y) <= d.radius
      );
      const bond = {
        id: this.nextId++,
        atomA: idA,
        atomB: idB,
        order: 1,
        deltaEN,
        polarity,
        pullDir,
        stress: polarity === "ionic" && !alreadyDampened ? 0.62 : 0,
        wobbleAmp: 0,
        wobbleTimer: 0,
        shockCooldown: 1,
        dampened: alreadyDampened,
        electronPhase: Math.random() * Math.PI * 2,
        createdAt: this.elapsed
      };
      this.bonds.push(bond);
      if (!silent) {
        this.audio.playBondSnap(1);
        const col = polarity === "ionic" ? "#f97316" : polarity === "polar" ? "#818cf8" : "#38bdf8";
        this.emitBondParticles(atomA, atomB, col, 12);
        const pLabel = polarity === "ionic" ? "IONIC PULL!" : polarity === "polar" ? "POLAR COVALENT" : "NONPOLAR COVALENT";
        this.addCallout(
          (atomA.x + atomB.x) / 2,
          (atomA.y + atomB.y) / 2 - 28,
          pLabel,
          `\u0394EN = ${deltaEN.toFixed(1)}`,
          col
        );
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try {
            navigator.vibrate(12);
          } catch {
          }
        }
      }
      this.recomputeChemistry(!silent);
      return true;
    }
    /**
     * Downgrade a bond (triple->double->single->removed).
     */
    removeBond(idA, idB, silent = false) {
      const idx = this.bonds.findIndex(
        (b) => b.atomA === idA && b.atomB === idB || b.atomA === idB && b.atomB === idA
      );
      if (idx < 0) return false;
      return this.removeBondById(this.bonds[idx].id, silent);
    }
    removeBondById(bondId, silent = false) {
      const idx = this.bonds.findIndex((b) => b.id === bondId);
      if (idx < 0) return false;
      const bond = this.bonds[idx];
      const atomA = this.getAtomById(bond.atomA);
      const atomB = this.getAtomById(bond.atomB);
      if (bond.order > 1) {
        bond.order = bond.order - 1;
      } else {
        this.bonds.splice(idx, 1);
      }
      if (!silent && atomA && atomB) {
        this.audio.playBondBreak();
        this.emitBondParticles(atomA, atomB, "#94a3b8", 10);
      }
      this.recomputeChemistry(!silent);
      return true;
    }
    /**
     * Operator proximity action: bond the two closest atoms to the operator.
     */
    operatorFormNearestBond() {
      const pair = this.getNearestAtomPairToOperator(250);
      if (!pair) return false;
      return this.formBond(pair[0].id, pair[1].id);
    }
    /**
     * Operator proximity action: break the nearest bond to the operator.
     */
    operatorBreakNearestBond() {
      let bestBond = null;
      let bestDist = 170;
      for (const b of this.bonds) {
        const a = this.getAtomById(b.atomA);
        const c = this.getAtomById(b.atomB);
        if (!a || !c) continue;
        const mx = (a.x + c.x) * 0.5;
        const my = (a.y + c.y) * 0.5;
        const d = Math.hypot(mx - this.operator.x, my - this.operator.y);
        if (d < bestDist) {
          bestDist = d;
          bestBond = b;
        }
      }
      if (!bestBond) return false;
      return this.removeBondById(bestBond.id);
    }
    /**
     * Place a Polarity Dampener field at (x, y) or operator position.
     */
    placeDampener(x, y) {
      if (this.dampenerCharges <= 0 && !this.level.isSandbox) {
        this.addCallout(
          this.operator.x,
          this.operator.y - 36,
          "NO DAMPENERS LEFT",
          void 0,
          "#f97316"
        );
        return false;
      }
      const px = x ?? this.operator.x;
      const py = y ?? this.operator.y;
      const dampener = {
        id: this.nextId++,
        x: px,
        y: py,
        radius: 155,
        pulsePhase: 0
      };
      this.dampeners.push(dampener);
      if (!this.level.isSandbox) {
        this.dampenerCharges--;
      }
      this.audio.playDampenerPulse();
      this.shockwaves.push({
        id: this.nextId++,
        x: px,
        y: py,
        radius: 16,
        maxRadius: 155,
        alpha: 0.75,
        color: "#2dd4bf",
        dampened: true
      });
      this.addCallout(px, py - 34, "DAMPENER ACTIVE", "Shockwave -70%", "#2dd4bf");
      return true;
    }
    getNearestAtomPairToOperator(maxRange = 230) {
      if (this.atoms.length < 2) return null;
      const sorted = [...this.atoms].map((a2) => ({ atom: a2, d: Math.hypot(a2.x - this.operator.x, a2.y - this.operator.y) })).filter((item) => item.d <= maxRange).sort((a2, b2) => a2.d - b2.d);
      if (sorted.length < 2) return null;
      const a = sorted[0].atom;
      const b = sorted[1].atom;
      if (Math.hypot(a.x - b.x, a.y - b.y) > 360) return null;
      return [a, b];
    }
    findAtomAt(wx, wy, pad = 16) {
      for (let i = this.atoms.length - 1; i >= 0; i--) {
        const a = this.atoms[i];
        if (Math.hypot(wx - a.x, wy - a.y) <= a.radius + pad) {
          return a;
        }
      }
      return null;
    }
    findBondAt(wx, wy, threshold = 24) {
      for (const b of this.bonds) {
        const a = this.getAtomById(b.atomA);
        const c = this.getAtomById(b.atomB);
        if (!a || !c) continue;
        const dist = pointToSegmentDist(wx, wy, a.x, a.y, c.x, c.y);
        if (dist <= threshold) return b;
      }
      return null;
    }
    recomputeChemistry(playFeedback) {
      evaluateAtomOctets(this.atoms, this.bonds);
      this.components = analyzeMolecules(this.atoms, this.bonds, this.targets);
      const nowSatisfied = /* @__PURE__ */ new Set();
      let stabilizedCount = 0;
      this.targets.forEach((t, idx) => {
        const key = `${idx}_${t.formula}`;
        if (t.satisfied) {
          stabilizedCount++;
          nowSatisfied.add(key);
          if (playFeedback && !this.prevSatisfiedSet.has(key)) {
            this.score += 250;
            this.callbacks.onScoreChange?.(this.score);
            this.audio.playStabilizeChime(idx);
            const comp = this.components.find(
              (c) => c.allSatisfied && c.formula === t.formula
            );
            if (comp) {
              this.spawnStabilizationBurst(comp.centerX, comp.centerY, t.formula);
            }
          }
        }
      });
      this.prevSatisfiedSet = nowSatisfied;
      if (this.targets.length > 0) {
        this.targetHueShift = stabilizedCount / this.targets.length;
      } else {
        const satAtoms = this.atoms.filter((a) => a.isSatisfied).length;
        this.targetHueShift = this.atoms.length > 0 ? satAtoms / this.atoms.length : 0;
      }
    }
    spawnStabilizationBurst(x, y, formula) {
      this.shockwaves.push({
        id: this.nextId++,
        x,
        y,
        radius: 20,
        maxRadius: 190,
        alpha: 0.85,
        color: "#34d399",
        dampened: true
      });
      for (let i = 0; i < 24; i++) {
        const ang = Math.PI * 2 * i / 24 + Math.random() * 0.2;
        const spd = 65 + Math.random() * 110;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.8 + Math.random() * 0.45,
          maxLife: 1.25,
          size: 3 + Math.random() * 3.5,
          color: i % 2 === 0 ? "#34d399" : "#38bdf8"
        });
      }
      this.addCallout(x, y - 48, `${formula} STABILIZED!`, "+250", "#34d399");
    }
    emitBondParticles(a, b, color, count) {
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 90;
        this.particles.push({
          x: mx + (Math.random() - 0.5) * 24,
          y: my + (Math.random() - 0.5) * 24,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          size: 2.5 + Math.random() * 2.5,
          color
        });
      }
    }
    addCallout(x, y, text, subtext, color) {
      let targetY = y;
      for (let pass = 0; pass < 4; pass++) {
        const collides = this.callouts.some(
          (c) => Math.abs(c.x - x) < 130 && Math.abs(c.y - targetY) < 42
        );
        if (!collides) break;
        targetY -= 42;
      }
      this.callouts.push({
        x,
        y: targetY,
        vy: -32,
        text,
        subtext,
        color,
        life: 1.5,
        maxLife: 1.5
      });
    }
    setViewport(w, h) {
      this.viewWidth = Math.max(320, w);
      this.viewHeight = Math.max(240, h);
      const fitY = this.viewHeight / this.level.worldHeight;
      this.camZoom = Math.max(0.65, Math.min(1.25, fitY));
    }
    snapCamera() {
      const visibleW = this.viewWidth / this.camZoom;
      const maxCamX = Math.max(0, this.level.worldWidth - visibleW);
      this.camX = Math.max(0, Math.min(maxCamX, this.operator.x - visibleW * 0.5));
      const visibleH = this.viewHeight / this.camZoom;
      this.camY = (this.level.worldHeight - visibleH) * 0.5;
    }
    screenToWorld(sx, sy) {
      return {
        x: sx / this.camZoom + this.camX,
        y: sy / this.camZoom + this.camY
      };
    }
    worldToScreen(wx, wy) {
      return {
        x: (wx - this.camX) * this.camZoom,
        y: (wy - this.camY) * this.camZoom
      };
    }
    /**
     * Main fixed/clamped timestep update.
     */
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(0.05, Math.max(1e-3, dt));
      this.elapsed += clampedDt;
      this.bgHueShift += (this.targetHueShift - this.bgHueShift) * Math.min(1, clampedDt * 2.2);
      if (this.screenShake > 0) {
        this.screenShake = Math.max(0, this.screenShake - clampedDt * 24);
      }
      this.updateOperator(clampedDt);
      for (const d of this.dampeners) {
        d.pulsePhase += clampedDt * 2.4;
      }
      for (let i = 0; i < this.atoms.length; i++) {
        const a = this.atoms[i];
        for (let j = i + 1; j < this.atoms.length; j++) {
          const b = this.atoms[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minDist = a.radius + b.radius + 46;
          if (dist < minDist) {
            const force = (minDist - dist) * 5.2;
            const nx = dx / dist;
            const ny = dy / dist;
            a.vx -= nx * force * clampedDt;
            a.vy -= ny * force * clampedDt;
            b.vx += nx * force * clampedDt;
            b.vy += ny * force * clampedDt;
          }
        }
      }
      const bondsToSnap = [];
      for (const bond of this.bonds) {
        const a = this.getAtomById(bond.atomA);
        const b = this.getAtomById(bond.atomB);
        if (!a || !b) continue;
        bond.electronPhase += clampedDt * (2.6 + bond.order * 0.8 + bond.deltaEN * 0.9);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const nx = dx / dist;
        const ny = dy / dist;
        const rest = getRestLength(bond.order, a.radius, b.radius);
        const k = getBondStiffness(bond.order);
        const stretch = dist - rest;
        const fx = nx * stretch * k;
        const fy = ny * stretch * k;
        a.vx += fx * clampedDt;
        a.vy += fy * clampedDt;
        b.vx -= fx * clampedDt;
        b.vy -= fy * clampedDt;
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        bond.dampened = this.dampeners.some(
          (d) => Math.hypot(mx - d.x, my - d.y) <= d.radius
        );
        const overbonded = a.isOverbonded || b.isOverbonded;
        const ionicExtreme = bond.polarity === "ionic";
        let stressRate = -0.35;
        if (overbonded) {
          stressRate = 0.65;
        } else if (ionicExtreme) {
          stressRate = bond.dampened ? -0.45 : 0.34;
        } else if (bond.dampened) {
          stressRate = -0.7;
        }
        bond.stress = Math.max(0, Math.min(1, bond.stress + stressRate * clampedDt));
        bond.wobbleAmp = bond.stress > 0.2 ? bond.stress * (bond.dampened ? 3.5 : 10.5) : 0;
        if (bond.stress > 0.45) {
          bond.wobbleTimer += clampedDt;
          bond.shockCooldown -= clampedDt;
          const perpX = -ny;
          const perpY = nx;
          const osc = Math.sin(this.elapsed * 22 + bond.id) * bond.stress * (bond.dampened ? 18 : 55);
          a.vx += perpX * osc * clampedDt;
          a.vy += perpY * osc * clampedDt;
          b.vx -= perpX * osc * clampedDt;
          b.vy -= perpY * osc * clampedDt;
          if (bond.shockCooldown <= 0 && this.screen === "playing") {
            bond.shockCooldown = bond.dampened ? 2.4 : 1.55;
            const shockRadius = bond.dampened ? 95 : 290;
            this.triggerWobbleShockwave(mx, my, shockRadius, bond.id, bond.dampened);
          }
        } else {
          bond.wobbleTimer = Math.max(0, bond.wobbleTimer - clampedDt);
        }
        if (overbonded && bond.stress >= 0.99 && bond.wobbleTimer > 2.2 && this.screen === "playing") {
          bondsToSnap.push(bond.id);
        }
      }
      for (const bid of bondsToSnap) {
        const b = this.bonds.find((x) => x.id === bid);
        if (b) {
          const a = this.getAtomById(b.atomA);
          const c = this.getAtomById(b.atomB);
          if (a && c) {
            this.addCallout(
              (a.x + c.x) * 0.5,
              (a.y + c.y) * 0.5 - 24,
              "OCTET OVERLOAD!",
              "Bond shifted",
              "#ef4444"
            );
          }
        }
        this.removeBondById(bid);
      }
      const padX = 74;
      const padTop = 104;
      const padBot = 92;
      for (const a of this.atoms) {
        a.wobblePhase += clampedDt * 1.4;
        a.vx += Math.cos(a.wobblePhase) * 3.5 * clampedDt;
        a.vy += Math.sin(a.wobblePhase * 1.2) * 3.5 * clampedDt;
        const drag = Math.pow(0.14, clampedDt);
        a.vx *= drag;
        a.vy *= drag;
        a.x += a.vx * clampedDt;
        a.y += a.vy * clampedDt;
        if (a.x < padX) {
          a.x = padX;
          a.vx = Math.abs(a.vx) * 0.5;
        } else if (a.x > this.level.worldWidth - padX) {
          a.x = this.level.worldWidth - padX;
          a.vx = -Math.abs(a.vx) * 0.5;
        }
        if (a.y < padTop) {
          a.y = padTop;
          a.vy = Math.abs(a.vy) * 0.5;
        } else if (a.y > this.level.worldHeight - padBot) {
          a.y = this.level.worldHeight - padBot;
          a.vy = -Math.abs(a.vy) * 0.5;
        }
        if (a.isSatisfied) {
          a.pulseTimer += clampedDt * 2.5;
        }
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, clampedDt * 5.5) + 45 * clampedDt;
        sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= clampedDt;
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life -= clampedDt;
        c.y += c.vy * clampedDt;
        c.vy *= 0.96;
        if (c.life <= 0) this.callouts.splice(i, 1);
      }
      if (this.screen === "playing") {
        this.recomputeChemistry(true);
        this.checkLevelCompletion(clampedDt);
      }
      this.updateCamera(clampedDt);
    }
    triggerWobbleShockwave(x, y, maxRadius, sourceBondId, dampened) {
      this.shockwaves.push({
        id: this.nextId++,
        x,
        y,
        radius: 14,
        maxRadius,
        alpha: dampened ? 0.45 : 0.85,
        color: dampened ? "#fbbf24" : "#f97316",
        dampened
      });
      if (!dampened) {
        this.screenShake = Math.min(8, this.screenShake + 3.5);
        this.audio.playWobbleWarning();
      }
      for (const a of this.atoms) {
        const dx = a.x - x;
        const dy = a.y - y;
        const d = Math.hypot(dx, dy);
        if (d > 1 && d < maxRadius) {
          const push = (1 - d / maxRadius) * (dampened ? 35 : 135);
          a.vx += dx / d * push;
          a.vy += dy / d * push;
        }
      }
      for (const b of this.bonds) {
        if (b.id === sourceBondId) continue;
        const a = this.getAtomById(b.atomA);
        const c = this.getAtomById(b.atomB);
        if (!a || !c) continue;
        const mx = (a.x + c.x) * 0.5;
        const my = (a.y + c.y) * 0.5;
        const d = Math.hypot(mx - x, my - y);
        if (d < maxRadius) {
          const impact = (1 - d / maxRadius) * (dampened ? 0.12 : 0.48);
          b.stress = Math.min(1, b.stress + impact);
        }
      }
    }
    checkLevelCompletion(dt) {
      if (this.level.isSandbox || this.targets.length === 0) return;
      const allDone = this.targets.every((t) => t.satisfied);
      if (allDone) {
        this.stabilizedHoldTimer += dt;
        if (this.stabilizedHoldTimer >= 1.15) {
          this.screen = "level_complete";
          const bonus = this.dampenerCharges * 100 + 300;
          this.score += bonus;
          this.audio.playLevelCompleteChime();
          this.callbacks.onScoreChange?.(this.score);
          this.callbacks.onLevelComplete?.(this.levelIndex, bonus);
        }
      } else {
        this.stabilizedHoldTimer = 0;
      }
    }
    updateOperator(dt) {
      if (this.screen === "title") {
        this.operator.x = 640 + Math.cos(this.elapsed * 0.7) * 210;
        this.operator.y = 350 + Math.sin(this.elapsed * 1.4) * 75;
        this.operator.angle = Math.atan2(
          Math.cos(this.elapsed * 1.4) * 1.4 * 75,
          -Math.sin(this.elapsed * 0.7) * 0.7 * 210
        );
        this.operator.thrust = 0.6;
        return;
      }
      let ix = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0) + this.gamepadMoveX;
      let iy = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0) + this.gamepadMoveY;
      const accel = 1350;
      if (Math.abs(ix) > 0.05 || Math.abs(iy) > 0.05) {
        this.operator.targetX = null;
        this.operator.targetY = null;
        const len = Math.hypot(ix, iy);
        if (len > 1) {
          ix /= len;
          iy /= len;
        }
        this.operator.vx += ix * accel * dt;
        this.operator.vy += iy * accel * dt;
        this.operator.thrust = Math.min(1, this.operator.thrust + dt * 6);
      } else if (this.operator.targetX !== null && this.operator.targetY !== null) {
        const dx = this.operator.targetX - this.operator.x;
        const dy = this.operator.targetY - this.operator.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          const speed = Math.min(440, dist * 5.2);
          this.operator.vx += (dx / dist * speed - this.operator.vx) * Math.min(1, dt * 8);
          this.operator.vy += (dy / dist * speed - this.operator.vy) * Math.min(1, dt * 8);
          this.operator.thrust = Math.min(1, dist / 120);
        } else {
          this.operator.targetX = null;
          this.operator.targetY = null;
          this.operator.thrust = Math.max(0, this.operator.thrust - dt * 5);
        }
      } else {
        this.operator.thrust = Math.max(0, this.operator.thrust - dt * 5);
      }
      const drag = Math.pow(0.035, dt);
      this.operator.vx *= drag;
      this.operator.vy *= drag;
      this.operator.x += this.operator.vx * dt;
      this.operator.y += this.operator.vy * dt;
      this.operator.x = Math.max(40, Math.min(this.level.worldWidth - 40, this.operator.x));
      this.operator.y = Math.max(84, Math.min(this.level.worldHeight - 76, this.operator.y));
      const spd = Math.hypot(this.operator.vx, this.operator.vy);
      if (spd > 15) {
        const desiredAngle = Math.atan2(this.operator.vy, this.operator.vx);
        let diff = desiredAngle - this.operator.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.operator.angle += diff * Math.min(1, dt * 12);
      }
    }
    updateCamera(dt) {
      const visibleW = this.viewWidth / this.camZoom;
      const maxCamX = Math.max(0, this.level.worldWidth - visibleW);
      const desiredX = Math.max(0, Math.min(maxCamX, this.operator.x - visibleW * 0.5));
      this.camX += (desiredX - this.camX) * Math.min(1, dt * 5.5);
      const visibleH = this.viewHeight / this.camZoom;
      this.camY = (this.level.worldHeight - visibleH) * 0.5;
    }
  };
  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-4) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  // src/main.ts
  function bootstrap() {
    const canvasEl = document.getElementById("game-canvas");
    if (!canvasEl) return;
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;
    const audio = new LabAudio();
    const renderer = new LabRenderer();
    const gamepadPoller = new HardwareGamepadPoller();
    let saveData = { ...DEFAULT_SAVE, completedLevels: [] };
    const sim = new BondingSimulation(audio, {
      onLevelComplete: (lvlIdx) => {
        if (!saveData.completedLevels.includes(lvlIdx)) {
          saveData.completedLevels.push(lvlIdx);
        }
        saveData.unlockedLevel = Math.max(saveData.unlockedLevel, Math.min(LEVELS.length - 1, lvlIdx + 1));
        saveData.highScore = Math.max(saveData.highScore, sim.score);
        renderer.completedLevels = [...saveData.completedLevels];
        void persistSaveData(saveData);
      },
      onScoreChange: (newScore) => {
        if (newScore > saveData.highScore) {
          saveData.highScore = newScore;
        }
      }
    });
    void loadSaveData().then((loaded) => {
      saveData = loaded;
      audio.setMuted(loaded.muted);
      renderer.muted = loaded.muted;
      renderer.completedLevels = [...loaded.completedLevels];
    });
    registerAutoSave(() => ({
      ...saveData,
      highScore: Math.max(saveData.highScore, sim.score),
      muted: audio.muted
    }));
    let cssWidth = window.innerWidth || 1280;
    let cssHeight = window.innerHeight || 720;
    const updatePointerMode = () => {
      renderer.isCoarsePointer = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    };
    updatePointerMode();
    const resize = () => {
      cssWidth = Math.max(320, window.innerWidth);
      cssHeight = Math.max(240, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.round(cssWidth * dpr);
      canvasEl.height = Math.round(cssHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sim.setViewport(cssWidth, cssHeight);
      updatePointerMode();
    };
    resize();
    window.addEventListener("resize", resize);
    const handleButtonAction = (id) => {
      audio.unlock();
      audio.playUiClick();
      if (id === "start_play") {
        renderer.showLevelMenu = false;
        sim.startGame(0);
        return;
      }
      if (id === "start_sandbox") {
        renderer.showLevelMenu = false;
        sim.startGame(LEVELS.length - 1);
        return;
      }
      if (id === "mute") {
        renderer.muted = audio.toggleMute();
        saveData.muted = renderer.muted;
        void persistSaveData(saveData);
        return;
      }
      if (id === "reset") {
        renderer.showLevelMenu = false;
        sim.loadLevel(sim.levelIndex, true);
        sim.screen = "playing";
        return;
      }
      if (id === "levels") {
        renderer.showLevelMenu = !renderer.showLevelMenu;
        return;
      }
      if (id === "close_levels") {
        renderer.showLevelMenu = false;
        return;
      }
      if (id === "next_level") {
        const nextIdx = sim.levelIndex < LEVELS.length - 1 ? sim.levelIndex + 1 : 0;
        sim.loadLevel(nextIdx, true);
        sim.screen = "playing";
        return;
      }
      if (id === "replay_level") {
        sim.loadLevel(sim.levelIndex, true);
        sim.screen = "playing";
        return;
      }
      if (id === "tool_tether") {
        sim.activeTool = "tether";
        return;
      }
      if (id === "tool_break") {
        sim.activeTool = sim.activeTool === "break" ? "tether" : "break";
        return;
      }
      if (id === "tool_dampener") {
        if (sim.activeTool === "dampener") {
          sim.placeDampener();
          sim.activeTool = "tether";
        } else {
          sim.activeTool = "dampener";
        }
        return;
      }
      if (id.startsWith("select_level_")) {
        const idx = parseInt(id.replace("select_level_", ""), 10);
        if (Number.isFinite(idx)) {
          renderer.showLevelMenu = false;
          sim.loadLevel(idx, true);
          sim.screen = "playing";
        }
        return;
      }
      if (id.startsWith("spawn_")) {
        const el = id.replace("spawn_", "");
        const ox = sim.operator.x + (Math.random() - 0.5) * 90;
        const oy = sim.operator.y + (Math.random() - 0.5) * 90;
        sim.spawnAtom(el, Math.max(90, Math.min(sim.level.worldWidth - 90, ox)), Math.max(120, Math.min(sim.level.worldHeight - 120, oy)));
        return;
      }
    };
    let isSteeringGlide = false;
    let pointerDownX = 0;
    let pointerDownY = 0;
    const getCanvasCoords = (e) => {
      const rect = canvasEl.getBoundingClientRect();
      return {
        sx: e.clientX - rect.left,
        sy: e.clientY - rect.top
      };
    };
    canvasEl.addEventListener("contextmenu", (e) => e.preventDefault());
    canvasEl.addEventListener("pointerdown", (e) => {
      audio.unlock();
      if (e.pointerType === "touch") {
        renderer.isCoarsePointer = true;
      }
      const { sx, sy } = getCanvasCoords(e);
      pointerDownX = sx;
      pointerDownY = sy;
      const hitBtn = renderer.hitTestButton(sx, sy);
      if (hitBtn) {
        handleButtonAction(hitBtn.id);
        return;
      }
      if (sim.screen === "title") {
        sim.startGame(0);
        return;
      }
      if (renderer.showLevelMenu || sim.screen !== "playing") {
        return;
      }
      const world = sim.screenToWorld(sx, sy);
      sim.pointerWorldX = world.x;
      sim.pointerWorldY = world.y;
      if (e.button === 2) {
        const bond = sim.findBondAt(world.x, world.y, 28);
        if (bond) {
          sim.removeBondById(bond.id);
        }
        return;
      }
      if (sim.activeTool === "dampener") {
        sim.placeDampener(world.x, world.y);
        sim.activeTool = "tether";
        return;
      }
      if (sim.activeTool === "break") {
        const bond = sim.findBondAt(world.x, world.y, 30);
        if (bond) {
          sim.removeBondById(bond.id);
        }
        return;
      }
      const atom = sim.findAtomAt(world.x, world.y, 18);
      if (atom) {
        sim.dragAtomId = atom.id;
        try {
          canvasEl.setPointerCapture(e.pointerId);
        } catch {
        }
      } else {
        isSteeringGlide = true;
        sim.operator.targetX = world.x;
        sim.operator.targetY = world.y;
      }
    });
    canvasEl.addEventListener("pointermove", (e) => {
      const { sx, sy } = getCanvasCoords(e);
      const btn = renderer.hitTestButton(sx, sy);
      renderer.hoverButtonId = btn ? btn.id : null;
      canvasEl.style.cursor = btn ? "pointer" : sim.activeTool === "break" ? "not-allowed" : "crosshair";
      if (sim.screen !== "playing" || renderer.showLevelMenu) return;
      const world = sim.screenToWorld(sx, sy);
      sim.pointerWorldX = world.x;
      sim.pointerWorldY = world.y;
      const hoveredAtom = sim.findAtomAt(world.x, world.y, 18);
      sim.hoverAtomId = hoveredAtom ? hoveredAtom.id : null;
      const hoveredBond = hoveredAtom ? null : sim.findBondAt(world.x, world.y, 24);
      sim.hoverBondId = hoveredBond ? hoveredBond.id : null;
      if (isSteeringGlide) {
        sim.operator.targetX = world.x;
        sim.operator.targetY = world.y;
      }
    });
    const endPointer = (e) => {
      const { sx, sy } = getCanvasCoords(e);
      const world = sim.screenToWorld(sx, sy);
      if (sim.dragAtomId !== null) {
        const targetAtom = sim.findAtomAt(world.x, world.y, 22);
        if (targetAtom && targetAtom.id !== sim.dragAtomId) {
          sim.formBond(sim.dragAtomId, targetAtom.id);
        } else if (Math.hypot(sx - pointerDownX, sy - pointerDownY) < 12) {
          sim.operator.targetX = world.x;
          sim.operator.targetY = world.y;
        }
        sim.dragAtomId = null;
      }
      isSteeringGlide = false;
    };
    canvasEl.addEventListener("pointerup", endPointer);
    canvasEl.addEventListener("pointercancel", endPointer);
    window.addEventListener("keydown", (e) => {
      audio.unlock();
      const code = e.code;
      if (sim.screen === "title" && (code === "Space" || code === "Enter")) {
        e.preventDefault();
        sim.startGame(0);
        return;
      }
      if (sim.screen === "level_complete" && (code === "Space" || code === "Enter")) {
        e.preventDefault();
        const nextIdx = sim.levelIndex < LEVELS.length - 1 ? sim.levelIndex + 1 : 0;
        sim.loadLevel(nextIdx, true);
        sim.screen = "playing";
        return;
      }
      if (code === "KeyW" || code === "ArrowUp") {
        sim.keys.up = true;
        e.preventDefault();
      } else if (code === "KeyS" || code === "ArrowDown") {
        sim.keys.down = true;
        e.preventDefault();
      } else if (code === "KeyA" || code === "ArrowLeft") {
        sim.keys.left = true;
        e.preventDefault();
      } else if (code === "KeyD" || code === "ArrowRight") {
        sim.keys.right = true;
        e.preventDefault();
      } else if (code === "Space" || code === "KeyE") {
        e.preventDefault();
        if (sim.screen === "playing") {
          sim.operatorFormNearestBond();
        }
      } else if (code === "KeyQ" || code === "Backspace") {
        e.preventDefault();
        if (sim.screen === "playing") {
          sim.operatorBreakNearestBond();
        }
      } else if (code === "KeyF" || code === "ShiftLeft" || code === "ShiftRight") {
        e.preventDefault();
        if (sim.screen === "playing") {
          sim.placeDampener();
        }
      } else if (code === "KeyR") {
        if (sim.screen === "playing") {
          sim.loadLevel(sim.levelIndex, true);
        }
      } else if (code === "Escape") {
        renderer.showLevelMenu = false;
        sim.activeTool = "tether";
      }
    });
    window.addEventListener("keyup", (e) => {
      const code = e.code;
      if (code === "KeyW" || code === "ArrowUp") sim.keys.up = false;
      else if (code === "KeyS" || code === "ArrowDown") sim.keys.down = false;
      else if (code === "KeyA" || code === "ArrowLeft") sim.keys.left = false;
      else if (code === "KeyD" || code === "ArrowRight") sim.keys.right = false;
    });
    const syncStateHandle = () => ({
      screen: sim.screen,
      score: sim.score,
      lives: sim.lives,
      levelIndex: sim.levelIndex,
      levelTitle: sim.level.title,
      stabilizedCount: sim.targets.filter((t) => t.satisfied).length,
      totalTargets: sim.targets.length,
      bondCount: sim.bonds.length,
      dampenerCharges: sim.dampenerCharges,
      dampenersPlaced: sim.dampeners.length,
      player: {
        x: Math.round(sim.operator.x),
        y: Math.round(sim.operator.y)
      }
    });
    window.game = {
      get state() {
        return syncStateHandle();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        renderer.render(ctx, sim, cssWidth, cssHeight);
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startLevel(index) {
        sim.loadLevel(index, true);
        sim.screen = "playing";
        renderer.showLevelMenu = false;
        renderer.render(ctx, sim, cssWidth, cssHeight);
      },
      formBond(atomIdA, atomIdB) {
        return sim.formBond(atomIdA, atomIdB);
      },
      removeBond(atomIdA, atomIdB) {
        return sim.removeBond(atomIdA, atomIdB);
      },
      placeDampener(x, y) {
        return sim.placeDampener(x, y);
      }
    };
    let lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - lastTs) / 1e3));
      lastTs = ts;
      const gp = gamepadPoller.poll();
      sim.gamepadMoveX = gp.moveX;
      sim.gamepadMoveY = gp.moveY;
      if (sim.screen === "playing") {
        if (gp.bondPressed) sim.operatorFormNearestBond();
        if (gp.breakPressed) sim.operatorBreakNearestBond();
        if (gp.dampenerPressed) sim.placeDampener();
      }
      sim.step(dt);
      renderer.render(ctx, sim, cssWidth, cssHeight);
      requestAnimationFrame(loop);
    };
    const startLoop = () => {
      lastTs = performance.now();
      renderer.render(ctx, sim, cssWidth, cssHeight);
      requestAnimationFrame(loop);
    };
    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]).then(startLoop);
    } else {
      startLoop();
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9jaGVtaXN0cnkudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJleHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwdWJsaWMgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0V29iYmxlU291bmQgPSAwO1xuXG4gIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLmJnbUVsICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICAgIHZvaWQgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9hbWJpZW50X2xhYi5tcDMnKTtcbiAgICAgIGF1ZGlvLmxvb3AgPSB0cnVlO1xuICAgICAgYXVkaW8udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgdGhpcy5iZ21FbCA9IGF1ZGlvO1xuICAgICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICAgIHZvaWQgYXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtRWwgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IG11dGVkID8gMCA6IDAuMjg7XG4gICAgICBpZiAobXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIHZvaWQgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzYwLCBub3cgKyAwLjA1NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNzUpO1xuICB9XG5cbiAgcGxheUJvbmRTbmFwKG9yZGVyOiAxIHwgMiB8IDMpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBiYXNlRnJlcSA9IG9yZGVyID09PSAxID8gMzMwIDogb3JkZXIgPT09IDIgPyA0NDAgOiA1ODcuMzM7XG5cbiAgICAvLyBDcmlzcCB0ZXRoZXIgc25hcCArIGhhcm1vbmljIHJpbmdcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3Qgb3NjMiA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MyLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDAuODUsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxLCBub3cgKyAwLjA2KTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuNSwgbm93KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgMC4wMTUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIyKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIG9zYzIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYzIuc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjI0KTtcbiAgICBvc2MyLnN0b3Aobm93ICsgMC4yNCk7XG4gIH1cblxuICBwbGF5Qm9uZEJyZWFrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxNDAsIG5vdyArIDAuMTQpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTYpO1xuICB9XG5cbiAgcGxheVdvYmJsZVdhcm5pbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdFdvYmJsZVNvdW5kIDwgMC40NSkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFdvYmJsZVNvdW5kID0gbm93O1xuXG4gICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGxmbyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBsZm9HYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNjUsIG5vdyk7XG4gICAgbGZvLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxOCwgbm93KTtcbiAgICBsZm9HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMjIsIG5vdyk7XG5cbiAgICBsZm8uY29ubmVjdChsZm9HYWluKTtcbiAgICBsZm9HYWluLmNvbm5lY3Qob3NjLmZyZXF1ZW5jeSk7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSB0aGlzLmN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wOCwgbm93ICsgMC4wNCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjgpO1xuXG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIGxmby5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMyk7XG4gICAgbGZvLnN0b3Aobm93ICsgMC4zKTtcbiAgfVxuXG4gIHBsYXlEYW1wZW5lclB1bHNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0NDAsIG5vdyArIDAuMTgpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgMC4wMyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4zNik7XG4gIH1cblxuICBwbGF5U3RhYmlsaXplQ2hpbWUoaW5kZXggPSAwKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgLy8gU29vdGhpbmcgcGVudGF0b25pYyBiZWxsIGFycGVnZ2lvXG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBjb25zdCBzdGFydE9mZnNldCA9IChpbmRleCAlIDIpICogMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA5NTtcbiAgICAgIGNvbnN0IGZyZXEgPSBub3Rlc1soaSArIHN0YXJ0T2Zmc2V0KSAlIG5vdGVzLmxlbmd0aF07XG4gICAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEyLCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNyk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC43Mik7XG4gICAgfVxuICB9XG5cbiAgcGxheUxldmVsQ29tcGxldGVDaGltZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBjaG9yZCA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCA5ODcuNzcsIDEwNDYuNV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA4NTtcbiAgICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTMsIHQgKyAwLjAyNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDEuMTUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDEuMik7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMZXZlbFNwZWMgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogMCxcbiAgICB0aXRsZTogJ0xldmVsIDE6IEZpcnN0IEJvbmRzJyxcbiAgICBzdWJ0aXRsZTogJ05vbnBvbGFyIHZzLiBQb2xhciBDb3ZhbGVudCcsXG4gICAgaGludDogJ0RyYWcgZnJvbSBhdG9tIHRvIGF0b20gKG9yIHByZXNzIFNQQUNFIG5lYXIgYSBwYWlyKSB0byBzaGFyZSBlbGVjdHJvbnMuIFN0YWJpbGl6ZSBIXHUyMDgyIGFuZCBIQ2whJyxcbiAgICB3b3JsZFdpZHRoOiAxMzIwLFxuICAgIHdvcmxkSGVpZ2h0OiA3MjAsXG4gICAgZGFtcGVuZXJDaGFyZ2VzOiAyLFxuICAgIGF0b21zOiBbXG4gICAgICAvLyBIMiBwYWlyIG9uIGxlZnRcbiAgICAgIHsgZWxlbWVudDogJ0gnLCB4OiAzMTAsIHk6IDMxMCB9LFxuICAgICAgeyBlbGVtZW50OiAnSCcsIHg6IDQ2NSwgeTogMzgwIH0sXG4gICAgICAvLyBIQ2wgcGFpciBvbiByaWdodFxuICAgICAgeyBlbGVtZW50OiAnSCcsIHg6IDgyMCwgeTogMzkwIH0sXG4gICAgICB7IGVsZW1lbnQ6ICdDbCcsIHg6IDk4NSwgeTogMzE1IH0sXG4gICAgXSxcbiAgICB0YXJnZXRzOiBbXG4gICAgICB7IGZvcm11bGE6ICdIXHUyMDgyJywgbmFtZTogJ0h5ZHJvZ2VuIEdhcycsIGNvbXBvc2l0aW9uOiB7IEg6IDIgfSB9LFxuICAgICAgeyBmb3JtdWxhOiAnSENsJywgbmFtZTogJ0h5ZHJvZ2VuIENobG9yaWRlJywgY29tcG9zaXRpb246IHsgSDogMSwgQ2w6IDEgfSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ0xldmVsIDI6IFBvbGFyICYgRG91YmxlJyxcbiAgICBzdWJ0aXRsZTogJ1NhdGlzZnlpbmcgdGhlIE9jdGV0IFJ1bGUnLFxuICAgIGhpbnQ6ICdEcmFnIHR3aWNlIGJldHdlZW4gQyBhbmQgTyB0byBmb3JtIGEgRE9VQkxFIGJvbmQgKE89Qz1PKS4gR2xpZGUgcmlnaHQgdG8gcmVhY2ggYWxsIGF0b21zIScsXG4gICAgd29ybGRXaWR0aDogMTYyMCxcbiAgICB3b3JsZEhlaWdodDogNzIwLFxuICAgIGRhbXBlbmVyQ2hhcmdlczogMixcbiAgICBhdG9tczogW1xuICAgICAgLy8gSDJPIGNsdXN0ZXIgb24gbGVmdFxuICAgICAgeyBlbGVtZW50OiAnSCcsIHg6IDI2MCwgeTogMjY1IH0sXG4gICAgICB7IGVsZW1lbnQ6ICdPJywgeDogNDIwLCB5OiAzNjUgfSxcbiAgICAgIHsgZWxlbWVudDogJ0gnLCB4OiA1NjAsIHk6IDI3MCB9LFxuICAgICAgLy8gQ08yIGNsdXN0ZXIgb24gcmlnaHRcbiAgICAgIHsgZWxlbWVudDogJ08nLCB4OiA5NjAsIHk6IDM1MCB9LFxuICAgICAgeyBlbGVtZW50OiAnQycsIHg6IDExNDAsIHk6IDM2MCB9LFxuICAgICAgeyBlbGVtZW50OiAnTycsIHg6IDEzMjAsIHk6IDM1MCB9LFxuICAgIF0sXG4gICAgdGFyZ2V0czogW1xuICAgICAgeyBmb3JtdWxhOiAnSFx1MjA4Mk8nLCBuYW1lOiAnV2F0ZXInLCBjb21wb3NpdGlvbjogeyBIOiAyLCBPOiAxIH0gfSxcbiAgICAgIHsgZm9ybXVsYTogJ0NPXHUyMDgyJywgbmFtZTogJ0NhcmJvbiBEaW94aWRlJywgY29tcG9zaXRpb246IHsgQzogMSwgTzogMiB9IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnTGV2ZWwgMzogTXVsdGktQm9uZCBMYWInLFxuICAgIHN1YnRpdGxlOiAnQW1tb25pYSAmIE1ldGhhbmUgT2N0ZXRzJyxcbiAgICBoaW50OiAnTml0cm9nZW4gbmVlZHMgMyBzaGFyZWQgcGFpcnMgKE5IXHUyMDgzKTsgQ2FyYm9uIG5lZWRzIDQgc2hhcmVkIHBhaXJzIChDSFx1MjA4NCkuIFdhdGNoIG91dCBmb3Igb3Zlci1ib25kaW5nIScsXG4gICAgd29ybGRXaWR0aDogMTc2MCxcbiAgICB3b3JsZEhlaWdodDogNzIwLFxuICAgIGRhbXBlbmVyQ2hhcmdlczogMyxcbiAgICBhdG9tczogW1xuICAgICAgLy8gTkgzIGNsdXN0ZXJcbiAgICAgIHsgZWxlbWVudDogJ04nLCB4OiA0MjAsIHk6IDM1NSB9LFxuICAgICAgeyBlbGVtZW50OiAnSCcsIHg6IDI4MCwgeTogMjU1IH0sXG4gICAgICB7IGVsZW1lbnQ6ICdIJywgeDogNTYwLCB5OiAyNjAgfSxcbiAgICAgIHsgZWxlbWVudDogJ0gnLCB4OiA0MjAsIHk6IDUwNSB9LFxuICAgICAgLy8gQ0g0IGNsdXN0ZXJcbiAgICAgIHsgZWxlbWVudDogJ0MnLCB4OiAxMjIwLCB5OiAzNjAgfSxcbiAgICAgIHsgZWxlbWVudDogJ0gnLCB4OiAxMDcwLCB5OiAyNTAgfSxcbiAgICAgIHsgZWxlbWVudDogJ0gnLCB4OiAxMzcwLCB5OiAyNTUgfSxcbiAgICAgIHsgZWxlbWVudDogJ0gnLCB4OiAxMDg1LCB5OiA0ODUgfSxcbiAgICAgIHsgZWxlbWVudDogJ0gnLCB4OiAxMzY1LCB5OiA0ODUgfSxcbiAgICBdLFxuICAgIHRhcmdldHM6IFtcbiAgICAgIHsgZm9ybXVsYTogJ05IXHUyMDgzJywgbmFtZTogJ0FtbW9uaWEnLCBjb21wb3NpdGlvbjogeyBOOiAxLCBIOiAzIH0gfSxcbiAgICAgIHsgZm9ybXVsYTogJ0NIXHUyMDg0JywgbmFtZTogJ01ldGhhbmUnLCBjb21wb3NpdGlvbjogeyBDOiAxLCBIOiA0IH0gfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdMZXZlbCA0OiBUcmlwbGUgJiBFeHRyZW1lIFB1bGwnLFxuICAgIHN1YnRpdGxlOiAnVHJpcGxlIEJvbmRzICYgUG9sYXJpdHkgRGFtcGVuZXJzJyxcbiAgICBoaW50OiAnUGFpciBOXHUyMjYxTiAodHJpcGxlIGJvbmQpLiBIRiBoYXMgXHUwMzk0RU4gPSAxLjkgKElvbmljIFB1bGwpISBQcmVzcyBGIC8gU2hpZnQgdG8gcGxhY2UgYSBQb2xhcml0eSBEYW1wZW5lciB0byBjYWxtIGl0cyB3b2JibGUhJyxcbiAgICB3b3JsZFdpZHRoOiAxNjIwLFxuICAgIHdvcmxkSGVpZ2h0OiA3MjAsXG4gICAgZGFtcGVuZXJDaGFyZ2VzOiAzLFxuICAgIGF0b21zOiBbXG4gICAgICAvLyBOMiBwYWlyXG4gICAgICB7IGVsZW1lbnQ6ICdOJywgeDogMzUwLCB5OiAzNTUgfSxcbiAgICAgIHsgZWxlbWVudDogJ04nLCB4OiA1NDAsIHk6IDM1NSB9LFxuICAgICAgLy8gSEYgZXh0cmVtZSBwb2xhcml0eSBwYWlyXG4gICAgICB7IGVsZW1lbnQ6ICdIJywgeDogOTYwLCB5OiAzNTUgfSxcbiAgICAgIHsgZWxlbWVudDogJ0YnLCB4OiAxMTQwLCB5OiAzNTUgfSxcbiAgICAgIC8vIE8yIHBhaXIgZm9yIGV4dHJhIGNoYWxsZW5nZVxuICAgICAgeyBlbGVtZW50OiAnTycsIHg6IDEzNjAsIHk6IDI1MCB9LFxuICAgICAgeyBlbGVtZW50OiAnTycsIHg6IDEzNjAsIHk6IDQ3MCB9LFxuICAgIF0sXG4gICAgdGFyZ2V0czogW1xuICAgICAgeyBmb3JtdWxhOiAnTlx1MjA4MicsIG5hbWU6ICdOaXRyb2dlbiBHYXMnLCBjb21wb3NpdGlvbjogeyBOOiAyIH0gfSxcbiAgICAgIHsgZm9ybXVsYTogJ0hGJywgbmFtZTogJ0h5ZHJvZ2VuIEZsdW9yaWRlJywgY29tcG9zaXRpb246IHsgSDogMSwgRjogMSB9IH0sXG4gICAgICB7IGZvcm11bGE6ICdPXHUyMDgyJywgbmFtZTogJ094eWdlbiBHYXMnLCBjb21wb3NpdGlvbjogeyBPOiAyIH0gfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdMZXZlbCA1OiBDb21wbGV4IFN5bnRoZXNpcycsXG4gICAgc3VidGl0bGU6ICdIQ04sIEhcdTIwODJTICYgU3RhYmlsaXplZCBIRicsXG4gICAgaGludDogJ0J1aWxkIEhcdTIwMTNDXHUyMjYxTiAoc2luZ2xlICsgdHJpcGxlIGJvbmQpLCBIXHUyMDgyUywgYW5kIGRhbXBlbiB0aGUgd29iYmxpbmcgSEYgYm9uZCB0byBwcmV2ZW50IGNoYWluIHJlYWN0aW9ucyEnLFxuICAgIHdvcmxkV2lkdGg6IDE5MjAsXG4gICAgd29ybGRIZWlnaHQ6IDcyMCxcbiAgICBkYW1wZW5lckNoYXJnZXM6IDMsXG4gICAgYXRvbXM6IFtcbiAgICAgIC8vIEhDTiBjbHVzdGVyXG4gICAgICB7IGVsZW1lbnQ6ICdIJywgeDogMjUwLCB5OiAzNjAgfSxcbiAgICAgIHsgZWxlbWVudDogJ0MnLCB4OiA0MzAsIHk6IDM2MCB9LFxuICAgICAgeyBlbGVtZW50OiAnTicsIHg6IDYyMCwgeTogMzYwIH0sXG4gICAgICAvLyBIMlMgY2x1c3RlclxuICAgICAgeyBlbGVtZW50OiAnSCcsIHg6IDkxMCwgeTogMjUwIH0sXG4gICAgICB7IGVsZW1lbnQ6ICdTJywgeDogMTA2MCwgeTogMzY1IH0sXG4gICAgICB7IGVsZW1lbnQ6ICdIJywgeDogMTIxMCwgeTogMjU1IH0sXG4gICAgICAvLyBIRiB2b2xhdGlsZSBjbHVzdGVyIG5lYXJieVxuICAgICAgeyBlbGVtZW50OiAnSCcsIHg6IDE0OTAsIHk6IDM1NSB9LFxuICAgICAgeyBlbGVtZW50OiAnRicsIHg6IDE2NzAsIHk6IDM1NSB9LFxuICAgIF0sXG4gICAgdGFyZ2V0czogW1xuICAgICAgeyBmb3JtdWxhOiAnSENOJywgbmFtZTogJ0h5ZHJvZ2VuIEN5YW5pZGUnLCBjb21wb3NpdGlvbjogeyBIOiAxLCBDOiAxLCBOOiAxIH0gfSxcbiAgICAgIHsgZm9ybXVsYTogJ0hcdTIwODJTJywgbmFtZTogJ0h5ZHJvZ2VuIFN1bGZpZGUnLCBjb21wb3NpdGlvbjogeyBIOiAyLCBTOiAxIH0gfSxcbiAgICAgIHsgZm9ybXVsYTogJ0hGJywgbmFtZTogJ0h5ZHJvZ2VuIEZsdW9yaWRlJywgY29tcG9zaXRpb246IHsgSDogMSwgRjogMSB9IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnRnJlZS1QbGF5IFNhbmRib3gnLFxuICAgIHN1YnRpdGxlOiAnT3BlbiBNb2xlY3VsYXIgUGxheWdyb3VuZCcsXG4gICAgaGludDogJ1NwYXduIGF0b21zIGZyb20gdGhlIGJvdHRvbSBiYXIsIGRyYWcgdG8gZm9ybSBzaW5nbGUvZG91YmxlL3RyaXBsZSBib25kcywgYW5kIHRlc3QgXHUwMzk0RU4gcG9sYXJpdHkgdGhyZXNob2xkcyEnLFxuICAgIHdvcmxkV2lkdGg6IDE2ODAsXG4gICAgd29ybGRIZWlnaHQ6IDcyMCxcbiAgICBkYW1wZW5lckNoYXJnZXM6IDk5LFxuICAgIGlzU2FuZGJveDogdHJ1ZSxcbiAgICBhdG9tczogW1xuICAgICAgeyBlbGVtZW50OiAnQycsIHg6IDU2MCwgeTogMzUwIH0sXG4gICAgICB7IGVsZW1lbnQ6ICdPJywgeDogNzQwLCB5OiAzNTAgfSxcbiAgICAgIHsgZWxlbWVudDogJ0gnLCB4OiA0MTAsIHk6IDI3MCB9LFxuICAgICAgeyBlbGVtZW50OiAnSCcsIHg6IDQxMCwgeTogNDMwIH0sXG4gICAgICB7IGVsZW1lbnQ6ICdOJywgeDogMTAyMCwgeTogMzUwIH0sXG4gICAgICB7IGVsZW1lbnQ6ICdGJywgeDogMTIwMCwgeTogMzUwIH0sXG4gICAgXSxcbiAgICB0YXJnZXRzOiBbXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYm9uZGluZ190dWdfb2Zfd2FyX3NhdmVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICB1bmxvY2tlZExldmVsOiAwLFxuICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gc2FmZUxvY2FsU2V0KGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsdWUpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlTdG9yZS5zZXQoa2V5LCB2YWx1ZSk7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGxldCByYXc6IHVua25vd24gPSBudWxsO1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDgwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHN0ciA9IHNhZmVMb2NhbEdldChTQVZFX0tFWSk7XG4gICAgICBpZiAoc3RyKSByYXcgPSBKU09OLnBhcnNlKHN0cik7XG4gICAgfVxuXG4gICAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgY29tcGxldGVkTGV2ZWxzOiBbXSB9O1xuICAgIH1cbiAgICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouaGlnaFNjb3JlKSA/IE51bWJlcihvYmouaGlnaFNjb3JlKSA6IDAsXG4gICAgICB1bmxvY2tlZExldmVsOiBOdW1iZXIuaXNGaW5pdGUob2JqLnVubG9ja2VkTGV2ZWwpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai51bmxvY2tlZExldmVsKSkgOiAwLFxuICAgICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5pc0FycmF5KG9iai5jb21wbGV0ZWRMZXZlbHMpXG4gICAgICAgID8gb2JqLmNvbXBsZXRlZExldmVscy5maWx0ZXIoKHYpOiB2IGlzIG51bWJlciA9PiB0eXBlb2YgdiA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHYpKVxuICAgICAgICA6IFtdLFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGNvbXBsZXRlZExldmVsczogW10gfTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChTQVZFX0tFWSwgZGF0YSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNhZmVMb2NhbFNldChTQVZFX0tFWSwgSlNPTi5zdHJpbmdpZnkoZGF0YSkpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gTm9uLWZhdGFsIGluIHNhbmRib3hlZCBjb250ZXh0c1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldERhdGE6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IGdldERhdGEoKSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZElucHV0IHtcbiAgbW92ZVg6IG51bWJlcjtcbiAgbW92ZVk6IG51bWJlcjtcbiAgYm9uZFByZXNzZWQ6IGJvb2xlYW47XG4gIGJyZWFrUHJlc3NlZDogYm9vbGVhbjtcbiAgZGFtcGVuZXJQcmVzc2VkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgSGFyZHdhcmVHYW1lcGFkUG9sbGVyIHtcbiAgcHJpdmF0ZSBwcmV2Qm9uZCA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZCcmVhayA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZEYW1wZW5lciA9IGZhbHNlO1xuXG4gIHBvbGwoKTogR2FtZXBhZElucHV0IHtcbiAgICBjb25zdCBvdXQ6IEdhbWVwYWRJbnB1dCA9IHtcbiAgICAgIG1vdmVYOiAwLFxuICAgICAgbW92ZVk6IDAsXG4gICAgICBib25kUHJlc3NlZDogZmFsc2UsXG4gICAgICBicmVha1ByZXNzZWQ6IGZhbHNlLFxuICAgICAgZGFtcGVuZXJQcmVzc2VkOiBmYWxzZSxcbiAgICB9O1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yID09PSAndW5kZWZpbmVkJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm4gb3V0O1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBjb25zdCBheDAgPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgYXgxID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgIGlmIChNYXRoLmFicyhheDApID4gMC4xOCkgb3V0Lm1vdmVYID0gYXgwO1xuICAgICAgaWYgKE1hdGguYWJzKGF4MSkgPiAwLjE4KSBvdXQubW92ZVkgPSBheDE7XG5cbiAgICAgIGNvbnN0IGJvbmREb3duID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7IC8vIEFcbiAgICAgIGNvbnN0IGJyZWFrRG93biA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQpOyAvLyBCXG4gICAgICBjb25zdCBkYW1wRG93biA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbM10/LnByZXNzZWQpOyAvLyBYL1lcblxuICAgICAgaWYgKGJvbmREb3duICYmICF0aGlzLnByZXZCb25kKSBvdXQuYm9uZFByZXNzZWQgPSB0cnVlO1xuICAgICAgaWYgKGJyZWFrRG93biAmJiAhdGhpcy5wcmV2QnJlYWspIG91dC5icmVha1ByZXNzZWQgPSB0cnVlO1xuICAgICAgaWYgKGRhbXBEb3duICYmICF0aGlzLnByZXZEYW1wZW5lcikgb3V0LmRhbXBlbmVyUHJlc3NlZCA9IHRydWU7XG5cbiAgICAgIHRoaXMucHJldkJvbmQgPSBib25kRG93bjtcbiAgICAgIHRoaXMucHJldkJyZWFrID0gYnJlYWtEb3duO1xuICAgICAgdGhpcy5wcmV2RGFtcGVuZXIgPSBkYW1wRG93bjtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICByZXR1cm4gb3V0O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQXRvbUVudGl0eSwgQm9uZEVudGl0eSwgQm9uZFBvbGFyaXR5LCBFbGVtZW50RGVmLCBFbGVtZW50U3ltYm9sLCBUYXJnZXRNb2xlY3VsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgRUxFTUVOVFM6IFJlY29yZDxFbGVtZW50U3ltYm9sLCBFbGVtZW50RGVmPiA9IHtcbiAgSDoge1xuICAgIHN5bWJvbDogJ0gnLFxuICAgIG5hbWU6ICdIeWRyb2dlbicsXG4gICAgYXRvbWljTnVtYmVyOiAxLFxuICAgIHZhbGVuY2VFbGVjdHJvbnM6IDEsXG4gICAgdGFyZ2V0U2hlbGw6IDIsXG4gICAgZWxlY3Ryb25lZ2F0aXZpdHk6IDIuMSxcbiAgICByYWRpdXM6IDI2LFxuICAgIGNvcmVDb2xvcjogJyMzOGJkZjgnLFxuICAgIGFjY2VudENvbG9yOiAnI2JhZTZmZCcsXG4gICAgZ2xvd0NvbG9yOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNDUpJyxcbiAgfSxcbiAgQzoge1xuICAgIHN5bWJvbDogJ0MnLFxuICAgIG5hbWU6ICdDYXJib24nLFxuICAgIGF0b21pY051bWJlcjogNixcbiAgICB2YWxlbmNlRWxlY3Ryb25zOiA0LFxuICAgIHRhcmdldFNoZWxsOiA4LFxuICAgIGVsZWN0cm9uZWdhdGl2aXR5OiAyLjUsXG4gICAgcmFkaXVzOiAzNCxcbiAgICBjb3JlQ29sb3I6ICcjNjQ3NDhiJyxcbiAgICBhY2NlbnRDb2xvcjogJyNlMmU4ZjAnLFxuICAgIGdsb3dDb2xvcjogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC40KScsXG4gIH0sXG4gIE46IHtcbiAgICBzeW1ib2w6ICdOJyxcbiAgICBuYW1lOiAnTml0cm9nZW4nLFxuICAgIGF0b21pY051bWJlcjogNyxcbiAgICB2YWxlbmNlRWxlY3Ryb25zOiA1LFxuICAgIHRhcmdldFNoZWxsOiA4LFxuICAgIGVsZWN0cm9uZWdhdGl2aXR5OiAzLjAsXG4gICAgcmFkaXVzOiAzMyxcbiAgICBjb3JlQ29sb3I6ICcjNjM2NmYxJyxcbiAgICBhY2NlbnRDb2xvcjogJyNjN2QyZmUnLFxuICAgIGdsb3dDb2xvcjogJ3JnYmEoOTksIDEwMiwgMjQxLCAwLjQ1KScsXG4gIH0sXG4gIE86IHtcbiAgICBzeW1ib2w6ICdPJyxcbiAgICBuYW1lOiAnT3h5Z2VuJyxcbiAgICBhdG9taWNOdW1iZXI6IDgsXG4gICAgdmFsZW5jZUVsZWN0cm9uczogNixcbiAgICB0YXJnZXRTaGVsbDogOCxcbiAgICBlbGVjdHJvbmVnYXRpdml0eTogMy41LFxuICAgIHJhZGl1czogMzIsXG4gICAgY29yZUNvbG9yOiAnI2Y0M2Y1ZScsXG4gICAgYWNjZW50Q29sb3I6ICcjZmVjZGQzJyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDI0NCwgNjMsIDk0LCAwLjQ1KScsXG4gIH0sXG4gIEY6IHtcbiAgICBzeW1ib2w6ICdGJyxcbiAgICBuYW1lOiAnRmx1b3JpbmUnLFxuICAgIGF0b21pY051bWJlcjogOSxcbiAgICB2YWxlbmNlRWxlY3Ryb25zOiA3LFxuICAgIHRhcmdldFNoZWxsOiA4LFxuICAgIGVsZWN0cm9uZWdhdGl2aXR5OiA0LjAsXG4gICAgcmFkaXVzOiAzMCxcbiAgICBjb3JlQ29sb3I6ICcjYTNlNjM1JyxcbiAgICBhY2NlbnRDb2xvcjogJyNlY2ZjY2InLFxuICAgIGdsb3dDb2xvcjogJ3JnYmEoMTYzLCAyMzAsIDUzLCAwLjQ1KScsXG4gIH0sXG4gIENsOiB7XG4gICAgc3ltYm9sOiAnQ2wnLFxuICAgIG5hbWU6ICdDaGxvcmluZScsXG4gICAgYXRvbWljTnVtYmVyOiAxNyxcbiAgICB2YWxlbmNlRWxlY3Ryb25zOiA3LFxuICAgIHRhcmdldFNoZWxsOiA4LFxuICAgIGVsZWN0cm9uZWdhdGl2aXR5OiAzLjAsXG4gICAgcmFkaXVzOiAzNSxcbiAgICBjb3JlQ29sb3I6ICcjMTBiOTgxJyxcbiAgICBhY2NlbnRDb2xvcjogJyNhN2YzZDAnLFxuICAgIGdsb3dDb2xvcjogJ3JnYmEoMTYsIDE4NSwgMTI5LCAwLjQ1KScsXG4gIH0sXG4gIFM6IHtcbiAgICBzeW1ib2w6ICdTJyxcbiAgICBuYW1lOiAnU3VsZnVyJyxcbiAgICBhdG9taWNOdW1iZXI6IDE2LFxuICAgIHZhbGVuY2VFbGVjdHJvbnM6IDYsXG4gICAgdGFyZ2V0U2hlbGw6IDgsXG4gICAgZWxlY3Ryb25lZ2F0aXZpdHk6IDIuNSxcbiAgICByYWRpdXM6IDM1LFxuICAgIGNvcmVDb2xvcjogJyNlYWIzMDgnLFxuICAgIGFjY2VudENvbG9yOiAnI2ZlZjA4YScsXG4gICAgZ2xvd0NvbG9yOiAncmdiYSgyMzQsIDE3OSwgOCwgMC40NSknLFxuICB9LFxuICBQOiB7XG4gICAgc3ltYm9sOiAnUCcsXG4gICAgbmFtZTogJ1Bob3NwaG9ydXMnLFxuICAgIGF0b21pY051bWJlcjogMTUsXG4gICAgdmFsZW5jZUVsZWN0cm9uczogNSxcbiAgICB0YXJnZXRTaGVsbDogOCxcbiAgICBlbGVjdHJvbmVnYXRpdml0eTogMi4xLFxuICAgIHJhZGl1czogMzUsXG4gICAgY29yZUNvbG9yOiAnI2ZiOTIzYycsXG4gICAgYWNjZW50Q29sb3I6ICcjZmVkN2FhJyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDI1MSwgMTQ2LCA2MCwgMC40NSknLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNBTkRCT1hfRUxFTUVOVFM6IEVsZW1lbnRTeW1ib2xbXSA9IFsnSCcsICdDJywgJ04nLCAnTycsICdGJywgJ0NsJywgJ1MnLCAnUCddO1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUJvbmRQb2xhcml0eShlbkE6IG51bWJlciwgZW5COiBudW1iZXIpOiB7XG4gIGRlbHRhRU46IG51bWJlcjtcbiAgcG9sYXJpdHk6IEJvbmRQb2xhcml0eTtcbiAgcHVsbERpcjogbnVtYmVyO1xufSB7XG4gIGNvbnN0IGRpZmYgPSBlbkIgLSBlbkE7XG4gIGNvbnN0IGRlbHRhRU4gPSBNYXRoLnJvdW5kKE1hdGguYWJzKGRpZmYpICogMTAwKSAvIDEwMDtcbiAgbGV0IHBvbGFyaXR5OiBCb25kUG9sYXJpdHkgPSAnbm9ucG9sYXInO1xuICBpZiAoZGVsdGFFTiA+PSAxLjcpIHtcbiAgICBwb2xhcml0eSA9ICdpb25pYyc7XG4gIH0gZWxzZSBpZiAoZGVsdGFFTiA+PSAwLjQpIHtcbiAgICBwb2xhcml0eSA9ICdwb2xhcic7XG4gIH1cbiAgY29uc3QgcHVsbERpciA9IE1hdGguYWJzKGRpZmYpIDwgMC4wNSA/IDAgOiBkaWZmID4gMCA/IDEgOiAtMTtcbiAgcmV0dXJuIHsgZGVsdGFFTiwgcG9sYXJpdHksIHB1bGxEaXIgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFBvbGFyaXR5TGFiZWwocG9sYXJpdHk6IEJvbmRQb2xhcml0eSk6IHN0cmluZyB7XG4gIGlmIChwb2xhcml0eSA9PT0gJ25vbnBvbGFyJykgcmV0dXJuICdOT05QT0xBUic7XG4gIGlmIChwb2xhcml0eSA9PT0gJ3BvbGFyJykgcmV0dXJuICdQT0xBUic7XG4gIHJldHVybiAnSU9OSUMgUFVMTCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRSZXN0TGVuZ3RoKG9yZGVyOiAxIHwgMiB8IDMsIHJBOiBudW1iZXIsIHJCOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBiYXNlID0gckEgKyByQjtcbiAgaWYgKG9yZGVyID09PSAzKSByZXR1cm4gYmFzZSArIDQyO1xuICBpZiAob3JkZXIgPT09IDIpIHJldHVybiBiYXNlICsgNTY7XG4gIHJldHVybiBiYXNlICsgNzQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRCb25kU3RpZmZuZXNzKG9yZGVyOiAxIHwgMiB8IDMpOiBudW1iZXIge1xuICBpZiAob3JkZXIgPT09IDMpIHJldHVybiAxNS41O1xuICBpZiAob3JkZXIgPT09IDIpIHJldHVybiAxMS41O1xuICByZXR1cm4gOC4wO1xufVxuXG4vKipcbiAqIFJlY29tcHV0ZSBlYWNoIGF0b20ncyBlbGVjdHJvbiBjb3VudCwgb2N0ZXQgc2F0aXNmYWN0aW9uLCBhbmQgb3Zlci1ib25kaW5nIHN0YXR1cy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlQXRvbU9jdGV0cyhhdG9tczogQXRvbUVudGl0eVtdLCBib25kczogQm9uZEVudGl0eVtdKTogdm9pZCB7XG4gIGNvbnN0IGJvbmRPcmRlclN1bSA9IG5ldyBNYXA8bnVtYmVyLCBudW1iZXI+KCk7XG4gIGZvciAoY29uc3QgYSBvZiBhdG9tcykge1xuICAgIGJvbmRPcmRlclN1bS5zZXQoYS5pZCwgMCk7XG4gIH1cbiAgZm9yIChjb25zdCBiIG9mIGJvbmRzKSB7XG4gICAgYm9uZE9yZGVyU3VtLnNldChiLmF0b21BLCAoYm9uZE9yZGVyU3VtLmdldChiLmF0b21BKSA/PyAwKSArIGIub3JkZXIpO1xuICAgIGJvbmRPcmRlclN1bS5zZXQoYi5hdG9tQiwgKGJvbmRPcmRlclN1bS5nZXQoYi5hdG9tQikgPz8gMCkgKyBiLm9yZGVyKTtcbiAgfVxuICBmb3IgKGNvbnN0IGEgb2YgYXRvbXMpIHtcbiAgICBjb25zdCBkZWYgPSBFTEVNRU5UU1thLmVsZW1lbnRdO1xuICAgIGNvbnN0IG9yZGVycyA9IGJvbmRPcmRlclN1bS5nZXQoYS5pZCkgPz8gMDtcbiAgICAvLyBFYWNoIGNvdmFsZW50IGJvbmQgYWRkcyAxIHNoYXJlZCBlbGVjdHJvbiBmcm9tIHRoZSBwYXJ0bmVyIGF0b20gdG8gdGhpcyBhdG9tJ3MgdmFsZW5jZSBjb3VudC5cbiAgICAvLyBUb3RhbCBzaGFyZWQgZWxlY3Ryb25zIGluIGJvbmRzID0gb3JkZXJzICogMjsgdG90YWwgZWxlY3Ryb25zIGluIHNoZWxsID0gdmFsZW5jZSArIG9yZGVycy5cbiAgICBhLnNoYXJlZEVsZWN0cm9ucyA9IG9yZGVycyAqIDI7XG4gICAgYS50b3RhbEVsZWN0cm9ucyA9IGRlZi52YWxlbmNlRWxlY3Ryb25zICsgb3JkZXJzO1xuICAgIGEuaXNTYXRpc2ZpZWQgPSBhLnRvdGFsRWxlY3Ryb25zID09PSBkZWYudGFyZ2V0U2hlbGw7XG4gICAgYS5pc092ZXJib25kZWQgPSBhLnRvdGFsRWxlY3Ryb25zID4gZGVmLnRhcmdldFNoZWxsO1xuICB9XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTW9sZWN1bGVDb21wb25lbnQge1xuICBhdG9tSWRzOiBudW1iZXJbXTtcbiAgYm9uZElkczogbnVtYmVyW107XG4gIGNvbXBvc2l0aW9uOiBQYXJ0aWFsPFJlY29yZDxFbGVtZW50U3ltYm9sLCBudW1iZXI+PjtcbiAgYWxsU2F0aXNmaWVkOiBib29sZWFuO1xuICBoYXNIaWdoU3RyZXNzOiBib29sZWFuO1xuICBjZW50ZXJYOiBudW1iZXI7XG4gIGNlbnRlclk6IG51bWJlcjtcbiAgZm9ybXVsYTogc3RyaW5nO1xufVxuXG5jb25zdCBTVUJTQ1JJUFRTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICAnMCc6ICdcdTIwODAnLFxuICAnMSc6ICdcdTIwODEnLFxuICAnMic6ICdcdTIwODInLFxuICAnMyc6ICdcdTIwODMnLFxuICAnNCc6ICdcdTIwODQnLFxuICAnNSc6ICdcdTIwODUnLFxuICAnNic6ICdcdTIwODYnLFxuICAnNyc6ICdcdTIwODcnLFxuICAnOCc6ICdcdTIwODgnLFxuICAnOSc6ICdcdTIwODknLFxufTtcblxuZnVuY3Rpb24gdG9TdWJzY3JpcHQobjogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKG4gPD0gMSkgcmV0dXJuICcnO1xuICByZXR1cm4gU3RyaW5nKG4pXG4gICAgLnNwbGl0KCcnKVxuICAgIC5tYXAoKGQpID0+IFNVQlNDUklQVFNbZF0gPz8gZClcbiAgICAuam9pbignJyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRGb3JtdWxhKGNvbXA6IFBhcnRpYWw8UmVjb3JkPEVsZW1lbnRTeW1ib2wsIG51bWJlcj4+KTogc3RyaW5nIHtcbiAgY29uc3Qga2V5cyA9IE9iamVjdC5rZXlzKGNvbXApIGFzIEVsZW1lbnRTeW1ib2xbXTtcbiAgLy8gU3RhbmRhcmQgSGlsbC1pc2ggb3JkZXJpbmcgZm9yIHNtYWxsIGNvdmFsZW50IG1vbGVjdWxlc1xuICBjb25zdCBvcmRlcjogRWxlbWVudFN5bWJvbFtdID0gWydDJywgJ0gnLCAnTicsICdQJywgJ1MnLCAnTycsICdDbCcsICdGJ107XG4gIC8vIFNwZWNpYWwgY29tbW9uIGZvcm1zOiBIMk8sIEhDbCwgSEYsIE5IMywgQ0g0LCBIQ04sIENPMlxuICBjb25zdCBzb3J0ZWQgPSBrZXlzLnNvcnQoKGEsIGIpID0+IHtcbiAgICBpZiAoY29tcC5DKSB7XG4gICAgICByZXR1cm4gb3JkZXIuaW5kZXhPZihhKSAtIG9yZGVyLmluZGV4T2YoYik7XG4gICAgfVxuICAgIC8vIFdpdGhvdXQgQ2FyYm9uOiBIIGZpcnN0IGZvciBIMk8sIEhDbCwgSEY7IE4gZmlyc3QgZm9yIE5IM1xuICAgIGlmIChjb21wLk4gJiYgY29tcC5IICYmIGtleXMubGVuZ3RoID09PSAyKSB7XG4gICAgICByZXR1cm4gYSA9PT0gJ04nID8gLTEgOiAxO1xuICAgIH1cbiAgICBpZiAoYSA9PT0gJ0gnICYmIGIgIT09ICdIJykgcmV0dXJuIC0xO1xuICAgIGlmIChiID09PSAnSCcgJiYgYSAhPT0gJ0gnKSByZXR1cm4gMTtcbiAgICByZXR1cm4gb3JkZXIuaW5kZXhPZihhKSAtIG9yZGVyLmluZGV4T2YoYik7XG4gIH0pO1xuICByZXR1cm4gc29ydGVkLm1hcCgoZWwpID0+IGAke2VsfSR7dG9TdWJzY3JpcHQoY29tcFtlbF0gPz8gMCl9YCkuam9pbignJyk7XG59XG5cbi8qKlxuICogRmluZCBjb25uZWN0ZWQgY29tcG9uZW50cyBvZiBib25kZWQgYXRvbXMgYW5kIGNoZWNrIHdoZXRoZXIgdGFyZ2V0IG1vbGVjdWxlcyBhcmUgc3RhYmlsaXplZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGFuYWx5emVNb2xlY3VsZXMoXG4gIGF0b21zOiBBdG9tRW50aXR5W10sXG4gIGJvbmRzOiBCb25kRW50aXR5W10sXG4gIHRhcmdldHM6IFRhcmdldE1vbGVjdWxlW11cbik6IE1vbGVjdWxlQ29tcG9uZW50W10ge1xuICBjb25zdCBhdG9tTWFwID0gbmV3IE1hcDxudW1iZXIsIEF0b21FbnRpdHk+KCk7XG4gIGNvbnN0IGFkaiA9IG5ldyBNYXA8bnVtYmVyLCBCb25kRW50aXR5W10+KCk7XG4gIGZvciAoY29uc3QgYSBvZiBhdG9tcykge1xuICAgIGF0b21NYXAuc2V0KGEuaWQsIGEpO1xuICAgIGFkai5zZXQoYS5pZCwgW10pO1xuICB9XG4gIGZvciAoY29uc3QgYiBvZiBib25kcykge1xuICAgIGFkai5nZXQoYi5hdG9tQSk/LnB1c2goYik7XG4gICAgYWRqLmdldChiLmF0b21CKT8ucHVzaChiKTtcbiAgfVxuXG4gIGNvbnN0IHZpc2l0ZWQgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgY29uc3QgY29tcG9uZW50czogTW9sZWN1bGVDb21wb25lbnRbXSA9IFtdO1xuXG4gIGZvciAoY29uc3QgYSBvZiBhdG9tcykge1xuICAgIGlmICh2aXNpdGVkLmhhcyhhLmlkKSkgY29udGludWU7XG4gICAgY29uc3QgcXVldWUgPSBbYS5pZF07XG4gICAgdmlzaXRlZC5hZGQoYS5pZCk7XG4gICAgY29uc3QgYXRvbUlkczogbnVtYmVyW10gPSBbXTtcbiAgICBjb25zdCBib25kSWRTZXQgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICAgIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBjdXIgPSBxdWV1ZS5zaGlmdCgpITtcbiAgICAgIGF0b21JZHMucHVzaChjdXIpO1xuICAgICAgY29uc3QgZWRnZXMgPSBhZGouZ2V0KGN1cikgPz8gW107XG4gICAgICBmb3IgKGNvbnN0IGUgb2YgZWRnZXMpIHtcbiAgICAgICAgYm9uZElkU2V0LmFkZChlLmlkKTtcbiAgICAgICAgY29uc3QgbmV4dCA9IGUuYXRvbUEgPT09IGN1ciA/IGUuYXRvbUIgOiBlLmF0b21BO1xuICAgICAgICBpZiAoIXZpc2l0ZWQuaGFzKG5leHQpKSB7XG4gICAgICAgICAgdmlzaXRlZC5hZGQobmV4dCk7XG4gICAgICAgICAgcXVldWUucHVzaChuZXh0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChhdG9tSWRzLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuXG4gICAgY29uc3QgY29tcDogUGFydGlhbDxSZWNvcmQ8RWxlbWVudFN5bWJvbCwgbnVtYmVyPj4gPSB7fTtcbiAgICBsZXQgYWxsU2F0aXNmaWVkID0gdHJ1ZTtcbiAgICBsZXQgY3ggPSAwO1xuICAgIGxldCBjeSA9IDA7XG4gICAgZm9yIChjb25zdCBpZCBvZiBhdG9tSWRzKSB7XG4gICAgICBjb25zdCBhdG9tID0gYXRvbU1hcC5nZXQoaWQpITtcbiAgICAgIGNvbXBbYXRvbS5lbGVtZW50XSA9IChjb21wW2F0b20uZWxlbWVudF0gPz8gMCkgKyAxO1xuICAgICAgaWYgKCFhdG9tLmlzU2F0aXNmaWVkIHx8IGF0b20uaXNPdmVyYm9uZGVkKSB7XG4gICAgICAgIGFsbFNhdGlzZmllZCA9IGZhbHNlO1xuICAgICAgfVxuICAgICAgY3ggKz0gYXRvbS54O1xuICAgICAgY3kgKz0gYXRvbS55O1xuICAgIH1cblxuICAgIGxldCBoYXNIaWdoU3RyZXNzID0gZmFsc2U7XG4gICAgY29uc3QgYm9uZElkcyA9IEFycmF5LmZyb20oYm9uZElkU2V0KTtcbiAgICBmb3IgKGNvbnN0IGJpZCBvZiBib25kSWRzKSB7XG4gICAgICBjb25zdCBib25kID0gYm9uZHMuZmluZCgoYikgPT4gYi5pZCA9PT0gYmlkKTtcbiAgICAgIGlmIChib25kICYmIGJvbmQuc3RyZXNzID4gMC41NSkge1xuICAgICAgICBoYXNIaWdoU3RyZXNzID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb21wb25lbnRzLnB1c2goe1xuICAgICAgYXRvbUlkcyxcbiAgICAgIGJvbmRJZHMsXG4gICAgICBjb21wb3NpdGlvbjogY29tcCxcbiAgICAgIGFsbFNhdGlzZmllZCxcbiAgICAgIGhhc0hpZ2hTdHJlc3MsXG4gICAgICBjZW50ZXJYOiBjeCAvIGF0b21JZHMubGVuZ3RoLFxuICAgICAgY2VudGVyWTogY3kgLyBhdG9tSWRzLmxlbmd0aCxcbiAgICAgIGZvcm11bGE6IGZvcm1hdEZvcm11bGEoY29tcCksXG4gICAgfSk7XG4gIH1cblxuICAvLyBNYXRjaCBjb21wb25lbnRzIHRvIHRhcmdldHMgKDEtdG8tMSlcbiAgY29uc3QgdXNlZENvbXBvbmVudHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgZm9yIChjb25zdCB0IG9mIHRhcmdldHMpIHtcbiAgICB0LnNhdGlzZmllZCA9IGZhbHNlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY29tcG9uZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHVzZWRDb21wb25lbnRzLmhhcyhpKSkgY29udGludWU7XG4gICAgICBjb25zdCBjID0gY29tcG9uZW50c1tpXTtcbiAgICAgIGlmICghYy5hbGxTYXRpc2ZpZWQgfHwgYy5oYXNIaWdoU3RyZXNzKSBjb250aW51ZTtcbiAgICAgIGlmIChjb21wb3NpdGlvbnNNYXRjaChjLmNvbXBvc2l0aW9uLCB0LmNvbXBvc2l0aW9uKSkge1xuICAgICAgICB0LnNhdGlzZmllZCA9IHRydWU7XG4gICAgICAgIHVzZWRDb21wb25lbnRzLmFkZChpKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGNvbXBvbmVudHM7XG59XG5cbmZ1bmN0aW9uIGNvbXBvc2l0aW9uc01hdGNoKFxuICBhOiBQYXJ0aWFsPFJlY29yZDxFbGVtZW50U3ltYm9sLCBudW1iZXI+PixcbiAgYjogUGFydGlhbDxSZWNvcmQ8RWxlbWVudFN5bWJvbCwgbnVtYmVyPj5cbik6IGJvb2xlYW4ge1xuICBjb25zdCBrZXlzQSA9IE9iamVjdC5rZXlzKGEpIGFzIEVsZW1lbnRTeW1ib2xbXTtcbiAgY29uc3Qga2V5c0IgPSBPYmplY3Qua2V5cyhiKSBhcyBFbGVtZW50U3ltYm9sW107XG4gIGlmIChrZXlzQS5sZW5ndGggIT09IGtleXNCLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xuICBmb3IgKGNvbnN0IGsgb2Yga2V5c0EpIHtcbiAgICBpZiAoKGFba10gPz8gMCkgIT09IChiW2tdID8/IDApKSByZXR1cm4gZmFsc2U7XG4gIH1cbiAgcmV0dXJuIHRydWU7XG59XG4iLCAiaW1wb3J0IHsgRUxFTUVOVFMsIGdldFBvbGFyaXR5TGFiZWwsIFNBTkRCT1hfRUxFTUVOVFMgfSBmcm9tICcuL2NoZW1pc3RyeSc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBCb25kaW5nU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBBdG9tRW50aXR5LCBCb25kRW50aXR5LCBVaUJ1dHRvblJlY3QgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIExhYlJlbmRlcmVyIHtcbiAgcHVibGljIGJ1dHRvbnM6IFVpQnV0dG9uUmVjdFtdID0gW107XG4gIHB1YmxpYyBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcbiAgcHVibGljIHNob3dMZXZlbE1lbnUgPSBmYWxzZTtcbiAgcHVibGljIGhvdmVyQnV0dG9uSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgbXV0ZWQgPSBmYWxzZTtcbiAgcHVibGljIGNvbXBsZXRlZExldmVsczogbnVtYmVyW10gPSBbXTtcblxuICByZW5kZXIoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogQm9uZGluZ1NpbXVsYXRpb24sIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5idXR0b25zID0gW107XG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIDEuIER5bmFtaWMgaHVlLXNoaWZ0aW5nIGxhYiBiYWNrZHJvcFxuICAgIHRoaXMuZHJhd0JhY2tncm91bmQoY3R4LCBzaW0sIHcsIGgpO1xuXG4gICAgLy8gMi4gV29ybGQgc3BhY2UgbGF5ZXIgKHdpdGggY2FtZXJhICsgc3VidGxlIHNjcmVlbiBzaGFrZSlcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHNoYWtlWCA9IHNpbS5zY3JlZW5TaGFrZSA+IDAgPyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBzaW0uc2NyZWVuU2hha2UgOiAwO1xuICAgIGNvbnN0IHNoYWtlWSA9IHNpbS5zY3JlZW5TaGFrZSA+IDAgPyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBzaW0uc2NyZWVuU2hha2UgOiAwO1xuICAgIGN0eC5zY2FsZShzaW0uY2FtWm9vbSwgc2ltLmNhbVpvb20pO1xuICAgIGN0eC50cmFuc2xhdGUoLXNpbS5jYW1YICsgc2hha2VYLCAtc2ltLmNhbVkgKyBzaGFrZVkpO1xuXG4gICAgdGhpcy5kcmF3V29ybGRHcmlkKGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdEYW1wZW5lcnMoY3R4LCBzaW0pO1xuICAgIHRoaXMuZHJhd1Nob2Nrd2F2ZXMoY3R4LCBzaW0pO1xuICAgIHRoaXMuZHJhd1Byb3hpbWl0eVByZXZpZXcoY3R4LCBzaW0pO1xuICAgIHRoaXMuZHJhd0JvbmRzKGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdEcmFnVGV0aGVyKGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdBdG9tcyhjdHgsIHNpbSk7XG4gICAgdGhpcy5kcmF3T3BlcmF0b3IoY3R4LCBzaW0pO1xuICAgIHRoaXMuZHJhd1BhcnRpY2xlcyhjdHgsIHNpbSk7XG4gICAgdGhpcy5kcmF3Q2FsbG91dHMoY3R4LCBzaW0pO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDMuIFNjcmVlbi1zcGFjZSBkaWVnZXRpYyBIVUQgJiBvdmVybGF5c1xuICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmRyYXdUaXRsZU92ZXJsYXkoY3R4LCBzaW0sIHcsIGgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRyYXdIdWQoY3R4LCBzaW0sIHcsIGgpO1xuICAgICAgaWYgKHRoaXMuc2hvd0xldmVsTWVudSkge1xuICAgICAgICB0aGlzLmRyYXdMZXZlbE1lbnUoY3R4LCBzaW0sIHcsIGgpO1xuICAgICAgfSBlbHNlIGlmIChzaW0uc2NyZWVuID09PSAnbGV2ZWxfY29tcGxldGUnKSB7XG4gICAgICAgIHRoaXMuZHJhd0xldmVsQ29tcGxldGVPdmVybGF5KGN0eCwgc2ltLCB3LCBoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2dyb3VuZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IEJvbmRpbmdTaW11bGF0aW9uLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gU2hpZnQgaHVlIHNtb290aGx5IGZyb20gZGVlcCBsYWIgaW5kaWdvICgyMjJkZWcpIHRvd2FyZCBzZXJlbmUgYmlvbHVtaW5lc2NlbnQgdGVhbCAoMTcyZGVnKVxuICAgIGNvbnN0IGh1ZUEgPSAyMjIgLSBzaW0uYmdIdWVTaGlmdCAqIDQ4O1xuICAgIGNvbnN0IGh1ZUIgPSAyMzIgLSBzaW0uYmdIdWVTaGlmdCAqIDQ0O1xuICAgIGNvbnN0IHNhdEEgPSA0NiArIHNpbS5iZ0h1ZVNoaWZ0ICogMTQ7XG4gICAgY29uc3QgbGlnaHRBID0gOCArIHNpbS5iZ0h1ZVNoaWZ0ICogNDtcbiAgICBjb25zdCBsaWdodEIgPSAxMyArIHNpbS5iZ0h1ZVNoaWZ0ICogNTtcblxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuNDUsIDQwLCB3ICogMC41LCBoICogMC41LCBNYXRoLm1heCh3LCBoKSAqIDAuODUpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGBoc2woJHtodWVBLnRvRml4ZWQoMSl9LCAke3NhdEEudG9GaXhlZCgxKX0lLCAke2xpZ2h0Qi50b0ZpeGVkKDEpfSUpYCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgYGhzbCgke2h1ZUIudG9GaXhlZCgxKX0sIDQ4JSwgJHtsaWdodEEudG9GaXhlZCgxKX0lKWApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBhbWJpZW50IHN0YWJpbGl6YXRpb24gYXVyb3JhIGdsb3dcbiAgICBpZiAoc2ltLmJnSHVlU2hpZnQgPiAwLjA1KSB7XG4gICAgICBjb25zdCBhdXJhID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICB3ICogMC41LFxuICAgICAgICBoICogMC4zLFxuICAgICAgICAxMCxcbiAgICAgICAgdyAqIDAuNSxcbiAgICAgICAgaCAqIDAuMyxcbiAgICAgICAgTWF0aC5tYXgodywgaCkgKiAwLjY1XG4gICAgICApO1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMCwgYHJnYmEoNTIsIDIxMSwgMTUzLCAkeyhzaW0uYmdIdWVTaGlmdCAqIDAuMTQpLnRvRml4ZWQoMyl9KWApO1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTIsIDIxMSwgMTUzLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGF1cmE7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V29ybGRHcmlkKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IEJvbmRpbmdTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IDY0O1xuICAgIGNvbnN0IHdvcmxkVyA9IHNpbS5sZXZlbC53b3JsZFdpZHRoO1xuICAgIGNvbnN0IHdvcmxkSCA9IHNpbS5sZXZlbC53b3JsZEhlaWdodDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gTWlub3IgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDE0OCwgMTYzLCAxODQsICR7KDAuMDYgKyBzaW0uYmdIdWVTaGlmdCAqIDAuMDMpLnRvRml4ZWQoMyl9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHdvcmxkVzsgeCArPSBzdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCB3b3JsZEgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8PSB3b3JsZEg7IHkgKz0gc3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8od29ybGRXLCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTWFqb3IgY3Jvc3NoYWlycyBldmVyeSA0IGNlbGxzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNTYsIDE4OSwgMjQ4LCAkeygwLjEgKyBzaW0uYmdIdWVTaGlmdCAqIDAuMDYpLnRvRml4ZWQoMyl9KWA7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSBzdGVwICogMjsgeCA8IHdvcmxkVzsgeCArPSBzdGVwICogNCkge1xuICAgICAgZm9yIChsZXQgeSA9IHN0ZXAgKiAyOyB5IDwgd29ybGRIOyB5ICs9IHN0ZXAgKiA0KSB7XG4gICAgICAgIGN0eC5tb3ZlVG8oeCAtIDYsIHkpO1xuICAgICAgICBjdHgubGluZVRvKHggKyA2LCB5KTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4LCB5IC0gNik7XG4gICAgICAgIGN0eC5saW5lVG8oeCwgeSArIDYpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgbGFiIGNoYW1iZXIgYm9yZGVyXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjIyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnN0cm9rZVJlY3QoMTgsIDY0LCB3b3JsZFcgLSAzNiwgd29ybGRIIC0gMTIwKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFtcGVuZXJzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IEJvbmRpbmdTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkIG9mIHNpbS5kYW1wZW5lcnMpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGQueCwgZC55KTtcblxuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4oZC5wdWxzZVBoYXNlKSAqIDAuMDM1O1xuICAgICAgY29uc3QgciA9IGQucmFkaXVzICogcHVsc2U7XG5cbiAgICAgIC8vIFNvZnQgZmllbGQgZmlsbFxuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCA4LCAwLCAwLCByKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC4yMiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC4wOCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBEYXNoZWQgb3V0ZXIgYm91bmRhcnkgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNDUsIDIxMiwgMTkxLCAwLjU1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbOCwgNl0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBIZXhhZ29uYWwgZW1pdHRlciBjb3JlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwZjI5MmUnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyZGQ0YmYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJIC8gMykgKiBpICsgZC5wdWxzZVBoYXNlICogMC4yO1xuICAgICAgICBjb25zdCBoeCA9IE1hdGguY29zKGFuZykgKiAxNDtcbiAgICAgICAgY29uc3QgaHkgPSBNYXRoLnNpbihhbmcpICogMTQ7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKGh4LCBoeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhoeCwgaHkpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNWVlYWQ0JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Nob2Nrd2F2ZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogQm9uZGluZ1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHN3IG9mIHNpbS5zaG9ja3dhdmVzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3cuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBzdy5hbHBoYSAqIDAuNzUpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHN3LmRhbXBlbmVkID8gMi41IDogNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoc3cueCwgc3cueSwgc3cucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Byb3hpbWl0eVByZXZpZXcoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogQm9uZGluZ1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNpbS5kcmFnQXRvbUlkICE9PSBudWxsKSByZXR1cm47XG4gICAgY29uc3QgcGFpciA9IHNpbS5nZXROZWFyZXN0QXRvbVBhaXJUb09wZXJhdG9yKDIzMCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgW2EsIGJdID0gcGFpcjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNl0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGEueCwgYS55KTtcbiAgICBjdHgubGluZVRvKGIueCwgYi55KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJhZ1RldGhlcihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBCb25kaW5nU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGlmIChzaW0uZHJhZ0F0b21JZCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgIGNvbnN0IGEgPSBzaW0uZ2V0QXRvbUJ5SWQoc2ltLmRyYWdBdG9tSWQpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdGFyZ2V0QXRvbSA9IHNpbS5ob3ZlckF0b21JZCAhPT0gbnVsbCAmJiBzaW0uaG92ZXJBdG9tSWQgIT09IGEuaWRcbiAgICAgID8gc2ltLmdldEF0b21CeUlkKHNpbS5ob3ZlckF0b21JZClcbiAgICAgIDogbnVsbDtcbiAgICBjb25zdCB0eCA9IHRhcmdldEF0b20gPyB0YXJnZXRBdG9tLnggOiBzaW0ucG9pbnRlcldvcmxkWDtcbiAgICBjb25zdCB0eSA9IHRhcmdldEF0b20gPyB0YXJnZXRBdG9tLnkgOiBzaW0ucG9pbnRlcldvcmxkWTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdGFyZ2V0QXRvbSA/ICcjMzRkMzk5JyA6ICcjMzhiZGY4JztcbiAgICBjdHgubGluZVdpZHRoID0gdGFyZ2V0QXRvbSA/IDQgOiAyLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKHRhcmdldEF0b20gPyBbXSA6IFs4LCA2XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgIGN0eC5saW5lVG8odHgsIHR5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGlmICh0YXJnZXRBdG9tKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjExLCAxNTMsIDAuNjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0YXJnZXRBdG9tLngsIHRhcmdldEF0b20ueSwgdGFyZ2V0QXRvbS5yYWRpdXMgKyAxNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qm9uZHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogQm9uZGluZ1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGJvbmQgb2Ygc2ltLmJvbmRzKSB7XG4gICAgICBjb25zdCBhID0gc2ltLmdldEF0b21CeUlkKGJvbmQuYXRvbUEpO1xuICAgICAgY29uc3QgYiA9IHNpbS5nZXRBdG9tQnlJZChib25kLmF0b21CKTtcbiAgICAgIGlmICghYSB8fCAhYikgY29udGludWU7XG4gICAgICB0aGlzLmRyYXdTaW5nbGVCb25kKGN0eCwgc2ltLCBib25kLCBhLCBiKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaW5nbGVCb25kKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogQm9uZGluZ1NpbXVsYXRpb24sXG4gICAgYm9uZDogQm9uZEVudGl0eSxcbiAgICBhOiBBdG9tRW50aXR5LFxuICAgIGI6IEF0b21FbnRpdHlcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSBiLnggLSBhLng7XG4gICAgY29uc3QgZHkgPSBiLnkgLSBhLnk7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuXG4gICAgLy8gRGV0ZXJtaW5lIGNvbG9yOiBzbW9vdGhseSBibGVuZCBmcm9tIGNhbG0gYmx1ZS9wb2xhciBpbmRpZ28gLT4gaGF6YXJkIG9yYW5nZSBvbiBzdHJlc3NcbiAgICBjb25zdCBzdHJlc3NUID0gTWF0aC5taW4oMSwgYm9uZC5zdHJlc3MgKiAxLjE1KTtcbiAgICBjb25zdCBiYXNlQ29sb3IgPVxuICAgICAgYm9uZC5wb2xhcml0eSA9PT0gJ2lvbmljJ1xuICAgICAgICA/IFsyNDksIDExNSwgMjJdIC8vIGhhemFyZCBvcmFuZ2VcbiAgICAgICAgOiBib25kLnBvbGFyaXR5ID09PSAncG9sYXInXG4gICAgICAgICAgPyBbOTksIDEwMiwgMjQxXSAvLyBlbGVjdHJpYyBpbmRpZ29cbiAgICAgICAgICA6IFs1NiwgMTg5LCAyNDhdOyAvLyBjYWxtIGN5YW4tYmx1ZVxuICAgIGNvbnN0IGhhemFyZENvbG9yID0gWzI0OSwgMTE1LCAyMl07XG4gICAgY29uc3QgciA9IE1hdGgucm91bmQoYmFzZUNvbG9yWzBdICsgKGhhemFyZENvbG9yWzBdIC0gYmFzZUNvbG9yWzBdKSAqIHN0cmVzc1QpO1xuICAgIGNvbnN0IGcgPSBNYXRoLnJvdW5kKGJhc2VDb2xvclsxXSArIChoYXphcmRDb2xvclsxXSAtIGJhc2VDb2xvclsxXSkgKiBzdHJlc3NUKTtcbiAgICBjb25zdCBibCA9IE1hdGgucm91bmQoYmFzZUNvbG9yWzJdICsgKGhhemFyZENvbG9yWzJdIC0gYmFzZUNvbG9yWzJdKSAqIHN0cmVzc1QpO1xuICAgIGNvbnN0IG1haW5SZ2IgPSBgJHtyfSwgJHtnfSwgJHtibH1gO1xuXG4gICAgY29uc3Qgd29iYmxlT2Zmc2V0ID1cbiAgICAgIGJvbmQud29iYmxlQW1wID4gMC4yID8gTWF0aC5zaW4oc2ltLmVsYXBzZWQgKiAyNiArIGJvbmQuaWQgKiAxLjcpICogYm9uZC53b2JibGVBbXAgOiAwO1xuXG4gICAgLy8gU2tldyBmYWN0b3I6IDAgPSBzeW1tZXRyaWMsIHBvc2l0aXZlID0gY2xvdWQgYnVsZ2VzIHRvd2FyZCBCLCBuZWdhdGl2ZSA9IHRvd2FyZCBBXG4gICAgY29uc3Qgc2tld0Ftb3VudCA9IGJvbmQucHVsbERpciAqIE1hdGgubWluKDAuNDIsIGJvbmQuZGVsdGFFTiAqIDAuMjIpO1xuICAgIGNvbnN0IGNsb3VkQ2VudGVyWCA9IGRpc3QgKiAoMC41ICsgc2tld0Ftb3VudCAqIDAuNTUpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGEueCwgYS55KTtcbiAgICBjdHgucm90YXRlKGFuZ2xlKTtcblxuICAgIC8vIDEuIFN0cmV0Y2h5IGdsb3dpbmcgZWxlY3Ryb24gY2xvdWQgZW52ZWxvcGUgKGFzeW1tZXRyaWMgcGVhci9wZWFudXQgc2hhcGUpXG4gICAgY29uc3QgYnVsYkEgPSAoMTggKyBib25kLm9yZGVyICogNSkgKiAoMSAtIHNrZXdBbW91bnQgKiAwLjg1KTtcbiAgICBjb25zdCBidWxiQiA9ICgxOCArIGJvbmQub3JkZXIgKiA1KSAqICgxICsgc2tld0Ftb3VudCAqIDAuOTUpO1xuICAgIGNvbnN0IHdhaXN0ID0gKDEzICsgYm9uZC5vcmRlciAqIDQpICsgTWF0aC5hYnMod29iYmxlT2Zmc2V0KSAqIDAuMztcblxuICAgIC8vIE91dGVyIGdsb3cgY2xvdWRcbiAgICBjb25zdCBjbG91ZEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgZGlzdCwgMCk7XG4gICAgaWYgKGJvbmQucHVsbERpciA+IDApIHtcbiAgICAgIGNsb3VkR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoJHttYWluUmdifSwgMC4xNClgKTtcbiAgICAgIGNsb3VkR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgYHJnYmEoJHttYWluUmdifSwgMC4zNClgKTtcbiAgICAgIGNsb3VkR3JhZC5hZGRDb2xvclN0b3AoMSwgYHJnYmEoJHttYWluUmdifSwgMC41MilgKTtcbiAgICB9IGVsc2UgaWYgKGJvbmQucHVsbERpciA8IDApIHtcbiAgICAgIGNsb3VkR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoJHttYWluUmdifSwgMC41MilgKTtcbiAgICAgIGNsb3VkR3JhZC5hZGRDb2xvclN0b3AoMC40NSwgYHJnYmEoJHttYWluUmdifSwgMC4zNClgKTtcbiAgICAgIGNsb3VkR3JhZC5hZGRDb2xvclN0b3AoMSwgYHJnYmEoJHttYWluUmdifSwgMC4xNClgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2xvdWRHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgke21haW5SZ2J9LCAwLjI4KWApO1xuICAgICAgY2xvdWRHcmFkLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKCR7bWFpblJnYn0sIDAuNDApYCk7XG4gICAgICBjbG91ZEdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKCR7bWFpblJnYn0sIDAuMjgpYCk7XG4gICAgfVxuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGNsb3VkR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhhLnJhZGl1cyAqIDAuNTUsIC1idWxiQSAqIDAuNTUpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKFxuICAgICAgZGlzdCAqIDAuMzIsXG4gICAgICAtYnVsYkEgKyB3b2JibGVPZmZzZXQgKiAwLjcsXG4gICAgICBkaXN0ICogMC42OCxcbiAgICAgIC1idWxiQiArIHdvYmJsZU9mZnNldCAqIDAuNyxcbiAgICAgIGRpc3QgLSBiLnJhZGl1cyAqIDAuNTUsXG4gICAgICAtYnVsYkIgKiAwLjU1XG4gICAgKTtcbiAgICBjdHgubGluZVRvKGRpc3QgLSBiLnJhZGl1cyAqIDAuNTUsIGJ1bGJCICogMC41NSk7XG4gICAgY3R4LmJlemllckN1cnZlVG8oXG4gICAgICBkaXN0ICogMC42OCxcbiAgICAgIGJ1bGJCICsgd29iYmxlT2Zmc2V0ICogMC43LFxuICAgICAgZGlzdCAqIDAuMzIsXG4gICAgICBidWxiQSArIHdvYmJsZU9mZnNldCAqIDAuNyxcbiAgICAgIGEucmFkaXVzICogMC41NSxcbiAgICAgIGJ1bGJBICogMC41NVxuICAgICk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDbG91ZCBoaWdobGlnaHQgb3V0bGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKCR7bWFpblJnYn0sICR7Ym9uZC5pZCA9PT0gc2ltLmhvdmVyQm9uZElkID8gMC45IDogMC40NX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gYm9uZC5pZCA9PT0gc2ltLmhvdmVyQm9uZElkID8gMi41IDogMS41O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDIuIFNoYXJlZCBlbGVjdHJvbi1wYWlyIHRyYWNrcyAoMSwgMiwgb3IgMyBwYXJhbGxlbCBnbG93aW5nIHN0cmFuZHMpXG4gICAgY29uc3Qgc3BhY2luZyA9IGJvbmQub3JkZXIgPT09IDEgPyAwIDogYm9uZC5vcmRlciA9PT0gMiA/IDkgOiA4LjU7XG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCBib25kLm9yZGVyOyBrKyspIHtcbiAgICAgIGNvbnN0IHRyYWNrWSA9IChrIC0gKGJvbmQub3JkZXIgLSAxKSAvIDIpICogc3BhY2luZztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKCR7bWFpblJnYn0sIDAuODUpYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGEucmFkaXVzICogMC43NSwgdHJhY2tZKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGNsb3VkQ2VudGVyWCwgdHJhY2tZICsgd29iYmxlT2Zmc2V0LCBkaXN0IC0gYi5yYWRpdXMgKiAwLjc1LCB0cmFja1kpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBUd28gb3JiaXRpbmcgc2hhcmVkIGVsZWN0cm9ucyBwZXIgYm9uZCBvcmRlciwgcHVsbGVkIHRvd2FyZCBoaWdoZXIgRU4gYXRvbVxuICAgICAgZm9yIChsZXQgZUlkeCA9IDA7IGVJZHggPCAyOyBlSWR4KyspIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSBib25kLmVsZWN0cm9uUGhhc2UgKyBrICogMi4xICsgZUlkeCAqIE1hdGguUEk7XG4gICAgICAgIGNvbnN0IHJhd1QgPSAwLjUgKyBNYXRoLnNpbihwaGFzZSkgKiAwLjI4O1xuICAgICAgICAvLyBCaWFzIHQgdG93YXJkIHRoZSBoaWdoZXIgZWxlY3Ryb25lZ2F0aXZpdHkgYXRvbVxuICAgICAgICBjb25zdCBiaWFzZWRUID0gTWF0aC5tYXgoMC4yLCBNYXRoLm1pbigwLjgsIHJhd1QgKyBza2V3QW1vdW50ICogMC40MikpO1xuICAgICAgICBjb25zdCBleCA9IGJpYXNlZFQgKiBkaXN0O1xuICAgICAgICBjb25zdCBleSA9IHRyYWNrWSArIE1hdGguY29zKHBoYXNlKSAqIDMuMiArIHdvYmJsZU9mZnNldCAqICgxIC0gTWF0aC5hYnMoYmlhc2VkVCAtIDAuNSkgKiAyKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoZXgsIGV5LCAzLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoJHttYWluUmdifSwgMC45KWA7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhleCwgZXksIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBMaXZlIERpcG9sZSBBcnJvdyAoKy0tLT4gZnJvbSBsb3cgRU4gdG8gaGlnaCBFTilcbiAgICBpZiAoYm9uZC5wdWxsRGlyICE9PSAwICYmIGJvbmQuZGVsdGFFTiA+PSAwLjQpIHtcbiAgICAgIGNvbnN0IGFycm93WSA9IC0oTWF0aC5tYXgoYnVsYkEsIGJ1bGJCKSArIDE1KTtcbiAgICAgIGNvbnN0IGhhbGZMZW4gPSBNYXRoLm1pbigzNCwgZGlzdCAqIDAuMjQpO1xuICAgICAgY29uc3QgbWlkWCA9IGRpc3QgKiAwLjU7XG4gICAgICBjb25zdCBzdGFydFggPSBib25kLnB1bGxEaXIgPiAwID8gbWlkWCAtIGhhbGZMZW4gOiBtaWRYICsgaGFsZkxlbjtcbiAgICAgIGNvbnN0IGVuZFggPSBib25kLnB1bGxEaXIgPiAwID8gbWlkWCArIGhhbGZMZW4gOiBtaWRYIC0gaGFsZkxlbjtcbiAgICAgIGNvbnN0IGRpciA9IGJvbmQucHVsbERpcjtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYm9uZC5wb2xhcml0eSA9PT0gJ2lvbmljJyA/ICcjZmI5MjNjJyA6ICcjZTBlN2ZmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBib25kLnBvbGFyaXR5ID09PSAnaW9uaWMnID8gJyNmYjkyM2MnIDogJyNlMGU3ZmYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcblxuICAgICAgLy8gU2hhZnRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3RhcnRYLCBhcnJvd1kpO1xuICAgICAgY3R4LmxpbmVUbyhlbmRYLCBhcnJvd1kpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBQbHVzLXRhaWwgY3Jvc3NiYXIgKFx1MDNCNCsgZW5kKVxuICAgICAgY29uc3QgY3Jvc3NYID0gc3RhcnRYICsgZGlyICogNztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3Jvc3NYLCBhcnJvd1kgLSA1KTtcbiAgICAgIGN0eC5saW5lVG8oY3Jvc3NYLCBhcnJvd1kgKyA1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQXJyb3doZWFkIChcdTAzQjQtIGVuZClcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZW5kWCwgYXJyb3dZKTtcbiAgICAgIGN0eC5saW5lVG8oZW5kWCAtIGRpciAqIDgsIGFycm93WSAtIDQuNSk7XG4gICAgICBjdHgubGluZVRvKGVuZFggLSBkaXIgKiA4LCBhcnJvd1kgKyA0LjUpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gNC4gVXByaWdodCB3b3JsZC1zcGFjZSBcdTAzOTRFTiAmIHBvbGFyaXR5IHBpbGwgKyBcdTAzQjQrL1x1MDNCNC0gdGFnc1xuICAgIGNvbnN0IG14ID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgY29uc3QgbXkgPSAoYS55ICsgYi55KSAqIDAuNTtcbiAgICBjb25zdCBwZXJwWCA9IC1keSAvIGRpc3Q7XG4gICAgY29uc3QgcGVycFkgPSBkeCAvIGRpc3Q7XG4gICAgLy8gQWx3YXlzIHBsYWNlIGJhZGdlIGNsZWFubHkgYmVsb3cvYXdheSBmcm9tIHRoZSBkaXBvbGUgYXJyb3cgYW5kIGF0b20gdmFsZW5jZSBsYWJlbHNcbiAgICBjb25zdCBsYWJlbFNpZ24gPSBwZXJwWSA+PSAwID8gMSA6IC0xO1xuICAgIGNvbnN0IGx4ID0gbXggKyBwZXJwWCAqICh3YWlzdCArIDM2KSAqIGxhYmVsU2lnbjtcbiAgICBjb25zdCBseSA9IG15ICsgcGVycFkgKiAod2Fpc3QgKyAzNikgKiBsYWJlbFNpZ247XG5cbiAgICBjb25zdCBwaWxsVGV4dCA9IGBcdTAzOTRFTiAke2JvbmQuZGVsdGFFTi50b0ZpeGVkKDEpfSBcdTAwQjcgJHtnZXRQb2xhcml0eUxhYmVsKGJvbmQucG9sYXJpdHkpfWA7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQocGlsbFRleHQpLndpZHRoO1xuICAgIGNvbnN0IHB3ID0gdHcgKyAxNDtcbiAgICBjb25zdCBwaCA9IDIwO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuODYpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgke21haW5SZ2J9LCAwLjg1KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICByb3VuZFJlY3QoY3R4LCBseCAtIHB3ICogMC41LCBseSAtIHBoICogMC41LCBwdywgcGgsIDEwKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBib25kLnBvbGFyaXR5ID09PSAnaW9uaWMnID8gJyNmZGJhNzQnIDogJyNlMmU4ZjAnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHBpbGxUZXh0LCBseCwgbHkgKyAwLjUpO1xuXG4gICAgLy8gRHJhdyBcdTAzQjQrIGFuZCBcdTAzQjQtIGJhZGdlcyBuZWFyIHRoZSBhdG9tcyBmb3IgcG9sYXIvaW9uaWMgYm9uZHNcbiAgICBpZiAoYm9uZC5wdWxsRGlyICE9PSAwICYmIGJvbmQuZGVsdGFFTiA+PSAwLjQpIHtcbiAgICAgIGNvbnN0IHBsdXNBdG9tID0gYm9uZC5wdWxsRGlyID4gMCA/IGEgOiBiO1xuICAgICAgY29uc3QgbWludXNBdG9tID0gYm9uZC5wdWxsRGlyID4gMCA/IGIgOiBhO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgIGN0eC5maWxsVGV4dCgnXHUwM0I0KycsIHBsdXNBdG9tLngsIHBsdXNBdG9tLnkgLSBwbHVzQXRvbS5yYWRpdXMgLSAyMCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYm9uZC5wb2xhcml0eSA9PT0gJ2lvbmljJyA/ICcjZmI5MjNjJyA6ICcjYzA4NGZjJztcbiAgICAgIGN0eC5maWxsVGV4dCgnXHUwM0I0XHUyMjEyJywgbWludXNBdG9tLngsIG1pbnVzQXRvbS55IC0gbWludXNBdG9tLnJhZGl1cyAtIDIwKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXRvbXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogQm9uZGluZ1NpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGF0b20gb2Ygc2ltLmF0b21zKSB7XG4gICAgICBjb25zdCBkZWYgPSBFTEVNRU5UU1thdG9tLmVsZW1lbnRdO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gYXRvbS5pZCA9PT0gc2ltLmhvdmVyQXRvbUlkIHx8IGF0b20uaWQgPT09IHNpbS5kcmFnQXRvbUlkO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShhdG9tLngsIGF0b20ueSk7XG5cbiAgICAgIC8vIE91dGVyIGdsb3cgaGFsb1xuICAgICAgY29uc3QgaGFsb0NvbG9yID0gYXRvbS5pc092ZXJib25kZWRcbiAgICAgICAgPyAncmdiYSgyMzksIDY4LCA2OCwgMC40MiknXG4gICAgICAgIDogYXRvbS5pc1NhdGlzZmllZFxuICAgICAgICAgID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjM2KSdcbiAgICAgICAgICA6IGRlZi5nbG93Q29sb3I7XG4gICAgICBjb25zdCBoYWxvUiA9IGF0b20ucmFkaXVzICsgKGF0b20uaXNTYXRpc2ZpZWQgPyAyMiArIE1hdGguc2luKGF0b20ucHVsc2VUaW1lcikgKiAzIDogMTYpO1xuICAgICAgY29uc3QgaGFsbyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCBhdG9tLnJhZGl1cyAqIDAuNCwgMCwgMCwgaGFsb1IpO1xuICAgICAgaGFsby5hZGRDb2xvclN0b3AoMCwgaGFsb0NvbG9yKTtcbiAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaGFsbztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgaGFsb1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFZhbGVuY2Ugc2hlbGwgcmluZ1xuICAgICAgY29uc3Qgc2hlbGxSID0gYXRvbS5yYWRpdXMgKyAxMDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGF0b20uaXNPdmVyYm9uZGVkXG4gICAgICAgID8gJyNmOTczMTYnXG4gICAgICAgIDogYXRvbS5pc1NhdGlzZmllZFxuICAgICAgICAgID8gJyMzNGQzOTknXG4gICAgICAgICAgOiBpc0hvdmVyZWRcbiAgICAgICAgICAgID8gJyMzOGJkZjgnXG4gICAgICAgICAgICA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNDIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBhdG9tLmlzU2F0aXNmaWVkIHx8IGlzSG92ZXJlZCA/IDIuNCA6IDEuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgc2hlbGxSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFZhbGVuY2UgZWxlY3Ryb24gc2xvdHMgYXJvdW5kIHRoZSByaW5nICgyIGZvciBILCA4IGZvciBvY3RldCBlbGVtZW50cylcbiAgICAgIGNvbnN0IHNsb3RzID0gZGVmLnRhcmdldFNoZWxsO1xuICAgICAgY29uc3QgZmlsbGVkID0gTWF0aC5taW4oc2xvdHMsIGF0b20udG90YWxFbGVjdHJvbnMpO1xuICAgICAgY29uc3Qgb3ZlcmZsb3cgPSBNYXRoLm1heCgwLCBhdG9tLnRvdGFsRWxlY3Ryb25zIC0gc2xvdHMpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzbG90czsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gc2xvdHMgLSBNYXRoLlBJIC8gMiArIHNpbS5lbGFwc2VkICogMC4yNTtcbiAgICAgICAgY29uc3Qgc3ggPSBNYXRoLmNvcyhhbmcpICogc2hlbGxSO1xuICAgICAgICBjb25zdCBzeSA9IE1hdGguc2luKGFuZykgKiBzaGVsbFI7XG5cbiAgICAgICAgaWYgKGkgPCBmaWxsZWQpIHtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gYXRvbS5pc092ZXJib25kZWRcbiAgICAgICAgICAgID8gJyNmOTczMTYnXG4gICAgICAgICAgICA6IGF0b20uaXNTYXRpc2ZpZWRcbiAgICAgICAgICAgICAgPyAnIzM0ZDM5OSdcbiAgICAgICAgICAgICAgOiAnIzdkZDNmYyc7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoc3gsIHN5LCAzLjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEVtcHR5IHZhbGVuY2Ugc2xvdCBzb2NrZXRcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMwZjE3MmEnO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyNiwgMjMyLCAyNDAsIDAuNjUpJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKHN4LCBzeSwgMy42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU2hvdyBleHRyYSBvdmVyLWJvbmRlZCBoYXphcmQgc3BhcmtzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IG92ZXJmbG93OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBNYXRoLm1heCgxLCBvdmVyZmxvdykgKyBzaW0uZWxhcHNlZCAqIDMuNTtcbiAgICAgICAgY29uc3Qgc3ggPSBNYXRoLmNvcyhhbmcpICogKHNoZWxsUiArIDcpO1xuICAgICAgICBjb25zdCBzeSA9IE1hdGguc2luKGFuZykgKiAoc2hlbGxSICsgNyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2VmNDQ0NCc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzeCwgc3ksIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29yZSBzcGhlcmUgd2l0aCBjcmlzcCByYWRpYWwgZ3JhZGllbnRcbiAgICAgIGNvbnN0IGNvcmVHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICAtYXRvbS5yYWRpdXMgKiAwLjMsXG4gICAgICAgIC1hdG9tLnJhZGl1cyAqIDAuMyxcbiAgICAgICAgMixcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgYXRvbS5yYWRpdXNcbiAgICAgICk7XG4gICAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMCwgZGVmLmFjY2VudENvbG9yKTtcbiAgICAgIGNvcmVHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCBkZWYuY29yZUNvbG9yKTtcbiAgICAgIGNvcmVHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzBmMTcyYScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvcmVHcmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCBhdG9tLnJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYXRvbS5pc1NhdGlzZmllZFxuICAgICAgICA/ICcjMzRkMzk5J1xuICAgICAgICA6IGF0b20uaXNPdmVyYm9uZGVkXG4gICAgICAgICAgPyAnI2VmNDQ0NCdcbiAgICAgICAgICA6IGlzSG92ZXJlZFxuICAgICAgICAgICAgPyAnI2ZmZmZmZidcbiAgICAgICAgICAgIDogJ3JnYmEoMjU1LDI1NSwyNTUsMC40NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzSG92ZXJlZCA/IDIuOCA6IDEuODtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gRWxlbWVudCBTeW1ib2xcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHthdG9tLnJhZGl1cyA+IDMwID8gMjAgOiAxN31weCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoYXRvbS5lbGVtZW50LCAwLCAtNCk7XG5cbiAgICAgIC8vIEVsZWN0cm9uZWdhdGl2aXR5IHZhbHVlIGluc2lkZSBsb3dlciBjb3JlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQxLCAyNDUsIDI0OSwgMC45MiknO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxUZXh0KGBFTiAke2RlZi5lbGVjdHJvbmVnYXRpdml0eS50b0ZpeGVkKDEpfWAsIDAsIDEyKTtcblxuICAgICAgLy8gVmFsZW5jZSBwcm9ncmVzcyBwaWxsIGJlbmVhdGggYXRvbSAoZS5nLiBcIjYvOCBlLVwiKVxuICAgICAgY29uc3Qgc3RhdHVzVGV4dCA9IGF0b20uaXNPdmVyYm9uZGVkXG4gICAgICAgID8gYCR7YXRvbS50b3RhbEVsZWN0cm9uc30vJHtkZWYudGFyZ2V0U2hlbGx9ICFgXG4gICAgICAgIDogYCR7YXRvbS50b3RhbEVsZWN0cm9uc30vJHtkZWYudGFyZ2V0U2hlbGx9IGVcdTIwN0JgO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGF0b20uaXNPdmVyYm9uZGVkXG4gICAgICAgID8gJyNmYjkyM2MnXG4gICAgICAgIDogYXRvbS5pc1NhdGlzZmllZFxuICAgICAgICAgID8gJyMzNGQzOTknXG4gICAgICAgICAgOiAnIzk0YTNiOCc7XG4gICAgICBjdHguZmlsbFRleHQoc3RhdHVzVGV4dCwgMCwgc2hlbGxSICsgMTQpO1xuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd09wZXJhdG9yKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IEJvbmRpbmdTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3Qgb3AgPSBzaW0ub3BlcmF0b3I7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKG9wLngsIG9wLnkpO1xuXG4gICAgLy8gT3V0ZXIgbWFnbmV0aWMgdGV0aGVyIHJpbmdcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIG9wLnJhZGl1cyArIDcgKyBNYXRoLnNpbihzaW0uZWxhcHNlZCAqIDUpICogMS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnJvdGF0ZShvcC5hbmdsZSk7XG5cbiAgICAvLyBUaHJ1c3RlciBnbG93XG4gICAgaWYgKG9wLnRocnVzdCA+IDAuMDUpIHtcbiAgICAgIGNvbnN0IHRMZW4gPSAxMCArIG9wLnRocnVzdCAqIDE4O1xuICAgICAgY29uc3QgdEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoLW9wLnJhZGl1cywgMCwgLW9wLnJhZGl1cyAtIHRMZW4sIDApO1xuICAgICAgdEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMC44NSknKTtcbiAgICAgIHRHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwgMTg5LCAyNDgsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdEdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1vcC5yYWRpdXMgKyA0LCAtNik7XG4gICAgICBjdHgubGluZVRvKC1vcC5yYWRpdXMgLSB0TGVuLCAwKTtcbiAgICAgIGN0eC5saW5lVG8oLW9wLnJhZGl1cyArIDQsIDYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBTbGVlayB2ZWN0b3IgdGV0aGVyLW9wZXJhdG9yIGh1bGxcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwZjE3MmEnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG9wLnJhZGl1cyArIDQsIDApO1xuICAgIGN0eC5saW5lVG8oLW9wLnJhZGl1cyArIDQsIC1vcC5yYWRpdXMgKiAwLjc4KTtcbiAgICBjdHgubGluZVRvKC1vcC5yYWRpdXMgKiAwLjQ1LCAwKTtcbiAgICBjdHgubGluZVRvKC1vcC5yYWRpdXMgKyA0LCBvcC5yYWRpdXMgKiAwLjc4KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciBjb3JlIGJlYWNvblxuICAgIGN0eC5maWxsU3R5bGUgPSBzaW0uYWN0aXZlVG9vbCA9PT0gJ2RhbXBlbmVyJyA/ICcjMmRkNGJmJyA6IHNpbS5hY3RpdmVUb29sID09PSAnYnJlYWsnID8gJyNmYjkyM2MnIDogJyM3ZGQzZmMnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDIsIDAsIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBCb25kaW5nU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiBzaW0ucGFydGljbGVzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5zaXplLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDYWxsb3V0cyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBCb25kaW5nU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiBzaW0uY2FsbG91dHMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMSwgKGMubGlmZSAvIGMubWF4TGlmZSkgKiAxLjQpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIGFscGhhKTtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxNXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzBiMTEyMCc7XG4gICAgICBjdHguZmlsbFRleHQoYy50ZXh0LCBjLnggKyAxLCBjLnkgKyAxKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjLmNvbG9yO1xuICAgICAgY3R4LmZpbGxUZXh0KGMudGV4dCwgYy54LCBjLnkpO1xuXG4gICAgICBpZiAoYy5zdWJ0ZXh0KSB7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZTJlOGYwJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGMuc3VidGV4dCwgYy54LCBjLnkgKyAxNik7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0h1ZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzaW06IEJvbmRpbmdTaW11bGF0aW9uLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gdyA8IDkwMDtcbiAgICBjb25zdCBwYWQgPSBpc0NvbXBhY3QgPyAxMiA6IDE4O1xuICAgIC8vIExlYXZlIHRvcC1sZWZ0IGJyZWF0aGluZyByb29tIG9uIHBob25lcyBmb3IgaG9zdCBQbGF5IG1lbnVcbiAgICBjb25zdCB0b3BMZWZ0U2FmZSA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gNjAgOiBwYWQ7XG5cbiAgICAvLyAtLS0gVG9wLUxlZnQ6IExldmVsIEJhZGdlIC0tLVxuICAgIGNvbnN0IGxldmVsTGFiZWwgPSBzaW0ubGV2ZWwudGl0bGU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9IGA3MDAgJHtpc0NvbXBhY3QgPyAxNCA6IDE2fXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmYDtcbiAgICBjb25zdCBsdmxXID0gTWF0aC5taW4odyAqIDAuMzQsIGN0eC5tZWFzdXJlVGV4dChsZXZlbExhYmVsKS53aWR0aCArIDI4KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDIzLCA0MiwgMC44MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC40KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICByb3VuZFJlY3QoY3R4LCB0b3BMZWZ0U2FmZSwgcGFkLCBsdmxXLCAzOCwgMTApO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhmYWZjJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQobGV2ZWxMYWJlbCwgdG9wTGVmdFNhZmUgKyAxNCwgcGFkICsgMTkpO1xuXG4gICAgLy8gLS0tIFRvcC1DZW50ZXI6IFRhcmdldCBNb2xlY3VsZSBQaWxscyAtLS1cbiAgICBpZiAoc2ltLnRhcmdldHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgcGlsbEggPSAzNjtcbiAgICAgIGNvbnN0IGdhcCA9IDg7XG4gICAgICBjb25zdCBwaWxsV2lkdGhzID0gc2ltLnRhcmdldHMubWFwKCh0KSA9PiB7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxNHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgICAgcmV0dXJuIE1hdGgubWF4KDc2LCBjdHgubWVhc3VyZVRleHQoYCR7dC5mb3JtdWxhfSBcdTI1Q0JgKS53aWR0aCArIDI0KTtcbiAgICAgIH0pO1xuICAgICAgY29uc3QgdG90YWxXID0gcGlsbFdpZHRocy5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKSArIGdhcCAqIChzaW0udGFyZ2V0cy5sZW5ndGggLSAxKTtcbiAgICAgIGxldCBzdGFydFggPSBNYXRoLm1heCh0b3BMZWZ0U2FmZSArIGx2bFcgKyAxMiwgKHcgLSB0b3RhbFcpICogMC41KTtcbiAgICAgIC8vIEF2b2lkIGNvbGxpZGluZyB3aXRoIHRvcC1yaWdodCBidXR0b25zXG4gICAgICBjb25zdCByaWdodFJlc2VydmUgPSAyNDA7XG4gICAgICBpZiAoc3RhcnRYICsgdG90YWxXID4gdyAtIHJpZ2h0UmVzZXJ2ZSkge1xuICAgICAgICBzdGFydFggPSBNYXRoLm1heCh0b3BMZWZ0U2FmZSArIGx2bFcgKyA4LCB3IC0gcmlnaHRSZXNlcnZlIC0gdG90YWxXKTtcbiAgICAgIH1cblxuICAgICAgc2ltLnRhcmdldHMuZm9yRWFjaCgodCwgaSkgPT4ge1xuICAgICAgICBjb25zdCBwdyA9IHBpbGxXaWR0aHNbaV07XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSB0LnNhdGlzZmllZCA/ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC4yNCknIDogJ3JnYmEoMTUsIDIzLCA0MiwgMC44NCknO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0LnNhdGlzZmllZCA/ICcjMzRkMzk5JyA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNDUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IHQuc2F0aXNmaWVkID8gMiA6IDEuNDtcbiAgICAgICAgcm91bmRSZWN0KGN0eCwgc3RhcnRYLCBwYWQgKyAxLCBwdywgcGlsbEgsIDE4KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxNHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHQuc2F0aXNmaWVkID8gJyM2ZWU3YjcnIDogJyNlMmU4ZjAnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGAke3QuZm9ybXVsYX0gJHt0LnNhdGlzZmllZCA/ICdcdTI3MTMnIDogJ1x1MjVDQid9YCwgc3RhcnRYICsgcHcgKiAwLjUsIHBhZCArIDE5KTtcbiAgICAgICAgc3RhcnRYICs9IHB3ICsgZ2FwO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gLS0tIFRvcC1SaWdodDogU2NvcmUgKyBMZXZlbHMgKyBSZXNldCArIEF1ZGlvIC0tLVxuICAgIGNvbnN0IGJ0bkggPSAzODtcbiAgICBsZXQgcnggPSB3IC0gcGFkO1xuXG4gICAgY29uc3QgbXV0ZUJ0biA9IHRoaXMuYWRkQnV0dG9uKHJ4IC0gNDQsIHBhZCwgNDQsIGJ0bkgsICdtdXRlJywgdGhpcy5tdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQScpO1xuICAgIHJ4IC09IDUyO1xuICAgIGNvbnN0IHJlc2V0QnRuID0gdGhpcy5hZGRCdXR0b24ocnggLSA0NCwgcGFkLCA0NCwgYnRuSCwgJ3Jlc2V0JywgJ1x1MjFCQScpO1xuICAgIHJ4IC09IDUyO1xuICAgIGNvbnN0IGxldmVsc0J0biA9IHRoaXMuYWRkQnV0dG9uKHJ4IC0gNzQsIHBhZCwgNzQsIGJ0bkgsICdsZXZlbHMnLCAnTEFCUycpO1xuICAgIHJ4IC09IDgyO1xuXG4gICAgLy8gU2NvcmUgcGxhdGVcbiAgICBjb25zdCBzY29yZVN0ciA9IGBQVFMgJHtzaW0uc2NvcmV9YDtcbiAgICBjdHguZm9udCA9ICc3MDAgMTRweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY29uc3Qgc2NvcmVXID0gTWF0aC5tYXgoODIsIGN0eC5tZWFzdXJlVGV4dChzY29yZVN0cikud2lkdGggKyAyMCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuODQpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIHJvdW5kUmVjdChjdHgsIHJ4IC0gc2NvcmVXLCBwYWQsIHNjb3JlVywgYnRuSCwgMTApO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoc2NvcmVTdHIsIHJ4IC0gc2NvcmVXICogMC41LCBwYWQgKyAxOSk7XG5cbiAgICB0aGlzLmRyYXdVaUJ1dHRvbihjdHgsIG11dGVCdG4pO1xuICAgIHRoaXMuZHJhd1VpQnV0dG9uKGN0eCwgcmVzZXRCdG4pO1xuICAgIHRoaXMuZHJhd1VpQnV0dG9uKGN0eCwgbGV2ZWxzQnRuKTtcblxuICAgIC8vIC0tLSBCb3R0b20tTGVmdDogUG9sYXJpdHkgTGVnZW5kICYgTWluaW1hbCBPbmJvYXJkaW5nIEhpbnQgLS0tXG4gICAgY29uc3QgYm90WSA9IGggLSBwYWQgLSA0NjtcbiAgICBpZiAoIXNpbS5sZXZlbC5pc1NhbmRib3gpIHtcbiAgICAgIGNvbnN0IGhpbnRUZXh0ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgPyAnRHJhZyBhdG9tXHUyMTkyYXRvbSB0byBib25kIFx1MDBCNyBUYXAgc3BhY2UgdG8gZ2xpZGUnXG4gICAgICAgIDogc2ltLmxldmVsLmhpbnQ7XG4gICAgICBjdHguZm9udCA9IGA0MDAgJHtpc0NvbXBhY3QgPyAxMiA6IDEzfXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmYDtcbiAgICAgIGNvbnN0IG1heEhpbnRXID0gTWF0aC5tYXgoMjQwLCB3IC0gMzgwKTtcbiAgICAgIGNvbnN0IGNsaXBwZWRIaW50ID0gdHJ1bmNhdGVUZXh0KGN0eCwgaGludFRleHQsIG1heEhpbnRXIC0gMjQpO1xuICAgICAgY29uc3QgcGxhdGVXID0gTWF0aC5taW4obWF4SGludFcsIGN0eC5tZWFzdXJlVGV4dChjbGlwcGVkSGludCkud2lkdGggKyAyNCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDIzLCA0MiwgMC44KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjMpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICByb3VuZFJlY3QoY3R4LCBwYWQsIGJvdFkgKyA4LCBwbGF0ZVcsIDM4LCAxMCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNjYmQ1ZTEnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChjbGlwcGVkSGludCwgcGFkICsgMTIsIGJvdFkgKyAyNyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNhbmRib3ggRWxlbWVudCBTcGF3bmVyIFN0cmlwXG4gICAgICBsZXQgc3ggPSBwYWQ7XG4gICAgICBjb25zdCBlbEJ0blcgPSBpc0NvbXBhY3QgPyAzOCA6IDQ0O1xuICAgICAgZm9yIChjb25zdCBlbCBvZiBTQU5EQk9YX0VMRU1FTlRTKSB7XG4gICAgICAgIGNvbnN0IGRlZiA9IEVMRU1FTlRTW2VsXTtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMuYWRkQnV0dG9uKHN4LCBib3RZLCBlbEJ0blcsIDQ0LCBgc3Bhd25fJHtlbH1gLCBgKyR7ZWx9YCwgdW5kZWZpbmVkLCBmYWxzZSwgZmFsc2UsIGRlZi5jb3JlQ29sb3IpO1xuICAgICAgICB0aGlzLmRyYXdVaUJ1dHRvbihjdHgsIGIpO1xuICAgICAgICBzeCArPSBlbEJ0blcgKyA2O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIC0tLSBCb3R0b20tUmlnaHQ6IFRhY3RpbGUgVG9vbCBCdXR0b25zIChCb25kLCBCcmVhaywgRGFtcGVuZXIpIC0tLVxuICAgIGxldCBieCA9IHcgLSBwYWQ7XG4gICAgY29uc3QgZGFtcExhYmVsID0gc2ltLmxldmVsLmlzU2FuZGJveCA/ICdEQU1QRU4gXHUyMjFFJyA6IGBEQU1QRU4gKCR7c2ltLmRhbXBlbmVyQ2hhcmdlc30pYDtcbiAgICBjb25zdCBkYW1wVyA9IGlzQ29tcGFjdCA/IDEwMiA6IDExODtcbiAgICBjb25zdCBkYW1wQnRuID0gdGhpcy5hZGRCdXR0b24oXG4gICAgICBieCAtIGRhbXBXLFxuICAgICAgYm90WSxcbiAgICAgIGRhbXBXLFxuICAgICAgNDQsXG4gICAgICAndG9vbF9kYW1wZW5lcicsXG4gICAgICBkYW1wTGFiZWwsXG4gICAgICB1bmRlZmluZWQsXG4gICAgICBzaW0uYWN0aXZlVG9vbCA9PT0gJ2RhbXBlbmVyJyxcbiAgICAgIHNpbS5kYW1wZW5lckNoYXJnZXMgPD0gMCAmJiAhc2ltLmxldmVsLmlzU2FuZGJveCxcbiAgICAgICcjMmRkNGJmJ1xuICAgICk7XG4gICAgYnggLT0gZGFtcFcgKyA4O1xuXG4gICAgY29uc3QgYnJlYWtXID0gaXNDb21wYWN0ID8gNzYgOiA4NjtcbiAgICBjb25zdCBicmVha0J0biA9IHRoaXMuYWRkQnV0dG9uKFxuICAgICAgYnggLSBicmVha1csXG4gICAgICBib3RZLFxuICAgICAgYnJlYWtXLFxuICAgICAgNDQsXG4gICAgICAndG9vbF9icmVhaycsXG4gICAgICAnQlJFQUsnLFxuICAgICAgdW5kZWZpbmVkLFxuICAgICAgc2ltLmFjdGl2ZVRvb2wgPT09ICdicmVhaycsXG4gICAgICBmYWxzZSxcbiAgICAgICcjZjk3MzE2J1xuICAgICk7XG4gICAgYnggLT0gYnJlYWtXICsgODtcblxuICAgIGNvbnN0IGJvbmRXID0gaXNDb21wYWN0ID8gNzYgOiA4NjtcbiAgICBjb25zdCBib25kQnRuID0gdGhpcy5hZGRCdXR0b24oXG4gICAgICBieCAtIGJvbmRXLFxuICAgICAgYm90WSxcbiAgICAgIGJvbmRXLFxuICAgICAgNDQsXG4gICAgICAndG9vbF90ZXRoZXInLFxuICAgICAgJ0JPTkQnLFxuICAgICAgdW5kZWZpbmVkLFxuICAgICAgc2ltLmFjdGl2ZVRvb2wgPT09ICd0ZXRoZXInLFxuICAgICAgZmFsc2UsXG4gICAgICAnIzM4YmRmOCdcbiAgICApO1xuXG4gICAgdGhpcy5kcmF3VWlCdXR0b24oY3R4LCBkYW1wQnRuKTtcbiAgICB0aGlzLmRyYXdVaUJ1dHRvbihjdHgsIGJyZWFrQnRuKTtcbiAgICB0aGlzLmRyYXdVaUJ1dHRvbihjdHgsIGJvbmRCdG4pO1xuXG4gICAgLy8gQ29tcGFjdCBQb2xhcml0eSBTY2FsZSBQaWxsIGFib3ZlIGJvdHRvbS1yaWdodCBidXR0b25zIG9uIGRlc2t0b3BcbiAgICBpZiAoIWlzQ29tcGFjdCkge1xuICAgICAgY29uc3QgbGVnVGV4dCA9ICdcdTAzOTRFTjogPDAuNCBOb25wb2xhciAgfCAgMC40XHUyMDEzMS42IFBvbGFyICB8ICBcdTIyNjUxLjcgSW9uaWMgUHVsbCc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCBsdyA9IGN0eC5tZWFzdXJlVGV4dChsZWdUZXh0KS53aWR0aCArIDIwO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuNzIpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgcm91bmRSZWN0KGN0eCwgdyAtIHBhZCAtIGx3LCBib3RZIC0gMjgsIGx3LCAyMiwgOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChsZWdUZXh0LCB3IC0gcGFkIC0gbHcgKiAwLjUsIGJvdFkgLSAxNyk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpdGxlT3ZlcmxheShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBfc2ltOiBCb25kaW5nU2ltdWxhdGlvbixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gU29mdCB2aWduZXR0ZSBvdmVyIGxpdmUgYW5pbWF0ZWQgbW9sZWN1bGFyIHBsYXlncm91bmRcbiAgICBjb25zdCB2aWcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuNSwgODAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxMSwgMTcsIDMyLCAwLjUyKScpO1xuICAgIHZpZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTEsIDE3LCAzMiwgMC44NiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjQ2O1xuICAgIGNvbnN0IGlzU21hbGwgPSBoIDwgNDgwIHx8IHcgPCA3MDA7XG5cbiAgICAvLyBDaGVtaXN0cnkgYmFkZ2UgcGlsbFxuICAgIGNvbnN0IGJhZGdlID0gJ0hTIENIRU1JU1RSWSBcdTAwQjcgQ09WQUxFTlQgQk9ORElORyAmIFBPTEFSSVRZJztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtpc1NtYWxsID8gMTEgOiAxM31weCBTcGFjZU1vbm8sIG1vbm9zcGFjZWA7XG4gICAgY29uc3QgYncgPSBjdHgubWVhc3VyZVRleHQoYmFkZ2UpLndpZHRoICsgMjY7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuODUpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIHJvdW5kUmVjdChjdHgsIGN4IC0gYncgKiAwLjUsIGN5IC0gKGlzU21hbGwgPyA5NSA6IDEyNiksIGJ3LCAyOCwgMTQpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzdkZDNmYyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoYmFkZ2UsIGN4LCBjeSAtIChpc1NtYWxsID8gODEgOiAxMTIpKTtcblxuICAgIC8vIE1haW4gVGl0bGVcbiAgICBjdHguZm9udCA9IGA3MDAgJHtpc1NtYWxsID8gMzQgOiA1Mn1weCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGIxMTIwJztcbiAgICBjdHguZmlsbFRleHQoJ0JPTkRJTkcgVFVHIE9GIFdBUicsIGN4ICsgMiwgY3kgLSAoaXNTbWFsbCA/IDQ2IDogNjIpICsgMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhmYWZjJztcbiAgICBjdHguZmlsbFRleHQoJ0JPTkRJTkcgVFVHIE9GIFdBUicsIGN4LCBjeSAtIChpc1NtYWxsID8gNDYgOiA2MikpO1xuXG4gICAgLy8gU3VidGl0bGVcbiAgICBjdHguZm9udCA9IGA0MDAgJHtpc1NtYWxsID8gMTQgOiAxOH1weCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjY2JkNWUxJztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICAnU2hhcmUgZWxlY3Ryb24gcGFpcnMsIHNhdGlzZnkgb2N0ZXRzLCBhbmQgYmFsYW5jZSBlbGVjdHJvbmVnYXRpdml0eSBwdWxsLicsXG4gICAgICBjeCxcbiAgICAgIGN5IC0gKGlzU21hbGwgPyAxMiA6IDE2KVxuICAgICk7XG5cbiAgICAvLyBQcmltYXJ5IFBMQVkgYnV0dG9uICYgU0FOREJPWCBidXR0b25cbiAgICBjb25zdCBidG5XID0gaXNTbWFsbCA/IDE2NCA6IDE5MDtcbiAgICBjb25zdCBidG5IID0gaXNTbWFsbCA/IDQ4IDogNTQ7XG4gICAgY29uc3QgcGxheUJ0biA9IHRoaXMuYWRkQnV0dG9uKFxuICAgICAgY3ggLSBidG5XIC0gMTAsXG4gICAgICBjeSArIChpc1NtYWxsID8gMTggOiAyNiksXG4gICAgICBidG5XLFxuICAgICAgYnRuSCxcbiAgICAgICdzdGFydF9wbGF5JyxcbiAgICAgICdTVEFSVCBMQUInLFxuICAgICAgdW5kZWZpbmVkLFxuICAgICAgdHJ1ZSxcbiAgICAgIGZhbHNlLFxuICAgICAgJyMzOGJkZjgnXG4gICAgKTtcbiAgICBjb25zdCBzYW5kYm94QnRuID0gdGhpcy5hZGRCdXR0b24oXG4gICAgICBjeCArIDEwLFxuICAgICAgY3kgKyAoaXNTbWFsbCA/IDE4IDogMjYpLFxuICAgICAgYnRuVyxcbiAgICAgIGJ0bkgsXG4gICAgICAnc3RhcnRfc2FuZGJveCcsXG4gICAgICAnU0FOREJPWCcsXG4gICAgICB1bmRlZmluZWQsXG4gICAgICBmYWxzZSxcbiAgICAgIGZhbHNlLFxuICAgICAgJyMyZGQ0YmYnXG4gICAgKTtcbiAgICB0aGlzLmRyYXdVaUJ1dHRvbihjdHgsIHBsYXlCdG4sIHRydWUpO1xuICAgIHRoaXMuZHJhd1VpQnV0dG9uKGN0eCwgc2FuZGJveEJ0biwgdHJ1ZSk7XG5cbiAgICAvLyBDb250cm9scyBzdHJpcCBhdCBib3R0b21cbiAgICBjb25zdCBjdHJsVGV4dCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyXG4gICAgICA/ICdEcmFnIGJldHdlZW4gYXRvbXMgdG8gYm9uZCBcdTAwQjcgVGFwIHNwYWNlIHRvIGdsaWRlIFx1MDBCNyBQbGFjZSBQb2xhcml0eSBEYW1wZW5lcnMnXG4gICAgICA6ICdXQVNEIC8gQXJyb3dzOiBHbGlkZSAgXHUwMEI3ICBEcmFnIEF0b21cdTIxOTJBdG9tIG9yIFNQQUNFOiBCb25kICBcdTAwQjcgIFJpZ2h0LUNsaWNrIC8gUTogQnJlYWsgIFx1MDBCNyAgRiAvIFNoaWZ0OiBEYW1wZW5lcic7XG4gICAgY3R4LmZvbnQgPSBgNDAwICR7aXNTbWFsbCA/IDEyIDogMTR9cHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWZgO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZpbGxUZXh0KGN0cmxUZXh0LCBjeCwgaCAtIChpc1NtYWxsID8gMjYgOiAzOCkpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xldmVsQ29tcGxldGVPdmVybGF5KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogQm9uZGluZ1NpbXVsYXRpb24sXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMSwgMTcsIDMyLCAwLjY1KSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbig0NjAsIHcgLSA0MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbigyNzAsIGggLSA0OCk7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjk0KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzNGQzOTknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgcm91bmRSZWN0KGN0eCwgY3ggLSBjYXJkVyAqIDAuNSwgY3kgLSBjYXJkSCAqIDAuNSwgY2FyZFcsIGNhcmRILCAxOCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2ZWU3YjcnO1xuICAgIGN0eC5maWxsVGV4dCgnQUxMIE9DVEVUUyBTQVRJU0ZJRUQnLCBjeCwgY3kgLSBjYXJkSCAqIDAuNSArIDM2KTtcblxuICAgIGN0eC5mb250ID0gJzcwMCAzMHB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgIGN0eC5maWxsVGV4dCgnTU9MRUNVTEVTIFNUQUJJTElaRUQhJywgY3gsIGN5IC0gMzYpO1xuXG4gICAgY3R4LmZvbnQgPSAnNDAwIDE2cHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2NiZDVlMSc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgYCR7c2ltLmxldmVsLnRpdGxlfSBDb21wbGV0ZSBcdTAwQjcgU2NvcmU6ICR7c2ltLnNjb3JlfWAsXG4gICAgICBjeCxcbiAgICAgIGN5ICsgOFxuICAgICk7XG5cbiAgICBjb25zdCBoYXNOZXh0ID0gc2ltLmxldmVsSW5kZXggPCBMRVZFTFMubGVuZ3RoIC0gMTtcbiAgICBjb25zdCBuZXh0TGFiZWwgPSBoYXNOZXh0XG4gICAgICA/IExFVkVMU1tzaW0ubGV2ZWxJbmRleCArIDFdLmlzU2FuZGJveFxuICAgICAgICA/ICdGUkVFIFNBTkRCT1gnXG4gICAgICAgIDogJ05FWFQgTEVWRUwnXG4gICAgICA6ICdQTEFZIEFHQUlOJztcblxuICAgIGNvbnN0IGJ0blcgPSAxNjA7XG4gICAgY29uc3QgYnRuSCA9IDQ2O1xuICAgIGNvbnN0IG5leHRCdG4gPSB0aGlzLmFkZEJ1dHRvbihcbiAgICAgIGN4ICsgOCxcbiAgICAgIGN5ICsgY2FyZEggKiAwLjUgLSA2OCxcbiAgICAgIGJ0blcsXG4gICAgICBidG5ILFxuICAgICAgJ25leHRfbGV2ZWwnLFxuICAgICAgbmV4dExhYmVsLFxuICAgICAgdW5kZWZpbmVkLFxuICAgICAgdHJ1ZSxcbiAgICAgIGZhbHNlLFxuICAgICAgJyMzNGQzOTknXG4gICAgKTtcbiAgICBjb25zdCByZXBsYXlCdG4gPSB0aGlzLmFkZEJ1dHRvbihcbiAgICAgIGN4IC0gYnRuVyAtIDgsXG4gICAgICBjeSArIGNhcmRIICogMC41IC0gNjgsXG4gICAgICBidG5XLFxuICAgICAgYnRuSCxcbiAgICAgICdyZXBsYXlfbGV2ZWwnLFxuICAgICAgJ1JFUExBWScsXG4gICAgICB1bmRlZmluZWQsXG4gICAgICBmYWxzZSxcbiAgICAgIGZhbHNlLFxuICAgICAgJyMzOGJkZjgnXG4gICAgKTtcbiAgICB0aGlzLmRyYXdVaUJ1dHRvbihjdHgsIHJlcGxheUJ0biwgdHJ1ZSk7XG4gICAgdGhpcy5kcmF3VWlCdXR0b24oY3R4LCBuZXh0QnRuLCB0cnVlKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMZXZlbE1lbnUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBCb25kaW5nU2ltdWxhdGlvbixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDExLCAxNywgMzIsIDAuNzgpJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBjb25zdCBwYW5lbFcgPSBNYXRoLm1pbig1NDAsIHcgLSAzNik7XG4gICAgY29uc3QgcGFuZWxIID0gTWF0aC5taW4oNDMwLCBoIC0gNDApO1xuICAgIGNvbnN0IHB4ID0gKHcgLSBwYW5lbFcpICogMC41O1xuICAgIGNvbnN0IHB5ID0gKGggLSBwYW5lbEgpICogMC41O1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuOTYpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICByb3VuZFJlY3QoY3R4LCBweCwgcHksIHBhbmVsVywgcGFuZWxILCAxNik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMjJweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhmYWZjJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoJ1NFTEVDVCBDSEVNSVNUUlkgTEFCJywgcHggKyAyMiwgcHkgKyAzMik7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMuYWRkQnV0dG9uKHB4ICsgcGFuZWxXIC0gNTYsIHB5ICsgMTQsIDM4LCAzNiwgJ2Nsb3NlX2xldmVscycsICdcdTI3MTUnKTtcbiAgICB0aGlzLmRyYXdVaUJ1dHRvbihjdHgsIGNsb3NlQnRuKTtcblxuICAgIGNvbnN0IHJvd0ggPSBNYXRoLm1pbig1MiwgKHBhbmVsSCAtIDc2KSAvIExFVkVMUy5sZW5ndGggLSA2KTtcbiAgICBMRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHJ5ID0gcHkgKyA2MiArIGlkeCAqIChyb3dIICsgNik7XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMoaWR4KTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHNpbS5sZXZlbEluZGV4ID09PSBpZHg7XG4gICAgICBjb25zdCBiID0gdGhpcy5hZGRCdXR0b24oXG4gICAgICAgIHB4ICsgMjAsXG4gICAgICAgIHJ5LFxuICAgICAgICBwYW5lbFcgLSA0MCxcbiAgICAgICAgcm93SCxcbiAgICAgICAgYHNlbGVjdF9sZXZlbF8ke2lkeH1gLFxuICAgICAgICBgJHtsdmwudGl0bGV9JHtkb25lID8gJyAgXHUyNzEzJyA6ICcnfWAsXG4gICAgICAgIGx2bC5zdWJ0aXRsZSxcbiAgICAgICAgYWN0aXZlLFxuICAgICAgICBmYWxzZSxcbiAgICAgICAgZG9uZSA/ICcjMzRkMzk5JyA6ICcjMzhiZGY4J1xuICAgICAgKTtcbiAgICAgIHRoaXMuZHJhd1VpQnV0dG9uKGN0eCwgYiwgZmFsc2UsIHRydWUpO1xuICAgIH0pO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBpZDogc3RyaW5nLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgc3VibGFiZWw/OiBzdHJpbmcsXG4gICAgYWN0aXZlID0gZmFsc2UsXG4gICAgZGlzYWJsZWQgPSBmYWxzZSxcbiAgICBhY2NlbnQgPSAnIzM4YmRmOCdcbiAgKTogVWlCdXR0b25SZWN0IHtcbiAgICBjb25zdCByZWN0OiBVaUJ1dHRvblJlY3QgPSB7IGlkLCB4LCB5LCB3LCBoLCBsYWJlbCwgc3VibGFiZWwsIGFjdGl2ZSwgZGlzYWJsZWQsIGFjY2VudCB9O1xuICAgIHRoaXMuYnV0dG9ucy5wdXNoKHJlY3QpO1xuICAgIHJldHVybiByZWN0O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VWlCdXR0b24oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYnRuOiBVaUJ1dHRvblJlY3QsXG4gICAgbGFyZ2UgPSBmYWxzZSxcbiAgICBsZWZ0QWxpZ24gPSBmYWxzZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBob3ZlcmVkID0gdGhpcy5ob3ZlckJ1dHRvbklkID09PSBidG4uaWQgJiYgIWJ0bi5kaXNhYmxlZDtcbiAgICBjb25zdCBhY2NlbnQgPSBidG4uYWNjZW50ID8/ICcjMzhiZGY4JztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJ0bi5kaXNhYmxlZFxuICAgICAgPyAncmdiYSgxNSwgMjMsIDQyLCAwLjQ1KSdcbiAgICAgIDogYnRuLmFjdGl2ZVxuICAgICAgICA/IGhleFRvUmdiYShhY2NlbnQsIGhvdmVyZWQgPyAwLjM0IDogMC4yNClcbiAgICAgICAgOiBob3ZlcmVkXG4gICAgICAgICAgPyAncmdiYSgzMCwgNDEsIDU5LCAwLjk0KSdcbiAgICAgICAgICA6ICdyZ2JhKDE1LCAyMywgNDIsIDAuODYpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBidG4uZGlzYWJsZWRcbiAgICAgID8gJ3JnYmEoMTAwLCAxMTYsIDEzOSwgMC4zKSdcbiAgICAgIDogYnRuLmFjdGl2ZSB8fCBob3ZlcmVkXG4gICAgICAgID8gYWNjZW50XG4gICAgICAgIDogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC40KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGJ0bi5hY3RpdmUgfHwgaG92ZXJlZCA/IDIgOiAxLjQ7XG5cbiAgICByb3VuZFJlY3QoY3R4LCBidG4ueCwgYnRuLnksIGJ0bi53LCBidG4uaCwgbGFyZ2UgPyAxMiA6IDEwKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBidG4uZGlzYWJsZWQgPyAnIzY0NzQ4YicgOiBidG4uYWN0aXZlID8gJyNmZmZmZmYnIDogJyNlMmU4ZjAnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2xhcmdlID8gMTcgOiAxM31weCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuXG4gICAgaWYgKGxlZnRBbGlnbikge1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC5maWxsVGV4dChidG4ubGFiZWwsIGJ0bi54ICsgMTQsIGJ0bi55ICsgKGJ0bi5zdWJsYWJlbCA/IGJ0bi5oICogMC4zNiA6IGJ0bi5oICogMC41KSk7XG4gICAgICBpZiAoYnRuLnN1YmxhYmVsKSB7XG4gICAgICAgIGN0eC5mb250ID0gJzQwMCAxMnB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGJ0bi5zdWJsYWJlbCwgYnRuLnggKyAxNCwgYnRuLnkgKyBidG4uaCAqIDAuNzIpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoYnRuLmxhYmVsLCBidG4ueCArIGJ0bi53ICogMC41LCBidG4ueSArIGJ0bi5oICogMC41ICsgMC41KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgaGl0VGVzdEJ1dHRvbihzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogVWlCdXR0b25SZWN0IHwgbnVsbCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYnV0dG9ucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYnV0dG9uc1tpXTtcbiAgICAgIGlmICghYi5kaXNhYmxlZCAmJiBzeCA+PSBiLnggJiYgc3ggPD0gYi54ICsgYi53ICYmIHN5ID49IGIueSAmJiBzeSA8PSBiLnkgKyBiLmgpIHtcbiAgICAgICAgcmV0dXJuIGI7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHJvdW5kUmVjdChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgcjogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgcmFkID0gTWF0aC5taW4ociwgdyAqIDAuNSwgaCAqIDAuNSk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyh4ICsgcmFkLCB5KTtcbiAgY3R4LmFyY1RvKHggKyB3LCB5LCB4ICsgdywgeSArIGgsIHJhZCk7XG4gIGN0eC5hcmNUbyh4ICsgdywgeSArIGgsIHgsIHkgKyBoLCByYWQpO1xuICBjdHguYXJjVG8oeCwgeSArIGgsIHgsIHksIHJhZCk7XG4gIGN0eC5hcmNUbyh4LCB5LCB4ICsgdywgeSwgcmFkKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xufVxuXG5mdW5jdGlvbiB0cnVuY2F0ZVRleHQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHRleHQ6IHN0cmluZywgbWF4VzogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKGN0eC5tZWFzdXJlVGV4dCh0ZXh0KS53aWR0aCA8PSBtYXhXKSByZXR1cm4gdGV4dDtcbiAgbGV0IG91dCA9IHRleHQ7XG4gIHdoaWxlIChvdXQubGVuZ3RoID4gNCAmJiBjdHgubWVhc3VyZVRleHQob3V0ICsgJ1x1MjAyNicpLndpZHRoID4gbWF4Vykge1xuICAgIG91dCA9IG91dC5zbGljZSgwLCAtMSk7XG4gIH1cbiAgcmV0dXJuIG91dCArICdcdTIwMjYnO1xufVxuXG5mdW5jdGlvbiBoZXhUb1JnYmEoaGV4OiBzdHJpbmcsIGFscGhhOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBjbGVhbiA9IGhleC5yZXBsYWNlKCcjJywgJycpO1xuICBpZiAoY2xlYW4ubGVuZ3RoICE9PSA2KSByZXR1cm4gYHJnYmEoNTYsIDE4OSwgMjQ4LCAke2FscGhhfSlgO1xuICBjb25zdCByID0gcGFyc2VJbnQoY2xlYW4uc2xpY2UoMCwgMiksIDE2KTtcbiAgY29uc3QgZyA9IHBhcnNlSW50KGNsZWFuLnNsaWNlKDIsIDQpLCAxNik7XG4gIGNvbnN0IGIgPSBwYXJzZUludChjbGVhbi5zbGljZSg0LCA2KSwgMTYpO1xuICByZXR1cm4gYHJnYmEoJHtyfSwgJHtnfSwgJHtifSwgJHthbHBoYX0pYDtcbn1cbiIsICJpbXBvcnQgeyBMYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgYW5hbHl6ZU1vbGVjdWxlcyxcbiAgY29tcHV0ZUJvbmRQb2xhcml0eSxcbiAgRUxFTUVOVFMsXG4gIGV2YWx1YXRlQXRvbU9jdGV0cyxcbiAgZ2V0Qm9uZFN0aWZmbmVzcyxcbiAgZ2V0UmVzdExlbmd0aCxcbiAgTW9sZWN1bGVDb21wb25lbnQsXG59IGZyb20gJy4vY2hlbWlzdHJ5JztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7XG4gIEF0b21FbnRpdHksXG4gIEJvbmRFbnRpdHksXG4gIERhbXBlbmVyRW50aXR5LFxuICBFbGVtZW50U3ltYm9sLFxuICBGbG9hdGluZ0NhbGxvdXQsXG4gIEdhbWVTY3JlZW4sXG4gIExldmVsU3BlYyxcbiAgT3BlcmF0b3JFbnRpdHksXG4gIFBhcnRpY2xlRW50aXR5LFxuICBTaG9ja3dhdmVFbnRpdHksXG4gIFRhcmdldE1vbGVjdWxlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkxldmVsQ29tcGxldGU/OiAobGV2ZWxJbmRleDogbnVtYmVyLCBib251czogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNjb3JlQ2hhbmdlPzogKHNjb3JlOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBCb25kaW5nU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgbGV2ZWxJbmRleCA9IDA7XG4gIHB1YmxpYyBsZXZlbDogTGV2ZWxTcGVjID0gTEVWRUxTWzBdO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgbGl2ZXMgPSAzO1xuICBwdWJsaWMgZWxhcHNlZCA9IDA7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgYXRvbXM6IEF0b21FbnRpdHlbXSA9IFtdO1xuICBwdWJsaWMgYm9uZHM6IEJvbmRFbnRpdHlbXSA9IFtdO1xuICBwdWJsaWMgZGFtcGVuZXJzOiBEYW1wZW5lckVudGl0eVtdID0gW107XG4gIHB1YmxpYyBzaG9ja3dhdmVzOiBTaG9ja3dhdmVFbnRpdHlbXSA9IFtdO1xuICBwdWJsaWMgcGFydGljbGVzOiBQYXJ0aWNsZUVudGl0eVtdID0gW107XG4gIHB1YmxpYyBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10gPSBbXTtcbiAgcHVibGljIHRhcmdldHM6IFRhcmdldE1vbGVjdWxlW10gPSBbXTtcbiAgcHVibGljIGNvbXBvbmVudHM6IE1vbGVjdWxlQ29tcG9uZW50W10gPSBbXTtcblxuICBwdWJsaWMgb3BlcmF0b3I6IE9wZXJhdG9yRW50aXR5ID0ge1xuICAgIHg6IDQyMCxcbiAgICB5OiAzNjAsXG4gICAgdng6IDAsXG4gICAgdnk6IDAsXG4gICAgYW5nbGU6IDAsXG4gICAgcmFkaXVzOiAyMCxcbiAgICB0YXJnZXRYOiBudWxsLFxuICAgIHRhcmdldFk6IG51bGwsXG4gICAgdGhydXN0OiAwLFxuICB9O1xuXG4gIHB1YmxpYyBkYW1wZW5lckNoYXJnZXMgPSAyO1xuICBwdWJsaWMgYWN0aXZlVG9vbDogJ3RldGhlcicgfCAnYnJlYWsnIHwgJ2RhbXBlbmVyJyA9ICd0ZXRoZXInO1xuXG4gIC8vIENhbWVyYSBzdGF0ZSAod29ybGQgdG9wLWxlZnQgYW5kIHpvb20pXG4gIHB1YmxpYyBjYW1YID0gMDtcbiAgcHVibGljIGNhbVkgPSAwO1xuICBwdWJsaWMgY2FtWm9vbSA9IDE7XG4gIHB1YmxpYyB2aWV3V2lkdGggPSAxMjgwO1xuICBwdWJsaWMgdmlld0hlaWdodCA9IDcyMDtcblxuICAvLyBIdWUgc2hpZnQgKDAgPSBjb29sIGluZGlnbyBsYWIsIDEgPSBzZXJlbmUgZW1lcmFsZC10ZWFsIHN0YWJpbGl6ZWQpXG4gIHB1YmxpYyBiZ0h1ZVNoaWZ0ID0gMDtcbiAgcHVibGljIHRhcmdldEh1ZVNoaWZ0ID0gMDtcbiAgcHVibGljIHNjcmVlblNoYWtlID0gMDtcbiAgcHVibGljIGxldmVsQ29tcGxldGVUaW1lciA9IDA7XG4gIHB1YmxpYyBzdGFiaWxpemVkSG9sZFRpbWVyID0gMDtcblxuICAvLyBJbnRlcmFjdGl2ZSB0ZXRoZXIgZHJhZyBwcmV2aWV3XG4gIHB1YmxpYyBkcmFnQXRvbUlkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHBvaW50ZXJXb3JsZFggPSAwO1xuICBwdWJsaWMgcG9pbnRlcldvcmxkWSA9IDA7XG4gIHB1YmxpYyBob3ZlckF0b21JZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBob3ZlckJvbmRJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gSW5wdXQgZmxhZ3NcbiAgcHVibGljIGtleXMgPSB7XG4gICAgdXA6IGZhbHNlLFxuICAgIGRvd246IGZhbHNlLFxuICAgIGxlZnQ6IGZhbHNlLFxuICAgIHJpZ2h0OiBmYWxzZSxcbiAgfTtcbiAgcHVibGljIGdhbWVwYWRNb3ZlWCA9IDA7XG4gIHB1YmxpYyBnYW1lcGFkTW92ZVkgPSAwO1xuXG4gIHByaXZhdGUgbmV4dElkID0gMTtcbiAgcHJpdmF0ZSBwcmV2U2F0aXNmaWVkU2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgYXVkaW86IExhYkF1ZGlvO1xuICBwcml2YXRlIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGF1ZGlvOiBMYWJBdWRpbywgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MgPSB7fSkge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG4gICAgdGhpcy5zZXR1cFRpdGxlRGVtbygpO1xuICB9XG5cbiAgLyoqXG4gICAqIFByZS1ib25kIGEgY291cGxlIG9mIG1vbGVjdWxlcyBvbiB0aGUgdGl0bGUgc2NyZWVuIHNvIHRoZSBsaXZlIGFuaW1hdGVkXG4gICAqIGJhY2tkcm9wIGltbWVkaWF0ZWx5IHNob3dzIHN0cmV0Y2h5IGdsb3dpbmcgZWxlY3Ryb24gY2xvdWRzIGFuZCBkaXBvbGUgYXJyb3dzLlxuICAgKi9cbiAgcHJpdmF0ZSBzZXR1cFRpdGxlRGVtbygpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgaWYgKHRoaXMuYXRvbXMubGVuZ3RoID49IDQpIHtcbiAgICAgIHRoaXMuZm9ybUJvbmQodGhpcy5hdG9tc1swXS5pZCwgdGhpcy5hdG9tc1sxXS5pZCwgdHJ1ZSk7XG4gICAgICB0aGlzLmZvcm1Cb25kKHRoaXMuYXRvbXNbMl0uaWQsIHRoaXMuYXRvbXNbM10uaWQsIHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHN0YXJ0R2FtZShsZXZlbEluZGV4ID0gMCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMubG9hZExldmVsKGxldmVsSW5kZXgsIHRydWUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgYW5ub3VuY2UgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IHNhZmVJZHg7XG4gICAgdGhpcy5sZXZlbCA9IExFVkVMU1tzYWZlSWR4XTtcblxuICAgIHRoaXMuYXRvbXMgPSBbXTtcbiAgICB0aGlzLmJvbmRzID0gW107XG4gICAgdGhpcy5kYW1wZW5lcnMgPSBbXTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuY2FsbG91dHMgPSBbXTtcbiAgICB0aGlzLnByZXZTYXRpc2ZpZWRTZXQuY2xlYXIoKTtcbiAgICB0aGlzLm5leHRJZCA9IDE7XG4gICAgdGhpcy5kYW1wZW5lckNoYXJnZXMgPSB0aGlzLmxldmVsLmRhbXBlbmVyQ2hhcmdlcztcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSAndGV0aGVyJztcbiAgICB0aGlzLmRyYWdBdG9tSWQgPSBudWxsO1xuICAgIHRoaXMuc3RhYmlsaXplZEhvbGRUaW1lciA9IDA7XG4gICAgdGhpcy5sZXZlbENvbXBsZXRlVGltZXIgPSAwO1xuICAgIHRoaXMuYmdIdWVTaGlmdCA9IDA7XG4gICAgdGhpcy50YXJnZXRIdWVTaGlmdCA9IDA7XG5cbiAgICB0aGlzLnRhcmdldHMgPSB0aGlzLmxldmVsLnRhcmdldHMubWFwKCh0KSA9PiAoe1xuICAgICAgLi4udCxcbiAgICAgIGNvbXBvc2l0aW9uOiB7IC4uLnQuY29tcG9zaXRpb24gfSxcbiAgICAgIHNhdGlzZmllZDogZmFsc2UsXG4gICAgfSkpO1xuXG4gICAgZm9yIChjb25zdCBzcGF3biBvZiB0aGlzLmxldmVsLmF0b21zKSB7XG4gICAgICB0aGlzLnNwYXduQXRvbShzcGF3bi5lbGVtZW50LCBzcGF3bi54LCBzcGF3bi55KTtcbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgb3BlcmF0b3IgbmVhciBmaXJzdCBjbHVzdGVyXG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5hdG9tcy5sZW5ndGggPiAwID8gdGhpcy5hdG9tc1swXS54ICsgOTAgOiB0aGlzLmxldmVsLndvcmxkV2lkdGggKiAwLjM1O1xuICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMubGV2ZWwud29ybGRIZWlnaHQgKiAwLjU7XG4gICAgdGhpcy5vcGVyYXRvciA9IHtcbiAgICAgIHg6IHN0YXJ0WCxcbiAgICAgIHk6IHN0YXJ0WSxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICBhbmdsZTogMCxcbiAgICAgIHJhZGl1czogMjAsXG4gICAgICB0YXJnZXRYOiBudWxsLFxuICAgICAgdGFyZ2V0WTogbnVsbCxcbiAgICAgIHRocnVzdDogMCxcbiAgICB9O1xuXG4gICAgZXZhbHVhdGVBdG9tT2N0ZXRzKHRoaXMuYXRvbXMsIHRoaXMuYm9uZHMpO1xuICAgIHRoaXMuY29tcG9uZW50cyA9IGFuYWx5emVNb2xlY3VsZXModGhpcy5hdG9tcywgdGhpcy5ib25kcywgdGhpcy50YXJnZXRzKTtcbiAgICB0aGlzLnNuYXBDYW1lcmEoKTtcblxuICAgIGlmIChhbm5vdW5jZSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmFkZENhbGxvdXQoXG4gICAgICAgIHRoaXMub3BlcmF0b3IueCxcbiAgICAgICAgdGhpcy5vcGVyYXRvci55IC0gNjAsXG4gICAgICAgIHRoaXMubGV2ZWwudGl0bGUsXG4gICAgICAgIHRoaXMubGV2ZWwuc3VidGl0bGUsXG4gICAgICAgICcjMzhiZGY4J1xuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBzcGF3bkF0b20oZWxlbWVudDogRWxlbWVudFN5bWJvbCwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiBBdG9tRW50aXR5IHtcbiAgICBjb25zdCBkZWYgPSBFTEVNRU5UU1tlbGVtZW50XTtcbiAgICBjb25zdCBhdG9tOiBBdG9tRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICBlbGVtZW50LFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgcmFkaXVzOiBkZWYucmFkaXVzLFxuICAgICAgc2hhcmVkRWxlY3Ryb25zOiAwLFxuICAgICAgdG90YWxFbGVjdHJvbnM6IGRlZi52YWxlbmNlRWxlY3Ryb25zLFxuICAgICAgaXNTYXRpc2ZpZWQ6IGZhbHNlLFxuICAgICAgaXNPdmVyYm9uZGVkOiBmYWxzZSxcbiAgICAgIHN0cmVzczogMCxcbiAgICAgIHdvYmJsZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBwdWxzZVRpbWVyOiAwLFxuICAgIH07XG4gICAgdGhpcy5hdG9tcy5wdXNoKGF0b20pO1xuICAgIGV2YWx1YXRlQXRvbU9jdGV0cyh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgICByZXR1cm4gYXRvbTtcbiAgfVxuXG4gIGdldEF0b21CeUlkKGlkOiBudW1iZXIpOiBBdG9tRW50aXR5IHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5hdG9tcy5maW5kKChhKSA9PiBhLmlkID09PSBpZCk7XG4gIH1cblxuICBmaW5kQm9uZEJldHdlZW4oaWRBOiBudW1iZXIsIGlkQjogbnVtYmVyKTogQm9uZEVudGl0eSB8IHVuZGVmaW5lZCB7XG4gICAgcmV0dXJuIHRoaXMuYm9uZHMuZmluZChcbiAgICAgIChiKSA9PiAoYi5hdG9tQSA9PT0gaWRBICYmIGIuYXRvbUIgPT09IGlkQikgfHwgKGIuYXRvbUEgPT09IGlkQiAmJiBiLmF0b21CID09PSBpZEEpXG4gICAgKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBGb3JtIGEgbmV3IGNvdmFsZW50IGJvbmQgb3IgdXBncmFkZSBzaW5nbGUgLT4gZG91YmxlIC0+IHRyaXBsZS5cbiAgICovXG4gIGZvcm1Cb25kKGlkQTogbnVtYmVyLCBpZEI6IG51bWJlciwgc2lsZW50ID0gZmFsc2UpOiBib29sZWFuIHtcbiAgICBpZiAoaWRBID09PSBpZEIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBhdG9tQSA9IHRoaXMuZ2V0QXRvbUJ5SWQoaWRBKTtcbiAgICBjb25zdCBhdG9tQiA9IHRoaXMuZ2V0QXRvbUJ5SWQoaWRCKTtcbiAgICBpZiAoIWF0b21BIHx8ICFhdG9tQikgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmZpbmRCb25kQmV0d2VlbihpZEEsIGlkQik7XG4gICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICBpZiAoZXhpc3Rpbmcub3JkZXIgPj0gMykge1xuICAgICAgICBpZiAoIXNpbGVudCkge1xuICAgICAgICAgIHRoaXMuYWRkQ2FsbG91dChcbiAgICAgICAgICAgIChhdG9tQS54ICsgYXRvbUIueCkgLyAyLFxuICAgICAgICAgICAgKGF0b21BLnkgKyBhdG9tQi55KSAvIDIgLSAyNCxcbiAgICAgICAgICAgICdNQVggVFJJUExFIEJPTkQnLFxuICAgICAgICAgICAgdW5kZWZpbmVkLFxuICAgICAgICAgICAgJyNmYmJmMjQnXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgICBleGlzdGluZy5vcmRlciA9IChleGlzdGluZy5vcmRlciArIDEpIGFzIDEgfCAyIHwgMztcbiAgICAgIGV4aXN0aW5nLmNyZWF0ZWRBdCA9IHRoaXMuZWxhcHNlZDtcbiAgICAgIGlmICghc2lsZW50KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJvbmRTbmFwKGV4aXN0aW5nLm9yZGVyKTtcbiAgICAgICAgdGhpcy5lbWl0Qm9uZFBhcnRpY2xlcyhhdG9tQSwgYXRvbUIsIGV4aXN0aW5nLm9yZGVyID09PSAzID8gJyNjMDg0ZmMnIDogJyMzOGJkZjgnLCAxNCk7XG4gICAgICAgIGNvbnN0IGxhYmVsID0gZXhpc3Rpbmcub3JkZXIgPT09IDIgPyAnRE9VQkxFIEJPTkQnIDogJ1RSSVBMRSBCT05EJztcbiAgICAgICAgdGhpcy5hZGRDYWxsb3V0KFxuICAgICAgICAgIChhdG9tQS54ICsgYXRvbUIueCkgLyAyLFxuICAgICAgICAgIChhdG9tQS55ICsgYXRvbUIueSkgLyAyIC0gMjgsXG4gICAgICAgICAgbGFiZWwsXG4gICAgICAgICAgYFx1MDM5NEVOICR7ZXhpc3RpbmcuZGVsdGFFTi50b0ZpeGVkKDEpfWAsXG4gICAgICAgICAgJyMzOGJkZjgnXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlY29tcHV0ZUNoZW1pc3RyeSghc2lsZW50KTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGNvbnN0IGRlZkEgPSBFTEVNRU5UU1thdG9tQS5lbGVtZW50XTtcbiAgICBjb25zdCBkZWZCID0gRUxFTUVOVFNbYXRvbUIuZWxlbWVudF07XG4gICAgY29uc3QgeyBkZWx0YUVOLCBwb2xhcml0eSwgcHVsbERpciB9ID0gY29tcHV0ZUJvbmRQb2xhcml0eShcbiAgICAgIGRlZkEuZWxlY3Ryb25lZ2F0aXZpdHksXG4gICAgICBkZWZCLmVsZWN0cm9uZWdhdGl2aXR5XG4gICAgKTtcblxuICAgIGNvbnN0IG14ID0gKGF0b21BLnggKyBhdG9tQi54KSAqIDAuNTtcbiAgICBjb25zdCBteSA9IChhdG9tQS55ICsgYXRvbUIueSkgKiAwLjU7XG4gICAgY29uc3QgYWxyZWFkeURhbXBlbmVkID0gdGhpcy5kYW1wZW5lcnMuc29tZShcbiAgICAgIChkKSA9PiBNYXRoLmh5cG90KG14IC0gZC54LCBteSAtIGQueSkgPD0gZC5yYWRpdXNcbiAgICApO1xuXG4gICAgY29uc3QgYm9uZDogQm9uZEVudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgYXRvbUE6IGlkQSxcbiAgICAgIGF0b21COiBpZEIsXG4gICAgICBvcmRlcjogMSxcbiAgICAgIGRlbHRhRU4sXG4gICAgICBwb2xhcml0eSxcbiAgICAgIHB1bGxEaXIsXG4gICAgICBzdHJlc3M6IHBvbGFyaXR5ID09PSAnaW9uaWMnICYmICFhbHJlYWR5RGFtcGVuZWQgPyAwLjYyIDogMCxcbiAgICAgIHdvYmJsZUFtcDogMCxcbiAgICAgIHdvYmJsZVRpbWVyOiAwLFxuICAgICAgc2hvY2tDb29sZG93bjogMS4wLFxuICAgICAgZGFtcGVuZWQ6IGFscmVhZHlEYW1wZW5lZCxcbiAgICAgIGVsZWN0cm9uUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIGNyZWF0ZWRBdDogdGhpcy5lbGFwc2VkLFxuICAgIH07XG4gICAgdGhpcy5ib25kcy5wdXNoKGJvbmQpO1xuXG4gICAgaWYgKCFzaWxlbnQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJvbmRTbmFwKDEpO1xuICAgICAgY29uc3QgY29sID1cbiAgICAgICAgcG9sYXJpdHkgPT09ICdpb25pYycgPyAnI2Y5NzMxNicgOiBwb2xhcml0eSA9PT0gJ3BvbGFyJyA/ICcjODE4Y2Y4JyA6ICcjMzhiZGY4JztcbiAgICAgIHRoaXMuZW1pdEJvbmRQYXJ0aWNsZXMoYXRvbUEsIGF0b21CLCBjb2wsIDEyKTtcbiAgICAgIGNvbnN0IHBMYWJlbCA9XG4gICAgICAgIHBvbGFyaXR5ID09PSAnaW9uaWMnXG4gICAgICAgICAgPyAnSU9OSUMgUFVMTCEnXG4gICAgICAgICAgOiBwb2xhcml0eSA9PT0gJ3BvbGFyJ1xuICAgICAgICAgICAgPyAnUE9MQVIgQ09WQUxFTlQnXG4gICAgICAgICAgICA6ICdOT05QT0xBUiBDT1ZBTEVOVCc7XG4gICAgICB0aGlzLmFkZENhbGxvdXQoXG4gICAgICAgIChhdG9tQS54ICsgYXRvbUIueCkgLyAyLFxuICAgICAgICAoYXRvbUEueSArIGF0b21CLnkpIC8gMiAtIDI4LFxuICAgICAgICBwTGFiZWwsXG4gICAgICAgIGBcdTAzOTRFTiA9ICR7ZGVsdGFFTi50b0ZpeGVkKDEpfWAsXG4gICAgICAgIGNvbFxuICAgICAgKTtcbiAgICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDEyKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gaWdub3JlXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZUNoZW1pc3RyeSghc2lsZW50KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBEb3duZ3JhZGUgYSBib25kICh0cmlwbGUtPmRvdWJsZS0+c2luZ2xlLT5yZW1vdmVkKS5cbiAgICovXG4gIHJlbW92ZUJvbmQoaWRBOiBudW1iZXIsIGlkQjogbnVtYmVyLCBzaWxlbnQgPSBmYWxzZSk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuYm9uZHMuZmluZEluZGV4KFxuICAgICAgKGIpID0+IChiLmF0b21BID09PSBpZEEgJiYgYi5hdG9tQiA9PT0gaWRCKSB8fCAoYi5hdG9tQSA9PT0gaWRCICYmIGIuYXRvbUIgPT09IGlkQSlcbiAgICApO1xuICAgIGlmIChpZHggPCAwKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRoaXMucmVtb3ZlQm9uZEJ5SWQodGhpcy5ib25kc1tpZHhdLmlkLCBzaWxlbnQpO1xuICB9XG5cbiAgcmVtb3ZlQm9uZEJ5SWQoYm9uZElkOiBudW1iZXIsIHNpbGVudCA9IGZhbHNlKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5ib25kcy5maW5kSW5kZXgoKGIpID0+IGIuaWQgPT09IGJvbmRJZCk7XG4gICAgaWYgKGlkeCA8IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBib25kID0gdGhpcy5ib25kc1tpZHhdO1xuICAgIGNvbnN0IGF0b21BID0gdGhpcy5nZXRBdG9tQnlJZChib25kLmF0b21BKTtcbiAgICBjb25zdCBhdG9tQiA9IHRoaXMuZ2V0QXRvbUJ5SWQoYm9uZC5hdG9tQik7XG5cbiAgICBpZiAoYm9uZC5vcmRlciA+IDEpIHtcbiAgICAgIGJvbmQub3JkZXIgPSAoYm9uZC5vcmRlciAtIDEpIGFzIDEgfCAyIHwgMztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ib25kcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB9XG5cbiAgICBpZiAoIXNpbGVudCAmJiBhdG9tQSAmJiBhdG9tQikge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Qm9uZEJyZWFrKCk7XG4gICAgICB0aGlzLmVtaXRCb25kUGFydGljbGVzKGF0b21BLCBhdG9tQiwgJyM5NGEzYjgnLCAxMCk7XG4gICAgfVxuICAgIHRoaXMucmVjb21wdXRlQ2hlbWlzdHJ5KCFzaWxlbnQpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgLyoqXG4gICAqIE9wZXJhdG9yIHByb3hpbWl0eSBhY3Rpb246IGJvbmQgdGhlIHR3byBjbG9zZXN0IGF0b21zIHRvIHRoZSBvcGVyYXRvci5cbiAgICovXG4gIG9wZXJhdG9yRm9ybU5lYXJlc3RCb25kKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldE5lYXJlc3RBdG9tUGFpclRvT3BlcmF0b3IoMjUwKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gdGhpcy5mb3JtQm9uZChwYWlyWzBdLmlkLCBwYWlyWzFdLmlkKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBPcGVyYXRvciBwcm94aW1pdHkgYWN0aW9uOiBicmVhayB0aGUgbmVhcmVzdCBib25kIHRvIHRoZSBvcGVyYXRvci5cbiAgICovXG4gIG9wZXJhdG9yQnJlYWtOZWFyZXN0Qm9uZCgpOiBib29sZWFuIHtcbiAgICBsZXQgYmVzdEJvbmQ6IEJvbmRFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSAxNzA7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9uZHMpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmdldEF0b21CeUlkKGIuYXRvbUEpO1xuICAgICAgY29uc3QgYyA9IHRoaXMuZ2V0QXRvbUJ5SWQoYi5hdG9tQik7XG4gICAgICBpZiAoIWEgfHwgIWMpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbXggPSAoYS54ICsgYy54KSAqIDAuNTtcbiAgICAgIGNvbnN0IG15ID0gKGEueSArIGMueSkgKiAwLjU7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChteCAtIHRoaXMub3BlcmF0b3IueCwgbXkgLSB0aGlzLm9wZXJhdG9yLnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3RCb25kID0gYjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFiZXN0Qm9uZCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLnJlbW92ZUJvbmRCeUlkKGJlc3RCb25kLmlkKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBQbGFjZSBhIFBvbGFyaXR5IERhbXBlbmVyIGZpZWxkIGF0ICh4LCB5KSBvciBvcGVyYXRvciBwb3NpdGlvbi5cbiAgICovXG4gIHBsYWNlRGFtcGVuZXIoeD86IG51bWJlciwgeT86IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmRhbXBlbmVyQ2hhcmdlcyA8PSAwICYmICF0aGlzLmxldmVsLmlzU2FuZGJveCkge1xuICAgICAgdGhpcy5hZGRDYWxsb3V0KFxuICAgICAgICB0aGlzLm9wZXJhdG9yLngsXG4gICAgICAgIHRoaXMub3BlcmF0b3IueSAtIDM2LFxuICAgICAgICAnTk8gREFNUEVORVJTIExFRlQnLFxuICAgICAgICB1bmRlZmluZWQsXG4gICAgICAgICcjZjk3MzE2J1xuICAgICAgKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgY29uc3QgcHggPSB4ID8/IHRoaXMub3BlcmF0b3IueDtcbiAgICBjb25zdCBweSA9IHkgPz8gdGhpcy5vcGVyYXRvci55O1xuICAgIGNvbnN0IGRhbXBlbmVyOiBEYW1wZW5lckVudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgeDogcHgsXG4gICAgICB5OiBweSxcbiAgICAgIHJhZGl1czogMTU1LFxuICAgICAgcHVsc2VQaGFzZTogMCxcbiAgICB9O1xuICAgIHRoaXMuZGFtcGVuZXJzLnB1c2goZGFtcGVuZXIpO1xuICAgIGlmICghdGhpcy5sZXZlbC5pc1NhbmRib3gpIHtcbiAgICAgIHRoaXMuZGFtcGVuZXJDaGFyZ2VzLS07XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheURhbXBlbmVyUHVsc2UoKTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIHg6IHB4LFxuICAgICAgeTogcHksXG4gICAgICByYWRpdXM6IDE2LFxuICAgICAgbWF4UmFkaXVzOiAxNTUsXG4gICAgICBhbHBoYTogMC43NSxcbiAgICAgIGNvbG9yOiAnIzJkZDRiZicsXG4gICAgICBkYW1wZW5lZDogdHJ1ZSxcbiAgICB9KTtcbiAgICB0aGlzLmFkZENhbGxvdXQocHgsIHB5IC0gMzQsICdEQU1QRU5FUiBBQ1RJVkUnLCAnU2hvY2t3YXZlIC03MCUnLCAnIzJkZDRiZicpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgZ2V0TmVhcmVzdEF0b21QYWlyVG9PcGVyYXRvcihtYXhSYW5nZSA9IDIzMCk6IFtBdG9tRW50aXR5LCBBdG9tRW50aXR5XSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF0b21zLmxlbmd0aCA8IDIpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHNvcnRlZCA9IFsuLi50aGlzLmF0b21zXVxuICAgICAgLm1hcCgoYSkgPT4gKHsgYXRvbTogYSwgZDogTWF0aC5oeXBvdChhLnggLSB0aGlzLm9wZXJhdG9yLngsIGEueSAtIHRoaXMub3BlcmF0b3IueSkgfSkpXG4gICAgICAuZmlsdGVyKChpdGVtKSA9PiBpdGVtLmQgPD0gbWF4UmFuZ2UpXG4gICAgICAuc29ydCgoYSwgYikgPT4gYS5kIC0gYi5kKTtcbiAgICBpZiAoc29ydGVkLmxlbmd0aCA8IDIpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGEgPSBzb3J0ZWRbMF0uYXRvbTtcbiAgICBjb25zdCBiID0gc29ydGVkWzFdLmF0b207XG4gICAgaWYgKE1hdGguaHlwb3QoYS54IC0gYi54LCBhLnkgLSBiLnkpID4gMzYwKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gW2EsIGJdO1xuICB9XG5cbiAgZmluZEF0b21BdCh3eDogbnVtYmVyLCB3eTogbnVtYmVyLCBwYWQgPSAxNik6IEF0b21FbnRpdHkgfCBudWxsIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5hdG9tcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYSA9IHRoaXMuYXRvbXNbaV07XG4gICAgICBpZiAoTWF0aC5oeXBvdCh3eCAtIGEueCwgd3kgLSBhLnkpIDw9IGEucmFkaXVzICsgcGFkKSB7XG4gICAgICAgIHJldHVybiBhO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIGZpbmRCb25kQXQod3g6IG51bWJlciwgd3k6IG51bWJlciwgdGhyZXNob2xkID0gMjQpOiBCb25kRW50aXR5IHwgbnVsbCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9uZHMpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmdldEF0b21CeUlkKGIuYXRvbUEpO1xuICAgICAgY29uc3QgYyA9IHRoaXMuZ2V0QXRvbUJ5SWQoYi5hdG9tQik7XG4gICAgICBpZiAoIWEgfHwgIWMpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IHBvaW50VG9TZWdtZW50RGlzdCh3eCwgd3ksIGEueCwgYS55LCBjLngsIGMueSk7XG4gICAgICBpZiAoZGlzdCA8PSB0aHJlc2hvbGQpIHJldHVybiBiO1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlQ2hlbWlzdHJ5KHBsYXlGZWVkYmFjazogYm9vbGVhbik6IHZvaWQge1xuICAgIGV2YWx1YXRlQXRvbU9jdGV0cyh0aGlzLmF0b21zLCB0aGlzLmJvbmRzKTtcbiAgICB0aGlzLmNvbXBvbmVudHMgPSBhbmFseXplTW9sZWN1bGVzKHRoaXMuYXRvbXMsIHRoaXMuYm9uZHMsIHRoaXMudGFyZ2V0cyk7XG5cbiAgICAvLyBDaGVjayBuZXdseSBzdGFiaWxpemVkIHRhcmdldCBtb2xlY3VsZXNcbiAgICBjb25zdCBub3dTYXRpc2ZpZWQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBsZXQgc3RhYmlsaXplZENvdW50ID0gMDtcbiAgICB0aGlzLnRhcmdldHMuZm9yRWFjaCgodCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBrZXkgPSBgJHtpZHh9XyR7dC5mb3JtdWxhfWA7XG4gICAgICBpZiAodC5zYXRpc2ZpZWQpIHtcbiAgICAgICAgc3RhYmlsaXplZENvdW50Kys7XG4gICAgICAgIG5vd1NhdGlzZmllZC5hZGQoa2V5KTtcbiAgICAgICAgaWYgKHBsYXlGZWVkYmFjayAmJiAhdGhpcy5wcmV2U2F0aXNmaWVkU2V0LmhhcyhrZXkpKSB7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAyNTA7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TY29yZUNoYW5nZT8uKHRoaXMuc2NvcmUpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVN0YWJpbGl6ZUNoaW1lKGlkeCk7XG4gICAgICAgICAgLy8gRmluZCBtYXRjaGluZyBjb21wb25lbnQgZm9yIHBhcnRpY2xlc1xuICAgICAgICAgIGNvbnN0IGNvbXAgPSB0aGlzLmNvbXBvbmVudHMuZmluZChcbiAgICAgICAgICAgIChjKSA9PiBjLmFsbFNhdGlzZmllZCAmJiBjLmZvcm11bGEgPT09IHQuZm9ybXVsYVxuICAgICAgICAgICk7XG4gICAgICAgICAgaWYgKGNvbXApIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25TdGFiaWxpemF0aW9uQnVyc3QoY29tcC5jZW50ZXJYLCBjb21wLmNlbnRlclksIHQuZm9ybXVsYSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5wcmV2U2F0aXNmaWVkU2V0ID0gbm93U2F0aXNmaWVkO1xuXG4gICAgLy8gVXBkYXRlIHRhcmdldCBiYWNrZ3JvdW5kIGh1ZSBzaGlmdFxuICAgIGlmICh0aGlzLnRhcmdldHMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy50YXJnZXRIdWVTaGlmdCA9IHN0YWJpbGl6ZWRDb3VudCAvIHRoaXMudGFyZ2V0cy5sZW5ndGg7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNhbmRib3g6IGh1ZSBzaGlmdHMgYmFzZWQgb24gZnJhY3Rpb24gb2Ygc2F0aXNmaWVkIGF0b21zXG4gICAgICBjb25zdCBzYXRBdG9tcyA9IHRoaXMuYXRvbXMuZmlsdGVyKChhKSA9PiBhLmlzU2F0aXNmaWVkKS5sZW5ndGg7XG4gICAgICB0aGlzLnRhcmdldEh1ZVNoaWZ0ID0gdGhpcy5hdG9tcy5sZW5ndGggPiAwID8gc2F0QXRvbXMgLyB0aGlzLmF0b21zLmxlbmd0aCA6IDA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0YWJpbGl6YXRpb25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgZm9ybXVsYTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zaG9ja3dhdmVzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMjAsXG4gICAgICBtYXhSYWRpdXM6IDE5MCxcbiAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgIGRhbXBlbmVkOiB0cnVlLFxuICAgIH0pO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAyNCArIE1hdGgucmFuZG9tKCkgKiAwLjI7XG4gICAgICBjb25zdCBzcGQgPSA2NSArIE1hdGgucmFuZG9tKCkgKiAxMTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjggKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgbWF4TGlmZTogMS4yNSxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/ICcjMzRkMzk5JyA6ICcjMzhiZGY4JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLmFkZENhbGxvdXQoeCwgeSAtIDQ4LCBgJHtmb3JtdWxhfSBTVEFCSUxJWkVEIWAsICcrMjUwJywgJyMzNGQzOTknKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdEJvbmRQYXJ0aWNsZXMoYTogQXRvbUVudGl0eSwgYjogQXRvbUVudGl0eSwgY29sb3I6IHN0cmluZywgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG14ID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgY29uc3QgbXkgPSAoYS55ICsgYi55KSAqIDAuNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDQwICsgTWF0aC5yYW5kb20oKSAqIDkwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IG14ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgIHk6IG15ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjgsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgYWRkQ2FsbG91dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBzdWJ0ZXh0OiBzdHJpbmcgfCB1bmRlZmluZWQsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBsZXQgdGFyZ2V0WSA9IHk7XG4gICAgZm9yIChsZXQgcGFzcyA9IDA7IHBhc3MgPCA0OyBwYXNzKyspIHtcbiAgICAgIGNvbnN0IGNvbGxpZGVzID0gdGhpcy5jYWxsb3V0cy5zb21lKFxuICAgICAgICAoYykgPT4gTWF0aC5hYnMoYy54IC0geCkgPCAxMzAgJiYgTWF0aC5hYnMoYy55IC0gdGFyZ2V0WSkgPCA0MlxuICAgICAgKTtcbiAgICAgIGlmICghY29sbGlkZXMpIGJyZWFrO1xuICAgICAgdGFyZ2V0WSAtPSA0MjtcbiAgICB9XG4gICAgdGhpcy5jYWxsb3V0cy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5OiB0YXJnZXRZLFxuICAgICAgdnk6IC0zMixcbiAgICAgIHRleHQsXG4gICAgICBzdWJ0ZXh0LFxuICAgICAgY29sb3IsXG4gICAgICBsaWZlOiAxLjUsXG4gICAgICBtYXhMaWZlOiAxLjUsXG4gICAgfSk7XG4gIH1cblxuICBzZXRWaWV3cG9ydCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1dpZHRoID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLnZpZXdIZWlnaHQgPSBNYXRoLm1heCgyNDAsIGgpO1xuICAgIC8vIEZpdCB2ZXJ0aWNhbCBoZWlnaHQgc21vb3RobHkgd2hpbGUgYWxsb3dpbmcgaG9yaXpvbnRhbCBzaWRlLXNjcm9sbGluZ1xuICAgIGNvbnN0IGZpdFkgPSB0aGlzLnZpZXdIZWlnaHQgLyB0aGlzLmxldmVsLndvcmxkSGVpZ2h0O1xuICAgIHRoaXMuY2FtWm9vbSA9IE1hdGgubWF4KDAuNjUsIE1hdGgubWluKDEuMjUsIGZpdFkpKTtcbiAgfVxuXG4gIHByaXZhdGUgc25hcENhbWVyYSgpOiB2b2lkIHtcbiAgICBjb25zdCB2aXNpYmxlVyA9IHRoaXMudmlld1dpZHRoIC8gdGhpcy5jYW1ab29tO1xuICAgIGNvbnN0IG1heENhbVggPSBNYXRoLm1heCgwLCB0aGlzLmxldmVsLndvcmxkV2lkdGggLSB2aXNpYmxlVyk7XG4gICAgdGhpcy5jYW1YID0gTWF0aC5tYXgoMCwgTWF0aC5taW4obWF4Q2FtWCwgdGhpcy5vcGVyYXRvci54IC0gdmlzaWJsZVcgKiAwLjUpKTtcbiAgICBjb25zdCB2aXNpYmxlSCA9IHRoaXMudmlld0hlaWdodCAvIHRoaXMuY2FtWm9vbTtcbiAgICB0aGlzLmNhbVkgPSAodGhpcy5sZXZlbC53b3JsZEhlaWdodCAtIHZpc2libGVIKSAqIDAuNTtcbiAgfVxuXG4gIHNjcmVlblRvV29ybGQoc3g6IG51bWJlciwgc3k6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHN4IC8gdGhpcy5jYW1ab29tICsgdGhpcy5jYW1YLFxuICAgICAgeTogc3kgLyB0aGlzLmNhbVpvb20gKyB0aGlzLmNhbVksXG4gICAgfTtcbiAgfVxuXG4gIHdvcmxkVG9TY3JlZW4od3g6IG51bWJlciwgd3k6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6ICh3eCAtIHRoaXMuY2FtWCkgKiB0aGlzLmNhbVpvb20sXG4gICAgICB5OiAod3kgLSB0aGlzLmNhbVkpICogdGhpcy5jYW1ab29tLFxuICAgIH07XG4gIH1cblxuICAvKipcbiAgICogTWFpbiBmaXhlZC9jbGFtcGVkIHRpbWVzdGVwIHVwZGF0ZS5cbiAgICovXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCBkdCkpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBTbW9vdGggYmFja2dyb3VuZCBodWUgaW50ZXJwb2xhdGlvblxuICAgIHRoaXMuYmdIdWVTaGlmdCArPSAodGhpcy50YXJnZXRIdWVTaGlmdCAtIHRoaXMuYmdIdWVTaGlmdCkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAyLjIpO1xuICAgIGlmICh0aGlzLnNjcmVlblNoYWtlID4gMCkge1xuICAgICAgdGhpcy5zY3JlZW5TaGFrZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NyZWVuU2hha2UgLSBjbGFtcGVkRHQgKiAyNCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIG9wZXJhdG9yIG1vdmVtZW50XG4gICAgdGhpcy51cGRhdGVPcGVyYXRvcihjbGFtcGVkRHQpO1xuXG4gICAgLy8gVXBkYXRlIGRhbXBlbmVyc1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRhbXBlbmVycykge1xuICAgICAgZC5wdWxzZVBoYXNlICs9IGNsYW1wZWREdCAqIDIuNDtcbiAgICB9XG5cbiAgICAvLyBBdG9tLWF0b20gc29mdCByZXB1bHNpb25cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYXRvbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmF0b21zW2ldO1xuICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgdGhpcy5hdG9tcy5sZW5ndGg7IGorKykge1xuICAgICAgICBjb25zdCBiID0gdGhpcy5hdG9tc1tqXTtcbiAgICAgICAgY29uc3QgZHggPSBiLnggLSBhLng7XG4gICAgICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDAuMDE7XG4gICAgICAgIGNvbnN0IG1pbkRpc3QgPSBhLnJhZGl1cyArIGIucmFkaXVzICsgNDY7XG4gICAgICAgIGlmIChkaXN0IDwgbWluRGlzdCkge1xuICAgICAgICAgIGNvbnN0IGZvcmNlID0gKG1pbkRpc3QgLSBkaXN0KSAqIDUuMjtcbiAgICAgICAgICBjb25zdCBueCA9IGR4IC8gZGlzdDtcbiAgICAgICAgICBjb25zdCBueSA9IGR5IC8gZGlzdDtcbiAgICAgICAgICBhLnZ4IC09IG54ICogZm9yY2UgKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgYS52eSAtPSBueSAqIGZvcmNlICogY2xhbXBlZER0O1xuICAgICAgICAgIGIudnggKz0gbnggKiBmb3JjZSAqIGNsYW1wZWREdDtcbiAgICAgICAgICBiLnZ5ICs9IG55ICogZm9yY2UgKiBjbGFtcGVkRHQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcHJpbmctZGFtcGVyIGJvbmQgcGh5c2ljcyAmIHN0cmVzcy93b2JibGUgY2hhaW4gcmVhY3Rpb25cbiAgICBjb25zdCBib25kc1RvU25hcDogbnVtYmVyW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IGJvbmQgb2YgdGhpcy5ib25kcykge1xuICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0QXRvbUJ5SWQoYm9uZC5hdG9tQSk7XG4gICAgICBjb25zdCBiID0gdGhpcy5nZXRBdG9tQnlJZChib25kLmF0b21CKTtcbiAgICAgIGlmICghYSB8fCAhYikgY29udGludWU7XG5cbiAgICAgIGJvbmQuZWxlY3Ryb25QaGFzZSArPSBjbGFtcGVkRHQgKiAoMi42ICsgYm9uZC5vcmRlciAqIDAuOCArIGJvbmQuZGVsdGFFTiAqIDAuOSk7XG5cbiAgICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgICAgY29uc3QgZHkgPSBiLnkgLSBhLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDAuMDE7XG4gICAgICBjb25zdCBueCA9IGR4IC8gZGlzdDtcbiAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuXG4gICAgICBjb25zdCByZXN0ID0gZ2V0UmVzdExlbmd0aChib25kLm9yZGVyLCBhLnJhZGl1cywgYi5yYWRpdXMpO1xuICAgICAgY29uc3QgayA9IGdldEJvbmRTdGlmZm5lc3MoYm9uZC5vcmRlcik7XG4gICAgICBjb25zdCBzdHJldGNoID0gZGlzdCAtIHJlc3Q7XG5cbiAgICAgIGNvbnN0IGZ4ID0gbnggKiBzdHJldGNoICogaztcbiAgICAgIGNvbnN0IGZ5ID0gbnkgKiBzdHJldGNoICogaztcbiAgICAgIGEudnggKz0gZnggKiBjbGFtcGVkRHQ7XG4gICAgICBhLnZ5ICs9IGZ5ICogY2xhbXBlZER0O1xuICAgICAgYi52eCAtPSBmeCAqIGNsYW1wZWREdDtcbiAgICAgIGIudnkgLT0gZnkgKiBjbGFtcGVkRHQ7XG5cbiAgICAgIC8vIENoZWNrIGlmIGJvbmQgbWlkcG9pbnQgaXMgaW5zaWRlIGEgUG9sYXJpdHkgRGFtcGVuZXIgZmllbGRcbiAgICAgIGNvbnN0IG14ID0gKGEueCArIGIueCkgKiAwLjU7XG4gICAgICBjb25zdCBteSA9IChhLnkgKyBiLnkpICogMC41O1xuICAgICAgYm9uZC5kYW1wZW5lZCA9IHRoaXMuZGFtcGVuZXJzLnNvbWUoXG4gICAgICAgIChkKSA9PiBNYXRoLmh5cG90KG14IC0gZC54LCBteSAtIGQueSkgPD0gZC5yYWRpdXNcbiAgICAgICk7XG5cbiAgICAgIC8vIENvbXB1dGUgdGFyZ2V0IHN0cmVzc1xuICAgICAgY29uc3Qgb3ZlcmJvbmRlZCA9IGEuaXNPdmVyYm9uZGVkIHx8IGIuaXNPdmVyYm9uZGVkO1xuICAgICAgY29uc3QgaW9uaWNFeHRyZW1lID0gYm9uZC5wb2xhcml0eSA9PT0gJ2lvbmljJztcbiAgICAgIGxldCBzdHJlc3NSYXRlID0gLTAuMzU7IC8vIG5hdHVyYWwgY2FsbSByZWNvdmVyeVxuICAgICAgaWYgKG92ZXJib25kZWQpIHtcbiAgICAgICAgc3RyZXNzUmF0ZSA9IDAuNjU7XG4gICAgICB9IGVsc2UgaWYgKGlvbmljRXh0cmVtZSkge1xuICAgICAgICBzdHJlc3NSYXRlID0gYm9uZC5kYW1wZW5lZCA/IC0wLjQ1IDogMC4zNDtcbiAgICAgIH0gZWxzZSBpZiAoYm9uZC5kYW1wZW5lZCkge1xuICAgICAgICBzdHJlc3NSYXRlID0gLTAuNztcbiAgICAgIH1cblxuICAgICAgYm9uZC5zdHJlc3MgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBib25kLnN0cmVzcyArIHN0cmVzc1JhdGUgKiBjbGFtcGVkRHQpKTtcbiAgICAgIGJvbmQud29iYmxlQW1wID0gYm9uZC5zdHJlc3MgPiAwLjIgPyBib25kLnN0cmVzcyAqIChib25kLmRhbXBlbmVkID8gMy41IDogMTAuNSkgOiAwO1xuXG4gICAgICBpZiAoYm9uZC5zdHJlc3MgPiAwLjQ1KSB7XG4gICAgICAgIGJvbmQud29iYmxlVGltZXIgKz0gY2xhbXBlZER0O1xuICAgICAgICBib25kLnNob2NrQ29vbGRvd24gLT0gY2xhbXBlZER0O1xuICAgICAgICAvLyBBcHBseSBwZXJwZW5kaWN1bGFyIHdvYmJsZSBpbXB1bHNlIHRvIGF0b21zXG4gICAgICAgIGNvbnN0IHBlcnBYID0gLW55O1xuICAgICAgICBjb25zdCBwZXJwWSA9IG54O1xuICAgICAgICBjb25zdCBvc2MgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyMiArIGJvbmQuaWQpICogYm9uZC5zdHJlc3MgKiAoYm9uZC5kYW1wZW5lZCA/IDE4IDogNTUpO1xuICAgICAgICBhLnZ4ICs9IHBlcnBYICogb3NjICogY2xhbXBlZER0O1xuICAgICAgICBhLnZ5ICs9IHBlcnBZICogb3NjICogY2xhbXBlZER0O1xuICAgICAgICBiLnZ4IC09IHBlcnBYICogb3NjICogY2xhbXBlZER0O1xuICAgICAgICBiLnZ5IC09IHBlcnBZICogb3NjICogY2xhbXBlZER0O1xuXG4gICAgICAgIC8vIEVtaXQgd29iYmxlIHNob2Nrd2F2ZSBjaGFpbiByZWFjdGlvblxuICAgICAgICBpZiAoYm9uZC5zaG9ja0Nvb2xkb3duIDw9IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIGJvbmQuc2hvY2tDb29sZG93biA9IGJvbmQuZGFtcGVuZWQgPyAyLjQgOiAxLjU1O1xuICAgICAgICAgIGNvbnN0IHNob2NrUmFkaXVzID0gYm9uZC5kYW1wZW5lZCA/IDk1IDogMjkwOyAvLyBEYW1wZW5lciBjdXRzIHNob2Nrd2F2ZSByYWRpdXMgYnkgfjY3LTcwJVxuICAgICAgICAgIHRoaXMudHJpZ2dlcldvYmJsZVNob2Nrd2F2ZShteCwgbXksIHNob2NrUmFkaXVzLCBib25kLmlkLCBib25kLmRhbXBlbmVkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYm9uZC53b2JibGVUaW1lciA9IE1hdGgubWF4KDAsIGJvbmQud29iYmxlVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBzZXZlcmVseSBvdmVyLWJvbmRlZCBhdCBtYXggc3RyZXNzIGZvciB0b28gbG9uZywgc25hcCB0aGUgZXh0cmEgYm9uZCFcbiAgICAgIGlmIChvdmVyYm9uZGVkICYmIGJvbmQuc3RyZXNzID49IDAuOTkgJiYgYm9uZC53b2JibGVUaW1lciA+IDIuMiAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGJvbmRzVG9TbmFwLnB1c2goYm9uZC5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBiaWQgb2YgYm9uZHNUb1NuYXApIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJvbmRzLmZpbmQoKHgpID0+IHguaWQgPT09IGJpZCk7XG4gICAgICBpZiAoYikge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5nZXRBdG9tQnlJZChiLmF0b21BKTtcbiAgICAgICAgY29uc3QgYyA9IHRoaXMuZ2V0QXRvbUJ5SWQoYi5hdG9tQik7XG4gICAgICAgIGlmIChhICYmIGMpIHtcbiAgICAgICAgICB0aGlzLmFkZENhbGxvdXQoXG4gICAgICAgICAgICAoYS54ICsgYy54KSAqIDAuNSxcbiAgICAgICAgICAgIChhLnkgKyBjLnkpICogMC41IC0gMjQsXG4gICAgICAgICAgICAnT0NURVQgT1ZFUkxPQUQhJyxcbiAgICAgICAgICAgICdCb25kIHNoaWZ0ZWQnLFxuICAgICAgICAgICAgJyNlZjQ0NDQnXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5yZW1vdmVCb25kQnlJZChiaWQpO1xuICAgIH1cblxuICAgIC8vIEludGVncmF0ZSBhdG9tIHZlbG9jaXRpZXMgd2l0aCBnZW50bGUgZHJhZyAmIGFyZW5hIGJvdW5kc1xuICAgIGNvbnN0IHBhZFggPSA3NDtcbiAgICBjb25zdCBwYWRUb3AgPSAxMDQ7XG4gICAgY29uc3QgcGFkQm90ID0gOTI7XG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMuYXRvbXMpIHtcbiAgICAgIC8vIFN1YnRsZSBhbWJpZW50IGZsb2F0XG4gICAgICBhLndvYmJsZVBoYXNlICs9IGNsYW1wZWREdCAqIDEuNDtcbiAgICAgIGEudnggKz0gTWF0aC5jb3MoYS53b2JibGVQaGFzZSkgKiAzLjUgKiBjbGFtcGVkRHQ7XG4gICAgICBhLnZ5ICs9IE1hdGguc2luKGEud29iYmxlUGhhc2UgKiAxLjIpICogMy41ICogY2xhbXBlZER0O1xuXG4gICAgICAvLyBWaXNjb3VzIGRhbXBpbmdcbiAgICAgIGNvbnN0IGRyYWcgPSBNYXRoLnBvdygwLjE0LCBjbGFtcGVkRHQpO1xuICAgICAgYS52eCAqPSBkcmFnO1xuICAgICAgYS52eSAqPSBkcmFnO1xuXG4gICAgICBhLnggKz0gYS52eCAqIGNsYW1wZWREdDtcbiAgICAgIGEueSArPSBhLnZ5ICogY2xhbXBlZER0O1xuXG4gICAgICBpZiAoYS54IDwgcGFkWCkge1xuICAgICAgICBhLnggPSBwYWRYO1xuICAgICAgICBhLnZ4ID0gTWF0aC5hYnMoYS52eCkgKiAwLjU7XG4gICAgICB9IGVsc2UgaWYgKGEueCA+IHRoaXMubGV2ZWwud29ybGRXaWR0aCAtIHBhZFgpIHtcbiAgICAgICAgYS54ID0gdGhpcy5sZXZlbC53b3JsZFdpZHRoIC0gcGFkWDtcbiAgICAgICAgYS52eCA9IC1NYXRoLmFicyhhLnZ4KSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGlmIChhLnkgPCBwYWRUb3ApIHtcbiAgICAgICAgYS55ID0gcGFkVG9wO1xuICAgICAgICBhLnZ5ID0gTWF0aC5hYnMoYS52eSkgKiAwLjU7XG4gICAgICB9IGVsc2UgaWYgKGEueSA+IHRoaXMubGV2ZWwud29ybGRIZWlnaHQgLSBwYWRCb3QpIHtcbiAgICAgICAgYS55ID0gdGhpcy5sZXZlbC53b3JsZEhlaWdodCAtIHBhZEJvdDtcbiAgICAgICAgYS52eSA9IC1NYXRoLmFicyhhLnZ5KSAqIDAuNTtcbiAgICAgIH1cblxuICAgICAgaWYgKGEuaXNTYXRpc2ZpZWQpIHtcbiAgICAgICAgYS5wdWxzZVRpbWVyICs9IGNsYW1wZWREdCAqIDIuNTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc2hvY2t3YXZlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNob2Nrd2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHN3ID0gdGhpcy5zaG9ja3dhdmVzW2ldO1xuICAgICAgc3cucmFkaXVzICs9IChzdy5tYXhSYWRpdXMgLSBzdy5yYWRpdXMpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogNS41KSArIDQ1ICogY2xhbXBlZER0O1xuICAgICAgc3cuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gc3cucmFkaXVzIC8gc3cubWF4UmFkaXVzKTtcbiAgICAgIGlmIChzdy5yYWRpdXMgPj0gc3cubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGNsYW1wZWREdDtcbiAgICAgIHAueCArPSBwLnZ4ICogY2xhbXBlZER0O1xuICAgICAgcC55ICs9IHAudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBwLnZ4ICo9IDAuOTQ7XG4gICAgICBwLnZ5ICo9IDAuOTQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgY2FsbG91dHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jYWxsb3V0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY2FsbG91dHNbaV07XG4gICAgICBjLmxpZmUgLT0gY2xhbXBlZER0O1xuICAgICAgYy55ICs9IGMudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBjLnZ5ICo9IDAuOTY7XG4gICAgICBpZiAoYy5saWZlIDw9IDApIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIC8vIFJlLWV2YWx1YXRlIHRhcmdldHMgY29udGludW91c2x5IChzbyBkYW1wZW5pbmcgYW4gaW9uaWMgYm9uZCBzdGFiaWxpemVzIHRoZSBtb2xlY3VsZSEpXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucmVjb21wdXRlQ2hlbWlzdHJ5KHRydWUpO1xuICAgICAgdGhpcy5jaGVja0xldmVsQ29tcGxldGlvbihjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIFNtb290aCBjYW1lcmEgZm9sbG93XG4gICAgdGhpcy51cGRhdGVDYW1lcmEoY2xhbXBlZER0KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlcldvYmJsZVNob2Nrd2F2ZShcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIG1heFJhZGl1czogbnVtYmVyLFxuICAgIHNvdXJjZUJvbmRJZDogbnVtYmVyLFxuICAgIGRhbXBlbmVkOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDE0LFxuICAgICAgbWF4UmFkaXVzLFxuICAgICAgYWxwaGE6IGRhbXBlbmVkID8gMC40NSA6IDAuODUsXG4gICAgICBjb2xvcjogZGFtcGVuZWQgPyAnI2ZiYmYyNCcgOiAnI2Y5NzMxNicsXG4gICAgICBkYW1wZW5lZCxcbiAgICB9KTtcbiAgICBpZiAoIWRhbXBlbmVkKSB7XG4gICAgICB0aGlzLnNjcmVlblNoYWtlID0gTWF0aC5taW4oOCwgdGhpcy5zY3JlZW5TaGFrZSArIDMuNSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlXb2JibGVXYXJuaW5nKCk7XG4gICAgfVxuXG4gICAgLy8gQ2hhaW4gcmVhY3Rpb246IG51ZGdlIG5lYXJieSBhdG9tcyBhbmQgYWRkIHN0cmVzcyB0byBuZWFyYnkgYm9uZHNcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hdG9tcykge1xuICAgICAgY29uc3QgZHggPSBhLnggLSB4O1xuICAgICAgY29uc3QgZHkgPSBhLnkgLSB5O1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkID4gMSAmJiBkIDwgbWF4UmFkaXVzKSB7XG4gICAgICAgIGNvbnN0IHB1c2ggPSAoMSAtIGQgLyBtYXhSYWRpdXMpICogKGRhbXBlbmVkID8gMzUgOiAxMzUpO1xuICAgICAgICBhLnZ4ICs9IChkeCAvIGQpICogcHVzaDtcbiAgICAgICAgYS52eSArPSAoZHkgLyBkKSAqIHB1c2g7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9uZHMpIHtcbiAgICAgIGlmIChiLmlkID09PSBzb3VyY2VCb25kSWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0QXRvbUJ5SWQoYi5hdG9tQSk7XG4gICAgICBjb25zdCBjID0gdGhpcy5nZXRBdG9tQnlJZChiLmF0b21CKTtcbiAgICAgIGlmICghYSB8fCAhYykgY29udGludWU7XG4gICAgICBjb25zdCBteCA9IChhLnggKyBjLngpICogMC41O1xuICAgICAgY29uc3QgbXkgPSAoYS55ICsgYy55KSAqIDAuNTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KG14IC0geCwgbXkgLSB5KTtcbiAgICAgIGlmIChkIDwgbWF4UmFkaXVzKSB7XG4gICAgICAgIGNvbnN0IGltcGFjdCA9ICgxIC0gZCAvIG1heFJhZGl1cykgKiAoZGFtcGVuZWQgPyAwLjEyIDogMC40OCk7XG4gICAgICAgIGIuc3RyZXNzID0gTWF0aC5taW4oMSwgYi5zdHJlc3MgKyBpbXBhY3QpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tMZXZlbENvbXBsZXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmxldmVsLmlzU2FuZGJveCB8fCB0aGlzLnRhcmdldHMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgYWxsRG9uZSA9IHRoaXMudGFyZ2V0cy5ldmVyeSgodCkgPT4gdC5zYXRpc2ZpZWQpO1xuICAgIGlmIChhbGxEb25lKSB7XG4gICAgICB0aGlzLnN0YWJpbGl6ZWRIb2xkVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zdGFiaWxpemVkSG9sZFRpbWVyID49IDEuMTUpIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnbGV2ZWxfY29tcGxldGUnO1xuICAgICAgICBjb25zdCBib251cyA9IHRoaXMuZGFtcGVuZXJDaGFyZ2VzICogMTAwICsgMzAwO1xuICAgICAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlMZXZlbENvbXBsZXRlQ2hpbWUoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TY29yZUNoYW5nZT8uKHRoaXMuc2NvcmUpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkxldmVsQ29tcGxldGU/Lih0aGlzLmxldmVsSW5kZXgsIGJvbnVzKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFiaWxpemVkSG9sZFRpbWVyID0gMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU9wZXJhdG9yKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBmaWd1cmUtZWlnaHQgcGF0cm9sIG9uIHRpdGxlIGJhY2tkcm9wXG4gICAgICB0aGlzLm9wZXJhdG9yLnggPSA2NDAgKyBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAwLjcpICogMjEwO1xuICAgICAgdGhpcy5vcGVyYXRvci55ID0gMzUwICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS40KSAqIDc1O1xuICAgICAgdGhpcy5vcGVyYXRvci5hbmdsZSA9IE1hdGguYXRhbjIoXG4gICAgICAgIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDEuNCkgKiAxLjQgKiA3NSxcbiAgICAgICAgLU1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNykgKiAwLjcgKiAyMTBcbiAgICAgICk7XG4gICAgICB0aGlzLm9wZXJhdG9yLnRocnVzdCA9IDAuNjtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBsZXQgaXggPSAodGhpcy5rZXlzLnJpZ2h0ID8gMSA6IDApIC0gKHRoaXMua2V5cy5sZWZ0ID8gMSA6IDApICsgdGhpcy5nYW1lcGFkTW92ZVg7XG4gICAgbGV0IGl5ID0gKHRoaXMua2V5cy5kb3duID8gMSA6IDApIC0gKHRoaXMua2V5cy51cCA/IDEgOiAwKSArIHRoaXMuZ2FtZXBhZE1vdmVZO1xuXG4gICAgY29uc3QgYWNjZWwgPSAxMzUwO1xuICAgIGlmIChNYXRoLmFicyhpeCkgPiAwLjA1IHx8IE1hdGguYWJzKGl5KSA+IDAuMDUpIHtcbiAgICAgIC8vIE1hbnVhbCBrZXlib2FyZC9nYW1lcGFkIGlucHV0IGNsZWFycyBjbGljay10by1nbGlkZSB0YXJnZXRcbiAgICAgIHRoaXMub3BlcmF0b3IudGFyZ2V0WCA9IG51bGw7XG4gICAgICB0aGlzLm9wZXJhdG9yLnRhcmdldFkgPSBudWxsO1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChpeCwgaXkpO1xuICAgICAgaWYgKGxlbiA+IDEpIHtcbiAgICAgICAgaXggLz0gbGVuO1xuICAgICAgICBpeSAvPSBsZW47XG4gICAgICB9XG4gICAgICB0aGlzLm9wZXJhdG9yLnZ4ICs9IGl4ICogYWNjZWwgKiBkdDtcbiAgICAgIHRoaXMub3BlcmF0b3IudnkgKz0gaXkgKiBhY2NlbCAqIGR0O1xuICAgICAgdGhpcy5vcGVyYXRvci50aHJ1c3QgPSBNYXRoLm1pbigxLCB0aGlzLm9wZXJhdG9yLnRocnVzdCArIGR0ICogNik7XG4gICAgfSBlbHNlIGlmICh0aGlzLm9wZXJhdG9yLnRhcmdldFggIT09IG51bGwgJiYgdGhpcy5vcGVyYXRvci50YXJnZXRZICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBkeCA9IHRoaXMub3BlcmF0b3IudGFyZ2V0WCAtIHRoaXMub3BlcmF0b3IueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5vcGVyYXRvci50YXJnZXRZIC0gdGhpcy5vcGVyYXRvci55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0ID4gMTApIHtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLm1pbig0NDAsIGRpc3QgKiA1LjIpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yLnZ4ICs9ICgoZHggLyBkaXN0KSAqIHNwZWVkIC0gdGhpcy5vcGVyYXRvci52eCkgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yLnZ5ICs9ICgoZHkgLyBkaXN0KSAqIHNwZWVkIC0gdGhpcy5vcGVyYXRvci52eSkgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yLnRocnVzdCA9IE1hdGgubWluKDEsIGRpc3QgLyAxMjApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5vcGVyYXRvci50YXJnZXRYID0gbnVsbDtcbiAgICAgICAgdGhpcy5vcGVyYXRvci50YXJnZXRZID0gbnVsbDtcbiAgICAgICAgdGhpcy5vcGVyYXRvci50aHJ1c3QgPSBNYXRoLm1heCgwLCB0aGlzLm9wZXJhdG9yLnRocnVzdCAtIGR0ICogNSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3BlcmF0b3IudGhydXN0ID0gTWF0aC5tYXgoMCwgdGhpcy5vcGVyYXRvci50aHJ1c3QgLSBkdCAqIDUpO1xuICAgIH1cblxuICAgIGNvbnN0IGRyYWcgPSBNYXRoLnBvdygwLjAzNSwgZHQpO1xuICAgIHRoaXMub3BlcmF0b3IudnggKj0gZHJhZztcbiAgICB0aGlzLm9wZXJhdG9yLnZ5ICo9IGRyYWc7XG5cbiAgICB0aGlzLm9wZXJhdG9yLnggKz0gdGhpcy5vcGVyYXRvci52eCAqIGR0O1xuICAgIHRoaXMub3BlcmF0b3IueSArPSB0aGlzLm9wZXJhdG9yLnZ5ICogZHQ7XG5cbiAgICAvLyBDbGFtcCB0byB3b3JsZFxuICAgIHRoaXMub3BlcmF0b3IueCA9IE1hdGgubWF4KDQwLCBNYXRoLm1pbih0aGlzLmxldmVsLndvcmxkV2lkdGggLSA0MCwgdGhpcy5vcGVyYXRvci54KSk7XG4gICAgdGhpcy5vcGVyYXRvci55ID0gTWF0aC5tYXgoODQsIE1hdGgubWluKHRoaXMubGV2ZWwud29ybGRIZWlnaHQgLSA3NiwgdGhpcy5vcGVyYXRvci55KSk7XG5cbiAgICBjb25zdCBzcGQgPSBNYXRoLmh5cG90KHRoaXMub3BlcmF0b3IudngsIHRoaXMub3BlcmF0b3IudnkpO1xuICAgIGlmIChzcGQgPiAxNSkge1xuICAgICAgY29uc3QgZGVzaXJlZEFuZ2xlID0gTWF0aC5hdGFuMih0aGlzLm9wZXJhdG9yLnZ5LCB0aGlzLm9wZXJhdG9yLnZ4KTtcbiAgICAgIGxldCBkaWZmID0gZGVzaXJlZEFuZ2xlIC0gdGhpcy5vcGVyYXRvci5hbmdsZTtcbiAgICAgIHdoaWxlIChkaWZmID4gTWF0aC5QSSkgZGlmZiAtPSBNYXRoLlBJICogMjtcbiAgICAgIHdoaWxlIChkaWZmIDwgLU1hdGguUEkpIGRpZmYgKz0gTWF0aC5QSSAqIDI7XG4gICAgICB0aGlzLm9wZXJhdG9yLmFuZ2xlICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDEyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbWVyYShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdmlzaWJsZVcgPSB0aGlzLnZpZXdXaWR0aCAvIHRoaXMuY2FtWm9vbTtcbiAgICBjb25zdCBtYXhDYW1YID0gTWF0aC5tYXgoMCwgdGhpcy5sZXZlbC53b3JsZFdpZHRoIC0gdmlzaWJsZVcpO1xuICAgIGNvbnN0IGRlc2lyZWRYID0gTWF0aC5tYXgoMCwgTWF0aC5taW4obWF4Q2FtWCwgdGhpcy5vcGVyYXRvci54IC0gdmlzaWJsZVcgKiAwLjUpKTtcbiAgICB0aGlzLmNhbVggKz0gKGRlc2lyZWRYIC0gdGhpcy5jYW1YKSAqIE1hdGgubWluKDEsIGR0ICogNS41KTtcblxuICAgIGNvbnN0IHZpc2libGVIID0gdGhpcy52aWV3SGVpZ2h0IC8gdGhpcy5jYW1ab29tO1xuICAgIHRoaXMuY2FtWSA9ICh0aGlzLmxldmVsLndvcmxkSGVpZ2h0IC0gdmlzaWJsZUgpICogMC41O1xuICB9XG59XG5cbmZ1bmN0aW9uIHBvaW50VG9TZWdtZW50RGlzdChcbiAgcHg6IG51bWJlcixcbiAgcHk6IG51bWJlcixcbiAgeDE6IG51bWJlcixcbiAgeTE6IG51bWJlcixcbiAgeDI6IG51bWJlcixcbiAgeTI6IG51bWJlclxuKTogbnVtYmVyIHtcbiAgY29uc3QgZHggPSB4MiAtIHgxO1xuICBjb25zdCBkeSA9IHkyIC0geTE7XG4gIGNvbnN0IGxlblNxID0gZHggKiBkeCArIGR5ICogZHk7XG4gIGlmIChsZW5TcSA8IDAuMDAwMSkgcmV0dXJuIE1hdGguaHlwb3QocHggLSB4MSwgcHkgLSB5MSk7XG4gIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoKHB4IC0geDEpICogZHggKyAocHkgLSB5MSkgKiBkeSkgLyBsZW5TcSkpO1xuICByZXR1cm4gTWF0aC5oeXBvdChweCAtICh4MSArIHQgKiBkeCksIHB5IC0gKHkxICsgdCAqIGR5KSk7XG59XG4iLCAiaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7XG4gIERFRkFVTFRfU0FWRSxcbiAgSGFyZHdhcmVHYW1lcGFkUG9sbGVyLFxuICBsb2FkU2F2ZURhdGEsXG4gIHBlcnNpc3RTYXZlRGF0YSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbn0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHsgQm9uZGluZ1NpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgRWxlbWVudFN5bWJvbCwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gYm9vdHN0cmFwKCk6IHZvaWQge1xuICBjb25zdCBjYW52YXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgaWYgKCFjYW52YXNFbCkgcmV0dXJuO1xuICBjb25zdCBjdHggPSBjYW52YXNFbC5nZXRDb250ZXh0KCcyZCcpO1xuICBpZiAoIWN0eCkgcmV0dXJuO1xuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4gIGNvbnN0IHJlbmRlcmVyID0gbmV3IExhYlJlbmRlcmVyKCk7XG4gIGNvbnN0IGdhbWVwYWRQb2xsZXIgPSBuZXcgSGFyZHdhcmVHYW1lcGFkUG9sbGVyKCk7XG4gIGxldCBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgY29tcGxldGVkTGV2ZWxzOiBbXSB9O1xuXG4gIGNvbnN0IHNpbSA9IG5ldyBCb25kaW5nU2ltdWxhdGlvbihhdWRpbywge1xuICAgIG9uTGV2ZWxDb21wbGV0ZTogKGx2bElkeCkgPT4ge1xuICAgICAgaWYgKCFzYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsSWR4KSkge1xuICAgICAgICBzYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMucHVzaChsdmxJZHgpO1xuICAgICAgfVxuICAgICAgc2F2ZURhdGEudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KHNhdmVEYXRhLnVubG9ja2VkTGV2ZWwsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBsdmxJZHggKyAxKSk7XG4gICAgICBzYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heChzYXZlRGF0YS5oaWdoU2NvcmUsIHNpbS5zY29yZSk7XG4gICAgICByZW5kZXJlci5jb21wbGV0ZWRMZXZlbHMgPSBbLi4uc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzXTtcbiAgICAgIHZvaWQgcGVyc2lzdFNhdmVEYXRhKHNhdmVEYXRhKTtcbiAgICB9LFxuICAgIG9uU2NvcmVDaGFuZ2U6IChuZXdTY29yZSkgPT4ge1xuICAgICAgaWYgKG5ld1Njb3JlID4gc2F2ZURhdGEuaGlnaFNjb3JlKSB7XG4gICAgICAgIHNhdmVEYXRhLmhpZ2hTY29yZSA9IG5ld1Njb3JlO1xuICAgICAgfVxuICAgIH0sXG4gIH0pO1xuXG4gIC8vIEh5ZHJhdGUgcGVyc2lzdGVudCBzYXZlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgc3RhcnR1cFxuICB2b2lkIGxvYWRTYXZlRGF0YSgpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgIHNhdmVEYXRhID0gbG9hZGVkO1xuICAgIGF1ZGlvLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgcmVuZGVyZXIubXV0ZWQgPSBsb2FkZWQubXV0ZWQ7XG4gICAgcmVuZGVyZXIuY29tcGxldGVkTGV2ZWxzID0gWy4uLmxvYWRlZC5jb21wbGV0ZWRMZXZlbHNdO1xuICB9KTtcbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgIC4uLnNhdmVEYXRhLFxuICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoc2F2ZURhdGEuaGlnaFNjb3JlLCBzaW0uc2NvcmUpLFxuICAgIG11dGVkOiBhdWRpby5tdXRlZCxcbiAgfSkpO1xuXG4gIC8vIFJlc3BvbnNpdmUgaGlnaC1EUEkgc2l6aW5nXG4gIGxldCBjc3NXaWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODA7XG4gIGxldCBjc3NIZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuXG4gIGNvbnN0IHVwZGF0ZVBvaW50ZXJNb2RlID0gKCkgPT4ge1xuICAgIHJlbmRlcmVyLmlzQ29hcnNlUG9pbnRlciA9XG4gICAgICB0eXBlb2Ygd2luZG93Lm1hdGNoTWVkaWEgPT09ICdmdW5jdGlvbicgJiYgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgfTtcbiAgdXBkYXRlUG9pbnRlck1vZGUoKTtcblxuICBjb25zdCByZXNpemUgPSAoKSA9PiB7XG4gICAgY3NzV2lkdGggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICBjc3NIZWlnaHQgPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY2FudmFzRWwud2lkdGggPSBNYXRoLnJvdW5kKGNzc1dpZHRoICogZHByKTtcbiAgICBjYW52YXNFbC5oZWlnaHQgPSBNYXRoLnJvdW5kKGNzc0hlaWdodCAqIGRwcik7XG4gICAgY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gICAgc2ltLnNldFZpZXdwb3J0KGNzc1dpZHRoLCBjc3NIZWlnaHQpO1xuICAgIHVwZGF0ZVBvaW50ZXJNb2RlKCk7XG4gIH07XG4gIHJlc2l6ZSgpO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgcmVzaXplKTtcblxuICAvLyBIYW5kbGUgYnV0dG9uIGNsaWNrcyBpbiBjYW52YXMgSFVEL21lbnVzXG4gIGNvbnN0IGhhbmRsZUJ1dHRvbkFjdGlvbiA9IChpZDogc3RyaW5nKTogdm9pZCA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgYXVkaW8ucGxheVVpQ2xpY2soKTtcblxuICAgIGlmIChpZCA9PT0gJ3N0YXJ0X3BsYXknKSB7XG4gICAgICByZW5kZXJlci5zaG93TGV2ZWxNZW51ID0gZmFsc2U7XG4gICAgICBzaW0uc3RhcnRHYW1lKDApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoaWQgPT09ICdzdGFydF9zYW5kYm94Jykge1xuICAgICAgcmVuZGVyZXIuc2hvd0xldmVsTWVudSA9IGZhbHNlO1xuICAgICAgc2ltLnN0YXJ0R2FtZShMRVZFTFMubGVuZ3RoIC0gMSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChpZCA9PT0gJ211dGUnKSB7XG4gICAgICByZW5kZXJlci5tdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHNhdmVEYXRhLm11dGVkID0gcmVuZGVyZXIubXV0ZWQ7XG4gICAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YShzYXZlRGF0YSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChpZCA9PT0gJ3Jlc2V0Jykge1xuICAgICAgcmVuZGVyZXIuc2hvd0xldmVsTWVudSA9IGZhbHNlO1xuICAgICAgc2ltLmxvYWRMZXZlbChzaW0ubGV2ZWxJbmRleCwgdHJ1ZSk7XG4gICAgICBzaW0uc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoaWQgPT09ICdsZXZlbHMnKSB7XG4gICAgICByZW5kZXJlci5zaG93TGV2ZWxNZW51ID0gIXJlbmRlcmVyLnNob3dMZXZlbE1lbnU7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChpZCA9PT0gJ2Nsb3NlX2xldmVscycpIHtcbiAgICAgIHJlbmRlcmVyLnNob3dMZXZlbE1lbnUgPSBmYWxzZTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGlkID09PSAnbmV4dF9sZXZlbCcpIHtcbiAgICAgIGNvbnN0IG5leHRJZHggPSBzaW0ubGV2ZWxJbmRleCA8IExFVkVMUy5sZW5ndGggLSAxID8gc2ltLmxldmVsSW5kZXggKyAxIDogMDtcbiAgICAgIHNpbS5sb2FkTGV2ZWwobmV4dElkeCwgdHJ1ZSk7XG4gICAgICBzaW0uc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoaWQgPT09ICdyZXBsYXlfbGV2ZWwnKSB7XG4gICAgICBzaW0ubG9hZExldmVsKHNpbS5sZXZlbEluZGV4LCB0cnVlKTtcbiAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChpZCA9PT0gJ3Rvb2xfdGV0aGVyJykge1xuICAgICAgc2ltLmFjdGl2ZVRvb2wgPSAndGV0aGVyJztcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGlkID09PSAndG9vbF9icmVhaycpIHtcbiAgICAgIHNpbS5hY3RpdmVUb29sID0gc2ltLmFjdGl2ZVRvb2wgPT09ICdicmVhaycgPyAndGV0aGVyJyA6ICdicmVhayc7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChpZCA9PT0gJ3Rvb2xfZGFtcGVuZXInKSB7XG4gICAgICBpZiAoc2ltLmFjdGl2ZVRvb2wgPT09ICdkYW1wZW5lcicpIHtcbiAgICAgICAgLy8gU2Vjb25kIHRhcCBkcm9wcyBpbW1lZGlhdGVseSBhdCBvcGVyYXRvclxuICAgICAgICBzaW0ucGxhY2VEYW1wZW5lcigpO1xuICAgICAgICBzaW0uYWN0aXZlVG9vbCA9ICd0ZXRoZXInO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2ltLmFjdGl2ZVRvb2wgPSAnZGFtcGVuZXInO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoaWQuc3RhcnRzV2l0aCgnc2VsZWN0X2xldmVsXycpKSB7XG4gICAgICBjb25zdCBpZHggPSBwYXJzZUludChpZC5yZXBsYWNlKCdzZWxlY3RfbGV2ZWxfJywgJycpLCAxMCk7XG4gICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKGlkeCkpIHtcbiAgICAgICAgcmVuZGVyZXIuc2hvd0xldmVsTWVudSA9IGZhbHNlO1xuICAgICAgICBzaW0ubG9hZExldmVsKGlkeCwgdHJ1ZSk7XG4gICAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChpZC5zdGFydHNXaXRoKCdzcGF3bl8nKSkge1xuICAgICAgY29uc3QgZWwgPSBpZC5yZXBsYWNlKCdzcGF3bl8nLCAnJykgYXMgRWxlbWVudFN5bWJvbDtcbiAgICAgIGNvbnN0IG94ID0gc2ltLm9wZXJhdG9yLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MDtcbiAgICAgIGNvbnN0IG95ID0gc2ltLm9wZXJhdG9yLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MDtcbiAgICAgIHNpbS5zcGF3bkF0b20oZWwsIE1hdGgubWF4KDkwLCBNYXRoLm1pbihzaW0ubGV2ZWwud29ybGRXaWR0aCAtIDkwLCBveCkpLCBNYXRoLm1heCgxMjAsIE1hdGgubWluKHNpbS5sZXZlbC53b3JsZEhlaWdodCAtIDEyMCwgb3kpKSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9O1xuXG4gIC8vIFBvaW50ZXIgJiBUb3VjaCBpbnB1dFxuICBsZXQgaXNTdGVlcmluZ0dsaWRlID0gZmFsc2U7XG4gIGxldCBwb2ludGVyRG93blggPSAwO1xuICBsZXQgcG9pbnRlckRvd25ZID0gMDtcblxuICBjb25zdCBnZXRDYW52YXNDb29yZHMgPSAoZTogUG9pbnRlckV2ZW50IHwgTW91c2VFdmVudCkgPT4ge1xuICAgIGNvbnN0IHJlY3QgPSBjYW52YXNFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc3g6IGUuY2xpZW50WCAtIHJlY3QubGVmdCxcbiAgICAgIHN5OiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICB9O1xuICB9O1xuXG4gIGNhbnZhc0VsLmFkZEV2ZW50TGlzdGVuZXIoJ2NvbnRleHRtZW51JywgKGUpID0+IGUucHJldmVudERlZmF1bHQoKSk7XG5cbiAgY2FudmFzRWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGlmIChlLnBvaW50ZXJUeXBlID09PSAndG91Y2gnKSB7XG4gICAgICByZW5kZXJlci5pc0NvYXJzZVBvaW50ZXIgPSB0cnVlO1xuICAgIH1cbiAgICBjb25zdCB7IHN4LCBzeSB9ID0gZ2V0Q2FudmFzQ29vcmRzKGUpO1xuICAgIHBvaW50ZXJEb3duWCA9IHN4O1xuICAgIHBvaW50ZXJEb3duWSA9IHN5O1xuXG4gICAgY29uc3QgaGl0QnRuID0gcmVuZGVyZXIuaGl0VGVzdEJ1dHRvbihzeCwgc3kpO1xuICAgIGlmIChoaXRCdG4pIHtcbiAgICAgIGhhbmRsZUJ1dHRvbkFjdGlvbihoaXRCdG4uaWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBBbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIHNjcmVlbiB0byBzdGFydCBpZiBvdXRzaWRlIFNhbmRib3ggYnV0dG9uXG4gICAgICBzaW0uc3RhcnRHYW1lKDApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAocmVuZGVyZXIuc2hvd0xldmVsTWVudSB8fCBzaW0uc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB3b3JsZCA9IHNpbS5zY3JlZW5Ub1dvcmxkKHN4LCBzeSk7XG4gICAgc2ltLnBvaW50ZXJXb3JsZFggPSB3b3JsZC54O1xuICAgIHNpbS5wb2ludGVyV29ybGRZID0gd29ybGQueTtcblxuICAgIC8vIFJpZ2h0LWNsaWNrIGJyZWFrcyBib25kIGRpcmVjdGx5XG4gICAgaWYgKGUuYnV0dG9uID09PSAyKSB7XG4gICAgICBjb25zdCBib25kID0gc2ltLmZpbmRCb25kQXQod29ybGQueCwgd29ybGQueSwgMjgpO1xuICAgICAgaWYgKGJvbmQpIHtcbiAgICAgICAgc2ltLnJlbW92ZUJvbmRCeUlkKGJvbmQuaWQpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIERhbXBlbmVyIHBsYWNlbWVudCBtb2RlXG4gICAgaWYgKHNpbS5hY3RpdmVUb29sID09PSAnZGFtcGVuZXInKSB7XG4gICAgICBzaW0ucGxhY2VEYW1wZW5lcih3b3JsZC54LCB3b3JsZC55KTtcbiAgICAgIHNpbS5hY3RpdmVUb29sID0gJ3RldGhlcic7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQnJlYWsgbW9kZTogY2xpY2svdGFwIGEgYm9uZCB0byByZW1vdmUgb25lIGJvbmQgb3JkZXJcbiAgICBpZiAoc2ltLmFjdGl2ZVRvb2wgPT09ICdicmVhaycpIHtcbiAgICAgIGNvbnN0IGJvbmQgPSBzaW0uZmluZEJvbmRBdCh3b3JsZC54LCB3b3JsZC55LCAzMCk7XG4gICAgICBpZiAoYm9uZCkge1xuICAgICAgICBzaW0ucmVtb3ZlQm9uZEJ5SWQoYm9uZC5pZCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVGV0aGVyIG1vZGU6IHN0YXJ0IGRyYWdnaW5nIGZyb20gYW4gYXRvbSwgb3IgZ2xpZGUgb3BlcmF0b3IgdG93YXJkIGVtcHR5IHNwYWNlXG4gICAgY29uc3QgYXRvbSA9IHNpbS5maW5kQXRvbUF0KHdvcmxkLngsIHdvcmxkLnksIDE4KTtcbiAgICBpZiAoYXRvbSkge1xuICAgICAgc2ltLmRyYWdBdG9tSWQgPSBhdG9tLmlkO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY2FudmFzRWwuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBpc1N0ZWVyaW5nR2xpZGUgPSB0cnVlO1xuICAgICAgc2ltLm9wZXJhdG9yLnRhcmdldFggPSB3b3JsZC54O1xuICAgICAgc2ltLm9wZXJhdG9yLnRhcmdldFkgPSB3b3JsZC55O1xuICAgIH1cbiAgfSk7XG5cbiAgY2FudmFzRWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgIGNvbnN0IHsgc3gsIHN5IH0gPSBnZXRDYW52YXNDb29yZHMoZSk7XG4gICAgY29uc3QgYnRuID0gcmVuZGVyZXIuaGl0VGVzdEJ1dHRvbihzeCwgc3kpO1xuICAgIHJlbmRlcmVyLmhvdmVyQnV0dG9uSWQgPSBidG4gPyBidG4uaWQgOiBudWxsO1xuICAgIGNhbnZhc0VsLnN0eWxlLmN1cnNvciA9IGJ0biA/ICdwb2ludGVyJyA6IHNpbS5hY3RpdmVUb29sID09PSAnYnJlYWsnID8gJ25vdC1hbGxvd2VkJyA6ICdjcm9zc2hhaXInO1xuXG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCByZW5kZXJlci5zaG93TGV2ZWxNZW51KSByZXR1cm47XG5cbiAgICBjb25zdCB3b3JsZCA9IHNpbS5zY3JlZW5Ub1dvcmxkKHN4LCBzeSk7XG4gICAgc2ltLnBvaW50ZXJXb3JsZFggPSB3b3JsZC54O1xuICAgIHNpbS5wb2ludGVyV29ybGRZID0gd29ybGQueTtcblxuICAgIGNvbnN0IGhvdmVyZWRBdG9tID0gc2ltLmZpbmRBdG9tQXQod29ybGQueCwgd29ybGQueSwgMTgpO1xuICAgIHNpbS5ob3ZlckF0b21JZCA9IGhvdmVyZWRBdG9tID8gaG92ZXJlZEF0b20uaWQgOiBudWxsO1xuICAgIGNvbnN0IGhvdmVyZWRCb25kID0gaG92ZXJlZEF0b20gPyBudWxsIDogc2ltLmZpbmRCb25kQXQod29ybGQueCwgd29ybGQueSwgMjQpO1xuICAgIHNpbS5ob3ZlckJvbmRJZCA9IGhvdmVyZWRCb25kID8gaG92ZXJlZEJvbmQuaWQgOiBudWxsO1xuXG4gICAgaWYgKGlzU3RlZXJpbmdHbGlkZSkge1xuICAgICAgc2ltLm9wZXJhdG9yLnRhcmdldFggPSB3b3JsZC54O1xuICAgICAgc2ltLm9wZXJhdG9yLnRhcmdldFkgPSB3b3JsZC55O1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgZW5kUG9pbnRlciA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICBjb25zdCB7IHN4LCBzeSB9ID0gZ2V0Q2FudmFzQ29vcmRzKGUpO1xuICAgIGNvbnN0IHdvcmxkID0gc2ltLnNjcmVlblRvV29ybGQoc3gsIHN5KTtcbiAgICBpZiAoc2ltLmRyYWdBdG9tSWQgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IHRhcmdldEF0b20gPSBzaW0uZmluZEF0b21BdCh3b3JsZC54LCB3b3JsZC55LCAyMik7XG4gICAgICBpZiAodGFyZ2V0QXRvbSAmJiB0YXJnZXRBdG9tLmlkICE9PSBzaW0uZHJhZ0F0b21JZCkge1xuICAgICAgICBzaW0uZm9ybUJvbmQoc2ltLmRyYWdBdG9tSWQsIHRhcmdldEF0b20uaWQpO1xuICAgICAgfSBlbHNlIGlmIChNYXRoLmh5cG90KHN4IC0gcG9pbnRlckRvd25YLCBzeSAtIHBvaW50ZXJEb3duWSkgPCAxMikge1xuICAgICAgICAvLyBTaW1wbGUgY2xpY2sgb24gYW4gYXRvbSBnbGlkZXMgb3BlcmF0b3IgbmVhciBpdFxuICAgICAgICBzaW0ub3BlcmF0b3IudGFyZ2V0WCA9IHdvcmxkLng7XG4gICAgICAgIHNpbS5vcGVyYXRvci50YXJnZXRZID0gd29ybGQueTtcbiAgICAgIH1cbiAgICAgIHNpbS5kcmFnQXRvbUlkID0gbnVsbDtcbiAgICB9XG4gICAgaXNTdGVlcmluZ0dsaWRlID0gZmFsc2U7XG4gIH07XG5cbiAgY2FudmFzRWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kUG9pbnRlcik7XG4gIGNhbnZhc0VsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmRQb2ludGVyKTtcblxuICAvLyBLZXlib2FyZCBjb250cm9sc1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgY29kZSA9IGUuY29kZTtcblxuICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChjb2RlID09PSAnU3BhY2UnIHx8IGNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0uc3RhcnRHYW1lKDApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ2xldmVsX2NvbXBsZXRlJyAmJiAoY29kZSA9PT0gJ1NwYWNlJyB8fCBjb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29uc3QgbmV4dElkeCA9IHNpbS5sZXZlbEluZGV4IDwgTEVWRUxTLmxlbmd0aCAtIDEgPyBzaW0ubGV2ZWxJbmRleCArIDEgOiAwO1xuICAgICAgc2ltLmxvYWRMZXZlbChuZXh0SWR4LCB0cnVlKTtcbiAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGNvZGUgPT09ICdLZXlXJyB8fCBjb2RlID09PSAnQXJyb3dVcCcpIHtcbiAgICAgIHNpbS5rZXlzLnVwID0gdHJ1ZTtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdLZXlTJyB8fCBjb2RlID09PSAnQXJyb3dEb3duJykge1xuICAgICAgc2ltLmtleXMuZG93biA9IHRydWU7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSBlbHNlIGlmIChjb2RlID09PSAnS2V5QScgfHwgY29kZSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgIHNpbS5rZXlzLmxlZnQgPSB0cnVlO1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ0tleUQnIHx8IGNvZGUgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgc2ltLmtleXMucmlnaHQgPSB0cnVlO1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ1NwYWNlJyB8fCBjb2RlID09PSAnS2V5RScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgc2ltLm9wZXJhdG9yRm9ybU5lYXJlc3RCb25kKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChjb2RlID09PSAnS2V5UScgfHwgY29kZSA9PT0gJ0JhY2tzcGFjZScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgc2ltLm9wZXJhdG9yQnJlYWtOZWFyZXN0Qm9uZCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ0tleUYnIHx8IGNvZGUgPT09ICdTaGlmdExlZnQnIHx8IGNvZGUgPT09ICdTaGlmdFJpZ2h0Jykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBzaW0ucGxhY2VEYW1wZW5lcigpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHNpbS5sb2FkTGV2ZWwoc2ltLmxldmVsSW5kZXgsIHRydWUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoY29kZSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIHJlbmRlcmVyLnNob3dMZXZlbE1lbnUgPSBmYWxzZTtcbiAgICAgIHNpbS5hY3RpdmVUb29sID0gJ3RldGhlcic7XG4gICAgfVxuICB9KTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCAoZSkgPT4ge1xuICAgIGNvbnN0IGNvZGUgPSBlLmNvZGU7XG4gICAgaWYgKGNvZGUgPT09ICdLZXlXJyB8fCBjb2RlID09PSAnQXJyb3dVcCcpIHNpbS5rZXlzLnVwID0gZmFsc2U7XG4gICAgZWxzZSBpZiAoY29kZSA9PT0gJ0tleVMnIHx8IGNvZGUgPT09ICdBcnJvd0Rvd24nKSBzaW0ua2V5cy5kb3duID0gZmFsc2U7XG4gICAgZWxzZSBpZiAoY29kZSA9PT0gJ0tleUEnIHx8IGNvZGUgPT09ICdBcnJvd0xlZnQnKSBzaW0ua2V5cy5sZWZ0ID0gZmFsc2U7XG4gICAgZWxzZSBpZiAoY29kZSA9PT0gJ0tleUQnIHx8IGNvZGUgPT09ICdBcnJvd1JpZ2h0Jykgc2ltLmtleXMucmlnaHQgPSBmYWxzZTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3Qgc3luY1N0YXRlSGFuZGxlID0gKCkgPT4gKHtcbiAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgc2NvcmU6IHNpbS5zY29yZSxcbiAgICBsaXZlczogc2ltLmxpdmVzLFxuICAgIGxldmVsSW5kZXg6IHNpbS5sZXZlbEluZGV4LFxuICAgIGxldmVsVGl0bGU6IHNpbS5sZXZlbC50aXRsZSxcbiAgICBzdGFiaWxpemVkQ291bnQ6IHNpbS50YXJnZXRzLmZpbHRlcigodCkgPT4gdC5zYXRpc2ZpZWQpLmxlbmd0aCxcbiAgICB0b3RhbFRhcmdldHM6IHNpbS50YXJnZXRzLmxlbmd0aCxcbiAgICBib25kQ291bnQ6IHNpbS5ib25kcy5sZW5ndGgsXG4gICAgZGFtcGVuZXJDaGFyZ2VzOiBzaW0uZGFtcGVuZXJDaGFyZ2VzLFxuICAgIGRhbXBlbmVyc1BsYWNlZDogc2ltLmRhbXBlbmVycy5sZW5ndGgsXG4gICAgcGxheWVyOiB7XG4gICAgICB4OiBNYXRoLnJvdW5kKHNpbS5vcGVyYXRvci54KSxcbiAgICAgIHk6IE1hdGgucm91bmQoc2ltLm9wZXJhdG9yLnkpLFxuICAgIH0sXG4gIH0pO1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzeW5jU3RhdGVIYW5kbGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHJlbmRlcmVyLnJlbmRlcihjdHgsIHNpbSwgY3NzV2lkdGgsIGNzc0hlaWdodCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRMZXZlbChpbmRleDogbnVtYmVyKSB7XG4gICAgICBzaW0ubG9hZExldmVsKGluZGV4LCB0cnVlKTtcbiAgICAgIHNpbS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICByZW5kZXJlci5zaG93TGV2ZWxNZW51ID0gZmFsc2U7XG4gICAgICByZW5kZXJlci5yZW5kZXIoY3R4LCBzaW0sIGNzc1dpZHRoLCBjc3NIZWlnaHQpO1xuICAgIH0sXG4gICAgZm9ybUJvbmQoYXRvbUlkQTogbnVtYmVyLCBhdG9tSWRCOiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBzaW0uZm9ybUJvbmQoYXRvbUlkQSwgYXRvbUlkQik7XG4gICAgfSxcbiAgICByZW1vdmVCb25kKGF0b21JZEE6IG51bWJlciwgYXRvbUlkQjogbnVtYmVyKSB7XG4gICAgICByZXR1cm4gc2ltLnJlbW92ZUJvbmQoYXRvbUlkQSwgYXRvbUlkQik7XG4gICAgfSxcbiAgICBwbGFjZURhbXBlbmVyKHg/OiBudW1iZXIsIHk/OiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBzaW0ucGxhY2VEYW1wZW5lcih4LCB5KTtcbiAgICB9LFxuICB9O1xuXG4gIC8vIE1haW4gYW5pbWF0aW9uIGxvb3BcbiAgbGV0IGxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBjb25zdCBsb29wID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAodHMgLSBsYXN0VHMpIC8gMTAwMCkpO1xuICAgIGxhc3RUcyA9IHRzO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgZ3AgPSBnYW1lcGFkUG9sbGVyLnBvbGwoKTtcbiAgICBzaW0uZ2FtZXBhZE1vdmVYID0gZ3AubW92ZVg7XG4gICAgc2ltLmdhbWVwYWRNb3ZlWSA9IGdwLm1vdmVZO1xuICAgIGlmIChzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmIChncC5ib25kUHJlc3NlZCkgc2ltLm9wZXJhdG9yRm9ybU5lYXJlc3RCb25kKCk7XG4gICAgICBpZiAoZ3AuYnJlYWtQcmVzc2VkKSBzaW0ub3BlcmF0b3JCcmVha05lYXJlc3RCb25kKCk7XG4gICAgICBpZiAoZ3AuZGFtcGVuZXJQcmVzc2VkKSBzaW0ucGxhY2VEYW1wZW5lcigpO1xuICAgIH1cblxuICAgIHNpbS5zdGVwKGR0KTtcbiAgICByZW5kZXJlci5yZW5kZXIoY3R4LCBzaW0sIGNzc1dpZHRoLCBjc3NIZWlnaHQpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiAgfTtcblxuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgZm9udHMgc28gY2FudmFzIHRleHQgcmVuZGVycyB3aXRoIENoYWtyYVBldGNoICYgU3BhY2VNb25vIGNsZWFubHlcbiAgY29uc3Qgc3RhcnRMb29wID0gKCkgPT4ge1xuICAgIGxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJlbmRlcmVyLnJlbmRlcihjdHgsIHNpbSwgY3NzV2lkdGgsIGNzc0hlaWdodCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xuICB9O1xuXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDQwMCkpLFxuICAgIF0pLnRoZW4oc3RhcnRMb29wKTtcbiAgfSBlbHNlIHtcbiAgICBzdGFydExvb3AoKTtcbiAgfVxufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCBib290c3RyYXApO1xufSBlbHNlIHtcbiAgYm9vdHN0cmFwKCk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQUFPLE1BQU0sV0FBTixNQUFlO0FBQUEsSUFDWixNQUEyQjtBQUFBLElBQzNCLFFBQWlDO0FBQUEsSUFDakMsV0FBVztBQUFBLElBQ1osUUFBUTtBQUFBLElBQ1Asa0JBQWtCO0FBQUEsSUFFMUIsU0FBZTtBQUNiLFVBQUksS0FBSyxVQUFVO0FBQ2pCLFlBQUksS0FBSyxPQUFPLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDOUMsZUFBSyxLQUFLLElBQUksT0FBTyxFQUFFLE1BQU0sTUFBTTtBQUFBLFVBQUMsQ0FBQztBQUFBLFFBQ3ZDO0FBQ0EsWUFBSSxDQUFDLEtBQUssU0FBUyxLQUFLLFNBQVMsS0FBSyxNQUFNLFFBQVE7QUFDbEQsZUFBSyxLQUFLLE1BQU0sS0FBSyxFQUFFLE1BQU0sTUFBTTtBQUFBLFVBQUMsQ0FBQztBQUFBLFFBQ3ZDO0FBQ0E7QUFBQSxNQUNGO0FBRUEsV0FBSyxXQUFXO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFdBQVcsT0FBTyxnQkFBaUIsT0FBa0U7QUFDM0csWUFBSSxVQUFVO0FBQ1osZUFBSyxNQUFNLElBQUksU0FBUztBQUN4QixjQUFJLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDbEMsaUJBQUssS0FBSyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxZQUFDLENBQUM7QUFBQSxVQUN2QztBQUFBLFFBQ0Y7QUFBQSxNQUNGLFFBQVE7QUFDTixhQUFLLE1BQU07QUFBQSxNQUNiO0FBRUEsVUFBSTtBQUNGLGNBQU0sUUFBUSxJQUFJLE1BQU0sOEJBQThCO0FBQ3RELGNBQU0sT0FBTztBQUNiLGNBQU0sU0FBUyxLQUFLLFFBQVEsSUFBSTtBQUNoQyxhQUFLLFFBQVE7QUFDYixZQUFJLENBQUMsS0FBSyxPQUFPO0FBQ2YsZUFBSyxNQUFNLEtBQUssRUFBRSxNQUFNLE1BQU07QUFBQSxVQUFDLENBQUM7QUFBQSxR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
