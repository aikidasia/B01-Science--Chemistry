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

  // ../tmp/pf-build-phaser-shim-ccqRUp/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ccqRUp/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/HotelScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    scene;
    bgm;
    muted = false;
    unlocked = false;
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      try {
        const mgr = this.scene.sound;
        if (mgr.context && mgr.context.state === "suspended") {
          void mgr.context.resume().catch(() => {
          });
        }
        if (!this.bgm && this.scene.cache.audio.exists("lounge_bgm")) {
          this.bgm = this.scene.sound.add("lounge_bgm", {
            loop: true,
            volume: 0.34
          });
        }
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
      } catch {
      }
    }
    playSfx(key, volume = 0.68) {
      if (this.muted) return;
      try {
        if (this.scene.cache.audio.exists(key)) {
          this.scene.sound.play(key, { volume });
        }
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      if (!this.muted && this.unlocked && this.bgm && !this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
      return this.muted;
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
    }
  };

  // src/chemistry.ts
  var SUBSHELLS = [
    { id: "1s", order: 0, boxes: 1, capacity: 2, floorNumber: 1, label: "1s", energyTag: "FL 1 \xB7 LOWEST" },
    { id: "2s", order: 1, boxes: 1, capacity: 2, floorNumber: 2, label: "2s", energyTag: "FL 2" },
    { id: "2p", order: 2, boxes: 3, capacity: 6, floorNumber: 3, label: "2p", energyTag: "FL 3 \xB7 3 ORBITALS" },
    { id: "3s", order: 3, boxes: 1, capacity: 2, floorNumber: 4, label: "3s", energyTag: "FL 4" },
    { id: "3p", order: 4, boxes: 3, capacity: 6, floorNumber: 5, label: "3p", energyTag: "FL 5 \xB7 3 ORBITALS" },
    { id: "4s", order: 5, boxes: 1, capacity: 2, floorNumber: 6, label: "4s", energyTag: "FL 6 \xB7 BEFORE 3d!" },
    { id: "3d", order: 6, boxes: 5, capacity: 10, floorNumber: 7, label: "3d", energyTag: "FL 7 \xB7 PENTHOUSE" }
  ];
  var ELEMENT_SHIFTS = [
    { atomicNumber: 2, symbol: "He", name: "Helium", isNobleGas: true, hint: "Fill 1s with opposite spins (\u2191 then \u2193)" },
    { atomicNumber: 6, symbol: "C", name: "Carbon", isNobleGas: false, hint: "Hund's Rule: Put \u2191 in separate 2p boxes!" },
    { atomicNumber: 8, symbol: "O", name: "Oxygen", isNobleGas: false, hint: "Half-fill all three 2p boxes before pairing \u2193" },
    { atomicNumber: 10, symbol: "Ne", name: "Neon", isNobleGas: true, hint: "Noble Gas VIP! Fill 1s, 2s, and 2p completely" },
    { atomicNumber: 12, symbol: "Mg", name: "Magnesium", isNobleGas: false, hint: "Build up through 3s after filling 2p" },
    { atomicNumber: 15, symbol: "P", name: "Phosphorus", isNobleGas: false, hint: "Half-fill all three 3p boxes with \u2191" },
    { atomicNumber: 18, symbol: "Ar", name: "Argon", isNobleGas: true, hint: "Noble Gas VIP! Complete the 3p subshell" },
    { atomicNumber: 20, symbol: "Ca", name: "Calcium", isNobleGas: false, hint: "Aufbau Rule: Fill 4s BEFORE 3d!" },
    { atomicNumber: 25, symbol: "Mn", name: "Manganese", isNobleGas: false, hint: "Fill 4s, then half-fill all five 3d boxes \u2191" },
    { atomicNumber: 26, symbol: "Fe", name: "Iron", isNobleGas: false, hint: "Half-fill 3d completely before pairing 1st \u2193" },
    { atomicNumber: 30, symbol: "Zn", name: "Zinc", isNobleGas: false, hint: "Grand Master Shift: Fill all 30 orbital slots!" }
  ];
  var SUPERSCRIPTS = {
    "0": "\u2070",
    "1": "\xB9",
    "2": "\xB2",
    "3": "\xB3",
    "4": "\u2074",
    "5": "\u2075",
    "6": "\u2076",
    "7": "\u2077",
    "8": "\u2078",
    "9": "\u2079"
  };
  function toSuperscript(n) {
    return String(n).split("").map((ch) => SUPERSCRIPTS[ch] ?? ch).join("");
  }
  function createEmptyHotel() {
    return SUBSHELLS.map(
      (sub, subIdx) => Array.from({ length: sub.boxes }, (_, boxIdx) => ({
        subshellIndex: subIdx,
        boxIndex: boxIdx,
        up: false,
        down: false
      }))
    );
  }
  function countSubshellElectrons(hotel, subIdx) {
    let total = 0;
    for (const box of hotel[subIdx]) {
      if (box.up) total++;
      if (box.down) total++;
    }
    return total;
  }
  function countTotalElectrons(hotel) {
    let total = 0;
    for (let i = 0; i < hotel.length; i++) {
      total += countSubshellElectrons(hotel, i);
    }
    return total;
  }
  function isSubshellFull(hotel, subIdx) {
    return countSubshellElectrons(hotel, subIdx) >= SUBSHELLS[subIdx].capacity;
  }
  function getLowestUnfilledSubshellIndex(hotel) {
    for (let i = 0; i < SUBSHELLS.length; i++) {
      if (!isSubshellFull(hotel, i)) return i;
    }
    return SUBSHELLS.length - 1;
  }
  function formatConfiguration(hotel) {
    const parts = [];
    for (let i = 0; i < SUBSHELLS.length; i++) {
      const count = countSubshellElectrons(hotel, i);
      if (count > 0) {
        parts.push(`${SUBSHELLS[i].id}${toSuperscript(count)}`);
      }
    }
    return parts.length > 0 ? parts.join(" ") : "Empty Hotel";
  }
  function getShiftForIndex(shiftIndex) {
    return ELEMENT_SHIFTS[shiftIndex % ELEMENT_SHIFTS.length];
  }
  function validatePlacement(hotel, subIdx, boxIdx, targetElectrons) {
    const placed = countTotalElectrons(hotel);
    if (placed >= targetElectrons) {
      return {
        valid: false,
        violation: "COMPLETE",
        message: "Shift already complete!"
      };
    }
    const lowestUnfilled = getLowestUnfilledSubshellIndex(hotel);
    const targetSub = SUBSHELLS[subIdx];
    const box = hotel[subIdx][boxIdx];
    if (box.up && box.down) {
      return {
        valid: false,
        violation: "PAULI",
        expectedSubshellIndex: lowestUnfilled,
        message: `PAULI EXCLUSION! ${targetSub.id} room is full (max 2 opposite spins).`
      };
    }
    if (subIdx > lowestUnfilled) {
      const expectedSub = SUBSHELLS[lowestUnfilled];
      return {
        valid: false,
        violation: "AUFBAU",
        expectedSubshellIndex: lowestUnfilled,
        message: `AUFBAU VIOLATION! Fill lower-energy ${expectedSub.id} before ${targetSub.id}!`
      };
    }
    if (box.up && !box.down) {
      const allHalfFilled = hotel[subIdx].every((b) => b.up);
      if (!allHalfFilled) {
        return {
          valid: false,
          violation: "HUND",
          expectedSubshellIndex: subIdx,
          message: `HUND'S RULE VIOLATION! Half-fill all ${targetSub.id} rooms with \u2191 before pairing!`
        };
      }
      return {
        valid: true,
        spin: "down",
        message: `Paired \u2193 in ${targetSub.id}!`
      };
    }
    return {
      valid: true,
      spin: "up",
      message: `Checked in \u2191 to ${targetSub.id}!`
    };
  }

  // src/platform.ts
  var STORAGE_KEY = "quantum_hotel_concierge_save_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    bestScore: 0,
    highestShift: 0
  };
  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    memoryStore.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }
  async function loadProgress() {
    try {
      const pfStorage = window.pillowfort?.storage;
      let raw = null;
      if (pfStorage?.getItem) {
        const result = pfStorage.getItem(STORAGE_KEY);
        raw = await Promise.race([
          Promise.resolve(result),
          new Promise((resolve) => setTimeout(() => resolve(null), 300))
        ]);
      } else {
        raw = safeLocalGet(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_SAVE };
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        highestShift: typeof parsed.highestShift === "number" ? parsed.highestShift : 0
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  function saveProgress(progress) {
    const payload = JSON.stringify(progress);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.setItem) {
        void Promise.resolve(pfStorage.setItem(STORAGE_KEY, payload)).catch(() => {
        });
        return;
      }
    } catch {
    }
    safeLocalSet(STORAGE_KEY, payload);
  }

  // src/scenes/HotelScene.ts
  var PALETTE = {
    bgDeep: 729638,
    walnutDark: 2824465,
    walnutMid: 4926234,
    walnutLight: 7028262,
    tealDeep: 998208,
    tealMid: 1463129,
    brass: 14264398,
    brassBright: 16174968,
    brassDark: 9397798,
    cream: 16248021,
    cyanGlow: 4584191,
    amberGlow: 16760647,
    neonRed: 16723532,
    neonMint: 3536294,
    neonMagenta: 16732856
  };
  var HotelScene = class extends import_phaser.default.Scene {
    audio;
    screenMode = "title";
    paused = false;
    // Core game state
    hotel = createEmptyHotel();
    shiftIndex = 0;
    score = 0;
    bestScore = 0;
    highestShift = 0;
    streak = 0;
    violationsThisShift = 0;
    energy = 12;
    // 0..100
    activeFloorIndex = 0;
    shiftTransitionTimer = 0;
    vipActive = false;
    scientistCooldown = 9.5;
    warningTag = {
      active: false,
      subshellIndex: 0,
      boxIndex: 0,
      timer: 0
    };
    elapsedTime = 0;
    lastGamepadPress = 0;
    keyboardFocusActive = false;
    focusSubIdx = 0;
    focusBoxIdx = 0;
    // Visual layers
    backdrop;
    backdropShade;
    shaftGraphics;
    elevatorContainer;
    elevatorSprite;
    conciergeSprite;
    keyGlow;
    floorVisuals = [];
    // Right lobby / inspector stage
    lobbyPanel;
    lobbyTitleText;
    lobbyCountText;
    lobbyGuestSprites = [];
    scientistSprite;
    vipSprite;
    // Dimming overlay (when Lead Scientist slaps a neon-red warning tag)
    dimOverlay;
    warningLayer;
    // HUD
    hudContainer;
    hudTopBg;
    elementBadgeBg;
    elementNumberText;
    elementSymbolText;
    elementNameText;
    elementProgressText;
    configLabelText;
    configValueText;
    scoreLabelText;
    scoreValueText;
    streakText;
    energyLabelText;
    energyBarBg;
    energyBarFill;
    energyPctText;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    statusRibbonBg;
    statusRibbonText;
    // Overlays
    titleOverlay;
    titleCardBg;
    titleHeaderText;
    titleSubText;
    titleRulesText;
    startBtnContainer;
    startBtnBg;
    startBtnText;
    gameOverOverlay;
    gameOverCardBg;
    gameOverTitleText;
    gameOverStatsText;
    retryBtnContainer;
    retryBtnBg;
    retryBtnText;
    // Banner popup
    bannerContainer;
    bannerBg;
    bannerText;
    // Layout metrics cache
    layoutW = 1280;
    layoutH = 720;
    energyBarRect = { x: 0, y: 0, w: 120, h: 16 };
    elevatorX = 100;
    floorYs = [];
    resizeHandler;
    constructor() {
      super({ key: "HotelScene" });
    }
    preload() {
      this.load.image("hotel_backdrop", "assets/backgrounds/hotel_backdrop.png");
      this.load.image("concierge", "assets/sprites/concierge.png");
      this.load.image("scientist", "assets/sprites/scientist.png");
      this.load.image("vip_inspector", "assets/sprites/vip_inspector.png");
      this.load.image("electron_guest", "assets/sprites/electron_guest.png");
      this.load.image("elevator_car", "assets/sprites/elevator_car.png");
      this.load.audio("lounge_bgm", "assets/audio/lounge_bgm.mp3");
      this.load.audio("sfx_checkin", "assets/audio/sfx_checkin.wav");
      this.load.audio("sfx_pair", "assets/audio/sfx_pair.wav");
      this.load.audio("sfx_violation", "assets/audio/sfx_violation.wav");
      this.load.audio("sfx_elevator", "assets/audio/sfx_elevator.wav");
      this.load.audio("sfx_vip", "assets/audio/sfx_vip.wav");
      this.load.audio("sfx_warning", "assets/audio/sfx_warning.wav");
      this.load.audio("sfx_clear_warning", "assets/audio/sfx_clear_warning.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.audio("sfx_gameover", "assets/audio/sfx_gameover.wav");
    }
    create() {
      this.screenMode = "title";
      this.paused = false;
      this.hotel = createEmptyHotel();
      this.shiftIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.violationsThisShift = 0;
      this.energy = 12;
      this.activeFloorIndex = 0;
      this.shiftTransitionTimer = 0;
      this.vipActive = false;
      this.scientistCooldown = 9.5;
      this.warningTag = { active: false, subshellIndex: 0, boxIndex: 0, timer: 0 };
      this.elapsedTime = 0;
      this.keyboardFocusActive = false;
      this.focusSubIdx = 0;
      this.focusBoxIdx = 0;
      this.floorVisuals = [];
      this.lobbyGuestSprites = [];
      this.audio = new AudioManager(this);
      void loadProgress().then((saved) => {
        this.bestScore = Math.max(this.bestScore, saved.bestScore);
        this.highestShift = Math.max(this.highestShift, saved.highestShift);
      });
      this.buildWorld();
      this.buildHud();
      this.buildOverlays();
      this.bindInputs();
      this.layout(this.scale.width, this.scale.height);
      this.refreshAllVisuals();
      this.setScreenMode("title");
      this.resizeHandler = (gameSize) => {
        if (!this.scene.isActive()) return;
        this.layout(gameSize.width, gameSize.height);
        this.refreshAllVisuals();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.audio.destroy();
      });
      this.registerWindowHandle();
    }
    buildWorld() {
      this.backdrop = this.add.image(0, 0, "hotel_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.backdropShade = this.add.rectangle(0, 0, 1280, 720, 464923, 0.42).setOrigin(0, 0).setDepth(1);
      this.shaftGraphics = this.add.graphics().setDepth(5);
      this.elevatorContainer = this.add.container(0, 0).setDepth(12);
      this.elevatorSprite = this.add.image(0, 0, "elevator_car").setOrigin(0.5, 0.88);
      this.keyGlow = this.add.circle(26, -34, 16, PALETTE.brassBright, 0.35);
      this.conciergeSprite = this.add.image(20, 0, "concierge").setOrigin(0.5, 0.94);
      this.elevatorContainer.add([this.elevatorSprite, this.keyGlow, this.conciergeSprite]);
      this.dimOverlay = this.add.rectangle(0, 0, 1280, 720, 329748, 0).setOrigin(0, 0).setDepth(35);
      this.lobbyPanel = this.add.graphics().setDepth(8);
      this.lobbyTitleText = this.add.text(0, 0, "LOBBY QUEUE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f6cf78"
      }).setOrigin(0.5, 0).setDepth(10);
      this.lobbyCountText = this.add.text(0, 0, "2 GUESTS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#45f2ff"
      }).setOrigin(0.5, 0).setDepth(10);
      for (let i = 0; i < 4; i++) {
        const ghost = this.add.image(0, 0, "electron_guest").setOrigin(0.5, 0.85).setDepth(11).setAlpha(0.92 - i * 0.14);
        this.lobbyGuestSprites.push(ghost);
      }
      this.scientistSprite = this.add.image(0, 0, "scientist").setOrigin(0.5, 0.92).setDepth(42).setVisible(false);
      this.vipSprite = this.add.image(0, 0, "vip_inspector").setOrigin(0.5, 0.92).setDepth(42).setVisible(false);
      this.warningLayer = this.add.container(0, 0).setDepth(44);
      for (let subIdx = 0; subIdx < SUBSHELLS.length; subIdx++) {
        const sub = SUBSHELLS[subIdx];
        const floorContainer = this.add.container(0, 0).setDepth(15);
        const beamBg = this.add.graphics();
        const neonMat = this.add.graphics();
        const labelBg = this.add.graphics();
        const labelText = this.add.text(0, 0, sub.label, {
          fontFamily: "Spectral, serif",
          fontSize: "22px",
          fontStyle: "bold",
          color: "#f7ecd5"
        }).setOrigin(0.5, 0.5);
        const subLabelText = this.add.text(0, 0, `F${sub.floorNumber}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#d9a84e"
        }).setOrigin(0.5, 0.5);
        const countText = this.add.text(0, 0, `0/${sub.capacity}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#a8d5d8"
        }).setOrigin(1, 0.5);
        floorContainer.add([beamBg, neonMat, labelBg, labelText, subLabelText, countText]);
        const boxes = [];
        for (let boxIdx = 0; boxIdx < sub.boxes; boxIdx++) {
          const boxContainer = this.add.container(0, 0);
          const bg = this.add.graphics();
          const guestGhost = this.add.image(0, 0, "electron_guest").setOrigin(0.5, 0.5).setAlpha(0);
          const upArrow = this.add.text(-11, 0, "\u2191", {
            fontFamily: "SpaceMono, monospace",
            fontSize: "26px",
            fontStyle: "bold",
            color: "#45f2ff",
            stroke: "#06262c",
            strokeThickness: 4
          }).setOrigin(0.5, 0.5).setAlpha(0);
          const downArrow = this.add.text(11, 0, "\u2193", {
            fontFamily: "SpaceMono, monospace",
            fontSize: "26px",
            fontStyle: "bold",
            color: "#ffbf47",
            stroke: "#2e1a05",
            strokeThickness: 4
          }).setOrigin(0.5, 0.5).setAlpha(0);
          const focusRing = this.add.graphics();
          const hitZone = this.add.rectangle(0, 0, 64, 52, 16777215, 0).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
          hitZone.on("pointerdown", () => {
            this.audio.unlockAndStartBgm();
            if (this.screenMode !== "playing" || this.paused) return;
            this.keyboardFocusActive = false;
            this.handleOrbitalClick(subIdx, boxIdx);
          });
          hitZone.on("pointerover", () => {
            if (this.screenMode !== "playing") return;
            boxContainer.setScale(1.06);
          });
          hitZone.on("pointerout", () => {
            boxContainer.setScale(1);
          });
          const warningBadge = this.add.container(0, 0).setVisible(false);
          const warningBg = this.add.graphics();
          const warningText = this.add.text(0, 0, "AUDIT!", {
            fontFamily: "SpaceMono, monospace",
            fontSize: "11px",
            fontStyle: "bold",
            color: "#ffffff"
          }).setOrigin(0.5, 0.5);
          warningBadge.add([warningBg, warningText]);
          this.warningLayer.add(warningBadge);
          boxContainer.add([bg, guestGhost, upArrow, downArrow, focusRing, hitZone]);
          floorContainer.add(boxContainer);
          boxes.push({
            subshellIndex: subIdx,
            boxIndex: boxIdx,
            container: boxContainer,
            bg,
            hitZone,
            guestGhost,
            upArrow,
            downArrow,
            warningBadge,
            warningBg,
            warningText,
            focusRing,
            worldX: 0,
            worldY: 0,
            boxW: 64,
            boxH: 50
          });
        }
        this.floorVisuals.push({
          subshellIndex: subIdx,
          container: floorContainer,
          beamBg,
          neonMat,
          labelBg,
          labelText,
          subLabelText,
          countText,
          boxes,
          y: 0,
          width: 500,
          height: 60
        });
      }
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(60);
      this.hudTopBg = this.add.graphics();
      this.elementBadgeBg = this.add.graphics();
      this.elementNumberText = this.add.text(0, 0, "2", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f6cf78"
      }).setOrigin(0, 0);
      this.elementSymbolText = this.add.text(0, 0, "He", {
        fontFamily: "Spectral, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#f7ecd5"
      }).setOrigin(0.5, 0.5);
      this.elementNameText = this.add.text(0, 0, "HELIUM \xB7 SHIFT 1", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f6cf78"
      }).setOrigin(0, 0.5);
      this.elementProgressText = this.add.text(0, 0, "0 / 2 e\u207B", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#45f2ff"
      }).setOrigin(0, 0.5);
      this.configLabelText = this.add.text(0, 0, "CONFIGURATION", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#d9a84e"
      }).setOrigin(0.5, 0);
      this.configValueText = this.add.text(0, 0, "Empty Hotel", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#f7ecd5"
      }).setOrigin(0.5, 0.5);
      this.scoreLabelText = this.add.text(0, 0, "SCORE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#d9a84e"
      }).setOrigin(1, 0);
      this.scoreValueText = this.add.text(0, 0, "0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f7ecd5"
      }).setOrigin(1, 0.5);
      this.streakText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#35f5a6"
      }).setOrigin(1, 0.5);
      this.energyLabelText = this.add.text(0, 0, "ENERGY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#f6cf78"
      }).setOrigin(0, 0);
      this.energyBarBg = this.add.graphics();
      this.energyBarFill = this.add.graphics();
      this.energyPctText = this.add.text(0, 0, "12%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f7ecd5"
      }).setOrigin(1, 0);
      this.muteBtnContainer = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f6cf78"
      }).setOrigin(0.5, 0.5);
      const muteHit = this.add.rectangle(0, 0, 56, 36, 16777215, 0).setInteractive({ useHandCursor: true });
      muteHit.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "SFX ON");
        this.muteBtnText.setColor(muted ? "#ff6b7a" : "#f6cf78");
      });
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteHit]);
      this.statusRibbonBg = this.add.graphics();
      this.statusRibbonText = this.add.text(0, 0, "Tap an orbital suite to check in \u2191 then \u2193 electrons!", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f7ecd5"
      }).setOrigin(0.5, 0.5);
      this.bannerContainer = this.add.container(0, 0).setDepth(70).setAlpha(0);
      this.bannerBg = this.add.graphics();
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#f7ecd5",
        stroke: "#1c1008",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.bannerContainer.add([this.bannerBg, this.bannerText]);
      this.hudContainer.add([
        this.hudTopBg,
        this.elementBadgeBg,
        this.elementNumberText,
        this.elementSymbolText,
        this.elementNameText,
        this.elementProgressText,
        this.configLabelText,
        this.configValueText,
        this.scoreLabelText,
        this.scoreValueText,
        this.streakText,
        this.energyLabelText,
        this.energyBarBg,
        this.energyBarFill,
        this.energyPctText,
        this.muteBtnContainer,
        this.statusRibbonBg,
        this.statusRibbonText
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    buildOverlays() {
      this.titleOverlay = this.add.container(0, 0).setDepth(90);
      this.titleCardBg = this.add.graphics();
      this.titleHeaderText = this.add.text(0, 0, "QUANTUM HOTEL\nCONCIERGE", {
        fontFamily: "Spectral, serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#f6cf78",
        align: "center",
        stroke: "#1b0f08",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5);
      this.titleSubText = this.add.text(0, 0, "Check electron guests into orbital suites before energy overloads!", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#45f2ff",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.titleRulesText = this.add.text(
        0,
        0,
        "\u2022 AUFBAU: Fill lowest floors first (1s \u2192 2s \u2192 2p \u2192 3s \u2192 3p \u2192 4s \u2192 3d)\n\u2022 HUND'S RULE: Half-fill every box on a floor with \u2191 before pairing \u2193\n\u2022 PAULI: Max 2 opposite spins (\u2191\u2193) per suite \xB7 Clear red Scientist audits!",
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          color: "#f7ecd5",
          align: "left",
          lineSpacing: 6
        }
      ).setOrigin(0.5, 0.5);
      this.startBtnContainer = this.add.container(0, 0);
      this.startBtnBg = this.add.graphics();
      this.startBtnText = this.add.text(0, 0, "START SHIFT", {
        fontFamily: "Spectral, serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#1b0f08"
      }).setOrigin(0.5, 0.5);
      const startHit = this.add.rectangle(0, 0, 240, 56, 16777215, 0).setInteractive({ useHandCursor: true });
      startHit.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_elevator", 0.7);
        this.startNewRun();
      });
      startHit.on("pointerover", () => this.startBtnContainer.setScale(1.05));
      startHit.on("pointerout", () => this.startBtnContainer.setScale(1));
      this.startBtnContainer.add([this.startBtnBg, this.startBtnText, startHit]);
      this.titleOverlay.add([
        this.titleCardBg,
        this.titleHeaderText,
        this.titleSubText,
        this.titleRulesText,
        this.startBtnContainer
      ]);
      this.gameOverOverlay = this.add.container(0, 0).setDepth(95).setVisible(false);
      this.gameOverCardBg = this.add.graphics();
      this.gameOverTitleText = this.add.text(0, 0, "HOTEL BLACKOUT!", {
        fontFamily: "Spectral, serif",
        fontSize: "40px",
        fontStyle: "bold",
        color: "#ff4d6a",
        align: "center",
        stroke: "#1b080d",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5);
      this.gameOverStatsText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#f7ecd5",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5, 0.5);
      this.retryBtnContainer = this.add.container(0, 0);
      this.retryBtnBg = this.add.graphics();
      this.retryBtnText = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: "Spectral, serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#1b0f08"
      }).setOrigin(0.5, 0.5);
      const retryHit = this.add.rectangle(0, 0, 220, 52, 16777215, 0).setInteractive({ useHandCursor: true });
      retryHit.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("sfx_click", 0.7);
        this.startNewRun();
      });
      retryHit.on("pointerover", () => this.retryBtnContainer.setScale(1.05));
      retryHit.on("pointerout", () => this.retryBtnContainer.setScale(1));
      this.retryBtnContainer.add([this.retryBtnBg, this.retryBtnText, retryHit]);
      this.gameOverOverlay.add([
        this.gameOverCardBg,
        this.gameOverTitleText,
        this.gameOverStatsText,
        this.retryBtnContainer
      ]);
    }
    bindInputs() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-ENTER", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenMode === "title" || this.screenMode === "gameover") {
          this.startNewRun();
        } else if (this.screenMode === "playing" && !this.paused) {
          this.handleOrbitalClick(this.focusSubIdx, this.focusBoxIdx);
        }
      });
      kb.on("keydown-SPACE", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenMode === "title" || this.screenMode === "gameover") {
          this.startNewRun();
        } else if (this.screenMode === "playing" && !this.paused) {
          this.handleOrbitalClick(this.focusSubIdx, this.focusBoxIdx);
        }
      });
      kb.on("keydown-R", () => {
        if (this.screenMode === "gameover") {
          this.startNewRun();
        }
      });
      kb.on("keydown-M", () => {
        const muted = this.audio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "SFX ON");
      });
      kb.on("keydown-UP", () => this.moveKeyboardFocus(1, 0));
      kb.on("keydown-W", () => this.moveKeyboardFocus(1, 0));
      kb.on("keydown-DOWN", () => this.moveKeyboardFocus(-1, 0));
      kb.on("keydown-S", () => this.moveKeyboardFocus(-1, 0));
      kb.on("keydown-LEFT", () => this.moveKeyboardFocus(0, -1));
      kb.on("keydown-A", () => this.moveKeyboardFocus(0, -1));
      kb.on("keydown-RIGHT", () => this.moveKeyboardFocus(0, 1));
      kb.on("keydown-D", () => this.moveKeyboardFocus(0, 1));
      const keys = ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN"];
      keys.forEach((k, idx) => {
        kb.on(`keydown-${k}`, () => {
          if (this.screenMode !== "playing") return;
          this.keyboardFocusActive = true;
          this.focusSubIdx = idx;
          this.focusBoxIdx = Math.min(this.focusBoxIdx, SUBSHELLS[idx].boxes - 1);
          this.moveElevatorToFloor(idx);
          this.refreshAllVisuals();
        });
      });
    }
    moveKeyboardFocus(dFloor, dBox) {
      if (this.screenMode !== "playing" || this.paused) return;
      this.keyboardFocusActive = true;
      const nextFloor = import_phaser.default.Math.Clamp(this.focusSubIdx + dFloor, 0, SUBSHELLS.length - 1);
      const maxBox = SUBSHELLS[nextFloor].boxes - 1;
      const nextBox = import_phaser.default.Math.Clamp(this.focusBoxIdx + dBox, 0, maxBox);
      if (nextFloor !== this.focusSubIdx) {
        this.moveElevatorToFloor(nextFloor);
      }
      this.focusSubIdx = nextFloor;
      this.focusBoxIdx = nextBox;
      this.refreshAllVisuals();
    }
    layout(width, height) {
      this.layoutW = Math.max(width, 320);
      this.layoutH = Math.max(height, 280);
      const W = this.layoutW;
      const H = this.layoutH;
      const compact = H < 460 || W < 760;
      const scaleX = W / 2048;
      const scaleY = H / 1024;
      const bgScale = Math.max(scaleX, scaleY);
      this.backdrop.setPosition(W / 2, H / 2).setScale(bgScale);
      this.backdropShade.setSize(W, H);
      this.dimOverlay.setSize(W, H);
      const topBarH = compact ? 52 : 66;
      const bottomBarH = compact ? 30 : 38;
      const padX = compact ? 10 : 18;
      this.hudTopBg.clear();
      this.hudTopBg.fillStyle(PALETTE.walnutDark, 0.94);
      this.hudTopBg.fillRect(0, 0, W, topBarH);
      this.hudTopBg.lineStyle(2, PALETTE.brass, 0.9);
      this.hudTopBg.lineBetween(0, topBarH, W, topBarH);
      const badgeW = compact ? 40 : 48;
      const badgeH = compact ? 38 : 48;
      const badgeX = padX;
      const badgeY = (topBarH - badgeH) / 2;
      this.elementBadgeBg.clear();
      this.elementBadgeBg.fillStyle(PALETTE.tealDeep, 1);
      this.elementBadgeBg.fillRoundedRect(badgeX, badgeY, badgeW, badgeH, 6);
      this.elementBadgeBg.lineStyle(2, PALETTE.brassBright, 1);
      this.elementBadgeBg.strokeRoundedRect(badgeX, badgeY, badgeW, badgeH, 6);
      this.elementNumberText.setPosition(badgeX + 4, badgeY + 2).setFontSize(compact ? "10px" : "11px");
      this.elementSymbolText.setPosition(badgeX + badgeW / 2, badgeY + badgeH * 0.56).setFontSize(compact ? "20px" : "24px");
      this.elementNameText.setPosition(badgeX + badgeW + 10, topBarH * 0.3).setFontSize(compact ? "11px" : "13px");
      this.elementProgressText.setPosition(badgeX + badgeW + 10, topBarH * 0.68).setFontSize(compact ? "11px" : "13px");
      const centerX = W * 0.47;
      this.configLabelText.setPosition(centerX, compact ? 5 : 8).setFontSize(compact ? "9px" : "10px");
      this.configValueText.setPosition(centerX, compact ? topBarH * 0.64 : topBarH * 0.62).setFontSize(compact ? "13px" : W < 950 ? "14px" : "16px");
      const muteW = compact ? 48 : 56;
      const muteH = compact ? 30 : 34;
      const muteX = W - padX - muteW / 2;
      const muteY = topBarH / 2;
      this.muteBtnContainer.setPosition(muteX, muteY);
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(PALETTE.tealDeep, 1);
      this.muteBtnBg.fillRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 6);
      this.muteBtnBg.lineStyle(1.5, PALETTE.brass, 0.9);
      this.muteBtnBg.strokeRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 6);
      this.muteBtnText.setFontSize(compact ? "9px" : "11px");
      const energyW = compact ? 96 : Math.min(148, W * 0.14);
      const energyH = compact ? 13 : 16;
      const energyX = muteX - muteW / 2 - 12 - energyW;
      const energyY = compact ? 24 : 30;
      this.energyBarRect = { x: energyX, y: energyY, w: energyW, h: energyH };
      this.energyLabelText.setPosition(energyX, compact ? 7 : 10).setFontSize(compact ? "9px" : "10px");
      this.energyPctText.setPosition(energyX + energyW, compact ? 7 : 10).setFontSize(compact ? "10px" : "11px");
      const scoreRightX = energyX - (compact ? 12 : 20);
      this.scoreLabelText.setPosition(scoreRightX, compact ? 6 : 9).setFontSize(compact ? "9px" : "10px");
      this.scoreValueText.setPosition(scoreRightX, compact ? 29 : 34).setFontSize(compact ? "15px" : "18px");
      this.streakText.setPosition(scoreRightX, compact ? 44 : 53).setFontSize(compact ? "9px" : "11px");
      this.statusRibbonBg.clear();
      this.statusRibbonBg.fillStyle(PALETTE.walnutDark, 0.94);
      this.statusRibbonBg.fillRect(0, H - bottomBarH, W, bottomBarH);
      this.statusRibbonBg.lineStyle(2, PALETTE.brass, 0.85);
      this.statusRibbonBg.lineBetween(0, H - bottomBarH, W, H - bottomBarH);
      this.statusRibbonText.setPosition(W / 2, H - bottomBarH / 2).setFontSize(compact ? "11px" : "13px");
      const playTop = topBarH + (compact ? 8 : 14);
      const playBottom = H - bottomBarH - (compact ? 8 : 14);
      const playH = Math.max(playBottom - playTop, 200);
      const shaftW = compact ? 84 : Math.min(138, W * 0.125);
      const lobbyW = compact ? 104 : Math.min(176, W * 0.16);
      const shaftLeft = padX;
      this.elevatorX = shaftLeft + shaftW / 2;
      const hotelLeft = shaftLeft + shaftW + (compact ? 10 : 18);
      const hotelRight = W - padX - lobbyW - (compact ? 10 : 18);
      const hotelW = Math.max(hotelRight - hotelLeft, 280);
      this.shaftGraphics.clear();
      this.shaftGraphics.fillStyle(1445385, 0.86);
      this.shaftGraphics.fillRoundedRect(shaftLeft, playTop, shaftW, playH, 8);
      this.shaftGraphics.lineStyle(3, PALETTE.brass, 0.9);
      this.shaftGraphics.strokeRoundedRect(shaftLeft, playTop, shaftW, playH, 8);
      this.shaftGraphics.lineStyle(2, PALETTE.brassDark, 0.75);
      this.shaftGraphics.lineBetween(this.elevatorX - 10, playTop + 6, this.elevatorX - 10, playBottom - 6);
      this.shaftGraphics.lineBetween(this.elevatorX + 10, playTop + 6, this.elevatorX + 10, playBottom - 6);
      const floorCount = SUBSHELLS.length;
      const floorGap = compact ? 4 : 8;
      const floorH = Math.floor((playH - floorGap * (floorCount - 1)) / floorCount);
      this.floorYs = [];
      const labelZoneW = compact ? 52 : 76;
      const countZoneW = compact ? 38 : 54;
      const boxesAreaX = labelZoneW + (compact ? 8 : 16);
      const boxesAreaW = hotelW - boxesAreaX - countZoneW - (compact ? 8 : 14);
      const maxCols = 5;
      const boxGap = compact ? 6 : 12;
      const maxBoxW = Math.floor((boxesAreaW - boxGap * (maxCols - 1)) / maxCols);
      const boxW = import_phaser.default.Math.Clamp(maxBoxW, 44, compact ? 68 : 96);
      const boxH = import_phaser.default.Math.Clamp(floorH - (compact ? 8 : 12), 34, 62);
      for (let i = 0; i < floorCount; i++) {
        const rowFromTop = floorCount - 1 - i;
        const fy = playTop + rowFromTop * (floorH + floorGap) + floorH / 2;
        this.floorYs[i] = fy;
        const fv = this.floorVisuals[i];
        fv.y = fy;
        fv.width = hotelW;
        fv.height = floorH;
        fv.container.setPosition(hotelLeft, fy);
        fv.labelText.setPosition(labelZoneW / 2, -3).setFontSize(compact ? "17px" : "22px");
        fv.subLabelText.setPosition(labelZoneW / 2, floorH * 0.28).setFontSize(compact ? "9px" : "10px");
        fv.countText.setPosition(hotelW - (compact ? 8 : 14), 0).setFontSize(compact ? "11px" : "13px");
        const numBoxes = fv.boxes.length;
        const startX = boxesAreaX + boxW / 2;
        for (let b = 0; b < numBoxes; b++) {
          const bv = fv.boxes[b];
          const bx = startX + b * (boxW + boxGap);
          bv.boxW = boxW;
          bv.boxH = boxH;
          bv.worldX = hotelLeft + bx;
          bv.worldY = fy;
          bv.container.setPosition(bx, 0);
          bv.hitZone.setSize(Math.max(boxW, 44), Math.max(boxH, 44));
          const ghostScale = boxH * 0.86 / 256;
          bv.guestGhost.setScale(ghostScale);
          const arrowSize = compact ? "20px" : "26px";
          const arrowOffset = Math.max(9, boxW * 0.17);
          bv.upArrow.setPosition(-arrowOffset, 0).setFontSize(arrowSize);
          bv.downArrow.setPosition(arrowOffset, 0).setFontSize(arrowSize);
          bv.warningBadge.setPosition(bv.worldX, bv.worldY - boxH * 0.36);
          bv.warningBg.clear();
          bv.warningBg.fillStyle(PALETTE.neonRed, 0.96);
          bv.warningBg.fillRoundedRect(-28, -10, 56, 20, 4);
          bv.warningBg.lineStyle(1.5, 16777215, 0.95);
          bv.warningBg.strokeRoundedRect(-28, -10, 56, 20, 4);
        }
      }
      const elevScale = Math.min(shaftW * 1.04 / 256, floorH * 1.9 / 512);
      const clampedElevScale = import_phaser.default.Math.Clamp(elevScale, 0.2, 0.44);
      this.elevatorSprite.setScale(clampedElevScale);
      this.conciergeSprite.setScale(clampedElevScale * 0.9).setPosition(shaftW * 0.2, 2);
      this.keyGlow.setPosition(shaftW * 0.35, -floorH * 0.42).setRadius(compact ? 10 : 15);
      this.elevatorContainer.setPosition(this.elevatorX, this.floorYs[this.activeFloorIndex] + floorH * 0.44);
      const lobbyLeft = W - padX - lobbyW;
      this.lobbyPanel.clear();
      this.lobbyPanel.fillStyle(PALETTE.walnutDark, 0.88);
      this.lobbyPanel.fillRoundedRect(lobbyLeft, playTop, lobbyW, playH, 10);
      this.lobbyPanel.lineStyle(2, PALETTE.brass, 0.85);
      this.lobbyPanel.strokeRoundedRect(lobbyLeft, playTop, lobbyW, playH, 10);
      const lobbyCenterX = lobbyLeft + lobbyW / 2;
      this.lobbyTitleText.setPosition(lobbyCenterX, playTop + (compact ? 8 : 14)).setFontSize(compact ? "10px" : "12px");
      this.lobbyCountText.setPosition(lobbyCenterX, playTop + (compact ? 22 : 34)).setFontSize(compact ? "12px" : "15px");
      const guestScale = import_phaser.default.Math.Clamp(lobbyW * 0.42 / 128, 0.22, 0.45);
      for (let i = 0; i < this.lobbyGuestSprites.length; i++) {
        const gx = lobbyCenterX + (i % 2 === 0 ? -10 : 10);
        const gy = playBottom - 16 - i * (compact ? 38 : 64);
        this.lobbyGuestSprites[i].setPosition(gx, gy).setScale(guestScale);
      }
      const inspectorScale = import_phaser.default.Math.Clamp(lobbyW * 0.78 / 256, 0.26, 0.54);
      this.scientistSprite.setScale(inspectorScale).setPosition(lobbyCenterX, playTop + playH * 0.52);
      this.vipSprite.setScale(inspectorScale).setPosition(lobbyCenterX, playTop + playH * 0.54);
      this.bannerContainer.setPosition(W / 2, topBarH + playH * 0.22);
      this.titleOverlay.setPosition(W / 2, H / 2);
      const titleW = Math.min(W - 36, compact ? 520 : 620);
      const titleH = Math.min(H - 36, compact ? 290 : 370);
      this.titleCardBg.clear();
      this.titleCardBg.fillStyle(662559, 0.94);
      this.titleCardBg.fillRoundedRect(-titleW / 2, -titleH / 2, titleW, titleH, 14);
      this.titleCardBg.lineStyle(3, PALETTE.brassBright, 1);
      this.titleCardBg.strokeRoundedRect(-titleW / 2, -titleH / 2, titleW, titleH, 14);
      this.titleCardBg.lineStyle(1, PALETTE.brass, 0.5);
      this.titleCardBg.strokeRoundedRect(-titleW / 2 + 8, -titleH / 2 + 8, titleW - 16, titleH - 16, 10);
      this.titleHeaderText.setPosition(0, -titleH * 0.27).setFontSize(compact ? "28px" : "40px");
      this.titleSubText.setPosition(0, -titleH * 0.04).setFontSize(compact ? "11px" : "14px").setWordWrapWidth(titleW - 44);
      this.titleRulesText.setPosition(0, titleH * 0.14).setFontSize(compact ? "10px" : "12px").setWordWrapWidth(titleW - 44);
      const btnW = compact ? 200 : 240;
      const btnH = compact ? 44 : 54;
      this.startBtnContainer.setPosition(0, titleH * 0.36);
      this.startBtnBg.clear();
      this.startBtnBg.fillStyle(PALETTE.brassBright, 1);
      this.startBtnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
      this.startBtnBg.lineStyle(2, PALETTE.cream, 0.9);
      this.startBtnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
      this.startBtnText.setFontSize(compact ? "19px" : "23px");
      this.gameOverOverlay.setPosition(W / 2, H / 2);
      const goW = Math.min(W - 36, compact ? 440 : 500);
      const goH = Math.min(H - 36, compact ? 250 : 300);
      this.gameOverCardBg.clear();
      this.gameOverCardBg.fillStyle(1444365, 0.95);
      this.gameOverCardBg.fillRoundedRect(-goW / 2, -goH / 2, goW, goH, 14);
      this.gameOverCardBg.lineStyle(3, PALETTE.neonRed, 0.95);
      this.gameOverCardBg.strokeRoundedRect(-goW / 2, -goH / 2, goW, goH, 14);
      this.gameOverTitleText.setPosition(0, -goH * 0.3).setFontSize(compact ? "28px" : "38px");
      this.gameOverStatsText.setPosition(0, -goH * 0.02).setFontSize(compact ? "13px" : "15px");
      this.retryBtnContainer.setPosition(0, goH * 0.32);
      this.retryBtnBg.clear();
      this.retryBtnBg.fillStyle(PALETTE.brassBright, 1);
      this.retryBtnBg.fillRoundedRect(-110, -25, 220, 50, 10);
      this.retryBtnBg.lineStyle(2, PALETTE.cream, 0.9);
      this.retryBtnBg.strokeRoundedRect(-110, -25, 220, 50, 10);
    }
    setScreenMode(mode) {
      this.screenMode = mode;
      this.titleOverlay.setVisible(mode === "title");
      this.gameOverOverlay.setVisible(mode === "gameover");
      if (mode === "title") {
        this.dimOverlay.setAlpha(0.32);
      } else if (mode === "gameover") {
        this.dimOverlay.setAlpha(0.76);
        const shift = getShiftForIndex(this.shiftIndex);
        this.gameOverStatsText.setText(
          `FINAL SCORE: ${this.score}
BEST SCORE: ${this.bestScore}
REACHED: Shift ${this.shiftIndex + 1} (${shift.name})`
        );
      } else {
        this.dimOverlay.setAlpha(this.warningTag.active ? 0.48 : 0);
      }
    }
    startNewRun() {
      this.shiftIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.energy = 10;
      this.vipActive = false;
      this.shiftTransitionTimer = 0;
      this.clearWarningTag(false);
      this.beginShift(0);
      this.setScreenMode("playing");
    }
    beginShift(index) {
      this.shiftIndex = index;
      this.hotel = createEmptyHotel();
      this.violationsThisShift = 0;
      this.vipActive = false;
      this.vipSprite.setVisible(false);
      this.tweens.killTweensOf(this.bannerContainer);
      this.bannerContainer.setAlpha(0);
      this.clearWarningTag(false);
      this.scientistCooldown = index === 0 ? 999 : Math.max(6.5, 11.5 - index * 0.45);
      this.activeFloorIndex = 0;
      this.focusSubIdx = 0;
      this.focusBoxIdx = 0;
      this.moveElevatorToFloor(0, false);
      const shift = getShiftForIndex(this.shiftIndex);
      this.setStatusMessage(
        `SHIFT ${this.shiftIndex + 1}: ${shift.name} (${shift.symbol}, Z=${shift.atomicNumber}) \u2014 ${shift.hint}`,
        "#f7ecd5"
      );
      this.refreshAllVisuals();
    }
    handleOrbitalClick(subIdx, boxIdx) {
      if (this.screenMode !== "playing" || this.shiftTransitionTimer > 0) {
        return { valid: false, violation: "COMPLETE", message: "Wait for next shift..." };
      }
      const shift = getShiftForIndex(this.shiftIndex);
      this.moveElevatorToFloor(subIdx, true);
      const isTaggedBox = this.warningTag.active && this.warningTag.subshellIndex === subIdx && this.warningTag.boxIndex === boxIdx;
      if (isTaggedBox && this.hotel[subIdx][boxIdx].up && this.hotel[subIdx][boxIdx].down) {
        this.clearWarningTag(true);
        this.score += 150;
        this.energy = Math.max(0, this.energy - 8);
        this.setStatusMessage("AUDIT PASSED! Lights restored! +150 pts", "#35f5a6");
        this.spawnFloatingText(
          this.floorVisuals[subIdx].boxes[boxIdx].worldX,
          this.floorVisuals[subIdx].boxes[boxIdx].worldY - 14,
          "AUDIT OK +150",
          "#35f5a6"
        );
        this.refreshAllVisuals();
        return { valid: true, message: "Audit passed!" };
      }
      const result = validatePlacement(this.hotel, subIdx, boxIdx, shift.atomicNumber);
      if (!result.valid) {
        this.onQuantumViolation(subIdx, boxIdx, result);
        return result;
      }
      const boxState = this.hotel[subIdx][boxIdx];
      if (result.spin === "up") {
        boxState.up = true;
        this.audio.playSfx("sfx_checkin", 0.65);
      } else {
        boxState.down = true;
        this.audio.playSfx("sfx_pair", 0.7);
      }
      let auditBonus = 0;
      if (isTaggedBox) {
        this.clearWarningTag(true);
        auditBonus = 150;
        this.energy = Math.max(0, this.energy - 8);
      }
      this.streak += 1;
      const multiplier = Math.min(4, 1 + Math.floor(this.streak / 5));
      const basePts = result.spin === "down" ? 60 : 50;
      const gained = basePts * multiplier + auditBonus;
      this.score += gained;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
      }
      this.energy = Math.max(0, this.energy - 3.6);
      try {
        navigator.vibrate?.(12);
      } catch {
      }
      const bv = this.floorVisuals[subIdx].boxes[boxIdx];
      this.animateGuestCheckIn(bv, result.spin === "down");
      this.spawnFloatingText(
        bv.worldX,
        bv.worldY - 12,
        auditBonus > 0 ? `+${gained} AUDIT!` : `+${gained}`,
        result.spin === "down" ? "#ffbf47" : "#45f2ff"
      );
      if (isSubshellFull(this.hotel, subIdx)) {
        this.pulseNeonFloorMat(subIdx);
      }
      const totalPlaced = countTotalElectrons(this.hotel);
      if (totalPlaced >= shift.atomicNumber) {
        this.onShiftComplete();
      } else {
        const nextSub = getLowestUnfilledSubshellIndex(this.hotel);
        this.setStatusMessage(
          auditBonus > 0 ? `AUDIT CLEARED! Lights restored! Next room: ${SUBSHELLS[nextSub].id}` : `${result.message} (${totalPlaced}/${shift.atomicNumber} e\u207B)`,
          auditBonus > 0 ? "#35f5a6" : "#f7ecd5"
        );
      }
      this.refreshAllVisuals();
      return result;
    }
    onQuantumViolation(subIdx, boxIdx, result) {
      this.violationsThisShift += 1;
      this.streak = 0;
      const spike = result.violation === "PAULI" ? 12 : 16;
      this.energy = Math.min(100, this.energy + spike);
      this.audio.playSfx("sfx_violation", 0.78);
      try {
        navigator.vibrate?.([25, 20, 25]);
      } catch {
      }
      const bv = this.floorVisuals[subIdx].boxes[boxIdx];
      const bounceGuest = this.add.image(bv.worldX, bv.worldY, "electron_guest").setScale(0.24).setTint(PALETTE.neonRed).setDepth(55);
      this.tweens.add({
        targets: bounceGuest,
        x: bv.worldX + 68,
        y: bv.worldY - 36,
        angle: 220,
        alpha: 0,
        scale: 0.14,
        duration: 460,
        ease: "Back.easeOut",
        onComplete: () => bounceGuest.destroy()
      });
      const origX = bv.container.x;
      this.tweens.add({
        targets: bv.container,
        x: origX + 9,
        duration: 50,
        yoyo: true,
        repeat: 3,
        onComplete: () => bv.container.setX(origX)
      });
      this.cameras.main.shake(180, 6e-3);
      const shortLabel = result.violation === "AUFBAU" ? "AUFBAU VIOLATION!" : result.violation === "HUND" ? "HUND'S RULE!" : "PAULI EXCLUSION!";
      this.spawnFloatingText(bv.worldX, bv.worldY - 16, shortLabel, "#ff4d6a");
      this.setStatusMessage(result.message, "#ff6b7a");
      if (typeof result.expectedSubshellIndex === "number") {
        this.pulseNeonFloorMat(result.expectedSubshellIndex, PALETTE.amberGlow);
      }
      if (this.energy >= 100) {
        this.triggerGameOver();
      } else {
        this.refreshAllVisuals();
      }
    }
    onShiftComplete() {
      const shift = getShiftForIndex(this.shiftIndex);
      const flawless = this.violationsThisShift === 0;
      this.clearWarningTag(false);
      if (flawless) {
        this.vipActive = true;
        const bonus = shift.isNobleGas ? 1e3 : 500;
        this.score += bonus;
        this.energy = Math.max(0, this.energy - 26);
        this.audio.playSfx("sfx_vip", 0.8);
        this.vipSprite.setVisible(true).setAlpha(0).setScale(this.vipSprite.scaleX * 0.85);
        this.tweens.add({
          targets: this.vipSprite,
          alpha: 1,
          scaleX: this.vipSprite.scaleX / 0.85,
          scaleY: this.vipSprite.scaleY / 0.85,
          duration: 320,
          ease: "Back.easeOut"
        });
        const title = shift.isNobleGas ? `\u2605 NOBLE GAS VIP! ${shift.name.toUpperCase()} +${bonus} \u2605` : `\u2605 FLAWLESS FLOOR! VIP BONUS +${bonus} \u2605`;
        this.showBanner(title, PALETTE.neonMint);
        this.setStatusMessage(
          `${shift.name} (${formatConfiguration(this.hotel)}) complete! VIP Neon Inspection!`,
          "#35f5a6"
        );
        this.shiftTransitionTimer = 1.9;
      } else {
        const bonus = 250;
        this.score += bonus;
        this.energy = Math.max(0, this.energy - 16);
        this.audio.playSfx("sfx_elevator", 0.75);
        this.showBanner(`${shift.name.toUpperCase()} COMPLETE! +${bonus}`, PALETTE.brassBright);
        this.setStatusMessage(
          `${shift.name} (${formatConfiguration(this.hotel)}) complete! Next shift arriving...`,
          "#f6cf78"
        );
        this.shiftTransitionTimer = 1.35;
      }
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
      }
      if (this.shiftIndex + 1 > this.highestShift) {
        this.highestShift = this.shiftIndex + 1;
      }
      saveProgress({ bestScore: this.bestScore, highestShift: this.highestShift });
    }
    triggerScientistVisit() {
      if (this.screenMode !== "playing" || this.shiftTransitionTimer > 0 || this.warningTag.active) {
        return;
      }
      const lowest = getLowestUnfilledSubshellIndex(this.hotel);
      const floorBoxes = this.hotel[lowest];
      let targetBox = floorBoxes.findIndex((b) => !b.up);
      if (targetBox === -1) {
        targetBox = floorBoxes.findIndex((b) => !b.down);
      }
      if (targetBox === -1) targetBox = 0;
      this.warningTag = {
        active: true,
        subshellIndex: lowest,
        boxIndex: targetBox,
        timer: 0
      };
      this.audio.playSfx("sfx_warning", 0.78);
      this.scientistSprite.setVisible(true).setAlpha(0);
      this.tweens.add({
        targets: this.scientistSprite,
        alpha: 1,
        duration: 240
      });
      this.tweens.add({
        targets: this.dimOverlay,
        alpha: 0.48,
        duration: 320
      });
      this.setStatusMessage(
        `LEAD SCIENTIST AUDIT! Neon warning tag on ${SUBSHELLS[lowest].id} \u2014 fill or tap the tagged door to restore lights!`,
        "#ff6b7a"
      );
      this.refreshAllVisuals();
    }
    clearWarningTag(playSound) {
      const wasActive = this.warningTag.active;
      this.warningTag.active = false;
      this.warningTag.timer = 0;
      this.scientistSprite.setVisible(false);
      if (wasActive && this.screenMode === "playing") {
        this.tweens.add({
          targets: this.dimOverlay,
          alpha: 0,
          duration: 260
        });
        if (playSound) {
          this.audio.playSfx("sfx_clear_warning", 0.72);
        }
      }
    }
    triggerGameOver() {
      this.energy = 100;
      this.clearWarningTag(false);
      this.audio.playSfx("sfx_gameover", 0.8);
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
      }
      saveProgress({ bestScore: this.bestScore, highestShift: this.highestShift });
      this.setScreenMode("gameover");
      this.refreshAllVisuals();
    }
    moveElevatorToFloor(floorIdx, playDing = true) {
      const changed = this.activeFloorIndex !== floorIdx;
      this.activeFloorIndex = floorIdx;
      const targetY = this.floorYs[floorIdx] + (this.floorVisuals[floorIdx]?.height ?? 56) * 0.44;
      this.tweens.killTweensOf(this.elevatorContainer);
      this.tweens.add({
        targets: this.elevatorContainer,
        y: targetY,
        duration: 220,
        ease: "Cubic.easeOut"
      });
      if (changed && playDing) {
        this.audio.playSfx("sfx_elevator", 0.42);
      }
    }
    animateGuestCheckIn(bv, isPair) {
      const guest = this.add.image(this.elevatorX + 26, bv.worldY, "electron_guest").setScale(0.22).setTint(isPair ? PALETTE.amberGlow : PALETTE.cyanGlow).setDepth(52);
      this.tweens.add({
        targets: guest,
        x: bv.worldX,
        y: bv.worldY,
        alpha: 0,
        scale: 0.14,
        duration: 240,
        ease: "Quad.easeOut",
        onComplete: () => guest.destroy()
      });
    }
    pulseNeonFloorMat(subIdx, color = PALETTE.neonMint) {
      const fv = this.floorVisuals[subIdx];
      if (!fv) return;
      const flash = this.add.graphics().setDepth(30);
      flash.fillStyle(color, 0.45);
      flash.fillRoundedRect(
        fv.container.x,
        fv.y - fv.height / 2,
        fv.width,
        fv.height,
        8
      );
      this.tweens.add({
        targets: flash,
        alpha: 0,
        duration: 480,
        onComplete: () => flash.destroy()
      });
    }
    showBanner(text, borderColor) {
      this.bannerText.setText(text);
      const bw = Math.min(this.layoutW - 40, Math.max(320, this.bannerText.width + 52));
      const bh = 54;
      this.bannerBg.clear();
      this.bannerBg.fillStyle(PALETTE.walnutDark, 0.96);
      this.bannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.bannerBg.lineStyle(3, borderColor, 1);
      this.bannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.tweens.killTweensOf(this.bannerContainer);
      this.bannerContainer.setAlpha(1).setScale(0.88);
      this.tweens.add({
        targets: this.bannerContainer,
        scale: 1,
        duration: 180,
        ease: "Back.easeOut",
        onComplete: () => {
          this.tweens.add({
            targets: this.bannerContainer,
            alpha: 0,
            delay: 1100,
            duration: 300
          });
        }
      });
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#0d0704",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(80);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: 0,
        duration: 750,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    setStatusMessage(msg, color = "#f7ecd5") {
      this.statusRibbonText.setText(msg).setColor(color);
    }
    refreshAllVisuals() {
      const shift = getShiftForIndex(this.shiftIndex);
      const totalPlaced = countTotalElectrons(this.hotel);
      const remaining = Math.max(0, shift.atomicNumber - totalPlaced);
      this.elementNumberText.setText(String(shift.atomicNumber));
      this.elementSymbolText.setText(shift.symbol);
      this.elementNameText.setText(
        `${shift.name.toUpperCase()} \xB7 SH ${this.shiftIndex + 1}${shift.isNobleGas ? " \u2605VIP" : ""}`
      );
      this.elementProgressText.setText(`${totalPlaced} / ${shift.atomicNumber} e\u207B`);
      this.configValueText.setText(formatConfiguration(this.hotel));
      this.scoreValueText.setText(String(this.score));
      this.streakText.setText(this.streak >= 3 ? `STREAK x${this.streak}` : "");
      const { x, y, w, h } = this.energyBarRect;
      this.energyBarBg.clear();
      this.energyBarBg.fillStyle(1182215, 1);
      this.energyBarBg.fillRoundedRect(x, y, w, h, 4);
      this.energyBarBg.lineStyle(1.5, PALETTE.brass, 0.9);
      this.energyBarBg.strokeRoundedRect(x, y, w, h, 4);
      const pct = import_phaser.default.Math.Clamp(this.energy / 100, 0, 1);
      const barColor = this.energy >= 75 ? PALETTE.neonRed : this.energy >= 45 ? PALETTE.amberGlow : PALETTE.neonMint;
      this.energyBarFill.clear();
      if (pct > 0) {
        this.energyBarFill.fillStyle(barColor, 1);
        this.energyBarFill.fillRoundedRect(x + 2, y + 2, Math.max(2, (w - 4) * pct), h - 4, 3);
      }
      this.energyPctText.setText(`${Math.round(this.energy)}%`);
      this.lobbyCountText.setText(remaining === 1 ? "1 GUEST" : `${remaining} GUESTS`);
      for (let i = 0; i < this.lobbyGuestSprites.length; i++) {
        this.lobbyGuestSprites[i].setVisible(i < remaining && !this.vipActive && !this.warningTag.active);
      }
      for (let s = 0; s < this.floorVisuals.length; s++) {
        const fv = this.floorVisuals[s];
        const sub = SUBSHELLS[s];
        const count = countSubshellElectrons(this.hotel, s);
        const full = count >= sub.capacity;
        const neonOn = this.vipActive ? count > 0 : full;
        fv.beamBg.clear();
        fv.beamBg.fillStyle(PALETTE.walnutDark, 0.84);
        fv.beamBg.fillRoundedRect(0, -fv.height / 2, fv.width, fv.height, 8);
        fv.beamBg.lineStyle(1.5, full ? PALETTE.brassBright : PALETTE.brassDark, 0.85);
        fv.beamBg.strokeRoundedRect(0, -fv.height / 2, fv.width, fv.height, 8);
        fv.neonMat.clear();
        if (neonOn) {
          const matColor = this.vipActive ? PALETTE.neonMagenta : PALETTE.neonMint;
          fv.neonMat.fillStyle(matColor, 0.34);
          fv.neonMat.fillRoundedRect(6, fv.height / 2 - 7, fv.width - 12, 6, 3);
          fv.neonMat.lineStyle(2, this.vipActive ? PALETTE.cyanGlow : PALETTE.neonMint, 0.95);
          fv.neonMat.lineBetween(10, fv.height / 2 - 3, fv.width - 10, fv.height / 2 - 3);
        } else {
          fv.neonMat.lineStyle(1.5, PALETTE.brass, 0.35);
          fv.neonMat.lineBetween(10, fv.height / 2 - 2, fv.width - 10, fv.height / 2 - 2);
        }
        const lw = this.layoutH < 460 || this.layoutW < 760 ? 48 : 66;
        fv.labelBg.clear();
        fv.labelBg.fillStyle(full ? PALETTE.tealMid : PALETTE.walnutMid, 1);
        fv.labelBg.fillRoundedRect(4, -fv.height / 2 + 4, lw, fv.height - 8, 6);
        fv.labelBg.lineStyle(1.5, full ? PALETTE.brassBright : PALETTE.brass, 0.9);
        fv.labelBg.strokeRoundedRect(4, -fv.height / 2 + 4, lw, fv.height - 8, 6);
        fv.countText.setText(`${count}/${sub.capacity}`);
        fv.countText.setColor(full ? "#35f5a6" : count > 0 ? "#45f2ff" : "#8fb3b8");
        for (let b = 0; b < fv.boxes.length; b++) {
          const bv = fv.boxes[b];
          const state = this.hotel[s][b];
          const isTagged = this.warningTag.active && this.warningTag.subshellIndex === s && this.warningTag.boxIndex === b;
          const halfW = bv.boxW / 2;
          const halfH = bv.boxH / 2;
          bv.bg.clear();
          const fillCol = isTagged ? 4526106 : state.up && state.down ? 1460815 : state.up ? 1195074 : 1905678;
          const strokeCol = isTagged ? PALETTE.neonRed : state.up && state.down ? PALETTE.brassBright : state.up ? PALETTE.cyanGlow : PALETTE.brass;
          bv.bg.fillStyle(fillCol, 0.96);
          bv.bg.fillRoundedRect(-halfW, -halfH, bv.boxW, bv.boxH, 6);
          bv.bg.lineStyle(isTagged ? 2.5 : 2, strokeCol, 1);
          bv.bg.strokeRoundedRect(-halfW, -halfH, bv.boxW, bv.boxH, 6);
          bv.guestGhost.setAlpha(state.up ? state.down ? 0.36 : 0.24 : 0);
          bv.upArrow.setAlpha(state.up ? 1 : 0);
          bv.downArrow.setAlpha(state.down ? 1 : 0);
          bv.warningBadge.setVisible(isTagged);
          bv.focusRing.clear();
          if (this.keyboardFocusActive && this.focusSubIdx === s && this.focusBoxIdx === b) {
            bv.focusRing.lineStyle(2.5, PALETTE.cream, 0.95);
            bv.focusRing.strokeRoundedRect(-halfW - 3, -halfH - 3, bv.boxW + 6, bv.boxH + 6, 8);
          }
        }
      }
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      this.keyGlow.setAlpha(0.24 + 0.16 * Math.sin(this.elapsedTime * 4.2));
      for (let i = 0; i < this.lobbyGuestSprites.length; i++) {
        const sprite = this.lobbyGuestSprites[i];
        if (sprite.visible) {
          sprite.setAngle(Math.sin(this.elapsedTime * 2.4 + i) * 3);
        }
      }
      if (this.screenMode === "title") {
        const t = (Math.sin(this.elapsedTime * 0.7) + 1) * 0.5;
        if (this.floorYs.length === SUBSHELLS.length) {
          const yBottom = this.floorYs[0] + 24;
          const yTop = this.floorYs[SUBSHELLS.length - 1] + 24;
          this.elevatorContainer.setY(import_phaser.default.Math.Linear(yBottom, yTop, t));
        }
        return;
      }
      if (this.screenMode !== "playing" || this.paused) return;
      this.pollGamepad();
      if (this.shiftTransitionTimer > 0) {
        this.shiftTransitionTimer -= dt;
        if (this.shiftTransitionTimer <= 0) {
          this.shiftTransitionTimer = 0;
          this.beginShift(this.shiftIndex + 1);
        }
        return;
      }
      const baseRate = 2 + Math.min(2.8, this.shiftIndex * 0.35);
      const warningMult = this.warningTag.active ? 1.65 : 1;
      this.energy = Math.min(100, this.energy + baseRate * warningMult * dt);
      if (this.warningTag.active) {
        this.warningTag.timer += dt;
        const bv = this.floorVisuals[this.warningTag.subshellIndex]?.boxes[this.warningTag.boxIndex];
        if (bv) {
          bv.warningBadge.setScale(1 + 0.08 * Math.sin(this.elapsedTime * 9));
        }
      } else if (this.shiftIndex >= 1) {
        this.scientistCooldown -= dt;
        if (this.scientistCooldown <= 0) {
          this.scientistCooldown = Math.max(7, 12 - this.shiftIndex * 0.4);
          this.triggerScientistVisit();
        }
      }
      if (this.energy >= 100) {
        this.triggerGameOver();
      } else {
        this.refreshAllVisuals();
      }
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const now = this.elapsedTime;
      if (now - this.lastGamepadPress < 0.2) return;
      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;
      const up = pad.buttons[12]?.pressed || axY < -0.5;
      const down = pad.buttons[13]?.pressed || axY > 0.5;
      const left = pad.buttons[14]?.pressed || axX < -0.5;
      const right = pad.buttons[15]?.pressed || axX > 0.5;
      const confirm = pad.buttons[0]?.pressed;
      if (up) {
        this.lastGamepadPress = now;
        this.moveKeyboardFocus(1, 0);
      } else if (down) {
        this.lastGamepadPress = now;
        this.moveKeyboardFocus(-1, 0);
      } else if (left) {
        this.lastGamepadPress = now;
        this.moveKeyboardFocus(0, -1);
      } else if (right) {
        this.lastGamepadPress = now;
        this.moveKeyboardFocus(0, 1);
      } else if (confirm) {
        this.lastGamepadPress = now;
        this.handleOrbitalClick(this.focusSubIdx, this.focusBoxIdx);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSimulation(dt);
    }
    getStateSnapshot() {
      const shift = getShiftForIndex(this.shiftIndex);
      return {
        screen: this.screenMode,
        score: this.score,
        bestScore: this.bestScore,
        lives: this.screenMode === "gameover" ? 0 : 1,
        shiftIndex: this.shiftIndex,
        elementSymbol: shift.symbol,
        elementName: shift.name,
        targetElectrons: shift.atomicNumber,
        placedElectrons: countTotalElectrons(this.hotel),
        energy: Math.round(this.energy * 10) / 10,
        streak: this.streak,
        violationsThisShift: this.violationsThisShift,
        warningActive: this.warningTag.active,
        vipActive: this.vipActive,
        configString: formatConfiguration(this.hotel),
        player: {
          floorIndex: this.activeFloorIndex,
          x: Math.round(this.elevatorContainer?.x ?? 0),
          y: Math.round(this.elevatorContainer?.y ?? 0)
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startShift() {
          self.startNewRun();
        },
        clickOrbital(subIdx, boxIdx) {
          return self.handleOrbitalClick(subIdx, boxIdx);
        },
        triggerScientist() {
          self.triggerScientistVisit();
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#0b2226",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [HotelScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    }
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWNjcVJVcC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvSG90ZWxTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NoZW1pc3RyeS50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgSG90ZWxTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0hvdGVsU2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udHMgaWYgRm9udEZhY2VTZXQgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjIyMjYnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbSG90ZWxTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgY291bnRTdWJzaGVsbEVsZWN0cm9ucyxcbiAgY291bnRUb3RhbEVsZWN0cm9ucyxcbiAgY3JlYXRlRW1wdHlIb3RlbCxcbiAgZm9ybWF0Q29uZmlndXJhdGlvbixcbiAgZ2V0TG93ZXN0VW5maWxsZWRTdWJzaGVsbEluZGV4LFxuICBnZXRTaGlmdEZvckluZGV4LFxuICBpc1N1YnNoZWxsRnVsbCxcbiAgU1VCU0hFTExTLFxuICB2YWxpZGF0ZVBsYWNlbWVudCxcbn0gZnJvbSAnLi4vY2hlbWlzdHJ5JztcbmltcG9ydCB7IGxvYWRQcm9ncmVzcywgc2F2ZVByb2dyZXNzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE9yYml0YWxCb3hTdGF0ZSxcbiAgUGxhY2VtZW50UmVzdWx0LFxuICBTY3JlZW5Nb2RlLFxuICBXYXJuaW5nVGFnU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEZsb29yVmlzdWFsIHtcbiAgc3Vic2hlbGxJbmRleDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJlYW1CZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBuZW9uTWF0OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViTGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY291bnRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYm94ZXM6IEJveFZpc3VhbFtdO1xuICB5OiBudW1iZXI7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQm94VmlzdWFsIHtcbiAgc3Vic2hlbGxJbmRleDogbnVtYmVyO1xuICBib3hJbmRleDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGd1ZXN0R2hvc3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdXBBcnJvdzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGRvd25BcnJvdzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHdhcm5pbmdCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgd2FybmluZ0JnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHdhcm5pbmdUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZm9jdXNSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHdvcmxkWDogbnVtYmVyO1xuICB3b3JsZFk6IG51bWJlcjtcbiAgYm94VzogbnVtYmVyO1xuICBib3hIOiBudW1iZXI7XG59XG5cbmNvbnN0IFBBTEVUVEUgPSB7XG4gIGJnRGVlcDogMHgwYjIyMjYsXG4gIHdhbG51dERhcms6IDB4MmIxOTExLFxuICB3YWxudXRNaWQ6IDB4NGIyYjFhLFxuICB3YWxudXRMaWdodDogMHg2YjNlMjYsXG4gIHRlYWxEZWVwOiAweDBmM2I0MCxcbiAgdGVhbE1pZDogMHgxNjUzNTksXG4gIGJyYXNzOiAweGQ5YTg0ZSxcbiAgYnJhc3NCcmlnaHQ6IDB4ZjZjZjc4LFxuICBicmFzc0Rhcms6IDB4OGY2NjI2LFxuICBjcmVhbTogMHhmN2VjZDUsXG4gIGN5YW5HbG93OiAweDQ1ZjJmZixcbiAgYW1iZXJHbG93OiAweGZmYmY0NyxcbiAgbmVvblJlZDogMHhmZjJlNGMsXG4gIG5lb25NaW50OiAweDM1ZjVhNixcbiAgbmVvbk1hZ2VudGE6IDB4ZmY1MmI4LFxufTtcblxuZXhwb3J0IGNsYXNzIEhvdGVsU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHNjcmVlbk1vZGU6IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIENvcmUgZ2FtZSBzdGF0ZVxuICBwcml2YXRlIGhvdGVsOiBPcmJpdGFsQm94U3RhdGVbXVtdID0gY3JlYXRlRW1wdHlIb3RlbCgpO1xuICBwcml2YXRlIHNoaWZ0SW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hlc3RTaGlmdCA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB2aW9sYXRpb25zVGhpc1NoaWZ0ID0gMDtcbiAgcHJpdmF0ZSBlbmVyZ3kgPSAxMjsgLy8gMC4uMTAwXG4gIHByaXZhdGUgYWN0aXZlRmxvb3JJbmRleCA9IDA7XG4gIHByaXZhdGUgc2hpZnRUcmFuc2l0aW9uVGltZXIgPSAwO1xuICBwcml2YXRlIHZpcEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHNjaWVudGlzdENvb2xkb3duID0gOS41O1xuICBwcml2YXRlIHdhcm5pbmdUYWc6IFdhcm5pbmdUYWdTdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIHN1YnNoZWxsSW5kZXg6IDAsXG4gICAgYm94SW5kZXg6IDAsXG4gICAgdGltZXI6IDAsXG4gIH07XG4gIHByaXZhdGUgZWxhcHNlZFRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkUHJlc3MgPSAwO1xuICBwcml2YXRlIGtleWJvYXJkRm9jdXNBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmb2N1c1N1YklkeCA9IDA7XG4gIHByaXZhdGUgZm9jdXNCb3hJZHggPSAwO1xuXG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiYWNrZHJvcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiYWNrZHJvcFNoYWRlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzaGFmdEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVsZXZhdG9yQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBlbGV2YXRvclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb25jaWVyZ2VTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUga2V5R2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgZmxvb3JWaXN1YWxzOiBGbG9vclZpc3VhbFtdID0gW107XG5cbiAgLy8gUmlnaHQgbG9iYnkgLyBpbnNwZWN0b3Igc3RhZ2VcbiAgcHJpdmF0ZSBsb2JieVBhbmVsITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxvYmJ5VGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbG9iYnlDb3VudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsb2JieUd1ZXN0U3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBzY2llbnRpc3RTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmlwU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIERpbW1pbmcgb3ZlcmxheSAod2hlbiBMZWFkIFNjaWVudGlzdCBzbGFwcyBhIG5lb24tcmVkIHdhcm5pbmcgdGFnKVxuICBwcml2YXRlIGRpbU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHdhcm5pbmdMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gSFVEXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBodWRUb3BCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlbGVtZW50QmFkZ2VCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlbGVtZW50TnVtYmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVsZW1lbnRTeW1ib2xUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZWxlbWVudE5hbWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZWxlbWVudFByb2dyZXNzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbmZpZ0xhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbmZpZ1ZhbHVlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVWYWx1ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdHJlYWtUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZW5lcmd5TGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZW5lcmd5QmFyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZW5lcmd5QmFyRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlbmVyZ3lQY3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhdHVzUmliYm9uQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhdHVzUmliYm9uVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0aXRsZUNhcmRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZUhlYWRlclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVN1YlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVJ1bGVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXJ0QnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFydEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXJ0QnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgZ2FtZU92ZXJPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lT3ZlckNhcmRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnYW1lT3ZlclRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdhbWVPdmVyU3RhdHNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmV0cnlCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJldHJ5QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmV0cnlCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQmFubmVyIHBvcHVwXG4gIHByaXZhdGUgYmFubmVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBiYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3MgY2FjaGVcbiAgcHJpdmF0ZSBsYXlvdXRXID0gMTI4MDtcbiAgcHJpdmF0ZSBsYXlvdXRIID0gNzIwO1xuICBwcml2YXRlIGVuZXJneUJhclJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDEyMCwgaDogMTYgfTtcbiAgcHJpdmF0ZSBlbGV2YXRvclggPSAxMDA7XG4gIHByaXZhdGUgZmxvb3JZczogbnVtYmVyW10gPSBbXTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdIb3RlbFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaG90ZWxfYmFja2Ryb3AnLCAnYXNzZXRzL2JhY2tncm91bmRzL2hvdGVsX2JhY2tkcm9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29uY2llcmdlJywgJ2Fzc2V0cy9zcHJpdGVzL2NvbmNpZXJnZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NjaWVudGlzdCcsICdhc3NldHMvc3ByaXRlcy9zY2llbnRpc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2aXBfaW5zcGVjdG9yJywgJ2Fzc2V0cy9zcHJpdGVzL3ZpcF9pbnNwZWN0b3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlbGVjdHJvbl9ndWVzdCcsICdhc3NldHMvc3ByaXRlcy9lbGVjdHJvbl9ndWVzdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VsZXZhdG9yX2NhcicsICdhc3NldHMvc3ByaXRlcy9lbGV2YXRvcl9jYXIucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2xvdW5nZV9iZ20nLCAnYXNzZXRzL2F1ZGlvL2xvdW5nZV9iZ20ubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2hlY2tpbicsICdhc3NldHMvYXVkaW8vc2Z4X2NoZWNraW4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcGFpcicsICdhc3NldHMvYXVkaW8vc2Z4X3BhaXIud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdmlvbGF0aW9uJywgJ2Fzc2V0cy9hdWRpby9zZnhfdmlvbGF0aW9uLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2VsZXZhdG9yJywgJ2Fzc2V0cy9hdWRpby9zZnhfZWxldmF0b3Iud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdmlwJywgJ2Fzc2V0cy9hdWRpby9zZnhfdmlwLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3dhcm5pbmcnLCAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuaW5nLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsZWFyX3dhcm5pbmcnLCAnYXNzZXRzL2F1ZGlvL3NmeF9jbGVhcl93YXJuaW5nLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZ2FtZW92ZXInLCAnYXNzZXRzL2F1ZGlvL3NmeF9nYW1lb3Zlci53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgYWxsIHBlci1ydW4gc3RhdGUgZm9yIGNsZWFuIHNjZW5lIHJlc3RhcnRzXG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuaG90ZWwgPSBjcmVhdGVFbXB0eUhvdGVsKCk7XG4gICAgdGhpcy5zaGlmdEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy52aW9sYXRpb25zVGhpc1NoaWZ0ID0gMDtcbiAgICB0aGlzLmVuZXJneSA9IDEyO1xuICAgIHRoaXMuYWN0aXZlRmxvb3JJbmRleCA9IDA7XG4gICAgdGhpcy5zaGlmdFRyYW5zaXRpb25UaW1lciA9IDA7XG4gICAgdGhpcy52aXBBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnNjaWVudGlzdENvb2xkb3duID0gOS41O1xuICAgIHRoaXMud2FybmluZ1RhZyA9IHsgYWN0aXZlOiBmYWxzZSwgc3Vic2hlbGxJbmRleDogMCwgYm94SW5kZXg6IDAsIHRpbWVyOiAwIH07XG4gICAgdGhpcy5lbGFwc2VkVGltZSA9IDA7XG4gICAgdGhpcy5rZXlib2FyZEZvY3VzQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5mb2N1c1N1YklkeCA9IDA7XG4gICAgdGhpcy5mb2N1c0JveElkeCA9IDA7XG4gICAgdGhpcy5mbG9vclZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLmxvYmJ5R3Vlc3RTcHJpdGVzID0gW107XG5cbiAgICB0aGlzLmF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcih0aGlzKTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgYmVzdCBzY29yZSBhc3luY2hyb25vdXNseVxuICAgIHZvaWQgbG9hZFByb2dyZXNzKCkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHNhdmVkLmJlc3RTY29yZSk7XG4gICAgICB0aGlzLmhpZ2hlc3RTaGlmdCA9IE1hdGgubWF4KHRoaXMuaGlnaGVzdFNoaWZ0LCBzYXZlZC5oaWdoZXN0U2hpZnQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idWlsZFdvcmxkKCk7XG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRPdmVybGF5cygpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcbiAgICB0aGlzLnNldFNjcmVlbk1vZGUoJ3RpdGxlJyk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8uZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdvcmxkKCk6IHZvaWQge1xuICAgIC8vIDEuIE1pZC1jZW50dXJ5IGhvdGVsIGJhY2tkcm9wXG4gICAgdGhpcy5iYWNrZHJvcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdob3RlbF9iYWNrZHJvcCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iYWNrZHJvcFNoYWRlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDA3MTgxYiwgMC40MilcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgxKTtcblxuICAgIC8vIDIuIEJyYXNzIEVsZXZhdG9yIFNoYWZ0ICYgQ2FyICsgQ29uY2llcmdlXG4gICAgdGhpcy5zaGFmdEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmVsZXZhdG9yQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmVsZXZhdG9yU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2VsZXZhdG9yX2NhcicpLnNldE9yaWdpbigwLjUsIDAuODgpO1xuICAgIHRoaXMua2V5R2xvdyA9IHRoaXMuYWRkLmNpcmNsZSgyNiwgLTM0LCAxNiwgUEFMRVRURS5icmFzc0JyaWdodCwgMC4zNSk7XG4gICAgdGhpcy5jb25jaWVyZ2VTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgyMCwgMCwgJ2NvbmNpZXJnZScpLnNldE9yaWdpbigwLjUsIDAuOTQpO1xuICAgIHRoaXMuZWxldmF0b3JDb250YWluZXIuYWRkKFt0aGlzLmVsZXZhdG9yU3ByaXRlLCB0aGlzLmtleUdsb3csIHRoaXMuY29uY2llcmdlU3ByaXRlXSk7XG5cbiAgICAvLyAzLiBEaW1taW5nIG92ZXJsYXkgKGJldHdlZW4gaG90ZWwgcm9vbXMgYW5kIGhpZ2hsaWdodGVkIHdhcm5pbmcgdGFnKVxuICAgIHRoaXMuZGltT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgwNTA4MTQsIDApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMzUpO1xuXG4gICAgLy8gNC4gUmlnaHQtc2lkZSBMb2JieSBRdWV1ZSAmIEluc3BlY3RvciBTdGFnZVxuICAgIHRoaXMubG9iYnlQYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5sb2JieVRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTE9CQlkgUVVFVUUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmNmNmNzgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmxvYmJ5Q291bnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcyIEdVRVNUUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzQ1ZjJmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGdob3N0ID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICdlbGVjdHJvbl9ndWVzdCcpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjg1KVxuICAgICAgICAuc2V0RGVwdGgoMTEpXG4gICAgICAgIC5zZXRBbHBoYSgwLjkyIC0gaSAqIDAuMTQpO1xuICAgICAgdGhpcy5sb2JieUd1ZXN0U3ByaXRlcy5wdXNoKGdob3N0KTtcbiAgICB9XG5cbiAgICB0aGlzLnNjaWVudGlzdFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NjaWVudGlzdCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC45MilcbiAgICAgIC5zZXREZXB0aCg0MilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMudmlwU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAndmlwX2luc3BlY3RvcicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC45MilcbiAgICAgIC5zZXREZXB0aCg0MilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDUuIEJ1aWxkIHRoZSA3IEF1ZmJhdSBPcmJpdGFsIEhvdGVsIEZsb29yc1xuICAgIHRoaXMud2FybmluZ0xheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDQ0KTtcblxuICAgIGZvciAobGV0IHN1YklkeCA9IDA7IHN1YklkeCA8IFNVQlNIRUxMUy5sZW5ndGg7IHN1YklkeCsrKSB7XG4gICAgICBjb25zdCBzdWIgPSBTVUJTSEVMTFNbc3ViSWR4XTtcbiAgICAgIGNvbnN0IGZsb29yQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE1KTtcbiAgICAgIGNvbnN0IGJlYW1CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBuZW9uTWF0ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGxhYmVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBzdWIubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y3ZWNkNScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBzdWJMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgRiR7c3ViLmZsb29yTnVtYmVyfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZDlhODRlJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGNvdW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGAwLyR7c3ViLmNhcGFjaXR5fWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjYThkNWQ4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgICBmbG9vckNvbnRhaW5lci5hZGQoW2JlYW1CZywgbmVvbk1hdCwgbGFiZWxCZywgbGFiZWxUZXh0LCBzdWJMYWJlbFRleHQsIGNvdW50VGV4dF0pO1xuXG4gICAgICBjb25zdCBib3hlczogQm94VmlzdWFsW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGJveElkeCA9IDA7IGJveElkeCA8IHN1Yi5ib3hlczsgYm94SWR4KyspIHtcbiAgICAgICAgY29uc3QgYm94Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICAgIGNvbnN0IGd1ZXN0R2hvc3QgPSB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZSgwLCAwLCAnZWxlY3Ryb25fZ3Vlc3QnKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgICAgLnNldEFscGhhKDApO1xuICAgICAgICBjb25zdCB1cEFycm93ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgtMTEsIDAsICdcdTIxOTEnLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjNDVmMmZmJyxcbiAgICAgICAgICAgIHN0cm9rZTogJyMwNjI2MmMnLFxuICAgICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAuc2V0QWxwaGEoMCk7XG4gICAgICAgIGNvbnN0IGRvd25BcnJvdyA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMTEsIDAsICdcdTIxOTMnLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZiZjQ3JyxcbiAgICAgICAgICAgIHN0cm9rZTogJyMyZTFhMDUnLFxuICAgICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAuc2V0QWxwaGEoMCk7XG4gICAgICAgIGNvbnN0IGZvY3VzUmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCA2NCwgNTIsIDB4ZmZmZmZmLCAwKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICAgICAgdGhpcy5rZXlib2FyZEZvY3VzQWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5oYW5kbGVPcmJpdGFsQ2xpY2soc3ViSWR4LCBib3hJZHgpO1xuICAgICAgICB9KTtcblxuICAgICAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgICBib3hDb250YWluZXIuc2V0U2NhbGUoMS4wNik7XG4gICAgICAgIH0pO1xuICAgICAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICAgIGJveENvbnRhaW5lci5zZXRTY2FsZSgxLjApO1xuICAgICAgICB9KTtcblxuICAgICAgICAvLyBOZW9uIHJlZCBTY2llbnRpc3QgV2FybmluZyBUYWcgYmFkZ2UgKGxpdmVzIGluIHdhcm5pbmdMYXllciBhYm92ZSBkaW1PdmVybGF5ISlcbiAgICAgICAgY29uc3Qgd2FybmluZ0JhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBjb25zdCB3YXJuaW5nQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICBjb25zdCB3YXJuaW5nVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgMCwgJ0FVRElUIScsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICAgIHdhcm5pbmdCYWRnZS5hZGQoW3dhcm5pbmdCZywgd2FybmluZ1RleHRdKTtcbiAgICAgICAgdGhpcy53YXJuaW5nTGF5ZXIuYWRkKHdhcm5pbmdCYWRnZSk7XG5cbiAgICAgICAgYm94Q29udGFpbmVyLmFkZChbYmcsIGd1ZXN0R2hvc3QsIHVwQXJyb3csIGRvd25BcnJvdywgZm9jdXNSaW5nLCBoaXRab25lXSk7XG4gICAgICAgIGZsb29yQ29udGFpbmVyLmFkZChib3hDb250YWluZXIpO1xuXG4gICAgICAgIGJveGVzLnB1c2goe1xuICAgICAgICAgIHN1YnNoZWxsSW5kZXg6IHN1YklkeCxcbiAgICAgICAgICBib3hJbmRleDogYm94SWR4LFxuICAgICAgICAgIGNvbnRhaW5lcjogYm94Q29udGFpbmVyLFxuICAgICAgICAgIGJnLFxuICAgICAgICAgIGhpdFpvbmUsXG4gICAgICAgICAgZ3Vlc3RHaG9zdCxcbiAgICAgICAgICB1cEFycm93LFxuICAgICAgICAgIGRvd25BcnJvdyxcbiAgICAgICAgICB3YXJuaW5nQmFkZ2UsXG4gICAgICAgICAgd2FybmluZ0JnLFxuICAgICAgICAgIHdhcm5pbmdUZXh0LFxuICAgICAgICAgIGZvY3VzUmluZyxcbiAgICAgICAgICB3b3JsZFg6IDAsXG4gICAgICAgICAgd29ybGRZOiAwLFxuICAgICAgICAgIGJveFc6IDY0LFxuICAgICAgICAgIGJveEg6IDUwLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5mbG9vclZpc3VhbHMucHVzaCh7XG4gICAgICAgIHN1YnNoZWxsSW5kZXg6IHN1YklkeCxcbiAgICAgICAgY29udGFpbmVyOiBmbG9vckNvbnRhaW5lcixcbiAgICAgICAgYmVhbUJnLFxuICAgICAgICBuZW9uTWF0LFxuICAgICAgICBsYWJlbEJnLFxuICAgICAgICBsYWJlbFRleHQsXG4gICAgICAgIHN1YkxhYmVsVGV4dCxcbiAgICAgICAgY291bnRUZXh0LFxuICAgICAgICBib3hlcyxcbiAgICAgICAgeTogMCxcbiAgICAgICAgd2lkdGg6IDUwMCxcbiAgICAgICAgaGVpZ2h0OiA2MCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApO1xuICAgIHRoaXMuaHVkVG9wQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZWxlbWVudEJhZGdlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5lbGVtZW50TnVtYmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y2Y2Y3OCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIHRoaXMuZWxlbWVudFN5bWJvbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZWNkNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmVsZW1lbnROYW1lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSEVMSVVNIFx1MDBCNyBTSElGVCAxJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZjZjc4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmVsZW1lbnRQcm9ncmVzc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAgLyAyIGVcdTIwN0InLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzQ1ZjJmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5jb25maWdMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NPTkZJR1VSQVRJT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNkOWE4NGUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgIHRoaXMuY29uZmlnVmFsdWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdFbXB0eSBIb3RlbCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZWNkNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnNjb3JlTGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Q5YTg0ZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgIHRoaXMuc2NvcmVWYWx1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmN2VjZDUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMuc3RyZWFrVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzVmNWE2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICB0aGlzLmVuZXJneUxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRU5FUkdZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZjZjc4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5lbmVyZ3lCYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5lbmVyZ3lCYXJGaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmVuZXJneVBjdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzEyJScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZWNkNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlggT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmNmNmNzgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IG11dGVIaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA1NiwgMzYsIDB4ZmZmZmZmLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBtdXRlSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTicpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRDb2xvcihtdXRlZCA/ICcjZmY2YjdhJyA6ICcjZjZjZjc4Jyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLmFkZChbdGhpcy5tdXRlQnRuQmcsIHRoaXMubXV0ZUJ0blRleHQsIG11dGVIaXRdKTtcblxuICAgIC8vIEJvdHRvbSBzdGF0dXMgcmliYm9uXG4gICAgdGhpcy5zdGF0dXNSaWJib25CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGF0dXNSaWJib25UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUYXAgYW4gb3JiaXRhbCBzdWl0ZSB0byBjaGVjayBpbiBcdTIxOTEgdGhlbiBcdTIxOTMgZWxlY3Ryb25zIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZWNkNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBDZW50ZXIgY2VsZWJyYXRvcnkgLyB2aW9sYXRpb24gYmFubmVyXG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNzApLnNldEFscGhhKDApO1xuICAgIHRoaXMuYmFubmVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZWNkNScsXG4gICAgICAgIHN0cm9rZTogJyMxYzEwMDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuYWRkKFt0aGlzLmJhbm5lckJnLCB0aGlzLmJhbm5lclRleHRdKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmh1ZFRvcEJnLFxuICAgICAgdGhpcy5lbGVtZW50QmFkZ2VCZyxcbiAgICAgIHRoaXMuZWxlbWVudE51bWJlclRleHQsXG4gICAgICB0aGlzLmVsZW1lbnRTeW1ib2xUZXh0LFxuICAgICAgdGhpcy5lbGVtZW50TmFtZVRleHQsXG4gICAgICB0aGlzLmVsZW1lbnRQcm9ncmVzc1RleHQsXG4gICAgICB0aGlzLmNvbmZpZ0xhYmVsVGV4dCxcbiAgICAgIHRoaXMuY29uZmlnVmFsdWVUZXh0LFxuICAgICAgdGhpcy5zY29yZUxhYmVsVGV4dCxcbiAgICAgIHRoaXMuc2NvcmVWYWx1ZVRleHQsXG4gICAgICB0aGlzLnN0cmVha1RleHQsXG4gICAgICB0aGlzLmVuZXJneUxhYmVsVGV4dCxcbiAgICAgIHRoaXMuZW5lcmd5QmFyQmcsXG4gICAgICB0aGlzLmVuZXJneUJhckZpbGwsXG4gICAgICB0aGlzLmVuZXJneVBjdFRleHQsXG4gICAgICB0aGlzLm11dGVCdG5Db250YWluZXIsXG4gICAgICB0aGlzLnN0YXR1c1JpYmJvbkJnLFxuICAgICAgdGhpcy5zdGF0dXNSaWJib25UZXh0LFxuICAgIF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRPdmVybGF5cygpOiB2b2lkIHtcbiAgICAvLyBUSVRMRSBPVkVSTEFZXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOTApO1xuICAgIHRoaXMudGl0bGVDYXJkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGl0bGVIZWFkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdRVUFOVFVNIEhPVEVMXFxuQ09OQ0lFUkdFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y2Y2Y3OCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMGYwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGl0bGVTdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDaGVjayBlbGVjdHJvbiBndWVzdHMgaW50byBvcmJpdGFsIHN1aXRlcyBiZWZvcmUgZW5lcmd5IG92ZXJsb2FkcyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzQ1ZjJmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGl0bGVSdWxlc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDAsXG4gICAgICAgICdcdTIwMjIgQVVGQkFVOiBGaWxsIGxvd2VzdCBmbG9vcnMgZmlyc3QgKDFzIFx1MjE5MiAycyBcdTIxOTIgMnAgXHUyMTkyIDNzIFx1MjE5MiAzcCBcdTIxOTIgNHMgXHUyMTkyIDNkKVxcblx1MjAyMiBIVU5EXFwnUyBSVUxFOiBIYWxmLWZpbGwgZXZlcnkgYm94IG9uIGEgZmxvb3Igd2l0aCBcdTIxOTEgYmVmb3JlIHBhaXJpbmcgXHUyMTkzXFxuXHUyMDIyIFBBVUxJOiBNYXggMiBvcHBvc2l0ZSBzcGlucyAoXHUyMTkxXHUyMTkzKSBwZXIgc3VpdGUgXHUwMEI3IENsZWFyIHJlZCBTY2llbnRpc3QgYXVkaXRzIScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjdlY2Q1JyxcbiAgICAgICAgICBhbGlnbjogJ2xlZnQnLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5zdGFydEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0YXJ0QnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RBUlQgU0hJRlQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWIwZjA4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBzdGFydEhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDI0MCwgNTYsIDB4ZmZmZmZmLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBzdGFydEhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9lbGV2YXRvcicsIDAuNyk7XG4gICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgfSk7XG4gICAgc3RhcnRIaXQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gdGhpcy5zdGFydEJ0bkNvbnRhaW5lci5zZXRTY2FsZSgxLjA1KSk7XG4gICAgc3RhcnRIaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB0aGlzLnN0YXJ0QnRuQ29udGFpbmVyLnNldFNjYWxlKDEuMCkpO1xuICAgIHRoaXMuc3RhcnRCdG5Db250YWluZXIuYWRkKFt0aGlzLnN0YXJ0QnRuQmcsIHRoaXMuc3RhcnRCdG5UZXh0LCBzdGFydEhpdF0pO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFtcbiAgICAgIHRoaXMudGl0bGVDYXJkQmcsXG4gICAgICB0aGlzLnRpdGxlSGVhZGVyVGV4dCxcbiAgICAgIHRoaXMudGl0bGVTdWJUZXh0LFxuICAgICAgdGhpcy50aXRsZVJ1bGVzVGV4dCxcbiAgICAgIHRoaXMuc3RhcnRCdG5Db250YWluZXIsXG4gICAgXSk7XG5cbiAgICAvLyBHQU1FIE9WRVIgT1ZFUkxBWVxuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDk1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmdhbWVPdmVyQ2FyZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmdhbWVPdmVyVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdIT1RFTCBCTEFDS09VVCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmY0ZDZhJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBzdHJva2U6ICcjMWIwODBkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5nYW1lT3ZlclN0YXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmN2VjZDUnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5yZXRyeUJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnJldHJ5QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucmV0cnlCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQTEFZIEFHQUlOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzFiMGYwOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgcmV0cnlIaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAyMjAsIDUyLCAweGZmZmZmZiwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgcmV0cnlIaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjcpO1xuICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgIH0pO1xuICAgIHJldHJ5SGl0Lm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHRoaXMucmV0cnlCdG5Db250YWluZXIuc2V0U2NhbGUoMS4wNSkpO1xuICAgIHJldHJ5SGl0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4gdGhpcy5yZXRyeUJ0bkNvbnRhaW5lci5zZXRTY2FsZSgxLjApKTtcbiAgICB0aGlzLnJldHJ5QnRuQ29udGFpbmVyLmFkZChbdGhpcy5yZXRyeUJ0bkJnLCB0aGlzLnJldHJ5QnRuVGV4dCwgcmV0cnlIaXRdKTtcblxuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LmFkZChbXG4gICAgICB0aGlzLmdhbWVPdmVyQ2FyZEJnLFxuICAgICAgdGhpcy5nYW1lT3ZlclRpdGxlVGV4dCxcbiAgICAgIHRoaXMuZ2FtZU92ZXJTdGF0c1RleHQsXG4gICAgICB0aGlzLnJldHJ5QnRuQ29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW5Nb2RlID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlT3JiaXRhbENsaWNrKHRoaXMuZm9jdXNTdWJJZHgsIHRoaXMuZm9jdXNCb3hJZHgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAga2Iub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuTW9kZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmhhbmRsZU9yYml0YWxDbGljayh0aGlzLmZvY3VzU3ViSWR4LCB0aGlzLmZvY3VzQm94SWR4KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLU0nLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nKTtcbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVVQJywgKCkgPT4gdGhpcy5tb3ZlS2V5Ym9hcmRGb2N1cygxLCAwKSk7XG4gICAga2Iub24oJ2tleWRvd24tVycsICgpID0+IHRoaXMubW92ZUtleWJvYXJkRm9jdXMoMSwgMCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLURPV04nLCAoKSA9PiB0aGlzLm1vdmVLZXlib2FyZEZvY3VzKC0xLCAwKSk7XG4gICAga2Iub24oJ2tleWRvd24tUycsICgpID0+IHRoaXMubW92ZUtleWJvYXJkRm9jdXMoLTEsIDApKTtcbiAgICBrYi5vbigna2V5ZG93bi1MRUZUJywgKCkgPT4gdGhpcy5tb3ZlS2V5Ym9hcmRGb2N1cygwLCAtMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUEnLCAoKSA9PiB0aGlzLm1vdmVLZXlib2FyZEZvY3VzKDAsIC0xKSk7XG4gICAga2Iub24oJ2tleWRvd24tUklHSFQnLCAoKSA9PiB0aGlzLm1vdmVLZXlib2FyZEZvY3VzKDAsIDEpKTtcbiAgICBrYi5vbigna2V5ZG93bi1EJywgKCkgPT4gdGhpcy5tb3ZlS2V5Ym9hcmRGb2N1cygwLCAxKSk7XG5cbiAgICAvLyBEaXJlY3QgZmxvb3IgaG90a2V5cyAxLi43XG4gICAgY29uc3Qga2V5cyA9IFsnT05FJywgJ1RXTycsICdUSFJFRScsICdGT1VSJywgJ0ZJVkUnLCAnU0lYJywgJ1NFVkVOJ107XG4gICAga2V5cy5mb3JFYWNoKChrLCBpZHgpID0+IHtcbiAgICAgIGtiLm9uKGBrZXlkb3duLSR7a31gLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmtleWJvYXJkRm9jdXNBY3RpdmUgPSB0cnVlO1xuICAgICAgICB0aGlzLmZvY3VzU3ViSWR4ID0gaWR4O1xuICAgICAgICB0aGlzLmZvY3VzQm94SWR4ID0gTWF0aC5taW4odGhpcy5mb2N1c0JveElkeCwgU1VCU0hFTExTW2lkeF0uYm94ZXMgLSAxKTtcbiAgICAgICAgdGhpcy5tb3ZlRWxldmF0b3JUb0Zsb29yKGlkeCk7XG4gICAgICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3ZlS2V5Ym9hcmRGb2N1cyhkRmxvb3I6IG51bWJlciwgZEJveDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5rZXlib2FyZEZvY3VzQWN0aXZlID0gdHJ1ZTtcbiAgICBjb25zdCBuZXh0Rmxvb3IgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmZvY3VzU3ViSWR4ICsgZEZsb29yLCAwLCBTVUJTSEVMTFMubGVuZ3RoIC0gMSk7XG4gICAgY29uc3QgbWF4Qm94ID0gU1VCU0hFTExTW25leHRGbG9vcl0uYm94ZXMgLSAxO1xuICAgIGNvbnN0IG5leHRCb3ggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmZvY3VzQm94SWR4ICsgZEJveCwgMCwgbWF4Qm94KTtcbiAgICBpZiAobmV4dEZsb29yICE9PSB0aGlzLmZvY3VzU3ViSWR4KSB7XG4gICAgICB0aGlzLm1vdmVFbGV2YXRvclRvRmxvb3IobmV4dEZsb29yKTtcbiAgICB9XG4gICAgdGhpcy5mb2N1c1N1YklkeCA9IG5leHRGbG9vcjtcbiAgICB0aGlzLmZvY3VzQm94SWR4ID0gbmV4dEJveDtcbiAgICB0aGlzLnJlZnJlc2hBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0VyA9IE1hdGgubWF4KHdpZHRoLCAzMjApO1xuICAgIHRoaXMubGF5b3V0SCA9IE1hdGgubWF4KGhlaWdodCwgMjgwKTtcbiAgICBjb25zdCBXID0gdGhpcy5sYXlvdXRXO1xuICAgIGNvbnN0IEggPSB0aGlzLmxheW91dEg7XG4gICAgY29uc3QgY29tcGFjdCA9IEggPCA0NjAgfHwgVyA8IDc2MDtcblxuICAgIC8vIDEuIEJhY2tkcm9wIGNvdmVyXG4gICAgY29uc3Qgc2NhbGVYID0gVyAvIDIwNDg7XG4gICAgY29uc3Qgc2NhbGVZID0gSCAvIDEwMjQ7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICB0aGlzLmJhY2tkcm9wLnNldFBvc2l0aW9uKFcgLyAyLCBIIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy5iYWNrZHJvcFNoYWRlLnNldFNpemUoVywgSCk7XG4gICAgdGhpcy5kaW1PdmVybGF5LnNldFNpemUoVywgSCk7XG5cbiAgICAvLyAyLiBUb3AgSFVEIEJhciBnZW9tZXRyeVxuICAgIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gNTIgOiA2NjtcbiAgICBjb25zdCBib3R0b21CYXJIID0gY29tcGFjdCA/IDMwIDogMzg7XG4gICAgY29uc3QgcGFkWCA9IGNvbXBhY3QgPyAxMCA6IDE4O1xuXG4gICAgdGhpcy5odWRUb3BCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkVG9wQmcuZmlsbFN0eWxlKFBBTEVUVEUud2FsbnV0RGFyaywgMC45NCk7XG4gICAgdGhpcy5odWRUb3BCZy5maWxsUmVjdCgwLCAwLCBXLCB0b3BCYXJIKTtcbiAgICB0aGlzLmh1ZFRvcEJnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLmJyYXNzLCAwLjkpO1xuICAgIHRoaXMuaHVkVG9wQmcubGluZUJldHdlZW4oMCwgdG9wQmFySCwgVywgdG9wQmFySCk7XG5cbiAgICAvLyBFbGVtZW50IHBsYXF1ZSBvbiB0b3AtbGVmdFxuICAgIGNvbnN0IGJhZGdlVyA9IGNvbXBhY3QgPyA0MCA6IDQ4O1xuICAgIGNvbnN0IGJhZGdlSCA9IGNvbXBhY3QgPyAzOCA6IDQ4O1xuICAgIGNvbnN0IGJhZGdlWCA9IHBhZFg7XG4gICAgY29uc3QgYmFkZ2VZID0gKHRvcEJhckggLSBiYWRnZUgpIC8gMjtcbiAgICB0aGlzLmVsZW1lbnRCYWRnZUJnLmNsZWFyKCk7XG4gICAgdGhpcy5lbGVtZW50QmFkZ2VCZy5maWxsU3R5bGUoUEFMRVRURS50ZWFsRGVlcCwgMSk7XG4gICAgdGhpcy5lbGVtZW50QmFkZ2VCZy5maWxsUm91bmRlZFJlY3QoYmFkZ2VYLCBiYWRnZVksIGJhZGdlVywgYmFkZ2VILCA2KTtcbiAgICB0aGlzLmVsZW1lbnRCYWRnZUJnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLmJyYXNzQnJpZ2h0LCAxKTtcbiAgICB0aGlzLmVsZW1lbnRCYWRnZUJnLnN0cm9rZVJvdW5kZWRSZWN0KGJhZGdlWCwgYmFkZ2VZLCBiYWRnZVcsIGJhZGdlSCwgNik7XG5cbiAgICB0aGlzLmVsZW1lbnROdW1iZXJUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oYmFkZ2VYICsgNCwgYmFkZ2VZICsgMilcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcbiAgICB0aGlzLmVsZW1lbnRTeW1ib2xUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oYmFkZ2VYICsgYmFkZ2VXIC8gMiwgYmFkZ2VZICsgYmFkZ2VIICogMC41NilcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzIwcHgnIDogJzI0cHgnKTtcblxuICAgIHRoaXMuZWxlbWVudE5hbWVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oYmFkZ2VYICsgYmFkZ2VXICsgMTAsIHRvcEJhckggKiAwLjMwKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgIHRoaXMuZWxlbWVudFByb2dyZXNzVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGJhZGdlWCArIGJhZGdlVyArIDEwLCB0b3BCYXJIICogMC42OClcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcblxuICAgIC8vIENlbnRlciBjb25maWd1cmF0aW9uIHJlYWRvdXRcbiAgICBjb25zdCBjZW50ZXJYID0gVyAqIDAuNDc7XG4gICAgdGhpcy5jb25maWdMYWJlbFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihjZW50ZXJYLCBjb21wYWN0ID8gNSA6IDgpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnKTtcbiAgICB0aGlzLmNvbmZpZ1ZhbHVlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGNlbnRlclgsIGNvbXBhY3QgPyB0b3BCYXJIICogMC42NCA6IHRvcEJhckggKiAwLjYyKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiBXIDwgOTUwID8gJzE0cHgnIDogJzE2cHgnKTtcblxuICAgIC8vIFJpZ2h0IHNpZGU6IE11dGUgYnRuLCBFbmVyZ3kgYmFyLCBTY29yZVxuICAgIGNvbnN0IG11dGVXID0gY29tcGFjdCA/IDQ4IDogNTY7XG4gICAgY29uc3QgbXV0ZUggPSBjb21wYWN0ID8gMzAgOiAzNDtcbiAgICBjb25zdCBtdXRlWCA9IFcgLSBwYWRYIC0gbXV0ZVcgLyAyO1xuICAgIGNvbnN0IG11dGVZID0gdG9wQmFySCAvIDI7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKG11dGVYLCBtdXRlWSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsU3R5bGUoUEFMRVRURS50ZWFsRGVlcCwgMSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1tdXRlVyAvIDIsIC1tdXRlSCAvIDIsIG11dGVXLCBtdXRlSCwgNik7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDEuNSwgUEFMRVRURS5icmFzcywgMC45KTtcbiAgICB0aGlzLm11dGVCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtbXV0ZVcgLyAyLCAtbXV0ZUggLyAyLCBtdXRlVywgbXV0ZUgsIDYpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzExcHgnKTtcblxuICAgIGNvbnN0IGVuZXJneVcgPSBjb21wYWN0ID8gOTYgOiBNYXRoLm1pbigxNDgsIFcgKiAwLjE0KTtcbiAgICBjb25zdCBlbmVyZ3lIID0gY29tcGFjdCA/IDEzIDogMTY7XG4gICAgY29uc3QgZW5lcmd5WCA9IG11dGVYIC0gbXV0ZVcgLyAyIC0gMTIgLSBlbmVyZ3lXO1xuICAgIGNvbnN0IGVuZXJneVkgPSBjb21wYWN0ID8gMjQgOiAzMDtcbiAgICB0aGlzLmVuZXJneUJhclJlY3QgPSB7IHg6IGVuZXJneVgsIHk6IGVuZXJneVksIHc6IGVuZXJneVcsIGg6IGVuZXJneUggfTtcblxuICAgIHRoaXMuZW5lcmd5TGFiZWxUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oZW5lcmd5WCwgY29tcGFjdCA/IDcgOiAxMClcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzlweCcgOiAnMTBweCcpO1xuICAgIHRoaXMuZW5lcmd5UGN0VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGVuZXJneVggKyBlbmVyZ3lXLCBjb21wYWN0ID8gNyA6IDEwKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuXG4gICAgY29uc3Qgc2NvcmVSaWdodFggPSBlbmVyZ3lYIC0gKGNvbXBhY3QgPyAxMiA6IDIwKTtcbiAgICB0aGlzLnNjb3JlTGFiZWxUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oc2NvcmVSaWdodFgsIGNvbXBhY3QgPyA2IDogOSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzlweCcgOiAnMTBweCcpO1xuICAgIHRoaXMuc2NvcmVWYWx1ZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihzY29yZVJpZ2h0WCwgY29tcGFjdCA/IDI5IDogMzQpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNXB4JyA6ICcxOHB4Jyk7XG4gICAgdGhpcy5zdHJlYWtUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oc2NvcmVSaWdodFgsIGNvbXBhY3QgPyA0NCA6IDUzKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMXB4Jyk7XG5cbiAgICAvLyBCb3R0b20gc3RhdHVzIHJpYmJvblxuICAgIHRoaXMuc3RhdHVzUmliYm9uQmcuY2xlYXIoKTtcbiAgICB0aGlzLnN0YXR1c1JpYmJvbkJnLmZpbGxTdHlsZShQQUxFVFRFLndhbG51dERhcmssIDAuOTQpO1xuICAgIHRoaXMuc3RhdHVzUmliYm9uQmcuZmlsbFJlY3QoMCwgSCAtIGJvdHRvbUJhckgsIFcsIGJvdHRvbUJhckgpO1xuICAgIHRoaXMuc3RhdHVzUmliYm9uQmcubGluZVN0eWxlKDIsIFBBTEVUVEUuYnJhc3MsIDAuODUpO1xuICAgIHRoaXMuc3RhdHVzUmliYm9uQmcubGluZUJldHdlZW4oMCwgSCAtIGJvdHRvbUJhckgsIFcsIEggLSBib3R0b21CYXJIKTtcbiAgICB0aGlzLnN0YXR1c1JpYmJvblRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihXIC8gMiwgSCAtIGJvdHRvbUJhckggLyAyKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgLy8gMy4gSG90ZWwgQ3Jvc3MtU2VjdGlvbiBJbnRlcmlvciBMYXlvdXRcbiAgICBjb25zdCBwbGF5VG9wID0gdG9wQmFySCArIChjb21wYWN0ID8gOCA6IDE0KTtcbiAgICBjb25zdCBwbGF5Qm90dG9tID0gSCAtIGJvdHRvbUJhckggLSAoY29tcGFjdCA/IDggOiAxNCk7XG4gICAgY29uc3QgcGxheUggPSBNYXRoLm1heChwbGF5Qm90dG9tIC0gcGxheVRvcCwgMjAwKTtcblxuICAgIGNvbnN0IHNoYWZ0VyA9IGNvbXBhY3QgPyA4NCA6IE1hdGgubWluKDEzOCwgVyAqIDAuMTI1KTtcbiAgICBjb25zdCBsb2JieVcgPSBjb21wYWN0ID8gMTA0IDogTWF0aC5taW4oMTc2LCBXICogMC4xNik7XG4gICAgY29uc3Qgc2hhZnRMZWZ0ID0gcGFkWDtcbiAgICB0aGlzLmVsZXZhdG9yWCA9IHNoYWZ0TGVmdCArIHNoYWZ0VyAvIDI7XG5cbiAgICBjb25zdCBob3RlbExlZnQgPSBzaGFmdExlZnQgKyBzaGFmdFcgKyAoY29tcGFjdCA/IDEwIDogMTgpO1xuICAgIGNvbnN0IGhvdGVsUmlnaHQgPSBXIC0gcGFkWCAtIGxvYmJ5VyAtIChjb21wYWN0ID8gMTAgOiAxOCk7XG4gICAgY29uc3QgaG90ZWxXID0gTWF0aC5tYXgoaG90ZWxSaWdodCAtIGhvdGVsTGVmdCwgMjgwKTtcblxuICAgIC8vIERyYXcgQnJhc3MgRWxldmF0b3IgU2hhZnRcbiAgICB0aGlzLnNoYWZ0R3JhcGhpY3MuY2xlYXIoKTtcbiAgICB0aGlzLnNoYWZ0R3JhcGhpY3MuZmlsbFN0eWxlKDB4MTYwZTA5LCAwLjg2KTtcbiAgICB0aGlzLnNoYWZ0R3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KHNoYWZ0TGVmdCwgcGxheVRvcCwgc2hhZnRXLCBwbGF5SCwgOCk7XG4gICAgdGhpcy5zaGFmdEdyYXBoaWNzLmxpbmVTdHlsZSgzLCBQQUxFVFRFLmJyYXNzLCAwLjkpO1xuICAgIHRoaXMuc2hhZnRHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdChzaGFmdExlZnQsIHBsYXlUb3AsIHNoYWZ0VywgcGxheUgsIDgpO1xuICAgIC8vIFZlcnRpY2FsIGJyYXNzIGVsZXZhdG9yIGNhYmxlc1xuICAgIHRoaXMuc2hhZnRHcmFwaGljcy5saW5lU3R5bGUoMiwgUEFMRVRURS5icmFzc0RhcmssIDAuNzUpO1xuICAgIHRoaXMuc2hhZnRHcmFwaGljcy5saW5lQmV0d2Vlbih0aGlzLmVsZXZhdG9yWCAtIDEwLCBwbGF5VG9wICsgNiwgdGhpcy5lbGV2YXRvclggLSAxMCwgcGxheUJvdHRvbSAtIDYpO1xuICAgIHRoaXMuc2hhZnRHcmFwaGljcy5saW5lQmV0d2Vlbih0aGlzLmVsZXZhdG9yWCArIDEwLCBwbGF5VG9wICsgNiwgdGhpcy5lbGV2YXRvclggKyAxMCwgcGxheUJvdHRvbSAtIDYpO1xuXG4gICAgLy8gRHJhdyA3IEZsb29ycyBzdGFja2VkIGJvdHRvbS10by10b3AgKGluZGV4IDAgPSAxcyBhdCBib3R0b20sIGluZGV4IDYgPSAzZCBhdCB0b3ApXG4gICAgY29uc3QgZmxvb3JDb3VudCA9IFNVQlNIRUxMUy5sZW5ndGg7XG4gICAgY29uc3QgZmxvb3JHYXAgPSBjb21wYWN0ID8gNCA6IDg7XG4gICAgY29uc3QgZmxvb3JIID0gTWF0aC5mbG9vcigocGxheUggLSBmbG9vckdhcCAqIChmbG9vckNvdW50IC0gMSkpIC8gZmxvb3JDb3VudCk7XG4gICAgdGhpcy5mbG9vcllzID0gW107XG5cbiAgICBjb25zdCBsYWJlbFpvbmVXID0gY29tcGFjdCA/IDUyIDogNzY7XG4gICAgY29uc3QgY291bnRab25lVyA9IGNvbXBhY3QgPyAzOCA6IDU0O1xuICAgIGNvbnN0IGJveGVzQXJlYVggPSBsYWJlbFpvbmVXICsgKGNvbXBhY3QgPyA4IDogMTYpO1xuICAgIGNvbnN0IGJveGVzQXJlYVcgPSBob3RlbFcgLSBib3hlc0FyZWFYIC0gY291bnRab25lVyAtIChjb21wYWN0ID8gOCA6IDE0KTtcbiAgICBjb25zdCBtYXhDb2xzID0gNTsgLy8gM2QgaGFzIDUgYm94ZXNcbiAgICBjb25zdCBib3hHYXAgPSBjb21wYWN0ID8gNiA6IDEyO1xuICAgIGNvbnN0IG1heEJveFcgPSBNYXRoLmZsb29yKChib3hlc0FyZWFXIC0gYm94R2FwICogKG1heENvbHMgLSAxKSkgLyBtYXhDb2xzKTtcbiAgICBjb25zdCBib3hXID0gUGhhc2VyLk1hdGguQ2xhbXAobWF4Qm94VywgNDQsIGNvbXBhY3QgPyA2OCA6IDk2KTtcbiAgICBjb25zdCBib3hIID0gUGhhc2VyLk1hdGguQ2xhbXAoZmxvb3JIIC0gKGNvbXBhY3QgPyA4IDogMTIpLCAzNCwgNjIpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBmbG9vckNvdW50OyBpKyspIHtcbiAgICAgIC8vIEJvdHRvbS10by10b3Agc3RhY2tpbmc6IGk9MCBhdCBib3R0b20sIGk9NiBhdCB0b3BcbiAgICAgIGNvbnN0IHJvd0Zyb21Ub3AgPSBmbG9vckNvdW50IC0gMSAtIGk7XG4gICAgICBjb25zdCBmeSA9IHBsYXlUb3AgKyByb3dGcm9tVG9wICogKGZsb29ySCArIGZsb29yR2FwKSArIGZsb29ySCAvIDI7XG4gICAgICB0aGlzLmZsb29yWXNbaV0gPSBmeTtcblxuICAgICAgY29uc3QgZnYgPSB0aGlzLmZsb29yVmlzdWFsc1tpXTtcbiAgICAgIGZ2LnkgPSBmeTtcbiAgICAgIGZ2LndpZHRoID0gaG90ZWxXO1xuICAgICAgZnYuaGVpZ2h0ID0gZmxvb3JIO1xuICAgICAgZnYuY29udGFpbmVyLnNldFBvc2l0aW9uKGhvdGVsTGVmdCwgZnkpO1xuXG4gICAgICBmdi5sYWJlbFRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKGxhYmVsWm9uZVcgLyAyLCAtMylcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTdweCcgOiAnMjJweCcpO1xuICAgICAgZnYuc3ViTGFiZWxUZXh0XG4gICAgICAgIC5zZXRQb3NpdGlvbihsYWJlbFpvbmVXIC8gMiwgZmxvb3JIICogMC4yOClcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMHB4Jyk7XG4gICAgICBmdi5jb3VudFRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKGhvdGVsVyAtIChjb21wYWN0ID8gOCA6IDE0KSwgMClcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgICBjb25zdCBudW1Cb3hlcyA9IGZ2LmJveGVzLmxlbmd0aDtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGJveGVzQXJlYVggKyBib3hXIC8gMjtcblxuICAgICAgZm9yIChsZXQgYiA9IDA7IGIgPCBudW1Cb3hlczsgYisrKSB7XG4gICAgICAgIGNvbnN0IGJ2ID0gZnYuYm94ZXNbYl07XG4gICAgICAgIGNvbnN0IGJ4ID0gc3RhcnRYICsgYiAqIChib3hXICsgYm94R2FwKTtcbiAgICAgICAgYnYuYm94VyA9IGJveFc7XG4gICAgICAgIGJ2LmJveEggPSBib3hIO1xuICAgICAgICBidi53b3JsZFggPSBob3RlbExlZnQgKyBieDtcbiAgICAgICAgYnYud29ybGRZID0gZnk7XG4gICAgICAgIGJ2LmNvbnRhaW5lci5zZXRQb3NpdGlvbihieCwgMCk7XG4gICAgICAgIGJ2LmhpdFpvbmUuc2V0U2l6ZShNYXRoLm1heChib3hXLCA0NCksIE1hdGgubWF4KGJveEgsIDQ0KSk7XG5cbiAgICAgICAgLy8gU2NhbGUgZ2hvc3QgZWxlY3Ryb24gc2lsaG91ZXR0ZSBuaWNlbHkgaW5zaWRlIG9yYml0YWwgYm94XG4gICAgICAgIGNvbnN0IGdob3N0U2NhbGUgPSAoYm94SCAqIDAuODYpIC8gMjU2O1xuICAgICAgICBidi5ndWVzdEdob3N0LnNldFNjYWxlKGdob3N0U2NhbGUpO1xuXG4gICAgICAgIGNvbnN0IGFycm93U2l6ZSA9IGNvbXBhY3QgPyAnMjBweCcgOiAnMjZweCc7XG4gICAgICAgIGNvbnN0IGFycm93T2Zmc2V0ID0gTWF0aC5tYXgoOSwgYm94VyAqIDAuMTcpO1xuICAgICAgICBidi51cEFycm93LnNldFBvc2l0aW9uKC1hcnJvd09mZnNldCwgMCkuc2V0Rm9udFNpemUoYXJyb3dTaXplKTtcbiAgICAgICAgYnYuZG93bkFycm93LnNldFBvc2l0aW9uKGFycm93T2Zmc2V0LCAwKS5zZXRGb250U2l6ZShhcnJvd1NpemUpO1xuXG4gICAgICAgIC8vIFdhcm5pbmcgdGFnIGJhZGdlIHNpdHMgb24gdG9wLXJpZ2h0IGNvcm5lciBvZiB0aGUgYm94IGluIHdvcmxkIHNwYWNlXG4gICAgICAgIGJ2Lndhcm5pbmdCYWRnZS5zZXRQb3NpdGlvbihidi53b3JsZFgsIGJ2LndvcmxkWSAtIGJveEggKiAwLjM2KTtcbiAgICAgICAgYnYud2FybmluZ0JnLmNsZWFyKCk7XG4gICAgICAgIGJ2Lndhcm5pbmdCZy5maWxsU3R5bGUoUEFMRVRURS5uZW9uUmVkLCAwLjk2KTtcbiAgICAgICAgYnYud2FybmluZ0JnLmZpbGxSb3VuZGVkUmVjdCgtMjgsIC0xMCwgNTYsIDIwLCA0KTtcbiAgICAgICAgYnYud2FybmluZ0JnLmxpbmVTdHlsZSgxLjUsIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgICAgYnYud2FybmluZ0JnLnN0cm9rZVJvdW5kZWRSZWN0KC0yOCwgLTEwLCA1NiwgMjAsIDQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEVsZXZhdG9yICYgQ29uY2llcmdlIHNpemluZ1xuICAgIGNvbnN0IGVsZXZTY2FsZSA9IE1hdGgubWluKChzaGFmdFcgKiAxLjA0KSAvIDI1NiwgKGZsb29ySCAqIDEuOSkgLyA1MTIpO1xuICAgIGNvbnN0IGNsYW1wZWRFbGV2U2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChlbGV2U2NhbGUsIDAuMjAsIDAuNDQpO1xuICAgIHRoaXMuZWxldmF0b3JTcHJpdGUuc2V0U2NhbGUoY2xhbXBlZEVsZXZTY2FsZSk7XG4gICAgdGhpcy5jb25jaWVyZ2VTcHJpdGUuc2V0U2NhbGUoY2xhbXBlZEVsZXZTY2FsZSAqIDAuOTApLnNldFBvc2l0aW9uKHNoYWZ0VyAqIDAuMjAsIDIpO1xuICAgIHRoaXMua2V5R2xvdy5zZXRQb3NpdGlvbihzaGFmdFcgKiAwLjM1LCAtZmxvb3JIICogMC40Mikuc2V0UmFkaXVzKGNvbXBhY3QgPyAxMCA6IDE1KTtcbiAgICB0aGlzLmVsZXZhdG9yQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuZWxldmF0b3JYLCB0aGlzLmZsb29yWXNbdGhpcy5hY3RpdmVGbG9vckluZGV4XSArIGZsb29ySCAqIDAuNDQpO1xuXG4gICAgLy8gNC4gUmlnaHQgTG9iYnkgUGFuZWwgJiBJbnNwZWN0b3IgU3RhZ2VcbiAgICBjb25zdCBsb2JieUxlZnQgPSBXIC0gcGFkWCAtIGxvYmJ5VztcbiAgICB0aGlzLmxvYmJ5UGFuZWwuY2xlYXIoKTtcbiAgICB0aGlzLmxvYmJ5UGFuZWwuZmlsbFN0eWxlKFBBTEVUVEUud2FsbnV0RGFyaywgMC44OCk7XG4gICAgdGhpcy5sb2JieVBhbmVsLmZpbGxSb3VuZGVkUmVjdChsb2JieUxlZnQsIHBsYXlUb3AsIGxvYmJ5VywgcGxheUgsIDEwKTtcbiAgICB0aGlzLmxvYmJ5UGFuZWwubGluZVN0eWxlKDIsIFBBTEVUVEUuYnJhc3MsIDAuODUpO1xuICAgIHRoaXMubG9iYnlQYW5lbC5zdHJva2VSb3VuZGVkUmVjdChsb2JieUxlZnQsIHBsYXlUb3AsIGxvYmJ5VywgcGxheUgsIDEwKTtcblxuICAgIGNvbnN0IGxvYmJ5Q2VudGVyWCA9IGxvYmJ5TGVmdCArIGxvYmJ5VyAvIDI7XG4gICAgdGhpcy5sb2JieVRpdGxlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGxvYmJ5Q2VudGVyWCwgcGxheVRvcCArIChjb21wYWN0ID8gOCA6IDE0KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKTtcbiAgICB0aGlzLmxvYmJ5Q291bnRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24obG9iYnlDZW50ZXJYLCBwbGF5VG9wICsgKGNvbXBhY3QgPyAyMiA6IDM0KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnKTtcblxuICAgIGNvbnN0IGd1ZXN0U2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgobG9iYnlXICogMC40MikgLyAxMjgsIDAuMjIsIDAuNDUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5sb2JieUd1ZXN0U3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZ3ggPSBsb2JieUNlbnRlclggKyAoaSAlIDIgPT09IDAgPyAtMTAgOiAxMCk7XG4gICAgICBjb25zdCBneSA9IHBsYXlCb3R0b20gLSAxNiAtIGkgKiAoY29tcGFjdCA/IDM4IDogNjQpO1xuICAgICAgdGhpcy5sb2JieUd1ZXN0U3ByaXRlc1tpXS5zZXRQb3NpdGlvbihneCwgZ3kpLnNldFNjYWxlKGd1ZXN0U2NhbGUpO1xuICAgIH1cblxuICAgIGNvbnN0IGluc3BlY3RvclNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoKGxvYmJ5VyAqIDAuNzgpIC8gMjU2LCAwLjI2LCAwLjU0KTtcbiAgICB0aGlzLnNjaWVudGlzdFNwcml0ZS5zZXRTY2FsZShpbnNwZWN0b3JTY2FsZSkuc2V0UG9zaXRpb24obG9iYnlDZW50ZXJYLCBwbGF5VG9wICsgcGxheUggKiAwLjUyKTtcbiAgICB0aGlzLnZpcFNwcml0ZS5zZXRTY2FsZShpbnNwZWN0b3JTY2FsZSkuc2V0UG9zaXRpb24obG9iYnlDZW50ZXJYLCBwbGF5VG9wICsgcGxheUggKiAwLjU0KTtcblxuICAgIC8vIDUuIENlbnRlciBCYW5uZXJcbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lci5zZXRQb3NpdGlvbihXIC8gMiwgdG9wQmFySCArIHBsYXlIICogMC4yMik7XG5cbiAgICAvLyA2LiBUaXRsZSBPdmVybGF5IGxheW91dFxuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFBvc2l0aW9uKFcgLyAyLCBIIC8gMik7XG4gICAgY29uc3QgdGl0bGVXID0gTWF0aC5taW4oVyAtIDM2LCBjb21wYWN0ID8gNTIwIDogNjIwKTtcbiAgICBjb25zdCB0aXRsZUggPSBNYXRoLm1pbihIIC0gMzYsIGNvbXBhY3QgPyAyOTAgOiAzNzApO1xuICAgIHRoaXMudGl0bGVDYXJkQmcuY2xlYXIoKTtcbiAgICB0aGlzLnRpdGxlQ2FyZEJnLmZpbGxTdHlsZSgweDBhMWMxZiwgMC45NCk7XG4gICAgdGhpcy50aXRsZUNhcmRCZy5maWxsUm91bmRlZFJlY3QoLXRpdGxlVyAvIDIsIC10aXRsZUggLyAyLCB0aXRsZVcsIHRpdGxlSCwgMTQpO1xuICAgIHRoaXMudGl0bGVDYXJkQmcubGluZVN0eWxlKDMsIFBBTEVUVEUuYnJhc3NCcmlnaHQsIDEpO1xuICAgIHRoaXMudGl0bGVDYXJkQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXRpdGxlVyAvIDIsIC10aXRsZUggLyAyLCB0aXRsZVcsIHRpdGxlSCwgMTQpO1xuICAgIHRoaXMudGl0bGVDYXJkQmcubGluZVN0eWxlKDEsIFBBTEVUVEUuYnJhc3MsIDAuNSk7XG4gICAgdGhpcy50aXRsZUNhcmRCZy5zdHJva2VSb3VuZGVkUmVjdCgtdGl0bGVXIC8gMiArIDgsIC10aXRsZUggLyAyICsgOCwgdGl0bGVXIC0gMTYsIHRpdGxlSCAtIDE2LCAxMCk7XG5cbiAgICB0aGlzLnRpdGxlSGVhZGVyVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKDAsIC10aXRsZUggKiAwLjI3KVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjhweCcgOiAnNDBweCcpO1xuICAgIHRoaXMudGl0bGVTdWJUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oMCwgLXRpdGxlSCAqIDAuMDQpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKHRpdGxlVyAtIDQ0KTtcbiAgICB0aGlzLnRpdGxlUnVsZXNUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oMCwgdGl0bGVIICogMC4xNClcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgodGl0bGVXIC0gNDQpO1xuXG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAyMDAgOiAyNDA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NCA6IDU0O1xuICAgIHRoaXMuc3RhcnRCdG5Db250YWluZXIuc2V0UG9zaXRpb24oMCwgdGl0bGVIICogMC4zNik7XG4gICAgdGhpcy5zdGFydEJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLmZpbGxTdHlsZShQQUxFVFRFLmJyYXNzQnJpZ2h0LCAxKTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxMCk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLmNyZWFtLCAwLjkpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuICAgIHRoaXMuc3RhcnRCdG5UZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTlweCcgOiAnMjNweCcpO1xuXG4gICAgLy8gNy4gR2FtZSBPdmVyIE92ZXJsYXkgbGF5b3V0XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkuc2V0UG9zaXRpb24oVyAvIDIsIEggLyAyKTtcbiAgICBjb25zdCBnb1cgPSBNYXRoLm1pbihXIC0gMzYsIGNvbXBhY3QgPyA0NDAgOiA1MDApO1xuICAgIGNvbnN0IGdvSCA9IE1hdGgubWluKEggLSAzNiwgY29tcGFjdCA/IDI1MCA6IDMwMCk7XG4gICAgdGhpcy5nYW1lT3ZlckNhcmRCZy5jbGVhcigpO1xuICAgIHRoaXMuZ2FtZU92ZXJDYXJkQmcuZmlsbFN0eWxlKDB4MTYwYTBkLCAwLjk1KTtcbiAgICB0aGlzLmdhbWVPdmVyQ2FyZEJnLmZpbGxSb3VuZGVkUmVjdCgtZ29XIC8gMiwgLWdvSCAvIDIsIGdvVywgZ29ILCAxNCk7XG4gICAgdGhpcy5nYW1lT3ZlckNhcmRCZy5saW5lU3R5bGUoMywgUEFMRVRURS5uZW9uUmVkLCAwLjk1KTtcbiAgICB0aGlzLmdhbWVPdmVyQ2FyZEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1nb1cgLyAyLCAtZ29IIC8gMiwgZ29XLCBnb0gsIDE0KTtcblxuICAgIHRoaXMuZ2FtZU92ZXJUaXRsZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbigwLCAtZ29IICogMC4zMClcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzI4cHgnIDogJzM4cHgnKTtcbiAgICB0aGlzLmdhbWVPdmVyU3RhdHNUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oMCwgLWdvSCAqIDAuMDIpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG5cbiAgICB0aGlzLnJldHJ5QnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKDAsIGdvSCAqIDAuMzIpO1xuICAgIHRoaXMucmV0cnlCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMucmV0cnlCdG5CZy5maWxsU3R5bGUoUEFMRVRURS5icmFzc0JyaWdodCwgMSk7XG4gICAgdGhpcy5yZXRyeUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtMTEwLCAtMjUsIDIyMCwgNTAsIDEwKTtcbiAgICB0aGlzLnJldHJ5QnRuQmcubGluZVN0eWxlKDIsIFBBTEVUVEUuY3JlYW0sIDAuOSk7XG4gICAgdGhpcy5yZXRyeUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMTAsIC0yNSwgMjIwLCA1MCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTY3JlZW5Nb2RlKG1vZGU6IFNjcmVlbk1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSBtb2RlO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUobW9kZSA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkuc2V0VmlzaWJsZShtb2RlID09PSAnZ2FtZW92ZXInKTtcbiAgICBpZiAobW9kZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kaW1PdmVybGF5LnNldEFscGhhKDAuMzIpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5kaW1PdmVybGF5LnNldEFscGhhKDAuNzYpO1xuICAgICAgY29uc3Qgc2hpZnQgPSBnZXRTaGlmdEZvckluZGV4KHRoaXMuc2hpZnRJbmRleCk7XG4gICAgICB0aGlzLmdhbWVPdmVyU3RhdHNUZXh0LnNldFRleHQoXG4gICAgICAgIGBGSU5BTCBTQ09SRTogJHt0aGlzLnNjb3JlfVxcbkJFU1QgU0NPUkU6ICR7dGhpcy5iZXN0U2NvcmV9XFxuUkVBQ0hFRDogU2hpZnQgJHt0aGlzLnNoaWZ0SW5kZXggKyAxfSAoJHtzaGlmdC5uYW1lfSlgXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRpbU92ZXJsYXkuc2V0QWxwaGEodGhpcy53YXJuaW5nVGFnLmFjdGl2ZSA/IDAuNDggOiAwKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5zaGlmdEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5lbmVyZ3kgPSAxMDtcbiAgICB0aGlzLnZpcEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc2hpZnRUcmFuc2l0aW9uVGltZXIgPSAwO1xuICAgIHRoaXMuY2xlYXJXYXJuaW5nVGFnKGZhbHNlKTtcbiAgICB0aGlzLmJlZ2luU2hpZnQoMCk7XG4gICAgdGhpcy5zZXRTY3JlZW5Nb2RlKCdwbGF5aW5nJyk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luU2hpZnQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2hpZnRJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuaG90ZWwgPSBjcmVhdGVFbXB0eUhvdGVsKCk7XG4gICAgdGhpcy52aW9sYXRpb25zVGhpc1NoaWZ0ID0gMDtcbiAgICB0aGlzLnZpcEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudmlwU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmJhbm5lckNvbnRhaW5lcik7XG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5jbGVhcldhcm5pbmdUYWcoZmFsc2UpO1xuICAgIHRoaXMuc2NpZW50aXN0Q29vbGRvd24gPSBpbmRleCA9PT0gMCA/IDk5OSA6IE1hdGgubWF4KDYuNSwgMTEuNSAtIGluZGV4ICogMC40NSk7XG4gICAgdGhpcy5hY3RpdmVGbG9vckluZGV4ID0gMDtcbiAgICB0aGlzLmZvY3VzU3ViSWR4ID0gMDtcbiAgICB0aGlzLmZvY3VzQm94SWR4ID0gMDtcbiAgICB0aGlzLm1vdmVFbGV2YXRvclRvRmxvb3IoMCwgZmFsc2UpO1xuXG4gICAgY29uc3Qgc2hpZnQgPSBnZXRTaGlmdEZvckluZGV4KHRoaXMuc2hpZnRJbmRleCk7XG4gICAgdGhpcy5zZXRTdGF0dXNNZXNzYWdlKFxuICAgICAgYFNISUZUICR7dGhpcy5zaGlmdEluZGV4ICsgMX06ICR7c2hpZnQubmFtZX0gKCR7c2hpZnQuc3ltYm9sfSwgWj0ke3NoaWZ0LmF0b21pY051bWJlcn0pIFx1MjAxNCAke3NoaWZ0LmhpbnR9YCxcbiAgICAgICcjZjdlY2Q1J1xuICAgICk7XG4gICAgdGhpcy5yZWZyZXNoQWxsVmlzdWFscygpO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZU9yYml0YWxDbGljayhzdWJJZHg6IG51bWJlciwgYm94SWR4OiBudW1iZXIpOiBQbGFjZW1lbnRSZXN1bHQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNoaWZ0VHJhbnNpdGlvblRpbWVyID4gMCkge1xuICAgICAgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCB2aW9sYXRpb246ICdDT01QTEVURScsIG1lc3NhZ2U6ICdXYWl0IGZvciBuZXh0IHNoaWZ0Li4uJyB9O1xuICAgIH1cblxuICAgIGNvbnN0IHNoaWZ0ID0gZ2V0U2hpZnRGb3JJbmRleCh0aGlzLnNoaWZ0SW5kZXgpO1xuICAgIHRoaXMubW92ZUVsZXZhdG9yVG9GbG9vcihzdWJJZHgsIHRydWUpO1xuXG4gICAgLy8gU3BlY2lhbCBjYXNlOiBpZiBjbGlja2luZyBhIGJveCB0aGF0IGhhcyBhbiBhY3RpdmUgTGVhZCBTY2llbnRpc3QgV2FybmluZyBUYWcgQU5EIGlzIGFscmVhZHkgZnVsbCxcbiAgICAvLyB0YXBwaW5nIGl0IHZlcmlmaWVzIGNvbXBsaWFuY2UgYW5kIGNsZWFycyB0aGUgd2FybmluZyB0YWchXG4gICAgY29uc3QgaXNUYWdnZWRCb3ggPVxuICAgICAgdGhpcy53YXJuaW5nVGFnLmFjdGl2ZSAmJlxuICAgICAgdGhpcy53YXJuaW5nVGFnLnN1YnNoZWxsSW5kZXggPT09IHN1YklkeCAmJlxuICAgICAgdGhpcy53YXJuaW5nVGFnLmJveEluZGV4ID09PSBib3hJZHg7XG5cbiAgICBpZiAoaXNUYWdnZWRCb3ggJiYgdGhpcy5ob3RlbFtzdWJJZHhdW2JveElkeF0udXAgJiYgdGhpcy5ob3RlbFtzdWJJZHhdW2JveElkeF0uZG93bikge1xuICAgICAgdGhpcy5jbGVhcldhcm5pbmdUYWcodHJ1ZSk7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSA4KTtcbiAgICAgIHRoaXMuc2V0U3RhdHVzTWVzc2FnZSgnQVVESVQgUEFTU0VEISBMaWdodHMgcmVzdG9yZWQhICsxNTAgcHRzJywgJyMzNWY1YTYnKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHRoaXMuZmxvb3JWaXN1YWxzW3N1YklkeF0uYm94ZXNbYm94SWR4XS53b3JsZFgsXG4gICAgICAgIHRoaXMuZmxvb3JWaXN1YWxzW3N1YklkeF0uYm94ZXNbYm94SWR4XS53b3JsZFkgLSAxNCxcbiAgICAgICAgJ0FVRElUIE9LICsxNTAnLFxuICAgICAgICAnIzM1ZjVhNidcbiAgICAgICk7XG4gICAgICB0aGlzLnJlZnJlc2hBbGxWaXN1YWxzKCk7XG4gICAgICByZXR1cm4geyB2YWxpZDogdHJ1ZSwgbWVzc2FnZTogJ0F1ZGl0IHBhc3NlZCEnIH07XG4gICAgfVxuXG4gICAgY29uc3QgcmVzdWx0ID0gdmFsaWRhdGVQbGFjZW1lbnQodGhpcy5ob3RlbCwgc3ViSWR4LCBib3hJZHgsIHNoaWZ0LmF0b21pY051bWJlcik7XG5cbiAgICBpZiAoIXJlc3VsdC52YWxpZCkge1xuICAgICAgdGhpcy5vblF1YW50dW1WaW9sYXRpb24oc3ViSWR4LCBib3hJZHgsIHJlc3VsdCk7XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH1cblxuICAgIC8vIFZhbGlkIGVsZWN0cm9uIGNoZWNrLWluIVxuICAgIGNvbnN0IGJveFN0YXRlID0gdGhpcy5ob3RlbFtzdWJJZHhdW2JveElkeF07XG4gICAgaWYgKHJlc3VsdC5zcGluID09PSAndXAnKSB7XG4gICAgICBib3hTdGF0ZS51cCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jaGVja2luJywgMC42NSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJveFN0YXRlLmRvd24gPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfcGFpcicsIDAuNyk7XG4gICAgfVxuXG4gICAgLy8gQ2xlYXIgd2FybmluZyB0YWcgaWYgdGhpcyB3YXMgdGhlIHRhZ2dlZCBib3hcbiAgICBsZXQgYXVkaXRCb251cyA9IDA7XG4gICAgaWYgKGlzVGFnZ2VkQm94KSB7XG4gICAgICB0aGlzLmNsZWFyV2FybmluZ1RhZyh0cnVlKTtcbiAgICAgIGF1ZGl0Qm9udXMgPSAxNTA7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gOCk7XG4gICAgfVxuXG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICBjb25zdCBtdWx0aXBsaWVyID0gTWF0aC5taW4oNCwgMSArIE1hdGguZmxvb3IodGhpcy5zdHJlYWsgLyA1KSk7XG4gICAgY29uc3QgYmFzZVB0cyA9IHJlc3VsdC5zcGluID09PSAnZG93bicgPyA2MCA6IDUwO1xuICAgIGNvbnN0IGdhaW5lZCA9IGJhc2VQdHMgKiBtdWx0aXBsaWVyICsgYXVkaXRCb251cztcbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZDtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSAzLjYpO1xuXG4gICAgLy8gU3VidGxlIGhhcHRpYyBmZWVkYmFjayBvbiBzdXBwb3J0ZWQgcGhvbmVzXG4gICAgdHJ5IHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTIpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlXG4gICAgfVxuXG4gICAgY29uc3QgYnYgPSB0aGlzLmZsb29yVmlzdWFsc1tzdWJJZHhdLmJveGVzW2JveElkeF07XG4gICAgdGhpcy5hbmltYXRlR3Vlc3RDaGVja0luKGJ2LCByZXN1bHQuc3BpbiA9PT0gJ2Rvd24nKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgYnYud29ybGRYLFxuICAgICAgYnYud29ybGRZIC0gMTIsXG4gICAgICBhdWRpdEJvbnVzID4gMCA/IGArJHtnYWluZWR9IEFVRElUIWAgOiBgKyR7Z2FpbmVkfWAsXG4gICAgICByZXN1bHQuc3BpbiA9PT0gJ2Rvd24nID8gJyNmZmJmNDcnIDogJyM0NWYyZmYnXG4gICAgKTtcblxuICAgIC8vIENoZWNrIGlmIGZsb29yIGp1c3QgZmlsbGVkIGNvbXBsZXRlbHlcbiAgICBpZiAoaXNTdWJzaGVsbEZ1bGwodGhpcy5ob3RlbCwgc3ViSWR4KSkge1xuICAgICAgdGhpcy5wdWxzZU5lb25GbG9vck1hdChzdWJJZHgpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHNoaWZ0IGlzIGNvbXBsZXRlIVxuICAgIGNvbnN0IHRvdGFsUGxhY2VkID0gY291bnRUb3RhbEVsZWN0cm9ucyh0aGlzLmhvdGVsKTtcbiAgICBpZiAodG90YWxQbGFjZWQgPj0gc2hpZnQuYXRvbWljTnVtYmVyKSB7XG4gICAgICB0aGlzLm9uU2hpZnRDb21wbGV0ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBuZXh0U3ViID0gZ2V0TG93ZXN0VW5maWxsZWRTdWJzaGVsbEluZGV4KHRoaXMuaG90ZWwpO1xuICAgICAgdGhpcy5zZXRTdGF0dXNNZXNzYWdlKFxuICAgICAgICBhdWRpdEJvbnVzID4gMFxuICAgICAgICAgID8gYEFVRElUIENMRUFSRUQhIExpZ2h0cyByZXN0b3JlZCEgTmV4dCByb29tOiAke1NVQlNIRUxMU1tuZXh0U3ViXS5pZH1gXG4gICAgICAgICAgOiBgJHtyZXN1bHQubWVzc2FnZX0gKCR7dG90YWxQbGFjZWR9LyR7c2hpZnQuYXRvbWljTnVtYmVyfSBlXHUyMDdCKWAsXG4gICAgICAgIGF1ZGl0Qm9udXMgPiAwID8gJyMzNWY1YTYnIDogJyNmN2VjZDUnXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHJpdmF0ZSBvblF1YW50dW1WaW9sYXRpb24oc3ViSWR4OiBudW1iZXIsIGJveElkeDogbnVtYmVyLCByZXN1bHQ6IFBsYWNlbWVudFJlc3VsdCk6IHZvaWQge1xuICAgIHRoaXMudmlvbGF0aW9uc1RoaXNTaGlmdCArPSAxO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICBjb25zdCBzcGlrZSA9IHJlc3VsdC52aW9sYXRpb24gPT09ICdQQVVMSScgPyAxMiA6IDE2O1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmVuZXJneSArIHNwaWtlKTtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3Zpb2xhdGlvbicsIDAuNzgpO1xuICAgIHRyeSB7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyNSwgMjAsIDI1XSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmVcbiAgICB9XG5cbiAgICBjb25zdCBidiA9IHRoaXMuZmxvb3JWaXN1YWxzW3N1YklkeF0uYm94ZXNbYm94SWR4XTtcblxuICAgIC8vIE5vaXN5IGJvdW5jZS1iYWNrIGVsZWN0cm9uIGFuaW1hdGlvblxuICAgIGNvbnN0IGJvdW5jZUd1ZXN0ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShidi53b3JsZFgsIGJ2LndvcmxkWSwgJ2VsZWN0cm9uX2d1ZXN0JylcbiAgICAgIC5zZXRTY2FsZSgwLjI0KVxuICAgICAgLnNldFRpbnQoUEFMRVRURS5uZW9uUmVkKVxuICAgICAgLnNldERlcHRoKDU1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBib3VuY2VHdWVzdCxcbiAgICAgIHg6IGJ2LndvcmxkWCArIDY4LFxuICAgICAgeTogYnYud29ybGRZIC0gMzYsXG4gICAgICBhbmdsZTogMjIwLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBzY2FsZTogMC4xNCxcbiAgICAgIGR1cmF0aW9uOiA0NjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJvdW5jZUd1ZXN0LmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIC8vIFNoYWtlIHRoZSBib3hcbiAgICBjb25zdCBvcmlnWCA9IGJ2LmNvbnRhaW5lci54O1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBidi5jb250YWluZXIsXG4gICAgICB4OiBvcmlnWCArIDksXG4gICAgICBkdXJhdGlvbjogNTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAzLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gYnYuY29udGFpbmVyLnNldFgob3JpZ1gpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwNik7XG5cbiAgICBjb25zdCBzaG9ydExhYmVsID1cbiAgICAgIHJlc3VsdC52aW9sYXRpb24gPT09ICdBVUZCQVUnXG4gICAgICAgID8gJ0FVRkJBVSBWSU9MQVRJT04hJ1xuICAgICAgICA6IHJlc3VsdC52aW9sYXRpb24gPT09ICdIVU5EJ1xuICAgICAgICAgID8gJ0hVTkRcXCdTIFJVTEUhJ1xuICAgICAgICAgIDogJ1BBVUxJIEVYQ0xVU0lPTiEnO1xuXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChidi53b3JsZFgsIGJ2LndvcmxkWSAtIDE2LCBzaG9ydExhYmVsLCAnI2ZmNGQ2YScpO1xuICAgIHRoaXMuc2V0U3RhdHVzTWVzc2FnZShyZXN1bHQubWVzc2FnZSwgJyNmZjZiN2EnKTtcblxuICAgIC8vIEJyaWVmbHkgaGlnaGxpZ2h0IHRoZSBleHBlY3RlZCBsb3dlciBmbG9vciBpbiBnb2xkIHNvIHRoZSBwbGF5ZXIgbGVhcm5zIHdoeSFcbiAgICBpZiAodHlwZW9mIHJlc3VsdC5leHBlY3RlZFN1YnNoZWxsSW5kZXggPT09ICdudW1iZXInKSB7XG4gICAgICB0aGlzLnB1bHNlTmVvbkZsb29yTWF0KHJlc3VsdC5leHBlY3RlZFN1YnNoZWxsSW5kZXgsIFBBTEVUVEUuYW1iZXJHbG93KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5lbmVyZ3kgPj0gMTAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlZnJlc2hBbGxWaXN1YWxzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblNoaWZ0Q29tcGxldGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2hpZnQgPSBnZXRTaGlmdEZvckluZGV4KHRoaXMuc2hpZnRJbmRleCk7XG4gICAgY29uc3QgZmxhd2xlc3MgPSB0aGlzLnZpb2xhdGlvbnNUaGlzU2hpZnQgPT09IDA7XG4gICAgdGhpcy5jbGVhcldhcm5pbmdUYWcoZmFsc2UpO1xuXG4gICAgaWYgKGZsYXdsZXNzKSB7XG4gICAgICB0aGlzLnZpcEFjdGl2ZSA9IHRydWU7XG4gICAgICBjb25zdCBib251cyA9IHNoaWZ0LmlzTm9ibGVHYXMgPyAxMDAwIDogNTAwO1xuICAgICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSAyNik7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF92aXAnLCAwLjgpO1xuXG4gICAgICAvLyBTaG93IFZJUCBOb2JsZSBHYXMgSW5zcGVjdG9yIG9uIHRoZSByaWdodCBzdGFnZSFcbiAgICAgIHRoaXMudmlwU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMCkuc2V0U2NhbGUodGhpcy52aXBTcHJpdGUuc2NhbGVYICogMC44NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnZpcFNwcml0ZSxcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIHNjYWxlWDogdGhpcy52aXBTcHJpdGUuc2NhbGVYIC8gMC44NSxcbiAgICAgICAgc2NhbGVZOiB0aGlzLnZpcFNwcml0ZS5zY2FsZVkgLyAwLjg1LFxuICAgICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCB0aXRsZSA9IHNoaWZ0LmlzTm9ibGVHYXNcbiAgICAgICAgPyBgXHUyNjA1IE5PQkxFIEdBUyBWSVAhICR7c2hpZnQubmFtZS50b1VwcGVyQ2FzZSgpfSArJHtib251c30gXHUyNjA1YFxuICAgICAgICA6IGBcdTI2MDUgRkxBV0xFU1MgRkxPT1IhIFZJUCBCT05VUyArJHtib251c30gXHUyNjA1YDtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcih0aXRsZSwgUEFMRVRURS5uZW9uTWludCk7XG4gICAgICB0aGlzLnNldFN0YXR1c01lc3NhZ2UoXG4gICAgICAgIGAke3NoaWZ0Lm5hbWV9ICgke2Zvcm1hdENvbmZpZ3VyYXRpb24odGhpcy5ob3RlbCl9KSBjb21wbGV0ZSEgVklQIE5lb24gSW5zcGVjdGlvbiFgLFxuICAgICAgICAnIzM1ZjVhNidcbiAgICAgICk7XG4gICAgICB0aGlzLnNoaWZ0VHJhbnNpdGlvblRpbWVyID0gMS45O1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBib251cyA9IDI1MDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gMTYpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfZWxldmF0b3InLCAwLjc1KTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihgJHtzaGlmdC5uYW1lLnRvVXBwZXJDYXNlKCl9IENPTVBMRVRFISArJHtib251c31gLCBQQUxFVFRFLmJyYXNzQnJpZ2h0KTtcbiAgICAgIHRoaXMuc2V0U3RhdHVzTWVzc2FnZShcbiAgICAgICAgYCR7c2hpZnQubmFtZX0gKCR7Zm9ybWF0Q29uZmlndXJhdGlvbih0aGlzLmhvdGVsKX0pIGNvbXBsZXRlISBOZXh0IHNoaWZ0IGFycml2aW5nLi4uYCxcbiAgICAgICAgJyNmNmNmNzgnXG4gICAgICApO1xuICAgICAgdGhpcy5zaGlmdFRyYW5zaXRpb25UaW1lciA9IDEuMzU7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICBpZiAodGhpcy5zaGlmdEluZGV4ICsgMSA+IHRoaXMuaGlnaGVzdFNoaWZ0KSB7XG4gICAgICB0aGlzLmhpZ2hlc3RTaGlmdCA9IHRoaXMuc2hpZnRJbmRleCArIDE7XG4gICAgfVxuICAgIHNhdmVQcm9ncmVzcyh7IGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsIGhpZ2hlc3RTaGlmdDogdGhpcy5oaWdoZXN0U2hpZnQgfSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNjaWVudGlzdFZpc2l0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNoaWZ0VHJhbnNpdGlvblRpbWVyID4gMCB8fCB0aGlzLndhcm5pbmdUYWcuYWN0aXZlKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGxvd2VzdCA9IGdldExvd2VzdFVuZmlsbGVkU3Vic2hlbGxJbmRleCh0aGlzLmhvdGVsKTtcbiAgICAvLyBQaWNrIGEgdmFsaWQgYm94IG9uIHRoZSBjdXJyZW50IGFjdGl2ZSBmbG9vciAob3IgYW4gYWxyZWFkeS1maWxsZWQgYm94IGlmIHNoaWZ0IG5lYXJseSBkb25lKVxuICAgIGNvbnN0IGZsb29yQm94ZXMgPSB0aGlzLmhvdGVsW2xvd2VzdF07XG4gICAgbGV0IHRhcmdldEJveCA9IGZsb29yQm94ZXMuZmluZEluZGV4KChiKSA9PiAhYi51cCk7XG4gICAgaWYgKHRhcmdldEJveCA9PT0gLTEpIHtcbiAgICAgIHRhcmdldEJveCA9IGZsb29yQm94ZXMuZmluZEluZGV4KChiKSA9PiAhYi5kb3duKTtcbiAgICB9XG4gICAgaWYgKHRhcmdldEJveCA9PT0gLTEpIHRhcmdldEJveCA9IDA7XG5cbiAgICB0aGlzLndhcm5pbmdUYWcgPSB7XG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICBzdWJzaGVsbEluZGV4OiBsb3dlc3QsXG4gICAgICBib3hJbmRleDogdGFyZ2V0Qm94LFxuICAgICAgdGltZXI6IDAsXG4gICAgfTtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3dhcm5pbmcnLCAwLjc4KTtcbiAgICB0aGlzLnNjaWVudGlzdFNwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDApO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnNjaWVudGlzdFNwcml0ZSxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICB9KTtcblxuICAgIC8vIERpbSB0aGUgaG90ZWwgbGlnaHRzIVxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmRpbU92ZXJsYXksXG4gICAgICBhbHBoYTogMC40OCxcbiAgICAgIGR1cmF0aW9uOiAzMjAsXG4gICAgfSk7XG5cbiAgICB0aGlzLnNldFN0YXR1c01lc3NhZ2UoXG4gICAgICBgTEVBRCBTQ0lFTlRJU1QgQVVESVQhIE5lb24gd2FybmluZyB0YWcgb24gJHtTVUJTSEVMTFNbbG93ZXN0XS5pZH0gXHUyMDE0IGZpbGwgb3IgdGFwIHRoZSB0YWdnZWQgZG9vciB0byByZXN0b3JlIGxpZ2h0cyFgLFxuICAgICAgJyNmZjZiN2EnXG4gICAgKTtcbiAgICB0aGlzLnJlZnJlc2hBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyV2FybmluZ1RhZyhwbGF5U291bmQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB3YXNBY3RpdmUgPSB0aGlzLndhcm5pbmdUYWcuYWN0aXZlO1xuICAgIHRoaXMud2FybmluZ1RhZy5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLndhcm5pbmdUYWcudGltZXIgPSAwO1xuICAgIHRoaXMuc2NpZW50aXN0U3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgaWYgKHdhc0FjdGl2ZSAmJiB0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5kaW1PdmVybGF5LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDI2MCxcbiAgICAgIH0pO1xuICAgICAgaWYgKHBsYXlTb3VuZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jbGVhcl93YXJuaW5nJywgMC43Mik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5lbmVyZ3kgPSAxMDA7XG4gICAgdGhpcy5jbGVhcldhcm5pbmdUYWcoZmFsc2UpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2dhbWVvdmVyJywgMC44KTtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuICAgIHNhdmVQcm9ncmVzcyh7IGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsIGhpZ2hlc3RTaGlmdDogdGhpcy5oaWdoZXN0U2hpZnQgfSk7XG4gICAgdGhpcy5zZXRTY3JlZW5Nb2RlKCdnYW1lb3ZlcicpO1xuICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgbW92ZUVsZXZhdG9yVG9GbG9vcihmbG9vcklkeDogbnVtYmVyLCBwbGF5RGluZyA9IHRydWUpOiB2b2lkIHtcbiAgICBjb25zdCBjaGFuZ2VkID0gdGhpcy5hY3RpdmVGbG9vckluZGV4ICE9PSBmbG9vcklkeDtcbiAgICB0aGlzLmFjdGl2ZUZsb29ySW5kZXggPSBmbG9vcklkeDtcbiAgICBjb25zdCB0YXJnZXRZID0gdGhpcy5mbG9vcllzW2Zsb29ySWR4XSArICh0aGlzLmZsb29yVmlzdWFsc1tmbG9vcklkeF0/LmhlaWdodCA/PyA1NikgKiAwLjQ0O1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmVsZXZhdG9yQ29udGFpbmVyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5lbGV2YXRvckNvbnRhaW5lcixcbiAgICAgIHk6IHRhcmdldFksXG4gICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgIH0pO1xuICAgIGlmIChjaGFuZ2VkICYmIHBsYXlEaW5nKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9lbGV2YXRvcicsIDAuNDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYW5pbWF0ZUd1ZXN0Q2hlY2tJbihidjogQm94VmlzdWFsLCBpc1BhaXI6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBndWVzdCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGhpcy5lbGV2YXRvclggKyAyNiwgYnYud29ybGRZLCAnZWxlY3Ryb25fZ3Vlc3QnKVxuICAgICAgLnNldFNjYWxlKDAuMjIpXG4gICAgICAuc2V0VGludChpc1BhaXIgPyBQQUxFVFRFLmFtYmVyR2xvdyA6IFBBTEVUVEUuY3lhbkdsb3cpXG4gICAgICAuc2V0RGVwdGgoNTIpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGd1ZXN0LFxuICAgICAgeDogYnYud29ybGRYLFxuICAgICAgeTogYnYud29ybGRZLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBzY2FsZTogMC4xNCxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGd1ZXN0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcHVsc2VOZW9uRmxvb3JNYXQoc3ViSWR4OiBudW1iZXIsIGNvbG9yID0gUEFMRVRURS5uZW9uTWludCk6IHZvaWQge1xuICAgIGNvbnN0IGZ2ID0gdGhpcy5mbG9vclZpc3VhbHNbc3ViSWR4XTtcbiAgICBpZiAoIWZ2KSByZXR1cm47XG4gICAgY29uc3QgZmxhc2ggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwKTtcbiAgICBmbGFzaC5maWxsU3R5bGUoY29sb3IsIDAuNDUpO1xuICAgIGZsYXNoLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIGZ2LmNvbnRhaW5lci54LFxuICAgICAgZnYueSAtIGZ2LmhlaWdodCAvIDIsXG4gICAgICBmdi53aWR0aCxcbiAgICAgIGZ2LmhlaWdodCxcbiAgICAgIDhcbiAgICApO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBmbGFzaCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDQ4MCxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGZsYXNoLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Jhbm5lcih0ZXh0OiBzdHJpbmcsIGJvcmRlckNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lclRleHQuc2V0VGV4dCh0ZXh0KTtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKHRoaXMubGF5b3V0VyAtIDQwLCBNYXRoLm1heCgzMjAsIHRoaXMuYmFubmVyVGV4dC53aWR0aCArIDUyKSk7XG4gICAgY29uc3QgYmggPSA1NDtcbiAgICB0aGlzLmJhbm5lckJnLmNsZWFyKCk7XG4gICAgdGhpcy5iYW5uZXJCZy5maWxsU3R5bGUoUEFMRVRURS53YWxudXREYXJrLCAwLjk2KTtcbiAgICB0aGlzLmJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEwKTtcbiAgICB0aGlzLmJhbm5lckJnLmxpbmVTdHlsZSgzLCBib3JkZXJDb2xvciwgMSk7XG4gICAgdGhpcy5iYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEwKTtcblxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmJhbm5lckNvbnRhaW5lcik7XG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuc2V0QWxwaGEoMSkuc2V0U2NhbGUoMC44OCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYmFubmVyQ29udGFpbmVyLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdGhpcy5iYW5uZXJDb250YWluZXIsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgZGVsYXk6IDExMDAsXG4gICAgICAgICAgZHVyYXRpb246IDMwMCxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzBkMDcwNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDgwKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiB5IC0gMzQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA3NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTdGF0dXNNZXNzYWdlKG1zZzogc3RyaW5nLCBjb2xvciA9ICcjZjdlY2Q1Jyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzUmliYm9uVGV4dC5zZXRUZXh0KG1zZykuc2V0Q29sb3IoY29sb3IpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoQWxsVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBzaGlmdCA9IGdldFNoaWZ0Rm9ySW5kZXgodGhpcy5zaGlmdEluZGV4KTtcbiAgICBjb25zdCB0b3RhbFBsYWNlZCA9IGNvdW50VG90YWxFbGVjdHJvbnModGhpcy5ob3RlbCk7XG4gICAgY29uc3QgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2hpZnQuYXRvbWljTnVtYmVyIC0gdG90YWxQbGFjZWQpO1xuXG4gICAgLy8gVXBkYXRlIFRvcCBIVURcbiAgICB0aGlzLmVsZW1lbnROdW1iZXJUZXh0LnNldFRleHQoU3RyaW5nKHNoaWZ0LmF0b21pY051bWJlcikpO1xuICAgIHRoaXMuZWxlbWVudFN5bWJvbFRleHQuc2V0VGV4dChzaGlmdC5zeW1ib2wpO1xuICAgIHRoaXMuZWxlbWVudE5hbWVUZXh0LnNldFRleHQoXG4gICAgICBgJHtzaGlmdC5uYW1lLnRvVXBwZXJDYXNlKCl9IFx1MDBCNyBTSCAke3RoaXMuc2hpZnRJbmRleCArIDF9JHtzaGlmdC5pc05vYmxlR2FzID8gJyBcdTI2MDVWSVAnIDogJyd9YFxuICAgICk7XG4gICAgdGhpcy5lbGVtZW50UHJvZ3Jlc3NUZXh0LnNldFRleHQoYCR7dG90YWxQbGFjZWR9IC8gJHtzaGlmdC5hdG9taWNOdW1iZXJ9IGVcdTIwN0JgKTtcbiAgICB0aGlzLmNvbmZpZ1ZhbHVlVGV4dC5zZXRUZXh0KGZvcm1hdENvbmZpZ3VyYXRpb24odGhpcy5ob3RlbCkpO1xuICAgIHRoaXMuc2NvcmVWYWx1ZVRleHQuc2V0VGV4dChTdHJpbmcodGhpcy5zY29yZSkpO1xuICAgIHRoaXMuc3RyZWFrVGV4dC5zZXRUZXh0KHRoaXMuc3RyZWFrID49IDMgPyBgU1RSRUFLIHgke3RoaXMuc3RyZWFrfWAgOiAnJyk7XG5cbiAgICAvLyBFbmVyZ3kgT3ZlcmxvYWQgQmFyXG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLmVuZXJneUJhclJlY3Q7XG4gICAgdGhpcy5lbmVyZ3lCYXJCZy5jbGVhcigpO1xuICAgIHRoaXMuZW5lcmd5QmFyQmcuZmlsbFN0eWxlKDB4MTIwYTA3LCAxKTtcbiAgICB0aGlzLmVuZXJneUJhckJnLmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCA0KTtcbiAgICB0aGlzLmVuZXJneUJhckJnLmxpbmVTdHlsZSgxLjUsIFBBTEVUVEUuYnJhc3MsIDAuOSk7XG4gICAgdGhpcy5lbmVyZ3lCYXJCZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCA0KTtcblxuICAgIGNvbnN0IHBjdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZW5lcmd5IC8gMTAwLCAwLCAxKTtcbiAgICBjb25zdCBiYXJDb2xvciA9XG4gICAgICB0aGlzLmVuZXJneSA+PSA3NVxuICAgICAgICA/IFBBTEVUVEUubmVvblJlZFxuICAgICAgICA6IHRoaXMuZW5lcmd5ID49IDQ1XG4gICAgICAgICAgPyBQQUxFVFRFLmFtYmVyR2xvd1xuICAgICAgICAgIDogUEFMRVRURS5uZW9uTWludDtcbiAgICB0aGlzLmVuZXJneUJhckZpbGwuY2xlYXIoKTtcbiAgICBpZiAocGN0ID4gMCkge1xuICAgICAgdGhpcy5lbmVyZ3lCYXJGaWxsLmZpbGxTdHlsZShiYXJDb2xvciwgMSk7XG4gICAgICB0aGlzLmVuZXJneUJhckZpbGwuZmlsbFJvdW5kZWRSZWN0KHggKyAyLCB5ICsgMiwgTWF0aC5tYXgoMiwgKHcgLSA0KSAqIHBjdCksIGggLSA0LCAzKTtcbiAgICB9XG4gICAgdGhpcy5lbmVyZ3lQY3RUZXh0LnNldFRleHQoYCR7TWF0aC5yb3VuZCh0aGlzLmVuZXJneSl9JWApO1xuXG4gICAgLy8gTG9iYnkgR3Vlc3QgUXVldWVcbiAgICB0aGlzLmxvYmJ5Q291bnRUZXh0LnNldFRleHQocmVtYWluaW5nID09PSAxID8gJzEgR1VFU1QnIDogYCR7cmVtYWluaW5nfSBHVUVTVFNgKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubG9iYnlHdWVzdFNwcml0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMubG9iYnlHdWVzdFNwcml0ZXNbaV0uc2V0VmlzaWJsZShpIDwgcmVtYWluaW5nICYmICF0aGlzLnZpcEFjdGl2ZSAmJiAhdGhpcy53YXJuaW5nVGFnLmFjdGl2ZSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFsbCA3IE9yYml0YWwgSG90ZWwgRmxvb3JzXG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCB0aGlzLmZsb29yVmlzdWFscy5sZW5ndGg7IHMrKykge1xuICAgICAgY29uc3QgZnYgPSB0aGlzLmZsb29yVmlzdWFsc1tzXTtcbiAgICAgIGNvbnN0IHN1YiA9IFNVQlNIRUxMU1tzXTtcbiAgICAgIGNvbnN0IGNvdW50ID0gY291bnRTdWJzaGVsbEVsZWN0cm9ucyh0aGlzLmhvdGVsLCBzKTtcbiAgICAgIGNvbnN0IGZ1bGwgPSBjb3VudCA+PSBzdWIuY2FwYWNpdHk7XG4gICAgICBjb25zdCBuZW9uT24gPSB0aGlzLnZpcEFjdGl2ZSA/IGNvdW50ID4gMCA6IGZ1bGw7XG5cbiAgICAgIC8vIEZsb29yIGJlYW1cbiAgICAgIGZ2LmJlYW1CZy5jbGVhcigpO1xuICAgICAgZnYuYmVhbUJnLmZpbGxTdHlsZShQQUxFVFRFLndhbG51dERhcmssIDAuODQpO1xuICAgICAgZnYuYmVhbUJnLmZpbGxSb3VuZGVkUmVjdCgwLCAtZnYuaGVpZ2h0IC8gMiwgZnYud2lkdGgsIGZ2LmhlaWdodCwgOCk7XG4gICAgICBmdi5iZWFtQmcubGluZVN0eWxlKDEuNSwgZnVsbCA/IFBBTEVUVEUuYnJhc3NCcmlnaHQgOiBQQUxFVFRFLmJyYXNzRGFyaywgMC44NSk7XG4gICAgICBmdi5iZWFtQmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgLWZ2LmhlaWdodCAvIDIsIGZ2LndpZHRoLCBmdi5oZWlnaHQsIDgpO1xuXG4gICAgICAvLyBHbG93aW5nIE5lb24gRmxvb3IgTWF0IGFsb25nIGJvdHRvbSBlZGdlIG9mIGVhY2ggZmxvb3JcbiAgICAgIGZ2Lm5lb25NYXQuY2xlYXIoKTtcbiAgICAgIGlmIChuZW9uT24pIHtcbiAgICAgICAgY29uc3QgbWF0Q29sb3IgPSB0aGlzLnZpcEFjdGl2ZSA/IFBBTEVUVEUubmVvbk1hZ2VudGEgOiBQQUxFVFRFLm5lb25NaW50O1xuICAgICAgICBmdi5uZW9uTWF0LmZpbGxTdHlsZShtYXRDb2xvciwgMC4zNCk7XG4gICAgICAgIGZ2Lm5lb25NYXQuZmlsbFJvdW5kZWRSZWN0KDYsIGZ2LmhlaWdodCAvIDIgLSA3LCBmdi53aWR0aCAtIDEyLCA2LCAzKTtcbiAgICAgICAgZnYubmVvbk1hdC5saW5lU3R5bGUoMiwgdGhpcy52aXBBY3RpdmUgPyBQQUxFVFRFLmN5YW5HbG93IDogUEFMRVRURS5uZW9uTWludCwgMC45NSk7XG4gICAgICAgIGZ2Lm5lb25NYXQubGluZUJldHdlZW4oMTAsIGZ2LmhlaWdodCAvIDIgLSAzLCBmdi53aWR0aCAtIDEwLCBmdi5oZWlnaHQgLyAyIC0gMyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmdi5uZW9uTWF0LmxpbmVTdHlsZSgxLjUsIFBBTEVUVEUuYnJhc3MsIDAuMzUpO1xuICAgICAgICBmdi5uZW9uTWF0LmxpbmVCZXR3ZWVuKDEwLCBmdi5oZWlnaHQgLyAyIC0gMiwgZnYud2lkdGggLSAxMCwgZnYuaGVpZ2h0IC8gMiAtIDIpO1xuICAgICAgfVxuXG4gICAgICAvLyBTdWJzaGVsbCBsYWJlbCBwbGFxdWVcbiAgICAgIGNvbnN0IGx3ID0gdGhpcy5sYXlvdXRIIDwgNDYwIHx8IHRoaXMubGF5b3V0VyA8IDc2MCA/IDQ4IDogNjY7XG4gICAgICBmdi5sYWJlbEJnLmNsZWFyKCk7XG4gICAgICBmdi5sYWJlbEJnLmZpbGxTdHlsZShmdWxsID8gUEFMRVRURS50ZWFsTWlkIDogUEFMRVRURS53YWxudXRNaWQsIDEpO1xuICAgICAgZnYubGFiZWxCZy5maWxsUm91bmRlZFJlY3QoNCwgLWZ2LmhlaWdodCAvIDIgKyA0LCBsdywgZnYuaGVpZ2h0IC0gOCwgNik7XG4gICAgICBmdi5sYWJlbEJnLmxpbmVTdHlsZSgxLjUsIGZ1bGwgPyBQQUxFVFRFLmJyYXNzQnJpZ2h0IDogUEFMRVRURS5icmFzcywgMC45KTtcbiAgICAgIGZ2LmxhYmVsQmcuc3Ryb2tlUm91bmRlZFJlY3QoNCwgLWZ2LmhlaWdodCAvIDIgKyA0LCBsdywgZnYuaGVpZ2h0IC0gOCwgNik7XG5cbiAgICAgIGZ2LmNvdW50VGV4dC5zZXRUZXh0KGAke2NvdW50fS8ke3N1Yi5jYXBhY2l0eX1gKTtcbiAgICAgIGZ2LmNvdW50VGV4dC5zZXRDb2xvcihmdWxsID8gJyMzNWY1YTYnIDogY291bnQgPiAwID8gJyM0NWYyZmYnIDogJyM4ZmIzYjgnKTtcblxuICAgICAgLy8gT3JiaXRhbCBCb3hlc1xuICAgICAgZm9yIChsZXQgYiA9IDA7IGIgPCBmdi5ib3hlcy5sZW5ndGg7IGIrKykge1xuICAgICAgICBjb25zdCBidiA9IGZ2LmJveGVzW2JdO1xuICAgICAgICBjb25zdCBzdGF0ZSA9IHRoaXMuaG90ZWxbc11bYl07XG4gICAgICAgIGNvbnN0IGlzVGFnZ2VkID1cbiAgICAgICAgICB0aGlzLndhcm5pbmdUYWcuYWN0aXZlICYmXG4gICAgICAgICAgdGhpcy53YXJuaW5nVGFnLnN1YnNoZWxsSW5kZXggPT09IHMgJiZcbiAgICAgICAgICB0aGlzLndhcm5pbmdUYWcuYm94SW5kZXggPT09IGI7XG5cbiAgICAgICAgY29uc3QgaGFsZlcgPSBidi5ib3hXIC8gMjtcbiAgICAgICAgY29uc3QgaGFsZkggPSBidi5ib3hIIC8gMjtcblxuICAgICAgICBidi5iZy5jbGVhcigpO1xuICAgICAgICBjb25zdCBmaWxsQ29sID0gaXNUYWdnZWRcbiAgICAgICAgICA/IDB4NDUxMDFhXG4gICAgICAgICAgOiBzdGF0ZS51cCAmJiBzdGF0ZS5kb3duXG4gICAgICAgICAgICA/IDB4MTY0YTRmXG4gICAgICAgICAgICA6IHN0YXRlLnVwXG4gICAgICAgICAgICAgID8gMHgxMjNjNDJcbiAgICAgICAgICAgICAgOiAweDFkMTQwZTtcbiAgICAgICAgY29uc3Qgc3Ryb2tlQ29sID0gaXNUYWdnZWRcbiAgICAgICAgICA/IFBBTEVUVEUubmVvblJlZFxuICAgICAgICAgIDogc3RhdGUudXAgJiYgc3RhdGUuZG93blxuICAgICAgICAgICAgPyBQQUxFVFRFLmJyYXNzQnJpZ2h0XG4gICAgICAgICAgICA6IHN0YXRlLnVwXG4gICAgICAgICAgICAgID8gUEFMRVRURS5jeWFuR2xvd1xuICAgICAgICAgICAgICA6IFBBTEVUVEUuYnJhc3M7XG5cbiAgICAgICAgYnYuYmcuZmlsbFN0eWxlKGZpbGxDb2wsIDAuOTYpO1xuICAgICAgICBidi5iZy5maWxsUm91bmRlZFJlY3QoLWhhbGZXLCAtaGFsZkgsIGJ2LmJveFcsIGJ2LmJveEgsIDYpO1xuICAgICAgICBidi5iZy5saW5lU3R5bGUoaXNUYWdnZWQgPyAyLjUgOiAyLCBzdHJva2VDb2wsIDEpO1xuICAgICAgICBidi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtaGFsZlcsIC1oYWxmSCwgYnYuYm94VywgYnYuYm94SCwgNik7XG5cbiAgICAgICAgLy8gTHVtaW5vdXMgZWxlY3Ryb24gZ3Vlc3Qgc2lsaG91ZXR0ZSBpbnNpZGUgb2NjdXBpZWQgcm9vbXNcbiAgICAgICAgYnYuZ3Vlc3RHaG9zdC5zZXRBbHBoYShzdGF0ZS51cCA/IChzdGF0ZS5kb3duID8gMC4zNiA6IDAuMjQpIDogMCk7XG4gICAgICAgIGJ2LnVwQXJyb3cuc2V0QWxwaGEoc3RhdGUudXAgPyAxIDogMCk7XG4gICAgICAgIGJ2LmRvd25BcnJvdy5zZXRBbHBoYShzdGF0ZS5kb3duID8gMSA6IDApO1xuXG4gICAgICAgIC8vIFdhcm5pbmcgdGFnIHZpc2liaWxpdHlcbiAgICAgICAgYnYud2FybmluZ0JhZGdlLnNldFZpc2libGUoaXNUYWdnZWQpO1xuXG4gICAgICAgIC8vIEtleWJvYXJkL0dhbWVwYWQgZm9jdXMgb3V0bGluZVxuICAgICAgICBidi5mb2N1c1JpbmcuY2xlYXIoKTtcbiAgICAgICAgaWYgKHRoaXMua2V5Ym9hcmRGb2N1c0FjdGl2ZSAmJiB0aGlzLmZvY3VzU3ViSWR4ID09PSBzICYmIHRoaXMuZm9jdXNCb3hJZHggPT09IGIpIHtcbiAgICAgICAgICBidi5mb2N1c1JpbmcubGluZVN0eWxlKDIuNSwgUEFMRVRURS5jcmVhbSwgMC45NSk7XG4gICAgICAgICAgYnYuZm9jdXNSaW5nLnN0cm9rZVJvdW5kZWRSZWN0KC1oYWxmVyAtIDMsIC1oYWxmSCAtIDMsIGJ2LmJveFcgKyA2LCBidi5ib3hIICsgNiwgOCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgYW1iaWVudCBhbmltYXRpb25zIChrZXktcmluZyBnbG93ICsgbG9iYnkgZ3Vlc3RzIGJvYmJpbmcgKyB0aXRsZSBlbGV2YXRvciBjcnVpc2UpXG4gICAgdGhpcy5rZXlHbG93LnNldEFscGhhKDAuMjQgKyAwLjE2ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDQuMikpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxvYmJ5R3Vlc3RTcHJpdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmxvYmJ5R3Vlc3RTcHJpdGVzW2ldO1xuICAgICAgaWYgKHNwcml0ZS52aXNpYmxlKSB7XG4gICAgICAgIHNwcml0ZS5zZXRBbmdsZShNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMi40ICsgaSkgKiAzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBHZW50bHkgZ2xpZGUgZWxldmF0b3IgdXAgJiBkb3duIG9uIHRpdGxlIHNjcmVlbiBmb3IgbGl2aW5nIGhvdGVsIHNob3djYXNlXG4gICAgICBjb25zdCB0ID0gKE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAwLjcpICsgMSkgKiAwLjU7XG4gICAgICBpZiAodGhpcy5mbG9vcllzLmxlbmd0aCA9PT0gU1VCU0hFTExTLmxlbmd0aCkge1xuICAgICAgICBjb25zdCB5Qm90dG9tID0gdGhpcy5mbG9vcllzWzBdICsgMjQ7XG4gICAgICAgIGNvbnN0IHlUb3AgPSB0aGlzLmZsb29yWXNbU1VCU0hFTExTLmxlbmd0aCAtIDFdICsgMjQ7XG4gICAgICAgIHRoaXMuZWxldmF0b3JDb250YWluZXIuc2V0WShQaGFzZXIuTWF0aC5MaW5lYXIoeUJvdHRvbSwgeVRvcCwgdCkpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgLy8gUG9sbCBoYXJkd2FyZSBnYW1lcGFkIGlmIGNvbm5lY3RlZFxuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcblxuICAgIC8vIFNoaWZ0IHRyYW5zaXRpb24gY291bnRkb3duXG4gICAgaWYgKHRoaXMuc2hpZnRUcmFuc2l0aW9uVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNoaWZ0VHJhbnNpdGlvblRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc2hpZnRUcmFuc2l0aW9uVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnNoaWZ0VHJhbnNpdGlvblRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5iZWdpblNoaWZ0KHRoaXMuc2hpZnRJbmRleCArIDEpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEVuZXJneSBtZXRlciBzdGVhZHkgcmlzZSAoZmFzdGVyIHdpdGggc2hpZnQgZGlmZmljdWx0eSBhbmQgd2hlbiBMZWFkIFNjaWVudGlzdCB3YXJuaW5nIGRpbXMgbGlnaHRzISlcbiAgICBjb25zdCBiYXNlUmF0ZSA9IDIuMCArIE1hdGgubWluKDIuOCwgdGhpcy5zaGlmdEluZGV4ICogMC4zNSk7XG4gICAgY29uc3Qgd2FybmluZ011bHQgPSB0aGlzLndhcm5pbmdUYWcuYWN0aXZlID8gMS42NSA6IDEuMDtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKDEwMCwgdGhpcy5lbmVyZ3kgKyBiYXNlUmF0ZSAqIHdhcm5pbmdNdWx0ICogZHQpO1xuXG4gICAgLy8gUHVsc2Ugd2FybmluZyB0YWdcbiAgICBpZiAodGhpcy53YXJuaW5nVGFnLmFjdGl2ZSkge1xuICAgICAgdGhpcy53YXJuaW5nVGFnLnRpbWVyICs9IGR0O1xuICAgICAgY29uc3QgYnYgPSB0aGlzLmZsb29yVmlzdWFsc1t0aGlzLndhcm5pbmdUYWcuc3Vic2hlbGxJbmRleF0/LmJveGVzW3RoaXMud2FybmluZ1RhZy5ib3hJbmRleF07XG4gICAgICBpZiAoYnYpIHtcbiAgICAgICAgYnYud2FybmluZ0JhZGdlLnNldFNjYWxlKDEgKyAwLjA4ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDkpKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2hpZnRJbmRleCA+PSAxKSB7XG4gICAgICAvLyBSYW5kb20gTGVhZCBTY2llbnRpc3QgdmlzaXQgY291bnRkb3duXG4gICAgICB0aGlzLnNjaWVudGlzdENvb2xkb3duIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc2NpZW50aXN0Q29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLnNjaWVudGlzdENvb2xkb3duID0gTWF0aC5tYXgoNy4wLCAxMi4wIC0gdGhpcy5zaGlmdEluZGV4ICogMC40KTtcbiAgICAgICAgdGhpcy50cmlnZ2VyU2NpZW50aXN0VmlzaXQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5lbmVyZ3kgPj0gMTAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlZnJlc2hBbGxWaXN1YWxzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzLmZpbmQoKHApID0+IHAgJiYgcC5jb25uZWN0ZWQpO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSB0aGlzLmVsYXBzZWRUaW1lO1xuICAgIGlmIChub3cgLSB0aGlzLmxhc3RHYW1lcGFkUHJlc3MgPCAwLjIpIHJldHVybjtcblxuICAgIGNvbnN0IGF4WCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgY29uc3QgYXhZID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICBjb25zdCB1cCA9IHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCB8fCBheFkgPCAtMC41O1xuICAgIGNvbnN0IGRvd24gPSBwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQgfHwgYXhZID4gMC41O1xuICAgIGNvbnN0IGxlZnQgPSBwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQgfHwgYXhYIDwgLTAuNTtcbiAgICBjb25zdCByaWdodCA9IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCB8fCBheFggPiAwLjU7XG4gICAgY29uc3QgY29uZmlybSA9IHBhZC5idXR0b25zWzBdPy5wcmVzc2VkO1xuXG4gICAgaWYgKHVwKSB7XG4gICAgICB0aGlzLmxhc3RHYW1lcGFkUHJlc3MgPSBub3c7XG4gICAgICB0aGlzLm1vdmVLZXlib2FyZEZvY3VzKDEsIDApO1xuICAgIH0gZWxzZSBpZiAoZG93bikge1xuICAgICAgdGhpcy5sYXN0R2FtZXBhZFByZXNzID0gbm93O1xuICAgICAgdGhpcy5tb3ZlS2V5Ym9hcmRGb2N1cygtMSwgMCk7XG4gICAgfSBlbHNlIGlmIChsZWZ0KSB7XG4gICAgICB0aGlzLmxhc3RHYW1lcGFkUHJlc3MgPSBub3c7XG4gICAgICB0aGlzLm1vdmVLZXlib2FyZEZvY3VzKDAsIC0xKTtcbiAgICB9IGVsc2UgaWYgKHJpZ2h0KSB7XG4gICAgICB0aGlzLmxhc3RHYW1lcGFkUHJlc3MgPSBub3c7XG4gICAgICB0aGlzLm1vdmVLZXlib2FyZEZvY3VzKDAsIDEpO1xuICAgIH0gZWxzZSBpZiAoY29uZmlybSkge1xuICAgICAgdGhpcy5sYXN0R2FtZXBhZFByZXNzID0gbm93O1xuICAgICAgdGhpcy5oYW5kbGVPcmJpdGFsQ2xpY2sodGhpcy5mb2N1c1N1YklkeCwgdGhpcy5mb2N1c0JveElkeCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2hpZnQgPSBnZXRTaGlmdEZvckluZGV4KHRoaXMuc2hpZnRJbmRleCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5Nb2RlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMuc2NyZWVuTW9kZSA9PT0gJ2dhbWVvdmVyJyA/IDAgOiAxLFxuICAgICAgc2hpZnRJbmRleDogdGhpcy5zaGlmdEluZGV4LFxuICAgICAgZWxlbWVudFN5bWJvbDogc2hpZnQuc3ltYm9sLFxuICAgICAgZWxlbWVudE5hbWU6IHNoaWZ0Lm5hbWUsXG4gICAgICB0YXJnZXRFbGVjdHJvbnM6IHNoaWZ0LmF0b21pY051bWJlcixcbiAgICAgIHBsYWNlZEVsZWN0cm9uczogY291bnRUb3RhbEVsZWN0cm9ucyh0aGlzLmhvdGVsKSxcbiAgICAgIGVuZXJneTogTWF0aC5yb3VuZCh0aGlzLmVuZXJneSAqIDEwKSAvIDEwLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIHZpb2xhdGlvbnNUaGlzU2hpZnQ6IHRoaXMudmlvbGF0aW9uc1RoaXNTaGlmdCxcbiAgICAgIHdhcm5pbmdBY3RpdmU6IHRoaXMud2FybmluZ1RhZy5hY3RpdmUsXG4gICAgICB2aXBBY3RpdmU6IHRoaXMudmlwQWN0aXZlLFxuICAgICAgY29uZmlnU3RyaW5nOiBmb3JtYXRDb25maWd1cmF0aW9uKHRoaXMuaG90ZWwpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGZsb29ySW5kZXg6IHRoaXMuYWN0aXZlRmxvb3JJbmRleCxcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmVsZXZhdG9yQ29udGFpbmVyPy54ID8/IDApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuZWxldmF0b3JDb250YWluZXI/LnkgPz8gMCksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0U2hpZnQoKSB7XG4gICAgICAgIHNlbGYuc3RhcnROZXdSdW4oKTtcbiAgICAgIH0sXG4gICAgICBjbGlja09yYml0YWwoc3ViSWR4OiBudW1iZXIsIGJveElkeDogbnVtYmVyKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmhhbmRsZU9yYml0YWxDbGljayhzdWJJZHgsIGJveElkeCk7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlclNjaWVudGlzdCgpIHtcbiAgICAgICAgc2VsZi50cmlnZ2VyU2NpZW50aXN0VmlzaXQoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc2Z4X2NoZWNraW4nXG4gIHwgJ3NmeF9wYWlyJ1xuICB8ICdzZnhfdmlvbGF0aW9uJ1xuICB8ICdzZnhfZWxldmF0b3InXG4gIHwgJ3NmeF92aXAnXG4gIHwgJ3NmeF93YXJuaW5nJ1xuICB8ICdzZnhfY2xlYXJfd2FybmluZydcbiAgfCAnc2Z4X2NsaWNrJ1xuICB8ICdzZnhfZ2FtZW92ZXInO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGJnbT86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IG1nciA9IHRoaXMuc2NlbmUuc291bmQgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyO1xuICAgICAgaWYgKG1nci5jb250ZXh0ICYmIG1nci5jb250ZXh0LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIG1nci5jb250ZXh0LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5iZ20gJiYgdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2xvdW5nZV9iZ20nKSkge1xuICAgICAgICB0aGlzLmJnbSA9IHRoaXMuc2NlbmUuc291bmQuYWRkKCdsb3VuZ2VfYmdtJywge1xuICAgICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgICAgdm9sdW1lOiAwLjM0LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNjgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkge1xuICAgICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEVsZW1lbnRTaGlmdCwgT3JiaXRhbEJveFN0YXRlLCBQbGFjZW1lbnRSZXN1bHQsIFN1YnNoZWxsRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVUJTSEVMTFM6IFN1YnNoZWxsRGVmW10gPSBbXG4gIHsgaWQ6ICcxcycsIG9yZGVyOiAwLCBib3hlczogMSwgY2FwYWNpdHk6IDIsIGZsb29yTnVtYmVyOiAxLCBsYWJlbDogJzFzJywgZW5lcmd5VGFnOiAnRkwgMSBcdTAwQjcgTE9XRVNUJyB9LFxuICB7IGlkOiAnMnMnLCBvcmRlcjogMSwgYm94ZXM6IDEsIGNhcGFjaXR5OiAyLCBmbG9vck51bWJlcjogMiwgbGFiZWw6ICcycycsIGVuZXJneVRhZzogJ0ZMIDInIH0sXG4gIHsgaWQ6ICcycCcsIG9yZGVyOiAyLCBib3hlczogMywgY2FwYWNpdHk6IDYsIGZsb29yTnVtYmVyOiAzLCBsYWJlbDogJzJwJywgZW5lcmd5VGFnOiAnRkwgMyBcdTAwQjcgMyBPUkJJVEFMUycgfSxcbiAgeyBpZDogJzNzJywgb3JkZXI6IDMsIGJveGVzOiAxLCBjYXBhY2l0eTogMiwgZmxvb3JOdW1iZXI6IDQsIGxhYmVsOiAnM3MnLCBlbmVyZ3lUYWc6ICdGTCA0JyB9LFxuICB7IGlkOiAnM3AnLCBvcmRlcjogNCwgYm94ZXM6IDMsIGNhcGFjaXR5OiA2LCBmbG9vck51bWJlcjogNSwgbGFiZWw6ICczcCcsIGVuZXJneVRhZzogJ0ZMIDUgXHUwMEI3IDMgT1JCSVRBTFMnIH0sXG4gIHsgaWQ6ICc0cycsIG9yZGVyOiA1LCBib3hlczogMSwgY2FwYWNpdHk6IDIsIGZsb29yTnVtYmVyOiA2LCBsYWJlbDogJzRzJywgZW5lcmd5VGFnOiAnRkwgNiBcdTAwQjcgQkVGT1JFIDNkIScgfSxcbiAgeyBpZDogJzNkJywgb3JkZXI6IDYsIGJveGVzOiA1LCBjYXBhY2l0eTogMTAsIGZsb29yTnVtYmVyOiA3LCBsYWJlbDogJzNkJywgZW5lcmd5VGFnOiAnRkwgNyBcdTAwQjcgUEVOVEhPVVNFJyB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEVMRU1FTlRfU0hJRlRTOiBFbGVtZW50U2hpZnRbXSA9IFtcbiAgeyBhdG9taWNOdW1iZXI6IDIsIHN5bWJvbDogJ0hlJywgbmFtZTogJ0hlbGl1bScsIGlzTm9ibGVHYXM6IHRydWUsIGhpbnQ6ICdGaWxsIDFzIHdpdGggb3Bwb3NpdGUgc3BpbnMgKFx1MjE5MSB0aGVuIFx1MjE5MyknIH0sXG4gIHsgYXRvbWljTnVtYmVyOiA2LCBzeW1ib2w6ICdDJywgbmFtZTogJ0NhcmJvbicsIGlzTm9ibGVHYXM6IGZhbHNlLCBoaW50OiAnSHVuZFxcJ3MgUnVsZTogUHV0IFx1MjE5MSBpbiBzZXBhcmF0ZSAycCBib3hlcyEnIH0sXG4gIHsgYXRvbWljTnVtYmVyOiA4LCBzeW1ib2w6ICdPJywgbmFtZTogJ094eWdlbicsIGlzTm9ibGVHYXM6IGZhbHNlLCBoaW50OiAnSGFsZi1maWxsIGFsbCB0aHJlZSAycCBib3hlcyBiZWZvcmUgcGFpcmluZyBcdTIxOTMnIH0sXG4gIHsgYXRvbWljTnVtYmVyOiAxMCwgc3ltYm9sOiAnTmUnLCBuYW1lOiAnTmVvbicsIGlzTm9ibGVHYXM6IHRydWUsIGhpbnQ6ICdOb2JsZSBHYXMgVklQISBGaWxsIDFzLCAycywgYW5kIDJwIGNvbXBsZXRlbHknIH0sXG4gIHsgYXRvbWljTnVtYmVyOiAxMiwgc3ltYm9sOiAnTWcnLCBuYW1lOiAnTWFnbmVzaXVtJywgaXNOb2JsZUdhczogZmFsc2UsIGhpbnQ6ICdCdWlsZCB1cCB0aHJvdWdoIDNzIGFmdGVyIGZpbGxpbmcgMnAnIH0sXG4gIHsgYXRvbWljTnVtYmVyOiAxNSwgc3ltYm9sOiAnUCcsIG5hbWU6ICdQaG9zcGhvcnVzJywgaXNOb2JsZUdhczogZmFsc2UsIGhpbnQ6ICdIYWxmLWZpbGwgYWxsIHRocmVlIDNwIGJveGVzIHdpdGggXHUyMTkxJyB9LFxuICB7IGF0b21pY051bWJlcjogMTgsIHN5bWJvbDogJ0FyJywgbmFtZTogJ0FyZ29uJywgaXNOb2JsZUdhczogdHJ1ZSwgaGludDogJ05vYmxlIEdhcyBWSVAhIENvbXBsZXRlIHRoZSAzcCBzdWJzaGVsbCcgfSxcbiAgeyBhdG9taWNOdW1iZXI6IDIwLCBzeW1ib2w6ICdDYScsIG5hbWU6ICdDYWxjaXVtJywgaXNOb2JsZUdhczogZmFsc2UsIGhpbnQ6ICdBdWZiYXUgUnVsZTogRmlsbCA0cyBCRUZPUkUgM2QhJyB9LFxuICB7IGF0b21pY051bWJlcjogMjUsIHN5bWJvbDogJ01uJywgbmFtZTogJ01hbmdhbmVzZScsIGlzTm9ibGVHYXM6IGZhbHNlLCBoaW50OiAnRmlsbCA0cywgdGhlbiBoYWxmLWZpbGwgYWxsIGZpdmUgM2QgYm94ZXMgXHUyMTkxJyB9LFxuICB7IGF0b21pY051bWJlcjogMjYsIHN5bWJvbDogJ0ZlJywgbmFtZTogJ0lyb24nLCBpc05vYmxlR2FzOiBmYWxzZSwgaGludDogJ0hhbGYtZmlsbCAzZCBjb21wbGV0ZWx5IGJlZm9yZSBwYWlyaW5nIDFzdCBcdTIxOTMnIH0sXG4gIHsgYXRvbWljTnVtYmVyOiAzMCwgc3ltYm9sOiAnWm4nLCBuYW1lOiAnWmluYycsIGlzTm9ibGVHYXM6IGZhbHNlLCBoaW50OiAnR3JhbmQgTWFzdGVyIFNoaWZ0OiBGaWxsIGFsbCAzMCBvcmJpdGFsIHNsb3RzIScgfSxcbl07XG5cbmNvbnN0IFNVUEVSU0NSSVBUUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgJzAnOiAnXHUyMDcwJyxcbiAgJzEnOiAnXHUwMEI5JyxcbiAgJzInOiAnXHUwMEIyJyxcbiAgJzMnOiAnXHUwMEIzJyxcbiAgJzQnOiAnXHUyMDc0JyxcbiAgJzUnOiAnXHUyMDc1JyxcbiAgJzYnOiAnXHUyMDc2JyxcbiAgJzcnOiAnXHUyMDc3JyxcbiAgJzgnOiAnXHUyMDc4JyxcbiAgJzknOiAnXHUyMDc5Jyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiB0b1N1cGVyc2NyaXB0KG46IG51bWJlcik6IHN0cmluZyB7XG4gIHJldHVybiBTdHJpbmcobilcbiAgICAuc3BsaXQoJycpXG4gICAgLm1hcCgoY2gpID0+IFNVUEVSU0NSSVBUU1tjaF0gPz8gY2gpXG4gICAgLmpvaW4oJycpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRW1wdHlIb3RlbCgpOiBPcmJpdGFsQm94U3RhdGVbXVtdIHtcbiAgcmV0dXJuIFNVQlNIRUxMUy5tYXAoKHN1Yiwgc3ViSWR4KSA9PlxuICAgIEFycmF5LmZyb20oeyBsZW5ndGg6IHN1Yi5ib3hlcyB9LCAoXywgYm94SWR4KSA9PiAoe1xuICAgICAgc3Vic2hlbGxJbmRleDogc3ViSWR4LFxuICAgICAgYm94SW5kZXg6IGJveElkeCxcbiAgICAgIHVwOiBmYWxzZSxcbiAgICAgIGRvd246IGZhbHNlLFxuICAgIH0pKVxuICApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY291bnRTdWJzaGVsbEVsZWN0cm9ucyhob3RlbDogT3JiaXRhbEJveFN0YXRlW11bXSwgc3ViSWR4OiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgdG90YWwgPSAwO1xuICBmb3IgKGNvbnN0IGJveCBvZiBob3RlbFtzdWJJZHhdKSB7XG4gICAgaWYgKGJveC51cCkgdG90YWwrKztcbiAgICBpZiAoYm94LmRvd24pIHRvdGFsKys7XG4gIH1cbiAgcmV0dXJuIHRvdGFsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY291bnRUb3RhbEVsZWN0cm9ucyhob3RlbDogT3JiaXRhbEJveFN0YXRlW11bXSk6IG51bWJlciB7XG4gIGxldCB0b3RhbCA9IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgaG90ZWwubGVuZ3RoOyBpKyspIHtcbiAgICB0b3RhbCArPSBjb3VudFN1YnNoZWxsRWxlY3Ryb25zKGhvdGVsLCBpKTtcbiAgfVxuICByZXR1cm4gdG90YWw7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1N1YnNoZWxsRnVsbChob3RlbDogT3JiaXRhbEJveFN0YXRlW11bXSwgc3ViSWR4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIGNvdW50U3Vic2hlbGxFbGVjdHJvbnMoaG90ZWwsIHN1YklkeCkgPj0gU1VCU0hFTExTW3N1YklkeF0uY2FwYWNpdHk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRMb3dlc3RVbmZpbGxlZFN1YnNoZWxsSW5kZXgoaG90ZWw6IE9yYml0YWxCb3hTdGF0ZVtdW10pOiBudW1iZXIge1xuICBmb3IgKGxldCBpID0gMDsgaSA8IFNVQlNIRUxMUy5sZW5ndGg7IGkrKykge1xuICAgIGlmICghaXNTdWJzaGVsbEZ1bGwoaG90ZWwsIGkpKSByZXR1cm4gaTtcbiAgfVxuICByZXR1cm4gU1VCU0hFTExTLmxlbmd0aCAtIDE7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRDb25maWd1cmF0aW9uKGhvdGVsOiBPcmJpdGFsQm94U3RhdGVbXVtdKTogc3RyaW5nIHtcbiAgY29uc3QgcGFydHM6IHN0cmluZ1tdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgU1VCU0hFTExTLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgY291bnQgPSBjb3VudFN1YnNoZWxsRWxlY3Ryb25zKGhvdGVsLCBpKTtcbiAgICBpZiAoY291bnQgPiAwKSB7XG4gICAgICBwYXJ0cy5wdXNoKGAke1NVQlNIRUxMU1tpXS5pZH0ke3RvU3VwZXJzY3JpcHQoY291bnQpfWApO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcGFydHMubGVuZ3RoID4gMCA/IHBhcnRzLmpvaW4oJyAnKSA6ICdFbXB0eSBIb3RlbCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaGlmdEZvckluZGV4KHNoaWZ0SW5kZXg6IG51bWJlcik6IEVsZW1lbnRTaGlmdCB7XG4gIHJldHVybiBFTEVNRU5UX1NISUZUU1tzaGlmdEluZGV4ICUgRUxFTUVOVF9TSElGVFMubGVuZ3RoXTtcbn1cblxuLyoqXG4gKiBWYWxpZGF0ZXMgcGxhY2luZyB0aGUgbmV4dCBlbGVjdHJvbiBpbnRvIGhvdGVsW3N1YklkeF1bYm94SWR4XVxuICogYWNjb3JkaW5nIHRvIEF1ZmJhdSBQcmluY2lwbGUsIFBhdWxpIEV4Y2x1c2lvbiBQcmluY2lwbGUsIGFuZCBIdW5kJ3MgUnVsZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHZhbGlkYXRlUGxhY2VtZW50KFxuICBob3RlbDogT3JiaXRhbEJveFN0YXRlW11bXSxcbiAgc3ViSWR4OiBudW1iZXIsXG4gIGJveElkeDogbnVtYmVyLFxuICB0YXJnZXRFbGVjdHJvbnM6IG51bWJlclxuKTogUGxhY2VtZW50UmVzdWx0IHtcbiAgY29uc3QgcGxhY2VkID0gY291bnRUb3RhbEVsZWN0cm9ucyhob3RlbCk7XG4gIGlmIChwbGFjZWQgPj0gdGFyZ2V0RWxlY3Ryb25zKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIHZpb2xhdGlvbjogJ0NPTVBMRVRFJyxcbiAgICAgIG1lc3NhZ2U6ICdTaGlmdCBhbHJlYWR5IGNvbXBsZXRlIScsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IGxvd2VzdFVuZmlsbGVkID0gZ2V0TG93ZXN0VW5maWxsZWRTdWJzaGVsbEluZGV4KGhvdGVsKTtcbiAgY29uc3QgdGFyZ2V0U3ViID0gU1VCU0hFTExTW3N1YklkeF07XG4gIGNvbnN0IGJveCA9IGhvdGVsW3N1YklkeF1bYm94SWR4XTtcblxuICAvLyAxLiBQYXVsaSBFeGNsdXNpb24gY2hlY2sgaWYgYm94IGlzIGFscmVhZHkgZnVsbFxuICBpZiAoYm94LnVwICYmIGJveC5kb3duKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIHZpb2xhdGlvbjogJ1BBVUxJJyxcbiAgICAgIGV4cGVjdGVkU3Vic2hlbGxJbmRleDogbG93ZXN0VW5maWxsZWQsXG4gICAgICBtZXNzYWdlOiBgUEFVTEkgRVhDTFVTSU9OISAke3RhcmdldFN1Yi5pZH0gcm9vbSBpcyBmdWxsIChtYXggMiBvcHBvc2l0ZSBzcGlucykuYCxcbiAgICB9O1xuICB9XG5cbiAgLy8gMi4gQXVmYmF1IFByaW5jaXBsZTogY2Fubm90IHBsYWNlIGluIGEgaGlnaGVyLWVuZXJneSBzdWJzaGVsbCB3aGlsZSBhIGxvd2VyIG9uZSBpcyB1bmZpbGxlZFxuICBpZiAoc3ViSWR4ID4gbG93ZXN0VW5maWxsZWQpIHtcbiAgICBjb25zdCBleHBlY3RlZFN1YiA9IFNVQlNIRUxMU1tsb3dlc3RVbmZpbGxlZF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIHZpb2xhdGlvbjogJ0FVRkJBVScsXG4gICAgICBleHBlY3RlZFN1YnNoZWxsSW5kZXg6IGxvd2VzdFVuZmlsbGVkLFxuICAgICAgbWVzc2FnZTogYEFVRkJBVSBWSU9MQVRJT04hIEZpbGwgbG93ZXItZW5lcmd5ICR7ZXhwZWN0ZWRTdWIuaWR9IGJlZm9yZSAke3RhcmdldFN1Yi5pZH0hYCxcbiAgICB9O1xuICB9XG5cbiAgLy8gMy4gSHVuZCdzIFJ1bGU6IGlmIGJveCBhbHJlYWR5IGhhcyBcdTIxOTEsIGFsbCBib3hlcyBpbiB0aGlzIHN1YnNoZWxsIG11c3QgaGF2ZSBcdTIxOTEgYmVmb3JlIHBhaXJpbmcgXHUyMTkzXG4gIGlmIChib3gudXAgJiYgIWJveC5kb3duKSB7XG4gICAgY29uc3QgYWxsSGFsZkZpbGxlZCA9IGhvdGVsW3N1YklkeF0uZXZlcnkoKGIpID0+IGIudXApO1xuICAgIGlmICghYWxsSGFsZkZpbGxlZCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICB2aW9sYXRpb246ICdIVU5EJyxcbiAgICAgICAgZXhwZWN0ZWRTdWJzaGVsbEluZGV4OiBzdWJJZHgsXG4gICAgICAgIG1lc3NhZ2U6IGBIVU5EJ1MgUlVMRSBWSU9MQVRJT04hIEhhbGYtZmlsbCBhbGwgJHt0YXJnZXRTdWIuaWR9IHJvb21zIHdpdGggXHUyMTkxIGJlZm9yZSBwYWlyaW5nIWAsXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgdmFsaWQ6IHRydWUsXG4gICAgICBzcGluOiAnZG93bicsXG4gICAgICBtZXNzYWdlOiBgUGFpcmVkIFx1MjE5MyBpbiAke3RhcmdldFN1Yi5pZH0hYCxcbiAgICB9O1xuICB9XG5cbiAgLy8gRW1wdHkgYm94IG9uIHRoZSB2YWxpZCBsb3dlc3QgdW5maWxsZWQgc3Vic2hlbGwgLT4gcGxhY2UgXHUyMTkxXG4gIHJldHVybiB7XG4gICAgdmFsaWQ6IHRydWUsXG4gICAgc3BpbjogJ3VwJyxcbiAgICBtZXNzYWdlOiBgQ2hlY2tlZCBpbiBcdTIxOTEgdG8gJHt0YXJnZXRTdWIuaWR9IWAsXG4gIH07XG59XG4iLCAiY29uc3QgU1RPUkFHRV9LRVkgPSAncXVhbnR1bV9ob3RlbF9jb25jaWVyZ2Vfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZWRQcm9ncmVzcyB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBoaWdoZXN0U2hpZnQ6IG51bWJlcjtcbn1cblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlZFByb2dyZXNzID0ge1xuICBiZXN0U2NvcmU6IDAsXG4gIGhpZ2hlc3RTaGlmdDogMCxcbn07XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gc2FmZUxvY2FsU2V0KGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzYW5kYm94ZWQgaWZyYW1lIFNlY3VyaXR5RXJyb3JcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8U2F2ZWRQcm9ncmVzcz4ge1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGxldCByYXc6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGlmIChwZlN0b3JhZ2U/LmdldEl0ZW0pIHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IHBmU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICAgIHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIFByb21pc2UucmVzb2x2ZShyZXN1bHQpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCAzMDApKSxcbiAgICAgIF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSBzYWZlTG9jYWxHZXQoU1RPUkFHRV9LRVkpO1xuICAgIH1cbiAgICBpZiAoIXJhdykgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz47XG4gICAgcmV0dXJuIHtcbiAgICAgIGJlc3RTY29yZTogdHlwZW9mIHBhcnNlZC5iZXN0U2NvcmUgPT09ICdudW1iZXInID8gcGFyc2VkLmJlc3RTY29yZSA6IDAsXG4gICAgICBoaWdoZXN0U2hpZnQ6IHR5cGVvZiBwYXJzZWQuaGlnaGVzdFNoaWZ0ID09PSAnbnVtYmVyJyA/IHBhcnNlZC5oaWdoZXN0U2hpZnQgOiAwLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlUHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgY29uc3QgcGF5bG9hZCA9IEpTT04uc3RyaW5naWZ5KHByb2dyZXNzKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlPy5zZXRJdGVtKSB7XG4gICAgICB2b2lkIFByb21pc2UucmVzb2x2ZShwZlN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgcGF5bG9hZCkpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbCBmYWxsYmFja1xuICB9XG4gIHNhZmVMb2NhbFNldChTVE9SQUdFX0tFWSwgcGF5bG9hZCk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ2FaLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLElBQ0EsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBRW5CLFlBQVksT0FBcUI7QUFDL0IsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFVBQUksS0FBSyxVQUFVO0FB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
