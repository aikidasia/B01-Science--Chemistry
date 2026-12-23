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

  // ../tmp/pf-build-phaser-shim-q7aWkq/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-q7aWkq/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/CafeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    chop: "assets/audio/sfx_chop.wav",
    freeze: "assets/audio/sfx_freeze.wav",
    dissolve: "assets/audio/sfx_dissolve.wav",
    sizzle: "assets/audio/sfx_sizzle.wav",
    fizz: "assets/audio/sfx_fizz.wav",
    bell: "assets/audio/sfx_bell.wav",
    correct: "assets/audio/sfx_correct.wav",
    wrong: "assets/audio/sfx_wrong.wav",
    pop: "assets/audio/sfx_pop.wav",
    inspector: "assets/audio/sfx_inspector.wav",
    upgrade: "assets/audio/sfx_upgrade.wav"
  };
  var CafeAudio = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    unlocked = false;
    muted = false;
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
      if (!this.unlocked) {
        this.unlocked = true;
        this.preloadSfx();
        this.startBgm();
      } else if (this.bgm && !this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_PATHS).forEach((key) => {
        fetch(SFX_PATHS[key]).then((res) => res.arrayBuffer()).then((buf) => ctx.decodeAudioData(buf)).then((decoded) => this.buffers.set(key, decoded)).catch(() => {
        });
      });
    }
    startBgm() {
      if (!this.bgm) {
        const el = new Audio("assets/audio/bgm_cafe.mp3");
        el.loop = true;
        el.volume = 0.28;
        this.bgm = el;
      }
      if (!this.muted) {
        this.bgm.play().catch(() => {
        });
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgm) {
        if (this.muted) {
          this.bgm.pause();
        } else {
          this.bgm.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    play(key, volume = 0.7) {
      if (this.muted || !this.ctx) return;
      const buffer = this.buffers.get(key);
      if (!buffer) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buffer;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };
  var cafeAudio = new CafeAudio();

  // src/data.ts
  var INGREDIENTS = {
    fruit: {
      id: "fruit",
      label: "Fresh Fruit",
      shortLabel: "Fruit",
      icon: "assets/sprites/dish_crate.png",
      tint: 15680580
    },
    sugar: {
      id: "sugar",
      label: "Raw Sugar",
      shortLabel: "Sugar",
      icon: "assets/sprites/dish_sugarwater.png",
      tint: 3718648
    },
    dough: {
      id: "dough",
      label: "Yeast Dough",
      shortLabel: "Dough",
      icon: "assets/sprites/dish_bread.png",
      tint: 16096779
    },
    lemon_soda: {
      id: "lemon_soda",
      label: "Lemon + Soda",
      shortLabel: "Lemon+Soda",
      icon: "assets/sprites/dish_lemonade.png",
      tint: 15381256
    }
  };
  var DISHES = {
    sliced_fruit: {
      id: "sliced_fruit",
      name: "Sliced Fruit",
      changeType: "physical",
      ingredient: "fruit",
      station: "prep_chop",
      stationShort: "Chop",
      icon: "assets/sprites/dish_fruit.png",
      clues: ["Shape Changed", "Same Substance"],
      clueCallout: "SHAPE ONLY! PHYSICAL!",
      baseScore: 100
    },
    berry_icepop: {
      id: "berry_icepop",
      name: "Berry Ice Pop",
      changeType: "physical",
      ingredient: "fruit",
      station: "prep_freeze",
      stationShort: "Freeze",
      icon: "assets/sprites/dish_icepop.png",
      clues: ["State Change", "Reversible"],
      clueCallout: "STATE CHANGE! PHYSICAL!",
      baseScore: 110
    },
    sugar_water: {
      id: "sugar_water",
      name: "Sugar Water",
      changeType: "physical",
      ingredient: "sugar",
      station: "prep_dissolve",
      stationShort: "Dissolve",
      icon: "assets/sprites/dish_sugarwater.png",
      clues: ["Dissolved Mix", "Reversible"],
      clueCallout: "DISSOLVED! PHYSICAL!",
      baseScore: 110
    },
    caramel_sugar: {
      id: "caramel_sugar",
      name: "Caramelized Sugar",
      changeType: "chemical",
      ingredient: "sugar",
      station: "prep_caramelize",
      stationShort: "Caramelize",
      icon: "assets/sprites/dish_caramel.png",
      clues: ["Color Shift", "Sweet Odor", "Heat"],
      clueCallout: "COLOR SHIFT + ODOR! CHEMICAL!",
      baseScore: 140
    },
    baked_bread: {
      id: "baked_bread",
      name: "Baked Bread",
      changeType: "chemical",
      ingredient: "dough",
      station: "prep_bake",
      stationShort: "Ferment/Bake",
      icon: "assets/sprites/dish_bread.png",
      clues: ["Gas Bubbles", "Golden Crust", "Warm Aroma"],
      clueCallout: "RISING GAS + AROMA! CHEMICAL!",
      baseScore: 140
    },
    fizzy_lemonade: {
      id: "fizzy_lemonade",
      name: "Fizzy Lemonade",
      changeType: "chemical",
      ingredient: "lemon_soda",
      station: "prep_react",
      stationShort: "Acid-Base",
      icon: "assets/sprites/dish_lemonade.png",
      clues: ["CO\u2082 Gas Bubbles", "Fizzing Reaction"],
      clueCallout: "CO\u2082 GAS BUBBLES! CHEMICAL!",
      baseScore: 150
    }
  };
  var DISH_LIST = Object.values(DISHES);
  function resolveRecipe(ingredient, station) {
    for (const dish of DISH_LIST) {
      if (dish.ingredient === ingredient && dish.station === station) {
        return dish.id;
      }
    }
    return "scrap";
  }
  var UPGRADES = [
    {
      id: "auto_stirrer",
      name: "Auto-Stirrer",
      icon: "\u{1F300}",
      description: "Prep stations finish 35% faster per level!",
      maxLevel: 3,
      baseCost: 2,
      costStep: 1
    },
    {
      id: "speed_boots",
      name: "Lab Speed Boots",
      icon: "\u{1F45F}",
      description: "Chef zips across the caf\xE9 18% faster per level!",
      maxLevel: 3,
      baseCost: 2,
      costStep: 1
    },
    {
      id: "warming_lamps",
      name: "Warming Lamps",
      icon: "\u{1F4A1}",
      description: "Diners wait 25% longer before losing patience!",
      maxLevel: 2,
      baseCost: 3,
      costStep: 2
    },
    {
      id: "catalyst_flask",
      name: "Catalyst Flask",
      icon: "\u2697\uFE0F",
      description: "+50 bonus points on every dish served!",
      maxLevel: 2,
      baseCost: 3,
      costStep: 2
    }
  ];
  var TRIVIA_QUESTIONS = [
    {
      prompt: "Melting butter in a warm pan turns it from solid to liquid. What kind of change is this?",
      answer: "physical",
      explanation: "Melting only changes the state of matter \u2014 cooling it turns it right back into solid butter!"
    },
    {
      prompt: "Mixing baking soda into lemon juice produces rapid fizzing CO\u2082 gas bubbles!",
      answer: "chemical",
      explanation: "New gas bubbles forming from an acid-base reaction prove a brand-new substance was created."
    },
    {
      prompt: "Chopping fresh apples and kiwi into bite-sized fruit salad slices.",
      answer: "physical",
      explanation: "Cutting only changes the size and shape \u2014 the fruit is still the exact same substance."
    },
    {
      prompt: "Heating white sugar until it turns glossy amber brown and smells like sweet caramel.",
      answer: "chemical",
      explanation: "Caramelization causes a permanent color shift and new odor \u2014 heat broke sugar into new compounds!"
    },
    {
      prompt: "Dissolving a spoonful of sugar into a glass of clear water.",
      answer: "physical",
      explanation: "Dissolving forms a mixture. If you evaporate the water, the sugar crystals stay behind!"
    },
    {
      prompt: "Yeast dough rising and baking into a golden-brown crusty loaf of bread.",
      answer: "chemical",
      explanation: "Fermentation produces CO\u2082 gas bubbles and baking creates a new golden crust and aroma."
    },
    {
      prompt: "Freezing berry juice in a mold to make a solid ice pop.",
      answer: "physical",
      explanation: "Freezing is a reversible state change from liquid to solid \u2014 no new substance forms."
    },
    {
      prompt: "Toasting a marshmallow over heat until its surface turns crisp brown and toasty.",
      answer: "chemical",
      explanation: "Browning and roasting aroma signal an irreversible chemical reaction!"
    },
    {
      prompt: "Tossing lettuce, tomatoes, and cucumbers together in a salad bowl.",
      answer: "physical",
      explanation: "A tossed salad is a physical mixture \u2014 each ingredient keeps its own properties."
    },
    {
      prompt: "An iron skillet left wet overnight develops reddish-brown rust spots.",
      answer: "chemical",
      explanation: "Iron reacts with oxygen and water to form iron oxide (rust), a completely new substance."
    },
    {
      prompt: "Boiling a kettle of water so steam rises into the air.",
      answer: "physical",
      explanation: "Boiling changes liquid water into water vapor (gas), which is still H\u2082O!"
    },
    {
      prompt: "Milk left out of the fridge turns sour, smells tangy, and forms curds.",
      answer: "chemical",
      explanation: "Bacteria convert milk sugars into acid \u2014 new odor and solid curds prove a chemical change!"
    }
  ];

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var platform = {
    async loadBestScore() {
      try {
        if (window.pillowfort?.storage) {
          const val = await Promise.race([
            window.pillowfort.storage.get("best_score", 0),
            new Promise((resolve) => setTimeout(() => resolve(0), 600))
          ]);
          return typeof val === "number" && Number.isFinite(val) ? val : 0;
        }
        const raw = window.localStorage?.getItem("kitchen_alchemy_best");
        return raw ? Number(raw) || 0 : 0;
      } catch {
        const mem = memoryStore.get("best_score");
        return mem ? Number(mem) || 0 : 0;
      }
    },
    async saveBestScore(score) {
      try {
        if (window.pillowfort?.storage) {
          await window.pillowfort.storage.set("best_score", score);
          return;
        }
        window.localStorage?.setItem("kitchen_alchemy_best", String(score));
      } catch {
        memoryStore.set("best_score", String(score));
      }
    }
  };

  // src/ui.ts
  var CafeUI = class {
    cb;
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    hudStreakPill = document.getElementById("hud-streak-pill");
    hudLives = document.getElementById("hud-lives");
    hudTokens = document.getElementById("hud-tokens");
    ordersStrip = document.getElementById("orders-strip");
    carryingPill = document.getElementById("carrying-pill");
    controlsHint = document.getElementById("controls-hint");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    titleControlsNote = document.getElementById("title-controls-note");
    btnMute = document.getElementById("btn-mute");
    btnOpenUpgrades = document.getElementById("btn-open-upgrades");
    inspectionModal = document.getElementById("inspection-modal");
    inspectionQuestion = document.getElementById("inspection-question");
    inspectionChoices = document.getElementById("inspection-choices");
    btnAnsPhysical = document.getElementById("btn-ans-physical");
    btnAnsChemical = document.getElementById("btn-ans-chemical");
    inspectionFeedback = document.getElementById("inspection-feedback");
    btnInspectionContinue = document.getElementById("btn-inspection-continue");
    upgradeModal = document.getElementById("upgrade-modal");
    upgradeTokenCount = document.getElementById("upgrade-token-count");
    upgradesGrid = document.getElementById("upgrades-grid");
    btnCloseUpgrades = document.getElementById("btn-close-upgrades");
    gameoverOverlay = document.getElementById("gameover-overlay");
    sumScore = document.getElementById("sum-score");
    sumBest = document.getElementById("sum-best");
    sumServed = document.getElementById("sum-served");
    sumInspections = document.getElementById("sum-inspections");
    btnRestart = document.getElementById("btn-restart-game");
    constructor(cb) {
      this.cb = cb;
      this.updateDeviceHints();
      this.bindEvents();
    }
    updateDeviceHints() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.controlsHint.textContent = "Tap any ingredient, station, or counter!";
        this.titleControlsNote.innerHTML = "<strong>Tap any ingredient crate</strong>, then <strong>tap a Physical or Chemical station</strong>, then <strong>tap Serve</strong>!";
      }
    }
    ready = false;
    bindEvents() {
      this.btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        if (this.ready) this.cb.onStartGame();
      });
      this.titleOverlay.addEventListener("click", () => {
        if (this.ready && !this.titleOverlay.classList.contains("hidden")) {
          this.cb.onStartGame();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.ready && !this.titleOverlay.classList.contains("hidden") && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          this.cb.onStartGame();
        }
      });
      this.btnRestart.addEventListener("click", () => this.cb.onRestartGame());
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.btnOpenUpgrades.addEventListener("click", () => this.cb.onOpenUpgrades());
      this.btnCloseUpgrades.addEventListener("click", () => this.cb.onCloseUpgrades());
      this.btnAnsPhysical.addEventListener("click", () => this.handleInspectionChoice("physical"));
      this.btnAnsChemical.addEventListener("click", () => this.handleInspectionChoice("chemical"));
      this.btnInspectionContinue.addEventListener("click", () => {
        this.inspectionModal.classList.add("hidden");
        this.cb.onContinueAfterInspection();
      });
    }
    setReady() {
      this.ready = true;
      this.btnStart.disabled = false;
      this.btnStart.textContent = "PLAY!";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.inspectionModal.classList.add("hidden");
      this.upgradeModal.classList.add("hidden");
      this.gameoverOverlay.classList.add("hidden");
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.inspectionModal.classList.add("hidden");
      this.upgradeModal.classList.add("hidden");
      this.gameoverOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
    }
    updateStats(score, streak, lives, maxLives, tokens) {
      this.hudScore.textContent = String(score);
      const mult = Math.min(5, 1 + Math.floor(streak / 2));
      this.hudStreak.textContent = `x${mult}`;
      if (mult >= 2) {
        this.hudStreakPill.classList.add("hot");
      } else {
        this.hudStreakPill.classList.remove("hot");
      }
      const hearts = "\u2764\uFE0F".repeat(Math.max(0, lives)) + "\u{1F90D}".repeat(Math.max(0, maxLives - lives));
      this.hudLives.textContent = hearts;
      this.hudTokens.textContent = String(tokens);
    }
    updateCarrying(item) {
      if (!item) {
        this.carryingPill.innerHTML = `<span id="carrying-label">Hands: Empty \u2014 Grab an ingredient!</span>`;
        return;
      }
      const tag = item.kind === "dish" ? item.id === "scrap" ? " (Recycle it!)" : " \u2014 Take to SERVE!" : " \u2014 Take to a Prep Station!";
      this.carryingPill.innerHTML = `<img src="${item.icon}" alt="" /><span>Holding: <strong>${item.label}</strong>${tag}</span>`;
    }
    renderOrders(orders) {
      this.ordersStrip.innerHTML = "";
      for (const order of orders) {
        const def = DISHES[order.dishId];
        if (!def) continue;
        const pct = Math.max(0, Math.min(100, order.patience / order.maxPatience * 100));
        const barColor = pct > 50 ? "#22c55e" : pct > 25 ? "#f59e0b" : "#ef4444";
        const ing = INGREDIENTS[def.ingredient];
        const card = document.createElement("div");
        card.className = `order-card ${order.hideTypeBadge ? "" : def.changeType}${pct < 25 ? " urgent" : ""}`;
        const badgeHtml = order.hideTypeBadge ? `<span class="order-badge mystery">? Type</span>` : `<span class="order-badge ${def.changeType}">${def.changeType === "physical" ? "\u2744\uFE0F Phys" : "\u{1F525} Chem"}</span>`;
        card.innerHTML = `
        <div class="order-header">
          <img class="order-dish-img" src="${def.icon}" alt="${def.name}" />
          <div class="order-title-col">
            <div class="order-dish-name">${def.name}</div>
            <div class="order-meta-row">
              ${badgeHtml}
              <span class="order-hint">${ing.shortLabel}</span>
            </div>
          </div>
        </div>
        <div class="patience-track">
          <div class="patience-fill" style="width:${pct.toFixed(1)}%; background:${barColor};"></div>
        </div>
      `;
        this.ordersStrip.appendChild(card);
      }
    }
    showInspection(q) {
      this.inspectionQuestion.textContent = q.prompt;
      this.inspectionChoices.classList.remove("hidden");
      this.inspectionFeedback.classList.add("hidden");
      this.btnInspectionContinue.classList.add("hidden");
      this.btnAnsPhysical.disabled = false;
      this.btnAnsChemical.disabled = false;
      this.inspectionModal.classList.remove("hidden");
    }
    handleInspectionChoice(choice) {
      this.btnAnsPhysical.disabled = true;
      this.btnAnsChemical.disabled = true;
      const result = this.cb.onAnswerInspection(choice);
      this.inspectionChoices.classList.add("hidden");
      this.inspectionFeedback.className = `inspection-feedback ${result.correct ? "correct" : "wrong"}`;
      this.inspectionFeedback.innerHTML = result.correct ? `<strong>\u2705 Spot-Check Passed! (+250 pts, +2 \u267B\uFE0F Tokens)</strong><br/>${result.explanation}` : `<strong>\u{1F52C} Science Note:</strong><br/>${result.explanation}`;
      this.inspectionFeedback.classList.remove("hidden");
      this.btnInspectionContinue.classList.remove("hidden");
    }
    showUpgrades(tokens, levels) {
      this.upgradeTokenCount.textContent = String(tokens);
      this.upgradesGrid.innerHTML = "";
      for (const def of UPGRADES) {
        const lv = levels[def.id] || 0;
        const maxed = lv >= def.maxLevel;
        const cost = def.baseCost + lv * def.costStep;
        const canAfford = !maxed && tokens >= cost;
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
        <div>
          <div class="upgrade-card-title">
            <span>${def.icon} ${def.name}</span>
            <span style="font-size:13px; color:#b45309;">Lv ${lv}/${def.maxLevel}</span>
          </div>
          <div class="upgrade-card-desc">${def.description}</div>
        </div>
        <button class="upgrade-buy-btn" ${canAfford ? "" : "disabled"}>
          ${maxed ? "MAXED!" : `Upgrade (${cost} \u267B\uFE0F)`}
        </button>
      `;
        const btn = card.querySelector("button");
        if (canAfford) {
          btn.addEventListener("click", () => this.cb.onBuyUpgrade(def.id));
        }
        this.upgradesGrid.appendChild(card);
      }
      this.upgradeModal.classList.remove("hidden");
    }
    hideUpgrades() {
      this.upgradeModal.classList.add("hidden");
    }
    showGameOver(score, bestScore, served, inspections) {
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.inspectionModal.classList.add("hidden");
      this.upgradeModal.classList.add("hidden");
      this.sumScore.textContent = String(score);
      this.sumBest.textContent = String(bestScore);
      this.sumServed.textContent = String(served);
      this.sumInspections.textContent = String(inspections);
      this.gameoverOverlay.classList.remove("hidden");
    }
  };

  // src/CafeScene.ts
  var LOGICAL_W = 960;
  var LOGICAL_H = 540;
  var CafeScene = class extends import_phaser.default.Scene {
    ui;
    screen = "title";
    // World container & tiled floor
    floorTile;
    worldContainer;
    worldScale = 1;
    worldOffsetX = 0;
    worldOffsetY = 0;
    // Entities
    chef;
    chefShadow;
    carriedIcon;
    inspectorSprite;
    stations = [];
    vfxContainer;
    // Player state
    chefX = 480;
    chefY = 305;
    chefFacingRight = true;
    carrying = null;
    targetStation = null;
    moveTarget = null;
    nearestStation = null;
    // Keyboard
    cursors;
    keys;
    gamepadInteractLatch = false;
    // Game progression & scoring
    score = 0;
    bestScore = 0;
    streak = 0;
    maxStreak = 0;
    lives = 5;
    maxLives = 5;
    tokens = 0;
    dishesServed = 0;
    inspectionsPassed = 0;
    nextOrderUid = 1;
    orders = [];
    orderSpawnTimer = 0;
    ordersRenderAccum = 0;
    inspectionCooldown = 38;
    dishesSinceInspection = 0;
    currentTrivia = null;
    usedTriviaIndices = /* @__PURE__ */ new Set();
    // Upgrades
    upgradeLevels = {
      auto_stirrer: 0,
      speed_boots: 0,
      warming_lamps: 0,
      catalyst_flask: 0
    };
    // Lifecycle flag
    resizeHandler;
    constructor() {
      super("CafeScene");
    }
    preload() {
      this.load.image("cafe_tile", "assets/backgrounds/cafe_tile.png");
      this.load.image("chef_idle", "assets/sprites/chef.png");
      this.load.spritesheet("chef_walk", "assets/sprites/chef_walk_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.image("inspector", "assets/sprites/inspector.png");
      this.load.spritesheet("stations_physical", "assets/sprites/stations_physical_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("stations_chemical", "assets/sprites/stations_chemical_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("stations_utility", "assets/sprites/stations_utility_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("dish_fruit", "assets/sprites/dish_fruit.png");
      this.load.image("dish_icepop", "assets/sprites/dish_icepop.png");
      this.load.image("dish_sugarwater", "assets/sprites/dish_sugarwater.png");
      this.load.image("dish_crate", "assets/sprites/dish_crate.png");
      this.load.image("dish_caramel", "assets/sprites/dish_caramel.png");
      this.load.image("dish_bread", "assets/sprites/dish_bread.png");
      this.load.image("dish_lemonade", "assets/sprites/dish_lemonade.png");
      this.load.image("dish_scrap", "assets/sprites/dish_scrap.png");
    }
    create() {
      this.screen = "title";
      this.stations = [];
      this.orders = [];
      this.carrying = null;
      this.targetStation = null;
      this.moveTarget = null;
      this.nearestStation = null;
      this.chefX = 480;
      this.chefY = 305;
      if (!this.textures.exists("soft_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(16, 16, 16);
        g.generateTexture("soft_dot", 32, 32);
        g.destroy();
      }
      if (!this.anims.exists("chef_run")) {
        this.anims.create({
          key: "chef_run",
          frames: this.anims.generateFrameNumbers("chef_walk", { start: 0, end: 11 }),
          frameRate: 12,
          repeat: -1
        });
      }
      this.floorTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "cafe_tile").setOrigin(0, 0);
      this.floorTile.setTileScale(0.32, 0.32);
      this.worldContainer = this.add.container(0, 0);
      this.buildCafeRoom();
      this.buildStations();
      this.buildCharacters();
      this.vfxContainer = this.add.container(0, 0);
      this.worldContainer.add(this.vfxContainer);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          e: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE)
        };
        this.keys.space.on("down", () => this.onInteractInput());
        this.keys.e.on("down", () => this.onInteractInput());
      }
      this.input.on("pointerdown", (pointer) => {
        cafeAudio.unlock();
        if (this.screen !== "playing") return;
        const wx = (pointer.x - this.worldOffsetX) / this.worldScale;
        const wy = (pointer.y - this.worldOffsetY) / this.worldScale;
        let clicked = null;
        let bestDist = 74;
        for (const st of this.stations) {
          const d = import_phaser.default.Math.Distance.Between(wx, wy, st.x, st.y);
          if (d < bestDist) {
            bestDist = d;
            clicked = st;
          }
        }
        if (clicked) {
          this.targetStation = clicked;
          this.moveTarget = this.getApproachPoint(clicked);
          this.spawnTapRipple(clicked.x, clicked.y, clicked.zone === "chemical" ? 16347926 : 959977);
        } else {
          this.targetStation = null;
          this.moveTarget = {
            x: import_phaser.default.Math.Clamp(wx, 210, 750),
            y: import_phaser.default.Math.Clamp(wy, 195, 420)
          };
          this.spawnTapRipple(this.moveTarget.x, this.moveTarget.y, 4860438);
        }
      });
      this.layoutViewport();
      this.resizeHandler = () => this.layoutViewport();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.ui = new CafeUI({
        onStartGame: () => this.startGame(),
        onRestartGame: () => this.startGame(),
        onToggleMute: () => {
          cafeAudio.unlock();
          return cafeAudio.toggleMute();
        },
        onOpenUpgrades: () => this.openUpgrades(),
        onCloseUpgrades: () => this.closeUpgrades(),
        onBuyUpgrade: (id) => this.buyUpgrade(id),
        onAnswerInspection: (choice) => this.answerInspection(choice),
        onContinueAfterInspection: () => this.resumeFromInspection()
      });
      platform.loadBestScore().then((best) => {
        this.bestScore = best;
      });
      this.ui.showTitle();
      this.ui.setReady();
    }
    layoutViewport() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.floorTile.setSize(w, h);
      const padTop = Math.min(82, Math.max(58, h * 0.14));
      const padBottom = Math.min(54, Math.max(46, h * 0.11));
      const availW = Math.max(320, w - 16);
      const availH = Math.max(220, h - padTop - padBottom);
      this.worldScale = Math.min(availW / LOGICAL_W, availH / LOGICAL_H);
      this.worldOffsetX = (w - LOGICAL_W * this.worldScale) * 0.5;
      this.worldOffsetY = padTop + (availH - LOGICAL_H * this.worldScale) * 0.5;
      this.worldContainer.setScale(this.worldScale);
      this.worldContainer.setPosition(this.worldOffsetX, this.worldOffsetY);
    }
    buildCafeRoom() {
      const g = this.add.graphics();
      g.fillStyle(16708551, 0.55);
      g.fillRoundedRect(46, 78, 868, 444, 26);
      g.lineStyle(5, 4860438, 0.9);
      g.strokeRoundedRect(46, 78, 868, 444, 26);
      g.fillStyle(12248829, 0.62);
      g.fillRoundedRect(64, 152, 152, 352, 18);
      g.lineStyle(3, 165063, 0.9);
      g.strokeRoundedRect(64, 152, 152, 352, 18);
      g.fillStyle(16701354, 0.65);
      g.fillRoundedRect(744, 152, 152, 352, 18);
      g.lineStyle(3, 15357964, 0.9);
      g.strokeRoundedRect(744, 152, 152, 352, 18);
      g.fillStyle(16639626, 0.6);
      g.fillRoundedRect(246, 420, 468, 86, 16);
      g.lineStyle(3, 9584654, 0.8);
      g.strokeRoundedRect(246, 420, 468, 86, 16);
      this.worldContainer.add(g);
      const physHeader = this.add.text(140, 168, "\u2744\uFE0F PHYSICAL", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "18px",
        color: "#0369a1",
        stroke: "#ffffff",
        strokeThickness: 4
      }).setOrigin(0.5);
      const chemHeader = this.add.text(820, 168, "\u{1F525} CHEMICAL", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "18px",
        color: "#c2410c",
        stroke: "#ffffff",
        strokeThickness: 4
      }).setOrigin(0.5);
      const pantryHeader = this.add.text(480, 431, "INGREDIENT PANTRY", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "13px",
        color: "#78350f",
        stroke: "#fffbeb",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.worldContainer.add([physHeader, chemHeader, pantryHeader]);
    }
    buildStations() {
      this.addStation("serve", "SERVE", "Order Window", 330, 130, "utility", "stations_utility", 0, 0.31);
      this.addStation("recycle", "RECYCLE", "+1 \u267B\uFE0F Token", 515, 130, "utility", "stations_utility", 1, 0.28);
      this.addStation("workbench", "WORKBENCH", "Upgrades", 675, 130, "utility", "stations_utility", 2, 0.31);
      this.addStation("prep_chop", "CHOP", "Physical", 140, 232, "physical", "stations_physical", 0, 0.31);
      this.addStation("prep_freeze", "FREEZE", "Physical", 140, 340, "physical", "stations_physical", 1, 0.31);
      this.addStation("prep_dissolve", "DISSOLVE", "Physical", 140, 448, "physical", "stations_physical", 2, 0.31);
      this.addStation("prep_caramelize", "CARAMELIZE", "Chemical", 820, 232, "chemical", "stations_chemical", 0, 0.31);
      this.addStation("prep_bake", "FERMENT/BAKE", "Chemical", 820, 340, "chemical", "stations_chemical", 1, 0.31);
      this.addStation("prep_react", "ACID-BASE", "Chemical", 820, 448, "chemical", "stations_chemical", 2, 0.31);
      this.addStation("pantry_fruit", "FRUIT", "Raw Crate", 308, 464, "pantry", "dish_crate", void 0, 0.24);
      this.addStation("pantry_sugar", "SUGAR", "Raw Jar", 422, 464, "pantry", "dish_sugarwater", void 0, 0.24);
      this.addStation("pantry_dough", "DOUGH", "Flour+Yeast", 538, 464, "pantry", "dish_bread", void 0, 0.24);
      this.addStation("pantry_lemon", "LEMON+SODA", "Acid+Base", 652, 464, "pantry", "dish_lemonade", void 0, 0.24);
    }
    addStation(kind, label, sublabel, x, y, zone, texture, frame, scale) {
      const highlight = this.add.graphics();
      highlight.setVisible(false);
      const originY = zone === "pantry" ? 0.5 : 0.78;
      const sprite = this.add.image(x, y, texture, frame).setScale(scale).setOrigin(0.5, originY);
      const badgeColor = zone === "physical" ? 223649 : zone === "chemical" ? 12730636 : zone === "pantry" ? 7877903 : 4153874;
      const labelY = zone === "pantry" ? y + 28 : y + 40;
      const labelBg = this.add.rectangle(x, labelY, Math.max(76, label.length * 8.5 + 16), 20, badgeColor, 0.95);
      labelBg.setStrokeStyle(2, 4860438);
      const labelText = this.add.text(x, labelY, label, {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "12px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.worldContainer.add([highlight, sprite, labelBg, labelText]);
      const entity = {
        kind,
        label,
        sublabel,
        x,
        y,
        zone,
        sprite,
        highlight,
        labelBg,
        labelText,
        busy: false,
        progress: 0,
        duration: 2.2,
        inputIngredient: null,
        readyDish: null,
        vfxTimer: 0
      };
      if (zone === "physical" || zone === "chemical") {
        const progressBg = this.add.rectangle(x, y - 38, 72, 10, 4860438, 0.9).setVisible(false);
        const progressFill = this.add.rectangle(x - 34, y - 38, 0, 6, zone === "chemical" ? 16347926 : 3718648, 1).setOrigin(0, 0.5).setVisible(false);
        const itemIcon = this.add.image(x, y - 16, "dish_fruit").setScale(0.18).setVisible(false);
        this.worldContainer.add([progressBg, progressFill, itemIcon]);
        entity.progressBg = progressBg;
        entity.progressFill = progressFill;
        entity.itemIcon = itemIcon;
      }
      this.stations.push(entity);
    }
    buildCharacters() {
      this.inspectorSprite = this.add.image(330, 88, "inspector").setScale(0.32).setOrigin(0.5).setVisible(false);
      this.worldContainer.add(this.inspectorSprite);
      this.chefShadow = this.add.ellipse(this.chefX, this.chefY + 34, 48, 18, 4860438, 0.28);
      this.chef = this.add.sprite(this.chefX, this.chefY, "chef_idle").setScale(0.34).setOrigin(0.5);
      this.carriedIcon = this.add.image(this.chefX + 26, this.chefY - 12, "dish_fruit").setScale(0.18).setVisible(false);
      this.worldContainer.add([this.chefShadow, this.chef, this.carriedIcon]);
    }
    startGame() {
      cafeAudio.unlock();
      cafeAudio.play("bell", 0.6);
      this.screen = "playing";
      this.score = 0;
      this.streak = 0;
      this.maxStreak = 0;
      this.lives = this.maxLives;
      this.tokens = 0;
      this.dishesServed = 0;
      this.inspectionsPassed = 0;
      this.orders = [];
      this.carrying = null;
      this.targetStation = null;
      this.moveTarget = null;
      this.chefX = 480;
      this.chefY = 305;
      this.orderSpawnTimer = 0.5;
      this.inspectionCooldown = 36;
      this.dishesSinceInspection = 0;
      this.usedTriviaIndices.clear();
      this.upgradeLevels = {
        auto_stirrer: 0,
        speed_boots: 0,
        warming_lamps: 0,
        catalyst_flask: 0
      };
      for (const st of this.stations) {
        st.busy = false;
        st.progress = 0;
        st.inputIngredient = null;
        st.readyDish = null;
        st.progressBg?.setVisible(false);
        st.progressFill?.setVisible(false);
        st.itemIcon?.setVisible(false);
      }
      this.inspectorSprite.setVisible(false);
      this.carriedIcon.setVisible(false);
      this.spawnOrder("sliced_fruit");
      this.spawnOrder("caramel_sugar");
      this.ui.showPlaying();
      this.syncHUD();
      this.ui.renderOrders(this.orders);
    }
    getApproachPoint(st) {
      if (st.zone === "physical") return { x: st.x + 86, y: st.y };
      if (st.zone === "chemical") return { x: st.x - 86, y: st.y };
      if (st.zone === "pantry") return { x: st.x, y: st.y - 68 };
      return { x: st.x, y: st.y + 72 };
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.screen === "title") {
        const t = (this.time.now || 0) * 2e-3;
        this.chef.setPosition(480 + Math.sin(t) * 26, 305 + Math.cos(t * 1.4) * 8);
        this.chefShadow.setPosition(this.chef.x, this.chef.y + 34);
        this.chef.setFlipX(Math.cos(t) < 0);
        if (!this.chef.anims.isPlaying) {
          this.chef.play("chef_run", true);
        }
        return;
      }
      if (this.screen !== "playing") {
        if (this.chef.anims.isPlaying) {
          this.chef.stop();
          this.chef.setTexture("chef_idle");
        }
        return;
      }
      this.updateMovement(dt);
      this.updateNearestStation();
      this.updateStations(dt);
      this.updateOrders(dt);
      this.updateInspectionTimer(dt);
    }
    updateMovement(dt) {
      let vx = 0;
      let vy = 0;
      if (this.cursors && this.keys) {
        if (this.cursors.left.isDown || this.keys.a.isDown) vx -= 1;
        if (this.cursors.right.isDown || this.keys.d.isDown) vx += 1;
        if (this.cursors.up.isDown || this.keys.w.isDown) vy -= 1;
        if (this.cursors.down.isDown || this.keys.s.isDown) vy += 1;
      }
      const pads = navigator.getGamepads?.();
      const pad = pads ? pads[0] : null;
      if (pad) {
        const ax = pad.axes[0] || 0;
        const ay = pad.axes[1] || 0;
        if (Math.abs(ax) > 0.25) vx += ax;
        if (Math.abs(ay) > 0.25) vy += ay;
        if (pad.buttons[14]?.pressed) vx -= 1;
        if (pad.buttons[15]?.pressed) vx += 1;
        if (pad.buttons[12]?.pressed) vy -= 1;
        if (pad.buttons[13]?.pressed) vy += 1;
        const interactPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
        if (interactPressed && !this.gamepadInteractLatch) {
          this.onInteractInput();
        }
        this.gamepadInteractLatch = interactPressed;
      }
      const baseSpeed = 285 * (1 + this.upgradeLevels.speed_boots * 0.18);
      if (vx !== 0 || vy !== 0) {
        this.moveTarget = null;
        this.targetStation = null;
        const len = Math.hypot(vx, vy);
        vx /= len;
        vy /= len;
        this.chefX += vx * baseSpeed * dt;
        this.chefY += vy * baseSpeed * dt;
      } else if (this.moveTarget) {
        const dx = this.moveTarget.x - this.chefX;
        const dy = this.moveTarget.y - this.chefY;
        const dist = Math.hypot(dx, dy);
        if (dist <= 10) {
          this.chefX = this.moveTarget.x;
          this.chefY = this.moveTarget.y;
          this.moveTarget = null;
          if (this.targetStation) {
            const st = this.targetStation;
            this.targetStation = null;
            this.interactWithStation(st);
          }
        } else {
          vx = dx / dist;
          vy = dy / dist;
          const step = Math.min(dist, baseSpeed * dt);
          this.chefX += vx * step;
          this.chefY += vy * step;
        }
      }
      this.chefX = import_phaser.default.Math.Clamp(this.chefX, 224, 736);
      this.chefY = import_phaser.default.Math.Clamp(this.chefY, 198, 398);
      const moving = Math.hypot(vx, vy) > 0.05;
      if (Math.abs(vx) > 0.05) {
        this.chefFacingRight = vx > 0;
      }
      this.chef.setPosition(this.chefX, this.chefY);
      this.chefShadow.setPosition(this.chefX, this.chefY + 34);
      this.chef.setFlipX(!this.chefFacingRight);
      if (moving) {
        if (!this.chef.anims.isPlaying) {
          this.chef.play("chef_run", true);
        }
        this.chef.anims.timeScale = 1 + this.upgradeLevels.speed_boots * 0.15;
      } else if (this.chef.anims.isPlaying) {
        this.chef.stop();
        this.chef.setTexture("chef_idle");
      }
      if (this.carrying) {
        const offsetX = this.chefFacingRight ? 26 : -26;
        this.carriedIcon.setPosition(this.chefX + offsetX, this.chefY - 14);
        this.carriedIcon.setVisible(true);
      } else {
        this.carriedIcon.setVisible(false);
      }
    }
    updateNearestStation() {
      let closest = null;
      let bestDist = 115;
      for (const st of this.stations) {
        const d = import_phaser.default.Math.Distance.Between(this.chefX, this.chefY, st.x, st.y);
        if (d < bestDist) {
          bestDist = d;
          closest = st;
        }
      }
      if (this.nearestStation !== closest) {
        if (this.nearestStation) {
          this.nearestStation.highlight.setVisible(false);
        }
        this.nearestStation = closest;
        if (closest) {
          const color = closest.zone === "physical" ? 959977 : closest.zone === "chemical" ? 16347926 : 2278750;
          closest.highlight.clear();
          closest.highlight.lineStyle(4, color, 0.95);
          closest.highlight.strokeRoundedRect(closest.x - 50, closest.y - 44, 100, 88, 16);
          closest.highlight.setVisible(true);
        }
      }
    }
    onInteractInput() {
      cafeAudio.unlock();
      if (this.screen !== "playing") return;
      if (this.nearestStation) {
        this.interactWithStation(this.nearestStation);
      }
    }
    interactWithStation(st) {
      if (st.zone === "pantry") {
        const map = {
          pantry_fruit: "fruit",
          pantry_sugar: "sugar",
          pantry_dough: "dough",
          pantry_lemon: "lemon_soda"
        };
        const ingId = map[st.kind];
        if (!ingId) return;
        const ing = INGREDIENTS[ingId];
        this.carrying = { kind: "ingredient", id: ingId, label: ing.label, icon: ing.icon };
        this.carriedIcon.setTexture(this.iconPathToTextureKey(ing.icon));
        cafeAudio.play("pop", 0.65);
        this.bounceSprite(st.sprite);
        this.spawnFloatingText(st.x, st.y - 34, `Got ${ing.shortLabel}!`, "#78350f");
        this.ui.updateCarrying(this.carrying);
        return;
      }
      if (st.kind === "workbench") {
        this.openUpgrades();
        return;
      }
      if (st.kind === "recycle") {
        if (!this.carrying) {
          this.spawnFloatingText(st.x, st.y - 34, "Hands Empty!", "#4a2a16");
          return;
        }
        const isScrap = this.carrying.kind === "dish" && this.carrying.id === "scrap";
        this.carrying = null;
        this.ui.updateCarrying(null);
        this.bounceSprite(st.sprite);
        if (isScrap) {
          this.tokens += 1;
          cafeAudio.play("correct", 0.65);
          this.spawnFloatingText(st.x, st.y - 38, "+1 \u267B\uFE0F RECYCLE TOKEN!", "#15803d");
          this.spawnParticles(st.x, st.y - 10, 2278750, 10);
        } else {
          cafeAudio.play("pop", 0.5);
          this.spawnFloatingText(st.x, st.y - 38, "Cleared!", "#4a2a16");
        }
        this.syncHUD();
        return;
      }
      if (st.kind === "serve") {
        if (!this.carrying || this.carrying.kind !== "dish") {
          cafeAudio.play("wrong", 0.4);
          this.spawnFloatingText(st.x, st.y - 36, "Prep a Dish First!", "#b91c1c");
          return;
        }
        if (this.carrying.id === "scrap") {
          cafeAudio.play("wrong", 0.6);
          this.spawnFloatingText(st.x, st.y - 36, "Burnt! Take to Recycle!", "#b91c1c");
          return;
        }
        const dishId = this.carrying.id;
        const orderIdx = this.orders.findIndex((o) => o.dishId === dishId);
        if (orderIdx === -1) {
          cafeAudio.play("wrong", 0.6);
          this.spawnFloatingText(st.x, st.y - 36, "Not Ordered! Recycle it!", "#b91c1c");
          return;
        }
        const def = DISHES[dishId];
        this.orders.splice(orderIdx, 1);
        this.carrying = null;
        this.ui.updateCarrying(null);
        this.bounceSprite(st.sprite);
        this.streak += 1;
        if (this.streak > this.maxStreak) this.maxStreak = this.streak;
        const mult = Math.min(5, 1 + Math.floor(this.streak / 2));
        const bonus = this.upgradeLevels.catalyst_flask * 50;
        const earned = (def.baseScore + bonus) * mult;
        this.score += earned;
        this.dishesServed += 1;
        this.dishesSinceInspection += 1;
        if (this.dishesServed % 2 === 0) {
          this.tokens += 1;
        }
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          platform.saveBestScore(this.bestScore);
        }
        cafeAudio.play("bell", 0.65);
        cafeAudio.play("correct", 0.55);
        const accent = def.changeType === "chemical" ? "#ea580c" : "#0284c7";
        this.spawnFloatingText(st.x, st.y - 44, `+${earned}  ${def.clueCallout}`, accent);
        this.spawnParticles(st.x, st.y - 16, def.changeType === "chemical" ? 16347926 : 3718648, 14);
        this.syncHUD();
        this.ui.renderOrders(this.orders);
        if (this.orders.length === 0) {
          this.orderSpawnTimer = 0.6;
        }
        if (this.dishesSinceInspection >= 3) {
          this.dishesSinceInspection = 0;
          this.inspectionCooldown = 42;
          this.time.delayedCall(650, () => {
            if (this.screen === "playing") {
              this.triggerInspection();
            }
          });
        }
        return;
      }
      if (st.zone === "physical" || st.zone === "chemical") {
        if (st.readyDish && !this.carrying) {
          const dId = st.readyDish;
          st.readyDish = null;
          st.itemIcon?.setVisible(false);
          this.bounceSprite(st.sprite);
          if (dId === "scrap") {
            this.carrying = {
              kind: "dish",
              id: "scrap",
              label: "Scraped Debris",
              icon: "assets/sprites/dish_scrap.png"
            };
            this.carriedIcon.setTexture("dish_scrap");
            cafeAudio.play("wrong", 0.5);
            this.spawnFloatingText(st.x, st.y - 42, "Wrong Station! Recycle for \u267B\uFE0F!", "#b91c1c");
          } else {
            const def = DISHES[dId];
            this.carrying = {
              kind: "dish",
              id: dId,
              label: def.name,
              icon: def.icon,
              changeType: def.changeType
            };
            this.carriedIcon.setTexture(this.iconPathToTextureKey(def.icon));
            cafeAudio.play("pop", 0.7);
            const color = def.changeType === "chemical" ? "#ea580c" : "#0284c7";
            this.spawnFloatingText(st.x, st.y - 42, `${def.name} Ready!`, color);
          }
          this.ui.updateCarrying(this.carrying);
          return;
        }
        if (!st.busy && !st.readyDish && this.carrying && this.carrying.kind === "ingredient") {
          st.busy = true;
          st.progress = 0;
          const speedFactor = 1 + this.upgradeLevels.auto_stirrer * 0.35;
          st.duration = 2 / speedFactor;
          st.inputIngredient = this.carrying.id;
          st.vfxTimer = 0;
          this.carrying = null;
          this.ui.updateCarrying(null);
          this.bounceSprite(st.sprite);
          st.progressBg?.setVisible(true);
          st.progressFill?.setVisible(true);
          st.progressFill?.setSize(0, 6);
          if (st.kind === "prep_chop") cafeAudio.play("chop", 0.75);
          else if (st.kind === "prep_freeze") cafeAudio.play("freeze", 0.7);
          else if (st.kind === "prep_dissolve") cafeAudio.play("dissolve", 0.7);
          else if (st.kind === "prep_caramelize" || st.kind === "prep_bake") cafeAudio.play("sizzle", 0.7);
          else if (st.kind === "prep_react") cafeAudio.play("fizz", 0.75);
        }
      }
    }
    updateStations(dt) {
      for (const st of this.stations) {
        if (!st.busy) continue;
        st.progress += dt;
        st.vfxTimer += dt;
        const pct = Math.min(1, st.progress / st.duration);
        st.progressFill?.setSize(Math.round(68 * pct), 6);
        if (st.vfxTimer >= 0.24) {
          st.vfxTimer = 0;
          if (st.zone === "chemical") {
            this.spawnChemicalClueVfx(st);
          } else {
            this.spawnPhysicalClueVfx(st);
          }
        }
        if (st.progress >= st.duration) {
          st.busy = false;
          st.progressBg?.setVisible(false);
          st.progressFill?.setVisible(false);
          const result = resolveRecipe(st.inputIngredient, st.kind);
          st.inputIngredient = null;
          st.readyDish = result;
          const texKey = result === "scrap" ? "dish_scrap" : this.iconPathToTextureKey(DISHES[result].icon);
          st.itemIcon?.setTexture(texKey).setVisible(true);
          this.bounceSprite(st.sprite);
          if (result === "scrap") {
            cafeAudio.play("wrong", 0.55);
            this.spawnFloatingText(st.x, st.y - 46, "Wrong Change! Scrap!", "#dc2626");
            this.spawnParticles(st.x, st.y - 16, 5722958, 8);
          } else {
            const def = DISHES[result];
            cafeAudio.play("pop", 0.65);
            if (def.changeType === "chemical") {
              const clue = def.clues[Math.floor(Math.random() * def.clues.length)];
              this.spawnFloatingText(st.x, st.y - 46, `\u2728 ${clue}!`, "#ea580c");
              this.spawnParticles(st.x, st.y - 18, 16347926, 12);
            } else {
              this.spawnFloatingText(st.x, st.y - 46, `\u2744\uFE0F ${def.clues[0]}!`, "#0284c7");
              this.spawnParticles(st.x, st.y - 18, 3718648, 8);
            }
          }
        }
      }
    }
    spawnChemicalClueVfx(st) {
      const color = st.kind === "prep_react" ? 16436245 : st.kind === "prep_caramelize" ? 16347926 : 16486972;
      for (let i = 0; i < 3; i++) {
        const bx = st.x + import_phaser.default.Math.Between(-24, 24);
        const by = st.y - 10;
        const dot = this.add.image(bx, by, "soft_dot").setTint(color).setScale(import_phaser.default.Math.FloatBetween(0.25, 0.5));
        this.vfxContainer.add(dot);
        this.tweens.add({
          targets: dot,
          y: by - import_phaser.default.Math.Between(34, 58),
          x: bx + import_phaser.default.Math.Between(-16, 16),
          alpha: 0,
          scale: 0.08,
          duration: 520,
          ease: "Sine.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnPhysicalClueVfx(st) {
      const color = st.kind === "prep_freeze" ? 8246268 : st.kind === "prep_dissolve" ? 3718648 : 3003583;
      for (let i = 0; i < 2; i++) {
        const bx = st.x + import_phaser.default.Math.Between(-22, 22);
        const by = st.y - 8;
        const dot = this.add.image(bx, by, "soft_dot").setTint(color).setScale(0.28);
        this.vfxContainer.add(dot);
        this.tweens.add({
          targets: dot,
          y: by - import_phaser.default.Math.Between(20, 36),
          alpha: 0,
          duration: 400,
          onComplete: () => dot.destroy()
        });
      }
    }
    updateOrders(dt) {
      const patienceScale = 1 / (1 + this.upgradeLevels.warming_lamps * 0.25);
      let expired = false;
      for (let i = this.orders.length - 1; i >= 0; i--) {
        this.orders[i].patience -= dt * patienceScale;
        if (this.orders[i].patience <= 0) {
          this.orders.splice(i, 1);
          expired = true;
          this.lives -= 1;
          this.streak = 0;
          cafeAudio.play("wrong", 0.7);
          this.spawnFloatingText(330, 120, "Diner Left! -1 \u2764\uFE0F", "#dc2626");
          this.syncHUD();
          if (this.lives <= 0) {
            this.triggerGameOver();
            return;
          }
        }
      }
      this.orderSpawnTimer -= dt;
      const maxConcurrent = this.dishesServed >= 6 ? 3 : 2;
      if (this.orderSpawnTimer <= 0 && this.orders.length < maxConcurrent) {
        this.spawnOrder();
        this.orderSpawnTimer = Math.max(5.5, 9.5 - this.dishesServed * 0.25);
        expired = true;
      }
      this.ordersRenderAccum += dt;
      if (expired || this.ordersRenderAccum >= 0.15) {
        this.ordersRenderAccum = 0;
        this.ui.renderOrders(this.orders);
      }
    }
    spawnOrder(forcedId) {
      const def = forcedId ? DISHES[forcedId] : DISH_LIST[Math.floor(Math.random() * DISH_LIST.length)];
      const hideTypeBadge = this.dishesServed >= 5 && Math.random() < 0.45;
      const maxPatience = Math.max(24, 38 - Math.min(10, this.dishesServed * 0.5));
      this.orders.push({
        uid: this.nextOrderUid++,
        dishId: def.id,
        patience: maxPatience,
        maxPatience,
        hideTypeBadge
      });
    }
    updateInspectionTimer(dt) {
      this.inspectionCooldown -= dt;
      if (this.inspectionCooldown <= 0) {
        this.inspectionCooldown = 42;
        this.triggerInspection();
      }
    }
    triggerInspection() {
      if (this.screen !== "playing") return;
      this.screen = "inspection";
      this.moveTarget = null;
      this.targetStation = null;
      if (this.usedTriviaIndices.size >= TRIVIA_QUESTIONS.length) {
        this.usedTriviaIndices.clear();
      }
      let idx = Math.floor(Math.random() * TRIVIA_QUESTIONS.length);
      while (this.usedTriviaIndices.has(idx)) {
        idx = (idx + 1) % TRIVIA_QUESTIONS.length;
      }
      this.usedTriviaIndices.add(idx);
      this.currentTrivia = TRIVIA_QUESTIONS[idx];
      this.inspectorSprite.setPosition(330, 74).setVisible(true);
      this.tweens.add({
        targets: this.inspectorSprite,
        y: 96,
        duration: 280,
        ease: "Back.easeOut"
      });
      cafeAudio.play("inspector", 0.75);
      this.ui.showInspection(this.currentTrivia);
    }
    answerInspection(choice) {
      const q = this.currentTrivia;
      const correct = choice === q.answer;
      if (correct) {
        this.score += 250;
        this.tokens += 2;
        this.inspectionsPassed += 1;
        if (this.lives < this.maxLives) {
          this.lives += 1;
        }
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          platform.saveBestScore(this.bestScore);
        }
        cafeAudio.play("upgrade", 0.75);
      } else {
        cafeAudio.play("wrong", 0.65);
      }
      this.syncHUD();
      return { correct, explanation: q.explanation };
    }
    resumeFromInspection() {
      this.inspectorSprite.setVisible(false);
      this.screen = "playing";
    }
    openUpgrades() {
      if (this.screen !== "playing") return;
      cafeAudio.play("pop", 0.6);
      this.screen = "upgrades";
      this.moveTarget = null;
      this.targetStation = null;
      this.ui.showUpgrades(this.tokens, this.upgradeLevels);
    }
    closeUpgrades() {
      this.ui.hideUpgrades();
      this.screen = "playing";
    }
    buyUpgrade(id) {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return;
      const lv = this.upgradeLevels[id];
      const cost = def.baseCost + lv * def.costStep;
      if (lv >= def.maxLevel || this.tokens < cost) return;
      this.tokens -= cost;
      this.upgradeLevels[id] = lv + 1;
      cafeAudio.play("upgrade", 0.75);
      this.syncHUD();
      this.ui.showUpgrades(this.tokens, this.upgradeLevels);
    }
    triggerGameOver() {
      this.screen = "gameover";
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        platform.saveBestScore(this.bestScore);
      }
      this.ui.showGameOver(this.score, this.bestScore, this.dishesServed, this.inspectionsPassed);
    }
    syncHUD() {
      this.ui.updateStats(this.score, this.streak, this.lives, this.maxLives, this.tokens);
    }
    iconPathToTextureKey(path) {
      const file = path.split("/").pop() || "dish_fruit.png";
      return file.replace(".png", "");
    }
    bounceSprite(sprite) {
      const base = sprite.scaleX;
      this.tweens.killTweensOf(sprite);
      this.tweens.add({
        targets: sprite,
        scaleX: base * 1.12,
        scaleY: base * 0.9,
        duration: 90,
        yoyo: true,
        ease: "Quad.easeOut",
        onComplete: () => sprite.setScale(base)
      });
    }
    spawnTapRipple(x, y, color) {
      const ring = this.add.circle(x, y, 10, color, 0).setStrokeStyle(3, color, 0.9);
      this.vfxContainer.add(ring);
      this.tweens.add({
        targets: ring,
        scale: 2.8,
        alpha: 0,
        duration: 320,
        ease: "Quad.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.2, 0.2);
        const dist = import_phaser.default.Math.Between(24, 58);
        const dot = this.add.image(x, y, "soft_dot").setTint(color).setScale(import_phaser.default.Math.FloatBetween(0.25, 0.45));
        this.vfxContainer.add(dot);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist - 14,
          alpha: 0,
          scale: 0.05,
          duration: 460,
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnFloatingText(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "18px",
        color,
        stroke: "#ffffff",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.vfxContainer.add(t);
      this.tweens.add({
        targets: t,
        y: y - 44,
        alpha: 0,
        duration: 1150,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    getPublicState() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        streak: this.streak,
        maxStreak: this.maxStreak,
        lives: this.lives,
        maxLives: this.maxLives,
        tokens: this.tokens,
        dishesServed: this.dishesServed,
        inspectionsPassed: this.inspectionsPassed,
        activeOrders: this.orders.length,
        carrying: this.carrying ? this.carrying.label : null,
        player: { x: Math.round(this.chefX), y: Math.round(this.chefY) }
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const scene = new CafeScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#f5dfb8",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return scene.getPublicState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("CafeScene");
      },
      resume() {
        game.scene.resume("CafeScene");
      },
      triggerInspection() {
        scene.triggerInspection();
      },
      startGame() {
        scene.startGame();
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXE3YVdrcS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9DYWZlU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ2FmZVNjZW5lIH0gZnJvbSAnLi9DYWZlU2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBpZiBmb250cyBBUEkgaXMgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IHNjZW5lID0gbmV3IENhZmVTY2VuZSgpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZjVkZmI4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gU2FmZSBXZWJHTCBjb250ZXh0IGxvc3MgaGFuZGxpbmdcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcvcGxheXRlc3QgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRQdWJsaWNTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdDYWZlU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdDYWZlU2NlbmUnKTtcbiAgICB9LFxuICAgIHRyaWdnZXJJbnNwZWN0aW9uKCkge1xuICAgICAgc2NlbmUudHJpZ2dlckluc3BlY3Rpb24oKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbmJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBjYWZlQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERJU0hFUywgRElTSF9MSVNULCBJTkdSRURJRU5UUywgcmVzb2x2ZVJlY2lwZSwgVFJJVklBX1FVRVNUSU9OUywgVVBHUkFERVMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgcGxhdGZvcm0gfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIENhcnJpZWRJdGVtLFxuICBDaGFuZ2VUeXBlLFxuICBEaXNoSWQsXG4gIEdhbWVTY3JlZW4sXG4gIEluZ3JlZGllbnRJZCxcbiAgT3JkZXJJdGVtLFxuICBQdWJsaWNHYW1lU3RhdGUsXG4gIFN0YXRpb25LaW5kLFxuICBUcml2aWFRdWVzdGlvbixcbiAgVXBncmFkZUlkLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IENhZmVVSSB9IGZyb20gJy4vdWknO1xuXG5pbnRlcmZhY2UgU3RhdGlvbkVudGl0eSB7XG4gIGtpbmQ6IFN0YXRpb25LaW5kO1xuICBsYWJlbDogc3RyaW5nO1xuICBzdWJsYWJlbDogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgem9uZTogJ3BoeXNpY2FsJyB8ICdjaGVtaWNhbCcgfCAndXRpbGl0eScgfCAncGFudHJ5JztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGhpZ2hsaWdodDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcm9ncmVzc0JnPzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJvZ3Jlc3NGaWxsPzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgaXRlbUljb24/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIC8vIFByZXAgc3RhdGVcbiAgYnVzeTogYm9vbGVhbjtcbiAgcHJvZ3Jlc3M6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgaW5wdXRJbmdyZWRpZW50OiBJbmdyZWRpZW50SWQgfCBudWxsO1xuICByZWFkeURpc2g6IERpc2hJZCB8IG51bGw7XG4gIHZmeFRpbWVyOiBudW1iZXI7XG59XG5cbmNvbnN0IExPR0lDQUxfVyA9IDk2MDtcbmNvbnN0IExPR0lDQUxfSCA9IDU0MDtcblxuZXhwb3J0IGNsYXNzIENhZmVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgdWkhOiBDYWZlVUk7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcblxuICAvLyBXb3JsZCBjb250YWluZXIgJiB0aWxlZCBmbG9vclxuICBwcml2YXRlIGZsb29yVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHdvcmxkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB3b3JsZFNjYWxlID0gMTtcbiAgcHJpdmF0ZSB3b3JsZE9mZnNldFggPSAwO1xuICBwcml2YXRlIHdvcmxkT2Zmc2V0WSA9IDA7XG5cbiAgLy8gRW50aXRpZXNcbiAgcHJpdmF0ZSBjaGVmITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBjaGVmU2hhZG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHByaXZhdGUgY2FycmllZEljb24hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaW5zcGVjdG9yU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXRpb25zOiBTdGF0aW9uRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSB2ZnhDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIFBsYXllciBzdGF0ZVxuICBwcml2YXRlIGNoZWZYID0gNDgwO1xuICBwcml2YXRlIGNoZWZZID0gMzA1O1xuICBwcml2YXRlIGNoZWZGYWNpbmdSaWdodCA9IHRydWU7XG4gIHByaXZhdGUgY2Fycnlpbmc6IENhcnJpZWRJdGVtIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdGFyZ2V0U3RhdGlvbjogU3RhdGlvbkVudGl0eSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1vdmVUYXJnZXQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG5lYXJlc3RTdGF0aW9uOiBTdGF0aW9uRW50aXR5IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gS2V5Ym9hcmRcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgZ2FtZXBhZEludGVyYWN0TGF0Y2ggPSBmYWxzZTtcblxuICAvLyBHYW1lIHByb2dyZXNzaW9uICYgc2NvcmluZ1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgbWF4U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDU7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWF4TGl2ZXMgPSA1O1xuICBwcml2YXRlIHRva2VucyA9IDA7XG4gIHByaXZhdGUgZGlzaGVzU2VydmVkID0gMDtcbiAgcHJpdmF0ZSBpbnNwZWN0aW9uc1Bhc3NlZCA9IDA7XG4gIHByaXZhdGUgbmV4dE9yZGVyVWlkID0gMTtcbiAgcHJpdmF0ZSBvcmRlcnM6IE9yZGVySXRlbVtdID0gW107XG4gIHByaXZhdGUgb3JkZXJTcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBvcmRlcnNSZW5kZXJBY2N1bSA9IDA7XG4gIHByaXZhdGUgaW5zcGVjdGlvbkNvb2xkb3duID0gMzg7XG4gIHByaXZhdGUgZGlzaGVzU2luY2VJbnNwZWN0aW9uID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50VHJpdmlhOiBUcml2aWFRdWVzdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVzZWRUcml2aWFJbmRpY2VzID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgLy8gVXBncmFkZXNcbiAgcHJpdmF0ZSB1cGdyYWRlTGV2ZWxzOiBSZWNvcmQ8VXBncmFkZUlkLCBudW1iZXI+ID0ge1xuICAgIGF1dG9fc3RpcnJlcjogMCxcbiAgICBzcGVlZF9ib290czogMCxcbiAgICB3YXJtaW5nX2xhbXBzOiAwLFxuICAgIGNhdGFseXN0X2ZsYXNrOiAwLFxuICB9O1xuXG4gIC8vIExpZmVjeWNsZSBmbGFnXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0NhZmVTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYWZlX3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL2NhZmVfdGlsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NoZWZfaWRsZScsICdhc3NldHMvc3ByaXRlcy9jaGVmLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnY2hlZl93YWxrJywgJ2Fzc2V0cy9zcHJpdGVzL2NoZWZfd2Fsa184eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2luc3BlY3RvcicsICdhc3NldHMvc3ByaXRlcy9pbnNwZWN0b3IucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3N0YXRpb25zX3BoeXNpY2FsJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXRpb25zX3BoeXNpY2FsXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnc3RhdGlvbnNfY2hlbWljYWwnLCAnYXNzZXRzL3Nwcml0ZXMvc3RhdGlvbnNfY2hlbWljYWxfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdzdGF0aW9uc191dGlsaXR5JywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXRpb25zX3V0aWxpdHlfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rpc2hfZnJ1aXQnLCAnYXNzZXRzL3Nwcml0ZXMvZGlzaF9mcnVpdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rpc2hfaWNlcG9wJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpc2hfaWNlcG9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGlzaF9zdWdhcndhdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpc2hfc3VnYXJ3YXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rpc2hfY3JhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvZGlzaF9jcmF0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rpc2hfY2FyYW1lbCcsICdhc3NldHMvc3ByaXRlcy9kaXNoX2NhcmFtZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaXNoX2JyZWFkJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpc2hfYnJlYWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaXNoX2xlbW9uYWRlJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpc2hfbGVtb25hZGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaXNoX3NjcmFwJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpc2hfc2NyYXAucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seSBvbiBzaW5nbGV0b24gc2NlbmUgcmV1c2VcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zdGF0aW9ucyA9IFtdO1xuICAgIHRoaXMub3JkZXJzID0gW107XG4gICAgdGhpcy5jYXJyeWluZyA9IG51bGw7XG4gICAgdGhpcy50YXJnZXRTdGF0aW9uID0gbnVsbDtcbiAgICB0aGlzLm1vdmVUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMubmVhcmVzdFN0YXRpb24gPSBudWxsO1xuICAgIHRoaXMuY2hlZlggPSA0ODA7XG4gICAgdGhpcy5jaGVmWSA9IDMwNTtcblxuICAgIC8vIEdlbmVyYXRlIHNvZnQgY2lyY2xlIHBhcnRpY2xlIHRleHR1cmUgb25jZVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NvZnRfZG90JykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE2LCAxNiwgMTYpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3NvZnRfZG90JywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIC8vIENyZWF0ZSBjaGVmIHdhbGsgYW5pbWF0aW9uIG9uY2UgKGNsZWFuIGxvb3AgZnJhbWVzIDAuLjExIGZyb20gMjctZnJhbWUgc2hlZXQpXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnY2hlZl9ydW4nKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdjaGVmX3J1bicsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnY2hlZl93YWxrJywgeyBzdGFydDogMCwgZW5kOiAxMSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMixcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlYW1sZXNzIGZ1bGwtdmlld3BvcnQgY2FmXHUwMEU5IHRpbGUgYmFja2dyb3VuZFxuICAgIHRoaXMuZmxvb3JUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgJ2NhZmVfdGlsZScpLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLmZsb29yVGlsZS5zZXRUaWxlU2NhbGUoMC4zMiwgMC4zMik7XG5cbiAgICAvLyBDZW50ZXJlZCBsb2dpY2FsIHdvcmxkIGNvbnRhaW5lciAoOTYwIHggNTQwKVxuICAgIHRoaXMud29ybGRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5idWlsZENhZmVSb29tKCk7XG4gICAgdGhpcy5idWlsZFN0YXRpb25zKCk7XG4gICAgdGhpcy5idWlsZENoYXJhY3RlcnMoKTtcblxuICAgIHRoaXMudmZ4Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRoaXMudmZ4Q29udGFpbmVyKTtcblxuICAgIC8vIElucHV0IHNldHVwXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICB3OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIGE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgczogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBkOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIGU6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKSxcbiAgICAgICAgc3BhY2U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICB9O1xuICAgICAgdGhpcy5rZXlzLnNwYWNlLm9uKCdkb3duJywgKCkgPT4gdGhpcy5vbkludGVyYWN0SW5wdXQoKSk7XG4gICAgICB0aGlzLmtleXMuZS5vbignZG93bicsICgpID0+IHRoaXMub25JbnRlcmFjdElucHV0KCkpO1xuICAgIH1cblxuICAgIC8vIENsaWNrIC8gdGFwIGFueXdoZXJlIG9uIGNhbnZhcyB0byB3YWxrIHRvIGEgc3RhdGlvbiBvciBmbG9vciBzcG90XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGNhZmVBdWRpby51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCB3eCA9IChwb2ludGVyLnggLSB0aGlzLndvcmxkT2Zmc2V0WCkgLyB0aGlzLndvcmxkU2NhbGU7XG4gICAgICBjb25zdCB3eSA9IChwb2ludGVyLnkgLSB0aGlzLndvcmxkT2Zmc2V0WSkgLyB0aGlzLndvcmxkU2NhbGU7XG5cbiAgICAgIC8vIENoZWNrIGlmIHBsYXllciB0YXBwZWQgYSBzdGF0aW9uXG4gICAgICBsZXQgY2xpY2tlZDogU3RhdGlvbkVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgICAgbGV0IGJlc3REaXN0ID0gNzQ7XG4gICAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhdGlvbnMpIHtcbiAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od3gsIHd5LCBzdC54LCBzdC55KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBjbGlja2VkID0gc3Q7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChjbGlja2VkKSB7XG4gICAgICAgIHRoaXMudGFyZ2V0U3RhdGlvbiA9IGNsaWNrZWQ7XG4gICAgICAgIHRoaXMubW92ZVRhcmdldCA9IHRoaXMuZ2V0QXBwcm9hY2hQb2ludChjbGlja2VkKTtcbiAgICAgICAgdGhpcy5zcGF3blRhcFJpcHBsZShjbGlja2VkLngsIGNsaWNrZWQueSwgY2xpY2tlZC56b25lID09PSAnY2hlbWljYWwnID8gMHhmOTczMTYgOiAweDBlYTVlOSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRhcmdldFN0YXRpb24gPSBudWxsO1xuICAgICAgICB0aGlzLm1vdmVUYXJnZXQgPSB7XG4gICAgICAgICAgeDogUGhhc2VyLk1hdGguQ2xhbXAod3gsIDIxMCwgNzUwKSxcbiAgICAgICAgICB5OiBQaGFzZXIuTWF0aC5DbGFtcCh3eSwgMTk1LCA0MjApLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLnNwYXduVGFwUmlwcGxlKHRoaXMubW92ZVRhcmdldC54LCB0aGlzLm1vdmVUYXJnZXQueSwgMHg0YTJhMTYpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dFZpZXdwb3J0KCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5sYXlvdXRWaWV3cG9ydCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gV2lyZSBVSVxuICAgIHRoaXMudWkgPSBuZXcgQ2FmZVVJKHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25SZXN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjYWZlQXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHJldHVybiBjYWZlQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgfSxcbiAgICAgIG9uT3BlblVwZ3JhZGVzOiAoKSA9PiB0aGlzLm9wZW5VcGdyYWRlcygpLFxuICAgICAgb25DbG9zZVVwZ3JhZGVzOiAoKSA9PiB0aGlzLmNsb3NlVXBncmFkZXMoKSxcbiAgICAgIG9uQnV5VXBncmFkZTogKGlkKSA9PiB0aGlzLmJ1eVVwZ3JhZGUoaWQpLFxuICAgICAgb25BbnN3ZXJJbnNwZWN0aW9uOiAoY2hvaWNlKSA9PiB0aGlzLmFuc3dlckluc3BlY3Rpb24oY2hvaWNlKSxcbiAgICAgIG9uQ29udGludWVBZnRlckluc3BlY3Rpb246ICgpID0+IHRoaXMucmVzdW1lRnJvbUluc3BlY3Rpb24oKSxcbiAgICB9KTtcblxuICAgIC8vIExvYWQgc2F2ZWQgYmVzdCBzY29yZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBwbGF0Zm9ybS5sb2FkQmVzdFNjb3JlKCkudGhlbigoYmVzdCkgPT4ge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSBiZXN0O1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5zaG93VGl0bGUoKTtcbiAgICB0aGlzLnVpLnNldFJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFZpZXdwb3J0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLmZsb29yVGlsZS5zZXRTaXplKHcsIGgpO1xuXG4gICAgLy8gUmVzZXJ2ZSB0b3Agc3BhY2UgZm9yIEhVRC9vcmRlcnMgYW5kIGJvdHRvbSBzcGFjZSBmb3IgY2FycnlpbmcgYmFyXG4gICAgY29uc3QgcGFkVG9wID0gTWF0aC5taW4oODIsIE1hdGgubWF4KDU4LCBoICogMC4xNCkpO1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IE1hdGgubWluKDU0LCBNYXRoLm1heCg0NiwgaCAqIDAuMTEpKTtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgzMjAsIHcgLSAxNik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjIwLCBoIC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcblxuICAgIHRoaXMud29ybGRTY2FsZSA9IE1hdGgubWluKGF2YWlsVyAvIExPR0lDQUxfVywgYXZhaWxIIC8gTE9HSUNBTF9IKTtcbiAgICB0aGlzLndvcmxkT2Zmc2V0WCA9ICh3IC0gTE9HSUNBTF9XICogdGhpcy53b3JsZFNjYWxlKSAqIDAuNTtcbiAgICB0aGlzLndvcmxkT2Zmc2V0WSA9IHBhZFRvcCArIChhdmFpbEggLSBMT0dJQ0FMX0ggKiB0aGlzLndvcmxkU2NhbGUpICogMC41O1xuXG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5zZXRTY2FsZSh0aGlzLndvcmxkU2NhbGUpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy53b3JsZE9mZnNldFgsIHRoaXMud29ybGRPZmZzZXRZKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDYWZlUm9vbSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIFdhcm0ga2l0Y2hlbiBydWcgLyB3b29kZW4gYm9yZGVyIGZyYW1lXG4gICAgZy5maWxsU3R5bGUoMHhmZWYzYzcsIDAuNTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KDQ2LCA3OCwgODY4LCA0NDQsIDI2KTtcbiAgICBnLmxpbmVTdHlsZSg1LCAweDRhMmExNiwgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KDQ2LCA3OCwgODY4LCA0NDQsIDI2KTtcblxuICAgIC8vIExlZnQgV2luZzogQ29vbCBCbHVlIFBoeXNpY2FsIFpvbmUgbWF0XG4gICAgZy5maWxsU3R5bGUoMHhiYWU2ZmQsIDAuNjIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KDY0LCAxNTIsIDE1MiwgMzUyLCAxOCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHgwMjg0YzcsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCg2NCwgMTUyLCAxNTIsIDM1MiwgMTgpO1xuXG4gICAgLy8gUmlnaHQgV2luZzogV2FybSBPcmFuZ2UgQ2hlbWljYWwgWm9uZSBtYXRcbiAgICBnLmZpbGxTdHlsZSgweGZlZDdhYSwgMC42NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoNzQ0LCAxNTIsIDE1MiwgMzUyLCAxOCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHhlYTU4MGMsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCg3NDQsIDE1MiwgMTUyLCAzNTIsIDE4KTtcblxuICAgIC8vIEJvdHRvbSBQYW50cnkgU3RyaXAgbWF0XG4gICAgZy5maWxsU3R5bGUoMHhmZGU2OGEsIDAuNik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoMjQ2LCA0MjAsIDQ2OCwgODYsIDE2KTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDkyNDAwZSwgMC44KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KDI0NiwgNDIwLCA0NjgsIDg2LCAxNik7XG5cbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChnKTtcblxuICAgIC8vIFpvbmUgaGVhZGVyc1xuICAgIGNvbnN0IHBoeXNIZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTQwLCAxNjgsICdcdTI3NDRcdUZFMEYgUEhZU0lDQUwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjMDM2OWExJyxcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBjaGVtSGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDgyMCwgMTY4LCAnXHVEODNEXHVERDI1IENIRU1JQ0FMJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2MyNDEwYycsXG4gICAgICAgIHN0cm9rZTogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcGFudHJ5SGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDQ4MCwgNDMxLCAnSU5HUkVESUVOVCBQQU5UUlknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjNzgzNTBmJyxcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZmJlYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbcGh5c0hlYWRlciwgY2hlbUhlYWRlciwgcGFudHJ5SGVhZGVyXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGlvbnMoKTogdm9pZCB7XG4gICAgLy8gVG9wIFV0aWxpdHkgQ291bnRlcnMgKGJvdHRvbS1hbmNob3JlZCA1MTJ4NTEyIGNlbGxzKVxuICAgIHRoaXMuYWRkU3RhdGlvbignc2VydmUnLCAnU0VSVkUnLCAnT3JkZXIgV2luZG93JywgMzMwLCAxMzAsICd1dGlsaXR5JywgJ3N0YXRpb25zX3V0aWxpdHknLCAwLCAwLjMxKTtcbiAgICB0aGlzLmFkZFN0YXRpb24oJ3JlY3ljbGUnLCAnUkVDWUNMRScsICcrMSBcdTI2N0JcdUZFMEYgVG9rZW4nLCA1MTUsIDEzMCwgJ3V0aWxpdHknLCAnc3RhdGlvbnNfdXRpbGl0eScsIDEsIDAuMjgpO1xuICAgIHRoaXMuYWRkU3RhdGlvbignd29ya2JlbmNoJywgJ1dPUktCRU5DSCcsICdVcGdyYWRlcycsIDY3NSwgMTMwLCAndXRpbGl0eScsICdzdGF0aW9uc191dGlsaXR5JywgMiwgMC4zMSk7XG5cbiAgICAvLyBMZWZ0IFBoeXNpY2FsIFByZXAgU3RhdGlvbnMgKENvb2wgQmx1ZSlcbiAgICB0aGlzLmFkZFN0YXRpb24oJ3ByZXBfY2hvcCcsICdDSE9QJywgJ1BoeXNpY2FsJywgMTQwLCAyMzIsICdwaHlzaWNhbCcsICdzdGF0aW9uc19waHlzaWNhbCcsIDAsIDAuMzEpO1xuICAgIHRoaXMuYWRkU3RhdGlvbigncHJlcF9mcmVlemUnLCAnRlJFRVpFJywgJ1BoeXNpY2FsJywgMTQwLCAzNDAsICdwaHlzaWNhbCcsICdzdGF0aW9uc19waHlzaWNhbCcsIDEsIDAuMzEpO1xuICAgIHRoaXMuYWRkU3RhdGlvbigncHJlcF9kaXNzb2x2ZScsICdESVNTT0xWRScsICdQaHlzaWNhbCcsIDE0MCwgNDQ4LCAncGh5c2ljYWwnLCAnc3RhdGlvbnNfcGh5c2ljYWwnLCAyLCAwLjMxKTtcblxuICAgIC8vIFJpZ2h0IENoZW1pY2FsIFByZXAgU3RhdGlvbnMgKFdhcm0gT3JhbmdlKVxuICAgIHRoaXMuYWRkU3RhdGlvbigncHJlcF9jYXJhbWVsaXplJywgJ0NBUkFNRUxJWkUnLCAnQ2hlbWljYWwnLCA4MjAsIDIzMiwgJ2NoZW1pY2FsJywgJ3N0YXRpb25zX2NoZW1pY2FsJywgMCwgMC4zMSk7XG4gICAgdGhpcy5hZGRTdGF0aW9uKCdwcmVwX2Jha2UnLCAnRkVSTUVOVC9CQUtFJywgJ0NoZW1pY2FsJywgODIwLCAzNDAsICdjaGVtaWNhbCcsICdzdGF0aW9uc19jaGVtaWNhbCcsIDEsIDAuMzEpO1xuICAgIHRoaXMuYWRkU3RhdGlvbigncHJlcF9yZWFjdCcsICdBQ0lELUJBU0UnLCAnQ2hlbWljYWwnLCA4MjAsIDQ0OCwgJ2NoZW1pY2FsJywgJ3N0YXRpb25zX2NoZW1pY2FsJywgMiwgMC4zMSk7XG5cbiAgICAvLyBCb3R0b20gSW5ncmVkaWVudCBQYW50cnkgQ3JhdGVzXG4gICAgdGhpcy5hZGRTdGF0aW9uKCdwYW50cnlfZnJ1aXQnLCAnRlJVSVQnLCAnUmF3IENyYXRlJywgMzA4LCA0NjQsICdwYW50cnknLCAnZGlzaF9jcmF0ZScsIHVuZGVmaW5lZCwgMC4yNCk7XG4gICAgdGhpcy5hZGRTdGF0aW9uKCdwYW50cnlfc3VnYXInLCAnU1VHQVInLCAnUmF3IEphcicsIDQyMiwgNDY0LCAncGFudHJ5JywgJ2Rpc2hfc3VnYXJ3YXRlcicsIHVuZGVmaW5lZCwgMC4yNCk7XG4gICAgdGhpcy5hZGRTdGF0aW9uKCdwYW50cnlfZG91Z2gnLCAnRE9VR0gnLCAnRmxvdXIrWWVhc3QnLCA1MzgsIDQ2NCwgJ3BhbnRyeScsICdkaXNoX2JyZWFkJywgdW5kZWZpbmVkLCAwLjI0KTtcbiAgICB0aGlzLmFkZFN0YXRpb24oJ3BhbnRyeV9sZW1vbicsICdMRU1PTitTT0RBJywgJ0FjaWQrQmFzZScsIDY1MiwgNDY0LCAncGFudHJ5JywgJ2Rpc2hfbGVtb25hZGUnLCB1bmRlZmluZWQsIDAuMjQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRTdGF0aW9uKFxuICAgIGtpbmQ6IFN0YXRpb25LaW5kLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgc3VibGFiZWw6IHN0cmluZyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHpvbmU6IFN0YXRpb25FbnRpdHlbJ3pvbmUnXSxcbiAgICB0ZXh0dXJlOiBzdHJpbmcsXG4gICAgZnJhbWU6IG51bWJlciB8IHVuZGVmaW5lZCxcbiAgICBzY2FsZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGhpZ2hsaWdodCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgaGlnaGxpZ2h0LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gU3RhdGlvbiBzcHJpdGVzaGVldCBmcmFtZXMgYXJlIGJvdHRvbS1jZW50ZXIgYW5jaG9yZWQgaW5zaWRlIDUxMng1MTIgY2VsbHMsXG4gICAgLy8gc28gb3JpZ2luWT0wLjc4IGNlbnRlcnMgdGhlIGFjdHVhbCBjb3VudGVyIGFydHdvcmsgY2xlYW5seSBvbiAoeCwgeSkuXG4gICAgY29uc3Qgb3JpZ2luWSA9IHpvbmUgPT09ICdwYW50cnknID8gMC41IDogMC43ODtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCB0ZXh0dXJlLCBmcmFtZSkuc2V0U2NhbGUoc2NhbGUpLnNldE9yaWdpbigwLjUsIG9yaWdpblkpO1xuXG4gICAgY29uc3QgYmFkZ2VDb2xvciA9XG4gICAgICB6b25lID09PSAncGh5c2ljYWwnXG4gICAgICAgID8gMHgwMzY5YTFcbiAgICAgICAgOiB6b25lID09PSAnY2hlbWljYWwnXG4gICAgICAgICAgPyAweGMyNDEwY1xuICAgICAgICAgIDogem9uZSA9PT0gJ3BhbnRyeSdcbiAgICAgICAgICAgID8gMHg3ODM1MGZcbiAgICAgICAgICAgIDogMHgzZjYyMTI7XG5cbiAgICBjb25zdCBsYWJlbFkgPSB6b25lID09PSAncGFudHJ5JyA/IHkgKyAyOCA6IHkgKyA0MDtcbiAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHgsIGxhYmVsWSwgTWF0aC5tYXgoNzYsIGxhYmVsLmxlbmd0aCAqIDguNSArIDE2KSwgMjAsIGJhZGdlQ29sb3IsIDAuOTUpO1xuICAgIGxhYmVsQmcuc2V0U3Ryb2tlU3R5bGUoMiwgMHg0YTJhMTYpO1xuXG4gICAgY29uc3QgbGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIGxhYmVsWSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKFtoaWdobGlnaHQsIHNwcml0ZSwgbGFiZWxCZywgbGFiZWxUZXh0XSk7XG5cbiAgICBjb25zdCBlbnRpdHk6IFN0YXRpb25FbnRpdHkgPSB7XG4gICAgICBraW5kLFxuICAgICAgbGFiZWwsXG4gICAgICBzdWJsYWJlbCxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgem9uZSxcbiAgICAgIHNwcml0ZSxcbiAgICAgIGhpZ2hsaWdodCxcbiAgICAgIGxhYmVsQmcsXG4gICAgICBsYWJlbFRleHQsXG4gICAgICBidXN5OiBmYWxzZSxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgZHVyYXRpb246IDIuMixcbiAgICAgIGlucHV0SW5ncmVkaWVudDogbnVsbCxcbiAgICAgIHJlYWR5RGlzaDogbnVsbCxcbiAgICAgIHZmeFRpbWVyOiAwLFxuICAgIH07XG5cbiAgICBpZiAoem9uZSA9PT0gJ3BoeXNpY2FsJyB8fCB6b25lID09PSAnY2hlbWljYWwnKSB7XG4gICAgICBjb25zdCBwcm9ncmVzc0JnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHgsIHkgLSAzOCwgNzIsIDEwLCAweDRhMmExNiwgMC45KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IHByb2dyZXNzRmlsbCA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoeCAtIDM0LCB5IC0gMzgsIDAsIDYsIHpvbmUgPT09ICdjaGVtaWNhbCcgPyAweGY5NzMxNiA6IDB4MzhiZGY4LCAxKVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgaXRlbUljb24gPSB0aGlzLmFkZC5pbWFnZSh4LCB5IC0gMTYsICdkaXNoX2ZydWl0Jykuc2V0U2NhbGUoMC4xOCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbcHJvZ3Jlc3NCZywgcHJvZ3Jlc3NGaWxsLCBpdGVtSWNvbl0pO1xuICAgICAgZW50aXR5LnByb2dyZXNzQmcgPSBwcm9ncmVzc0JnO1xuICAgICAgZW50aXR5LnByb2dyZXNzRmlsbCA9IHByb2dyZXNzRmlsbDtcbiAgICAgIGVudGl0eS5pdGVtSWNvbiA9IGl0ZW1JY29uO1xuICAgIH1cblxuICAgIHRoaXMuc3RhdGlvbnMucHVzaChlbnRpdHkpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENoYXJhY3RlcnMoKTogdm9pZCB7XG4gICAgLy8gTGFiIEluc3BlY3RvciAod2FpdHMgb2ZmLXNjcmVlbiBiZWhpbmQgc2VydmluZyBjb3VudGVyIHVudGlsIHNwb3QtY2hlY2shKVxuICAgIHRoaXMuaW5zcGVjdG9yU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgzMzAsIDg4LCAnaW5zcGVjdG9yJylcbiAgICAgIC5zZXRTY2FsZSgwLjMyKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5pbnNwZWN0b3JTcHJpdGUpO1xuXG4gICAgLy8gQ2hlZiBzaGFkb3cgJiBzcHJpdGVcbiAgICB0aGlzLmNoZWZTaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKHRoaXMuY2hlZlgsIHRoaXMuY2hlZlkgKyAzNCwgNDgsIDE4LCAweDRhMmExNiwgMC4yOCk7XG4gICAgdGhpcy5jaGVmID0gdGhpcy5hZGQuc3ByaXRlKHRoaXMuY2hlZlgsIHRoaXMuY2hlZlksICdjaGVmX2lkbGUnKS5zZXRTY2FsZSgwLjM0KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmNhcnJpZWRJY29uID0gdGhpcy5hZGQuaW1hZ2UodGhpcy5jaGVmWCArIDI2LCB0aGlzLmNoZWZZIC0gMTIsICdkaXNoX2ZydWl0Jykuc2V0U2NhbGUoMC4xOCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbdGhpcy5jaGVmU2hhZG93LCB0aGlzLmNoZWYsIHRoaXMuY2FycmllZEljb25dKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgY2FmZUF1ZGlvLnVubG9jaygpO1xuICAgIGNhZmVBdWRpby5wbGF5KCdiZWxsJywgMC42KTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLm1heFN0cmVhayA9IDA7XG4gICAgdGhpcy5saXZlcyA9IHRoaXMubWF4TGl2ZXM7XG4gICAgdGhpcy50b2tlbnMgPSAwO1xuICAgIHRoaXMuZGlzaGVzU2VydmVkID0gMDtcbiAgICB0aGlzLmluc3BlY3Rpb25zUGFzc2VkID0gMDtcbiAgICB0aGlzLm9yZGVycyA9IFtdO1xuICAgIHRoaXMuY2FycnlpbmcgPSBudWxsO1xuICAgIHRoaXMudGFyZ2V0U3RhdGlvbiA9IG51bGw7XG4gICAgdGhpcy5tb3ZlVGFyZ2V0ID0gbnVsbDtcbiAgICB0aGlzLmNoZWZYID0gNDgwO1xuICAgIHRoaXMuY2hlZlkgPSAzMDU7XG4gICAgdGhpcy5vcmRlclNwYXduVGltZXIgPSAwLjU7XG4gICAgdGhpcy5pbnNwZWN0aW9uQ29vbGRvd24gPSAzNjtcbiAgICB0aGlzLmRpc2hlc1NpbmNlSW5zcGVjdGlvbiA9IDA7XG4gICAgdGhpcy51c2VkVHJpdmlhSW5kaWNlcy5jbGVhcigpO1xuICAgIHRoaXMudXBncmFkZUxldmVscyA9IHtcbiAgICAgIGF1dG9fc3RpcnJlcjogMCxcbiAgICAgIHNwZWVkX2Jvb3RzOiAwLFxuICAgICAgd2FybWluZ19sYW1wczogMCxcbiAgICAgIGNhdGFseXN0X2ZsYXNrOiAwLFxuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhdGlvbnMpIHtcbiAgICAgIHN0LmJ1c3kgPSBmYWxzZTtcbiAgICAgIHN0LnByb2dyZXNzID0gMDtcbiAgICAgIHN0LmlucHV0SW5ncmVkaWVudCA9IG51bGw7XG4gICAgICBzdC5yZWFkeURpc2ggPSBudWxsO1xuICAgICAgc3QucHJvZ3Jlc3NCZz8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBzdC5wcm9ncmVzc0ZpbGw/LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgc3QuaXRlbUljb24/LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIHRoaXMuaW5zcGVjdG9yU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY2FycmllZEljb24uc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBTcGF3biAyIGludml0aW5nIHN0YXJ0ZXIgb3JkZXJzIHJpZ2h0IGF3YXkgKDEgUGh5c2ljYWwsIDEgQ2hlbWljYWwpXG4gICAgdGhpcy5zcGF3bk9yZGVyKCdzbGljZWRfZnJ1aXQnKTtcbiAgICB0aGlzLnNwYXduT3JkZXIoJ2NhcmFtZWxfc3VnYXInKTtcblxuICAgIHRoaXMudWkuc2hvd1BsYXlpbmcoKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgICB0aGlzLnVpLnJlbmRlck9yZGVycyh0aGlzLm9yZGVycyk7XG4gIH1cblxuICBwcml2YXRlIGdldEFwcHJvYWNoUG9pbnQoc3Q6IFN0YXRpb25FbnRpdHkpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGlmIChzdC56b25lID09PSAncGh5c2ljYWwnKSByZXR1cm4geyB4OiBzdC54ICsgODYsIHk6IHN0LnkgfTtcbiAgICBpZiAoc3Quem9uZSA9PT0gJ2NoZW1pY2FsJykgcmV0dXJuIHsgeDogc3QueCAtIDg2LCB5OiBzdC55IH07XG4gICAgaWYgKHN0LnpvbmUgPT09ICdwYW50cnknKSByZXR1cm4geyB4OiBzdC54LCB5OiBzdC55IC0gNjggfTtcbiAgICByZXR1cm4geyB4OiBzdC54LCB5OiBzdC55ICsgNzIgfTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gR2VudGxlIGlkbGUgYW5pbWF0aW9uIG9uIHRpdGxlIHNjcmVlbiBzbyB0aGUgbGl2ZSBjYWZcdTAwRTkgZmVlbHMgYWxpdmUhXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCB0ID0gKHRoaXMudGltZS5ub3cgfHwgMCkgKiAwLjAwMjtcbiAgICAgIHRoaXMuY2hlZi5zZXRQb3NpdGlvbig0ODAgKyBNYXRoLnNpbih0KSAqIDI2LCAzMDUgKyBNYXRoLmNvcyh0ICogMS40KSAqIDgpO1xuICAgICAgdGhpcy5jaGVmU2hhZG93LnNldFBvc2l0aW9uKHRoaXMuY2hlZi54LCB0aGlzLmNoZWYueSArIDM0KTtcbiAgICAgIHRoaXMuY2hlZi5zZXRGbGlwWChNYXRoLmNvcyh0KSA8IDApO1xuICAgICAgaWYgKCF0aGlzLmNoZWYuYW5pbXMuaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuY2hlZi5wbGF5KCdjaGVmX3J1bicsIHRydWUpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5jaGVmLmFuaW1zLmlzUGxheWluZykge1xuICAgICAgICB0aGlzLmNoZWYuc3RvcCgpO1xuICAgICAgICB0aGlzLmNoZWYuc2V0VGV4dHVyZSgnY2hlZl9pZGxlJyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVNb3ZlbWVudChkdCk7XG4gICAgdGhpcy51cGRhdGVOZWFyZXN0U3RhdGlvbigpO1xuICAgIHRoaXMudXBkYXRlU3RhdGlvbnMoZHQpO1xuICAgIHRoaXMudXBkYXRlT3JkZXJzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUluc3BlY3Rpb25UaW1lcihkdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1vdmVtZW50KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgdnggPSAwO1xuICAgIGxldCB2eSA9IDA7XG5cbiAgICBpZiAodGhpcy5jdXJzb3JzICYmIHRoaXMua2V5cykge1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXMuYS5pc0Rvd24pIHZ4IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXMuZC5pc0Rvd24pIHZ4ICs9IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnVwLmlzRG93biB8fCB0aGlzLmtleXMudy5pc0Rvd24pIHZ5IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLmRvd24uaXNEb3duIHx8IHRoaXMua2V5cy5zLmlzRG93bikgdnkgKz0gMTtcbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmdcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzID8gcGFkc1swXSA6IG51bGw7XG4gICAgaWYgKHBhZCkge1xuICAgICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSB8fCAwO1xuICAgICAgY29uc3QgYXkgPSBwYWQuYXhlc1sxXSB8fCAwO1xuICAgICAgaWYgKE1hdGguYWJzKGF4KSA+IDAuMjUpIHZ4ICs9IGF4O1xuICAgICAgaWYgKE1hdGguYWJzKGF5KSA+IDAuMjUpIHZ5ICs9IGF5O1xuICAgICAgaWYgKHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkgdnggLT0gMTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIHZ4ICs9IDE7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkKSB2eSAtPSAxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCkgdnkgKz0gMTtcbiAgICAgIGNvbnN0IGludGVyYWN0UHJlc3NlZCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpO1xuICAgICAgaWYgKGludGVyYWN0UHJlc3NlZCAmJiAhdGhpcy5nYW1lcGFkSW50ZXJhY3RMYXRjaCkge1xuICAgICAgICB0aGlzLm9uSW50ZXJhY3RJbnB1dCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5nYW1lcGFkSW50ZXJhY3RMYXRjaCA9IGludGVyYWN0UHJlc3NlZDtcbiAgICB9XG5cbiAgICBjb25zdCBiYXNlU3BlZWQgPSAyODUgKiAoMSArIHRoaXMudXBncmFkZUxldmVscy5zcGVlZF9ib290cyAqIDAuMTgpO1xuXG4gICAgaWYgKHZ4ICE9PSAwIHx8IHZ5ICE9PSAwKSB7XG4gICAgICAvLyBNYW51YWwgaW5wdXQgb3ZlcnJpZGVzIHRhcC10by1tb3ZlXG4gICAgICB0aGlzLm1vdmVUYXJnZXQgPSBudWxsO1xuICAgICAgdGhpcy50YXJnZXRTdGF0aW9uID0gbnVsbDtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QodngsIHZ5KTtcbiAgICAgIHZ4IC89IGxlbjtcbiAgICAgIHZ5IC89IGxlbjtcbiAgICAgIHRoaXMuY2hlZlggKz0gdnggKiBiYXNlU3BlZWQgKiBkdDtcbiAgICAgIHRoaXMuY2hlZlkgKz0gdnkgKiBiYXNlU3BlZWQgKiBkdDtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW92ZVRhcmdldCkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLm1vdmVUYXJnZXQueCAtIHRoaXMuY2hlZlg7XG4gICAgICBjb25zdCBkeSA9IHRoaXMubW92ZVRhcmdldC55IC0gdGhpcy5jaGVmWTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA8PSAxMCkge1xuICAgICAgICB0aGlzLmNoZWZYID0gdGhpcy5tb3ZlVGFyZ2V0Lng7XG4gICAgICAgIHRoaXMuY2hlZlkgPSB0aGlzLm1vdmVUYXJnZXQueTtcbiAgICAgICAgdGhpcy5tb3ZlVGFyZ2V0ID0gbnVsbDtcbiAgICAgICAgaWYgKHRoaXMudGFyZ2V0U3RhdGlvbikge1xuICAgICAgICAgIGNvbnN0IHN0ID0gdGhpcy50YXJnZXRTdGF0aW9uO1xuICAgICAgICAgIHRoaXMudGFyZ2V0U3RhdGlvbiA9IG51bGw7XG4gICAgICAgICAgdGhpcy5pbnRlcmFjdFdpdGhTdGF0aW9uKHN0KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdnggPSBkeCAvIGRpc3Q7XG4gICAgICAgIHZ5ID0gZHkgLyBkaXN0O1xuICAgICAgICBjb25zdCBzdGVwID0gTWF0aC5taW4oZGlzdCwgYmFzZVNwZWVkICogZHQpO1xuICAgICAgICB0aGlzLmNoZWZYICs9IHZ4ICogc3RlcDtcbiAgICAgICAgdGhpcy5jaGVmWSArPSB2eSAqIHN0ZXA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2xhbXAgdG8gb3BlbiBraXRjaGVuIGZsb29yXG4gICAgdGhpcy5jaGVmWCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2hlZlgsIDIyNCwgNzM2KTtcbiAgICB0aGlzLmNoZWZZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jaGVmWSwgMTk4LCAzOTgpO1xuXG4gICAgY29uc3QgbW92aW5nID0gTWF0aC5oeXBvdCh2eCwgdnkpID4gMC4wNTtcbiAgICBpZiAoTWF0aC5hYnModngpID4gMC4wNSkge1xuICAgICAgdGhpcy5jaGVmRmFjaW5nUmlnaHQgPSB2eCA+IDA7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVmLnNldFBvc2l0aW9uKHRoaXMuY2hlZlgsIHRoaXMuY2hlZlkpO1xuICAgIHRoaXMuY2hlZlNoYWRvdy5zZXRQb3NpdGlvbih0aGlzLmNoZWZYLCB0aGlzLmNoZWZZICsgMzQpO1xuICAgIHRoaXMuY2hlZi5zZXRGbGlwWCghdGhpcy5jaGVmRmFjaW5nUmlnaHQpO1xuXG4gICAgaWYgKG1vdmluZykge1xuICAgICAgaWYgKCF0aGlzLmNoZWYuYW5pbXMuaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuY2hlZi5wbGF5KCdjaGVmX3J1bicsIHRydWUpO1xuICAgICAgfVxuICAgICAgdGhpcy5jaGVmLmFuaW1zLnRpbWVTY2FsZSA9IDEgKyB0aGlzLnVwZ3JhZGVMZXZlbHMuc3BlZWRfYm9vdHMgKiAwLjE1O1xuICAgIH0gZWxzZSBpZiAodGhpcy5jaGVmLmFuaW1zLmlzUGxheWluZykge1xuICAgICAgdGhpcy5jaGVmLnN0b3AoKTtcbiAgICAgIHRoaXMuY2hlZi5zZXRUZXh0dXJlKCdjaGVmX2lkbGUnKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY2FycmllZCBpdGVtIGljb24gcG9zaXRpb25cbiAgICBpZiAodGhpcy5jYXJyeWluZykge1xuICAgICAgY29uc3Qgb2Zmc2V0WCA9IHRoaXMuY2hlZkZhY2luZ1JpZ2h0ID8gMjYgOiAtMjY7XG4gICAgICB0aGlzLmNhcnJpZWRJY29uLnNldFBvc2l0aW9uKHRoaXMuY2hlZlggKyBvZmZzZXRYLCB0aGlzLmNoZWZZIC0gMTQpO1xuICAgICAgdGhpcy5jYXJyaWVkSWNvbi5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhcnJpZWRJY29uLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTmVhcmVzdFN0YXRpb24oKTogdm9pZCB7XG4gICAgbGV0IGNsb3Nlc3Q6IFN0YXRpb25FbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSAxMTU7XG5cbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhdGlvbnMpIHtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMuY2hlZlgsIHRoaXMuY2hlZlksIHN0LngsIHN0LnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGNsb3Nlc3QgPSBzdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5uZWFyZXN0U3RhdGlvbiAhPT0gY2xvc2VzdCkge1xuICAgICAgaWYgKHRoaXMubmVhcmVzdFN0YXRpb24pIHtcbiAgICAgICAgdGhpcy5uZWFyZXN0U3RhdGlvbi5oaWdobGlnaHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgICB0aGlzLm5lYXJlc3RTdGF0aW9uID0gY2xvc2VzdDtcbiAgICAgIGlmIChjbG9zZXN0KSB7XG4gICAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgICBjbG9zZXN0LnpvbmUgPT09ICdwaHlzaWNhbCdcbiAgICAgICAgICAgID8gMHgwZWE1ZTlcbiAgICAgICAgICAgIDogY2xvc2VzdC56b25lID09PSAnY2hlbWljYWwnXG4gICAgICAgICAgICAgID8gMHhmOTczMTZcbiAgICAgICAgICAgICAgOiAweDIyYzU1ZTtcbiAgICAgICAgY2xvc2VzdC5oaWdobGlnaHQuY2xlYXIoKTtcbiAgICAgICAgY2xvc2VzdC5oaWdobGlnaHQubGluZVN0eWxlKDQsIGNvbG9yLCAwLjk1KTtcbiAgICAgICAgY2xvc2VzdC5oaWdobGlnaHQuc3Ryb2tlUm91bmRlZFJlY3QoY2xvc2VzdC54IC0gNTAsIGNsb3Nlc3QueSAtIDQ0LCAxMDAsIDg4LCAxNik7XG4gICAgICAgIGNsb3Nlc3QuaGlnaGxpZ2h0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkludGVyYWN0SW5wdXQoKTogdm9pZCB7XG4gICAgY2FmZUF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMubmVhcmVzdFN0YXRpb24pIHtcbiAgICAgIHRoaXMuaW50ZXJhY3RXaXRoU3RhdGlvbih0aGlzLm5lYXJlc3RTdGF0aW9uKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGludGVyYWN0V2l0aFN0YXRpb24oc3Q6IFN0YXRpb25FbnRpdHkpOiB2b2lkIHtcbiAgICAvLyAxLiBJbmdyZWRpZW50IFBhbnRyeSBDcmF0ZXNcbiAgICBpZiAoc3Quem9uZSA9PT0gJ3BhbnRyeScpIHtcbiAgICAgIGNvbnN0IG1hcDogUmVjb3JkPHN0cmluZywgSW5ncmVkaWVudElkPiA9IHtcbiAgICAgICAgcGFudHJ5X2ZydWl0OiAnZnJ1aXQnLFxuICAgICAgICBwYW50cnlfc3VnYXI6ICdzdWdhcicsXG4gICAgICAgIHBhbnRyeV9kb3VnaDogJ2RvdWdoJyxcbiAgICAgICAgcGFudHJ5X2xlbW9uOiAnbGVtb25fc29kYScsXG4gICAgICB9O1xuICAgICAgY29uc3QgaW5nSWQgPSBtYXBbc3Qua2luZF07XG4gICAgICBpZiAoIWluZ0lkKSByZXR1cm47XG4gICAgICBjb25zdCBpbmcgPSBJTkdSRURJRU5UU1tpbmdJZF07XG4gICAgICB0aGlzLmNhcnJ5aW5nID0geyBraW5kOiAnaW5ncmVkaWVudCcsIGlkOiBpbmdJZCwgbGFiZWw6IGluZy5sYWJlbCwgaWNvbjogaW5nLmljb24gfTtcbiAgICAgIHRoaXMuY2FycmllZEljb24uc2V0VGV4dHVyZSh0aGlzLmljb25QYXRoVG9UZXh0dXJlS2V5KGluZy5pY29uKSk7XG4gICAgICBjYWZlQXVkaW8ucGxheSgncG9wJywgMC42NSk7XG4gICAgICB0aGlzLmJvdW5jZVNwcml0ZShzdC5zcHJpdGUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzdC54LCBzdC55IC0gMzQsIGBHb3QgJHtpbmcuc2hvcnRMYWJlbH0hYCwgJyM3ODM1MGYnKTtcbiAgICAgIHRoaXMudWkudXBkYXRlQ2FycnlpbmcodGhpcy5jYXJyeWluZyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gV29ya2JlbmNoIFVwZ3JhZGVzXG4gICAgaWYgKHN0LmtpbmQgPT09ICd3b3JrYmVuY2gnKSB7XG4gICAgICB0aGlzLm9wZW5VcGdyYWRlcygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDMuIFJlY3ljbGUgQmluXG4gICAgaWYgKHN0LmtpbmQgPT09ICdyZWN5Y2xlJykge1xuICAgICAgaWYgKCF0aGlzLmNhcnJ5aW5nKSB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoc3QueCwgc3QueSAtIDM0LCAnSGFuZHMgRW1wdHkhJywgJyM0YTJhMTYnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgaXNTY3JhcCA9IHRoaXMuY2Fycnlpbmcua2luZCA9PT0gJ2Rpc2gnICYmIHRoaXMuY2FycnlpbmcuaWQgPT09ICdzY3JhcCc7XG4gICAgICB0aGlzLmNhcnJ5aW5nID0gbnVsbDtcbiAgICAgIHRoaXMudWkudXBkYXRlQ2FycnlpbmcobnVsbCk7XG4gICAgICB0aGlzLmJvdW5jZVNwcml0ZShzdC5zcHJpdGUpO1xuICAgICAgaWYgKGlzU2NyYXApIHtcbiAgICAgICAgdGhpcy50b2tlbnMgKz0gMTtcbiAgICAgICAgY2FmZUF1ZGlvLnBsYXkoJ2NvcnJlY3QnLCAwLjY1KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzdC54LCBzdC55IC0gMzgsICcrMSBcdTI2N0JcdUZFMEYgUkVDWUNMRSBUT0tFTiEnLCAnIzE1ODAzZCcpO1xuICAgICAgICB0aGlzLnNwYXduUGFydGljbGVzKHN0LngsIHN0LnkgLSAxMCwgMHgyMmM1NWUsIDEwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNhZmVBdWRpby5wbGF5KCdwb3AnLCAwLjUpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN0LngsIHN0LnkgLSAzOCwgJ0NsZWFyZWQhJywgJyM0YTJhMTYnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY0hVRCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDQuIFNlcnZpbmcgQ291bnRlclxuICAgIGlmIChzdC5raW5kID09PSAnc2VydmUnKSB7XG4gICAgICBpZiAoIXRoaXMuY2FycnlpbmcgfHwgdGhpcy5jYXJyeWluZy5raW5kICE9PSAnZGlzaCcpIHtcbiAgICAgICAgY2FmZUF1ZGlvLnBsYXkoJ3dyb25nJywgMC40KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzdC54LCBzdC55IC0gMzYsICdQcmVwIGEgRGlzaCBGaXJzdCEnLCAnI2I5MWMxYycpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5jYXJyeWluZy5pZCA9PT0gJ3NjcmFwJykge1xuICAgICAgICBjYWZlQXVkaW8ucGxheSgnd3JvbmcnLCAwLjYpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN0LngsIHN0LnkgLSAzNiwgJ0J1cm50ISBUYWtlIHRvIFJlY3ljbGUhJywgJyNiOTFjMWMnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgZGlzaElkID0gdGhpcy5jYXJyeWluZy5pZDtcbiAgICAgIGNvbnN0IG9yZGVySWR4ID0gdGhpcy5vcmRlcnMuZmluZEluZGV4KChvKSA9PiBvLmRpc2hJZCA9PT0gZGlzaElkKTtcbiAgICAgIGlmIChvcmRlcklkeCA9PT0gLTEpIHtcbiAgICAgICAgY2FmZUF1ZGlvLnBsYXkoJ3dyb25nJywgMC42KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzdC54LCBzdC55IC0gMzYsICdOb3QgT3JkZXJlZCEgUmVjeWNsZSBpdCEnLCAnI2I5MWMxYycpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1hdGNoISBTZXJ2ZSBkaXNoIVxuICAgICAgY29uc3QgZGVmID0gRElTSEVTW2Rpc2hJZF07XG4gICAgICB0aGlzLm9yZGVycy5zcGxpY2Uob3JkZXJJZHgsIDEpO1xuICAgICAgdGhpcy5jYXJyeWluZyA9IG51bGw7XG4gICAgICB0aGlzLnVpLnVwZGF0ZUNhcnJ5aW5nKG51bGwpO1xuICAgICAgdGhpcy5ib3VuY2VTcHJpdGUoc3Quc3ByaXRlKTtcblxuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIGlmICh0aGlzLnN0cmVhayA+IHRoaXMubWF4U3RyZWFrKSB0aGlzLm1heFN0cmVhayA9IHRoaXMuc3RyZWFrO1xuICAgICAgY29uc3QgbXVsdCA9IE1hdGgubWluKDUsIDEgKyBNYXRoLmZsb29yKHRoaXMuc3RyZWFrIC8gMikpO1xuICAgICAgY29uc3QgYm9udXMgPSB0aGlzLnVwZ3JhZGVMZXZlbHMuY2F0YWx5c3RfZmxhc2sgKiA1MDtcbiAgICAgIGNvbnN0IGVhcm5lZCA9IChkZWYuYmFzZVNjb3JlICsgYm9udXMpICogbXVsdDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgICAgdGhpcy5kaXNoZXNTZXJ2ZWQgKz0gMTtcbiAgICAgIHRoaXMuZGlzaGVzU2luY2VJbnNwZWN0aW9uICs9IDE7XG5cbiAgICAgIGlmICh0aGlzLmRpc2hlc1NlcnZlZCAlIDIgPT09IDApIHtcbiAgICAgICAgdGhpcy50b2tlbnMgKz0gMTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgICBwbGF0Zm9ybS5zYXZlQmVzdFNjb3JlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICAgIH1cblxuICAgICAgY2FmZUF1ZGlvLnBsYXkoJ2JlbGwnLCAwLjY1KTtcbiAgICAgIGNhZmVBdWRpby5wbGF5KCdjb3JyZWN0JywgMC41NSk7XG5cbiAgICAgIGNvbnN0IGFjY2VudCA9IGRlZi5jaGFuZ2VUeXBlID09PSAnY2hlbWljYWwnID8gJyNlYTU4MGMnIDogJyMwMjg0YzcnO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzdC54LCBzdC55IC0gNDQsIGArJHtlYXJuZWR9ICAke2RlZi5jbHVlQ2FsbG91dH1gLCBhY2NlbnQpO1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyhzdC54LCBzdC55IC0gMTYsIGRlZi5jaGFuZ2VUeXBlID09PSAnY2hlbWljYWwnID8gMHhmOTczMTYgOiAweDM4YmRmOCwgMTQpO1xuXG4gICAgICB0aGlzLnN5bmNIVUQoKTtcbiAgICAgIHRoaXMudWkucmVuZGVyT3JkZXJzKHRoaXMub3JkZXJzKTtcblxuICAgICAgLy8gS2VlcCBvcmRlcnMgZmxvd2luZyBzbW9vdGhseVxuICAgICAgaWYgKHRoaXMub3JkZXJzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLm9yZGVyU3Bhd25UaW1lciA9IDAuNjtcbiAgICAgIH1cblxuICAgICAgLy8gVHJpZ2dlciBwZXJpb2RpYyBMYWIgU2FmZXR5IEluc3BlY3Rpb24gYWZ0ZXIgZXZlcnkgMyBzZXJ2ZWQgZGlzaGVzXG4gICAgICBpZiAodGhpcy5kaXNoZXNTaW5jZUluc3BlY3Rpb24gPj0gMykge1xuICAgICAgICB0aGlzLmRpc2hlc1NpbmNlSW5zcGVjdGlvbiA9IDA7XG4gICAgICAgIHRoaXMuaW5zcGVjdGlvbkNvb2xkb3duID0gNDI7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2NTAsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VySW5zcGVjdGlvbigpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gNS4gUGh5c2ljYWwgb3IgQ2hlbWljYWwgUHJlcCBTdGF0aW9uc1xuICAgIGlmIChzdC56b25lID09PSAncGh5c2ljYWwnIHx8IHN0LnpvbmUgPT09ICdjaGVtaWNhbCcpIHtcbiAgICAgIC8vIFBpY2sgdXAgcmVhZHkgZGlzaFxuICAgICAgaWYgKHN0LnJlYWR5RGlzaCAmJiAhdGhpcy5jYXJyeWluZykge1xuICAgICAgICBjb25zdCBkSWQgPSBzdC5yZWFkeURpc2g7XG4gICAgICAgIHN0LnJlYWR5RGlzaCA9IG51bGw7XG4gICAgICAgIHN0Lml0ZW1JY29uPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5ib3VuY2VTcHJpdGUoc3Quc3ByaXRlKTtcblxuICAgICAgICBpZiAoZElkID09PSAnc2NyYXAnKSB7XG4gICAgICAgICAgdGhpcy5jYXJyeWluZyA9IHtcbiAgICAgICAgICAgIGtpbmQ6ICdkaXNoJyxcbiAgICAgICAgICAgIGlkOiAnc2NyYXAnLFxuICAgICAgICAgICAgbGFiZWw6ICdTY3JhcGVkIERlYnJpcycsXG4gICAgICAgICAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvZGlzaF9zY3JhcC5wbmcnLFxuICAgICAgICAgIH07XG4gICAgICAgICAgdGhpcy5jYXJyaWVkSWNvbi5zZXRUZXh0dXJlKCdkaXNoX3NjcmFwJyk7XG4gICAgICAgICAgY2FmZUF1ZGlvLnBsYXkoJ3dyb25nJywgMC41KTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN0LngsIHN0LnkgLSA0MiwgJ1dyb25nIFN0YXRpb24hIFJlY3ljbGUgZm9yIFx1MjY3Qlx1RkUwRiEnLCAnI2I5MWMxYycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGRlZiA9IERJU0hFU1tkSWRdO1xuICAgICAgICAgIHRoaXMuY2FycnlpbmcgPSB7XG4gICAgICAgICAgICBraW5kOiAnZGlzaCcsXG4gICAgICAgICAgICBpZDogZElkLFxuICAgICAgICAgICAgbGFiZWw6IGRlZi5uYW1lLFxuICAgICAgICAgICAgaWNvbjogZGVmLmljb24sXG4gICAgICAgICAgICBjaGFuZ2VUeXBlOiBkZWYuY2hhbmdlVHlwZSxcbiAgICAgICAgICB9O1xuICAgICAgICAgIHRoaXMuY2FycmllZEljb24uc2V0VGV4dHVyZSh0aGlzLmljb25QYXRoVG9UZXh0dXJlS2V5KGRlZi5pY29uKSk7XG4gICAgICAgICAgY2FmZUF1ZGlvLnBsYXkoJ3BvcCcsIDAuNyk7XG4gICAgICAgICAgY29uc3QgY29sb3IgPSBkZWYuY2hhbmdlVHlwZSA9PT0gJ2NoZW1pY2FsJyA/ICcjZWE1ODBjJyA6ICcjMDI4NGM3JztcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN0LngsIHN0LnkgLSA0MiwgYCR7ZGVmLm5hbWV9IFJlYWR5IWAsIGNvbG9yKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnVpLnVwZGF0ZUNhcnJ5aW5nKHRoaXMuY2FycnlpbmcpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIFN0YXJ0IHByZXBwaW5nIGlmIGNhcnJ5aW5nIGFuIGluZ3JlZGllbnQgYW5kIHN0YXRpb24gaXMgZnJlZVxuICAgICAgaWYgKCFzdC5idXN5ICYmICFzdC5yZWFkeURpc2ggJiYgdGhpcy5jYXJyeWluZyAmJiB0aGlzLmNhcnJ5aW5nLmtpbmQgPT09ICdpbmdyZWRpZW50Jykge1xuICAgICAgICBzdC5idXN5ID0gdHJ1ZTtcbiAgICAgICAgc3QucHJvZ3Jlc3MgPSAwO1xuICAgICAgICBjb25zdCBzcGVlZEZhY3RvciA9IDEgKyB0aGlzLnVwZ3JhZGVMZXZlbHMuYXV0b19zdGlycmVyICogMC4zNTtcbiAgICAgICAgc3QuZHVyYXRpb24gPSAyLjAgLyBzcGVlZEZhY3RvcjtcbiAgICAgICAgc3QuaW5wdXRJbmdyZWRpZW50ID0gdGhpcy5jYXJyeWluZy5pZDtcbiAgICAgICAgc3QudmZ4VGltZXIgPSAwO1xuXG4gICAgICAgIHRoaXMuY2FycnlpbmcgPSBudWxsO1xuICAgICAgICB0aGlzLnVpLnVwZGF0ZUNhcnJ5aW5nKG51bGwpO1xuICAgICAgICB0aGlzLmJvdW5jZVNwcml0ZShzdC5zcHJpdGUpO1xuICAgICAgICBzdC5wcm9ncmVzc0JnPy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBzdC5wcm9ncmVzc0ZpbGw/LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHN0LnByb2dyZXNzRmlsbD8uc2V0U2l6ZSgwLCA2KTtcblxuICAgICAgICAvLyBTdGF0aW9uLXNwZWNpZmljIGNyaXNwIFNGWFxuICAgICAgICBpZiAoc3Qua2luZCA9PT0gJ3ByZXBfY2hvcCcpIGNhZmVBdWRpby5wbGF5KCdjaG9wJywgMC43NSk7XG4gICAgICAgIGVsc2UgaWYgKHN0LmtpbmQgPT09ICdwcmVwX2ZyZWV6ZScpIGNhZmVBdWRpby5wbGF5KCdmcmVlemUnLCAwLjcpO1xuICAgICAgICBlbHNlIGlmIChzdC5raW5kID09PSAncHJlcF9kaXNzb2x2ZScpIGNhZmVBdWRpby5wbGF5KCdkaXNzb2x2ZScsIDAuNyk7XG4gICAgICAgIGVsc2UgaWYgKHN0LmtpbmQgPT09ICdwcmVwX2NhcmFtZWxpemUnIHx8IHN0LmtpbmQgPT09ICdwcmVwX2Jha2UnKSBjYWZlQXVkaW8ucGxheSgnc2l6emxlJywgMC43KTtcbiAgICAgICAgZWxzZSBpZiAoc3Qua2luZCA9PT0gJ3ByZXBfcmVhY3QnKSBjYWZlQXVkaW8ucGxheSgnZml6eicsIDAuNzUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RhdGlvbnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5zdGF0aW9ucykge1xuICAgICAgaWYgKCFzdC5idXN5KSBjb250aW51ZTtcbiAgICAgIHN0LnByb2dyZXNzICs9IGR0O1xuICAgICAgc3QudmZ4VGltZXIgKz0gZHQ7XG5cbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEsIHN0LnByb2dyZXNzIC8gc3QuZHVyYXRpb24pO1xuICAgICAgc3QucHJvZ3Jlc3NGaWxsPy5zZXRTaXplKE1hdGgucm91bmQoNjggKiBwY3QpLCA2KTtcblxuICAgICAgLy8gRXhwcmVzc2l2ZSBvbmdvaW5nIHBoeXNpY2FsL2NoZW1pY2FsIFZGWFxuICAgICAgaWYgKHN0LnZmeFRpbWVyID49IDAuMjQpIHtcbiAgICAgICAgc3QudmZ4VGltZXIgPSAwO1xuICAgICAgICBpZiAoc3Quem9uZSA9PT0gJ2NoZW1pY2FsJykge1xuICAgICAgICAgIHRoaXMuc3Bhd25DaGVtaWNhbENsdWVWZngoc3QpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc3Bhd25QaHlzaWNhbENsdWVWZngoc3QpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzdC5wcm9ncmVzcyA+PSBzdC5kdXJhdGlvbikge1xuICAgICAgICBzdC5idXN5ID0gZmFsc2U7XG4gICAgICAgIHN0LnByb2dyZXNzQmc/LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBzdC5wcm9ncmVzc0ZpbGw/LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICAgIGNvbnN0IHJlc3VsdCA9IHJlc29sdmVSZWNpcGUoc3QuaW5wdXRJbmdyZWRpZW50ISwgc3Qua2luZCk7XG4gICAgICAgIHN0LmlucHV0SW5ncmVkaWVudCA9IG51bGw7XG4gICAgICAgIHN0LnJlYWR5RGlzaCA9IHJlc3VsdDtcblxuICAgICAgICBjb25zdCB0ZXhLZXkgPVxuICAgICAgICAgIHJlc3VsdCA9PT0gJ3NjcmFwJyA/ICdkaXNoX3NjcmFwJyA6IHRoaXMuaWNvblBhdGhUb1RleHR1cmVLZXkoRElTSEVTW3Jlc3VsdF0uaWNvbik7XG4gICAgICAgIHN0Lml0ZW1JY29uPy5zZXRUZXh0dXJlKHRleEtleSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdGhpcy5ib3VuY2VTcHJpdGUoc3Quc3ByaXRlKTtcblxuICAgICAgICBpZiAocmVzdWx0ID09PSAnc2NyYXAnKSB7XG4gICAgICAgICAgY2FmZUF1ZGlvLnBsYXkoJ3dyb25nJywgMC41NSk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzdC54LCBzdC55IC0gNDYsICdXcm9uZyBDaGFuZ2UhIFNjcmFwIScsICcjZGMyNjI2Jyk7XG4gICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlcyhzdC54LCBzdC55IC0gMTYsIDB4NTc1MzRlLCA4KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBkZWYgPSBESVNIRVNbcmVzdWx0XTtcbiAgICAgICAgICBjYWZlQXVkaW8ucGxheSgncG9wJywgMC42NSk7XG4gICAgICAgICAgaWYgKGRlZi5jaGFuZ2VUeXBlID09PSAnY2hlbWljYWwnKSB7XG4gICAgICAgICAgICBjb25zdCBjbHVlID0gZGVmLmNsdWVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGRlZi5jbHVlcy5sZW5ndGgpXTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoc3QueCwgc3QueSAtIDQ2LCBgXHUyNzI4ICR7Y2x1ZX0hYCwgJyNlYTU4MGMnKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXMoc3QueCwgc3QueSAtIDE4LCAweGY5NzMxNiwgMTIpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHN0LngsIHN0LnkgLSA0NiwgYFx1Mjc0NFx1RkUwRiAke2RlZi5jbHVlc1swXX0hYCwgJyMwMjg0YzcnKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZXMoc3QueCwgc3QueSAtIDE4LCAweDM4YmRmOCwgOCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNoZW1pY2FsQ2x1ZVZmeChzdDogU3RhdGlvbkVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9yID1cbiAgICAgIHN0LmtpbmQgPT09ICdwcmVwX3JlYWN0JyA/IDB4ZmFjYzE1IDogc3Qua2luZCA9PT0gJ3ByZXBfY2FyYW1lbGl6ZScgPyAweGY5NzMxNiA6IDB4ZmI5MjNjO1xuICAgIC8vIFJpc2luZyBnYXMgYnViYmxlcyAvIGhlYXQgc3RlYW0gLyBhcm9tYSBzd2lybHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgYnggPSBzdC54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjQsIDI0KTtcbiAgICAgIGNvbnN0IGJ5ID0gc3QueSAtIDEwO1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGQuaW1hZ2UoYngsIGJ5LCAnc29mdF9kb3QnKS5zZXRUaW50KGNvbG9yKS5zZXRTY2FsZShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4yNSwgMC41KSk7XG4gICAgICB0aGlzLnZmeENvbnRhaW5lci5hZGQoZG90KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGRvdCxcbiAgICAgICAgeTogYnkgLSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDM0LCA1OCksXG4gICAgICAgIHg6IGJ4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTYsIDE2KSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjA4LFxuICAgICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZG90LmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QaHlzaWNhbENsdWVWZngoc3Q6IFN0YXRpb25FbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvciA9IHN0LmtpbmQgPT09ICdwcmVwX2ZyZWV6ZScgPyAweDdkZDNmYyA6IHN0LmtpbmQgPT09ICdwcmVwX2Rpc3NvbHZlJyA/IDB4MzhiZGY4IDogMHgyZGQ0YmY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IGJ4ID0gc3QueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTIyLCAyMik7XG4gICAgICBjb25zdCBieSA9IHN0LnkgLSA4O1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGQuaW1hZ2UoYngsIGJ5LCAnc29mdF9kb3QnKS5zZXRUaW50KGNvbG9yKS5zZXRTY2FsZSgwLjI4KTtcbiAgICAgIHRoaXMudmZ4Q29udGFpbmVyLmFkZChkb3QpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB5OiBieSAtIFBoYXNlci5NYXRoLkJldHdlZW4oMjAsIDM2KSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA0MDAsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU9yZGVycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGF0aWVuY2VTY2FsZSA9IDEgLyAoMSArIHRoaXMudXBncmFkZUxldmVscy53YXJtaW5nX2xhbXBzICogMC4yNSk7XG5cbiAgICBsZXQgZXhwaXJlZCA9IGZhbHNlO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLm9yZGVycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5vcmRlcnNbaV0ucGF0aWVuY2UgLT0gZHQgKiBwYXRpZW5jZVNjYWxlO1xuICAgICAgaWYgKHRoaXMub3JkZXJzW2ldLnBhdGllbmNlIDw9IDApIHtcbiAgICAgICAgdGhpcy5vcmRlcnMuc3BsaWNlKGksIDEpO1xuICAgICAgICBleHBpcmVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5saXZlcyAtPSAxO1xuICAgICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICAgIGNhZmVBdWRpby5wbGF5KCd3cm9uZycsIDAuNyk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoMzMwLCAxMjAsICdEaW5lciBMZWZ0ISAtMSBcdTI3NjRcdUZFMEYnLCAnI2RjMjYyNicpO1xuICAgICAgICB0aGlzLnN5bmNIVUQoKTtcbiAgICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5vcmRlclNwYXduVGltZXIgLT0gZHQ7XG4gICAgY29uc3QgbWF4Q29uY3VycmVudCA9IHRoaXMuZGlzaGVzU2VydmVkID49IDYgPyAzIDogMjtcbiAgICBpZiAodGhpcy5vcmRlclNwYXduVGltZXIgPD0gMCAmJiB0aGlzLm9yZGVycy5sZW5ndGggPCBtYXhDb25jdXJyZW50KSB7XG4gICAgICB0aGlzLnNwYXduT3JkZXIoKTtcbiAgICAgIHRoaXMub3JkZXJTcGF3blRpbWVyID0gTWF0aC5tYXgoNS41LCA5LjUgLSB0aGlzLmRpc2hlc1NlcnZlZCAqIDAuMjUpO1xuICAgICAgZXhwaXJlZCA9IHRydWU7XG4gICAgfVxuXG4gICAgdGhpcy5vcmRlcnNSZW5kZXJBY2N1bSArPSBkdDtcbiAgICBpZiAoZXhwaXJlZCB8fCB0aGlzLm9yZGVyc1JlbmRlckFjY3VtID49IDAuMTUpIHtcbiAgICAgIHRoaXMub3JkZXJzUmVuZGVyQWNjdW0gPSAwO1xuICAgICAgdGhpcy51aS5yZW5kZXJPcmRlcnModGhpcy5vcmRlcnMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25PcmRlcihmb3JjZWRJZD86IEV4Y2x1ZGU8RGlzaElkLCAnc2NyYXAnPik6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IGZvcmNlZElkXG4gICAgICA/IERJU0hFU1tmb3JjZWRJZF1cbiAgICAgIDogRElTSF9MSVNUW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIERJU0hfTElTVC5sZW5ndGgpXTtcbiAgICAvLyBBZnRlciA1IHNlcnZlZCBkaXNoZXMsIG9jY2FzaW9uYWxseSBoaWRlIHRoZSBQaHlzaWNhbC9DaGVtaWNhbCBiYWRnZSBzbyBzdHVkZW50cyBhcHBseSB0aGVpciBza2lsbCFcbiAgICBjb25zdCBoaWRlVHlwZUJhZGdlID0gdGhpcy5kaXNoZXNTZXJ2ZWQgPj0gNSAmJiBNYXRoLnJhbmRvbSgpIDwgMC40NTtcbiAgICBjb25zdCBtYXhQYXRpZW5jZSA9IE1hdGgubWF4KDI0LCAzOCAtIE1hdGgubWluKDEwLCB0aGlzLmRpc2hlc1NlcnZlZCAqIDAuNSkpO1xuICAgIHRoaXMub3JkZXJzLnB1c2goe1xuICAgICAgdWlkOiB0aGlzLm5leHRPcmRlclVpZCsrLFxuICAgICAgZGlzaElkOiBkZWYuaWQsXG4gICAgICBwYXRpZW5jZTogbWF4UGF0aWVuY2UsXG4gICAgICBtYXhQYXRpZW5jZSxcbiAgICAgIGhpZGVUeXBlQmFkZ2UsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUluc3BlY3Rpb25UaW1lcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5pbnNwZWN0aW9uQ29vbGRvd24gLT0gZHQ7XG4gICAgaWYgKHRoaXMuaW5zcGVjdGlvbkNvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMuaW5zcGVjdGlvbkNvb2xkb3duID0gNDI7XG4gICAgICB0aGlzLnRyaWdnZXJJbnNwZWN0aW9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJJbnNwZWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAnaW5zcGVjdGlvbic7XG4gICAgdGhpcy5tb3ZlVGFyZ2V0ID0gbnVsbDtcbiAgICB0aGlzLnRhcmdldFN0YXRpb24gPSBudWxsO1xuXG4gICAgLy8gUGljayBhIGZyZXNoIHRyaXZpYSBxdWVzdGlvblxuICAgIGlmICh0aGlzLnVzZWRUcml2aWFJbmRpY2VzLnNpemUgPj0gVFJJVklBX1FVRVNUSU9OUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudXNlZFRyaXZpYUluZGljZXMuY2xlYXIoKTtcbiAgICB9XG4gICAgbGV0IGlkeCA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIFRSSVZJQV9RVUVTVElPTlMubGVuZ3RoKTtcbiAgICB3aGlsZSAodGhpcy51c2VkVHJpdmlhSW5kaWNlcy5oYXMoaWR4KSkge1xuICAgICAgaWR4ID0gKGlkeCArIDEpICUgVFJJVklBX1FVRVNUSU9OUy5sZW5ndGg7XG4gICAgfVxuICAgIHRoaXMudXNlZFRyaXZpYUluZGljZXMuYWRkKGlkeCk7XG4gICAgdGhpcy5jdXJyZW50VHJpdmlhID0gVFJJVklBX1FVRVNUSU9OU1tpZHhdO1xuXG4gICAgLy8gU2hvdyBpbnNwZWN0b3Igc2xpZGluZyB1cCB0byB0aGUgc2VydmluZyBjb3VudGVyXG4gICAgdGhpcy5pbnNwZWN0b3JTcHJpdGUuc2V0UG9zaXRpb24oMzMwLCA3NCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5pbnNwZWN0b3JTcHJpdGUsXG4gICAgICB5OiA5NixcbiAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIGNhZmVBdWRpby5wbGF5KCdpbnNwZWN0b3InLCAwLjc1KTtcbiAgICB0aGlzLnVpLnNob3dJbnNwZWN0aW9uKHRoaXMuY3VycmVudFRyaXZpYSk7XG4gIH1cblxuICBwcml2YXRlIGFuc3dlckluc3BlY3Rpb24oY2hvaWNlOiBDaGFuZ2VUeXBlKTogeyBjb3JyZWN0OiBib29sZWFuOyBleHBsYW5hdGlvbjogc3RyaW5nIH0ge1xuICAgIGNvbnN0IHEgPSB0aGlzLmN1cnJlbnRUcml2aWEhO1xuICAgIGNvbnN0IGNvcnJlY3QgPSBjaG9pY2UgPT09IHEuYW5zd2VyO1xuICAgIGlmIChjb3JyZWN0KSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDI1MDtcbiAgICAgIHRoaXMudG9rZW5zICs9IDI7XG4gICAgICB0aGlzLmluc3BlY3Rpb25zUGFzc2VkICs9IDE7XG4gICAgICBpZiAodGhpcy5saXZlcyA8IHRoaXMubWF4TGl2ZXMpIHtcbiAgICAgICAgdGhpcy5saXZlcyArPSAxO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICAgIHBsYXRmb3JtLnNhdmVCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgICAgfVxuICAgICAgY2FmZUF1ZGlvLnBsYXkoJ3VwZ3JhZGUnLCAwLjc1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2FmZUF1ZGlvLnBsYXkoJ3dyb25nJywgMC42NSk7XG4gICAgfVxuICAgIHRoaXMuc3luY0hVRCgpO1xuICAgIHJldHVybiB7IGNvcnJlY3QsIGV4cGxhbmF0aW9uOiBxLmV4cGxhbmF0aW9uIH07XG4gIH1cblxuICBwcml2YXRlIHJlc3VtZUZyb21JbnNwZWN0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuaW5zcGVjdG9yU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVXBncmFkZXMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjYWZlQXVkaW8ucGxheSgncG9wJywgMC42KTtcbiAgICB0aGlzLnNjcmVlbiA9ICd1cGdyYWRlcyc7XG4gICAgdGhpcy5tb3ZlVGFyZ2V0ID0gbnVsbDtcbiAgICB0aGlzLnRhcmdldFN0YXRpb24gPSBudWxsO1xuICAgIHRoaXMudWkuc2hvd1VwZ3JhZGVzKHRoaXMudG9rZW5zLCB0aGlzLnVwZ3JhZGVMZXZlbHMpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZVVwZ3JhZGVzKCk6IHZvaWQge1xuICAgIHRoaXMudWkuaGlkZVVwZ3JhZGVzKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gIH1cblxuICBwcml2YXRlIGJ1eVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IFVQR1JBREVTLmZpbmQoKHUpID0+IHUuaWQgPT09IGlkKTtcbiAgICBpZiAoIWRlZikgcmV0dXJuO1xuICAgIGNvbnN0IGx2ID0gdGhpcy51cGdyYWRlTGV2ZWxzW2lkXTtcbiAgICBjb25zdCBjb3N0ID0gZGVmLmJhc2VDb3N0ICsgbHYgKiBkZWYuY29zdFN0ZXA7XG4gICAgaWYgKGx2ID49IGRlZi5tYXhMZXZlbCB8fCB0aGlzLnRva2VucyA8IGNvc3QpIHJldHVybjtcblxuICAgIHRoaXMudG9rZW5zIC09IGNvc3Q7XG4gICAgdGhpcy51cGdyYWRlTGV2ZWxzW2lkXSA9IGx2ICsgMTtcbiAgICBjYWZlQXVkaW8ucGxheSgndXBncmFkZScsIDAuNzUpO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICAgIHRoaXMudWkuc2hvd1VwZ3JhZGVzKHRoaXMudG9rZW5zLCB0aGlzLnVwZ3JhZGVMZXZlbHMpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHBsYXRmb3JtLnNhdmVCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgIH1cbiAgICB0aGlzLnVpLnNob3dHYW1lT3Zlcih0aGlzLnNjb3JlLCB0aGlzLmJlc3RTY29yZSwgdGhpcy5kaXNoZXNTZXJ2ZWQsIHRoaXMuaW5zcGVjdGlvbnNQYXNzZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSFVEKCk6IHZvaWQge1xuICAgIHRoaXMudWkudXBkYXRlU3RhdHModGhpcy5zY29yZSwgdGhpcy5zdHJlYWssIHRoaXMubGl2ZXMsIHRoaXMubWF4TGl2ZXMsIHRoaXMudG9rZW5zKTtcbiAgfVxuXG4gIHByaXZhdGUgaWNvblBhdGhUb1RleHR1cmVLZXkocGF0aDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBmaWxlID0gcGF0aC5zcGxpdCgnLycpLnBvcCgpIHx8ICdkaXNoX2ZydWl0LnBuZyc7XG4gICAgcmV0dXJuIGZpbGUucmVwbGFjZSgnLnBuZycsICcnKTtcbiAgfVxuXG4gIHByaXZhdGUgYm91bmNlU3ByaXRlKHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlKTogdm9pZCB7XG4gICAgY29uc3QgYmFzZSA9IHNwcml0ZS5zY2FsZVg7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHNwcml0ZSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNwcml0ZSxcbiAgICAgIHNjYWxlWDogYmFzZSAqIDEuMTIsXG4gICAgICBzY2FsZVk6IGJhc2UgKiAwLjksXG4gICAgICBkdXJhdGlvbjogOTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzcHJpdGUuc2V0U2NhbGUoYmFzZSksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduVGFwUmlwcGxlKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAxMCwgY29sb3IsIDApLnNldFN0cm9rZVN0eWxlKDMsIGNvbG9yLCAwLjkpO1xuICAgIHRoaXMudmZ4Q29udGFpbmVyLmFkZChyaW5nKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlOiAyLjgsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAzMjAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpbmcuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBhcnRpY2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yLCAwLjIpO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMjQsIDU4KTtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkLmltYWdlKHgsIHksICdzb2Z0X2RvdCcpLnNldFRpbnQoY29sb3IpLnNldFNjYWxlKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjI1LCAwLjQ1KSk7XG4gICAgICB0aGlzLnZmeENvbnRhaW5lci5hZGQoZG90KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGRvdCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZykgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nKSAqIGRpc3QgLSAxNCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjA1LFxuICAgICAgICBkdXJhdGlvbjogNDYwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy52ZnhDb250YWluZXIuYWRkKHQpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0LFxuICAgICAgeTogeSAtIDQ0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTE1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldFB1YmxpY1N0YXRlKCk6IFB1YmxpY0dhbWVTdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgbWF4U3RyZWFrOiB0aGlzLm1heFN0cmVhayxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IHRoaXMubWF4TGl2ZXMsXG4gICAgICB0b2tlbnM6IHRoaXMudG9rZW5zLFxuICAgICAgZGlzaGVzU2VydmVkOiB0aGlzLmRpc2hlc1NlcnZlZCxcbiAgICAgIGluc3BlY3Rpb25zUGFzc2VkOiB0aGlzLmluc3BlY3Rpb25zUGFzc2VkLFxuICAgICAgYWN0aXZlT3JkZXJzOiB0aGlzLm9yZGVycy5sZW5ndGgsXG4gICAgICBjYXJyeWluZzogdGhpcy5jYXJyeWluZyA/IHRoaXMuY2FycnlpbmcubGFiZWwgOiBudWxsLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5jaGVmWCksIHk6IE1hdGgucm91bmQodGhpcy5jaGVmWSkgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2hvcCdcbiAgfCAnZnJlZXplJ1xuICB8ICdkaXNzb2x2ZSdcbiAgfCAnc2l6emxlJ1xuICB8ICdmaXp6J1xuICB8ICdiZWxsJ1xuICB8ICdjb3JyZWN0J1xuICB8ICd3cm9uZydcbiAgfCAncG9wJ1xuICB8ICdpbnNwZWN0b3InXG4gIHwgJ3VwZ3JhZGUnO1xuXG5jb25zdCBTRlhfUEFUSFM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gIGNob3A6ICdhc3NldHMvYXVkaW8vc2Z4X2Nob3Aud2F2JyxcbiAgZnJlZXplOiAnYXNzZXRzL2F1ZGlvL3NmeF9mcmVlemUud2F2JyxcbiAgZGlzc29sdmU6ICdhc3NldHMvYXVkaW8vc2Z4X2Rpc3NvbHZlLndhdicsXG4gIHNpenpsZTogJ2Fzc2V0cy9hdWRpby9zZnhfc2l6emxlLndhdicsXG4gIGZpeno6ICdhc3NldHMvYXVkaW8vc2Z4X2Zpenoud2F2JyxcbiAgYmVsbDogJ2Fzc2V0cy9hdWRpby9zZnhfYmVsbC53YXYnLFxuICBjb3JyZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9jb3JyZWN0LndhdicsXG4gIHdyb25nOiAnYXNzZXRzL2F1ZGlvL3NmeF93cm9uZy53YXYnLFxuICBwb3A6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcC53YXYnLFxuICBpbnNwZWN0b3I6ICdhc3NldHMvYXVkaW8vc2Z4X2luc3BlY3Rvci53YXYnLFxuICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQ2FmZUF1ZGlvIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHVibGljIG11dGVkID0gZmFsc2U7XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnByZWxvYWRTZngoKTtcbiAgICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYmdtICYmICF0aGlzLm11dGVkICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRTZngoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIChPYmplY3Qua2V5cyhTRlhfUEFUSFMpIGFzIFNmeEtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGZldGNoKFNGWF9QQVRIU1trZXldKVxuICAgICAgICAudGhlbigocmVzKSA9PiByZXMuYXJyYXlCdWZmZXIoKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4gY3R4LmRlY29kZUF1ZGlvRGF0YShidWYpKVxuICAgICAgICAudGhlbigoZGVjb2RlZCkgPT4gdGhpcy5idWZmZXJzLnNldChrZXksIGRlY29kZWQpKVxuICAgICAgICAuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICBjb25zdCBlbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9jYWZlLm1wMycpO1xuICAgICAgZWwubG9vcCA9IHRydWU7XG4gICAgICBlbC52b2x1bWUgPSAwLjI4O1xuICAgICAgdGhpcy5iZ20gPSBlbDtcbiAgICB9XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIGlmICh0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBhdXNlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBidWZmZXIgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSk7XG4gICAgaWYgKCFidWZmZXIpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBzY2hlZHVsaW5nIGVycm9ycyB3aGVuIHRhYiBpcyBpbmFjdGl2ZVxuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgY29uc3QgY2FmZUF1ZGlvID0gbmV3IENhZmVBdWRpbygpO1xuIiwgImltcG9ydCB7IERpc2hEZWYsIERpc2hJZCwgSW5ncmVkaWVudElkLCBTdGF0aW9uS2luZCwgVHJpdmlhUXVlc3Rpb24sIFVwZ3JhZGVEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IElOR1JFRElFTlRTOiBSZWNvcmQ8SW5ncmVkaWVudElkLCB7IGlkOiBJbmdyZWRpZW50SWQ7IGxhYmVsOiBzdHJpbmc7IHNob3J0TGFiZWw6IHN0cmluZzsgaWNvbjogc3RyaW5nOyB0aW50OiBudW1iZXIgfT4gPSB7XG4gIGZydWl0OiB7XG4gICAgaWQ6ICdmcnVpdCcsXG4gICAgbGFiZWw6ICdGcmVzaCBGcnVpdCcsXG4gICAgc2hvcnRMYWJlbDogJ0ZydWl0JyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvZGlzaF9jcmF0ZS5wbmcnLFxuICAgIHRpbnQ6IDB4ZWY0NDQ0LFxuICB9LFxuICBzdWdhcjoge1xuICAgIGlkOiAnc3VnYXInLFxuICAgIGxhYmVsOiAnUmF3IFN1Z2FyJyxcbiAgICBzaG9ydExhYmVsOiAnU3VnYXInLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9kaXNoX3N1Z2Fyd2F0ZXIucG5nJyxcbiAgICB0aW50OiAweDM4YmRmOCxcbiAgfSxcbiAgZG91Z2g6IHtcbiAgICBpZDogJ2RvdWdoJyxcbiAgICBsYWJlbDogJ1llYXN0IERvdWdoJyxcbiAgICBzaG9ydExhYmVsOiAnRG91Z2gnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9kaXNoX2JyZWFkLnBuZycsXG4gICAgdGludDogMHhmNTllMGIsXG4gIH0sXG4gIGxlbW9uX3NvZGE6IHtcbiAgICBpZDogJ2xlbW9uX3NvZGEnLFxuICAgIGxhYmVsOiAnTGVtb24gKyBTb2RhJyxcbiAgICBzaG9ydExhYmVsOiAnTGVtb24rU29kYScsXG4gICAgaWNvbjogJ2Fzc2V0cy9zcHJpdGVzL2Rpc2hfbGVtb25hZGUucG5nJyxcbiAgICB0aW50OiAweGVhYjMwOCxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBESVNIRVM6IFJlY29yZDxFeGNsdWRlPERpc2hJZCwgJ3NjcmFwJz4sIERpc2hEZWY+ID0ge1xuICBzbGljZWRfZnJ1aXQ6IHtcbiAgICBpZDogJ3NsaWNlZF9mcnVpdCcsXG4gICAgbmFtZTogJ1NsaWNlZCBGcnVpdCcsXG4gICAgY2hhbmdlVHlwZTogJ3BoeXNpY2FsJyxcbiAgICBpbmdyZWRpZW50OiAnZnJ1aXQnLFxuICAgIHN0YXRpb246ICdwcmVwX2Nob3AnLFxuICAgIHN0YXRpb25TaG9ydDogJ0Nob3AnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9kaXNoX2ZydWl0LnBuZycsXG4gICAgY2x1ZXM6IFsnU2hhcGUgQ2hhbmdlZCcsICdTYW1lIFN1YnN0YW5jZSddLFxuICAgIGNsdWVDYWxsb3V0OiAnU0hBUEUgT05MWSEgUEhZU0lDQUwhJyxcbiAgICBiYXNlU2NvcmU6IDEwMCxcbiAgfSxcbiAgYmVycnlfaWNlcG9wOiB7XG4gICAgaWQ6ICdiZXJyeV9pY2Vwb3AnLFxuICAgIG5hbWU6ICdCZXJyeSBJY2UgUG9wJyxcbiAgICBjaGFuZ2VUeXBlOiAncGh5c2ljYWwnLFxuICAgIGluZ3JlZGllbnQ6ICdmcnVpdCcsXG4gICAgc3RhdGlvbjogJ3ByZXBfZnJlZXplJyxcbiAgICBzdGF0aW9uU2hvcnQ6ICdGcmVlemUnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9kaXNoX2ljZXBvcC5wbmcnLFxuICAgIGNsdWVzOiBbJ1N0YXRlIENoYW5nZScsICdSZXZlcnNpYmxlJ10sXG4gICAgY2x1ZUNhbGxvdXQ6ICdTVEFURSBDSEFOR0UhIFBIWVNJQ0FMIScsXG4gICAgYmFzZVNjb3JlOiAxMTAsXG4gIH0sXG4gIHN1Z2FyX3dhdGVyOiB7XG4gICAgaWQ6ICdzdWdhcl93YXRlcicsXG4gICAgbmFtZTogJ1N1Z2FyIFdhdGVyJyxcbiAgICBjaGFuZ2VUeXBlOiAncGh5c2ljYWwnLFxuICAgIGluZ3JlZGllbnQ6ICdzdWdhcicsXG4gICAgc3RhdGlvbjogJ3ByZXBfZGlzc29sdmUnLFxuICAgIHN0YXRpb25TaG9ydDogJ0Rpc3NvbHZlJyxcbiAgICBpY29uOiAnYXNzZXRzL3Nwcml0ZXMvZGlzaF9zdWdhcndhdGVyLnBuZycsXG4gICAgY2x1ZXM6IFsnRGlzc29sdmVkIE1peCcsICdSZXZlcnNpYmxlJ10sXG4gICAgY2x1ZUNhbGxvdXQ6ICdESVNTT0xWRUQhIFBIWVNJQ0FMIScsXG4gICAgYmFzZVNjb3JlOiAxMTAsXG4gIH0sXG4gIGNhcmFtZWxfc3VnYXI6IHtcbiAgICBpZDogJ2NhcmFtZWxfc3VnYXInLFxuICAgIG5hbWU6ICdDYXJhbWVsaXplZCBTdWdhcicsXG4gICAgY2hhbmdlVHlwZTogJ2NoZW1pY2FsJyxcbiAgICBpbmdyZWRpZW50OiAnc3VnYXInLFxuICAgIHN0YXRpb246ICdwcmVwX2NhcmFtZWxpemUnLFxuICAgIHN0YXRpb25TaG9ydDogJ0NhcmFtZWxpemUnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9kaXNoX2NhcmFtZWwucG5nJyxcbiAgICBjbHVlczogWydDb2xvciBTaGlmdCcsICdTd2VldCBPZG9yJywgJ0hlYXQnXSxcbiAgICBjbHVlQ2FsbG91dDogJ0NPTE9SIFNISUZUICsgT0RPUiEgQ0hFTUlDQUwhJyxcbiAgICBiYXNlU2NvcmU6IDE0MCxcbiAgfSxcbiAgYmFrZWRfYnJlYWQ6IHtcbiAgICBpZDogJ2Jha2VkX2JyZWFkJyxcbiAgICBuYW1lOiAnQmFrZWQgQnJlYWQnLFxuICAgIGNoYW5nZVR5cGU6ICdjaGVtaWNhbCcsXG4gICAgaW5ncmVkaWVudDogJ2RvdWdoJyxcbiAgICBzdGF0aW9uOiAncHJlcF9iYWtlJyxcbiAgICBzdGF0aW9uU2hvcnQ6ICdGZXJtZW50L0Jha2UnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9kaXNoX2JyZWFkLnBuZycsXG4gICAgY2x1ZXM6IFsnR2FzIEJ1YmJsZXMnLCAnR29sZGVuIENydXN0JywgJ1dhcm0gQXJvbWEnXSxcbiAgICBjbHVlQ2FsbG91dDogJ1JJU0lORyBHQVMgKyBBUk9NQSEgQ0hFTUlDQUwhJyxcbiAgICBiYXNlU2NvcmU6IDE0MCxcbiAgfSxcbiAgZml6enlfbGVtb25hZGU6IHtcbiAgICBpZDogJ2Zpenp5X2xlbW9uYWRlJyxcbiAgICBuYW1lOiAnRml6enkgTGVtb25hZGUnLFxuICAgIGNoYW5nZVR5cGU6ICdjaGVtaWNhbCcsXG4gICAgaW5ncmVkaWVudDogJ2xlbW9uX3NvZGEnLFxuICAgIHN0YXRpb246ICdwcmVwX3JlYWN0JyxcbiAgICBzdGF0aW9uU2hvcnQ6ICdBY2lkLUJhc2UnLFxuICAgIGljb246ICdhc3NldHMvc3ByaXRlcy9kaXNoX2xlbW9uYWRlLnBuZycsXG4gICAgY2x1ZXM6IFsnQ09cdTIwODIgR2FzIEJ1YmJsZXMnLCAnRml6emluZyBSZWFjdGlvbiddLFxuICAgIGNsdWVDYWxsb3V0OiAnQ09cdTIwODIgR0FTIEJVQkJMRVMhIENIRU1JQ0FMIScsXG4gICAgYmFzZVNjb3JlOiAxNTAsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRElTSF9MSVNUOiBEaXNoRGVmW10gPSBPYmplY3QudmFsdWVzKERJU0hFUyk7XG5cbi8qKiBSZXNvbHZlcyB3aGF0IGRpc2ggaXMgcHJvZHVjZWQgd2hlbiBjb21iaW5pbmcgYW4gaW5ncmVkaWVudCBhdCBhIHByZXAgc3RhdGlvbi4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvbHZlUmVjaXBlKGluZ3JlZGllbnQ6IEluZ3JlZGllbnRJZCwgc3RhdGlvbjogU3RhdGlvbktpbmQpOiBEaXNoSWQge1xuICBmb3IgKGNvbnN0IGRpc2ggb2YgRElTSF9MSVNUKSB7XG4gICAgaWYgKGRpc2guaW5ncmVkaWVudCA9PT0gaW5ncmVkaWVudCAmJiBkaXNoLnN0YXRpb24gPT09IHN0YXRpb24pIHtcbiAgICAgIHJldHVybiBkaXNoLmlkO1xuICAgIH1cbiAgfVxuICByZXR1cm4gJ3NjcmFwJztcbn1cblxuZXhwb3J0IGNvbnN0IFVQR1JBREVTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2F1dG9fc3RpcnJlcicsXG4gICAgbmFtZTogJ0F1dG8tU3RpcnJlcicsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REYwMCcsXG4gICAgZGVzY3JpcHRpb246ICdQcmVwIHN0YXRpb25zIGZpbmlzaCAzNSUgZmFzdGVyIHBlciBsZXZlbCEnLFxuICAgIG1heExldmVsOiAzLFxuICAgIGJhc2VDb3N0OiAyLFxuICAgIGNvc3RTdGVwOiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcGVlZF9ib290cycsXG4gICAgbmFtZTogJ0xhYiBTcGVlZCBCb290cycsXG4gICAgaWNvbjogJ1x1RDgzRFx1REM1RicsXG4gICAgZGVzY3JpcHRpb246ICdDaGVmIHppcHMgYWNyb3NzIHRoZSBjYWZcdTAwRTkgMTglIGZhc3RlciBwZXIgbGV2ZWwhJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlQ29zdDogMixcbiAgICBjb3N0U3RlcDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2FybWluZ19sYW1wcycsXG4gICAgbmFtZTogJ1dhcm1pbmcgTGFtcHMnLFxuICAgIGljb246ICdcdUQ4M0RcdURDQTEnLFxuICAgIGRlc2NyaXB0aW9uOiAnRGluZXJzIHdhaXQgMjUlIGxvbmdlciBiZWZvcmUgbG9zaW5nIHBhdGllbmNlIScsXG4gICAgbWF4TGV2ZWw6IDIsXG4gICAgYmFzZUNvc3Q6IDMsXG4gICAgY29zdFN0ZXA6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhdGFseXN0X2ZsYXNrJyxcbiAgICBuYW1lOiAnQ2F0YWx5c3QgRmxhc2snLFxuICAgIGljb246ICdcdTI2OTdcdUZFMEYnLFxuICAgIGRlc2NyaXB0aW9uOiAnKzUwIGJvbnVzIHBvaW50cyBvbiBldmVyeSBkaXNoIHNlcnZlZCEnLFxuICAgIG1heExldmVsOiAyLFxuICAgIGJhc2VDb3N0OiAzLFxuICAgIGNvc3RTdGVwOiAyLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRSSVZJQV9RVUVTVElPTlM6IFRyaXZpYVF1ZXN0aW9uW10gPSBbXG4gIHtcbiAgICBwcm9tcHQ6ICdNZWx0aW5nIGJ1dHRlciBpbiBhIHdhcm0gcGFuIHR1cm5zIGl0IGZyb20gc29saWQgdG8gbGlxdWlkLiBXaGF0IGtpbmQgb2YgY2hhbmdlIGlzIHRoaXM/JyxcbiAgICBhbnN3ZXI6ICdwaHlzaWNhbCcsXG4gICAgZXhwbGFuYXRpb246ICdNZWx0aW5nIG9ubHkgY2hhbmdlcyB0aGUgc3RhdGUgb2YgbWF0dGVyIFx1MjAxNCBjb29saW5nIGl0IHR1cm5zIGl0IHJpZ2h0IGJhY2sgaW50byBzb2xpZCBidXR0ZXIhJyxcbiAgfSxcbiAge1xuICAgIHByb21wdDogJ01peGluZyBiYWtpbmcgc29kYSBpbnRvIGxlbW9uIGp1aWNlIHByb2R1Y2VzIHJhcGlkIGZpenppbmcgQ09cdTIwODIgZ2FzIGJ1YmJsZXMhJyxcbiAgICBhbnN3ZXI6ICdjaGVtaWNhbCcsXG4gICAgZXhwbGFuYXRpb246ICdOZXcgZ2FzIGJ1YmJsZXMgZm9ybWluZyBmcm9tIGFuIGFjaWQtYmFzZSByZWFjdGlvbiBwcm92ZSBhIGJyYW5kLW5ldyBzdWJzdGFuY2Ugd2FzIGNyZWF0ZWQuJyxcbiAgfSxcbiAge1xuICAgIHByb21wdDogJ0Nob3BwaW5nIGZyZXNoIGFwcGxlcyBhbmQga2l3aSBpbnRvIGJpdGUtc2l6ZWQgZnJ1aXQgc2FsYWQgc2xpY2VzLicsXG4gICAgYW5zd2VyOiAncGh5c2ljYWwnLFxuICAgIGV4cGxhbmF0aW9uOiAnQ3V0dGluZyBvbmx5IGNoYW5nZXMgdGhlIHNpemUgYW5kIHNoYXBlIFx1MjAxNCB0aGUgZnJ1aXQgaXMgc3RpbGwgdGhlIGV4YWN0IHNhbWUgc3Vic3RhbmNlLicsXG4gIH0sXG4gIHtcbiAgICBwcm9tcHQ6ICdIZWF0aW5nIHdoaXRlIHN1Z2FyIHVudGlsIGl0IHR1cm5zIGdsb3NzeSBhbWJlciBicm93biBhbmQgc21lbGxzIGxpa2Ugc3dlZXQgY2FyYW1lbC4nLFxuICAgIGFuc3dlcjogJ2NoZW1pY2FsJyxcbiAgICBleHBsYW5hdGlvbjogJ0NhcmFtZWxpemF0aW9uIGNhdXNlcyBhIHBlcm1hbmVudCBjb2xvciBzaGlmdCBhbmQgbmV3IG9kb3IgXHUyMDE0IGhlYXQgYnJva2Ugc3VnYXIgaW50byBuZXcgY29tcG91bmRzIScsXG4gIH0sXG4gIHtcbiAgICBwcm9tcHQ6ICdEaXNzb2x2aW5nIGEgc3Bvb25mdWwgb2Ygc3VnYXIgaW50byBhIGdsYXNzIG9mIGNsZWFyIHdhdGVyLicsXG4gICAgYW5zd2VyOiAncGh5c2ljYWwnLFxuICAgIGV4cGxhbmF0aW9uOiAnRGlzc29sdmluZyBmb3JtcyBhIG1peHR1cmUuIElmIHlvdSBldmFwb3JhdGUgdGhlIHdhdGVyLCB0aGUgc3VnYXIgY3J5c3RhbHMgc3RheSBiZWhpbmQhJyxcbiAgfSxcbiAge1xuICAgIHByb21wdDogJ1llYXN0IGRvdWdoIHJpc2luZyBhbmQgYmFraW5nIGludG8gYSBnb2xkZW4tYnJvd24gY3J1c3R5IGxvYWYgb2YgYnJlYWQuJyxcbiAgICBhbnN3ZXI6ICdjaGVtaWNhbCcsXG4gICAgZXhwbGFuYXRpb246ICdGZXJtZW50YXRpb24gcHJvZHVjZXMgQ09cdTIwODIgZ2FzIGJ1YmJsZXMgYW5kIGJha2luZyBjcmVhdGVzIGEgbmV3IGdvbGRlbiBjcnVzdCBhbmQgYXJvbWEuJyxcbiAgfSxcbiAge1xuICAgIHByb21wdDogJ0ZyZWV6aW5nIGJlcnJ5IGp1aWNlIGluIGEgbW9sZCB0byBtYWtlIGEgc29saWQgaWNlIHBvcC4nLFxuICAgIGFuc3dlcjogJ3BoeXNpY2FsJyxcbiAgICBleHBsYW5hdGlvbjogJ0ZyZWV6aW5nIGlzIGEgcmV2ZXJzaWJsZSBzdGF0ZSBjaGFuZ2UgZnJvbSBsaXF1aWQgdG8gc29saWQgXHUyMDE0IG5vIG5ldyBzdWJzdGFuY2UgZm9ybXMuJyxcbiAgfSxcbiAge1xuICAgIHByb21wdDogJ1RvYXN0aW5nIGEgbWFyc2htYWxsb3cgb3ZlciBoZWF0IHVudGlsIGl0cyBzdXJmYWNlIHR1cm5zIGNyaXNwIGJyb3duIGFuZCB0b2FzdHkuJyxcbiAgICBhbnN3ZXI6ICdjaGVtaWNhbCcsXG4gICAgZXhwbGFuYXRpb246ICdCcm93bmluZyBhbmQgcm9hc3RpbmcgYXJvbWEgc2lnbmFsIGFuIGlycmV2ZXJzaWJsZSBjaGVtaWNhbCByZWFjdGlvbiEnLFxuICB9LFxuICB7XG4gICAgcHJvbXB0OiAnVG9zc2luZyBsZXR0dWNlLCB0b21hdG9lcywgYW5kIGN1Y3VtYmVycyB0b2dldGhlciBpbiBhIHNhbGFkIGJvd2wuJyxcbiAgICBhbnN3ZXI6ICdwaHlzaWNhbCcsXG4gICAgZXhwbGFuYXRpb246ICdBIHRvc3NlZCBzYWxhZCBpcyBhIHBoeXNpY2FsIG1peHR1cmUgXHUyMDE0IGVhY2ggaW5ncmVkaWVudCBrZWVwcyBpdHMgb3duIHByb3BlcnRpZXMuJyxcbiAgfSxcbiAge1xuICAgIHByb21wdDogJ0FuIGlyb24gc2tpbGxldCBsZWZ0IHdldCBvdmVybmlnaHQgZGV2ZWxvcHMgcmVkZGlzaC1icm93biBydXN0IHNwb3RzLicsXG4gICAgYW5zd2VyOiAnY2hlbWljYWwnLFxuICAgIGV4cGxhbmF0aW9uOiAnSXJvbiByZWFjdHMgd2l0aCBveHlnZW4gYW5kIHdhdGVyIHRvIGZvcm0gaXJvbiBveGlkZSAocnVzdCksIGEgY29tcGxldGVseSBuZXcgc3Vic3RhbmNlLicsXG4gIH0sXG4gIHtcbiAgICBwcm9tcHQ6ICdCb2lsaW5nIGEga2V0dGxlIG9mIHdhdGVyIHNvIHN0ZWFtIHJpc2VzIGludG8gdGhlIGFpci4nLFxuICAgIGFuc3dlcjogJ3BoeXNpY2FsJyxcbiAgICBleHBsYW5hdGlvbjogJ0JvaWxpbmcgY2hhbmdlcyBsaXF1aWQgd2F0ZXIgaW50byB3YXRlciB2YXBvciAoZ2FzKSwgd2hpY2ggaXMgc3RpbGwgSFx1MjA4Mk8hJyxcbiAgfSxcbiAge1xuICAgIHByb21wdDogJ01pbGsgbGVmdCBvdXQgb2YgdGhlIGZyaWRnZSB0dXJucyBzb3VyLCBzbWVsbHMgdGFuZ3ksIGFuZCBmb3JtcyBjdXJkcy4nLFxuICAgIGFuc3dlcjogJ2NoZW1pY2FsJyxcbiAgICBleHBsYW5hdGlvbjogJ0JhY3RlcmlhIGNvbnZlcnQgbWlsayBzdWdhcnMgaW50byBhY2lkIFx1MjAxNCBuZXcgb2RvciBhbmQgc29saWQgY3VyZHMgcHJvdmUgYSBjaGVtaWNhbCBjaGFuZ2UhJyxcbiAgfSxcbl07XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgY29uc3QgcGxhdGZvcm0gPSB7XG4gIGFzeW5jIGxvYWRCZXN0U2NvcmUoKTogUHJvbWlzZTxudW1iZXI+IHtcbiAgICB0cnkge1xuICAgICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgICAgIGNvbnN0IHZhbCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXQ8bnVtYmVyPignYmVzdF9zY29yZScsIDApLFxuICAgICAgICAgIG5ldyBQcm9taXNlPG51bWJlcj4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZSgwKSwgNjAwKSksXG4gICAgICAgIF0pO1xuICAgICAgICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHZhbCkgPyB2YWwgOiAwO1xuICAgICAgfVxuICAgICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZT8uZ2V0SXRlbSgna2l0Y2hlbl9hbGNoZW15X2Jlc3QnKTtcbiAgICAgIHJldHVybiByYXcgPyBOdW1iZXIocmF3KSB8fCAwIDogMDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGNvbnN0IG1lbSA9IG1lbW9yeVN0b3JlLmdldCgnYmVzdF9zY29yZScpO1xuICAgICAgcmV0dXJuIG1lbSA/IE51bWJlcihtZW0pIHx8IDAgOiAwO1xuICAgIH1cbiAgfSxcblxuICBhc3luYyBzYXZlQmVzdFNjb3JlKHNjb3JlOiBudW1iZXIpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgICAgIGF3YWl0IHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0KCdiZXN0X3Njb3JlJywgc2NvcmUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB3aW5kb3cubG9jYWxTdG9yYWdlPy5zZXRJdGVtKCdraXRjaGVuX2FsY2hlbXlfYmVzdCcsIFN0cmluZyhzY29yZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgbWVtb3J5U3RvcmUuc2V0KCdiZXN0X3Njb3JlJywgU3RyaW5nKHNjb3JlKSk7XG4gICAgfVxuICB9LFxufTtcbiIsICJpbXBvcnQgeyBESVNIRVMsIElOR1JFRElFTlRTLCBVUEdSQURFUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBDYXJyaWVkSXRlbSwgQ2hhbmdlVHlwZSwgT3JkZXJJdGVtLCBUcml2aWFRdWVzdGlvbiwgVXBncmFkZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvbk9wZW5VcGdyYWRlczogKCkgPT4gdm9pZDtcbiAgb25DbG9zZVVwZ3JhZGVzOiAoKSA9PiB2b2lkO1xuICBvbkJ1eVVwZ3JhZGU6IChpZDogVXBncmFkZUlkKSA9PiB2b2lkO1xuICBvbkFuc3dlckluc3BlY3Rpb246IChjaG9pY2U6IENoYW5nZVR5cGUpID0+IHsgY29ycmVjdDogYm9vbGVhbjsgZXhwbGFuYXRpb246IHN0cmluZyB9O1xuICBvbkNvbnRpbnVlQWZ0ZXJJbnNwZWN0aW9uOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQ2FmZVVJIHtcbiAgcHJpdmF0ZSBjYjogVUlDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWsnKSE7XG4gIHByaXZhdGUgaHVkU3RyZWFrUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrLXBpbGwnKSE7XG4gIHByaXZhdGUgaHVkTGl2ZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpdmVzJykhO1xuICBwcml2YXRlIGh1ZFRva2VucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9rZW5zJykhO1xuICBwcml2YXRlIG9yZGVyc1N0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yZGVycy1zdHJpcCcpITtcbiAgcHJpdmF0ZSBjYXJyeWluZ1BpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FycnlpbmctcGlsbCcpITtcbiAgcHJpdmF0ZSBjb250cm9sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbHMtaGludCcpITtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sc05vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtbm90ZScpITtcblxuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5PcGVuVXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW9wZW4tdXBncmFkZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGluc3BlY3Rpb25Nb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0aW9uLW1vZGFsJykhO1xuICBwcml2YXRlIGluc3BlY3Rpb25RdWVzdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0aW9uLXF1ZXN0aW9uJykhO1xuICBwcml2YXRlIGluc3BlY3Rpb25DaG9pY2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rpb24tY2hvaWNlcycpITtcbiAgcHJpdmF0ZSBidG5BbnNQaHlzaWNhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYW5zLXBoeXNpY2FsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQW5zQ2hlbWljYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFucy1jaGVtaWNhbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGluc3BlY3Rpb25GZWVkYmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0aW9uLWZlZWRiYWNrJykhO1xuICBwcml2YXRlIGJ0bkluc3BlY3Rpb25Db250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taW5zcGVjdGlvbi1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdXBncmFkZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgdXBncmFkZVRva2VuQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS10b2tlbi1jb3VudCcpITtcbiAgcHJpdmF0ZSB1cGdyYWRlc0dyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZXMtZ3JpZCcpITtcbiAgcHJpdmF0ZSBidG5DbG9zZVVwZ3JhZGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS11cGdyYWRlcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc3VtU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXNjb3JlJykhO1xuICBwcml2YXRlIHN1bUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWJlc3QnKSE7XG4gIHByaXZhdGUgc3VtU2VydmVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1zZXJ2ZWQnKSE7XG4gIHByaXZhdGUgc3VtSW5zcGVjdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWluc3BlY3Rpb25zJykhO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKGNiOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgICB0aGlzLnVwZGF0ZURldmljZUhpbnRzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZUhpbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChpc0NvYXJzZSkge1xuICAgICAgdGhpcy5jb250cm9sc0hpbnQudGV4dENvbnRlbnQgPSAnVGFwIGFueSBpbmdyZWRpZW50LCBzdGF0aW9uLCBvciBjb3VudGVyISc7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNOb3RlLmlubmVySFRNTCA9XG4gICAgICAgICc8c3Ryb25nPlRhcCBhbnkgaW5ncmVkaWVudCBjcmF0ZTwvc3Ryb25nPiwgdGhlbiA8c3Ryb25nPnRhcCBhIFBoeXNpY2FsIG9yIENoZW1pY2FsIHN0YXRpb248L3N0cm9uZz4sIHRoZW4gPHN0cm9uZz50YXAgU2VydmU8L3N0cm9uZz4hJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYWR5ID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGlmICh0aGlzLnJlYWR5KSB0aGlzLmNiLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZWFkeSAmJiAhdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICB0aGlzLmNiLm9uU3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKFxuICAgICAgICB0aGlzLnJlYWR5ICYmXG4gICAgICAgICF0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmXG4gICAgICAgIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKVxuICAgICAgKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jYi5vblN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXN0YXJ0R2FtZSgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuT3BlblVwZ3JhZGVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbk9wZW5VcGdyYWRlcygpKTtcbiAgICB0aGlzLmJ0bkNsb3NlVXBncmFkZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uQ2xvc2VVcGdyYWRlcygpKTtcblxuICAgIHRoaXMuYnRuQW5zUGh5c2ljYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZUluc3BlY3Rpb25DaG9pY2UoJ3BoeXNpY2FsJykpO1xuICAgIHRoaXMuYnRuQW5zQ2hlbWljYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZUluc3BlY3Rpb25DaG9pY2UoJ2NoZW1pY2FsJykpO1xuICAgIHRoaXMuYnRuSW5zcGVjdGlvbkNvbnRpbnVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5pbnNwZWN0aW9uTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNiLm9uQ29udGludWVBZnRlckluc3BlY3Rpb24oKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdQTEFZISc7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW5zcGVjdGlvbk1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudXBncmFkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW5zcGVjdGlvbk1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudXBncmFkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVN0YXRzKFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgc3RyZWFrOiBudW1iZXIsXG4gICAgbGl2ZXM6IG51bWJlcixcbiAgICBtYXhMaXZlczogbnVtYmVyLFxuICAgIHRva2VuczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc2NvcmUpO1xuICAgIGNvbnN0IG11bHQgPSBNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcihzdHJlYWsgLyAyKSk7XG4gICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBgeCR7bXVsdH1gO1xuICAgIGlmIChtdWx0ID49IDIpIHtcbiAgICAgIHRoaXMuaHVkU3RyZWFrUGlsbC5jbGFzc0xpc3QuYWRkKCdob3QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRTdHJlYWtQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ2hvdCcpO1xuICAgIH1cbiAgICBjb25zdCBoZWFydHMgPSAnXHUyNzY0XHVGRTBGJy5yZXBlYXQoTWF0aC5tYXgoMCwgbGl2ZXMpKSArICdcdUQ4M0VcdUREMEQnLnJlcGVhdChNYXRoLm1heCgwLCBtYXhMaXZlcyAtIGxpdmVzKSk7XG4gICAgdGhpcy5odWRMaXZlcy50ZXh0Q29udGVudCA9IGhlYXJ0cztcbiAgICB0aGlzLmh1ZFRva2Vucy50ZXh0Q29udGVudCA9IFN0cmluZyh0b2tlbnMpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUNhcnJ5aW5nKGl0ZW06IENhcnJpZWRJdGVtIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghaXRlbSkge1xuICAgICAgdGhpcy5jYXJyeWluZ1BpbGwuaW5uZXJIVE1MID0gYDxzcGFuIGlkPVwiY2FycnlpbmctbGFiZWxcIj5IYW5kczogRW1wdHkgXHUyMDE0IEdyYWIgYW4gaW5ncmVkaWVudCE8L3NwYW4+YDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgdGFnID1cbiAgICAgIGl0ZW0ua2luZCA9PT0gJ2Rpc2gnXG4gICAgICAgID8gaXRlbS5pZCA9PT0gJ3NjcmFwJ1xuICAgICAgICAgID8gJyAoUmVjeWNsZSBpdCEpJ1xuICAgICAgICAgIDogJyBcdTIwMTQgVGFrZSB0byBTRVJWRSEnXG4gICAgICAgIDogJyBcdTIwMTQgVGFrZSB0byBhIFByZXAgU3RhdGlvbiEnO1xuICAgIHRoaXMuY2FycnlpbmdQaWxsLmlubmVySFRNTCA9IGA8aW1nIHNyYz1cIiR7aXRlbS5pY29ufVwiIGFsdD1cIlwiIC8+PHNwYW4+SG9sZGluZzogPHN0cm9uZz4ke2l0ZW0ubGFiZWx9PC9zdHJvbmc+JHt0YWd9PC9zcGFuPmA7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyT3JkZXJzKG9yZGVyczogT3JkZXJJdGVtW10pOiB2b2lkIHtcbiAgICB0aGlzLm9yZGVyc1N0cmlwLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgb3JkZXIgb2Ygb3JkZXJzKSB7XG4gICAgICBjb25zdCBkZWYgPSBESVNIRVNbb3JkZXIuZGlzaElkIGFzIEV4Y2x1ZGU8dHlwZW9mIG9yZGVyLmRpc2hJZCwgJ3NjcmFwJz5dO1xuICAgICAgaWYgKCFkZWYpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAob3JkZXIucGF0aWVuY2UgLyBvcmRlci5tYXhQYXRpZW5jZSkgKiAxMDApKTtcbiAgICAgIGNvbnN0IGJhckNvbG9yID0gcGN0ID4gNTAgPyAnIzIyYzU1ZScgOiBwY3QgPiAyNSA/ICcjZjU5ZTBiJyA6ICcjZWY0NDQ0JztcbiAgICAgIGNvbnN0IGluZyA9IElOR1JFRElFTlRTW2RlZi5pbmdyZWRpZW50XTtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgb3JkZXItY2FyZCAke29yZGVyLmhpZGVUeXBlQmFkZ2UgPyAnJyA6IGRlZi5jaGFuZ2VUeXBlfSR7cGN0IDwgMjUgPyAnIHVyZ2VudCcgOiAnJ31gO1xuXG4gICAgICBjb25zdCBiYWRnZUh0bWwgPSBvcmRlci5oaWRlVHlwZUJhZGdlXG4gICAgICAgID8gYDxzcGFuIGNsYXNzPVwib3JkZXItYmFkZ2UgbXlzdGVyeVwiPj8gVHlwZTwvc3Bhbj5gXG4gICAgICAgIDogYDxzcGFuIGNsYXNzPVwib3JkZXItYmFkZ2UgJHtkZWYuY2hhbmdlVHlwZX1cIj4ke2RlZi5jaGFuZ2VUeXBlID09PSAncGh5c2ljYWwnID8gJ1x1Mjc0NFx1RkUwRiBQaHlzJyA6ICdcdUQ4M0RcdUREMjUgQ2hlbSd9PC9zcGFuPmA7XG5cbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwib3JkZXItaGVhZGVyXCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cIm9yZGVyLWRpc2gtaW1nXCIgc3JjPVwiJHtkZWYuaWNvbn1cIiBhbHQ9XCIke2RlZi5uYW1lfVwiIC8+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm9yZGVyLXRpdGxlLWNvbFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm9yZGVyLWRpc2gtbmFtZVwiPiR7ZGVmLm5hbWV9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwib3JkZXItbWV0YS1yb3dcIj5cbiAgICAgICAgICAgICAgJHtiYWRnZUh0bWx9XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwib3JkZXItaGludFwiPiR7aW5nLnNob3J0TGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGF0aWVuY2UtdHJhY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGF0aWVuY2UtZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtwY3QudG9GaXhlZCgxKX0lOyBiYWNrZ3JvdW5kOiR7YmFyQ29sb3J9O1wiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLm9yZGVyc1N0cmlwLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93SW5zcGVjdGlvbihxOiBUcml2aWFRdWVzdGlvbik6IHZvaWQge1xuICAgIHRoaXMuaW5zcGVjdGlvblF1ZXN0aW9uLnRleHRDb250ZW50ID0gcS5wcm9tcHQ7XG4gICAgdGhpcy5pbnNwZWN0aW9uQ2hvaWNlcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmluc3BlY3Rpb25GZWVkYmFjay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJ0bkluc3BlY3Rpb25Db250aW51ZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJ0bkFuc1BoeXNpY2FsLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5BbnNDaGVtaWNhbC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuaW5zcGVjdGlvbk1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVJbnNwZWN0aW9uQ2hvaWNlKGNob2ljZTogQ2hhbmdlVHlwZSk6IHZvaWQge1xuICAgIHRoaXMuYnRuQW5zUGh5c2ljYWwuZGlzYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMuYnRuQW5zQ2hlbWljYWwuZGlzYWJsZWQgPSB0cnVlO1xuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuY2Iub25BbnN3ZXJJbnNwZWN0aW9uKGNob2ljZSk7XG4gICAgdGhpcy5pbnNwZWN0aW9uQ2hvaWNlcy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmluc3BlY3Rpb25GZWVkYmFjay5jbGFzc05hbWUgPSBgaW5zcGVjdGlvbi1mZWVkYmFjayAke3Jlc3VsdC5jb3JyZWN0ID8gJ2NvcnJlY3QnIDogJ3dyb25nJ31gO1xuICAgIHRoaXMuaW5zcGVjdGlvbkZlZWRiYWNrLmlubmVySFRNTCA9IHJlc3VsdC5jb3JyZWN0XG4gICAgICA/IGA8c3Ryb25nPlx1MjcwNSBTcG90LUNoZWNrIFBhc3NlZCEgKCsyNTAgcHRzLCArMiBcdTI2N0JcdUZFMEYgVG9rZW5zKTwvc3Ryb25nPjxici8+JHtyZXN1bHQuZXhwbGFuYXRpb259YFxuICAgICAgOiBgPHN0cm9uZz5cdUQ4M0RcdUREMkMgU2NpZW5jZSBOb3RlOjwvc3Ryb25nPjxici8+JHtyZXN1bHQuZXhwbGFuYXRpb259YDtcbiAgICB0aGlzLmluc3BlY3Rpb25GZWVkYmFjay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJ0bkluc3BlY3Rpb25Db250aW51ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VXBncmFkZXModG9rZW5zOiBudW1iZXIsIGxldmVsczogUmVjb3JkPFVwZ3JhZGVJZCwgbnVtYmVyPik6IHZvaWQge1xuICAgIHRoaXMudXBncmFkZVRva2VuQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcodG9rZW5zKTtcbiAgICB0aGlzLnVwZ3JhZGVzR3JpZC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgZGVmIG9mIFVQR1JBREVTKSB7XG4gICAgICBjb25zdCBsdiA9IGxldmVsc1tkZWYuaWRdIHx8IDA7XG4gICAgICBjb25zdCBtYXhlZCA9IGx2ID49IGRlZi5tYXhMZXZlbDtcbiAgICAgIGNvbnN0IGNvc3QgPSBkZWYuYmFzZUNvc3QgKyBsdiAqIGRlZi5jb3N0U3RlcDtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9ICFtYXhlZCAmJiB0b2tlbnMgPj0gY29zdDtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWNhcmQtdGl0bGVcIj5cbiAgICAgICAgICAgIDxzcGFuPiR7ZGVmLmljb259ICR7ZGVmLm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTNweDsgY29sb3I6I2I0NTMwOTtcIj5MdiAke2x2fS8ke2RlZi5tYXhMZXZlbH08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtY2FyZC1kZXNjXCI+JHtkZWYuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwidXBncmFkZS1idXktYnRuXCIgJHtjYW5BZmZvcmQgPyAnJyA6ICdkaXNhYmxlZCd9PlxuICAgICAgICAgICR7bWF4ZWQgPyAnTUFYRUQhJyA6IGBVcGdyYWRlICgke2Nvc3R9IFx1MjY3Qlx1RkUwRilgfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBidG4gPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ2J1dHRvbicpITtcbiAgICAgIGlmIChjYW5BZmZvcmQpIHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkJ1eVVwZ3JhZGUoZGVmLmlkKSk7XG4gICAgICB9XG4gICAgICB0aGlzLnVwZ3JhZGVzR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZ3JhZGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlVXBncmFkZXMoKTogdm9pZCB7XG4gICAgdGhpcy51cGdyYWRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVPdmVyKHNjb3JlOiBudW1iZXIsIGJlc3RTY29yZTogbnVtYmVyLCBzZXJ2ZWQ6IG51bWJlciwgaW5zcGVjdGlvbnM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW5zcGVjdGlvbk1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudXBncmFkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc2NvcmUpO1xuICAgIHRoaXMuc3VtQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyhiZXN0U2NvcmUpO1xuICAgIHRoaXMuc3VtU2VydmVkLnRleHRDb250ZW50ID0gU3RyaW5nKHNlcnZlZCk7XG4gICAgdGhpcy5zdW1JbnNwZWN0aW9ucy50ZXh0Q29udGVudCA9IFN0cmluZyhpbnNwZWN0aW9ucyk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDYW5CLE1BQU0sWUFBb0M7QUFBQSxJQUN4QyxNQUFNO0FBQUEsSUFDTixRQUFRO0FBQUEsSUFDUixVQUFVO0FBQUEsSUFDVixRQUFRO0FBQUEsSUFDUixNQUFNO0FBQUEsSUFDTixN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
