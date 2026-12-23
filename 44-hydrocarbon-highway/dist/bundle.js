(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-UvejNV/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-UvejNV/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var STORAGE_KEY = "hydrocarbon_highway_save_v1";
  var memStore = /* @__PURE__ */ new Map();
  var DEFAULT_PROGRESS = {
    bestScore: 0,
    highestOrder: 1,
    clampLevel: 0,
    muted: false
  };
  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    memStore.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }
  async function loadProgress() {
    try {
      const pfStorage = window.pillowfort?.storage;
      let raw = null;
      if (pfStorage) {
        raw = await Promise.race([
          pfStorage.getItem(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 350))
        ]);
      } else {
        raw = safeLocalGet(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_PROGRESS };
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        highestOrder: typeof parsed.highestOrder === "number" ? parsed.highestOrder : 1,
        clampLevel: typeof parsed.clampLevel === "number" ? parsed.clampLevel : 0,
        muted: typeof parsed.muted === "boolean" ? parsed.muted : false
      };
    } catch {
      return { ...DEFAULT_PROGRESS };
    }
  }
  function saveProgress(progress) {
    const serialized = JSON.stringify(progress);
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      pfStorage.setItem(STORAGE_KEY, serialized).catch(() => {
        safeLocalSet(STORAGE_KEY, serialized);
      });
    } else {
      safeLocalSet(STORAGE_KEY, serialized);
    }
  }

  // src/audio.ts
  var LabAudioManager = class {
    ctx = null;
    bgmEl = null;
    muted = false;
    unlocked = false;
    bgmStarted = false;
    setMuted(m) {
      this.muted = m;
      if (this.bgmEl) {
        this.bgmEl.muted = m;
      }
    }
    isMuted() {
      return this.muted;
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
      this.startBgm();
    }
    startBgm() {
      if (this.bgmStarted) return;
      this.bgmStarted = true;
      try {
        const el = new Audio("assets/audio/bgm_lab.mp3");
        el.loop = true;
        el.volume = 0.28;
        el.muted = this.muted;
        el.play().catch(() => {
          this.bgmStarted = false;
        });
        this.bgmEl = el;
      } catch {
        this.bgmStarted = false;
      }
    }
    ready() {
      if (this.muted || !this.unlocked) return null;
      if (!this.ctx) this.unlock();
      if (!this.ctx || this.ctx.state !== "running") return null;
      return this.ctx;
    }
    // Rhythmic mechanical snap click when placing a carbon atom
    playSnapClick(clampLevel = 0) {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const baseFreq = 520 + clampLevel * 75;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
      const tick = ctx.createOscillator();
      const tGain = ctx.createGain();
      tick.type = "sine";
      tick.frequency.setValueAtTime(1450 + clampLevel * 120, now + 0.018);
      tGain.gain.setValueAtTime(0.11, now + 0.018);
      tGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.048);
      tick.connect(tGain);
      tGain.connect(ctx.destination);
      tick.start(now + 0.018);
      tick.stop(now + 0.052);
    }
    // Crisp ratchet/spark click when cycling single -> double -> triple bond
    playBondCycle(order) {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [440, 587.33, 783.99];
      const freq = notes[(order - 1) % 3];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.07);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.085);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }
    // Tiny combustion puff / fizzle when attempting an unstable >4-bond arrangement
    playCombustionPuff() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const sampleCount = Math.floor(ctx.sampleRate * 0.22);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const env = Math.pow(1 - i / sampleCount, 1.8);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(680, now);
      filter.frequency.exponentialRampToValueAtTime(190, now + 0.2);
      filter.Q.value = 1.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      const thump = ctx.createOscillator();
      const tGain = ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(150, now);
      thump.frequency.exponentialRampToValueAtTime(52, now + 0.12);
      tGain.gain.setValueAtTime(0.22, now);
      tGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      thump.connect(tGain);
      tGain.connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.14);
    }
    // Hissing pressurized steam valve + bright chemical cascade chime when stamping APPROVED
    playApprovedStamp() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = "triangle";
      thud.frequency.setValueAtTime(185, now);
      thud.frequency.exponentialRampToValueAtTime(55, now + 0.11);
      thudGain.gain.setValueAtTime(0.3, now);
      thudGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      thud.start(now);
      thud.stop(now + 0.13);
      const hissLen = Math.floor(ctx.sampleRate * 0.55);
      const buffer = ctx.createBuffer(1, hissLen, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < hissLen; i++) {
        const t = i / hissLen;
        const env = Math.sin(Math.min(1, t * 5) * (Math.PI / 2)) * Math.pow(1 - t, 1.4);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const hiss = ctx.createBufferSource();
      hiss.buffer = buffer;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(2400, now + 0.05);
      hp.frequency.exponentialRampToValueAtTime(4200, now + 0.52);
      const hissGain = ctx.createGain();
      hissGain.gain.setValueAtTime(0.18, now + 0.05);
      hissGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.6);
      hiss.connect(hp);
      hp.connect(hissGain);
      hissGain.connect(ctx.destination);
      hiss.start(now + 0.05);
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, idx) => {
        const start = now + 0.08 + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.16, start);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.35);
      });
    }
    playErase() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(170, now + 0.065);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    }
    playUpgrade() {
      const ctx = this.ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [587.33, 880, 1174.66];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.06;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.15, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
  };
  var labAudio = new LabAudioManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("lab_workbench", "assets/backgrounds/lab_workbench.png");
      this.load.image("carbon_c12", "assets/sprites/carbon_c12.png");
      this.load.image("carbon_c13", "assets/sprites/carbon_c13.png");
      this.load.image("hydrogen_cap", "assets/sprites/hydrogen_cap.png");
      this.load.image("precision_clamp", "assets/sprites/precision_clamp.png");
    }
    create() {
      if (!this.textures.exists("spark_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(3462041, 1);
        g.fillCircle(8, 8, 7);
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 3);
        g.generateTexture("spark_dot", 16, 16);
        g.destroy();
      }
      if (!this.textures.exists("puff_cloud")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 0.9);
        g.fillCircle(16, 16, 14);
        g.generateTexture("puff_cloud", 32, 32);
        g.destroy();
      }
      loadProgress().then((saved) => {
        this.registry.set("savedProgress", saved);
        labAudio.setMuted(saved.muted);
      });
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/chemistry.ts
  var ROOT_NAMES = {
    1: "meth",
    2: "eth",
    3: "prop",
    4: "but",
    5: "pent",
    6: "hex",
    7: "hept",
    8: "oct",
    9: "non",
    10: "dec",
    11: "undec",
    12: "dodec"
  };
  var MULTIPLIERS = {
    1: "",
    2: "di",
    3: "tri",
    4: "tetra",
    5: "penta",
    6: "hexa"
  };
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
    return String(n).split("").map((ch) => SUBSCRIPTS[ch] ?? ch).join("");
  }
  var COMMON_ALIASES = {
    "2-methylpropane": "Isobutane",
    "2-methylbutane": "Isopentane",
    "2,2-dimethylpropane": "Neopentane",
    "2-methylpropene": "Isobutene",
    "ethene": "Ethylene",
    "ethyne": "Acetylene"
  };
  var KNOWN_PROPERTIES = {
    "methane": { bp: -161.5, ron: 120 },
    "ethane": { bp: -88.6, ron: 115 },
    "propane": { bp: -42.1, ron: 112 },
    "butane": { bp: -0.5, ron: 94 },
    "2-methylpropane": { bp: -11.7, ron: 102 },
    "pentane": { bp: 36.1, ron: 62 },
    "2-methylbutane": { bp: 27.8, ron: 92 },
    "2,2-dimethylpropane": { bp: 9.5, ron: 85 },
    "hexane": { bp: 68.7, ron: 25 },
    "2-methylpentane": { bp: 60.3, ron: 73 },
    "3-methylpentane": { bp: 63.3, ron: 75 },
    "2,2-dimethylbutane": { bp: 49.7, ron: 92 },
    "2,3-dimethylbutane": { bp: 58, ron: 103 },
    "heptane": { bp: 98.4, ron: 0 },
    "octane": { bp: 125.6, ron: -18 },
    "ethene": { bp: -103.7, ron: 100 },
    "propene": { bp: -47.6, ron: 102 },
    "1-butene": { bp: -6.3, ron: 97 },
    "2-butene": { bp: 3.7, ron: 100 },
    "2-methylpropene": { bp: -6.9, ron: 105 },
    "1-pentene": { bp: 30, ron: 91 },
    "2-pentene": { bp: 36.9, ron: 98 },
    "1,3-butadiene": { bp: -4.4, ron: 104 },
    "ethyne": { bp: -84, ron: 95 },
    "propyne": { bp: -23.2, ron: 96 },
    "1-butyne": { bp: 8.1, ron: 95 },
    "2-butyne": { bp: 27, ron: 99 },
    "1-pentyne": { bp: 40.2, ron: 89 },
    "2-pentyne": { bp: 56.1, ron: 94 },
    "cyclobutane": { bp: 12.5, ron: 98 },
    "cyclobutene": { bp: 2, ron: 101 },
    "cyclopentane": { bp: 49.3, ron: 101 },
    "cyclohexane": { bp: 80.7, ron: 83 },
    "cyclohexene": { bp: 83, ron: 84 },
    "methylcyclobutane": { bp: 36.3, ron: 96 }
  };
  function buildAdj(nodes, bonds) {
    const adj = /* @__PURE__ */ new Map();
    for (const n of nodes) adj.set(n.id, []);
    for (const b of bonds) {
      if (adj.has(b.a) && adj.has(b.b)) {
        adj.get(b.a).push({ to: b.b, order: b.order });
        adj.get(b.b).push({ to: b.a, order: b.order });
      }
    }
    return adj;
  }
  function getCarbonBondOrderSum(nodeId, bonds) {
    let sum = 0;
    for (const b of bonds) {
      if (b.a === nodeId || b.b === nodeId) sum += b.order;
    }
    return sum;
  }
  function isConnected(nodes, adj) {
    if (nodes.length <= 1) return true;
    const visited = /* @__PURE__ */ new Set();
    const queue = [nodes[0].id];
    visited.add(nodes[0].id);
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const edge of adj.get(cur) ?? []) {
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          queue.push(edge.to);
        }
      }
    }
    return visited.size === nodes.length;
  }
  function findPrimaryCycle(nodes, adj) {
    const parent = /* @__PURE__ */ new Map();
    const state = /* @__PURE__ */ new Map();
    let bestCycle = null;
    const dfs = (u, p, stack) => {
      state.set(u, 1);
      parent.set(u, p);
      stack.push(u);
      for (const edge of adj.get(u) ?? []) {
        if (edge.to === p) continue;
        if (state.get(edge.to) === 1) {
          const idx = stack.indexOf(edge.to);
          if (idx >= 0) {
            const cycle = stack.slice(idx);
            if (!bestCycle || cycle.length > bestCycle.length) {
              bestCycle = cycle;
            }
          }
        } else if (!state.get(edge.to)) {
          dfs(edge.to, u, stack);
        }
      }
      stack.pop();
      state.set(u, 2);
    };
    for (const n of nodes) {
      if (!state.get(n.id)) {
        dfs(n.id, null, []);
      }
    }
    return bestCycle;
  }
  function getEdgeOrder(adj, a, b) {
    const list = adj.get(a);
    if (!list) return 0;
    for (const e of list) {
      if (e.to === b) return e.order;
    }
    return 0;
  }
  function compareLex(a, b) {
    const len = Math.min(a.length, b.length);
    for (let i = 0; i < len; i++) {
      if (a[i] !== b[i]) return a[i] - b[i];
    }
    return a.length - b.length;
  }
  function rootName(n) {
    return ROOT_NAMES[n] ?? `C${n}-`;
  }
  function substituentName(size) {
    if (size === 1) return "methyl";
    if (size === 2) return "ethyl";
    if (size === 3) return "propyl";
    if (size === 4) return "butyl";
    return `${rootName(size)}yl`;
  }
  function formatSubstituents(subs) {
    if (subs.length === 0) return "";
    const grouped = /* @__PURE__ */ new Map();
    for (const s of subs) {
      if (!grouped.has(s.name)) grouped.set(s.name, []);
      grouped.get(s.name).push(s.locant);
    }
    const names = Array.from(grouped.keys()).sort();
    const parts = [];
    for (const name of names) {
      const locs = grouped.get(name).sort((a, b) => a - b);
      const mult = MULTIPLIERS[locs.length] ?? `${locs.length}-`;
      parts.push(`${locs.join(",")}-${mult}${name}`);
    }
    return parts.join("-");
  }
  function countSubtreeSize(start, blocked, adj) {
    const visited = new Set(blocked);
    const queue = [start];
    visited.add(start);
    let count = 0;
    while (queue.length > 0) {
      const cur = queue.shift();
      count++;
      for (const e of adj.get(cur) ?? []) {
        if (!visited.has(e.to)) {
          visited.add(e.to);
          queue.push(e.to);
        }
      }
    }
    return count;
  }
  function nameAcyclic(nodes, adj) {
    if (nodes.length === 1) {
      return { name: "methane", longestChain: 1, family: "Alkane" };
    }
    const paths = [];
    const dfsPath = (cur, path, visited) => {
      let extended = false;
      for (const e of adj.get(cur) ?? []) {
        if (!visited.has(e.to)) {
          extended = true;
          visited.add(e.to);
          path.push(e.to);
          dfsPath(e.to, path, visited);
          path.pop();
          visited.delete(e.to);
        }
      }
      if (!extended && path.length >= 2) {
        paths.push([...path]);
      }
    };
    for (const n of nodes) {
      if ((adj.get(n.id)?.length ?? 0) <= 1) {
        const visited = /* @__PURE__ */ new Set([n.id]);
        dfsPath(n.id, [n.id], visited);
      }
    }
    const evalChain = (path) => {
      const inChain = new Set(path);
      const doubleLocs = [];
      const tripleLocs = [];
      for (let i = 0; i < path.length - 1; i++) {
        const order = getEdgeOrder(adj, path[i], path[i + 1]);
        if (order === 2) doubleLocs.push(i + 1);
        else if (order === 3) tripleLocs.push(i + 1);
      }
      const allMultiLocs = [...doubleLocs, ...tripleLocs].sort((a, b) => a - b);
      const subs = [];
      for (let i = 0; i < path.length; i++) {
        const u = path[i];
        for (const e of adj.get(u) ?? []) {
          if (!inChain.has(e.to)) {
            const size = countSubtreeSize(e.to, inChain, adj);
            subs.push({ locant: i + 1, name: substituentName(size) });
          }
        }
      }
      const subLocs = subs.map((s) => s.locant).sort((a, b) => a - b);
      return {
        path,
        multiCount: allMultiLocs.length,
        length: path.length,
        doubleLocs,
        tripleLocs,
        allMultiLocs,
        subs,
        subLocs
      };
    };
    let best = null;
    for (const p of paths) {
      const cand = evalChain(p);
      if (!best) {
        best = cand;
        continue;
      }
      if (cand.multiCount !== best.multiCount) {
        if (cand.multiCount > best.multiCount) best = cand;
        continue;
      }
      if (cand.length !== best.length) {
        if (cand.length > best.length) best = cand;
        continue;
      }
      if (cand.subs.length !== best.subs.length) {
        if (cand.subs.length > best.subs.length) best = cand;
        continue;
      }
      const cmpMulti = compareLex(cand.allMultiLocs, best.allMultiLocs);
      if (cmpMulti !== 0) {
        if (cmpMulti < 0) best = cand;
        continue;
      }
      const cmpSub = compareLex(cand.subLocs, best.subLocs);
      if (cmpSub < 0) {
        best = cand;
      }
    }
    if (!best) {
      return { name: `${rootName(nodes.length)}ane`, longestChain: nodes.length, family: "Alkane" };
    }
    const root = rootName(best.length);
    const subPrefix = formatSubstituents(best.subs);
    let suffix = "ane";
    let family = "Alkane";
    if (best.doubleLocs.length > 0 && best.tripleLocs.length === 0) {
      family = best.doubleLocs.length > 1 ? "Polyene" : "Alkene";
      if (best.doubleLocs.length === 1) {
        if (best.length <= 3) {
          suffix = "ene";
        } else {
          const loc = best.doubleLocs[0];
          const base = `${loc}-${root}ene`;
          return {
            name: subPrefix ? `${subPrefix}-${base}` : base,
            longestChain: best.length,
            family
          };
        }
      } else {
        const mult = MULTIPLIERS[best.doubleLocs.length] ?? "";
        const locStr = best.doubleLocs.join(",");
        const base = `${locStr}-${root}a${mult}ene`;
        return {
          name: subPrefix ? `${subPrefix}-${base}` : base,
          longestChain: best.length,
          family
        };
      }
    } else if (best.tripleLocs.length > 0 && best.doubleLocs.length === 0) {
      family = "Alkyne";
      if (best.tripleLocs.length === 1) {
        if (best.length <= 3) {
          suffix = "yne";
        } else {
          const loc = best.tripleLocs[0];
          const base = `${loc}-${root}yne`;
          return {
            name: subPrefix ? `${subPrefix}-${base}` : base,
            longestChain: best.length,
            family
          };
        }
      } else {
        const mult = MULTIPLIERS[best.tripleLocs.length] ?? "";
        const locStr = best.tripleLocs.join(",");
        const base = `${locStr}-${root}a${mult}yne`;
        return {
          name: subPrefix ? `${subPrefix}-${base}` : base,
          longestChain: best.length,
          family
        };
      }
    } else if (best.doubleLocs.length > 0 && best.tripleLocs.length > 0) {
      family = "Polyene";
      const dStr = best.doubleLocs.join(",");
      const tStr = best.tripleLocs.join(",");
      const base = `${root}-${dStr}-en-${tStr}-yne`;
      return {
        name: subPrefix ? `${subPrefix}-${base}` : base,
        longestChain: best.length,
        family
      };
    }
    return {
      name: `${subPrefix}${root}${suffix}`,
      longestChain: best.length,
      family
    };
  }
  function nameCyclic(cycle, nodes, adj) {
    const ringSet = new Set(cycle);
    let doubleCount = 0;
    for (let i = 0; i < cycle.length; i++) {
      const next = cycle[(i + 1) % cycle.length];
      if (getEdgeOrder(adj, cycle[i], next) === 2) doubleCount++;
    }
    const root = `cyclo${rootName(cycle.length)}`;
    const suffix = doubleCount === 0 ? "ane" : doubleCount === 1 ? "ene" : `a${MULTIPLIERS[doubleCount] ?? ""}ene`;
    const family = doubleCount > 0 ? "Cycloalkene" : "Cycloalkane";
    const subs = [];
    for (let i = 0; i < cycle.length; i++) {
      const u = cycle[i];
      for (const e of adj.get(u) ?? []) {
        if (!ringSet.has(e.to)) {
          const size = countSubtreeSize(e.to, ringSet, adj);
          subs.push({ locant: i + 1, name: substituentName(size) });
        }
      }
    }
    if (subs.length === 0) {
      return { name: `${root}${suffix}`, family };
    }
    if (subs.length === 1 && doubleCount === 0) {
      return { name: `${subs[0].name}${root}${suffix}`, family };
    }
    const subPrefix = formatSubstituents(subs);
    return { name: `${subPrefix}${root}${suffix}`, family };
  }
  function computePhysicalProperties(iupacLower, carbonCount, branchCount, hasRing, doubleBondCount, tripleBondCount) {
    const known = KNOWN_PROPERTIES[iupacLower];
    if (known) return { ...known };
    const baseBp = -165 + Math.pow(carbonCount, 0.85) * 44;
    const bp = baseBp - branchCount * 7.5 + (hasRing ? 14 : 0) - doubleBondCount * 4.5 + tripleBondCount * 8;
    const baseRon = 135 - carbonCount * 16;
    const ron = Math.max(
      10,
      Math.min(
        120,
        Math.round(baseRon + branchCount * 21 + (hasRing ? 16 : 0) + doubleBondCount * 11 + tripleBondCount * 9)
      )
    );
    return { bp: Math.round(bp * 10) / 10, ron };
  }
  function capitalizeName(s) {
    const match = s.match(/[a-zA-Z]/);
    if (!match || match.index === void 0) return s;
    const i = match.index;
    return s.slice(0, i) + s[i].toUpperCase() + s.slice(i + 1);
  }
  function analyzeMolecule(nodes, bonds) {
    if (nodes.length === 0) {
      return {
        valid: false,
        connected: false,
        empty: true,
        carbonCount: 0,
        hydrogenCount: 0,
        formula: "\u2014",
        formulaPlain: "",
        iupacName: "Place Carbon Nodes",
        commonName: null,
        displayName: "EMPTY TRACK",
        family: "Empty",
        boilingPointC: 0,
        octaneRating: 0,
        hasRing: false,
        maxBondOrder: 0,
        doubleBondCount: 0,
        tripleBondCount: 0,
        branchCount: 0,
        longestChain: 0,
        c13Count: 0,
        statusNote: "Tap grid nodes to snap carbon atoms"
      };
    }
    const adj = buildAdj(nodes, bonds);
    const connected = isConnected(nodes, adj);
    let totalHydrogen = 0;
    let overbonded = false;
    let branchCount = 0;
    let c13Count = 0;
    for (const n of nodes) {
      if (n.isotope === "C13") c13Count++;
      const edges = adj.get(n.id) ?? [];
      const orderSum = edges.reduce((acc, e) => acc + e.order, 0);
      if (orderSum > 4) overbonded = true;
      totalHydrogen += Math.max(0, 4 - orderSum);
      if (edges.length >= 3) branchCount += edges.length - 2;
    }
    let doubleBondCount = 0;
    let tripleBondCount = 0;
    let maxBondOrder = 0;
    for (const b of bonds) {
      if (b.order > maxBondOrder) maxBondOrder = b.order;
      if (b.order === 2) doubleBondCount++;
      if (b.order === 3) tripleBondCount++;
    }
    const cCount = nodes.length;
    const formulaPlain = `C${cCount === 1 ? "" : cCount}H${totalHydrogen}`;
    const formula = `C${cCount === 1 ? "" : toSubscript(cCount)}H${toSubscript(totalHydrogen)}`;
    if (!connected) {
      return {
        valid: false,
        connected: false,
        empty: false,
        carbonCount: cCount,
        hydrogenCount: totalHydrogen,
        formula,
        formulaPlain,
        iupacName: "Disconnected Fragments",
        commonName: null,
        displayName: "DISCONNECTED FRAGMENTS",
        family: "Fragment",
        boilingPointC: 0,
        octaneRating: 0,
        hasRing: false,
        maxBondOrder,
        doubleBondCount,
        tripleBondCount,
        branchCount,
        longestChain: 0,
        c13Count,
        statusNote: "Connect all carbons into a single backbone"
      };
    }
    const cycle = findPrimaryCycle(nodes, adj);
    let iupacLower = "";
    let longestChain = cCount;
    let family = "Alkane";
    if (cycle && cycle.length >= 3) {
      const res = nameCyclic(cycle, nodes, adj);
      iupacLower = res.name;
      family = res.family;
      longestChain = cycle.length;
    } else {
      const res = nameAcyclic(nodes, adj);
      iupacLower = res.name;
      longestChain = res.longestChain;
      family = res.family;
    }
    const commonName = COMMON_ALIASES[iupacLower] ?? null;
    const iupacTitle = capitalizeName(iupacLower);
    const displayName = commonName ? `${iupacTitle} (${commonName})` : iupacTitle;
    const { bp, ron } = computePhysicalProperties(
      iupacLower,
      cCount,
      branchCount,
      Boolean(cycle),
      doubleBondCount,
      tripleBondCount
    );
    return {
      valid: !overbonded && connected,
      connected: true,
      empty: false,
      carbonCount: cCount,
      hydrogenCount: totalHydrogen,
      formula,
      formulaPlain,
      iupacName: iupacTitle,
      commonName,
      displayName,
      family,
      boilingPointC: bp,
      octaneRating: ron,
      hasRing: Boolean(cycle),
      maxBondOrder,
      doubleBondCount,
      tripleBondCount,
      branchCount,
      longestChain,
      c13Count,
      statusNote: `Valid ${family} \u2022 All carbons have 4 bonds`
    };
  }
  function checkOrderMatch(analysis, order) {
    if (!analysis.valid || analysis.empty || !analysis.connected) return false;
    if (order.targetNames && order.targetNames.length > 0) {
      const iupac = analysis.iupacName.toLowerCase();
      const common = analysis.commonName?.toLowerCase() ?? "";
      const matched = order.targetNames.some((t) => {
        const tl = t.toLowerCase();
        return iupac === tl || common === tl;
      });
      if (!matched) return false;
    }
    if (order.targetFormula && analysis.formulaPlain !== order.targetFormula) {
      return false;
    }
    if (order.minOctane !== void 0 && analysis.octaneRating < order.minOctane) {
      return false;
    }
    if (order.maxOctane !== void 0 && analysis.octaneRating > order.maxOctane) {
      return false;
    }
    if (order.minBoilingPointC !== void 0 && analysis.boilingPointC < order.minBoilingPointC) {
      return false;
    }
    if (order.maxBoilingPointC !== void 0 && analysis.boilingPointC > order.maxBoilingPointC) {
      return false;
    }
    if (order.requireRing && !analysis.hasRing) {
      return false;
    }
    if (order.minC13 !== void 0 && analysis.c13Count < order.minC13) {
      return false;
    }
    return true;
  }

  // src/gameStateBridge.ts
  var sharedGameState = {
    screen: "title",
    score: 0,
    credits: 0,
    lives: 3,
    orderIndex: 0,
    orderTitle: "Title Screen",
    clampLevel: 0,
    molecule: analyzeMolecule([], []),
    player: {
      tool: "build",
      selectedIsotope: "C12",
      carbonCount: 0,
      bondCount: 0
    }
  };
  function updateGlobalGameState(patch) {
    Object.assign(sharedGameState, patch);
    if (window.game) {
      window.game.state = sharedGameState;
    }
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    moleculeGfx;
    sparkGfx;
    titleGroup;
    startBtn;
    demoCarbons = [];
    demoBonds = [];
    demoHydrogens = [];
    elapsed = 0;
    _starting = false;
    onResizeBound;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this._starting = false;
      this.elapsed = 0;
    }
    create() {
      const { width, height } = this.scale;
      updateGlobalGameState({
        screen: "title",
        score: 0,
        credits: 0,
        orderIndex: 0,
        orderTitle: "Title Screen"
      });
      this.bg = this.add.image(width / 2, height / 2, "lab_workbench").setOrigin(0.5);
      this.moleculeGfx = this.add.graphics();
      this.sparkGfx = this.add.graphics();
      this.demoCarbons = [
        { rx: -1.5, ry: 0.35, isotope: "C12" },
        { rx: -0.5, ry: 0.35, isotope: "C12" },
        { rx: 0.5, ry: 0.35, isotope: "C13" },
        { rx: 1.5, ry: 0.35, isotope: "C12" },
        { rx: -0.5, ry: -0.65, isotope: "C12" }
      ];
      this.demoBonds = [
        [0, 1, 1],
        [1, 2, 1],
        [2, 3, 1],
        [1, 4, 1]
      ];
      this.demoHydrogens = [];
      for (const c of this.demoCarbons) {
        c.sprite = this.add.image(0, 0, c.isotope === "C13" ? "carbon_c13" : "carbon_c12").setDepth(4);
      }
      for (let i = 0; i < 12; i++) {
        this.demoHydrogens.push(this.add.image(0, 0, "hydrogen_cap").setDepth(3));
      }
      this.titleGroup = this.add.container(0, 0).setDepth(20);
      this.startBtn = this.add.container(0, 0).setDepth(25);
      this.buildTitleUI();
      this.layout(width, height);
      this.onResizeBound = () => {
        if (!this.scene.isActive("TitleScene")) return;
        this.layout(this.scale.width, this.scale.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.launchLab());
      this.input.keyboard?.on("keydown-SPACE", () => this.launchLab());
      if (window.game) {
        window.game.startGame = () => this.launchLab();
      }
    }
    buildTitleUI() {
      this.titleGroup.removeAll(true);
      this.startBtn.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 700;
      const plateW = Math.min(w - 40, compact ? 470 : 620);
      const plateH = compact ? 92 : 124;
      const plate = this.add.graphics();
      plate.fillStyle(16777215, 0.92);
      plate.fillRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 16);
      plate.lineStyle(3, 1013358, 0.85);
      plate.strokeRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 16);
      const badge = this.add.text(0, compact ? -30 : -40, "ORGANIC CHEMISTRY PUZZLE LAB", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "11px" : "13px",
        color: "#059669",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const title = this.add.text(0, compact ? 2 : 2, "HYDROCARBON HIGHWAY", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "28px" : "42px",
        color: "#0f172a",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const sub = this.add.text(0, compact ? 30 : 40, "Snap Carbon Backbones \u2022 Balance 4 Bonds \u2022 Fulfill Fuel Orders", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "12px" : "15px",
        color: "#475569",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.titleGroup.add([plate, badge, title, sub]);
      const btnW = compact ? 220 : 260;
      const btnH = compact ? 48 : 58;
      const btnBg = this.add.graphics();
      const drawBtn = (hovered) => {
        btnBg.clear();
        btnBg.fillStyle(hovered ? 292951 : 366185, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
        btnBg.lineStyle(2, 7268279, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      };
      drawBtn(false);
      const btnText = this.add.text(0, 0, "START SYNTHESIS", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "18px" : "22px",
        color: "#ffffff",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const hit = this.add.rectangle(0, 0, btnW, btnH, 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => drawBtn(true));
      hit.on("pointerout", () => drawBtn(false));
      hit.on("pointerdown", () => this.launchLab());
      this.startBtn.add([btnBg, btnText, hit]);
    }
    layout(w, h) {
      const scaleX = w / this.bg.width;
      const scaleY = h / this.bg.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.bg.setPosition(w / 2, h / 2).setScale(coverScale);
      const compact = h < 480 || w < 700;
      this.buildTitleUI();
      this.titleGroup.setPosition(w / 2, compact ? 64 : Math.max(92, h * 0.16));
      this.startBtn.setPosition(w / 2, h - (compact ? 48 : 74));
    }
    launchLab() {
      if (this._starting) return;
      this._starting = true;
      labAudio.unlock();
      labAudio.playSnapClick(2);
      this.scene.start("LabScene");
    }
    update(_time, delta) {
      this.elapsed += delta / 1e3;
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 700;
      const cx = w / 2;
      const cy = h * (compact ? 0.54 : 0.53) + Math.sin(this.elapsed * 1.8) * 5;
      const spacing = Math.min(w * 0.16, h * 0.22, compact ? 76 : 108);
      const carbonSize = spacing * 0.56;
      const hSize = spacing * 0.26;
      const hDist = spacing * 0.42;
      const positions = this.demoCarbons.map((c) => ({
        x: cx + c.rx * spacing,
        y: cy + c.ry * spacing
      }));
      this.moleculeGfx.clear();
      this.sparkGfx.clear();
      const hAngles = [
        [Math.PI, -Math.PI / 2, Math.PI / 2],
        // C0
        [Math.PI / 2],
        // C1 (branched)
        [-Math.PI / 2, Math.PI / 2],
        // C2
        [0, -Math.PI / 2, Math.PI / 2],
        // C3
        [-Math.PI / 2, Math.PI, 0]
        // C4 (methyl branch)
      ];
      let hIdx = 0;
      this.moleculeGfx.lineStyle(Math.max(2, spacing * 0.035), 9741240, 0.9);
      positions.forEach((p, ci) => {
        for (const ang of hAngles[ci]) {
          const hx = p.x + Math.cos(ang) * hDist;
          const hy = p.y + Math.sin(ang) * hDist;
          this.moleculeGfx.lineBetween(p.x, p.y, hx, hy);
          const hImg = this.demoHydrogens[hIdx++];
          if (hImg) {
            hImg.setPosition(hx, hy).setDisplaySize(hSize, hSize);
          }
        }
      });
      for (let bi = 0; bi < this.demoBonds.length; bi++) {
        const [a, b] = this.demoBonds[bi];
        const pa = positions[a];
        const pb = positions[b];
        this.moleculeGfx.lineStyle(Math.max(6, spacing * 0.085), 3359061, 1);
        this.moleculeGfx.lineBetween(pa.x, pa.y, pb.x, pb.y);
        this.moleculeGfx.lineStyle(Math.max(2, spacing * 0.028), 1096065, 0.85);
        this.moleculeGfx.lineBetween(pa.x, pa.y, pb.x, pb.y);
        const t = (this.elapsed * 1.15 + bi * 0.27) % 1;
        const sx = import_phaser2.default.Math.Linear(pa.x, pb.x, t);
        const sy = import_phaser2.default.Math.Linear(pa.y, pb.y, t);
        this.sparkGfx.fillStyle(3462041, 0.9);
        this.sparkGfx.fillCircle(sx, sy, Math.max(4, spacing * 0.055));
        this.sparkGfx.fillStyle(16777215, 1);
        this.sparkGfx.fillCircle(sx, sy, Math.max(2, spacing * 0.025));
      }
      this.demoCarbons.forEach((c, i) => {
        c.sprite?.setPosition(positions[i].x, positions[i].y).setDisplaySize(carbonSize, carbonSize);
      });
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/orders.ts
  var FUEL_ORDERS = [
    {
      id: 1,
      code: "ORD-01",
      title: "Propane",
      subtitle: "3-Carbon Straight Alkane (C\u2083H\u2088)",
      hint: "Snap 3 carbons in a row with single bonds.",
      targetNames: ["propane"],
      rewardCredits: 100
    },
    {
      id: 2,
      code: "ORD-02",
      title: "Propene",
      subtitle: "3-Carbon Alkene (C\u2083H\u2086)",
      hint: "Build a 3-carbon chain, then tap a bond to make it a DOUBLE bond.",
      targetNames: ["propene"],
      rewardCredits: 120
    },
    {
      id: 3,
      code: "ORD-03",
      title: "Pentane",
      subtitle: "5-Carbon Straight Alkane (C\u2085H\u2081\u2082)",
      hint: "Build a straight 5-carbon chain (BP 36.1\xB0C, Octane 62).",
      targetNames: ["pentane"],
      rewardCredits: 140,
      scarcityTrigger: {
        scarceIsotope: "C12",
        limit: 3,
        durationSec: 22,
        message: "C-12 SUPPLY LOW \u2014 Use C-13 Isotope blocks to finish!"
      }
    },
    {
      id: 4,
      code: "ORD-04",
      title: "Isopentane",
      subtitle: "2-Methylbutane (C\u2085H\u2081\u2082) \u2022 Octane 92",
      hint: "4-carbon chain with 1 methyl branch on C-2. Watch Octane jump!",
      targetNames: ["2-methylbutane", "isopentane"],
      rewardCredits: 160
    },
    {
      id: 5,
      code: "ORD-05",
      title: "Neopentane",
      subtitle: "2,2-Dimethylpropane (C\u2085H\u2081\u2082) \u2022 BP 9.5\xB0C",
      hint: "1 central carbon bonded to 4 surrounding carbons in a cross.",
      targetNames: ["2,2-dimethylpropane", "neopentane"],
      rewardCredits: 180,
      scarcityTrigger: {
        scarceIsotope: "C13",
        limit: 2,
        durationSec: 20,
        message: "C-13 SHORTAGE \u2014 Standard C-12 stock abundant!"
      }
    },
    {
      id: 6,
      code: "ORD-06",
      title: "Butyne",
      subtitle: "1-Butyne or 2-Butyne (C\u2084H\u2086)",
      hint: "4-carbon chain with one TRIPLE bond (tap a bond twice).",
      targetNames: ["1-butyne", "2-butyne"],
      rewardCredits: 200
    },
    {
      id: 7,
      code: "ORD-07",
      title: "Cyclobutane",
      subtitle: "4-Carbon Ring Alkane (C\u2084H\u2088)",
      hint: "Connect 4 carbons into a closed 2\xD72 square ring.",
      targetNames: ["cyclobutane"],
      requireRing: true,
      rewardCredits: 220,
      scarcityTrigger: {
        scarceIsotope: "C12",
        limit: 2,
        durationSec: 24,
        message: "C-12 SHORTAGE \u2014 Blend C-13 Isotopes for bonus credits!"
      }
    },
    {
      id: 8,
      code: "ORD-08",
      title: "High-Octane C\u2086 Fuel",
      subtitle: "C\u2086H\u2081\u2084 Isomer \u2022 Octane \u2265 90 & BP \u2264 58\xB0C",
      hint: "Build a heavily branched 6-carbon alkane (like 2,2- or 2,3-dimethylbutane).",
      targetFormula: "C6H14",
      minOctane: 90,
      maxBoilingPointC: 58,
      rewardCredits: 250
    },
    {
      id: 9,
      code: "ORD-09",
      title: "1,3-Butadiene",
      subtitle: "Conjugated Diene (C\u2084H\u2086)",
      hint: "4-carbon chain with TWO double bonds at the ends (C=C-C=C).",
      targetNames: ["1,3-butadiene"],
      rewardCredits: 280
    },
    {
      id: 10,
      code: "ORD-10",
      title: "Cyclohexane",
      subtitle: "6-Carbon Ring Alkane (C\u2086H\u2081\u2082) \u2022 BP 80.7\xB0C",
      hint: "Close a 6-carbon loop (2\xD73 rectangle) on the assembly track.",
      targetNames: ["cyclohexane"],
      requireRing: true,
      rewardCredits: 320,
      scarcityTrigger: {
        scarceIsotope: "C12",
        limit: 4,
        durationSec: 25,
        message: "C-12 SCARCITY \u2014 Complete the ring with C-13 Isotope tracers!"
      }
    }
  ];
  function getOrderForIndex(index) {
    if (index < FUEL_ORDERS.length) {
      return FUEL_ORDERS[index];
    }
    const base = FUEL_ORDERS[index % FUEL_ORDERS.length];
    return {
      ...base,
      id: index + 1,
      code: `ORD-${String(index + 1).padStart(2, "0")}`,
      rewardCredits: base.rewardCredits + 50
    };
  }
  var CLAMP_LEVELS = [
    { level: 0, name: "Standard Grips", snapMs: 220, snapRadiusBonus: 0, cost: 0, desc: "Baseline 220ms alignment" },
    { level: 1, name: "Precision Clamps Mk I", snapMs: 155, snapRadiusBonus: 6, cost: 120, desc: "30% faster snap (155ms)" },
    { level: 2, name: "Precision Clamps Mk II", snapMs: 110, snapRadiusBonus: 12, cost: 180, desc: "50% faster snap (110ms)" },
    { level: 3, name: "Magnetic Clamps Mk III", snapMs: 75, snapRadiusBonus: 18, cost: 260, desc: "66% faster snap (75ms)" },
    { level: 4, name: "Servo Clamps Mk IV", snapMs: 50, snapRadiusBonus: 24, cost: 360, desc: "77% faster snap (50ms)" },
    { level: 5, name: "Quantum Clamps MAX", snapMs: 32, snapRadiusBonus: 30, cost: 480, desc: "Instant 32ms snap-lock!" }
  ];

  // src/scenes/LabScene.ts
  var GRID_COLS = 7;
  var GRID_ROWS = 5;
  var LabScene = class extends import_phaser3.default.Scene {
    bg;
    trackGfx;
    bondGfx;
    sparkGfx;
    uiGfx;
    nodes = [];
    bonds = [];
    nodeVisuals = /* @__PURE__ */ new Map();
    analysis = analyzeMolecule([], []);
    orderIndex = 0;
    currentOrder = getOrderForIndex(0);
    score = 0;
    credits = 0;
    clampLevel = 0;
    bestScore = 0;
    highestOrder = 1;
    tool = "build";
    selectedIsotope = "C12";
    scarcity = {
      active: false,
      scarceIsotope: null,
      remainingStock: 0,
      maxStock: 0,
      timeLeft: 0,
      message: ""
    };
    orderMatched = false;
    approving = false;
    shopOpen = false;
    elapsed = 0;
    dragStartNodeId = null;
    lastDragNodeId = null;
    hoverCell = null;
    layoutInfo;
    onResizeBound;
    // Persistent HUD text & container references
    topHud;
    bottomHud;
    scarcityBanner;
    toastText;
    toastTimer = 0;
    stampContainer;
    shopOverlay;
    // Dynamic HUD texts
    orderCodeTxt;
    orderTitleTxt;
    orderSpecTxt;
    creditsTxt;
    progressTxt;
    muteBtnTxt;
    iupacNameTxt;
    formulaTxt;
    familyTxt;
    bpValTxt;
    octaneValTxt;
    gaugeGfx;
    scarcityTxt;
    buildBtnBg;
    eraseBtnBg;
    c12BtnBg;
    c13BtnBg;
    c12BtnTxt;
    c13BtnTxt;
    approveBtnContainer;
    approveBtnBg;
    approveBtnTxt;
    hintTxt;
    constructor() {
      super({ key: "LabScene" });
    }
    init() {
      this.nodes = [];
      this.bonds = [];
      this.nodeVisuals.clear();
      this.orderIndex = 0;
      this.score = 0;
      this.credits = 0;
      this.tool = "build";
      this.selectedIsotope = "C12";
      this.orderMatched = false;
      this.approving = false;
      this.shopOpen = false;
      this.elapsed = 0;
      this.dragStartNodeId = null;
      this.lastDragNodeId = null;
      this.hoverCell = null;
      const saved = this.registry.get("savedProgress");
      this.clampLevel = saved?.clampLevel ?? 0;
      this.bestScore = saved?.bestScore ?? 0;
      this.highestOrder = saved?.highestOrder ?? 1;
    }
    create() {
      this.input.mouse?.disableContextMenu();
      this.bg = this.add.image(0, 0, "lab_workbench").setOrigin(0.5).setDepth(0);
      this.trackGfx = this.add.graphics().setDepth(2);
      this.bondGfx = this.add.graphics().setDepth(4);
      this.sparkGfx = this.add.graphics().setDepth(7);
      this.uiGfx = this.add.graphics().setDepth(14);
      this.topHud = this.add.container(0, 0).setDepth(15);
      this.bottomHud = this.add.container(0, 0).setDepth(15);
      this.scarcityBanner = this.add.container(0, 0).setDepth(16).setVisible(false);
      this.stampContainer = this.add.container(0, 0).setDepth(30).setVisible(false);
      this.shopOverlay = this.add.container(0, 0).setDepth(40).setVisible(false);
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        color: "#ffffff",
        backgroundColor: "#ea580c",
        padding: { left: 12, right: 12, top: 5, bottom: 5 },
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(35).setVisible(false);
      this.layoutInfo = this.computeLayout(this.scale.width, this.scale.height);
      this.buildAllHud();
      this.loadOrder(0);
      this.bindInput();
      this.onResizeBound = () => {
        if (!this.scene.isActive("LabScene")) return;
        this.layoutInfo = this.computeLayout(this.scale.width, this.scale.height);
        this.buildAllHud();
        this.refreshVisuals();
        if (this.shopOpen) {
          this.renderShopOverlay(0, 0);
        }
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.clearAllNodeVisuals();
      });
      if (window.game) {
        window.game.placeCarbon = (col, row, iso) => {
          if (iso) this.selectedIsotope = iso;
          return this.tryPlaceCarbonAt(col, row);
        };
        window.game.cycleBond = (cA, rA, cB, rB) => {
          const a = this.getNodeAt(cA, rA);
          const b = this.getNodeAt(cB, rB);
          if (!a || !b) return false;
          const bond = this.findBond(a.id, b.id);
          if (!bond) return false;
          this.cycleBondOrder(bond);
          return true;
        };
        window.game.clearBoard = () => this.clearBoard();
      }
      this.syncGlobalState();
    }
    computeLayout(w, h) {
      const compact = h < 500 || w < 760;
      const topBarH = compact ? 52 : 66;
      const bottomBarH = compact ? 88 : 114;
      const sidePad = compact ? 22 : 48;
      const availW = Math.max(240, w - sidePad * 2);
      const availH = Math.max(160, h - topBarH - bottomBarH - (compact ? 26 : 42));
      const cellSize = Math.floor(Math.min(availW / GRID_COLS, availH / GRID_ROWS, compact ? 64 : 88));
      const gridW = cellSize * (GRID_COLS - 1);
      const gridH = cellSize * (GRID_ROWS - 1);
      const gridLeft = Math.round((w - gridW) / 2);
      const gridTop = Math.round(topBarH + (h - topBarH - bottomBarH - gridH) / 2);
      return { w, h, compact, topBarH, bottomBarH, cellSize, gridLeft, gridTop, gridW, gridH };
    }
    gridToWorld(col, row) {
      return {
        x: this.layoutInfo.gridLeft + col * this.layoutInfo.cellSize,
        y: this.layoutInfo.gridTop + row * this.layoutInfo.cellSize
      };
    }
    worldToGrid(x, y) {
      const { gridLeft, gridTop, cellSize } = this.layoutInfo;
      const col = Math.round((x - gridLeft) / cellSize);
      const row = Math.round((y - gridTop) / cellSize);
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      const center = this.gridToWorld(col, row);
      const clampBonus = CLAMP_LEVELS[this.clampLevel]?.snapRadiusBonus ?? 0;
      const snapRadius = cellSize * 0.44 + clampBonus * 0.25;
      if (import_phaser3.default.Math.Distance.Between(x, y, center.x, center.y) <= snapRadius) {
        return { col, row };
      }
      return null;
    }
    findBondAtPoint(x, y) {
      const hitDist = Math.max(14, this.layoutInfo.cellSize * 0.22);
      for (const b of this.bonds) {
        const na = this.nodes.find((n) => n.id === b.a);
        const nb = this.nodes.find((n) => n.id === b.b);
        if (!na || !nb) continue;
        const pa = this.gridToWorld(na.col, na.row);
        const pb = this.gridToWorld(nb.col, nb.row);
        const midX = (pa.x + pb.x) / 2;
        const midY = (pa.y + pb.y) / 2;
        if (import_phaser3.default.Math.Distance.Between(x, y, midX, midY) <= hitDist) {
          return b;
        }
      }
      return null;
    }
    buildAllHud() {
      const { w, h, compact, topBarH, bottomBarH } = this.layoutInfo;
      const coverScale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w / 2, h / 2).setScale(coverScale);
      this.uiGfx.clear();
      this.uiGfx.fillStyle(16777215, 0.94);
      this.uiGfx.fillRect(0, 0, w, topBarH);
      this.uiGfx.lineStyle(2, 13358561, 1);
      this.uiGfx.lineBetween(0, topBarH, w, topBarH);
      const bTop = h - bottomBarH;
      this.uiGfx.fillStyle(988970, 0.96);
      this.uiGfx.fillRect(0, bTop, w, bottomBarH);
      this.uiGfx.lineStyle(2, 1096065, 0.85);
      this.uiGfx.lineBetween(0, bTop, w, bTop);
      this.buildTopHud();
      this.buildBottomHud();
      this.buildScarcityBanner();
      this.toastText.setPosition(w / 2, topBarH + (compact ? 26 : 36));
      this.drawTrackGrid();
    }
    buildTopHud() {
      this.topHud.removeAll(true);
      const { w, compact, topBarH } = this.layoutInfo;
      const leftStart = compact ? 64 : 76;
      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(366185, 1);
      badgeBg.fillRoundedRect(leftStart, compact ? 10 : 14, compact ? 64 : 78, compact ? 32 : 38, 8);
      this.orderCodeTxt = this.add.text(leftStart + (compact ? 32 : 39), topBarH / 2, this.currentOrder.code, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "12px" : "14px",
        color: "#ffffff",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const titleX = leftStart + (compact ? 74 : 90);
      this.orderTitleTxt = this.add.text(titleX, compact ? 8 : 11, `TARGET: ${this.currentOrder.title.toUpperCase()}`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "15px" : "20px",
        color: "#0f172a",
        fontStyle: "bold"
      }).setOrigin(0, 0);
      this.orderSpecTxt = this.add.text(titleX, compact ? 28 : 37, this.currentOrder.subtitle, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "12px" : "13px",
        color: "#475569",
        fontStyle: "bold"
      }).setOrigin(0, 0);
      const muteW = 44;
      const muteH = compact ? 34 : 40;
      const muteX = w - 16 - muteW / 2;
      const muteBg = this.add.graphics();
      muteBg.fillStyle(15857145, 1);
      muteBg.fillRoundedRect(muteX - muteW / 2, topBarH / 2 - muteH / 2, muteW, muteH, 8);
      muteBg.lineStyle(1.5, 9741240, 1);
      muteBg.strokeRoundedRect(muteX - muteW / 2, topBarH / 2 - muteH / 2, muteW, muteH, 8);
      this.muteBtnTxt = this.add.text(muteX, topBarH / 2, labAudio.isMuted() ? "OFF" : "SFX", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: labAudio.isMuted() ? "#94a3b8" : "#0f766e",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const muteHit = this.add.rectangle(muteX, topBarH / 2, muteW, muteH, 0, 0).setInteractive({ useHandCursor: true });
      muteHit.on("pointerdown", () => {
        labAudio.unlock();
        const muted = labAudio.toggleMute();
        this.muteBtnTxt.setText(muted ? "OFF" : "SFX").setColor(muted ? "#94a3b8" : "#0f766e");
        this.persistProgress();
      });
      const rightStatX = muteX - muteW / 2 - 14;
      this.creditsTxt = this.add.text(rightStatX, compact ? 8 : 12, `${this.credits} CR`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "14px" : "17px",
        color: "#059669",
        fontStyle: "bold"
      }).setOrigin(1, 0);
      this.progressTxt = this.add.text(rightStatX, compact ? 28 : 37, `ORDER ${this.orderIndex + 1}/10 \u2022 CLAMP LV.${this.clampLevel}`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "10px" : "12px",
        color: "#64748b",
        fontStyle: "bold"
      }).setOrigin(1, 0);
      this.topHud.add([
        badgeBg,
        this.orderCodeTxt,
        this.orderTitleTxt,
        this.orderSpecTxt,
        muteBg,
        this.muteBtnTxt,
        muteHit,
        this.creditsTxt,
        this.progressTxt
      ]);
    }
    buildBottomHud() {
      this.bottomHud.removeAll(true);
      const { w, h, compact, bottomBarH } = this.layoutInfo;
      const bTop = h - bottomBarH;
      const padX = compact ? 12 : 20;
      const iupacW = Math.min(compact ? 255 : 370, w * 0.34);
      const iupacPlate = this.add.graphics();
      iupacPlate.fillStyle(1976635, 1);
      iupacPlate.fillRoundedRect(padX, bTop + 10, iupacW, bottomBarH - 20, 10);
      iupacPlate.lineStyle(1.5, 3359061, 1);
      iupacPlate.strokeRoundedRect(padX, bTop + 10, iupacW, bottomBarH - 20, 10);
      this.familyTxt = this.add.text(padX + 12, bTop + (compact ? 15 : 18), "IUPAC MONITOR", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "10px" : "11px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(0, 0);
      this.formulaTxt = this.add.text(padX + iupacW - 12, bTop + (compact ? 15 : 18), "\u2014", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "12px" : "14px",
        color: "#38bdf8",
        fontStyle: "bold"
      }).setOrigin(1, 0);
      this.iupacNameTxt = this.add.text(padX + 12, bTop + (compact ? 34 : 42), "EMPTY TRACK", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "16px" : "21px",
        color: "#f8fafc",
        fontStyle: "bold",
        wordWrap: { width: iupacW - 24 }
      }).setOrigin(0, 0);
      this.hintTxt = this.add.text(padX + 12, bTop + bottomBarH - (compact ? 24 : 28), this.currentOrder.hint, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "10px" : "12px",
        color: "#94a3b8"
      }).setOrigin(0, 0);
      const gaugeX = padX + iupacW + (compact ? 10 : 18);
      const gaugeW = Math.min(compact ? 175 : 230, w * 0.24);
      this.gaugeGfx = this.add.graphics();
      const bpLabel = this.add.text(gaugeX, bTop + (compact ? 14 : 18), "BOILING PT", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "10px" : "11px",
        color: "#94a3b8",
        fontStyle: "bold"
      }).setOrigin(0, 0);
      this.bpValTxt = this.add.text(gaugeX + gaugeW, bTop + (compact ? 14 : 18), "-- \xB0C", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "11px" : "13px",
        color: "#f8fafc",
        fontStyle: "bold"
      }).setOrigin(1, 0);
      const octLabel = this.add.text(gaugeX, bTop + (compact ? 48 : 60), "OCTANE RON", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "10px" : "11px",
        color: "#94a3b8",
        fontStyle: "bold"
      }).setOrigin(0, 0);
      this.octaneValTxt = this.add.text(gaugeX + gaugeW, bTop + (compact ? 48 : 60), "--", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "11px" : "13px",
        color: "#34d399",
        fontStyle: "bold"
      }).setOrigin(1, 0);
      const ctrlRight = w - padX;
      const approveW = compact ? 106 : 136;
      const approveH = compact ? 52 : 66;
      const approveX = ctrlRight - approveW / 2;
      const approveY = bTop + bottomBarH / 2;
      this.approveBtnContainer = this.add.container(approveX, approveY);
      this.approveBtnBg = this.add.graphics();
      this.approveBtnTxt = this.add.text(0, 0, "APPROVE\nORDER", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "13px" : "15px",
        color: "#64748b",
        fontStyle: "bold",
        align: "center"
      }).setOrigin(0.5);
      const approveHit = this.add.rectangle(0, 0, approveW, approveH, 0, 0).setInteractive({ useHandCursor: true });
      approveHit.on("pointerdown", () => {
        labAudio.unlock();
        if (this.orderMatched && !this.approving && !this.shopOpen) {
          this.triggerApprovedSequence();
        } else if (!this.orderMatched) {
          this.showToast("Match the target order specs first!");
        }
      });
      this.approveBtnContainer.add([this.approveBtnBg, this.approveBtnTxt, approveHit]);
      const btnW = compact ? 62 : 76;
      const btnH = compact ? 28 : 34;
      const gap = 6;
      const col2X = approveX - approveW / 2 - 12 - btnW / 2;
      const col1X = col2X - btnW - gap;
      const row1Y = bTop + bottomBarH / 2 - btnH / 2 - gap / 2;
      const row2Y = bTop + bottomBarH / 2 + btnH / 2 + gap / 2;
      this.buildBtnBg = this.add.graphics();
      const buildTxt = this.add.text(col1X, row1Y, "BUILD", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "11px" : "13px",
        color: "#ffffff",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const buildHit = this.add.rectangle(col1X, row1Y, btnW, btnH, 0, 0).setInteractive({ useHandCursor: true });
      buildHit.on("pointerdown", () => {
        labAudio.unlock();
        this.tool = "build";
        this.refreshToolButtons();
      });
      this.eraseBtnBg = this.add.graphics();
      const eraseTxt = this.add.text(col2X, row1Y, "ERASE", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "11px" : "13px",
        color: "#ffffff",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const eraseHit = this.add.rectangle(col2X, row1Y, btnW, btnH, 0, 0).setInteractive({ useHandCursor: true });
      eraseHit.on("pointerdown", () => {
        labAudio.unlock();
        this.tool = "erase";
        this.refreshToolButtons();
      });
      this.c12BtnBg = this.add.graphics();
      this.c12BtnTxt = this.add.text(col1X, row2Y, "C-12", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "11px" : "12px",
        color: "#e2e8f0",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const c12Hit = this.add.rectangle(col1X, row2Y, btnW, btnH, 0, 0).setInteractive({ useHandCursor: true });
      c12Hit.on("pointerdown", () => {
        labAudio.unlock();
        this.selectedIsotope = "C12";
        this.tool = "build";
        this.refreshToolButtons();
      });
      this.c13BtnBg = this.add.graphics();
      this.c13BtnTxt = this.add.text(col2X, row2Y, "C-13", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "11px" : "12px",
        color: "#fde68a",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const c13Hit = this.add.rectangle(col2X, row2Y, btnW, btnH, 0, 0).setInteractive({ useHandCursor: true });
      c13Hit.on("pointerdown", () => {
        labAudio.unlock();
        this.selectedIsotope = "C13";
        this.tool = "build";
        this.refreshToolButtons();
      });
      const clearW = compact ? 52 : 62;
      const clearX = col1X - btnW / 2 - gap - clearW / 2;
      const clearY = bTop + bottomBarH / 2;
      const clearBg = this.add.graphics();
      clearBg.fillStyle(3359061, 1);
      clearBg.fillRoundedRect(clearX - clearW / 2, clearY - approveH / 2, clearW, approveH, 8);
      clearBg.lineStyle(1, 4674921, 1);
      clearBg.strokeRoundedRect(clearX - clearW / 2, clearY - approveH / 2, clearW, approveH, 8);
      const clearTxt = this.add.text(clearX, clearY, "CLEAR", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "11px" : "12px",
        color: "#cbd5e1",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const clearHit = this.add.rectangle(clearX, clearY, clearW, approveH, 0, 0).setInteractive({ useHandCursor: true });
      clearHit.on("pointerdown", () => {
        labAudio.unlock();
        this.clearBoard();
      });
      this.bottomHud.add([
        iupacPlate,
        this.familyTxt,
        this.formulaTxt,
        this.iupacNameTxt,
        this.hintTxt,
        this.gaugeGfx,
        bpLabel,
        this.bpValTxt,
        octLabel,
        this.octaneValTxt,
        this.approveBtnContainer,
        this.buildBtnBg,
        buildTxt,
        buildHit,
        this.eraseBtnBg,
        eraseTxt,
        eraseHit,
        this.c12BtnBg,
        this.c12BtnTxt,
        c12Hit,
        this.c13BtnBg,
        this.c13BtnTxt,
        c13Hit,
        clearBg,
        clearTxt,
        clearHit
      ]);
      this.buildBtnBg.setData("rect", { x: col1X - btnW / 2, y: row1Y - btnH / 2, w: btnW, h: btnH });
      this.eraseBtnBg.setData("rect", { x: col2X - btnW / 2, y: row1Y - btnH / 2, w: btnW, h: btnH });
      this.c12BtnBg.setData("rect", { x: col1X - btnW / 2, y: row2Y - btnH / 2, w: btnW, h: btnH });
      this.c13BtnBg.setData("rect", { x: col2X - btnW / 2, y: row2Y - btnH / 2, w: btnW, h: btnH });
      this.approveBtnBg.setData("size", { w: approveW, h: approveH });
      this.gaugeGfx.setData("bounds", { x: gaugeX, w: gaugeW, bTop, compact });
      this.refreshToolButtons();
      this.refreshHudMetrics();
    }
    buildScarcityBanner() {
      this.scarcityBanner.removeAll(true);
      const { w, topBarH, compact } = this.layoutInfo;
      const bw = Math.min(w - 40, compact ? 380 : 480);
      const bh = compact ? 24 : 28;
      const bg = this.add.graphics();
      bg.fillStyle(16708551, 0.96);
      bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      bg.lineStyle(2, 16096779, 1);
      bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      this.scarcityTxt = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "10px" : "12px",
        color: "#92400e",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.scarcityBanner.add([bg, this.scarcityTxt]);
      this.scarcityBanner.setPosition(w / 2, topBarH + bh / 2 + 6);
    }
    drawTrackGrid() {
      const g = this.trackGfx;
      g.clear();
      const { gridLeft, gridTop, gridW, gridH, cellSize } = this.layoutInfo;
      const pad = cellSize * 0.56;
      g.fillStyle(16317180, 0.78);
      g.fillRoundedRect(gridLeft - pad, gridTop - pad, gridW + pad * 2, gridH + pad * 2, 16);
      g.lineStyle(2, 13358561, 0.95);
      g.strokeRoundedRect(gridLeft - pad, gridTop - pad, gridW + pad * 2, gridH + pad * 2, 16);
      g.lineStyle(2, 14411247, 0.9);
      for (let r = 0; r < GRID_ROWS; r++) {
        const y = gridTop + r * cellSize;
        g.lineBetween(gridLeft, y, gridLeft + gridW, y);
      }
      for (let c = 0; c < GRID_COLS; c++) {
        const x = gridLeft + c * cellSize;
        g.lineBetween(x, gridTop, x, gridTop + gridH);
      }
      const socketR = Math.max(7, cellSize * 0.13);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const p = this.gridToWorld(c, r);
          const hovered = this.hoverCell && this.hoverCell.col === c && this.hoverCell.row === r;
          g.fillStyle(hovered ? 13761253 : 14870768, 1);
          g.fillCircle(p.x, p.y, socketR);
          g.lineStyle(hovered ? 2.5 : 1.5, hovered ? 1096065 : 9741240, 0.95);
          g.strokeCircle(p.x, p.y, socketR);
          if (this.clampLevel > 0) {
            const br = socketR + 5;
            g.lineStyle(1.5, 366185, 0.45 + this.clampLevel * 0.08);
            g.lineBetween(p.x - br, p.y - br, p.x - br + 4, p.y - br);
            g.lineBetween(p.x - br, p.y - br, p.x - br, p.y - br + 4);
            g.lineBetween(p.x + br, p.y + br, p.x + br - 4, p.y + br);
            g.lineBetween(p.x + br, p.y + br, p.x + br, p.y + br - 4);
          }
        }
      }
    }
    bindInput() {
      this.input.on("pointermove", (p) => {
        if (this.shopOpen || this.approving) return;
        const cell = this.worldToGrid(p.x, p.y);
        const changed = cell?.col !== this.hoverCell?.col || cell?.row !== this.hoverCell?.row;
        this.hoverCell = cell;
        if (changed) this.drawTrackGrid();
        if (p.isDown && p.leftButtonDown() && this.tool === "build" && this.lastDragNodeId && cell) {
          const prevNode = this.nodes.find((n) => n.id === this.lastDragNodeId);
          if (!prevNode) return;
          const dist = Math.abs(prevNode.col - cell.col) + Math.abs(prevNode.row - cell.row);
          if (dist === 1) {
            const existing = this.getNodeAt(cell.col, cell.row);
            if (!existing) {
              if (this.tryPlaceCarbonAt(cell.col, cell.row, prevNode.id)) {
                const placed = this.getNodeAt(cell.col, cell.row);
                if (placed) this.lastDragNodeId = placed.id;
              }
            } else if (!this.findBond(prevNode.id, existing.id)) {
              this.tryAddBond(prevNode.id, existing.id);
              this.lastDragNodeId = existing.id;
            }
          }
        }
      });
      this.input.on("pointerdown", (p) => {
        labAudio.unlock();
        if (this.shopOpen || this.approving) return;
        if (p.y < this.layoutInfo.topBarH || p.y > this.layoutInfo.h - this.layoutInfo.bottomBarH) {
          return;
        }
        const rightClick = p.rightButtonDown();
        const cell = this.worldToGrid(p.x, p.y);
        if (rightClick || this.tool === "erase") {
          if (cell) {
            const node = this.getNodeAt(cell.col, cell.row);
            if (node) {
              this.removeNode(node.id);
              return;
            }
          }
          const bond2 = this.findBondAtPoint(p.x, p.y);
          if (bond2) {
            this.removeBond(bond2.id);
          }
          return;
        }
        if (cell) {
          const existing = this.getNodeAt(cell.col, cell.row);
          if (existing) {
            this.dragStartNodeId = existing.id;
            this.lastDragNodeId = existing.id;
            return;
          }
          if (this.tryPlaceCarbonAt(cell.col, cell.row)) {
            const placed = this.getNodeAt(cell.col, cell.row);
            if (placed) {
              this.dragStartNodeId = placed.id;
              this.lastDragNodeId = placed.id;
            }
          }
          return;
        }
        const bond = this.findBondAtPoint(p.x, p.y);
        if (bond) {
          this.cycleBondOrder(bond);
        }
      });
      this.input.on("pointerup", () => {
        this.dragStartNodeId = null;
        this.lastDragNodeId = null;
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.orderMatched && !this.approving && !this.shopOpen) {
          this.triggerApprovedSequence();
        }
      });
      this.input.keyboard?.on("keydown-E", () => {
        if (!this.shopOpen) {
          this.tool = this.tool === "build" ? "erase" : "build";
          this.refreshToolButtons();
        }
      });
    }
    getNodeAt(col, row) {
      return this.nodes.find((n) => n.col === col && n.row === row);
    }
    findBond(idA, idB) {
      return this.bonds.find(
        (b) => b.a === idA && b.b === idB || b.a === idB && b.b === idA
      );
    }
    tryPlaceCarbonAt(col, row, preferredNeighborId) {
      if (this.getNodeAt(col, row)) return false;
      if (this.scarcity.active && this.scarcity.scarceIsotope === this.selectedIsotope && this.scarcity.remainingStock <= 0) {
        const alt = this.selectedIsotope === "C12" ? "C13" : "C12";
        this.showToast(`${this.selectedIsotope} depleted! Switched to ${alt}`);
        this.selectedIsotope = alt;
        this.refreshToolButtons();
      }
      const id = `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const node = { id, col, row, isotope: this.selectedIsotope };
      this.nodes.push(node);
      if (this.scarcity.active && this.scarcity.scarceIsotope === node.isotope) {
        this.scarcity.remainingStock = Math.max(0, this.scarcity.remainingStock - 1);
        this.refreshScarcityBanner();
        this.refreshToolButtons();
      }
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      const neighbors = [];
      for (const [dc, dr] of dirs) {
        const nb = this.getNodeAt(col + dc, row + dr);
        if (nb) neighbors.push(nb);
      }
      if (preferredNeighborId) {
        neighbors.sort((a, b) => a.id === preferredNeighborId ? -1 : b.id === preferredNeighborId ? 1 : 0);
      }
      let bondedAny = false;
      for (const nb of neighbors) {
        const nbSum = getCarbonBondOrderSum(nb.id, this.bonds);
        const mySum = getCarbonBondOrderSum(node.id, this.bonds);
        if (nbSum < 4 && mySum < 4) {
          this.bonds.push({
            id: `b_${node.id}_${nb.id}`,
            a: node.id,
            b: nb.id,
            order: 1
          });
          bondedAny = true;
        } else if (nbSum >= 4) {
          const np = this.gridToWorld(nb.col, nb.row);
          this.spawnCombustionPuff(np.x, np.y);
        }
      }
      if (!bondedAny && neighbors.length > 0) {
        this.showToast("Adjacent carbon already has 4 bonds!");
      }
      labAudio.playSnapClick(this.clampLevel);
      this.createNodeVisual(node);
      this.recomputeMolecule();
      return true;
    }
    tryAddBond(idA, idB) {
      if (this.findBond(idA, idB)) return false;
      const sumA = getCarbonBondOrderSum(idA, this.bonds);
      const sumB = getCarbonBondOrderSum(idB, this.bonds);
      if (sumA + 1 > 4 || sumB + 1 > 4) {
        const na = this.nodes.find((n) => n.id === idA);
        const nb = this.nodes.find((n) => n.id === idB);
        if (na && nb) {
          const pa = this.gridToWorld(na.col, na.row);
          const pb = this.gridToWorld(nb.col, nb.row);
          this.spawnCombustionPuff((pa.x + pb.x) / 2, (pa.y + pb.y) / 2);
        }
        this.showToast("Unstable >4 bonds! Combustion fizzle");
        return false;
      }
      this.bonds.push({ id: `b_${idA}_${idB}`, a: idA, b: idB, order: 1 });
      labAudio.playBondCycle(1);
      this.recomputeMolecule();
      return true;
    }
    cycleBondOrder(bond) {
      const nextOrder = bond.order % 3 + 1;
      if (nextOrder > bond.order) {
        const delta = nextOrder - bond.order;
        const sumA = getCarbonBondOrderSum(bond.a, this.bonds);
        const sumB = getCarbonBondOrderSum(bond.b, this.bonds);
        if (sumA + delta > 4 || sumB + delta > 4) {
          const na = this.nodes.find((n) => n.id === bond.a);
          const nb = this.nodes.find((n) => n.id === bond.b);
          if (na && nb) {
            const pa = this.gridToWorld(na.col, na.row);
            const pb = this.gridToWorld(nb.col, nb.row);
            this.spawnCombustionPuff((pa.x + pb.x) / 2, (pa.y + pb.y) / 2);
          }
          this.showToast("Unstable! Carbon cannot exceed 4 bonds");
          if (bond.order > 1) {
            bond.order = 1;
            this.recomputeMolecule();
          }
          return;
        }
      }
      bond.order = nextOrder;
      labAudio.playBondCycle(bond.order);
      this.recomputeMolecule();
    }
    removeNode(nodeId) {
      const idx = this.nodes.findIndex((n) => n.id === nodeId);
      if (idx < 0) return;
      const removed = this.nodes[idx];
      this.nodes.splice(idx, 1);
      this.bonds = this.bonds.filter((b) => b.a !== nodeId && b.b !== nodeId);
      if (this.scarcity.active && this.scarcity.scarceIsotope === removed.isotope) {
        this.scarcity.remainingStock = Math.min(this.scarcity.maxStock, this.scarcity.remainingStock + 1);
        this.refreshScarcityBanner();
        this.refreshToolButtons();
      }
      const vis = this.nodeVisuals.get(nodeId);
      if (vis) {
        vis.sprite.destroy();
        vis.badge.destroy();
        vis.hydrogens.forEach((h) => h.destroy());
        this.nodeVisuals.delete(nodeId);
      }
      labAudio.playErase();
      this.recomputeMolecule();
    }
    removeBond(bondId) {
      this.bonds = this.bonds.filter((b) => b.id !== bondId);
      labAudio.playErase();
      this.recomputeMolecule();
    }
    clearBoard() {
      this.nodes = [];
      this.bonds = [];
      this.clearAllNodeVisuals();
      if (this.scarcity.active) {
        this.scarcity.remainingStock = this.scarcity.maxStock;
        this.refreshScarcityBanner();
      }
      labAudio.playErase();
      this.recomputeMolecule();
    }
    clearAllNodeVisuals() {
      for (const vis of this.nodeVisuals.values()) {
        vis.sprite.destroy();
        vis.badge.destroy();
        vis.hydrogens.forEach((h) => h.destroy());
      }
      this.nodeVisuals.clear();
    }
    createNodeVisual(node) {
      const pos = this.gridToWorld(node.col, node.row);
      const tex = node.isotope === "C13" ? "carbon_c13" : "carbon_c12";
      const sprite = this.add.image(pos.x, pos.y, tex).setDepth(6);
      const badge = this.add.text(pos.x, pos.y, node.isotope === "C13" ? "\xB9\xB3C" : "C", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: node.isotope === "C13" ? "#fef08a" : "#e2e8f0",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(8);
      const hydrogens = [];
      for (let i = 0; i < 4; i++) {
        hydrogens.push(this.add.image(pos.x, pos.y, "hydrogen_cap").setDepth(5).setVisible(false));
      }
      const vis = { sprite, badge, hydrogens, snapScale: 0.25 };
      this.nodeVisuals.set(node.id, vis);
      const snapMs = CLAMP_LEVELS[this.clampLevel]?.snapMs ?? 220;
      this.tweens.add({
        targets: vis,
        snapScale: 1,
        duration: snapMs,
        ease: "Back.easeOut"
      });
    }
    spawnCombustionPuff(x, y) {
      labAudio.playCombustionPuff();
      this.cameras.main.shake(110, 4e-3);
      for (let i = 0; i < 10; i++) {
        const ang = Math.PI * 2 * i / 10 + Math.random() * 0.4;
        const dist = 16 + Math.random() * 24;
        const p = this.add.image(x, y, "puff_cloud").setDepth(28).setTint(i % 2 === 0 ? 16347926 : 16707722).setDisplaySize(14, 14).setAlpha(0.95);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          alpha: 0,
          scaleX: p.scaleX * 1.6,
          scaleY: p.scaleY * 1.6,
          duration: 280 + Math.random() * 140,
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    showToast(msg) {
      this.toastText.setText(msg).setVisible(true).setAlpha(1);
      this.toastTimer = 2;
    }
    loadOrder(index) {
      this.orderIndex = index;
      this.currentOrder = getOrderForIndex(index);
      this.orderMatched = false;
      this.approving = false;
      this.shopOpen = false;
      this.shopOverlay.setVisible(false);
      this.stampContainer.setVisible(false);
      this.nodes = [];
      this.bonds = [];
      this.clearAllNodeVisuals();
      if (this.currentOrder.scarcityTrigger) {
        const st = this.currentOrder.scarcityTrigger;
        this.scarcity = {
          active: true,
          scarceIsotope: st.scarceIsotope,
          remainingStock: st.limit,
          maxStock: st.limit,
          timeLeft: st.durationSec,
          message: st.message
        };
      } else {
        this.scarcity = {
          active: false,
          scarceIsotope: null,
          remainingStock: 0,
          maxStock: 0,
          timeLeft: 0,
          message: ""
        };
      }
      this.orderCodeTxt.setText(this.currentOrder.code);
      this.orderTitleTxt.setText(`TARGET: ${this.currentOrder.title.toUpperCase()}`);
      this.orderSpecTxt.setText(this.currentOrder.subtitle);
      this.hintTxt.setText(this.currentOrder.hint);
      this.creditsTxt.setText(`${this.credits} CR`);
      this.progressTxt.setText(`ORDER ${this.orderIndex + 1}/10 \u2022 CLAMP LV.${this.clampLevel}`);
      this.refreshScarcityBanner();
      this.refreshToolButtons();
      this.recomputeMolecule();
    }
    recomputeMolecule() {
      this.analysis = analyzeMolecule(this.nodes, this.bonds);
      this.orderMatched = checkOrderMatch(this.analysis, this.currentOrder);
      this.refreshHudMetrics();
      this.refreshToolButtons();
      this.refreshVisuals();
      this.syncGlobalState();
    }
    refreshHudMetrics() {
      if (!this.iupacNameTxt) return;
      const name = this.analysis.displayName;
      const { compact } = this.layoutInfo;
      const fontSize = name.length > 24 ? compact ? 13 : 16 : name.length > 18 ? compact ? 14 : 18 : compact ? 16 : 21;
      this.iupacNameTxt.setFontSize(fontSize).setText(name);
      this.formulaTxt.setText(this.analysis.formula);
      this.familyTxt.setText(
        this.analysis.empty ? "IUPAC MONITOR" : this.orderMatched ? `MATCHED \u2022 ${this.analysis.family.toUpperCase()}` : this.analysis.family.toUpperCase()
      );
      this.familyTxt.setColor(this.orderMatched ? "#34d399" : this.analysis.connected ? "#38bdf8" : "#fb923c");
      if (this.analysis.empty || !this.analysis.connected) {
        this.bpValTxt.setText("-- \xB0C");
        this.octaneValTxt.setText("--");
      } else {
        this.bpValTxt.setText(`${this.analysis.boilingPointC.toFixed(1)} \xB0C`);
        this.octaneValTxt.setText(`${this.analysis.octaneRating} RON`);
      }
      const b = this.gaugeGfx.getData("bounds");
      if (!b) return;
      this.gaugeGfx.clear();
      const barH = b.compact ? 8 : 10;
      const bpY = b.bTop + (b.compact ? 32 : 38);
      const octY = b.bTop + (b.compact ? 66 : 80);
      this.gaugeGfx.fillStyle(1976635, 1);
      this.gaugeGfx.fillRoundedRect(b.x, bpY, b.w, barH, 4);
      if (!this.analysis.empty && this.analysis.connected) {
        const bpNorm = import_phaser3.default.Math.Clamp((this.analysis.boilingPointC + 165) / 290, 0.04, 1);
        this.gaugeGfx.fillStyle(3718648, 1);
        this.gaugeGfx.fillRoundedRect(b.x, bpY, b.w * bpNorm, barH, 4);
      }
      this.gaugeGfx.fillStyle(1976635, 1);
      this.gaugeGfx.fillRoundedRect(b.x, octY, b.w, barH, 4);
      if (!this.analysis.empty && this.analysis.connected) {
        const octNorm = import_phaser3.default.Math.Clamp(this.analysis.octaneRating / 120, 0.04, 1);
        const octColor = this.analysis.octaneRating >= 90 ? 1096065 : this.analysis.octaneRating >= 70 ? 16096779 : 16347926;
        this.gaugeGfx.fillStyle(octColor, 1);
        this.gaugeGfx.fillRoundedRect(b.x, octY, b.w * octNorm, barH, 4);
      }
    }
    refreshToolButtons() {
      if (!this.buildBtnBg) return;
      const drawToggle = (g, active, activeCol, borderCol) => {
        const r = g.getData("rect");
        if (!r) return;
        g.clear();
        g.fillStyle(active ? activeCol : 1976635, 1);
        g.fillRoundedRect(r.x, r.y, r.w, r.h, 7);
        g.lineStyle(active ? 2 : 1, active ? borderCol : 4674921, 1);
        g.strokeRoundedRect(r.x, r.y, r.w, r.h, 7);
      };
      drawToggle(this.buildBtnBg, this.tool === "build", 366185, 7268279);
      drawToggle(this.eraseBtnBg, this.tool === "erase", 14427686, 16557477);
      drawToggle(this.c12BtnBg, this.selectedIsotope === "C12", 165063, 8246268);
      drawToggle(this.c13BtnBg, this.selectedIsotope === "C13", 11817737, 16569165);
      const c12Label = this.scarcity.active && this.scarcity.scarceIsotope === "C12" ? `C12:${this.scarcity.remainingStock}` : "C-12";
      const c13Label = this.scarcity.active && this.scarcity.scarceIsotope === "C13" ? `C13:${this.scarcity.remainingStock}` : "C-13";
      this.c12BtnTxt.setText(c12Label);
      this.c13BtnTxt.setText(c13Label);
      const sz = this.approveBtnBg.getData("size");
      if (sz) {
        this.approveBtnBg.clear();
        if (this.orderMatched) {
          this.approveBtnBg.fillStyle(366185, 1);
          this.approveBtnBg.fillRoundedRect(-sz.w / 2, -sz.h / 2, sz.w, sz.h, 10);
          this.approveBtnBg.lineStyle(2.5, 7268279, 1);
          this.approveBtnBg.strokeRoundedRect(-sz.w / 2, -sz.h / 2, sz.w, sz.h, 10);
          this.approveBtnTxt.setText("STAMP\nAPPROVED!").setColor("#ffffff");
        } else {
          this.approveBtnBg.fillStyle(1976635, 1);
          this.approveBtnBg.fillRoundedRect(-sz.w / 2, -sz.h / 2, sz.w, sz.h, 10);
          this.approveBtnBg.lineStyle(1.5, 3359061, 1);
          this.approveBtnBg.strokeRoundedRect(-sz.w / 2, -sz.h / 2, sz.w, sz.h, 10);
          this.approveBtnTxt.setText("APPROVE\nORDER").setColor("#64748b");
        }
      }
    }
    refreshScarcityBanner() {
      if (!this.scarcity.active) {
        this.scarcityBanner.setVisible(false);
        return;
      }
      this.scarcityBanner.setVisible(true);
      const sec = Math.ceil(this.scarcity.timeLeft);
      this.scarcityTxt.setText(
        `${this.scarcity.message} (${this.scarcity.remainingStock} left \u2022 ${sec}s)`
      );
    }
    refreshVisuals() {
      const { cellSize } = this.layoutInfo;
      const carbonSize = cellSize * 0.56;
      const hSize = cellSize * 0.25;
      const hDist = cellSize * 0.41;
      this.bondGfx.clear();
      for (const node of this.nodes) {
        const vis = this.nodeVisuals.get(node.id);
        if (!vis) continue;
        const pos = this.gridToWorld(node.col, node.row);
        const occupiedAngles = [];
        let bondOrderSum = 0;
        for (const b of this.bonds) {
          if (b.a === node.id || b.b === node.id) {
            bondOrderSum += b.order;
            const otherId = b.a === node.id ? b.b : b.a;
            const other = this.nodes.find((n) => n.id === otherId);
            if (other) {
              occupiedAngles.push(Math.atan2(other.row - node.row, other.col - node.col));
            }
          }
        }
        const openH = Math.max(0, 4 - bondOrderSum);
        const cardinal = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
        const freeCardinal = cardinal.filter(
          (ang) => !occupiedAngles.some((occ) => Math.abs(import_phaser3.default.Math.Angle.Wrap(ang - occ)) < 0.35)
        );
        const chosenAngles = [];
        for (let i = 0; i < openH; i++) {
          if (i < freeCardinal.length) {
            chosenAngles.push(freeCardinal[i]);
          } else {
            chosenAngles.push(Math.PI / 4 + i * (Math.PI / 2));
          }
        }
        this.bondGfx.lineStyle(Math.max(2, cellSize * 0.035), 9741240, 0.9);
        for (let i = 0; i < 4; i++) {
          const hImg = vis.hydrogens[i];
          if (i < chosenAngles.length) {
            const ang = chosenAngles[i];
            const hx = pos.x + Math.cos(ang) * hDist;
            const hy = pos.y + Math.sin(ang) * hDist;
            this.bondGfx.lineBetween(pos.x, pos.y, hx, hy);
            hImg.setVisible(true).setPosition(hx, hy).setDisplaySize(hSize * vis.snapScale, hSize * vis.snapScale);
          } else {
            hImg.setVisible(false);
          }
        }
        vis.sprite.setPosition(pos.x, pos.y).setDisplaySize(carbonSize * vis.snapScale, carbonSize * vis.snapScale);
        vis.badge.setPosition(pos.x, pos.y).setFontSize(Math.max(10, Math.round(cellSize * 0.17)));
      }
      for (const b of this.bonds) {
        const na = this.nodes.find((n) => n.id === b.a);
        const nb = this.nodes.find((n) => n.id === b.b);
        if (!na || !nb) continue;
        const pa = this.gridToWorld(na.col, na.row);
        const pb = this.gridToWorld(nb.col, nb.row);
        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const offsets = b.order === 1 ? [0] : b.order === 2 ? [-5, 5] : [-8, 0, 8];
        for (const off of offsets) {
          const ox = nx * off;
          const oy = ny * off;
          this.bondGfx.lineStyle(Math.max(5, cellSize * 0.075), 3359061, 1);
          this.bondGfx.lineBetween(pa.x + ox, pa.y + oy, pb.x + ox, pb.y + oy);
          this.bondGfx.lineStyle(Math.max(2, cellSize * 0.028), this.orderMatched ? 3462041 : 1096065, 0.9);
          this.bondGfx.lineBetween(pa.x + ox, pa.y + oy, pb.x + ox, pb.y + oy);
        }
      }
    }
    triggerApprovedSequence() {
      this.approving = true;
      labAudio.playApprovedStamp();
      const baseReward = this.currentOrder.rewardCredits;
      const c13Bonus = this.analysis.c13Count * 25;
      const totalEarned = baseReward + c13Bonus;
      this.credits += totalEarned;
      this.score += totalEarned;
      if (this.score > this.bestScore) this.bestScore = this.score;
      if (this.orderIndex + 2 > this.highestOrder) this.highestOrder = this.orderIndex + 2;
      this.persistProgress();
      this.creditsTxt.setText(`${this.credits} CR`);
      for (const node of this.nodes) {
        const pos = this.gridToWorld(node.col, node.row);
        for (let i = 0; i < 10; i++) {
          const ang = Math.PI * 2 * i / 10 + Math.random() * 0.3;
          const dist = 28 + Math.random() * 44;
          const sp = this.add.image(pos.x, pos.y, "spark_dot").setDepth(29).setDisplaySize(14, 14).setAlpha(1);
          this.tweens.add({
            targets: sp,
            x: pos.x + Math.cos(ang) * dist,
            y: pos.y + Math.sin(ang) * dist,
            alpha: 0,
            duration: 550 + Math.random() * 250,
            ease: "Cubic.easeOut",
            onComplete: () => sp.destroy()
          });
        }
      }
      const { w, h } = this.layoutInfo;
      for (let side of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const sx = side < 0 ? 24 : w - 24;
          const sy = h * 0.48 + (Math.random() - 0.5) * 90;
          const cloud = this.add.image(sx, sy, "puff_cloud").setDepth(28).setAlpha(0.75).setDisplaySize(26, 26);
          this.tweens.add({
            targets: cloud,
            x: sx - side * (90 + Math.random() * 70),
            y: sy - 20 + (Math.random() - 0.5) * 40,
            scaleX: cloud.scaleX * 2.4,
            scaleY: cloud.scaleY * 2.4,
            alpha: 0,
            duration: 620 + Math.random() * 220,
            ease: "Quad.easeOut",
            onComplete: () => cloud.destroy()
          });
        }
      }
      this.stampContainer.removeAll(true).setVisible(true).setPosition(w / 2, h * 0.47).setScale(2.1).setAlpha(0);
      const stampBg = this.add.graphics();
      stampBg.fillStyle(16777215, 0.94);
      stampBg.fillRoundedRect(-150, -46, 300, 92, 12);
      stampBg.lineStyle(5, 366185, 1);
      stampBg.strokeRoundedRect(-150, -46, 300, 92, 12);
      const stampTxt = this.add.text(0, -6, "APPROVED", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "42px",
        color: "#059669",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const stampSub = this.add.text(0, 26, `${this.analysis.displayName} \u2022 +${totalEarned} CR`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#0f172a",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.stampContainer.add([stampBg, stampTxt, stampSub]);
      this.stampContainer.setAngle(-6);
      this.tweens.add({
        targets: this.stampContainer,
        scaleX: 1,
        scaleY: 1,
        alpha: 1,
        duration: 210,
        ease: "Back.easeOut"
      });
      this.time.delayedCall(950, () => {
        if (!this.scene.isActive("LabScene")) return;
        this.stampContainer.setVisible(false);
        this.shopOpen = true;
        this.renderShopOverlay(baseReward, c13Bonus);
        this.syncGlobalState();
      });
    }
    renderShopOverlay(baseReward, c13Bonus) {
      this.shopOverlay.removeAll(true).setVisible(true);
      const { w, h, compact } = this.layoutInfo;
      const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 988970, 0.58).setInteractive();
      const cardW = Math.min(w - 32, compact ? 520 : 580);
      const cardH = Math.min(h - 32, compact ? 290 : 350);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(16777215, 0.98);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      card.lineStyle(3, 366185, 1);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      const header = this.add.text(cx, cy - cardH / 2 + (compact ? 24 : 32), `ORDER APPROVED \u2022 ${this.currentOrder.title.toUpperCase()}`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "19px" : "24px",
        color: "#059669",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const rewardLine = this.add.text(
        cx,
        cy - cardH / 2 + (compact ? 50 : 64),
        `Earned +${baseReward} CR${c13Bonus > 0 ? `  |  C-13 Isotope Bonus +${c13Bonus} CR` : ""}  |  Bank: ${this.credits} CR`,
        {
          fontFamily: '"Space Mono", monospace',
          fontSize: compact ? "11px" : "13px",
          color: "#334155",
          fontStyle: "bold"
        }
      ).setOrigin(0.5);
      const shopBoxW = cardW - 44;
      const shopBoxH = compact ? 116 : 138;
      const shopY = cy - (compact ? 6 : 8);
      const shopBox = this.add.graphics();
      shopBox.fillStyle(15857145, 1);
      shopBox.fillRoundedRect(cx - shopBoxW / 2, shopY - shopBoxH / 2, shopBoxW, shopBoxH, 12);
      shopBox.lineStyle(1.5, 13358561, 1);
      shopBox.strokeRoundedRect(cx - shopBoxW / 2, shopY - shopBoxH / 2, shopBoxW, shopBoxH, 12);
      const clampImg = this.add.image(cx - shopBoxW / 2 + (compact ? 48 : 58), shopY, "precision_clamp").setDisplaySize(compact ? 72 : 92, compact ? 72 : 92);
      const nextClamp = CLAMP_LEVELS[this.clampLevel + 1];
      const curClamp = CLAMP_LEVELS[this.clampLevel];
      const infoX = cx - shopBoxW / 2 + (compact ? 96 : 118);
      const clampTitle = this.add.text(infoX, shopY - (compact ? 36 : 42), nextClamp ? nextClamp.name : "QUANTUM CLAMPS MAXED", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "16px" : "19px",
        color: "#0f172a",
        fontStyle: "bold"
      }).setOrigin(0, 0);
      const clampDesc = this.add.text(
        infoX,
        shopY - (compact ? 12 : 14),
        nextClamp ? `Speeds up carbon snap-alignment:
${curClamp.snapMs}ms \u2192 ${nextClamp.snapMs}ms (+wider magnetic snap)` : `Maximum precision unlocked (${curClamp.snapMs}ms snap-lock)!`,
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? "12px" : "14px",
          color: "#475569"
        }
      ).setOrigin(0, 0);
      const items = [
        backdrop,
        card,
        header,
        rewardLine,
        shopBox,
        clampImg,
        clampTitle,
        clampDesc
      ];
      if (nextClamp) {
        const canAfford = this.credits >= nextClamp.cost;
        const buyW = compact ? 116 : 132;
        const buyH = compact ? 42 : 48;
        const buyX = cx + shopBoxW / 2 - buyW / 2 - 14;
        const buyBg = this.add.graphics();
        buyBg.fillStyle(canAfford ? 165063 : 9741240, 1);
        buyBg.fillRoundedRect(buyX - buyW / 2, shopY - buyH / 2, buyW, buyH, 10);
        const buyTxt = this.add.text(buyX, shopY, `BUY
${nextClamp.cost} CR`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: compact ? "11px" : "13px",
          color: "#ffffff",
          fontStyle: "bold",
          align: "center"
        }).setOrigin(0.5);
        const buyHit = this.add.rectangle(buyX, shopY, buyW, buyH, 0, 0).setInteractive({ useHandCursor: canAfford });
        if (canAfford) {
          buyHit.on("pointerdown", () => {
            this.credits -= nextClamp.cost;
            this.clampLevel = nextClamp.level;
            labAudio.playUpgrade();
            this.persistProgress();
            this.creditsTxt.setText(`${this.credits} CR`);
            this.progressTxt.setText(`ORDER ${this.orderIndex + 1}/10 \u2022 CLAMP LV.${this.clampLevel}`);
            this.drawTrackGrid();
            this.renderShopOverlay(baseReward, c13Bonus);
          });
        }
        items.push(buyBg, buyTxt, buyHit);
      }
      const nextW = compact ? 210 : 240;
      const nextH = compact ? 44 : 52;
      const nextY = cy + cardH / 2 - (compact ? 36 : 44);
      const nextBg = this.add.graphics();
      nextBg.fillStyle(366185, 1);
      nextBg.fillRoundedRect(cx - nextW / 2, nextY - nextH / 2, nextW, nextH, 10);
      nextBg.lineStyle(2, 7268279, 1);
      nextBg.strokeRoundedRect(cx - nextW / 2, nextY - nextH / 2, nextW, nextH, 10);
      const nextTxt = this.add.text(cx, nextY, "NEXT FUEL ORDER \u2192", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "16px" : "19px",
        color: "#ffffff",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const nextHit = this.add.rectangle(cx, nextY, nextW, nextH, 0, 0).setInteractive({ useHandCursor: true });
      nextHit.on("pointerdown", () => {
        labAudio.playSnapClick(this.clampLevel);
        this.loadOrder(this.orderIndex + 1);
      });
      items.push(nextBg, nextTxt, nextHit);
      this.shopOverlay.add(items);
    }
    persistProgress() {
      saveProgress({
        bestScore: this.bestScore,
        highestOrder: this.highestOrder,
        clampLevel: this.clampLevel,
        muted: labAudio.isMuted()
      });
    }
    syncGlobalState() {
      updateGlobalGameState({
        screen: this.shopOpen ? "shop" : "playing",
        score: this.score,
        credits: this.credits,
        lives: 3,
        orderIndex: this.orderIndex,
        orderTitle: this.currentOrder.title,
        clampLevel: this.clampLevel,
        molecule: this.analysis,
        player: {
          tool: this.tool,
          selectedIsotope: this.selectedIsotope,
          carbonCount: this.nodes.length,
          bondCount: this.bonds.length
        }
      });
    }
    update(_time, delta) {
      const dt = delta / 1e3;
      this.elapsed += dt;
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastText.setVisible(false);
        } else if (this.toastTimer < 0.4) {
          this.toastText.setAlpha(this.toastTimer / 0.4);
        }
      }
      if (this.scarcity.active && !this.shopOpen && !this.approving) {
        this.scarcity.timeLeft -= dt;
        if (this.scarcity.timeLeft <= 0) {
          this.scarcity.active = false;
          this.refreshScarcityBanner();
          this.refreshToolButtons();
          this.showToast("Isotope supply replenished!");
        } else {
          this.refreshScarcityBanner();
        }
      }
      this.refreshVisuals();
      this.sparkGfx.clear();
      if (this.bonds.length > 0 && !this.shopOpen) {
        const speed = this.orderMatched ? 1.85 : 1.05;
        for (let i = 0; i < this.bonds.length; i++) {
          const b = this.bonds[i];
          const na = this.nodes.find((n) => n.id === b.a);
          const nb = this.nodes.find((n) => n.id === b.b);
          if (!na || !nb) continue;
          const pa = this.gridToWorld(na.col, na.row);
          const pb = this.gridToWorld(nb.col, nb.row);
          const t = (this.elapsed * speed + i * 0.31) % 1;
          const sx = import_phaser3.default.Math.Linear(pa.x, pb.x, t);
          const sy = import_phaser3.default.Math.Linear(pa.y, pb.y, t);
          this.sparkGfx.fillStyle(1096065, 0.45);
          this.sparkGfx.fillCircle(sx, sy, this.orderMatched ? 9 : 6.5);
          this.sparkGfx.fillStyle(3462041, 0.95);
          this.sparkGfx.fillCircle(sx, sy, this.orderMatched ? 5.5 : 4);
          this.sparkGfx.fillStyle(16777215, 1);
          this.sparkGfx.fillCircle(sx, sy, 2);
          if (b.order >= 2 || this.orderMatched) {
            const midX = (pa.x + pb.x) / 2 + Math.sin(this.elapsed * 22 + i * 3) * 3.5;
            const midY = (pa.y + pb.y) / 2 + Math.cos(this.elapsed * 20 + i * 2) * 3.5;
            this.sparkGfx.lineStyle(1.5, 7268279, 0.75);
            this.sparkGfx.lineBetween(pa.x, pa.y, midX, midY);
            this.sparkGfx.lineBetween(midX, midY, pb.x, pb.y);
          }
        }
      }
      if (this.orderMatched && !this.approving && !this.shopOpen) {
        const pulse = 1 + Math.sin(this.elapsed * 6) * 0.035;
        this.approveBtnContainer.setScale(pulse);
      } else {
        this.approveBtnContainer.setScale(1);
      }
    }
  };

  // src/main.ts
  var phaserGame = null;
  function initGame() {
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const config = {
      type: import_phaser4.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#e6eef5",
      scale: {
        mode: import_phaser4.default.Scale.RESIZE,
        autoCenter: import_phaser4.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [BootScene, TitleScene, LabScene]
    };
    phaserGame = new import_phaser4.default.Game(config);
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame?.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      state: sharedGameState,
      sim(seconds) {
        if (!phaserGame) return;
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = 1e3 / 60;
        for (let i = 0; i < steps; i++) {
          phaserGame.step(performance.now() + i * dt, dt);
        }
      },
      pause() {
        phaserGame?.scene.scenes.forEach((s) => {
          if (s.scene.isActive()) s.scene.pause();
        });
      },
      resume() {
        phaserGame?.scene.scenes.forEach((s) => {
          if (s.scene.isPaused()) s.scene.resume();
        });
      }
    };
  }
  var fontsReady = document.fonts?.ready ?? Promise.resolve();
  fontsReady.finally(() => {
    initGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVV2ZWpOVi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9jaGVtaXN0cnkudHMiLCAiLi4vc3JjL2dhbWVTdGF0ZUJyaWRnZS50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIiwgIi4uL3NyYy9vcmRlcnMudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IExhYlNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTGFiU2NlbmUnO1xuaW1wb3J0IHsgc2hhcmVkR2FtZVN0YXRlIH0gZnJvbSAnLi9nYW1lU3RhdGVCcmlkZ2UnO1xuXG5sZXQgcGhhc2VyR2FtZTogUGhhc2VyLkdhbWUgfCBudWxsID0gbnVsbDtcblxuZnVuY3Rpb24gaW5pdEdhbWUoKTogdm9pZCB7XG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpO1xuICBjb25zdCB3aWR0aCA9IGNvbnRhaW5lcj8uY2xpZW50V2lkdGggfHwgd2luZG93LmlubmVyV2lkdGggfHwgMTI4MDtcbiAgY29uc3QgaGVpZ2h0ID0gY29udGFpbmVyPy5jbGllbnRIZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoLFxuICAgIGhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZTZlZWY1JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBMYWJTY2VuZV0sXG4gIH07XG5cbiAgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lPy5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHNoYXJlZEdhbWVTdGF0ZSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICBpZiAoIXBoYXNlckdhbWUpIHJldHVybjtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gMTAwMCAvIDYwO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHBoYXNlckdhbWUuc3RlcChwZXJmb3JtYW5jZS5ub3coKSArIGkgKiBkdCwgZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBwaGFzZXJHYW1lPy5zY2VuZS5zY2VuZXMuZm9yRWFjaCgocykgPT4ge1xuICAgICAgICBpZiAocy5zY2VuZS5pc0FjdGl2ZSgpKSBzLnNjZW5lLnBhdXNlKCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIHBoYXNlckdhbWU/LnNjZW5lLnNjZW5lcy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICAgIGlmIChzLnNjZW5lLmlzUGF1c2VkKCkpIHMuc2NlbmUucmVzdW1lKCk7XG4gICAgICB9KTtcbiAgICB9LFxuICB9O1xufVxuXG4vLyBXYWl0IGZvciBjdXJhdGVkIG9mZmxpbmUgZm9udHMgdG8gbG9hZCBiZWZvcmUgcmVuZGVyaW5nIGNhbnZhcyB0eXBvZ3JhcGh5XG5jb25zdCBmb250c1JlYWR5ID0gZG9jdW1lbnQuZm9udHM/LnJlYWR5ID8/IFByb21pc2UucmVzb2x2ZSgpO1xuZm9udHNSZWFkeS5maW5hbGx5KCgpID0+IHtcbiAgaW5pdEdhbWUoKTtcbn0pO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRQcm9ncmVzcyB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IGxhYkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl93b3JrYmVuY2gnLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl93b3JrYmVuY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJib25fYzEyJywgJ2Fzc2V0cy9zcHJpdGVzL2NhcmJvbl9jMTIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJib25fYzEzJywgJ2Fzc2V0cy9zcHJpdGVzL2NhcmJvbl9jMTMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoeWRyb2dlbl9jYXAnLCAnYXNzZXRzL3Nwcml0ZXMvaHlkcm9nZW5fY2FwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJlY2lzaW9uX2NsYW1wJywgJ2Fzc2V0cy9zcHJpdGVzL3ByZWNpc2lvbl9jbGFtcC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBFbnN1cmUgY2xlYW4gcGFydGljbGUgdGV4dHVyZXMgZXhpc3Qgb25jZSBnbG9iYWxseVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NwYXJrX2RvdCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MzRkMzk5LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCA3KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCAzKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzcGFya19kb3QnLCAxNiwgMTYpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3B1ZmZfY2xvdWQnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZSgxNiwgMTYsIDE0KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdwdWZmX2Nsb3VkJywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3MgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgbG9hZFByb2dyZXNzKCkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzYXZlZFByb2dyZXNzJywgc2F2ZWQpO1xuICAgICAgbGFiQXVkaW8uc2V0TXV0ZWQoc2F2ZWQubXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2h5ZHJvY2FyYm9uX2hpZ2h3YXlfc2F2ZV92MSc7XG5jb25zdCBtZW1TdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmNvbnN0IERFRkFVTFRfUFJPR1JFU1M6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgaGlnaGVzdE9yZGVyOiAxLFxuICBjbGFtcExldmVsOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYWZlTG9jYWxHZXQoa2V5OiBzdHJpbmcpOiBzdHJpbmcgfCBudWxsIHtcbiAgdHJ5IHtcbiAgICByZXR1cm4gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1TdG9yZS5nZXQoa2V5KSA/PyBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbFNldChrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyk6IHZvaWQge1xuICBtZW1TdG9yZS5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsdWUpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgbG9jYWxTdG9yYWdlOyBtZW1vcnkgZmFsbGJhY2sgaXMgYWxyZWFkeSB1cGRhdGVkLlxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgbGV0IHJhdzogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgaWYgKHBmU3RvcmFnZSkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGZTdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCAzNTApKSxcbiAgICAgIF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSBzYWZlTG9jYWxHZXQoU1RPUkFHRV9LRVkpO1xuICAgIH1cbiAgICBpZiAoIXJhdykgcmV0dXJuIHsgLi4uREVGQVVMVF9QUk9HUkVTUyB9O1xuICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVkUHJvZ3Jlc3M+O1xuICAgIHJldHVybiB7XG4gICAgICBiZXN0U2NvcmU6IHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJyA/IHBhcnNlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgaGlnaGVzdE9yZGVyOiB0eXBlb2YgcGFyc2VkLmhpZ2hlc3RPcmRlciA9PT0gJ251bWJlcicgPyBwYXJzZWQuaGlnaGVzdE9yZGVyIDogMSxcbiAgICAgIGNsYW1wTGV2ZWw6IHR5cGVvZiBwYXJzZWQuY2xhbXBMZXZlbCA9PT0gJ251bWJlcicgPyBwYXJzZWQuY2xhbXBMZXZlbCA6IDAsXG4gICAgICBtdXRlZDogdHlwZW9mIHBhcnNlZC5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gcGFyc2VkLm11dGVkIDogZmFsc2UsXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9QUk9HUkVTUyB9O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlUHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHByb2dyZXNzKTtcbiAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChwZlN0b3JhZ2UpIHtcbiAgICBwZlN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCkuY2F0Y2goKCkgPT4ge1xuICAgICAgc2FmZUxvY2FsU2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgICB9KTtcbiAgfSBlbHNlIHtcbiAgICBzYWZlTG9jYWxTZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG4iLCAiLy8gUHJvY2VkdXJhbCBXZWIgQXVkaW8gc3ludGhlc2l6ZXIgKyBsb29waW5nIGxhYiBzeW50aGVzaXplciBCR01cblxuY2xhc3MgTGFiQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgc2V0TXV0ZWQobTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLm11dGVkID0gbTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtU3RhcnRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGVsID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtX2xhYi5tcDMnKTtcbiAgICAgIGVsLmxvb3AgPSB0cnVlO1xuICAgICAgZWwudm9sdW1lID0gMC4yODtcbiAgICAgIGVsLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICAgIGVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7XG4gICAgICAgIC8vIFdpbGwgcmV0cnkgb24gbmV4dCB1c2VyIGdlc3R1cmUgaWYgYmxvY2tlZFxuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21FbCA9IGVsO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWFkeSgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKCF0aGlzLmN0eCkgdGhpcy51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuY3R4IHx8IHRoaXMuY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB0aGlzLmN0eDtcbiAgfVxuXG4gIC8vIFJoeXRobWljIG1lY2hhbmljYWwgc25hcCBjbGljayB3aGVuIHBsYWNpbmcgYSBjYXJib24gYXRvbVxuICBwdWJsaWMgcGxheVNuYXBDbGljayhjbGFtcExldmVsID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmVhZHkoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIENyaXNwIG1ldGFsbGljIGNsaWNrIHRyYW5zaWVudFxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gNTIwICsgY2xhbXBMZXZlbCAqIDc1O1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE2MCwgbm93ICsgMC4wNDUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDUpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNTUpO1xuXG4gICAgLy8gU3VidGxlIGhpZ2ggbWVjaGFuaWNhbCBsb2NrIHRpY2tcbiAgICBjb25zdCB0aWNrID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCB0R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgdGljay50eXBlID0gJ3NpbmUnO1xuICAgIHRpY2suZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0NTAgKyBjbGFtcExldmVsICogMTIwLCBub3cgKyAwLjAxOCk7XG4gICAgdEdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjExLCBub3cgKyAwLjAxOCk7XG4gICAgdEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA0OCk7XG4gICAgdGljay5jb25uZWN0KHRHYWluKTtcbiAgICB0R2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgdGljay5zdGFydChub3cgKyAwLjAxOCk7XG4gICAgdGljay5zdG9wKG5vdyArIDAuMDUyKTtcbiAgfVxuXG4gIC8vIENyaXNwIHJhdGNoZXQvc3BhcmsgY2xpY2sgd2hlbiBjeWNsaW5nIHNpbmdsZSAtPiBkb3VibGUgLT4gdHJpcGxlIGJvbmRcbiAgcHVibGljIHBsYXlCb25kQ3ljbGUob3JkZXI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmVhZHkoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG5vdGVzID0gWzQ0MCwgNTg3LjMzLCA3ODMuOTldO1xuICAgIGNvbnN0IGZyZXEgPSBub3Rlc1sob3JkZXIgLSAxKSAlIDNdO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMS4xOCwgbm93ICsgMC4wNyk7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMjAwLCBub3cpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDg1KTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wOSk7XG4gIH1cblxuICAvLyBUaW55IGNvbWJ1c3Rpb24gcHVmZiAvIGZpenpsZSB3aGVuIGF0dGVtcHRpbmcgYW4gdW5zdGFibGUgPjQtYm9uZCBhcnJhbmdlbWVudFxuICBwdWJsaWMgcGxheUNvbWJ1c3Rpb25QdWZmKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmVhZHkoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFNob3J0IGZpbHRlcmVkIG5vaXNlIGJ1cnN0IChwdWZmISlcbiAgICBjb25zdCBzYW1wbGVDb3VudCA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjIyKTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIHNhbXBsZUNvdW50LCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGVudiA9IE1hdGgucG93KDEgLSBpIC8gc2FtcGxlQ291bnQsIDEuOCk7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBlbnY7XG4gICAgfVxuXG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY4MCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTkwLCBub3cgKyAwLjIpO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMS4yO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjIpO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAvLyBTb2Z0IGxvdyB0aHVtcFxuICAgIGNvbnN0IHRodW1wID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCB0R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgdGh1bXAudHlwZSA9ICdzaW5lJztcbiAgICB0aHVtcC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTUwLCBub3cpO1xuICAgIHRodW1wLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDUyLCBub3cgKyAwLjEyKTtcbiAgICB0R2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyk7XG4gICAgdEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEzKTtcbiAgICB0aHVtcC5jb25uZWN0KHRHYWluKTtcbiAgICB0R2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgdGh1bXAuc3RhcnQobm93KTtcbiAgICB0aHVtcC5zdG9wKG5vdyArIDAuMTQpO1xuICB9XG5cbiAgLy8gSGlzc2luZyBwcmVzc3VyaXplZCBzdGVhbSB2YWx2ZSArIGJyaWdodCBjaGVtaWNhbCBjYXNjYWRlIGNoaW1lIHdoZW4gc3RhbXBpbmcgQVBQUk9WRURcbiAgcHVibGljIHBsYXlBcHByb3ZlZFN0YW1wKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmVhZHkoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIDEuIEluZHVzdHJpYWwgc3RhbXAgdGh1ZFxuICAgIGNvbnN0IHRodWQgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IHRodWRHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICB0aHVkLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIHRodWQuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE4NSwgbm93KTtcbiAgICB0aHVkLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDU1LCBub3cgKyAwLjExKTtcbiAgICB0aHVkR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMywgbm93KTtcbiAgICB0aHVkR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTIpO1xuICAgIHRodWQuY29ubmVjdCh0aHVkR2Fpbik7XG4gICAgdGh1ZEdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIHRodWQuc3RhcnQobm93KTtcbiAgICB0aHVkLnN0b3Aobm93ICsgMC4xMyk7XG5cbiAgICAvLyAyLiBIaXNzaW5nIHN0ZWFtIHZhbHZlIHJlbGVhc2UgKGhpZ2hwYXNzIHdoaXRlIG5vaXNlIGVudmVsb3BlKVxuICAgIGNvbnN0IGhpc3NMZW4gPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC41NSk7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBoaXNzTGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGhpc3NMZW47IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBoaXNzTGVuO1xuICAgICAgY29uc3QgZW52ID0gTWF0aC5zaW4oTWF0aC5taW4oMSwgdCAqIDUpICogKE1hdGguUEkgLyAyKSkgKiBNYXRoLnBvdygxIC0gdCwgMS40KTtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGVudjtcbiAgICB9XG4gICAgY29uc3QgaGlzcyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBoaXNzLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGhwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGhwLnR5cGUgPSAnaGlnaHBhc3MnO1xuICAgIGhwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAwLCBub3cgKyAwLjA1KTtcbiAgICBocC5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0MjAwLCBub3cgKyAwLjUyKTtcblxuICAgIGNvbnN0IGhpc3NHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBoaXNzR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIG5vdyArIDAuMDUpO1xuICAgIGhpc3NHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC42KTtcblxuICAgIGhpc3MuY29ubmVjdChocCk7XG4gICAgaHAuY29ubmVjdChoaXNzR2Fpbik7XG4gICAgaGlzc0dhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIGhpc3Muc3RhcnQobm93ICsgMC4wNSk7XG5cbiAgICAvLyAzLiBVcGJlYXQgZW1lcmFsZCBjaGVtaWNhbCBjYXNjYWRlIGFycGVnZ2lvIChDNSAtIEU1IC0gRzUgLSBDNilcbiAgICBjb25zdCBjaG9yZCA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyAwLjA4ICsgaWR4ICogMC4wNzU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuMzQpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuMzUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlFcmFzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnJlYWR5KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTcwLCBub3cgKyAwLjA2NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDc1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VXBncmFkZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnJlYWR5KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTg3LjMzLCA4ODAsIDExNzQuNjZdO1xuICAgIG5vdGVzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDY7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTUsIHQpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjIyKTtcbiAgICAgIG9zYy5jb25uZWN0KGcpO1xuICAgICAgZy5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yNCk7XG4gICAgfSk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGxhYkF1ZGlvID0gbmV3IExhYkF1ZGlvTWFuYWdlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxhYkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgdXBkYXRlR2xvYmFsR2FtZVN0YXRlIH0gZnJvbSAnLi4vZ2FtZVN0YXRlQnJpZGdlJztcblxuaW50ZXJmYWNlIERlbW9DYXJib24ge1xuICByeDogbnVtYmVyO1xuICByeTogbnVtYmVyO1xuICBpc290b3BlOiAnQzEyJyB8ICdDMTMnO1xuICBzcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtb2xlY3VsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzcGFya0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZUdyb3VwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFydEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZGVtb0NhcmJvbnM6IERlbW9DYXJib25bXSA9IFtdO1xuICBwcml2YXRlIGRlbW9Cb25kczogQXJyYXk8W251bWJlciwgbnVtYmVyLCBudW1iZXJdPiA9IFtdO1xuICBwcml2YXRlIGRlbW9IeWRyb2dlbnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgX3N0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5fc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIHVwZGF0ZUdsb2JhbEdhbWVTdGF0ZSh7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGNyZWRpdHM6IDAsXG4gICAgICBvcmRlckluZGV4OiAwLFxuICAgICAgb3JkZXJUaXRsZTogJ1RpdGxlIFNjcmVlbicsXG4gICAgfSk7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2Uod2lkdGggLyAyLCBoZWlnaHQgLyAyLCAnbGFiX3dvcmtiZW5jaCcpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tb2xlY3VsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zcGFya0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBTaG93Y2FzZSBtb2xlY3VsZTogSXNvcGVudGFuZSAoMi1tZXRoeWxidXRhbmUpIGZsb2F0aW5nIHNtb290aGx5IG9uIHRoZSBicmlnaHQgbGFiIHRyYWNrXG4gICAgdGhpcy5kZW1vQ2FyYm9ucyA9IFtcbiAgICAgIHsgcng6IC0xLjUsIHJ5OiAwLjM1LCBpc290b3BlOiAnQzEyJyB9LFxuICAgICAgeyByeDogLTAuNSwgcnk6IDAuMzUsIGlzb3RvcGU6ICdDMTInIH0sXG4gICAgICB7IHJ4OiAwLjUsIHJ5OiAwLjM1LCBpc290b3BlOiAnQzEzJyB9LFxuICAgICAgeyByeDogMS41LCByeTogMC4zNSwgaXNvdG9wZTogJ0MxMicgfSxcbiAgICAgIHsgcng6IC0wLjUsIHJ5OiAtMC42NSwgaXNvdG9wZTogJ0MxMicgfSxcbiAgICBdO1xuICAgIHRoaXMuZGVtb0JvbmRzID0gW1xuICAgICAgWzAsIDEsIDFdLFxuICAgICAgWzEsIDIsIDFdLFxuICAgICAgWzIsIDMsIDFdLFxuICAgICAgWzEsIDQsIDFdLFxuICAgIF07XG5cbiAgICB0aGlzLmRlbW9IeWRyb2dlbnMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5kZW1vQ2FyYm9ucykge1xuICAgICAgYy5zcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBjLmlzb3RvcGUgPT09ICdDMTMnID8gJ2NhcmJvbl9jMTMnIDogJ2NhcmJvbl9jMTInKS5zZXREZXB0aCg0KTtcbiAgICB9XG4gICAgLy8gMTIgaHlkcm9nZW4gY2FwcyBhcm91bmQgaXNvcGVudGFuZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgdGhpcy5kZW1vSHlkcm9nZW5zLnB1c2godGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2h5ZHJvZ2VuX2NhcCcpLnNldERlcHRoKDMpKTtcbiAgICB9XG5cbiAgICAvLyBUaXRsZSBCYW5uZXIgJiBTdGFydCBCdXR0b25cbiAgICB0aGlzLnRpdGxlR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjUpO1xuXG4gICAgdGhpcy5idWlsZFRpdGxlVUkoKTtcbiAgICB0aGlzLmxheW91dCh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnVGl0bGVTY2VuZScpKSByZXR1cm47XG4gICAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgcXVpY2sgc3RhcnRcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMubGF1bmNoTGFiKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5sYXVuY2hMYWIoKSk7XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXJ0R2FtZSA9ICgpID0+IHRoaXMubGF1bmNoTGFiKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlVUkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUdyb3VwLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnN0YXJ0QnRuLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzAwO1xuXG4gICAgLy8gQ3Jpc3AgYnJpZ2h0IHNjaWVudGlmaWMgaGVhZGVyIHBsYXRlXG4gICAgY29uc3QgcGxhdGVXID0gTWF0aC5taW4odyAtIDQwLCBjb21wYWN0ID8gNDcwIDogNjIwKTtcbiAgICBjb25zdCBwbGF0ZUggPSBjb21wYWN0ID8gOTIgOiAxMjQ7XG4gICAgY29uc3QgcGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBsYXRlLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45Mik7XG4gICAgcGxhdGUuZmlsbFJvdW5kZWRSZWN0KC1wbGF0ZVcgLyAyLCAtcGxhdGVIIC8gMiwgcGxhdGVXLCBwbGF0ZUgsIDE2KTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMywgMHgwZjc2NmUsIDAuODUpO1xuICAgIHBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KC1wbGF0ZVcgLyAyLCAtcGxhdGVIIC8gMiwgcGxhdGVXLCBwbGF0ZUgsIDE2KTtcblxuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIGNvbXBhY3QgPyAtMzAgOiAtNDAsICdPUkdBTklDIENIRU1JU1RSWSBQVVpaTEUgTEFCJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyMwNTk2NjknLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCBjb21wYWN0ID8gMiA6IDIsICdIWURST0NBUkJPTiBISUdIV0FZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI4cHgnIDogJzQycHgnLFxuICAgICAgICBjb2xvcjogJyMwZjE3MmEnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgY29tcGFjdCA/IDMwIDogNDAsICdTbmFwIENhcmJvbiBCYWNrYm9uZXMgXHUyMDIyIEJhbGFuY2UgNCBCb25kcyBcdTIwMjIgRnVsZmlsbCBGdWVsIE9yZGVycycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjNDc1NTY5JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aXRsZUdyb3VwLmFkZChbcGxhdGUsIGJhZGdlLCB0aXRsZSwgc3ViXSk7XG5cbiAgICAvLyBQcmltYXJ5IFN0YXJ0IENUQSBidXR0b25cbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDIyMCA6IDI2MDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ4IDogNTg7XG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdCdG4gPSAoaG92ZXJlZDogYm9vbGVhbikgPT4ge1xuICAgICAgYnRuQmcuY2xlYXIoKTtcbiAgICAgIGJ0bkJnLmZpbGxTdHlsZShob3ZlcmVkID8gMHgwNDc4NTcgOiAweDA1OTY2OSwgMSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEyKTtcbiAgICAgIGJ0bkJnLmxpbmVTdHlsZSgyLCAweDZlZTdiNywgMSk7XG4gICAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTIpO1xuICAgIH07XG4gICAgZHJhd0J0bihmYWxzZSk7XG5cbiAgICBjb25zdCBidG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVEFSVCBTWU5USEVTSVMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMThweCcgOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIGJ0blcsIGJ0bkgsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGhpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3QnRuKHRydWUpKTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3QnRuKGZhbHNlKSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMubGF1bmNoTGFiKCkpO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGQoW2J0bkJnLCBidG5UZXh0LCBoaXRdKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmcud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIHRoaXMuYmcuaGVpZ2h0O1xuICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGNvdmVyU2NhbGUpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcwMDtcbiAgICB0aGlzLmJ1aWxkVGl0bGVVSSgpO1xuICAgIHRoaXMudGl0bGVHcm91cC5zZXRQb3NpdGlvbih3IC8gMiwgY29tcGFjdCA/IDY0IDogTWF0aC5tYXgoOTIsIGggKiAwLjE2KSk7XG4gICAgdGhpcy5zdGFydEJ0bi5zZXRQb3NpdGlvbih3IC8gMiwgaCAtIChjb21wYWN0ID8gNDggOiA3NCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXVuY2hMYWIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuX3N0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5fc3RhcnRpbmcgPSB0cnVlO1xuICAgIGxhYkF1ZGlvLnVubG9jaygpO1xuICAgIGxhYkF1ZGlvLnBsYXlTbmFwQ2xpY2soMik7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnTGFiU2NlbmUnKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGRlbHRhIC8gMTAwMDtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcwMDtcblxuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoICogKGNvbXBhY3QgPyAwLjU0IDogMC41MykgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjgpICogNTtcbiAgICBjb25zdCBzcGFjaW5nID0gTWF0aC5taW4odyAqIDAuMTYsIGggKiAwLjIyLCBjb21wYWN0ID8gNzYgOiAxMDgpO1xuICAgIGNvbnN0IGNhcmJvblNpemUgPSBzcGFjaW5nICogMC41NjtcbiAgICBjb25zdCBoU2l6ZSA9IHNwYWNpbmcgKiAwLjI2O1xuICAgIGNvbnN0IGhEaXN0ID0gc3BhY2luZyAqIDAuNDI7XG5cbiAgICBjb25zdCBwb3NpdGlvbnMgPSB0aGlzLmRlbW9DYXJib25zLm1hcCgoYykgPT4gKHtcbiAgICAgIHg6IGN4ICsgYy5yeCAqIHNwYWNpbmcsXG4gICAgICB5OiBjeSArIGMucnkgKiBzcGFjaW5nLFxuICAgIH0pKTtcblxuICAgIHRoaXMubW9sZWN1bGVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnNwYXJrR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBEcmF3IGh5ZHJvZ2VucyBhcm91bmQgZWFjaCBjYXJib24gaW4gZGVtbyBpc29wZW50YW5lXG4gICAgY29uc3QgaEFuZ2xlczogbnVtYmVyW11bXSA9IFtcbiAgICAgIFtNYXRoLlBJLCAtTWF0aC5QSSAvIDIsIE1hdGguUEkgLyAyXSwgLy8gQzBcbiAgICAgIFtNYXRoLlBJIC8gMl0sIC8vIEMxIChicmFuY2hlZClcbiAgICAgIFstTWF0aC5QSSAvIDIsIE1hdGguUEkgLyAyXSwgLy8gQzJcbiAgICAgIFswLCAtTWF0aC5QSSAvIDIsIE1hdGguUEkgLyAyXSwgLy8gQzNcbiAgICAgIFstTWF0aC5QSSAvIDIsIE1hdGguUEksIDBdLCAvLyBDNCAobWV0aHlsIGJyYW5jaClcbiAgICBdO1xuXG4gICAgbGV0IGhJZHggPSAwO1xuICAgIHRoaXMubW9sZWN1bGVHZngubGluZVN0eWxlKE1hdGgubWF4KDIsIHNwYWNpbmcgKiAwLjAzNSksIDB4OTRhM2I4LCAwLjkpO1xuICAgIHBvc2l0aW9ucy5mb3JFYWNoKChwLCBjaSkgPT4ge1xuICAgICAgZm9yIChjb25zdCBhbmcgb2YgaEFuZ2xlc1tjaV0pIHtcbiAgICAgICAgY29uc3QgaHggPSBwLnggKyBNYXRoLmNvcyhhbmcpICogaERpc3Q7XG4gICAgICAgIGNvbnN0IGh5ID0gcC55ICsgTWF0aC5zaW4oYW5nKSAqIGhEaXN0O1xuICAgICAgICB0aGlzLm1vbGVjdWxlR2Z4LmxpbmVCZXR3ZWVuKHAueCwgcC55LCBoeCwgaHkpO1xuICAgICAgICBjb25zdCBoSW1nID0gdGhpcy5kZW1vSHlkcm9nZW5zW2hJZHgrK107XG4gICAgICAgIGlmIChoSW1nKSB7XG4gICAgICAgICAgaEltZy5zZXRQb3NpdGlvbihoeCwgaHkpLnNldERpc3BsYXlTaXplKGhTaXplLCBoU2l6ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIERyYXcgQy1DIGJvbmRzIGFuZCByaXBwbGluZyBncmVlbiBlbGVjdHJpYyBzcGFya3NcbiAgICBmb3IgKGxldCBiaSA9IDA7IGJpIDwgdGhpcy5kZW1vQm9uZHMubGVuZ3RoOyBiaSsrKSB7XG4gICAgICBjb25zdCBbYSwgYl0gPSB0aGlzLmRlbW9Cb25kc1tiaV07XG4gICAgICBjb25zdCBwYSA9IHBvc2l0aW9uc1thXTtcbiAgICAgIGNvbnN0IHBiID0gcG9zaXRpb25zW2JdO1xuXG4gICAgICB0aGlzLm1vbGVjdWxlR2Z4LmxpbmVTdHlsZShNYXRoLm1heCg2LCBzcGFjaW5nICogMC4wODUpLCAweDMzNDE1NSwgMSk7XG4gICAgICB0aGlzLm1vbGVjdWxlR2Z4LmxpbmVCZXR3ZWVuKHBhLngsIHBhLnksIHBiLngsIHBiLnkpO1xuICAgICAgdGhpcy5tb2xlY3VsZUdmeC5saW5lU3R5bGUoTWF0aC5tYXgoMiwgc3BhY2luZyAqIDAuMDI4KSwgMHgxMGI5ODEsIDAuODUpO1xuICAgICAgdGhpcy5tb2xlY3VsZUdmeC5saW5lQmV0d2VlbihwYS54LCBwYS55LCBwYi54LCBwYi55KTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZWxlY3RyaWMgc3BhcmsgcmlwcGxlXG4gICAgICBjb25zdCB0ID0gKHRoaXMuZWxhcHNlZCAqIDEuMTUgKyBiaSAqIDAuMjcpICUgMTtcbiAgICAgIGNvbnN0IHN4ID0gUGhhc2VyLk1hdGguTGluZWFyKHBhLngsIHBiLngsIHQpO1xuICAgICAgY29uc3Qgc3kgPSBQaGFzZXIuTWF0aC5MaW5lYXIocGEueSwgcGIueSwgdCk7XG4gICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxTdHlsZSgweDM0ZDM5OSwgMC45KTtcbiAgICAgIHRoaXMuc3BhcmtHZnguZmlsbENpcmNsZShzeCwgc3ksIE1hdGgubWF4KDQsIHNwYWNpbmcgKiAwLjA1NSkpO1xuICAgICAgdGhpcy5zcGFya0dmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgdGhpcy5zcGFya0dmeC5maWxsQ2lyY2xlKHN4LCBzeSwgTWF0aC5tYXgoMiwgc3BhY2luZyAqIDAuMDI1KSk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gY2FyYm9uIHNwcml0ZXNcbiAgICB0aGlzLmRlbW9DYXJib25zLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICAgIGMuc3ByaXRlPy5zZXRQb3NpdGlvbihwb3NpdGlvbnNbaV0ueCwgcG9zaXRpb25zW2ldLnkpLnNldERpc3BsYXlTaXplKGNhcmJvblNpemUsIGNhcmJvblNpemUpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBCb25kRWRnZSwgQ2FyYm9uTm9kZSwgRnVlbE9yZGVyLCBNb2xlY3VsZUFuYWx5c2lzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFJPT1RfTkFNRVM6IFJlY29yZDxudW1iZXIsIHN0cmluZz4gPSB7XG4gIDE6ICdtZXRoJyxcbiAgMjogJ2V0aCcsXG4gIDM6ICdwcm9wJyxcbiAgNDogJ2J1dCcsXG4gIDU6ICdwZW50JyxcbiAgNjogJ2hleCcsXG4gIDc6ICdoZXB0JyxcbiAgODogJ29jdCcsXG4gIDk6ICdub24nLFxuICAxMDogJ2RlYycsXG4gIDExOiAndW5kZWMnLFxuICAxMjogJ2RvZGVjJyxcbn07XG5cbmNvbnN0IE1VTFRJUExJRVJTOiBSZWNvcmQ8bnVtYmVyLCBzdHJpbmc+ID0ge1xuICAxOiAnJyxcbiAgMjogJ2RpJyxcbiAgMzogJ3RyaScsXG4gIDQ6ICd0ZXRyYScsXG4gIDU6ICdwZW50YScsXG4gIDY6ICdoZXhhJyxcbn07XG5cbmNvbnN0IFNVQlNDUklQVFM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gICcwJzogJ1x1MjA4MCcsXG4gICcxJzogJ1x1MjA4MScsXG4gICcyJzogJ1x1MjA4MicsXG4gICczJzogJ1x1MjA4MycsXG4gICc0JzogJ1x1MjA4NCcsXG4gICc1JzogJ1x1MjA4NScsXG4gICc2JzogJ1x1MjA4NicsXG4gICc3JzogJ1x1MjA4NycsXG4gICc4JzogJ1x1MjA4OCcsXG4gICc5JzogJ1x1MjA4OScsXG59O1xuXG5mdW5jdGlvbiB0b1N1YnNjcmlwdChuOiBudW1iZXIpOiBzdHJpbmcge1xuICByZXR1cm4gU3RyaW5nKG4pXG4gICAgLnNwbGl0KCcnKVxuICAgIC5tYXAoKGNoKSA9PiBTVUJTQ1JJUFRTW2NoXSA/PyBjaClcbiAgICAuam9pbignJyk7XG59XG5cbmNvbnN0IENPTU1PTl9BTElBU0VTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICAnMi1tZXRoeWxwcm9wYW5lJzogJ0lzb2J1dGFuZScsXG4gICcyLW1ldGh5bGJ1dGFuZSc6ICdJc29wZW50YW5lJyxcbiAgJzIsMi1kaW1ldGh5bHByb3BhbmUnOiAnTmVvcGVudGFuZScsXG4gICcyLW1ldGh5bHByb3BlbmUnOiAnSXNvYnV0ZW5lJyxcbiAgJ2V0aGVuZSc6ICdFdGh5bGVuZScsXG4gICdldGh5bmUnOiAnQWNldHlsZW5lJyxcbn07XG5cbi8vIEV4cGVyaW1lbnRhbCBwaHlzaWNhbCBwcm9wZXJ0aWVzIChCb2lsaW5nIFBvaW50IFx1MDBCMEMsIFJlc2VhcmNoIE9jdGFuZSBOdW1iZXIpXG5jb25zdCBLTk9XTl9QUk9QRVJUSUVTOiBSZWNvcmQ8c3RyaW5nLCB7IGJwOiBudW1iZXI7IHJvbjogbnVtYmVyIH0+ID0ge1xuICAnbWV0aGFuZSc6IHsgYnA6IC0xNjEuNSwgcm9uOiAxMjAgfSxcbiAgJ2V0aGFuZSc6IHsgYnA6IC04OC42LCByb246IDExNSB9LFxuICAncHJvcGFuZSc6IHsgYnA6IC00Mi4xLCByb246IDExMiB9LFxuICAnYnV0YW5lJzogeyBicDogLTAuNSwgcm9uOiA5NCB9LFxuICAnMi1tZXRoeWxwcm9wYW5lJzogeyBicDogLTExLjcsIHJvbjogMTAyIH0sXG4gICdwZW50YW5lJzogeyBicDogMzYuMSwgcm9uOiA2MiB9LFxuICAnMi1tZXRoeWxidXRhbmUnOiB7IGJwOiAyNy44LCByb246IDkyIH0sXG4gICcyLDItZGltZXRoeWxwcm9wYW5lJzogeyBicDogOS41LCByb246IDg1IH0sXG4gICdoZXhhbmUnOiB7IGJwOiA2OC43LCByb246IDI1IH0sXG4gICcyLW1ldGh5bHBlbnRhbmUnOiB7IGJwOiA2MC4zLCByb246IDczIH0sXG4gICczLW1ldGh5bHBlbnRhbmUnOiB7IGJwOiA2My4zLCByb246IDc1IH0sXG4gICcyLDItZGltZXRoeWxidXRhbmUnOiB7IGJwOiA0OS43LCByb246IDkyIH0sXG4gICcyLDMtZGltZXRoeWxidXRhbmUnOiB7IGJwOiA1OC4wLCByb246IDEwMyB9LFxuICAnaGVwdGFuZSc6IHsgYnA6IDk4LjQsIHJvbjogMCB9LFxuICAnb2N0YW5lJzogeyBicDogMTI1LjYsIHJvbjogLTE4IH0sXG4gICdldGhlbmUnOiB7IGJwOiAtMTAzLjcsIHJvbjogMTAwIH0sXG4gICdwcm9wZW5lJzogeyBicDogLTQ3LjYsIHJvbjogMTAyIH0sXG4gICcxLWJ1dGVuZSc6IHsgYnA6IC02LjMsIHJvbjogOTcgfSxcbiAgJzItYnV0ZW5lJzogeyBicDogMy43LCByb246IDEwMCB9LFxuICAnMi1tZXRoeWxwcm9wZW5lJzogeyBicDogLTYuOSwgcm9uOiAxMDUgfSxcbiAgJzEtcGVudGVuZSc6IHsgYnA6IDMwLjAsIHJvbjogOTEgfSxcbiAgJzItcGVudGVuZSc6IHsgYnA6IDM2LjksIHJvbjogOTggfSxcbiAgJzEsMy1idXRhZGllbmUnOiB7IGJwOiAtNC40LCByb246IDEwNCB9LFxuICAnZXRoeW5lJzogeyBicDogLTg0LjAsIHJvbjogOTUgfSxcbiAgJ3Byb3B5bmUnOiB7IGJwOiAtMjMuMiwgcm9uOiA5NiB9LFxuICAnMS1idXR5bmUnOiB7IGJwOiA4LjEsIHJvbjogOTUgfSxcbiAgJzItYnV0eW5lJzogeyBicDogMjcuMCwgcm9uOiA5OSB9LFxuICAnMS1wZW50eW5lJzogeyBicDogNDAuMiwgcm9uOiA4OSB9LFxuICAnMi1wZW50eW5lJzogeyBicDogNTYuMSwgcm9uOiA5NCB9LFxuICAnY3ljbG9idXRhbmUnOiB7IGJwOiAxMi41LCByb246IDk4IH0sXG4gICdjeWNsb2J1dGVuZSc6IHsgYnA6IDIuMCwgcm9uOiAxMDEgfSxcbiAgJ2N5Y2xvcGVudGFuZSc6IHsgYnA6IDQ5LjMsIHJvbjogMTAxIH0sXG4gICdjeWNsb2hleGFuZSc6IHsgYnA6IDgwLjcsIHJvbjogODMgfSxcbiAgJ2N5Y2xvaGV4ZW5lJzogeyBicDogODMuMCwgcm9uOiA4NCB9LFxuICAnbWV0aHlsY3ljbG9idXRhbmUnOiB7IGJwOiAzNi4zLCByb246IDk2IH0sXG59O1xuXG5pbnRlcmZhY2UgQWRqRW50cnkge1xuICB0bzogc3RyaW5nO1xuICBvcmRlcjogMSB8IDIgfCAzO1xufVxuXG5mdW5jdGlvbiBidWlsZEFkaihub2RlczogQ2FyYm9uTm9kZVtdLCBib25kczogQm9uZEVkZ2VbXSk6IE1hcDxzdHJpbmcsIEFkakVudHJ5W10+IHtcbiAgY29uc3QgYWRqID0gbmV3IE1hcDxzdHJpbmcsIEFkakVudHJ5W10+KCk7XG4gIGZvciAoY29uc3QgbiBvZiBub2RlcykgYWRqLnNldChuLmlkLCBbXSk7XG4gIGZvciAoY29uc3QgYiBvZiBib25kcykge1xuICAgIGlmIChhZGouaGFzKGIuYSkgJiYgYWRqLmhhcyhiLmIpKSB7XG4gICAgICBhZGouZ2V0KGIuYSkhLnB1c2goeyB0bzogYi5iLCBvcmRlcjogYi5vcmRlciB9KTtcbiAgICAgIGFkai5nZXQoYi5iKSEucHVzaCh7IHRvOiBiLmEsIG9yZGVyOiBiLm9yZGVyIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gYWRqO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q2FyYm9uQm9uZE9yZGVyU3VtKG5vZGVJZDogc3RyaW5nLCBib25kczogQm9uZEVkZ2VbXSk6IG51bWJlciB7XG4gIGxldCBzdW0gPSAwO1xuICBmb3IgKGNvbnN0IGIgb2YgYm9uZHMpIHtcbiAgICBpZiAoYi5hID09PSBub2RlSWQgfHwgYi5iID09PSBub2RlSWQpIHN1bSArPSBiLm9yZGVyO1xuICB9XG4gIHJldHVybiBzdW07XG59XG5cbmZ1bmN0aW9uIGlzQ29ubmVjdGVkKG5vZGVzOiBDYXJib25Ob2RlW10sIGFkajogTWFwPHN0cmluZywgQWRqRW50cnlbXT4pOiBib29sZWFuIHtcbiAgaWYgKG5vZGVzLmxlbmd0aCA8PSAxKSByZXR1cm4gdHJ1ZTtcbiAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBxdWV1ZTogc3RyaW5nW10gPSBbbm9kZXNbMF0uaWRdO1xuICB2aXNpdGVkLmFkZChub2Rlc1swXS5pZCk7XG4gIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgY29uc3QgY3VyID0gcXVldWUuc2hpZnQoKSE7XG4gICAgZm9yIChjb25zdCBlZGdlIG9mIGFkai5nZXQoY3VyKSA/PyBbXSkge1xuICAgICAgaWYgKCF2aXNpdGVkLmhhcyhlZGdlLnRvKSkge1xuICAgICAgICB2aXNpdGVkLmFkZChlZGdlLnRvKTtcbiAgICAgICAgcXVldWUucHVzaChlZGdlLnRvKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHZpc2l0ZWQuc2l6ZSA9PT0gbm9kZXMubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiBmaW5kUHJpbWFyeUN5Y2xlKG5vZGVzOiBDYXJib25Ob2RlW10sIGFkajogTWFwPHN0cmluZywgQWRqRW50cnlbXT4pOiBzdHJpbmdbXSB8IG51bGwge1xuICAvLyBGaW5kIGEgc2ltcGxlIGN5Y2xlIHZpYSBERlNcbiAgY29uc3QgcGFyZW50ID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZyB8IG51bGw+KCk7XG4gIGNvbnN0IHN0YXRlID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTsgLy8gMCB1bnZpc2l0ZWQsIDEgdmlzaXRpbmcsIDIgZG9uZVxuICBsZXQgYmVzdEN5Y2xlOiBzdHJpbmdbXSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IGRmcyA9ICh1OiBzdHJpbmcsIHA6IHN0cmluZyB8IG51bGwsIHN0YWNrOiBzdHJpbmdbXSkgPT4ge1xuICAgIHN0YXRlLnNldCh1LCAxKTtcbiAgICBwYXJlbnQuc2V0KHUsIHApO1xuICAgIHN0YWNrLnB1c2godSk7XG4gICAgZm9yIChjb25zdCBlZGdlIG9mIGFkai5nZXQodSkgPz8gW10pIHtcbiAgICAgIGlmIChlZGdlLnRvID09PSBwKSBjb250aW51ZTtcbiAgICAgIGlmIChzdGF0ZS5nZXQoZWRnZS50bykgPT09IDEpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gc3RhY2suaW5kZXhPZihlZGdlLnRvKTtcbiAgICAgICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICAgICAgY29uc3QgY3ljbGUgPSBzdGFjay5zbGljZShpZHgpO1xuICAgICAgICAgIGlmICghYmVzdEN5Y2xlIHx8IGN5Y2xlLmxlbmd0aCA+IGJlc3RDeWNsZS5sZW5ndGgpIHtcbiAgICAgICAgICAgIGJlc3RDeWNsZSA9IGN5Y2xlO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICghc3RhdGUuZ2V0KGVkZ2UudG8pKSB7XG4gICAgICAgIGRmcyhlZGdlLnRvLCB1LCBzdGFjayk7XG4gICAgICB9XG4gICAgfVxuICAgIHN0YWNrLnBvcCgpO1xuICAgIHN0YXRlLnNldCh1LCAyKTtcbiAgfTtcblxuICBmb3IgKGNvbnN0IG4gb2Ygbm9kZXMpIHtcbiAgICBpZiAoIXN0YXRlLmdldChuLmlkKSkge1xuICAgICAgZGZzKG4uaWQsIG51bGwsIFtdKTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGJlc3RDeWNsZTtcbn1cblxuZnVuY3Rpb24gZ2V0RWRnZU9yZGVyKGFkajogTWFwPHN0cmluZywgQWRqRW50cnlbXT4sIGE6IHN0cmluZywgYjogc3RyaW5nKTogbnVtYmVyIHtcbiAgY29uc3QgbGlzdCA9IGFkai5nZXQoYSk7XG4gIGlmICghbGlzdCkgcmV0dXJuIDA7XG4gIGZvciAoY29uc3QgZSBvZiBsaXN0KSB7XG4gICAgaWYgKGUudG8gPT09IGIpIHJldHVybiBlLm9yZGVyO1xuICB9XG4gIHJldHVybiAwO1xufVxuXG5mdW5jdGlvbiBjb21wYXJlTGV4KGE6IG51bWJlcltdLCBiOiBudW1iZXJbXSk6IG51bWJlciB7XG4gIGNvbnN0IGxlbiA9IE1hdGgubWluKGEubGVuZ3RoLCBiLmxlbmd0aCk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbGVuOyBpKyspIHtcbiAgICBpZiAoYVtpXSAhPT0gYltpXSkgcmV0dXJuIGFbaV0gLSBiW2ldO1xuICB9XG4gIHJldHVybiBhLmxlbmd0aCAtIGIubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiByb290TmFtZShuOiBudW1iZXIpOiBzdHJpbmcge1xuICByZXR1cm4gUk9PVF9OQU1FU1tuXSA/PyBgQyR7bn0tYDtcbn1cblxuZnVuY3Rpb24gc3Vic3RpdHVlbnROYW1lKHNpemU6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChzaXplID09PSAxKSByZXR1cm4gJ21ldGh5bCc7XG4gIGlmIChzaXplID09PSAyKSByZXR1cm4gJ2V0aHlsJztcbiAgaWYgKHNpemUgPT09IDMpIHJldHVybiAncHJvcHlsJztcbiAgaWYgKHNpemUgPT09IDQpIHJldHVybiAnYnV0eWwnO1xuICByZXR1cm4gYCR7cm9vdE5hbWUoc2l6ZSl9eWxgO1xufVxuXG5mdW5jdGlvbiBmb3JtYXRTdWJzdGl0dWVudHMoc3ViczogQXJyYXk8eyBsb2NhbnQ6IG51bWJlcjsgbmFtZTogc3RyaW5nIH0+KTogc3RyaW5nIHtcbiAgaWYgKHN1YnMubGVuZ3RoID09PSAwKSByZXR1cm4gJyc7XG4gIGNvbnN0IGdyb3VwZWQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyW10+KCk7XG4gIGZvciAoY29uc3QgcyBvZiBzdWJzKSB7XG4gICAgaWYgKCFncm91cGVkLmhhcyhzLm5hbWUpKSBncm91cGVkLnNldChzLm5hbWUsIFtdKTtcbiAgICBncm91cGVkLmdldChzLm5hbWUpIS5wdXNoKHMubG9jYW50KTtcbiAgfVxuICBjb25zdCBuYW1lcyA9IEFycmF5LmZyb20oZ3JvdXBlZC5rZXlzKCkpLnNvcnQoKTtcbiAgY29uc3QgcGFydHM6IHN0cmluZ1tdID0gW107XG4gIGZvciAoY29uc3QgbmFtZSBvZiBuYW1lcykge1xuICAgIGNvbnN0IGxvY3MgPSBncm91cGVkLmdldChuYW1lKSEuc29ydCgoYSwgYikgPT4gYSAtIGIpO1xuICAgIGNvbnN0IG11bHQgPSBNVUxUSVBMSUVSU1tsb2NzLmxlbmd0aF0gPz8gYCR7bG9jcy5sZW5ndGh9LWA7XG4gICAgcGFydHMucHVzaChgJHtsb2NzLmpvaW4oJywnKX0tJHttdWx0fSR7bmFtZX1gKTtcbiAgfVxuICByZXR1cm4gcGFydHMuam9pbignLScpO1xufVxuXG5mdW5jdGlvbiBjb3VudFN1YnRyZWVTaXplKHN0YXJ0OiBzdHJpbmcsIGJsb2NrZWQ6IFNldDxzdHJpbmc+LCBhZGo6IE1hcDxzdHJpbmcsIEFkakVudHJ5W10+KTogbnVtYmVyIHtcbiAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPihibG9ja2VkKTtcbiAgY29uc3QgcXVldWUgPSBbc3RhcnRdO1xuICB2aXNpdGVkLmFkZChzdGFydCk7XG4gIGxldCBjb3VudCA9IDA7XG4gIHdoaWxlIChxdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgY29uc3QgY3VyID0gcXVldWUuc2hpZnQoKSE7XG4gICAgY291bnQrKztcbiAgICBmb3IgKGNvbnN0IGUgb2YgYWRqLmdldChjdXIpID8/IFtdKSB7XG4gICAgICBpZiAoIXZpc2l0ZWQuaGFzKGUudG8pKSB7XG4gICAgICAgIHZpc2l0ZWQuYWRkKGUudG8pO1xuICAgICAgICBxdWV1ZS5wdXNoKGUudG8pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gY291bnQ7XG59XG5cbmZ1bmN0aW9uIG5hbWVBY3ljbGljKFxuICBub2RlczogQ2FyYm9uTm9kZVtdLFxuICBhZGo6IE1hcDxzdHJpbmcsIEFkakVudHJ5W10+XG4pOiB7IG5hbWU6IHN0cmluZzsgbG9uZ2VzdENoYWluOiBudW1iZXI7IGZhbWlseTogTW9sZWN1bGVBbmFseXNpc1snZmFtaWx5J10gfSB7XG4gIGlmIChub2Rlcy5sZW5ndGggPT09IDEpIHtcbiAgICByZXR1cm4geyBuYW1lOiAnbWV0aGFuZScsIGxvbmdlc3RDaGFpbjogMSwgZmFtaWx5OiAnQWxrYW5lJyB9O1xuICB9XG5cbiAgLy8gRW51bWVyYXRlIGFsbCBzaW1wbGUgcGF0aHMgaW4gdGhpcyB0cmVlIChmb3IgPD0gMTUgY2FyYm9ucyB0aGlzIGlzIHRpbnkgJiBleGFjdCEpXG4gIGNvbnN0IHBhdGhzOiBzdHJpbmdbXVtdID0gW107XG4gIGNvbnN0IGRmc1BhdGggPSAoY3VyOiBzdHJpbmcsIHBhdGg6IHN0cmluZ1tdLCB2aXNpdGVkOiBTZXQ8c3RyaW5nPikgPT4ge1xuICAgIGxldCBleHRlbmRlZCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgZSBvZiBhZGouZ2V0KGN1cikgPz8gW10pIHtcbiAgICAgIGlmICghdmlzaXRlZC5oYXMoZS50bykpIHtcbiAgICAgICAgZXh0ZW5kZWQgPSB0cnVlO1xuICAgICAgICB2aXNpdGVkLmFkZChlLnRvKTtcbiAgICAgICAgcGF0aC5wdXNoKGUudG8pO1xuICAgICAgICBkZnNQYXRoKGUudG8sIHBhdGgsIHZpc2l0ZWQpO1xuICAgICAgICBwYXRoLnBvcCgpO1xuICAgICAgICB2aXNpdGVkLmRlbGV0ZShlLnRvKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFleHRlbmRlZCAmJiBwYXRoLmxlbmd0aCA+PSAyKSB7XG4gICAgICBwYXRocy5wdXNoKFsuLi5wYXRoXSk7XG4gICAgfVxuICB9O1xuXG4gIGZvciAoY29uc3QgbiBvZiBub2Rlcykge1xuICAgIGlmICgoYWRqLmdldChuLmlkKT8ubGVuZ3RoID8/IDApIDw9IDEpIHtcbiAgICAgIGNvbnN0IHZpc2l0ZWQgPSBuZXcgU2V0PHN0cmluZz4oW24uaWRdKTtcbiAgICAgIGRmc1BhdGgobi5pZCwgW24uaWRdLCB2aXNpdGVkKTtcbiAgICB9XG4gIH1cblxuICAvLyBTY29yZSBlYWNoIGNhbmRpZGF0ZSBkaXJlY3RlZCBtYWluIGNoYWluIGJ5IElVUEFDIHJ1bGVzOlxuICAvLyAxLiBNb3N0IG11bHRpcGxlIGJvbmRzIGluY2x1ZGVkXG4gIC8vIDIuIExvbmdlc3QgY2FyYm9uIGNoYWluXG4gIC8vIDMuIE1vc3Qgc3Vic3RpdHVlbnRzIGF0dGFjaGVkXG4gIC8vIDQuIExvd2VzdCBtdWx0aXBsZSBib25kIGxvY2FudHNcbiAgLy8gNS4gTG93ZXN0IHN1YnN0aXR1ZW50IGxvY2FudHNcbiAgaW50ZXJmYWNlIENoYWluRXZhbCB7XG4gICAgcGF0aDogc3RyaW5nW107XG4gICAgbXVsdGlDb3VudDogbnVtYmVyO1xuICAgIGxlbmd0aDogbnVtYmVyO1xuICAgIGRvdWJsZUxvY3M6IG51bWJlcltdO1xuICAgIHRyaXBsZUxvY3M6IG51bWJlcltdO1xuICAgIGFsbE11bHRpTG9jczogbnVtYmVyW107XG4gICAgc3ViczogQXJyYXk8eyBsb2NhbnQ6IG51bWJlcjsgbmFtZTogc3RyaW5nIH0+O1xuICAgIHN1YkxvY3M6IG51bWJlcltdO1xuICB9XG5cbiAgY29uc3QgZXZhbENoYWluID0gKHBhdGg6IHN0cmluZ1tdKTogQ2hhaW5FdmFsID0+IHtcbiAgICBjb25zdCBpbkNoYWluID0gbmV3IFNldChwYXRoKTtcbiAgICBjb25zdCBkb3VibGVMb2NzOiBudW1iZXJbXSA9IFtdO1xuICAgIGNvbnN0IHRyaXBsZUxvY3M6IG51bWJlcltdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXRoLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3Qgb3JkZXIgPSBnZXRFZGdlT3JkZXIoYWRqLCBwYXRoW2ldLCBwYXRoW2kgKyAxXSk7XG4gICAgICBpZiAob3JkZXIgPT09IDIpIGRvdWJsZUxvY3MucHVzaChpICsgMSk7XG4gICAgICBlbHNlIGlmIChvcmRlciA9PT0gMykgdHJpcGxlTG9jcy5wdXNoKGkgKyAxKTtcbiAgICB9XG4gICAgY29uc3QgYWxsTXVsdGlMb2NzID0gWy4uLmRvdWJsZUxvY3MsIC4uLnRyaXBsZUxvY3NdLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgICBjb25zdCBzdWJzOiBBcnJheTx7IGxvY2FudDogbnVtYmVyOyBuYW1lOiBzdHJpbmcgfT4gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBhdGgubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHUgPSBwYXRoW2ldO1xuICAgICAgZm9yIChjb25zdCBlIG9mIGFkai5nZXQodSkgPz8gW10pIHtcbiAgICAgICAgaWYgKCFpbkNoYWluLmhhcyhlLnRvKSkge1xuICAgICAgICAgIGNvbnN0IHNpemUgPSBjb3VudFN1YnRyZWVTaXplKGUudG8sIGluQ2hhaW4sIGFkaik7XG4gICAgICAgICAgc3Vicy5wdXNoKHsgbG9jYW50OiBpICsgMSwgbmFtZTogc3Vic3RpdHVlbnROYW1lKHNpemUpIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IHN1YkxvY3MgPSBzdWJzLm1hcCgocykgPT4gcy5sb2NhbnQpLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgICByZXR1cm4ge1xuICAgICAgcGF0aCxcbiAgICAgIG11bHRpQ291bnQ6IGFsbE11bHRpTG9jcy5sZW5ndGgsXG4gICAgICBsZW5ndGg6IHBhdGgubGVuZ3RoLFxuICAgICAgZG91YmxlTG9jcyxcbiAgICAgIHRyaXBsZUxvY3MsXG4gICAgICBhbGxNdWx0aUxvY3MsXG4gICAgICBzdWJzLFxuICAgICAgc3ViTG9jcyxcbiAgICB9O1xuICB9O1xuXG4gIGxldCBiZXN0OiBDaGFpbkV2YWwgfCBudWxsID0gbnVsbDtcbiAgZm9yIChjb25zdCBwIG9mIHBhdGhzKSB7XG4gICAgY29uc3QgY2FuZCA9IGV2YWxDaGFpbihwKTtcbiAgICBpZiAoIWJlc3QpIHtcbiAgICAgIGJlc3QgPSBjYW5kO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIGlmIChjYW5kLm11bHRpQ291bnQgIT09IGJlc3QubXVsdGlDb3VudCkge1xuICAgICAgaWYgKGNhbmQubXVsdGlDb3VudCA+IGJlc3QubXVsdGlDb3VudCkgYmVzdCA9IGNhbmQ7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgaWYgKGNhbmQubGVuZ3RoICE9PSBiZXN0Lmxlbmd0aCkge1xuICAgICAgaWYgKGNhbmQubGVuZ3RoID4gYmVzdC5sZW5ndGgpIGJlc3QgPSBjYW5kO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIGlmIChjYW5kLnN1YnMubGVuZ3RoICE9PSBiZXN0LnN1YnMubGVuZ3RoKSB7XG4gICAgICBpZiAoY2FuZC5zdWJzLmxlbmd0aCA+IGJlc3Quc3Vicy5sZW5ndGgpIGJlc3QgPSBjYW5kO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIGNvbnN0IGNtcE11bHRpID0gY29tcGFyZUxleChjYW5kLmFsbE11bHRpTG9jcywgYmVzdC5hbGxNdWx0aUxvY3MpO1xuICAgIGlmIChjbXBNdWx0aSAhPT0gMCkge1xuICAgICAgaWYgKGNtcE11bHRpIDwgMCkgYmVzdCA9IGNhbmQ7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgY29uc3QgY21wU3ViID0gY29tcGFyZUxleChjYW5kLnN1YkxvY3MsIGJlc3Quc3ViTG9jcyk7XG4gICAgaWYgKGNtcFN1YiA8IDApIHtcbiAgICAgIGJlc3QgPSBjYW5kO1xuICAgIH1cbiAgfVxuXG4gIGlmICghYmVzdCkge1xuICAgIHJldHVybiB7IG5hbWU6IGAke3Jvb3ROYW1lKG5vZGVzLmxlbmd0aCl9YW5lYCwgbG9uZ2VzdENoYWluOiBub2Rlcy5sZW5ndGgsIGZhbWlseTogJ0Fsa2FuZScgfTtcbiAgfVxuXG4gIGNvbnN0IHJvb3QgPSByb290TmFtZShiZXN0Lmxlbmd0aCk7XG4gIGNvbnN0IHN1YlByZWZpeCA9IGZvcm1hdFN1YnN0aXR1ZW50cyhiZXN0LnN1YnMpO1xuXG4gIC8vIFN1ZmZpeCBhc3NlbWJseVxuICBsZXQgc3VmZml4ID0gJ2FuZSc7XG4gIGxldCBmYW1pbHk6IE1vbGVjdWxlQW5hbHlzaXNbJ2ZhbWlseSddID0gJ0Fsa2FuZSc7XG5cbiAgaWYgKGJlc3QuZG91YmxlTG9jcy5sZW5ndGggPiAwICYmIGJlc3QudHJpcGxlTG9jcy5sZW5ndGggPT09IDApIHtcbiAgICBmYW1pbHkgPSBiZXN0LmRvdWJsZUxvY3MubGVuZ3RoID4gMSA/ICdQb2x5ZW5lJyA6ICdBbGtlbmUnO1xuICAgIGlmIChiZXN0LmRvdWJsZUxvY3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAvLyBPbWl0IGxvY2FudCBmb3IgZXRoZW5lIGFuZCBwcm9wZW5lXG4gICAgICBpZiAoYmVzdC5sZW5ndGggPD0gMykge1xuICAgICAgICBzdWZmaXggPSAnZW5lJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGxvYyA9IGJlc3QuZG91YmxlTG9jc1swXTtcbiAgICAgICAgY29uc3QgYmFzZSA9IGAke2xvY30tJHtyb290fWVuZWA7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgbmFtZTogc3ViUHJlZml4ID8gYCR7c3ViUHJlZml4fS0ke2Jhc2V9YCA6IGJhc2UsXG4gICAgICAgICAgbG9uZ2VzdENoYWluOiBiZXN0Lmxlbmd0aCxcbiAgICAgICAgICBmYW1pbHksXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG11bHQgPSBNVUxUSVBMSUVSU1tiZXN0LmRvdWJsZUxvY3MubGVuZ3RoXSA/PyAnJztcbiAgICAgIGNvbnN0IGxvY1N0ciA9IGJlc3QuZG91YmxlTG9jcy5qb2luKCcsJyk7XG4gICAgICBjb25zdCBiYXNlID0gYCR7bG9jU3RyfS0ke3Jvb3R9YSR7bXVsdH1lbmVgO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgbmFtZTogc3ViUHJlZml4ID8gYCR7c3ViUHJlZml4fS0ke2Jhc2V9YCA6IGJhc2UsXG4gICAgICAgIGxvbmdlc3RDaGFpbjogYmVzdC5sZW5ndGgsXG4gICAgICAgIGZhbWlseSxcbiAgICAgIH07XG4gICAgfVxuICB9IGVsc2UgaWYgKGJlc3QudHJpcGxlTG9jcy5sZW5ndGggPiAwICYmIGJlc3QuZG91YmxlTG9jcy5sZW5ndGggPT09IDApIHtcbiAgICBmYW1pbHkgPSAnQWxreW5lJztcbiAgICBpZiAoYmVzdC50cmlwbGVMb2NzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgaWYgKGJlc3QubGVuZ3RoIDw9IDMpIHtcbiAgICAgICAgc3VmZml4ID0gJ3luZSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBsb2MgPSBiZXN0LnRyaXBsZUxvY3NbMF07XG4gICAgICAgIGNvbnN0IGJhc2UgPSBgJHtsb2N9LSR7cm9vdH15bmVgO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIG5hbWU6IHN1YlByZWZpeCA/IGAke3N1YlByZWZpeH0tJHtiYXNlfWAgOiBiYXNlLFxuICAgICAgICAgIGxvbmdlc3RDaGFpbjogYmVzdC5sZW5ndGgsXG4gICAgICAgICAgZmFtaWx5LFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBtdWx0ID0gTVVMVElQTElFUlNbYmVzdC50cmlwbGVMb2NzLmxlbmd0aF0gPz8gJyc7XG4gICAgICBjb25zdCBsb2NTdHIgPSBiZXN0LnRyaXBsZUxvY3Muam9pbignLCcpO1xuICAgICAgY29uc3QgYmFzZSA9IGAke2xvY1N0cn0tJHtyb290fWEke211bHR9eW5lYDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG5hbWU6IHN1YlByZWZpeCA/IGAke3N1YlByZWZpeH0tJHtiYXNlfWAgOiBiYXNlLFxuICAgICAgICBsb25nZXN0Q2hhaW46IGJlc3QubGVuZ3RoLFxuICAgICAgICBmYW1pbHksXG4gICAgICB9O1xuICAgIH1cbiAgfSBlbHNlIGlmIChiZXN0LmRvdWJsZUxvY3MubGVuZ3RoID4gMCAmJiBiZXN0LnRyaXBsZUxvY3MubGVuZ3RoID4gMCkge1xuICAgIGZhbWlseSA9ICdQb2x5ZW5lJztcbiAgICBjb25zdCBkU3RyID0gYmVzdC5kb3VibGVMb2NzLmpvaW4oJywnKTtcbiAgICBjb25zdCB0U3RyID0gYmVzdC50cmlwbGVMb2NzLmpvaW4oJywnKTtcbiAgICBjb25zdCBiYXNlID0gYCR7cm9vdH0tJHtkU3RyfS1lbi0ke3RTdHJ9LXluZWA7XG4gICAgcmV0dXJuIHtcbiAgICAgIG5hbWU6IHN1YlByZWZpeCA/IGAke3N1YlByZWZpeH0tJHtiYXNlfWAgOiBiYXNlLFxuICAgICAgbG9uZ2VzdENoYWluOiBiZXN0Lmxlbmd0aCxcbiAgICAgIGZhbWlseSxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBuYW1lOiBgJHtzdWJQcmVmaXh9JHtyb290fSR7c3VmZml4fWAsXG4gICAgbG9uZ2VzdENoYWluOiBiZXN0Lmxlbmd0aCxcbiAgICBmYW1pbHksXG4gIH07XG59XG5cbmZ1bmN0aW9uIG5hbWVDeWNsaWMoXG4gIGN5Y2xlOiBzdHJpbmdbXSxcbiAgbm9kZXM6IENhcmJvbk5vZGVbXSxcbiAgYWRqOiBNYXA8c3RyaW5nLCBBZGpFbnRyeVtdPlxuKTogeyBuYW1lOiBzdHJpbmc7IGZhbWlseTogTW9sZWN1bGVBbmFseXNpc1snZmFtaWx5J10gfSB7XG4gIGNvbnN0IHJpbmdTZXQgPSBuZXcgU2V0KGN5Y2xlKTtcbiAgbGV0IGRvdWJsZUNvdW50ID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjeWNsZS5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IG5leHQgPSBjeWNsZVsoaSArIDEpICUgY3ljbGUubGVuZ3RoXTtcbiAgICBpZiAoZ2V0RWRnZU9yZGVyKGFkaiwgY3ljbGVbaV0sIG5leHQpID09PSAyKSBkb3VibGVDb3VudCsrO1xuICB9XG5cbiAgY29uc3Qgcm9vdCA9IGBjeWNsbyR7cm9vdE5hbWUoY3ljbGUubGVuZ3RoKX1gO1xuICBjb25zdCBzdWZmaXggPSBkb3VibGVDb3VudCA9PT0gMCA/ICdhbmUnIDogZG91YmxlQ291bnQgPT09IDEgPyAnZW5lJyA6IGBhJHtNVUxUSVBMSUVSU1tkb3VibGVDb3VudF0gPz8gJyd9ZW5lYDtcbiAgY29uc3QgZmFtaWx5OiBNb2xlY3VsZUFuYWx5c2lzWydmYW1pbHknXSA9IGRvdWJsZUNvdW50ID4gMCA/ICdDeWNsb2Fsa2VuZScgOiAnQ3ljbG9hbGthbmUnO1xuXG4gIGNvbnN0IHN1YnM6IEFycmF5PHsgbG9jYW50OiBudW1iZXI7IG5hbWU6IHN0cmluZyB9PiA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGN5Y2xlLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgdSA9IGN5Y2xlW2ldO1xuICAgIGZvciAoY29uc3QgZSBvZiBhZGouZ2V0KHUpID8/IFtdKSB7XG4gICAgICBpZiAoIXJpbmdTZXQuaGFzKGUudG8pKSB7XG4gICAgICAgIGNvbnN0IHNpemUgPSBjb3VudFN1YnRyZWVTaXplKGUudG8sIHJpbmdTZXQsIGFkaik7XG4gICAgICAgIHN1YnMucHVzaCh7IGxvY2FudDogaSArIDEsIG5hbWU6IHN1YnN0aXR1ZW50TmFtZShzaXplKSB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBpZiAoc3Vicy5sZW5ndGggPT09IDApIHtcbiAgICByZXR1cm4geyBuYW1lOiBgJHtyb290fSR7c3VmZml4fWAsIGZhbWlseSB9O1xuICB9XG4gIGlmIChzdWJzLmxlbmd0aCA9PT0gMSAmJiBkb3VibGVDb3VudCA9PT0gMCkge1xuICAgIHJldHVybiB7IG5hbWU6IGAke3N1YnNbMF0ubmFtZX0ke3Jvb3R9JHtzdWZmaXh9YCwgZmFtaWx5IH07XG4gIH1cbiAgY29uc3Qgc3ViUHJlZml4ID0gZm9ybWF0U3Vic3RpdHVlbnRzKHN1YnMpO1xuICByZXR1cm4geyBuYW1lOiBgJHtzdWJQcmVmaXh9JHtyb290fSR7c3VmZml4fWAsIGZhbWlseSB9O1xufVxuXG5mdW5jdGlvbiBjb21wdXRlUGh5c2ljYWxQcm9wZXJ0aWVzKFxuICBpdXBhY0xvd2VyOiBzdHJpbmcsXG4gIGNhcmJvbkNvdW50OiBudW1iZXIsXG4gIGJyYW5jaENvdW50OiBudW1iZXIsXG4gIGhhc1Jpbmc6IGJvb2xlYW4sXG4gIGRvdWJsZUJvbmRDb3VudDogbnVtYmVyLFxuICB0cmlwbGVCb25kQ291bnQ6IG51bWJlclxuKTogeyBicDogbnVtYmVyOyByb246IG51bWJlciB9IHtcbiAgY29uc3Qga25vd24gPSBLTk9XTl9QUk9QRVJUSUVTW2l1cGFjTG93ZXJdO1xuICBpZiAoa25vd24pIHJldHVybiB7IC4uLmtub3duIH07XG5cbiAgLy8gU21vb3RoIHBoeXNpY3MtZ3JvdW5kZWQgZXN0aW1hdGlvbiBmb3IgYXJiaXRyYXJ5IHZhbGlkIGh5ZHJvY2FyYm9uczpcbiAgLy8gTG9uZ2VyIGNoYWlucyAtPiBoaWdoZXIgYm9pbGluZyBwb2ludCwgbG93ZXIgb2N0YW5lIHJhdGluZy5cbiAgLy8gTW9yZSBicmFuY2hpbmcgLT4gbG93ZXIgYm9pbGluZyBwb2ludCAoLTdcdTAwQjBDIHBlciBicmFuY2gpLCBoaWdoZXIgb2N0YW5lICgrMTggcGVyIGJyYW5jaCkuXG4gIC8vIFJpbmdzIC0+IGhpZ2hlciBib2lsaW5nIHBvaW50ICgrMTRcdTAwQjBDKSwgaGlnaGVyIG9jdGFuZSAoKzE0KS5cbiAgLy8gVW5zYXR1cmF0aW9uIC0+IHNsaWdodCBCUCBzaGlmdCwgaGlnaGVyIG9jdGFuZSAoKzEyIHBlciBkb3VibGUvdHJpcGxlIGJvbmQpLlxuICBjb25zdCBiYXNlQnAgPSAtMTY1ICsgTWF0aC5wb3coY2FyYm9uQ291bnQsIDAuODUpICogNDQ7XG4gIGNvbnN0IGJwID1cbiAgICBiYXNlQnAgLVxuICAgIGJyYW5jaENvdW50ICogNy41ICtcbiAgICAoaGFzUmluZyA/IDE0IDogMCkgLVxuICAgIGRvdWJsZUJvbmRDb3VudCAqIDQuNSArXG4gICAgdHJpcGxlQm9uZENvdW50ICogOC4wO1xuXG4gIGNvbnN0IGJhc2VSb24gPSAxMzUgLSBjYXJib25Db3VudCAqIDE2O1xuICBjb25zdCByb24gPSBNYXRoLm1heChcbiAgICAxMCxcbiAgICBNYXRoLm1pbihcbiAgICAgIDEyMCxcbiAgICAgIE1hdGgucm91bmQoYmFzZVJvbiArIGJyYW5jaENvdW50ICogMjEgKyAoaGFzUmluZyA/IDE2IDogMCkgKyBkb3VibGVCb25kQ291bnQgKiAxMSArIHRyaXBsZUJvbmRDb3VudCAqIDkpXG4gICAgKVxuICApO1xuXG4gIHJldHVybiB7IGJwOiBNYXRoLnJvdW5kKGJwICogMTApIC8gMTAsIHJvbiB9O1xufVxuXG5mdW5jdGlvbiBjYXBpdGFsaXplTmFtZShzOiBzdHJpbmcpOiBzdHJpbmcge1xuICAvLyBDYXBpdGFsaXplIGZpcnN0IGxldHRlciAoc2tpcHBpbmcgbGVhZGluZyBsb2NhbnRzIGxpa2UgXCIyLVwiKVxuICBjb25zdCBtYXRjaCA9IHMubWF0Y2goL1thLXpBLVpdLyk7XG4gIGlmICghbWF0Y2ggfHwgbWF0Y2guaW5kZXggPT09IHVuZGVmaW5lZCkgcmV0dXJuIHM7XG4gIGNvbnN0IGkgPSBtYXRjaC5pbmRleDtcbiAgcmV0dXJuIHMuc2xpY2UoMCwgaSkgKyBzW2ldLnRvVXBwZXJDYXNlKCkgKyBzLnNsaWNlKGkgKyAxKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFuYWx5emVNb2xlY3VsZShub2RlczogQ2FyYm9uTm9kZVtdLCBib25kczogQm9uZEVkZ2VbXSk6IE1vbGVjdWxlQW5hbHlzaXMge1xuICBpZiAobm9kZXMubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIGNvbm5lY3RlZDogZmFsc2UsXG4gICAgICBlbXB0eTogdHJ1ZSxcbiAgICAgIGNhcmJvbkNvdW50OiAwLFxuICAgICAgaHlkcm9nZW5Db3VudDogMCxcbiAgICAgIGZvcm11bGE6ICdcdTIwMTQnLFxuICAgICAgZm9ybXVsYVBsYWluOiAnJyxcbiAgICAgIGl1cGFjTmFtZTogJ1BsYWNlIENhcmJvbiBOb2RlcycsXG4gICAgICBjb21tb25OYW1lOiBudWxsLFxuICAgICAgZGlzcGxheU5hbWU6ICdFTVBUWSBUUkFDSycsXG4gICAgICBmYW1pbHk6ICdFbXB0eScsXG4gICAgICBib2lsaW5nUG9pbnRDOiAwLFxuICAgICAgb2N0YW5lUmF0aW5nOiAwLFxuICAgICAgaGFzUmluZzogZmFsc2UsXG4gICAgICBtYXhCb25kT3JkZXI6IDAsXG4gICAgICBkb3VibGVCb25kQ291bnQ6IDAsXG4gICAgICB0cmlwbGVCb25kQ291bnQ6IDAsXG4gICAgICBicmFuY2hDb3VudDogMCxcbiAgICAgIGxvbmdlc3RDaGFpbjogMCxcbiAgICAgIGMxM0NvdW50OiAwLFxuICAgICAgc3RhdHVzTm90ZTogJ1RhcCBncmlkIG5vZGVzIHRvIHNuYXAgY2FyYm9uIGF0b21zJyxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgYWRqID0gYnVpbGRBZGoobm9kZXMsIGJvbmRzKTtcbiAgY29uc3QgY29ubmVjdGVkID0gaXNDb25uZWN0ZWQobm9kZXMsIGFkaik7XG5cbiAgbGV0IHRvdGFsSHlkcm9nZW4gPSAwO1xuICBsZXQgb3ZlcmJvbmRlZCA9IGZhbHNlO1xuICBsZXQgYnJhbmNoQ291bnQgPSAwO1xuICBsZXQgYzEzQ291bnQgPSAwO1xuXG4gIGZvciAoY29uc3QgbiBvZiBub2Rlcykge1xuICAgIGlmIChuLmlzb3RvcGUgPT09ICdDMTMnKSBjMTNDb3VudCsrO1xuICAgIGNvbnN0IGVkZ2VzID0gYWRqLmdldChuLmlkKSA/PyBbXTtcbiAgICBjb25zdCBvcmRlclN1bSA9IGVkZ2VzLnJlZHVjZSgoYWNjLCBlKSA9PiBhY2MgKyBlLm9yZGVyLCAwKTtcbiAgICBpZiAob3JkZXJTdW0gPiA0KSBvdmVyYm9uZGVkID0gdHJ1ZTtcbiAgICB0b3RhbEh5ZHJvZ2VuICs9IE1hdGgubWF4KDAsIDQgLSBvcmRlclN1bSk7XG4gICAgaWYgKGVkZ2VzLmxlbmd0aCA+PSAzKSBicmFuY2hDb3VudCArPSBlZGdlcy5sZW5ndGggLSAyO1xuICB9XG5cbiAgbGV0IGRvdWJsZUJvbmRDb3VudCA9IDA7XG4gIGxldCB0cmlwbGVCb25kQ291bnQgPSAwO1xuICBsZXQgbWF4Qm9uZE9yZGVyID0gMDtcbiAgZm9yIChjb25zdCBiIG9mIGJvbmRzKSB7XG4gICAgaWYgKGIub3JkZXIgPiBtYXhCb25kT3JkZXIpIG1heEJvbmRPcmRlciA9IGIub3JkZXI7XG4gICAgaWYgKGIub3JkZXIgPT09IDIpIGRvdWJsZUJvbmRDb3VudCsrO1xuICAgIGlmIChiLm9yZGVyID09PSAzKSB0cmlwbGVCb25kQ291bnQrKztcbiAgfVxuXG4gIGNvbnN0IGNDb3VudCA9IG5vZGVzLmxlbmd0aDtcbiAgY29uc3QgZm9ybXVsYVBsYWluID0gYEMke2NDb3VudCA9PT0gMSA/ICcnIDogY0NvdW50fUgke3RvdGFsSHlkcm9nZW59YDtcbiAgY29uc3QgZm9ybXVsYSA9IGBDJHtjQ291bnQgPT09IDEgPyAnJyA6IHRvU3Vic2NyaXB0KGNDb3VudCl9SCR7dG9TdWJzY3JpcHQodG90YWxIeWRyb2dlbil9YDtcblxuICBpZiAoIWNvbm5lY3RlZCkge1xuICAgIHJldHVybiB7XG4gICAgICB2YWxpZDogZmFsc2UsXG4gICAgICBjb25uZWN0ZWQ6IGZhbHNlLFxuICAgICAgZW1wdHk6IGZhbHNlLFxuICAgICAgY2FyYm9uQ291bnQ6IGNDb3VudCxcbiAgICAgIGh5ZHJvZ2VuQ291bnQ6IHRvdGFsSHlkcm9nZW4sXG4gICAgICBmb3JtdWxhLFxuICAgICAgZm9ybXVsYVBsYWluLFxuICAgICAgaXVwYWNOYW1lOiAnRGlzY29ubmVjdGVkIEZyYWdtZW50cycsXG4gICAgICBjb21tb25OYW1lOiBudWxsLFxuICAgICAgZGlzcGxheU5hbWU6ICdESVNDT05ORUNURUQgRlJBR01FTlRTJyxcbiAgICAgIGZhbWlseTogJ0ZyYWdtZW50JyxcbiAgICAgIGJvaWxpbmdQb2ludEM6IDAsXG4gICAgICBvY3RhbmVSYXRpbmc6IDAsXG4gICAgICBoYXNSaW5nOiBmYWxzZSxcbiAgICAgIG1heEJvbmRPcmRlcixcbiAgICAgIGRvdWJsZUJvbmRDb3VudCxcbiAgICAgIHRyaXBsZUJvbmRDb3VudCxcbiAgICAgIGJyYW5jaENvdW50LFxuICAgICAgbG9uZ2VzdENoYWluOiAwLFxuICAgICAgYzEzQ291bnQsXG4gICAgICBzdGF0dXNOb3RlOiAnQ29ubmVjdCBhbGwgY2FyYm9ucyBpbnRvIGEgc2luZ2xlIGJhY2tib25lJyxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgY3ljbGUgPSBmaW5kUHJpbWFyeUN5Y2xlKG5vZGVzLCBhZGopO1xuICBsZXQgaXVwYWNMb3dlciA9ICcnO1xuICBsZXQgbG9uZ2VzdENoYWluID0gY0NvdW50O1xuICBsZXQgZmFtaWx5OiBNb2xlY3VsZUFuYWx5c2lzWydmYW1pbHknXSA9ICdBbGthbmUnO1xuXG4gIGlmIChjeWNsZSAmJiBjeWNsZS5sZW5ndGggPj0gMykge1xuICAgIGNvbnN0IHJlcyA9IG5hbWVDeWNsaWMoY3ljbGUsIG5vZGVzLCBhZGopO1xuICAgIGl1cGFjTG93ZXIgPSByZXMubmFtZTtcbiAgICBmYW1pbHkgPSByZXMuZmFtaWx5O1xuICAgIGxvbmdlc3RDaGFpbiA9IGN5Y2xlLmxlbmd0aDtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCByZXMgPSBuYW1lQWN5Y2xpYyhub2RlcywgYWRqKTtcbiAgICBpdXBhY0xvd2VyID0gcmVzLm5hbWU7XG4gICAgbG9uZ2VzdENoYWluID0gcmVzLmxvbmdlc3RDaGFpbjtcbiAgICBmYW1pbHkgPSByZXMuZmFtaWx5O1xuICB9XG5cbiAgY29uc3QgY29tbW9uTmFtZSA9IENPTU1PTl9BTElBU0VTW2l1cGFjTG93ZXJdID8/IG51bGw7XG4gIGNvbnN0IGl1cGFjVGl0bGUgPSBjYXBpdGFsaXplTmFtZShpdXBhY0xvd2VyKTtcbiAgY29uc3QgZGlzcGxheU5hbWUgPSBjb21tb25OYW1lID8gYCR7aXVwYWNUaXRsZX0gKCR7Y29tbW9uTmFtZX0pYCA6IGl1cGFjVGl0bGU7XG5cbiAgY29uc3QgeyBicCwgcm9uIH0gPSBjb21wdXRlUGh5c2ljYWxQcm9wZXJ0aWVzKFxuICAgIGl1cGFjTG93ZXIsXG4gICAgY0NvdW50LFxuICAgIGJyYW5jaENvdW50LFxuICAgIEJvb2xlYW4oY3ljbGUpLFxuICAgIGRvdWJsZUJvbmRDb3VudCxcbiAgICB0cmlwbGVCb25kQ291bnRcbiAgKTtcblxuICByZXR1cm4ge1xuICAgIHZhbGlkOiAhb3ZlcmJvbmRlZCAmJiBjb25uZWN0ZWQsXG4gICAgY29ubmVjdGVkOiB0cnVlLFxuICAgIGVtcHR5OiBmYWxzZSxcbiAgICBjYXJib25Db3VudDogY0NvdW50LFxuICAgIGh5ZHJvZ2VuQ291bnQ6IHRvdGFsSHlkcm9nZW4sXG4gICAgZm9ybXVsYSxcbiAgICBmb3JtdWxhUGxhaW4sXG4gICAgaXVwYWNOYW1lOiBpdXBhY1RpdGxlLFxuICAgIGNvbW1vbk5hbWUsXG4gICAgZGlzcGxheU5hbWUsXG4gICAgZmFtaWx5LFxuICAgIGJvaWxpbmdQb2ludEM6IGJwLFxuICAgIG9jdGFuZVJhdGluZzogcm9uLFxuICAgIGhhc1Jpbmc6IEJvb2xlYW4oY3ljbGUpLFxuICAgIG1heEJvbmRPcmRlcixcbiAgICBkb3VibGVCb25kQ291bnQsXG4gICAgdHJpcGxlQm9uZENvdW50LFxuICAgIGJyYW5jaENvdW50LFxuICAgIGxvbmdlc3RDaGFpbixcbiAgICBjMTNDb3VudCxcbiAgICBzdGF0dXNOb3RlOiBgVmFsaWQgJHtmYW1pbHl9IFx1MjAyMiBBbGwgY2FyYm9ucyBoYXZlIDQgYm9uZHNgLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2hlY2tPcmRlck1hdGNoKGFuYWx5c2lzOiBNb2xlY3VsZUFuYWx5c2lzLCBvcmRlcjogRnVlbE9yZGVyKTogYm9vbGVhbiB7XG4gIGlmICghYW5hbHlzaXMudmFsaWQgfHwgYW5hbHlzaXMuZW1wdHkgfHwgIWFuYWx5c2lzLmNvbm5lY3RlZCkgcmV0dXJuIGZhbHNlO1xuXG4gIGlmIChvcmRlci50YXJnZXROYW1lcyAmJiBvcmRlci50YXJnZXROYW1lcy5sZW5ndGggPiAwKSB7XG4gICAgY29uc3QgaXVwYWMgPSBhbmFseXNpcy5pdXBhY05hbWUudG9Mb3dlckNhc2UoKTtcbiAgICBjb25zdCBjb21tb24gPSBhbmFseXNpcy5jb21tb25OYW1lPy50b0xvd2VyQ2FzZSgpID8/ICcnO1xuICAgIGNvbnN0IG1hdGNoZWQgPSBvcmRlci50YXJnZXROYW1lcy5zb21lKCh0KSA9PiB7XG4gICAgICBjb25zdCB0bCA9IHQudG9Mb3dlckNhc2UoKTtcbiAgICAgIHJldHVybiBpdXBhYyA9PT0gdGwgfHwgY29tbW9uID09PSB0bDtcbiAgICB9KTtcbiAgICBpZiAoIW1hdGNoZWQpIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGlmIChvcmRlci50YXJnZXRGb3JtdWxhICYmIGFuYWx5c2lzLmZvcm11bGFQbGFpbiAhPT0gb3JkZXIudGFyZ2V0Rm9ybXVsYSkge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGlmIChvcmRlci5taW5PY3RhbmUgIT09IHVuZGVmaW5lZCAmJiBhbmFseXNpcy5vY3RhbmVSYXRpbmcgPCBvcmRlci5taW5PY3RhbmUpIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgaWYgKG9yZGVyLm1heE9jdGFuZSAhPT0gdW5kZWZpbmVkICYmIGFuYWx5c2lzLm9jdGFuZVJhdGluZyA+IG9yZGVyLm1heE9jdGFuZSkge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuICBpZiAob3JkZXIubWluQm9pbGluZ1BvaW50QyAhPT0gdW5kZWZpbmVkICYmIGFuYWx5c2lzLmJvaWxpbmdQb2ludEMgPCBvcmRlci5taW5Cb2lsaW5nUG9pbnRDKSB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGlmIChvcmRlci5tYXhCb2lsaW5nUG9pbnRDICE9PSB1bmRlZmluZWQgJiYgYW5hbHlzaXMuYm9pbGluZ1BvaW50QyA+IG9yZGVyLm1heEJvaWxpbmdQb2ludEMpIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgaWYgKG9yZGVyLnJlcXVpcmVSaW5nICYmICFhbmFseXNpcy5oYXNSaW5nKSB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGlmIChvcmRlci5taW5DMTMgIT09IHVuZGVmaW5lZCAmJiBhbmFseXNpcy5jMTNDb3VudCA8IG9yZGVyLm1pbkMxMykge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufVxuIiwgImltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgYW5hbHl6ZU1vbGVjdWxlIH0gZnJvbSAnLi9jaGVtaXN0cnknO1xuXG5leHBvcnQgY29uc3Qgc2hhcmVkR2FtZVN0YXRlOiBHYW1lSGFuZGxlWydzdGF0ZSddID0ge1xuICBzY3JlZW46ICd0aXRsZScsXG4gIHNjb3JlOiAwLFxuICBjcmVkaXRzOiAwLFxuICBsaXZlczogMyxcbiAgb3JkZXJJbmRleDogMCxcbiAgb3JkZXJUaXRsZTogJ1RpdGxlIFNjcmVlbicsXG4gIGNsYW1wTGV2ZWw6IDAsXG4gIG1vbGVjdWxlOiBhbmFseXplTW9sZWN1bGUoW10sIFtdKSxcbiAgcGxheWVyOiB7XG4gICAgdG9vbDogJ2J1aWxkJyxcbiAgICBzZWxlY3RlZElzb3RvcGU6ICdDMTInLFxuICAgIGNhcmJvbkNvdW50OiAwLFxuICAgIGJvbmRDb3VudDogMCxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiB1cGRhdGVHbG9iYWxHYW1lU3RhdGUocGF0Y2g6IFBhcnRpYWw8R2FtZUhhbmRsZVsnc3RhdGUnXT4pOiB2b2lkIHtcbiAgT2JqZWN0LmFzc2lnbihzaGFyZWRHYW1lU3RhdGUsIHBhdGNoKTtcbiAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSBzaGFyZWRHYW1lU3RhdGU7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsYWJBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGFuYWx5emVNb2xlY3VsZSwgY2hlY2tPcmRlck1hdGNoLCBnZXRDYXJib25Cb25kT3JkZXJTdW0gfSBmcm9tICcuLi9jaGVtaXN0cnknO1xuaW1wb3J0IHsgQ0xBTVBfTEVWRUxTLCBnZXRPcmRlckZvckluZGV4IH0gZnJvbSAnLi4vb3JkZXJzJztcbmltcG9ydCB7IHNhdmVQcm9ncmVzcyB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IHVwZGF0ZUdsb2JhbEdhbWVTdGF0ZSB9IGZyb20gJy4uL2dhbWVTdGF0ZUJyaWRnZSc7XG5pbXBvcnQgdHlwZSB7XG4gIEJvbmRFZGdlLFxuICBDYXJib25Ob2RlLFxuICBGdWVsT3JkZXIsXG4gIElzb3RvcGVUeXBlLFxuICBNb2xlY3VsZUFuYWx5c2lzLFxuICBTYXZlZFByb2dyZXNzLFxuICBTY2FyY2l0eVN0YXRlLFxuICBUb29sTW9kZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBHUklEX0NPTFMgPSA3O1xuY29uc3QgR1JJRF9ST1dTID0gNTtcblxuaW50ZXJmYWNlIEdyaWRMYXlvdXQge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgY29tcGFjdDogYm9vbGVhbjtcbiAgdG9wQmFySDogbnVtYmVyO1xuICBib3R0b21CYXJIOiBudW1iZXI7XG4gIGNlbGxTaXplOiBudW1iZXI7XG4gIGdyaWRMZWZ0OiBudW1iZXI7XG4gIGdyaWRUb3A6IG51bWJlcjtcbiAgZ3JpZFc6IG51bWJlcjtcbiAgZ3JpZEg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIE5vZGVWaXN1YWwge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoeWRyb2dlbnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdO1xuICBzbmFwU2NhbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBib25kR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNwYXJrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHVpR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgbm9kZXM6IENhcmJvbk5vZGVbXSA9IFtdO1xuICBwcml2YXRlIGJvbmRzOiBCb25kRWRnZVtdID0gW107XG4gIHByaXZhdGUgbm9kZVZpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgTm9kZVZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBhbmFseXNpczogTW9sZWN1bGVBbmFseXNpcyA9IGFuYWx5emVNb2xlY3VsZShbXSwgW10pO1xuXG4gIHByaXZhdGUgb3JkZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgY3VycmVudE9yZGVyOiBGdWVsT3JkZXIgPSBnZXRPcmRlckZvckluZGV4KDApO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjcmVkaXRzID0gMDtcbiAgcHJpdmF0ZSBjbGFtcExldmVsID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hlc3RPcmRlciA9IDE7XG5cbiAgcHJpdmF0ZSB0b29sOiBUb29sTW9kZSA9ICdidWlsZCc7XG4gIHByaXZhdGUgc2VsZWN0ZWRJc290b3BlOiBJc290b3BlVHlwZSA9ICdDMTInO1xuICBwcml2YXRlIHNjYXJjaXR5OiBTY2FyY2l0eVN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgc2NhcmNlSXNvdG9wZTogbnVsbCxcbiAgICByZW1haW5pbmdTdG9jazogMCxcbiAgICBtYXhTdG9jazogMCxcbiAgICB0aW1lTGVmdDogMCxcbiAgICBtZXNzYWdlOiAnJyxcbiAgfTtcblxuICBwcml2YXRlIG9yZGVyTWF0Y2hlZCA9IGZhbHNlO1xuICBwcml2YXRlIGFwcHJvdmluZyA9IGZhbHNlO1xuICBwcml2YXRlIHNob3BPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0Tm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0RHJhZ05vZGVJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJDZWxsOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBsYXlvdXRJbmZvITogR3JpZExheW91dDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKCkgPT4gdm9pZDtcblxuICAvLyBQZXJzaXN0ZW50IEhVRCB0ZXh0ICYgY29udGFpbmVyIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0b3BIdWQhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJvdHRvbUh1ZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2NhcmNpdHlCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvYXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuICBwcml2YXRlIHN0YW1wQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzaG9wT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gRHluYW1pYyBIVUQgdGV4dHNcbiAgcHJpdmF0ZSBvcmRlckNvZGVUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvcmRlclRpdGxlVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3JkZXJTcGVjVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY3JlZGl0c1R4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0blR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgaXVwYWNOYW1lVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZm9ybXVsYVR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZhbWlseVR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJwVmFsVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb2N0YW5lVmFsVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ2F1Z2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NhcmNpdHlUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGJ1aWxkQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZXJhc2VCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjMTJCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjMTNCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjMTJCdG5UeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjMTNCdG5UeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhcHByb3ZlQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBhcHByb3ZlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYXBwcm92ZUJ0blR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpbnRUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuICAgIHRoaXMuYm9uZHMgPSBbXTtcbiAgICB0aGlzLm5vZGVWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5vcmRlckluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmNyZWRpdHMgPSAwO1xuICAgIHRoaXMudG9vbCA9ICdidWlsZCc7XG4gICAgdGhpcy5zZWxlY3RlZElzb3RvcGUgPSAnQzEyJztcbiAgICB0aGlzLm9yZGVyTWF0Y2hlZCA9IGZhbHNlO1xuICAgIHRoaXMuYXBwcm92aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zaG9wT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5kcmFnU3RhcnROb2RlSWQgPSBudWxsO1xuICAgIHRoaXMubGFzdERyYWdOb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJDZWxsID0gbnVsbDtcblxuICAgIGNvbnN0IHNhdmVkID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVkUHJvZ3Jlc3MnKSBhcyBTYXZlZFByb2dyZXNzIHwgdW5kZWZpbmVkO1xuICAgIHRoaXMuY2xhbXBMZXZlbCA9IHNhdmVkPy5jbGFtcExldmVsID8/IDA7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBzYXZlZD8uYmVzdFNjb3JlID8/IDA7XG4gICAgdGhpcy5oaWdoZXN0T3JkZXIgPSBzYXZlZD8uaGlnaGVzdE9yZGVyID8/IDE7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xhYl93b3JrYmVuY2gnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnRyYWNrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmJvbmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuc3BhcmtHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuICAgIHRoaXMudWlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcblxuICAgIHRoaXMudG9wSHVkID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmJvdHRvbUh1ZCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5zY2FyY2l0eUJhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zdGFtcENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zaG9wT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnRvYXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNlYTU4MGMnLFxuICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDEyLCByaWdodDogMTIsIHRvcDogNSwgYm90dG9tOiA1IH0sXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDM1KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5sYXlvdXRJbmZvID0gdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmJ1aWxkQWxsSHVkKCk7XG4gICAgdGhpcy5sb2FkT3JkZXIoMCk7XG4gICAgdGhpcy5iaW5kSW5wdXQoKTtcblxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnTGFiU2NlbmUnKSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXlvdXRJbmZvID0gdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYnVpbGRBbGxIdWQoKTtcbiAgICAgIHRoaXMucmVmcmVzaFZpc3VhbHMoKTtcbiAgICAgIGlmICh0aGlzLnNob3BPcGVuKSB7XG4gICAgICAgIHRoaXMucmVuZGVyU2hvcE92ZXJsYXkoMCwgMCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgICAgdGhpcy5jbGVhckFsbE5vZGVWaXN1YWxzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBXaXJlIGRlYnVnL3Rlc3QgaGVscGVycyBvbiB3aW5kb3cuZ2FtZVxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUucGxhY2VDYXJib24gPSAoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBpc28/OiBJc290b3BlVHlwZSkgPT4ge1xuICAgICAgICBpZiAoaXNvKSB0aGlzLnNlbGVjdGVkSXNvdG9wZSA9IGlzbztcbiAgICAgICAgcmV0dXJuIHRoaXMudHJ5UGxhY2VDYXJib25BdChjb2wsIHJvdyk7XG4gICAgICB9O1xuICAgICAgd2luZG93LmdhbWUuY3ljbGVCb25kID0gKGNBOiBudW1iZXIsIHJBOiBudW1iZXIsIGNCOiBudW1iZXIsIHJCOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMuZ2V0Tm9kZUF0KGNBLCByQSk7XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLmdldE5vZGVBdChjQiwgckIpO1xuICAgICAgICBpZiAoIWEgfHwgIWIpIHJldHVybiBmYWxzZTtcbiAgICAgICAgY29uc3QgYm9uZCA9IHRoaXMuZmluZEJvbmQoYS5pZCwgYi5pZCk7XG4gICAgICAgIGlmICghYm9uZCkgcmV0dXJuIGZhbHNlO1xuICAgICAgICB0aGlzLmN5Y2xlQm9uZE9yZGVyKGJvbmQpO1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH07XG4gICAgICB3aW5kb3cuZ2FtZS5jbGVhckJvYXJkID0gKCkgPT4gdGhpcy5jbGVhckJvYXJkKCk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jR2xvYmFsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IEdyaWRMYXlvdXQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNTAwIHx8IHcgPCA3NjA7XG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA1MiA6IDY2O1xuICAgIGNvbnN0IGJvdHRvbUJhckggPSBjb21wYWN0ID8gODggOiAxMTQ7XG4gICAgY29uc3Qgc2lkZVBhZCA9IGNvbXBhY3QgPyAyMiA6IDQ4O1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgdyAtIHNpZGVQYWQgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNjAsIGggLSB0b3BCYXJIIC0gYm90dG9tQmFySCAtIChjb21wYWN0ID8gMjYgOiA0MikpO1xuXG4gICAgY29uc3QgY2VsbFNpemUgPSBNYXRoLmZsb29yKE1hdGgubWluKGF2YWlsVyAvIEdSSURfQ09MUywgYXZhaWxIIC8gR1JJRF9ST1dTLCBjb21wYWN0ID8gNjQgOiA4OCkpO1xuICAgIGNvbnN0IGdyaWRXID0gY2VsbFNpemUgKiAoR1JJRF9DT0xTIC0gMSk7XG4gICAgY29uc3QgZ3JpZEggPSBjZWxsU2l6ZSAqIChHUklEX1JPV1MgLSAxKTtcbiAgICBjb25zdCBncmlkTGVmdCA9IE1hdGgucm91bmQoKHcgLSBncmlkVykgLyAyKTtcbiAgICBjb25zdCBncmlkVG9wID0gTWF0aC5yb3VuZCh0b3BCYXJIICsgKGggLSB0b3BCYXJIIC0gYm90dG9tQmFySCAtIGdyaWRIKSAvIDIpO1xuXG4gICAgcmV0dXJuIHsgdywgaCwgY29tcGFjdCwgdG9wQmFySCwgYm90dG9tQmFySCwgY2VsbFNpemUsIGdyaWRMZWZ0LCBncmlkVG9wLCBncmlkVywgZ3JpZEggfTtcbiAgfVxuXG4gIHByaXZhdGUgZ3JpZFRvV29ybGQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5sYXlvdXRJbmZvLmdyaWRMZWZ0ICsgY29sICogdGhpcy5sYXlvdXRJbmZvLmNlbGxTaXplLFxuICAgICAgeTogdGhpcy5sYXlvdXRJbmZvLmdyaWRUb3AgKyByb3cgKiB0aGlzLmxheW91dEluZm8uY2VsbFNpemUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgd29ybGRUb0dyaWQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9IHwgbnVsbCB7XG4gICAgY29uc3QgeyBncmlkTGVmdCwgZ3JpZFRvcCwgY2VsbFNpemUgfSA9IHRoaXMubGF5b3V0SW5mbztcbiAgICBjb25zdCBjb2wgPSBNYXRoLnJvdW5kKCh4IC0gZ3JpZExlZnQpIC8gY2VsbFNpemUpO1xuICAgIGNvbnN0IHJvdyA9IE1hdGgucm91bmQoKHkgLSBncmlkVG9wKSAvIGNlbGxTaXplKTtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9DT0xTIHx8IHJvdyA8IDAgfHwgcm93ID49IEdSSURfUk9XUykgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2VudGVyID0gdGhpcy5ncmlkVG9Xb3JsZChjb2wsIHJvdyk7XG4gICAgY29uc3QgY2xhbXBCb251cyA9IENMQU1QX0xFVkVMU1t0aGlzLmNsYW1wTGV2ZWxdPy5zbmFwUmFkaXVzQm9udXMgPz8gMDtcbiAgICBjb25zdCBzbmFwUmFkaXVzID0gY2VsbFNpemUgKiAwLjQ0ICsgY2xhbXBCb251cyAqIDAuMjU7XG4gICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgY2VudGVyLngsIGNlbnRlci55KSA8PSBzbmFwUmFkaXVzKSB7XG4gICAgICByZXR1cm4geyBjb2wsIHJvdyB9O1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgZmluZEJvbmRBdFBvaW50KHg6IG51bWJlciwgeTogbnVtYmVyKTogQm9uZEVkZ2UgfCBudWxsIHtcbiAgICBjb25zdCBoaXREaXN0ID0gTWF0aC5tYXgoMTQsIHRoaXMubGF5b3V0SW5mby5jZWxsU2l6ZSAqIDAuMjIpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJvbmRzKSB7XG4gICAgICBjb25zdCBuYSA9IHRoaXMubm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gYi5hKTtcbiAgICAgIGNvbnN0IG5iID0gdGhpcy5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBiLmIpO1xuICAgICAgaWYgKCFuYSB8fCAhbmIpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcGEgPSB0aGlzLmdyaWRUb1dvcmxkKG5hLmNvbCwgbmEucm93KTtcbiAgICAgIGNvbnN0IHBiID0gdGhpcy5ncmlkVG9Xb3JsZChuYi5jb2wsIG5iLnJvdyk7XG4gICAgICBjb25zdCBtaWRYID0gKHBhLnggKyBwYi54KSAvIDI7XG4gICAgICBjb25zdCBtaWRZID0gKHBhLnkgKyBwYi55KSAvIDI7XG4gICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCBtaWRYLCBtaWRZKSA8PSBoaXREaXN0KSB7XG4gICAgICAgIHJldHVybiBiO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRBbGxIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCBoLCBjb21wYWN0LCB0b3BCYXJILCBib3R0b21CYXJIIH0gPSB0aGlzLmxheW91dEluZm87XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kXG4gICAgY29uc3QgY292ZXJTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnLndpZHRoLCBoIC8gdGhpcy5iZy5oZWlnaHQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIHRoaXMudWlHZnguY2xlYXIoKTtcbiAgICAvLyBUb3AgYmFyIGZyb3N0ZWQgbGFiIHBsYXRlXG4gICAgdGhpcy51aUdmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTQpO1xuICAgIHRoaXMudWlHZnguZmlsbFJlY3QoMCwgMCwgdywgdG9wQmFySCk7XG4gICAgdGhpcy51aUdmeC5saW5lU3R5bGUoMiwgMHhjYmQ1ZTEsIDEpO1xuICAgIHRoaXMudWlHZngubGluZUJldHdlZW4oMCwgdG9wQmFySCwgdywgdG9wQmFySCk7XG5cbiAgICAvLyBCb3R0b20gYmFyIGRhcmstc2xhdGUgaW5zdHJ1bWVudGF0aW9uIGNvbnNvbGVcbiAgICBjb25zdCBiVG9wID0gaCAtIGJvdHRvbUJhckg7XG4gICAgdGhpcy51aUdmeC5maWxsU3R5bGUoMHgwZjE3MmEsIDAuOTYpO1xuICAgIHRoaXMudWlHZnguZmlsbFJlY3QoMCwgYlRvcCwgdywgYm90dG9tQmFySCk7XG4gICAgdGhpcy51aUdmeC5saW5lU3R5bGUoMiwgMHgxMGI5ODEsIDAuODUpO1xuICAgIHRoaXMudWlHZngubGluZUJldHdlZW4oMCwgYlRvcCwgdywgYlRvcCk7XG5cbiAgICB0aGlzLmJ1aWxkVG9wSHVkKCk7XG4gICAgdGhpcy5idWlsZEJvdHRvbUh1ZCgpO1xuICAgIHRoaXMuYnVpbGRTY2FyY2l0eUJhbm5lcigpO1xuICAgIHRoaXMudG9hc3RUZXh0LnNldFBvc2l0aW9uKHcgLyAyLCB0b3BCYXJIICsgKGNvbXBhY3QgPyAyNiA6IDM2KSk7XG4gICAgdGhpcy5kcmF3VHJhY2tHcmlkKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVG9wSHVkKCk6IHZvaWQge1xuICAgIHRoaXMudG9wSHVkLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB7IHcsIGNvbXBhY3QsIHRvcEJhckggfSA9IHRoaXMubGF5b3V0SW5mbztcbiAgICAvLyBMZWF2ZSBzYWZlIHRvcC1sZWZ0IG1hcmdpbiBmb3IgaG9zdCBQbGF5IG1lbnVcbiAgICBjb25zdCBsZWZ0U3RhcnQgPSBjb21wYWN0ID8gNjQgOiA3NjtcblxuICAgIGNvbnN0IGJhZGdlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJhZGdlQmcuZmlsbFN0eWxlKDB4MDU5NjY5LCAxKTtcbiAgICBiYWRnZUJnLmZpbGxSb3VuZGVkUmVjdChsZWZ0U3RhcnQsIGNvbXBhY3QgPyAxMCA6IDE0LCBjb21wYWN0ID8gNjQgOiA3OCwgY29tcGFjdCA/IDMyIDogMzgsIDgpO1xuXG4gICAgdGhpcy5vcmRlckNvZGVUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobGVmdFN0YXJ0ICsgKGNvbXBhY3QgPyAzMiA6IDM5KSwgdG9wQmFySCAvIDIsIHRoaXMuY3VycmVudE9yZGVyLmNvZGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdGl0bGVYID0gbGVmdFN0YXJ0ICsgKGNvbXBhY3QgPyA3NCA6IDkwKTtcbiAgICB0aGlzLm9yZGVyVGl0bGVUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodGl0bGVYLCBjb21wYWN0ID8gOCA6IDExLCBgVEFSR0VUOiAke3RoaXMuY3VycmVudE9yZGVyLnRpdGxlLnRvVXBwZXJDYXNlKCl9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyMwZjE3MmEnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5vcmRlclNwZWNUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodGl0bGVYLCBjb21wYWN0ID8gMjggOiAzNywgdGhpcy5jdXJyZW50T3JkZXIuc3VidGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjNDc1NTY5JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIC8vIFJpZ2h0IHN0YXRzICYgTXV0ZSBidXR0b25cbiAgICBjb25zdCBtdXRlVyA9IDQ0O1xuICAgIGNvbnN0IG11dGVIID0gY29tcGFjdCA/IDM0IDogNDA7XG4gICAgY29uc3QgbXV0ZVggPSB3IC0gMTYgLSBtdXRlVyAvIDI7XG4gICAgY29uc3QgbXV0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBtdXRlQmcuZmlsbFN0eWxlKDB4ZjFmNWY5LCAxKTtcbiAgICBtdXRlQmcuZmlsbFJvdW5kZWRSZWN0KG11dGVYIC0gbXV0ZVcgLyAyLCB0b3BCYXJIIC8gMiAtIG11dGVIIC8gMiwgbXV0ZVcsIG11dGVILCA4KTtcbiAgICBtdXRlQmcubGluZVN0eWxlKDEuNSwgMHg5NGEzYjgsIDEpO1xuICAgIG11dGVCZy5zdHJva2VSb3VuZGVkUmVjdChtdXRlWCAtIG11dGVXIC8gMiwgdG9wQmFySCAvIDIgLSBtdXRlSCAvIDIsIG11dGVXLCBtdXRlSCwgOCk7XG5cbiAgICB0aGlzLm11dGVCdG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobXV0ZVgsIHRvcEJhckggLyAyLCBsYWJBdWRpby5pc011dGVkKCkgPyAnT0ZGJyA6ICdTRlgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IGxhYkF1ZGlvLmlzTXV0ZWQoKSA/ICcjOTRhM2I4JyA6ICcjMGY3NjZlJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgbXV0ZUhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKG11dGVYLCB0b3BCYXJIIC8gMiwgbXV0ZVcsIG11dGVILCAweDAwMDAwMCwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgbXV0ZUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gbGFiQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVHh0LnNldFRleHQobXV0ZWQgPyAnT0ZGJyA6ICdTRlgnKS5zZXRDb2xvcihtdXRlZCA/ICcjOTRhM2I4JyA6ICcjMGY3NjZlJyk7XG4gICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgcmlnaHRTdGF0WCA9IG11dGVYIC0gbXV0ZVcgLyAyIC0gMTQ7XG4gICAgdGhpcy5jcmVkaXRzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHJpZ2h0U3RhdFgsIGNvbXBhY3QgPyA4IDogMTIsIGAke3RoaXMuY3JlZGl0c30gQ1JgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnIzA1OTY2OScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICB0aGlzLnByb2dyZXNzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHJpZ2h0U3RhdFgsIGNvbXBhY3QgPyAyOCA6IDM3LCBgT1JERVIgJHt0aGlzLm9yZGVySW5kZXggKyAxfS8xMCBcdTIwMjIgQ0xBTVAgTFYuJHt0aGlzLmNsYW1wTGV2ZWx9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM2NDc0OGInLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgdGhpcy50b3BIdWQuYWRkKFtcbiAgICAgIGJhZGdlQmcsXG4gICAgICB0aGlzLm9yZGVyQ29kZVR4dCxcbiAgICAgIHRoaXMub3JkZXJUaXRsZVR4dCxcbiAgICAgIHRoaXMub3JkZXJTcGVjVHh0LFxuICAgICAgbXV0ZUJnLFxuICAgICAgdGhpcy5tdXRlQnRuVHh0LFxuICAgICAgbXV0ZUhpdCxcbiAgICAgIHRoaXMuY3JlZGl0c1R4dCxcbiAgICAgIHRoaXMucHJvZ3Jlc3NUeHQsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQm90dG9tSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuYm90dG9tSHVkLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB7IHcsIGgsIGNvbXBhY3QsIGJvdHRvbUJhckggfSA9IHRoaXMubGF5b3V0SW5mbztcbiAgICBjb25zdCBiVG9wID0gaCAtIGJvdHRvbUJhckg7XG4gICAgY29uc3QgcGFkWCA9IGNvbXBhY3QgPyAxMiA6IDIwO1xuXG4gICAgLy8gMS4gTGVmdDogTGl2ZSBJVVBBQyBOYW1lIEJhbm5lclxuICAgIGNvbnN0IGl1cGFjVyA9IE1hdGgubWluKGNvbXBhY3QgPyAyNTUgOiAzNzAsIHcgKiAwLjM0KTtcbiAgICBjb25zdCBpdXBhY1BsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBpdXBhY1BsYXRlLmZpbGxTdHlsZSgweDFlMjkzYiwgMSk7XG4gICAgaXVwYWNQbGF0ZS5maWxsUm91bmRlZFJlY3QocGFkWCwgYlRvcCArIDEwLCBpdXBhY1csIGJvdHRvbUJhckggLSAyMCwgMTApO1xuICAgIGl1cGFjUGxhdGUubGluZVN0eWxlKDEuNSwgMHgzMzQxNTUsIDEpO1xuICAgIGl1cGFjUGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QocGFkWCwgYlRvcCArIDEwLCBpdXBhY1csIGJvdHRvbUJhckggLSAyMCwgMTApO1xuXG4gICAgdGhpcy5mYW1pbHlUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkWCArIDEyLCBiVG9wICsgKGNvbXBhY3QgPyAxNSA6IDE4KSwgJ0lVUEFDIE1PTklUT1InLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLmZvcm11bGFUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkWCArIGl1cGFjVyAtIDEyLCBiVG9wICsgKGNvbXBhY3QgPyAxNSA6IDE4KSwgJ1x1MjAxNCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgIHRoaXMuaXVwYWNOYW1lVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHBhZFggKyAxMiwgYlRvcCArIChjb21wYWN0ID8gMzQgOiA0MiksICdFTVBUWSBUUkFDSycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNnB4JyA6ICcyMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBpdXBhY1cgLSAyNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLmhpbnRUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkWCArIDEyLCBiVG9wICsgYm90dG9tQmFySCAtIChjb21wYWN0ID8gMjQgOiAyOCksIHRoaXMuY3VycmVudE9yZGVyLmhpbnQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgLy8gMi4gQ2VudGVyOiBCb2lsaW5nIFBvaW50ICYgT2N0YW5lIFJhdGluZyBHYXVnZXNcbiAgICBjb25zdCBnYXVnZVggPSBwYWRYICsgaXVwYWNXICsgKGNvbXBhY3QgPyAxMCA6IDE4KTtcbiAgICBjb25zdCBnYXVnZVcgPSBNYXRoLm1pbihjb21wYWN0ID8gMTc1IDogMjMwLCB3ICogMC4yNCk7XG4gICAgdGhpcy5nYXVnZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICBjb25zdCBicExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGdhdWdlWCwgYlRvcCArIChjb21wYWN0ID8gMTQgOiAxOCksICdCT0lMSU5HIFBUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5icFZhbFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChnYXVnZVggKyBnYXVnZVcsIGJUb3AgKyAoY29tcGFjdCA/IDE0IDogMTgpLCAnLS0gXHUwMEIwQycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgIGNvbnN0IG9jdExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGdhdWdlWCwgYlRvcCArIChjb21wYWN0ID8gNDggOiA2MCksICdPQ1RBTkUgUk9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5vY3RhbmVWYWxUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoZ2F1Z2VYICsgZ2F1Z2VXLCBiVG9wICsgKGNvbXBhY3QgPyA0OCA6IDYwKSwgJy0tJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgLy8gMy4gUmlnaHQ6IFRvb2wgQnV0dG9ucyArIElzb3RvcGUgU3dpdGNoZXIgKyBDbGVhciArIEFwcHJvdmUgQ1RBXG4gICAgY29uc3QgY3RybFJpZ2h0ID0gdyAtIHBhZFg7XG4gICAgY29uc3QgYXBwcm92ZVcgPSBjb21wYWN0ID8gMTA2IDogMTM2O1xuICAgIGNvbnN0IGFwcHJvdmVIID0gY29tcGFjdCA/IDUyIDogNjY7XG4gICAgY29uc3QgYXBwcm92ZVggPSBjdHJsUmlnaHQgLSBhcHByb3ZlVyAvIDI7XG4gICAgY29uc3QgYXBwcm92ZVkgPSBiVG9wICsgYm90dG9tQmFySCAvIDI7XG5cbiAgICB0aGlzLmFwcHJvdmVCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoYXBwcm92ZVgsIGFwcHJvdmVZKTtcbiAgICB0aGlzLmFwcHJvdmVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5hcHByb3ZlQnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBUFBST1ZFXFxuT1JERVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzY0NzQ4YicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGFwcHJvdmVIaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBhcHByb3ZlVywgYXBwcm92ZUgsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBhcHByb3ZlSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGxhYkF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMub3JkZXJNYXRjaGVkICYmICF0aGlzLmFwcHJvdmluZyAmJiAhdGhpcy5zaG9wT3Blbikge1xuICAgICAgICB0aGlzLnRyaWdnZXJBcHByb3ZlZFNlcXVlbmNlKCk7XG4gICAgICB9IGVsc2UgaWYgKCF0aGlzLm9yZGVyTWF0Y2hlZCkge1xuICAgICAgICB0aGlzLnNob3dUb2FzdCgnTWF0Y2ggdGhlIHRhcmdldCBvcmRlciBzcGVjcyBmaXJzdCEnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmFwcHJvdmVCdG5Db250YWluZXIuYWRkKFt0aGlzLmFwcHJvdmVCdG5CZywgdGhpcy5hcHByb3ZlQnRuVHh0LCBhcHByb3ZlSGl0XSk7XG5cbiAgICAvLyBDb21wYWN0IDItcm93IHRvb2wgZ3JpZCBpbW1lZGlhdGVseSBsZWZ0IG9mIEFwcHJvdmUgYnV0dG9uXG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyA2MiA6IDc2O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gMjggOiAzNDtcbiAgICBjb25zdCBnYXAgPSA2O1xuICAgIGNvbnN0IGNvbDJYID0gYXBwcm92ZVggLSBhcHByb3ZlVyAvIDIgLSAxMiAtIGJ0blcgLyAyO1xuICAgIGNvbnN0IGNvbDFYID0gY29sMlggLSBidG5XIC0gZ2FwO1xuICAgIGNvbnN0IHJvdzFZID0gYlRvcCArIGJvdHRvbUJhckggLyAyIC0gYnRuSCAvIDIgLSBnYXAgLyAyO1xuICAgIGNvbnN0IHJvdzJZID0gYlRvcCArIGJvdHRvbUJhckggLyAyICsgYnRuSCAvIDIgKyBnYXAgLyAyO1xuXG4gICAgLy8gQlVJTEQgYnV0dG9uXG4gICAgdGhpcy5idWlsZEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBidWlsZFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjb2wxWCwgcm93MVksICdCVUlMRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGJ1aWxkSGl0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKGNvbDFYLCByb3cxWSwgYnRuVywgYnRuSCwgMHgwMDAwMDAsIDApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBidWlsZEhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMudG9vbCA9ICdidWlsZCc7XG4gICAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICAgIH0pO1xuXG4gICAgLy8gRVJBU0UgYnV0dG9uXG4gICAgdGhpcy5lcmFzZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBlcmFzZVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjb2wyWCwgcm93MVksICdFUkFTRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGVyYXNlSGl0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKGNvbDJYLCByb3cxWSwgYnRuVywgYnRuSCwgMHgwMDAwMDAsIDApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBlcmFzZUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMudG9vbCA9ICdlcmFzZSc7XG4gICAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICAgIH0pO1xuXG4gICAgLy8gQy0xMiAvIEMtMTMgSXNvdG9wZSBidXR0b25zXG4gICAgdGhpcy5jMTJCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jMTJCdG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY29sMVgsIHJvdzJZLCAnQy0xMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGMxMkhpdCA9IHRoaXMuYWRkLnJlY3RhbmdsZShjb2wxWCwgcm93MlksIGJ0blcsIGJ0bkgsIDB4MDAwMDAwLCAwKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYzEySGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGxhYkF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zZWxlY3RlZElzb3RvcGUgPSAnQzEyJztcbiAgICAgIHRoaXMudG9vbCA9ICdidWlsZCc7XG4gICAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jMTNCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jMTNCdG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY29sMlgsIHJvdzJZLCAnQy0xMycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGMxM0hpdCA9IHRoaXMuYWRkLnJlY3RhbmdsZShjb2wyWCwgcm93MlksIGJ0blcsIGJ0bkgsIDB4MDAwMDAwLCAwKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYzEzSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGxhYkF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zZWxlY3RlZElzb3RvcGUgPSAnQzEzJztcbiAgICAgIHRoaXMudG9vbCA9ICdidWlsZCc7XG4gICAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICAgIH0pO1xuXG4gICAgLy8gQ0xFQVIgYnV0dG9uIHRvIHRoZSBsZWZ0IG9mIEJVSUxEL0MtMTJcbiAgICBjb25zdCBjbGVhclcgPSBjb21wYWN0ID8gNTIgOiA2MjtcbiAgICBjb25zdCBjbGVhclggPSBjb2wxWCAtIGJ0blcgLyAyIC0gZ2FwIC0gY2xlYXJXIC8gMjtcbiAgICBjb25zdCBjbGVhclkgPSBiVG9wICsgYm90dG9tQmFySCAvIDI7XG4gICAgY29uc3QgY2xlYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2xlYXJCZy5maWxsU3R5bGUoMHgzMzQxNTUsIDEpO1xuICAgIGNsZWFyQmcuZmlsbFJvdW5kZWRSZWN0KGNsZWFyWCAtIGNsZWFyVyAvIDIsIGNsZWFyWSAtIGFwcHJvdmVIIC8gMiwgY2xlYXJXLCBhcHByb3ZlSCwgOCk7XG4gICAgY2xlYXJCZy5saW5lU3R5bGUoMSwgMHg0NzU1NjksIDEpO1xuICAgIGNsZWFyQmcuc3Ryb2tlUm91bmRlZFJlY3QoY2xlYXJYIC0gY2xlYXJXIC8gMiwgY2xlYXJZIC0gYXBwcm92ZUggLyAyLCBjbGVhclcsIGFwcHJvdmVILCA4KTtcbiAgICBjb25zdCBjbGVhclR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjbGVhclgsIGNsZWFyWSwgJ0NMRUFSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgY2xlYXJIaXQgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY2xlYXJYLCBjbGVhclksIGNsZWFyVywgYXBwcm92ZUgsIDB4MDAwMDAwLCAwKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY2xlYXJIaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgbGFiQXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmNsZWFyQm9hcmQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYm90dG9tSHVkLmFkZChbXG4gICAgICBpdXBhY1BsYXRlLFxuICAgICAgdGhpcy5mYW1pbHlUeHQsXG4gICAgICB0aGlzLmZvcm11bGFUeHQsXG4gICAgICB0aGlzLml1cGFjTmFtZVR4dCxcbiAgICAgIHRoaXMuaGludFR4dCxcbiAgICAgIHRoaXMuZ2F1Z2VHZngsXG4gICAgICBicExhYmVsLFxuICAgICAgdGhpcy5icFZhbFR4dCxcbiAgICAgIG9jdExhYmVsLFxuICAgICAgdGhpcy5vY3RhbmVWYWxUeHQsXG4gICAgICB0aGlzLmFwcHJvdmVCdG5Db250YWluZXIsXG4gICAgICB0aGlzLmJ1aWxkQnRuQmcsXG4gICAgICBidWlsZFR4dCxcbiAgICAgIGJ1aWxkSGl0LFxuICAgICAgdGhpcy5lcmFzZUJ0bkJnLFxuICAgICAgZXJhc2VUeHQsXG4gICAgICBlcmFzZUhpdCxcbiAgICAgIHRoaXMuYzEyQnRuQmcsXG4gICAgICB0aGlzLmMxMkJ0blR4dCxcbiAgICAgIGMxMkhpdCxcbiAgICAgIHRoaXMuYzEzQnRuQmcsXG4gICAgICB0aGlzLmMxM0J0blR4dCxcbiAgICAgIGMxM0hpdCxcbiAgICAgIGNsZWFyQmcsXG4gICAgICBjbGVhclR4dCxcbiAgICAgIGNsZWFySGl0LFxuICAgIF0pO1xuXG4gICAgLy8gU3RvcmUgYnV0dG9uIGNvb3JkaW5hdGVzIGZvciByZWRyYXdpbmcgYWN0aXZlIGhpZ2hsaWdodHNcbiAgICB0aGlzLmJ1aWxkQnRuQmcuc2V0RGF0YSgncmVjdCcsIHsgeDogY29sMVggLSBidG5XIC8gMiwgeTogcm93MVkgLSBidG5IIC8gMiwgdzogYnRuVywgaDogYnRuSCB9KTtcbiAgICB0aGlzLmVyYXNlQnRuQmcuc2V0RGF0YSgncmVjdCcsIHsgeDogY29sMlggLSBidG5XIC8gMiwgeTogcm93MVkgLSBidG5IIC8gMiwgdzogYnRuVywgaDogYnRuSCB9KTtcbiAgICB0aGlzLmMxMkJ0bkJnLnNldERhdGEoJ3JlY3QnLCB7IHg6IGNvbDFYIC0gYnRuVyAvIDIsIHk6IHJvdzJZIC0gYnRuSCAvIDIsIHc6IGJ0blcsIGg6IGJ0bkggfSk7XG4gICAgdGhpcy5jMTNCdG5CZy5zZXREYXRhKCdyZWN0JywgeyB4OiBjb2wyWCAtIGJ0blcgLyAyLCB5OiByb3cyWSAtIGJ0bkggLyAyLCB3OiBidG5XLCBoOiBidG5IIH0pO1xuICAgIHRoaXMuYXBwcm92ZUJ0bkJnLnNldERhdGEoJ3NpemUnLCB7IHc6IGFwcHJvdmVXLCBoOiBhcHByb3ZlSCB9KTtcbiAgICB0aGlzLmdhdWdlR2Z4LnNldERhdGEoJ2JvdW5kcycsIHsgeDogZ2F1Z2VYLCB3OiBnYXVnZVcsIGJUb3AsIGNvbXBhY3QgfSk7XG5cbiAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICAgIHRoaXMucmVmcmVzaEh1ZE1ldHJpY3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTY2FyY2l0eUJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLnNjYXJjaXR5QmFubmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB7IHcsIHRvcEJhckgsIGNvbXBhY3QgfSA9IHRoaXMubGF5b3V0SW5mbztcbiAgICBjb25zdCBidyA9IE1hdGgubWluKHcgLSA0MCwgY29tcGFjdCA/IDM4MCA6IDQ4MCk7XG4gICAgY29uc3QgYmggPSBjb21wYWN0ID8gMjQgOiAyODtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4ZmVmM2M3LCAwLjk2KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCA4KTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHhmNTllMGIsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOCk7XG5cbiAgICB0aGlzLnNjYXJjaXR5VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzkyNDAwZScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc2NhcmNpdHlCYW5uZXIuYWRkKFtiZywgdGhpcy5zY2FyY2l0eVR4dF0pO1xuICAgIHRoaXMuc2NhcmNpdHlCYW5uZXIuc2V0UG9zaXRpb24odyAvIDIsIHRvcEJhckggKyBiaCAvIDIgKyA2KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RyYWNrR3JpZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy50cmFja0dmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgeyBncmlkTGVmdCwgZ3JpZFRvcCwgZ3JpZFcsIGdyaWRILCBjZWxsU2l6ZSB9ID0gdGhpcy5sYXlvdXRJbmZvO1xuXG4gICAgLy8gQnJpZ2h0IGFzc2VtYmx5IHRyYWNrIGJhY2twbGF0ZVxuICAgIGNvbnN0IHBhZCA9IGNlbGxTaXplICogMC41NjtcbiAgICBnLmZpbGxTdHlsZSgweGY4ZmFmYywgMC43OCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZ3JpZExlZnQgLSBwYWQsIGdyaWRUb3AgLSBwYWQsIGdyaWRXICsgcGFkICogMiwgZ3JpZEggKyBwYWQgKiAyLCAxNik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhjYmQ1ZTEsIDAuOTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoZ3JpZExlZnQgLSBwYWQsIGdyaWRUb3AgLSBwYWQsIGdyaWRXICsgcGFkICogMiwgZ3JpZEggKyBwYWQgKiAyLCAxNik7XG5cbiAgICAvLyBTdWJ0bGUgdHJhY2sgcmFpbHMgYmV0d2VlbiBzbmFwIHNvY2tldHNcbiAgICBnLmxpbmVTdHlsZSgyLCAweGRiZTVlZiwgMC45KTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBjb25zdCB5ID0gZ3JpZFRvcCArIHIgKiBjZWxsU2l6ZTtcbiAgICAgIGcubGluZUJldHdlZW4oZ3JpZExlZnQsIHksIGdyaWRMZWZ0ICsgZ3JpZFcsIHkpO1xuICAgIH1cbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICBjb25zdCB4ID0gZ3JpZExlZnQgKyBjICogY2VsbFNpemU7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgsIGdyaWRUb3AsIHgsIGdyaWRUb3AgKyBncmlkSCk7XG4gICAgfVxuXG4gICAgLy8gU25hcCBzb2NrZXRzXG4gICAgY29uc3Qgc29ja2V0UiA9IE1hdGgubWF4KDcsIGNlbGxTaXplICogMC4xMyk7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCBwID0gdGhpcy5ncmlkVG9Xb3JsZChjLCByKTtcbiAgICAgICAgY29uc3QgaG92ZXJlZCA9IHRoaXMuaG92ZXJDZWxsICYmIHRoaXMuaG92ZXJDZWxsLmNvbCA9PT0gYyAmJiB0aGlzLmhvdmVyQ2VsbC5yb3cgPT09IHI7XG5cbiAgICAgICAgZy5maWxsU3R5bGUoaG92ZXJlZCA/IDB4ZDFmYWU1IDogMHhlMmU4ZjAsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHNvY2tldFIpO1xuICAgICAgICBnLmxpbmVTdHlsZShob3ZlcmVkID8gMi41IDogMS41LCBob3ZlcmVkID8gMHgxMGI5ODEgOiAweDk0YTNiOCwgMC45NSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHAueCwgcC55LCBzb2NrZXRSKTtcblxuICAgICAgICAvLyBTaG93IHByZWNpc2lvbiBjbGFtcCBjb3JuZXIgdGlja3Mgd2hlbiB1cGdyYWRlZCFcbiAgICAgICAgaWYgKHRoaXMuY2xhbXBMZXZlbCA+IDApIHtcbiAgICAgICAgICBjb25zdCBiciA9IHNvY2tldFIgKyA1O1xuICAgICAgICAgIGcubGluZVN0eWxlKDEuNSwgMHgwNTk2NjksIDAuNDUgKyB0aGlzLmNsYW1wTGV2ZWwgKiAwLjA4KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHAueCAtIGJyLCBwLnkgLSBiciwgcC54IC0gYnIgKyA0LCBwLnkgLSBicik7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihwLnggLSBiciwgcC55IC0gYnIsIHAueCAtIGJyLCBwLnkgLSBiciArIDQpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4ocC54ICsgYnIsIHAueSArIGJyLCBwLnggKyBiciAtIDQsIHAueSArIGJyKTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHAueCArIGJyLCBwLnkgKyBiciwgcC54ICsgYnIsIHAueSArIGJyIC0gNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2hvcE9wZW4gfHwgdGhpcy5hcHByb3ZpbmcpIHJldHVybjtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLndvcmxkVG9HcmlkKHAueCwgcC55KTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPVxuICAgICAgICBjZWxsPy5jb2wgIT09IHRoaXMuaG92ZXJDZWxsPy5jb2wgfHwgY2VsbD8ucm93ICE9PSB0aGlzLmhvdmVyQ2VsbD8ucm93O1xuICAgICAgdGhpcy5ob3ZlckNlbGwgPSBjZWxsO1xuICAgICAgaWYgKGNoYW5nZWQpIHRoaXMuZHJhd1RyYWNrR3JpZCgpO1xuXG4gICAgICAvLyBEcmFnLWNoYWluaW5nIGNhcmJvbiBhdG9tcyBpbiBidWlsZCBtb2RlXG4gICAgICBpZiAocC5pc0Rvd24gJiYgcC5sZWZ0QnV0dG9uRG93bigpICYmIHRoaXMudG9vbCA9PT0gJ2J1aWxkJyAmJiB0aGlzLmxhc3REcmFnTm9kZUlkICYmIGNlbGwpIHtcbiAgICAgICAgY29uc3QgcHJldk5vZGUgPSB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IHRoaXMubGFzdERyYWdOb2RlSWQpO1xuICAgICAgICBpZiAoIXByZXZOb2RlKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyhwcmV2Tm9kZS5jb2wgLSBjZWxsLmNvbCkgKyBNYXRoLmFicyhwcmV2Tm9kZS5yb3cgLSBjZWxsLnJvdyk7XG4gICAgICAgIGlmIChkaXN0ID09PSAxKSB7XG4gICAgICAgICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmdldE5vZGVBdChjZWxsLmNvbCwgY2VsbC5yb3cpO1xuICAgICAgICAgIGlmICghZXhpc3RpbmcpIHtcbiAgICAgICAgICAgIC8vIFBsYWNlIG5ldyBjYXJib24gYW5kIGJvbmQgdG8gcHJldk5vZGVcbiAgICAgICAgICAgIGlmICh0aGlzLnRyeVBsYWNlQ2FyYm9uQXQoY2VsbC5jb2wsIGNlbGwucm93LCBwcmV2Tm9kZS5pZCkpIHtcbiAgICAgICAgICAgICAgY29uc3QgcGxhY2VkID0gdGhpcy5nZXROb2RlQXQoY2VsbC5jb2wsIGNlbGwucm93KTtcbiAgICAgICAgICAgICAgaWYgKHBsYWNlZCkgdGhpcy5sYXN0RHJhZ05vZGVJZCA9IHBsYWNlZC5pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGVsc2UgaWYgKCF0aGlzLmZpbmRCb25kKHByZXZOb2RlLmlkLCBleGlzdGluZy5pZCkpIHtcbiAgICAgICAgICAgIC8vIENvbm5lY3QgZXhpc3RpbmcgYWRqYWNlbnQgY2FyYm9uIChlbmFibGVzIGNsb3NpbmcgcmluZ3MhKVxuICAgICAgICAgICAgdGhpcy50cnlBZGRCb25kKHByZXZOb2RlLmlkLCBleGlzdGluZy5pZCk7XG4gICAgICAgICAgICB0aGlzLmxhc3REcmFnTm9kZUlkID0gZXhpc3RpbmcuaWQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgbGFiQXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zaG9wT3BlbiB8fCB0aGlzLmFwcHJvdmluZykgcmV0dXJuO1xuICAgICAgLy8gSWdub3JlIGNsaWNrcyBpbnNpZGUgdG9wIG9yIGJvdHRvbSBIVUQgYmFyc1xuICAgICAgaWYgKHAueSA8IHRoaXMubGF5b3V0SW5mby50b3BCYXJIIHx8IHAueSA+IHRoaXMubGF5b3V0SW5mby5oIC0gdGhpcy5sYXlvdXRJbmZvLmJvdHRvbUJhckgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBjb25zdCByaWdodENsaWNrID0gcC5yaWdodEJ1dHRvbkRvd24oKTtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLndvcmxkVG9HcmlkKHAueCwgcC55KTtcblxuICAgICAgaWYgKHJpZ2h0Q2xpY2sgfHwgdGhpcy50b29sID09PSAnZXJhc2UnKSB7XG4gICAgICAgIGlmIChjZWxsKSB7XG4gICAgICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuZ2V0Tm9kZUF0KGNlbGwuY29sLCBjZWxsLnJvdyk7XG4gICAgICAgICAgaWYgKG5vZGUpIHtcbiAgICAgICAgICAgIHRoaXMucmVtb3ZlTm9kZShub2RlLmlkKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYm9uZCA9IHRoaXMuZmluZEJvbmRBdFBvaW50KHAueCwgcC55KTtcbiAgICAgICAgaWYgKGJvbmQpIHtcbiAgICAgICAgICB0aGlzLnJlbW92ZUJvbmQoYm9uZC5pZCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCdWlsZCBtb2RlOiBjaGVjayBib25kIGNsaWNrIGZpcnN0IGlmIG5vdCBkaXJlY3RseSBvbiBhIGNhcmJvbiBub2RlXG4gICAgICBpZiAoY2VsbCkge1xuICAgICAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuZ2V0Tm9kZUF0KGNlbGwuY29sLCBjZWxsLnJvdyk7XG4gICAgICAgIGlmIChleGlzdGluZykge1xuICAgICAgICAgIHRoaXMuZHJhZ1N0YXJ0Tm9kZUlkID0gZXhpc3RpbmcuaWQ7XG4gICAgICAgICAgdGhpcy5sYXN0RHJhZ05vZGVJZCA9IGV4aXN0aW5nLmlkO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy50cnlQbGFjZUNhcmJvbkF0KGNlbGwuY29sLCBjZWxsLnJvdykpIHtcbiAgICAgICAgICBjb25zdCBwbGFjZWQgPSB0aGlzLmdldE5vZGVBdChjZWxsLmNvbCwgY2VsbC5yb3cpO1xuICAgICAgICAgIGlmIChwbGFjZWQpIHtcbiAgICAgICAgICAgIHRoaXMuZHJhZ1N0YXJ0Tm9kZUlkID0gcGxhY2VkLmlkO1xuICAgICAgICAgICAgdGhpcy5sYXN0RHJhZ05vZGVJZCA9IHBsYWNlZC5pZDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UgY2hlY2sgaWYgdXNlciBjbGlja2VkIGEgYm9uZCB0byBjeWNsZSAxIC0+IDIgLT4gMyAtPiAxXG4gICAgICBjb25zdCBib25kID0gdGhpcy5maW5kQm9uZEF0UG9pbnQocC54LCBwLnkpO1xuICAgICAgaWYgKGJvbmQpIHtcbiAgICAgICAgdGhpcy5jeWNsZUJvbmRPcmRlcihib25kKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0Tm9kZUlkID0gbnVsbDtcbiAgICAgIHRoaXMubGFzdERyYWdOb2RlSWQgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vcmRlck1hdGNoZWQgJiYgIXRoaXMuYXBwcm92aW5nICYmICF0aGlzLnNob3BPcGVuKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckFwcHJvdmVkU2VxdWVuY2UoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNob3BPcGVuKSB7XG4gICAgICAgIHRoaXMudG9vbCA9IHRoaXMudG9vbCA9PT0gJ2J1aWxkJyA/ICdlcmFzZScgOiAnYnVpbGQnO1xuICAgICAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXROb2RlQXQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogQ2FyYm9uTm9kZSB8IHVuZGVmaW5lZCB7XG4gICAgcmV0dXJuIHRoaXMubm9kZXMuZmluZCgobikgPT4gbi5jb2wgPT09IGNvbCAmJiBuLnJvdyA9PT0gcm93KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZEJvbmQoaWRBOiBzdHJpbmcsIGlkQjogc3RyaW5nKTogQm9uZEVkZ2UgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLmJvbmRzLmZpbmQoXG4gICAgICAoYikgPT4gKGIuYSA9PT0gaWRBICYmIGIuYiA9PT0gaWRCKSB8fCAoYi5hID09PSBpZEIgJiYgYi5iID09PSBpZEEpXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5UGxhY2VDYXJib25BdChjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIHByZWZlcnJlZE5laWdoYm9ySWQ/OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5nZXROb2RlQXQoY29sLCByb3cpKSByZXR1cm4gZmFsc2U7XG5cbiAgICAvLyBDaGVjayBzY2FyY2l0eSBsaW1pdCBmb3Igc2VsZWN0ZWQgaXNvdG9wZVxuICAgIGlmIChcbiAgICAgIHRoaXMuc2NhcmNpdHkuYWN0aXZlICYmXG4gICAgICB0aGlzLnNjYXJjaXR5LnNjYXJjZUlzb3RvcGUgPT09IHRoaXMuc2VsZWN0ZWRJc290b3BlICYmXG4gICAgICB0aGlzLnNjYXJjaXR5LnJlbWFpbmluZ1N0b2NrIDw9IDBcbiAgICApIHtcbiAgICAgIGNvbnN0IGFsdDogSXNvdG9wZVR5cGUgPSB0aGlzLnNlbGVjdGVkSXNvdG9wZSA9PT0gJ0MxMicgPyAnQzEzJyA6ICdDMTInO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYCR7dGhpcy5zZWxlY3RlZElzb3RvcGV9IGRlcGxldGVkISBTd2l0Y2hlZCB0byAke2FsdH1gKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRJc290b3BlID0gYWx0O1xuICAgICAgdGhpcy5yZWZyZXNoVG9vbEJ1dHRvbnMoKTtcbiAgICB9XG5cbiAgICBjb25zdCBpZCA9IGBjXyR7RGF0ZS5ub3coKX1fJHtNYXRoLnJhbmRvbSgpLnRvU3RyaW5nKDM2KS5zbGljZSgyLCA2KX1gO1xuICAgIGNvbnN0IG5vZGU6IENhcmJvbk5vZGUgPSB7IGlkLCBjb2wsIHJvdywgaXNvdG9wZTogdGhpcy5zZWxlY3RlZElzb3RvcGUgfTtcbiAgICB0aGlzLm5vZGVzLnB1c2gobm9kZSk7XG5cbiAgICBpZiAodGhpcy5zY2FyY2l0eS5hY3RpdmUgJiYgdGhpcy5zY2FyY2l0eS5zY2FyY2VJc290b3BlID09PSBub2RlLmlzb3RvcGUpIHtcbiAgICAgIHRoaXMuc2NhcmNpdHkucmVtYWluaW5nU3RvY2sgPSBNYXRoLm1heCgwLCB0aGlzLnNjYXJjaXR5LnJlbWFpbmluZ1N0b2NrIC0gMSk7XG4gICAgICB0aGlzLnJlZnJlc2hTY2FyY2l0eUJhbm5lcigpO1xuICAgICAgdGhpcy5yZWZyZXNoVG9vbEJ1dHRvbnMoKTtcbiAgICB9XG5cbiAgICAvLyBBdXRvLWJvbmQgd2l0aCBvcnRob2dvbmFsIG5laWdoYm9ycyB0aGF0IGhhdmUgZnJlZSB2YWxlbmNlICg8IDQpXG4gICAgY29uc3QgZGlycyA9IFtcbiAgICAgIFsxLCAwXSxcbiAgICAgIFstMSwgMF0sXG4gICAgICBbMCwgMV0sXG4gICAgICBbMCwgLTFdLFxuICAgIF07XG4gICAgY29uc3QgbmVpZ2hib3JzOiBDYXJib25Ob2RlW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IFtkYywgZHJdIG9mIGRpcnMpIHtcbiAgICAgIGNvbnN0IG5iID0gdGhpcy5nZXROb2RlQXQoY29sICsgZGMsIHJvdyArIGRyKTtcbiAgICAgIGlmIChuYikgbmVpZ2hib3JzLnB1c2gobmIpO1xuICAgIH1cblxuICAgIC8vIFByaW9yaXRpemUgcHJlZmVycmVkIGRyYWcgbmVpZ2hib3IgZmlyc3RcbiAgICBpZiAocHJlZmVycmVkTmVpZ2hib3JJZCkge1xuICAgICAgbmVpZ2hib3JzLnNvcnQoKGEsIGIpID0+IChhLmlkID09PSBwcmVmZXJyZWROZWlnaGJvcklkID8gLTEgOiBiLmlkID09PSBwcmVmZXJyZWROZWlnaGJvcklkID8gMSA6IDApKTtcbiAgICB9XG5cbiAgICBsZXQgYm9uZGVkQW55ID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBuYiBvZiBuZWlnaGJvcnMpIHtcbiAgICAgIGNvbnN0IG5iU3VtID0gZ2V0Q2FyYm9uQm9uZE9yZGVyU3VtKG5iLmlkLCB0aGlzLmJvbmRzKTtcbiAgICAgIGNvbnN0IG15U3VtID0gZ2V0Q2FyYm9uQm9uZE9yZGVyU3VtKG5vZGUuaWQsIHRoaXMuYm9uZHMpO1xuICAgICAgaWYgKG5iU3VtIDwgNCAmJiBteVN1bSA8IDQpIHtcbiAgICAgICAgdGhpcy5ib25kcy5wdXNoKHtcbiAgICAgICAgICBpZDogYGJfJHtub2RlLmlkfV8ke25iLmlkfWAsXG4gICAgICAgICAgYTogbm9kZS5pZCxcbiAgICAgICAgICBiOiBuYi5pZCxcbiAgICAgICAgICBvcmRlcjogMSxcbiAgICAgICAgfSk7XG4gICAgICAgIGJvbmRlZEFueSA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKG5iU3VtID49IDQpIHtcbiAgICAgICAgLy8gVHJpZ2dlciB0aW55IGNvbWJ1c3Rpb24gcHVmZiBvbiBvdmVyYm9uZGVkIG5laWdoYm9yIVxuICAgICAgICBjb25zdCBucCA9IHRoaXMuZ3JpZFRvV29ybGQobmIuY29sLCBuYi5yb3cpO1xuICAgICAgICB0aGlzLnNwYXduQ29tYnVzdGlvblB1ZmYobnAueCwgbnAueSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCFib25kZWRBbnkgJiYgbmVpZ2hib3JzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdBZGphY2VudCBjYXJib24gYWxyZWFkeSBoYXMgNCBib25kcyEnKTtcbiAgICB9XG5cbiAgICBsYWJBdWRpby5wbGF5U25hcENsaWNrKHRoaXMuY2xhbXBMZXZlbCk7XG4gICAgdGhpcy5jcmVhdGVOb2RlVmlzdWFsKG5vZGUpO1xuICAgIHRoaXMucmVjb21wdXRlTW9sZWN1bGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5QWRkQm9uZChpZEE6IHN0cmluZywgaWRCOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5maW5kQm9uZChpZEEsIGlkQikpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzdW1BID0gZ2V0Q2FyYm9uQm9uZE9yZGVyU3VtKGlkQSwgdGhpcy5ib25kcyk7XG4gICAgY29uc3Qgc3VtQiA9IGdldENhcmJvbkJvbmRPcmRlclN1bShpZEIsIHRoaXMuYm9uZHMpO1xuICAgIGlmIChzdW1BICsgMSA+IDQgfHwgc3VtQiArIDEgPiA0KSB7XG4gICAgICBjb25zdCBuYSA9IHRoaXMubm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gaWRBKTtcbiAgICAgIGNvbnN0IG5iID0gdGhpcy5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBpZEIpO1xuICAgICAgaWYgKG5hICYmIG5iKSB7XG4gICAgICAgIGNvbnN0IHBhID0gdGhpcy5ncmlkVG9Xb3JsZChuYS5jb2wsIG5hLnJvdyk7XG4gICAgICAgIGNvbnN0IHBiID0gdGhpcy5ncmlkVG9Xb3JsZChuYi5jb2wsIG5iLnJvdyk7XG4gICAgICAgIHRoaXMuc3Bhd25Db21idXN0aW9uUHVmZigocGEueCArIHBiLngpIC8gMiwgKHBhLnkgKyBwYi55KSAvIDIpO1xuICAgICAgfVxuICAgICAgdGhpcy5zaG93VG9hc3QoJ1Vuc3RhYmxlID40IGJvbmRzISBDb21idXN0aW9uIGZpenpsZScpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuYm9uZHMucHVzaCh7IGlkOiBgYl8ke2lkQX1fJHtpZEJ9YCwgYTogaWRBLCBiOiBpZEIsIG9yZGVyOiAxIH0pO1xuICAgIGxhYkF1ZGlvLnBsYXlCb25kQ3ljbGUoMSk7XG4gICAgdGhpcy5yZWNvbXB1dGVNb2xlY3VsZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBjeWNsZUJvbmRPcmRlcihib25kOiBCb25kRWRnZSk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRPcmRlciA9ICgoYm9uZC5vcmRlciAlIDMpICsgMSkgYXMgMSB8IDIgfCAzO1xuICAgIGlmIChuZXh0T3JkZXIgPiBib25kLm9yZGVyKSB7XG4gICAgICBjb25zdCBkZWx0YSA9IG5leHRPcmRlciAtIGJvbmQub3JkZXI7XG4gICAgICBjb25zdCBzdW1BID0gZ2V0Q2FyYm9uQm9uZE9yZGVyU3VtKGJvbmQuYSwgdGhpcy5ib25kcyk7XG4gICAgICBjb25zdCBzdW1CID0gZ2V0Q2FyYm9uQm9uZE9yZGVyU3VtKGJvbmQuYiwgdGhpcy5ib25kcyk7XG4gICAgICBpZiAoc3VtQSArIGRlbHRhID4gNCB8fCBzdW1CICsgZGVsdGEgPiA0KSB7XG4gICAgICAgIC8vIFVuc3RhYmxlID40LWJvbmQgYXR0ZW1wdCEgRml6emxlIGluIHRpbnkgY29tYnVzdGlvbiBwdWZmIGFuZCB3cmFwIHRvIDFcbiAgICAgICAgY29uc3QgbmEgPSB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IGJvbmQuYSk7XG4gICAgICAgIGNvbnN0IG5iID0gdGhpcy5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBib25kLmIpO1xuICAgICAgICBpZiAobmEgJiYgbmIpIHtcbiAgICAgICAgICBjb25zdCBwYSA9IHRoaXMuZ3JpZFRvV29ybGQobmEuY29sLCBuYS5yb3cpO1xuICAgICAgICAgIGNvbnN0IHBiID0gdGhpcy5ncmlkVG9Xb3JsZChuYi5jb2wsIG5iLnJvdyk7XG4gICAgICAgICAgdGhpcy5zcGF3bkNvbWJ1c3Rpb25QdWZmKChwYS54ICsgcGIueCkgLyAyLCAocGEueSArIHBiLnkpIC8gMik7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ1Vuc3RhYmxlISBDYXJib24gY2Fubm90IGV4Y2VlZCA0IGJvbmRzJyk7XG4gICAgICAgIGlmIChib25kLm9yZGVyID4gMSkge1xuICAgICAgICAgIGJvbmQub3JkZXIgPSAxO1xuICAgICAgICAgIHRoaXMucmVjb21wdXRlTW9sZWN1bGUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgYm9uZC5vcmRlciA9IG5leHRPcmRlcjtcbiAgICBsYWJBdWRpby5wbGF5Qm9uZEN5Y2xlKGJvbmQub3JkZXIpO1xuICAgIHRoaXMucmVjb21wdXRlTW9sZWN1bGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlTm9kZShub2RlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMubm9kZXMuZmluZEluZGV4KChuKSA9PiBuLmlkID09PSBub2RlSWQpO1xuICAgIGlmIChpZHggPCAwKSByZXR1cm47XG4gICAgY29uc3QgcmVtb3ZlZCA9IHRoaXMubm9kZXNbaWR4XTtcbiAgICB0aGlzLm5vZGVzLnNwbGljZShpZHgsIDEpO1xuICAgIHRoaXMuYm9uZHMgPSB0aGlzLmJvbmRzLmZpbHRlcigoYikgPT4gYi5hICE9PSBub2RlSWQgJiYgYi5iICE9PSBub2RlSWQpO1xuXG4gICAgLy8gUmV0dXJuIHN0b2NrIGlmIHNjYXJjaXR5IGFjdGl2ZSBmb3IgdGhhdCBpc290b3BlXG4gICAgaWYgKHRoaXMuc2NhcmNpdHkuYWN0aXZlICYmIHRoaXMuc2NhcmNpdHkuc2NhcmNlSXNvdG9wZSA9PT0gcmVtb3ZlZC5pc290b3BlKSB7XG4gICAgICB0aGlzLnNjYXJjaXR5LnJlbWFpbmluZ1N0b2NrID0gTWF0aC5taW4odGhpcy5zY2FyY2l0eS5tYXhTdG9jaywgdGhpcy5zY2FyY2l0eS5yZW1haW5pbmdTdG9jayArIDEpO1xuICAgICAgdGhpcy5yZWZyZXNoU2NhcmNpdHlCYW5uZXIoKTtcbiAgICAgIHRoaXMucmVmcmVzaFRvb2xCdXR0b25zKCk7XG4gICAgfVxuXG4gICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobm9kZUlkKTtcbiAgICBpZiAodmlzKSB7XG4gICAgICB2aXMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIHZpcy5iYWRnZS5kZXN0cm95KCk7XG4gICAgICB2aXMuaHlkcm9nZW5zLmZvckVhY2goKGgpID0+IGguZGVzdHJveSgpKTtcbiAgICAgIHRoaXMubm9kZVZpc3VhbHMuZGVsZXRlKG5vZGVJZCk7XG4gICAgfVxuXG4gICAgbGFiQXVkaW8ucGxheUVyYXNlKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVNb2xlY3VsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVCb25kKGJvbmRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5ib25kcyA9IHRoaXMuYm9uZHMuZmlsdGVyKChiKSA9PiBiLmlkICE9PSBib25kSWQpO1xuICAgIGxhYkF1ZGlvLnBsYXlFcmFzZSgpO1xuICAgIHRoaXMucmVjb21wdXRlTW9sZWN1bGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJCb2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLm5vZGVzID0gW107XG4gICAgdGhpcy5ib25kcyA9IFtdO1xuICAgIHRoaXMuY2xlYXJBbGxOb2RlVmlzdWFscygpO1xuICAgIGlmICh0aGlzLnNjYXJjaXR5LmFjdGl2ZSkge1xuICAgICAgdGhpcy5zY2FyY2l0eS5yZW1haW5pbmdTdG9jayA9IHRoaXMuc2NhcmNpdHkubWF4U3RvY2s7XG4gICAgICB0aGlzLnJlZnJlc2hTY2FyY2l0eUJhbm5lcigpO1xuICAgIH1cbiAgICBsYWJBdWRpby5wbGF5RXJhc2UoKTtcbiAgICB0aGlzLnJlY29tcHV0ZU1vbGVjdWxlKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWxsTm9kZVZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB2aXMgb2YgdGhpcy5ub2RlVmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgdmlzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICB2aXMuYmFkZ2UuZGVzdHJveSgpO1xuICAgICAgdmlzLmh5ZHJvZ2Vucy5mb3JFYWNoKChoKSA9PiBoLmRlc3Ryb3koKSk7XG4gICAgfVxuICAgIHRoaXMubm9kZVZpc3VhbHMuY2xlYXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlTm9kZVZpc3VhbChub2RlOiBDYXJib25Ob2RlKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy5ncmlkVG9Xb3JsZChub2RlLmNvbCwgbm9kZS5yb3cpO1xuICAgIGNvbnN0IHRleCA9IG5vZGUuaXNvdG9wZSA9PT0gJ0MxMycgPyAnY2FyYm9uX2MxMycgOiAnY2FyYm9uX2MxMic7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UocG9zLngsIHBvcy55LCB0ZXgpLnNldERlcHRoKDYpO1xuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHBvcy54LCBwb3MueSwgbm9kZS5pc290b3BlID09PSAnQzEzJyA/ICdcdTAwQjlcdTAwQjNDJyA6ICdDJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiBub2RlLmlzb3RvcGUgPT09ICdDMTMnID8gJyNmZWYwOGEnIDogJyNlMmU4ZjAnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIGNvbnN0IGh5ZHJvZ2VuczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgaHlkcm9nZW5zLnB1c2godGhpcy5hZGQuaW1hZ2UocG9zLngsIHBvcy55LCAnaHlkcm9nZW5fY2FwJykuc2V0RGVwdGgoNSkuc2V0VmlzaWJsZShmYWxzZSkpO1xuICAgIH1cblxuICAgIGNvbnN0IHZpczogTm9kZVZpc3VhbCA9IHsgc3ByaXRlLCBiYWRnZSwgaHlkcm9nZW5zLCBzbmFwU2NhbGU6IDAuMjUgfTtcbiAgICB0aGlzLm5vZGVWaXN1YWxzLnNldChub2RlLmlkLCB2aXMpO1xuXG4gICAgLy8gUHJlY2lzaW9uIENsYW1wcyB2aXNpYmx5IHNwZWVkIHVwIGNhcmJvbiBzbmFwLWFsaWdubWVudCFcbiAgICBjb25zdCBzbmFwTXMgPSBDTEFNUF9MRVZFTFNbdGhpcy5jbGFtcExldmVsXT8uc25hcE1zID8/IDIyMDtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdmlzLFxuICAgICAgc25hcFNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IHNuYXBNcyxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNvbWJ1c3Rpb25QdWZmKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgbGFiQXVkaW8ucGxheUNvbWJ1c3Rpb25QdWZmKCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTEwLCAwLjAwNCk7XG5cbiAgICAvLyBPcmFuZ2UtcmVkIGNvbWJ1c3Rpb24gZW1iZXJzICsgd2hpdGUgc21va2UgcHVmZlxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAxMCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBkaXN0ID0gMTYgKyBNYXRoLnJhbmRvbSgpICogMjQ7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHgsIHksICdwdWZmX2Nsb3VkJylcbiAgICAgICAgLnNldERlcHRoKDI4KVxuICAgICAgICAuc2V0VGludChpICUgMiA9PT0gMCA/IDB4Zjk3MzE2IDogMHhmZWYwOGEpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSgxNCwgMTQpXG4gICAgICAgIC5zZXRBbHBoYSgwLjk1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZykgKiBkaXN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGVYOiBwLnNjYWxlWCAqIDEuNixcbiAgICAgICAgc2NhbGVZOiBwLnNjYWxlWSAqIDEuNixcbiAgICAgICAgZHVyYXRpb246IDI4MCArIE1hdGgucmFuZG9tKCkgKiAxNDAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RUZXh0LnNldFRleHQobXNnKS5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDEpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDIuMDtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE9yZGVyKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm9yZGVySW5kZXggPSBpbmRleDtcbiAgICB0aGlzLmN1cnJlbnRPcmRlciA9IGdldE9yZGVyRm9ySW5kZXgoaW5kZXgpO1xuICAgIHRoaXMub3JkZXJNYXRjaGVkID0gZmFsc2U7XG4gICAgdGhpcy5hcHByb3ZpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNob3BPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5zaG9wT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gQ2xlYXIgZ3JpZCBmb3IgZnJlc2ggb3JkZXJcbiAgICB0aGlzLm5vZGVzID0gW107XG4gICAgdGhpcy5ib25kcyA9IFtdO1xuICAgIHRoaXMuY2xlYXJBbGxOb2RlVmlzdWFscygpO1xuXG4gICAgLy8gQ29uZmlndXJlIGlzb3RvcGUgc2NhcmNpdHkgaWYgdHJpZ2dlcmVkIG9uIHRoaXMgb3JkZXJcbiAgICBpZiAodGhpcy5jdXJyZW50T3JkZXIuc2NhcmNpdHlUcmlnZ2VyKSB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuY3VycmVudE9yZGVyLnNjYXJjaXR5VHJpZ2dlcjtcbiAgICAgIHRoaXMuc2NhcmNpdHkgPSB7XG4gICAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgICAgc2NhcmNlSXNvdG9wZTogc3Quc2NhcmNlSXNvdG9wZSxcbiAgICAgICAgcmVtYWluaW5nU3RvY2s6IHN0LmxpbWl0LFxuICAgICAgICBtYXhTdG9jazogc3QubGltaXQsXG4gICAgICAgIHRpbWVMZWZ0OiBzdC5kdXJhdGlvblNlYyxcbiAgICAgICAgbWVzc2FnZTogc3QubWVzc2FnZSxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NhcmNpdHkgPSB7XG4gICAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICAgIHNjYXJjZUlzb3RvcGU6IG51bGwsXG4gICAgICAgIHJlbWFpbmluZ1N0b2NrOiAwLFxuICAgICAgICBtYXhTdG9jazogMCxcbiAgICAgICAgdGltZUxlZnQ6IDAsXG4gICAgICAgIG1lc3NhZ2U6ICcnLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICB0aGlzLm9yZGVyQ29kZVR4dC5zZXRUZXh0KHRoaXMuY3VycmVudE9yZGVyLmNvZGUpO1xuICAgIHRoaXMub3JkZXJUaXRsZVR4dC5zZXRUZXh0KGBUQVJHRVQ6ICR7dGhpcy5jdXJyZW50T3JkZXIudGl0bGUudG9VcHBlckNhc2UoKX1gKTtcbiAgICB0aGlzLm9yZGVyU3BlY1R4dC5zZXRUZXh0KHRoaXMuY3VycmVudE9yZGVyLnN1YnRpdGxlKTtcbiAgICB0aGlzLmhpbnRUeHQuc2V0VGV4dCh0aGlzLmN1cnJlbnRPcmRlci5oaW50KTtcbiAgICB0aGlzLmNyZWRpdHNUeHQuc2V0VGV4dChgJHt0aGlzLmNyZWRpdHN9IENSYCk7XG4gICAgdGhpcy5wcm9ncmVzc1R4dC5zZXRUZXh0KGBPUkRFUiAke3RoaXMub3JkZXJJbmRleCArIDF9LzEwIFx1MjAyMiBDTEFNUCBMVi4ke3RoaXMuY2xhbXBMZXZlbH1gKTtcblxuICAgIHRoaXMucmVmcmVzaFNjYXJjaXR5QmFubmVyKCk7XG4gICAgdGhpcy5yZWZyZXNoVG9vbEJ1dHRvbnMoKTtcbiAgICB0aGlzLnJlY29tcHV0ZU1vbGVjdWxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZU1vbGVjdWxlKCk6IHZvaWQge1xuICAgIHRoaXMuYW5hbHlzaXMgPSBhbmFseXplTW9sZWN1bGUodGhpcy5ub2RlcywgdGhpcy5ib25kcyk7XG4gICAgdGhpcy5vcmRlck1hdGNoZWQgPSBjaGVja09yZGVyTWF0Y2godGhpcy5hbmFseXNpcywgdGhpcy5jdXJyZW50T3JkZXIpO1xuICAgIHRoaXMucmVmcmVzaEh1ZE1ldHJpY3MoKTtcbiAgICB0aGlzLnJlZnJlc2hUb29sQnV0dG9ucygpO1xuICAgIHRoaXMucmVmcmVzaFZpc3VhbHMoKTtcbiAgICB0aGlzLnN5bmNHbG9iYWxTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkTWV0cmljcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaXVwYWNOYW1lVHh0KSByZXR1cm47XG4gICAgY29uc3QgbmFtZSA9IHRoaXMuYW5hbHlzaXMuZGlzcGxheU5hbWU7XG4gICAgY29uc3QgeyBjb21wYWN0IH0gPSB0aGlzLmxheW91dEluZm87XG4gICAgY29uc3QgZm9udFNpemUgPVxuICAgICAgbmFtZS5sZW5ndGggPiAyNFxuICAgICAgICA/IGNvbXBhY3QgPyAxMyA6IDE2XG4gICAgICAgIDogbmFtZS5sZW5ndGggPiAxOFxuICAgICAgICAgID8gY29tcGFjdCA/IDE0IDogMThcbiAgICAgICAgICA6IGNvbXBhY3QgPyAxNiA6IDIxO1xuICAgIHRoaXMuaXVwYWNOYW1lVHh0LnNldEZvbnRTaXplKGZvbnRTaXplKS5zZXRUZXh0KG5hbWUpO1xuICAgIHRoaXMuZm9ybXVsYVR4dC5zZXRUZXh0KHRoaXMuYW5hbHlzaXMuZm9ybXVsYSk7XG4gICAgdGhpcy5mYW1pbHlUeHQuc2V0VGV4dChcbiAgICAgIHRoaXMuYW5hbHlzaXMuZW1wdHlcbiAgICAgICAgPyAnSVVQQUMgTU9OSVRPUidcbiAgICAgICAgOiB0aGlzLm9yZGVyTWF0Y2hlZFxuICAgICAgICAgID8gYE1BVENIRUQgXHUyMDIyICR7dGhpcy5hbmFseXNpcy5mYW1pbHkudG9VcHBlckNhc2UoKX1gXG4gICAgICAgICAgOiB0aGlzLmFuYWx5c2lzLmZhbWlseS50b1VwcGVyQ2FzZSgpXG4gICAgKTtcbiAgICB0aGlzLmZhbWlseVR4dC5zZXRDb2xvcih0aGlzLm9yZGVyTWF0Y2hlZCA/ICcjMzRkMzk5JyA6IHRoaXMuYW5hbHlzaXMuY29ubmVjdGVkID8gJyMzOGJkZjgnIDogJyNmYjkyM2MnKTtcblxuICAgIGlmICh0aGlzLmFuYWx5c2lzLmVtcHR5IHx8ICF0aGlzLmFuYWx5c2lzLmNvbm5lY3RlZCkge1xuICAgICAgdGhpcy5icFZhbFR4dC5zZXRUZXh0KCctLSBcdTAwQjBDJyk7XG4gICAgICB0aGlzLm9jdGFuZVZhbFR4dC5zZXRUZXh0KCctLScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJwVmFsVHh0LnNldFRleHQoYCR7dGhpcy5hbmFseXNpcy5ib2lsaW5nUG9pbnRDLnRvRml4ZWQoMSl9IFx1MDBCMENgKTtcbiAgICAgIHRoaXMub2N0YW5lVmFsVHh0LnNldFRleHQoYCR7dGhpcy5hbmFseXNpcy5vY3RhbmVSYXRpbmd9IFJPTmApO1xuICAgIH1cblxuICAgIC8vIERyYXcgQm9pbGluZyBQb2ludCAmIE9jdGFuZSBiYXJzXG4gICAgY29uc3QgYiA9IHRoaXMuZ2F1Z2VHZnguZ2V0RGF0YSgnYm91bmRzJykgYXNcbiAgICAgIHwgeyB4OiBudW1iZXI7IHc6IG51bWJlcjsgYlRvcDogbnVtYmVyOyBjb21wYWN0OiBib29sZWFuIH1cbiAgICAgIHwgdW5kZWZpbmVkO1xuICAgIGlmICghYikgcmV0dXJuO1xuICAgIHRoaXMuZ2F1Z2VHZnguY2xlYXIoKTtcbiAgICBjb25zdCBiYXJIID0gYi5jb21wYWN0ID8gOCA6IDEwO1xuICAgIGNvbnN0IGJwWSA9IGIuYlRvcCArIChiLmNvbXBhY3QgPyAzMiA6IDM4KTtcbiAgICBjb25zdCBvY3RZID0gYi5iVG9wICsgKGIuY29tcGFjdCA/IDY2IDogODApO1xuXG4gICAgLy8gQlAgYmFyICgtMTY1XHUwMEIwQyB0byAxMjVcdTAwQjBDKVxuICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFN0eWxlKDB4MWUyOTNiLCAxKTtcbiAgICB0aGlzLmdhdWdlR2Z4LmZpbGxSb3VuZGVkUmVjdChiLngsIGJwWSwgYi53LCBiYXJILCA0KTtcbiAgICBpZiAoIXRoaXMuYW5hbHlzaXMuZW1wdHkgJiYgdGhpcy5hbmFseXNpcy5jb25uZWN0ZWQpIHtcbiAgICAgIGNvbnN0IGJwTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLmFuYWx5c2lzLmJvaWxpbmdQb2ludEMgKyAxNjUpIC8gMjkwLCAwLjA0LCAxKTtcbiAgICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFN0eWxlKDB4MzhiZGY4LCAxKTtcbiAgICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFJvdW5kZWRSZWN0KGIueCwgYnBZLCBiLncgKiBicE5vcm0sIGJhckgsIDQpO1xuICAgIH1cblxuICAgIC8vIE9jdGFuZSBiYXIgKDAgdG8gMTIwKVxuICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFN0eWxlKDB4MWUyOTNiLCAxKTtcbiAgICB0aGlzLmdhdWdlR2Z4LmZpbGxSb3VuZGVkUmVjdChiLngsIG9jdFksIGIudywgYmFySCwgNCk7XG4gICAgaWYgKCF0aGlzLmFuYWx5c2lzLmVtcHR5ICYmIHRoaXMuYW5hbHlzaXMuY29ubmVjdGVkKSB7XG4gICAgICBjb25zdCBvY3ROb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5hbmFseXNpcy5vY3RhbmVSYXRpbmcgLyAxMjAsIDAuMDQsIDEpO1xuICAgICAgY29uc3Qgb2N0Q29sb3IgPSB0aGlzLmFuYWx5c2lzLm9jdGFuZVJhdGluZyA+PSA5MCA/IDB4MTBiOTgxIDogdGhpcy5hbmFseXNpcy5vY3RhbmVSYXRpbmcgPj0gNzAgPyAweGY1OWUwYiA6IDB4Zjk3MzE2O1xuICAgICAgdGhpcy5nYXVnZUdmeC5maWxsU3R5bGUob2N0Q29sb3IsIDEpO1xuICAgICAgdGhpcy5nYXVnZUdmeC5maWxsUm91bmRlZFJlY3QoYi54LCBvY3RZLCBiLncgKiBvY3ROb3JtLCBiYXJILCA0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hUb29sQnV0dG9ucygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYnVpbGRCdG5CZykgcmV0dXJuO1xuXG4gICAgY29uc3QgZHJhd1RvZ2dsZSA9IChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIGFjdGl2ZTogYm9vbGVhbiwgYWN0aXZlQ29sOiBudW1iZXIsIGJvcmRlckNvbDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCByID0gZy5nZXREYXRhKCdyZWN0JykgYXMgeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSB8IHVuZGVmaW5lZDtcbiAgICAgIGlmICghcikgcmV0dXJuO1xuICAgICAgZy5jbGVhcigpO1xuICAgICAgZy5maWxsU3R5bGUoYWN0aXZlID8gYWN0aXZlQ29sIDogMHgxZTI5M2IsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3Qoci54LCByLnksIHIudywgci5oLCA3KTtcbiAgICAgIGcubGluZVN0eWxlKGFjdGl2ZSA/IDIgOiAxLCBhY3RpdmUgPyBib3JkZXJDb2wgOiAweDQ3NTU2OSwgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHIueCwgci55LCByLncsIHIuaCwgNyk7XG4gICAgfTtcblxuICAgIGRyYXdUb2dnbGUodGhpcy5idWlsZEJ0bkJnLCB0aGlzLnRvb2wgPT09ICdidWlsZCcsIDB4MDU5NjY5LCAweDZlZTdiNyk7XG4gICAgZHJhd1RvZ2dsZSh0aGlzLmVyYXNlQnRuQmcsIHRoaXMudG9vbCA9PT0gJ2VyYXNlJywgMHhkYzI2MjYsIDB4ZmNhNWE1KTtcbiAgICBkcmF3VG9nZ2xlKHRoaXMuYzEyQnRuQmcsIHRoaXMuc2VsZWN0ZWRJc290b3BlID09PSAnQzEyJywgMHgwMjg0YzcsIDB4N2RkM2ZjKTtcbiAgICBkcmF3VG9nZ2xlKHRoaXMuYzEzQnRuQmcsIHRoaXMuc2VsZWN0ZWRJc290b3BlID09PSAnQzEzJywgMHhiNDUzMDksIDB4ZmNkMzRkKTtcblxuICAgIC8vIFNjYXJjaXR5IHN0b2NrIGluZGljYXRvciBvbiBpc290b3BlIGJ1dHRvbnNcbiAgICBjb25zdCBjMTJMYWJlbCA9XG4gICAgICB0aGlzLnNjYXJjaXR5LmFjdGl2ZSAmJiB0aGlzLnNjYXJjaXR5LnNjYXJjZUlzb3RvcGUgPT09ICdDMTInXG4gICAgICAgID8gYEMxMjoke3RoaXMuc2NhcmNpdHkucmVtYWluaW5nU3RvY2t9YFxuICAgICAgICA6ICdDLTEyJztcbiAgICBjb25zdCBjMTNMYWJlbCA9XG4gICAgICB0aGlzLnNjYXJjaXR5LmFjdGl2ZSAmJiB0aGlzLnNjYXJjaXR5LnNjYXJjZUlzb3RvcGUgPT09ICdDMTMnXG4gICAgICAgID8gYEMxMzoke3RoaXMuc2NhcmNpdHkucmVtYWluaW5nU3RvY2t9YFxuICAgICAgICA6ICdDLTEzJztcbiAgICB0aGlzLmMxMkJ0blR4dC5zZXRUZXh0KGMxMkxhYmVsKTtcbiAgICB0aGlzLmMxM0J0blR4dC5zZXRUZXh0KGMxM0xhYmVsKTtcblxuICAgIC8vIEFwcHJvdmUgQ1RBIGJ1dHRvbiBzdGF0ZVxuICAgIGNvbnN0IHN6ID0gdGhpcy5hcHByb3ZlQnRuQmcuZ2V0RGF0YSgnc2l6ZScpIGFzIHsgdzogbnVtYmVyOyBoOiBudW1iZXIgfSB8IHVuZGVmaW5lZDtcbiAgICBpZiAoc3opIHtcbiAgICAgIHRoaXMuYXBwcm92ZUJ0bkJnLmNsZWFyKCk7XG4gICAgICBpZiAodGhpcy5vcmRlck1hdGNoZWQpIHtcbiAgICAgICAgdGhpcy5hcHByb3ZlQnRuQmcuZmlsbFN0eWxlKDB4MDU5NjY5LCAxKTtcbiAgICAgICAgdGhpcy5hcHByb3ZlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1zei53IC8gMiwgLXN6LmggLyAyLCBzei53LCBzei5oLCAxMCk7XG4gICAgICAgIHRoaXMuYXBwcm92ZUJ0bkJnLmxpbmVTdHlsZSgyLjUsIDB4NmVlN2I3LCAxKTtcbiAgICAgICAgdGhpcy5hcHByb3ZlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXN6LncgLyAyLCAtc3ouaCAvIDIsIHN6LncsIHN6LmgsIDEwKTtcbiAgICAgICAgdGhpcy5hcHByb3ZlQnRuVHh0LnNldFRleHQoJ1NUQU1QXFxuQVBQUk9WRUQhJykuc2V0Q29sb3IoJyNmZmZmZmYnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXBwcm92ZUJ0bkJnLmZpbGxTdHlsZSgweDFlMjkzYiwgMSk7XG4gICAgICAgIHRoaXMuYXBwcm92ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtc3oudyAvIDIsIC1zei5oIC8gMiwgc3oudywgc3ouaCwgMTApO1xuICAgICAgICB0aGlzLmFwcHJvdmVCdG5CZy5saW5lU3R5bGUoMS41LCAweDMzNDE1NSwgMSk7XG4gICAgICAgIHRoaXMuYXBwcm92ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1zei53IC8gMiwgLXN6LmggLyAyLCBzei53LCBzei5oLCAxMCk7XG4gICAgICAgIHRoaXMuYXBwcm92ZUJ0blR4dC5zZXRUZXh0KCdBUFBST1ZFXFxuT1JERVInKS5zZXRDb2xvcignIzY0NzQ4YicpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFNjYXJjaXR5QmFubmVyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2FyY2l0eS5hY3RpdmUpIHtcbiAgICAgIHRoaXMuc2NhcmNpdHlCYW5uZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc2NhcmNpdHlCYW5uZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBjb25zdCBzZWMgPSBNYXRoLmNlaWwodGhpcy5zY2FyY2l0eS50aW1lTGVmdCk7XG4gICAgdGhpcy5zY2FyY2l0eVR4dC5zZXRUZXh0KFxuICAgICAgYCR7dGhpcy5zY2FyY2l0eS5tZXNzYWdlfSAoJHt0aGlzLnNjYXJjaXR5LnJlbWFpbmluZ1N0b2NrfSBsZWZ0IFx1MjAyMiAke3NlY31zKWBcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCB7IGNlbGxTaXplIH0gPSB0aGlzLmxheW91dEluZm87XG4gICAgY29uc3QgY2FyYm9uU2l6ZSA9IGNlbGxTaXplICogMC41NjtcbiAgICBjb25zdCBoU2l6ZSA9IGNlbGxTaXplICogMC4yNTtcbiAgICBjb25zdCBoRGlzdCA9IGNlbGxTaXplICogMC40MTtcblxuICAgIHRoaXMuYm9uZEdmeC5jbGVhcigpO1xuXG4gICAgLy8gRHJhdyBhdXRvLWZpbGxlZCBIeWRyb2dlbiBzdGVtcyBhbmQgY2FwcyBmb3IgZXZlcnkgY2FyYm9uXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KG5vZGUuaWQpO1xuICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ncmlkVG9Xb3JsZChub2RlLmNvbCwgbm9kZS5yb3cpO1xuXG4gICAgICAvLyBGaW5kIG9jY3VwaWVkIG9ydGhvZ29uYWwgYW5nbGVzXG4gICAgICBjb25zdCBvY2N1cGllZEFuZ2xlczogbnVtYmVyW10gPSBbXTtcbiAgICAgIGxldCBib25kT3JkZXJTdW0gPSAwO1xuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9uZHMpIHtcbiAgICAgICAgaWYgKGIuYSA9PT0gbm9kZS5pZCB8fCBiLmIgPT09IG5vZGUuaWQpIHtcbiAgICAgICAgICBib25kT3JkZXJTdW0gKz0gYi5vcmRlcjtcbiAgICAgICAgICBjb25zdCBvdGhlcklkID0gYi5hID09PSBub2RlLmlkID8gYi5iIDogYi5hO1xuICAgICAgICAgIGNvbnN0IG90aGVyID0gdGhpcy5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBvdGhlcklkKTtcbiAgICAgICAgICBpZiAob3RoZXIpIHtcbiAgICAgICAgICAgIG9jY3VwaWVkQW5nbGVzLnB1c2goTWF0aC5hdGFuMihvdGhlci5yb3cgLSBub2RlLnJvdywgb3RoZXIuY29sIC0gbm9kZS5jb2wpKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3Qgb3BlbkggPSBNYXRoLm1heCgwLCA0IC0gYm9uZE9yZGVyU3VtKTtcbiAgICAgIGNvbnN0IGNhcmRpbmFsID0gWy1NYXRoLlBJIC8gMiwgMCwgTWF0aC5QSSAvIDIsIE1hdGguUEldO1xuICAgICAgY29uc3QgZnJlZUNhcmRpbmFsID0gY2FyZGluYWwuZmlsdGVyKFxuICAgICAgICAoYW5nKSA9PiAhb2NjdXBpZWRBbmdsZXMuc29tZSgob2NjKSA9PiBNYXRoLmFicyhQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKGFuZyAtIG9jYykpIDwgMC4zNSlcbiAgICAgICk7XG5cbiAgICAgIC8vIENvbXB1dGUgY2xlYW4gZmFuIGFuZ2xlcyBmb3IgaHlkcm9nZW5zXG4gICAgICBjb25zdCBjaG9zZW5BbmdsZXM6IG51bWJlcltdID0gW107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IG9wZW5IOyBpKyspIHtcbiAgICAgICAgaWYgKGkgPCBmcmVlQ2FyZGluYWwubGVuZ3RoKSB7XG4gICAgICAgICAgY2hvc2VuQW5nbGVzLnB1c2goZnJlZUNhcmRpbmFsW2ldKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBJZiAyIGJvbmRzIGFyZSBhdCA5MCBkZWdyZWVzIGFuZCAyIGh5ZHJvZ2VucyByZW1haW4sIG9mZnNldCBzbGlnaHRseVxuICAgICAgICAgIGNob3NlbkFuZ2xlcy5wdXNoKE1hdGguUEkgLyA0ICsgaSAqIChNYXRoLlBJIC8gMikpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYm9uZEdmeC5saW5lU3R5bGUoTWF0aC5tYXgoMiwgY2VsbFNpemUgKiAwLjAzNSksIDB4OTRhM2I4LCAwLjkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgICAgY29uc3QgaEltZyA9IHZpcy5oeWRyb2dlbnNbaV07XG4gICAgICAgIGlmIChpIDwgY2hvc2VuQW5nbGVzLmxlbmd0aCkge1xuICAgICAgICAgIGNvbnN0IGFuZyA9IGNob3NlbkFuZ2xlc1tpXTtcbiAgICAgICAgICBjb25zdCBoeCA9IHBvcy54ICsgTWF0aC5jb3MoYW5nKSAqIGhEaXN0O1xuICAgICAgICAgIGNvbnN0IGh5ID0gcG9zLnkgKyBNYXRoLnNpbihhbmcpICogaERpc3Q7XG4gICAgICAgICAgdGhpcy5ib25kR2Z4LmxpbmVCZXR3ZWVuKHBvcy54LCBwb3MueSwgaHgsIGh5KTtcbiAgICAgICAgICBoSW1nLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24oaHgsIGh5KS5zZXREaXNwbGF5U2l6ZShoU2l6ZSAqIHZpcy5zbmFwU2NhbGUsIGhTaXplICogdmlzLnNuYXBTY2FsZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaEltZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB2aXMuc3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSkuc2V0RGlzcGxheVNpemUoY2FyYm9uU2l6ZSAqIHZpcy5zbmFwU2NhbGUsIGNhcmJvblNpemUgKiB2aXMuc25hcFNjYWxlKTtcbiAgICAgIHZpcy5iYWRnZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpLnNldEZvbnRTaXplKE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKGNlbGxTaXplICogMC4xNykpKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IEMtQyBTaW5nbGUgLyBEb3VibGUgLyBUcmlwbGUgYm9uZHNcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib25kcykge1xuICAgICAgY29uc3QgbmEgPSB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IGIuYSk7XG4gICAgICBjb25zdCBuYiA9IHRoaXMubm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gYi5iKTtcbiAgICAgIGlmICghbmEgfHwgIW5iKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBhID0gdGhpcy5ncmlkVG9Xb3JsZChuYS5jb2wsIG5hLnJvdyk7XG4gICAgICBjb25zdCBwYiA9IHRoaXMuZ3JpZFRvV29ybGQobmIuY29sLCBuYi5yb3cpO1xuICAgICAgY29uc3QgZHggPSBwYi54IC0gcGEueDtcbiAgICAgIGNvbnN0IGR5ID0gcGIueSAtIHBhLnk7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAgIGNvbnN0IG54ID0gLWR5IC8gbGVuO1xuICAgICAgY29uc3QgbnkgPSBkeCAvIGxlbjtcblxuICAgICAgY29uc3Qgb2Zmc2V0cyA9XG4gICAgICAgIGIub3JkZXIgPT09IDEgPyBbMF0gOiBiLm9yZGVyID09PSAyID8gWy01LCA1XSA6IFstOCwgMCwgOF07XG5cbiAgICAgIGZvciAoY29uc3Qgb2ZmIG9mIG9mZnNldHMpIHtcbiAgICAgICAgY29uc3Qgb3ggPSBueCAqIG9mZjtcbiAgICAgICAgY29uc3Qgb3kgPSBueSAqIG9mZjtcbiAgICAgICAgdGhpcy5ib25kR2Z4LmxpbmVTdHlsZShNYXRoLm1heCg1LCBjZWxsU2l6ZSAqIDAuMDc1KSwgMHgzMzQxNTUsIDEpO1xuICAgICAgICB0aGlzLmJvbmRHZngubGluZUJldHdlZW4ocGEueCArIG94LCBwYS55ICsgb3ksIHBiLnggKyBveCwgcGIueSArIG95KTtcbiAgICAgICAgdGhpcy5ib25kR2Z4LmxpbmVTdHlsZShNYXRoLm1heCgyLCBjZWxsU2l6ZSAqIDAuMDI4KSwgdGhpcy5vcmRlck1hdGNoZWQgPyAweDM0ZDM5OSA6IDB4MTBiOTgxLCAwLjkpO1xuICAgICAgICB0aGlzLmJvbmRHZngubGluZUJldHdlZW4ocGEueCArIG94LCBwYS55ICsgb3ksIHBiLnggKyBveCwgcGIueSArIG95KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJBcHByb3ZlZFNlcXVlbmNlKCk6IHZvaWQge1xuICAgIHRoaXMuYXBwcm92aW5nID0gdHJ1ZTtcbiAgICBsYWJBdWRpby5wbGF5QXBwcm92ZWRTdGFtcCgpO1xuXG4gICAgY29uc3QgYmFzZVJld2FyZCA9IHRoaXMuY3VycmVudE9yZGVyLnJld2FyZENyZWRpdHM7XG4gICAgY29uc3QgYzEzQm9udXMgPSB0aGlzLmFuYWx5c2lzLmMxM0NvdW50ICogMjU7XG4gICAgY29uc3QgdG90YWxFYXJuZWQgPSBiYXNlUmV3YXJkICsgYzEzQm9udXM7XG4gICAgdGhpcy5jcmVkaXRzICs9IHRvdGFsRWFybmVkO1xuICAgIHRoaXMuc2NvcmUgKz0gdG90YWxFYXJuZWQ7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIGlmICh0aGlzLm9yZGVySW5kZXggKyAyID4gdGhpcy5oaWdoZXN0T3JkZXIpIHRoaXMuaGlnaGVzdE9yZGVyID0gdGhpcy5vcmRlckluZGV4ICsgMjtcbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgIHRoaXMuY3JlZGl0c1R4dC5zZXRUZXh0KGAke3RoaXMuY3JlZGl0c30gQ1JgKTtcblxuICAgIC8vIDEuIEJyaWdodCBjaGVtaWNhbCBjYXNjYWRlIHNwYXJrcyBhY3Jvc3MgZXZlcnkgY2FyYm9uIG5vZGUhXG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ3JpZFRvV29ybGQobm9kZS5jb2wsIG5vZGUucm93KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDEwICsgTWF0aC5yYW5kb20oKSAqIDAuMztcbiAgICAgICAgY29uc3QgZGlzdCA9IDI4ICsgTWF0aC5yYW5kb20oKSAqIDQ0O1xuICAgICAgICBjb25zdCBzcCA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKHBvcy54LCBwb3MueSwgJ3NwYXJrX2RvdCcpXG4gICAgICAgICAgLnNldERlcHRoKDI5KVxuICAgICAgICAgIC5zZXREaXNwbGF5U2l6ZSgxNCwgMTQpXG4gICAgICAgICAgLnNldEFscGhhKDEpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHNwLFxuICAgICAgICAgIHg6IHBvcy54ICsgTWF0aC5jb3MoYW5nKSAqIGRpc3QsXG4gICAgICAgICAgeTogcG9zLnkgKyBNYXRoLnNpbihhbmcpICogZGlzdCxcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBkdXJhdGlvbjogNTUwICsgTWF0aC5yYW5kb20oKSAqIDI1MCxcbiAgICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3AuZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBTdGVhbSB2YWx2ZSBjbG91ZCBwdWZmcyB2ZW50aW5nIGZyb20gbGVmdCAmIHJpZ2h0IHRyYWNrIHJhaWxzIVxuICAgIGNvbnN0IHsgdywgaCB9ID0gdGhpcy5sYXlvdXRJbmZvO1xuICAgIGZvciAobGV0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3ggPSBzaWRlIDwgMCA/IDI0IDogdyAtIDI0O1xuICAgICAgICBjb25zdCBzeSA9IGggKiAwLjQ4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTA7XG4gICAgICAgIGNvbnN0IGNsb3VkID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2Uoc3gsIHN5LCAncHVmZl9jbG91ZCcpXG4gICAgICAgICAgLnNldERlcHRoKDI4KVxuICAgICAgICAgIC5zZXRBbHBoYSgwLjc1KVxuICAgICAgICAgIC5zZXREaXNwbGF5U2l6ZSgyNiwgMjYpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNsb3VkLFxuICAgICAgICAgIHg6IHN4IC0gc2lkZSAqICg5MCArIE1hdGgucmFuZG9tKCkgKiA3MCksXG4gICAgICAgICAgeTogc3kgLSAyMCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQwLFxuICAgICAgICAgIHNjYWxlWDogY2xvdWQuc2NhbGVYICogMi40LFxuICAgICAgICAgIHNjYWxlWTogY2xvdWQuc2NhbGVZICogMi40LFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiA2MjAgKyBNYXRoLnJhbmRvbSgpICogMjIwLFxuICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGNsb3VkLmRlc3Ryb3koKSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gSW5kdXN0cmlhbCBBUFBST1ZFRCBTdGFtcCBhbmltYXRpb25cbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKS5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHcgLyAyLCBoICogMC40Nykuc2V0U2NhbGUoMi4xKS5zZXRBbHBoYSgwKTtcbiAgICBjb25zdCBzdGFtcEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzdGFtcEJnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NCk7XG4gICAgc3RhbXBCZy5maWxsUm91bmRlZFJlY3QoLTE1MCwgLTQ2LCAzMDAsIDkyLCAxMik7XG4gICAgc3RhbXBCZy5saW5lU3R5bGUoNSwgMHgwNTk2NjksIDEpO1xuICAgIHN0YW1wQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTE1MCwgLTQ2LCAzMDAsIDkyLCAxMik7XG4gICAgY29uc3Qgc3RhbXBUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTYsICdBUFBST1ZFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgICBjb2xvcjogJyMwNTk2NjknLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3Qgc3RhbXBTdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjYsIGAke3RoaXMuYW5hbHlzaXMuZGlzcGxheU5hbWV9IFx1MjAyMiArJHt0b3RhbEVhcm5lZH0gQ1JgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjMGYxNzJhJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RhbXBDb250YWluZXIuYWRkKFtzdGFtcEJnLCBzdGFtcFR4dCwgc3RhbXBTdWJdKTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnNldEFuZ2xlKC02KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnN0YW1wQ29udGFpbmVyLFxuICAgICAgc2NhbGVYOiAxLFxuICAgICAgc2NhbGVZOiAxLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBkdXJhdGlvbjogMjEwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTUwLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoJ0xhYlNjZW5lJykpIHJldHVybjtcbiAgICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnNob3BPcGVuID0gdHJ1ZTtcbiAgICAgIHRoaXMucmVuZGVyU2hvcE92ZXJsYXkoYmFzZVJld2FyZCwgYzEzQm9udXMpO1xuICAgICAgdGhpcy5zeW5jR2xvYmFsU3RhdGUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2hvcE92ZXJsYXkoYmFzZVJld2FyZDogbnVtYmVyLCBjMTNCb251czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaG9wT3ZlcmxheS5yZW1vdmVBbGwodHJ1ZSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBjb25zdCB7IHcsIGgsIGNvbXBhY3QgfSA9IHRoaXMubGF5b3V0SW5mbztcblxuICAgIGNvbnN0IGJhY2tkcm9wID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDBmMTcyYSwgMC41OClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSgpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gMzIsIGNvbXBhY3QgPyA1MjAgOiA1ODApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDMyLCBjb21wYWN0ID8gMjkwIDogMzUwKTtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45OCk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICBjYXJkLmxpbmVTdHlsZSgzLCAweDA1OTY2OSwgMSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuXG4gICAgY29uc3QgaGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIIC8gMiArIChjb21wYWN0ID8gMjQgOiAzMiksIGBPUkRFUiBBUFBST1ZFRCBcdTIwMjIgJHt0aGlzLmN1cnJlbnRPcmRlci50aXRsZS50b1VwcGVyQ2FzZSgpfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxOXB4JyA6ICcyNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMDU5NjY5JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcmV3YXJkTGluZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGN5IC0gY2FyZEggLyAyICsgKGNvbXBhY3QgPyA1MCA6IDY0KSxcbiAgICAgICAgYEVhcm5lZCArJHtiYXNlUmV3YXJkfSBDUiR7YzEzQm9udXMgPiAwID8gYCAgfCAgQy0xMyBJc290b3BlIEJvbnVzICske2MxM0JvbnVzfSBDUmAgOiAnJ30gIHwgIEJhbms6ICR7dGhpcy5jcmVkaXRzfSBDUmAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjMzM0MTU1JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gUHJlY2lzaW9uIENsYW1wcyBTaG9wIEJveFxuICAgIGNvbnN0IHNob3BCb3hXID0gY2FyZFcgLSA0NDtcbiAgICBjb25zdCBzaG9wQm94SCA9IGNvbXBhY3QgPyAxMTYgOiAxMzg7XG4gICAgY29uc3Qgc2hvcFkgPSBjeSAtIChjb21wYWN0ID8gNiA6IDgpO1xuICAgIGNvbnN0IHNob3BCb3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHNob3BCb3guZmlsbFN0eWxlKDB4ZjFmNWY5LCAxKTtcbiAgICBzaG9wQm94LmZpbGxSb3VuZGVkUmVjdChjeCAtIHNob3BCb3hXIC8gMiwgc2hvcFkgLSBzaG9wQm94SCAvIDIsIHNob3BCb3hXLCBzaG9wQm94SCwgMTIpO1xuICAgIHNob3BCb3gubGluZVN0eWxlKDEuNSwgMHhjYmQ1ZTEsIDEpO1xuICAgIHNob3BCb3guc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBzaG9wQm94VyAvIDIsIHNob3BZIC0gc2hvcEJveEggLyAyLCBzaG9wQm94Vywgc2hvcEJveEgsIDEyKTtcblxuICAgIGNvbnN0IGNsYW1wSW1nID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShjeCAtIHNob3BCb3hXIC8gMiArIChjb21wYWN0ID8gNDggOiA1OCksIHNob3BZLCAncHJlY2lzaW9uX2NsYW1wJylcbiAgICAgIC5zZXREaXNwbGF5U2l6ZShjb21wYWN0ID8gNzIgOiA5MiwgY29tcGFjdCA/IDcyIDogOTIpO1xuXG4gICAgY29uc3QgbmV4dENsYW1wID0gQ0xBTVBfTEVWRUxTW3RoaXMuY2xhbXBMZXZlbCArIDFdO1xuICAgIGNvbnN0IGN1ckNsYW1wID0gQ0xBTVBfTEVWRUxTW3RoaXMuY2xhbXBMZXZlbF07XG4gICAgY29uc3QgaW5mb1ggPSBjeCAtIHNob3BCb3hXIC8gMiArIChjb21wYWN0ID8gOTYgOiAxMTgpO1xuXG4gICAgY29uc3QgY2xhbXBUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChpbmZvWCwgc2hvcFkgLSAoY29tcGFjdCA/IDM2IDogNDIpLCBuZXh0Q2xhbXAgPyBuZXh0Q2xhbXAubmFtZSA6ICdRVUFOVFVNIENMQU1QUyBNQVhFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNnB4JyA6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjMGYxNzJhJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIGNvbnN0IGNsYW1wRGVzYyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgaW5mb1gsXG4gICAgICAgIHNob3BZIC0gKGNvbXBhY3QgPyAxMiA6IDE0KSxcbiAgICAgICAgbmV4dENsYW1wXG4gICAgICAgICAgPyBgU3BlZWRzIHVwIGNhcmJvbiBzbmFwLWFsaWdubWVudDpcXG4ke2N1ckNsYW1wLnNuYXBNc31tcyBcdTIxOTIgJHtuZXh0Q2xhbXAuc25hcE1zfW1zICgrd2lkZXIgbWFnbmV0aWMgc25hcClgXG4gICAgICAgICAgOiBgTWF4aW11bSBwcmVjaXNpb24gdW5sb2NrZWQgKCR7Y3VyQ2xhbXAuc25hcE1zfW1zIHNuYXAtbG9jaykhYCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyM0NzU1NjknLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgY29uc3QgaXRlbXM6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXG4gICAgICBiYWNrZHJvcCxcbiAgICAgIGNhcmQsXG4gICAgICBoZWFkZXIsXG4gICAgICByZXdhcmRMaW5lLFxuICAgICAgc2hvcEJveCxcbiAgICAgIGNsYW1wSW1nLFxuICAgICAgY2xhbXBUaXRsZSxcbiAgICAgIGNsYW1wRGVzYyxcbiAgICBdO1xuXG4gICAgaWYgKG5leHRDbGFtcCkge1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gdGhpcy5jcmVkaXRzID49IG5leHRDbGFtcC5jb3N0O1xuICAgICAgY29uc3QgYnV5VyA9IGNvbXBhY3QgPyAxMTYgOiAxMzI7XG4gICAgICBjb25zdCBidXlIID0gY29tcGFjdCA/IDQyIDogNDg7XG4gICAgICBjb25zdCBidXlYID0gY3ggKyBzaG9wQm94VyAvIDIgLSBidXlXIC8gMiAtIDE0O1xuICAgICAgY29uc3QgYnV5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYnV5QmcuZmlsbFN0eWxlKGNhbkFmZm9yZCA/IDB4MDI4NGM3IDogMHg5NGEzYjgsIDEpO1xuICAgICAgYnV5QmcuZmlsbFJvdW5kZWRSZWN0KGJ1eVggLSBidXlXIC8gMiwgc2hvcFkgLSBidXlIIC8gMiwgYnV5VywgYnV5SCwgMTApO1xuICAgICAgY29uc3QgYnV5VHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoYnV5WCwgc2hvcFksIGBCVVlcXG4ke25leHRDbGFtcC5jb3N0fSBDUmAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGJ1eUhpdCA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoYnV5WCwgc2hvcFksIGJ1eVcsIGJ1eUgsIDB4MDAwMDAwLCAwKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiBjYW5BZmZvcmQgfSk7XG4gICAgICBpZiAoY2FuQWZmb3JkKSB7XG4gICAgICAgIGJ1eUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5jcmVkaXRzIC09IG5leHRDbGFtcC5jb3N0O1xuICAgICAgICAgIHRoaXMuY2xhbXBMZXZlbCA9IG5leHRDbGFtcC5sZXZlbDtcbiAgICAgICAgICBsYWJBdWRpby5wbGF5VXBncmFkZSgpO1xuICAgICAgICAgIHRoaXMucGVyc2lzdFByb2dyZXNzKCk7XG4gICAgICAgICAgdGhpcy5jcmVkaXRzVHh0LnNldFRleHQoYCR7dGhpcy5jcmVkaXRzfSBDUmApO1xuICAgICAgICAgIHRoaXMucHJvZ3Jlc3NUeHQuc2V0VGV4dChgT1JERVIgJHt0aGlzLm9yZGVySW5kZXggKyAxfS8xMCBcdTIwMjIgQ0xBTVAgTFYuJHt0aGlzLmNsYW1wTGV2ZWx9YCk7XG4gICAgICAgICAgdGhpcy5kcmF3VHJhY2tHcmlkKCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJTaG9wT3ZlcmxheShiYXNlUmV3YXJkLCBjMTNCb251cyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgaXRlbXMucHVzaChidXlCZywgYnV5VHh0LCBidXlIaXQpO1xuICAgIH1cblxuICAgIC8vIE5leHQgT3JkZXIgcHJpbWFyeSBidXR0b25cbiAgICBjb25zdCBuZXh0VyA9IGNvbXBhY3QgPyAyMTAgOiAyNDA7XG4gICAgY29uc3QgbmV4dEggPSBjb21wYWN0ID8gNDQgOiA1MjtcbiAgICBjb25zdCBuZXh0WSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyAzNiA6IDQ0KTtcbiAgICBjb25zdCBuZXh0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIG5leHRCZy5maWxsU3R5bGUoMHgwNTk2NjksIDEpO1xuICAgIG5leHRCZy5maWxsUm91bmRlZFJlY3QoY3ggLSBuZXh0VyAvIDIsIG5leHRZIC0gbmV4dEggLyAyLCBuZXh0VywgbmV4dEgsIDEwKTtcbiAgICBuZXh0QmcubGluZVN0eWxlKDIsIDB4NmVlN2I3LCAxKTtcbiAgICBuZXh0Qmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBuZXh0VyAvIDIsIG5leHRZIC0gbmV4dEggLyAyLCBuZXh0VywgbmV4dEgsIDEwKTtcbiAgICBjb25zdCBuZXh0VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBuZXh0WSwgJ05FWFQgRlVFTCBPUkRFUiBcdTIxOTInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTZweCcgOiAnMTlweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBuZXh0SGl0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY3gsIG5leHRZLCBuZXh0VywgbmV4dEgsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBuZXh0SGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlTbmFwQ2xpY2sodGhpcy5jbGFtcExldmVsKTtcbiAgICAgIHRoaXMubG9hZE9yZGVyKHRoaXMub3JkZXJJbmRleCArIDEpO1xuICAgIH0pO1xuXG4gICAgaXRlbXMucHVzaChuZXh0QmcsIG5leHRUeHQsIG5leHRIaXQpO1xuICAgIHRoaXMuc2hvcE92ZXJsYXkuYWRkKGl0ZW1zKTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFByb2dyZXNzKCk6IHZvaWQge1xuICAgIHNhdmVQcm9ncmVzcyh7XG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgaGlnaGVzdE9yZGVyOiB0aGlzLmhpZ2hlc3RPcmRlcixcbiAgICAgIGNsYW1wTGV2ZWw6IHRoaXMuY2xhbXBMZXZlbCxcbiAgICAgIG11dGVkOiBsYWJBdWRpby5pc011dGVkKCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNHbG9iYWxTdGF0ZSgpOiB2b2lkIHtcbiAgICB1cGRhdGVHbG9iYWxHYW1lU3RhdGUoe1xuICAgICAgc2NyZWVuOiB0aGlzLnNob3BPcGVuID8gJ3Nob3AnIDogJ3BsYXlpbmcnLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBjcmVkaXRzOiB0aGlzLmNyZWRpdHMsXG4gICAgICBsaXZlczogMyxcbiAgICAgIG9yZGVySW5kZXg6IHRoaXMub3JkZXJJbmRleCxcbiAgICAgIG9yZGVyVGl0bGU6IHRoaXMuY3VycmVudE9yZGVyLnRpdGxlLFxuICAgICAgY2xhbXBMZXZlbDogdGhpcy5jbGFtcExldmVsLFxuICAgICAgbW9sZWN1bGU6IHRoaXMuYW5hbHlzaXMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgdG9vbDogdGhpcy50b29sLFxuICAgICAgICBzZWxlY3RlZElzb3RvcGU6IHRoaXMuc2VsZWN0ZWRJc290b3BlLFxuICAgICAgICBjYXJib25Db3VudDogdGhpcy5ub2Rlcy5sZW5ndGgsXG4gICAgICAgIGJvbmRDb3VudDogdGhpcy5ib25kcy5sZW5ndGgsXG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IGRlbHRhIC8gMTAwMDtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBVcGRhdGUgdG9hc3QgdGltZXJcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMudG9hc3RUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnRvYXN0VGltZXIgPCAwLjQpIHtcbiAgICAgICAgdGhpcy50b2FzdFRleHQuc2V0QWxwaGEodGhpcy50b2FzdFRpbWVyIC8gMC40KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc2NhcmNpdHkgcmVwbGVuaXNoIGNvdW50ZG93blxuICAgIGlmICh0aGlzLnNjYXJjaXR5LmFjdGl2ZSAmJiAhdGhpcy5zaG9wT3BlbiAmJiAhdGhpcy5hcHByb3ZpbmcpIHtcbiAgICAgIHRoaXMuc2NhcmNpdHkudGltZUxlZnQgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5zY2FyY2l0eS50aW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2NhcmNpdHkuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMucmVmcmVzaFNjYXJjaXR5QmFubmVyKCk7XG4gICAgICAgIHRoaXMucmVmcmVzaFRvb2xCdXR0b25zKCk7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdJc290b3BlIHN1cHBseSByZXBsZW5pc2hlZCEnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVmcmVzaFNjYXJjaXR5QmFubmVyKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gS2VlcCBzbmFwLXNjYWxlIGFuaW1hdGlvbiBzeW5jZWRcbiAgICB0aGlzLnJlZnJlc2hWaXN1YWxzKCk7XG5cbiAgICAvLyBBbmltYXRlIGdyZWVuIGVsZWN0cmljIHNwYXJrcyByaXBwbGluZyBhY3Jvc3MgZXZlcnkgdmFsaWQgQy1DIGJvbmQhXG4gICAgdGhpcy5zcGFya0dmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLmJvbmRzLmxlbmd0aCA+IDAgJiYgIXRoaXMuc2hvcE9wZW4pIHtcbiAgICAgIGNvbnN0IHNwZWVkID0gdGhpcy5vcmRlck1hdGNoZWQgPyAxLjg1IDogMS4wNTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ib25kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBiID0gdGhpcy5ib25kc1tpXTtcbiAgICAgICAgY29uc3QgbmEgPSB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uaWQgPT09IGIuYSk7XG4gICAgICAgIGNvbnN0IG5iID0gdGhpcy5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSBiLmIpO1xuICAgICAgICBpZiAoIW5hIHx8ICFuYikgY29udGludWU7XG4gICAgICAgIGNvbnN0IHBhID0gdGhpcy5ncmlkVG9Xb3JsZChuYS5jb2wsIG5hLnJvdyk7XG4gICAgICAgIGNvbnN0IHBiID0gdGhpcy5ncmlkVG9Xb3JsZChuYi5jb2wsIG5iLnJvdyk7XG5cbiAgICAgICAgY29uc3QgdCA9ICh0aGlzLmVsYXBzZWQgKiBzcGVlZCArIGkgKiAwLjMxKSAlIDE7XG4gICAgICAgIGNvbnN0IHN4ID0gUGhhc2VyLk1hdGguTGluZWFyKHBhLngsIHBiLngsIHQpO1xuICAgICAgICBjb25zdCBzeSA9IFBoYXNlci5NYXRoLkxpbmVhcihwYS55LCBwYi55LCB0KTtcblxuICAgICAgICAvLyBFbGVjdHJpYyBncmVlbiBvdXRlciBnbG93ICsgY3Jpc3Agd2hpdGUgY29yZVxuICAgICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxTdHlsZSgweDEwYjk4MSwgMC40NSk7XG4gICAgICAgIHRoaXMuc3BhcmtHZnguZmlsbENpcmNsZShzeCwgc3ksIHRoaXMub3JkZXJNYXRjaGVkID8gOSA6IDYuNSk7XG4gICAgICAgIHRoaXMuc3BhcmtHZnguZmlsbFN0eWxlKDB4MzRkMzk5LCAwLjk1KTtcbiAgICAgICAgdGhpcy5zcGFya0dmeC5maWxsQ2lyY2xlKHN4LCBzeSwgdGhpcy5vcmRlck1hdGNoZWQgPyA1LjUgOiA0KTtcbiAgICAgICAgdGhpcy5zcGFya0dmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxDaXJjbGUoc3gsIHN5LCAyKTtcblxuICAgICAgICAvLyBTdWJ0bGUgamFnZ2VkIGVsZWN0cmljIGFyYyBhbG9uZyBkb3VibGUvdHJpcGxlIG9yIG1hdGNoZWQgYm9uZHNcbiAgICAgICAgaWYgKGIub3JkZXIgPj0gMiB8fCB0aGlzLm9yZGVyTWF0Y2hlZCkge1xuICAgICAgICAgIGNvbnN0IG1pZFggPSAocGEueCArIHBiLngpIC8gMiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIyICsgaSAqIDMpICogMy41O1xuICAgICAgICAgIGNvbnN0IG1pZFkgPSAocGEueSArIHBiLnkpIC8gMiArIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDIwICsgaSAqIDIpICogMy41O1xuICAgICAgICAgIHRoaXMuc3BhcmtHZngubGluZVN0eWxlKDEuNSwgMHg2ZWU3YjcsIDAuNzUpO1xuICAgICAgICAgIHRoaXMuc3BhcmtHZngubGluZUJldHdlZW4ocGEueCwgcGEueSwgbWlkWCwgbWlkWSk7XG4gICAgICAgICAgdGhpcy5zcGFya0dmeC5saW5lQmV0d2VlbihtaWRYLCBtaWRZLCBwYi54LCBwYi55KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBwdWxzZSBvbiBBcHByb3ZlIENUQSB3aGVuIG9yZGVyIGlzIG1hdGNoZWRcbiAgICBpZiAodGhpcy5vcmRlck1hdGNoZWQgJiYgIXRoaXMuYXBwcm92aW5nICYmICF0aGlzLnNob3BPcGVuKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA2KSAqIDAuMDM1O1xuICAgICAgdGhpcy5hcHByb3ZlQnRuQ29udGFpbmVyLnNldFNjYWxlKHB1bHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hcHByb3ZlQnRuQ29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRnVlbE9yZGVyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBGVUVMX09SREVSUzogRnVlbE9yZGVyW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBjb2RlOiAnT1JELTAxJyxcbiAgICB0aXRsZTogJ1Byb3BhbmUnLFxuICAgIHN1YnRpdGxlOiAnMy1DYXJib24gU3RyYWlnaHQgQWxrYW5lIChDXHUyMDgzSFx1MjA4OCknLFxuICAgIGhpbnQ6ICdTbmFwIDMgY2FyYm9ucyBpbiBhIHJvdyB3aXRoIHNpbmdsZSBib25kcy4nLFxuICAgIHRhcmdldE5hbWVzOiBbJ3Byb3BhbmUnXSxcbiAgICByZXdhcmRDcmVkaXRzOiAxMDAsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnT1JELTAyJyxcbiAgICB0aXRsZTogJ1Byb3BlbmUnLFxuICAgIHN1YnRpdGxlOiAnMy1DYXJib24gQWxrZW5lIChDXHUyMDgzSFx1MjA4NiknLFxuICAgIGhpbnQ6ICdCdWlsZCBhIDMtY2FyYm9uIGNoYWluLCB0aGVuIHRhcCBhIGJvbmQgdG8gbWFrZSBpdCBhIERPVUJMRSBib25kLicsXG4gICAgdGFyZ2V0TmFtZXM6IFsncHJvcGVuZSddLFxuICAgIHJld2FyZENyZWRpdHM6IDEyMCxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIGNvZGU6ICdPUkQtMDMnLFxuICAgIHRpdGxlOiAnUGVudGFuZScsXG4gICAgc3VidGl0bGU6ICc1LUNhcmJvbiBTdHJhaWdodCBBbGthbmUgKENcdTIwODVIXHUyMDgxXHUyMDgyKScsXG4gICAgaGludDogJ0J1aWxkIGEgc3RyYWlnaHQgNS1jYXJib24gY2hhaW4gKEJQIDM2LjFcdTAwQjBDLCBPY3RhbmUgNjIpLicsXG4gICAgdGFyZ2V0TmFtZXM6IFsncGVudGFuZSddLFxuICAgIHJld2FyZENyZWRpdHM6IDE0MCxcbiAgICBzY2FyY2l0eVRyaWdnZXI6IHtcbiAgICAgIHNjYXJjZUlzb3RvcGU6ICdDMTInLFxuICAgICAgbGltaXQ6IDMsXG4gICAgICBkdXJhdGlvblNlYzogMjIsXG4gICAgICBtZXNzYWdlOiAnQy0xMiBTVVBQTFkgTE9XIFx1MjAxNCBVc2UgQy0xMyBJc290b3BlIGJsb2NrcyB0byBmaW5pc2ghJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ09SRC0wNCcsXG4gICAgdGl0bGU6ICdJc29wZW50YW5lJyxcbiAgICBzdWJ0aXRsZTogJzItTWV0aHlsYnV0YW5lIChDXHUyMDg1SFx1MjA4MVx1MjA4MikgXHUyMDIyIE9jdGFuZSA5MicsXG4gICAgaGludDogJzQtY2FyYm9uIGNoYWluIHdpdGggMSBtZXRoeWwgYnJhbmNoIG9uIEMtMi4gV2F0Y2ggT2N0YW5lIGp1bXAhJyxcbiAgICB0YXJnZXROYW1lczogWycyLW1ldGh5bGJ1dGFuZScsICdpc29wZW50YW5lJ10sXG4gICAgcmV3YXJkQ3JlZGl0czogMTYwLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgY29kZTogJ09SRC0wNScsXG4gICAgdGl0bGU6ICdOZW9wZW50YW5lJyxcbiAgICBzdWJ0aXRsZTogJzIsMi1EaW1ldGh5bHByb3BhbmUgKENcdTIwODVIXHUyMDgxXHUyMDgyKSBcdTIwMjIgQlAgOS41XHUwMEIwQycsXG4gICAgaGludDogJzEgY2VudHJhbCBjYXJib24gYm9uZGVkIHRvIDQgc3Vycm91bmRpbmcgY2FyYm9ucyBpbiBhIGNyb3NzLicsXG4gICAgdGFyZ2V0TmFtZXM6IFsnMiwyLWRpbWV0aHlscHJvcGFuZScsICduZW9wZW50YW5lJ10sXG4gICAgcmV3YXJkQ3JlZGl0czogMTgwLFxuICAgIHNjYXJjaXR5VHJpZ2dlcjoge1xuICAgICAgc2NhcmNlSXNvdG9wZTogJ0MxMycsXG4gICAgICBsaW1pdDogMixcbiAgICAgIGR1cmF0aW9uU2VjOiAyMCxcbiAgICAgIG1lc3NhZ2U6ICdDLTEzIFNIT1JUQUdFIFx1MjAxNCBTdGFuZGFyZCBDLTEyIHN0b2NrIGFidW5kYW50IScsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIGNvZGU6ICdPUkQtMDYnLFxuICAgIHRpdGxlOiAnQnV0eW5lJyxcbiAgICBzdWJ0aXRsZTogJzEtQnV0eW5lIG9yIDItQnV0eW5lIChDXHUyMDg0SFx1MjA4NiknLFxuICAgIGhpbnQ6ICc0LWNhcmJvbiBjaGFpbiB3aXRoIG9uZSBUUklQTEUgYm9uZCAodGFwIGEgYm9uZCB0d2ljZSkuJyxcbiAgICB0YXJnZXROYW1lczogWycxLWJ1dHluZScsICcyLWJ1dHluZSddLFxuICAgIHJld2FyZENyZWRpdHM6IDIwMCxcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIGNvZGU6ICdPUkQtMDcnLFxuICAgIHRpdGxlOiAnQ3ljbG9idXRhbmUnLFxuICAgIHN1YnRpdGxlOiAnNC1DYXJib24gUmluZyBBbGthbmUgKENcdTIwODRIXHUyMDg4KScsXG4gICAgaGludDogJ0Nvbm5lY3QgNCBjYXJib25zIGludG8gYSBjbG9zZWQgMlx1MDBENzIgc3F1YXJlIHJpbmcuJyxcbiAgICB0YXJnZXROYW1lczogWydjeWNsb2J1dGFuZSddLFxuICAgIHJlcXVpcmVSaW5nOiB0cnVlLFxuICAgIHJld2FyZENyZWRpdHM6IDIyMCxcbiAgICBzY2FyY2l0eVRyaWdnZXI6IHtcbiAgICAgIHNjYXJjZUlzb3RvcGU6ICdDMTInLFxuICAgICAgbGltaXQ6IDIsXG4gICAgICBkdXJhdGlvblNlYzogMjQsXG4gICAgICBtZXNzYWdlOiAnQy0xMiBTSE9SVEFHRSBcdTIwMTQgQmxlbmQgQy0xMyBJc290b3BlcyBmb3IgYm9udXMgY3JlZGl0cyEnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICBjb2RlOiAnT1JELTA4JyxcbiAgICB0aXRsZTogJ0hpZ2gtT2N0YW5lIENcdTIwODYgRnVlbCcsXG4gICAgc3VidGl0bGU6ICdDXHUyMDg2SFx1MjA4MVx1MjA4NCBJc29tZXIgXHUyMDIyIE9jdGFuZSBcdTIyNjUgOTAgJiBCUCBcdTIyNjQgNThcdTAwQjBDJyxcbiAgICBoaW50OiAnQnVpbGQgYSBoZWF2aWx5IGJyYW5jaGVkIDYtY2FyYm9uIGFsa2FuZSAobGlrZSAyLDItIG9yIDIsMy1kaW1ldGh5bGJ1dGFuZSkuJyxcbiAgICB0YXJnZXRGb3JtdWxhOiAnQzZIMTQnLFxuICAgIG1pbk9jdGFuZTogOTAsXG4gICAgbWF4Qm9pbGluZ1BvaW50QzogNTgsXG4gICAgcmV3YXJkQ3JlZGl0czogMjUwLFxuICB9LFxuICB7XG4gICAgaWQ6IDksXG4gICAgY29kZTogJ09SRC0wOScsXG4gICAgdGl0bGU6ICcxLDMtQnV0YWRpZW5lJyxcbiAgICBzdWJ0aXRsZTogJ0Nvbmp1Z2F0ZWQgRGllbmUgKENcdTIwODRIXHUyMDg2KScsXG4gICAgaGludDogJzQtY2FyYm9uIGNoYWluIHdpdGggVFdPIGRvdWJsZSBib25kcyBhdCB0aGUgZW5kcyAoQz1DLUM9QykuJyxcbiAgICB0YXJnZXROYW1lczogWycxLDMtYnV0YWRpZW5lJ10sXG4gICAgcmV3YXJkQ3JlZGl0czogMjgwLFxuICB9LFxuICB7XG4gICAgaWQ6IDEwLFxuICAgIGNvZGU6ICdPUkQtMTAnLFxuICAgIHRpdGxlOiAnQ3ljbG9oZXhhbmUnLFxuICAgIHN1YnRpdGxlOiAnNi1DYXJib24gUmluZyBBbGthbmUgKENcdTIwODZIXHUyMDgxXHUyMDgyKSBcdTIwMjIgQlAgODAuN1x1MDBCMEMnLFxuICAgIGhpbnQ6ICdDbG9zZSBhIDYtY2FyYm9uIGxvb3AgKDJcdTAwRDczIHJlY3RhbmdsZSkgb24gdGhlIGFzc2VtYmx5IHRyYWNrLicsXG4gICAgdGFyZ2V0TmFtZXM6IFsnY3ljbG9oZXhhbmUnXSxcbiAgICByZXF1aXJlUmluZzogdHJ1ZSxcbiAgICByZXdhcmRDcmVkaXRzOiAzMjAsXG4gICAgc2NhcmNpdHlUcmlnZ2VyOiB7XG4gICAgICBzY2FyY2VJc290b3BlOiAnQzEyJyxcbiAgICAgIGxpbWl0OiA0LFxuICAgICAgZHVyYXRpb25TZWM6IDI1LFxuICAgICAgbWVzc2FnZTogJ0MtMTIgU0NBUkNJVFkgXHUyMDE0IENvbXBsZXRlIHRoZSByaW5nIHdpdGggQy0xMyBJc290b3BlIHRyYWNlcnMhJyxcbiAgICB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldE9yZGVyRm9ySW5kZXgoaW5kZXg6IG51bWJlcik6IEZ1ZWxPcmRlciB7XG4gIGlmIChpbmRleCA8IEZVRUxfT1JERVJTLmxlbmd0aCkge1xuICAgIHJldHVybiBGVUVMX09SREVSU1tpbmRleF07XG4gIH1cbiAgLy8gRW5kbGVzcyBzeW50aGVzaXMgY3ljbGUgYWZ0ZXIgT3JkZXIgMTBcbiAgY29uc3QgYmFzZSA9IEZVRUxfT1JERVJTW2luZGV4ICUgRlVFTF9PUkRFUlMubGVuZ3RoXTtcbiAgcmV0dXJuIHtcbiAgICAuLi5iYXNlLFxuICAgIGlkOiBpbmRleCArIDEsXG4gICAgY29kZTogYE9SRC0ke1N0cmluZyhpbmRleCArIDEpLnBhZFN0YXJ0KDIsICcwJyl9YCxcbiAgICByZXdhcmRDcmVkaXRzOiBiYXNlLnJld2FyZENyZWRpdHMgKyA1MCxcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDbGFtcFVwZ3JhZGVJbmZvIHtcbiAgbGV2ZWw6IG51bWJlcjtcbiAgbmFtZTogc3RyaW5nO1xuICBzbmFwTXM6IG51bWJlcjtcbiAgc25hcFJhZGl1c0JvbnVzOiBudW1iZXI7XG4gIGNvc3Q6IG51bWJlcjtcbiAgZGVzYzogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgQ0xBTVBfTEVWRUxTOiBDbGFtcFVwZ3JhZGVJbmZvW10gPSBbXG4gIHsgbGV2ZWw6IDAsIG5hbWU6ICdTdGFuZGFyZCBHcmlwcycsIHNuYXBNczogMjIwLCBzbmFwUmFkaXVzQm9udXM6IDAsIGNvc3Q6IDAsIGRlc2M6ICdCYXNlbGluZSAyMjBtcyBhbGlnbm1lbnQnIH0sXG4gIHsgbGV2ZWw6IDEsIG5hbWU6ICdQcmVjaXNpb24gQ2xhbXBzIE1rIEknLCBzbmFwTXM6IDE1NSwgc25hcFJhZGl1c0JvbnVzOiA2LCBjb3N0OiAxMjAsIGRlc2M6ICczMCUgZmFzdGVyIHNuYXAgKDE1NW1zKScgfSxcbiAgeyBsZXZlbDogMiwgbmFtZTogJ1ByZWNpc2lvbiBDbGFtcHMgTWsgSUknLCBzbmFwTXM6IDExMCwgc25hcFJhZGl1c0JvbnVzOiAxMiwgY29zdDogMTgwLCBkZXNjOiAnNTAlIGZhc3RlciBzbmFwICgxMTBtcyknIH0sXG4gIHsgbGV2ZWw6IDMsIG5hbWU6ICdNYWduZXRpYyBDbGFtcHMgTWsgSUlJJywgc25hcE1zOiA3NSwgc25hcFJhZGl1c0JvbnVzOiAxOCwgY29zdDogMjYwLCBkZXNjOiAnNjYlIGZhc3RlciBzbmFwICg3NW1zKScgfSxcbiAgeyBsZXZlbDogNCwgbmFtZTogJ1NlcnZvIENsYW1wcyBNayBJVicsIHNuYXBNczogNTAsIHNuYXBSYWRpdXNCb251czogMjQsIGNvc3Q6IDM2MCwgZGVzYzogJzc3JSBmYXN0ZXIgc25hcCAoNTBtcyknIH0sXG4gIHsgbGV2ZWw6IDUsIG5hbWU6ICdRdWFudHVtIENsYW1wcyBNQVgnLCBzbmFwTXM6IDMyLCBzbmFwUmFkaXVzQm9udXM6IDMwLCBjb3N0OiA0ODAsIGRlc2M6ICdJbnN0YW50IDMybXMgc25hcC1sb2NrIScgfSxcbl07XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFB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UTtBQUFBLE1BQ1I7QUFBQSxNQUNBO0FBQUEsTUFDQSxpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWSxRQUFRO0FBQUEsSUFDekM7QUFFQSxpQkFBYSxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLGVBQVcsT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUNwQyxZQUFNLFNBQVMsWUFBWTtBQUMzQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxJQUFJLFNBQXVCO0FBQ3pCLFlBQUksQ0FBQyxXQUFZO0FBQ2pCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLE1BQU87QUFDbEIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHFCQUFXLEtBQUssWUFBWSxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFBQSxRQUNoRDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQWM7QUFDWixvQkFBWSxNQUFNLE9BQU8sUUFBUSxDQUFDLE1BQU07QUFDdEMsY0FBSSxFQUFFLE1BQU0sU0FBUyxFQUFHLEdBQUUsTUFBTSxNQUFNO0FBQUEsUUFDeEMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQWU7QUFDYixvQkFBWSxNQUFNLE9BQU8sUUFBUSxDQUFDLE1BQU07QUFDdEMsY0FBSSxFQUFFLE1BQU0sU0FBUyxFQUFHLEdBQUUsTUFBTSxPQUFPO0FBQUEsUUFDekMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUdBLE1BQU0sYUFBYSxTQUFTLE9BQU8sU0FBUyxRQUFRLFFBQVE7QUFDNUQsYUFBVyxRQUFRLE1BQU07QUFDdkIsYUFBUztBQUFBLEVBQ1gsQ0FBQzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiYm9uZCIsICJQaGFzZXIiXQp9Cg==
