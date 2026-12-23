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

  // ../tmp/pf-build-phaser-shim-QnatVO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-QnatVO/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser6 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var STORAGE_KEY = "molarity_mixer_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestShiftScore: 0,
    bestEndlessScore: 0,
    totalBatchesPrepared: 0,
    muted: false
  };
  var memFallback = /* @__PURE__ */ new Map();
  var cachedSave = { ...DEFAULT_SAVE };
  function mergeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const r = raw;
    return {
      schemaVersion: 1,
      bestShiftScore: Number.isFinite(r.bestShiftScore) ? Math.max(0, r.bestShiftScore) : 0,
      bestEndlessScore: Number.isFinite(r.bestEndlessScore) ? Math.max(0, r.bestEndlessScore) : 0,
      totalBatchesPrepared: Number.isFinite(r.totalBatchesPrepared) ? Math.max(0, r.totalBatchesPrepared) : 0,
      muted: Boolean(r.muted)
    };
  }
  async function hydrateSaveData() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        const result = await Promise.race([
          pfStorage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
        cachedSave = mergeSave(result);
        return cachedSave;
      }
    } catch {
    }
    try {
      const rawStr = window.localStorage.getItem(STORAGE_KEY);
      if (rawStr) {
        cachedSave = mergeSave(JSON.parse(rawStr));
        return cachedSave;
      }
    } catch {
    }
    if (memFallback.has(STORAGE_KEY)) {
      cachedSave = mergeSave(memFallback.get(STORAGE_KEY));
    }
    return cachedSave;
  }
  function getCachedSave() {
    return cachedSave;
  }
  async function persistSaveData(patch) {
    cachedSave = mergeSave({ ...cachedSave, ...patch });
    memFallback.set(STORAGE_KEY, cachedSave);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        await pfStorage.set(STORAGE_KEY, cachedSave);
        return cachedSave;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedSave));
    } catch {
    }
    return cachedSave;
  }
  function registerAutoSave(getSnapshot) {
    const pfStorage = window.pillowfort?.storage;
    if (!pfStorage?.onAutoSave) {
      return () => {
      };
    }
    try {
      return pfStorage.onAutoSave(
        () => {
          cachedSave = mergeSave({ ...cachedSave, ...getSnapshot() });
          return { [STORAGE_KEY]: cachedSave };
        },
        { intervalMs: 12e3 }
      );
    } catch {
      return () => {
      };
    }
  }

  // src/audio.ts
  var LabAudioManager = class {
    soundMgr = null;
    bgm = null;
    waterLoop = null;
    muted = false;
    unlocked = false;
    bind(scene) {
      this.soundMgr = scene.sound;
      this.muted = getCachedSave().muted;
      this.soundMgr.mute = this.muted;
    }
    unlockAndStartBgm() {
      if (!this.soundMgr) return;
      if (!this.unlocked) {
        this.unlocked = true;
        const webAudio = this.soundMgr;
        if (webAudio.context && webAudio.context.state === "suspended") {
          webAudio.context.resume().catch(() => {
          });
        }
      }
      this.soundMgr.mute = this.muted;
      if (!this.bgm && this.soundMgr.game.cache.audio.exists("lab_bgm")) {
        this.bgm = this.soundMgr.add("lab_bgm", { loop: true, volume: 0.24 });
        this.bgm.play();
      } else if (this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
    play(key, volume = 0.65, rate = 1) {
      if (!this.soundMgr || this.muted) return;
      if (!this.soundMgr.game.cache.audio.exists(key)) return;
      try {
        this.soundMgr.play(key, { volume, rate });
      } catch {
      }
    }
    startWaterPour() {
      if (!this.soundMgr || this.muted) return;
      if (!this.soundMgr.game.cache.audio.exists("water_pour")) return;
      try {
        if (!this.waterLoop) {
          this.waterLoop = this.soundMgr.add("water_pour", { loop: true, volume: 0.42 });
        }
        if (!this.waterLoop.isPlaying) {
          this.waterLoop.play();
        }
      } catch {
      }
    }
    stopWaterPour() {
      if (this.waterLoop && this.waterLoop.isPlaying) {
        this.waterLoop.stop();
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.soundMgr) {
        this.soundMgr.mute = this.muted;
      }
      if (this.muted) {
        this.stopWaterPour();
      } else {
        this.unlockAndStartBgm();
      }
      void persistSaveData({ muted: this.muted });
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };
  var labAudio = new LabAudioManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#e6f4f5");
      const title = this.add.text(width / 2, height / 2 - 42, "MOLARITY MIXER LAB", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#0f4c5c"
      }).setOrigin(0.5);
      const status = this.add.text(width / 2, height / 2 + 34, "Calibrating clean-room glassware...", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#3b6e7c"
      }).setOrigin(0.5);
      const barW = Math.min(340, width - 64);
      const barH = 14;
      const barBg = this.add.graphics();
      barBg.fillStyle(13362664, 1);
      barBg.fillRoundedRect(width / 2 - barW / 2, height / 2 - barH / 2, barW, barH, 7);
      const barFill = this.add.graphics();
      this.load.on("progress", (val) => {
        barFill.clear();
        barFill.fillStyle(1013358, 1);
        barFill.fillRoundedRect(
          width / 2 - barW / 2,
          height / 2 - barH / 2,
          Math.max(10, barW * val),
          barH,
          7
        );
      });
      this.load.on("complete", () => {
        title.destroy();
        status.destroy();
        barBg.destroy();
        barFill.destroy();
      });
      this.load.image("lab_bench", "assets/backgrounds/lab_bench.png");
      this.load.image("bottle_cobalt", "assets/sprites/bottle_cobalt.png");
      this.load.image("bottle_emerald", "assets/sprites/bottle_emerald.png");
      this.load.image("bottle_magenta", "assets/sprites/bottle_magenta.png");
      this.load.image("water_dispenser", "assets/sprites/water_dispenser.png");
      this.load.image("volumetric_flask", "assets/sprites/volumetric_flask.png");
      this.load.image("pipette", "assets/sprites/pipette.png");
      this.load.image("spectrophotometer", "assets/sprites/spectrophotometer.png");
      this.load.image("vent_valve", "assets/sprites/vent_valve.png");
      this.load.image("generator_switch", "assets/sprites/generator_switch.png");
      this.load.audio("lab_bgm", "assets/audio/lab_bgm.mp3");
      this.load.audio("pipette_click", "assets/audio/pipette_click.wav");
      this.load.audio("pipette_draw", "assets/audio/pipette_draw.wav");
      this.load.audio("pipette_dispense", "assets/audio/pipette_dispense.wav");
      this.load.audio("water_pour", "assets/audio/water_pour.wav");
      this.load.audio("fizz_bubble", "assets/audio/fizz_bubble.wav");
      this.load.audio("valve_hiss", "assets/audio/valve_hiss.wav");
      this.load.audio("spectro_chime", "assets/audio/spectro_chime.wav");
      this.load.audio("batch_fail", "assets/audio/batch_fail.wav");
      this.load.audio("power_surge", "assets/audio/power_surge.wav");
      this.load.audio("generator_clunk", "assets/audio/generator_clunk.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
    }
    create() {
      labAudio.bind(this);
      void hydrateSaveData().then(() => {
        labAudio.bind(this);
      });
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/flaskRenderer.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/types.ts
  var REAGENTS = {
    cobalt: {
      id: "cobalt",
      name: "Cobalt Blue",
      formula: "CoCl\u2082(aq)",
      hexColor: 1993727,
      cssColor: "#1e6bff",
      lightHex: 8566015,
      darkHex: 736168,
      bottleKey: "bottle_cobalt",
      wavelengthNm: 510
    },
    emerald: {
      id: "emerald",
      name: "Emerald Green",
      formula: "NiSO\u2084(aq)",
      hexColor: 1096065,
      cssColor: "#10b981",
      lightHex: 7268279,
      darkHex: 292951,
      bottleKey: "bottle_emerald",
      wavelengthNm: 394
    },
    magenta: {
      id: "magenta",
      name: "Magenta",
      formula: "KMnO\u2084(aq)",
      hexColor: 14753167,
      cssColor: "#e11d8f",
      lightHex: 16361684,
      darkHex: 10295117,
      bottleKey: "bottle_magenta",
      wavelengthNm: 525
    }
  };
  var REAGENT_LIST = ["cobalt", "emerald", "magenta"];

  // src/flaskRenderer.ts
  var FlaskRenderer = class {
    scene;
    liquidGfx;
    overlayGfx;
    loupeGfx;
    flaskSprite;
    markLabel;
    loupeTitle;
    loupeReadout;
    // Layout anchors (updated on resize)
    cx = 560;
    bottomY = 590;
    scale = 0.85;
    // 1D spring-damped surface wave
    waveCols = 16;
    waveH = [];
    waveV = [];
    // Visual state
    displayFillFrac = 0;
    // smooth animated fill fraction (0 .. 1.15 where 1.0 = V2 calibration mark)
    targetFillFrac = 0;
    liquidColorHex = 10082802;
    liquidAlpha = 0.45;
    bubbles = [];
    splashes = [];
    streamActive = false;
    streamColor = 8575231;
    streamFromX = 560;
    streamFromY = 200;
    fizzIntensity = 0;
    // 0 .. 1
    targetVolumeMl = 100;
    currentVolumeMl = 0;
    timeAccum = 0;
    loupeEnabled = true;
    setLoupeEnabled(enabled) {
      this.loupeEnabled = enabled;
      if (!enabled) {
        this.loupeTitle.setVisible(false);
        this.loupeReadout.setVisible(false);
      }
    }
    constructor(scene) {
      this.scene = scene;
      for (let i = 0; i < this.waveCols; i++) {
        this.waveH.push(0);
        this.waveV.push(0);
      }
      this.flaskSprite = scene.add.image(this.cx, this.bottomY, "volumetric_flask");
      this.flaskSprite.setOrigin(0.5, 1);
      this.flaskSprite.setDepth(18);
      this.liquidGfx = scene.add.graphics().setDepth(19);
      this.overlayGfx = scene.add.graphics().setDepth(21);
      this.loupeGfx = scene.add.graphics().setDepth(32);
      this.markLabel = scene.add.text(0, 0, "100 mL", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#0f4c5c",
        backgroundColor: "#e8fbff",
        padding: { x: 4, y: 2 }
      }).setOrigin(0, 0.5).setDepth(22);
      this.loupeTitle = scene.add.text(0, 0, "MENISCUS LOUPE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#0f4c5c"
      }).setOrigin(0.5, 0.5).setDepth(33).setVisible(false);
      this.loupeReadout = scene.add.text(0, 0, "0.0 mL", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#0b3b49"
      }).setOrigin(0.5, 0.5).setDepth(33).setVisible(false);
    }
    setLayout(cx, bottomY, scale) {
      this.cx = cx;
      this.bottomY = bottomY;
      this.scale = scale;
      this.flaskSprite.setPosition(cx, bottomY);
      this.flaskSprite.setScale(scale);
    }
    getFlaskSprite() {
      return this.flaskSprite;
    }
    getNeckTopPoint() {
      return {
        x: this.cx,
        y: this.bottomY - 418 * this.scale
      };
    }
    getCalibrationMarkY() {
      return this.bottomY - 292 * this.scale;
    }
    setState(params) {
      this.targetVolumeMl = Math.max(1, params.targetVolumeMl);
      this.currentVolumeMl = Math.max(0, params.currentVolumeMl);
      this.fizzIntensity = import_phaser2.default.Math.Clamp(params.fizzIntensity, 0, 1);
      this.targetFillFrac = import_phaser2.default.Math.Clamp(this.currentVolumeMl / this.targetVolumeMl, 0, 1.18);
      if (params.reagent && params.stockMl > 0.01 && this.currentVolumeMl > 0.01) {
        const spec = REAGENTS[params.reagent];
        const currentM = params.stockMolarity * params.stockMl / this.currentVolumeMl;
        const opticalT = import_phaser2.default.Math.Clamp(Math.pow(currentM / 1.8, 0.65), 0.14, 1);
        const baseColor = import_phaser2.default.Display.Color.IntegerToColor(spec.hexColor);
        const lightColor = import_phaser2.default.Display.Color.IntegerToColor(spec.lightHex);
        const darkColor = import_phaser2.default.Display.Color.IntegerToColor(spec.darkHex);
        let r;
        let g;
        let b;
        if (opticalT < 0.6) {
          const k = opticalT / 0.6;
          r = import_phaser2.default.Math.Linear(lightColor.red, baseColor.red, k);
          g = import_phaser2.default.Math.Linear(lightColor.green, baseColor.green, k);
          b = import_phaser2.default.Math.Linear(lightColor.blue, baseColor.blue, k);
        } else {
          const k = (opticalT - 0.6) / 0.4;
          r = import_phaser2.default.Math.Linear(baseColor.red, darkColor.red, k);
          g = import_phaser2.default.Math.Linear(baseColor.green, darkColor.green, k);
          b = import_phaser2.default.Math.Linear(baseColor.blue, darkColor.blue, k);
        }
        this.liquidColorHex = import_phaser2.default.Display.Color.GetColor(Math.round(r), Math.round(g), Math.round(b));
        this.liquidAlpha = import_phaser2.default.Math.Linear(0.36, 0.86, opticalT);
      } else {
        this.liquidColorHex = 12248829;
        this.liquidAlpha = 0.42;
      }
      this.markLabel.setText(`${Math.round(this.targetVolumeMl)} mL`);
    }
    setStream(active, color, fromX, fromY) {
      this.streamActive = active;
      this.streamColor = color;
      if (fromX !== void 0) this.streamFromX = fromX;
      if (fromY !== void 0) this.streamFromY = fromY;
      if (active) {
        this.disturbSurface(1.4);
      }
    }
    disturbSurface(strength = 3) {
      const mid = Math.floor(this.waveCols / 2);
      for (let i = 0; i < this.waveCols; i++) {
        const dist = Math.abs(i - mid);
        if (dist <= 3) {
          this.waveV[i] += strength * (1 - dist * 0.25) * (Math.random() > 0.5 ? 1 : -1);
        }
      }
    }
    reset() {
      this.displayFillFrac = 0;
      this.targetFillFrac = 0;
      this.currentVolumeMl = 0;
      this.bubbles = [];
      this.splashes = [];
      this.streamActive = false;
      this.fizzIntensity = 0;
      for (let i = 0; i < this.waveCols; i++) {
        this.waveH[i] = 0;
        this.waveV[i] = 0;
      }
    }
    /**
     * Returns half-width in source sprite pixels of the interior glass cavity at spriteY (88..500).
     */
    getInteriorHalfWidth(spriteY) {
      if (spriteY <= 308) {
        return 21;
      }
      if (spriteY <= 448) {
        const t2 = (spriteY - 308) / (448 - 308);
        const ease = Math.sin(t2 * Math.PI * 0.5);
        return 21 + ease * 60;
      }
      const t = import_phaser2.default.Math.Clamp((spriteY - 448) / (502 - 448), 0, 1);
      return 81 - t * t * 24;
    }
    /**
     * Maps fillFrac (0..1.18, where 1.0 = calibration mark V2) to spriteY (500 down to 120).
     */
    fillFracToSpriteY(fillFrac) {
      if (fillFrac <= 1e-3) return 500;
      if (fillFrac <= 0.78) {
        const u2 = fillFrac / 0.78;
        const h = Math.pow(u2, 0.78);
        return 500 - h * (500 - 308);
      }
      if (fillFrac <= 1) {
        const u2 = (fillFrac - 0.78) / 0.22;
        return 308 - u2 * (308 - 220);
      }
      const u = Math.min((fillFrac - 1) / 0.18, 1);
      return 220 - u * (220 - 122);
    }
    update(dt) {
      this.timeAccum += dt;
      this.displayFillFrac = import_phaser2.default.Math.Linear(
        this.displayFillFrac,
        this.targetFillFrac,
        Math.min(1, dt * 12)
      );
      const k = 110;
      const damp = 0.88;
      const spread = 0.22;
      for (let i = 0; i < this.waveCols; i++) {
        const force = -k * this.waveH[i];
        this.waveV[i] = (this.waveV[i] + force * dt) * damp;
        this.waveH[i] += this.waveV[i] * dt;
      }
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < this.waveCols; i++) {
          if (i > 0) {
            const d = spread * (this.waveH[i] - this.waveH[i - 1]);
            this.waveV[i - 1] += d;
          }
          if (i < this.waveCols - 1) {
            const d = spread * (this.waveH[i] - this.waveH[i + 1]);
            this.waveV[i + 1] += d;
          }
        }
      }
      const bubbleRate = (this.streamActive ? 14 : 0) + this.fizzIntensity * 38;
      if (this.displayFillFrac > 0.04 && Math.random() < bubbleRate * dt) {
        this.bubbles.push({
          xNorm: (Math.random() - 0.5) * 1.5,
          yFrac: Math.random() * 0.25,
          vy: 0.45 + Math.random() * 0.7 + this.fizzIntensity * 0.65,
          radius: 2 + Math.random() * (3.2 + this.fizzIntensity * 2.5),
          alpha: 0.45 + Math.random() * 0.4,
          wobblePhase: Math.random() * Math.PI * 2
        });
      }
      if (this.bubbles.length > 65) {
        this.bubbles.splice(0, this.bubbles.length - 65);
      }
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.yFrac += b.vy * dt;
        if (b.yFrac >= 1) {
          this.bubbles.splice(i, 1);
        }
      }
      const surfSpriteY = this.fillFracToSpriteY(this.displayFillFrac);
      const surfWorldY = this.bottomY - (512 - surfSpriteY) * this.scale;
      if (this.streamActive && Math.random() < 18 * dt) {
        this.splashes.push({
          x: this.cx + (Math.random() - 0.5) * 10 * this.scale,
          y: surfWorldY,
          vx: (Math.random() - 0.5) * 55,
          vy: -45 - Math.random() * 55,
          life: 0.32,
          color: this.streamColor,
          radius: 2 + Math.random() * 2
        });
      }
      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const s = this.splashes[i];
        s.life -= dt;
        s.vy += 260 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.life <= 0) {
          this.splashes.splice(i, 1);
        }
      }
      this.render(surfSpriteY, surfWorldY);
    }
    render(surfSpriteY, surfWorldY) {
      this.liquidGfx.clear();
      this.overlayGfx.clear();
      this.loupeGfx.clear();
      if (this.displayFillFrac > 4e-3) {
        const stepPx = 6;
        const leftPts = [];
        const rightPts = [];
        const startY = Math.min(496, surfSpriteY);
        for (let sy = startY; sy <= 498; sy += stepPx) {
          const hw = this.getInteriorHalfWidth(sy) * this.scale;
          const wy = this.bottomY - (512 - sy) * this.scale;
          leftPts.push(new import_phaser2.default.Math.Vector2(this.cx - hw, wy));
          rightPts.push(new import_phaser2.default.Math.Vector2(this.cx + hw, wy));
        }
        const botHw = this.getInteriorHalfWidth(500) * this.scale;
        const botWy = this.bottomY - 12 * this.scale;
        leftPts.push(new import_phaser2.default.Math.Vector2(this.cx - botHw, botWy));
        rightPts.push(new import_phaser2.default.Math.Vector2(this.cx + botHw, botWy));
        const topHw = this.getInteriorHalfWidth(startY) * this.scale;
        const meniscusDepth = Math.min(6 * this.scale, topHw * 0.24);
        const surfacePts = [];
        for (let i = 0; i < this.waveCols; i++) {
          const u = i / (this.waveCols - 1);
          const x = this.cx - topHw + u * topHw * 2;
          const edgeClimb = Math.pow(Math.abs(u * 2 - 1), 2.4) * meniscusDepth;
          const ripple = this.waveH[i] * this.scale * 0.65;
          const y = surfWorldY - edgeClimb + ripple;
          surfacePts.push(new import_phaser2.default.Math.Vector2(x, y));
        }
        const poly = [
          ...surfacePts,
          ...rightPts,
          ...leftPts.reverse()
        ];
        this.liquidGfx.fillStyle(this.liquidColorHex, this.liquidAlpha);
        this.liquidGfx.fillPoints(poly, true);
        this.liquidGfx.lineStyle(Math.max(2, 3 * this.scale), 16777215, 0.55);
        this.liquidGfx.beginPath();
        for (let i = 0; i < surfacePts.length; i++) {
          if (i === 0) this.liquidGfx.moveTo(surfacePts[i].x, surfacePts[i].y);
          else this.liquidGfx.lineTo(surfacePts[i].x, surfacePts[i].y);
        }
        this.liquidGfx.strokePath();
        for (const b of this.bubbles) {
          const sy = import_phaser2.default.Math.Linear(495, startY + 6, b.yFrac);
          const hw = Math.max(4, this.getInteriorHalfWidth(sy) - 5) * this.scale;
          const bx = this.cx + b.xNorm * hw * 0.65 + Math.sin(this.timeAccum * 6 + b.wobblePhase) * 2.5 * this.scale;
          const by = this.bottomY - (512 - sy) * this.scale;
          this.liquidGfx.fillStyle(16777215, b.alpha);
          this.liquidGfx.fillCircle(bx, by, b.radius * this.scale);
        }
        if (this.fizzIntensity > 0.05) {
          const foamH = (6 + this.fizzIntensity * 16) * this.scale;
          this.liquidGfx.fillStyle(16777215, 0.55 + this.fizzIntensity * 0.35);
          for (let i = 0; i < 9; i++) {
            const u = (i + 0.5) / 9;
            const fx = this.cx - topHw * 0.85 + u * topHw * 1.7;
            const fy = surfWorldY - Math.abs(Math.sin(this.timeAccum * 8 + i * 1.3)) * foamH * 0.65;
            this.liquidGfx.fillCircle(fx, fy, (4 + this.fizzIntensity * 4.5) * this.scale);
          }
        }
      }
      if (this.streamActive) {
        const neckTop = this.getNeckTopPoint();
        const targetY = this.displayFillFrac > 0.01 ? surfWorldY : this.bottomY - 14 * this.scale;
        const streamW = Math.max(3, 5.5 * this.scale);
        this.overlayGfx.lineStyle(streamW, this.streamColor, 0.82);
        this.overlayGfx.beginPath();
        this.overlayGfx.moveTo(this.streamFromX, this.streamFromY);
        this.overlayGfx.lineTo(neckTop.x, neckTop.y);
        this.overlayGfx.lineTo(this.cx, targetY);
        this.overlayGfx.strokePath();
        this.overlayGfx.lineStyle(Math.max(1.5, 2 * this.scale), 16777215, 0.65);
        this.overlayGfx.beginPath();
        this.overlayGfx.moveTo(this.cx - 1, neckTop.y);
        this.overlayGfx.lineTo(this.cx - 1, targetY);
        this.overlayGfx.strokePath();
      }
      for (const s of this.splashes) {
        this.overlayGfx.fillStyle(s.color, Math.min(1, s.life * 3));
        this.overlayGfx.fillCircle(s.x, s.y, s.radius * this.scale);
      }
      const markY = this.getCalibrationMarkY();
      const neckHw = 25 * this.scale;
      const nearMark = Math.abs(this.displayFillFrac - 1) <= 0.025;
      const overfilled = this.displayFillFrac > 1.025;
      const markColor = overfilled ? 15680580 : nearMark ? 1096065 : 1002588;
      this.overlayGfx.lineStyle(Math.max(2, 2.5 * this.scale), markColor, 0.95);
      this.overlayGfx.lineBetween(this.cx - neckHw - 5, markY, this.cx + neckHw + 5, markY);
      this.overlayGfx.lineStyle(Math.max(2, 3 * this.scale), 16777215, 0.35);
      this.overlayGfx.lineBetween(
        this.cx - 12 * this.scale,
        this.bottomY - 390 * this.scale,
        this.cx - 12 * this.scale,
        this.bottomY - 220 * this.scale
      );
      this.markLabel.setPosition(this.cx + neckHw + 10, markY);
      this.markLabel.setColor(overfilled ? "#dc2626" : nearMark ? "#047857" : "#0f4c5c");
      const showLoupe = this.loupeEnabled && this.displayFillFrac >= 0.72;
      this.loupeTitle.setVisible(showLoupe);
      this.loupeReadout.setVisible(showLoupe);
      if (showLoupe) {
        const loupeR = Math.max(38, 48 * this.scale);
        const lx = this.cx - neckHw - loupeR - 22;
        const ly = markY - 8;
        this.loupeGfx.lineStyle(1.5, 1002588, 0.45);
        this.loupeGfx.lineBetween(this.cx - neckHw - 5, markY, lx + loupeR, ly);
        this.loupeGfx.fillStyle(15793151, 0.95);
        this.loupeGfx.fillCircle(lx, ly, loupeR);
        const deltaFrac = this.displayFillFrac - 1;
        const zoomedSurfY = import_phaser2.default.Math.Clamp(
          ly - deltaFrac / 0.12 * (loupeR * 0.72),
          ly - loupeR + 8,
          ly + loupeR - 6
        );
        const sliceStep = 3;
        this.loupeGfx.fillStyle(this.liquidColorHex, Math.max(0.55, this.liquidAlpha));
        for (let py = Math.ceil(zoomedSurfY); py < ly + loupeR - 2; py += sliceStep) {
          const dy = py - ly;
          const maxChord = Math.sqrt(Math.max(0, (loupeR - 3) * (loupeR - 3) - dy * dy));
          if (maxChord > 1) {
            this.loupeGfx.fillRect(lx - maxChord, py, maxChord * 2, sliceStep + 0.5);
          }
        }
        const dySurf = zoomedSurfY - ly;
        const surfChord = Math.sqrt(Math.max(0, (loupeR - 4) * (loupeR - 4) - dySurf * dySurf));
        if (surfChord > 6) {
          this.loupeGfx.lineStyle(3, 16777215, 0.9);
          this.loupeGfx.beginPath();
          for (let i = 0; i <= 12; i++) {
            const u = i / 12;
            const x = lx - surfChord + u * surfChord * 2;
            const curve = Math.pow(Math.abs(u * 2 - 1), 2.2) * 8;
            const y = zoomedSurfY - curve;
            if (i === 0) this.loupeGfx.moveTo(x, y);
            else this.loupeGfx.lineTo(x, y);
          }
          this.loupeGfx.strokePath();
        }
        this.loupeGfx.lineStyle(2.5, markColor, 0.95);
        this.loupeGfx.lineBetween(lx - loupeR + 6, ly, lx + loupeR - 6, ly);
        this.loupeGfx.lineStyle(3, markColor, 1);
        this.loupeGfx.strokeCircle(lx, ly, loupeR);
        this.loupeTitle.setPosition(lx, ly - loupeR - 12);
        this.loupeReadout.setPosition(lx, ly + loupeR + 14);
        this.loupeReadout.setText(`${this.currentVolumeMl.toFixed(1)} / ${this.targetVolumeMl} mL`);
        this.loupeReadout.setColor(overfilled ? "#dc2626" : nearMark ? "#047857" : "#0f4c5c");
      }
    }
    destroy() {
      this.flaskSprite.destroy();
      this.liquidGfx.destroy();
      this.overlayGfx.destroy();
      this.loupeGfx.destroy();
      this.markLabel.destroy();
      this.loupeTitle.destroy();
      this.loupeReadout.destroy();
    }
  };

  // src/uiHelpers.ts
  function createLabButton(scene, x, y, opts) {
    let w = opts.width;
    let h = opts.height;
    let bgCol = opts.bgColor ?? 1013358;
    let hoverCol = opts.hoverColor ?? 1357990;
    let borderCol = opts.borderColor ?? 875606;
    let textCol = opts.textColor ?? "#ffffff";
    const radius = opts.radius ?? 10;
    let isHovered = false;
    let isDown = false;
    let enabled = true;
    const container = scene.add.container(x, y);
    const bg = scene.add.graphics();
    const text = scene.add.text(0, opts.sublabel ? -7 : 0, opts.label, {
      fontFamily: opts.fontFamily ?? "ChakraPetch, sans-serif",
      fontSize: `${opts.fontSize ?? 16}px`,
      fontStyle: "bold",
      color: textCol,
      align: "center"
    }).setOrigin(0.5);
    let subtext;
    if (opts.sublabel) {
      subtext = scene.add.text(0, 11, opts.sublabel, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: textCol,
        align: "center"
      }).setOrigin(0.5).setAlpha(0.88);
    }
    const hitZone = scene.add.zone(0, 0, w, h).setOrigin(0.5).setInteractive({ useHandCursor: true });
    container.add([bg, text]);
    if (subtext) container.add(subtext);
    container.add(hitZone);
    const redraw = () => {
      bg.clear();
      const fill = !enabled ? 9741240 : isDown ? borderCol : isHovered ? hoverCol : bgCol;
      const yOff = isDown && enabled ? 2 : 0;
      if (!isDown && enabled) {
        bg.fillStyle(988970, 0.16);
        bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, radius);
      }
      bg.fillStyle(fill, 1);
      bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, radius);
      bg.lineStyle(2, enabled ? borderCol : 6583435, 0.95);
      bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, radius);
      bg.lineStyle(1.5, 16777215, enabled ? 0.35 : 0.15);
      bg.lineBetween(-w / 2 + radius, -h / 2 + 2 + yOff, w / 2 - radius, -h / 2 + 2 + yOff);
      text.setY((opts.sublabel ? -7 : 0) + yOff);
      if (subtext) subtext.setY(11 + yOff);
    };
    redraw();
    hitZone.on("pointerover", () => {
      isHovered = true;
      redraw();
    });
    hitZone.on("pointerout", () => {
      isHovered = false;
      if (isDown) {
        isDown = false;
        opts.onUp?.();
      }
      redraw();
    });
    hitZone.on("pointerdown", () => {
      if (!enabled) return;
      labAudio.unlockAndStartBgm();
      isDown = true;
      redraw();
      opts.onDown?.();
    });
    hitZone.on("pointerup", () => {
      if (!enabled) return;
      const wasDown = isDown;
      isDown = false;
      redraw();
      opts.onUp?.();
      if (wasDown) {
        opts.onClick?.();
      }
    });
    return {
      container,
      bg,
      text,
      subtext,
      hitZone,
      setLabel(label) {
        text.setText(label);
      },
      setColors(newBg, newHover, newBorder, newText) {
        bgCol = newBg;
        if (newHover !== void 0) hoverCol = newHover;
        if (newBorder !== void 0) borderCol = newBorder;
        if (newText !== void 0) {
          textCol = newText;
          text.setColor(newText);
          if (subtext) subtext.setColor(newText);
        }
        redraw();
      },
      setEnabled(next) {
        enabled = next;
        if (!enabled) {
          isDown = false;
          isHovered = false;
        }
        redraw();
      },
      resize(newW, newH) {
        w = newW;
        h = newH;
        hitZone.setSize(w, h);
        redraw();
      }
    };
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser3.default.Scene {
    bg;
    veil;
    flask;
    bottles = [];
    spectro;
    titlePanel;
    titleText;
    subtitleText;
    formulaBadge;
    bestScoreText;
    hintText;
    startBtn;
    endlessBtn;
    muteBtn;
    starting = false;
    demoTimer = 0;
    demoReagentIdx = 0;
    onResizeHandler;
    constructor() {
      super("TitleScene");
    }
    init() {
      this.starting = false;
      this.demoTimer = 0;
      this.demoReagentIdx = 0;
    }
    create() {
      labAudio.bind(this);
      this.bg = this.add.image(0, 0, "lab_bench").setDepth(0);
      this.veil = this.add.rectangle(0, 0, 100, 100, 15661563, 0.25).setDepth(5);
      this.bottles = [
        this.add.image(0, 0, "bottle_cobalt").setOrigin(0.5, 1).setDepth(12),
        this.add.image(0, 0, "bottle_emerald").setOrigin(0.5, 1).setDepth(12),
        this.add.image(0, 0, "bottle_magenta").setOrigin(0.5, 1).setDepth(12)
      ];
      this.spectro = this.add.image(0, 0, "spectrophotometer").setOrigin(0.5, 1).setDepth(12);
      this.flask = new FlaskRenderer(this);
      this.flask.setLoupeEnabled(false);
      this.flask.setState({
        currentVolumeMl: 78,
        targetVolumeMl: 100,
        stockMl: 25,
        stockMolarity: 2,
        reagent: "cobalt",
        fizzIntensity: 0.18
      });
      this.titlePanel = this.add.graphics().setDepth(35);
      this.titleText = this.add.text(0, 0, "MOLARITY MIXER LAB", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#0b3b49"
      }).setOrigin(0.5).setDepth(36);
      this.subtitleText = this.add.text(0, 0, "Precision Clinical Dilution & Spectrophotometry", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        color: "#1e5b6b"
      }).setOrigin(0.5).setDepth(36);
      this.formulaBadge = this.add.text(0, 0, "M\u2081V\u2081 = M\u2082V\u2082   \u2022   V\u2081 = (M\u2082 \xD7 V\u2082) / M\u2081", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#0f766e",
        backgroundColor: "#dff7f4",
        padding: { x: 12, y: 5 }
      }).setOrigin(0.5).setDepth(36);
      const save = getCachedSave();
      this.bestScoreText = this.add.text(
        0,
        0,
        save.bestShiftScore > 0 ? `BEST SHIFT: ${save.bestShiftScore} PTS  \u2022  BATCHES PREPARED: ${save.totalBatchesPrepared}` : "PREPARE 6 PRECISION IV DRIPS & DYE BATHS WITHOUT WASTING REAGENTS",
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#335c67"
        }
      ).setOrigin(0.5).setDepth(36);
      const isTouch = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      this.hintText = this.add.text(
        0,
        0,
        isTouch ? "Tap bottles to select stock \u2022 Set mL & Dispense \u2022 Hold H\u2082O to fill to the meniscus" : "Click bottles to select stock \u2022 Set V\u2081 mL & Dispense \u2022 Hold H\u2082O (or Space) to fill to the meniscus",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "14px",
          color: "#25525f",
          align: "center"
        }
      ).setOrigin(0.5).setDepth(36);
      this.startBtn = createLabButton(this, 0, 0, {
        width: 230,
        height: 54,
        label: "START SHIFT",
        sublabel: "6 CLINICAL ORDERS",
        bgColor: 1013358,
        hoverColor: 1357990,
        borderColor: 676685,
        fontSize: 20,
        onClick: () => this.launchLab("shift")
      });
      this.startBtn.container.setDepth(40);
      this.endlessBtn = createLabButton(this, 0, 0, {
        width: 196,
        height: 54,
        label: "ENDLESS LAB",
        sublabel: "INFINITE ORDERS",
        bgColor: 1993727,
        hoverColor: 3900150,
        borderColor: 1395640,
        fontSize: 18,
        onClick: () => this.launchLab("endless")
      });
      this.endlessBtn.container.setDepth(40);
      this.muteBtn = createLabButton(this, 0, 0, {
        width: 96,
        height: 38,
        label: labAudio.isMuted() ? "SOUND: OFF" : "SOUND: ON",
        bgColor: 15793658,
        hoverColor: 13433841,
        borderColor: 1013358,
        textColor: "#0f4c5c",
        fontSize: 13,
        onClick: () => {
          const muted = labAudio.toggleMute();
          this.muteBtn.setLabel(muted ? "SOUND: OFF" : "SOUND: ON");
          if (!muted) labAudio.play("ui_click", 0.5);
        }
      });
      this.muteBtn.container.setDepth(40);
      this.input.keyboard?.on("keydown-ENTER", () => this.launchLab("shift"));
      this.input.keyboard?.on("keydown-SPACE", () => this.launchLab("shift"));
      if (window.game) {
        window.game.state.screen = "title";
        window.game.startShift = (mode = "shift") => this.launchLab(mode);
      }
      this.layoutScene(this.scale.width, this.scale.height);
      this.onResizeHandler = (size) => {
        this.layoutScene(size.width, size.height);
      };
      this.scale.on("resize", this.onResizeHandler);
      this.events.once("shutdown", () => {
        if (this.onResizeHandler) {
          this.scale.off("resize", this.onResizeHandler);
        }
        this.flask.destroy();
      });
    }
    launchLab(mode) {
      if (this.starting) return;
      this.starting = true;
      labAudio.unlockAndStartBgm();
      labAudio.play("ui_click", 0.6);
      this.scene.start("LabScene", { mode });
    }
    layoutScene(w, h) {
      const compact = h < 460 || w < 760;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.veil.setPosition(w / 2, h / 2).setSize(w, h);
      const benchY = h * 0.9;
      const propScale = import_phaser3.default.Math.Clamp(Math.min(w / 1280, h / 720), 0.45, 1);
      this.bottles[0].setPosition(w * 0.14, benchY).setScale(propScale * 0.62);
      this.bottles[1].setPosition(w * 0.24, benchY).setScale(propScale * 0.62);
      this.bottles[2].setPosition(w * 0.34, benchY).setScale(propScale * 0.62);
      this.flask.setLayout(w * 0.52, benchY + 6 * propScale, propScale * 0.72);
      this.spectro.setPosition(w * 0.8, benchY + 12 * propScale).setScale(propScale * 0.68);
      const cardW = Math.min(w - 36, compact ? 580 : 680);
      const cardH = compact ? 236 : 292;
      const cardX = w / 2;
      const cardY = Math.max(cardH / 2 + 16, h * (compact ? 0.46 : 0.42));
      this.titlePanel.clear();
      this.titlePanel.fillStyle(16777215, 0.92);
      this.titlePanel.fillRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, cardH, 18);
      this.titlePanel.lineStyle(3, 1013358, 0.85);
      this.titlePanel.strokeRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, cardH, 18);
      this.titlePanel.fillStyle(1013358, 1);
      this.titlePanel.fillRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, 10, {
        tl: 18,
        tr: 18,
        bl: 0,
        br: 0
      });
      this.titleText.setFontSize(compact ? "28px" : "42px").setPosition(cardX, cardY - cardH / 2 + (compact ? 38 : 50));
      this.subtitleText.setFontSize(compact ? "14px" : "17px").setPosition(cardX, cardY - cardH / 2 + (compact ? 66 : 86));
      this.formulaBadge.setFontSize(compact ? "12px" : "14px").setPosition(cardX, cardY - cardH / 2 + (compact ? 98 : 124));
      const btnY = cardY - cardH / 2 + (compact ? 152 : 186);
      const gap = compact ? 14 : 20;
      const btnW1 = compact ? 190 : 230;
      const btnW2 = compact ? 168 : 196;
      const btnH = compact ? 48 : 54;
      this.startBtn.resize(btnW1, btnH);
      this.endlessBtn.resize(btnW2, btnH);
      this.startBtn.container.setPosition(cardX - (btnW2 / 2 + gap / 2), btnY);
      this.endlessBtn.container.setPosition(cardX + (btnW1 / 2 + gap / 2), btnY);
      this.bestScoreText.setFontSize(compact ? "11px" : "12px").setPosition(cardX, cardY + cardH / 2 - (compact ? 42 : 52));
      this.hintText.setFontSize(compact ? "12px" : "13px").setWordWrapWidth(cardW - 32).setPosition(cardX, cardY + cardH / 2 - (compact ? 19 : 24));
      this.muteBtn.container.setPosition(w - 64, 30);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.demoTimer += dt;
      if (this.demoTimer >= 3.2) {
        this.demoTimer = 0;
        this.demoReagentIdx = (this.demoReagentIdx + 1) % REAGENT_LIST.length;
        const reagent = REAGENT_LIST[this.demoReagentIdx];
        this.flask.setState({
          currentVolumeMl: 65 + this.demoReagentIdx * 12,
          targetVolumeMl: 100,
          stockMl: 25,
          stockMolarity: 2,
          reagent,
          fizzIntensity: 0.22
        });
        this.flask.disturbSurface(2.4);
      }
      this.flask.update(dt);
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/orders.ts
  var SHIFT_TOTAL_ORDERS = 6;
  var CURATED_SHIFT = [
    {
      batchType: "IV DRIP",
      reagent: "cobalt",
      stockMolarity: 2,
      targetMolarity: 0.5,
      targetVolumeMl: 100,
      // V1 = (0.5 * 100) / 2.0 = 25.0 mL
      tolerancePct: 0.06,
      volatileFizz: false,
      powerSurgeEnabled: false,
      bottleMolarities: { cobalt: 2, emerald: 4, magenta: 5 }
    },
    {
      batchType: "DYE BATH",
      reagent: "emerald",
      stockMolarity: 5,
      targetMolarity: 0.6,
      targetVolumeMl: 250,
      // V1 = (0.6 * 250) / 5.0 = 30.0 mL
      tolerancePct: 0.055,
      volatileFizz: true,
      powerSurgeEnabled: false,
      bottleMolarities: { cobalt: 2, emerald: 5, magenta: 4 }
    },
    {
      batchType: "IV DRIP",
      reagent: "magenta",
      stockMolarity: 4,
      targetMolarity: 0.4,
      targetVolumeMl: 500,
      // V1 = (0.4 * 500) / 4.0 = 50.0 mL
      tolerancePct: 0.05,
      volatileFizz: false,
      powerSurgeEnabled: true,
      bottleMolarities: { cobalt: 5, emerald: 2, magenta: 4 }
    },
    {
      batchType: "DYE BATH",
      reagent: "cobalt",
      stockMolarity: 10,
      targetMolarity: 0.75,
      targetVolumeMl: 200,
      // V1 = (0.75 * 200) / 10.0 = 15.0 mL
      tolerancePct: 0.045,
      volatileFizz: true,
      powerSurgeEnabled: false,
      bottleMolarities: { cobalt: 10, emerald: 5, magenta: 8 }
    },
    {
      batchType: "IV DRIP",
      reagent: "emerald",
      stockMolarity: 8,
      targetMolarity: 0.5,
      targetVolumeMl: 200,
      // V1 = (0.5 * 200) / 8.0 = 12.5 mL
      tolerancePct: 0.04,
      volatileFizz: true,
      powerSurgeEnabled: true,
      bottleMolarities: { cobalt: 4, emerald: 8, magenta: 10 }
    },
    {
      batchType: "IV DRIP",
      reagent: "magenta",
      stockMolarity: 10,
      targetMolarity: 0.9,
      targetVolumeMl: 250,
      // V1 = (0.9 * 250) / 10.0 = 22.5 mL
      tolerancePct: 0.035,
      volatileFizz: true,
      powerSurgeEnabled: true,
      bottleMolarities: { cobalt: 5, emerald: 8, magenta: 10 }
    }
  ];
  var ENDLESS_STOCK_CHOICES = [2, 4, 5, 8, 10];
  var ENDLESS_VOLUME_CHOICES = [100, 200, 250, 500];
  function generateOrder(orderNumber, mode) {
    if (mode === "shift" && orderNumber >= 1 && orderNumber <= CURATED_SHIFT.length) {
      const t = CURATED_SHIFT[orderNumber - 1];
      const v1 = Math.round(t.targetMolarity * t.targetVolumeMl / t.stockMolarity * 10) / 10;
      return {
        orderNumber,
        batchCode: `RX-${100 + orderNumber * 17}`,
        batchType: t.batchType,
        reagent: t.reagent,
        stockMolarity: t.stockMolarity,
        bottleMolarities: { ...t.bottleMolarities },
        targetMolarity: t.targetMolarity,
        targetVolumeMl: t.targetVolumeMl,
        requiredStockMl: v1,
        tolerancePct: t.tolerancePct,
        volatileFizz: t.volatileFizz,
        powerSurgeEnabled: t.powerSurgeEnabled
      };
    }
    const reagent = REAGENT_LIST[(orderNumber - 1 + Math.floor(Math.random() * 3)) % 3];
    const batchType = orderNumber % 2 === 1 ? "IV DRIP" : "DYE BATH";
    const stockMolarity = ENDLESS_STOCK_CHOICES[Math.floor(Math.random() * ENDLESS_STOCK_CHOICES.length)];
    const targetVolumeMl = ENDLESS_VOLUME_CHOICES[Math.floor(Math.random() * ENDLESS_VOLUME_CHOICES.length)];
    const candidates = [];
    const minV1 = Math.max(5, Math.ceil(targetVolumeMl * 0.05));
    const maxV1 = Math.min(80, Math.floor(targetVolumeMl * 0.35));
    for (let halfMl = minV1 * 2; halfMl <= maxV1 * 2; halfMl++) {
      const v1 = halfMl / 2;
      const rawM2 = stockMolarity * v1 / targetVolumeMl;
      const roundedM2 = Math.round(rawM2 * 100) / 100;
      if (roundedM2 >= 0.15 && roundedM2 <= 2.5 && Math.abs(rawM2 - roundedM2) < 5e-4) {
        candidates.push({ v1, m2: roundedM2 });
      }
    }
    const pick = candidates.length > 0 ? candidates[Math.floor(Math.random() * candidates.length)] : { v1: 25, m2: stockMolarity * 25 / targetVolumeMl };
    const bottleMolarities = {
      cobalt: ENDLESS_STOCK_CHOICES[Math.floor(Math.random() * ENDLESS_STOCK_CHOICES.length)],
      emerald: ENDLESS_STOCK_CHOICES[Math.floor(Math.random() * ENDLESS_STOCK_CHOICES.length)],
      magenta: ENDLESS_STOCK_CHOICES[Math.floor(Math.random() * ENDLESS_STOCK_CHOICES.length)]
    };
    bottleMolarities[reagent] = stockMolarity;
    const tolerancePct = Math.max(0.03, 0.06 - Math.min(orderNumber, 10) * 3e-3);
    return {
      orderNumber,
      batchCode: `RX-${200 + orderNumber * 23}`,
      batchType,
      reagent,
      stockMolarity,
      bottleMolarities,
      targetMolarity: pick.m2,
      targetVolumeMl,
      requiredStockMl: pick.v1,
      tolerancePct,
      volatileFizz: orderNumber >= 2,
      powerSurgeEnabled: orderNumber >= 3
    };
  }

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser4.default.Scene {
    // Mode & Shift progression
    mode = "shift";
    orderIndex = 1;
    ordersTotal = SHIFT_TOTAL_ORDERS;
    currentOrder;
    score = 0;
    streak = 0;
    exactMatches = 0;
    accuracySum = 0;
    ordersEvaluated = 0;
    reagentWastedMl = 0;
    efficiencyPct = 100;
    usedCalcThisOrder = false;
    // Mixing state
    selectedReagent = "cobalt";
    flaskReagent = null;
    flaskStockMl = 0;
    flaskWaterMl = 0;
    flaskStockMolarity = 2;
    pipetteSetMl = 20;
    pipetteBusy = false;
    pouringWater = false;
    verdictOpen = false;
    calcOpen = false;
    orderElapsedSec = 0;
    // Dynamic Hazards
    fizzActive = false;
    fizzTimer = 0;
    nextFizzDelay = 8;
    pressure = 0;
    // 0 .. 100
    fizzSoundCooldown = 0;
    steamPuffs = [];
    powerOut = false;
    surgeTimer = 0;
    nextSurgeDelay = 12;
    surgeFlickerTimer = 0;
    // Scene Display Objects
    bg;
    hudBarGfx;
    hudOrderText;
    hudScoreText;
    hudEffText;
    hudStreakText;
    calcToggleBtn;
    muteBtn;
    endShiftBtn;
    // Order Clipboard
    clipGfx;
    clipHeader;
    clipReagentBadge;
    clipSpecs;
    clipHazardNote;
    // Bottles & Pipette
    bottles = [];
    pipetteSprite;
    pipetteLiquidGfx;
    pipettePanelGfx;
    pipetteReadout;
    stepBtns = [];
    dispenseBtn;
    rinseBtn;
    // Flask & Water
    flask;
    waterSprite;
    waterLabel;
    pourBtn;
    dropBtn;
    // Spectrophotometer
    spectroSprite;
    spectroGfx;
    spectroTitle;
    spectroMolarityText;
    spectroVolumeText;
    spectroStatusText;
    submitBtn;
    // Hazards UI
    hazardGfx;
    valveSprite;
    valveLabel;
    pressureLabel;
    genSprite;
    genLabel;
    surgeOverlay;
    surgeBanner;
    steamGfx;
    // Toast / Floating Feedback
    toastText;
    toastTimer = 0;
    // Verdict Modal
    verdictContainer;
    verdictBg;
    verdictTitle;
    verdictDetail;
    verdictMath;
    verdictPrimaryBtn;
    verdictSecondaryBtn;
    lastEval = null;
    // Formula + Mini-Calculator Drawer
    calcContainer;
    calcBg;
    calcDisplayText;
    calcExpr = "";
    // Layout cache
    viewW = 1280;
    viewH = 720;
    compact = false;
    spectroRect = { x: 0, y: 0, w: 0, h: 0 };
    hazardRect = { x: 0, y: 0, w: 0, h: 0 };
    pipetteRestPos = { x: 400, y: 260 };
    onResizeHandler;
    unsubscribeAutoSave;
    spaceKey;
    constructor() {
      super("LabScene");
    }
    init(data) {
      this.mode = data?.mode ?? "shift";
      this.orderIndex = 1;
      this.ordersTotal = this.mode === "shift" ? SHIFT_TOTAL_ORDERS : 999;
      this.score = 0;
      this.streak = 0;
      this.exactMatches = 0;
      this.accuracySum = 0;
      this.ordersEvaluated = 0;
      this.reagentWastedMl = 0;
      this.efficiencyPct = 100;
      this.usedCalcThisOrder = false;
      this.selectedReagent = "cobalt";
      this.flaskReagent = null;
      this.flaskStockMl = 0;
      this.flaskWaterMl = 0;
      this.pipetteSetMl = 20;
      this.pipetteBusy = false;
      this.pouringWater = false;
      this.verdictOpen = false;
      this.calcOpen = false;
      this.calcExpr = "";
      this.fizzActive = false;
      this.pressure = 0;
      this.steamPuffs = [];
      this.powerOut = false;
      this.toastTimer = 0;
      this.lastEval = null;
    }
    create() {
      labAudio.bind(this);
      labAudio.unlockAndStartBgm();
      this.bg = this.add.image(0, 0, "lab_bench").setDepth(0);
      this.createTopHud();
      this.createClipboard();
      this.createStockBottles();
      this.createFlaskAndWater();
      this.createPipetteStation();
      this.createSpectrophotometer();
      this.createHazardStation();
      this.createVerdictModal();
      this.createCalcDrawer();
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#0f4c5c",
        padding: { x: 14, y: 6 }
      }).setOrigin(0.5).setDepth(85).setVisible(false);
      this.spaceKey = this.input.keyboard?.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.SPACE);
      this.input.keyboard?.on("keydown-V", () => this.onVentValveClick());
      this.input.keyboard?.on("keydown-G", () => this.onGeneratorClick());
      this.input.keyboard?.on("keydown-UP", () => this.adjustPipette(1));
      this.input.keyboard?.on("keydown-DOWN", () => this.adjustPipette(-1));
      this.input.keyboard?.on("keydown-RIGHT", () => this.adjustPipette(0.5));
      this.input.keyboard?.on("keydown-LEFT", () => this.adjustPipette(-0.5));
      this.input.on("pointerup", () => {
        if (this.pouringWater) {
          this.setPouringWater(false);
        }
      });
      this.layoutScene(this.scale.width, this.scale.height);
      this.loadOrder(1);
      this.onResizeHandler = (size) => {
        this.layoutScene(size.width, size.height);
      };
      this.scale.on("resize", this.onResizeHandler);
      this.unsubscribeAutoSave = registerAutoSave(() => {
        const prev = getCachedSave();
        return {
          bestShiftScore: this.mode === "shift" ? Math.max(prev.bestShiftScore, this.score) : prev.bestShiftScore,
          bestEndlessScore: this.mode === "endless" ? Math.max(prev.bestEndlessScore, this.score) : prev.bestEndlessScore
        };
      });
      if (window.game) {
        window.game.triggerFizz = () => this.activateFizz();
        window.game.triggerSurge = () => this.activatePowerSurge();
      }
      this.syncWindowState();
      this.events.once("shutdown", () => {
        labAudio.stopWaterPour();
        if (this.onResizeHandler) {
          this.scale.off("resize", this.onResizeHandler);
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
        }
        this.flask.destroy();
      });
    }
    createTopHud() {
      this.hudBarGfx = this.add.graphics().setDepth(45);
      this.hudOrderText = this.add.text(0, 0, "ORDER 1/6", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#0b3b49"
      }).setOrigin(0, 0.5).setDepth(46);
      this.hudScoreText = this.add.text(0, 0, "SCORE: 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#0f766e"
      }).setOrigin(0, 0.5).setDepth(46);
      this.hudEffText = this.add.text(0, 0, "EFFICIENCY: 100%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#047857"
      }).setOrigin(0, 0.5).setDepth(46);
      this.hudStreakText = this.add.text(0, 0, "STREAK: 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#1d4ed8"
      }).setOrigin(0, 0.5).setDepth(46);
      this.calcToggleBtn = createLabButton(this, 0, 0, {
        width: 112,
        height: 32,
        label: "M\u2081V\u2081 CALC",
        bgColor: 14742270,
        hoverColor: 12248829,
        borderColor: 165063,
        textColor: "#0c4a6e",
        fontSize: 13,
        radius: 8,
        onClick: () => {
          labAudio.play("ui_click", 0.5);
          this.toggleCalc(!this.calcOpen);
        }
      });
      this.calcToggleBtn.container.setDepth(47);
      this.muteBtn = createLabButton(this, 0, 0, {
        width: 78,
        height: 32,
        label: labAudio.isMuted() ? "MUTE" : "SFX ON",
        bgColor: 15793658,
        hoverColor: 13433841,
        borderColor: 1013358,
        textColor: "#0f4c5c",
        fontSize: 12,
        radius: 8,
        onClick: () => {
          const muted = labAudio.toggleMute();
          this.muteBtn.setLabel(muted ? "MUTE" : "SFX ON");
          if (!muted) labAudio.play("ui_click", 0.5);
        }
      });
      this.muteBtn.container.setDepth(47);
      this.endShiftBtn = createLabButton(this, 0, 0, {
        width: 82,
        height: 32,
        label: "FINISH",
        bgColor: 16704226,
        hoverColor: 16698058,
        borderColor: 14427686,
        textColor: "#991b1b",
        fontSize: 12,
        radius: 8,
        onClick: () => this.finishShift()
      });
      this.endShiftBtn.container.setDepth(47);
      this.endShiftBtn.container.setVisible(this.mode === "endless");
    }
    createClipboard() {
      this.clipGfx = this.add.graphics().setDepth(25);
      this.clipHeader = this.add.text(0, 0, "ORDER RX-117 \u2022 IV DRIP", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0, 0.5).setDepth(26);
      this.clipReagentBadge = this.add.text(0, 0, "COBALT BLUE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#1e6bff",
        padding: { x: 8, y: 3 }
      }).setOrigin(0, 0.5).setDepth(26);
      this.clipSpecs = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#0f2937",
        lineSpacing: 5
      }).setOrigin(0, 0).setDepth(26);
      this.clipHazardNote = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#b45309"
      }).setOrigin(0, 0.5).setDepth(26);
    }
    createStockBottles() {
      this.bottles = REAGENT_LIST.map((id) => {
        const spec = REAGENTS[id];
        const ring = this.add.graphics().setDepth(13);
        const sprite = this.add.image(0, 0, spec.bottleKey).setOrigin(0.5, 1).setDepth(15).setInteractive({ useHandCursor: true });
        const tagBg = this.add.graphics().setDepth(16);
        const tagText = this.add.text(0, 0, "2.0 M", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#0f172a"
        }).setOrigin(0.5).setDepth(17);
        const nameText = this.add.text(0, 0, spec.name.split(" ")[0].toUpperCase(), {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: spec.cssColor
        }).setOrigin(0.5).setDepth(17);
        sprite.on("pointerdown", () => {
          if (this.verdictOpen || this.pipetteBusy) return;
          labAudio.unlockAndStartBgm();
          this.selectReagent(id);
        });
        return { id, sprite, ring, tagBg, tagText, nameText, baseX: 0, baseY: 0 };
      });
    }
    createFlaskAndWater() {
      this.flask = new FlaskRenderer(this);
      this.waterSprite = this.add.image(0, 0, "water_dispenser").setOrigin(0.5, 1).setDepth(15).setInteractive({ useHandCursor: true });
      this.waterLabel = this.add.text(0, 0, "DISTILLED H\u2082O", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#0369a1",
        backgroundColor: "#e0f2fe",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5).setDepth(17);
      this.waterSprite.on("pointerdown", () => {
        if (this.verdictOpen || this.pipetteBusy) return;
        labAudio.unlockAndStartBgm();
        this.setPouringWater(true);
      });
      this.pourBtn = createLabButton(this, 0, 0, {
        width: 152,
        height: 44,
        label: "HOLD: ADD H\u2082O",
        bgColor: 165063,
        hoverColor: 959977,
        borderColor: 223649,
        fontSize: 14,
        onDown: () => {
          if (!this.verdictOpen && !this.pipetteBusy) {
            this.setPouringWater(true);
          }
        },
        onUp: () => {
          this.setPouringWater(false);
        }
      });
      this.pourBtn.container.setDepth(30);
      this.dropBtn = createLabButton(this, 0, 0, {
        width: 112,
        height: 44,
        label: "+0.5 mL DROP",
        bgColor: 14742270,
        hoverColor: 12248829,
        borderColor: 165063,
        textColor: "#0c4a6e",
        fontSize: 12,
        onClick: () => this.addFineWaterDrop()
      });
      this.dropBtn.container.setDepth(30);
    }
    createPipetteStation() {
      this.pipetteSprite = this.add.image(0, 0, "pipette").setOrigin(0.5, 0.5).setDepth(28);
      this.pipetteLiquidGfx = this.add.graphics().setDepth(27);
      this.pipettePanelGfx = this.add.graphics().setDepth(25);
      this.pipetteReadout = this.add.text(0, 0, "PIPETTE V\u2081: 20.0 mL", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#0b3b49"
      }).setOrigin(0.5).setDepth(26);
      const deltas = [-10, -1, -0.5, 0.5, 1, 10];
      this.stepBtns = deltas.map((d) => {
        const label = d > 0 ? `+${d}` : `${d}`;
        const btn = createLabButton(this, 0, 0, {
          width: 44,
          height: 34,
          label,
          bgColor: d < 0 ? 15857145 : 15531509,
          hoverColor: d < 0 ? 14870768 : 13761253,
          borderColor: d < 0 ? 6583435 : 366185,
          textColor: d < 0 ? "#334155" : "#065f46",
          fontSize: 13,
          radius: 7,
          onClick: () => this.adjustPipette(d)
        });
        btn.container.setDepth(30);
        return btn;
      });
      this.dispenseBtn = createLabButton(this, 0, 0, {
        width: 174,
        height: 44,
        label: "DRAW & DISPENSE",
        bgColor: 1013358,
        hoverColor: 1357990,
        borderColor: 676685,
        fontSize: 14,
        onClick: () => this.dispenseStock()
      });
      this.dispenseBtn.container.setDepth(30);
      this.rinseBtn = createLabButton(this, 0, 0, {
        width: 96,
        height: 44,
        label: "RINSE",
        bgColor: 16708338,
        hoverColor: 16704226,
        borderColor: 14427686,
        textColor: "#b91c1c",
        fontSize: 13,
        onClick: () => this.rinseFlask(false)
      });
      this.rinseBtn.container.setDepth(30);
    }
    createSpectrophotometer() {
      this.spectroSprite = this.add.image(0, 0, "spectrophotometer").setOrigin(0.5, 1).setDepth(15);
      this.spectroGfx = this.add.graphics().setDepth(25);
      this.spectroTitle = this.add.text(0, 0, "SPECTROPHOTOMETER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0, 0.5).setDepth(26);
      this.spectroMolarityText = this.add.text(0, 0, "M: 0.000 M", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#f8fafc"
      }).setOrigin(0, 0.5).setDepth(26);
      this.spectroVolumeText = this.add.text(0, 0, "VOL: 0.0 / 100 mL", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#cbd5e1"
      }).setOrigin(0, 0.5).setDepth(26);
      this.spectroStatusText = this.add.text(0, 0, "READY \u2014 ADD STOCK", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0, 0.5).setDepth(26);
      this.submitBtn = createLabButton(this, 0, 0, {
        width: 210,
        height: 46,
        label: "ANALYZE & SUBMIT",
        bgColor: 366185,
        hoverColor: 1096065,
        borderColor: 292951,
        fontSize: 15,
        onClick: () => this.submitBatch()
      });
      this.submitBtn.container.setDepth(30);
    }
    createHazardStation() {
      this.hazardGfx = this.add.graphics().setDepth(25);
      this.steamGfx = this.add.graphics().setDepth(60);
      this.valveSprite = this.add.image(0, 0, "vent_valve").setOrigin(0.5, 0.5).setDepth(27).setInteractive({ useHandCursor: true });
      this.valveSprite.on("pointerdown", () => {
        labAudio.unlockAndStartBgm();
        this.onVentValveClick();
      });
      this.valveLabel = this.add.text(0, 0, "VENT [V]", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#991b1b"
      }).setOrigin(0.5).setDepth(28);
      this.pressureLabel = this.add.text(0, 0, "PSI: 0%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#334155"
      }).setOrigin(0.5).setDepth(28);
      this.genSprite = this.add.image(0, 0, "generator_switch").setOrigin(0.5, 0.5).setDepth(57).setInteractive({ useHandCursor: true });
      this.genSprite.on("pointerdown", () => {
        labAudio.unlockAndStartBgm();
        this.onGeneratorClick();
      });
      this.genLabel = this.add.text(0, 0, "POWER OK", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#065f46"
      }).setOrigin(0.5).setDepth(58);
      this.surgeOverlay = this.add.rectangle(0, 0, 100, 100, 464161, 0).setDepth(52).setVisible(false);
      this.surgeBanner = this.add.text(0, 0, "\u26A1 POWER SURGE \u2014 ACTIVATE BACKUP GENERATOR [G]", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fef08a",
        backgroundColor: "#7c2d12",
        padding: { x: 14, y: 6 }
      }).setOrigin(0.5).setDepth(59).setVisible(false);
    }
    createVerdictModal() {
      this.verdictContainer = this.add.container(0, 0).setDepth(90).setVisible(false);
      this.verdictBg = this.add.graphics();
      this.verdictTitle = this.add.text(0, -104, "EXACT MATCH!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#047857"
      }).setOrigin(0.5);
      this.verdictDetail = this.add.text(0, -44, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#1e293b",
        align: "center",
        wordWrap: { width: 440 }
      }).setOrigin(0.5);
      this.verdictMath = this.add.text(0, 26, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#0f4c5c",
        backgroundColor: "#f0fdfa",
        padding: { x: 12, y: 8 },
        align: "center"
      }).setOrigin(0.5);
      this.verdictPrimaryBtn = createLabButton(this, 90, 102, {
        width: 170,
        height: 44,
        label: "NEXT ORDER",
        bgColor: 1013358,
        hoverColor: 1357990,
        borderColor: 676685,
        fontSize: 15,
        onClick: () => this.onVerdictContinue()
      });
      this.verdictSecondaryBtn = createLabButton(this, -95, 102, {
        width: 150,
        height: 44,
        label: "RETRY BATCH",
        bgColor: 15857145,
        hoverColor: 14870768,
        borderColor: 6583435,
        textColor: "#1e293b",
        fontSize: 14,
        onClick: () => this.onVerdictRetry()
      });
      this.verdictContainer.add([
        this.verdictBg,
        this.verdictTitle,
        this.verdictDetail,
        this.verdictMath,
        this.verdictPrimaryBtn.container,
        this.verdictSecondaryBtn.container
      ]);
    }
    createCalcDrawer() {
      this.calcContainer = this.add.container(0, 0).setDepth(80).setVisible(false);
      this.calcBg = this.add.graphics();
      const w = 232;
      const h = 294;
      this.calcBg.fillStyle(16777215, 0.97);
      this.calcBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      this.calcBg.lineStyle(2.5, 165063, 0.95);
      this.calcBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      const formulaText = this.add.text(0, -h / 2 + 22, "M\u2081\xB7V\u2081 = M\u2082\xB7V\u2082\nV\u2081 = (M\u2082 \xD7 V\u2082) / M\u2081", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#0369a1",
        align: "center"
      }).setOrigin(0.5);
      this.calcBg.fillStyle(988970, 1);
      this.calcBg.fillRoundedRect(-w / 2 + 12, -h / 2 + 48, w - 24, 34, 6);
      this.calcDisplayText = this.add.text(w / 2 - 20, -h / 2 + 65, "0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#38bdf8"
      }).setOrigin(1, 0.5);
      this.calcContainer.add([this.calcBg, formulaText, this.calcDisplayText]);
      const keys = [
        ["7", "8", "9", "/"],
        ["4", "5", "6", "*"],
        ["1", "2", "3", "-"],
        ["C", "0", ".", "="]
      ];
      const startY = -h / 2 + 106;
      const cellW = 48;
      const cellH = 38;
      const gap = 6;
      keys.forEach((row, rIdx) => {
        row.forEach((key, cIdx) => {
          const kx = -(3 * (cellW + gap) / 2) + cIdx * (cellW + gap);
          const ky = startY + rIdx * (cellH + gap);
          const isOp = ["/", "*", "-", "=", "C"].includes(key);
          const btn = createLabButton(this, kx, ky, {
            width: cellW,
            height: cellH,
            label: key,
            bgColor: key === "=" ? 1013358 : isOp ? 14742270 : 16317180,
            hoverColor: key === "=" ? 1357990 : 12248829,
            borderColor: key === "=" ? 676685 : 9741240,
            textColor: key === "=" ? "#ffffff" : "#0f172a",
            fontSize: 15,
            radius: 7,
            onClick: () => this.onCalcKey(key)
          });
          this.calcContainer.add(btn.container);
        });
      });
      const closeBtn = createLabButton(this, 0, h / 2 - 22, {
        width: 110,
        height: 28,
        label: "CLOSE",
        bgColor: 15857145,
        hoverColor: 14870768,
        borderColor: 6583435,
        textColor: "#334155",
        fontSize: 12,
        radius: 6,
        onClick: () => this.toggleCalc(false)
      });
      this.calcContainer.add(closeBtn.container);
    }
    onCalcKey(key) {
      labAudio.play("pipette_click", 0.35);
      if (key === "C") {
        this.calcExpr = "";
        this.calcDisplayText.setText("0");
        return;
      }
      if (key === "=") {
        const result = this.safeEvalCalc(this.calcExpr);
        if (result !== null) {
          const formatted = Number.isInteger(result) ? `${result}` : `${Math.round(result * 100) / 100}`;
          this.calcExpr = formatted;
          this.calcDisplayText.setText(formatted);
        } else {
          this.calcExpr = "";
          this.calcDisplayText.setText("ERR");
        }
        return;
      }
      if (this.calcExpr.length < 14) {
        this.calcExpr += key;
        this.calcDisplayText.setText(this.calcExpr);
      }
    }
    safeEvalCalc(expr) {
      const tokens = expr.match(/(\d+\.?\d*|\.\d+|[+\-*/])/g);
      if (!tokens || tokens.length === 0) return null;
      try {
        const pass1 = [];
        let i = 0;
        while (i < tokens.length) {
          const tok = tokens[i];
          if ((tok === "*" || tok === "/") && pass1.length > 0 && i + 1 < tokens.length) {
            const left = Number(pass1.pop());
            const right = Number(tokens[i + 1]);
            if (!Number.isFinite(left) || !Number.isFinite(right)) return null;
            if (tok === "/" && Math.abs(right) < 1e-9) return null;
            pass1.push(tok === "*" ? left * right : left / right);
            i += 2;
          } else {
            pass1.push(tok === "+" || tok === "-" ? tok : Number(tok));
            i += 1;
          }
        }
        let acc = Number(pass1[0]);
        if (!Number.isFinite(acc)) return null;
        for (let j = 1; j < pass1.length; j += 2) {
          const op = pass1[j];
          const rhs = Number(pass1[j + 1]);
          if (!Number.isFinite(rhs)) return null;
          acc = op === "+" ? acc + rhs : acc - rhs;
        }
        return Number.isFinite(acc) ? acc : null;
      } catch {
        return null;
      }
    }
    toggleCalc(open) {
      this.calcOpen = open;
      if (open) {
        this.usedCalcThisOrder = true;
      }
      this.calcContainer.setVisible(open);
    }
    loadOrder(orderNum) {
      this.orderIndex = orderNum;
      this.currentOrder = generateOrder(orderNum, this.mode);
      this.usedCalcThisOrder = false;
      this.orderElapsedSec = 0;
      this.flaskReagent = null;
      this.flaskStockMl = 0;
      this.flaskWaterMl = 0;
      this.flaskStockMolarity = this.currentOrder.bottleMolarities[this.selectedReagent];
      this.pipetteSetMl = 20;
      this.pipetteBusy = false;
      this.setPouringWater(false);
      this.flask.reset();
      this.fizzActive = false;
      this.pressure = 0;
      this.fizzTimer = 0;
      this.nextFizzDelay = 6.5 + Math.random() * 4.5;
      this.powerOut = false;
      this.surgeTimer = 0;
      this.nextSurgeDelay = 9 + Math.random() * 5;
      this.surgeOverlay.setVisible(false);
      this.surgeBanner.setVisible(false);
      for (const b of this.bottles) {
        const m1 = this.currentOrder.bottleMolarities[b.id];
        b.tagText.setText(`${m1.toFixed(1)} M`);
      }
      this.selectReagent(this.currentOrder.reagent, true);
      this.updateOrderUI();
      this.updatePipetteReadout();
      this.syncFlaskVisuals();
      this.syncWindowState();
    }
    updateOrderUI() {
      const o = this.currentOrder;
      const spec = REAGENTS[o.reagent];
      const orderStr = this.mode === "shift" ? `ORDER ${this.orderIndex}/${this.ordersTotal}` : `ORDER #${this.orderIndex}`;
      this.hudOrderText.setText(orderStr);
      this.hudScoreText.setText(`SCORE: ${this.score}`);
      this.hudEffText.setText(`EFFICIENCY: ${Math.round(this.efficiencyPct)}%`);
      this.hudEffText.setColor(
        this.efficiencyPct >= 80 ? "#047857" : this.efficiencyPct >= 55 ? "#b45309" : "#dc2626"
      );
      this.hudStreakText.setText(`STREAK: ${this.streak}`);
      this.clipHeader.setText(`${o.batchCode}  \u2022  ${o.batchType}`);
      this.clipReagentBadge.setText(`${spec.name.toUpperCase()} (${spec.formula})`);
      this.clipReagentBadge.setBackgroundColor(spec.cssColor);
      const tolPct = Math.round(o.tolerancePct * 1e3) / 10;
      this.clipSpecs.setText(
        `TARGET M\u2082:  ${o.targetMolarity.toFixed(2)} M
TARGET V\u2082:  ${o.targetVolumeMl} mL
STOCK  M\u2081:  ${o.stockMolarity.toFixed(1)} M
TOLERANCE:  \xB1${tolPct}%`
      );
      const hazards = [];
      if (o.volatileFizz) hazards.push("\u26A0 VOLATILE FIZZ");
      if (o.powerSurgeEnabled) hazards.push("\u26A1 POWER SURGE RISK");
      this.clipHazardNote.setText(hazards.length > 0 ? hazards.join("  \u2022  ") : "\u2713 STABLE REAGENT");
      this.clipHazardNote.setColor(hazards.length > 0 ? "#c2410c" : "#047857");
    }
    selectReagent(id, silent = false) {
      this.selectedReagent = id;
      if (!silent) {
        labAudio.play("pipette_click", 0.55);
      }
      this.redrawBottleHighlights();
      this.updatePipetteReadout();
      const slot = this.bottles.find((b) => b.id === id);
      if (slot && !this.pipetteBusy) {
        this.tweens.killTweensOf(this.pipetteSprite);
        this.tweens.add({
          targets: this.pipetteSprite,
          x: slot.baseX,
          y: slot.baseY - (this.compact ? 112 : 168),
          angle: 0,
          duration: 210,
          ease: "Cubic.easeOut"
        });
      }
      this.syncWindowState();
    }
    redrawBottleHighlights() {
      for (const b of this.bottles) {
        const selected = b.id === this.selectedReagent;
        const spec = REAGENTS[b.id];
        b.ring.clear();
        if (selected) {
          b.ring.fillStyle(spec.hexColor, 0.22);
          b.ring.fillEllipse(b.baseX, b.baseY - 4, this.compact ? 64 : 88, 22);
          b.ring.lineStyle(3, spec.hexColor, 0.95);
          b.ring.strokeEllipse(b.baseX, b.baseY - 4, this.compact ? 64 : 88, 22);
        }
        b.sprite.setY(selected ? b.baseY - 6 : b.baseY);
      }
    }
    adjustPipette(delta) {
      if (this.verdictOpen || this.pipetteBusy) return;
      labAudio.play("pipette_click", 0.45);
      this.pipetteSetMl = import_phaser4.default.Math.Clamp(
        Math.round((this.pipetteSetMl + delta) * 2) / 2,
        0.5,
        120
      );
      this.updatePipetteReadout();
      this.syncWindowState();
    }
    updatePipetteReadout() {
      const spec = REAGENTS[this.selectedReagent];
      const m1 = this.currentOrder ? this.currentOrder.bottleMolarities[this.selectedReagent] : 2;
      this.pipetteReadout.setText(
        `V\u2081: ${this.pipetteSetMl.toFixed(1)} mL  (${spec.name.split(" ")[0]} ${m1.toFixed(1)}M)`
      );
    }
    dispenseStock() {
      if (this.verdictOpen || this.pipetteBusy) return;
      const drawMl = this.pipetteSetMl;
      const spec = REAGENTS[this.selectedReagent];
      const bottleSlot = this.bottles.find((b) => b.id === this.selectedReagent);
      const neckTop = this.flask.getNeckTopPoint();
      if (this.flaskReagent && this.flaskReagent !== this.selectedReagent && this.flaskStockMl > 0) {
        this.showToast("RINSE FLASK BEFORE SWITCHING REAGENTS!", "#b91c1c");
        labAudio.play("batch_fail", 0.45);
        return;
      }
      const totalAfter = this.flaskStockMl + this.flaskWaterMl + drawMl;
      if (totalAfter > this.currentOrder.targetVolumeMl * 1.18) {
        this.showToast("FLASK FULL \u2014 RINSE TO START FRESH", "#b45309");
        labAudio.play("batch_fail", 0.45);
        return;
      }
      this.pipetteBusy = true;
      this.setPouringWater(false);
      labAudio.play("pipette_draw", 0.65);
      const startX = bottleSlot ? bottleSlot.baseX : this.pipetteRestPos.x;
      const dipY = bottleSlot ? bottleSlot.baseY - (this.compact ? 86 : 134) : this.pipetteRestPos.y;
      const hoverNeckY = neckTop.y - (this.compact ? 58 : 78);
      this.tweens.killTweensOf(this.pipetteSprite);
      this.tweens.chain({
        targets: this.pipetteSprite,
        tweens: [
          {
            x: startX,
            y: dipY,
            duration: 160,
            ease: "Sine.easeInOut"
          },
          {
            x: neckTop.x,
            y: hoverNeckY,
            duration: 240,
            ease: "Cubic.easeInOut",
            onComplete: () => {
              labAudio.play("pipette_dispense", 0.7);
              this.flask.setStream(true, spec.hexColor, neckTop.x, neckTop.y - 16);
              this.flaskReagent = this.selectedReagent;
              this.flaskStockMolarity = this.currentOrder.bottleMolarities[this.selectedReagent];
              this.flaskStockMl = Math.round((this.flaskStockMl + drawMl) * 10) / 10;
              this.syncFlaskVisuals();
              this.flask.disturbSurface(3.6);
              this.syncWindowState();
            }
          },
          {
            y: hoverNeckY + 8,
            duration: 340,
            ease: "Sine.easeInOut",
            onComplete: () => {
              this.flask.setStream(false, spec.hexColor);
            }
          },
          {
            x: startX,
            y: dipY - 26,
            duration: 220,
            ease: "Cubic.easeOut",
            onComplete: () => {
              this.pipetteBusy = false;
              this.syncWindowState();
            }
          }
        ]
      });
    }
    setPouringWater(active) {
      if (this.pouringWater === active) return;
      this.pouringWater = active;
      if (active) {
        labAudio.startWaterPour();
        const neckTop = this.flask.getNeckTopPoint();
        this.flask.setStream(true, 8246268, neckTop.x + 2, neckTop.y - 24);
      } else {
        labAudio.stopWaterPour();
        this.flask.setStream(false, 8246268);
      }
    }
    addFineWaterDrop() {
      if (this.verdictOpen || this.pipetteBusy) return;
      const total = this.flaskStockMl + this.flaskWaterMl;
      if (total >= this.currentOrder.targetVolumeMl * 1.16) {
        this.showToast("FLASK AT MAX CAPACITY!", "#dc2626");
        return;
      }
      labAudio.play("pipette_click", 0.45, 1.25);
      this.flaskWaterMl = Math.round((this.flaskWaterMl + 0.5) * 10) / 10;
      this.flask.disturbSurface(1.8);
      this.syncFlaskVisuals();
      this.syncWindowState();
    }
    rinseFlask(fromSpill) {
      if (this.verdictOpen) return;
      this.setPouringWater(false);
      const wasted = this.flaskStockMl;
      if (wasted > 0) {
        this.reagentWastedMl += wasted;
        this.efficiencyPct = Math.max(10, this.efficiencyPct - (fromSpill ? 14 : Math.min(12, wasted * 0.3)));
      }
      this.flaskReagent = null;
      this.flaskStockMl = 0;
      this.flaskWaterMl = 0;
      this.fizzActive = false;
      this.pressure = 0;
      this.flask.reset();
      this.syncFlaskVisuals();
      this.updateOrderUI();
      if (!fromSpill) {
        labAudio.play("valve_hiss", 0.45, 1.15);
        this.showToast(
          wasted > 0 ? `RINSED FLASK (-${wasted.toFixed(1)} mL STOCK WASTED)` : "FLASK RINSED",
          wasted > 0 ? "#b45309" : "#0f4c5c"
        );
      }
      this.syncWindowState();
    }
    getCurrentMolarity() {
      const totalMl = this.flaskStockMl + this.flaskWaterMl;
      if (totalMl <= 0.01 || this.flaskStockMl <= 0.01) return 0;
      return this.flaskStockMolarity * this.flaskStockMl / totalMl;
    }
    syncFlaskVisuals() {
      const totalMl = this.flaskStockMl + this.flaskWaterMl;
      this.flask.setState({
        currentVolumeMl: totalMl,
        targetVolumeMl: this.currentOrder.targetVolumeMl,
        stockMl: this.flaskStockMl,
        stockMolarity: this.flaskStockMolarity,
        reagent: this.flaskReagent,
        fizzIntensity: this.fizzActive ? import_phaser4.default.Math.Clamp(this.pressure / 100, 0.25, 1) : 0
      });
    }
    submitBatch() {
      if (this.verdictOpen || this.pipetteBusy) return;
      if (this.powerOut) {
        labAudio.play("batch_fail", 0.55);
        this.showToast("SPECTROPHOTOMETER OFFLINE \u2014 FLIP BACKUP GEN [G]!", "#b45309");
        return;
      }
      const totalMl = this.flaskStockMl + this.flaskWaterMl;
      if (totalMl < 1) {
        labAudio.play("batch_fail", 0.5);
        this.showToast("FLASK IS EMPTY \u2014 ADD STOCK & DISTILLED H\u2082O!", "#b45309");
        return;
      }
      this.setPouringWater(false);
      const o = this.currentOrder;
      const measuredM = this.getCurrentMolarity();
      const volErrPct = (totalMl - o.targetVolumeMl) / o.targetVolumeMl;
      const molErrPct = (measuredM - o.targetMolarity) / o.targetMolarity;
      const absMolErr = Math.abs(molErrPct);
      const absVolErr = Math.abs(volErrPct);
      let verdict = "EXACT_MATCH";
      let passed = false;
      let label = "EXACT MATCH";
      let detail = "";
      if (this.flaskReagent !== o.reagent) {
        verdict = "WRONG_REAGENT";
        label = "WRONG REAGENT";
        detail = `Order required ${REAGENTS[o.reagent].name}, but flask contains ${this.flaskReagent ? REAGENTS[this.flaskReagent].name : "plain water"}.`;
      } else if (absVolErr > 0.04) {
        if (volErrPct < -0.04) {
          verdict = "VOLUME_SHORT";
          label = "UNDER-FILLED FLASK";
          detail = `Fill to the ${o.targetVolumeMl} mL meniscus mark with distilled H\u2082O (currently ${totalMl.toFixed(1)} mL).`;
        } else {
          verdict = "VOLUME_OVERFILL";
          label = "OVER-FILLED / OVER-DILUTED";
          detail = `Liquid exceeded the ${o.targetVolumeMl} mL calibration line (${totalMl.toFixed(1)} mL).`;
        }
      } else if (absMolErr > o.tolerancePct) {
        if (molErrPct < 0) {
          verdict = "OVER_DILUTED";
          label = "OVER-DILUTED";
          detail = `Measured ${measuredM.toFixed(3)} M is below target ${o.targetMolarity.toFixed(2)} M.`;
        } else {
          verdict = "TOXIC_CONCENTRATED";
          label = "TOXIC / OVER-CONCENTRATED";
          detail = `Measured ${measuredM.toFixed(3)} M exceeds safe clinical limit for ${o.targetMolarity.toFixed(2)} M!`;
        }
      } else {
        verdict = "EXACT_MATCH";
        passed = true;
        label = "EXACT MATCH";
        detail = `Spectrophotometer confirms ${measuredM.toFixed(3)} M at ${totalMl.toFixed(1)} mL \u2014 approved for clinical dispatch!`;
      }
      const accuracyPct = passed ? Math.max(85, Math.min(100, (1 - (absMolErr * 0.7 + absVolErr * 0.3)) * 100)) : Math.max(0, (1 - Math.min(1, absMolErr + absVolErr)) * 100);
      let pointsAwarded = 0;
      let mentalMathBonus = 0;
      if (passed) {
        this.streak += 1;
        this.exactMatches += 1;
        const basePts = Math.round(150 + accuracyPct * 1.5);
        const streakBonus = Math.min(150, (this.streak - 1) * 35);
        mentalMathBonus = this.usedCalcThisOrder ? 0 : 50;
        pointsAwarded = basePts + streakBonus + mentalMathBonus;
        this.score += pointsAwarded;
        labAudio.play("spectro_chime", 0.75);
      } else {
        this.streak = 0;
        this.reagentWastedMl += this.flaskStockMl;
        this.efficiencyPct = Math.max(10, this.efficiencyPct - 10);
        labAudio.play("batch_fail", 0.7);
      }
      this.ordersEvaluated += 1;
      this.accuracySum += accuracyPct;
      this.lastEval = {
        verdict,
        passed,
        label,
        detail,
        measuredMolarity: measuredM,
        targetMolarity: o.targetMolarity,
        measuredVolumeMl: totalMl,
        targetVolumeMl: o.targetVolumeMl,
        accuracyPct,
        pointsAwarded,
        mentalMathBonus
      };
      this.updateOrderUI();
      this.showVerdictModal(this.lastEval);
      this.syncWindowState();
    }
    showVerdictModal(ev) {
      this.verdictOpen = true;
      this.toggleCalc(false);
      this.verdictContainer.setVisible(true);
      const o = this.currentOrder;
      const cardW = Math.min(this.viewW - 32, 500);
      const cardH = 290;
      const borderCol = ev.passed ? 366185 : ev.verdict === "TOXIC_CONCENTRATED" ? 14427686 : 14251782;
      this.verdictBg.clear();
      this.verdictBg.fillStyle(728874, 0.45);
      this.verdictBg.fillRect(-this.viewW / 2, -this.viewH / 2, this.viewW, this.viewH);
      this.verdictBg.fillStyle(16777215, 0.98);
      this.verdictBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
      this.verdictBg.lineStyle(3.5, borderCol, 1);
      this.verdictBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
      this.verdictTitle.setText(ev.label);
      this.verdictTitle.setColor(
        ev.passed ? "#047857" : ev.verdict === "TOXIC_CONCENTRATED" ? "#dc2626" : "#b45309"
      );
      const bonusStr = ev.passed ? `
+${ev.pointsAwarded} PTS  (Accuracy: ${ev.accuracyPct.toFixed(1)}%${ev.mentalMathBonus > 0 ? " \u2022 +50 Mental Math!" : ""})` : "";
      this.verdictDetail.setText(ev.detail + bonusStr);
      this.verdictMath.setText(
        `M\u2081V\u2081 = M\u2082V\u2082  \u21D2  V\u2081 = (${o.targetMolarity.toFixed(2)} \xD7 ${o.targetVolumeMl}) / ${o.stockMolarity.toFixed(1)} = ${o.requiredStockMl.toFixed(1)} mL
YOUR MIX: ${this.flaskStockMl.toFixed(1)} mL Stock + ${this.flaskWaterMl.toFixed(1)} mL H\u2082O = ${ev.measuredVolumeMl.toFixed(1)} mL`
      );
      if (ev.passed) {
        const isLast = this.mode === "shift" && this.orderIndex >= this.ordersTotal;
        this.verdictPrimaryBtn.setLabel(isLast ? "SHIFT REPORT" : "NEXT ORDER");
        this.verdictPrimaryBtn.container.setPosition(0, 102);
        this.verdictSecondaryBtn.container.setVisible(false);
      } else {
        this.verdictPrimaryBtn.setLabel("SKIP ORDER");
        this.verdictPrimaryBtn.container.setPosition(92, 102);
        this.verdictSecondaryBtn.setLabel("RETRY BATCH");
        this.verdictSecondaryBtn.container.setPosition(-92, 102);
        this.verdictSecondaryBtn.container.setVisible(true);
      }
    }
    onVerdictContinue() {
      labAudio.play("ui_click", 0.55);
      this.verdictOpen = false;
      this.verdictContainer.setVisible(false);
      if (this.mode === "shift" && this.orderIndex >= this.ordersTotal) {
        this.finishShift();
        return;
      }
      this.loadOrder(this.orderIndex + 1);
    }
    onVerdictRetry() {
      labAudio.play("ui_click", 0.55);
      this.verdictOpen = false;
      this.verdictContainer.setVisible(false);
      this.rinseFlask(false);
    }
    activateFizz() {
      if (this.fizzActive || this.verdictOpen) return;
      this.fizzActive = true;
      this.pressure = Math.max(this.pressure, 18);
      labAudio.play("fizz_bubble", 0.7);
      this.showToast("\u26A0 VOLATILE FIZZ \u2014 TAP VENT VALVE [V]!", "#c2410c");
      this.syncFlaskVisuals();
      this.syncWindowState();
    }
    onVentValveClick() {
      if (this.verdictOpen) return;
      labAudio.play("valve_hiss", 0.65);
      this.tweens.add({
        targets: this.valveSprite,
        angle: this.valveSprite.angle + 120,
        duration: 240,
        ease: "Cubic.easeOut"
      });
      for (let i = 0; i < 8; i++) {
        this.steamPuffs.push({
          x: this.valveSprite.x + (Math.random() - 0.5) * 16,
          y: this.valveSprite.y - 20,
          vx: (Math.random() - 0.5) * 70,
          vy: -55 - Math.random() * 65,
          r: 6 + Math.random() * 7,
          life: 0.65
        });
      }
      if (this.fizzActive || this.pressure > 0) {
        this.pressure = Math.max(0, this.pressure - 38);
        if (this.pressure <= 4) {
          this.pressure = 0;
          this.fizzActive = false;
          this.fizzTimer = 0;
          this.nextFizzDelay = 9 + Math.random() * 5;
          this.score += 25;
          this.updateOrderUI();
          this.showToast("\u2713 PRESSURE VENTED (+25 PTS)", "#047857");
        }
        this.syncFlaskVisuals();
        this.syncWindowState();
      }
    }
    activatePowerSurge() {
      if (this.powerOut || this.verdictOpen) return;
      this.powerOut = true;
      this.surgeFlickerTimer = 0.55;
      this.surgeOverlay.setVisible(true).setAlpha(0.56);
      this.surgeBanner.setVisible(true);
      labAudio.play("power_surge", 0.75);
      this.syncWindowState();
    }
    onGeneratorClick() {
      if (this.verdictOpen) return;
      labAudio.play("generator_clunk", 0.75);
      this.tweens.add({
        targets: this.genSprite,
        scaleX: this.genSprite.scaleX * 1.12,
        scaleY: this.genSprite.scaleY * 0.9,
        duration: 90,
        yoyo: true
      });
      if (this.powerOut) {
        this.powerOut = false;
        this.surgeTimer = 0;
        this.nextSurgeDelay = 12 + Math.random() * 6;
        this.surgeOverlay.setVisible(false);
        this.surgeBanner.setVisible(false);
        this.score += 25;
        this.updateOrderUI();
        this.showToast("\u26A1 BACKUP POWER RESTORED (+25 PTS)", "#047857");
        this.syncWindowState();
      }
    }
    showToast(msg, bgHex) {
      this.toastText.setText(msg);
      this.toastText.setBackgroundColor(bgHex);
      this.toastText.setVisible(true);
      this.toastText.setAlpha(1);
      this.toastTimer = 2.4;
    }
    finishShift() {
      labAudio.stopWaterPour();
      const avgAcc = this.ordersEvaluated > 0 ? this.accuracySum / this.ordersEvaluated : 0;
      const prev = getCachedSave();
      const bestScore = this.mode === "shift" ? Math.max(prev.bestShiftScore, this.score) : Math.max(prev.bestEndlessScore, this.score);
      void persistSaveData({
        bestShiftScore: this.mode === "shift" ? bestScore : prev.bestShiftScore,
        bestEndlessScore: this.mode === "endless" ? bestScore : prev.bestEndlessScore,
        totalBatchesPrepared: prev.totalBatchesPrepared + this.exactMatches
      });
      let grade = "C";
      if (this.exactMatches >= (this.mode === "shift" ? 6 : 5) && this.efficiencyPct >= 85 && avgAcc >= 95) {
        grade = "S";
      } else if (this.exactMatches >= 4 && this.efficiencyPct >= 70) {
        grade = "A";
      } else if (this.exactMatches >= 2) {
        grade = "B";
      }
      const summary = {
        mode: this.mode,
        score: this.score,
        ordersCompleted: Math.max(1, this.ordersEvaluated),
        ordersTotal: this.mode === "shift" ? this.ordersTotal : this.ordersEvaluated,
        exactMatches: this.exactMatches,
        avgAccuracyPct: avgAcc,
        efficiencyPct: this.efficiencyPct,
        reagentWastedMl: this.reagentWastedMl,
        bestScore,
        grade
      };
      this.scene.start("ShiftSummaryScene", summary);
    }
    layoutScene(w, h) {
      this.viewW = w;
      this.viewH = h;
      this.compact = h < 460 || w < 860;
      const c = this.compact;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const hudH = c ? 42 : 48;
      this.hudBarGfx.clear();
      this.hudBarGfx.fillStyle(16777215, 0.92);
      this.hudBarGfx.fillRect(0, 0, w, hudH);
      this.hudBarGfx.lineStyle(2, 1013358, 0.35);
      this.hudBarGfx.lineBetween(0, hudH, w, hudH);
      const hudY = hudH / 2;
      const safeLeft = c ? 56 : 18;
      this.hudOrderText.setFontSize(c ? "13px" : "16px").setPosition(safeLeft, hudY);
      this.hudScoreText.setFontSize(c ? "13px" : "15px").setPosition(safeLeft + (c ? 96 : 138), hudY);
      this.hudEffText.setFontSize(c ? "12px" : "14px").setPosition(safeLeft + (c ? 198 : 284), hudY);
      this.hudStreakText.setFontSize(c ? "12px" : "14px").setVisible(!c || w > 720).setPosition(safeLeft + (c ? 336 : 458), hudY);
      let rightCursor = w - 14;
      this.muteBtn.resize(c ? 68 : 78, c ? 28 : 32);
      this.muteBtn.container.setPosition(rightCursor - (c ? 34 : 39), hudY);
      rightCursor -= c ? 76 : 88;
      this.calcToggleBtn.resize(c ? 96 : 112, c ? 28 : 32);
      this.calcToggleBtn.container.setPosition(rightCursor - (c ? 48 : 56), hudY);
      rightCursor -= c ? 104 : 122;
      if (this.mode === "endless") {
        this.endShiftBtn.resize(c ? 68 : 82, c ? 28 : 32);
        this.endShiftBtn.container.setPosition(rightCursor - (c ? 34 : 41), hudY);
      }
      const leftPad = 14;
      const clipW = c ? Math.min(242, w * 0.3) : Math.min(286, w * 0.24);
      const clipH = c ? 142 : 176;
      const clipX = leftPad;
      const clipY = hudH + (c ? 6 : 14);
      this.clipGfx.clear();
      this.clipGfx.fillStyle(16777215, 0.94);
      this.clipGfx.fillRoundedRect(clipX, clipY, clipW, clipH, 12);
      this.clipGfx.lineStyle(2, 1013358, 0.75);
      this.clipGfx.strokeRoundedRect(clipX, clipY, clipW, clipH, 12);
      this.clipGfx.fillStyle(1002588, 1);
      this.clipGfx.fillRoundedRect(clipX, clipY, clipW, c ? 22 : 30, { tl: 12, tr: 12, bl: 0, br: 0 });
      this.clipHeader.setFontSize(c ? "11px" : "13px").setPosition(clipX + 10, clipY + (c ? 11 : 15));
      this.clipReagentBadge.setFontSize(c ? "11px" : "13px").setPosition(clipX + 10, clipY + (c ? 36 : 48));
      this.clipSpecs.setFontSize(c ? "11px" : "13px").setLineSpacing(c ? 2 : 5).setPosition(clipX + 10, clipY + (c ? 52 : 68));
      this.clipHazardNote.setFontSize(c ? "10px" : "11px").setPosition(clipX + 10, clipY + clipH - (c ? 11 : 16));
      const benchY = h - (c ? 62 : 76);
      const bottleScale = c ? Math.min(0.36, h / 1150) : Math.min(0.56, h / 1280);
      const bottleSpacing = c ? Math.min(72, w * 0.085) : Math.min(96, w * 0.082);
      const firstBottleX = leftPad + bottleSpacing * 0.62;
      this.bottles.forEach((b, idx) => {
        b.baseX = firstBottleX + idx * bottleSpacing;
        b.baseY = benchY;
        b.sprite.setPosition(b.baseX, b.baseY).setScale(bottleScale);
        const tagW = c ? 54 : 66;
        const tagH = c ? 20 : 24;
        const tagY = b.baseY - (c ? 42 : 64);
        b.tagBg.clear();
        b.tagBg.fillStyle(16777215, 0.94);
        b.tagBg.fillRoundedRect(b.baseX - tagW / 2, tagY - tagH / 2, tagW, tagH, 6);
        b.tagBg.lineStyle(1.5, REAGENTS[b.id].hexColor, 0.9);
        b.tagBg.strokeRoundedRect(b.baseX - tagW / 2, tagY - tagH / 2, tagW, tagH, 6);
        b.tagText.setFontSize(c ? "11px" : "13px").setPosition(b.baseX, tagY);
        b.nameText.setFontSize(c ? "10px" : "11px").setPosition(b.baseX, b.baseY + 11);
      });
      this.redrawBottleHighlights();
      const flaskX = w * (c ? 0.51 : 0.49);
      const flaskBottomY = benchY + (c ? 4 : 6);
      const flaskScale = c ? Math.min(0.56, (h - 140) / 470) : Math.min(0.86, (h - 190) / 500);
      this.flask.setLayout(flaskX, flaskBottomY, flaskScale);
      const waterX = flaskX - (c ? 98 : 146);
      const waterScale = c ? bottleScale * 0.98 : bottleScale * 1.02;
      this.waterSprite.setPosition(waterX, benchY).setScale(waterScale);
      this.waterLabel.setFontSize(c ? "10px" : "11px").setPosition(waterX, benchY - (c ? 36 : 56));
      const selSlot = this.bottles.find((b) => b.id === this.selectedReagent) ?? this.bottles[0];
      this.pipetteRestPos = {
        x: selSlot.baseX,
        y: selSlot.baseY - (c ? 112 : 168)
      };
      if (!this.pipetteBusy) {
        this.tweens.killTweensOf(this.pipetteSprite);
        this.pipetteSprite.setPosition(this.pipetteRestPos.x, this.pipetteRestPos.y).setScale(c ? 0.34 : 0.5);
      }
      const dockY = h - (c ? 26 : 32);
      const panelW = Math.min(w - 28, c ? 800 : 940);
      const panelH = c ? 48 : 56;
      const panelX = w / 2 - panelW / 2;
      const panelTop = h - panelH - 4;
      this.pipettePanelGfx.clear();
      this.pipettePanelGfx.fillStyle(16777215, 0.94);
      this.pipettePanelGfx.fillRoundedRect(panelX, panelTop, panelW, panelH, 12);
      this.pipettePanelGfx.lineStyle(2, 1013358, 0.55);
      this.pipettePanelGfx.strokeRoundedRect(panelX, panelTop, panelW, panelH, 12);
      this.pipetteReadout.setFontSize(c ? "11px" : "13px").setBackgroundColor("#eefcf9").setPadding(8, 3, 8, 3).setPosition(clipX + clipW / 2, clipY + clipH + (c ? 14 : 20));
      const stepW = c ? 38 : 44;
      const stepH = c ? 32 : 36;
      const stepGap = 4;
      let cursorX = panelX + 12 + stepW / 2;
      this.stepBtns.forEach((btn) => {
        btn.resize(stepW, stepH);
        btn.container.setPosition(cursorX, dockY);
        cursorX += stepW + stepGap;
      });
      const dispW = c ? 132 : 164;
      const actH = c ? 36 : 42;
      cursorX += (dispW - stepW) / 2 + 6;
      this.dispenseBtn.resize(dispW, actH);
      this.dispenseBtn.container.setPosition(cursorX, dockY);
      cursorX += dispW / 2 + 10;
      const pourW = c ? 124 : 150;
      this.pourBtn.resize(pourW, actH);
      this.pourBtn.container.setPosition(cursorX + pourW / 2, dockY);
      cursorX += pourW + 8;
      const dropW = c ? 92 : 108;
      this.dropBtn.resize(dropW, actH);
      this.dropBtn.container.setPosition(cursorX + dropW / 2, dockY);
      cursorX += dropW + 8;
      const rinseW = c ? 68 : 84;
      this.rinseBtn.resize(rinseW, actH);
      this.rinseBtn.container.setPosition(Math.min(panelX + panelW - rinseW / 2 - 10, cursorX + rinseW / 2), dockY);
      const rightColW = c ? Math.min(250, w * 0.31) : Math.min(310, w * 0.26);
      const rightX = w - rightColW - 14;
      const hazY = hudH + (c ? 6 : 14);
      const hazH = c ? 92 : 120;
      this.hazardRect = { x: rightX, y: hazY, w: rightColW, h: hazH };
      const valveX = rightX + rightColW * 0.28;
      const genX = rightX + rightColW * 0.74;
      const hazSpriteY = hazY + hazH * 0.33;
      this.valveSprite.setPosition(valveX, hazSpriteY).setScale(c ? 0.19 : 0.27);
      this.valveLabel.setFontSize(c ? "10px" : "11px").setPosition(valveX, hazY + hazH - 34);
      this.pressureLabel.setFontSize(c ? "10px" : "11px").setPosition(valveX, hazY + hazH - 21);
      this.genSprite.setPosition(genX, hazSpriteY).setScale(c ? 0.19 : 0.27);
      this.genLabel.setFontSize(c ? "10px" : "11px").setPosition(genX, hazY + hazH - 22);
      const specY = hazY + hazH + (c ? 6 : 14);
      const specH = c ? 118 : 164;
      this.spectroRect = { x: rightX, y: specY, w: rightColW, h: specH };
      this.spectroTitle.setFontSize(c ? "11px" : "13px").setPosition(rightX + 12, specY + (c ? 14 : 18));
      this.spectroMolarityText.setFontSize(c ? "14px" : "17px").setPosition(rightX + 12, specY + (c ? 35 : 46));
      this.spectroVolumeText.setFontSize(c ? "11px" : "12px").setPosition(rightX + 12, specY + (c ? 54 : 70));
      this.spectroStatusText.setFontSize(c ? "11px" : "12px").setPosition(rightX + 12, specY + specH - (c ? 14 : 18));
      this.spectroSprite.setPosition(rightX + rightColW * 0.5, benchY + (c ? 12 : 16)).setScale(c ? 0.34 : 0.52).setVisible(!c || h > 400);
      const submitY = specY + specH + (c ? 23 : 32);
      this.submitBtn.resize(rightColW, c ? 36 : 46);
      this.submitBtn.container.setPosition(rightX + rightColW / 2, submitY);
      this.surgeOverlay.setPosition(w / 2, h / 2).setSize(w, h);
      this.surgeBanner.setFontSize(c ? "13px" : "15px").setPosition(w / 2, hudH + 22);
      this.toastText.setFontSize(c ? "12px" : "14px").setPosition(w / 2, hudH + (c ? 50 : 58));
      this.verdictContainer.setPosition(w / 2, h / 2);
      this.calcContainer.setPosition(w - 134, hudH + 160);
    }
    stepSimulation(dt) {
      if (this.verdictOpen) return;
      this.orderElapsedSec += dt;
      const spaceHeld = Boolean(this.spaceKey?.isDown);
      const activePour = (this.pouringWater || spaceHeld) && !this.pipetteBusy;
      if (spaceHeld && !this.pouringWater && !this.pipetteBusy) {
        this.setPouringWater(true);
      } else if (!spaceHeld && this.pouringWater && !this.input.activePointer.isDown) {
        this.setPouringWater(false);
      }
      if (activePour) {
        const total = this.flaskStockMl + this.flaskWaterMl;
        const targetV = this.currentOrder.targetVolumeMl;
        const nearNeck = total >= targetV * 0.78;
        const rateMlPerSec = nearNeck ? targetV * 0.14 : targetV * 0.42;
        const maxCap = targetV * 1.16;
        if (total < maxCap) {
          this.flaskWaterMl = Math.min(maxCap - this.flaskStockMl, this.flaskWaterMl + rateMlPerSec * dt);
          this.syncFlaskVisuals();
        } else {
          this.setPouringWater(false);
        }
      }
      if (this.currentOrder.volatileFizz && this.flaskStockMl > 0) {
        if (!this.fizzActive) {
          this.fizzTimer += dt;
          if (this.fizzTimer >= this.nextFizzDelay) {
            this.activateFizz();
          }
        } else {
          this.pressure = Math.min(100, this.pressure + 12.5 * dt);
          this.fizzSoundCooldown -= dt;
          if (this.fizzSoundCooldown <= 0) {
            this.fizzSoundCooldown = 1.6;
            labAudio.play("fizz_bubble", 0.45);
          }
          this.syncFlaskVisuals();
          if (this.pressure >= 100) {
            labAudio.play("batch_fail", 0.75);
            this.cameras.main.shake(220, 8e-3);
            this.showToast("VOLATILE SPILL! FLASK OVERFLOWED \u2014 VENT IN TIME!", "#dc2626");
            this.rinseFlask(true);
          }
        }
      }
      if (this.currentOrder.powerSurgeEnabled && !this.powerOut) {
        this.surgeTimer += dt;
        if (this.surgeTimer >= this.nextSurgeDelay) {
          this.activatePowerSurge();
        }
      }
      if (this.powerOut) {
        if (this.surgeFlickerTimer > 0) {
          this.surgeFlickerTimer -= dt;
          this.surgeOverlay.setAlpha(Math.random() > 0.4 ? 0.62 : 0.25);
        } else {
          this.surgeOverlay.setAlpha(0.58 + Math.sin(this.orderElapsedSec * 5) * 0.05);
        }
      }
      this.steamGfx.clear();
      for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
        const p = this.steamPuffs[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += 16 * dt;
        if (p.life <= 0) {
          this.steamPuffs.splice(i, 1);
        } else {
          this.steamGfx.fillStyle(16777215, Math.min(0.85, p.life * 1.4));
          this.steamGfx.fillCircle(p.x, p.y, p.r);
        }
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0.4) {
          this.toastText.setAlpha(Math.max(0, this.toastTimer / 0.4));
        }
        if (this.toastTimer <= 0) {
          this.toastText.setVisible(false);
        }
      }
      this.flask.update(dt);
      this.renderSpectrophotometerPanel();
      this.renderHazardStation();
      this.syncWindowState();
    }
    renderSpectrophotometerPanel() {
      const r = this.spectroRect;
      this.spectroGfx.clear();
      this.spectroGfx.fillStyle(988970, 0.94);
      this.spectroGfx.fillRoundedRect(r.x, r.y, r.w, r.h, 12);
      this.spectroGfx.lineStyle(2.5, this.powerOut ? 14251782 : 440020, 0.9);
      this.spectroGfx.strokeRoundedRect(r.x, r.y, r.w, r.h, 12);
      if (this.powerOut) {
        this.spectroTitle.setText("SPECTROPHOTOMETER \u2022 OFFLINE").setColor("#fbbf24");
        this.spectroMolarityText.setText("NO POWER").setColor("#f59e0b");
        this.spectroVolumeText.setText("ACTIVATE BACKUP GEN [G]").setColor("#fde68a");
        this.spectroStatusText.setText("TELEMETRY SUSPENDED").setColor("#f87171");
        return;
      }
      const o = this.currentOrder;
      const totalMl = this.flaskStockMl + this.flaskWaterMl;
      const currM = this.getCurrentMolarity();
      const spec = this.flaskReagent ? REAGENTS[this.flaskReagent] : REAGENTS[o.reagent];
      this.spectroTitle.setText(`SPECTROPHOTOMETER (${spec.wavelengthNm} nm)`).setColor("#67e8f9");
      this.spectroMolarityText.setText(`M: ${currM.toFixed(3)} M`).setColor("#f8fafc");
      this.spectroVolumeText.setText(`VOL: ${totalMl.toFixed(1)} / ${o.targetVolumeMl} mL`).setColor("#cbd5e1");
      const barX = r.x + 12;
      const barY = r.y + r.h - (this.compact ? 48 : 64);
      const barW = r.w - 24;
      const barH = this.compact ? 16 : 20;
      this.spectroGfx.fillStyle(1976635, 1);
      this.spectroGfx.fillRoundedRect(barX, barY, barW, barH, 6);
      const maxDisplayM = o.targetMolarity / 0.65;
      const currFrac = import_phaser4.default.Math.Clamp(currM / maxDisplayM, 0, 1);
      const targetX = barX + barW * 0.65;
      if (currFrac > 5e-3) {
        this.spectroGfx.fillStyle(spec.hexColor, 0.92);
        this.spectroGfx.fillRoundedRect(barX, barY, Math.max(6, barW * currFrac), barH, 6);
      }
      const tolHalfW = barW * 0.65 * o.tolerancePct;
      this.spectroGfx.fillStyle(1096065, 0.25);
      this.spectroGfx.fillRect(targetX - tolHalfW, barY - 2, tolHalfW * 2, barH + 4);
      this.spectroGfx.lineStyle(2.5, 3462041, 1);
      this.spectroGfx.lineBetween(targetX, barY - 4, targetX, barY + barH + 4);
      if (totalMl < 1) {
        this.spectroStatusText.setText("READY \u2014 DISPENSE STOCK V\u2081").setColor("#94a3b8");
      } else if (this.flaskReagent !== o.reagent) {
        this.spectroStatusText.setText("\u26A0 WRONG REAGENT DETECTED").setColor("#f87171");
      } else {
        const molErr = (currM - o.targetMolarity) / o.targetMolarity;
        const volErr = (totalMl - o.targetVolumeMl) / o.targetVolumeMl;
        if (Math.abs(molErr) <= o.tolerancePct && Math.abs(volErr) <= 0.04) {
          this.spectroStatusText.setText("\u2713 IN SPEC \u2014 READY TO SUBMIT").setColor("#34d399");
        } else if (totalMl < o.targetVolumeMl * 0.96) {
          this.spectroStatusText.setText("ADD DISTILLED H\u2082O TO MARK").setColor("#38bdf8");
        } else if (molErr > o.tolerancePct) {
          this.spectroStatusText.setText("\u26A0 HIGH CONCENTRATION (TOXIC)").setColor("#f87171");
        } else {
          this.spectroStatusText.setText("\u26A0 OVER-DILUTED SOLUTION").setColor("#fbbf24");
        }
      }
    }
    renderHazardStation() {
      const r = this.hazardRect;
      this.hazardGfx.clear();
      this.hazardGfx.fillStyle(16777215, 0.92);
      this.hazardGfx.fillRoundedRect(r.x, r.y, r.w, r.h, 12);
      const borderCol = this.powerOut ? 14251782 : this.fizzActive ? 14427686 : 9741240;
      this.hazardGfx.lineStyle(2, borderCol, 0.85);
      this.hazardGfx.strokeRoundedRect(r.x, r.y, r.w, r.h, 12);
      const barX = r.x + 12;
      const barW = r.w * 0.44;
      const barH = 7;
      const barY = r.y + r.h - 11;
      this.hazardGfx.fillStyle(14870768, 1);
      this.hazardGfx.fillRoundedRect(barX, barY, barW, barH, 3.5);
      if (this.pressure > 0.5) {
        const pCol = this.pressure > 70 ? 14427686 : this.pressure > 40 ? 16096779 : 959977;
        this.hazardGfx.fillStyle(pCol, 1);
        this.hazardGfx.fillRoundedRect(barX, barY, barW * (this.pressure / 100), barH, 3.5);
      }
      this.pressureLabel.setText(`PSI: ${Math.round(this.pressure)}%`);
      this.pressureLabel.setColor(this.pressure > 70 ? "#dc2626" : "#334155");
      if (this.fizzActive) {
        const pulse = 0.85 + Math.sin(this.orderElapsedSec * 14) * 0.15;
        this.valveSprite.setAlpha(pulse);
        this.valveLabel.setText("VENT NOW! [V]").setColor("#dc2626");
      } else {
        this.valveSprite.setAlpha(1);
        this.valveLabel.setText("VENT [V]").setColor("#475569");
      }
      if (this.powerOut) {
        this.genLabel.setText("FLIP GEN! [G]").setColor("#dc2626");
      } else {
        this.genLabel.setText("POWER OK").setColor("#047857");
      }
    }
    syncWindowState() {
      if (!window.game) return;
      const totalMl = Math.round((this.flaskStockMl + this.flaskWaterMl) * 10) / 10;
      window.game.state = {
        screen: "playing",
        mode: this.mode,
        score: this.score,
        lives: Math.max(1, Math.round(this.efficiencyPct / 20)),
        orderIndex: this.orderIndex,
        ordersTotal: this.ordersTotal,
        efficiencyPct: Math.round(this.efficiencyPct),
        selectedReagent: this.selectedReagent,
        pipetteMl: this.pipetteSetMl,
        flaskStockMl: this.flaskStockMl,
        flaskWaterMl: Math.round(this.flaskWaterMl * 10) / 10,
        flaskTotalMl: totalMl,
        targetVolumeMl: this.currentOrder?.targetVolumeMl ?? 100,
        targetMolarity: this.currentOrder?.targetMolarity ?? 0.5,
        requiredStockMl: this.currentOrder?.requiredStockMl ?? 25,
        currentMolarity: Math.round(this.getCurrentMolarity() * 1e3) / 1e3,
        pressure: Math.round(this.pressure),
        fizzActive: this.fizzActive,
        powerOut: this.powerOut,
        player: { x: Math.round(this.pipetteSprite.x), y: Math.round(this.pipetteSprite.y) }
      };
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
  };

  // src/scenes/ShiftSummaryScene.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());
  var ShiftSummaryScene = class extends import_phaser5.default.Scene {
    summary;
    bg;
    veil;
    cardGfx;
    heading;
    gradeBadge;
    statsText;
    bestText;
    retryBtn;
    endlessBtn;
    titleBtn;
    transitioning = false;
    onResizeHandler;
    constructor() {
      super("ShiftSummaryScene");
    }
    init(data) {
      this.transitioning = false;
      this.summary = {
        mode: data?.mode ?? "shift",
        score: Number.isFinite(data?.score) ? data.score : 0,
        ordersCompleted: Number.isFinite(data?.ordersCompleted) ? data.ordersCompleted : 0,
        ordersTotal: Number.isFinite(data?.ordersTotal) ? data.ordersTotal : 6,
        exactMatches: Number.isFinite(data?.exactMatches) ? data.exactMatches : 0,
        avgAccuracyPct: Number.isFinite(data?.avgAccuracyPct) ? data.avgAccuracyPct : 0,
        efficiencyPct: Number.isFinite(data?.efficiencyPct) ? data.efficiencyPct : 100,
        reagentWastedMl: Number.isFinite(data?.reagentWastedMl) ? data.reagentWastedMl : 0,
        bestScore: Number.isFinite(data?.bestScore) ? data.bestScore : 0,
        grade: data?.grade ?? "C"
      };
    }
    create() {
      labAudio.bind(this);
      labAudio.stopWaterPour();
      this.bg = this.add.image(0, 0, "lab_bench").setDepth(0);
      this.veil = this.add.rectangle(0, 0, 100, 100, 736073, 0.42).setDepth(5);
      this.cardGfx = this.add.graphics().setDepth(10);
      const titleLabel = this.summary.mode === "shift" ? "CLINICAL SHIFT COMPLETE" : "ENDLESS SHIFT REPORT";
      this.heading = this.add.text(0, 0, titleLabel, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "32px",
        fontStyle: "bold",
        color: "#0b3b49"
      }).setOrigin(0.5).setDepth(15);
      const gradeColor = this.summary.grade === "S" ? "#047857" : this.summary.grade === "A" ? "#0f766e" : this.summary.grade === "B" ? "#1d4ed8" : "#b45309";
      this.gradeBadge = this.add.text(0, 0, `GRADE ${this.summary.grade}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "28px",
        fontStyle: "bold",
        color: gradeColor,
        backgroundColor: "#e6faf6",
        padding: { x: 18, y: 6 }
      }).setOrigin(0.5).setDepth(15);
      const lines = [
        `FINAL SCORE:        ${this.summary.score} PTS`,
        `EXACT MATCHES:      ${this.summary.exactMatches} / ${this.summary.ordersCompleted}`,
        `AVG ACCURACY:       ${this.summary.avgAccuracyPct.toFixed(1)}%`,
        `REAGENT EFFICIENCY: ${Math.round(this.summary.efficiencyPct)}%  (Wasted: ${this.summary.reagentWastedMl.toFixed(1)} mL)`
      ];
      this.statsText = this.add.text(0, 0, lines.join("\n"), {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#1e3a4c",
        lineSpacing: 8
      }).setOrigin(0.5).setDepth(15);
      this.bestText = this.add.text(0, 0, `PERSONAL BEST: ${this.summary.bestScore} PTS`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#0f766e"
      }).setOrigin(0.5).setDepth(15);
      this.retryBtn = createLabButton(this, 0, 0, {
        width: 170,
        height: 48,
        label: "NEW SHIFT",
        bgColor: 1013358,
        hoverColor: 1357990,
        borderColor: 676685,
        fontSize: 16,
        onClick: () => this.go("LabScene", { mode: "shift" })
      });
      this.retryBtn.container.setDepth(20);
      this.endlessBtn = createLabButton(this, 0, 0, {
        width: 170,
        height: 48,
        label: "ENDLESS LAB",
        bgColor: 1993727,
        hoverColor: 3900150,
        borderColor: 1395640,
        fontSize: 16,
        onClick: () => this.go("LabScene", { mode: "endless" })
      });
      this.endlessBtn.container.setDepth(20);
      this.titleBtn = createLabButton(this, 0, 0, {
        width: 130,
        height: 48,
        label: "TITLE",
        bgColor: 15857145,
        hoverColor: 14870768,
        borderColor: 6583435,
        textColor: "#1e293b",
        fontSize: 16,
        onClick: () => this.go("TitleScene")
      });
      this.titleBtn.container.setDepth(20);
      if (window.game) {
        window.game.state.screen = "gameover";
        window.game.state.score = this.summary.score;
      }
      this.layoutScene(this.scale.width, this.scale.height);
      this.onResizeHandler = (size) => {
        this.layoutScene(size.width, size.height);
      };
      this.scale.on("resize", this.onResizeHandler);
      this.events.once("shutdown", () => {
        if (this.onResizeHandler) {
          this.scale.off("resize", this.onResizeHandler);
        }
      });
    }
    go(sceneKey, data) {
      if (this.transitioning) return;
      this.transitioning = true;
      labAudio.play("ui_click", 0.6);
      this.scene.start(sceneKey, data);
    }
    layoutScene(w, h) {
      const compact = h < 460 || w < 760;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.veil.setPosition(w / 2, h / 2).setSize(w, h);
      const cardW = Math.min(w - 32, compact ? 560 : 620);
      const cardH = Math.min(h - 28, compact ? 330 : 390);
      const cx = w / 2;
      const cy = h / 2;
      this.cardGfx.clear();
      this.cardGfx.fillStyle(16777215, 0.96);
      this.cardGfx.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      this.cardGfx.lineStyle(3, 1013358, 0.9);
      this.cardGfx.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      this.heading.setFontSize(compact ? "24px" : "30px").setPosition(cx, cy - cardH / 2 + (compact ? 34 : 44));
      this.gradeBadge.setFontSize(compact ? "22px" : "26px").setPosition(cx, cy - cardH / 2 + (compact ? 78 : 96));
      this.statsText.setFontSize(compact ? "13px" : "15px").setPosition(cx, cy + (compact ? 8 : 16));
      this.bestText.setFontSize(compact ? "13px" : "15px").setPosition(cx, cy + cardH / 2 - (compact ? 86 : 104));
      const btnY = cy + cardH / 2 - (compact ? 38 : 46);
      const btnW = compact ? 148 : 168;
      const btnH = compact ? 42 : 48;
      this.retryBtn.resize(btnW, btnH);
      this.endlessBtn.resize(btnW, btnH);
      this.titleBtn.resize(compact ? 110 : 130, btnH);
      this.retryBtn.container.setPosition(cx - btnW - 14, btnY);
      this.endlessBtn.container.setPosition(cx, btnY);
      this.titleBtn.container.setPosition(cx + (btnW + (compact ? 110 : 130)) / 2 + 14, btnY);
    }
  };

  // src/main.ts
  function createGame() {
    const config = {
      type: import_phaser6.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#e6f4f5",
      scale: {
        mode: import_phaser6.default.Scale.RESIZE,
        autoCenter: import_phaser6.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [BootScene, TitleScene, LabScene, ShiftSummaryScene]
    };
    const game = new import_phaser6.default.Game(config);
    game.events.once(import_phaser6.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      state: {
        screen: "title",
        mode: "shift",
        score: 0,
        lives: 5,
        orderIndex: 1,
        ordersTotal: 6,
        efficiencyPct: 100,
        selectedReagent: "cobalt",
        pipetteMl: 20,
        flaskStockMl: 0,
        flaskWaterMl: 0,
        flaskTotalMl: 0,
        targetVolumeMl: 100,
        targetMolarity: 0.5,
        requiredStockMl: 25,
        currentMolarity: 0,
        pressure: 0,
        fizzActive: false,
        powerOut: false,
        player: { x: 0, y: 0 }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        const labScene = game.scene.getScene("LabScene");
        if (labScene && labScene.scene.isActive()) {
          for (let i = 0; i < steps; i++) {
            labScene.stepSimulation(dt);
          }
        }
      },
      pause() {
        game.scene.scenes.forEach((s) => {
          if (s.scene.isActive()) s.scene.pause();
        });
      },
      resume() {
        game.scene.scenes.forEach((s) => {
          if (s.scene.isPaused()) s.scene.resume();
        });
      }
    };
    return game;
  }
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    createGame();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVFuYXRWTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9mbGFza1JlbmRlcmVyLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvdWlIZWxwZXJzLnRzIiwgIi4uL3NyYy9zY2VuZXMvTGFiU2NlbmUudHMiLCAiLi4vc3JjL29yZGVycy50cyIsICIuLi9zcmMvc2NlbmVzL1NoaWZ0U3VtbWFyeVNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBUaXRsZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVGl0bGVTY2VuZSc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IFNoaWZ0U3VtbWFyeVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU2hpZnRTdW1tYXJ5U2NlbmUnO1xuXG5mdW5jdGlvbiBjcmVhdGVHYW1lKCk6IFBoYXNlci5HYW1lIHtcbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2U2ZjRmNScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgTGFiU2NlbmUsIFNoaWZ0U3VtbWFyeVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBtb2RlOiAnc2hpZnQnLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogNSxcbiAgICAgIG9yZGVySW5kZXg6IDEsXG4gICAgICBvcmRlcnNUb3RhbDogNixcbiAgICAgIGVmZmljaWVuY3lQY3Q6IDEwMCxcbiAgICAgIHNlbGVjdGVkUmVhZ2VudDogJ2NvYmFsdCcsXG4gICAgICBwaXBldHRlTWw6IDIwLFxuICAgICAgZmxhc2tTdG9ja01sOiAwLFxuICAgICAgZmxhc2tXYXRlck1sOiAwLFxuICAgICAgZmxhc2tUb3RhbE1sOiAwLFxuICAgICAgdGFyZ2V0Vm9sdW1lTWw6IDEwMCxcbiAgICAgIHRhcmdldE1vbGFyaXR5OiAwLjUsXG4gICAgICByZXF1aXJlZFN0b2NrTWw6IDI1LFxuICAgICAgY3VycmVudE1vbGFyaXR5OiAwLFxuICAgICAgcHJlc3N1cmU6IDAsXG4gICAgICBmaXp6QWN0aXZlOiBmYWxzZSxcbiAgICAgIHBvd2VyT3V0OiBmYWxzZSxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGNvbnN0IGxhYlNjZW5lID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnTGFiU2NlbmUnKSBhcyBMYWJTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChsYWJTY2VuZSAmJiBsYWJTY2VuZS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIGxhYlNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnNjZW5lcy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICAgIGlmIChzLnNjZW5lLmlzQWN0aXZlKCkpIHMuc2NlbmUucGF1c2UoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZS5zY2VuZS5zY2VuZXMuZm9yRWFjaCgocykgPT4ge1xuICAgICAgICBpZiAocy5zY2VuZS5pc1BhdXNlZCgpKSBzLnNjZW5lLnJlc3VtZSgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgfTtcblxuICByZXR1cm4gZ2FtZTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcHJvbWlzZSByZWplY3RzXG4gICAgfVxuICB9XG4gIGNyZWF0ZUdhbWUoKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgaHlkcmF0ZVNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjZTZmNGY1Jyk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSA0MiwgJ01PTEFSSVRZIE1JWEVSIExBQicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzBmNGM1YycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHVzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiArIDM0LCAnQ2FsaWJyYXRpbmcgY2xlYW4tcm9vbSBnbGFzc3dhcmUuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzNiNmU3YycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM0MCwgd2lkdGggLSA2NCk7XG4gICAgY29uc3QgYmFySCA9IDE0O1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYXJCZy5maWxsU3R5bGUoMHhjYmU1ZTgsIDEpO1xuICAgIGJhckJnLmZpbGxSb3VuZGVkUmVjdCh3aWR0aCAvIDIgLSBiYXJXIC8gMiwgaGVpZ2h0IC8gMiAtIGJhckggLyAyLCBiYXJXLCBiYXJILCA3KTtcblxuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC5jbGVhcigpO1xuICAgICAgYmFyRmlsbC5maWxsU3R5bGUoMHgwZjc2NmUsIDEpO1xuICAgICAgYmFyRmlsbC5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgIHdpZHRoIC8gMiAtIGJhclcgLyAyLFxuICAgICAgICBoZWlnaHQgLyAyIC0gYmFySCAvIDIsXG4gICAgICAgIE1hdGgubWF4KDEwLCBiYXJXICogdmFsKSxcbiAgICAgICAgYmFySCxcbiAgICAgICAgN1xuICAgICAgKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbignY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICB0aXRsZS5kZXN0cm95KCk7XG4gICAgICBzdGF0dXMuZGVzdHJveSgpO1xuICAgICAgYmFyQmcuZGVzdHJveSgpO1xuICAgICAgYmFyRmlsbC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kICYgTGFiIEVxdWlwbWVudCBTcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfYmVuY2gnLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9iZW5jaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JvdHRsZV9jb2JhbHQnLCAnYXNzZXRzL3Nwcml0ZXMvYm90dGxlX2NvYmFsdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JvdHRsZV9lbWVyYWxkJywgJ2Fzc2V0cy9zcHJpdGVzL2JvdHRsZV9lbWVyYWxkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm90dGxlX21hZ2VudGEnLCAnYXNzZXRzL3Nwcml0ZXMvYm90dGxlX21hZ2VudGEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXRlcl9kaXNwZW5zZXInLCAnYXNzZXRzL3Nwcml0ZXMvd2F0ZXJfZGlzcGVuc2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndm9sdW1ldHJpY19mbGFzaycsICdhc3NldHMvc3ByaXRlcy92b2x1bWV0cmljX2ZsYXNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGlwZXR0ZScsICdhc3NldHMvc3ByaXRlcy9waXBldHRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BlY3Ryb3Bob3RvbWV0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvc3BlY3Ryb3Bob3RvbWV0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2ZW50X3ZhbHZlJywgJ2Fzc2V0cy9zcHJpdGVzL3ZlbnRfdmFsdmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnZW5lcmF0b3Jfc3dpdGNoJywgJ2Fzc2V0cy9zcHJpdGVzL2dlbmVyYXRvcl9zd2l0Y2gucG5nJyk7XG5cbiAgICAvLyBBdWRpbzogQkdNICYgQ2xpbmljYWwgU0ZYXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdsYWJfYmdtJywgJ2Fzc2V0cy9hdWRpby9sYWJfYmdtLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygncGlwZXR0ZV9jbGljaycsICdhc3NldHMvYXVkaW8vcGlwZXR0ZV9jbGljay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3BpcGV0dGVfZHJhdycsICdhc3NldHMvYXVkaW8vcGlwZXR0ZV9kcmF3LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygncGlwZXR0ZV9kaXNwZW5zZScsICdhc3NldHMvYXVkaW8vcGlwZXR0ZV9kaXNwZW5zZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3dhdGVyX3BvdXInLCAnYXNzZXRzL2F1ZGlvL3dhdGVyX3BvdXIud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdmaXp6X2J1YmJsZScsICdhc3NldHMvYXVkaW8vZml6el9idWJibGUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd2YWx2ZV9oaXNzJywgJ2Fzc2V0cy9hdWRpby92YWx2ZV9oaXNzLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc3BlY3Ryb19jaGltZScsICdhc3NldHMvYXVkaW8vc3BlY3Ryb19jaGltZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JhdGNoX2ZhaWwnLCAnYXNzZXRzL2F1ZGlvL2JhdGNoX2ZhaWwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdwb3dlcl9zdXJnZScsICdhc3NldHMvYXVkaW8vcG93ZXJfc3VyZ2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdnZW5lcmF0b3JfY2x1bmsnLCAnYXNzZXRzL2F1ZGlvL2dlbmVyYXRvcl9jbHVuay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3VpX2NsaWNrJywgJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgbGFiQXVkaW8uYmluZCh0aGlzKTtcbiAgICAvLyBIeWRyYXRlIHNhdmUgZGF0YSBub24tYmxvY2tpbmcgc28gVGl0bGVTY2VuZSBib290cyBpbW1lZGlhdGVseVxuICAgIHZvaWQgaHlkcmF0ZVNhdmVEYXRhKCkudGhlbigoKSA9PiB7XG4gICAgICBsYWJBdWRpby5iaW5kKHRoaXMpO1xuICAgIH0pO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ21vbGFyaXR5X21peGVyX3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2hpZnRTY29yZTogMCxcbiAgYmVzdEVuZGxlc3NTY29yZTogMCxcbiAgdG90YWxCYXRjaGVzUHJlcGFyZWQ6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmxldCBjYWNoZWRTYXZlOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbmZ1bmN0aW9uIG1lcmdlU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbiAgY29uc3QgciA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGJlc3RTaGlmdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoci5iZXN0U2hpZnRTY29yZSkgPyBNYXRoLm1heCgwLCByLmJlc3RTaGlmdFNjb3JlISkgOiAwLFxuICAgIGJlc3RFbmRsZXNzU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyLmJlc3RFbmRsZXNzU2NvcmUpID8gTWF0aC5tYXgoMCwgci5iZXN0RW5kbGVzc1Njb3JlISkgOiAwLFxuICAgIHRvdGFsQmF0Y2hlc1ByZXBhcmVkOiBOdW1iZXIuaXNGaW5pdGUoci50b3RhbEJhdGNoZXNQcmVwYXJlZClcbiAgICAgID8gTWF0aC5tYXgoMCwgci50b3RhbEJhdGNoZXNQcmVwYXJlZCEpXG4gICAgICA6IDAsXG4gICAgbXV0ZWQ6IEJvb2xlYW4oci5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmU3RvcmFnZS5nZXQ8dW5rbm93bj4oU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgICAgY2FjaGVkU2F2ZSA9IG1lcmdlU2F2ZShyZXN1bHQpO1xuICAgICAgcmV0dXJuIGNhY2hlZFNhdmU7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWwvbWVtb3J5IGZhbGxiYWNrXG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhd1N0ciA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKHJhd1N0cikge1xuICAgICAgY2FjaGVkU2F2ZSA9IG1lcmdlU2F2ZShKU09OLnBhcnNlKHJhd1N0cikpO1xuICAgICAgcmV0dXJuIGNhY2hlZFNhdmU7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGxvY2FsU3RvcmFnZSBTZWN1cml0eUVycm9yIC0+IHVzZSBpbi1tZW1vcnkgTWFwXG4gIH1cblxuICBpZiAobWVtRmFsbGJhY2suaGFzKFNUT1JBR0VfS0VZKSkge1xuICAgIGNhY2hlZFNhdmUgPSBtZXJnZVNhdmUobWVtRmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKSk7XG4gIH1cbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDYWNoZWRTYXZlKCk6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEocGF0Y2g6IFBhcnRpYWw8U2F2ZURhdGE+KTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjYWNoZWRTYXZlID0gbWVyZ2VTYXZlKHsgLi4uY2FjaGVkU2F2ZSwgLi4ucGF0Y2ggfSk7XG4gIG1lbUZhbGxiYWNrLnNldChTVE9SQUdFX0tFWSwgY2FjaGVkU2F2ZSk7XG5cbiAgdHJ5IHtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlKSB7XG4gICAgICBhd2FpdCBwZlN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjYWNoZWRTYXZlKTtcbiAgICAgIHJldHVybiBjYWNoZWRTYXZlO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHN0b3JhZ2UgYnJpZGdlIGVycm9yc1xuICB9XG5cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIEpTT04uc3RyaW5naWZ5KGNhY2hlZFNhdmUpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHNhbmRib3hlZCBsb2NhbFN0b3JhZ2UgZXJyb3JzXG4gIH1cbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBQYXJ0aWFsPFNhdmVEYXRhPik6ICgpID0+IHZvaWQge1xuICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKCFwZlN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gKCkgPT4ge307XG4gIH1cbiAgdHJ5IHtcbiAgICByZXR1cm4gcGZTdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGNhY2hlZFNhdmUgPSBtZXJnZVNhdmUoeyAuLi5jYWNoZWRTYXZlLCAuLi5nZXRTbmFwc2hvdCgpIH0pO1xuICAgICAgICByZXR1cm4geyBbU1RPUkFHRV9LRVldOiBjYWNoZWRTYXZlIH07XG4gICAgICB9LFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuICgpID0+IHt9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZ2V0Q2FjaGVkU2F2ZSwgcGVyc2lzdFNhdmVEYXRhIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3BpcGV0dGVfY2xpY2snXG4gIHwgJ3BpcGV0dGVfZHJhdydcbiAgfCAncGlwZXR0ZV9kaXNwZW5zZSdcbiAgfCAnd2F0ZXJfcG91cidcbiAgfCAnZml6el9idWJibGUnXG4gIHwgJ3ZhbHZlX2hpc3MnXG4gIHwgJ3NwZWN0cm9fY2hpbWUnXG4gIHwgJ2JhdGNoX2ZhaWwnXG4gIHwgJ3Bvd2VyX3N1cmdlJ1xuICB8ICdnZW5lcmF0b3JfY2x1bmsnXG4gIHwgJ3VpX2NsaWNrJztcblxuY2xhc3MgTGFiQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBzb3VuZE1ncjogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZE1hbmFnZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3YXRlckxvb3A6IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgcHVibGljIGJpbmQoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHRoaXMuc291bmRNZ3IgPSBzY2VuZS5zb3VuZDtcbiAgICB0aGlzLm11dGVkID0gZ2V0Q2FjaGVkU2F2ZSgpLm11dGVkO1xuICAgIHRoaXMuc291bmRNZ3IubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNvdW5kTWdyKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHdlYkF1ZGlvID0gdGhpcy5zb3VuZE1nciBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXI7XG4gICAgICBpZiAod2ViQXVkaW8uY29udGV4dCAmJiB3ZWJBdWRpby5jb250ZXh0LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB3ZWJBdWRpby5jb250ZXh0LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zb3VuZE1nci5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICBpZiAoIXRoaXMuYmdtICYmIHRoaXMuc291bmRNZ3IuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoJ2xhYl9iZ20nKSkge1xuICAgICAgdGhpcy5iZ20gPSB0aGlzLnNvdW5kTWdyLmFkZCgnbGFiX2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI0IH0pO1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNvdW5kTWdyIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc291bmRNZ3IuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXkoa2V5LCB7IHZvbHVtZSwgcmF0ZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBXZWJBdWRpbyBhdXRvcGxheSByYWNlIGJlZm9yZSBmaXJzdCB1c2VyIGdlc3R1cmVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRXYXRlclBvdXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNvdW5kTWdyIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc291bmRNZ3IuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoJ3dhdGVyX3BvdXInKSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBpZiAoIXRoaXMud2F0ZXJMb29wKSB7XG4gICAgICAgIHRoaXMud2F0ZXJMb29wID0gdGhpcy5zb3VuZE1nci5hZGQoJ3dhdGVyX3BvdXInLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiB9KTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy53YXRlckxvb3AuaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMud2F0ZXJMb29wLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdG9wV2F0ZXJQb3VyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLndhdGVyTG9vcCAmJiB0aGlzLndhdGVyTG9vcC5pc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMud2F0ZXJMb29wLnN0b3AoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgaWYgKHRoaXMuc291bmRNZ3IpIHtcbiAgICAgIHRoaXMuc291bmRNZ3IubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgfVxuICAgIGlmICh0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLnN0b3BXYXRlclBvdXIoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh7IG11dGVkOiB0aGlzLm11dGVkIH0pO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGxhYkF1ZGlvID0gbmV3IExhYkF1ZGlvTWFuYWdlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxhYkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgRmxhc2tSZW5kZXJlciB9IGZyb20gJy4uL2ZsYXNrUmVuZGVyZXInO1xuaW1wb3J0IHsgZ2V0Q2FjaGVkU2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IGNyZWF0ZUxhYkJ1dHRvbiwgTGFiQnV0dG9uIH0gZnJvbSAnLi4vdWlIZWxwZXJzJztcbmltcG9ydCB7IFJFQUdFTlRfTElTVCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZlaWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGZsYXNrITogRmxhc2tSZW5kZXJlcjtcbiAgcHJpdmF0ZSBib3R0bGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHNwZWN0cm8hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSB0aXRsZVBhbmVsITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1YnRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZvcm11bGFCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJlc3RTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgc3RhcnRCdG4hOiBMYWJCdXR0b247XG4gIHByaXZhdGUgZW5kbGVzc0J0biE6IExhYkJ1dHRvbjtcbiAgcHJpdmF0ZSBtdXRlQnRuITogTGFiQnV0dG9uO1xuXG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkZW1vVGltZXIgPSAwO1xuICBwcml2YXRlIGRlbW9SZWFnZW50SWR4ID0gMDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1RpdGxlU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRlbW9UaW1lciA9IDA7XG4gICAgdGhpcy5kZW1vUmVhZ2VudElkeCA9IDA7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGxhYkF1ZGlvLmJpbmQodGhpcyk7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xhYl9iZW5jaCcpLnNldERlcHRoKDApO1xuICAgIHRoaXMudmVpbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHhlZWY5ZmIsIDAuMjUpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gRGVjb3JhdGl2ZSBsaXZlIGxhYiBlcXVpcG1lbnQgb24gdGhlIGJlbmNoXG4gICAgdGhpcy5ib3R0bGVzID0gW1xuICAgICAgdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JvdHRsZV9jb2JhbHQnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxMiksXG4gICAgICB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYm90dGxlX2VtZXJhbGQnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxMiksXG4gICAgICB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYm90dGxlX21hZ2VudGEnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxMiksXG4gICAgXTtcbiAgICB0aGlzLnNwZWN0cm8gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3BlY3Ryb3Bob3RvbWV0ZXInKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLmZsYXNrID0gbmV3IEZsYXNrUmVuZGVyZXIodGhpcyk7XG4gICAgdGhpcy5mbGFzay5zZXRMb3VwZUVuYWJsZWQoZmFsc2UpO1xuICAgIHRoaXMuZmxhc2suc2V0U3RhdGUoe1xuICAgICAgY3VycmVudFZvbHVtZU1sOiA3OCxcbiAgICAgIHRhcmdldFZvbHVtZU1sOiAxMDAsXG4gICAgICBzdG9ja01sOiAyNSxcbiAgICAgIHN0b2NrTW9sYXJpdHk6IDIuMCxcbiAgICAgIHJlYWdlbnQ6ICdjb2JhbHQnLFxuICAgICAgZml6ekludGVuc2l0eTogMC4xOCxcbiAgICB9KTtcblxuICAgIC8vIENsZWFuIGNsaW5pY2FsIGhlYWRlciBjYXJkXG4gICAgdGhpcy50aXRsZVBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzNSk7XG5cbiAgICB0aGlzLnRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTU9MQVJJVFkgTUlYRVIgTEFCJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMGIzYjQ5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNik7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUHJlY2lzaW9uIENsaW5pY2FsIERpbHV0aW9uICYgU3BlY3Ryb3Bob3RvbWV0cnknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnIzFlNWI2YicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzYpO1xuXG4gICAgdGhpcy5mb3JtdWxhQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ01cdTIwODFWXHUyMDgxID0gTVx1MjA4MlZcdTIwODIgICBcdTIwMjIgICBWXHUyMDgxID0gKE1cdTIwODIgXHUwMEQ3IFZcdTIwODIpIC8gTVx1MjA4MScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMGY3NjZlJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2RmZjdmNCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNik7XG5cbiAgICBjb25zdCBzYXZlID0gZ2V0Q2FjaGVkU2F2ZSgpO1xuICAgIHRoaXMuYmVzdFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgc2F2ZS5iZXN0U2hpZnRTY29yZSA+IDBcbiAgICAgICAgICA/IGBCRVNUIFNISUZUOiAke3NhdmUuYmVzdFNoaWZ0U2NvcmV9IFBUUyAgXHUyMDIyICBCQVRDSEVTIFBSRVBBUkVEOiAke3NhdmUudG90YWxCYXRjaGVzUHJlcGFyZWR9YFxuICAgICAgICAgIDogJ1BSRVBBUkUgNiBQUkVDSVNJT04gSVYgRFJJUFMgJiBEWUUgQkFUSFMgV0lUSE9VVCBXQVNUSU5HIFJFQUdFTlRTJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyMzMzVjNjcnLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNik7XG5cbiAgICBjb25zdCBpc1RvdWNoID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYSAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICAgIHRoaXMuaGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDAsXG4gICAgICAgIGlzVG91Y2hcbiAgICAgICAgICA/ICdUYXAgYm90dGxlcyB0byBzZWxlY3Qgc3RvY2sgXHUyMDIyIFNldCBtTCAmIERpc3BlbnNlIFx1MjAyMiBIb2xkIEhcdTIwODJPIHRvIGZpbGwgdG8gdGhlIG1lbmlzY3VzJ1xuICAgICAgICAgIDogJ0NsaWNrIGJvdHRsZXMgdG8gc2VsZWN0IHN0b2NrIFx1MjAyMiBTZXQgVlx1MjA4MSBtTCAmIERpc3BlbnNlIFx1MjAyMiBIb2xkIEhcdTIwODJPIChvciBTcGFjZSkgdG8gZmlsbCB0byB0aGUgbWVuaXNjdXMnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzI1NTI1ZicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNik7XG5cbiAgICB0aGlzLnN0YXJ0QnRuID0gY3JlYXRlTGFiQnV0dG9uKHRoaXMsIDAsIDAsIHtcbiAgICAgIHdpZHRoOiAyMzAsXG4gICAgICBoZWlnaHQ6IDU0LFxuICAgICAgbGFiZWw6ICdTVEFSVCBTSElGVCcsXG4gICAgICBzdWJsYWJlbDogJzYgQ0xJTklDQUwgT1JERVJTJyxcbiAgICAgIGJnQ29sb3I6IDB4MGY3NjZlLFxuICAgICAgaG92ZXJDb2xvcjogMHgxNGI4YTYsXG4gICAgICBib3JkZXJDb2xvcjogMHgwYTUzNGQsXG4gICAgICBmb250U2l6ZTogMjAsXG4gICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLmxhdW5jaExhYignc2hpZnQnKSxcbiAgICB9KTtcbiAgICB0aGlzLnN0YXJ0QnRuLmNvbnRhaW5lci5zZXREZXB0aCg0MCk7XG5cbiAgICB0aGlzLmVuZGxlc3NCdG4gPSBjcmVhdGVMYWJCdXR0b24odGhpcywgMCwgMCwge1xuICAgICAgd2lkdGg6IDE5NixcbiAgICAgIGhlaWdodDogNTQsXG4gICAgICBsYWJlbDogJ0VORExFU1MgTEFCJyxcbiAgICAgIHN1YmxhYmVsOiAnSU5GSU5JVEUgT1JERVJTJyxcbiAgICAgIGJnQ29sb3I6IDB4MWU2YmZmLFxuICAgICAgaG92ZXJDb2xvcjogMHgzYjgyZjYsXG4gICAgICBib3JkZXJDb2xvcjogMHgxNTRiYjgsXG4gICAgICBmb250U2l6ZTogMTgsXG4gICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLmxhdW5jaExhYignZW5kbGVzcycpLFxuICAgIH0pO1xuICAgIHRoaXMuZW5kbGVzc0J0bi5jb250YWluZXIuc2V0RGVwdGgoNDApO1xuXG4gICAgdGhpcy5tdXRlQnRuID0gY3JlYXRlTGFiQnV0dG9uKHRoaXMsIDAsIDAsIHtcbiAgICAgIHdpZHRoOiA5NixcbiAgICAgIGhlaWdodDogMzgsXG4gICAgICBsYWJlbDogbGFiQXVkaW8uaXNNdXRlZCgpID8gJ1NPVU5EOiBPRkYnIDogJ1NPVU5EOiBPTicsXG4gICAgICBiZ0NvbG9yOiAweGYwZmRmYSxcbiAgICAgIGhvdmVyQ29sb3I6IDB4Y2NmYmYxLFxuICAgICAgYm9yZGVyQ29sb3I6IDB4MGY3NjZlLFxuICAgICAgdGV4dENvbG9yOiAnIzBmNGM1YycsXG4gICAgICBmb250U2l6ZTogMTMsXG4gICAgICBvbkNsaWNrOiAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gbGFiQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLm11dGVCdG4uc2V0TGFiZWwobXV0ZWQgPyAnU09VTkQ6IE9GRicgOiAnU09VTkQ6IE9OJyk7XG4gICAgICAgIGlmICghbXV0ZWQpIGxhYkF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC41KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gICAgdGhpcy5tdXRlQnRuLmNvbnRhaW5lci5zZXREZXB0aCg0MCk7XG5cbiAgICAvLyBLZXlib2FyZCBxdWljay1zdGFydFxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5sYXVuY2hMYWIoJ3NoaWZ0JykpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5sYXVuY2hMYWIoJ3NoaWZ0JykpO1xuXG4gICAgLy8gVXBkYXRlIGdsb2JhbCB3aW5kb3cuZ2FtZSBzdGF0ZVxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXJ0U2hpZnQgPSAobW9kZSA9ICdzaGlmdCcpID0+IHRoaXMubGF1bmNoTGFiKG1vZGUpO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMub25SZXNpemVIYW5kbGVyID0gKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoc2l6ZS53aWR0aCwgc2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZmxhc2suZGVzdHJveSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXVuY2hMYWIobW9kZTogJ3NoaWZ0JyB8ICdlbmRsZXNzJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBsYWJBdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNik7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnTGFiU2NlbmUnLCB7IG1vZGUgfSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NjAgfHwgdyA8IDc2MDtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcbiAgICB0aGlzLnZlaWwuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTaXplKHcsIGgpO1xuXG4gICAgLy8gQmVuY2ggcHJvcHMgZ3JvdW5kZWQgbmVhciBib3R0b21cbiAgICBjb25zdCBiZW5jaFkgPSBoICogMC45O1xuICAgIGNvbnN0IHByb3BTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHcgLyAxMjgwLCBoIC8gNzIwKSwgMC40NSwgMS4wKTtcblxuICAgIHRoaXMuYm90dGxlc1swXS5zZXRQb3NpdGlvbih3ICogMC4xNCwgYmVuY2hZKS5zZXRTY2FsZShwcm9wU2NhbGUgKiAwLjYyKTtcbiAgICB0aGlzLmJvdHRsZXNbMV0uc2V0UG9zaXRpb24odyAqIDAuMjQsIGJlbmNoWSkuc2V0U2NhbGUocHJvcFNjYWxlICogMC42Mik7XG4gICAgdGhpcy5ib3R0bGVzWzJdLnNldFBvc2l0aW9uKHcgKiAwLjM0LCBiZW5jaFkpLnNldFNjYWxlKHByb3BTY2FsZSAqIDAuNjIpO1xuXG4gICAgdGhpcy5mbGFzay5zZXRMYXlvdXQodyAqIDAuNTIsIGJlbmNoWSArIDYgKiBwcm9wU2NhbGUsIHByb3BTY2FsZSAqIDAuNzIpO1xuICAgIHRoaXMuc3BlY3Ryby5zZXRQb3NpdGlvbih3ICogMC44LCBiZW5jaFkgKyAxMiAqIHByb3BTY2FsZSkuc2V0U2NhbGUocHJvcFNjYWxlICogMC42OCk7XG5cbiAgICAvLyBDbGluaWNhbCBoZWFkZXIgY2FyZCBwb3NpdGlvbmVkIGluIHVwcGVyLW1pZGRsZSBjbGVhbi1yb29tIHdpbmRvd1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDM2LCBjb21wYWN0ID8gNTgwIDogNjgwKTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyAyMzYgOiAyOTI7XG4gICAgY29uc3QgY2FyZFggPSB3IC8gMjtcbiAgICBjb25zdCBjYXJkWSA9IE1hdGgubWF4KGNhcmRIIC8gMiArIDE2LCBoICogKGNvbXBhY3QgPyAwLjQ2IDogMC40MikpO1xuXG4gICAgdGhpcy50aXRsZVBhbmVsLmNsZWFyKCk7XG4gICAgdGhpcy50aXRsZVBhbmVsLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45Mik7XG4gICAgdGhpcy50aXRsZVBhbmVsLmZpbGxSb3VuZGVkUmVjdChjYXJkWCAtIGNhcmRXIC8gMiwgY2FyZFkgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTgpO1xuICAgIHRoaXMudGl0bGVQYW5lbC5saW5lU3R5bGUoMywgMHgwZjc2NmUsIDAuODUpO1xuICAgIHRoaXMudGl0bGVQYW5lbC5zdHJva2VSb3VuZGVkUmVjdChjYXJkWCAtIGNhcmRXIC8gMiwgY2FyZFkgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTgpO1xuXG4gICAgLy8gVG9wIGNsaW5pY2FsIHRlYWwgYWNjZW50IGJhclxuICAgIHRoaXMudGl0bGVQYW5lbC5maWxsU3R5bGUoMHgwZjc2NmUsIDEpO1xuICAgIHRoaXMudGl0bGVQYW5lbC5maWxsUm91bmRlZFJlY3QoY2FyZFggLSBjYXJkVyAvIDIsIGNhcmRZIC0gY2FyZEggLyAyLCBjYXJkVywgMTAsIHtcbiAgICAgIHRsOiAxOCxcbiAgICAgIHRyOiAxOCxcbiAgICAgIGJsOiAwLFxuICAgICAgYnI6IDAsXG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjhweCcgOiAnNDJweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY2FyZFgsIGNhcmRZIC0gY2FyZEggLyAyICsgKGNvbXBhY3QgPyAzOCA6IDUwKSk7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY2FyZFgsIGNhcmRZIC0gY2FyZEggLyAyICsgKGNvbXBhY3QgPyA2NiA6IDg2KSk7XG5cbiAgICB0aGlzLmZvcm11bGFCYWRnZVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY2FyZFgsIGNhcmRZIC0gY2FyZEggLyAyICsgKGNvbXBhY3QgPyA5OCA6IDEyNCkpO1xuXG4gICAgY29uc3QgYnRuWSA9IGNhcmRZIC0gY2FyZEggLyAyICsgKGNvbXBhY3QgPyAxNTIgOiAxODYpO1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyAxNCA6IDIwO1xuICAgIGNvbnN0IGJ0blcxID0gY29tcGFjdCA/IDE5MCA6IDIzMDtcbiAgICBjb25zdCBidG5XMiA9IGNvbXBhY3QgPyAxNjggOiAxOTY7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0OCA6IDU0O1xuICAgIHRoaXMuc3RhcnRCdG4ucmVzaXplKGJ0blcxLCBidG5IKTtcbiAgICB0aGlzLmVuZGxlc3NCdG4ucmVzaXplKGJ0blcyLCBidG5IKTtcbiAgICB0aGlzLnN0YXJ0QnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjYXJkWCAtIChidG5XMiAvIDIgKyBnYXAgLyAyKSwgYnRuWSk7XG4gICAgdGhpcy5lbmRsZXNzQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjYXJkWCArIChidG5XMSAvIDIgKyBnYXAgLyAyKSwgYnRuWSk7XG5cbiAgICB0aGlzLmJlc3RTY29yZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGNhcmRYLCBjYXJkWSArIGNhcmRIIC8gMiAtIChjb21wYWN0ID8gNDIgOiA1MikpO1xuXG4gICAgdGhpcy5oaW50VGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChjYXJkVyAtIDMyKVxuICAgICAgLnNldFBvc2l0aW9uKGNhcmRYLCBjYXJkWSArIGNhcmRIIC8gMiAtIChjb21wYWN0ID8gMTkgOiAyNCkpO1xuXG4gICAgdGhpcy5tdXRlQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbih3IC0gNjQsIDMwKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmRlbW9UaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5kZW1vVGltZXIgPj0gMy4yKSB7XG4gICAgICB0aGlzLmRlbW9UaW1lciA9IDA7XG4gICAgICB0aGlzLmRlbW9SZWFnZW50SWR4ID0gKHRoaXMuZGVtb1JlYWdlbnRJZHggKyAxKSAlIFJFQUdFTlRfTElTVC5sZW5ndGg7XG4gICAgICBjb25zdCByZWFnZW50ID0gUkVBR0VOVF9MSVNUW3RoaXMuZGVtb1JlYWdlbnRJZHhdO1xuICAgICAgdGhpcy5mbGFzay5zZXRTdGF0ZSh7XG4gICAgICAgIGN1cnJlbnRWb2x1bWVNbDogNjUgKyB0aGlzLmRlbW9SZWFnZW50SWR4ICogMTIsXG4gICAgICAgIHRhcmdldFZvbHVtZU1sOiAxMDAsXG4gICAgICAgIHN0b2NrTWw6IDI1LFxuICAgICAgICBzdG9ja01vbGFyaXR5OiAyLjAsXG4gICAgICAgIHJlYWdlbnQsXG4gICAgICAgIGZpenpJbnRlbnNpdHk6IDAuMjIsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZmxhc2suZGlzdHVyYlN1cmZhY2UoMi40KTtcbiAgICB9XG4gICAgdGhpcy5mbGFzay51cGRhdGUoZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgUkVBR0VOVFMsIFJlYWdlbnRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQnViYmxlIHtcbiAgeE5vcm06IG51bWJlcjsgLy8gLTEgLi4gMSBhY3Jvc3MgbGlxdWlkIHdpZHRoIGF0IHlcbiAgeUZyYWM6IG51bWJlcjsgLy8gMCAoYm90dG9tKSAuLiAxIChzdXJmYWNlKVxuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgd29iYmxlUGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwbGFzaERyb3Age1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuLyoqXG4gKiBWb2x1bWV0cmljIGZsYXNrIGZsdWlkIHBoeXNpY3MgJiBCZWVyLUxhbWJlcnQgb3B0aWNhbCByZW5kZXJlci5cbiAqIERyYXdzIHNtb290aCB0cmFuc2x1Y2VudCBsaXF1aWQsIGNvbmNhdmUgbWVuaXNjdXMgY3VydmUsIHNwcmluZy1kYW1wZWQgc3VyZmFjZSByaXBwbGVzLFxuICogcG91cmluZyBzdHJlYW1zLCByaXNpbmcgYnViYmxlcywgYW5kIGFuIGF1dG9tYXRpYyBNZW5pc2N1cyBMb3VwZSB6b29tIHZpZXcgbmVhciBWMi5cbiAqL1xuZXhwb3J0IGNsYXNzIEZsYXNrUmVuZGVyZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgbGlxdWlkR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3ZlcmxheUdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxvdXBlR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmxhc2tTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtYXJrTGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxvdXBlVGl0bGU6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxvdXBlUmVhZG91dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gTGF5b3V0IGFuY2hvcnMgKHVwZGF0ZWQgb24gcmVzaXplKVxuICBwcml2YXRlIGN4ID0gNTYwO1xuICBwcml2YXRlIGJvdHRvbVkgPSA1OTA7XG4gIHByaXZhdGUgc2NhbGUgPSAwLjg1O1xuXG4gIC8vIDFEIHNwcmluZy1kYW1wZWQgc3VyZmFjZSB3YXZlXG4gIHByaXZhdGUgcmVhZG9ubHkgd2F2ZUNvbHMgPSAxNjtcbiAgcHJpdmF0ZSB3YXZlSDogbnVtYmVyW10gPSBbXTtcbiAgcHJpdmF0ZSB3YXZlVjogbnVtYmVyW10gPSBbXTtcblxuICAvLyBWaXN1YWwgc3RhdGVcbiAgcHJpdmF0ZSBkaXNwbGF5RmlsbEZyYWMgPSAwOyAvLyBzbW9vdGggYW5pbWF0ZWQgZmlsbCBmcmFjdGlvbiAoMCAuLiAxLjE1IHdoZXJlIDEuMCA9IFYyIGNhbGlicmF0aW9uIG1hcmspXG4gIHByaXZhdGUgdGFyZ2V0RmlsbEZyYWMgPSAwO1xuICBwcml2YXRlIGxpcXVpZENvbG9ySGV4ID0gMHg5OWQ5ZjI7XG4gIHByaXZhdGUgbGlxdWlkQWxwaGEgPSAwLjQ1O1xuICBwcml2YXRlIGJ1YmJsZXM6IEJ1YmJsZVtdID0gW107XG4gIHByaXZhdGUgc3BsYXNoZXM6IFNwbGFzaERyb3BbXSA9IFtdO1xuICBwcml2YXRlIHN0cmVhbUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHN0cmVhbUNvbG9yID0gMHg4MmQ4ZmY7XG4gIHByaXZhdGUgc3RyZWFtRnJvbVggPSA1NjA7XG4gIHByaXZhdGUgc3RyZWFtRnJvbVkgPSAyMDA7XG4gIHByaXZhdGUgZml6ekludGVuc2l0eSA9IDA7IC8vIDAgLi4gMVxuICBwcml2YXRlIHRhcmdldFZvbHVtZU1sID0gMTAwO1xuICBwcml2YXRlIGN1cnJlbnRWb2x1bWVNbCA9IDA7XG4gIHByaXZhdGUgdGltZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBsb3VwZUVuYWJsZWQgPSB0cnVlO1xuXG4gIHB1YmxpYyBzZXRMb3VwZUVuYWJsZWQoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubG91cGVFbmFibGVkID0gZW5hYmxlZDtcbiAgICBpZiAoIWVuYWJsZWQpIHtcbiAgICAgIHRoaXMubG91cGVUaXRsZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMubG91cGVSZWFkb3V0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLndhdmVDb2xzOyBpKyspIHtcbiAgICAgIHRoaXMud2F2ZUgucHVzaCgwKTtcbiAgICAgIHRoaXMud2F2ZVYucHVzaCgwKTtcbiAgICB9XG5cbiAgICAvLyBCYWNrLXRvLWZyb250OiBmbGFzayBiYXNlIHNwcml0ZSAoc2xpZ2h0bHkgdHJhbnNsdWNlbnQgZ2xhc3MpIC0+IGxpcXVpZCBmaWxsIC0+IGdsYXNzIHJpbS9tZW5pc2N1cy9oaWdobGlnaHRzIG92ZXJsYXlcbiAgICB0aGlzLmZsYXNrU3ByaXRlID0gc2NlbmUuYWRkLmltYWdlKHRoaXMuY3gsIHRoaXMuYm90dG9tWSwgJ3ZvbHVtZXRyaWNfZmxhc2snKTtcbiAgICB0aGlzLmZsYXNrU3ByaXRlLnNldE9yaWdpbigwLjUsIDEuMCk7XG4gICAgdGhpcy5mbGFza1Nwcml0ZS5zZXREZXB0aCgxOCk7XG5cbiAgICB0aGlzLmxpcXVpZEdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE5KTtcbiAgICB0aGlzLm92ZXJsYXlHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMSk7XG4gICAgdGhpcy5sb3VwZUdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMyKTtcblxuICAgIHRoaXMubWFya0xhYmVsID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMTAwIG1MJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyMwZjRjNWMnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZThmYmZmJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5sb3VwZVRpdGxlID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTUVOSVNDVVMgTE9VUEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwZjRjNWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzMpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmxvdXBlUmVhZG91dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAuMCBtTCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjMGIzYjQ5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDMzKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIHNldExheW91dChjeDogbnVtYmVyLCBib3R0b21ZOiBudW1iZXIsIHNjYWxlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN4ID0gY3g7XG4gICAgdGhpcy5ib3R0b21ZID0gYm90dG9tWTtcbiAgICB0aGlzLnNjYWxlID0gc2NhbGU7XG4gICAgdGhpcy5mbGFza1Nwcml0ZS5zZXRQb3NpdGlvbihjeCwgYm90dG9tWSk7XG4gICAgdGhpcy5mbGFza1Nwcml0ZS5zZXRTY2FsZShzY2FsZSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Rmxhc2tTcHJpdGUoKTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHtcbiAgICByZXR1cm4gdGhpcy5mbGFza1Nwcml0ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXROZWNrVG9wUG9pbnQoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICAvLyBJbiAyNTZ4NTEyIHZvbHVtZXRyaWNfZmxhc2sucG5nLCB0b3AgcmltIGlzIGF0IHk9ODggKDQyNHB4IGFib3ZlIGJvdHRvbSB5PTUxMilcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5jeCxcbiAgICAgIHk6IHRoaXMuYm90dG9tWSAtIDQxOCAqIHRoaXMuc2NhbGUsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDYWxpYnJhdGlvbk1hcmtZKCk6IG51bWJlciB7XG4gICAgLy8gRXRjaGVkIGNhbGlicmF0aW9uIHJpbmcgc2l0cyBhdCB5PTIyMCBpbiA1MTJweCBzcHJpdGUgLT4gMjkycHggYWJvdmUgYm90dG9tXG4gICAgcmV0dXJuIHRoaXMuYm90dG9tWSAtIDI5MiAqIHRoaXMuc2NhbGU7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhdGUocGFyYW1zOiB7XG4gICAgY3VycmVudFZvbHVtZU1sOiBudW1iZXI7XG4gICAgdGFyZ2V0Vm9sdW1lTWw6IG51bWJlcjtcbiAgICBzdG9ja01sOiBudW1iZXI7XG4gICAgc3RvY2tNb2xhcml0eTogbnVtYmVyO1xuICAgIHJlYWdlbnQ6IFJlYWdlbnRJZCB8IG51bGw7XG4gICAgZml6ekludGVuc2l0eTogbnVtYmVyO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy50YXJnZXRWb2x1bWVNbCA9IE1hdGgubWF4KDEsIHBhcmFtcy50YXJnZXRWb2x1bWVNbCk7XG4gICAgdGhpcy5jdXJyZW50Vm9sdW1lTWwgPSBNYXRoLm1heCgwLCBwYXJhbXMuY3VycmVudFZvbHVtZU1sKTtcbiAgICB0aGlzLmZpenpJbnRlbnNpdHkgPSBQaGFzZXIuTWF0aC5DbGFtcChwYXJhbXMuZml6ekludGVuc2l0eSwgMCwgMSk7XG5cbiAgICAvLyBNYXAgdm9sdW1lIGZyYWN0aW9uIHNtb290aGx5IG9udG8gZmxhc2sgdmlzdWFsIGdlb21ldHJ5OlxuICAgIC8vIEJ1bGIgaG9sZHMgfjgwJSBvZiBWMiAoZnJvbSB5PTUwMCB1cCB0byB5PTMwOCksIG5lY2sgaG9sZHMgODAlLi4xMDAlIHVwIHRvIGNhbGlicmF0aW9uIHJpbmcgKHk9MjIwKSxcbiAgICAvLyBhbmQgb3ZlcmZpbGwgMTAwJS4uMTE4JSByaXNlcyBhYm92ZSBjYWxpYnJhdGlvbiBtYXJrIHVwIHRvd2FyZCByaW0gKHk9MTIwKS5cbiAgICB0aGlzLnRhcmdldEZpbGxGcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jdXJyZW50Vm9sdW1lTWwgLyB0aGlzLnRhcmdldFZvbHVtZU1sLCAwLCAxLjE4KTtcblxuICAgIC8vIENvbXB1dGUgQmVlci1MYW1iZXJ0IHRyYW5zbHVjZW50IGNvbG9yICYgYWxwaGEgZnJvbSBjb25jZW50cmF0aW9uXG4gICAgaWYgKHBhcmFtcy5yZWFnZW50ICYmIHBhcmFtcy5zdG9ja01sID4gMC4wMSAmJiB0aGlzLmN1cnJlbnRWb2x1bWVNbCA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBSRUFHRU5UU1twYXJhbXMucmVhZ2VudF07XG4gICAgICBjb25zdCBjdXJyZW50TSA9IChwYXJhbXMuc3RvY2tNb2xhcml0eSAqIHBhcmFtcy5zdG9ja01sKSAvIHRoaXMuY3VycmVudFZvbHVtZU1sO1xuICAgICAgLy8gT3B0aWNhbCBkZW5zaXR5IHNhdHVyYXRlcyBzbW9vdGhseSBhcm91bmQgMS41TSAtIDMuME1cbiAgICAgIGNvbnN0IG9wdGljYWxUID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5wb3coY3VycmVudE0gLyAxLjgsIDAuNjUpLCAwLjE0LCAxLjApO1xuICAgICAgY29uc3QgYmFzZUNvbG9yID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSW50ZWdlclRvQ29sb3Ioc3BlYy5oZXhDb2xvcik7XG4gICAgICBjb25zdCBsaWdodENvbG9yID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSW50ZWdlclRvQ29sb3Ioc3BlYy5saWdodEhleCk7XG4gICAgICBjb25zdCBkYXJrQ29sb3IgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlZ2VyVG9Db2xvcihzcGVjLmRhcmtIZXgpO1xuXG4gICAgICBsZXQgcjogbnVtYmVyO1xuICAgICAgbGV0IGc6IG51bWJlcjtcbiAgICAgIGxldCBiOiBudW1iZXI7XG4gICAgICBpZiAob3B0aWNhbFQgPCAwLjYpIHtcbiAgICAgICAgY29uc3QgayA9IG9wdGljYWxUIC8gMC42O1xuICAgICAgICByID0gUGhhc2VyLk1hdGguTGluZWFyKGxpZ2h0Q29sb3IucmVkLCBiYXNlQ29sb3IucmVkLCBrKTtcbiAgICAgICAgZyA9IFBoYXNlci5NYXRoLkxpbmVhcihsaWdodENvbG9yLmdyZWVuLCBiYXNlQ29sb3IuZ3JlZW4sIGspO1xuICAgICAgICBiID0gUGhhc2VyLk1hdGguTGluZWFyKGxpZ2h0Q29sb3IuYmx1ZSwgYmFzZUNvbG9yLmJsdWUsIGspO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgayA9IChvcHRpY2FsVCAtIDAuNikgLyAwLjQ7XG4gICAgICAgIHIgPSBQaGFzZXIuTWF0aC5MaW5lYXIoYmFzZUNvbG9yLnJlZCwgZGFya0NvbG9yLnJlZCwgayk7XG4gICAgICAgIGcgPSBQaGFzZXIuTWF0aC5MaW5lYXIoYmFzZUNvbG9yLmdyZWVuLCBkYXJrQ29sb3IuZ3JlZW4sIGspO1xuICAgICAgICBiID0gUGhhc2VyLk1hdGguTGluZWFyKGJhc2VDb2xvci5ibHVlLCBkYXJrQ29sb3IuYmx1ZSwgayk7XG4gICAgICB9XG4gICAgICB0aGlzLmxpcXVpZENvbG9ySGV4ID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3IoTWF0aC5yb3VuZChyKSwgTWF0aC5yb3VuZChnKSwgTWF0aC5yb3VuZChiKSk7XG4gICAgICB0aGlzLmxpcXVpZEFscGhhID0gUGhhc2VyLk1hdGguTGluZWFyKDAuMzYsIDAuODYsIG9wdGljYWxUKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUHVyZSBkaXN0aWxsZWQgd2F0ZXJcbiAgICAgIHRoaXMubGlxdWlkQ29sb3JIZXggPSAweGJhZTZmZDtcbiAgICAgIHRoaXMubGlxdWlkQWxwaGEgPSAwLjQyO1xuICAgIH1cblxuICAgIHRoaXMubWFya0xhYmVsLnNldFRleHQoYCR7TWF0aC5yb3VuZCh0aGlzLnRhcmdldFZvbHVtZU1sKX0gbUxgKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTdHJlYW0oYWN0aXZlOiBib29sZWFuLCBjb2xvcjogbnVtYmVyLCBmcm9tWD86IG51bWJlciwgZnJvbVk/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0cmVhbUFjdGl2ZSA9IGFjdGl2ZTtcbiAgICB0aGlzLnN0cmVhbUNvbG9yID0gY29sb3I7XG4gICAgaWYgKGZyb21YICE9PSB1bmRlZmluZWQpIHRoaXMuc3RyZWFtRnJvbVggPSBmcm9tWDtcbiAgICBpZiAoZnJvbVkgIT09IHVuZGVmaW5lZCkgdGhpcy5zdHJlYW1Gcm9tWSA9IGZyb21ZO1xuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIHRoaXMuZGlzdHVyYlN1cmZhY2UoMS40KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGlzdHVyYlN1cmZhY2Uoc3RyZW5ndGggPSAzLjApOiB2b2lkIHtcbiAgICBjb25zdCBtaWQgPSBNYXRoLmZsb29yKHRoaXMud2F2ZUNvbHMgLyAyKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMud2F2ZUNvbHM7IGkrKykge1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKGkgLSBtaWQpO1xuICAgICAgaWYgKGRpc3QgPD0gMykge1xuICAgICAgICB0aGlzLndhdmVWW2ldICs9IHN0cmVuZ3RoICogKDEgLSBkaXN0ICogMC4yNSkgKiAoTWF0aC5yYW5kb20oKSA+IDAuNSA/IDEgOiAtMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2V0KCk6IHZvaWQge1xuICAgIHRoaXMuZGlzcGxheUZpbGxGcmFjID0gMDtcbiAgICB0aGlzLnRhcmdldEZpbGxGcmFjID0gMDtcbiAgICB0aGlzLmN1cnJlbnRWb2x1bWVNbCA9IDA7XG4gICAgdGhpcy5idWJibGVzID0gW107XG4gICAgdGhpcy5zcGxhc2hlcyA9IFtdO1xuICAgIHRoaXMuc3RyZWFtQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5maXp6SW50ZW5zaXR5ID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMud2F2ZUNvbHM7IGkrKykge1xuICAgICAgdGhpcy53YXZlSFtpXSA9IDA7XG4gICAgICB0aGlzLndhdmVWW2ldID0gMDtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogUmV0dXJucyBoYWxmLXdpZHRoIGluIHNvdXJjZSBzcHJpdGUgcGl4ZWxzIG9mIHRoZSBpbnRlcmlvciBnbGFzcyBjYXZpdHkgYXQgc3ByaXRlWSAoODguLjUwMCkuXG4gICAqL1xuICBwcml2YXRlIGdldEludGVyaW9ySGFsZldpZHRoKHNwcml0ZVk6IG51bWJlcik6IG51bWJlciB7XG4gICAgLy8gTmVjazogeSA9IDg4IC4uIDMwOCAtPiBpbm5lciBoYWxmLXdpZHRoIH4yMnB4XG4gICAgaWYgKHNwcml0ZVkgPD0gMzA4KSB7XG4gICAgICByZXR1cm4gMjE7XG4gICAgfVxuICAgIC8vIFBlYXIgYnVsYiB3aWRlbnMgc21vb3RobHkgZnJvbSB5ID0gMzA4IChoYWxmLXdpZHRoIDIxKSBkb3duIHRvIHkgPSA0NDggKGhhbGYtd2lkdGggODIpLFxuICAgIC8vIHRoZW4gcm91bmRzIGlud2FyZCB0byBmbGF0IGJvdHRvbSBhdCB5ID0gNTAwIChoYWxmLXdpZHRoIDU4KS5cbiAgICBpZiAoc3ByaXRlWSA8PSA0NDgpIHtcbiAgICAgIGNvbnN0IHQgPSAoc3ByaXRlWSAtIDMwOCkgLyAoNDQ4IC0gMzA4KTtcbiAgICAgIC8vIFNtb290aCBwZWFyIGN1cnZlXG4gICAgICBjb25zdCBlYXNlID0gTWF0aC5zaW4odCAqIE1hdGguUEkgKiAwLjUpO1xuICAgICAgcmV0dXJuIDIxICsgZWFzZSAqIDYwO1xuICAgIH1cbiAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHNwcml0ZVkgLSA0NDgpIC8gKDUwMiAtIDQ0OCksIDAsIDEpO1xuICAgIHJldHVybiA4MSAtIHQgKiB0ICogMjQ7XG4gIH1cblxuICAvKipcbiAgICogTWFwcyBmaWxsRnJhYyAoMC4uMS4xOCwgd2hlcmUgMS4wID0gY2FsaWJyYXRpb24gbWFyayBWMikgdG8gc3ByaXRlWSAoNTAwIGRvd24gdG8gMTIwKS5cbiAgICovXG4gIHByaXZhdGUgZmlsbEZyYWNUb1Nwcml0ZVkoZmlsbEZyYWM6IG51bWJlcik6IG51bWJlciB7XG4gICAgaWYgKGZpbGxGcmFjIDw9IDAuMDAxKSByZXR1cm4gNTAwO1xuICAgIC8vIDAgLi4gMC43OCBmaWxscyB0aGUgd2lkZSBwZWFyIGJ1bGIgKHkgPSA1MDAgLT4geSA9IDMwOClcbiAgICBpZiAoZmlsbEZyYWMgPD0gMC43OCkge1xuICAgICAgY29uc3QgdSA9IGZpbGxGcmFjIC8gMC43ODtcbiAgICAgIC8vIFZvbHVtZXRyaWMgY3VydmU6IGJvdHRvbSBpcyB3aWRlLCBzbyBoZWlnaHQgcmlzZXMgc2xpZ2h0bHkgZmFzdGVyIG5lYXIgbmVjayB0cmFuc2l0aW9uXG4gICAgICBjb25zdCBoID0gTWF0aC5wb3codSwgMC43OCk7XG4gICAgICByZXR1cm4gNTAwIC0gaCAqICg1MDAgLSAzMDgpO1xuICAgIH1cbiAgICAvLyAwLjc4IC4uIDEuMDAgcmlzZXMgc21vb3RobHkgdXAgdGhlIG5hcnJvdyBuZWNrIHRvIHRoZSBjYWxpYnJhdGlvbiBtYXJrICh5ID0gMzA4IC0+IHkgPSAyMjApXG4gICAgaWYgKGZpbGxGcmFjIDw9IDEuMCkge1xuICAgICAgY29uc3QgdSA9IChmaWxsRnJhYyAtIDAuNzgpIC8gMC4yMjtcbiAgICAgIHJldHVybiAzMDggLSB1ICogKDMwOCAtIDIyMCk7XG4gICAgfVxuICAgIC8vIE92ZXJmaWxsIDEuMDAgLi4gMS4xOCByaXNlcyBhYm92ZSBjYWxpYnJhdGlvbiBtYXJrIHRvd2FyZCByaW0gKHkgPSAyMjAgLT4geSA9IDEyMilcbiAgICBjb25zdCB1ID0gTWF0aC5taW4oKGZpbGxGcmFjIC0gMS4wKSAvIDAuMTgsIDEpO1xuICAgIHJldHVybiAyMjAgLSB1ICogKDIyMCAtIDEyMik7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWVBY2N1bSArPSBkdDtcblxuICAgIC8vIFNtb290aGx5IGFwcHJvYWNoIHRhcmdldCBmaWxsXG4gICAgdGhpcy5kaXNwbGF5RmlsbEZyYWMgPSBQaGFzZXIuTWF0aC5MaW5lYXIoXG4gICAgICB0aGlzLmRpc3BsYXlGaWxsRnJhYyxcbiAgICAgIHRoaXMudGFyZ2V0RmlsbEZyYWMsXG4gICAgICBNYXRoLm1pbigxLCBkdCAqIDEyKVxuICAgICk7XG5cbiAgICAvLyBVcGRhdGUgMUQgc3ByaW5nLWRhbXBlZCBzdXJmYWNlIHdhdmVcbiAgICBjb25zdCBrID0gMTEwO1xuICAgIGNvbnN0IGRhbXAgPSAwLjg4O1xuICAgIGNvbnN0IHNwcmVhZCA9IDAuMjI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLndhdmVDb2xzOyBpKyspIHtcbiAgICAgIGNvbnN0IGZvcmNlID0gLWsgKiB0aGlzLndhdmVIW2ldO1xuICAgICAgdGhpcy53YXZlVltpXSA9ICh0aGlzLndhdmVWW2ldICsgZm9yY2UgKiBkdCkgKiBkYW1wO1xuICAgICAgdGhpcy53YXZlSFtpXSArPSB0aGlzLndhdmVWW2ldICogZHQ7XG4gICAgfVxuICAgIGZvciAobGV0IHBhc3MgPSAwOyBwYXNzIDwgMjsgcGFzcysrKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMud2F2ZUNvbHM7IGkrKykge1xuICAgICAgICBpZiAoaSA+IDApIHtcbiAgICAgICAgICBjb25zdCBkID0gc3ByZWFkICogKHRoaXMud2F2ZUhbaV0gLSB0aGlzLndhdmVIW2kgLSAxXSk7XG4gICAgICAgICAgdGhpcy53YXZlVltpIC0gMV0gKz0gZDtcbiAgICAgICAgfVxuICAgICAgICBpZiAoaSA8IHRoaXMud2F2ZUNvbHMgLSAxKSB7XG4gICAgICAgICAgY29uc3QgZCA9IHNwcmVhZCAqICh0aGlzLndhdmVIW2ldIC0gdGhpcy53YXZlSFtpICsgMV0pO1xuICAgICAgICAgIHRoaXMud2F2ZVZbaSArIDFdICs9IGQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBidWJibGVzIGlmIHN0cmVhbWluZyBvciBmaXp6aW5nXG4gICAgY29uc3QgYnViYmxlUmF0ZSA9ICh0aGlzLnN0cmVhbUFjdGl2ZSA/IDE0IDogMCkgKyB0aGlzLmZpenpJbnRlbnNpdHkgKiAzODtcbiAgICBpZiAodGhpcy5kaXNwbGF5RmlsbEZyYWMgPiAwLjA0ICYmIE1hdGgucmFuZG9tKCkgPCBidWJibGVSYXRlICogZHQpIHtcbiAgICAgIHRoaXMuYnViYmxlcy5wdXNoKHtcbiAgICAgICAgeE5vcm06IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEuNSxcbiAgICAgICAgeUZyYWM6IE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICB2eTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjcgKyB0aGlzLmZpenpJbnRlbnNpdHkgKiAwLjY1LFxuICAgICAgICByYWRpdXM6IDIgKyBNYXRoLnJhbmRvbSgpICogKDMuMiArIHRoaXMuZml6ekludGVuc2l0eSAqIDIuNSksXG4gICAgICAgIGFscGhhOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgd29iYmxlUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5idWJibGVzLmxlbmd0aCA+IDY1KSB7XG4gICAgICB0aGlzLmJ1YmJsZXMuc3BsaWNlKDAsIHRoaXMuYnViYmxlcy5sZW5ndGggLSA2NSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYnViYmxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYnViYmxlc1tpXTtcbiAgICAgIGIueUZyYWMgKz0gYi52eSAqIGR0O1xuICAgICAgaWYgKGIueUZyYWMgPj0gMS4wKSB7XG4gICAgICAgIHRoaXMuYnViYmxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gc3BsYXNoIGRyb3BsZXRzIHdoZW4gc3RyZWFtaW5nXG4gICAgY29uc3Qgc3VyZlNwcml0ZVkgPSB0aGlzLmZpbGxGcmFjVG9TcHJpdGVZKHRoaXMuZGlzcGxheUZpbGxGcmFjKTtcbiAgICBjb25zdCBzdXJmV29ybGRZID0gdGhpcy5ib3R0b21ZIC0gKDUxMiAtIHN1cmZTcHJpdGVZKSAqIHRoaXMuc2NhbGU7XG4gICAgaWYgKHRoaXMuc3RyZWFtQWN0aXZlICYmIE1hdGgucmFuZG9tKCkgPCAxOCAqIGR0KSB7XG4gICAgICB0aGlzLnNwbGFzaGVzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAgKiB0aGlzLnNjYWxlLFxuICAgICAgICB5OiBzdXJmV29ybGRZLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNTUsXG4gICAgICAgIHZ5OiAtNDUgLSBNYXRoLnJhbmRvbSgpICogNTUsXG4gICAgICAgIGxpZmU6IDAuMzIsXG4gICAgICAgIGNvbG9yOiB0aGlzLnN0cmVhbUNvbG9yLFxuICAgICAgICByYWRpdXM6IDIgKyBNYXRoLnJhbmRvbSgpICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGxhc2hlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BsYXNoZXNbaV07XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBzLnZ5ICs9IDI2MCAqIGR0O1xuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGxhc2hlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXIoc3VyZlNwcml0ZVksIHN1cmZXb3JsZFkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoc3VyZlNwcml0ZVk6IG51bWJlciwgc3VyZldvcmxkWTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5saXF1aWRHZnguY2xlYXIoKTtcbiAgICB0aGlzLm92ZXJsYXlHZnguY2xlYXIoKTtcbiAgICB0aGlzLmxvdXBlR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyAxLiBEcmF3IHRyYW5zbHVjZW50IGxpcXVpZCBib2R5IGluc2lkZSB2b2x1bWV0cmljIGZsYXNrIGNhdml0eVxuICAgIGlmICh0aGlzLmRpc3BsYXlGaWxsRnJhYyA+IDAuMDA0KSB7XG4gICAgICBjb25zdCBzdGVwUHggPSA2O1xuICAgICAgY29uc3QgbGVmdFB0czogUGhhc2VyLk1hdGguVmVjdG9yMltdID0gW107XG4gICAgICBjb25zdCByaWdodFB0czogUGhhc2VyLk1hdGguVmVjdG9yMltdID0gW107XG5cbiAgICAgIC8vIFNhbXBsZSBjb250b3VyIGZyb20gc3VyZmFjZSBkb3duIHRvIGJvdHRvbSAoeT00OTgpXG4gICAgICBjb25zdCBzdGFydFkgPSBNYXRoLm1pbig0OTYsIHN1cmZTcHJpdGVZKTtcbiAgICAgIGZvciAobGV0IHN5ID0gc3RhcnRZOyBzeSA8PSA0OTg7IHN5ICs9IHN0ZXBQeCkge1xuICAgICAgICBjb25zdCBodyA9IHRoaXMuZ2V0SW50ZXJpb3JIYWxmV2lkdGgoc3kpICogdGhpcy5zY2FsZTtcbiAgICAgICAgY29uc3Qgd3kgPSB0aGlzLmJvdHRvbVkgLSAoNTEyIC0gc3kpICogdGhpcy5zY2FsZTtcbiAgICAgICAgbGVmdFB0cy5wdXNoKG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHRoaXMuY3ggLSBodywgd3kpKTtcbiAgICAgICAgcmlnaHRQdHMucHVzaChuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih0aGlzLmN4ICsgaHcsIHd5KSk7XG4gICAgICB9XG4gICAgICAvLyBFbnN1cmUgZXhhY3QgYm90dG9tIHJvd1xuICAgICAgY29uc3QgYm90SHcgPSB0aGlzLmdldEludGVyaW9ySGFsZldpZHRoKDUwMCkgKiB0aGlzLnNjYWxlO1xuICAgICAgY29uc3QgYm90V3kgPSB0aGlzLmJvdHRvbVkgLSAxMiAqIHRoaXMuc2NhbGU7XG4gICAgICBsZWZ0UHRzLnB1c2gobmV3IFBoYXNlci5NYXRoLlZlY3RvcjIodGhpcy5jeCAtIGJvdEh3LCBib3RXeSkpO1xuICAgICAgcmlnaHRQdHMucHVzaChuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih0aGlzLmN4ICsgYm90SHcsIGJvdFd5KSk7XG5cbiAgICAgIC8vIEJ1aWxkIHRvcCBtZW5pc2N1cyArIHdhdmUgc3VyZmFjZSBwb2ludHMgZnJvbSBsZWZ0IHRvIHJpZ2h0XG4gICAgICBjb25zdCB0b3BIdyA9IHRoaXMuZ2V0SW50ZXJpb3JIYWxmV2lkdGgoc3RhcnRZKSAqIHRoaXMuc2NhbGU7XG4gICAgICBjb25zdCBtZW5pc2N1c0RlcHRoID0gTWF0aC5taW4oNiAqIHRoaXMuc2NhbGUsIHRvcEh3ICogMC4yNCk7XG4gICAgICBjb25zdCBzdXJmYWNlUHRzOiBQaGFzZXIuTWF0aC5WZWN0b3IyW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy53YXZlQ29sczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHUgPSBpIC8gKHRoaXMud2F2ZUNvbHMgLSAxKTsgLy8gMC4uMVxuICAgICAgICBjb25zdCB4ID0gdGhpcy5jeCAtIHRvcEh3ICsgdSAqIHRvcEh3ICogMjtcbiAgICAgICAgLy8gQ29uY2F2ZSBtZW5pc2N1czogY2xpbWJzIHNsaWdodGx5IHVwIHRoZSBnbGFzcyB3YWxscyBhdCB1PTAgYW5kIHU9MSwgZGlwcyBzbW9vdGhseSBpbiBtaWRkbGVcbiAgICAgICAgY29uc3QgZWRnZUNsaW1iID0gTWF0aC5wb3coTWF0aC5hYnModSAqIDIgLSAxKSwgMi40KSAqIG1lbmlzY3VzRGVwdGg7XG4gICAgICAgIGNvbnN0IHJpcHBsZSA9IHRoaXMud2F2ZUhbaV0gKiB0aGlzLnNjYWxlICogMC42NTtcbiAgICAgICAgY29uc3QgeSA9IHN1cmZXb3JsZFkgLSBlZGdlQ2xpbWIgKyByaXBwbGU7XG4gICAgICAgIHN1cmZhY2VQdHMucHVzaChuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih4LCB5KSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFzc2VtYmxlIGNsb3NlZCBwb2x5Z29uOiBzdXJmYWNlIEwtPlIsIHJpZ2h0IHdhbGwgdG9wLT5ib3R0b20sIGxlZnQgd2FsbCBib3R0b20tPnRvcFxuICAgICAgY29uc3QgcG9seTogUGhhc2VyLk1hdGguVmVjdG9yMltdID0gW1xuICAgICAgICAuLi5zdXJmYWNlUHRzLFxuICAgICAgICAuLi5yaWdodFB0cyxcbiAgICAgICAgLi4ubGVmdFB0cy5yZXZlcnNlKCksXG4gICAgICBdO1xuXG4gICAgICB0aGlzLmxpcXVpZEdmeC5maWxsU3R5bGUodGhpcy5saXF1aWRDb2xvckhleCwgdGhpcy5saXF1aWRBbHBoYSk7XG4gICAgICB0aGlzLmxpcXVpZEdmeC5maWxsUG9pbnRzKHBvbHksIHRydWUpO1xuXG4gICAgICAvLyBTdWJ0bGUgYnJpZ2h0ZXIgbWVuaXNjdXMgaGlnaGxpZ2h0IHJpYmJvbiBhY3Jvc3MgdGhlIHRvcCBzdXJmYWNlXG4gICAgICB0aGlzLmxpcXVpZEdmeC5saW5lU3R5bGUoTWF0aC5tYXgoMiwgMyAqIHRoaXMuc2NhbGUpLCAweGZmZmZmZiwgMC41NSk7XG4gICAgICB0aGlzLmxpcXVpZEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3VyZmFjZVB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaSA9PT0gMCkgdGhpcy5saXF1aWRHZngubW92ZVRvKHN1cmZhY2VQdHNbaV0ueCwgc3VyZmFjZVB0c1tpXS55KTtcbiAgICAgICAgZWxzZSB0aGlzLmxpcXVpZEdmeC5saW5lVG8oc3VyZmFjZVB0c1tpXS54LCBzdXJmYWNlUHRzW2ldLnkpO1xuICAgICAgfVxuICAgICAgdGhpcy5saXF1aWRHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBSaXNpbmcgYnViYmxlcyBpbnNpZGUgbGlxdWlkXG4gICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idWJibGVzKSB7XG4gICAgICAgIGNvbnN0IHN5ID0gUGhhc2VyLk1hdGguTGluZWFyKDQ5NSwgc3RhcnRZICsgNiwgYi55RnJhYyk7XG4gICAgICAgIGNvbnN0IGh3ID0gTWF0aC5tYXgoNCwgdGhpcy5nZXRJbnRlcmlvckhhbGZXaWR0aChzeSkgLSA1KSAqIHRoaXMuc2NhbGU7XG4gICAgICAgIGNvbnN0IGJ4ID1cbiAgICAgICAgICB0aGlzLmN4ICtcbiAgICAgICAgICBiLnhOb3JtICogaHcgKiAwLjY1ICtcbiAgICAgICAgICBNYXRoLnNpbih0aGlzLnRpbWVBY2N1bSAqIDYgKyBiLndvYmJsZVBoYXNlKSAqIDIuNSAqIHRoaXMuc2NhbGU7XG4gICAgICAgIGNvbnN0IGJ5ID0gdGhpcy5ib3R0b21ZIC0gKDUxMiAtIHN5KSAqIHRoaXMuc2NhbGU7XG4gICAgICAgIHRoaXMubGlxdWlkR2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgYi5hbHBoYSk7XG4gICAgICAgIHRoaXMubGlxdWlkR2Z4LmZpbGxDaXJjbGUoYngsIGJ5LCBiLnJhZGl1cyAqIHRoaXMuc2NhbGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBWb2xhdGlsZSBmaXp6IGZvYW0gY29sbGFyIGF0IHRvcCBvZiBsaXF1aWQgd2hlbiBmaXp6aW5nXG4gICAgICBpZiAodGhpcy5maXp6SW50ZW5zaXR5ID4gMC4wNSkge1xuICAgICAgICBjb25zdCBmb2FtSCA9ICg2ICsgdGhpcy5maXp6SW50ZW5zaXR5ICogMTYpICogdGhpcy5zY2FsZTtcbiAgICAgICAgdGhpcy5saXF1aWRHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjU1ICsgdGhpcy5maXp6SW50ZW5zaXR5ICogMC4zNSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgOTsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgdSA9IChpICsgMC41KSAvIDk7XG4gICAgICAgICAgY29uc3QgZnggPSB0aGlzLmN4IC0gdG9wSHcgKiAwLjg1ICsgdSAqIHRvcEh3ICogMS43O1xuICAgICAgICAgIGNvbnN0IGZ5ID1cbiAgICAgICAgICAgIHN1cmZXb3JsZFkgLVxuICAgICAgICAgICAgTWF0aC5hYnMoTWF0aC5zaW4odGhpcy50aW1lQWNjdW0gKiA4ICsgaSAqIDEuMykpICogZm9hbUggKiAwLjY1O1xuICAgICAgICAgIHRoaXMubGlxdWlkR2Z4LmZpbGxDaXJjbGUoZngsIGZ5LCAoNCArIHRoaXMuZml6ekludGVuc2l0eSAqIDQuNSkgKiB0aGlzLnNjYWxlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFBvdXJpbmcgc3RyZWFtICYgc3BsYXNoIGRyb3BsZXRzXG4gICAgaWYgKHRoaXMuc3RyZWFtQWN0aXZlKSB7XG4gICAgICBjb25zdCBuZWNrVG9wID0gdGhpcy5nZXROZWNrVG9wUG9pbnQoKTtcbiAgICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLmRpc3BsYXlGaWxsRnJhYyA+IDAuMDEgPyBzdXJmV29ybGRZIDogdGhpcy5ib3R0b21ZIC0gMTQgKiB0aGlzLnNjYWxlO1xuICAgICAgY29uc3Qgc3RyZWFtVyA9IE1hdGgubWF4KDMsIDUuNSAqIHRoaXMuc2NhbGUpO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZShzdHJlYW1XLCB0aGlzLnN0cmVhbUNvbG9yLCAwLjgyKTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5tb3ZlVG8odGhpcy5zdHJlYW1Gcm9tWCwgdGhpcy5zdHJlYW1Gcm9tWSk7XG4gICAgICB0aGlzLm92ZXJsYXlHZngubGluZVRvKG5lY2tUb3AueCwgbmVja1RvcC55KTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5saW5lVG8odGhpcy5jeCwgdGFyZ2V0WSk7XG4gICAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBJbm5lciBzcGVjdWxhciBjb3JlIG9mIHBvdXJpbmcgc3RyZWFtXG4gICAgICB0aGlzLm92ZXJsYXlHZngubGluZVN0eWxlKE1hdGgubWF4KDEuNSwgMiAqIHRoaXMuc2NhbGUpLCAweGZmZmZmZiwgMC42NSk7XG4gICAgICB0aGlzLm92ZXJsYXlHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLm92ZXJsYXlHZngubW92ZVRvKHRoaXMuY3ggLSAxLCBuZWNrVG9wLnkpO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVUbyh0aGlzLmN4IC0gMSwgdGFyZ2V0WSk7XG4gICAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwbGFzaGVzKSB7XG4gICAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFN0eWxlKHMuY29sb3IsIE1hdGgubWluKDEsIHMubGlmZSAqIDMpKTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnJhZGl1cyAqIHRoaXMuc2NhbGUpO1xuICAgIH1cblxuICAgIC8vIDMuIENyaXNwIGV0Y2hlZCBNZW5pc2N1cyBDYWxpYnJhdGlvbiBNYXJrIG9uIG5lY2sgKyBsYWJlbFxuICAgIGNvbnN0IG1hcmtZID0gdGhpcy5nZXRDYWxpYnJhdGlvbk1hcmtZKCk7XG4gICAgY29uc3QgbmVja0h3ID0gMjUgKiB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IG5lYXJNYXJrID0gTWF0aC5hYnModGhpcy5kaXNwbGF5RmlsbEZyYWMgLSAxLjApIDw9IDAuMDI1O1xuICAgIGNvbnN0IG92ZXJmaWxsZWQgPSB0aGlzLmRpc3BsYXlGaWxsRnJhYyA+IDEuMDI1O1xuICAgIGNvbnN0IG1hcmtDb2xvciA9IG92ZXJmaWxsZWQgPyAweGVmNDQ0NCA6IG5lYXJNYXJrID8gMHgxMGI5ODEgOiAweDBmNGM1YztcblxuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lU3R5bGUoTWF0aC5tYXgoMiwgMi41ICogdGhpcy5zY2FsZSksIG1hcmtDb2xvciwgMC45NSk7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVCZXR3ZWVuKHRoaXMuY3ggLSBuZWNrSHcgLSA1LCBtYXJrWSwgdGhpcy5jeCArIG5lY2tIdyArIDUsIG1hcmtZKTtcblxuICAgIC8vIFN1YnRsZSBnbGFzcyB2ZXJ0aWNhbCBzcGVjdWxhciBoaWdobGlnaHQgb24gdG9wIG9mIGxpcXVpZFxuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lU3R5bGUoTWF0aC5tYXgoMiwgMyAqIHRoaXMuc2NhbGUpLCAweGZmZmZmZiwgMC4zNSk7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgdGhpcy5jeCAtIDEyICogdGhpcy5zY2FsZSxcbiAgICAgIHRoaXMuYm90dG9tWSAtIDM5MCAqIHRoaXMuc2NhbGUsXG4gICAgICB0aGlzLmN4IC0gMTIgKiB0aGlzLnNjYWxlLFxuICAgICAgdGhpcy5ib3R0b21ZIC0gMjIwICogdGhpcy5zY2FsZVxuICAgICk7XG5cbiAgICB0aGlzLm1hcmtMYWJlbC5zZXRQb3NpdGlvbih0aGlzLmN4ICsgbmVja0h3ICsgMTAsIG1hcmtZKTtcbiAgICB0aGlzLm1hcmtMYWJlbC5zZXRDb2xvcihvdmVyZmlsbGVkID8gJyNkYzI2MjYnIDogbmVhck1hcmsgPyAnIzA0Nzg1NycgOiAnIzBmNGM1YycpO1xuXG4gICAgLy8gNC4gTWVuaXNjdXMgTG91cGUgKGF1dG8tYXBwZWFycyB3aGVuIGxpcXVpZCA+PSA3MiUgb2YgVjIgc28gcGxheWVyIGNhbiBuYWlsIHRoZSBleGFjdCBtYXJrISlcbiAgICBjb25zdCBzaG93TG91cGUgPSB0aGlzLmxvdXBlRW5hYmxlZCAmJiB0aGlzLmRpc3BsYXlGaWxsRnJhYyA+PSAwLjcyO1xuICAgIHRoaXMubG91cGVUaXRsZS5zZXRWaXNpYmxlKHNob3dMb3VwZSk7XG4gICAgdGhpcy5sb3VwZVJlYWRvdXQuc2V0VmlzaWJsZShzaG93TG91cGUpO1xuICAgIGlmIChzaG93TG91cGUpIHtcbiAgICAgIGNvbnN0IGxvdXBlUiA9IE1hdGgubWF4KDM4LCA0OCAqIHRoaXMuc2NhbGUpO1xuICAgICAgY29uc3QgbHggPSB0aGlzLmN4IC0gbmVja0h3IC0gbG91cGVSIC0gMjI7XG4gICAgICBjb25zdCBseSA9IG1hcmtZIC0gODtcblxuICAgICAgLy8gQ29ubmVjdG9yIGxpbmUgZnJvbSBuZWNrIG1hcmsgdG8gbG91cGVcbiAgICAgIHRoaXMubG91cGVHZngubGluZVN0eWxlKDEuNSwgMHgwZjRjNWMsIDAuNDUpO1xuICAgICAgdGhpcy5sb3VwZUdmeC5saW5lQmV0d2Vlbih0aGlzLmN4IC0gbmVja0h3IC0gNSwgbWFya1ksIGx4ICsgbG91cGVSLCBseSk7XG5cbiAgICAgIC8vIExvdXBlIGNpcmN1bGFyIGNsaW5pY2FsIGJhY2tkcm9wXG4gICAgICB0aGlzLmxvdXBlR2Z4LmZpbGxTdHlsZSgweGYwZmJmZiwgMC45NSk7XG4gICAgICB0aGlzLmxvdXBlR2Z4LmZpbGxDaXJjbGUobHgsIGx5LCBsb3VwZVIpO1xuXG4gICAgICAvLyBab29tZWQgbWVuaXNjdXMgbGV2ZWwgaW5zaWRlIGxvdXBlOiAxLjAwID0gY2VudGVyIChseSksICsvLSAwLjEyIG1hcHMgdG8gKy8tIGxvdXBlUiAqIDAuNzhcbiAgICAgIGNvbnN0IGRlbHRhRnJhYyA9IHRoaXMuZGlzcGxheUZpbGxGcmFjIC0gMS4wOyAvLyBwb3NpdGl2ZSA9IGFib3ZlIG1hcmtcbiAgICAgIGNvbnN0IHpvb21lZFN1cmZZID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAgIGx5IC0gKGRlbHRhRnJhYyAvIDAuMTIpICogKGxvdXBlUiAqIDAuNzIpLFxuICAgICAgICBseSAtIGxvdXBlUiArIDgsXG4gICAgICAgIGx5ICsgbG91cGVSIC0gNlxuICAgICAgKTtcblxuICAgICAgLy8gQ2xpcHBlZCBsaXF1aWQgaW5zaWRlIGxvdXBlIGNpcmNsZSAoYXBwcm94aW1hdGVkIGNsZWFubHkgd2l0aCBob3Jpem9udGFsIHNsaWNlcylcbiAgICAgIGNvbnN0IHNsaWNlU3RlcCA9IDM7XG4gICAgICB0aGlzLmxvdXBlR2Z4LmZpbGxTdHlsZSh0aGlzLmxpcXVpZENvbG9ySGV4LCBNYXRoLm1heCgwLjU1LCB0aGlzLmxpcXVpZEFscGhhKSk7XG4gICAgICBmb3IgKGxldCBweSA9IE1hdGguY2VpbCh6b29tZWRTdXJmWSk7IHB5IDwgbHkgKyBsb3VwZVIgLSAyOyBweSArPSBzbGljZVN0ZXApIHtcbiAgICAgICAgY29uc3QgZHkgPSBweSAtIGx5O1xuICAgICAgICBjb25zdCBtYXhDaG9yZCA9IE1hdGguc3FydChNYXRoLm1heCgwLCAobG91cGVSIC0gMykgKiAobG91cGVSIC0gMykgLSBkeSAqIGR5KSk7XG4gICAgICAgIGlmIChtYXhDaG9yZCA+IDEpIHtcbiAgICAgICAgICB0aGlzLmxvdXBlR2Z4LmZpbGxSZWN0KGx4IC0gbWF4Q2hvcmQsIHB5LCBtYXhDaG9yZCAqIDIsIHNsaWNlU3RlcCArIDAuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ29uY2F2ZSBtZW5pc2N1cyBjdXJ2ZSBpbnNpZGUgbG91cGVcbiAgICAgIGNvbnN0IGR5U3VyZiA9IHpvb21lZFN1cmZZIC0gbHk7XG4gICAgICBjb25zdCBzdXJmQ2hvcmQgPSBNYXRoLnNxcnQoTWF0aC5tYXgoMCwgKGxvdXBlUiAtIDQpICogKGxvdXBlUiAtIDQpIC0gZHlTdXJmICogZHlTdXJmKSk7XG4gICAgICBpZiAoc3VyZkNob3JkID4gNikge1xuICAgICAgICB0aGlzLmxvdXBlR2Z4LmxpbmVTdHlsZSgzLCAweGZmZmZmZiwgMC45KTtcbiAgICAgICAgdGhpcy5sb3VwZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTI7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHUgPSBpIC8gMTI7XG4gICAgICAgICAgY29uc3QgeCA9IGx4IC0gc3VyZkNob3JkICsgdSAqIHN1cmZDaG9yZCAqIDI7XG4gICAgICAgICAgY29uc3QgY3VydmUgPSBNYXRoLnBvdyhNYXRoLmFicyh1ICogMiAtIDEpLCAyLjIpICogODtcbiAgICAgICAgICBjb25zdCB5ID0gem9vbWVkU3VyZlkgLSBjdXJ2ZTtcbiAgICAgICAgICBpZiAoaSA9PT0gMCkgdGhpcy5sb3VwZUdmeC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgICAgZWxzZSB0aGlzLmxvdXBlR2Z4LmxpbmVUbyh4LCB5KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmxvdXBlR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gVGFyZ2V0IFYyIGNhbGlicmF0aW9uIGNyb3NzaGFpciBsaW5lIGFjcm9zcyBjZW50ZXIgb2YgbG91cGVcbiAgICAgIHRoaXMubG91cGVHZngubGluZVN0eWxlKDIuNSwgbWFya0NvbG9yLCAwLjk1KTtcbiAgICAgIHRoaXMubG91cGVHZngubGluZUJldHdlZW4obHggLSBsb3VwZVIgKyA2LCBseSwgbHggKyBsb3VwZVIgLSA2LCBseSk7XG5cbiAgICAgIC8vIExvdXBlIG91dGVyIHJpbmdcbiAgICAgIHRoaXMubG91cGVHZngubGluZVN0eWxlKDMsIG1hcmtDb2xvciwgMSk7XG4gICAgICB0aGlzLmxvdXBlR2Z4LnN0cm9rZUNpcmNsZShseCwgbHksIGxvdXBlUik7XG5cbiAgICAgIHRoaXMubG91cGVUaXRsZS5zZXRQb3NpdGlvbihseCwgbHkgLSBsb3VwZVIgLSAxMik7XG4gICAgICB0aGlzLmxvdXBlUmVhZG91dC5zZXRQb3NpdGlvbihseCwgbHkgKyBsb3VwZVIgKyAxNCk7XG4gICAgICB0aGlzLmxvdXBlUmVhZG91dC5zZXRUZXh0KGAke3RoaXMuY3VycmVudFZvbHVtZU1sLnRvRml4ZWQoMSl9IC8gJHt0aGlzLnRhcmdldFZvbHVtZU1sfSBtTGApO1xuICAgICAgdGhpcy5sb3VwZVJlYWRvdXQuc2V0Q29sb3Iob3ZlcmZpbGxlZCA/ICcjZGMyNjI2JyA6IG5lYXJNYXJrID8gJyMwNDc4NTcnIDogJyMwZjRjNWMnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICB0aGlzLmZsYXNrU3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLmxpcXVpZEdmeC5kZXN0cm95KCk7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmRlc3Ryb3koKTtcbiAgICB0aGlzLmxvdXBlR2Z4LmRlc3Ryb3koKTtcbiAgICB0aGlzLm1hcmtMYWJlbC5kZXN0cm95KCk7XG4gICAgdGhpcy5sb3VwZVRpdGxlLmRlc3Ryb3koKTtcbiAgICB0aGlzLmxvdXBlUmVhZG91dC5kZXN0cm95KCk7XG4gIH1cbn1cbiIsICJleHBvcnQgdHlwZSBSZWFnZW50SWQgPSAnY29iYWx0JyB8ICdlbWVyYWxkJyB8ICdtYWdlbnRhJztcblxuZXhwb3J0IGludGVyZmFjZSBSZWFnZW50U3BlYyB7XG4gIGlkOiBSZWFnZW50SWQ7XG4gIG5hbWU6IHN0cmluZztcbiAgZm9ybXVsYTogc3RyaW5nO1xuICBoZXhDb2xvcjogbnVtYmVyO1xuICBjc3NDb2xvcjogc3RyaW5nO1xuICBsaWdodEhleDogbnVtYmVyO1xuICBkYXJrSGV4OiBudW1iZXI7XG4gIGJvdHRsZUtleTogc3RyaW5nO1xuICB3YXZlbGVuZ3RoTm06IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IFJFQUdFTlRTOiBSZWNvcmQ8UmVhZ2VudElkLCBSZWFnZW50U3BlYz4gPSB7XG4gIGNvYmFsdDoge1xuICAgIGlkOiAnY29iYWx0JyxcbiAgICBuYW1lOiAnQ29iYWx0IEJsdWUnLFxuICAgIGZvcm11bGE6ICdDb0NsXHUyMDgyKGFxKScsXG4gICAgaGV4Q29sb3I6IDB4MWU2YmZmLFxuICAgIGNzc0NvbG9yOiAnIzFlNmJmZicsXG4gICAgbGlnaHRIZXg6IDB4ODJiNGZmLFxuICAgIGRhcmtIZXg6IDB4MGIzYmE4LFxuICAgIGJvdHRsZUtleTogJ2JvdHRsZV9jb2JhbHQnLFxuICAgIHdhdmVsZW5ndGhObTogNTEwLFxuICB9LFxuICBlbWVyYWxkOiB7XG4gICAgaWQ6ICdlbWVyYWxkJyxcbiAgICBuYW1lOiAnRW1lcmFsZCBHcmVlbicsXG4gICAgZm9ybXVsYTogJ05pU09cdTIwODQoYXEpJyxcbiAgICBoZXhDb2xvcjogMHgxMGI5ODEsXG4gICAgY3NzQ29sb3I6ICcjMTBiOTgxJyxcbiAgICBsaWdodEhleDogMHg2ZWU3YjcsXG4gICAgZGFya0hleDogMHgwNDc4NTcsXG4gICAgYm90dGxlS2V5OiAnYm90dGxlX2VtZXJhbGQnLFxuICAgIHdhdmVsZW5ndGhObTogMzk0LFxuICB9LFxuICBtYWdlbnRhOiB7XG4gICAgaWQ6ICdtYWdlbnRhJyxcbiAgICBuYW1lOiAnTWFnZW50YScsXG4gICAgZm9ybXVsYTogJ0tNbk9cdTIwODQoYXEpJyxcbiAgICBoZXhDb2xvcjogMHhlMTFkOGYsXG4gICAgY3NzQ29sb3I6ICcjZTExZDhmJyxcbiAgICBsaWdodEhleDogMHhmOWE4ZDQsXG4gICAgZGFya0hleDogMHg5ZDE3NGQsXG4gICAgYm90dGxlS2V5OiAnYm90dGxlX21hZ2VudGEnLFxuICAgIHdhdmVsZW5ndGhObTogNTI1LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFJFQUdFTlRfTElTVDogUmVhZ2VudElkW10gPSBbJ2NvYmFsdCcsICdlbWVyYWxkJywgJ21hZ2VudGEnXTtcblxuZXhwb3J0IGludGVyZmFjZSBMYWJPcmRlciB7XG4gIG9yZGVyTnVtYmVyOiBudW1iZXI7XG4gIGJhdGNoQ29kZTogc3RyaW5nO1xuICBiYXRjaFR5cGU6ICdJViBEUklQJyB8ICdEWUUgQkFUSCc7XG4gIHJlYWdlbnQ6IFJlYWdlbnRJZDtcbiAgLyoqIFN0b2NrIGJvdHRsZSBtb2xhcml0eSBNMSAobW9sL0wpICovXG4gIHN0b2NrTW9sYXJpdHk6IG51bWJlcjtcbiAgLyoqIFN0b2NrIG1vbGFyaXRpZXMgc2hvd24gb24gYWxsIDMgYm90dGxlcyBmb3IgdGhpcyBvcmRlciAqL1xuICBib3R0bGVNb2xhcml0aWVzOiBSZWNvcmQ8UmVhZ2VudElkLCBudW1iZXI+O1xuICAvKiogVGFyZ2V0IG1vbGFyaXR5IE0yIChtb2wvTCkgKi9cbiAgdGFyZ2V0TW9sYXJpdHk6IG51bWJlcjtcbiAgLyoqIFRhcmdldCBmaW5hbCB2b2x1bWUgVjIgKG1MKSAqL1xuICB0YXJnZXRWb2x1bWVNbDogbnVtYmVyO1xuICAvKiogRXhhY3Qgc3RvY2sgdm9sdW1lIHJlcXVpcmVkIFYxID0gKE0yICogVjIpIC8gTTEgKG1MKSAqL1xuICByZXF1aXJlZFN0b2NrTWw6IG51bWJlcjtcbiAgLyoqIFJlbGF0aXZlIHRvbGVyYW5jZSBmcmFjdGlvbiAoZS5nLiAwLjA1ID0gKy01JSkgKi9cbiAgdG9sZXJhbmNlUGN0OiBudW1iZXI7XG4gIC8qKiBXaGV0aGVyIHZvbGF0aWxlIGZpenogcHJlc3N1cmUgaGF6YXJkIGNhbiB0cmlnZ2VyIG9uIHRoaXMgb3JkZXIgKi9cbiAgdm9sYXRpbGVGaXp6OiBib29sZWFuO1xuICAvKiogV2hldGhlciBwb3dlciBzdXJnZXMgY2FuIHRyaWdnZXIgb24gdGhpcyBvcmRlciAqL1xuICBwb3dlclN1cmdlRW5hYmxlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IHR5cGUgQmF0Y2hWZXJkaWN0ID1cbiAgfCAnRVhBQ1RfTUFUQ0gnXG4gIHwgJ09WRVJfRElMVVRFRCdcbiAgfCAnVE9YSUNfQ09OQ0VOVFJBVEVEJ1xuICB8ICdXUk9OR19SRUFHRU5UJ1xuICB8ICdWT0xVTUVfU0hPUlQnXG4gIHwgJ1ZPTFVNRV9PVkVSRklMTCc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQmF0Y2hFdmFsdWF0aW9uIHtcbiAgdmVyZGljdDogQmF0Y2hWZXJkaWN0O1xuICBwYXNzZWQ6IGJvb2xlYW47XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGRldGFpbDogc3RyaW5nO1xuICBtZWFzdXJlZE1vbGFyaXR5OiBudW1iZXI7XG4gIHRhcmdldE1vbGFyaXR5OiBudW1iZXI7XG4gIG1lYXN1cmVkVm9sdW1lTWw6IG51bWJlcjtcbiAgdGFyZ2V0Vm9sdW1lTWw6IG51bWJlcjtcbiAgYWNjdXJhY3lQY3Q6IG51bWJlcjtcbiAgcG9pbnRzQXdhcmRlZDogbnVtYmVyO1xuICBtZW50YWxNYXRoQm9udXM6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTaGlmdFN1bW1hcnlEYXRhIHtcbiAgbW9kZTogJ3NoaWZ0JyB8ICdlbmRsZXNzJztcbiAgc2NvcmU6IG51bWJlcjtcbiAgb3JkZXJzQ29tcGxldGVkOiBudW1iZXI7XG4gIG9yZGVyc1RvdGFsOiBudW1iZXI7XG4gIGV4YWN0TWF0Y2hlczogbnVtYmVyO1xuICBhdmdBY2N1cmFjeVBjdDogbnVtYmVyO1xuICBlZmZpY2llbmN5UGN0OiBudW1iZXI7XG4gIHJlYWdlbnRXYXN0ZWRNbDogbnVtYmVyO1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgZ3JhZGU6ICdTJyB8ICdBJyB8ICdCJyB8ICdDJztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTYXZlRGF0YSB7XG4gIHNjaGVtYVZlcnNpb246IG51bWJlcjtcbiAgYmVzdFNoaWZ0U2NvcmU6IG51bWJlcjtcbiAgYmVzdEVuZGxlc3NTY29yZTogbnVtYmVyO1xuICB0b3RhbEJhdGNoZXNQcmVwYXJlZDogbnVtYmVyO1xuICBtdXRlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG4gIG1vZGU6ICdzaGlmdCcgfCAnZW5kbGVzcyc7XG4gIHNjb3JlOiBudW1iZXI7XG4gIGxpdmVzOiBudW1iZXI7XG4gIG9yZGVySW5kZXg6IG51bWJlcjtcbiAgb3JkZXJzVG90YWw6IG51bWJlcjtcbiAgZWZmaWNpZW5jeVBjdDogbnVtYmVyO1xuICBzZWxlY3RlZFJlYWdlbnQ6IFJlYWdlbnRJZDtcbiAgcGlwZXR0ZU1sOiBudW1iZXI7XG4gIGZsYXNrU3RvY2tNbDogbnVtYmVyO1xuICBmbGFza1dhdGVyTWw6IG51bWJlcjtcbiAgZmxhc2tUb3RhbE1sOiBudW1iZXI7XG4gIHRhcmdldFZvbHVtZU1sOiBudW1iZXI7XG4gIHRhcmdldE1vbGFyaXR5OiBudW1iZXI7XG4gIHJlcXVpcmVkU3RvY2tNbDogbnVtYmVyO1xuICBjdXJyZW50TW9sYXJpdHk6IG51bWJlcjtcbiAgcHJlc3N1cmU6IG51bWJlcjtcbiAgZml6ekFjdGl2ZTogYm9vbGVhbjtcbiAgcG93ZXJPdXQ6IGJvb2xlYW47XG4gIHBsYXllcjogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZTogR2FtZVN0YXRlU25hcHNob3Q7XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgc3RhcnRTaGlmdD8obW9kZT86ICdzaGlmdCcgfCAnZW5kbGVzcycpOiB2b2lkO1xuICB0cmlnZ2VyRml6ej8oKTogdm9pZDtcbiAgdHJpZ2dlclN1cmdlPygpOiB2b2lkO1xufVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIGdhbWU/OiBHYW1lSGFuZGxlO1xuICAgIHBpbGxvd2ZvcnQ/OiB7XG4gICAgICBzdG9yYWdlPzoge1xuICAgICAgICBnZXQ6IDxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCkgPT4gUHJvbWlzZTxUPjtcbiAgICAgICAgc2V0OiAoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKSA9PiBQcm9taXNlPHZvaWQ+O1xuICAgICAgICBkZWxldGU6IChrZXk6IHN0cmluZykgPT4gUHJvbWlzZTx2b2lkPjtcbiAgICAgICAgb25BdXRvU2F2ZT86IChcbiAgICAgICAgICBjYWxsYmFjazogKCkgPT4gUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgICAgICAgb3B0aW9ucz86IHsgaW50ZXJ2YWxNcz86IG51bWJlciB9XG4gICAgICAgICkgPT4gKCkgPT4gdm9pZDtcbiAgICAgIH07XG4gICAgICBnYW1lcGFkPzoge1xuICAgICAgICBzZXRDb250cm9scz86IChjb25maWc6IHVua25vd24pID0+IHZvaWQ7XG4gICAgICB9O1xuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsYWJBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuXG5leHBvcnQgaW50ZXJmYWNlIExhYkJ1dHRvbk9wdGlvbnMge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgbGFiZWw6IHN0cmluZztcbiAgc3VibGFiZWw/OiBzdHJpbmc7XG4gIGJnQ29sb3I/OiBudW1iZXI7XG4gIGhvdmVyQ29sb3I/OiBudW1iZXI7XG4gIGJvcmRlckNvbG9yPzogbnVtYmVyO1xuICB0ZXh0Q29sb3I/OiBzdHJpbmc7XG4gIGZvbnRTaXplPzogbnVtYmVyO1xuICBmb250RmFtaWx5Pzogc3RyaW5nO1xuICByYWRpdXM/OiBudW1iZXI7XG4gIG9uQ2xpY2s/OiAoKSA9PiB2b2lkO1xuICBvbkRvd24/OiAoKSA9PiB2b2lkO1xuICBvblVwPzogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBMYWJCdXR0b24ge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWJ0ZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBzZXRMYWJlbChsYWJlbDogc3RyaW5nKTogdm9pZDtcbiAgc2V0Q29sb3JzKGJnQ29sb3I6IG51bWJlciwgaG92ZXJDb2xvcj86IG51bWJlciwgYm9yZGVyQ29sb3I/OiBudW1iZXIsIHRleHRDb2xvcj86IHN0cmluZyk6IHZvaWQ7XG4gIHNldEVuYWJsZWQoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHJlc2l6ZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVMYWJCdXR0b24oXG4gIHNjZW5lOiBQaGFzZXIuU2NlbmUsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICBvcHRzOiBMYWJCdXR0b25PcHRpb25zXG4pOiBMYWJCdXR0b24ge1xuICBsZXQgdyA9IG9wdHMud2lkdGg7XG4gIGxldCBoID0gb3B0cy5oZWlnaHQ7XG4gIGxldCBiZ0NvbCA9IG9wdHMuYmdDb2xvciA/PyAweDBmNzY2ZTtcbiAgbGV0IGhvdmVyQ29sID0gb3B0cy5ob3ZlckNvbG9yID8/IDB4MTRiOGE2O1xuICBsZXQgYm9yZGVyQ29sID0gb3B0cy5ib3JkZXJDb2xvciA/PyAweDBkNWM1NjtcbiAgbGV0IHRleHRDb2wgPSBvcHRzLnRleHRDb2xvciA/PyAnI2ZmZmZmZic7XG4gIGNvbnN0IHJhZGl1cyA9IG9wdHMucmFkaXVzID8/IDEwO1xuXG4gIGxldCBpc0hvdmVyZWQgPSBmYWxzZTtcbiAgbGV0IGlzRG93biA9IGZhbHNlO1xuICBsZXQgZW5hYmxlZCA9IHRydWU7XG5cbiAgY29uc3QgY29udGFpbmVyID0gc2NlbmUuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgY29uc3QgYmcgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgY29uc3QgdGV4dCA9IHNjZW5lLmFkZFxuICAgIC50ZXh0KDAsIG9wdHMuc3VibGFiZWwgPyAtNyA6IDAsIG9wdHMubGFiZWwsIHtcbiAgICAgIGZvbnRGYW1pbHk6IG9wdHMuZm9udEZhbWlseSA/PyAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGAke29wdHMuZm9udFNpemUgPz8gMTZ9cHhgLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogdGV4dENvbCxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICB9KVxuICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICBsZXQgc3VidGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCB1bmRlZmluZWQ7XG4gIGlmIChvcHRzLnN1YmxhYmVsKSB7XG4gICAgc3VidGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMTEsIG9wdHMuc3VibGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6IHRleHRDb2wsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwLjg4KTtcbiAgfVxuXG4gIGNvbnN0IGhpdFpvbmUgPSBzY2VuZS5hZGRcbiAgICAuem9uZSgwLCAwLCB3LCBoKVxuICAgIC5zZXRPcmlnaW4oMC41KVxuICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgY29udGFpbmVyLmFkZChbYmcsIHRleHRdKTtcbiAgaWYgKHN1YnRleHQpIGNvbnRhaW5lci5hZGQoc3VidGV4dCk7XG4gIGNvbnRhaW5lci5hZGQoaGl0Wm9uZSk7XG5cbiAgY29uc3QgcmVkcmF3ID0gKCkgPT4ge1xuICAgIGJnLmNsZWFyKCk7XG4gICAgY29uc3QgZmlsbCA9ICFlbmFibGVkID8gMHg5NGEzYjggOiBpc0Rvd24gPyBib3JkZXJDb2wgOiBpc0hvdmVyZWQgPyBob3ZlckNvbCA6IGJnQ29sO1xuICAgIGNvbnN0IHlPZmYgPSBpc0Rvd24gJiYgZW5hYmxlZCA/IDIgOiAwO1xuXG4gICAgLy8gU3VidGxlIGNsaW5pY2FsIGRyb3Agc2hhZG93XG4gICAgaWYgKCFpc0Rvd24gJiYgZW5hYmxlZCkge1xuICAgICAgYmcuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjE2KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiArIDMsIHcsIGgsIHJhZGl1cyk7XG4gICAgfVxuXG4gICAgYmcuZmlsbFN0eWxlKGZpbGwsIDEpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiArIHlPZmYsIHcsIGgsIHJhZGl1cyk7XG4gICAgYmcubGluZVN0eWxlKDIsIGVuYWJsZWQgPyBib3JkZXJDb2wgOiAweDY0NzQ4YiwgMC45NSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyB5T2ZmLCB3LCBoLCByYWRpdXMpO1xuXG4gICAgLy8gVG9wIGNyaXNwIGhpZ2hsaWdodFxuICAgIGJnLmxpbmVTdHlsZSgxLjUsIDB4ZmZmZmZmLCBlbmFibGVkID8gMC4zNSA6IDAuMTUpO1xuICAgIGJnLmxpbmVCZXR3ZWVuKC13IC8gMiArIHJhZGl1cywgLWggLyAyICsgMiArIHlPZmYsIHcgLyAyIC0gcmFkaXVzLCAtaCAvIDIgKyAyICsgeU9mZik7XG5cbiAgICB0ZXh0LnNldFkoKG9wdHMuc3VibGFiZWwgPyAtNyA6IDApICsgeU9mZik7XG4gICAgaWYgKHN1YnRleHQpIHN1YnRleHQuc2V0WSgxMSArIHlPZmYpO1xuICB9O1xuXG4gIHJlZHJhdygpO1xuXG4gIGhpdFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgIGlzSG92ZXJlZCA9IHRydWU7XG4gICAgcmVkcmF3KCk7XG4gIH0pO1xuICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgIGlzSG92ZXJlZCA9IGZhbHNlO1xuICAgIGlmIChpc0Rvd24pIHtcbiAgICAgIGlzRG93biA9IGZhbHNlO1xuICAgICAgb3B0cy5vblVwPy4oKTtcbiAgICB9XG4gICAgcmVkcmF3KCk7XG4gIH0pO1xuICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICBpZiAoIWVuYWJsZWQpIHJldHVybjtcbiAgICBsYWJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlzRG93biA9IHRydWU7XG4gICAgcmVkcmF3KCk7XG4gICAgb3B0cy5vbkRvd24/LigpO1xuICB9KTtcbiAgaGl0Wm9uZS5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgIGlmICghZW5hYmxlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHdhc0Rvd24gPSBpc0Rvd247XG4gICAgaXNEb3duID0gZmFsc2U7XG4gICAgcmVkcmF3KCk7XG4gICAgb3B0cy5vblVwPy4oKTtcbiAgICBpZiAod2FzRG93bikge1xuICAgICAgb3B0cy5vbkNsaWNrPy4oKTtcbiAgICB9XG4gIH0pO1xuXG4gIHJldHVybiB7XG4gICAgY29udGFpbmVyLFxuICAgIGJnLFxuICAgIHRleHQsXG4gICAgc3VidGV4dCxcbiAgICBoaXRab25lLFxuICAgIHNldExhYmVsKGxhYmVsOiBzdHJpbmcpIHtcbiAgICAgIHRleHQuc2V0VGV4dChsYWJlbCk7XG4gICAgfSxcbiAgICBzZXRDb2xvcnMobmV3Qmc6IG51bWJlciwgbmV3SG92ZXI/OiBudW1iZXIsIG5ld0JvcmRlcj86IG51bWJlciwgbmV3VGV4dD86IHN0cmluZykge1xuICAgICAgYmdDb2wgPSBuZXdCZztcbiAgICAgIGlmIChuZXdIb3ZlciAhPT0gdW5kZWZpbmVkKSBob3ZlckNvbCA9IG5ld0hvdmVyO1xuICAgICAgaWYgKG5ld0JvcmRlciAhPT0gdW5kZWZpbmVkKSBib3JkZXJDb2wgPSBuZXdCb3JkZXI7XG4gICAgICBpZiAobmV3VGV4dCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIHRleHRDb2wgPSBuZXdUZXh0O1xuICAgICAgICB0ZXh0LnNldENvbG9yKG5ld1RleHQpO1xuICAgICAgICBpZiAoc3VidGV4dCkgc3VidGV4dC5zZXRDb2xvcihuZXdUZXh0KTtcbiAgICAgIH1cbiAgICAgIHJlZHJhdygpO1xuICAgIH0sXG4gICAgc2V0RW5hYmxlZChuZXh0OiBib29sZWFuKSB7XG4gICAgICBlbmFibGVkID0gbmV4dDtcbiAgICAgIGlmICghZW5hYmxlZCkge1xuICAgICAgICBpc0Rvd24gPSBmYWxzZTtcbiAgICAgICAgaXNIb3ZlcmVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgICByZWRyYXcoKTtcbiAgICB9LFxuICAgIHJlc2l6ZShuZXdXOiBudW1iZXIsIG5ld0g6IG51bWJlcikge1xuICAgICAgdyA9IG5ld1c7XG4gICAgICBoID0gbmV3SDtcbiAgICAgIGhpdFpvbmUuc2V0U2l6ZSh3LCBoKTtcbiAgICAgIHJlZHJhdygpO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBGbGFza1JlbmRlcmVyIH0gZnJvbSAnLi4vZmxhc2tSZW5kZXJlcic7XG5pbXBvcnQgeyBnZW5lcmF0ZU9yZGVyLCBTSElGVF9UT1RBTF9PUkRFUlMgfSBmcm9tICcuLi9vcmRlcnMnO1xuaW1wb3J0IHsgZ2V0Q2FjaGVkU2F2ZSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQmF0Y2hFdmFsdWF0aW9uLFxuICBCYXRjaFZlcmRpY3QsXG4gIExhYk9yZGVyLFxuICBSRUFHRU5UX0xJU1QsXG4gIFJFQUdFTlRTLFxuICBSZWFnZW50SWQsXG4gIFNoaWZ0U3VtbWFyeURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGNyZWF0ZUxhYkJ1dHRvbiwgTGFiQnV0dG9uIH0gZnJvbSAnLi4vdWlIZWxwZXJzJztcblxuaW50ZXJmYWNlIEJvdHRsZVNsb3Qge1xuICBpZDogUmVhZ2VudElkO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0YWdCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0YWdUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbmFtZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBiYXNlWDogbnVtYmVyO1xuICBiYXNlWTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3RlYW1QdWZmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBNb2RlICYgU2hpZnQgcHJvZ3Jlc3Npb25cbiAgcHJpdmF0ZSBtb2RlOiAnc2hpZnQnIHwgJ2VuZGxlc3MnID0gJ3NoaWZ0JztcbiAgcHJpdmF0ZSBvcmRlckluZGV4ID0gMTtcbiAgcHJpdmF0ZSBvcmRlcnNUb3RhbCA9IFNISUZUX1RPVEFMX09SREVSUztcbiAgcHJpdmF0ZSBjdXJyZW50T3JkZXIhOiBMYWJPcmRlcjtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBleGFjdE1hdGNoZXMgPSAwO1xuICBwcml2YXRlIGFjY3VyYWN5U3VtID0gMDtcbiAgcHJpdmF0ZSBvcmRlcnNFdmFsdWF0ZWQgPSAwO1xuICBwcml2YXRlIHJlYWdlbnRXYXN0ZWRNbCA9IDA7XG4gIHByaXZhdGUgZWZmaWNpZW5jeVBjdCA9IDEwMDtcbiAgcHJpdmF0ZSB1c2VkQ2FsY1RoaXNPcmRlciA9IGZhbHNlO1xuXG4gIC8vIE1peGluZyBzdGF0ZVxuICBwcml2YXRlIHNlbGVjdGVkUmVhZ2VudDogUmVhZ2VudElkID0gJ2NvYmFsdCc7XG4gIHByaXZhdGUgZmxhc2tSZWFnZW50OiBSZWFnZW50SWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmbGFza1N0b2NrTWwgPSAwO1xuICBwcml2YXRlIGZsYXNrV2F0ZXJNbCA9IDA7XG4gIHByaXZhdGUgZmxhc2tTdG9ja01vbGFyaXR5ID0gMi4wO1xuICBwcml2YXRlIHBpcGV0dGVTZXRNbCA9IDIwLjA7XG4gIHByaXZhdGUgcGlwZXR0ZUJ1c3kgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb3VyaW5nV2F0ZXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSB2ZXJkaWN0T3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGNhbGNPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgb3JkZXJFbGFwc2VkU2VjID0gMDtcblxuICAvLyBEeW5hbWljIEhhemFyZHNcbiAgcHJpdmF0ZSBmaXp6QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZml6elRpbWVyID0gMDtcbiAgcHJpdmF0ZSBuZXh0Rml6ekRlbGF5ID0gODtcbiAgcHJpdmF0ZSBwcmVzc3VyZSA9IDA7IC8vIDAgLi4gMTAwXG4gIHByaXZhdGUgZml6elNvdW5kQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHN0ZWFtUHVmZnM6IFN0ZWFtUHVmZltdID0gW107XG5cbiAgcHJpdmF0ZSBwb3dlck91dCA9IGZhbHNlO1xuICBwcml2YXRlIHN1cmdlVGltZXIgPSAwO1xuICBwcml2YXRlIG5leHRTdXJnZURlbGF5ID0gMTI7XG4gIHByaXZhdGUgc3VyZ2VGbGlja2VyVGltZXIgPSAwO1xuXG4gIC8vIFNjZW5lIERpc3BsYXkgT2JqZWN0c1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGh1ZEJhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRPcmRlclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRFZmZUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNhbGNUb2dnbGVCdG4hOiBMYWJCdXR0b247XG4gIHByaXZhdGUgbXV0ZUJ0biE6IExhYkJ1dHRvbjtcbiAgcHJpdmF0ZSBlbmRTaGlmdEJ0biE6IExhYkJ1dHRvbjtcblxuICAvLyBPcmRlciBDbGlwYm9hcmRcbiAgcHJpdmF0ZSBjbGlwR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNsaXBIZWFkZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjbGlwUmVhZ2VudEJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2xpcFNwZWNzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2xpcEhhemFyZE5vdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBCb3R0bGVzICYgUGlwZXR0ZVxuICBwcml2YXRlIGJvdHRsZXM6IEJvdHRsZVNsb3RbXSA9IFtdO1xuICBwcml2YXRlIHBpcGV0dGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGlwZXR0ZUxpcXVpZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaXBldHRlUGFuZWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGlwZXR0ZVJlYWRvdXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGVwQnRuczogTGFiQnV0dG9uW10gPSBbXTtcbiAgcHJpdmF0ZSBkaXNwZW5zZUJ0biE6IExhYkJ1dHRvbjtcbiAgcHJpdmF0ZSByaW5zZUJ0biE6IExhYkJ1dHRvbjtcblxuICAvLyBGbGFzayAmIFdhdGVyXG4gIHByaXZhdGUgZmxhc2shOiBGbGFza1JlbmRlcmVyO1xuICBwcml2YXRlIHdhdGVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdhdGVyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwb3VyQnRuITogTGFiQnV0dG9uO1xuICBwcml2YXRlIGRyb3BCdG4hOiBMYWJCdXR0b247XG5cbiAgLy8gU3BlY3Ryb3Bob3RvbWV0ZXJcbiAgcHJpdmF0ZSBzcGVjdHJvU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNwZWN0cm9HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BlY3Ryb1RpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3BlY3Ryb01vbGFyaXR5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNwZWN0cm9Wb2x1bWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3BlY3Ryb1N0YXR1c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdWJtaXRCdG4hOiBMYWJCdXR0b247XG5cbiAgLy8gSGF6YXJkcyBVSVxuICBwcml2YXRlIGhhemFyZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2YWx2ZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB2YWx2ZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJlc3N1cmVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdlblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZW5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1cmdlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgc3VyZ2VCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGVhbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBUb2FzdCAvIEZsb2F0aW5nIEZlZWRiYWNrXG4gIHByaXZhdGUgdG9hc3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG5cbiAgLy8gVmVyZGljdCBNb2RhbFxuICBwcml2YXRlIHZlcmRpY3RDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHZlcmRpY3RCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2ZXJkaWN0VGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2ZXJkaWN0RGV0YWlsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdmVyZGljdE1hdGghOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2ZXJkaWN0UHJpbWFyeUJ0biE6IExhYkJ1dHRvbjtcbiAgcHJpdmF0ZSB2ZXJkaWN0U2Vjb25kYXJ5QnRuITogTGFiQnV0dG9uO1xuICBwcml2YXRlIGxhc3RFdmFsOiBCYXRjaEV2YWx1YXRpb24gfCBudWxsID0gbnVsbDtcblxuICAvLyBGb3JtdWxhICsgTWluaS1DYWxjdWxhdG9yIERyYXdlclxuICBwcml2YXRlIGNhbGNDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNhbGNCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjYWxjRGlzcGxheVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjYWxjRXhwciA9ICcnO1xuXG4gIC8vIExheW91dCBjYWNoZVxuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSBjb21wYWN0ID0gZmFsc2U7XG4gIHByaXZhdGUgc3BlY3Ryb1JlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDAsIGg6IDAgfTtcbiAgcHJpdmF0ZSBoYXphcmRSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiAwLCBoOiAwIH07XG4gIHByaXZhdGUgcGlwZXR0ZVJlc3RQb3MgPSB7IHg6IDQwMCwgeTogMjYwIH07XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZUhhbmRsZXI/OiAoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBzcGFjZUtleT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0xhYlNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBtb2RlPzogJ3NoaWZ0JyB8ICdlbmRsZXNzJyB9KTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gZGF0YT8ubW9kZSA/PyAnc2hpZnQnO1xuICAgIHRoaXMub3JkZXJJbmRleCA9IDE7XG4gICAgdGhpcy5vcmRlcnNUb3RhbCA9IHRoaXMubW9kZSA9PT0gJ3NoaWZ0JyA/IFNISUZUX1RPVEFMX09SREVSUyA6IDk5OTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5leGFjdE1hdGNoZXMgPSAwO1xuICAgIHRoaXMuYWNjdXJhY3lTdW0gPSAwO1xuICAgIHRoaXMub3JkZXJzRXZhbHVhdGVkID0gMDtcbiAgICB0aGlzLnJlYWdlbnRXYXN0ZWRNbCA9IDA7XG4gICAgdGhpcy5lZmZpY2llbmN5UGN0ID0gMTAwO1xuICAgIHRoaXMudXNlZENhbGNUaGlzT3JkZXIgPSBmYWxzZTtcblxuICAgIHRoaXMuc2VsZWN0ZWRSZWFnZW50ID0gJ2NvYmFsdCc7XG4gICAgdGhpcy5mbGFza1JlYWdlbnQgPSBudWxsO1xuICAgIHRoaXMuZmxhc2tTdG9ja01sID0gMDtcbiAgICB0aGlzLmZsYXNrV2F0ZXJNbCA9IDA7XG4gICAgdGhpcy5waXBldHRlU2V0TWwgPSAyMC4wO1xuICAgIHRoaXMucGlwZXR0ZUJ1c3kgPSBmYWxzZTtcbiAgICB0aGlzLnBvdXJpbmdXYXRlciA9IGZhbHNlO1xuICAgIHRoaXMudmVyZGljdE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmNhbGNPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5jYWxjRXhwciA9ICcnO1xuXG4gICAgdGhpcy5maXp6QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wcmVzc3VyZSA9IDA7XG4gICAgdGhpcy5zdGVhbVB1ZmZzID0gW107XG4gICAgdGhpcy5wb3dlck91dCA9IGZhbHNlO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDA7XG4gICAgdGhpcy5sYXN0RXZhbCA9IG51bGw7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGxhYkF1ZGlvLmJpbmQodGhpcyk7XG4gICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2JlbmNoJykuc2V0RGVwdGgoMCk7XG5cbiAgICB0aGlzLmNyZWF0ZVRvcEh1ZCgpO1xuICAgIHRoaXMuY3JlYXRlQ2xpcGJvYXJkKCk7XG4gICAgdGhpcy5jcmVhdGVTdG9ja0JvdHRsZXMoKTtcbiAgICB0aGlzLmNyZWF0ZUZsYXNrQW5kV2F0ZXIoKTtcbiAgICB0aGlzLmNyZWF0ZVBpcGV0dGVTdGF0aW9uKCk7XG4gICAgdGhpcy5jcmVhdGVTcGVjdHJvcGhvdG9tZXRlcigpO1xuICAgIHRoaXMuY3JlYXRlSGF6YXJkU3RhdGlvbigpO1xuICAgIHRoaXMuY3JlYXRlVmVyZGljdE1vZGFsKCk7XG4gICAgdGhpcy5jcmVhdGVDYWxjRHJhd2VyKCk7XG5cbiAgICB0aGlzLnRvYXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBmNGM1YycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTQsIHk6IDYgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg4NSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuc3BhY2VLZXkgPSB0aGlzLmlucHV0LmtleWJvYXJkPy5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1WJywgKCkgPT4gdGhpcy5vblZlbnRWYWx2ZUNsaWNrKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUcnLCAoKSA9PiB0aGlzLm9uR2VuZXJhdG9yQ2xpY2soKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVVAnLCAoKSA9PiB0aGlzLmFkanVzdFBpcGV0dGUoMSkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLURPV04nLCAoKSA9PiB0aGlzLmFkanVzdFBpcGV0dGUoLTEpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1SSUdIVCcsICgpID0+IHRoaXMuYWRqdXN0UGlwZXR0ZSgwLjUpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1MRUZUJywgKCkgPT4gdGhpcy5hZGp1c3RQaXBldHRlKC0wLjUpKTtcblxuICAgIC8vIFN0b3Agd2F0ZXIgcG91cmluZyBpZiBwb2ludGVyIHJlbGVhc2VkIGFueXdoZXJlXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucG91cmluZ1dhdGVyKSB7XG4gICAgICAgIHRoaXMuc2V0UG91cmluZ1dhdGVyKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0IGZpcnN0IHNvIGJvdHRsZS9mbGFzayBhbmNob3JzIGV4aXN0IGJlZm9yZSBsb2FkT3JkZXIgcG9zaXRpb25zIHBpcGV0dGVcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIExvYWQgZmlyc3Qgb3JkZXJcbiAgICB0aGlzLmxvYWRPcmRlcigxKTtcblxuICAgIHRoaXMub25SZXNpemVIYW5kbGVyID0gKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoc2l6ZS53aWR0aCwgc2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgLy8gUmVnaXN0ZXIgYXV0by1zYXZlXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB7XG4gICAgICBjb25zdCBwcmV2ID0gZ2V0Q2FjaGVkU2F2ZSgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgYmVzdFNoaWZ0U2NvcmU6XG4gICAgICAgICAgdGhpcy5tb2RlID09PSAnc2hpZnQnID8gTWF0aC5tYXgocHJldi5iZXN0U2hpZnRTY29yZSwgdGhpcy5zY29yZSkgOiBwcmV2LmJlc3RTaGlmdFNjb3JlLFxuICAgICAgICBiZXN0RW5kbGVzc1Njb3JlOlxuICAgICAgICAgIHRoaXMubW9kZSA9PT0gJ2VuZGxlc3MnXG4gICAgICAgICAgICA/IE1hdGgubWF4KHByZXYuYmVzdEVuZGxlc3NTY29yZSwgdGhpcy5zY29yZSlcbiAgICAgICAgICAgIDogcHJldi5iZXN0RW5kbGVzc1Njb3JlLFxuICAgICAgfTtcbiAgICB9KTtcblxuICAgIC8vIEJpbmQgd2luZG93LmdhbWUgZGVidWcvc2ltIGhlbHBlcnNcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnRyaWdnZXJGaXp6ID0gKCkgPT4gdGhpcy5hY3RpdmF0ZUZpenooKTtcbiAgICAgIHdpbmRvdy5nYW1lLnRyaWdnZXJTdXJnZSA9ICgpID0+IHRoaXMuYWN0aXZhdGVQb3dlclN1cmdlKCk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGxhYkF1ZGlvLnN0b3BXYXRlclBvdXIoKTtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZmxhc2suZGVzdHJveSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUb3BIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRCYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQ1KTtcblxuICAgIHRoaXMuaHVkT3JkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPUkRFUiAxLzYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwYjNiNDknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDQ2KTtcblxuICAgIHRoaXMuaHVkU2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRTogMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjMGY3NjZlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg0Nik7XG5cbiAgICB0aGlzLmh1ZEVmZlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VGRklDSUVOQ1k6IDEwMCUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzA0Nzg1NycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNDYpO1xuXG4gICAgdGhpcy5odWRTdHJlYWtUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVFJFQUs6IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzFkNGVkOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNDYpO1xuXG4gICAgdGhpcy5jYWxjVG9nZ2xlQnRuID0gY3JlYXRlTGFiQnV0dG9uKHRoaXMsIDAsIDAsIHtcbiAgICAgIHdpZHRoOiAxMTIsXG4gICAgICBoZWlnaHQ6IDMyLFxuICAgICAgbGFiZWw6ICdNXHUyMDgxVlx1MjA4MSBDQUxDJyxcbiAgICAgIGJnQ29sb3I6IDB4ZTBmMmZlLFxuICAgICAgaG92ZXJDb2xvcjogMHhiYWU2ZmQsXG4gICAgICBib3JkZXJDb2xvcjogMHgwMjg0YzcsXG4gICAgICB0ZXh0Q29sb3I6ICcjMGM0YTZlJyxcbiAgICAgIGZvbnRTaXplOiAxMyxcbiAgICAgIHJhZGl1czogOCxcbiAgICAgIG9uQ2xpY2s6ICgpID0+IHtcbiAgICAgICAgbGFiQXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjUpO1xuICAgICAgICB0aGlzLnRvZ2dsZUNhbGMoIXRoaXMuY2FsY09wZW4pO1xuICAgICAgfSxcbiAgICB9KTtcbiAgICB0aGlzLmNhbGNUb2dnbGVCdG4uY29udGFpbmVyLnNldERlcHRoKDQ3KTtcblxuICAgIHRoaXMubXV0ZUJ0biA9IGNyZWF0ZUxhYkJ1dHRvbih0aGlzLCAwLCAwLCB7XG4gICAgICB3aWR0aDogNzgsXG4gICAgICBoZWlnaHQ6IDMyLFxuICAgICAgbGFiZWw6IGxhYkF1ZGlvLmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdTRlggT04nLFxuICAgICAgYmdDb2xvcjogMHhmMGZkZmEsXG4gICAgICBob3ZlckNvbG9yOiAweGNjZmJmMSxcbiAgICAgIGJvcmRlckNvbG9yOiAweDBmNzY2ZSxcbiAgICAgIHRleHRDb2xvcjogJyMwZjRjNWMnLFxuICAgICAgZm9udFNpemU6IDEyLFxuICAgICAgcmFkaXVzOiA4LFxuICAgICAgb25DbGljazogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IGxhYkF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5tdXRlQnRuLnNldExhYmVsKG11dGVkID8gJ01VVEUnIDogJ1NGWCBPTicpO1xuICAgICAgICBpZiAoIW11dGVkKSBsYWJBdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMubXV0ZUJ0bi5jb250YWluZXIuc2V0RGVwdGgoNDcpO1xuXG4gICAgdGhpcy5lbmRTaGlmdEJ0biA9IGNyZWF0ZUxhYkJ1dHRvbih0aGlzLCAwLCAwLCB7XG4gICAgICB3aWR0aDogODIsXG4gICAgICBoZWlnaHQ6IDMyLFxuICAgICAgbGFiZWw6ICdGSU5JU0gnLFxuICAgICAgYmdDb2xvcjogMHhmZWUyZTIsXG4gICAgICBob3ZlckNvbG9yOiAweGZlY2FjYSxcbiAgICAgIGJvcmRlckNvbG9yOiAweGRjMjYyNixcbiAgICAgIHRleHRDb2xvcjogJyM5OTFiMWInLFxuICAgICAgZm9udFNpemU6IDEyLFxuICAgICAgcmFkaXVzOiA4LFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5maW5pc2hTaGlmdCgpLFxuICAgIH0pO1xuICAgIHRoaXMuZW5kU2hpZnRCdG4uY29udGFpbmVyLnNldERlcHRoKDQ3KTtcbiAgICB0aGlzLmVuZFNoaWZ0QnRuLmNvbnRhaW5lci5zZXRWaXNpYmxlKHRoaXMubW9kZSA9PT0gJ2VuZGxlc3MnKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ2xpcGJvYXJkKCk6IHZvaWQge1xuICAgIHRoaXMuY2xpcEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjUpO1xuICAgIHRoaXMuY2xpcEhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnT1JERVIgUlgtMTE3IFx1MjAyMiBJViBEUklQJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNik7XG5cbiAgICB0aGlzLmNsaXBSZWFnZW50QmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NPQkFMVCBCTFVFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFlNmJmZicsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDI2KTtcblxuICAgIHRoaXMuY2xpcFNwZWNzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzBmMjkzNycsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgyNik7XG5cbiAgICB0aGlzLmNsaXBIYXphcmROb3RlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNiNDUzMDknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDI2KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU3RvY2tCb3R0bGVzKCk6IHZvaWQge1xuICAgIHRoaXMuYm90dGxlcyA9IFJFQUdFTlRfTElTVC5tYXAoKGlkKSA9PiB7XG4gICAgICBjb25zdCBzcGVjID0gUkVBR0VOVFNbaWRdO1xuICAgICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTMpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsIHNwZWMuYm90dGxlS2V5KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgLnNldERlcHRoKDE1KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb25zdCB0YWdCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuICAgICAgY29uc3QgdGFnVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcyLjAgTScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMGYxNzJhJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNyk7XG5cbiAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgc3BlYy5uYW1lLnNwbGl0KCcgJylbMF0udG9VcHBlckNhc2UoKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogc3BlYy5jc3NDb2xvcixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNyk7XG5cbiAgICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnZlcmRpY3RPcGVuIHx8IHRoaXMucGlwZXR0ZUJ1c3kpIHJldHVybjtcbiAgICAgICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zZWxlY3RSZWFnZW50KGlkKTtcbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4geyBpZCwgc3ByaXRlLCByaW5nLCB0YWdCZywgdGFnVGV4dCwgbmFtZVRleHQsIGJhc2VYOiAwLCBiYXNlWTogMCB9O1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVGbGFza0FuZFdhdGVyKCk6IHZvaWQge1xuICAgIHRoaXMuZmxhc2sgPSBuZXcgRmxhc2tSZW5kZXJlcih0aGlzKTtcblxuICAgIHRoaXMud2F0ZXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd3YXRlcl9kaXNwZW5zZXInKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMTUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy53YXRlckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdESVNUSUxMRUQgSFx1MjA4Mk8nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwMzY5YTEnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZTBmMmZlJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTcpO1xuXG4gICAgdGhpcy53YXRlclNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy52ZXJkaWN0T3BlbiB8fCB0aGlzLnBpcGV0dGVCdXN5KSByZXR1cm47XG4gICAgICBsYWJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zZXRQb3VyaW5nV2F0ZXIodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBvdXJCdG4gPSBjcmVhdGVMYWJCdXR0b24odGhpcywgMCwgMCwge1xuICAgICAgd2lkdGg6IDE1MixcbiAgICAgIGhlaWdodDogNDQsXG4gICAgICBsYWJlbDogJ0hPTEQ6IEFERCBIXHUyMDgyTycsXG4gICAgICBiZ0NvbG9yOiAweDAyODRjNyxcbiAgICAgIGhvdmVyQ29sb3I6IDB4MGVhNWU5LFxuICAgICAgYm9yZGVyQ29sb3I6IDB4MDM2OWExLFxuICAgICAgZm9udFNpemU6IDE0LFxuICAgICAgb25Eb3duOiAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy52ZXJkaWN0T3BlbiAmJiAhdGhpcy5waXBldHRlQnVzeSkge1xuICAgICAgICAgIHRoaXMuc2V0UG91cmluZ1dhdGVyKHRydWUpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25VcDogKCkgPT4ge1xuICAgICAgICB0aGlzLnNldFBvdXJpbmdXYXRlcihmYWxzZSk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMucG91ckJ0bi5jb250YWluZXIuc2V0RGVwdGgoMzApO1xuXG4gICAgdGhpcy5kcm9wQnRuID0gY3JlYXRlTGFiQnV0dG9uKHRoaXMsIDAsIDAsIHtcbiAgICAgIHdpZHRoOiAxMTIsXG4gICAgICBoZWlnaHQ6IDQ0LFxuICAgICAgbGFiZWw6ICcrMC41IG1MIERST1AnLFxuICAgICAgYmdDb2xvcjogMHhlMGYyZmUsXG4gICAgICBob3ZlckNvbG9yOiAweGJhZTZmZCxcbiAgICAgIGJvcmRlckNvbG9yOiAweDAyODRjNyxcbiAgICAgIHRleHRDb2xvcjogJyMwYzRhNmUnLFxuICAgICAgZm9udFNpemU6IDEyLFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5hZGRGaW5lV2F0ZXJEcm9wKCksXG4gICAgfSk7XG4gICAgdGhpcy5kcm9wQnRuLmNvbnRhaW5lci5zZXREZXB0aCgzMCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBpcGV0dGVTdGF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMucGlwZXR0ZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3BpcGV0dGUnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyOCk7XG4gICAgdGhpcy5waXBldHRlTGlxdWlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNyk7XG5cbiAgICB0aGlzLnBpcGV0dGVQYW5lbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjUpO1xuICAgIHRoaXMucGlwZXR0ZVJlYWRvdXQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BJUEVUVEUgVlx1MjA4MTogMjAuMCBtTCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMGIzYjQ5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNik7XG5cbiAgICBjb25zdCBkZWx0YXMgPSBbLTEwLCAtMSwgLTAuNSwgMC41LCAxLCAxMF07XG4gICAgdGhpcy5zdGVwQnRucyA9IGRlbHRhcy5tYXAoKGQpID0+IHtcbiAgICAgIGNvbnN0IGxhYmVsID0gZCA+IDAgPyBgKyR7ZH1gIDogYCR7ZH1gO1xuICAgICAgY29uc3QgYnRuID0gY3JlYXRlTGFiQnV0dG9uKHRoaXMsIDAsIDAsIHtcbiAgICAgICAgd2lkdGg6IDQ0LFxuICAgICAgICBoZWlnaHQ6IDM0LFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgYmdDb2xvcjogZCA8IDAgPyAweGYxZjVmOSA6IDB4ZWNmZGY1LFxuICAgICAgICBob3ZlckNvbG9yOiBkIDwgMCA/IDB4ZTJlOGYwIDogMHhkMWZhZTUsXG4gICAgICAgIGJvcmRlckNvbG9yOiBkIDwgMCA/IDB4NjQ3NDhiIDogMHgwNTk2NjksXG4gICAgICAgIHRleHRDb2xvcjogZCA8IDAgPyAnIzMzNDE1NScgOiAnIzA2NWY0NicsXG4gICAgICAgIGZvbnRTaXplOiAxMyxcbiAgICAgICAgcmFkaXVzOiA3LFxuICAgICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLmFkanVzdFBpcGV0dGUoZCksXG4gICAgICB9KTtcbiAgICAgIGJ0bi5jb250YWluZXIuc2V0RGVwdGgoMzApO1xuICAgICAgcmV0dXJuIGJ0bjtcbiAgICB9KTtcblxuICAgIHRoaXMuZGlzcGVuc2VCdG4gPSBjcmVhdGVMYWJCdXR0b24odGhpcywgMCwgMCwge1xuICAgICAgd2lkdGg6IDE3NCxcbiAgICAgIGhlaWdodDogNDQsXG4gICAgICBsYWJlbDogJ0RSQVcgJiBESVNQRU5TRScsXG4gICAgICBiZ0NvbG9yOiAweDBmNzY2ZSxcbiAgICAgIGhvdmVyQ29sb3I6IDB4MTRiOGE2LFxuICAgICAgYm9yZGVyQ29sb3I6IDB4MGE1MzRkLFxuICAgICAgZm9udFNpemU6IDE0LFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5kaXNwZW5zZVN0b2NrKCksXG4gICAgfSk7XG4gICAgdGhpcy5kaXNwZW5zZUJ0bi5jb250YWluZXIuc2V0RGVwdGgoMzApO1xuXG4gICAgdGhpcy5yaW5zZUJ0biA9IGNyZWF0ZUxhYkJ1dHRvbih0aGlzLCAwLCAwLCB7XG4gICAgICB3aWR0aDogOTYsXG4gICAgICBoZWlnaHQ6IDQ0LFxuICAgICAgbGFiZWw6ICdSSU5TRScsXG4gICAgICBiZ0NvbG9yOiAweGZlZjJmMixcbiAgICAgIGhvdmVyQ29sb3I6IDB4ZmVlMmUyLFxuICAgICAgYm9yZGVyQ29sb3I6IDB4ZGMyNjI2LFxuICAgICAgdGV4dENvbG9yOiAnI2I5MWMxYycsXG4gICAgICBmb250U2l6ZTogMTMsXG4gICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLnJpbnNlRmxhc2soZmFsc2UpLFxuICAgIH0pO1xuICAgIHRoaXMucmluc2VCdG4uY29udGFpbmVyLnNldERlcHRoKDMwKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU3BlY3Ryb3Bob3RvbWV0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zcGVjdHJvU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc3BlY3Ryb3Bob3RvbWV0ZXInKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuXG4gICAgdGhpcy5zcGVjdHJvR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNSk7XG5cbiAgICB0aGlzLnNwZWN0cm9UaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1BFQ1RST1BIT1RPTUVURVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM2N2U4ZjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDI2KTtcblxuICAgIHRoaXMuc3BlY3Ryb01vbGFyaXR5VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTTogMC4wMDAgTScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNik7XG5cbiAgICB0aGlzLnNwZWN0cm9Wb2x1bWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdWT0w6IDAuMCAvIDEwMCBtTCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNik7XG5cbiAgICB0aGlzLnNwZWN0cm9TdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdSRUFEWSBcdTIwMTQgQUREIFNUT0NLJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNik7XG5cbiAgICB0aGlzLnN1Ym1pdEJ0biA9IGNyZWF0ZUxhYkJ1dHRvbih0aGlzLCAwLCAwLCB7XG4gICAgICB3aWR0aDogMjEwLFxuICAgICAgaGVpZ2h0OiA0NixcbiAgICAgIGxhYmVsOiAnQU5BTFlaRSAmIFNVQk1JVCcsXG4gICAgICBiZ0NvbG9yOiAweDA1OTY2OSxcbiAgICAgIGhvdmVyQ29sb3I6IDB4MTBiOTgxLFxuICAgICAgYm9yZGVyQ29sb3I6IDB4MDQ3ODU3LFxuICAgICAgZm9udFNpemU6IDE1LFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5zdWJtaXRCYXRjaCgpLFxuICAgIH0pO1xuICAgIHRoaXMuc3VibWl0QnRuLmNvbnRhaW5lci5zZXREZXB0aCgzMCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUhhemFyZFN0YXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5oYXphcmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLnN0ZWFtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2MCk7XG5cbiAgICB0aGlzLnZhbHZlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAndmVudF92YWx2ZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI3KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMudmFsdmVTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMub25WZW50VmFsdmVDbGljaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy52YWx2ZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdWRU5UIFtWXScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzk5MWIxYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjgpO1xuXG4gICAgdGhpcy5wcmVzc3VyZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQU0k6IDAlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyMzMzQxNTUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI4KTtcblxuICAgIHRoaXMuZ2VuU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnZ2VuZXJhdG9yX3N3aXRjaCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDU3KSAvLyBBYm92ZSBzdXJnZSBvdmVybGF5IHNvIHBsYXllciBjYW4gY2xlYXJseSBzZWUgYW5kIGNsaWNrIGl0IGR1cmluZyBibGFja291dCFcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmdlblNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5vbkdlbmVyYXRvckNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdlbkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQT1dFUiBPSycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzA2NWY0NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNTgpO1xuXG4gICAgdGhpcy5zdXJnZU92ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgwNzE1MjEsIDApXG4gICAgICAuc2V0RGVwdGgoNTIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnN1cmdlQmFubmVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI2QTEgUE9XRVIgU1VSR0UgXHUyMDE0IEFDVElWQVRFIEJBQ0tVUCBHRU5FUkFUT1IgW0ddJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzdjMmQxMicsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTQsIHk6IDYgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg1OSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVmVyZGljdE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMudmVyZGljdENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg5MCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy52ZXJkaWN0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudmVyZGljdFRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMDQsICdFWEFDVCBNQVRDSCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjhweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwNDc4NTcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudmVyZGljdERldGFpbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNDQsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzFlMjkzYicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDQ0MCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudmVyZGljdE1hdGggPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjYsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzBmNGM1YycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmMGZkZmEnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEyLCB5OiA4IH0sXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnZlcmRpY3RQcmltYXJ5QnRuID0gY3JlYXRlTGFiQnV0dG9uKHRoaXMsIDkwLCAxMDIsIHtcbiAgICAgIHdpZHRoOiAxNzAsXG4gICAgICBoZWlnaHQ6IDQ0LFxuICAgICAgbGFiZWw6ICdORVhUIE9SREVSJyxcbiAgICAgIGJnQ29sb3I6IDB4MGY3NjZlLFxuICAgICAgaG92ZXJDb2xvcjogMHgxNGI4YTYsXG4gICAgICBib3JkZXJDb2xvcjogMHgwYTUzNGQsXG4gICAgICBmb250U2l6ZTogMTUsXG4gICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLm9uVmVyZGljdENvbnRpbnVlKCksXG4gICAgfSk7XG5cbiAgICB0aGlzLnZlcmRpY3RTZWNvbmRhcnlCdG4gPSBjcmVhdGVMYWJCdXR0b24odGhpcywgLTk1LCAxMDIsIHtcbiAgICAgIHdpZHRoOiAxNTAsXG4gICAgICBoZWlnaHQ6IDQ0LFxuICAgICAgbGFiZWw6ICdSRVRSWSBCQVRDSCcsXG4gICAgICBiZ0NvbG9yOiAweGYxZjVmOSxcbiAgICAgIGhvdmVyQ29sb3I6IDB4ZTJlOGYwLFxuICAgICAgYm9yZGVyQ29sb3I6IDB4NjQ3NDhiLFxuICAgICAgdGV4dENvbG9yOiAnIzFlMjkzYicsXG4gICAgICBmb250U2l6ZTogMTQsXG4gICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLm9uVmVyZGljdFJldHJ5KCksXG4gICAgfSk7XG5cbiAgICB0aGlzLnZlcmRpY3RDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMudmVyZGljdEJnLFxuICAgICAgdGhpcy52ZXJkaWN0VGl0bGUsXG4gICAgICB0aGlzLnZlcmRpY3REZXRhaWwsXG4gICAgICB0aGlzLnZlcmRpY3RNYXRoLFxuICAgICAgdGhpcy52ZXJkaWN0UHJpbWFyeUJ0bi5jb250YWluZXIsXG4gICAgICB0aGlzLnZlcmRpY3RTZWNvbmRhcnlCdG4uY29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDYWxjRHJhd2VyKCk6IHZvaWQge1xuICAgIHRoaXMuY2FsY0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg4MCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jYWxjQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHcgPSAyMzI7XG4gICAgY29uc3QgaCA9IDI5NDtcbiAgICB0aGlzLmNhbGNCZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTcpO1xuICAgIHRoaXMuY2FsY0JnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTQpO1xuICAgIHRoaXMuY2FsY0JnLmxpbmVTdHlsZSgyLjUsIDB4MDI4NGM3LCAwLjk1KTtcbiAgICB0aGlzLmNhbGNCZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTQpO1xuXG4gICAgY29uc3QgZm9ybXVsYVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWggLyAyICsgMjIsICdNXHUyMDgxXHUwMEI3Vlx1MjA4MSA9IE1cdTIwODJcdTAwQjdWXHUyMDgyXFxuVlx1MjA4MSA9IChNXHUyMDgyIFx1MDBENyBWXHUyMDgyKSAvIE1cdTIwODEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzAzNjlhMScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmNhbGNCZy5maWxsU3R5bGUoMHgwZjE3MmEsIDEpO1xuICAgIHRoaXMuY2FsY0JnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyAxMiwgLWggLyAyICsgNDgsIHcgLSAyNCwgMzQsIDYpO1xuXG4gICAgdGhpcy5jYWxjRGlzcGxheVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIgLSAyMCwgLWggLyAyICsgNjUsICcwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMuY2FsY0NvbnRhaW5lci5hZGQoW3RoaXMuY2FsY0JnLCBmb3JtdWxhVGV4dCwgdGhpcy5jYWxjRGlzcGxheVRleHRdKTtcblxuICAgIGNvbnN0IGtleXMgPSBbXG4gICAgICBbJzcnLCAnOCcsICc5JywgJy8nXSxcbiAgICAgIFsnNCcsICc1JywgJzYnLCAnKiddLFxuICAgICAgWycxJywgJzInLCAnMycsICctJ10sXG4gICAgICBbJ0MnLCAnMCcsICcuJywgJz0nXSxcbiAgICBdO1xuICAgIGNvbnN0IHN0YXJ0WSA9IC1oIC8gMiArIDEwNjtcbiAgICBjb25zdCBjZWxsVyA9IDQ4O1xuICAgIGNvbnN0IGNlbGxIID0gMzg7XG4gICAgY29uc3QgZ2FwID0gNjtcblxuICAgIGtleXMuZm9yRWFjaCgocm93LCBySWR4KSA9PiB7XG4gICAgICByb3cuZm9yRWFjaCgoa2V5LCBjSWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGt4ID0gLSgoMyAqIChjZWxsVyArIGdhcCkpIC8gMikgKyBjSWR4ICogKGNlbGxXICsgZ2FwKTtcbiAgICAgICAgY29uc3Qga3kgPSBzdGFydFkgKyBySWR4ICogKGNlbGxIICsgZ2FwKTtcbiAgICAgICAgY29uc3QgaXNPcCA9IFsnLycsICcqJywgJy0nLCAnPScsICdDJ10uaW5jbHVkZXMoa2V5KTtcbiAgICAgICAgY29uc3QgYnRuID0gY3JlYXRlTGFiQnV0dG9uKHRoaXMsIGt4LCBreSwge1xuICAgICAgICAgIHdpZHRoOiBjZWxsVyxcbiAgICAgICAgICBoZWlnaHQ6IGNlbGxILFxuICAgICAgICAgIGxhYmVsOiBrZXksXG4gICAgICAgICAgYmdDb2xvcjoga2V5ID09PSAnPScgPyAweDBmNzY2ZSA6IGlzT3AgPyAweGUwZjJmZSA6IDB4ZjhmYWZjLFxuICAgICAgICAgIGhvdmVyQ29sb3I6IGtleSA9PT0gJz0nID8gMHgxNGI4YTYgOiAweGJhZTZmZCxcbiAgICAgICAgICBib3JkZXJDb2xvcjoga2V5ID09PSAnPScgPyAweDBhNTM0ZCA6IDB4OTRhM2I4LFxuICAgICAgICAgIHRleHRDb2xvcjoga2V5ID09PSAnPScgPyAnI2ZmZmZmZicgOiAnIzBmMTcyYScsXG4gICAgICAgICAgZm9udFNpemU6IDE1LFxuICAgICAgICAgIHJhZGl1czogNyxcbiAgICAgICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLm9uQ2FsY0tleShrZXkpLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5jYWxjQ29udGFpbmVyLmFkZChidG4uY29udGFpbmVyKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgY2xvc2VCdG4gPSBjcmVhdGVMYWJCdXR0b24odGhpcywgMCwgaCAvIDIgLSAyMiwge1xuICAgICAgd2lkdGg6IDExMCxcbiAgICAgIGhlaWdodDogMjgsXG4gICAgICBsYWJlbDogJ0NMT1NFJyxcbiAgICAgIGJnQ29sb3I6IDB4ZjFmNWY5LFxuICAgICAgaG92ZXJDb2xvcjogMHhlMmU4ZjAsXG4gICAgICBib3JkZXJDb2xvcjogMHg2NDc0OGIsXG4gICAgICB0ZXh0Q29sb3I6ICcjMzM0MTU1JyxcbiAgICAgIGZvbnRTaXplOiAxMixcbiAgICAgIHJhZGl1czogNixcbiAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMudG9nZ2xlQ2FsYyhmYWxzZSksXG4gICAgfSk7XG4gICAgdGhpcy5jYWxjQ29udGFpbmVyLmFkZChjbG9zZUJ0bi5jb250YWluZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBvbkNhbGNLZXkoa2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBsYWJBdWRpby5wbGF5KCdwaXBldHRlX2NsaWNrJywgMC4zNSk7XG4gICAgaWYgKGtleSA9PT0gJ0MnKSB7XG4gICAgICB0aGlzLmNhbGNFeHByID0gJyc7XG4gICAgICB0aGlzLmNhbGNEaXNwbGF5VGV4dC5zZXRUZXh0KCcwJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChrZXkgPT09ICc9Jykge1xuICAgICAgY29uc3QgcmVzdWx0ID0gdGhpcy5zYWZlRXZhbENhbGModGhpcy5jYWxjRXhwcik7XG4gICAgICBpZiAocmVzdWx0ICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IGZvcm1hdHRlZCA9IE51bWJlci5pc0ludGVnZXIocmVzdWx0KSA/IGAke3Jlc3VsdH1gIDogYCR7TWF0aC5yb3VuZChyZXN1bHQgKiAxMDApIC8gMTAwfWA7XG4gICAgICAgIHRoaXMuY2FsY0V4cHIgPSBmb3JtYXR0ZWQ7XG4gICAgICAgIHRoaXMuY2FsY0Rpc3BsYXlUZXh0LnNldFRleHQoZm9ybWF0dGVkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FsY0V4cHIgPSAnJztcbiAgICAgICAgdGhpcy5jYWxjRGlzcGxheVRleHQuc2V0VGV4dCgnRVJSJyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmNhbGNFeHByLmxlbmd0aCA8IDE0KSB7XG4gICAgICB0aGlzLmNhbGNFeHByICs9IGtleTtcbiAgICAgIHRoaXMuY2FsY0Rpc3BsYXlUZXh0LnNldFRleHQodGhpcy5jYWxjRXhwcik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzYWZlRXZhbENhbGMoZXhwcjogc3RyaW5nKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgLy8gU2ltcGxlIHNhZmUgbGVmdC10by1yaWdodCBhcml0aG1ldGljIHBhcnNlciAobm8gZXZhbClcbiAgICBjb25zdCB0b2tlbnMgPSBleHByLm1hdGNoKC8oXFxkK1xcLj9cXGQqfFxcLlxcZCt8WytcXC0qL10pL2cpO1xuICAgIGlmICghdG9rZW5zIHx8IHRva2Vucy5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xuICAgIHRyeSB7XG4gICAgICAvLyBGaXJzdCBoYW5kbGUgKiBhbmQgL1xuICAgICAgY29uc3QgcGFzczE6IChudW1iZXIgfCBzdHJpbmcpW10gPSBbXTtcbiAgICAgIGxldCBpID0gMDtcbiAgICAgIHdoaWxlIChpIDwgdG9rZW5zLmxlbmd0aCkge1xuICAgICAgICBjb25zdCB0b2sgPSB0b2tlbnNbaV07XG4gICAgICAgIGlmICgodG9rID09PSAnKicgfHwgdG9rID09PSAnLycpICYmIHBhc3MxLmxlbmd0aCA+IDAgJiYgaSArIDEgPCB0b2tlbnMubGVuZ3RoKSB7XG4gICAgICAgICAgY29uc3QgbGVmdCA9IE51bWJlcihwYXNzMS5wb3AoKSk7XG4gICAgICAgICAgY29uc3QgcmlnaHQgPSBOdW1iZXIodG9rZW5zW2kgKyAxXSk7XG4gICAgICAgICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUobGVmdCkgfHwgIU51bWJlci5pc0Zpbml0ZShyaWdodCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGlmICh0b2sgPT09ICcvJyAmJiBNYXRoLmFicyhyaWdodCkgPCAxZS05KSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBwYXNzMS5wdXNoKHRvayA9PT0gJyonID8gbGVmdCAqIHJpZ2h0IDogbGVmdCAvIHJpZ2h0KTtcbiAgICAgICAgICBpICs9IDI7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcGFzczEucHVzaCh0b2sgPT09ICcrJyB8fCB0b2sgPT09ICctJyA/IHRvayA6IE51bWJlcih0b2spKTtcbiAgICAgICAgICBpICs9IDE7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGxldCBhY2MgPSBOdW1iZXIocGFzczFbMF0pO1xuICAgICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUoYWNjKSkgcmV0dXJuIG51bGw7XG4gICAgICBmb3IgKGxldCBqID0gMTsgaiA8IHBhc3MxLmxlbmd0aDsgaiArPSAyKSB7XG4gICAgICAgIGNvbnN0IG9wID0gcGFzczFbal07XG4gICAgICAgIGNvbnN0IHJocyA9IE51bWJlcihwYXNzMVtqICsgMV0pO1xuICAgICAgICBpZiAoIU51bWJlci5pc0Zpbml0ZShyaHMpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgYWNjID0gb3AgPT09ICcrJyA/IGFjYyArIHJocyA6IGFjYyAtIHJocztcbiAgICAgIH1cbiAgICAgIHJldHVybiBOdW1iZXIuaXNGaW5pdGUoYWNjKSA/IGFjYyA6IG51bGw7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUNhbGMob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY2FsY09wZW4gPSBvcGVuO1xuICAgIGlmIChvcGVuKSB7XG4gICAgICB0aGlzLnVzZWRDYWxjVGhpc09yZGVyID0gdHJ1ZTtcbiAgICB9XG4gICAgdGhpcy5jYWxjQ29udGFpbmVyLnNldFZpc2libGUob3Blbik7XG4gIH1cblxuICBwcml2YXRlIGxvYWRPcmRlcihvcmRlck51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5vcmRlckluZGV4ID0gb3JkZXJOdW07XG4gICAgdGhpcy5jdXJyZW50T3JkZXIgPSBnZW5lcmF0ZU9yZGVyKG9yZGVyTnVtLCB0aGlzLm1vZGUpO1xuICAgIHRoaXMudXNlZENhbGNUaGlzT3JkZXIgPSBmYWxzZTtcbiAgICB0aGlzLm9yZGVyRWxhcHNlZFNlYyA9IDA7XG5cbiAgICAvLyBSZXNldCBmbGFzayAmIG1peGluZyBzdGF0ZVxuICAgIHRoaXMuZmxhc2tSZWFnZW50ID0gbnVsbDtcbiAgICB0aGlzLmZsYXNrU3RvY2tNbCA9IDA7XG4gICAgdGhpcy5mbGFza1dhdGVyTWwgPSAwO1xuICAgIHRoaXMuZmxhc2tTdG9ja01vbGFyaXR5ID0gdGhpcy5jdXJyZW50T3JkZXIuYm90dGxlTW9sYXJpdGllc1t0aGlzLnNlbGVjdGVkUmVhZ2VudF07XG4gICAgdGhpcy5waXBldHRlU2V0TWwgPSAyMC4wO1xuICAgIHRoaXMucGlwZXR0ZUJ1c3kgPSBmYWxzZTtcbiAgICB0aGlzLnNldFBvdXJpbmdXYXRlcihmYWxzZSk7XG4gICAgdGhpcy5mbGFzay5yZXNldCgpO1xuXG4gICAgLy8gUmVzZXQgaGF6YXJkcyBmb3IgbmV3IG9yZGVyXG4gICAgdGhpcy5maXp6QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wcmVzc3VyZSA9IDA7XG4gICAgdGhpcy5maXp6VGltZXIgPSAwO1xuICAgIHRoaXMubmV4dEZpenpEZWxheSA9IDYuNSArIE1hdGgucmFuZG9tKCkgKiA0LjU7XG4gICAgdGhpcy5wb3dlck91dCA9IGZhbHNlO1xuICAgIHRoaXMuc3VyZ2VUaW1lciA9IDA7XG4gICAgdGhpcy5uZXh0U3VyZ2VEZWxheSA9IDkuMCArIE1hdGgucmFuZG9tKCkgKiA1LjA7XG4gICAgdGhpcy5zdXJnZU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zdXJnZUJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFVwZGF0ZSBib3R0bGUgY29uY2VudHJhdGlvbiB0YWdzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm90dGxlcykge1xuICAgICAgY29uc3QgbTEgPSB0aGlzLmN1cnJlbnRPcmRlci5ib3R0bGVNb2xhcml0aWVzW2IuaWRdO1xuICAgICAgYi50YWdUZXh0LnNldFRleHQoYCR7bTEudG9GaXhlZCgxKX0gTWApO1xuICAgIH1cblxuICAgIHRoaXMuc2VsZWN0UmVhZ2VudCh0aGlzLmN1cnJlbnRPcmRlci5yZWFnZW50LCB0cnVlKTtcbiAgICB0aGlzLnVwZGF0ZU9yZGVyVUkoKTtcbiAgICB0aGlzLnVwZGF0ZVBpcGV0dGVSZWFkb3V0KCk7XG4gICAgdGhpcy5zeW5jRmxhc2tWaXN1YWxzKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlT3JkZXJVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBvID0gdGhpcy5jdXJyZW50T3JkZXI7XG4gICAgY29uc3Qgc3BlYyA9IFJFQUdFTlRTW28ucmVhZ2VudF07XG4gICAgY29uc3Qgb3JkZXJTdHIgPVxuICAgICAgdGhpcy5tb2RlID09PSAnc2hpZnQnXG4gICAgICAgID8gYE9SREVSICR7dGhpcy5vcmRlckluZGV4fS8ke3RoaXMub3JkZXJzVG90YWx9YFxuICAgICAgICA6IGBPUkRFUiAjJHt0aGlzLm9yZGVySW5kZXh9YDtcbiAgICB0aGlzLmh1ZE9yZGVyVGV4dC5zZXRUZXh0KG9yZGVyU3RyKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRTogJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuaHVkRWZmVGV4dC5zZXRUZXh0KGBFRkZJQ0lFTkNZOiAke01hdGgucm91bmQodGhpcy5lZmZpY2llbmN5UGN0KX0lYCk7XG4gICAgdGhpcy5odWRFZmZUZXh0LnNldENvbG9yKFxuICAgICAgdGhpcy5lZmZpY2llbmN5UGN0ID49IDgwID8gJyMwNDc4NTcnIDogdGhpcy5lZmZpY2llbmN5UGN0ID49IDU1ID8gJyNiNDUzMDknIDogJyNkYzI2MjYnXG4gICAgKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHQuc2V0VGV4dChgU1RSRUFLOiAke3RoaXMuc3RyZWFrfWApO1xuXG4gICAgdGhpcy5jbGlwSGVhZGVyLnNldFRleHQoYCR7by5iYXRjaENvZGV9ICBcdTIwMjIgICR7by5iYXRjaFR5cGV9YCk7XG4gICAgdGhpcy5jbGlwUmVhZ2VudEJhZGdlLnNldFRleHQoYCR7c3BlYy5uYW1lLnRvVXBwZXJDYXNlKCl9ICgke3NwZWMuZm9ybXVsYX0pYCk7XG4gICAgdGhpcy5jbGlwUmVhZ2VudEJhZGdlLnNldEJhY2tncm91bmRDb2xvcihzcGVjLmNzc0NvbG9yKTtcblxuICAgIGNvbnN0IHRvbFBjdCA9IE1hdGgucm91bmQoby50b2xlcmFuY2VQY3QgKiAxMDAwKSAvIDEwO1xuICAgIHRoaXMuY2xpcFNwZWNzLnNldFRleHQoXG4gICAgICBgVEFSR0VUIE1cdTIwODI6ICAke28udGFyZ2V0TW9sYXJpdHkudG9GaXhlZCgyKX0gTVxcbmAgK1xuICAgICAgICBgVEFSR0VUIFZcdTIwODI6ICAke28udGFyZ2V0Vm9sdW1lTWx9IG1MXFxuYCArXG4gICAgICAgIGBTVE9DSyAgTVx1MjA4MTogICR7by5zdG9ja01vbGFyaXR5LnRvRml4ZWQoMSl9IE1cXG5gICtcbiAgICAgICAgYFRPTEVSQU5DRTogIFx1MDBCMSR7dG9sUGN0fSVgXG4gICAgKTtcblxuICAgIGNvbnN0IGhhemFyZHM6IHN0cmluZ1tdID0gW107XG4gICAgaWYgKG8udm9sYXRpbGVGaXp6KSBoYXphcmRzLnB1c2goJ1x1MjZBMCBWT0xBVElMRSBGSVpaJyk7XG4gICAgaWYgKG8ucG93ZXJTdXJnZUVuYWJsZWQpIGhhemFyZHMucHVzaCgnXHUyNkExIFBPV0VSIFNVUkdFIFJJU0snKTtcbiAgICB0aGlzLmNsaXBIYXphcmROb3RlLnNldFRleHQoaGF6YXJkcy5sZW5ndGggPiAwID8gaGF6YXJkcy5qb2luKCcgIFx1MjAyMiAgJykgOiAnXHUyNzEzIFNUQUJMRSBSRUFHRU5UJyk7XG4gICAgdGhpcy5jbGlwSGF6YXJkTm90ZS5zZXRDb2xvcihoYXphcmRzLmxlbmd0aCA+IDAgPyAnI2MyNDEwYycgOiAnIzA0Nzg1NycpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RSZWFnZW50KGlkOiBSZWFnZW50SWQsIHNpbGVudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFJlYWdlbnQgPSBpZDtcbiAgICBpZiAoIXNpbGVudCkge1xuICAgICAgbGFiQXVkaW8ucGxheSgncGlwZXR0ZV9jbGljaycsIDAuNTUpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0JvdHRsZUhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLnVwZGF0ZVBpcGV0dGVSZWFkb3V0KCk7XG5cbiAgICAvLyBHbGlkZSBwaXBldHRlIHNtb290aGx5IGFib3ZlIHNlbGVjdGVkIGJvdHRsZVxuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmJvdHRsZXMuZmluZCgoYikgPT4gYi5pZCA9PT0gaWQpO1xuICAgIGlmIChzbG90ICYmICF0aGlzLnBpcGV0dGVCdXN5KSB7XG4gICAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5waXBldHRlU3ByaXRlKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMucGlwZXR0ZVNwcml0ZSxcbiAgICAgICAgeDogc2xvdC5iYXNlWCxcbiAgICAgICAgeTogc2xvdC5iYXNlWSAtICh0aGlzLmNvbXBhY3QgPyAxMTIgOiAxNjgpLFxuICAgICAgICBhbmdsZTogMCxcbiAgICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0JvdHRsZUhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm90dGxlcykge1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSBiLmlkID09PSB0aGlzLnNlbGVjdGVkUmVhZ2VudDtcbiAgICAgIGNvbnN0IHNwZWMgPSBSRUFHRU5UU1tiLmlkXTtcbiAgICAgIGIucmluZy5jbGVhcigpO1xuICAgICAgaWYgKHNlbGVjdGVkKSB7XG4gICAgICAgIGIucmluZy5maWxsU3R5bGUoc3BlYy5oZXhDb2xvciwgMC4yMik7XG4gICAgICAgIGIucmluZy5maWxsRWxsaXBzZShiLmJhc2VYLCBiLmJhc2VZIC0gNCwgdGhpcy5jb21wYWN0ID8gNjQgOiA4OCwgMjIpO1xuICAgICAgICBiLnJpbmcubGluZVN0eWxlKDMsIHNwZWMuaGV4Q29sb3IsIDAuOTUpO1xuICAgICAgICBiLnJpbmcuc3Ryb2tlRWxsaXBzZShiLmJhc2VYLCBiLmJhc2VZIC0gNCwgdGhpcy5jb21wYWN0ID8gNjQgOiA4OCwgMjIpO1xuICAgICAgfVxuICAgICAgYi5zcHJpdGUuc2V0WShzZWxlY3RlZCA/IGIuYmFzZVkgLSA2IDogYi5iYXNlWSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZGp1c3RQaXBldHRlKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy52ZXJkaWN0T3BlbiB8fCB0aGlzLnBpcGV0dGVCdXN5KSByZXR1cm47XG4gICAgbGFiQXVkaW8ucGxheSgncGlwZXR0ZV9jbGljaycsIDAuNDUpO1xuICAgIHRoaXMucGlwZXR0ZVNldE1sID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLnJvdW5kKCh0aGlzLnBpcGV0dGVTZXRNbCArIGRlbHRhKSAqIDIpIC8gMixcbiAgICAgIDAuNSxcbiAgICAgIDEyMC4wXG4gICAgKTtcbiAgICB0aGlzLnVwZGF0ZVBpcGV0dGVSZWFkb3V0KCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGlwZXR0ZVJlYWRvdXQoKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IFJFQUdFTlRTW3RoaXMuc2VsZWN0ZWRSZWFnZW50XTtcbiAgICBjb25zdCBtMSA9IHRoaXMuY3VycmVudE9yZGVyID8gdGhpcy5jdXJyZW50T3JkZXIuYm90dGxlTW9sYXJpdGllc1t0aGlzLnNlbGVjdGVkUmVhZ2VudF0gOiAyLjA7XG4gICAgdGhpcy5waXBldHRlUmVhZG91dC5zZXRUZXh0KFxuICAgICAgYFZcdTIwODE6ICR7dGhpcy5waXBldHRlU2V0TWwudG9GaXhlZCgxKX0gbUwgICgke3NwZWMubmFtZS5zcGxpdCgnICcpWzBdfSAke20xLnRvRml4ZWQoMSl9TSlgXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZGlzcGVuc2VTdG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy52ZXJkaWN0T3BlbiB8fCB0aGlzLnBpcGV0dGVCdXN5KSByZXR1cm47XG4gICAgY29uc3QgZHJhd01sID0gdGhpcy5waXBldHRlU2V0TWw7XG4gICAgY29uc3Qgc3BlYyA9IFJFQUdFTlRTW3RoaXMuc2VsZWN0ZWRSZWFnZW50XTtcbiAgICBjb25zdCBib3R0bGVTbG90ID0gdGhpcy5ib3R0bGVzLmZpbmQoKGIpID0+IGIuaWQgPT09IHRoaXMuc2VsZWN0ZWRSZWFnZW50KTtcbiAgICBjb25zdCBuZWNrVG9wID0gdGhpcy5mbGFzay5nZXROZWNrVG9wUG9pbnQoKTtcblxuICAgIC8vIFByZXZlbnQgbWl4aW5nIHR3byBpbmNvbXBhdGlibGUgY29sb3JlZCByZWFnZW50cyBpbiB0aGUgc2FtZSBmbGFza1xuICAgIGlmICh0aGlzLmZsYXNrUmVhZ2VudCAmJiB0aGlzLmZsYXNrUmVhZ2VudCAhPT0gdGhpcy5zZWxlY3RlZFJlYWdlbnQgJiYgdGhpcy5mbGFza1N0b2NrTWwgPiAwKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnUklOU0UgRkxBU0sgQkVGT1JFIFNXSVRDSElORyBSRUFHRU5UUyEnLCAnI2I5MWMxYycpO1xuICAgICAgbGFiQXVkaW8ucGxheSgnYmF0Y2hfZmFpbCcsIDAuNDUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsQWZ0ZXIgPSB0aGlzLmZsYXNrU3RvY2tNbCArIHRoaXMuZmxhc2tXYXRlck1sICsgZHJhd01sO1xuICAgIGlmICh0b3RhbEFmdGVyID4gdGhpcy5jdXJyZW50T3JkZXIudGFyZ2V0Vm9sdW1lTWwgKiAxLjE4KSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnRkxBU0sgRlVMTCBcdTIwMTQgUklOU0UgVE8gU1RBUlQgRlJFU0gnLCAnI2I0NTMwOScpO1xuICAgICAgbGFiQXVkaW8ucGxheSgnYmF0Y2hfZmFpbCcsIDAuNDUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGlwZXR0ZUJ1c3kgPSB0cnVlO1xuICAgIHRoaXMuc2V0UG91cmluZ1dhdGVyKGZhbHNlKTtcbiAgICBsYWJBdWRpby5wbGF5KCdwaXBldHRlX2RyYXcnLCAwLjY1KTtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IGJvdHRsZVNsb3QgPyBib3R0bGVTbG90LmJhc2VYIDogdGhpcy5waXBldHRlUmVzdFBvcy54O1xuICAgIGNvbnN0IGRpcFkgPSBib3R0bGVTbG90ID8gYm90dGxlU2xvdC5iYXNlWSAtICh0aGlzLmNvbXBhY3QgPyA4NiA6IDEzNCkgOiB0aGlzLnBpcGV0dGVSZXN0UG9zLnk7XG4gICAgY29uc3QgaG92ZXJOZWNrWSA9IG5lY2tUb3AueSAtICh0aGlzLmNvbXBhY3QgPyA1OCA6IDc4KTtcblxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnBpcGV0dGVTcHJpdGUpO1xuXG4gICAgLy8gU3RlcCAxOiBEaXAgaW50byBib3R0bGUgLT4gU3RlcCAyOiBHbGlkZSBvdmVyIGZsYXNrIG5lY2sgLT4gU3RlcCAzOiBEaXNwZW5zZSBzdHJlYW0gLT4gU3RlcCA0OiBSZXR1cm5cbiAgICB0aGlzLnR3ZWVucy5jaGFpbih7XG4gICAgICB0YXJnZXRzOiB0aGlzLnBpcGV0dGVTcHJpdGUsXG4gICAgICB0d2VlbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHg6IHN0YXJ0WCxcbiAgICAgICAgICB5OiBkaXBZLFxuICAgICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHg6IG5lY2tUb3AueCxcbiAgICAgICAgICB5OiBob3Zlck5lY2tZLFxuICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbk91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgbGFiQXVkaW8ucGxheSgncGlwZXR0ZV9kaXNwZW5zZScsIDAuNyk7XG4gICAgICAgICAgICB0aGlzLmZsYXNrLnNldFN0cmVhbSh0cnVlLCBzcGVjLmhleENvbG9yLCBuZWNrVG9wLngsIG5lY2tUb3AueSAtIDE2KTtcbiAgICAgICAgICAgIHRoaXMuZmxhc2tSZWFnZW50ID0gdGhpcy5zZWxlY3RlZFJlYWdlbnQ7XG4gICAgICAgICAgICB0aGlzLmZsYXNrU3RvY2tNb2xhcml0eSA9IHRoaXMuY3VycmVudE9yZGVyLmJvdHRsZU1vbGFyaXRpZXNbdGhpcy5zZWxlY3RlZFJlYWdlbnRdO1xuICAgICAgICAgICAgdGhpcy5mbGFza1N0b2NrTWwgPSBNYXRoLnJvdW5kKCh0aGlzLmZsYXNrU3RvY2tNbCArIGRyYXdNbCkgKiAxMCkgLyAxMDtcbiAgICAgICAgICAgIHRoaXMuc3luY0ZsYXNrVmlzdWFscygpO1xuICAgICAgICAgICAgdGhpcy5mbGFzay5kaXN0dXJiU3VyZmFjZSgzLjYpO1xuICAgICAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgeTogaG92ZXJOZWNrWSArIDgsXG4gICAgICAgICAgZHVyYXRpb246IDM0MCxcbiAgICAgICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuZmxhc2suc2V0U3RyZWFtKGZhbHNlLCBzcGVjLmhleENvbG9yKTtcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgeDogc3RhcnRYLFxuICAgICAgICAgIHk6IGRpcFkgLSAyNixcbiAgICAgICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLnBpcGV0dGVCdXN5ID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRQb3VyaW5nV2F0ZXIoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucG91cmluZ1dhdGVyID09PSBhY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnBvdXJpbmdXYXRlciA9IGFjdGl2ZTtcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICBsYWJBdWRpby5zdGFydFdhdGVyUG91cigpO1xuICAgICAgY29uc3QgbmVja1RvcCA9IHRoaXMuZmxhc2suZ2V0TmVja1RvcFBvaW50KCk7XG4gICAgICB0aGlzLmZsYXNrLnNldFN0cmVhbSh0cnVlLCAweDdkZDNmYywgbmVja1RvcC54ICsgMiwgbmVja1RvcC55IC0gMjQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBsYWJBdWRpby5zdG9wV2F0ZXJQb3VyKCk7XG4gICAgICB0aGlzLmZsYXNrLnNldFN0cmVhbShmYWxzZSwgMHg3ZGQzZmMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWRkRmluZVdhdGVyRHJvcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy52ZXJkaWN0T3BlbiB8fCB0aGlzLnBpcGV0dGVCdXN5KSByZXR1cm47XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLmZsYXNrU3RvY2tNbCArIHRoaXMuZmxhc2tXYXRlck1sO1xuICAgIGlmICh0b3RhbCA+PSB0aGlzLmN1cnJlbnRPcmRlci50YXJnZXRWb2x1bWVNbCAqIDEuMTYpIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdGTEFTSyBBVCBNQVggQ0FQQUNJVFkhJywgJyNkYzI2MjYnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgbGFiQXVkaW8ucGxheSgncGlwZXR0ZV9jbGljaycsIDAuNDUsIDEuMjUpO1xuICAgIHRoaXMuZmxhc2tXYXRlck1sID0gTWF0aC5yb3VuZCgodGhpcy5mbGFza1dhdGVyTWwgKyAwLjUpICogMTApIC8gMTA7XG4gICAgdGhpcy5mbGFzay5kaXN0dXJiU3VyZmFjZSgxLjgpO1xuICAgIHRoaXMuc3luY0ZsYXNrVmlzdWFscygpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJpbnNlRmxhc2soZnJvbVNwaWxsOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudmVyZGljdE9wZW4pIHJldHVybjtcbiAgICB0aGlzLnNldFBvdXJpbmdXYXRlcihmYWxzZSk7XG4gICAgY29uc3Qgd2FzdGVkID0gdGhpcy5mbGFza1N0b2NrTWw7XG4gICAgaWYgKHdhc3RlZCA+IDApIHtcbiAgICAgIHRoaXMucmVhZ2VudFdhc3RlZE1sICs9IHdhc3RlZDtcbiAgICAgIHRoaXMuZWZmaWNpZW5jeVBjdCA9IE1hdGgubWF4KDEwLCB0aGlzLmVmZmljaWVuY3lQY3QgLSAoZnJvbVNwaWxsID8gMTQgOiBNYXRoLm1pbigxMiwgd2FzdGVkICogMC4zKSkpO1xuICAgIH1cbiAgICB0aGlzLmZsYXNrUmVhZ2VudCA9IG51bGw7XG4gICAgdGhpcy5mbGFza1N0b2NrTWwgPSAwO1xuICAgIHRoaXMuZmxhc2tXYXRlck1sID0gMDtcbiAgICB0aGlzLmZpenpBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnByZXNzdXJlID0gMDtcbiAgICB0aGlzLmZsYXNrLnJlc2V0KCk7XG4gICAgdGhpcy5zeW5jRmxhc2tWaXN1YWxzKCk7XG4gICAgdGhpcy51cGRhdGVPcmRlclVJKCk7XG4gICAgaWYgKCFmcm9tU3BpbGwpIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXkoJ3ZhbHZlX2hpc3MnLCAwLjQ1LCAxLjE1KTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICB3YXN0ZWQgPiAwID8gYFJJTlNFRCBGTEFTSyAoLSR7d2FzdGVkLnRvRml4ZWQoMSl9IG1MIFNUT0NLIFdBU1RFRClgIDogJ0ZMQVNLIFJJTlNFRCcsXG4gICAgICAgIHdhc3RlZCA+IDAgPyAnI2I0NTMwOScgOiAnIzBmNGM1YydcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRNb2xhcml0eSgpOiBudW1iZXIge1xuICAgIGNvbnN0IHRvdGFsTWwgPSB0aGlzLmZsYXNrU3RvY2tNbCArIHRoaXMuZmxhc2tXYXRlck1sO1xuICAgIGlmICh0b3RhbE1sIDw9IDAuMDEgfHwgdGhpcy5mbGFza1N0b2NrTWwgPD0gMC4wMSkgcmV0dXJuIDA7XG4gICAgcmV0dXJuICh0aGlzLmZsYXNrU3RvY2tNb2xhcml0eSAqIHRoaXMuZmxhc2tTdG9ja01sKSAvIHRvdGFsTWw7XG4gIH1cblxuICBwcml2YXRlIHN5bmNGbGFza1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgdG90YWxNbCA9IHRoaXMuZmxhc2tTdG9ja01sICsgdGhpcy5mbGFza1dhdGVyTWw7XG4gICAgdGhpcy5mbGFzay5zZXRTdGF0ZSh7XG4gICAgICBjdXJyZW50Vm9sdW1lTWw6IHRvdGFsTWwsXG4gICAgICB0YXJnZXRWb2x1bWVNbDogdGhpcy5jdXJyZW50T3JkZXIudGFyZ2V0Vm9sdW1lTWwsXG4gICAgICBzdG9ja01sOiB0aGlzLmZsYXNrU3RvY2tNbCxcbiAgICAgIHN0b2NrTW9sYXJpdHk6IHRoaXMuZmxhc2tTdG9ja01vbGFyaXR5LFxuICAgICAgcmVhZ2VudDogdGhpcy5mbGFza1JlYWdlbnQsXG4gICAgICBmaXp6SW50ZW5zaXR5OiB0aGlzLmZpenpBY3RpdmUgPyBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnByZXNzdXJlIC8gMTAwLCAwLjI1LCAxKSA6IDAsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN1Ym1pdEJhdGNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnZlcmRpY3RPcGVuIHx8IHRoaXMucGlwZXR0ZUJ1c3kpIHJldHVybjtcbiAgICBpZiAodGhpcy5wb3dlck91dCkge1xuICAgICAgbGFiQXVkaW8ucGxheSgnYmF0Y2hfZmFpbCcsIDAuNTUpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ1NQRUNUUk9QSE9UT01FVEVSIE9GRkxJTkUgXHUyMDE0IEZMSVAgQkFDS1VQIEdFTiBbR10hJywgJyNiNDUzMDknKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB0b3RhbE1sID0gdGhpcy5mbGFza1N0b2NrTWwgKyB0aGlzLmZsYXNrV2F0ZXJNbDtcbiAgICBpZiAodG90YWxNbCA8IDEpIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXkoJ2JhdGNoX2ZhaWwnLCAwLjUpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ0ZMQVNLIElTIEVNUFRZIFx1MjAxNCBBREQgU1RPQ0sgJiBESVNUSUxMRUQgSFx1MjA4Mk8hJywgJyNiNDUzMDknKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNldFBvdXJpbmdXYXRlcihmYWxzZSk7XG4gICAgY29uc3QgbyA9IHRoaXMuY3VycmVudE9yZGVyO1xuICAgIGNvbnN0IG1lYXN1cmVkTSA9IHRoaXMuZ2V0Q3VycmVudE1vbGFyaXR5KCk7XG4gICAgY29uc3Qgdm9sRXJyUGN0ID0gKHRvdGFsTWwgLSBvLnRhcmdldFZvbHVtZU1sKSAvIG8udGFyZ2V0Vm9sdW1lTWw7XG4gICAgY29uc3QgbW9sRXJyUGN0ID0gKG1lYXN1cmVkTSAtIG8udGFyZ2V0TW9sYXJpdHkpIC8gby50YXJnZXRNb2xhcml0eTtcbiAgICBjb25zdCBhYnNNb2xFcnIgPSBNYXRoLmFicyhtb2xFcnJQY3QpO1xuICAgIGNvbnN0IGFic1ZvbEVyciA9IE1hdGguYWJzKHZvbEVyclBjdCk7XG5cbiAgICBsZXQgdmVyZGljdDogQmF0Y2hWZXJkaWN0ID0gJ0VYQUNUX01BVENIJztcbiAgICBsZXQgcGFzc2VkID0gZmFsc2U7XG4gICAgbGV0IGxhYmVsID0gJ0VYQUNUIE1BVENIJztcbiAgICBsZXQgZGV0YWlsID0gJyc7XG5cbiAgICBpZiAodGhpcy5mbGFza1JlYWdlbnQgIT09IG8ucmVhZ2VudCkge1xuICAgICAgdmVyZGljdCA9ICdXUk9OR19SRUFHRU5UJztcbiAgICAgIGxhYmVsID0gJ1dST05HIFJFQUdFTlQnO1xuICAgICAgZGV0YWlsID0gYE9yZGVyIHJlcXVpcmVkICR7UkVBR0VOVFNbby5yZWFnZW50XS5uYW1lfSwgYnV0IGZsYXNrIGNvbnRhaW5zICR7XG4gICAgICAgIHRoaXMuZmxhc2tSZWFnZW50ID8gUkVBR0VOVFNbdGhpcy5mbGFza1JlYWdlbnRdLm5hbWUgOiAncGxhaW4gd2F0ZXInXG4gICAgICB9LmA7XG4gICAgfSBlbHNlIGlmIChhYnNWb2xFcnIgPiAwLjA0KSB7XG4gICAgICBpZiAodm9sRXJyUGN0IDwgLTAuMDQpIHtcbiAgICAgICAgdmVyZGljdCA9ICdWT0xVTUVfU0hPUlQnO1xuICAgICAgICBsYWJlbCA9ICdVTkRFUi1GSUxMRUQgRkxBU0snO1xuICAgICAgICBkZXRhaWwgPSBgRmlsbCB0byB0aGUgJHtvLnRhcmdldFZvbHVtZU1sfSBtTCBtZW5pc2N1cyBtYXJrIHdpdGggZGlzdGlsbGVkIEhcdTIwODJPIChjdXJyZW50bHkgJHt0b3RhbE1sLnRvRml4ZWQoMSl9IG1MKS5gO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdmVyZGljdCA9ICdWT0xVTUVfT1ZFUkZJTEwnO1xuICAgICAgICBsYWJlbCA9ICdPVkVSLUZJTExFRCAvIE9WRVItRElMVVRFRCc7XG4gICAgICAgIGRldGFpbCA9IGBMaXF1aWQgZXhjZWVkZWQgdGhlICR7by50YXJnZXRWb2x1bWVNbH0gbUwgY2FsaWJyYXRpb24gbGluZSAoJHt0b3RhbE1sLnRvRml4ZWQoMSl9IG1MKS5gO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYWJzTW9sRXJyID4gby50b2xlcmFuY2VQY3QpIHtcbiAgICAgIGlmIChtb2xFcnJQY3QgPCAwKSB7XG4gICAgICAgIHZlcmRpY3QgPSAnT1ZFUl9ESUxVVEVEJztcbiAgICAgICAgbGFiZWwgPSAnT1ZFUi1ESUxVVEVEJztcbiAgICAgICAgZGV0YWlsID0gYE1lYXN1cmVkICR7bWVhc3VyZWRNLnRvRml4ZWQoMyl9IE0gaXMgYmVsb3cgdGFyZ2V0ICR7by50YXJnZXRNb2xhcml0eS50b0ZpeGVkKDIpfSBNLmA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2ZXJkaWN0ID0gJ1RPWElDX0NPTkNFTlRSQVRFRCc7XG4gICAgICAgIGxhYmVsID0gJ1RPWElDIC8gT1ZFUi1DT05DRU5UUkFURUQnO1xuICAgICAgICBkZXRhaWwgPSBgTWVhc3VyZWQgJHttZWFzdXJlZE0udG9GaXhlZCgzKX0gTSBleGNlZWRzIHNhZmUgY2xpbmljYWwgbGltaXQgZm9yICR7by50YXJnZXRNb2xhcml0eS50b0ZpeGVkKDIpfSBNIWA7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHZlcmRpY3QgPSAnRVhBQ1RfTUFUQ0gnO1xuICAgICAgcGFzc2VkID0gdHJ1ZTtcbiAgICAgIGxhYmVsID0gJ0VYQUNUIE1BVENIJztcbiAgICAgIGRldGFpbCA9IGBTcGVjdHJvcGhvdG9tZXRlciBjb25maXJtcyAke21lYXN1cmVkTS50b0ZpeGVkKDMpfSBNIGF0ICR7dG90YWxNbC50b0ZpeGVkKDEpfSBtTCBcdTIwMTQgYXBwcm92ZWQgZm9yIGNsaW5pY2FsIGRpc3BhdGNoIWA7XG4gICAgfVxuXG4gICAgY29uc3QgYWNjdXJhY3lQY3QgPSBwYXNzZWRcbiAgICAgID8gTWF0aC5tYXgoODUsIE1hdGgubWluKDEwMCwgKDEgLSAoYWJzTW9sRXJyICogMC43ICsgYWJzVm9sRXJyICogMC4zKSkgKiAxMDApKVxuICAgICAgOiBNYXRoLm1heCgwLCAoMSAtIE1hdGgubWluKDEsIGFic01vbEVyciArIGFic1ZvbEVycikpICogMTAwKTtcblxuICAgIGxldCBwb2ludHNBd2FyZGVkID0gMDtcbiAgICBsZXQgbWVudGFsTWF0aEJvbnVzID0gMDtcblxuICAgIGlmIChwYXNzZWQpIHtcbiAgICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgICB0aGlzLmV4YWN0TWF0Y2hlcyArPSAxO1xuICAgICAgY29uc3QgYmFzZVB0cyA9IE1hdGgucm91bmQoMTUwICsgYWNjdXJhY3lQY3QgKiAxLjUpO1xuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbigxNTAsICh0aGlzLnN0cmVhayAtIDEpICogMzUpO1xuICAgICAgbWVudGFsTWF0aEJvbnVzID0gdGhpcy51c2VkQ2FsY1RoaXNPcmRlciA/IDAgOiA1MDtcbiAgICAgIHBvaW50c0F3YXJkZWQgPSBiYXNlUHRzICsgc3RyZWFrQm9udXMgKyBtZW50YWxNYXRoQm9udXM7XG4gICAgICB0aGlzLnNjb3JlICs9IHBvaW50c0F3YXJkZWQ7XG4gICAgICBsYWJBdWRpby5wbGF5KCdzcGVjdHJvX2NoaW1lJywgMC43NSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMucmVhZ2VudFdhc3RlZE1sICs9IHRoaXMuZmxhc2tTdG9ja01sO1xuICAgICAgdGhpcy5lZmZpY2llbmN5UGN0ID0gTWF0aC5tYXgoMTAsIHRoaXMuZWZmaWNpZW5jeVBjdCAtIDEwKTtcbiAgICAgIGxhYkF1ZGlvLnBsYXkoJ2JhdGNoX2ZhaWwnLCAwLjcpO1xuICAgIH1cblxuICAgIHRoaXMub3JkZXJzRXZhbHVhdGVkICs9IDE7XG4gICAgdGhpcy5hY2N1cmFjeVN1bSArPSBhY2N1cmFjeVBjdDtcblxuICAgIHRoaXMubGFzdEV2YWwgPSB7XG4gICAgICB2ZXJkaWN0LFxuICAgICAgcGFzc2VkLFxuICAgICAgbGFiZWwsXG4gICAgICBkZXRhaWwsXG4gICAgICBtZWFzdXJlZE1vbGFyaXR5OiBtZWFzdXJlZE0sXG4gICAgICB0YXJnZXRNb2xhcml0eTogby50YXJnZXRNb2xhcml0eSxcbiAgICAgIG1lYXN1cmVkVm9sdW1lTWw6IHRvdGFsTWwsXG4gICAgICB0YXJnZXRWb2x1bWVNbDogby50YXJnZXRWb2x1bWVNbCxcbiAgICAgIGFjY3VyYWN5UGN0LFxuICAgICAgcG9pbnRzQXdhcmRlZCxcbiAgICAgIG1lbnRhbE1hdGhCb251cyxcbiAgICB9O1xuXG4gICAgdGhpcy51cGRhdGVPcmRlclVJKCk7XG4gICAgdGhpcy5zaG93VmVyZGljdE1vZGFsKHRoaXMubGFzdEV2YWwpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dWZXJkaWN0TW9kYWwoZXY6IEJhdGNoRXZhbHVhdGlvbik6IHZvaWQge1xuICAgIHRoaXMudmVyZGljdE9wZW4gPSB0cnVlO1xuICAgIHRoaXMudG9nZ2xlQ2FsYyhmYWxzZSk7XG4gICAgdGhpcy52ZXJkaWN0Q29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICBjb25zdCBvID0gdGhpcy5jdXJyZW50T3JkZXI7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gMzIsIDUwMCk7XG4gICAgY29uc3QgY2FyZEggPSAyOTA7XG4gICAgY29uc3QgYm9yZGVyQ29sID0gZXYucGFzc2VkID8gMHgwNTk2NjkgOiBldi52ZXJkaWN0ID09PSAnVE9YSUNfQ09OQ0VOVFJBVEVEJyA/IDB4ZGMyNjI2IDogMHhkOTc3MDY7XG5cbiAgICB0aGlzLnZlcmRpY3RCZy5jbGVhcigpO1xuICAgIHRoaXMudmVyZGljdEJnLmZpbGxTdHlsZSgweDBiMWYyYSwgMC40NSk7XG4gICAgdGhpcy52ZXJkaWN0QmcuZmlsbFJlY3QoLXRoaXMudmlld1cgLyAyLCAtdGhpcy52aWV3SCAvIDIsIHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgdGhpcy52ZXJkaWN0QmcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk4KTtcbiAgICB0aGlzLnZlcmRpY3RCZy5maWxsUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgdGhpcy52ZXJkaWN0QmcubGluZVN0eWxlKDMuNSwgYm9yZGVyQ29sLCAxKTtcbiAgICB0aGlzLnZlcmRpY3RCZy5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcblxuICAgIHRoaXMudmVyZGljdFRpdGxlLnNldFRleHQoZXYubGFiZWwpO1xuICAgIHRoaXMudmVyZGljdFRpdGxlLnNldENvbG9yKFxuICAgICAgZXYucGFzc2VkID8gJyMwNDc4NTcnIDogZXYudmVyZGljdCA9PT0gJ1RPWElDX0NPTkNFTlRSQVRFRCcgPyAnI2RjMjYyNicgOiAnI2I0NTMwOSdcbiAgICApO1xuXG4gICAgY29uc3QgYm9udXNTdHIgPSBldi5wYXNzZWRcbiAgICAgID8gYFxcbiske2V2LnBvaW50c0F3YXJkZWR9IFBUUyAgKEFjY3VyYWN5OiAke2V2LmFjY3VyYWN5UGN0LnRvRml4ZWQoMSl9JSR7XG4gICAgICAgICAgZXYubWVudGFsTWF0aEJvbnVzID4gMCA/ICcgXHUyMDIyICs1MCBNZW50YWwgTWF0aCEnIDogJydcbiAgICAgICAgfSlgXG4gICAgICA6ICcnO1xuICAgIHRoaXMudmVyZGljdERldGFpbC5zZXRUZXh0KGV2LmRldGFpbCArIGJvbnVzU3RyKTtcblxuICAgIHRoaXMudmVyZGljdE1hdGguc2V0VGV4dChcbiAgICAgIGBNXHUyMDgxVlx1MjA4MSA9IE1cdTIwODJWXHUyMDgyICBcdTIxRDIgIFZcdTIwODEgPSAoJHtvLnRhcmdldE1vbGFyaXR5LnRvRml4ZWQoMil9IFx1MDBENyAke28udGFyZ2V0Vm9sdW1lTWx9KSAvICR7by5zdG9ja01vbGFyaXR5LnRvRml4ZWQoMSl9ID0gJHtvLnJlcXVpcmVkU3RvY2tNbC50b0ZpeGVkKDEpfSBtTFxcbmAgK1xuICAgICAgICBgWU9VUiBNSVg6ICR7dGhpcy5mbGFza1N0b2NrTWwudG9GaXhlZCgxKX0gbUwgU3RvY2sgKyAke3RoaXMuZmxhc2tXYXRlck1sLnRvRml4ZWQoMSl9IG1MIEhcdTIwODJPID0gJHtldi5tZWFzdXJlZFZvbHVtZU1sLnRvRml4ZWQoMSl9IG1MYFxuICAgICk7XG5cbiAgICBpZiAoZXYucGFzc2VkKSB7XG4gICAgICBjb25zdCBpc0xhc3QgPSB0aGlzLm1vZGUgPT09ICdzaGlmdCcgJiYgdGhpcy5vcmRlckluZGV4ID49IHRoaXMub3JkZXJzVG90YWw7XG4gICAgICB0aGlzLnZlcmRpY3RQcmltYXJ5QnRuLnNldExhYmVsKGlzTGFzdCA/ICdTSElGVCBSRVBPUlQnIDogJ05FWFQgT1JERVInKTtcbiAgICAgIHRoaXMudmVyZGljdFByaW1hcnlCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKDAsIDEwMik7XG4gICAgICB0aGlzLnZlcmRpY3RTZWNvbmRhcnlCdG4uY29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZlcmRpY3RQcmltYXJ5QnRuLnNldExhYmVsKCdTS0lQIE9SREVSJyk7XG4gICAgICB0aGlzLnZlcmRpY3RQcmltYXJ5QnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbig5MiwgMTAyKTtcbiAgICAgIHRoaXMudmVyZGljdFNlY29uZGFyeUJ0bi5zZXRMYWJlbCgnUkVUUlkgQkFUQ0gnKTtcbiAgICAgIHRoaXMudmVyZGljdFNlY29uZGFyeUJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24oLTkyLCAxMDIpO1xuICAgICAgdGhpcy52ZXJkaWN0U2Vjb25kYXJ5QnRuLmNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25WZXJkaWN0Q29udGludWUoKTogdm9pZCB7XG4gICAgbGFiQXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjU1KTtcbiAgICB0aGlzLnZlcmRpY3RPcGVuID0gZmFsc2U7XG4gICAgdGhpcy52ZXJkaWN0Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3NoaWZ0JyAmJiB0aGlzLm9yZGVySW5kZXggPj0gdGhpcy5vcmRlcnNUb3RhbCkge1xuICAgICAgdGhpcy5maW5pc2hTaGlmdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmxvYWRPcmRlcih0aGlzLm9yZGVySW5kZXggKyAxKTtcbiAgfVxuXG4gIHByaXZhdGUgb25WZXJkaWN0UmV0cnkoKTogdm9pZCB7XG4gICAgbGFiQXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjU1KTtcbiAgICB0aGlzLnZlcmRpY3RPcGVuID0gZmFsc2U7XG4gICAgdGhpcy52ZXJkaWN0Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucmluc2VGbGFzayhmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlRml6eigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5maXp6QWN0aXZlIHx8IHRoaXMudmVyZGljdE9wZW4pIHJldHVybjtcbiAgICB0aGlzLmZpenpBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMucHJlc3N1cmUgPSBNYXRoLm1heCh0aGlzLnByZXNzdXJlLCAxOCk7XG4gICAgbGFiQXVkaW8ucGxheSgnZml6el9idWJibGUnLCAwLjcpO1xuICAgIHRoaXMuc2hvd1RvYXN0KCdcdTI2QTAgVk9MQVRJTEUgRklaWiBcdTIwMTQgVEFQIFZFTlQgVkFMVkUgW1ZdIScsICcjYzI0MTBjJyk7XG4gICAgdGhpcy5zeW5jRmxhc2tWaXN1YWxzKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25WZW50VmFsdmVDbGljaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy52ZXJkaWN0T3BlbikgcmV0dXJuO1xuICAgIGxhYkF1ZGlvLnBsYXkoJ3ZhbHZlX2hpc3MnLCAwLjY1KTtcblxuICAgIC8vIFNwaW4gdmFsdmUgd2hlZWxcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy52YWx2ZVNwcml0ZSxcbiAgICAgIGFuZ2xlOiB0aGlzLnZhbHZlU3ByaXRlLmFuZ2xlICsgMTIwLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIFNwYXduIHN0ZWFtIHB1ZmZzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIHRoaXMuc3RlYW1QdWZmcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy52YWx2ZVNwcml0ZS54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTYsXG4gICAgICAgIHk6IHRoaXMudmFsdmVTcHJpdGUueSAtIDIwLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzAsXG4gICAgICAgIHZ5OiAtNTUgLSBNYXRoLnJhbmRvbSgpICogNjUsXG4gICAgICAgIHI6IDYgKyBNYXRoLnJhbmRvbSgpICogNyxcbiAgICAgICAgbGlmZTogMC42NSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmZpenpBY3RpdmUgfHwgdGhpcy5wcmVzc3VyZSA+IDApIHtcbiAgICAgIHRoaXMucHJlc3N1cmUgPSBNYXRoLm1heCgwLCB0aGlzLnByZXNzdXJlIC0gMzgpO1xuICAgICAgaWYgKHRoaXMucHJlc3N1cmUgPD0gNCkge1xuICAgICAgICB0aGlzLnByZXNzdXJlID0gMDtcbiAgICAgICAgdGhpcy5maXp6QWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZml6elRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5uZXh0Rml6ekRlbGF5ID0gOSArIE1hdGgucmFuZG9tKCkgKiA1O1xuICAgICAgICB0aGlzLnNjb3JlICs9IDI1O1xuICAgICAgICB0aGlzLnVwZGF0ZU9yZGVyVUkoKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ1x1MjcxMyBQUkVTU1VSRSBWRU5URUQgKCsyNSBQVFMpJywgJyMwNDc4NTcnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY0ZsYXNrVmlzdWFscygpO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlUG93ZXJTdXJnZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wb3dlck91dCB8fCB0aGlzLnZlcmRpY3RPcGVuKSByZXR1cm47XG4gICAgdGhpcy5wb3dlck91dCA9IHRydWU7XG4gICAgdGhpcy5zdXJnZUZsaWNrZXJUaW1lciA9IDAuNTU7XG4gICAgdGhpcy5zdXJnZU92ZXJsYXkuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgwLjU2KTtcbiAgICB0aGlzLnN1cmdlQmFubmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgbGFiQXVkaW8ucGxheSgncG93ZXJfc3VyZ2UnLCAwLjc1KTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvbkdlbmVyYXRvckNsaWNrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnZlcmRpY3RPcGVuKSByZXR1cm47XG4gICAgbGFiQXVkaW8ucGxheSgnZ2VuZXJhdG9yX2NsdW5rJywgMC43NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZ2VuU3ByaXRlLFxuICAgICAgc2NhbGVYOiB0aGlzLmdlblNwcml0ZS5zY2FsZVggKiAxLjEyLFxuICAgICAgc2NhbGVZOiB0aGlzLmdlblNwcml0ZS5zY2FsZVkgKiAwLjksXG4gICAgICBkdXJhdGlvbjogOTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMucG93ZXJPdXQpIHtcbiAgICAgIHRoaXMucG93ZXJPdXQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3VyZ2VUaW1lciA9IDA7XG4gICAgICB0aGlzLm5leHRTdXJnZURlbGF5ID0gMTIgKyBNYXRoLnJhbmRvbSgpICogNjtcbiAgICAgIHRoaXMuc3VyZ2VPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5zdXJnZUJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjU7XG4gICAgICB0aGlzLnVwZGF0ZU9yZGVyVUkoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdcdTI2QTEgQkFDS1VQIFBPV0VSIFJFU1RPUkVEICgrMjUgUFRTKScsICcjMDQ3ODU3Jyk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nLCBiZ0hleDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdFRleHQuc2V0VGV4dChtc2cpO1xuICAgIHRoaXMudG9hc3RUZXh0LnNldEJhY2tncm91bmRDb2xvcihiZ0hleCk7XG4gICAgdGhpcy50b2FzdFRleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnRvYXN0VGV4dC5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAyLjQ7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNoaWZ0KCk6IHZvaWQge1xuICAgIGxhYkF1ZGlvLnN0b3BXYXRlclBvdXIoKTtcbiAgICBjb25zdCBhdmdBY2MgPSB0aGlzLm9yZGVyc0V2YWx1YXRlZCA+IDAgPyB0aGlzLmFjY3VyYWN5U3VtIC8gdGhpcy5vcmRlcnNFdmFsdWF0ZWQgOiAwO1xuICAgIGNvbnN0IHByZXYgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgY29uc3QgYmVzdFNjb3JlID1cbiAgICAgIHRoaXMubW9kZSA9PT0gJ3NoaWZ0J1xuICAgICAgICA/IE1hdGgubWF4KHByZXYuYmVzdFNoaWZ0U2NvcmUsIHRoaXMuc2NvcmUpXG4gICAgICAgIDogTWF0aC5tYXgocHJldi5iZXN0RW5kbGVzc1Njb3JlLCB0aGlzLnNjb3JlKTtcblxuICAgIHZvaWQgcGVyc2lzdFNhdmVEYXRhKHtcbiAgICAgIGJlc3RTaGlmdFNjb3JlOiB0aGlzLm1vZGUgPT09ICdzaGlmdCcgPyBiZXN0U2NvcmUgOiBwcmV2LmJlc3RTaGlmdFNjb3JlLFxuICAgICAgYmVzdEVuZGxlc3NTY29yZTogdGhpcy5tb2RlID09PSAnZW5kbGVzcycgPyBiZXN0U2NvcmUgOiBwcmV2LmJlc3RFbmRsZXNzU2NvcmUsXG4gICAgICB0b3RhbEJhdGNoZXNQcmVwYXJlZDogcHJldi50b3RhbEJhdGNoZXNQcmVwYXJlZCArIHRoaXMuZXhhY3RNYXRjaGVzLFxuICAgIH0pO1xuXG4gICAgbGV0IGdyYWRlOiAnUycgfCAnQScgfCAnQicgfCAnQycgPSAnQyc7XG4gICAgaWYgKHRoaXMuZXhhY3RNYXRjaGVzID49ICh0aGlzLm1vZGUgPT09ICdzaGlmdCcgPyA2IDogNSkgJiYgdGhpcy5lZmZpY2llbmN5UGN0ID49IDg1ICYmIGF2Z0FjYyA+PSA5NSkge1xuICAgICAgZ3JhZGUgPSAnUyc7XG4gICAgfSBlbHNlIGlmICh0aGlzLmV4YWN0TWF0Y2hlcyA+PSA0ICYmIHRoaXMuZWZmaWNpZW5jeVBjdCA+PSA3MCkge1xuICAgICAgZ3JhZGUgPSAnQSc7XG4gICAgfSBlbHNlIGlmICh0aGlzLmV4YWN0TWF0Y2hlcyA+PSAyKSB7XG4gICAgICBncmFkZSA9ICdCJztcbiAgICB9XG5cbiAgICBjb25zdCBzdW1tYXJ5OiBTaGlmdFN1bW1hcnlEYXRhID0ge1xuICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBvcmRlcnNDb21wbGV0ZWQ6IE1hdGgubWF4KDEsIHRoaXMub3JkZXJzRXZhbHVhdGVkKSxcbiAgICAgIG9yZGVyc1RvdGFsOiB0aGlzLm1vZGUgPT09ICdzaGlmdCcgPyB0aGlzLm9yZGVyc1RvdGFsIDogdGhpcy5vcmRlcnNFdmFsdWF0ZWQsXG4gICAgICBleGFjdE1hdGNoZXM6IHRoaXMuZXhhY3RNYXRjaGVzLFxuICAgICAgYXZnQWNjdXJhY3lQY3Q6IGF2Z0FjYyxcbiAgICAgIGVmZmljaWVuY3lQY3Q6IHRoaXMuZWZmaWNpZW5jeVBjdCxcbiAgICAgIHJlYWdlbnRXYXN0ZWRNbDogdGhpcy5yZWFnZW50V2FzdGVkTWwsXG4gICAgICBiZXN0U2NvcmUsXG4gICAgICBncmFkZSxcbiAgICB9O1xuXG4gICAgdGhpcy5zY2VuZS5zdGFydCgnU2hpZnRTdW1tYXJ5U2NlbmUnLCBzdW1tYXJ5KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gdztcbiAgICB0aGlzLnZpZXdIID0gaDtcbiAgICB0aGlzLmNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA4NjA7XG4gICAgY29uc3QgYyA9IHRoaXMuY29tcGFjdDtcblxuICAgIC8vIEJhY2tncm91bmQgY292ZXJcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyAxLiBUb3AgQ2xpbmljYWwgSFVEIEJhclxuICAgIGNvbnN0IGh1ZEggPSBjID8gNDIgOiA0ODtcbiAgICB0aGlzLmh1ZEJhckdmeC5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmFyR2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC45Mik7XG4gICAgdGhpcy5odWRCYXJHZnguZmlsbFJlY3QoMCwgMCwgdywgaHVkSCk7XG4gICAgdGhpcy5odWRCYXJHZngubGluZVN0eWxlKDIsIDB4MGY3NjZlLCAwLjM1KTtcbiAgICB0aGlzLmh1ZEJhckdmeC5saW5lQmV0d2VlbigwLCBodWRILCB3LCBodWRIKTtcblxuICAgIGNvbnN0IGh1ZFkgPSBodWRIIC8gMjtcbiAgICBjb25zdCBzYWZlTGVmdCA9IGMgPyA1NiA6IDE4OyAvLyBsZWF2ZSBjbGVhcmFuY2UgZm9yIGhvc3QgdG9wLWxlZnQgYnV0dG9uIG9uIHBob25lc1xuICAgIHRoaXMuaHVkT3JkZXJUZXh0LnNldEZvbnRTaXplKGMgPyAnMTNweCcgOiAnMTZweCcpLnNldFBvc2l0aW9uKHNhZmVMZWZ0LCBodWRZKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRGb250U2l6ZShjID8gJzEzcHgnIDogJzE1cHgnKS5zZXRQb3NpdGlvbihzYWZlTGVmdCArIChjID8gOTYgOiAxMzgpLCBodWRZKTtcbiAgICB0aGlzLmh1ZEVmZlRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHNhZmVMZWZ0ICsgKGMgPyAxOTggOiAyODQpLCBodWRZKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShjID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldFZpc2libGUoIWMgfHwgdyA+IDcyMClcbiAgICAgIC5zZXRQb3NpdGlvbihzYWZlTGVmdCArIChjID8gMzM2IDogNDU4KSwgaHVkWSk7XG5cbiAgICBsZXQgcmlnaHRDdXJzb3IgPSB3IC0gMTQ7XG4gICAgdGhpcy5tdXRlQnRuLnJlc2l6ZShjID8gNjggOiA3OCwgYyA/IDI4IDogMzIpO1xuICAgIHRoaXMubXV0ZUJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24ocmlnaHRDdXJzb3IgLSAoYyA/IDM0IDogMzkpLCBodWRZKTtcbiAgICByaWdodEN1cnNvciAtPSBjID8gNzYgOiA4ODtcblxuICAgIHRoaXMuY2FsY1RvZ2dsZUJ0bi5yZXNpemUoYyA/IDk2IDogMTEyLCBjID8gMjggOiAzMik7XG4gICAgdGhpcy5jYWxjVG9nZ2xlQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihyaWdodEN1cnNvciAtIChjID8gNDggOiA1NiksIGh1ZFkpO1xuICAgIHJpZ2h0Q3Vyc29yIC09IGMgPyAxMDQgOiAxMjI7XG5cbiAgICBpZiAodGhpcy5tb2RlID09PSAnZW5kbGVzcycpIHtcbiAgICAgIHRoaXMuZW5kU2hpZnRCdG4ucmVzaXplKGMgPyA2OCA6IDgyLCBjID8gMjggOiAzMik7XG4gICAgICB0aGlzLmVuZFNoaWZ0QnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihyaWdodEN1cnNvciAtIChjID8gMzQgOiA0MSksIGh1ZFkpO1xuICAgIH1cblxuICAgIC8vIDIuIExlZnQgWm9uZTogT3JkZXIgQ2xpcGJvYXJkICh0b3AtbGVmdCkgKyAzIFN0b2NrIEJvdHRsZXMgKGJvdHRvbS1sZWZ0KVxuICAgIGNvbnN0IGxlZnRQYWQgPSAxNDtcbiAgICBjb25zdCBjbGlwVyA9IGMgPyBNYXRoLm1pbigyNDIsIHcgKiAwLjMpIDogTWF0aC5taW4oMjg2LCB3ICogMC4yNCk7XG4gICAgY29uc3QgY2xpcEggPSBjID8gMTQyIDogMTc2O1xuICAgIGNvbnN0IGNsaXBYID0gbGVmdFBhZDtcbiAgICBjb25zdCBjbGlwWSA9IGh1ZEggKyAoYyA/IDYgOiAxNCk7XG5cbiAgICB0aGlzLmNsaXBHZnguY2xlYXIoKTtcbiAgICB0aGlzLmNsaXBHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk0KTtcbiAgICB0aGlzLmNsaXBHZnguZmlsbFJvdW5kZWRSZWN0KGNsaXBYLCBjbGlwWSwgY2xpcFcsIGNsaXBILCAxMik7XG4gICAgdGhpcy5jbGlwR2Z4LmxpbmVTdHlsZSgyLCAweDBmNzY2ZSwgMC43NSk7XG4gICAgdGhpcy5jbGlwR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGNsaXBYLCBjbGlwWSwgY2xpcFcsIGNsaXBILCAxMik7XG4gICAgdGhpcy5jbGlwR2Z4LmZpbGxTdHlsZSgweDBmNGM1YywgMSk7XG4gICAgdGhpcy5jbGlwR2Z4LmZpbGxSb3VuZGVkUmVjdChjbGlwWCwgY2xpcFksIGNsaXBXLCBjID8gMjIgOiAzMCwgeyB0bDogMTIsIHRyOiAxMiwgYmw6IDAsIGJyOiAwIH0pO1xuXG4gICAgdGhpcy5jbGlwSGVhZGVyXG4gICAgICAuc2V0Rm9udFNpemUoYyA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihjbGlwWCArIDEwLCBjbGlwWSArIChjID8gMTEgOiAxNSkpO1xuICAgIHRoaXMuY2xpcFJlYWdlbnRCYWRnZVxuICAgICAgLnNldEZvbnRTaXplKGMgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY2xpcFggKyAxMCwgY2xpcFkgKyAoYyA/IDM2IDogNDgpKTtcbiAgICB0aGlzLmNsaXBTcGVjc1xuICAgICAgLnNldEZvbnRTaXplKGMgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0TGluZVNwYWNpbmcoYyA/IDIgOiA1KVxuICAgICAgLnNldFBvc2l0aW9uKGNsaXBYICsgMTAsIGNsaXBZICsgKGMgPyA1MiA6IDY4KSk7XG4gICAgdGhpcy5jbGlwSGF6YXJkTm90ZVxuICAgICAgLnNldEZvbnRTaXplKGMgPyAnMTBweCcgOiAnMTFweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY2xpcFggKyAxMCwgY2xpcFkgKyBjbGlwSCAtIChjID8gMTEgOiAxNikpO1xuXG4gICAgLy8gU3RvY2sgYm90dGxlcyBncm91bmRlZCBhbG9uZyBsb3dlci1sZWZ0IGJlbmNoXG4gICAgY29uc3QgYmVuY2hZID0gaCAtIChjID8gNjIgOiA3Nik7XG4gICAgY29uc3QgYm90dGxlU2NhbGUgPSBjID8gTWF0aC5taW4oMC4zNiwgaCAvIDExNTApIDogTWF0aC5taW4oMC41NiwgaCAvIDEyODApO1xuICAgIGNvbnN0IGJvdHRsZVNwYWNpbmcgPSBjID8gTWF0aC5taW4oNzIsIHcgKiAwLjA4NSkgOiBNYXRoLm1pbig5NiwgdyAqIDAuMDgyKTtcbiAgICBjb25zdCBmaXJzdEJvdHRsZVggPSBsZWZ0UGFkICsgYm90dGxlU3BhY2luZyAqIDAuNjI7XG5cbiAgICB0aGlzLmJvdHRsZXMuZm9yRWFjaCgoYiwgaWR4KSA9PiB7XG4gICAgICBiLmJhc2VYID0gZmlyc3RCb3R0bGVYICsgaWR4ICogYm90dGxlU3BhY2luZztcbiAgICAgIGIuYmFzZVkgPSBiZW5jaFk7XG4gICAgICBiLnNwcml0ZS5zZXRQb3NpdGlvbihiLmJhc2VYLCBiLmJhc2VZKS5zZXRTY2FsZShib3R0bGVTY2FsZSk7XG5cbiAgICAgIGNvbnN0IHRhZ1cgPSBjID8gNTQgOiA2NjtcbiAgICAgIGNvbnN0IHRhZ0ggPSBjID8gMjAgOiAyNDtcbiAgICAgIGNvbnN0IHRhZ1kgPSBiLmJhc2VZIC0gKGMgPyA0MiA6IDY0KTtcbiAgICAgIGIudGFnQmcuY2xlYXIoKTtcbiAgICAgIGIudGFnQmcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk0KTtcbiAgICAgIGIudGFnQmcuZmlsbFJvdW5kZWRSZWN0KGIuYmFzZVggLSB0YWdXIC8gMiwgdGFnWSAtIHRhZ0ggLyAyLCB0YWdXLCB0YWdILCA2KTtcbiAgICAgIGIudGFnQmcubGluZVN0eWxlKDEuNSwgUkVBR0VOVFNbYi5pZF0uaGV4Q29sb3IsIDAuOSk7XG4gICAgICBiLnRhZ0JnLnN0cm9rZVJvdW5kZWRSZWN0KGIuYmFzZVggLSB0YWdXIC8gMiwgdGFnWSAtIHRhZ0ggLyAyLCB0YWdXLCB0YWdILCA2KTtcblxuICAgICAgYi50YWdUZXh0LnNldEZvbnRTaXplKGMgPyAnMTFweCcgOiAnMTNweCcpLnNldFBvc2l0aW9uKGIuYmFzZVgsIHRhZ1kpO1xuICAgICAgYi5uYW1lVGV4dC5zZXRGb250U2l6ZShjID8gJzEwcHgnIDogJzExcHgnKS5zZXRQb3NpdGlvbihiLmJhc2VYLCBiLmJhc2VZICsgMTEpO1xuICAgIH0pO1xuICAgIHRoaXMucmVkcmF3Qm90dGxlSGlnaGxpZ2h0cygpO1xuXG4gICAgLy8gMy4gQ2VudGVyIFpvbmU6IFZvbHVtZXRyaWMgRmxhc2sgKyBEaXN0aWxsZWQgV2F0ZXIgRGlzcGVuc2VyICsgUGlwZXR0ZSBDb250cm9sIFN0cmlwXG4gICAgY29uc3QgZmxhc2tYID0gdyAqIChjID8gMC41MSA6IDAuNDkpO1xuICAgIGNvbnN0IGZsYXNrQm90dG9tWSA9IGJlbmNoWSArIChjID8gNCA6IDYpO1xuICAgIGNvbnN0IGZsYXNrU2NhbGUgPSBjID8gTWF0aC5taW4oMC41NiwgKGggLSAxNDApIC8gNDcwKSA6IE1hdGgubWluKDAuODYsIChoIC0gMTkwKSAvIDUwMCk7XG4gICAgdGhpcy5mbGFzay5zZXRMYXlvdXQoZmxhc2tYLCBmbGFza0JvdHRvbVksIGZsYXNrU2NhbGUpO1xuXG4gICAgY29uc3Qgd2F0ZXJYID0gZmxhc2tYIC0gKGMgPyA5OCA6IDE0Nik7XG4gICAgY29uc3Qgd2F0ZXJTY2FsZSA9IGMgPyBib3R0bGVTY2FsZSAqIDAuOTggOiBib3R0bGVTY2FsZSAqIDEuMDI7XG4gICAgdGhpcy53YXRlclNwcml0ZS5zZXRQb3NpdGlvbih3YXRlclgsIGJlbmNoWSkuc2V0U2NhbGUod2F0ZXJTY2FsZSk7XG4gICAgdGhpcy53YXRlckxhYmVsXG4gICAgICAuc2V0Rm9udFNpemUoYyA/ICcxMHB4JyA6ICcxMXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbih3YXRlclgsIGJlbmNoWSAtIChjID8gMzYgOiA1NikpO1xuXG4gICAgLy8gUGlwZXR0ZSByZXN0aW5nIGFib3ZlIHNlbGVjdGVkIGJvdHRsZVxuICAgIGNvbnN0IHNlbFNsb3QgPSB0aGlzLmJvdHRsZXMuZmluZCgoYikgPT4gYi5pZCA9PT0gdGhpcy5zZWxlY3RlZFJlYWdlbnQpID8/IHRoaXMuYm90dGxlc1swXTtcbiAgICB0aGlzLnBpcGV0dGVSZXN0UG9zID0ge1xuICAgICAgeDogc2VsU2xvdC5iYXNlWCxcbiAgICAgIHk6IHNlbFNsb3QuYmFzZVkgLSAoYyA/IDExMiA6IDE2OCksXG4gICAgfTtcbiAgICBpZiAoIXRoaXMucGlwZXR0ZUJ1c3kpIHtcbiAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnBpcGV0dGVTcHJpdGUpO1xuICAgICAgdGhpcy5waXBldHRlU3ByaXRlXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnBpcGV0dGVSZXN0UG9zLngsIHRoaXMucGlwZXR0ZVJlc3RQb3MueSlcbiAgICAgICAgLnNldFNjYWxlKGMgPyAwLjM0IDogMC41KTtcbiAgICB9XG5cbiAgICAvLyBCb3R0b20gQWN0aW9uIENvbnRyb2wgRG9jayAoUGlwZXR0ZSBzdGVwcGVyICsgRGlzcGVuc2UgKyBXYXRlciBQb3VyICsgRHJvcCArIFJpbnNlKVxuICAgIGNvbnN0IGRvY2tZID0gaCAtIChjID8gMjYgOiAzMik7XG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDI4LCBjID8gODAwIDogOTQwKTtcbiAgICBjb25zdCBwYW5lbEggPSBjID8gNDggOiA1NjtcbiAgICBjb25zdCBwYW5lbFggPSB3IC8gMiAtIHBhbmVsVyAvIDI7XG4gICAgY29uc3QgcGFuZWxUb3AgPSBoIC0gcGFuZWxIIC0gNDtcblxuICAgIHRoaXMucGlwZXR0ZVBhbmVsR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5waXBldHRlUGFuZWxHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk0KTtcbiAgICB0aGlzLnBpcGV0dGVQYW5lbEdmeC5maWxsUm91bmRlZFJlY3QocGFuZWxYLCBwYW5lbFRvcCwgcGFuZWxXLCBwYW5lbEgsIDEyKTtcbiAgICB0aGlzLnBpcGV0dGVQYW5lbEdmeC5saW5lU3R5bGUoMiwgMHgwZjc2NmUsIDAuNTUpO1xuICAgIHRoaXMucGlwZXR0ZVBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHBhbmVsWCwgcGFuZWxUb3AsIHBhbmVsVywgcGFuZWxILCAxMik7XG5cbiAgICAvLyBQaXBldHRlIFJlYWRvdXQgYmFkZ2UgY2xlYW5seSBwb3NpdGlvbmVkIHVuZGVyIHRoZSBPcmRlciBDbGlwYm9hcmQgKHplcm8gb3ZlcmxhcCB3aXRoIGJvdHRsZXMpXG4gICAgdGhpcy5waXBldHRlUmVhZG91dFxuICAgICAgLnNldEZvbnRTaXplKGMgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0QmFja2dyb3VuZENvbG9yKCcjZWVmY2Y5JylcbiAgICAgIC5zZXRQYWRkaW5nKDgsIDMsIDgsIDMpXG4gICAgICAuc2V0UG9zaXRpb24oY2xpcFggKyBjbGlwVyAvIDIsIGNsaXBZICsgY2xpcEggKyAoYyA/IDE0IDogMjApKTtcblxuICAgIC8vIFN0ZXAgYnV0dG9ucyBvbiBsZWZ0IHNpZGUgb2YgZG9ja1xuICAgIGNvbnN0IHN0ZXBXID0gYyA/IDM4IDogNDQ7XG4gICAgY29uc3Qgc3RlcEggPSBjID8gMzIgOiAzNjtcbiAgICBjb25zdCBzdGVwR2FwID0gNDtcbiAgICBsZXQgY3Vyc29yWCA9IHBhbmVsWCArIDEyICsgc3RlcFcgLyAyO1xuICAgIHRoaXMuc3RlcEJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4ucmVzaXplKHN0ZXBXLCBzdGVwSCk7XG4gICAgICBidG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGN1cnNvclgsIGRvY2tZKTtcbiAgICAgIGN1cnNvclggKz0gc3RlcFcgKyBzdGVwR2FwO1xuICAgIH0pO1xuXG4gICAgLy8gRGlzcGVuc2UgYnV0dG9uXG4gICAgY29uc3QgZGlzcFcgPSBjID8gMTMyIDogMTY0O1xuICAgIGNvbnN0IGFjdEggPSBjID8gMzYgOiA0MjtcbiAgICBjdXJzb3JYICs9IChkaXNwVyAtIHN0ZXBXKSAvIDIgKyA2O1xuICAgIHRoaXMuZGlzcGVuc2VCdG4ucmVzaXplKGRpc3BXLCBhY3RIKTtcbiAgICB0aGlzLmRpc3BlbnNlQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjdXJzb3JYLCBkb2NrWSk7XG4gICAgY3Vyc29yWCArPSBkaXNwVyAvIDIgKyAxMDtcblxuICAgIC8vIFBvdXIgSDJPIGJ1dHRvblxuICAgIGNvbnN0IHBvdXJXID0gYyA/IDEyNCA6IDE1MDtcbiAgICB0aGlzLnBvdXJCdG4ucmVzaXplKHBvdXJXLCBhY3RIKTtcbiAgICB0aGlzLnBvdXJCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGN1cnNvclggKyBwb3VyVyAvIDIsIGRvY2tZKTtcbiAgICBjdXJzb3JYICs9IHBvdXJXICsgODtcblxuICAgIC8vIEZpbmUgRHJvcCBidXR0b25cbiAgICBjb25zdCBkcm9wVyA9IGMgPyA5MiA6IDEwODtcbiAgICB0aGlzLmRyb3BCdG4ucmVzaXplKGRyb3BXLCBhY3RIKTtcbiAgICB0aGlzLmRyb3BCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGN1cnNvclggKyBkcm9wVyAvIDIsIGRvY2tZKTtcbiAgICBjdXJzb3JYICs9IGRyb3BXICsgODtcblxuICAgIC8vIFJpbnNlIGJ1dHRvblxuICAgIGNvbnN0IHJpbnNlVyA9IGMgPyA2OCA6IDg0O1xuICAgIHRoaXMucmluc2VCdG4ucmVzaXplKHJpbnNlVywgYWN0SCk7XG4gICAgdGhpcy5yaW5zZUJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24oTWF0aC5taW4ocGFuZWxYICsgcGFuZWxXIC0gcmluc2VXIC8gMiAtIDEwLCBjdXJzb3JYICsgcmluc2VXIC8gMiksIGRvY2tZKTtcblxuICAgIC8vIDQuIFJpZ2h0IFpvbmU6IFNwZWN0cm9waG90b21ldGVyIFRlbGVtZXRyeSArIFN1Ym1pdCArIEhhemFyZCBTdGF0aW9uXG4gICAgY29uc3QgcmlnaHRDb2xXID0gYyA/IE1hdGgubWluKDI1MCwgdyAqIDAuMzEpIDogTWF0aC5taW4oMzEwLCB3ICogMC4yNik7XG4gICAgY29uc3QgcmlnaHRYID0gdyAtIHJpZ2h0Q29sVyAtIDE0O1xuXG4gICAgLy8gSGF6YXJkIFN0YXRpb24gKHRvcC1yaWdodCB1bmRlciBIVUQpXG4gICAgY29uc3QgaGF6WSA9IGh1ZEggKyAoYyA/IDYgOiAxNCk7XG4gICAgY29uc3QgaGF6SCA9IGMgPyA5MiA6IDEyMDtcbiAgICB0aGlzLmhhemFyZFJlY3QgPSB7IHg6IHJpZ2h0WCwgeTogaGF6WSwgdzogcmlnaHRDb2xXLCBoOiBoYXpIIH07XG5cbiAgICBjb25zdCB2YWx2ZVggPSByaWdodFggKyByaWdodENvbFcgKiAwLjI4O1xuICAgIGNvbnN0IGdlblggPSByaWdodFggKyByaWdodENvbFcgKiAwLjc0O1xuICAgIGNvbnN0IGhhelNwcml0ZVkgPSBoYXpZICsgaGF6SCAqIDAuMzM7XG4gICAgdGhpcy52YWx2ZVNwcml0ZS5zZXRQb3NpdGlvbih2YWx2ZVgsIGhhelNwcml0ZVkpLnNldFNjYWxlKGMgPyAwLjE5IDogMC4yNyk7XG4gICAgdGhpcy52YWx2ZUxhYmVsLnNldEZvbnRTaXplKGMgPyAnMTBweCcgOiAnMTFweCcpLnNldFBvc2l0aW9uKHZhbHZlWCwgaGF6WSArIGhhekggLSAzNCk7XG4gICAgdGhpcy5wcmVzc3VyZUxhYmVsLnNldEZvbnRTaXplKGMgPyAnMTBweCcgOiAnMTFweCcpLnNldFBvc2l0aW9uKHZhbHZlWCwgaGF6WSArIGhhekggLSAyMSk7XG5cbiAgICB0aGlzLmdlblNwcml0ZS5zZXRQb3NpdGlvbihnZW5YLCBoYXpTcHJpdGVZKS5zZXRTY2FsZShjID8gMC4xOSA6IDAuMjcpO1xuICAgIHRoaXMuZ2VuTGFiZWwuc2V0Rm9udFNpemUoYyA/ICcxMHB4JyA6ICcxMXB4Jykuc2V0UG9zaXRpb24oZ2VuWCwgaGF6WSArIGhhekggLSAyMik7XG5cbiAgICAvLyBTcGVjdHJvcGhvdG9tZXRlciBPTEVEIFRlbGVtZXRyeSBQYW5lbCArIEhhcmR3YXJlIFNwcml0ZSAobWlkZGxlLXJpZ2h0KVxuICAgIGNvbnN0IHNwZWNZID0gaGF6WSArIGhhekggKyAoYyA/IDYgOiAxNCk7XG4gICAgY29uc3Qgc3BlY0ggPSBjID8gMTE4IDogMTY0O1xuICAgIHRoaXMuc3BlY3Ryb1JlY3QgPSB7IHg6IHJpZ2h0WCwgeTogc3BlY1ksIHc6IHJpZ2h0Q29sVywgaDogc3BlY0ggfTtcblxuICAgIHRoaXMuc3BlY3Ryb1RpdGxlXG4gICAgICAuc2V0Rm9udFNpemUoYyA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihyaWdodFggKyAxMiwgc3BlY1kgKyAoYyA/IDE0IDogMTgpKTtcbiAgICB0aGlzLnNwZWN0cm9Nb2xhcml0eVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjID8gJzE0cHgnIDogJzE3cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0WCArIDEyLCBzcGVjWSArIChjID8gMzUgOiA0NikpO1xuICAgIHRoaXMuc3BlY3Ryb1ZvbHVtZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjID8gJzExcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0WCArIDEyLCBzcGVjWSArIChjID8gNTQgOiA3MCkpO1xuICAgIHRoaXMuc3BlY3Ryb1N0YXR1c1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShjID8gJzExcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0WCArIDEyLCBzcGVjWSArIHNwZWNIIC0gKGMgPyAxNCA6IDE4KSk7XG5cbiAgICAvLyBIYXJkd2FyZSBzcGVjdHJvcGhvdG9tZXRlciBzcHJpdGUgc2l0dGluZyBvbiByaWdodCBiZW5jaCBiZWhpbmQvYmVsb3cgcGFuZWxcbiAgICB0aGlzLnNwZWN0cm9TcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihyaWdodFggKyByaWdodENvbFcgKiAwLjUsIGJlbmNoWSArIChjID8gMTIgOiAxNikpXG4gICAgICAuc2V0U2NhbGUoYyA/IDAuMzQgOiAwLjUyKVxuICAgICAgLnNldFZpc2libGUoIWMgfHwgaCA+IDQwMCk7XG5cbiAgICAvLyBTdWJtaXQgQmF0Y2ggYnV0dG9uIHJpZ2h0IHVuZGVyIHNwZWN0cm9waG90b21ldGVyIHRlbGVtZXRyeVxuICAgIGNvbnN0IHN1Ym1pdFkgPSBzcGVjWSArIHNwZWNIICsgKGMgPyAyMyA6IDMyKTtcbiAgICB0aGlzLnN1Ym1pdEJ0bi5yZXNpemUocmlnaHRDb2xXLCBjID8gMzYgOiA0Nik7XG4gICAgdGhpcy5zdWJtaXRCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKHJpZ2h0WCArIHJpZ2h0Q29sVyAvIDIsIHN1Ym1pdFkpO1xuXG4gICAgLy8gU3VyZ2Ugb3ZlcmxheSAmIGJhbm5lciAoc2VwYXJhdGVkIHZlcnRpY2FsbHkgZnJvbSB0b2FzdFRleHQpXG4gICAgdGhpcy5zdXJnZU92ZXJsYXkuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTaXplKHcsIGgpO1xuICAgIHRoaXMuc3VyZ2VCYW5uZXIuc2V0Rm9udFNpemUoYyA/ICcxM3B4JyA6ICcxNXB4Jykuc2V0UG9zaXRpb24odyAvIDIsIGh1ZEggKyAyMik7XG5cbiAgICAvLyBUb2FzdCAmIE1vZGFsc1xuICAgIHRoaXMudG9hc3RUZXh0LnNldEZvbnRTaXplKGMgPyAnMTJweCcgOiAnMTRweCcpLnNldFBvc2l0aW9uKHcgLyAyLCBodWRIICsgKGMgPyA1MCA6IDU4KSk7XG4gICAgdGhpcy52ZXJkaWN0Q29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgdGhpcy5jYWxjQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLSAxMzQsIGh1ZEggKyAxNjApO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy52ZXJkaWN0T3BlbikgcmV0dXJuO1xuXG4gICAgdGhpcy5vcmRlckVsYXBzZWRTZWMgKz0gZHQ7XG5cbiAgICAvLyBIb2xkLXRvLXBvdXIgd2F0ZXIgdmlhIGJ1dHRvbiwgZGlzcGVuc2VyIHNwcml0ZSwgb3IgU3BhY2ViYXJcbiAgICBjb25zdCBzcGFjZUhlbGQgPSBCb29sZWFuKHRoaXMuc3BhY2VLZXk/LmlzRG93bik7XG4gICAgY29uc3QgYWN0aXZlUG91ciA9ICh0aGlzLnBvdXJpbmdXYXRlciB8fCBzcGFjZUhlbGQpICYmICF0aGlzLnBpcGV0dGVCdXN5O1xuICAgIGlmIChzcGFjZUhlbGQgJiYgIXRoaXMucG91cmluZ1dhdGVyICYmICF0aGlzLnBpcGV0dGVCdXN5KSB7XG4gICAgICB0aGlzLnNldFBvdXJpbmdXYXRlcih0cnVlKTtcbiAgICB9IGVsc2UgaWYgKCFzcGFjZUhlbGQgJiYgdGhpcy5wb3VyaW5nV2F0ZXIgJiYgIXRoaXMuaW5wdXQuYWN0aXZlUG9pbnRlci5pc0Rvd24pIHtcbiAgICAgIHRoaXMuc2V0UG91cmluZ1dhdGVyKGZhbHNlKTtcbiAgICB9XG5cbiAgICBpZiAoYWN0aXZlUG91cikge1xuICAgICAgY29uc3QgdG90YWwgPSB0aGlzLmZsYXNrU3RvY2tNbCArIHRoaXMuZmxhc2tXYXRlck1sO1xuICAgICAgY29uc3QgdGFyZ2V0ViA9IHRoaXMuY3VycmVudE9yZGVyLnRhcmdldFZvbHVtZU1sO1xuICAgICAgLy8gU21vb3RobHkgc2xvdyBkb3duIG5lYXIgdGhlIG5hcnJvdyBuZWNrICg+NzglIGZ1bGwpIHNvIHRoZSBwbGF5ZXIgY2FuIG5haWwgdGhlIG1lbmlzY3VzIVxuICAgICAgY29uc3QgbmVhck5lY2sgPSB0b3RhbCA+PSB0YXJnZXRWICogMC43ODtcbiAgICAgIGNvbnN0IHJhdGVNbFBlclNlYyA9IG5lYXJOZWNrID8gdGFyZ2V0ViAqIDAuMTQgOiB0YXJnZXRWICogMC40MjtcbiAgICAgIGNvbnN0IG1heENhcCA9IHRhcmdldFYgKiAxLjE2O1xuXG4gICAgICBpZiAodG90YWwgPCBtYXhDYXApIHtcbiAgICAgICAgdGhpcy5mbGFza1dhdGVyTWwgPSBNYXRoLm1pbihtYXhDYXAgLSB0aGlzLmZsYXNrU3RvY2tNbCwgdGhpcy5mbGFza1dhdGVyTWwgKyByYXRlTWxQZXJTZWMgKiBkdCk7XG4gICAgICAgIHRoaXMuc3luY0ZsYXNrVmlzdWFscygpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRQb3VyaW5nV2F0ZXIoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIER5bmFtaWMgSGF6YXJkIDE6IFZvbGF0aWxlIEZpenogJiBQcmVzc3VyZSBHYXVnZVxuICAgIGlmICh0aGlzLmN1cnJlbnRPcmRlci52b2xhdGlsZUZpenogJiYgdGhpcy5mbGFza1N0b2NrTWwgPiAwKSB7XG4gICAgICBpZiAoIXRoaXMuZml6ekFjdGl2ZSkge1xuICAgICAgICB0aGlzLmZpenpUaW1lciArPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuZml6elRpbWVyID49IHRoaXMubmV4dEZpenpEZWxheSkge1xuICAgICAgICAgIHRoaXMuYWN0aXZhdGVGaXp6KCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucHJlc3N1cmUgPSBNYXRoLm1pbigxMDAsIHRoaXMucHJlc3N1cmUgKyAxMi41ICogZHQpO1xuICAgICAgICB0aGlzLmZpenpTb3VuZENvb2xkb3duIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5maXp6U291bmRDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5maXp6U291bmRDb29sZG93biA9IDEuNjtcbiAgICAgICAgICBsYWJBdWRpby5wbGF5KCdmaXp6X2J1YmJsZScsIDAuNDUpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY0ZsYXNrVmlzdWFscygpO1xuICAgICAgICBpZiAodGhpcy5wcmVzc3VyZSA+PSAxMDApIHtcbiAgICAgICAgICAvLyBNZXNzeSBmb2FtIHNwaWxsIVxuICAgICAgICAgIGxhYkF1ZGlvLnBsYXkoJ2JhdGNoX2ZhaWwnLCAwLjc1KTtcbiAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA4KTtcbiAgICAgICAgICB0aGlzLnNob3dUb2FzdCgnVk9MQVRJTEUgU1BJTEwhIEZMQVNLIE9WRVJGTE9XRUQgXHUyMDE0IFZFTlQgSU4gVElNRSEnLCAnI2RjMjYyNicpO1xuICAgICAgICAgIHRoaXMucmluc2VGbGFzayh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIER5bmFtaWMgSGF6YXJkIDI6IFJhbmRvbSBQb3dlciBTdXJnZXNcbiAgICBpZiAodGhpcy5jdXJyZW50T3JkZXIucG93ZXJTdXJnZUVuYWJsZWQgJiYgIXRoaXMucG93ZXJPdXQpIHtcbiAgICAgIHRoaXMuc3VyZ2VUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLnN1cmdlVGltZXIgPj0gdGhpcy5uZXh0U3VyZ2VEZWxheSkge1xuICAgICAgICB0aGlzLmFjdGl2YXRlUG93ZXJTdXJnZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnBvd2VyT3V0KSB7XG4gICAgICBpZiAodGhpcy5zdXJnZUZsaWNrZXJUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5zdXJnZUZsaWNrZXJUaW1lciAtPSBkdDtcbiAgICAgICAgdGhpcy5zdXJnZU92ZXJsYXkuc2V0QWxwaGEoTWF0aC5yYW5kb20oKSA+IDAuNCA/IDAuNjIgOiAwLjI1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3VyZ2VPdmVybGF5LnNldEFscGhhKDAuNTggKyBNYXRoLnNpbih0aGlzLm9yZGVyRWxhcHNlZFNlYyAqIDUpICogMC4wNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHN0ZWFtIHB1ZmZzXG4gICAgdGhpcy5zdGVhbUdmeC5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnN0ZWFtUHVmZnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnN0ZWFtUHVmZnNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuciArPSAxNiAqIGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3RlYW1QdWZmcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0ZWFtR2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgTWF0aC5taW4oMC44NSwgcC5saWZlICogMS40KSk7XG4gICAgICAgIHRoaXMuc3RlYW1HZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUb2FzdCBmYWRlXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPD0gMC40KSB7XG4gICAgICAgIHRoaXMudG9hc3RUZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIHRoaXMudG9hc3RUaW1lciAvIDAuNCkpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMudG9hc3RUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZmxhc2sudXBkYXRlKGR0KTtcbiAgICB0aGlzLnJlbmRlclNwZWN0cm9waG90b21ldGVyUGFuZWwoKTtcbiAgICB0aGlzLnJlbmRlckhhemFyZFN0YXRpb24oKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTcGVjdHJvcGhvdG9tZXRlclBhbmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLnNwZWN0cm9SZWN0O1xuICAgIHRoaXMuc3BlY3Ryb0dmeC5jbGVhcigpO1xuXG4gICAgLy8gRGFyayBjbGluaWNhbCBPTEVEIGJlemVsXG4gICAgdGhpcy5zcGVjdHJvR2Z4LmZpbGxTdHlsZSgweDBmMTcyYSwgMC45NCk7XG4gICAgdGhpcy5zcGVjdHJvR2Z4LmZpbGxSb3VuZGVkUmVjdChyLngsIHIueSwgci53LCByLmgsIDEyKTtcbiAgICB0aGlzLnNwZWN0cm9HZngubGluZVN0eWxlKDIuNSwgdGhpcy5wb3dlck91dCA/IDB4ZDk3NzA2IDogMHgwNmI2ZDQsIDAuOSk7XG4gICAgdGhpcy5zcGVjdHJvR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHIueCwgci55LCByLncsIHIuaCwgMTIpO1xuXG4gICAgaWYgKHRoaXMucG93ZXJPdXQpIHtcbiAgICAgIHRoaXMuc3BlY3Ryb1RpdGxlLnNldFRleHQoJ1NQRUNUUk9QSE9UT01FVEVSIFx1MjAyMiBPRkZMSU5FJykuc2V0Q29sb3IoJyNmYmJmMjQnKTtcbiAgICAgIHRoaXMuc3BlY3Ryb01vbGFyaXR5VGV4dC5zZXRUZXh0KCdOTyBQT1dFUicpLnNldENvbG9yKCcjZjU5ZTBiJyk7XG4gICAgICB0aGlzLnNwZWN0cm9Wb2x1bWVUZXh0LnNldFRleHQoJ0FDVElWQVRFIEJBQ0tVUCBHRU4gW0ddJykuc2V0Q29sb3IoJyNmZGU2OGEnKTtcbiAgICAgIHRoaXMuc3BlY3Ryb1N0YXR1c1RleHQuc2V0VGV4dCgnVEVMRU1FVFJZIFNVU1BFTkRFRCcpLnNldENvbG9yKCcjZjg3MTcxJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgbyA9IHRoaXMuY3VycmVudE9yZGVyO1xuICAgIGNvbnN0IHRvdGFsTWwgPSB0aGlzLmZsYXNrU3RvY2tNbCArIHRoaXMuZmxhc2tXYXRlck1sO1xuICAgIGNvbnN0IGN1cnJNID0gdGhpcy5nZXRDdXJyZW50TW9sYXJpdHkoKTtcbiAgICBjb25zdCBzcGVjID0gdGhpcy5mbGFza1JlYWdlbnQgPyBSRUFHRU5UU1t0aGlzLmZsYXNrUmVhZ2VudF0gOiBSRUFHRU5UU1tvLnJlYWdlbnRdO1xuXG4gICAgdGhpcy5zcGVjdHJvVGl0bGVcbiAgICAgIC5zZXRUZXh0KGBTUEVDVFJPUEhPVE9NRVRFUiAoJHtzcGVjLndhdmVsZW5ndGhObX0gbm0pYClcbiAgICAgIC5zZXRDb2xvcignIzY3ZThmOScpO1xuICAgIHRoaXMuc3BlY3Ryb01vbGFyaXR5VGV4dFxuICAgICAgLnNldFRleHQoYE06ICR7Y3Vyck0udG9GaXhlZCgzKX0gTWApXG4gICAgICAuc2V0Q29sb3IoJyNmOGZhZmMnKTtcbiAgICB0aGlzLnNwZWN0cm9Wb2x1bWVUZXh0XG4gICAgICAuc2V0VGV4dChgVk9MOiAke3RvdGFsTWwudG9GaXhlZCgxKX0gLyAke28udGFyZ2V0Vm9sdW1lTWx9IG1MYClcbiAgICAgIC5zZXRDb2xvcignI2NiZDVlMScpO1xuXG4gICAgLy8gTGl2ZSBCZWVyLUxhbWJlcnQgYWJzb3JiYW5jZSBiYXIgKyBjdXZldHRlIGJlYW0gZ3JhcGhpY1xuICAgIGNvbnN0IGJhclggPSByLnggKyAxMjtcbiAgICBjb25zdCBiYXJZID0gci55ICsgci5oIC0gKHRoaXMuY29tcGFjdCA/IDQ4IDogNjQpO1xuICAgIGNvbnN0IGJhclcgPSByLncgLSAyNDtcbiAgICBjb25zdCBiYXJIID0gdGhpcy5jb21wYWN0ID8gMTYgOiAyMDtcblxuICAgIC8vIEJhciB0cmFja1xuICAgIHRoaXMuc3BlY3Ryb0dmeC5maWxsU3R5bGUoMHgxZTI5M2IsIDEpO1xuICAgIHRoaXMuc3BlY3Ryb0dmeC5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNik7XG5cbiAgICAvLyBTY2FsZSBtb2xhcml0eSBvbnRvIGJhciB3aGVyZSB0YXJnZXRNb2xhcml0eSBzaXRzIGF0IDY1JSBvZiBiYXIgd2lkdGhcbiAgICBjb25zdCBtYXhEaXNwbGF5TSA9IG8udGFyZ2V0TW9sYXJpdHkgLyAwLjY1O1xuICAgIGNvbnN0IGN1cnJGcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAoY3Vyck0gLyBtYXhEaXNwbGF5TSwgMCwgMSk7XG4gICAgY29uc3QgdGFyZ2V0WCA9IGJhclggKyBiYXJXICogMC42NTtcblxuICAgIGlmIChjdXJyRnJhYyA+IDAuMDA1KSB7XG4gICAgICB0aGlzLnNwZWN0cm9HZnguZmlsbFN0eWxlKHNwZWMuaGV4Q29sb3IsIDAuOTIpO1xuICAgICAgdGhpcy5zcGVjdHJvR2Z4LmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBNYXRoLm1heCg2LCBiYXJXICogY3VyckZyYWMpLCBiYXJILCA2KTtcbiAgICB9XG5cbiAgICAvLyBUYXJnZXQgdG9sZXJhbmNlIGJhbmQgb24gYWJzb3JiYW5jZSBiYXJcbiAgICBjb25zdCB0b2xIYWxmVyA9IGJhclcgKiAwLjY1ICogby50b2xlcmFuY2VQY3Q7XG4gICAgdGhpcy5zcGVjdHJvR2Z4LmZpbGxTdHlsZSgweDEwYjk4MSwgMC4yNSk7XG4gICAgdGhpcy5zcGVjdHJvR2Z4LmZpbGxSZWN0KHRhcmdldFggLSB0b2xIYWxmVywgYmFyWSAtIDIsIHRvbEhhbGZXICogMiwgYmFySCArIDQpO1xuICAgIHRoaXMuc3BlY3Ryb0dmeC5saW5lU3R5bGUoMi41LCAweDM0ZDM5OSwgMSk7XG4gICAgdGhpcy5zcGVjdHJvR2Z4LmxpbmVCZXR3ZWVuKHRhcmdldFgsIGJhclkgLSA0LCB0YXJnZXRYLCBiYXJZICsgYmFySCArIDQpO1xuXG4gICAgLy8gUmVhbC10aW1lIG9wdGljYWwgc3RhdHVzXG4gICAgaWYgKHRvdGFsTWwgPCAxKSB7XG4gICAgICB0aGlzLnNwZWN0cm9TdGF0dXNUZXh0LnNldFRleHQoJ1JFQURZIFx1MjAxNCBESVNQRU5TRSBTVE9DSyBWXHUyMDgxJykuc2V0Q29sb3IoJyM5NGEzYjgnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZmxhc2tSZWFnZW50ICE9PSBvLnJlYWdlbnQpIHtcbiAgICAgIHRoaXMuc3BlY3Ryb1N0YXR1c1RleHQuc2V0VGV4dCgnXHUyNkEwIFdST05HIFJFQUdFTlQgREVURUNURUQnKS5zZXRDb2xvcignI2Y4NzE3MScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBtb2xFcnIgPSAoY3Vyck0gLSBvLnRhcmdldE1vbGFyaXR5KSAvIG8udGFyZ2V0TW9sYXJpdHk7XG4gICAgICBjb25zdCB2b2xFcnIgPSAodG90YWxNbCAtIG8udGFyZ2V0Vm9sdW1lTWwpIC8gby50YXJnZXRWb2x1bWVNbDtcbiAgICAgIGlmIChNYXRoLmFicyhtb2xFcnIpIDw9IG8udG9sZXJhbmNlUGN0ICYmIE1hdGguYWJzKHZvbEVycikgPD0gMC4wNCkge1xuICAgICAgICB0aGlzLnNwZWN0cm9TdGF0dXNUZXh0LnNldFRleHQoJ1x1MjcxMyBJTiBTUEVDIFx1MjAxNCBSRUFEWSBUTyBTVUJNSVQnKS5zZXRDb2xvcignIzM0ZDM5OScpO1xuICAgICAgfSBlbHNlIGlmICh0b3RhbE1sIDwgby50YXJnZXRWb2x1bWVNbCAqIDAuOTYpIHtcbiAgICAgICAgdGhpcy5zcGVjdHJvU3RhdHVzVGV4dC5zZXRUZXh0KCdBREQgRElTVElMTEVEIEhcdTIwODJPIFRPIE1BUksnKS5zZXRDb2xvcignIzM4YmRmOCcpO1xuICAgICAgfSBlbHNlIGlmIChtb2xFcnIgPiBvLnRvbGVyYW5jZVBjdCkge1xuICAgICAgICB0aGlzLnNwZWN0cm9TdGF0dXNUZXh0LnNldFRleHQoJ1x1MjZBMCBISUdIIENPTkNFTlRSQVRJT04gKFRPWElDKScpLnNldENvbG9yKCcjZjg3MTcxJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNwZWN0cm9TdGF0dXNUZXh0LnNldFRleHQoJ1x1MjZBMCBPVkVSLURJTFVURUQgU09MVVRJT04nKS5zZXRDb2xvcignI2ZiYmYyNCcpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySGF6YXJkU3RhdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5oYXphcmRSZWN0O1xuICAgIHRoaXMuaGF6YXJkR2Z4LmNsZWFyKCk7XG5cbiAgICB0aGlzLmhhemFyZEdmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTIpO1xuICAgIHRoaXMuaGF6YXJkR2Z4LmZpbGxSb3VuZGVkUmVjdChyLngsIHIueSwgci53LCByLmgsIDEyKTtcbiAgICBjb25zdCBib3JkZXJDb2wgPSB0aGlzLnBvd2VyT3V0XG4gICAgICA/IDB4ZDk3NzA2XG4gICAgICA6IHRoaXMuZml6ekFjdGl2ZVxuICAgICAgICA/IDB4ZGMyNjI2XG4gICAgICAgIDogMHg5NGEzYjg7XG4gICAgdGhpcy5oYXphcmRHZngubGluZVN0eWxlKDIsIGJvcmRlckNvbCwgMC44NSk7XG4gICAgdGhpcy5oYXphcmRHZnguc3Ryb2tlUm91bmRlZFJlY3Qoci54LCByLnksIHIudywgci5oLCAxMik7XG5cbiAgICAvLyBQcmVzc3VyZSBnYXVnZSBiYXIgY2xlYW5seSBhbmNob3JlZCBhbG9uZyBib3R0b20gb2YgbGVmdCBoYXphcmQgY29sdW1uXG4gICAgY29uc3QgYmFyWCA9IHIueCArIDEyO1xuICAgIGNvbnN0IGJhclcgPSByLncgKiAwLjQ0O1xuICAgIGNvbnN0IGJhckggPSA3O1xuICAgIGNvbnN0IGJhclkgPSByLnkgKyByLmggLSAxMTtcbiAgICB0aGlzLmhhemFyZEdmeC5maWxsU3R5bGUoMHhlMmU4ZjAsIDEpO1xuICAgIHRoaXMuaGF6YXJkR2Z4LmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBiYXJXLCBiYXJILCAzLjUpO1xuICAgIGlmICh0aGlzLnByZXNzdXJlID4gMC41KSB7XG4gICAgICBjb25zdCBwQ29sID0gdGhpcy5wcmVzc3VyZSA+IDcwID8gMHhkYzI2MjYgOiB0aGlzLnByZXNzdXJlID4gNDAgPyAweGY1OWUwYiA6IDB4MGVhNWU5O1xuICAgICAgdGhpcy5oYXphcmRHZnguZmlsbFN0eWxlKHBDb2wsIDEpO1xuICAgICAgdGhpcy5oYXphcmRHZnguZmlsbFJvdW5kZWRSZWN0KGJhclgsIGJhclksIGJhclcgKiAodGhpcy5wcmVzc3VyZSAvIDEwMCksIGJhckgsIDMuNSk7XG4gICAgfVxuXG4gICAgdGhpcy5wcmVzc3VyZUxhYmVsLnNldFRleHQoYFBTSTogJHtNYXRoLnJvdW5kKHRoaXMucHJlc3N1cmUpfSVgKTtcbiAgICB0aGlzLnByZXNzdXJlTGFiZWwuc2V0Q29sb3IodGhpcy5wcmVzc3VyZSA+IDcwID8gJyNkYzI2MjYnIDogJyMzMzQxNTUnKTtcblxuICAgIC8vIFB1bHNlIHZhbHZlIHRpbnQgd2hlbiBmaXp6aW5nXG4gICAgaWYgKHRoaXMuZml6ekFjdGl2ZSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjg1ICsgTWF0aC5zaW4odGhpcy5vcmRlckVsYXBzZWRTZWMgKiAxNCkgKiAwLjE1O1xuICAgICAgdGhpcy52YWx2ZVNwcml0ZS5zZXRBbHBoYShwdWxzZSk7XG4gICAgICB0aGlzLnZhbHZlTGFiZWwuc2V0VGV4dCgnVkVOVCBOT1chIFtWXScpLnNldENvbG9yKCcjZGMyNjI2Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudmFsdmVTcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgICB0aGlzLnZhbHZlTGFiZWwuc2V0VGV4dCgnVkVOVCBbVl0nKS5zZXRDb2xvcignIzQ3NTU2OScpO1xuICAgIH1cblxuICAgIC8vIFBvd2VyIGxhbXAgc3RhdGVcbiAgICBpZiAodGhpcy5wb3dlck91dCkge1xuICAgICAgdGhpcy5nZW5MYWJlbC5zZXRUZXh0KCdGTElQIEdFTiEgW0ddJykuc2V0Q29sb3IoJyNkYzI2MjYnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5nZW5MYWJlbC5zZXRUZXh0KCdQT1dFUiBPSycpLnNldENvbG9yKCcjMDQ3ODU3Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHRvdGFsTWwgPSBNYXRoLnJvdW5kKCh0aGlzLmZsYXNrU3RvY2tNbCArIHRoaXMuZmxhc2tXYXRlck1sKSAqIDEwKSAvIDEwO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiAncGxheWluZycsXG4gICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHRoaXMuZWZmaWNpZW5jeVBjdCAvIDIwKSksXG4gICAgICBvcmRlckluZGV4OiB0aGlzLm9yZGVySW5kZXgsXG4gICAgICBvcmRlcnNUb3RhbDogdGhpcy5vcmRlcnNUb3RhbCxcbiAgICAgIGVmZmljaWVuY3lQY3Q6IE1hdGgucm91bmQodGhpcy5lZmZpY2llbmN5UGN0KSxcbiAgICAgIHNlbGVjdGVkUmVhZ2VudDogdGhpcy5zZWxlY3RlZFJlYWdlbnQsXG4gICAgICBwaXBldHRlTWw6IHRoaXMucGlwZXR0ZVNldE1sLFxuICAgICAgZmxhc2tTdG9ja01sOiB0aGlzLmZsYXNrU3RvY2tNbCxcbiAgICAgIGZsYXNrV2F0ZXJNbDogTWF0aC5yb3VuZCh0aGlzLmZsYXNrV2F0ZXJNbCAqIDEwKSAvIDEwLFxuICAgICAgZmxhc2tUb3RhbE1sOiB0b3RhbE1sLFxuICAgICAgdGFyZ2V0Vm9sdW1lTWw6IHRoaXMuY3VycmVudE9yZGVyPy50YXJnZXRWb2x1bWVNbCA/PyAxMDAsXG4gICAgICB0YXJnZXRNb2xhcml0eTogdGhpcy5jdXJyZW50T3JkZXI/LnRhcmdldE1vbGFyaXR5ID8/IDAuNSxcbiAgICAgIHJlcXVpcmVkU3RvY2tNbDogdGhpcy5jdXJyZW50T3JkZXI/LnJlcXVpcmVkU3RvY2tNbCA/PyAyNSxcbiAgICAgIGN1cnJlbnRNb2xhcml0eTogTWF0aC5yb3VuZCh0aGlzLmdldEN1cnJlbnRNb2xhcml0eSgpICogMTAwMCkgLyAxMDAwLFxuICAgICAgcHJlc3N1cmU6IE1hdGgucm91bmQodGhpcy5wcmVzc3VyZSksXG4gICAgICBmaXp6QWN0aXZlOiB0aGlzLmZpenpBY3RpdmUsXG4gICAgICBwb3dlck91dDogdGhpcy5wb3dlck91dCxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHRoaXMucGlwZXR0ZVNwcml0ZS54KSwgeTogTWF0aC5yb3VuZCh0aGlzLnBpcGV0dGVTcHJpdGUueSkgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgTGFiT3JkZXIsIFJFQUdFTlRfTElTVCwgUmVhZ2VudElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTSElGVF9UT1RBTF9PUkRFUlMgPSA2O1xuXG5pbnRlcmZhY2UgT3JkZXJUZW1wbGF0ZSB7XG4gIGJhdGNoVHlwZTogJ0lWIERSSVAnIHwgJ0RZRSBCQVRIJztcbiAgcmVhZ2VudDogUmVhZ2VudElkO1xuICBzdG9ja01vbGFyaXR5OiBudW1iZXI7XG4gIHRhcmdldE1vbGFyaXR5OiBudW1iZXI7XG4gIHRhcmdldFZvbHVtZU1sOiBudW1iZXI7XG4gIHRvbGVyYW5jZVBjdDogbnVtYmVyO1xuICB2b2xhdGlsZUZpeno6IGJvb2xlYW47XG4gIHBvd2VyU3VyZ2VFbmFibGVkOiBib29sZWFuO1xuICBib3R0bGVNb2xhcml0aWVzOiBSZWNvcmQ8UmVhZ2VudElkLCBudW1iZXI+O1xufVxuXG5jb25zdCBDVVJBVEVEX1NISUZUOiBPcmRlclRlbXBsYXRlW10gPSBbXG4gIHtcbiAgICBiYXRjaFR5cGU6ICdJViBEUklQJyxcbiAgICByZWFnZW50OiAnY29iYWx0JyxcbiAgICBzdG9ja01vbGFyaXR5OiAyLjAsXG4gICAgdGFyZ2V0TW9sYXJpdHk6IDAuNSxcbiAgICB0YXJnZXRWb2x1bWVNbDogMTAwLCAvLyBWMSA9ICgwLjUgKiAxMDApIC8gMi4wID0gMjUuMCBtTFxuICAgIHRvbGVyYW5jZVBjdDogMC4wNixcbiAgICB2b2xhdGlsZUZpeno6IGZhbHNlLFxuICAgIHBvd2VyU3VyZ2VFbmFibGVkOiBmYWxzZSxcbiAgICBib3R0bGVNb2xhcml0aWVzOiB7IGNvYmFsdDogMi4wLCBlbWVyYWxkOiA0LjAsIG1hZ2VudGE6IDUuMCB9LFxuICB9LFxuICB7XG4gICAgYmF0Y2hUeXBlOiAnRFlFIEJBVEgnLFxuICAgIHJlYWdlbnQ6ICdlbWVyYWxkJyxcbiAgICBzdG9ja01vbGFyaXR5OiA1LjAsXG4gICAgdGFyZ2V0TW9sYXJpdHk6IDAuNixcbiAgICB0YXJnZXRWb2x1bWVNbDogMjUwLCAvLyBWMSA9ICgwLjYgKiAyNTApIC8gNS4wID0gMzAuMCBtTFxuICAgIHRvbGVyYW5jZVBjdDogMC4wNTUsXG4gICAgdm9sYXRpbGVGaXp6OiB0cnVlLFxuICAgIHBvd2VyU3VyZ2VFbmFibGVkOiBmYWxzZSxcbiAgICBib3R0bGVNb2xhcml0aWVzOiB7IGNvYmFsdDogMi4wLCBlbWVyYWxkOiA1LjAsIG1hZ2VudGE6IDQuMCB9LFxuICB9LFxuICB7XG4gICAgYmF0Y2hUeXBlOiAnSVYgRFJJUCcsXG4gICAgcmVhZ2VudDogJ21hZ2VudGEnLFxuICAgIHN0b2NrTW9sYXJpdHk6IDQuMCxcbiAgICB0YXJnZXRNb2xhcml0eTogMC40LFxuICAgIHRhcmdldFZvbHVtZU1sOiA1MDAsIC8vIFYxID0gKDAuNCAqIDUwMCkgLyA0LjAgPSA1MC4wIG1MXG4gICAgdG9sZXJhbmNlUGN0OiAwLjA1LFxuICAgIHZvbGF0aWxlRml6ejogZmFsc2UsXG4gICAgcG93ZXJTdXJnZUVuYWJsZWQ6IHRydWUsXG4gICAgYm90dGxlTW9sYXJpdGllczogeyBjb2JhbHQ6IDUuMCwgZW1lcmFsZDogMi4wLCBtYWdlbnRhOiA0LjAgfSxcbiAgfSxcbiAge1xuICAgIGJhdGNoVHlwZTogJ0RZRSBCQVRIJyxcbiAgICByZWFnZW50OiAnY29iYWx0JyxcbiAgICBzdG9ja01vbGFyaXR5OiAxMC4wLFxuICAgIHRhcmdldE1vbGFyaXR5OiAwLjc1LFxuICAgIHRhcmdldFZvbHVtZU1sOiAyMDAsIC8vIFYxID0gKDAuNzUgKiAyMDApIC8gMTAuMCA9IDE1LjAgbUxcbiAgICB0b2xlcmFuY2VQY3Q6IDAuMDQ1LFxuICAgIHZvbGF0aWxlRml6ejogdHJ1ZSxcbiAgICBwb3dlclN1cmdlRW5hYmxlZDogZmFsc2UsXG4gICAgYm90dGxlTW9sYXJpdGllczogeyBjb2JhbHQ6IDEwLjAsIGVtZXJhbGQ6IDUuMCwgbWFnZW50YTogOC4wIH0sXG4gIH0sXG4gIHtcbiAgICBiYXRjaFR5cGU6ICdJViBEUklQJyxcbiAgICByZWFnZW50OiAnZW1lcmFsZCcsXG4gICAgc3RvY2tNb2xhcml0eTogOC4wLFxuICAgIHRhcmdldE1vbGFyaXR5OiAwLjUsXG4gICAgdGFyZ2V0Vm9sdW1lTWw6IDIwMCwgLy8gVjEgPSAoMC41ICogMjAwKSAvIDguMCA9IDEyLjUgbUxcbiAgICB0b2xlcmFuY2VQY3Q6IDAuMDQsXG4gICAgdm9sYXRpbGVGaXp6OiB0cnVlLFxuICAgIHBvd2VyU3VyZ2VFbmFibGVkOiB0cnVlLFxuICAgIGJvdHRsZU1vbGFyaXRpZXM6IHsgY29iYWx0OiA0LjAsIGVtZXJhbGQ6IDguMCwgbWFnZW50YTogMTAuMCB9LFxuICB9LFxuICB7XG4gICAgYmF0Y2hUeXBlOiAnSVYgRFJJUCcsXG4gICAgcmVhZ2VudDogJ21hZ2VudGEnLFxuICAgIHN0b2NrTW9sYXJpdHk6IDEwLjAsXG4gICAgdGFyZ2V0TW9sYXJpdHk6IDAuOSxcbiAgICB0YXJnZXRWb2x1bWVNbDogMjUwLCAvLyBWMSA9ICgwLjkgKiAyNTApIC8gMTAuMCA9IDIyLjUgbUxcbiAgICB0b2xlcmFuY2VQY3Q6IDAuMDM1LFxuICAgIHZvbGF0aWxlRml6ejogdHJ1ZSxcbiAgICBwb3dlclN1cmdlRW5hYmxlZDogdHJ1ZSxcbiAgICBib3R0bGVNb2xhcml0aWVzOiB7IGNvYmFsdDogNS4wLCBlbWVyYWxkOiA4LjAsIG1hZ2VudGE6IDEwLjAgfSxcbiAgfSxcbl07XG5cbmNvbnN0IEVORExFU1NfU1RPQ0tfQ0hPSUNFUyA9IFsyLjAsIDQuMCwgNS4wLCA4LjAsIDEwLjBdO1xuY29uc3QgRU5ETEVTU19WT0xVTUVfQ0hPSUNFUyA9IFsxMDAsIDIwMCwgMjUwLCA1MDBdO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVPcmRlcihvcmRlck51bWJlcjogbnVtYmVyLCBtb2RlOiAnc2hpZnQnIHwgJ2VuZGxlc3MnKTogTGFiT3JkZXIge1xuICBpZiAobW9kZSA9PT0gJ3NoaWZ0JyAmJiBvcmRlck51bWJlciA+PSAxICYmIG9yZGVyTnVtYmVyIDw9IENVUkFURURfU0hJRlQubGVuZ3RoKSB7XG4gICAgY29uc3QgdCA9IENVUkFURURfU0hJRlRbb3JkZXJOdW1iZXIgLSAxXTtcbiAgICBjb25zdCB2MSA9IE1hdGgucm91bmQoKCh0LnRhcmdldE1vbGFyaXR5ICogdC50YXJnZXRWb2x1bWVNbCkgLyB0LnN0b2NrTW9sYXJpdHkpICogMTApIC8gMTA7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9yZGVyTnVtYmVyLFxuICAgICAgYmF0Y2hDb2RlOiBgUlgtJHsxMDAgKyBvcmRlck51bWJlciAqIDE3fWAsXG4gICAgICBiYXRjaFR5cGU6IHQuYmF0Y2hUeXBlLFxuICAgICAgcmVhZ2VudDogdC5yZWFnZW50LFxuICAgICAgc3RvY2tNb2xhcml0eTogdC5zdG9ja01vbGFyaXR5LFxuICAgICAgYm90dGxlTW9sYXJpdGllczogeyAuLi50LmJvdHRsZU1vbGFyaXRpZXMgfSxcbiAgICAgIHRhcmdldE1vbGFyaXR5OiB0LnRhcmdldE1vbGFyaXR5LFxuICAgICAgdGFyZ2V0Vm9sdW1lTWw6IHQudGFyZ2V0Vm9sdW1lTWwsXG4gICAgICByZXF1aXJlZFN0b2NrTWw6IHYxLFxuICAgICAgdG9sZXJhbmNlUGN0OiB0LnRvbGVyYW5jZVBjdCxcbiAgICAgIHZvbGF0aWxlRml6ejogdC52b2xhdGlsZUZpenosXG4gICAgICBwb3dlclN1cmdlRW5hYmxlZDogdC5wb3dlclN1cmdlRW5hYmxlZCxcbiAgICB9O1xuICB9XG5cbiAgLy8gUHJvY2VkdXJhbCBjbGVhbi1tYXRoIG9yZGVyIGZvciBFbmRsZXNzIFNoaWZ0XG4gIGNvbnN0IHJlYWdlbnQgPSBSRUFHRU5UX0xJU1RbKG9yZGVyTnVtYmVyIC0gMSArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDMpKSAlIDNdO1xuICBjb25zdCBiYXRjaFR5cGU6ICdJViBEUklQJyB8ICdEWUUgQkFUSCcgPSBvcmRlck51bWJlciAlIDIgPT09IDEgPyAnSVYgRFJJUCcgOiAnRFlFIEJBVEgnO1xuICBjb25zdCBzdG9ja01vbGFyaXR5ID1cbiAgICBFTkRMRVNTX1NUT0NLX0NIT0lDRVNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogRU5ETEVTU19TVE9DS19DSE9JQ0VTLmxlbmd0aCldO1xuICBjb25zdCB0YXJnZXRWb2x1bWVNbCA9XG4gICAgRU5ETEVTU19WT0xVTUVfQ0hPSUNFU1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBFTkRMRVNTX1ZPTFVNRV9DSE9JQ0VTLmxlbmd0aCldO1xuXG4gIC8vIFBpY2sgYSBjbGVhbiBWMSBpbiAwLjUgbUwgaW5jcmVtZW50cyBiZXR3ZWVuIDUlIGFuZCAzNSUgb2YgVjIgc28gTTIgaXMgY2xlYW4gdG8gMiBkZWNpbWFsc1xuICBjb25zdCBjYW5kaWRhdGVzOiBBcnJheTx7IHYxOiBudW1iZXI7IG0yOiBudW1iZXIgfT4gPSBbXTtcbiAgY29uc3QgbWluVjEgPSBNYXRoLm1heCg1LCBNYXRoLmNlaWwodGFyZ2V0Vm9sdW1lTWwgKiAwLjA1KSk7XG4gIGNvbnN0IG1heFYxID0gTWF0aC5taW4oODAsIE1hdGguZmxvb3IodGFyZ2V0Vm9sdW1lTWwgKiAwLjM1KSk7XG4gIGZvciAobGV0IGhhbGZNbCA9IG1pblYxICogMjsgaGFsZk1sIDw9IG1heFYxICogMjsgaGFsZk1sKyspIHtcbiAgICBjb25zdCB2MSA9IGhhbGZNbCAvIDI7XG4gICAgY29uc3QgcmF3TTIgPSAoc3RvY2tNb2xhcml0eSAqIHYxKSAvIHRhcmdldFZvbHVtZU1sO1xuICAgIGNvbnN0IHJvdW5kZWRNMiA9IE1hdGgucm91bmQocmF3TTIgKiAxMDApIC8gMTAwO1xuICAgIGlmIChcbiAgICAgIHJvdW5kZWRNMiA+PSAwLjE1ICYmXG4gICAgICByb3VuZGVkTTIgPD0gMi41ICYmXG4gICAgICBNYXRoLmFicyhyYXdNMiAtIHJvdW5kZWRNMikgPCAwLjAwMDVcbiAgICApIHtcbiAgICAgIGNhbmRpZGF0ZXMucHVzaCh7IHYxLCBtMjogcm91bmRlZE0yIH0pO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHBpY2sgPVxuICAgIGNhbmRpZGF0ZXMubGVuZ3RoID4gMFxuICAgICAgPyBjYW5kaWRhdGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNhbmRpZGF0ZXMubGVuZ3RoKV1cbiAgICAgIDogeyB2MTogMjUsIG0yOiAoc3RvY2tNb2xhcml0eSAqIDI1KSAvIHRhcmdldFZvbHVtZU1sIH07XG5cbiAgY29uc3QgYm90dGxlTW9sYXJpdGllczogUmVjb3JkPFJlYWdlbnRJZCwgbnVtYmVyPiA9IHtcbiAgICBjb2JhbHQ6IEVORExFU1NfU1RPQ0tfQ0hPSUNFU1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBFTkRMRVNTX1NUT0NLX0NIT0lDRVMubGVuZ3RoKV0sXG4gICAgZW1lcmFsZDogRU5ETEVTU19TVE9DS19DSE9JQ0VTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIEVORExFU1NfU1RPQ0tfQ0hPSUNFUy5sZW5ndGgpXSxcbiAgICBtYWdlbnRhOiBFTkRMRVNTX1NUT0NLX0NIT0lDRVNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogRU5ETEVTU19TVE9DS19DSE9JQ0VTLmxlbmd0aCldLFxuICB9O1xuICBib3R0bGVNb2xhcml0aWVzW3JlYWdlbnRdID0gc3RvY2tNb2xhcml0eTtcblxuICBjb25zdCB0b2xlcmFuY2VQY3QgPSBNYXRoLm1heCgwLjAzLCAwLjA2IC0gTWF0aC5taW4ob3JkZXJOdW1iZXIsIDEwKSAqIDAuMDAzKTtcblxuICByZXR1cm4ge1xuICAgIG9yZGVyTnVtYmVyLFxuICAgIGJhdGNoQ29kZTogYFJYLSR7MjAwICsgb3JkZXJOdW1iZXIgKiAyM31gLFxuICAgIGJhdGNoVHlwZSxcbiAgICByZWFnZW50LFxuICAgIHN0b2NrTW9sYXJpdHksXG4gICAgYm90dGxlTW9sYXJpdGllcyxcbiAgICB0YXJnZXRNb2xhcml0eTogcGljay5tMixcbiAgICB0YXJnZXRWb2x1bWVNbCxcbiAgICByZXF1aXJlZFN0b2NrTWw6IHBpY2sudjEsXG4gICAgdG9sZXJhbmNlUGN0LFxuICAgIHZvbGF0aWxlRml6ejogb3JkZXJOdW1iZXIgPj0gMixcbiAgICBwb3dlclN1cmdlRW5hYmxlZDogb3JkZXJOdW1iZXIgPj0gMyxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTaGlmdFN1bW1hcnlEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgY3JlYXRlTGFiQnV0dG9uLCBMYWJCdXR0b24gfSBmcm9tICcuLi91aUhlbHBlcnMnO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTaGlmdFN1bW1hcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc3VtbWFyeSE6IFNoaWZ0U3VtbWFyeURhdGE7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmVpbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgY2FyZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoZWFkaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ3JhZGVCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXRzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJlc3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSByZXRyeUJ0biE6IExhYkJ1dHRvbjtcbiAgcHJpdmF0ZSBlbmRsZXNzQnRuITogTGFiQnV0dG9uO1xuICBwcml2YXRlIHRpdGxlQnRuITogTGFiQnV0dG9uO1xuICBwcml2YXRlIHRyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBvblJlc2l6ZUhhbmRsZXI/OiAoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignU2hpZnRTdW1tYXJ5U2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiBQYXJ0aWFsPFNoaWZ0U3VtbWFyeURhdGE+KTogdm9pZCB7XG4gICAgdGhpcy50cmFuc2l0aW9uaW5nID0gZmFsc2U7XG4gICAgdGhpcy5zdW1tYXJ5ID0ge1xuICAgICAgbW9kZTogZGF0YT8ubW9kZSA/PyAnc2hpZnQnLFxuICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShkYXRhPy5zY29yZSkgPyBkYXRhIS5zY29yZSEgOiAwLFxuICAgICAgb3JkZXJzQ29tcGxldGVkOiBOdW1iZXIuaXNGaW5pdGUoZGF0YT8ub3JkZXJzQ29tcGxldGVkKSA/IGRhdGEhLm9yZGVyc0NvbXBsZXRlZCEgOiAwLFxuICAgICAgb3JkZXJzVG90YWw6IE51bWJlci5pc0Zpbml0ZShkYXRhPy5vcmRlcnNUb3RhbCkgPyBkYXRhIS5vcmRlcnNUb3RhbCEgOiA2LFxuICAgICAgZXhhY3RNYXRjaGVzOiBOdW1iZXIuaXNGaW5pdGUoZGF0YT8uZXhhY3RNYXRjaGVzKSA/IGRhdGEhLmV4YWN0TWF0Y2hlcyEgOiAwLFxuICAgICAgYXZnQWNjdXJhY3lQY3Q6IE51bWJlci5pc0Zpbml0ZShkYXRhPy5hdmdBY2N1cmFjeVBjdCkgPyBkYXRhIS5hdmdBY2N1cmFjeVBjdCEgOiAwLFxuICAgICAgZWZmaWNpZW5jeVBjdDogTnVtYmVyLmlzRmluaXRlKGRhdGE/LmVmZmljaWVuY3lQY3QpID8gZGF0YSEuZWZmaWNpZW5jeVBjdCEgOiAxMDAsXG4gICAgICByZWFnZW50V2FzdGVkTWw6IE51bWJlci5pc0Zpbml0ZShkYXRhPy5yZWFnZW50V2FzdGVkTWwpID8gZGF0YSEucmVhZ2VudFdhc3RlZE1sISA6IDAsXG4gICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShkYXRhPy5iZXN0U2NvcmUpID8gZGF0YSEuYmVzdFNjb3JlISA6IDAsXG4gICAgICBncmFkZTogZGF0YT8uZ3JhZGUgPz8gJ0MnLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGxhYkF1ZGlvLmJpbmQodGhpcyk7XG4gICAgbGFiQXVkaW8uc3RvcFdhdGVyUG91cigpO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfYmVuY2gnKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnZlaWwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4MGIzYjQ5LCAwLjQyKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmNhcmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcblxuICAgIGNvbnN0IHRpdGxlTGFiZWwgPVxuICAgICAgdGhpcy5zdW1tYXJ5Lm1vZGUgPT09ICdzaGlmdCcgPyAnQ0xJTklDQUwgU0hJRlQgQ09NUExFVEUnIDogJ0VORExFU1MgU0hJRlQgUkVQT1JUJztcbiAgICB0aGlzLmhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGl0bGVMYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzMycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMGIzYjQ5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICBjb25zdCBncmFkZUNvbG9yID1cbiAgICAgIHRoaXMuc3VtbWFyeS5ncmFkZSA9PT0gJ1MnXG4gICAgICAgID8gJyMwNDc4NTcnXG4gICAgICAgIDogdGhpcy5zdW1tYXJ5LmdyYWRlID09PSAnQSdcbiAgICAgICAgICA/ICcjMGY3NjZlJ1xuICAgICAgICAgIDogdGhpcy5zdW1tYXJ5LmdyYWRlID09PSAnQidcbiAgICAgICAgICAgID8gJyMxZDRlZDgnXG4gICAgICAgICAgICA6ICcjYjQ1MzA5JztcblxuICAgIHRoaXMuZ3JhZGVCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgR1JBREUgJHt0aGlzLnN1bW1hcnkuZ3JhZGV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGdyYWRlQ29sb3IsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNlNmZhZjYnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDE4LCB5OiA2IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuXG4gICAgY29uc3QgbGluZXMgPSBbXG4gICAgICBgRklOQUwgU0NPUkU6ICAgICAgICAke3RoaXMuc3VtbWFyeS5zY29yZX0gUFRTYCxcbiAgICAgIGBFWEFDVCBNQVRDSEVTOiAgICAgICR7dGhpcy5zdW1tYXJ5LmV4YWN0TWF0Y2hlc30gLyAke3RoaXMuc3VtbWFyeS5vcmRlcnNDb21wbGV0ZWR9YCxcbiAgICAgIGBBVkcgQUNDVVJBQ1k6ICAgICAgICR7dGhpcy5zdW1tYXJ5LmF2Z0FjY3VyYWN5UGN0LnRvRml4ZWQoMSl9JWAsXG4gICAgICBgUkVBR0VOVCBFRkZJQ0lFTkNZOiAke01hdGgucm91bmQodGhpcy5zdW1tYXJ5LmVmZmljaWVuY3lQY3QpfSUgIChXYXN0ZWQ6ICR7dGhpcy5zdW1tYXJ5LnJlYWdlbnRXYXN0ZWRNbC50b0ZpeGVkKDEpfSBtTClgLFxuICAgIF07XG4gICAgdGhpcy5zdGF0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGluZXMuam9pbignXFxuJyksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjMWUzYTRjJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuXG4gICAgdGhpcy5iZXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgUEVSU09OQUwgQkVTVDogJHt0aGlzLnN1bW1hcnkuYmVzdFNjb3JlfSBQVFNgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwZjc2NmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE1KTtcblxuICAgIHRoaXMucmV0cnlCdG4gPSBjcmVhdGVMYWJCdXR0b24odGhpcywgMCwgMCwge1xuICAgICAgd2lkdGg6IDE3MCxcbiAgICAgIGhlaWdodDogNDgsXG4gICAgICBsYWJlbDogJ05FVyBTSElGVCcsXG4gICAgICBiZ0NvbG9yOiAweDBmNzY2ZSxcbiAgICAgIGhvdmVyQ29sb3I6IDB4MTRiOGE2LFxuICAgICAgYm9yZGVyQ29sb3I6IDB4MGE1MzRkLFxuICAgICAgZm9udFNpemU6IDE2LFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5nbygnTGFiU2NlbmUnLCB7IG1vZGU6ICdzaGlmdCcgfSksXG4gICAgfSk7XG4gICAgdGhpcy5yZXRyeUJ0bi5jb250YWluZXIuc2V0RGVwdGgoMjApO1xuXG4gICAgdGhpcy5lbmRsZXNzQnRuID0gY3JlYXRlTGFiQnV0dG9uKHRoaXMsIDAsIDAsIHtcbiAgICAgIHdpZHRoOiAxNzAsXG4gICAgICBoZWlnaHQ6IDQ4LFxuICAgICAgbGFiZWw6ICdFTkRMRVNTIExBQicsXG4gICAgICBiZ0NvbG9yOiAweDFlNmJmZixcbiAgICAgIGhvdmVyQ29sb3I6IDB4M2I4MmY2LFxuICAgICAgYm9yZGVyQ29sb3I6IDB4MTU0YmI4LFxuICAgICAgZm9udFNpemU6IDE2LFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5nbygnTGFiU2NlbmUnLCB7IG1vZGU6ICdlbmRsZXNzJyB9KSxcbiAgICB9KTtcbiAgICB0aGlzLmVuZGxlc3NCdG4uY29udGFpbmVyLnNldERlcHRoKDIwKTtcblxuICAgIHRoaXMudGl0bGVCdG4gPSBjcmVhdGVMYWJCdXR0b24odGhpcywgMCwgMCwge1xuICAgICAgd2lkdGg6IDEzMCxcbiAgICAgIGhlaWdodDogNDgsXG4gICAgICBsYWJlbDogJ1RJVExFJyxcbiAgICAgIGJnQ29sb3I6IDB4ZjFmNWY5LFxuICAgICAgaG92ZXJDb2xvcjogMHhlMmU4ZjAsXG4gICAgICBib3JkZXJDb2xvcjogMHg2NDc0OGIsXG4gICAgICB0ZXh0Q29sb3I6ICcjMWUyOTNiJyxcbiAgICAgIGZvbnRTaXplOiAxNixcbiAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMuZ28oJ1RpdGxlU2NlbmUnKSxcbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlQnRuLmNvbnRhaW5lci5zZXREZXB0aCgyMCk7XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHRoaXMuc3VtbWFyeS5zY29yZTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLm9uUmVzaXplSGFuZGxlciA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKHNpemUud2lkdGgsIHNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdvKHNjZW5lS2V5OiBzdHJpbmcsIGRhdGE/OiBvYmplY3QpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50cmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgdGhpcy50cmFuc2l0aW9uaW5nID0gdHJ1ZTtcbiAgICBsYWJBdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNik7XG4gICAgdGhpcy5zY2VuZS5zdGFydChzY2VuZUtleSwgZGF0YSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NjAgfHwgdyA8IDc2MDtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy52ZWlsLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCBjb21wYWN0ID8gNTYwIDogNjIwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGggLSAyOCwgY29tcGFjdCA/IDMzMCA6IDM5MCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgdGhpcy5jYXJkR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5jYXJkR2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC45Nik7XG4gICAgdGhpcy5jYXJkR2Z4LmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTgpO1xuICAgIHRoaXMuY2FyZEdmeC5saW5lU3R5bGUoMywgMHgwZjc2NmUsIDAuOSk7XG4gICAgdGhpcy5jYXJkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxOCk7XG5cbiAgICB0aGlzLmhlYWRpbmdcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzI0cHgnIDogJzMwcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSAtIGNhcmRIIC8gMiArIChjb21wYWN0ID8gMzQgOiA0NCkpO1xuXG4gICAgdGhpcy5ncmFkZUJhZGdlXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcyMnB4JyA6ICcyNnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kgLSBjYXJkSCAvIDIgKyAoY29tcGFjdCA/IDc4IDogOTYpKTtcblxuICAgIHRoaXMuc3RhdHNUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kgKyAoY29tcGFjdCA/IDggOiAxNikpO1xuXG4gICAgdGhpcy5iZXN0VGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyA4NiA6IDEwNCkpO1xuXG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyAzOCA6IDQ2KTtcbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDE0OCA6IDE2ODtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQyIDogNDg7XG4gICAgdGhpcy5yZXRyeUJ0bi5yZXNpemUoYnRuVywgYnRuSCk7XG4gICAgdGhpcy5lbmRsZXNzQnRuLnJlc2l6ZShidG5XLCBidG5IKTtcbiAgICB0aGlzLnRpdGxlQnRuLnJlc2l6ZShjb21wYWN0ID8gMTEwIDogMTMwLCBidG5IKTtcblxuICAgIHRoaXMucmV0cnlCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGN4IC0gYnRuVyAtIDE0LCBidG5ZKTtcbiAgICB0aGlzLmVuZGxlc3NCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGN4LCBidG5ZKTtcbiAgICB0aGlzLnRpdGxlQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjeCArIChidG5XICsgKGNvbXBhY3QgPyAxMTAgOiAxMzApKSAvIDIgKyAxNCwgYnRuWSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRW5CLE1BQU0sY0FBYztBQUVwQixNQUFNLGVBQXlCO0FBQUEsSUFDN0IsZUFBZTtBQUFBLElBQ2YsZ0JBQWdCO0FBQUEsSUFDaEIsa0JBQWtCO0FBQUEsSUFDbEIsc0JBQXNCO0FBQUEsSUFDdEIsT0FBTztBQUFBLEVBQ1Q7QUFFQSxNQUFNLGNBQWMsb0JBQUksSUFBcUI7QUFFN0MsTUFBSSxhQUF1QixFQUFFLEdBQUcsYUFBYTtBQUU3QyxXQUFTLFVBQVUsS0FBd0I7QUFDekMsUUFBSSxDQUFDLE9BQU8sT0FBTyxRQUFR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LEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsY0FBTSxXQUFXLEtBQUssTUFBTSxTQUFTLFVBQVU7QUFDL0MsWUFBSSxZQUFZLFNBQVMsTUFBTSxTQUFTLEdBQUc7QUFDekMsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHFCQUFTLGVBQWUsRUFBRTtBQUFBLFVBQzVCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixhQUFLLE1BQU0sT0FBTyxRQUFRLENBQUMsTUFBTTtBQUMvQixjQUFJLEVBQUUsTUFBTSxTQUFTLEVBQUcsR0FBRSxNQUFNLE1BQU07QUFBQSxRQUN4QyxDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUztBQUNQLGFBQUssTUFBTSxPQUFPLFFBQVEsQ0FBQyxNQUFNO0FBQy9CLGNBQUksRUFBRSxNQUFNLFNBQVMsRUFBRyxHQUFFLE1BQU0sT0FBTztBQUFBLFFBQ3pDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUVBLFdBQU87QUFBQSxFQUNUO0FBRUEsaUJBQWUsT0FBc0I7QUFDbkMsUUFBSSxTQUFTLFNBQVMsU0FBUyxNQUFNLE9BQU87QUFDMUMsVUFBSTtBQUNGLGNBQU0sUUFBUSxLQUFLO0FBQUEsVUFDakIsU0FBUyxNQUFNO0FBQUEsVUFDZixJQUFJLFFBQVEsQ0FBQyxZQUFZLFdBQVcsU0FBUyxHQUFHLENBQUM7QUFBQSxRQUNuRCxDQUFDO0FBQUEsTUFDSCxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxlQUFXO0FBQUEsRUFDYjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJ0IiwgInUiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
