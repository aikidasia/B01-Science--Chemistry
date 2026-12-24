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

  // ../tmp/pf-build-phaser-shim-QGfsXx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-QGfsXx/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/scenes/WorldScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/chemistryData.ts
  var WORLD_HEIGHT = 1120;
  var DISTRICTS = [
    {
      id: 1,
      name: "Matter & Kitchen Town",
      shortName: "Kitchen Town",
      icon: "\u{1FAD6}",
      appearance: "A cozy, sunlit waterfront town square with cobblestone lanes, pastel brick storefronts, a bustling harbor dock, a magical steam-puffing tea factory, an apothecary cottage, a lively street bistro, and a sleek glass-domed nano-arena.",
      startX: 0,
      endX: 1620,
      accentColor: "#FF8A5B",
      pillColor: "#FFF0E6",
      groundColor: 16245958,
      groundStripeColor: 15717288,
      roadColor: 14271139,
      hillColor: 10935435,
      waterColor: 5227511,
      isNight: false,
      rewardHatId: "hat_golden_kettle",
      rewardHatName: "Golden Kettle Crown",
      rewardHatDesc: "Awarded for exploring all 5 spaces in Matter & Kitchen Town!"
    },
    {
      id: 2,
      name: "Atomic & Periodic Heights",
      shortName: "Periodic Heights",
      icon: "\u269B\uFE0F",
      appearance: "An elevated hilltop sci-fi and architectural terrace overlooking the island, featuring luminous orbital walkways, a steampunk brass museum vault, a pastel skyline of element neighborhoods, a 3D crystalline plateau, and a gleaming mid-century quantum skyscraper hotel.",
      startX: 1620,
      endX: 3240,
      accentColor: "#7C6CF6",
      pillColor: "#EFEBFF",
      groundColor: 14934264,
      groundStripeColor: 13815282,
      roadColor: 12170467,
      hillColor: 9808112,
      waterColor: 6469375,
      isNight: false,
      rewardHatId: "hat_quantum_halo",
      rewardHatName: "Quantum Orbital Halo",
      rewardHatDesc: "Awarded for exploring all 5 spaces in Atomic & Periodic Heights!"
    },
    {
      id: 3,
      name: "Bonding & Molecular Plaza",
      shortName: "Molecular Plaza",
      icon: "\u{1F48E}",
      appearance: "A lively central town plaza linking glittering crystal dance halls, elastic physics parks, navy blueprint studios, glossy 3D sculpture galleries, watercolor courier rooftops, a glowing copper blacksmith forge, and a vintage port customs office.",
      startX: 3240,
      endX: 5360,
      accentColor: "#E84A93",
      pillColor: "#FFEAF3",
      groundColor: 16180974,
      groundStripeColor: 15520480,
      roadColor: 13612744,
      hillColor: 10213048,
      waterColor: 4572376,
      isNight: false,
      rewardHatId: "hat_crystal_tiara",
      rewardHatName: "Crystal Bond Tiara",
      rewardHatDesc: "Awarded for exploring all 7 spaces in Bonding & Molecular Plaza!"
    },
    {
      id: 4,
      name: "Reaction & Stoichiometry Yard",
      shortName: "Reaction Yard",
      icon: "\u{1F680}",
      appearance: "An energetic industrial-science valley complete with twin-dome reactor scales, a bustling color-coded railway switchyard, a guild card arena, a forensics spot-plate lab, a glowing mole bridge, a retro-futuristic rocket launchpad, an isometric molecular bakery, a glass synthesis plant, and an alien meteorite vault.",
      startX: 5360,
      endX: 7980,
      accentColor: "#F59E0B",
      pillColor: "#FFF6DE",
      groundColor: 16047809,
      groundStripeColor: 15256222,
      roadColor: 12101786,
      hillColor: 13935475,
      waterColor: 4172233,
      isNight: false,
      rewardHatId: "hat_rocket_commander",
      rewardHatName: "Orbital Commander Helm",
      rewardHatDesc: "Awarded for exploring all 9 spaces in Reaction & Stoichiometry Yard!"
    },
    {
      id: 5,
      name: "Gas Laws & Sky-Sea Frontier",
      shortName: "Sky-Sea Frontier",
      icon: "\u{1F388}",
      appearance: "A dramatic vertical adventure zone stretching from a bioluminescent deep-sea trench and scuba pier up into sunny cloud-filled mountain peaks and a terracotta Mars greenhouse dome perched on a red-rock plateau.",
      startX: 7980,
      endX: 9340,
      accentColor: "#0EA5E9",
      pillColor: "#E5F7FF",
      groundColor: 14282487,
      groundStripeColor: 12640752,
      roadColor: 14065534,
      hillColor: 9226201,
      waterColor: 1477293,
      isNight: false,
      rewardHatId: "hat_abyssal_helm",
      rewardHatName: "Sky-Sea Explorer Helm",
      rewardHatDesc: "Awarded for exploring all 4 spaces in Gas Laws & Sky-Sea Frontier!"
    },
    {
      id: 6,
      name: "Solutions, Acids & Lab Row",
      shortName: "Lab Row",
      icon: "\u{1F9EA}",
      appearance: "A charming science boulevard lined with a sparkling crystal tea house, a pastel clinical clean-room, a snowy mountain winter depot, a rainbow nature pond, a gleaming glass titration tower, and a bioluminescent microscopic plasma tunnel.",
      startX: 9340,
      endX: 11180,
      accentColor: "#10B981",
      pillColor: "#E5FAF2",
      groundColor: 14874092,
      groundStripeColor: 13429465,
      roadColor: 13162962,
      hillColor: 7653021,
      waterColor: 3716784,
      isNight: false,
      rewardHatId: "hat_rainbow_goggles",
      rewardHatName: "pH Rainbow Goggles",
      rewardHatDesc: "Awarded for exploring all 6 spaces in Solutions, Acids & Lab Row!"
    },
    {
      id: 7,
      name: "Thermo, Kinetics & Energy Park",
      shortName: "Energy Park",
      icon: "\u26A1",
      appearance: "An outdoorsy-meets-high-voltage science park combining a campfire metallurgy tent, an alpine thermal-gear cabin, a cartographer\u2019s enthalpy lodge, a neon collision speedway, a pulsing equilibrium refinery, a portable battery outpost, and a coastal suspension bridge.",
      startX: 11180,
      endX: 13280,
      accentColor: "#EF4444",
      pillColor: "#FFEBEB",
      groundColor: 14281936,
      groundStripeColor: 12771253,
      roadColor: 10853268,
      hillColor: 5411947,
      waterColor: 2854078,
      isNight: false,
      rewardHatId: "hat_voltaic_crown",
      rewardHatName: "Voltaic Spark Crown",
      rewardHatDesc: "Awarded for exploring all 7 spaces in Thermo, Kinetics & Energy Park!"
    },
    {
      id: 8,
      name: "Organic, Nuclear & Green Horizon",
      shortName: "Green Horizon",
      icon: "\u{1F386}",
      appearance: "A scenic grand-finale headland featuring a sleek carbon-chain assembly highway, a sunlit botanical perfumery greenhouse, a colorful bead-and-fiber polymer studio, a warm archaeology museum, a glowing Cherenkov-blue clean-energy reactor, a midnight-sky fireworks barge, and a vibrant river-valley eco-rescue station.",
      startX: 13280,
      endX: 15460,
      accentColor: "#8B5CF6",
      pillColor: "#F2ECFF",
      groundColor: 2765140,
      groundStripeColor: 2304328,
      roadColor: 4542072,
      hillColor: 3753333,
      waterColor: 1779279,
      isNight: true,
      rewardHatId: "hat_fireworks_maestro",
      rewardHatName: "Quantum Fireworks Hat",
      rewardHatDesc: "Awarded for exploring all 7 spaces in Organic, Nuclear & Green Horizon!"
    }
  ];
  var WORLD_WIDTH = DISTRICTS[DISTRICTS.length - 1].endX;
  var RARE_HATS = DISTRICTS.map((d) => ({
    id: d.rewardHatId,
    districtId: d.id,
    name: d.rewardHatName,
    description: d.rewardHatDesc,
    color: d.accentColor,
    accent: "#FFD166",
    icon: d.icon
  }));
  var AVATAR_PRESETS = [
    {
      presetId: "maya",
      name: "Maya",
      skinColor: "#F4C29F",
      hairColor: "#5B3A29",
      hairStyle: "bob",
      coatColor: "#FFFFFF",
      shirtColor: "#2EC4B6",
      equippedRareHat: null
    },
    {
      presetId: "leo",
      name: "Leo",
      skinColor: "#D99B6C",
      hairColor: "#2D2438",
      hairStyle: "spiky",
      coatColor: "#FFF7E8",
      shirtColor: "#FF6B6B",
      equippedRareHat: null
    },
    {
      presetId: "priya",
      name: "Priya",
      skinColor: "#A96B42",
      hairColor: "#1E1A2B",
      hairStyle: "pigtails",
      coatColor: "#E9F8FF",
      shirtColor: "#9B5DE5",
      equippedRareHat: null
    },
    {
      presetId: "sam",
      name: "Sam",
      skinColor: "#FFE0C4",
      hairColor: "#D97736",
      hairStyle: "curly",
      coatColor: "#F3FCEB",
      shirtColor: "#F59E0B",
      equippedRareHat: null
    }
  ];
  var SKIN_SWATCHES = ["#FFE0C4", "#F4C29F", "#D99B6C", "#A96B42", "#704229"];
  var HAIR_SWATCHES = ["#2D2438", "#5B3A29", "#D97736", "#E9C46A", "#7C3AED", "#E11D48"];
  var COAT_SWATCHES = ["#FFFFFF", "#E9F8FF", "#FFF3D6", "#FCE7F3", "#ECFDF5", "#EDE9FE"];
  var RAW_SPACES = [
    // ================= DISTRICT 1: Matter & Kitchen Town (01-05) =================
    {
      id: 1,
      districtId: 1,
      title: "Frost & Steam Express",
      shortTitle: "Frost & Steam",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/01%20frost-and-steam-express/",
      skillBadge: "States of Matter & Phase Changes",
      gradeLabel: "Elementary, G2\u2013G5",
      gradeTiers: ["elementary"],
      playerDescription: "A cheerful junior factory engineer wearing oversized insulated goggles and mittens.",
      concept: "Operate a magical ice-cream and tea factory where ingredients must be frozen into solids, melted into liquids, or boiled into steam to pass through shaped pipes and fulfill customer orders.",
      accentColor: "#38BDF8",
      roofColor: "#FF8A5B",
      wallColor: "#FFF4E6",
      accessory: "goggles",
      animKind: "steam",
      stickerEmoji: "\u{1F9CA}"
    },
    {
      id: 2,
      districtId: 1,
      title: "Sink or Sail Shipyard",
      shortTitle: "Sink or Sail",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/02-sink-or-sail-shipyard/",
      skillBadge: "Mass, Volume & Density",
      gradeLabel: "Elem / Middle, G4\u2013G7",
      gradeTiers: ["elementary", "middle"],
      playerDescription: "A quirky harbor master carrying a brass clipboard and waterproof boots.",
      concept: "Design cargo barges out of wood, cork, aluminum, and steel blocks to haul heavy crates across a harbor without sinking below the Plimsoll waterline.",
      accentColor: "#0284C7",
      roofColor: "#E76F51",
      wallColor: "#E0F2FE",
      accessory: "harbor_cap",
      animKind: "bobbing",
      stickerEmoji: "\u2693"
    },
    {
      id: 3,
      districtId: 1,
      title: "Potion Filter Pantry",
      shortTitle: "Potion Pantry",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/03-alchemist-sift-and-brew/",
      skillBadge: "Separating Mixtures \u2014 Filtration, Magnetism, Evaporation & Sieving",
      gradeLabel: "Elem / Middle, G3\u2013G6",
      gradeTiers: ["elementary", "middle"],
      playerDescription: "A nimble apprentice apothecary with a belt of miniature lab tools.",
      concept: "Purify contaminated alchemist ingredients mixed with iron filings, pebbles, sand, and dissolved salt before the royal inspection bell rings.",
      accentColor: "#A855F7",
      roofColor: "#6D4C91",
      wallColor: "#FDECC8",
      accessory: "apothecary_hat",
      animKind: "bubbles",
      stickerEmoji: "\u2697\uFE0F"
    },
    {
      id: 4,
      districtId: 1,
      title: "Kitchen Alchemy: Physical or Chemical?",
      shortTitle: "Kitchen Alchemy",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/04-kitchen-alchemy-cafe/",
      skillBadge: "Identifying Physical vs. Chemical Changes",
      gradeLabel: "Middle Science, G5\u2013G8",
      gradeTiers: ["elementary", "middle"],
      playerDescription: "A fast-moving culinary scientist in a chef hat and lab coat.",
      concept: "Run a science-themed street caf\xE9 where diners order either reversible physical snacks (sliced fruit, melted butter, mixed salad) or irreversible chemical dishes (caramelized sugar, baked bread, fizzy baking-soda lemonade).",
      accentColor: "#F97316",
      roofColor: "#FF595E",
      wallColor: "#FFF9DB",
      accessory: "chef_hat",
      animKind: "steam",
      stickerEmoji: "\u{1F373}"
    },
    {
      id: 5,
      districtId: 1,
      title: "Particle Bounce Arena",
      shortTitle: "Particle Bounce",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/05-thermal-particle-bounce/",
      skillBadge: "Particle Motion & Thermal Energy",
      gradeLabel: "Middle Science, G6\u2013G8",
      gradeTiers: ["middle"],
      playerDescription: "A glowing nano-drone floating inside a glass reaction chamber.",
      concept: "Guide a swarm of microscopic atoms through obstacle chambers by adjusting temperature and container volume to trigger expansion, contraction, or phase transitions.",
      accentColor: "#06B6D4",
      roofColor: "#334155",
      wallColor: "#1E293B",
      accessory: "drone_antenna",
      animKind: "neon",
      stickerEmoji: "\u{1F321}\uFE0F"
    },
    // ================= DISTRICT 2: Atomic & Periodic Heights (06-10) =================
    {
      id: 6,
      districtId: 2,
      title: "Subatomic Forge",
      shortTitle: "Subatomic Forge",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/06-subatomic-forge/",
      skillBadge: "Atomic Structure \u2014 Protons, Neutrons & Electrons",
      gradeLabel: "Middle / HS, G7\u2013G10",
      gradeTiers: ["middle", "high"],
      playerDescription: "A holographic quantum technician operating magnetic tongs.",
      concept: "Assemble stable target atoms inside a cosmic particle accelerator by loading exact counts of protons, neutrons, and electrons before the containment ring destabilizes.",
      accentColor: "#22D3EE",
      roofColor: "#4F46E5",
      wallColor: "#E0E7FF",
      accessory: "quantum_visor",
      animKind: "orbit",
      stickerEmoji: "\u269B\uFE0F"
    },
    {
      id: 7,
      districtId: 2,
      title: "Isotope Vault",
      shortTitle: "Isotope Vault",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/07-isotope-vault/",
      skillBadge: "Isotopes, Atomic Mass & Average Atomic Mass",
      gradeLabel: "HS Chemistry, G9\u2013G11",
      gradeTiers: ["high"],
      playerDescription: "A forensic radiochemist with a magnifying visor.",
      concept: "Calibrate a museum\u2019s mass spectrometer vault by mixing natural isotopes of an element to match the exact average atomic mass printed on the periodic vault door.",
      accentColor: "#D97706",
      roofColor: "#0F766E",
      wallColor: "#CCFBF1",
      accessory: "magnifying_visor",
      animKind: "sparkle",
      stickerEmoji: "\u2696\uFE0F"
    },
    {
      id: 8,
      districtId: 2,
      title: "Periodic City Planner",
      shortTitle: "Periodic City",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/08-periodic-city-planner/",
      skillBadge: "Periodic Table Organization \u2014 Groups, Periods & Families",
      gradeLabel: "Middle / HS, G7\u2013G10",
      gradeTiers: ["middle", "high"],
      playerDescription: "An eccentric urban architect wearing a periodic-table scarf.",
      concept: "Rebuild a scrambled Periodic City where element residents (Alkali Metals, Halogens, Noble Gases, Transition Metals) refuse to move in unless placed in their exact neighborhood and floor.",
      accentColor: "#EC4899",
      roofColor: "#8B5CF6",
      wallColor: "#F5F3FF",
      accessory: "periodic_scarf",
      animKind: "sparkle",
      stickerEmoji: "\u{1F3D9}\uFE0F"
    },
    {
      id: 9,
      districtId: 2,
      title: "Trend Climber: Atomic Radius & Ionization",
      shortTitle: "Trend Climber",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/09-periodic-peak-navigator/",
      skillBadge: "Periodic Trends \u2014 Atomic Radius, Ionization Energy & Electronegativity",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A compact tracked exploration rover with a glowing spectrometer dish.",
      concept: "Pilot a hover-rover across a 3D terrain modeled after the Periodic Table where elevation represents ionization energy or atomic radius, collecting energy crystals along legal ascending or descending paths.",
      accentColor: "#14B8A6",
      roofColor: "#0EA5E9",
      wallColor: "#E0F2FE",
      accessory: "rover_dish",
      animKind: "sparkle",
      stickerEmoji: "\u26F0\uFE0F"
    },
    {
      id: 10,
      districtId: 2,
      title: "Electron Shell Architect",
      shortTitle: "Electron Hotel",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/10-quantum-hotel-concierge/",
      skillBadge: "Electron Configurations & Orbital Filling \u2014 Aufbau, Pauli & Hund's Rules",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A sharp-dressed quantum hotel concierge with a glowing key ring.",
      concept: "Check quantum guests into an orbital hotel (1s, 2s, 2p, 3s, 3p, 4s, 3d) following strict spin-pairing and lowest-energy floor rules before the energy meter overloads.",
      accentColor: "#F59E0B",
      roofColor: "#6366F1",
      wallColor: "#FEF3C7",
      accessory: "concierge_cap",
      animKind: "orbit",
      stickerEmoji: "\u{1F3E8}"
    },
    // ================= DISTRICT 3: Bonding & Molecular Plaza (11-17) =================
    {
      id: 11,
      districtId: 3,
      title: "Ion Matchmaker",
      shortTitle: "Ion Matchmaker",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/11-ion-matchmaker/",
      skillBadge: "Ionic Bonding & Formula Writing",
      gradeLabel: "Middle / HS, G8\u2013G11",
      gradeTiers: ["middle", "high"],
      playerDescription: "A crystalline matchmaker sprite holding a glowing charge-meter wand.",
      concept: "Pair lonely metal cations and nonmetal anions on a crystal dance floor so every compound reaches an exact net charge of zero.",
      accentColor: "#EC4899",
      roofColor: "#BE185D",
      wallColor: "#FCE7F3",
      accessory: "crystal_wand",
      animKind: "sparkle",
      stickerEmoji: "\u{1F48E}"
    },
    {
      id: 12,
      districtId: 3,
      title: "Covalent Tug-of-War",
      shortTitle: "Covalent Tug",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/12-bonding-tug-of-war/",
      skillBadge: "Covalent Bonding, Electronegativity & Bond Polarity",
      gradeLabel: "HS Chemistry, G9\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A molecular tether-operator gliding between atomic cores.",
      concept: "Stabilize fragile molecules by pairing nonmetal atoms into single, double, or triple shared bonds while balancing electronegativity pull across the bond axis.",
      accentColor: "#06B6D4",
      roofColor: "#2563EB",
      wallColor: "#DBEAFE",
      accessory: "tether_visor",
      animKind: "orbit",
      stickerEmoji: "\u{1F9F2}"
    },
    {
      id: 13,
      districtId: 3,
      title: "Lewis Dot Circuit",
      shortTitle: "Lewis Circuit",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/13-lewis-dot-circuit/",
      skillBadge: "Drawing Lewis Dot Structures & Formal Charge",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A precision micro-circuit drafter with a luminous stylus.",
      concept: "Wire unstable molecular blueprints into valid Lewis structures so they can pass structural inspection without stray lone pairs or broken octets.",
      accentColor: "#14B8A6",
      roofColor: "#1E3A8A",
      wallColor: "#172554",
      accessory: "drafter_beret",
      animKind: "neon",
      stickerEmoji: "\u{1F4D0}"
    },
    {
      id: 14,
      districtId: 3,
      title: "Shape Shifter: VSEPR 3D Lab",
      shortTitle: "VSEPR 3D Lab",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/14-vsepr-shape-shifter/",
      skillBadge: "Molecular Geometry & VSEPR Theory",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A hovering geometric drone manipulating magnetic spheres in 3D space.",
      concept: "Fit 3D molecules through geometric lock gates (linear, trigonal planar, tetrahedral, trigonal pyramidal, bent) by adding bonding atoms and invisible lone pairs that push bonds apart.",
      accentColor: "#8B5CF6",
      roofColor: "#A855F7",
      wallColor: "#FFFFFF",
      accessory: "geometry_halo",
      animKind: "orbit",
      stickerEmoji: "\u{1F537}"
    },
    {
      id: 15,
      districtId: 3,
      title: "Polarity Courier",
      shortTitle: "Polarity Courier",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/15-molecular-courier/",
      skillBadge: "Intermolecular Forces \u2014 Dispersion, Dipole-Dipole & Hydrogen Bonding",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A bouncy water-droplet courier wearing a tiny backpack.",
      concept: "Deliver cargo droplets across vertical lab walls and boiling-point vents by tuning intermolecular stickiness between molecules.",
      accentColor: "#38BDF8",
      roofColor: "#0284C7",
      wallColor: "#F0F9FF",
      accessory: "courier_cap",
      animKind: "bubbles",
      stickerEmoji: "\u{1F4A7}"
    },
    {
      id: 16,
      districtId: 3,
      title: "Metallic Sea Conductor",
      shortTitle: "Metallic Forge",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/16-metallic-sea-conductor/",
      skillBadge: "Metallic Bonding & Properties of Alloys",
      gradeLabel: "HS Chemistry, G9\u2013G11",
      gradeTiers: ["high"],
      playerDescription: "A futuristic blacksmith with glowing magnetic tongs.",
      concept: "Forge custom metal alloys (pure copper, bronze, steel) that survive anvil hammer strikes while still conducting electricity through a sea of delocalized electrons.",
      accentColor: "#EA580C",
      roofColor: "#B45309",
      wallColor: "#FED7AA",
      accessory: "smith_goggles",
      animKind: "flame",
      stickerEmoji: "\u2692\uFE0F"
    },
    {
      id: 17,
      districtId: 3,
      title: "Nomenclature Detective",
      shortTitle: "Port Inspector",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/17-port-inspector/",
      skillBadge: "Naming Ionic & Covalent Compounds",
      gradeLabel: "HS Chemistry, G9\u2013G11",
      gradeTiers: ["high"],
      playerDescription: "A sharp-eyed customs inspector holding a chemical handbook and rubber stamp.",
      concept: "Inspect mislabeled chemical shipping crates at a busy port before hazardous compounds get loaded onto the wrong freighters.",
      accentColor: "#D97706",
      roofColor: "#92400E",
      wallColor: "#FEF3C7",
      accessory: "inspector_cap",
      animKind: "bobbing",
      stickerEmoji: "\u{1F4E6}"
    },
    // ================= DISTRICT 4: Reaction & Stoichiometry Yard (18-26) =================
    {
      id: 18,
      districtId: 4,
      title: "Equation Scales: Not One Atom Lost",
      shortTitle: "Equation Scales",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/18-equation-scales/",
      skillBadge: "Conservation of Mass & Balancing Chemical Equations",
      gradeLabel: "Middle / HS, G8\u2013G11",
      gradeTiers: ["middle", "high"],
      playerDescription: "A meticulous reactor operator turning brass dial wheels.",
      concept: "Keep a twin-chamber reactor perfectly level by dialing integer coefficients until every element on the reactant pan exactly equals the product pan.",
      accentColor: "#F59E0B",
      roofColor: "#B45309",
      wallColor: "#FFFBEB",
      accessory: "reactor_helm",
      animKind: "bubbles",
      stickerEmoji: "\u2696\uFE0F"
    },
    {
      id: 19,
      districtId: 4,
      title: "Reaction Classifier Express",
      shortTitle: "Reaction Express",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/19-molecular-switchyard/",
      skillBadge: "Classifying Chemical Reactions \u2014 Synthesis, Decomposition, Single/Double Replacement & Combustion",
      gradeLabel: "HS Chemistry, G9\u2013G11",
      gradeTiers: ["high"],
      playerDescription: "A railway signal operator in a glass control tower overlooking five glowing bays.",
      concept: "Switch railway tracks in a chemical refinery so incoming reaction railcars enter the correct processing bay before colliding.",
      accentColor: "#EF4444",
      roofColor: "#DC2626",
      wallColor: "#FEE2E2",
      accessory: "railway_cap",
      animKind: "steam",
      stickerEmoji: "\u{1F682}"
    },
    {
      id: 20,
      districtId: 4,
      title: "Activity Series Duel",
      shortTitle: "Activity Duel",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/20-reactivity-showdown/",
      skillBadge: "Single Replacement Reactions & Metal Activity Series",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A competitive guild chemist with a leather-bound reactivity deck.",
      concept: "Outmaneuver rival chemists in a laboratory arena by dropping solid metal strips into aqueous salt solutions to displace weaker metals and claim pure metallic ingots.",
      accentColor: "#EAB308",
      roofColor: "#7C2D12",
      wallColor: "#FEF9C3",
      accessory: "guild_crown",
      animKind: "sparkle",
      stickerEmoji: "\u2694\uFE0F"
    },
    {
      id: 21,
      districtId: 4,
      title: "Precipitate Detective",
      shortTitle: "Precipitate Lab",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/21-precipitate-detective/",
      skillBadge: "Double Replacement Reactions & Solubility Rules",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A crime-lab analytical chemist wielding a precision micropipette.",
      concept: "Identify six unlabeled clear test tubes in a forensics lab by mixing pairs of drops on a spot plate and observing which combinations form insoluble solid precipitates.",
      accentColor: "#3B82F6",
      roofColor: "#1D4ED8",
      wallColor: "#EFF6FF",
      accessory: "detective_hat",
      animKind: "bubbles",
      stickerEmoji: "\u{1F50D}"
    },
    {
      id: 22,
      districtId: 4,
      title: "Mole Bridge Builder",
      shortTitle: "Mole Bridge",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/22-mole-bridge-builder/",
      skillBadge: "The Mole, Avogadro's Number & Molar Mass Conversions",
      gradeLabel: "HS Chemistry, G9\u2013G11",
      gradeTiers: ["high"],
      playerDescription: "A cheerful stoichiometry bridge engineer wearing a hard hat and carrying a molar-mass measuring tape.",
      concept: "Build sturdy conversion bridges between grams, moles, and Avogadro's particles so chemical supply trucks can cross safely without collapsing the span.",
      accentColor: "#F97316",
      roofColor: "#EA580C",
      wallColor: "#FFEDD5",
      accessory: "hard_hat",
      animKind: "sparkle",
      stickerEmoji: "\u{1F309}"
    },
    {
      id: 23,
      districtId: 4,
      title: "Stoichiometry Rocket Fuel",
      shortTitle: "Rocket Fuel",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/23-orbital-stoichiometry/",
      skillBadge: "Mole-to-Mole & Mass-to-Mass Stoichiometry",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A mission-control propulsion engineer at a launchpad console.",
      concept: "Fuel orbital launch vehicles with exact ratios of liquid hydrogen and liquid oxygen (or hydrazine and oxidizer) to reach target altitude without carrying dead-weight leftover fuel.",
      accentColor: "#EF4444",
      roofColor: "#334155",
      wallColor: "#F8FAFC",
      accessory: "mission_headset",
      animKind: "rocket",
      stickerEmoji: "\u{1F680}"
    },
    {
      id: 24,
      districtId: 4,
      title: "Limiting Reactant Bakery",
      shortTitle: "Reactant Bakery",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/24-molecular-bakehouse/",
      skillBadge: "Limiting Reactants, Excess Reactants & Theoretical Yield",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A sharp factory floor supervisor with a tablet and hard hat.",
      concept: "Run a molecular sandwich and pharmaceutical tablet factory where incoming crates of reactants have uneven stocks and you must predict maximum yield and spot the bottleneck ingredient.",
      accentColor: "#F59E0B",
      roofColor: "#D97706",
      wallColor: "#FEF3C7",
      accessory: "supervisor_cap",
      animKind: "steam",
      stickerEmoji: "\u{1F950}"
    },
    {
      id: 25,
      districtId: 4,
      title: "Percent Yield Perfector",
      shortTitle: "Yield Perfector",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/25-yield-mastery-lab/",
      skillBadge: "Actual Yield, Theoretical Yield & Percent Yield",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A chemical process engineer monitoring glass reactor columns.",
      concept: "Optimize a fine-chemical synthesis plant where side reactions, spills, and incomplete filtration reduce actual yield below theoretical yield.",
      accentColor: "#10B981",
      roofColor: "#059669",
      wallColor: "#ECFDF5",
      accessory: "process_visor",
      animKind: "bubbles",
      stickerEmoji: "\u{1F4CA}"
    },
    {
      id: 26,
      districtId: 4,
      title: "Empirical Formula Cracker",
      shortTitle: "Formula Cracker",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/26-astro-chemical-code/",
      skillBadge: "Percent Composition, Empirical & Molecular Formulas",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "An astro-chemist inspecting glowing meteorite cores.",
      concept: "Unlock mysterious alien mineral samples by converting elemental mass percentages from a scanner into simplest whole-number empirical and molecular formulas.",
      accentColor: "#F59E0B",
      roofColor: "#312E81",
      wallColor: "#1E1B4B",
      accessory: "astro_visor",
      animKind: "neon",
      stickerEmoji: "\u2604\uFE0F"
    },
    // ================= DISTRICT 5: Gas Laws & Sky-Sea Frontier (27-30) =================
    {
      id: 27,
      districtId: 5,
      title: "Submarine Pressure Dive (Boyle's Law)",
      shortTitle: "Submarine Dive",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/27-abyssal-pressure-dive/",
      skillBadge: "Boyle's Law \u2014 Inverse Pressure-Volume Relationship",
      gradeLabel: "HS Chemistry, G9\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A deep-sea oceanographer inside a glowing yellow research sub.",
      concept: "Pilot a flexible-ballast research submarine down an ocean trench while managing internal air-bladder volume as external hydrostatic pressure climbs.",
      accentColor: "#FACC15",
      roofColor: "#0284C7",
      wallColor: "#0369A1",
      accessory: "sub_helm",
      animKind: "bubbles",
      stickerEmoji: "\u{1F93F}"
    },
    {
      id: 28,
      districtId: 5,
      title: "Hot Air Balloon Rally (Charles's & Gay-Lussac's Laws)",
      shortTitle: "Balloon Rally",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/28-aero-thermal-rally/",
      skillBadge: "Charles's Law & Gay-Lussac's Law \u2014 Temperature, Volume & Pressure",
      gradeLabel: "HS Chemistry, G9\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "An adventurous aeronaut in a wicker basket with brass thermometers.",
      concept: "Race a hot-air balloon across mountain valleys and cold storm fronts by regulating burner temperature to control envelope volume and lift without rupturing rigid gas canisters.",
      accentColor: "#F43F5E",
      roofColor: "#FB7185",
      wallColor: "#FFF1F2",
      accessory: "aeronaut_goggles",
      animKind: "bobbing",
      stickerEmoji: "\u{1F388}"
    },
    {
      id: 29,
      districtId: 5,
      title: "Mars Habitat Dome (Ideal Gas Law)",
      shortTitle: "Mars Dome",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/29-dome-pressure-panic/",
      skillBadge: "Ideal Gas Law (PV = nRT) & Combined Gas Law",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A Mars colony life-support officer in a sleek visor suit.",
      concept: "Keep a Martian greenhouse dome breathable through freezing nights and dust storms by balancing gas moles (n), temperature (T), volume (V), and pressure (P).",
      accentColor: "#EA580C",
      roofColor: "#C2410C",
      wallColor: "#FFEDD5",
      accessory: "mars_visor",
      animKind: "orbit",
      stickerEmoji: "\u{1FA90}"
    },
    {
      id: 30,
      districtId: 5,
      title: "Scuba Mix Master (Dalton's Law)",
      shortTitle: "Scuba Mix Master",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/30-depth-gas-blender/",
      skillBadge: "Dalton's Law of Partial Pressures & Gas Mixtures",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A dive-boat gas blender managing high-pressure manifold valves.",
      concept: "Blend safe breathing gas tanks (Air, Nitrox, Heliox) for deep-water rescue divers so oxygen partial pressure stays high enough to breathe without causing oxygen toxicity or nitrogen narcosis.",
      accentColor: "#06B6D4",
      roofColor: "#0E7490",
      wallColor: "#ECFEFF",
      accessory: "scuba_mask",
      animKind: "waves",
      stickerEmoji: "\u{1FAE7}"
    },
    // ================= DISTRICT 6: Solutions, Acids & Lab Row (31-36) =================
    {
      id: 31,
      districtId: 6,
      title: "Solubility Curve Caf\xE9",
      shortTitle: "Solubility Caf\xE9",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/31-solubility-curve-cafe/",
      skillBadge: "Reading Solubility Curves \u2014 Unsaturated, Saturated & Supersaturated Solutions",
      gradeLabel: "HS Chemistry, G9\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A whimsical crystal-confectioner barista.",
      concept: "Craft crystal rock candy and specialty hot/iced tonics by dissolving exact gram loads of salts and sugars at controlled water temperatures.",
      accentColor: "#EC4899",
      roofColor: "#DB2777",
      wallColor: "#FFF1F2",
      accessory: "barista_cap",
      animKind: "steam",
      stickerEmoji: "\u{1F36C}"
    },
    {
      id: 32,
      districtId: 6,
      title: "Molarity Mixer Lab",
      shortTitle: "Molarity Mixer",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/32-molarity-mixer-lab/",
      skillBadge: "Molarity (M = mol/L) & Solution Dilution (M1V1 = M2V2)",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A precision clinical pharmacist working under a clean-room hood.",
      concept: "Prepare exact molarity IV drips and dye baths from concentrated stock bottles using volumetric flasks and distilled water without wasting expensive reagents.",
      accentColor: "#06B6D4",
      roofColor: "#0D9488",
      wallColor: "#F0FDFA",
      accessory: "pharmacist_cap",
      animKind: "bubbles",
      stickerEmoji: "\u{1F9EA}"
    },
    {
      id: 33,
      districtId: 6,
      title: "Icy Road Salt Crew (Colligative Properties)",
      shortTitle: "Icy Road Crew",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/33-icy-road-salt-crew/",
      skillBadge: "Freezing Point Depression & Boiling Point Elevation",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A winter operations dispatcher directing snow-salt trucks across a valley map.",
      concept: "Keep mountain highway passes ice-free during a blizzard by choosing the optimal de-icing solute (sugar, NaCl, CaCl2, MgCl2) on a tight municipal budget.",
      accentColor: "#38BDF8",
      roofColor: "#0284C7",
      wallColor: "#E0F2FE",
      accessory: "winter_beanie",
      animKind: "snow",
      stickerEmoji: "\u2744\uFE0F"
    },
    {
      id: 34,
      districtId: 6,
      title: "pH Rainbow Rescue",
      shortTitle: "pH Rainbow",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/34-ph-rainbow-rescue/",
      skillBadge: "Acids, Bases & the pH Scale",
      gradeLabel: "Elem / Mid / HS, G5\u2013G10",
      gradeTiers: ["elementary", "middle", "high"],
      playerDescription: "An ecological field biologist with a wooden test-kit satchel.",
      concept: "Restore polluted ponds, soils, and aquarium tanks to healthy pH levels using red cabbage indicator strips and natural acidic or basic amendments.",
      accentColor: "#22C55E",
      roofColor: "#16A34A",
      wallColor: "#DCFCE7",
      accessory: "biologist_hat",
      animKind: "waves",
      stickerEmoji: "\u{1F308}"
    },
    {
      id: 35,
      districtId: 6,
      title: "Titration Dropper Challenge",
      shortTitle: "Titration Tower",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/35-burette-balance/",
      skillBadge: "Acid-Base Neutralization & Titration Curves",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "An analytical chemist carefully turning a glass stopcock.",
      concept: "Find the unknown molarity of mystery acid shipments by running a live burette titration and stopping at the exact pale-pink phenolphthalein equivalence point.",
      accentColor: "#F472B6",
      roofColor: "#EC4899",
      wallColor: "#FDF2F8",
      accessory: "analyst_glasses",
      animKind: "bubbles",
      stickerEmoji: "\u{1F4A7}"
    },
    {
      id: 36,
      districtId: 6,
      title: "Bloodstream Buffer Patrol",
      shortTitle: "Buffer Patrol",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/36-plasma-buffer-shield/",
      skillBadge: "Buffer Solutions & Weak Acid-Base Equilibrium",
      gradeLabel: "HS Chemistry, G11\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A microscopic bio-guardian gliding through translucent plasma currents.",
      concept: "Protect a tiny biological vessel from sudden waves of metabolic acid (H+) and base (OH-) by maintaining a balanced conjugate acid-base buffer shield (H2CO3 / HCO3-).",
      accentColor: "#FB7185",
      roofColor: "#E11D48",
      wallColor: "#FFE4E6",
      accessory: "bio_halo",
      animKind: "orbit",
      stickerEmoji: "\u{1F6E1}\uFE0F"
    },
    // ================= DISTRICT 7: Thermo, Kinetics & Energy Park (37-43) =================
    {
      id: 37,
      districtId: 7,
      title: "Calorimeter Campfire",
      shortTitle: "Calorimeter Camp",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/37-calorimeter-campfire/",
      skillBadge: "Specific Heat Capacity & Calorimetry (q = mc\u0394T)",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A wilderness metallurgist testing ores beside a cozy insulated lab tent.",
      concept: "Identify unknown forged metal ingots and brew exact-temperature thermal baths by dropping heated blocks into insulated coffee-cup calorimeters.",
      accentColor: "#F97316",
      roofColor: "#EA580C",
      wallColor: "#FFEDD5",
      accessory: "explorer_hat",
      animKind: "flame",
      stickerEmoji: "\u{1F525}"
    },
    {
      id: 38,
      districtId: 7,
      title: "Endo vs. Exo Thermal Pack Lab",
      shortTitle: "Thermal Pack Lab",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/38-thermal-pack-lab/",
      skillBadge: "Endothermic vs. Exothermic Reactions & Potential Energy Diagrams",
      gradeLabel: "Middle / HS, G7\u2013G11",
      gradeTiers: ["middle", "high"],
      playerDescription: "An outdoor-gear R&D chemist testing prototypes in an alpine cabin.",
      concept: "Design emergency instant cold packs for injured hikers and instant hand warmers for arctic explorers by selecting salts and chemical pairs with the right enthalpy sign (\u0394H).",
      accentColor: "#38BDF8",
      roofColor: "#7C2D12",
      wallColor: "#FDE68A",
      accessory: "alpine_beanie",
      animKind: "steam",
      stickerEmoji: "\u{1F9CA}"
    },
    {
      id: 39,
      districtId: 7,
      title: "Hess's Law Route Planner",
      shortTitle: "Hess's Route",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/39-enthalpy-pathway-planner/",
      skillBadge: "Hess's Law & Enthalpy of Reaction",
      gradeLabel: "HS Chemistry, G11\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A thermodynamic cartographer mapping elevation energy trails.",
      concept: "Calculate the hidden energy cost of a forbidden direct chemical reaction by chaining together legal detour reaction cards\u2014reversing or multiplying them until intermediates cancel out.",
      accentColor: "#16A34A",
      roofColor: "#15803D",
      wallColor: "#FEF9C3",
      accessory: "cartographer_hat",
      animKind: "sparkle",
      stickerEmoji: "\u{1F5FA}\uFE0F"
    },
    {
      id: 40,
      districtId: 7,
      title: "Collision Theory Speedway",
      shortTitle: "Collision Speedway",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/40-kinetics-lab-rush/",
      skillBadge: "Reaction Rates, Collision Theory & Catalysts",
      gradeLabel: "Middle / HS, G8\u2013G12",
      gradeTiers: ["middle", "high"],
      playerDescription: "A kinetics engineer adjusting chamber dials from an observation deck.",
      concept: "Hit exact production deadlines in a chemical reaction chamber by tuning temperature, concentration, surface area (crushing solid chunks into powder), and catalyst beds without triggering runaway explosions.",
      accentColor: "#EF4444",
      roofColor: "#1E293B",
      wallColor: "#0F172A",
      accessory: "racer_helmet",
      animKind: "neon",
      stickerEmoji: "\u{1F3CE}\uFE0F"
    },
    {
      id: 41,
      districtId: 7,
      title: "Equilibrium Seesaw (Le Chatelier's Principle)",
      shortTitle: "Equilibrium Seesaw",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/41-industrial-equilibrium-balancer/",
      skillBadge: "Chemical Equilibrium & Le Chatelier's Principle",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A chemical plant strategist wearing a glowing headset.",
      concept: "Maximize ammonia or dye production inside a reversible industrial reactor by applying strategic stresses\u2014concentration spikes, pressure squeezes, and temperature shifts\u2014to push equilibrium toward the product side.",
      accentColor: "#0EA5E9",
      roofColor: "#0369A1",
      wallColor: "#E0F2FE",
      accessory: "plant_headset",
      animKind: "steam",
      stickerEmoji: "\u21CC"
    },
    {
      id: 42,
      districtId: 7,
      title: "Voltaic Battery Builder",
      shortTitle: "Voltaic Battery",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/42-voltaic-circuit-lab/",
      skillBadge: "Electrochemistry, Galvanic Cells & Standard Reduction Potentials",
      gradeLabel: "HS Chemistry, G11\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A field electrochemist wiring portable beaker batteries.",
      concept: "Power off-grid research outposts by pairing two half-cell metal electrodes and a salt bridge to hit exact target voltages (E\xB0cell = E\xB0cathode - E\xB0anode).",
      accentColor: "#EAB308",
      roofColor: "#CA8A04",
      wallColor: "#FEF9C3",
      accessory: "spark_goggles",
      animKind: "neon",
      stickerEmoji: "\u{1F50B}"
    },
    {
      id: 43,
      districtId: 7,
      title: "Redox Rust Rescue",
      shortTitle: "Redox Rescue",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/43-redox-rust-rescue/",
      skillBadge: "Oxidation Numbers & Redox Reactions",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A marine corrosion engineer rappelling along bridge girders.",
      concept: "Protect a coastal steel bridge from saltwater oxidation by tracking electron loss/gain and attaching sacrificial anodes (zinc or magnesium blocks) to vulnerable piers.",
      accentColor: "#EA580C",
      roofColor: "#475569",
      wallColor: "#CBD5E1",
      accessory: "marine_helmet",
      animKind: "waves",
      stickerEmoji: "\u{1F309}"
    },
    // ================= DISTRICT 8: Organic, Nuclear & Green Horizon (44-50) =================
    {
      id: 44,
      districtId: 8,
      title: "Hydrocarbon Highway",
      shortTitle: "Hydrocarbon Hwy",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/44-hydrocarbon-highway/",
      skillBadge: "Organic Chemistry \u2014 Alkanes, Alkenes, Alkynes & Isomers",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A molecular designer arranging glowing carbon nodes.",
      concept: "Assemble specific hydrocarbon fuels and structural isomers (pentane, isopentane, neopentane, propene, butyne) on a carbon-backbone assembly track where every carbon must form exactly four bonds.",
      accentColor: "#38BDF8",
      roofColor: "#475569",
      wallColor: "#F1F5F9",
      accessory: "designer_beret",
      animKind: "neon",
      stickerEmoji: "\u{1F6E3}\uFE0F"
    },
    {
      id: 45,
      districtId: 8,
      title: "Functional Group Perfumer",
      shortTitle: "Aroma Perfumer",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/45-aroma-alchemist-lab/",
      skillBadge: "Organic Functional Groups \u2014 Alcohols, Esters, Carboxylic Acids, Ketones & Amines",
      gradeLabel: "HS Chemistry, G11\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A creative botanical chemist in a sunlit greenhouse studio.",
      concept: "Synthesize custom fruit scents (banana isoamyl acetate, wintergreen methyl salicylate, vanilla vanillin) in a boutique perfumery by swapping functional groups onto carbon skeletons.",
      accentColor: "#F472B6",
      roofColor: "#10B981",
      wallColor: "#ECFDF5",
      accessory: "botanical_hat",
      animKind: "sparkle",
      stickerEmoji: "\u{1F338}"
    },
    {
      id: 46,
      districtId: 8,
      title: "Polymer Loom",
      shortTitle: "Polymer Loom",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/46-polymer-loom/",
      skillBadge: "Polymerization & Synthetic vs. Natural Materials",
      gradeLabel: "Middle / HS, G7\u2013G11",
      gradeTiers: ["middle", "high"],
      playerDescription: "A materials-science weaver operating a nanoscale loom.",
      concept: "Weave custom polymers (flexible cling film, bouncy rubber, rigid Kevlar-like armor) by linking monomer beads and adding cross-links to survive mechanical pull and impact tests.",
      accentColor: "#A855F7",
      roofColor: "#9333EA",
      wallColor: "#FAF5FF",
      accessory: "weaver_band",
      animKind: "sparkle",
      stickerEmoji: "\u{1F9F6}"
    },
    {
      id: 47,
      districtId: 8,
      title: "Half-Life Archaeology Lab",
      shortTitle: "Half-Life Lab",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/47-isotope-time-lab/",
      skillBadge: "Nuclear Decay & Radioactive Half-Life Dating",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A museum archaeometrist scanning priceless artifacts.",
      concept: "Date ancient scrolls, dinosaur-era volcanic rock, and space meteorites by measuring remaining parent-to-daughter isotope ratios (C-14, K-40, U-238).",
      accentColor: "#F59E0B",
      roofColor: "#B45309",
      wallColor: "#FEF3C7",
      accessory: "archaeology_hat",
      animKind: "sparkle",
      stickerEmoji: "\u{1F995}"
    },
    {
      id: 48,
      districtId: 8,
      title: "Nuclear Chain Reactor Control",
      shortTitle: "Chain Reactor",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/48-core-balance-protocol/",
      skillBadge: "Nuclear Fission, Fusion & Balancing Nuclear Equations",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A nuclear safety engineer at a glowing glass control desk.",
      concept: "Keep a clean-energy fission reactor generating steady city power by balancing alpha/beta/neutron nuclear equations and raising or lowering boron control rods.",
      accentColor: "#38BDF8",
      roofColor: "#0284C7",
      wallColor: "#0F172A",
      accessory: "nuclear_visor",
      animKind: "neon",
      stickerEmoji: "\u2622\uFE0F"
    },
    {
      id: 49,
      districtId: 8,
      title: "Flame Test Fireworks Factory",
      shortTitle: "Fireworks Bay",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/49-quantum-spark-symphony/",
      skillBadge: "Atomic Emission Spectra & Quantum Energy Levels",
      gradeLabel: "HS Chemistry, G10\u2013G12",
      gradeTiers: ["high"],
      playerDescription: "A master pyrotechnician wearing tinted safety glasses on a rooftop barge.",
      concept: "Choreograph a festival fireworks show by packing shells with metal salts (Li, Na, K, Ca, Cu, Ba, Sr) that emit exact rainbow wavelengths when electrons drop between energy levels.",
      accentColor: "#F43F5E",
      roofColor: "#4C1D95",
      wallColor: "#1E1B4B",
      accessory: "pyro_glasses",
      animKind: "fireworks",
      stickerEmoji: "\u{1F386}"
    },
    {
      id: 50,
      districtId: 8,
      title: "Green Chemistry Cleanup Crew",
      shortTitle: "Green Cleanup",
      url: "https://aikidasia.github.io/B01-Science--Chemistry/50-river-watershed-rescue/",
      skillBadge: "Water Quality, Stoichiometry & Environmental Chemistry Capstone",
      gradeLabel: "Mid / HS / GED, G8\u2013G12",
      gradeTiers: ["middle", "high"],
      playerDescription: "An environmental chemistry commander coordinating river response boats.",
      concept: "Rescue a town\u2019s river watershed after an industrial spill by diagnosing pH, dissolved oxygen, heavy-metal precipitates, and thermal pollution across five river stations.",
      accentColor: "#10B981",
      roofColor: "#059669",
      wallColor: "#D1FAE5",
      accessory: "eco_cap",
      animKind: "waves",
      stickerEmoji: "\u{1F33F}"
    }
  ];
  var SPACES = (() => {
    const byDistrict = /* @__PURE__ */ new Map();
    for (const s of RAW_SPACES) {
      const arr = byDistrict.get(s.districtId) ?? [];
      arr.push(s);
      byDistrict.set(s.districtId, arr);
    }
    const placed = [];
    for (const d of DISTRICTS) {
      const list = byDistrict.get(d.id) ?? [];
      const margin = 200;
      const span = d.endX - d.startX - margin * 2;
      const step = list.length > 1 ? span / (list.length - 1) : 0;
      list.forEach((s, idx) => {
        const worldX = Math.round(d.startX + margin + idx * step);
        const isUpper = idx % 2 === 0;
        const baseY = isUpper ? 545 : 755;
        const wave = Math.round(Math.sin(idx * 1.4 + d.id) * 18);
        let extraY = 0;
        if (s.id === 27 || s.id === 30) extraY = 65;
        if (s.id === 28) extraY = -45;
        if (s.id === 49 || s.id === 50) extraY = 30;
        placed.push({
          ...s,
          worldX,
          worldY: baseY + wave + extraY
        });
      });
    }
    return placed.sort((a, b) => a.id - b.id);
  })();
  function getDistrictById(id) {
    return DISTRICTS.find((d) => d.id === id) ?? DISTRICTS[0];
  }
  function getSpaceById(id) {
    return SPACES.find((s) => s.id === id);
  }
  function getSpacesInDistrict(districtId) {
    return SPACES.filter((s) => s.districtId === districtId);
  }
  function getDistrictAtX(worldX) {
    for (const d of DISTRICTS) {
      if (worldX >= d.startX && worldX < d.endX) {
        return d;
      }
    }
    return worldX < 0 ? DISTRICTS[0] : DISTRICTS[DISTRICTS.length - 1];
  }

  // src/systems/buildingRenderer.ts
  var OUTLINE = "#2B2336";
  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
  function drawRoundedBox(ctx, x, y, w, h, r, fill, stroke = OUTLINE, lineWidth = 4.5) {
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lineWidth > 0) {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function drawCircle(ctx, x, y, r, fill, stroke = OUTLINE, lineWidth = 4) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lineWidth > 0) {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function drawWindow(ctx, x, y, w, h, glassColor = "#BAE6FD") {
    drawRoundedBox(ctx, x, y, w, h, 8, glassColor, OUTLINE, 3.5);
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.moveTo(x + 7, y + h - 9);
    ctx.lineTo(x + w - 8, y + 8);
    ctx.stroke();
    ctx.restore();
  }
  function drawDoor(ctx, x, y, w, h, color = "#D97706") {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    drawCircle(ctx, x + w - 9, y + h * 0.6, 3.5, "#FDE047", OUTLINE, 2);
  }
  function drawBadgeLabel(ctx, x, y, text, bg = "#2B2336", fg = "#FFFFFF", fontSize = 15) {
    ctx.save();
    ctx.font = `bold ${fontSize}px "VarelaRound", "Nunito", sans-serif`;
    const m = ctx.measureText(text);
    const pw = m.width + 18;
    const ph = fontSize + 10;
    drawRoundedBox(ctx, x - pw / 2, y - ph / 2, pw, ph, ph / 2, bg, OUTLINE, 3);
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 1);
    ctx.restore();
  }
  function drawGroundShadow(ctx, cx = 128, cy = 224, rx = 86, ry = 18) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(43, 35, 54, 0.16)";
    ctx.fill();
    ctx.restore();
  }
  function drawBaseCottage(ctx, space, roofStyle) {
    const bx = 48;
    const by = 112;
    const bw = 160;
    const bh = 108;
    if (roofStyle === "dome") {
      ctx.beginPath();
      ctx.arc(128, 140, 74, Math.PI, 0);
      ctx.lineTo(202, 218);
      ctx.lineTo(54, 218);
      ctx.closePath();
      ctx.fillStyle = space.wallColor;
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 138, 60, Math.PI * 1.05, -0.05);
      ctx.fillStyle = space.roofColor;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 138, 46, Math.PI * 1.18, Math.PI * 1.48);
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.stroke();
      drawDoor(ctx, 110, 168, 36, 50, space.accentColor);
      return;
    }
    if (roofStyle === "tower") {
      drawRoundedBox(ctx, 72, 66, 112, 154, 18, space.wallColor);
      drawRoundedBox(ctx, 64, 52, 128, 26, 12, space.roofColor);
      drawDoor(ctx, 110, 174, 36, 46, space.accentColor);
      return;
    }
    drawRoundedBox(ctx, bx, by, bw, bh, 18, space.wallColor);
    drawRoundedBox(ctx, bx + 2, by + bh - 16, bw - 4, 16, 8, "rgba(43,35,54,0.08)", "transparent", 0);
    if (roofStyle === "gabled") {
      ctx.beginPath();
      ctx.moveTo(34, by + 10);
      ctx.lineTo(128, 52);
      ctx.lineTo(222, by + 10);
      ctx.closePath();
      ctx.fillStyle = space.roofColor;
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.lineJoin = "round";
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
    } else if (roofStyle === "curved") {
      drawRoundedBox(ctx, 38, 76, 180, 48, 24, space.roofColor);
      drawRoundedBox(ctx, 52, 84, 152, 10, 5, "rgba(255,255,255,0.28)", "transparent", 0);
    } else {
      drawRoundedBox(ctx, 40, 96, 176, 26, 12, space.roofColor);
    }
    drawDoor(ctx, 110, 168, 36, 52, space.accentColor);
  }
  function drawSpecificBuilding(ctx, space) {
    drawGroundShadow(ctx);
    switch (space.id) {
      case 1: {
        drawRoundedBox(ctx, 56, 52, 24, 52, 8, "#F97316");
        drawRoundedBox(ctx, 174, 48, 24, 56, 8, "#38BDF8");
        drawBaseCottage(ctx, space, "curved");
        drawWindow(ctx, 58, 134, 42, 34, "#FDBA74");
        drawWindow(ctx, 156, 134, 42, 34, "#BAE6FD");
        drawCircle(ctx, 128, 66, 14, "#FFD166");
        drawBadgeLabel(ctx, 128, 100, "ICE & TEA", "#2B2336", "#FFF", 12);
        break;
      }
      case 2: {
        drawRoundedBox(ctx, 28, 178, 200, 26, 10, "#C28550");
        drawRoundedBox(ctx, 44, 200, 14, 24, 4, "#8D5B34");
        drawRoundedBox(ctx, 198, 200, 14, 24, 4, "#8D5B34");
        drawRoundedBox(ctx, 42, 106, 98, 74, 14, space.wallColor);
        drawRoundedBox(ctx, 36, 92, 110, 22, 10, space.roofColor);
        drawWindow(ctx, 56, 124, 30, 26, "#7DD3FC");
        drawDoor(ctx, 96, 138, 28, 42, "#0284C7");
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(164, 178);
        ctx.lineTo(164, 62);
        ctx.lineTo(220, 82);
        ctx.stroke();
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(212, 84);
        ctx.lineTo(212, 126);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.stroke();
        drawRoundedBox(ctx, 196, 126, 32, 28, 6, "#F59E0B");
        break;
      }
      case 3: {
        drawRoundedBox(ctx, 54, 112, 148, 108, 18, space.wallColor);
        ctx.beginPath();
        ctx.moveTo(32, 122);
        ctx.quadraticCurveTo(106, 86, 146, 36);
        ctx.quadraticCurveTo(176, 86, 224, 122);
        ctx.closePath();
        ctx.fillStyle = space.roofColor;
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        drawCircle(ctx, 84, 152, 18, "#C084FC");
        drawCircle(ctx, 172, 152, 18, "#34D399");
        drawDoor(ctx, 110, 166, 36, 54, "#92400E");
        ctx.beginPath();
        ctx.arc(128, 128, 12, Math.PI, 0);
        ctx.strokeStyle = "#EF4444";
        ctx.lineWidth = 6;
        ctx.stroke();
        break;
      }
      case 4: {
        drawBaseCottage(ctx, space, "flat");
        const stripes = 6;
        const awW = 168 / stripes;
        for (let i = 0; i < stripes; i++) {
          drawRoundedBox(
            ctx,
            44 + i * awW,
            106,
            awW + 1,
            26,
            6,
            i % 2 === 0 ? "#FF595E" : "#FFFFFF",
            OUTLINE,
            3.5
          );
        }
        drawWindow(ctx, 58, 144, 44, 34, "#FEF08A");
        drawWindow(ctx, 154, 144, 44, 34, "#A7F3D0");
        drawCircle(ctx, 116, 68, 16, "#FFFFFF");
        drawCircle(ctx, 140, 68, 16, "#FFFFFF");
        drawCircle(ctx, 128, 58, 18, "#FFFFFF");
        drawRoundedBox(ctx, 106, 74, 44, 18, 6, "#FFFFFF");
        break;
      }
      case 5: {
        drawBaseCottage(ctx, space, "dome");
        drawCircle(ctx, 94, 122, 8, "#38BDF8", "#FFF", 2);
        drawCircle(ctx, 128, 102, 9, "#F43F5E", "#FFF", 2);
        drawCircle(ctx, 160, 126, 8, "#FACC15", "#FFF", 2);
        break;
      }
      case 6: {
        drawBaseCottage(ctx, space, "dome");
        ctx.save();
        ctx.translate(128, 112);
        ctx.rotate(-0.22);
        ctx.beginPath();
        ctx.ellipse(0, 0, 88, 22, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "#22D3EE";
        ctx.lineWidth = 5;
        ctx.stroke();
        drawCircle(ctx, 88, 0, 8, "#FFD166", OUTLINE, 2.5);
        drawCircle(ctx, -88, 0, 8, "#F472B6", OUTLINE, 2.5);
        ctx.restore();
        break;
      }
      case 7: {
        drawBaseCottage(ctx, space, "flat");
        drawCircle(ctx, 128, 174, 34, "#D97706");
        drawCircle(ctx, 128, 174, 22, "#FDE68A");
        drawCircle(ctx, 128, 174, 7, "#2B2336", OUTLINE, 2);
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(128, 96);
        ctx.lineTo(128, 56);
        ctx.moveTo(86, 62);
        ctx.lineTo(170, 62);
        ctx.stroke();
        drawCircle(ctx, 86, 78, 12, "#FDE047");
        drawCircle(ctx, 170, 78, 12, "#34D399");
        break;
      }
      case 8: {
        drawRoundedBox(ctx, 36, 198, 184, 22, 10, "#C4B5FD");
        drawRoundedBox(ctx, 44, 104, 40, 96, 10, "#FDA4AF");
        drawRoundedBox(ctx, 88, 134, 42, 66, 10, "#FDE68A");
        drawRoundedBox(ctx, 134, 118, 40, 82, 10, "#93C5FD");
        drawRoundedBox(ctx, 178, 82, 36, 118, 10, "#A7F3D0");
        drawWindow(ctx, 54, 118, 20, 18, "#FFF");
        drawWindow(ctx, 144, 132, 20, 18, "#FFF");
        drawWindow(ctx, 186, 98, 20, 18, "#FFF");
        drawBadgeLabel(ctx, 128, 66, "Li  C  Ne", "#7C3AED", "#FFF", 13);
        break;
      }
      case 9: {
        ctx.beginPath();
        ctx.moveTo(28, 218);
        ctx.lineTo(74, 116);
        ctx.lineTo(120, 152);
        ctx.lineTo(166, 66);
        ctx.lineTo(226, 218);
        ctx.closePath();
        ctx.fillStyle = "#38BDF8";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(148, 102);
        ctx.lineTo(166, 66);
        ctx.lineTo(186, 108);
        ctx.closePath();
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.stroke();
        drawRoundedBox(ctx, 64, 92, 18, 28, 6, "#F472B6");
        drawRoundedBox(ctx, 84, 186, 56, 28, 10, "#FACC15");
        drawCircle(ctx, 96, 214, 9, "#334155");
        drawCircle(ctx, 128, 214, 9, "#334155");
        break;
      }
      case 10: {
        drawRoundedBox(ctx, 62, 46, 132, 174, 18, "#FEF3C7");
        drawRoundedBox(ctx, 54, 38, 148, 22, 10, "#6366F1");
        const floors = ["2p", "2s", "1s"];
        floors.forEach((lbl, idx) => {
          const fy = 72 + idx * 42;
          drawRoundedBox(ctx, 74, fy, 108, 32, 8, "#E0E7FF", OUTLINE, 3);
          ctx.fillStyle = "#312E81";
          ctx.font = 'bold 14px "VarelaRound", sans-serif';
          ctx.fillText(lbl, 84, fy + 21);
          drawCircle(ctx, 126, fy + 16, 7, "#F59E0B", OUTLINE, 2);
          drawCircle(ctx, 152, fy + 16, 7, "#22D3EE", OUTLINE, 2);
        });
        drawDoor(ctx, 112, 194, 32, 26, "#F59E0B");
        break;
      }
      case 11: {
        drawBaseCottage(ctx, space, "gabled");
        drawBadgeLabel(ctx, 76, 146, "Na\u207A", "#EC4899", "#FFF", 13);
        drawBadgeLabel(ctx, 180, 146, "Cl\u207B", "#3B82F6", "#FFF", 13);
        ctx.beginPath();
        ctx.moveTo(128, 28);
        ctx.lineTo(148, 56);
        ctx.lineTo(128, 80);
        ctx.lineTo(108, 56);
        ctx.closePath();
        ctx.fillStyle = "#F472B6";
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 12: {
        drawBaseCottage(ctx, space, "curved");
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(68, 68);
        ctx.lineTo(188, 68);
        ctx.stroke();
        drawCircle(ctx, 68, 68, 18, "#60A5FA");
        drawCircle(ctx, 188, 68, 18, "#F472B6");
        drawWindow(ctx, 64, 138, 36, 30, "#DBEAFE");
        drawWindow(ctx, 156, 138, 36, 30, "#DBEAFE");
        break;
      }
      case 13: {
        drawBaseCottage(ctx, space, "flat");
        ctx.strokeStyle = "rgba(20, 184, 166, 0.35)";
        ctx.lineWidth = 2;
        for (let gx = 64; gx < 200; gx += 22) {
          ctx.beginPath();
          ctx.moveTo(gx, 124);
          ctx.lineTo(gx, 214);
          ctx.stroke();
        }
        drawBadgeLabel(ctx, 128, 74, ":O::C::O:", "#0F172A", "#FACC15", 14);
        break;
      }
      case 14: {
        drawBaseCottage(ctx, space, "flat");
        drawWindow(ctx, 60, 134, 42, 42, "#EDE9FE");
        drawWindow(ctx, 154, 134, 42, 42, "#EDE9FE");
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(128, 66);
        ctx.lineTo(96, 86);
        ctx.moveTo(128, 66);
        ctx.lineTo(160, 86);
        ctx.moveTo(128, 66);
        ctx.lineTo(128, 38);
        ctx.stroke();
        drawCircle(ctx, 128, 66, 14, "#8B5CF6");
        drawCircle(ctx, 96, 86, 10, "#38BDF8");
        drawCircle(ctx, 160, 86, 10, "#38BDF8");
        drawCircle(ctx, 128, 38, 10, "#F472B6");
        break;
      }
      case 15: {
        drawBaseCottage(ctx, space, "tower");
        drawWindow(ctx, 90, 92, 32, 26, "#BAE6FD");
        drawWindow(ctx, 134, 92, 32, 26, "#BAE6FD");
        drawWindow(ctx, 90, 132, 76, 26, "#7DD3FC");
        ctx.beginPath();
        ctx.moveTo(128, 22);
        ctx.quadraticCurveTo(148, 48, 128, 56);
        ctx.quadraticCurveTo(108, 48, 128, 22);
        ctx.fillStyle = "#38BDF8";
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 16: {
        drawBaseCottage(ctx, space, "gabled");
        drawWindow(ctx, 60, 140, 38, 32, "#FB923C");
        drawWindow(ctx, 158, 140, 38, 32, "#38BDF8");
        drawRoundedBox(ctx, 96, 62, 64, 18, 6, "#475569");
        drawRoundedBox(ctx, 110, 78, 36, 16, 4, "#64748B");
        break;
      }
      case 17: {
        drawBaseCottage(ctx, space, "flat");
        drawRoundedBox(ctx, 26, 184, 34, 34, 6, "#D97706");
        drawRoundedBox(ctx, 196, 184, 34, 34, 6, "#B45309");
        drawWindow(ctx, 62, 136, 40, 32, "#FEF08A");
        drawWindow(ctx, 154, 136, 40, 32, "#FEF08A");
        drawBadgeLabel(ctx, 128, 76, "PORT CUSTOMS", "#92400E", "#FFF", 11);
        break;
      }
      case 18: {
        drawRoundedBox(ctx, 48, 124, 64, 94, 16, "#FFFBEB");
        drawRoundedBox(ctx, 144, 124, 64, 94, 16, "#FFFBEB");
        drawRoundedBox(ctx, 108, 142, 40, 76, 10, "#B45309");
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(128, 142);
        ctx.lineTo(128, 74);
        ctx.moveTo(64, 80);
        ctx.lineTo(192, 80);
        ctx.stroke();
        drawCircle(ctx, 64, 96, 16, "#EF4444");
        drawCircle(ctx, 192, 96, 16, "#3B82F6");
        break;
      }
      case 19: {
        drawBaseCottage(ctx, space, "tower");
        drawRoundedBox(ctx, 56, 56, 144, 44, 12, "#BAE6FD");
        drawRoundedBox(ctx, 48, 44, 160, 18, 9, "#DC2626");
        drawRoundedBox(ctx, 24, 210, 208, 12, 5, "#64748B");
        drawBadgeLabel(ctx, 128, 134, "EXPRESS", "#DC2626", "#FFF", 12);
        break;
      }
      case 22: {
        drawRoundedBox(ctx, 46, 62, 26, 156, 8, "#EA580C");
        drawRoundedBox(ctx, 184, 62, 26, 156, 8, "#EA580C");
        drawRoundedBox(ctx, 20, 162, 216, 24, 8, "#FFEDD5");
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(58, 72);
        ctx.quadraticCurveTo(128, 156, 198, 72);
        ctx.stroke();
        drawBadgeLabel(ctx, 128, 114, "6.02\xD710\xB2\xB3", "#2B2336", "#FFD166", 13);
        break;
      }
      case 23: {
        drawRoundedBox(ctx, 44, 188, 168, 32, 10, "#475569");
        drawRoundedBox(ctx, 48, 120, 32, 68, 14, "#38BDF8");
        drawRoundedBox(ctx, 176, 120, 32, 68, 14, "#F97316");
        ctx.beginPath();
        ctx.moveTo(128, 32);
        ctx.quadraticCurveTo(158, 78, 154, 176);
        ctx.lineTo(102, 176);
        ctx.quadraticCurveTo(98, 78, 128, 32);
        ctx.closePath();
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        drawCircle(ctx, 128, 104, 14, "#38BDF8");
        ctx.beginPath();
        ctx.moveTo(102, 148);
        ctx.lineTo(84, 184);
        ctx.lineTo(104, 176);
        ctx.closePath();
        ctx.fillStyle = "#EF4444";
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(154, 148);
        ctx.lineTo(172, 184);
        ctx.lineTo(152, 176);
        ctx.closePath();
        ctx.fillStyle = "#EF4444";
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 27: {
        drawRoundedBox(ctx, 36, 182, 184, 34, 14, "#0369A1");
        drawRoundedBox(ctx, 54, 106, 148, 68, 34, "#FACC15");
        drawRoundedBox(ctx, 104, 72, 48, 40, 14, "#FACC15");
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(128, 72);
        ctx.lineTo(128, 48);
        ctx.lineTo(146, 48);
        ctx.stroke();
        drawCircle(ctx, 92, 140, 15, "#7DD3FC");
        drawCircle(ctx, 128, 140, 15, "#7DD3FC");
        drawCircle(ctx, 164, 140, 15, "#7DD3FC");
        break;
      }
      case 28: {
        drawRoundedBox(ctx, 104, 176, 48, 38, 10, "#D97706");
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(112, 176);
        ctx.lineTo(104, 146);
        ctx.moveTo(144, 176);
        ctx.lineTo(152, 146);
        ctx.stroke();
        drawCircle(ctx, 128, 92, 62, "#F43F5E");
        ctx.beginPath();
        ctx.ellipse(128, 92, 34, 61, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#FACC15";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(128, 92, 14, 61, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#38BDF8";
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 29: {
        drawRoundedBox(ctx, 36, 178, 184, 40, 16, "#C2410C");
        ctx.beginPath();
        ctx.arc(128, 178, 76, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = "rgba(186, 230, 253, 0.82)";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        drawCircle(ctx, 98, 162, 18, "#22C55E");
        drawCircle(ctx, 128, 152, 22, "#16A34A");
        drawCircle(ctx, 158, 164, 16, "#4ADE80");
        drawBadgeLabel(ctx, 128, 198, "PV = nRT", "#2B2336", "#FED7AA", 12);
        break;
      }
      case 35: {
        ctx.beginPath();
        ctx.moveTo(106, 122);
        ctx.lineTo(150, 122);
        ctx.lineTo(188, 212);
        ctx.lineTo(68, 212);
        ctx.closePath();
        ctx.fillStyle = "#FDF2F8";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(86, 172);
        ctx.lineTo(170, 172);
        ctx.lineTo(184, 208);
        ctx.lineTo(72, 208);
        ctx.closePath();
        ctx.fillStyle = "#F9A8D4";
        ctx.fill();
        drawRoundedBox(ctx, 114, 34, 28, 80, 10, "#E0F2FE");
        drawRoundedBox(ctx, 102, 86, 52, 10, 5, "#EC4899");
        break;
      }
      case 37: {
        ctx.beginPath();
        ctx.moveTo(42, 214);
        ctx.lineTo(118, 74);
        ctx.lineTo(194, 214);
        ctx.closePath();
        ctx.fillStyle = "#FB923C";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(92, 214);
        ctx.lineTo(118, 134);
        ctx.lineTo(144, 214);
        ctx.closePath();
        ctx.fillStyle = "#431407";
        ctx.fill();
        ctx.stroke();
        drawCircle(ctx, 204, 198, 16, "#F97316");
        drawCircle(ctx, 204, 194, 9, "#FDE047", "transparent", 0);
        break;
      }
      case 38: {
        drawRoundedBox(ctx, 48, 112, 80, 108, 12, "#BAE6FD");
        drawRoundedBox(ctx, 128, 112, 80, 108, 12, "#FED7AA");
        ctx.beginPath();
        ctx.moveTo(34, 120);
        ctx.lineTo(128, 52);
        ctx.lineTo(222, 120);
        ctx.closePath();
        ctx.fillStyle = "#7C2D12";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        drawBadgeLabel(ctx, 88, 152, "ENDO", "#0284C7", "#FFF", 11);
        drawBadgeLabel(ctx, 168, 152, "EXO", "#EA580C", "#FFF", 11);
        break;
      }
      case 41: {
        drawBaseCottage(ctx, space, "flat");
        drawWindow(ctx, 60, 136, 40, 34, "#BAE6FD");
        drawWindow(ctx, 156, 136, 40, 34, "#A7F3D0");
        drawBadgeLabel(ctx, 128, 68, "A \u21CC B", "#0369A1", "#FFF", 18);
        break;
      }
      case 42: {
        drawRoundedBox(ctx, 44, 114, 68, 102, 14, "#FEF9C3");
        drawRoundedBox(ctx, 144, 114, 68, 102, 14, "#BAE6FD");
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(128, 122, 42, Math.PI, 0);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.stroke();
        drawBadgeLabel(ctx, 128, 60, "1.10 V", "#2B2336", "#FACC15", 15);
        break;
      }
      case 48: {
        drawBaseCottage(ctx, space, "dome");
        drawCircle(ctx, 128, 124, 24, "#38BDF8", "#E0F2FE", 4);
        drawRoundedBox(ctx, 112, 64, 8, 42, 4, "#334155");
        drawRoundedBox(ctx, 136, 64, 8, 42, 4, "#334155");
        break;
      }
      case 49: {
        ctx.beginPath();
        ctx.moveTo(32, 174);
        ctx.lineTo(224, 174);
        ctx.lineTo(204, 214);
        ctx.lineTo(52, 214);
        ctx.closePath();
        ctx.fillStyle = "#4C1D95";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = OUTLINE;
        ctx.stroke();
        drawRoundedBox(ctx, 74, 126, 22, 48, 6, "#F43F5E");
        drawRoundedBox(ctx, 117, 118, 22, 56, 6, "#10B981");
        drawRoundedBox(ctx, 160, 126, 22, 48, 6, "#FACC15");
        const colors = ["#F43F5E", "#34D399", "#FACC15", "#C084FC", "#38BDF8"];
        colors.forEach((c, idx) => {
          const ang = idx / colors.length * Math.PI * 2;
          drawCircle(ctx, 128 + Math.cos(ang) * 34, 68 + Math.sin(ang) * 24, 7, c, "#FFF", 2);
        });
        drawCircle(ctx, 128, 68, 9, "#FFFFFF", OUTLINE, 2.5);
        break;
      }
      case 50: {
        drawBaseCottage(ctx, space, "curved");
        drawWindow(ctx, 60, 136, 42, 32, "#A7F3D0");
        drawWindow(ctx, 154, 136, 42, 32, "#BAE6FD");
        drawRoundedBox(ctx, 26, 202, 204, 18, 9, "#38BDF8");
        drawBadgeLabel(ctx, 128, 64, "ECO HQ", "#059669", "#FFF", 13);
        break;
      }
      default: {
        const styles = [
          "gabled",
          "curved",
          "flat",
          "dome",
          "tower"
        ];
        const roof = styles[space.id % styles.length];
        drawBaseCottage(ctx, space, roof);
        if (roof !== "dome") {
          drawWindow(ctx, 60, 136, 40, 32, "#BAE6FD");
          drawWindow(ctx, 156, 136, 40, 32, "#FEF08A");
        }
        drawCircle(ctx, 128, 68, 22, "#FFFFFF", OUTLINE, 4);
        ctx.font = "22px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(space.stickerEmoji, 128, 70);
        break;
      }
    }
  }
  function ensureBuildingTexture(scene, space) {
    const key = `building_${space.id}`;
    if (scene.textures.exists(key)) return key;
    const canvasTex = scene.textures.createCanvas(key, 256, 256);
    if (!canvasTex) return key;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, 256, 256);
    drawSpecificBuilding(ctx, space);
    canvasTex.refresh();
    return key;
  }

  // src/systems/avatarRenderer.ts
  var OUTLINE2 = "#2B2336";
  function drawRoundRect(ctx, x, y, w, h, r, fill, lineWidth = 5) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (lineWidth > 0) {
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }
  function drawCircle2(ctx, x, y, r, fill, lineWidth = 4.5) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lineWidth > 0) {
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }
  function drawRoleHat(ctx, accessory) {
    switch (accessory) {
      case "chef_hat": {
        drawCircle2(ctx, 110, 52, 20, "#FFFFFF");
        drawCircle2(ctx, 146, 52, 20, "#FFFFFF");
        drawCircle2(ctx, 128, 42, 24, "#FFFFFF");
        drawRoundRect(ctx, 98, 56, 60, 22, 8, "#FFFFFF");
        break;
      }
      case "hard_hat":
      case "supervisor_cap":
      case "marine_helmet":
      case "reactor_helm": {
        ctx.beginPath();
        ctx.arc(128, 72, 42, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = accessory === "marine_helmet" ? "#38BDF8" : "#FACC15";
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = OUTLINE2;
        ctx.stroke();
        drawRoundRect(ctx, 80, 68, 96, 12, 6, "#F59E0B");
        break;
      }
      case "apothecary_hat":
      case "archaeology_hat":
      case "explorer_hat":
      case "biologist_hat":
      case "cartographer_hat": {
        drawRoundRect(ctx, 74, 68, 108, 14, 7, accessory === "apothecary_hat" ? "#7C3AED" : "#B45309");
        ctx.beginPath();
        ctx.moveTo(96, 68);
        ctx.lineTo(128, 24);
        ctx.lineTo(160, 68);
        ctx.closePath();
        ctx.fillStyle = accessory === "apothecary_hat" ? "#8B5CF6" : "#D97706";
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = OUTLINE2;
        ctx.stroke();
        break;
      }
      case "quantum_visor":
      case "magnifying_visor":
      case "tether_visor":
      case "process_visor":
      case "astro_visor":
      case "mars_visor":
      case "nuclear_visor": {
        drawRoundRect(ctx, 86, 98, 84, 24, 12, "rgba(56, 189, 248, 0.72)", 4.5);
        ctx.beginPath();
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 4;
        ctx.moveTo(96, 106);
        ctx.lineTo(120, 106);
        ctx.stroke();
        break;
      }
      case "scuba_mask":
      case "sub_helm": {
        drawRoundRect(ctx, 90, 96, 76, 28, 12, "rgba(34, 211, 238, 0.72)", 4.5);
        drawRoundRect(ctx, 168, 60, 12, 56, 6, "#FACC15", 4);
        break;
      }
      case "guild_crown":
      case "geometry_halo":
      case "bio_halo": {
        ctx.beginPath();
        ctx.ellipse(128, 44, 38, 12, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "#FFD166";
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = OUTLINE2;
        ctx.lineWidth = 2;
        ctx.stroke();
        break;
      }
      case "winter_beanie":
      case "alpine_beanie": {
        ctx.beginPath();
        ctx.arc(128, 76, 42, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = "#38BDF8";
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = OUTLINE2;
        ctx.stroke();
        drawCircle2(ctx, 128, 30, 12, "#FFFFFF");
        drawRoundRect(ctx, 84, 68, 88, 14, 7, "#E0F2FE");
        break;
      }
      case "pyro_glasses":
      case "goggles":
      case "smith_goggles":
      case "aeronaut_goggles":
      case "spark_goggles":
      case "analyst_glasses": {
        drawRoundRect(ctx, 84, 68, 88, 12, 6, "#F59E0B", 3.5);
        drawCircle2(ctx, 108, 76, 16, "#FDE047");
        drawCircle2(ctx, 148, 76, 16, "#FDE047");
        drawCircle2(ctx, 108, 76, 10, "#38BDF8", 2.5);
        drawCircle2(ctx, 148, 76, 10, "#F472B6", 2.5);
        break;
      }
      default: {
        ctx.beginPath();
        ctx.arc(128, 72, 40, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = "#2563EB";
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = OUTLINE2;
        ctx.stroke();
        drawRoundRect(ctx, 82, 68, 98, 12, 6, "#1E3A8A");
        drawCircle2(ctx, 128, 52, 8, "#FFD166", 3);
        break;
      }
    }
  }
  function drawRareHat(ctx, hatId) {
    const hat = RARE_HATS.find((h) => h.id === hatId);
    if (!hat) return;
    ctx.beginPath();
    ctx.moveTo(88, 72);
    ctx.lineTo(94, 34);
    ctx.lineTo(112, 54);
    ctx.lineTo(128, 24);
    ctx.lineTo(144, 54);
    ctx.lineTo(162, 34);
    ctx.lineTo(168, 72);
    ctx.closePath();
    ctx.fillStyle = hat.accent;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = OUTLINE2;
    ctx.stroke();
    drawCircle2(ctx, 128, 54, 10, hat.color, 3.5);
  }
  function renderAvatarTexture(scene, key, config, pose, roleAccessory) {
    let canvasTex = scene.textures.get(key);
    if (!scene.textures.exists(key)) {
      canvasTex = scene.textures.createCanvas(key, 256, 256) ?? void 0;
    }
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, 256, 256);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(128, 236, pose === "drag" ? 28 : 42, pose === "drag" ? 9 : 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(43, 35, 54, 0.22)";
    ctx.fill();
    ctx.restore();
    const bodyOffsetY = pose === "drag" ? -10 : pose === "excited" ? -6 : 0;
    ctx.save();
    ctx.translate(0, bodyOffsetY);
    drawRoundRect(ctx, 104, 196, 18, 30, 8, "#334155", 4.5);
    drawRoundRect(ctx, 134, 196, 18, 30, 8, "#334155", 4.5);
    drawRoundRect(ctx, 98, 218, 28, 16, 8, "#EF4444", 4.5);
    drawRoundRect(ctx, 130, 218, 28, 16, 8, "#EF4444", 4.5);
    ctx.save();
    ctx.strokeStyle = OUTLINE2;
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    const armY = pose === "excited" ? 128 : pose === "drag" ? 142 : 176;
    const armXOff = pose === "excited" ? 60 : 54;
    ctx.beginPath();
    ctx.moveTo(96, 158);
    ctx.lineTo(128 - armXOff, armY);
    ctx.moveTo(160, 158);
    ctx.lineTo(128 + armXOff, armY);
    ctx.stroke();
    ctx.strokeStyle = config.coatColor;
    ctx.lineWidth = 10;
    ctx.stroke();
    drawCircle2(ctx, 128 - armXOff, armY, 10, config.skinColor, 4);
    drawCircle2(ctx, 128 + armXOff, armY, 10, config.skinColor, 4);
    ctx.restore();
    drawRoundRect(ctx, 92, 146, 72, 62, 20, config.coatColor, 5);
    ctx.beginPath();
    ctx.moveTo(114, 148);
    ctx.lineTo(142, 148);
    ctx.lineTo(136, 198);
    ctx.lineTo(120, 198);
    ctx.closePath();
    ctx.fillStyle = config.shirtColor;
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUTLINE2;
    ctx.stroke();
    if (pose === "idle") {
      ctx.beginPath();
      ctx.moveTo(122, 164);
      ctx.lineTo(134, 164);
      ctx.lineTo(142, 186);
      ctx.lineTo(114, 186);
      ctx.closePath();
      ctx.fillStyle = "#34D399";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE2;
      ctx.stroke();
    }
    if (config.hairStyle === "pigtails") {
      drawCircle2(ctx, 76, 104, 20, config.hairColor);
      drawCircle2(ctx, 180, 104, 20, config.hairColor);
    }
    drawCircle2(ctx, 128, 106, 44, config.skinColor, 5);
    drawCircle2(ctx, 102, 118, 7, "rgba(244, 114, 182, 0.45)", 0);
    drawCircle2(ctx, 154, 118, 7, "rgba(244, 114, 182, 0.45)", 0);
    if (pose === "excited") {
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(110, 108, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(146, 108, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      drawCircle2(ctx, 110, 106, 6.5, OUTLINE2, 0);
      drawCircle2(ctx, 146, 106, 6.5, OUTLINE2, 0);
      drawCircle2(ctx, 108, 104, 2.2, "#FFFFFF", 0);
      drawCircle2(ctx, 144, 104, 2.2, "#FFFFFF", 0);
    }
    ctx.beginPath();
    if (pose === "excited" || pose === "drag") {
      ctx.arc(128, 118, 12, 0, Math.PI);
      ctx.fillStyle = "#F43F5E";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUTLINE2;
      ctx.stroke();
    } else {
      ctx.arc(128, 116, 10, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.strokeStyle = OUTLINE2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(128, 96, 44, Math.PI * 1.05, -0.05);
    if (config.hairStyle === "spiky") {
      ctx.lineTo(156, 86);
      ctx.lineTo(142, 74);
      ctx.lineTo(128, 88);
      ctx.lineTo(114, 74);
      ctx.lineTo(98, 88);
    } else if (config.hairStyle === "curly") {
      ctx.quadraticCurveTo(154, 96, 142, 86);
      ctx.quadraticCurveTo(128, 96, 114, 86);
      ctx.quadraticCurveTo(100, 96, 86, 88);
    } else {
      ctx.quadraticCurveTo(128, 76, 84, 92);
    }
    ctx.closePath();
    ctx.fillStyle = config.hairColor;
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = OUTLINE2;
    ctx.stroke();
    if (roleAccessory) {
      drawRoleHat(ctx, roleAccessory);
    } else if (config.equippedRareHat) {
      drawRareHat(ctx, config.equippedRareHat);
    } else {
      drawRoundRect(ctx, 88, 66, 80, 10, 5, "#D97706", 3.5);
      drawCircle2(ctx, 110, 72, 13, "#FDE047", 4);
      drawCircle2(ctx, 146, 72, 13, "#FDE047", 4);
      drawCircle2(ctx, 110, 72, 7, "#BAE6FD", 2);
      drawCircle2(ctx, 146, 72, 7, "#BAE6FD", 2);
    }
    ctx.restore();
    canvasTex.refresh();
  }

  // src/scenes/WorldScene.ts
  var FLAME_TESTS = [
    { label: "Li\u207A Crimson", color: 16007006 },
    { label: "Na\u207A Gold", color: 16436245 },
    { label: "Cu\xB2\u207A Emerald", color: 1096065 },
    { label: "K\u207A Violet", color: 11032055 },
    { label: "Ba\xB2\u207A Lime", color: 8702998 },
    { label: "Sr\xB2\u207A Scarlet", color: 15680580 }
  ];
  var WorldScene = class extends import_phaser.default.Scene {
    eventsBus;
    audio;
    daySky;
    nightSky;
    buildings = /* @__PURE__ */ new Map();
    avatarContainer;
    avatarSprite;
    avatarConfig;
    avatarPose = "idle";
    avatarAccessory = null;
    avatarDragging = false;
    hoveredSpaceId = null;
    selectedSpaceId = null;
    visitedSet = /* @__PURE__ */ new Set();
    activeGradeFilter = "all";
    activeDistrictId = 1;
    // Camera pan/drag state
    isPanning = false;
    panStartX = 0;
    panStartY = 0;
    camStartX = 0;
    camStartY = 0;
    targetZoom = 0.92;
    particles = [];
    clouds = [];
    boats = [];
    elapsed = 0;
    simAccumulator = 0;
    constructor() {
      super({ key: "WorldScene" });
    }
    init(data) {
      this.eventsBus = data.eventsBus;
      this.audio = data.audio;
      this.avatarConfig = { ...data.avatar };
      this.visitedSet = new Set(data.visitedSpaces);
      this.activeDistrictId = data.initialDistrict || 1;
      this.targetZoom = import_phaser.default.Math.Clamp(data.initialZoom || 0.92, 0.55, 1.35);
      this.buildings.clear();
      this.particles = [];
      this.clouds = [];
      this.boats = [];
      this.avatarDragging = false;
      this.hoveredSpaceId = null;
      this.selectedSpaceId = null;
      this.isPanning = false;
      this.panStartX = 0;
      this.panStartY = 0;
      this.camStartX = 0;
      this.camStartY = 0;
      this.elapsed = 0;
    }
    preload() {
      this.load.image("sky_day", "assets/backgrounds/sky_day_panorama.png");
      this.load.image("sky_night", "assets/backgrounds/sky_night_panorama.png");
    }
    create() {
      const cam = this.cameras.main;
      cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      cam.setBackgroundColor("#bfe6ff");
      cam.setZoom(this.targetZoom);
      this.daySky = this.add.tileSprite(0, 0, this.scale.width * 2.2, 620, "sky_day").setOrigin(0, 0).setScrollFactor(0, 0.12).setDepth(-30);
      this.nightSky = this.add.tileSprite(0, 0, this.scale.width * 2.2, 620, "sky_night").setOrigin(0, 0).setScrollFactor(0, 0.12).setDepth(-29).setAlpha(0);
      this.buildIslandTerrain();
      this.buildEnvironmentalToys();
      this.buildAllSpaces();
      this.buildAvatar();
      this.setupCameraAndInput();
      this.handleResize(this.scale.gameSize);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      const startDist = getDistrictById(this.activeDistrictId);
      const startX = startDist.startX + 420;
      this.avatarContainer.setPosition(startX, 665);
      cam.centerOn(startX, 600);
      this.eventsBus.emit("world-ready");
    }
    buildIslandTerrain() {
      const g = this.add.graphics().setDepth(-20);
      DISTRICTS.forEach((d, idx) => {
        const w = d.endX - d.startX;
        g.fillStyle(d.hillColor, 0.85);
        for (let hx = d.startX; hx < d.endX; hx += 260) {
          g.fillEllipse(hx + 130, 468, 320, 145);
        }
        g.fillStyle(d.groundColor, 1);
        g.fillRect(d.startX, 455, w, 465);
        g.fillStyle(d.groundStripeColor, 0.65);
        g.fillRect(d.startX, 455, w, 48);
        g.fillRect(d.startX, 650, w, 44);
        g.lineStyle(5, 2827062, 0.85);
        g.beginPath();
        g.moveTo(d.startX, 455);
        g.lineTo(d.endX, 455);
        g.strokePath();
        g.fillStyle(d.roadColor, 1);
        g.fillRoundedRect(d.startX, 622, w, 74, 14);
        g.lineStyle(4, 2827062, 0.45);
        g.strokeRect(d.startX, 622, w, 74);
        g.fillStyle(16777215, 0.55);
        for (let rx = d.startX + 24; rx < d.endX - 30; rx += 64) {
          g.fillRoundedRect(rx, 655, 32, 8, 4);
        }
        g.fillStyle(10255195, 1);
        g.fillRect(d.startX, 905, w, 26);
        g.lineStyle(4, 2827062, 0.85);
        g.beginPath();
        g.moveTo(d.startX, 905);
        g.lineTo(d.endX, 905);
        g.strokePath();
        g.fillStyle(d.waterColor, 1);
        g.fillRect(d.startX, 931, w, WORLD_HEIGHT - 931);
        g.fillStyle(16777215, 0.25);
        for (let wx = d.startX + 30; wx < d.endX - 40; wx += 140) {
          g.fillRoundedRect(wx, 962 + wx % 28, 64, 9, 5);
          g.fillRoundedRect(wx + 45, 1020 + wx % 20, 48, 8, 4);
        }
        if (idx >= 0) {
          const signX = d.startX + 78;
          const signY = 442;
          const banner = this.add.container(signX, signY).setDepth(-5);
          const post = this.add.graphics();
          post.fillStyle(9263924, 1);
          post.lineStyle(4, 2827062, 1);
          post.fillRoundedRect(-6, -24, 12, 48, 4);
          post.strokeRoundedRect(-6, -24, 12, 48, 4);
          const plateW = 248;
          const plateH = 44;
          const colorNum = import_phaser.default.Display.Color.HexStringToColor(d.accentColor).color;
          post.fillStyle(colorNum, 1);
          post.fillRoundedRect(-12, -62, plateW, plateH, 16);
          post.strokeRoundedRect(-12, -62, plateW, plateH, 16);
          const label = this.add.text(112, -40, `${d.icon}  D${d.id}: ${d.shortName}`, {
            fontFamily: '"LilitaOne", "VarelaRound", sans-serif',
            fontSize: "18px",
            color: "#FFFFFF",
            stroke: "#2B2336",
            strokeThickness: 4
          }).setOrigin(0.5);
          banner.add([post, label]);
        }
        if (idx > 0) {
          const bx = d.startX;
          g.fillStyle(14251782, 1);
          g.fillRoundedRect(bx - 36, 616, 72, 86, 10);
          g.lineStyle(4, 2827062, 0.9);
          g.strokeRoundedRect(bx - 36, 616, 72, 86, 10);
        }
      });
    }
    buildEnvironmentalToys() {
      for (let cx = 240; cx < WORLD_WIDTH; cx += 620) {
        const cy = 145 + cx * 17 % 130;
        const cloud = this.add.container(cx, cy).setDepth(-8);
        const cg = this.add.graphics();
        cg.fillStyle(16777215, 0.95);
        cg.lineStyle(4, 2827062, 0.55);
        cg.fillCircle(-32, 8, 24);
        cg.fillCircle(0, -4, 32);
        cg.fillCircle(34, 8, 24);
        cg.fillRoundedRect(-44, 6, 88, 26, 13);
        cg.fillStyle(2827062, 0.8);
        cg.fillCircle(-10, 6, 3);
        cg.fillCircle(10, 6, 3);
        cloud.add(cg);
        cloud.setSize(120, 74);
        cloud.setInteractive({ useHandCursor: true });
        cloud.on("pointerdown", (_p, _lx, _ly, ev) => {
          ev.stopPropagation();
          this.audio.playRain();
          this.tweens.add({
            targets: cloud,
            scaleX: 1.18,
            scaleY: 0.82,
            duration: 120,
            yoyo: true,
            ease: "Back.easeOut"
          });
          for (let i = 0; i < 10; i++) {
            this.spawnParticle(
              cloud.x + import_phaser.default.Math.Between(-36, 36),
              cloud.y + 22,
              import_phaser.default.Math.Between(-14, 14),
              import_phaser.default.Math.Between(110, 180),
              3718648,
              5,
              0.75
            );
          }
        });
        this.clouds.push(cloud);
      }
      DISTRICTS.forEach((d) => {
        const lampX = d.startX + 76;
        const lampY = 696;
        let flameIdx = (d.id - 1) % FLAME_TESTS.length;
        const lamp = this.add.container(lampX, lampY).setDepth(12);
        const lg = this.add.graphics();
        lg.fillStyle(3359061, 1);
        lg.lineStyle(3.5, 2827062, 1);
        lg.fillRoundedRect(-5, -64, 10, 66, 4);
        lg.strokeRoundedRect(-5, -64, 10, 66, 4);
        lg.fillRoundedRect(-14, -4, 28, 10, 5);
        lg.strokeRoundedRect(-14, -4, 28, 10, 5);
        const bulb = this.add.circle(0, -72, 14, FLAME_TESTS[flameIdx].color, 1).setStrokeStyle(3.5, 2827062);
        const glow = this.add.circle(0, -72, 24, FLAME_TESTS[flameIdx].color, 0.28);
        lamp.add([lg, glow, bulb]);
        lamp.setSize(48, 96);
        lamp.setInteractive({ useHandCursor: true });
        lamp.on("pointerdown", (_p, _lx, _ly, ev) => {
          ev.stopPropagation();
          flameIdx = (flameIdx + 1) % FLAME_TESTS.length;
          const ft = FLAME_TESTS[flameIdx];
          bulb.setFillStyle(ft.color, 1);
          glow.setFillStyle(ft.color, 0.35);
          this.audio.playBeakerClink(0.9 + flameIdx * 0.12);
          this.showFloatingToast(lamp.x, lamp.y - 96, ft.label, "#FFFFFF", "#2B2336");
          this.tweens.add({ targets: bulb, scale: 1.32, duration: 110, yoyo: true });
        });
        const beakerX = d.endX - 76;
        const beakerY = 696;
        const beaker = this.add.container(beakerX, beakerY).setDepth(12);
        const bg = this.add.graphics();
        bg.fillStyle(14742270, 0.92);
        bg.lineStyle(3.5, 2827062, 1);
        bg.fillRoundedRect(-18, -42, 36, 44, 8);
        bg.strokeRoundedRect(-18, -42, 36, 44, 8);
        const liquidColor = import_phaser.default.Display.Color.HexStringToColor(d.accentColor).color;
        bg.fillStyle(liquidColor, 0.9);
        bg.fillRoundedRect(-14, -22, 28, 21, 5);
        beaker.add(bg);
        beaker.setSize(52, 60);
        beaker.setInteractive({ useHandCursor: true });
        beaker.on("pointerdown", (_p, _lx, _ly, ev) => {
          ev.stopPropagation();
          this.audio.playBubble(5);
          this.tweens.add({ targets: beaker, scaleX: 1.18, scaleY: 0.88, duration: 110, yoyo: true });
          for (let i = 0; i < 8; i++) {
            this.spawnParticle(
              beaker.x + import_phaser.default.Math.Between(-12, 12),
              beaker.y - 36,
              import_phaser.default.Math.Between(-30, 30),
              import_phaser.default.Math.Between(-130, -70),
              liquidColor,
              import_phaser.default.Math.Between(5, 9),
              0.85
            );
          }
        });
        const boatX = (d.startX + d.endX) * 0.5;
        const boatY = 985;
        const boat = this.add.container(boatX, boatY).setDepth(8);
        const btg = this.add.graphics();
        btg.fillStyle(d.isNight ? 7153881 : 16739179, 1);
        btg.lineStyle(4, 2827062, 1);
        btg.beginPath();
        btg.moveTo(-42, 0);
        btg.lineTo(42, 0);
        btg.lineTo(28, 20);
        btg.lineTo(-28, 20);
        btg.closePath();
        btg.fillPath();
        btg.strokePath();
        btg.fillStyle(16777215, 1);
        btg.fillRoundedRect(-16, -20, 32, 20, 6);
        btg.strokeRoundedRect(-16, -20, 32, 20, 6);
        btg.fillStyle(16436245, 1);
        btg.fillRoundedRect(4, -32, 10, 14, 3);
        btg.strokeRoundedRect(4, -32, 10, 14, 3);
        boat.add(btg);
        boat.setSize(96, 62);
        boat.setInteractive({ useHandCursor: true });
        boat.on("pointerdown", (_p, _lx, _ly, ev) => {
          ev.stopPropagation();
          if (d.isNight) {
            this.audio.playFirework();
            this.spawnFireworkBurst(boat.x, boat.y - 160);
          } else {
            this.audio.playBoatHorn();
          }
          this.tweens.add({
            targets: boat,
            y: boatY - 14,
            angle: 6,
            duration: 180,
            yoyo: true,
            ease: "Sine.easeOut"
          });
          for (let i = 0; i < 6; i++) {
            this.spawnParticle(
              boat.x + import_phaser.default.Math.Between(-30, 30),
              boat.y + 18,
              import_phaser.default.Math.Between(-45, 45),
              import_phaser.default.Math.Between(-40, -15),
              14742270,
              5,
              0.55
            );
          }
        });
        this.boats.push(boat);
      });
    }
    buildAllSpaces() {
      SPACES.forEach((space) => {
        const texKey = ensureBuildingTexture(this, space);
        const container = this.add.container(space.worldX, space.worldY).setDepth(space.worldY / 10);
        const accentNum = import_phaser.default.Display.Color.HexStringToColor(space.accentColor).color;
        const dropRing = this.add.circle(0, 66, 78, accentNum, 0.14).setStrokeStyle(4, accentNum, 0.65);
        const sprite = this.add.image(0, 0, texKey).setDisplaySize(196, 196).setOrigin(0.5, 0.56);
        const numBg = this.add.rectangle(-68, -68, 40, 26, 2827062, 0.94).setStrokeStyle(3, 16777215, 1);
        const numText = this.add.text(-68, -68, String(space.id).padStart(2, "0"), {
          fontFamily: '"LilitaOne", "VarelaRound", sans-serif',
          fontSize: "15px",
          color: "#FFD166"
        }).setOrigin(0.5);
        const signPlate = this.add.rectangle(0, 96, 174, 28, 16777215, 0.96).setStrokeStyle(3, 2827062, 1);
        const signText = this.add.text(0, 96, space.shortTitle, {
          fontFamily: '"VarelaRound", sans-serif',
          fontSize: "13px",
          fontStyle: "bold",
          color: "#2B2336"
        }).setOrigin(0.5);
        const visitedBadge = this.add.container(64, -64);
        const stampCircle = this.add.circle(0, 0, 20, 1096065, 1).setStrokeStyle(3.5, 16777215, 1);
        const stampEmoji = this.add.text(0, -1, "\u2713", {
          fontFamily: '"LilitaOne", sans-serif',
          fontSize: "20px",
          color: "#FFFFFF"
        }).setOrigin(0.5);
        visitedBadge.add([stampCircle, stampEmoji]);
        visitedBadge.setVisible(this.visitedSet.has(space.id));
        container.add([dropRing, sprite, numBg, numText, signPlate, signText, visitedBadge]);
        container.setSize(192, 198);
        container.setInteractive({ useHandCursor: true });
        container.on("pointerdown", (pointer) => {
          if (this.avatarDragging) return;
          this.isPanning = false;
          const downX = pointer.x;
          const downY = pointer.y;
          const onUp = (upPtr) => {
            this.input.off("pointerup", onUp);
            if (import_phaser.default.Math.Distance.Between(downX, downY, upPtr.x, upPtr.y) < 12) {
              this.moveAvatarToSpace(space.id, true);
            }
          };
          this.input.on("pointerup", onUp);
        });
        this.buildings.set(space.id, {
          space,
          container,
          sprite,
          dropRing,
          visitedBadge,
          animTimer: Math.random() * 2.5,
          baseY: space.worldY
        });
      });
    }
    buildAvatar() {
      renderAvatarTexture(this, "player_avatar", this.avatarConfig, "idle", null);
      this.avatarContainer = this.add.container(420, 665).setDepth(500);
      this.avatarSprite = this.add.image(0, 0, "player_avatar").setDisplaySize(124, 124).setOrigin(0.5, 0.82);
      const footRing = this.add.ellipse(0, 4, 68, 20, 16765286, 0.35).setStrokeStyle(3, 16747099, 0.85);
      this.avatarContainer.add([footRing, this.avatarSprite]);
      this.avatarContainer.setSize(112, 128);
      this.avatarContainer.setInteractive({ draggable: true, useHandCursor: true });
      this.input.setDraggable(this.avatarContainer);
      this.avatarContainer.on("dragstart", () => {
        this.avatarDragging = true;
        this.isPanning = false;
        this.audio.unlockAndStartBgm();
        this.audio.playPop(true);
        this.setAvatarPose("drag", this.avatarAccessory);
        this.tweens.add({
          targets: this.avatarSprite,
          scaleX: 1.12 * (124 / 256),
          scaleY: 1.12 * (124 / 256),
          duration: 120
        });
        this.eventsBus.emit("avatar-drag-start");
      });
      this.avatarContainer.on("drag", (_pointer, dragX, dragY) => {
        const clampedX = import_phaser.default.Math.Clamp(dragX, 50, WORLD_WIDTH - 50);
        const clampedY = import_phaser.default.Math.Clamp(dragY, 390, WORLD_HEIGHT - 60);
        this.avatarContainer.setPosition(clampedX, clampedY);
        this.avatarContainer.setDepth(650);
        this.checkAvatarHoverSpace();
      });
      this.avatarContainer.on("dragend", () => {
        this.avatarDragging = false;
        this.audio.playPop(false);
        this.tweens.add({
          targets: this.avatarSprite,
          scaleX: 124 / 256,
          scaleY: 124 / 256,
          duration: 140,
          ease: "Back.easeOut"
        });
        const nearest = this.findNearestSpace(this.avatarContainer.x, this.avatarContainer.y, 145);
        if (nearest) {
          this.landAvatarOnSpace(nearest);
        } else {
          this.hoveredSpaceId = null;
          this.selectedSpaceId = null;
          this.setAvatarPose("idle", null);
          this.avatarContainer.setDepth(500);
          this.eventsBus.emit("space-dismissed");
        }
        this.updateActiveDistrictFromCamera();
      });
    }
    setupCameraAndInput() {
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        this.audio.unlockAndStartBgm();
        if (this.avatarDragging) return;
        if (currentlyOver.includes(this.avatarContainer)) return;
        this.isPanning = true;
        this.panStartX = pointer.x;
        this.panStartY = pointer.y;
        this.camStartX = this.cameras.main.scrollX;
        this.camStartY = this.cameras.main.scrollY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isPanning || !pointer.isDown || this.avatarDragging) return;
        const zoom = this.cameras.main.zoom;
        const dx = (this.panStartX - pointer.x) / zoom;
        const dy = (this.panStartY - pointer.y) / zoom;
        this.cameras.main.scrollX = this.camStartX + dx;
        this.cameras.main.scrollY = this.camStartY + dy;
        this.updateActiveDistrictFromCamera();
      });
      this.input.on("pointerup", () => {
        this.isPanning = false;
      });
      this.input.on(
        "wheel",
        (_pointer, _over, _dx, dy) => {
          const delta = dy > 0 ? -0.08 : 0.08;
          this.setZoom(this.targetZoom + delta);
        }
      );
    }
    handleResize(gameSize) {
      if (!this.daySky || !this.nightSky) return;
      const w = Math.max(gameSize.width, 320);
      this.daySky.setSize(w * 2.4, 620);
      this.nightSky.setSize(w * 2.4, 620);
    }
    setAvatarPose(pose, accessory) {
      if (this.avatarPose === pose && this.avatarAccessory === accessory) return;
      this.avatarPose = pose;
      this.avatarAccessory = accessory;
      renderAvatarTexture(this, "player_avatar", this.avatarConfig, pose, accessory);
    }
    findNearestSpace(x, y, maxDist) {
      let best = null;
      let bestD = maxDist;
      for (const s of SPACES) {
        if (this.activeGradeFilter !== "all" && !s.gradeTiers.includes(this.activeGradeFilter)) {
          continue;
        }
        const d = import_phaser.default.Math.Distance.Between(x, y, s.worldX, s.worldY + 34);
        if (d < bestD) {
          bestD = d;
          best = s;
        }
      }
      return best;
    }
    checkAvatarHoverSpace() {
      const nearest = this.findNearestSpace(this.avatarContainer.x, this.avatarContainer.y, 138);
      const nextId = nearest ? nearest.id : null;
      if (nextId !== this.hoveredSpaceId) {
        this.hoveredSpaceId = nextId;
        if (nearest) {
          this.setAvatarPose("excited", nearest.accessory);
          this.audio.playBeakerClink(1.15);
          this.spawnSparkles(this.avatarContainer.x, this.avatarContainer.y - 46, nearest.accentColor, 6);
        } else {
          this.setAvatarPose("drag", null);
        }
      }
    }
    landAvatarOnSpace(space) {
      this.hoveredSpaceId = space.id;
      this.selectedSpaceId = space.id;
      this.setAvatarPose("excited", space.accessory);
      this.avatarContainer.setDepth(520);
      this.tweens.add({
        targets: this.avatarContainer,
        x: space.worldX + 48,
        y: space.worldY + 76,
        duration: 240,
        ease: "Back.easeOut"
      });
      this.spawnSparkles(space.worldX, space.worldY - 12, space.accentColor, 10);
      this.audio.playBeakerClink(1.25);
      this.eventsBus.emit("space-selected", space);
    }
    moveAvatarToSpace(spaceId, openCard = true) {
      const space = getSpaceById(spaceId);
      if (!space) return;
      this.selectedSpaceId = space.id;
      this.setAvatarPose("excited", space.accessory);
      this.cameras.main.pan(space.worldX, Math.min(space.worldY, 620), 480, "Sine.easeInOut");
      this.tweens.add({
        targets: this.avatarContainer,
        x: space.worldX + 48,
        y: space.worldY + 76,
        duration: 420,
        ease: "Back.easeOut",
        onComplete: () => {
          this.spawnSparkles(space.worldX, space.worldY - 10, space.accentColor, 10);
          this.audio.playBeakerClink(1.2);
          this.updateActiveDistrictFromCamera();
          if (openCard) {
            this.eventsBus.emit("space-selected", space);
          }
        }
      });
    }
    jumpToDistrict(districtId) {
      const d = getDistrictById(districtId);
      this.activeDistrictId = d.id;
      const targetX = d.startX + Math.min(540, (d.endX - d.startX) * 0.45);
      this.cameras.main.pan(targetX, 600, 520, "Cubic.easeInOut");
      this.tweens.add({
        targets: this.avatarContainer,
        x: targetX,
        y: 668,
        duration: 480,
        ease: "Sine.easeInOut"
      });
      this.setAvatarPose("idle", null);
      this.selectedSpaceId = null;
      this.eventsBus.emit("district-changed", d.id);
      this.eventsBus.emit("space-dismissed");
    }
    updateAvatarConfig(config) {
      this.avatarConfig = { ...config };
      renderAvatarTexture(this, "player_avatar", this.avatarConfig, this.avatarPose, this.avatarAccessory);
      this.spawnSparkles(this.avatarContainer.x, this.avatarContainer.y - 44, "#FFD166", 8);
    }
    markSpaceVisited(spaceId) {
      this.visitedSet.add(spaceId);
      const node = this.buildings.get(spaceId);
      if (node) {
        node.visitedBadge.setVisible(true);
        node.visitedBadge.setScale(0.1);
        this.tweens.add({
          targets: node.visitedBadge,
          scale: 1,
          duration: 420,
          ease: "Back.easeOut"
        });
        this.spawnSparkles(node.space.worldX, node.space.worldY - 30, "#10B981", 16);
        this.showFloatingToast(node.space.worldX, node.space.worldY - 90, "\u2605 Sticker Earned!", "#FFFFFF", "#10B981");
      }
    }
    setGradeFilter(tier) {
      this.activeGradeFilter = tier;
      this.buildings.forEach((node) => {
        const matches = tier === "all" || node.space.gradeTiers.includes(tier);
        node.container.setAlpha(matches ? 1 : 0.28);
      });
    }
    setZoom(nextZoom) {
      this.targetZoom = import_phaser.default.Math.Clamp(Math.round(nextZoom * 100) / 100, 0.55, 1.35);
      this.cameras.main.zoomTo(this.targetZoom, 180, "Sine.easeOut");
      this.eventsBus.emit("zoom-changed", this.targetZoom);
    }
    getZoom() {
      return this.targetZoom;
    }
    getCameraSnapshot() {
      return {
        x: Math.round(this.cameras.main.midPoint.x),
        y: Math.round(this.cameras.main.midPoint.y),
        zoom: this.targetZoom,
        districtId: this.activeDistrictId
      };
    }
    getPlayerSnapshot() {
      return {
        x: Math.round(this.avatarContainer?.x ?? 0),
        y: Math.round(this.avatarContainer?.y ?? 0),
        dragging: this.avatarDragging
      };
    }
    updateActiveDistrictFromCamera() {
      const midX = this.cameras.main.midPoint.x;
      const dist = getDistrictAtX(midX);
      if (dist.id !== this.activeDistrictId) {
        this.activeDistrictId = dist.id;
        this.eventsBus.emit("district-changed", dist.id);
      }
    }
    spawnParticle(x, y, vx, vy, color, radius, maxLife) {
      if (this.particles.length > 140) return;
      const gfx = this.add.circle(x, y, radius, color, 0.92).setDepth(620);
      this.particles.push({ gfx, vx, vy, life: 0, maxLife });
    }
    spawnSparkles(x, y, hexColor, count) {
      const col = import_phaser.default.Display.Color.HexStringToColor(hexColor).color;
      for (let i = 0; i < count; i++) {
        const ang = i / count * Math.PI * 2 + Math.random() * 0.4;
        const spd = import_phaser.default.Math.Between(45, 115);
        this.spawnParticle(
          x,
          y,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 35,
          i % 2 === 0 ? col : 16765286,
          import_phaser.default.Math.Between(4, 7),
          0.7
        );
      }
    }
    spawnFireworkBurst(x, y) {
      const palette = [16007006, 3462041, 16436245, 12616956, 3718648];
      for (let i = 0; i < 18; i++) {
        const ang = i / 18 * Math.PI * 2;
        const spd = import_phaser.default.Math.Between(65, 150);
        this.spawnParticle(
          x,
          y,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          palette[i % palette.length],
          import_phaser.default.Math.Between(4, 7),
          0.95
        );
      }
    }
    showFloatingToast(x, y, msg, fg, bg) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: '"LilitaOne", "VarelaRound", sans-serif',
        fontSize: "16px",
        color: fg,
        backgroundColor: bg,
        padding: { x: 10, y: 5 }
      }).setOrigin(0.5).setDepth(700);
      this.tweens.add({
        targets: txt,
        y: y - 48,
        alpha: 0,
        duration: 1150,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    stepSim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps * 1e3;
      for (let i = 0; i < steps; i++) {
        this.update(this.elapsed * 1e3, dt);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      const cam = this.cameras.main;
      this.daySky.tilePositionX = cam.scrollX * 0.15 + this.elapsed * 6;
      this.nightSky.tilePositionX = cam.scrollX * 0.15 + this.elapsed * 4;
      const nightAlpha = import_phaser.default.Math.Clamp((cam.midPoint.x - 12600) / 1200, 0, 1);
      this.nightSky.setAlpha(nightAlpha);
      for (const c of this.clouds) {
        c.x += dt * 10;
        if (c.x > WORLD_WIDTH + 120) c.x = -120;
      }
      this.boats.forEach((b, i) => {
        b.y = 985 + Math.sin(this.elapsed * 2.1 + i * 1.3) * 5;
        b.rotation = Math.sin(this.elapsed * 1.6 + i) * 0.04;
      });
      if (!this.avatarDragging && this.avatarSprite) {
        this.avatarSprite.y = Math.sin(this.elapsed * 3.4) * 3;
      }
      const viewLeft = cam.worldView.x - 240;
      const viewRight = cam.worldView.right + 240;
      this.buildings.forEach((node) => {
        const isHovered = this.hoveredSpaceId === node.space.id || this.selectedSpaceId === node.space.id;
        node.dropRing.setAlpha(isHovered ? 0.95 : this.avatarDragging ? 0.55 : 0.2);
        node.dropRing.setScale(isHovered ? 1.08 + Math.sin(this.elapsed * 7) * 0.05 : 1);
        if (node.space.worldX < viewLeft || node.space.worldX > viewRight) return;
        if (node.space.animKind === "bobbing") {
          node.sprite.y = Math.sin(this.elapsed * 2.4 + node.space.id) * 5;
        }
        node.animTimer -= dt;
        if (node.animTimer <= 0) {
          node.animTimer = node.space.animKind === "fireworks" ? 1.6 : 0.9 + Math.random() * 0.9;
          const bx = node.space.worldX;
          const by = node.space.worldY - 64;
          const accent = import_phaser.default.Display.Color.HexStringToColor(node.space.accentColor).color;
          if (node.space.animKind === "steam" || node.space.animKind === "smoke") {
            this.spawnParticle(bx + import_phaser.default.Math.Between(-28, 28), by, import_phaser.default.Math.Between(-8, 12), -36, 16777215, 7, 1.1);
          } else if (node.space.animKind === "bubbles") {
            this.spawnParticle(bx + import_phaser.default.Math.Between(-24, 24), by + 18, import_phaser.default.Math.Between(-10, 10), -46, accent, 5, 0.95);
          } else if (node.space.animKind === "fireworks") {
            this.spawnFireworkBurst(bx + import_phaser.default.Math.Between(-30, 30), by - 45);
          } else if (node.space.animKind === "rocket") {
            this.spawnParticle(bx, node.space.worldY + 46, import_phaser.default.Math.Between(-22, 22), 26, 16347926, 6, 0.7);
          } else if (node.space.animKind === "snow") {
            this.spawnParticle(bx + import_phaser.default.Math.Between(-60, 60), by - 20, -12, 42, 16777215, 4, 1.3);
          } else if (node.space.animKind === "orbit" || node.space.animKind === "neon" || node.space.animKind === "sparkle") {
            this.spawnParticle(bx + import_phaser.default.Math.Between(-42, 42), by + 12, 0, -24, accent, 4, 0.8);
          }
        }
      });
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.gfx.destroy();
          this.particles.splice(i, 1);
        } else {
          p.gfx.x += p.vx * dt;
          p.gfx.y += p.vy * dt;
          p.gfx.setAlpha(1 - p.life / p.maxLife);
        }
      }
      this.simAccumulator += dt;
    }
  };

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    eventsBus;
    audio;
    root;
    titleOverlay;
    tutorialOverlay;
    hudTop;
    districtPillsEl;
    progressBtn;
    searchInput;
    searchResults;
    gradeFilterSelect;
    muteBtn;
    zoomLabel;
    // Space Info Card
    spaceCard;
    currentCardSpace = null;
    // Full-Screen Iframe Game Overlay + Double-Exit Confirmation
    iframeOverlay;
    iframeEl;
    iframeTitleEl;
    iframeNewTabLink;
    exitConfirmBox;
    activeIframeSpace = null;
    pushedHistoryState = false;
    // Collapsible Character Tray
    charTray;
    charTrayBody;
    charTrayToggle;
    trayExpanded = false;
    // Passport Modal
    passportModal;
    passportContent;
    // State copies for UI rendering
    visitedSet = /* @__PURE__ */ new Set();
    unlockedHats = /* @__PURE__ */ new Set();
    avatarConfig;
    activeDistrictId = 1;
    activeGradeFilter = "all";
    constructor(eventsBus, audio, initial) {
      this.eventsBus = eventsBus;
      this.audio = audio;
      this.visitedSet = new Set(initial.visitedSpaces);
      this.unlockedHats = new Set(initial.unlockedHats);
      this.avatarConfig = { ...initial.avatar };
      this.activeDistrictId = initial.activeDistrict;
      this.root = document.getElementById("ui-root");
      this.titleOverlay = document.getElementById("title-overlay");
      this.tutorialOverlay = document.getElementById("tutorial-overlay");
      this.hudTop = document.getElementById("hud-top");
      this.districtPillsEl = document.getElementById("district-pills");
      this.progressBtn = document.getElementById("progress-btn");
      this.searchInput = document.getElementById("space-search");
      this.searchResults = document.getElementById("search-results");
      this.gradeFilterSelect = document.getElementById("grade-filter");
      this.muteBtn = document.getElementById("btn-mute");
      this.zoomLabel = document.getElementById("zoom-label");
      this.spaceCard = document.getElementById("space-info-card");
      this.iframeOverlay = document.getElementById("iframe-overlay");
      this.iframeEl = document.getElementById("game-iframe");
      this.iframeTitleEl = document.getElementById("iframe-game-title");
      this.iframeNewTabLink = document.getElementById("iframe-new-tab");
      this.exitConfirmBox = document.getElementById("exit-confirm-box");
      this.charTray = document.getElementById("character-tray");
      this.charTrayBody = document.getElementById("character-tray-body");
      this.charTrayToggle = document.getElementById("character-tray-toggle");
      this.passportModal = document.getElementById("passport-modal");
      this.passportContent = document.getElementById("passport-content");
      this.renderDistrictPills();
      this.renderProgressCounter();
      this.renderCharacterTray();
      this.updateMuteButton(initial.muted);
      this.bindEvents();
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start-world");
      startBtn?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playStickerChime(false);
        this.titleOverlay.classList.add("hidden");
        this.hudTop.classList.remove("hidden");
        this.charTray.classList.remove("hidden");
        this.eventsBus.emit("game-started");
      });
      const tutBtn = document.getElementById("btn-tutorial-got-it");
      tutBtn?.addEventListener("click", () => {
        this.audio.playBeakerClink(1.1);
        this.tutorialOverlay.classList.add("hidden");
        this.hudTop.classList.remove("hidden");
        this.charTray.classList.remove("hidden");
        this.eventsBus.emit("tutorial-dismissed");
      });
      document.getElementById("btn-help")?.addEventListener("click", () => {
        this.audio.playBeakerClink(1.1);
        this.hudTop.classList.add("hidden");
        this.charTray.classList.add("hidden");
        this.tutorialOverlay.classList.remove("hidden");
      });
      this.gradeFilterSelect.addEventListener("change", () => {
        this.activeGradeFilter = this.gradeFilterSelect.value;
        this.audio.playBeakerClink(1);
        this.eventsBus.emit("grade-filter-changed", this.activeGradeFilter);
        this.updateSearchResults();
      });
      this.searchInput.addEventListener("input", () => this.updateSearchResults());
      this.searchInput.addEventListener("focus", () => this.updateSearchResults());
      document.addEventListener("click", (e) => {
        if (!this.searchResults.contains(e.target) && e.target !== this.searchInput) {
          this.searchResults.classList.add("hidden");
        }
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.updateMuteButton(muted);
        this.eventsBus.emit("mute-changed", muted);
      });
      document.getElementById("btn-zoom-in")?.addEventListener("click", () => {
        this.audio.playBeakerClink(1.2);
        this.eventsBus.emit("zoom-step", 0.14);
      });
      document.getElementById("btn-zoom-out")?.addEventListener("click", () => {
        this.audio.playBeakerClink(0.85);
        this.eventsBus.emit("zoom-step", -0.14);
      });
      this.progressBtn.addEventListener("click", () => {
        this.audio.playBeakerClink(1.1);
        this.openPassport();
      });
      document.getElementById("btn-close-passport")?.addEventListener("click", () => {
        this.audio.playBeakerClink(0.9);
        this.passportModal.classList.add("hidden");
        this.hudTop.classList.remove("hidden");
        this.charTray.classList.remove("hidden");
      });
      document.getElementById("btn-card-play")?.addEventListener("click", () => {
        if (!this.currentCardSpace) return;
        this.audio.playStickerChime(false);
        this.openGameIframe(this.currentCardSpace);
      });
      document.getElementById("btn-card-keep-exploring")?.addEventListener("click", () => {
        this.audio.playBeakerClink(0.95);
        this.hideSpaceCard();
      });
      document.getElementById("btn-iframe-back")?.addEventListener("click", () => {
        this.audio.playBeakerClink(1);
        this.exitConfirmBox.classList.toggle("hidden");
      });
      document.getElementById("btn-exit-keep-playing")?.addEventListener("click", () => {
        this.audio.playBeakerClink(1.1);
        this.exitConfirmBox.classList.add("hidden");
      });
      document.getElementById("btn-exit-confirm-yes")?.addEventListener("click", () => {
        this.closeGameIframe(true);
      });
      window.addEventListener("popstate", () => {
        if (this.activeIframeSpace) {
          this.pushedHistoryState = false;
          this.closeGameIframe(true);
        }
      });
      this.charTrayToggle.addEventListener("click", () => {
        this.audio.playPop(!this.trayExpanded);
        this.trayExpanded = !this.trayExpanded;
        this.charTrayBody.classList.toggle("hidden", !this.trayExpanded);
        this.charTrayToggle.setAttribute("aria-expanded", String(this.trayExpanded));
        this.charTrayToggle.innerHTML = this.trayExpanded ? "\u{1F9EA} Explorer Wardrobe \u25BE" : "\u{1F9EA} Explorer Wardrobe \u25B4";
      });
    }
    showTutorialIfNeeded(_seen) {
    }
    setActiveDistrict(districtId) {
      this.activeDistrictId = districtId;
      const pills = this.districtPillsEl.querySelectorAll(".district-pill");
      pills.forEach((p) => {
        const id = Number(p.dataset.districtId);
        p.classList.toggle("active", id === districtId);
        if (id === districtId) {
          p.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
    }
    updateZoomLabel(zoom) {
      this.zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    }
    showSpaceCard(space) {
      this.currentCardSpace = space;
      const dist = getDistrictById(space.districtId);
      const numStr = String(space.id).padStart(2, "0");
      const visited = this.visitedSet.has(space.id);
      const badgeEl = document.getElementById("card-space-badge");
      badgeEl.textContent = `${dist.icon} District ${dist.id} \u2022 ${space.gradeLabel}`;
      badgeEl.style.background = dist.accentColor;
      document.getElementById("card-space-title").textContent = `${numStr}. ${space.title}`;
      document.getElementById("card-space-skill").textContent = space.skillBadge;
      document.getElementById("card-player-desc").textContent = space.playerDescription;
      document.getElementById("card-concept-desc").textContent = space.concept;
      const stampEl = document.getElementById("card-visited-stamp");
      stampEl.classList.toggle("hidden", !visited);
      this.spaceCard.classList.remove("hidden");
    }
    hideSpaceCard() {
      this.currentCardSpace = null;
      this.spaceCard.classList.add("hidden");
    }
    isIframeOpen() {
      return this.activeIframeSpace !== null;
    }
    openGameIframe(space) {
      this.activeIframeSpace = space;
      this.hideSpaceCard();
      this.exitConfirmBox.classList.add("hidden");
      this.iframeTitleEl.textContent = `${String(space.id).padStart(2, "0")}. ${space.title}`;
      this.iframeNewTabLink.href = space.url;
      this.iframeEl.src = space.url;
      this.iframeOverlay.classList.remove("hidden");
      try {
        window.history.pushState({ chemistryWorldSpace: space.id }, "", "");
        this.pushedHistoryState = true;
      } catch {
        this.pushedHistoryState = false;
      }
      this.eventsBus.emit("iframe-opened", space.id);
    }
    closeGameIframe(awardSticker) {
      const finishedSpace = this.activeIframeSpace;
      this.activeIframeSpace = null;
      this.exitConfirmBox.classList.add("hidden");
      this.iframeOverlay.classList.add("hidden");
      this.iframeEl.src = "about:blank";
      if (this.pushedHistoryState) {
        this.pushedHistoryState = false;
        try {
          window.history.back();
        } catch {
        }
      }
      if (finishedSpace && awardSticker) {
        const wasNew = !this.visitedSet.has(finishedSpace.id);
        this.visitedSet.add(finishedSpace.id);
        this.renderProgressCounter();
        this.audio.playStickerChime(wasNew);
        this.eventsBus.emit("space-visited", finishedSpace.id);
        this.checkDistrictCompletionReward(finishedSpace.districtId);
      }
      this.eventsBus.emit("iframe-closed");
    }
    checkDistrictCompletionReward(districtId) {
      const dist = getDistrictById(districtId);
      const spacesInDist = getSpacesInDistrict(districtId);
      const allVisited = spacesInDist.every((s) => this.visitedSet.has(s.id));
      if (allVisited && !this.unlockedHats.has(dist.rewardHatId)) {
        this.unlockedHats.add(dist.rewardHatId);
        this.audio.playStickerChime(true);
        this.renderCharacterTray();
        this.eventsBus.emit("hat-unlocked", dist.rewardHatId);
        this.showRewardBanner(`\u{1F389} District ${dist.id} Complete! Unlocked Rare Hat: ${dist.rewardHatName}`);
      }
    }
    showRewardBanner(msg) {
      const banner = document.getElementById("reward-toast");
      banner.textContent = msg;
      banner.classList.remove("hidden");
      window.setTimeout(() => banner.classList.add("hidden"), 4200);
    }
    renderDistrictPills() {
      this.districtPillsEl.innerHTML = "";
      DISTRICTS.forEach((d) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `district-pill${d.id === this.activeDistrictId ? " active" : ""}`;
        btn.dataset.districtId = String(d.id);
        btn.style.setProperty("--pill-accent", d.accentColor);
        btn.innerHTML = `<span class="pill-icon">${d.icon}</span><span class="pill-text">${d.shortName}</span>`;
        btn.addEventListener("click", () => {
          this.audio.playBeakerClink(1.05);
          this.setActiveDistrict(d.id);
          this.eventsBus.emit("district-jump", d.id);
        });
        this.districtPillsEl.appendChild(btn);
      });
    }
    renderProgressCounter() {
      this.progressBtn.innerHTML = `\u{1F3C5} <strong>${this.visitedSet.size} / 50</strong> Spaces Explored`;
    }
    updateMuteButton(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.muteBtn.title = muted ? "Unmute Sound & Music" : "Mute Sound & Music";
    }
    updateSearchResults() {
      const q = this.searchInput.value.trim().toLowerCase();
      if (!q && this.activeGradeFilter === "all") {
        this.searchResults.classList.add("hidden");
        return;
      }
      const matches = SPACES.filter((s) => {
        const gradeOk = this.activeGradeFilter === "all" || s.gradeTiers.includes(this.activeGradeFilter);
        if (!gradeOk) return false;
        if (!q) return true;
        return s.title.toLowerCase().includes(q) || s.skillBadge.toLowerCase().includes(q) || String(s.id).padStart(2, "0").includes(q);
      }).slice(0, 12);
      this.searchResults.innerHTML = "";
      if (matches.length === 0) {
        this.searchResults.innerHTML = '<div class="search-empty">No chemistry spaces match your filter.</div>';
      } else {
        matches.forEach((s) => {
          const item = document.createElement("button");
          item.type = "button";
          item.className = "search-item";
          const visited = this.visitedSet.has(s.id) ? " \u2713" : "";
          item.innerHTML = `<span class="s-num">${String(s.id).padStart(2, "0")}</span><span class="s-title">${s.title}${visited}</span><span class="s-grade">${s.gradeLabel}</span>`;
          item.addEventListener("click", () => {
            this.audio.playBeakerClink(1.15);
            this.searchResults.classList.add("hidden");
            this.searchInput.value = "";
            this.eventsBus.emit("space-jump", s.id);
          });
          this.searchResults.appendChild(item);
        });
      }
      this.searchResults.classList.remove("hidden");
    }
    renderCharacterTray() {
      const presetsHtml = AVATAR_PRESETS.map(
        (p) => `<button type="button" class="preset-btn${this.avatarConfig.presetId === p.presetId ? " active" : ""}" data-preset="${p.presetId}">${p.name}</button>`
      ).join("");
      const skinHtml = SKIN_SWATCHES.map(
        (c) => `<button type="button" class="swatch-btn${this.avatarConfig.skinColor === c ? " active" : ""}" style="background:${c}" data-skin="${c}" aria-label="Skin tone"></button>`
      ).join("");
      const hairHtml = HAIR_SWATCHES.map(
        (c) => `<button type="button" class="swatch-btn${this.avatarConfig.hairColor === c ? " active" : ""}" style="background:${c}" data-hair="${c}" aria-label="Hair color"></button>`
      ).join("");
      const coatHtml = COAT_SWATCHES.map(
        (c) => `<button type="button" class="swatch-btn${this.avatarConfig.coatColor === c ? " active" : ""}" style="background:${c}" data-coat="${c}" aria-label="Lab coat color"></button>`
      ).join("");
      const rareHtml = [
        `<button type="button" class="hat-btn${this.avatarConfig.equippedRareHat === null ? " active" : ""}" data-hat="">Goggles</button>`,
        ...RARE_HATS.map((h) => {
          const unlocked = this.unlockedHats.has(h.id);
          const active = this.avatarConfig.equippedRareHat === h.id;
          return `<button type="button" class="hat-btn${active ? " active" : ""}${unlocked ? "" : " locked"}" data-hat="${h.id}" ${unlocked ? "" : "disabled"} title="${unlocked ? h.name : "Complete District " + h.districtId + " to unlock"}">${unlocked ? h.icon : "\u{1F512}"} ${h.name.split(" ")[0]}</button>`;
        })
      ].join("");
      this.charTrayBody.innerHTML = `
      <div class="tray-group"><span class="tray-label">Explorers</span><div class="tray-row">${presetsHtml}</div></div>
      <div class="tray-group"><span class="tray-label">Skin</span><div class="tray-row">${skinHtml}</div></div>
      <div class="tray-group"><span class="tray-label">Hair</span><div class="tray-row">${hairHtml}</div></div>
      <div class="tray-group"><span class="tray-label">Lab Coat</span><div class="tray-row">${coatHtml}</div></div>
      <div class="tray-group"><span class="tray-label">Rare Hats</span><div class="tray-row">${rareHtml}</div></div>
    `;
      this.charTrayBody.querySelectorAll("[data-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const preset = AVATAR_PRESETS.find((p) => p.presetId === btn.dataset.preset);
          if (!preset) return;
          this.avatarConfig = { ...preset, equippedRareHat: this.avatarConfig.equippedRareHat };
          this.audio.playPop(true);
          this.renderCharacterTray();
          this.eventsBus.emit("avatar-updated", this.avatarConfig);
        });
      });
      this.charTrayBody.querySelectorAll("[data-skin]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.avatarConfig = { ...this.avatarConfig, skinColor: btn.dataset.skin };
          this.audio.playBeakerClink(1.1);
          this.renderCharacterTray();
          this.eventsBus.emit("avatar-updated", this.avatarConfig);
        });
      });
      this.charTrayBody.querySelectorAll("[data-hair]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.avatarConfig = { ...this.avatarConfig, hairColor: btn.dataset.hair };
          this.audio.playBeakerClink(1.15);
          this.renderCharacterTray();
          this.eventsBus.emit("avatar-updated", this.avatarConfig);
        });
      });
      this.charTrayBody.querySelectorAll("[data-coat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.avatarConfig = { ...this.avatarConfig, coatColor: btn.dataset.coat };
          this.audio.playBeakerClink(1.2);
          this.renderCharacterTray();
          this.eventsBus.emit("avatar-updated", this.avatarConfig);
        });
      });
      this.charTrayBody.querySelectorAll("[data-hat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.disabled) return;
          const val = btn.dataset.hat || null;
          this.avatarConfig = { ...this.avatarConfig, equippedRareHat: val };
          this.audio.playStickerChime(false);
          this.renderCharacterTray();
          this.eventsBus.emit("avatar-updated", this.avatarConfig);
        });
      });
    }
    openPassport() {
      const html = DISTRICTS.map((d) => {
        const spaces = getSpacesInDistrict(d.id);
        const count = spaces.filter((s) => this.visitedSet.has(s.id)).length;
        const completed = count === spaces.length;
        const stickers = spaces.map((s) => {
          const isVisited = this.visitedSet.has(s.id);
          return `<button type="button" class="sticker-slot${isVisited ? " stamped" : ""}" data-jump-space="${s.id}" title="${s.id}. ${s.title}">
            <span class="sticker-emoji">${isVisited ? s.stickerEmoji : "\u2022"}</span>
            <span class="sticker-num">${String(s.id).padStart(2, "0")}</span>
          </button>`;
        }).join("");
        return `
        <div class="passport-district" style="--dist-accent:${d.accentColor}">
          <div class="pd-header">
            <span class="pd-name">${d.icon} District ${d.id}: ${d.name}</span>
            <span class="pd-count">${count} / ${spaces.length}</span>
          </div>
          <div class="pd-stickers">${stickers}</div>
          <div class="pd-reward${completed ? " unlocked" : ""}">
            ${completed ? "\u{1F3C6} Unlocked:" : "\u{1F512} District Reward:"} <strong>${d.rewardHatName}</strong>
          </div>
        </div>
      `;
      }).join("");
      this.passportContent.innerHTML = html;
      this.passportContent.querySelectorAll("[data-jump-space]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const spaceId = Number(btn.dataset.jumpSpace);
          this.audio.playBeakerClink(1.1);
          this.passportModal.classList.add("hidden");
          this.eventsBus.emit("space-jump", spaceId);
        });
      });
      this.passportModal.classList.remove("hidden");
    }
  };

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/systems/audio.ts
  var AudioSystem = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "chemistry_world_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      try {
        const res = await this.mgr.load({
          bgm: "assets/audio/chemistry_world_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    setMuted(muted) {
      this.mgr.setMuted(muted);
    }
    toggleMute() {
      const next = this.mgr.toggleMute();
      if (!next) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    getCtxAndBus() {
      if (this.mgr.isMuted()) return null;
      this.mgr.unlock();
      if (!this.mgr.context || !this.mgr.sfxGain) return null;
      return { ctx: this.mgr.context, bus: this.mgr.sfxGain };
    }
    /** Tactile liquid bubbling sound (for beakers, potions, water splashes) */
    playBubble(count = 4) {
      const target = this.getCtxAndBus();
      if (!target) return;
      const { ctx, bus } = target;
      const now = ctx.currentTime;
      for (let i = 0; i < count; i++) {
        const t = now + i * 0.055 + Math.random() * 0.025;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const baseFreq = 260 + Math.random() * 240 + i * 45;
        osc.type = "sine";
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.15, t + 0.075);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.085);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(t + 0.09);
      }
    }
    /** Soft glass beaker clink (for UI clicks, selecting spaces, flame-test lamps) */
    playBeakerClink(pitchMult = 1) {
      const target = this.getCtxAndBus();
      if (!target) return;
      const { ctx, bus } = target;
      const now = ctx.currentTime;
      const freqs = [1180 * pitchMult, 1790 * pitchMult];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(idx === 0 ? 0.14 : 0.07, now);
        gain.gain.exponentialRampToValueAtTime(8e-4, now + (idx === 0 ? 0.19 : 0.12));
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now);
        osc.stop(now + 0.21);
      });
    }
    /** Playful pop when picking up or dropping the avatar */
    playPop(rising = true) {
      const target = this.getCtxAndBus();
      if (!target) return;
      const { ctx, bus } = target;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(rising ? 320 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(rising ? 620 : 280, now + 0.09);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.11);
    }
    /** Cheerful marimba/chime arpeggio when earning a sticker or unlocking a hat */
    playStickerChime(grand = false) {
      const target = this.getCtxAndBus();
      if (!target) return;
      const { ctx, bus } = target;
      const now = ctx.currentTime;
      const notes = grand ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.36);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    /** Soft rain patter when tapping a cloud */
    playRain() {
      const target = this.getCtxAndBus();
      if (!target) return;
      const { ctx, bus } = target;
      const now = ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        const t = now + i * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const f = 900 + Math.random() * 700;
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.65, t + 0.04);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.045);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t);
        osc.stop(t + 0.05);
      }
    }
    /** Playful boat horn */
    playBoatHorn() {
      const target = this.getCtxAndBus();
      if (!target) return;
      const { ctx, bus } = target;
      const now = ctx.currentTime;
      [220, 277.18].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(620, now);
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.03);
        gain.gain.setValueAtTime(0.08, now + 0.22);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.34);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        osc.start(now);
        osc.stop(now + 0.36);
      });
    }
    /** Firework burst pop + shimmer */
    playFirework() {
      const target = this.getCtxAndBus();
      if (!target) return;
      const { ctx, bus } = target;
      const now = ctx.currentTime;
      const whistle = ctx.createOscillator();
      const wGain = ctx.createGain();
      whistle.type = "sine";
      whistle.frequency.setValueAtTime(520, now);
      whistle.frequency.exponentialRampToValueAtTime(1480, now + 0.16);
      wGain.gain.setValueAtTime(0.08, now);
      wGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.17);
      whistle.connect(wGain);
      wGain.connect(bus);
      whistle.start(now);
      whistle.stop(now + 0.18);
      [1320, 1568, 1760, 2093].forEach((f, idx) => {
        const t = now + 0.16 + idx * 0.03;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.09, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.25);
        osc.connect(g);
        g.connect(bus);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
  };

  // src/systems/storage.ts
  var STORAGE_KEY = "chemistry_world_r01_save";
  var DEFAULT_AVATAR = {
    presetId: "maya",
    name: "Maya",
    skinColor: "#F4C29F",
    hairColor: "#5B3A29",
    hairStyle: "bob",
    coatColor: "#FFFFFF",
    shirtColor: "#2EC4B6",
    equippedRareHat: null
  };
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    visitedSpaces: [],
    unlockedHats: [],
    lastDistrictId: 1,
    lastCameraX: 720,
    lastCameraY: 540,
    lastZoom: 0.92,
    avatar: { ...DEFAULT_AVATAR },
    tutorialSeen: false,
    muted: false
  };
  function readLocalFallback() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  function writeLocalFallback(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
    }
  }
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const visited = Array.isArray(raw.visitedSpaces) ? Array.from(new Set(raw.visitedSpaces.filter((n) => Number.isInteger(n) && n >= 1 && n <= 50))) : [];
    const hats = Array.isArray(raw.unlockedHats) ? Array.from(new Set(raw.unlockedHats.filter((s) => typeof s === "string"))) : [];
    const district = Number.isInteger(raw.lastDistrictId) && raw.lastDistrictId >= 1 && raw.lastDistrictId <= 8 ? raw.lastDistrictId : 1;
    const avatarRaw = raw.avatar && typeof raw.avatar === "object" ? raw.avatar : {};
    const avatar = {
      ...DEFAULT_AVATAR,
      ...avatarRaw,
      equippedRareHat: typeof avatarRaw.equippedRareHat === "string" && hats.includes(avatarRaw.equippedRareHat) ? avatarRaw.equippedRareHat : null
    };
    return {
      schemaVersion: 1,
      visitedSpaces: visited,
      unlockedHats: hats,
      lastDistrictId: district,
      lastCameraX: Number.isFinite(raw.lastCameraX) ? raw.lastCameraX : DEFAULT_SAVE.lastCameraX,
      lastCameraY: Number.isFinite(raw.lastCameraY) ? raw.lastCameraY : DEFAULT_SAVE.lastCameraY,
      lastZoom: Number.isFinite(raw.lastZoom) && raw.lastZoom >= 0.5 && raw.lastZoom <= 1.6 ? raw.lastZoom : DEFAULT_SAVE.lastZoom,
      avatar,
      tutorialSeen: Boolean(raw.tutorialSeen),
      muted: Boolean(raw.muted)
    };
  }
  var StorageSystem = class {
    data = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    async init() {
      let loaded = null;
      try {
        loaded = await loadState(STORAGE_KEY, null);
      } catch {
        loaded = null;
      }
      if (!loaded) {
        loaded = readLocalFallback();
      }
      this.data = hydrateSave(loaded);
      return this.data;
    }
    getData() {
      return this.data;
    }
    update(patch) {
      this.data = {
        ...this.data,
        ...patch
      };
    }
    async persist() {
      writeLocalFallback(this.data);
      try {
        await saveState(STORAGE_KEY, this.data);
      } catch {
      }
    }
    startAutoSave(snapshotFn) {
      this.stopAutoSave();
      this.unsubscribeAutoSave = registerAutoSave(
        () => {
          this.update(snapshotFn());
          writeLocalFallback(this.data);
          return { [STORAGE_KEY]: this.data };
        },
        { intervalMs: 1e4 }
      );
    }
    stopAutoSave() {
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const eventsBus = new eventemitter3_default();
    const storage = new StorageSystem();
    const saveData = await storage.init();
    const audio = new AudioSystem();
    audio.setMuted(saveData.muted);
    void audio.preload();
    const ui = new OverlayUI(eventsBus, audio, {
      visitedSpaces: saveData.visitedSpaces,
      unlockedHats: saveData.unlockedHats,
      avatar: saveData.avatar,
      activeDistrict: saveData.lastDistrictId,
      muted: saveData.muted
    });
    const worldScene = new WorldScene();
    const container = document.getElementById("game-container");
    const phaserConfig = {
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#bfe6ff",
      antialias: true,
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          g.canvas?.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
          });
        }
      },
      scene: []
    };
    const game = new import_phaser2.default.Game(phaserConfig);
    game.scene.add("WorldScene", worldScene, true, {
      eventsBus,
      audio,
      avatar: saveData.avatar,
      visitedSpaces: saveData.visitedSpaces,
      initialDistrict: saveData.lastDistrictId,
      initialCameraX: saveData.lastCameraX,
      initialCameraY: saveData.lastCameraY,
      initialZoom: saveData.lastZoom
    });
    let screenState = "title";
    let selectedSpaceId = null;
    const syncWindowGame = () => {
      const isActive = Boolean(worldScene.scene?.isActive?.() && worldScene.cameras?.main);
      const camSnap = isActive ? worldScene.getCameraSnapshot() : { x: saveData.lastCameraX, y: saveData.lastCameraY, zoom: saveData.lastZoom, districtId: saveData.lastDistrictId };
      const playerSnap = isActive ? worldScene.getPlayerSnapshot() : { x: 420, y: 665, dragging: false };
      const cur = storage.getData();
      window.game = {
        state: {
          screen: screenState,
          score: cur.visitedSpaces.length * 100,
          visitedCount: cur.visitedSpaces.length,
          totalSpaces: 50,
          activeDistrict: camSnap.districtId,
          selectedSpaceId,
          iframeOpen: ui.isIframeOpen(),
          player: playerSnap
        },
        sim(seconds) {
          if (worldScene.scene?.isActive?.()) {
            worldScene.stepSim(seconds);
          }
          syncWindowGame();
        },
        pause() {
          game.loop.sleep();
        },
        resume() {
          game.loop.wake();
        },
        jumpToDistrict(districtId) {
          worldScene.jumpToDistrict(districtId);
          ui.setActiveDistrict(districtId);
          syncWindowGame();
        },
        openSpace(spaceId) {
          worldScene.moveAvatarToSpace(spaceId, true);
          syncWindowGame();
        }
      };
    };
    syncWindowGame();
    eventsBus.on("world-ready", () => {
      ui.updateZoomLabel(worldScene.getZoom());
      const startBtn = document.getElementById("btn-start-world");
      if (startBtn) startBtn.disabled = false;
      syncWindowGame();
    });
    eventsBus.on("game-started", () => {
      screenState = "playing";
      ui.showTutorialIfNeeded(storage.getData().tutorialSeen);
      storage.startAutoSave(() => {
        const snap = worldScene.getCameraSnapshot();
        return {
          lastDistrictId: snap.districtId,
          lastCameraX: snap.x,
          lastCameraY: snap.y,
          lastZoom: snap.zoom
        };
      });
      syncWindowGame();
    });
    eventsBus.on("tutorial-dismissed", () => {
      storage.update({ tutorialSeen: true });
      void storage.persist();
    });
    eventsBus.on("district-jump", (districtId) => {
      worldScene.jumpToDistrict(districtId);
      storage.update({ lastDistrictId: districtId });
      void storage.persist();
      syncWindowGame();
    });
    eventsBus.on("district-changed", (districtId) => {
      ui.setActiveDistrict(districtId);
      storage.update({ lastDistrictId: districtId });
      syncWindowGame();
    });
    eventsBus.on("space-jump", (spaceId) => {
      worldScene.moveAvatarToSpace(spaceId, true);
      syncWindowGame();
    });
    eventsBus.on("space-selected", (space) => {
      selectedSpaceId = space.id;
      ui.showSpaceCard(space);
      syncWindowGame();
    });
    eventsBus.on("space-dismissed", () => {
      selectedSpaceId = null;
      ui.hideSpaceCard();
      syncWindowGame();
    });
    eventsBus.on("space-visited", (spaceId) => {
      worldScene.markSpaceVisited(spaceId);
      const cur = storage.getData();
      if (!cur.visitedSpaces.includes(spaceId)) {
        storage.update({ visitedSpaces: [...cur.visitedSpaces, spaceId] });
        void storage.persist();
      }
      syncWindowGame();
    });
    eventsBus.on("hat-unlocked", (hatId) => {
      const cur = storage.getData();
      if (!cur.unlockedHats.includes(hatId)) {
        storage.update({ unlockedHats: [...cur.unlockedHats, hatId] });
        void storage.persist();
      }
    });
    eventsBus.on("avatar-updated", (config) => {
      worldScene.updateAvatarConfig(config);
      storage.update({ avatar: config });
      void storage.persist();
    });
    eventsBus.on("grade-filter-changed", (tier) => {
      worldScene.setGradeFilter(tier);
    });
    eventsBus.on("zoom-step", (delta) => {
      worldScene.setZoom(worldScene.getZoom() + delta);
    });
    eventsBus.on("zoom-changed", (zoom) => {
      ui.updateZoomLabel(zoom);
    });
    eventsBus.on("mute-changed", (muted) => {
      storage.update({ muted });
      void storage.persist();
    });
    eventsBus.on("iframe-opened", () => syncWindowGame());
    eventsBus.on("iframe-closed", () => syncWindowGame());
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVFHZnNYeC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zY2VuZXMvV29ybGRTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9jaGVtaXN0cnlEYXRhLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2J1aWxkaW5nUmVuZGVyZXIudHMiLCAiLi4vc3JjL3N5c3RlbXMvYXZhdGFyUmVuZGVyZXIudHMiLCAiLi4vc3JjL3VpL092ZXJsYXlVSS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvc3RvcmFnZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IFdvcmxkU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Xb3JsZFNjZW5lJztcbmltcG9ydCB7IE92ZXJsYXlVSSB9IGZyb20gJy4vdWkvT3ZlcmxheVVJJztcbmltcG9ydCB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IFN0b3JhZ2VTeXN0ZW0gfSBmcm9tICcuL3N5c3RlbXMvc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7IEF2YXRhckNvbmZpZywgRGlzdHJpY3RJZCwgR3JhZGVUaWVyLCBTcGFjZURlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAobmFtZTogc3RyaW5nKSA9PiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9IH0pXG4gICAgPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7IF9yZW5kZXJPcHRpb25zPzogeyB3cmFwRnJhbWU/OiBib29sZWFuIH0gfVxuICAgIHwgdW5kZWZpbmVkO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7XG4gICAgICAgIF9od1JlcGVhdFBhdGNoZWQ/OiBib29sZWFuO1xuICAgICAgICBydW4/OiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSA9PiB2b2lkO1xuICAgICAgICBmcmFtZT86IHtcbiAgICAgICAgICBzb3VyY2U/OiB7IGdsVGV4dHVyZT86IHsgd3JhcFM/OiBudW1iZXI7IHdyYXBUPzogbnVtYmVyIH0gfTtcbiAgICAgICAgICB1MDogbnVtYmVyO1xuICAgICAgICAgIHYwOiBudW1iZXI7XG4gICAgICAgICAgdTE6IG51bWJlcjtcbiAgICAgICAgICB2MTogbnVtYmVyO1xuICAgICAgICB9O1xuICAgICAgICB1dk1hdHJpeD86IHsgcXVhZDogbnVtYmVyW10gfTtcbiAgICAgIH1cbiAgICB8IHVuZGVmaW5lZDtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgfHwgIXRleHR1cmVyLnJ1bikgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZj8udTAgPT09IDAgJiZcbiAgICAgIGY/LnYwID09PSAxICYmXG4gICAgICBmPy51MSA9PT0gMSAmJlxuICAgICAgZj8udjEgPT09IDA7XG4gICAgaWYgKHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucykge1xuICAgICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICB9XG4gICAgaWYgKGh3UmVwZWF0ICYmIHRoaXMudXZNYXRyaXgpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGJ1bmRsZWQgT0ZMIGZvbnRzIGJlZm9yZSBjcmVhdGluZyBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICBjb25zdCBldmVudHNCdXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIGNvbnN0IHN0b3JhZ2UgPSBuZXcgU3RvcmFnZVN5c3RlbSgpO1xuICBjb25zdCBzYXZlRGF0YSA9IGF3YWl0IHN0b3JhZ2UuaW5pdCgpO1xuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvU3lzdGVtKCk7XG4gIGF1ZGlvLnNldE11dGVkKHNhdmVEYXRhLm11dGVkKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgdWkgPSBuZXcgT3ZlcmxheVVJKGV2ZW50c0J1cywgYXVkaW8sIHtcbiAgICB2aXNpdGVkU3BhY2VzOiBzYXZlRGF0YS52aXNpdGVkU3BhY2VzLFxuICAgIHVubG9ja2VkSGF0czogc2F2ZURhdGEudW5sb2NrZWRIYXRzLFxuICAgIGF2YXRhcjogc2F2ZURhdGEuYXZhdGFyLFxuICAgIGFjdGl2ZURpc3RyaWN0OiBzYXZlRGF0YS5sYXN0RGlzdHJpY3RJZCxcbiAgICBtdXRlZDogc2F2ZURhdGEubXV0ZWQsXG4gIH0pO1xuXG4gIGNvbnN0IHdvcmxkU2NlbmUgPSBuZXcgV29ybGRTY2VuZSgpO1xuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSE7XG5cbiAgY29uc3QgcGhhc2VyQ29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjYmZlNmZmJyxcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiAnMTAwJScsXG4gICAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnKTtcbiAgICAgICAgZy5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW10sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShwaGFzZXJDb25maWcpO1xuICBnYW1lLnNjZW5lLmFkZCgnV29ybGRTY2VuZScsIHdvcmxkU2NlbmUsIHRydWUsIHtcbiAgICBldmVudHNCdXMsXG4gICAgYXVkaW8sXG4gICAgYXZhdGFyOiBzYXZlRGF0YS5hdmF0YXIsXG4gICAgdmlzaXRlZFNwYWNlczogc2F2ZURhdGEudmlzaXRlZFNwYWNlcyxcbiAgICBpbml0aWFsRGlzdHJpY3Q6IHNhdmVEYXRhLmxhc3REaXN0cmljdElkLFxuICAgIGluaXRpYWxDYW1lcmFYOiBzYXZlRGF0YS5sYXN0Q2FtZXJhWCxcbiAgICBpbml0aWFsQ2FtZXJhWTogc2F2ZURhdGEubGFzdENhbWVyYVksXG4gICAgaW5pdGlhbFpvb206IHNhdmVEYXRhLmxhc3Rab29tLFxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgbGV0IHNjcmVlblN0YXRlOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIGxldCBzZWxlY3RlZFNwYWNlSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IHN5bmNXaW5kb3dHYW1lID0gKCk6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGlzQWN0aXZlID0gQm9vbGVhbih3b3JsZFNjZW5lLnNjZW5lPy5pc0FjdGl2ZT8uKCkgJiYgd29ybGRTY2VuZS5jYW1lcmFzPy5tYWluKTtcbiAgICBjb25zdCBjYW1TbmFwID0gaXNBY3RpdmVcbiAgICAgID8gd29ybGRTY2VuZS5nZXRDYW1lcmFTbmFwc2hvdCgpXG4gICAgICA6IHsgeDogc2F2ZURhdGEubGFzdENhbWVyYVgsIHk6IHNhdmVEYXRhLmxhc3RDYW1lcmFZLCB6b29tOiBzYXZlRGF0YS5sYXN0Wm9vbSwgZGlzdHJpY3RJZDogc2F2ZURhdGEubGFzdERpc3RyaWN0SWQgfTtcbiAgICBjb25zdCBwbGF5ZXJTbmFwID0gaXNBY3RpdmVcbiAgICAgID8gd29ybGRTY2VuZS5nZXRQbGF5ZXJTbmFwc2hvdCgpXG4gICAgICA6IHsgeDogNDIwLCB5OiA2NjUsIGRyYWdnaW5nOiBmYWxzZSB9O1xuICAgIGNvbnN0IGN1ciA9IHN0b3JhZ2UuZ2V0RGF0YSgpO1xuXG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHNjcmVlblN0YXRlLFxuICAgICAgICBzY29yZTogY3VyLnZpc2l0ZWRTcGFjZXMubGVuZ3RoICogMTAwLFxuICAgICAgICB2aXNpdGVkQ291bnQ6IGN1ci52aXNpdGVkU3BhY2VzLmxlbmd0aCxcbiAgICAgICAgdG90YWxTcGFjZXM6IDUwLFxuICAgICAgICBhY3RpdmVEaXN0cmljdDogY2FtU25hcC5kaXN0cmljdElkLFxuICAgICAgICBzZWxlY3RlZFNwYWNlSWQsXG4gICAgICAgIGlmcmFtZU9wZW46IHVpLmlzSWZyYW1lT3BlbigpLFxuICAgICAgICBwbGF5ZXI6IHBsYXllclNuYXAsXG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBpZiAod29ybGRTY2VuZS5zY2VuZT8uaXNBY3RpdmU/LigpKSB7XG4gICAgICAgICAgd29ybGRTY2VuZS5zdGVwU2ltKHNlY29uZHMpO1xuICAgICAgICB9XG4gICAgICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIGdhbWUubG9vcC5zbGVlcCgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgZ2FtZS5sb29wLndha2UoKTtcbiAgICAgIH0sXG4gICAgICBqdW1wVG9EaXN0cmljdChkaXN0cmljdElkOiBEaXN0cmljdElkKSB7XG4gICAgICAgIHdvcmxkU2NlbmUuanVtcFRvRGlzdHJpY3QoZGlzdHJpY3RJZCk7XG4gICAgICAgIHVpLnNldEFjdGl2ZURpc3RyaWN0KGRpc3RyaWN0SWQpO1xuICAgICAgICBzeW5jV2luZG93R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIG9wZW5TcGFjZShzcGFjZUlkOiBudW1iZXIpIHtcbiAgICAgICAgd29ybGRTY2VuZS5tb3ZlQXZhdGFyVG9TcGFjZShzcGFjZUlkLCB0cnVlKTtcbiAgICAgICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfTtcblxuICBzeW5jV2luZG93R2FtZSgpO1xuXG4gIC8vIFdpcmUgRXZlbnQgQnVzIGJldHdlZW4gV29ybGRTY2VuZSwgT3ZlcmxheVVJLCBhbmQgU3RvcmFnZVN5c3RlbVxuICBldmVudHNCdXMub24oJ3dvcmxkLXJlYWR5JywgKCkgPT4ge1xuICAgIHVpLnVwZGF0ZVpvb21MYWJlbCh3b3JsZFNjZW5lLmdldFpvb20oKSk7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXdvcmxkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChzdGFydEJ0bikgc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICBzeW5jV2luZG93R2FtZSgpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ2dhbWUtc3RhcnRlZCcsICgpID0+IHtcbiAgICBzY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICB1aS5zaG93VHV0b3JpYWxJZk5lZWRlZChzdG9yYWdlLmdldERhdGEoKS50dXRvcmlhbFNlZW4pO1xuICAgIHN0b3JhZ2Uuc3RhcnRBdXRvU2F2ZSgoKSA9PiB7XG4gICAgICBjb25zdCBzbmFwID0gd29ybGRTY2VuZS5nZXRDYW1lcmFTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgbGFzdERpc3RyaWN0SWQ6IHNuYXAuZGlzdHJpY3RJZCxcbiAgICAgICAgbGFzdENhbWVyYVg6IHNuYXAueCxcbiAgICAgICAgbGFzdENhbWVyYVk6IHNuYXAueSxcbiAgICAgICAgbGFzdFpvb206IHNuYXAuem9vbSxcbiAgICAgIH07XG4gICAgfSk7XG4gICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgfSk7XG5cbiAgZXZlbnRzQnVzLm9uKCd0dXRvcmlhbC1kaXNtaXNzZWQnLCAoKSA9PiB7XG4gICAgc3RvcmFnZS51cGRhdGUoeyB0dXRvcmlhbFNlZW46IHRydWUgfSk7XG4gICAgdm9pZCBzdG9yYWdlLnBlcnNpc3QoKTtcbiAgfSk7XG5cbiAgZXZlbnRzQnVzLm9uKCdkaXN0cmljdC1qdW1wJywgKGRpc3RyaWN0SWQ6IERpc3RyaWN0SWQpID0+IHtcbiAgICB3b3JsZFNjZW5lLmp1bXBUb0Rpc3RyaWN0KGRpc3RyaWN0SWQpO1xuICAgIHN0b3JhZ2UudXBkYXRlKHsgbGFzdERpc3RyaWN0SWQ6IGRpc3RyaWN0SWQgfSk7XG4gICAgdm9pZCBzdG9yYWdlLnBlcnNpc3QoKTtcbiAgICBzeW5jV2luZG93R2FtZSgpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ2Rpc3RyaWN0LWNoYW5nZWQnLCAoZGlzdHJpY3RJZDogRGlzdHJpY3RJZCkgPT4ge1xuICAgIHVpLnNldEFjdGl2ZURpc3RyaWN0KGRpc3RyaWN0SWQpO1xuICAgIHN0b3JhZ2UudXBkYXRlKHsgbGFzdERpc3RyaWN0SWQ6IGRpc3RyaWN0SWQgfSk7XG4gICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgfSk7XG5cbiAgZXZlbnRzQnVzLm9uKCdzcGFjZS1qdW1wJywgKHNwYWNlSWQ6IG51bWJlcikgPT4ge1xuICAgIHdvcmxkU2NlbmUubW92ZUF2YXRhclRvU3BhY2Uoc3BhY2VJZCwgdHJ1ZSk7XG4gICAgc3luY1dpbmRvd0dhbWUoKTtcbiAgfSk7XG5cbiAgZXZlbnRzQnVzLm9uKCdzcGFjZS1zZWxlY3RlZCcsIChzcGFjZTogU3BhY2VEZWYpID0+IHtcbiAgICBzZWxlY3RlZFNwYWNlSWQgPSBzcGFjZS5pZDtcbiAgICB1aS5zaG93U3BhY2VDYXJkKHNwYWNlKTtcbiAgICBzeW5jV2luZG93R2FtZSgpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ3NwYWNlLWRpc21pc3NlZCcsICgpID0+IHtcbiAgICBzZWxlY3RlZFNwYWNlSWQgPSBudWxsO1xuICAgIHVpLmhpZGVTcGFjZUNhcmQoKTtcbiAgICBzeW5jV2luZG93R2FtZSgpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ3NwYWNlLXZpc2l0ZWQnLCAoc3BhY2VJZDogbnVtYmVyKSA9PiB7XG4gICAgd29ybGRTY2VuZS5tYXJrU3BhY2VWaXNpdGVkKHNwYWNlSWQpO1xuICAgIGNvbnN0IGN1ciA9IHN0b3JhZ2UuZ2V0RGF0YSgpO1xuICAgIGlmICghY3VyLnZpc2l0ZWRTcGFjZXMuaW5jbHVkZXMoc3BhY2VJZCkpIHtcbiAgICAgIHN0b3JhZ2UudXBkYXRlKHsgdmlzaXRlZFNwYWNlczogWy4uLmN1ci52aXNpdGVkU3BhY2VzLCBzcGFjZUlkXSB9KTtcbiAgICAgIHZvaWQgc3RvcmFnZS5wZXJzaXN0KCk7XG4gICAgfVxuICAgIHN5bmNXaW5kb3dHYW1lKCk7XG4gIH0pO1xuXG4gIGV2ZW50c0J1cy5vbignaGF0LXVubG9ja2VkJywgKGhhdElkOiBzdHJpbmcpID0+IHtcbiAgICBjb25zdCBjdXIgPSBzdG9yYWdlLmdldERhdGEoKTtcbiAgICBpZiAoIWN1ci51bmxvY2tlZEhhdHMuaW5jbHVkZXMoaGF0SWQpKSB7XG4gICAgICBzdG9yYWdlLnVwZGF0ZSh7IHVubG9ja2VkSGF0czogWy4uLmN1ci51bmxvY2tlZEhhdHMsIGhhdElkXSB9KTtcbiAgICAgIHZvaWQgc3RvcmFnZS5wZXJzaXN0KCk7XG4gICAgfVxuICB9KTtcblxuICBldmVudHNCdXMub24oJ2F2YXRhci11cGRhdGVkJywgKGNvbmZpZzogQXZhdGFyQ29uZmlnKSA9PiB7XG4gICAgd29ybGRTY2VuZS51cGRhdGVBdmF0YXJDb25maWcoY29uZmlnKTtcbiAgICBzdG9yYWdlLnVwZGF0ZSh7IGF2YXRhcjogY29uZmlnIH0pO1xuICAgIHZvaWQgc3RvcmFnZS5wZXJzaXN0KCk7XG4gIH0pO1xuXG4gIGV2ZW50c0J1cy5vbignZ3JhZGUtZmlsdGVyLWNoYW5nZWQnLCAodGllcjogR3JhZGVUaWVyIHwgJ2FsbCcpID0+IHtcbiAgICB3b3JsZFNjZW5lLnNldEdyYWRlRmlsdGVyKHRpZXIpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ3pvb20tc3RlcCcsIChkZWx0YTogbnVtYmVyKSA9PiB7XG4gICAgd29ybGRTY2VuZS5zZXRab29tKHdvcmxkU2NlbmUuZ2V0Wm9vbSgpICsgZGVsdGEpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ3pvb20tY2hhbmdlZCcsICh6b29tOiBudW1iZXIpID0+IHtcbiAgICB1aS51cGRhdGVab29tTGFiZWwoem9vbSk7XG4gIH0pO1xuXG4gIGV2ZW50c0J1cy5vbignbXV0ZS1jaGFuZ2VkJywgKG11dGVkOiBib29sZWFuKSA9PiB7XG4gICAgc3RvcmFnZS51cGRhdGUoeyBtdXRlZCB9KTtcbiAgICB2b2lkIHN0b3JhZ2UucGVyc2lzdCgpO1xuICB9KTtcblxuICBldmVudHNCdXMub24oJ2lmcmFtZS1vcGVuZWQnLCAoKSA9PiBzeW5jV2luZG93R2FtZSgpKTtcbiAgZXZlbnRzQnVzLm9uKCdpZnJhbWUtY2xvc2VkJywgKCkgPT4gc3luY1dpbmRvd0dhbWUoKSk7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIERJU1RSSUNUUyxcbiAgU1BBQ0VTLFxuICBXT1JMRF9IRUlHSFQsXG4gIFdPUkxEX1dJRFRILFxuICBnZXREaXN0cmljdEF0WCxcbiAgZ2V0RGlzdHJpY3RCeUlkLFxuICBnZXRTcGFjZUJ5SWQsXG59IGZyb20gJy4uL2RhdGEvY2hlbWlzdHJ5RGF0YSc7XG5pbXBvcnQgdHlwZSB7IEF2YXRhckNvbmZpZywgRGlzdHJpY3RJZCwgR3JhZGVUaWVyLCBTcGFjZURlZiB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGVuc3VyZUJ1aWxkaW5nVGV4dHVyZSB9IGZyb20gJy4uL3N5c3RlbXMvYnVpbGRpbmdSZW5kZXJlcic7XG5pbXBvcnQgeyByZW5kZXJBdmF0YXJUZXh0dXJlIH0gZnJvbSAnLi4vc3lzdGVtcy9hdmF0YXJSZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7IEF1ZGlvU3lzdGVtIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5cbmludGVyZmFjZSBCdWlsZGluZ05vZGUge1xuICBzcGFjZTogU3BhY2VEZWY7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGRyb3BSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2aXNpdGVkQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGFuaW1UaW1lcjogbnVtYmVyO1xuICBiYXNlWTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQYXJ0aWNsZSB7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmNvbnN0IEZMQU1FX1RFU1RTID0gW1xuICB7IGxhYmVsOiAnTGlcdTIwN0EgQ3JpbXNvbicsIGNvbG9yOiAweGY0M2Y1ZSB9LFxuICB7IGxhYmVsOiAnTmFcdTIwN0EgR29sZCcsIGNvbG9yOiAweGZhY2MxNSB9LFxuICB7IGxhYmVsOiAnQ3VcdTAwQjJcdTIwN0EgRW1lcmFsZCcsIGNvbG9yOiAweDEwYjk4MSB9LFxuICB7IGxhYmVsOiAnS1x1MjA3QSBWaW9sZXQnLCBjb2xvcjogMHhhODU1ZjcgfSxcbiAgeyBsYWJlbDogJ0JhXHUwMEIyXHUyMDdBIExpbWUnLCBjb2xvcjogMHg4NGNjMTYgfSxcbiAgeyBsYWJlbDogJ1NyXHUwMEIyXHUyMDdBIFNjYXJsZXQnLCBjb2xvcjogMHhlZjQ0NDQgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBXb3JsZFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGV2ZW50c0J1cyE6IEV2ZW50RW1pdHRlcjtcbiAgcHVibGljIGF1ZGlvITogQXVkaW9TeXN0ZW07XG5cbiAgcHJpdmF0ZSBkYXlTa3khOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBuaWdodFNreSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGJ1aWxkaW5nczogTWFwPG51bWJlciwgQnVpbGRpbmdOb2RlPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBhdmF0YXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGF2YXRhclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhdmF0YXJDb25maWchOiBBdmF0YXJDb25maWc7XG4gIHByaXZhdGUgYXZhdGFyUG9zZTogJ2lkbGUnIHwgJ2RyYWcnIHwgJ2V4Y2l0ZWQnID0gJ2lkbGUnO1xuICBwcml2YXRlIGF2YXRhckFjY2Vzc29yeTogU3BhY2VEZWZbJ2FjY2Vzc29yeSddIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYXZhdGFyRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBob3ZlcmVkU3BhY2VJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRTcGFjZUlkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB2aXNpdGVkU2V0OiBTZXQ8bnVtYmVyPiA9IG5ldyBTZXQoKTtcbiAgcHJpdmF0ZSBhY3RpdmVHcmFkZUZpbHRlcjogR3JhZGVUaWVyIHwgJ2FsbCcgPSAnYWxsJztcbiAgcHJpdmF0ZSBhY3RpdmVEaXN0cmljdElkOiBEaXN0cmljdElkID0gMTtcblxuICAvLyBDYW1lcmEgcGFuL2RyYWcgc3RhdGVcbiAgcHJpdmF0ZSBpc1Bhbm5pbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYW5TdGFydFggPSAwO1xuICBwcml2YXRlIHBhblN0YXJ0WSA9IDA7XG4gIHByaXZhdGUgY2FtU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFkgPSAwO1xuICBwcml2YXRlIHRhcmdldFpvb20gPSAwLjkyO1xuICBwcml2YXRlIHBhcnRpY2xlczogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgY2xvdWRzOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyW10gPSBbXTtcbiAgcHJpdmF0ZSBib2F0czogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcltdID0gW107XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc2ltQWNjdW11bGF0b3IgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnV29ybGRTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE6IHtcbiAgICBldmVudHNCdXM6IEV2ZW50RW1pdHRlcjtcbiAgICBhdWRpbzogQXVkaW9TeXN0ZW07XG4gICAgYXZhdGFyOiBBdmF0YXJDb25maWc7XG4gICAgdmlzaXRlZFNwYWNlczogbnVtYmVyW107XG4gICAgaW5pdGlhbERpc3RyaWN0OiBEaXN0cmljdElkO1xuICAgIGluaXRpYWxDYW1lcmFYOiBudW1iZXI7XG4gICAgaW5pdGlhbENhbWVyYVk6IG51bWJlcjtcbiAgICBpbml0aWFsWm9vbTogbnVtYmVyO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5ldmVudHNCdXMgPSBkYXRhLmV2ZW50c0J1cztcbiAgICB0aGlzLmF1ZGlvID0gZGF0YS5hdWRpbztcbiAgICB0aGlzLmF2YXRhckNvbmZpZyA9IHsgLi4uZGF0YS5hdmF0YXIgfTtcbiAgICB0aGlzLnZpc2l0ZWRTZXQgPSBuZXcgU2V0KGRhdGEudmlzaXRlZFNwYWNlcyk7XG4gICAgdGhpcy5hY3RpdmVEaXN0cmljdElkID0gZGF0YS5pbml0aWFsRGlzdHJpY3QgfHwgMTtcbiAgICB0aGlzLnRhcmdldFpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChkYXRhLmluaXRpYWxab29tIHx8IDAuOTIsIDAuNTUsIDEuMzUpO1xuICAgIHRoaXMuYnVpbGRpbmdzLmNsZWFyKCk7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmNsb3VkcyA9IFtdO1xuICAgIHRoaXMuYm9hdHMgPSBbXTtcbiAgICB0aGlzLmF2YXRhckRyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5ob3ZlcmVkU3BhY2VJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFNwYWNlSWQgPSBudWxsO1xuICAgIHRoaXMuaXNQYW5uaW5nID0gZmFsc2U7XG4gICAgdGhpcy5wYW5TdGFydFggPSAwO1xuICAgIHRoaXMucGFuU3RhcnRZID0gMDtcbiAgICB0aGlzLmNhbVN0YXJ0WCA9IDA7XG4gICAgdGhpcy5jYW1TdGFydFkgPSAwO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2t5X2RheScsICdhc3NldHMvYmFja2dyb3VuZHMvc2t5X2RheV9wYW5vcmFtYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NreV9uaWdodCcsICdhc3NldHMvYmFja2dyb3VuZHMvc2t5X25pZ2h0X3Bhbm9yYW1hLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNhbS5zZXRCb3VuZHMoMCwgMCwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG4gICAgY2FtLnNldEJhY2tncm91bmRDb2xvcignI2JmZTZmZicpO1xuICAgIGNhbS5zZXRab29tKHRoaXMudGFyZ2V0Wm9vbSk7XG5cbiAgICAvLyAxLiBQYXJhbGxheCBTa3kgUGFub3JhbWFzIChEYXkgKyBUd2lsaWdodC9OaWdodCBzbW9vdGhseSBjcm9zc2ZhZGVkIG5lYXIgRGlzdHJpY3QgOClcbiAgICB0aGlzLmRheVNreSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoICogMi4yLCA2MjAsICdza3lfZGF5JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMCwgMC4xMilcbiAgICAgIC5zZXREZXB0aCgtMzApO1xuXG4gICAgdGhpcy5uaWdodFNreSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoICogMi4yLCA2MjAsICdza3lfbmlnaHQnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwLCAwLjEyKVxuICAgICAgLnNldERlcHRoKC0yOSlcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIC8vIDIuIFJlbmRlciA4IERpc3RyaWN0IFRlcnJhaW5zLCBSb2FkcywgQnJpZGdlcywgV2F0ZXJmcm9udHMgJiBXZWxjb21lIEFyY2h3YXlzXG4gICAgdGhpcy5idWlsZElzbGFuZFRlcnJhaW4oKTtcblxuICAgIC8vIDMuIENsaWNrYWJsZSBFbnZpcm9ubWVudGFsIFRveXMgKENsb3VkcywgRmxhbWUtVGVzdCBTdHJlZXRsYW1wcywgQnViYmxpbmcgQmVha2VycywgQm9hdHMsIEZpcmV3b3JrcylcbiAgICB0aGlzLmJ1aWxkRW52aXJvbm1lbnRhbFRveXMoKTtcblxuICAgIC8vIDQuIFJlbmRlciBhbGwgNTAgUGxheWFibGUgQnVpbGRpbmcgU3BhY2VzXG4gICAgdGhpcy5idWlsZEFsbFNwYWNlcygpO1xuXG4gICAgLy8gNS4gQ3VzdG9taXphYmxlIERyYWdnYWJsZSBFeHBsb3JlciBBdmF0YXJcbiAgICB0aGlzLmJ1aWxkQXZhdGFyKCk7XG5cbiAgICAvLyA2LiBDYW1lcmEgUGFuLCBXaGVlbCBab29tICYgUG9pbnRlciBJbnRlcmFjdGlvbnNcbiAgICB0aGlzLnNldHVwQ2FtZXJhQW5kSW5wdXQoKTtcblxuICAgIC8vIDcuIFJlc3BvbnNpdmUgUmVzaXplIEhhbmRsZXJcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLnNjYWxlLmdhbWVTaXplKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9zaXRpb24gY2FtZXJhIGF0IGluaXRpYWwgZGlzdHJpY3RcbiAgICBjb25zdCBzdGFydERpc3QgPSBnZXREaXN0cmljdEJ5SWQodGhpcy5hY3RpdmVEaXN0cmljdElkKTtcbiAgICBjb25zdCBzdGFydFggPSBzdGFydERpc3Quc3RhcnRYICsgNDIwO1xuICAgIHRoaXMuYXZhdGFyQ29udGFpbmVyLnNldFBvc2l0aW9uKHN0YXJ0WCwgNjY1KTtcbiAgICBjYW0uY2VudGVyT24oc3RhcnRYLCA2MDApO1xuXG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnd29ybGQtcmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRJc2xhbmRUZXJyYWluKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKC0yMCk7XG5cbiAgICBESVNUUklDVFMuZm9yRWFjaCgoZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB3ID0gZC5lbmRYIC0gZC5zdGFydFg7XG5cbiAgICAgIC8vIFNvZnQgcm9sbGluZyBoaWxscyBiZWhpbmQgYnVpbGRpbmdzXG4gICAgICBnLmZpbGxTdHlsZShkLmhpbGxDb2xvciwgMC44NSk7XG4gICAgICBmb3IgKGxldCBoeCA9IGQuc3RhcnRYOyBoeCA8IGQuZW5kWDsgaHggKz0gMjYwKSB7XG4gICAgICAgIGcuZmlsbEVsbGlwc2UoaHggKyAxMzAsIDQ2OCwgMzIwLCAxNDUpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWluIGlzbGFuZCBncm91bmQgbGFuZG1hc3NcbiAgICAgIGcuZmlsbFN0eWxlKGQuZ3JvdW5kQ29sb3IsIDEpO1xuICAgICAgZy5maWxsUmVjdChkLnN0YXJ0WCwgNDU1LCB3LCA0NjUpO1xuXG4gICAgICAvLyBTdWJ0bGUgZGVjb3JhdGl2ZSBUb2NhLXN0eWxlIGhvcml6b250YWwgbGF3bi90ZXJyYWNlIGJhbmRcbiAgICAgIGcuZmlsbFN0eWxlKGQuZ3JvdW5kU3RyaXBlQ29sb3IsIDAuNjUpO1xuICAgICAgZy5maWxsUmVjdChkLnN0YXJ0WCwgNDU1LCB3LCA0OCk7XG4gICAgICBnLmZpbGxSZWN0KGQuc3RhcnRYLCA2NTAsIHcsIDQ0KTtcblxuICAgICAgLy8gVG9wIGdyYXNzeS9zdG9uZSBlZGdlIG91dGxpbmVcbiAgICAgIGcubGluZVN0eWxlKDUsIDB4MmIyMzM2LCAwLjg1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhkLnN0YXJ0WCwgNDU1KTtcbiAgICAgIGcubGluZVRvKGQuZW5kWCwgNDU1KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBNYWluIG1lYW5kZXJpbmcgY29iYmxlc3RvbmUgLyBib3VsZXZhcmQgcm9hZCBjb25uZWN0aW5nIGFsbCBidWlsZGluZ3NcbiAgICAgIGcuZmlsbFN0eWxlKGQucm9hZENvbG9yLCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGQuc3RhcnRYLCA2MjIsIHcsIDc0LCAxNCk7XG4gICAgICBnLmxpbmVTdHlsZSg0LCAweDJiMjMzNiwgMC40NSk7XG4gICAgICBnLnN0cm9rZVJlY3QoZC5zdGFydFgsIDYyMiwgdywgNzQpO1xuXG4gICAgICAvLyBEYXNoZWQgY2hlZXJmdWwgY2VudGVyIHJvYWQgbWFya2luZ3NcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjU1KTtcbiAgICAgIGZvciAobGV0IHJ4ID0gZC5zdGFydFggKyAyNDsgcnggPCBkLmVuZFggLSAzMDsgcnggKz0gNjQpIHtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QocngsIDY1NSwgMzIsIDgsIDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBXYXRlcmZyb250IGNsaWZmICYgc2hpbW1lcmluZyBjaGVtaXN0cnkgYmF5IGF0IGJvdHRvbVxuICAgICAgZy5maWxsU3R5bGUoMHg5YzdiNWIsIDEpO1xuICAgICAgZy5maWxsUmVjdChkLnN0YXJ0WCwgOTA1LCB3LCAyNik7XG4gICAgICBnLmxpbmVTdHlsZSg0LCAweDJiMjMzNiwgMC44NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oZC5zdGFydFgsIDkwNSk7XG4gICAgICBnLmxpbmVUbyhkLmVuZFgsIDkwNSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgZy5maWxsU3R5bGUoZC53YXRlckNvbG9yLCAxKTtcbiAgICAgIGcuZmlsbFJlY3QoZC5zdGFydFgsIDkzMSwgdywgV09STERfSEVJR0hUIC0gOTMxKTtcblxuICAgICAgLy8gQW5pbWF0ZWQtbG9vayB3YXZlIGhpZ2hsaWdodHNcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjI1KTtcbiAgICAgIGZvciAobGV0IHd4ID0gZC5zdGFydFggKyAzMDsgd3ggPCBkLmVuZFggLSA0MDsgd3ggKz0gMTQwKSB7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHd4LCA5NjIgKyAod3ggJSAyOCksIDY0LCA5LCA1KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3Qod3ggKyA0NSwgMTAyMCArICh3eCAlIDIwKSwgNDgsIDgsIDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBEaXN0cmljdCBXZWxjb21lIFNpZ25wb3N0IGF0IGVudHJhbmNlXG4gICAgICBpZiAoaWR4ID49IDApIHtcbiAgICAgICAgY29uc3Qgc2lnblggPSBkLnN0YXJ0WCArIDc4O1xuICAgICAgICBjb25zdCBzaWduWSA9IDQ0MjtcbiAgICAgICAgY29uc3QgYmFubmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHNpZ25YLCBzaWduWSkuc2V0RGVwdGgoLTUpO1xuICAgICAgICBjb25zdCBwb3N0ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgcG9zdC5maWxsU3R5bGUoMHg4ZDViMzQsIDEpO1xuICAgICAgICBwb3N0LmxpbmVTdHlsZSg0LCAweDJiMjMzNiwgMSk7XG4gICAgICAgIHBvc3QuZmlsbFJvdW5kZWRSZWN0KC02LCAtMjQsIDEyLCA0OCwgNCk7XG4gICAgICAgIHBvc3Quc3Ryb2tlUm91bmRlZFJlY3QoLTYsIC0yNCwgMTIsIDQ4LCA0KTtcblxuICAgICAgICBjb25zdCBwbGF0ZVcgPSAyNDg7XG4gICAgICAgIGNvbnN0IHBsYXRlSCA9IDQ0O1xuICAgICAgICBjb25zdCBjb2xvck51bSA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkhleFN0cmluZ1RvQ29sb3IoZC5hY2NlbnRDb2xvcikuY29sb3I7XG4gICAgICAgIHBvc3QuZmlsbFN0eWxlKGNvbG9yTnVtLCAxKTtcbiAgICAgICAgcG9zdC5maWxsUm91bmRlZFJlY3QoLTEyLCAtNjIsIHBsYXRlVywgcGxhdGVILCAxNik7XG4gICAgICAgIHBvc3Quc3Ryb2tlUm91bmRlZFJlY3QoLTEyLCAtNjIsIHBsYXRlVywgcGxhdGVILCAxNik7XG5cbiAgICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDExMiwgLTQwLCBgJHtkLmljb259ICBEJHtkLmlkfTogJHtkLnNob3J0TmFtZX1gLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGFPbmVcIiwgXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzJCMjMzNicsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgICAgYmFubmVyLmFkZChbcG9zdCwgbGFiZWxdKTtcbiAgICAgIH1cblxuICAgICAgLy8gQnJpZGdlIGNvbm5lY3RvciBiZXR3ZWVuIGRpc3RyaWN0c1xuICAgICAgaWYgKGlkeCA+IDApIHtcbiAgICAgICAgY29uc3QgYnggPSBkLnN0YXJ0WDtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhkOTc3MDYsIDEpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChieCAtIDM2LCA2MTYsIDcyLCA4NiwgMTApO1xuICAgICAgICBnLmxpbmVTdHlsZSg0LCAweDJiMjMzNiwgMC45KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChieCAtIDM2LCA2MTYsIDcyLCA4NiwgMTApO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEVudmlyb25tZW50YWxUb3lzKCk6IHZvaWQge1xuICAgIC8vIDEuIERyaWZ0aW5nIEludGVyYWN0aXZlIENsb3VkcyAoVGFwIHRvIHNxdWlzaCAmIHJhaW4hKVxuICAgIGZvciAobGV0IGN4ID0gMjQwOyBjeCA8IFdPUkxEX1dJRFRIOyBjeCArPSA2MjApIHtcbiAgICAgIGNvbnN0IGN5ID0gMTQ1ICsgKChjeCAqIDE3KSAlIDEzMCk7XG4gICAgICBjb25zdCBjbG91ZCA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpLnNldERlcHRoKC04KTtcbiAgICAgIGNvbnN0IGNnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgICBjZy5saW5lU3R5bGUoNCwgMHgyYjIzMzYsIDAuNTUpO1xuICAgICAgY2cuZmlsbENpcmNsZSgtMzIsIDgsIDI0KTtcbiAgICAgIGNnLmZpbGxDaXJjbGUoMCwgLTQsIDMyKTtcbiAgICAgIGNnLmZpbGxDaXJjbGUoMzQsIDgsIDI0KTtcbiAgICAgIGNnLmZpbGxSb3VuZGVkUmVjdCgtNDQsIDYsIDg4LCAyNiwgMTMpO1xuICAgICAgLy8gQ3V0ZSBzbGVlcHkgZXllc1xuICAgICAgY2cuZmlsbFN0eWxlKDB4MmIyMzM2LCAwLjgpO1xuICAgICAgY2cuZmlsbENpcmNsZSgtMTAsIDYsIDMpO1xuICAgICAgY2cuZmlsbENpcmNsZSgxMCwgNiwgMyk7XG4gICAgICBjbG91ZC5hZGQoY2cpO1xuICAgICAgY2xvdWQuc2V0U2l6ZSgxMjAsIDc0KTtcbiAgICAgIGNsb3VkLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNsb3VkLm9uKCdwb2ludGVyZG93bicsIChfcDogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9seDogbnVtYmVyLCBfbHk6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVJhaW4oKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjbG91ZCxcbiAgICAgICAgICBzY2FsZVg6IDEuMTgsXG4gICAgICAgICAgc2NhbGVZOiAwLjgyLFxuICAgICAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShcbiAgICAgICAgICAgIGNsb3VkLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0zNiwgMzYpLFxuICAgICAgICAgICAgY2xvdWQueSArIDIyLFxuICAgICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigtMTQsIDE0KSxcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMTEwLCAxODApLFxuICAgICAgICAgICAgMHgzOGJkZjgsXG4gICAgICAgICAgICA1LFxuICAgICAgICAgICAgMC43NVxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5jbG91ZHMucHVzaChjbG91ZCk7XG4gICAgfVxuXG4gICAgLy8gMi4gUGVyLURpc3RyaWN0IENsaWNrYWJsZSBGbGFtZS1UZXN0IFN0cmVldGxhbXBzLCBCdWJibGluZyBCZWFrZXJzICYgQm9hdHNcbiAgICBESVNUUklDVFMuZm9yRWFjaCgoZCkgPT4ge1xuICAgICAgLy8gRmxhbWUtVGVzdCBTdHJlZXRsYW1wIChjbGVhcmx5IHBsYWNlZCBiZXNpZGUgdGhlIHJvYWQgZW50cmFuY2UpXG4gICAgICBjb25zdCBsYW1wWCA9IGQuc3RhcnRYICsgNzY7XG4gICAgICBjb25zdCBsYW1wWSA9IDY5NjtcbiAgICAgIGxldCBmbGFtZUlkeCA9IChkLmlkIC0gMSkgJSBGTEFNRV9URVNUUy5sZW5ndGg7XG4gICAgICBjb25zdCBsYW1wID0gdGhpcy5hZGQuY29udGFpbmVyKGxhbXBYLCBsYW1wWSkuc2V0RGVwdGgoMTIpO1xuICAgICAgY29uc3QgbGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgbGcuZmlsbFN0eWxlKDB4MzM0MTU1LCAxKTtcbiAgICAgIGxnLmxpbmVTdHlsZSgzLjUsIDB4MmIyMzM2LCAxKTtcbiAgICAgIGxnLmZpbGxSb3VuZGVkUmVjdCgtNSwgLTY0LCAxMCwgNjYsIDQpO1xuICAgICAgbGcuc3Ryb2tlUm91bmRlZFJlY3QoLTUsIC02NCwgMTAsIDY2LCA0KTtcbiAgICAgIGxnLmZpbGxSb3VuZGVkUmVjdCgtMTQsIC00LCAyOCwgMTAsIDUpO1xuICAgICAgbGcuc3Ryb2tlUm91bmRlZFJlY3QoLTE0LCAtNCwgMjgsIDEwLCA1KTtcbiAgICAgIGNvbnN0IGJ1bGIgPSB0aGlzLmFkZC5jaXJjbGUoMCwgLTcyLCAxNCwgRkxBTUVfVEVTVFNbZmxhbWVJZHhdLmNvbG9yLCAxKS5zZXRTdHJva2VTdHlsZSgzLjUsIDB4MmIyMzM2KTtcbiAgICAgIGNvbnN0IGdsb3cgPSB0aGlzLmFkZC5jaXJjbGUoMCwgLTcyLCAyNCwgRkxBTUVfVEVTVFNbZmxhbWVJZHhdLmNvbG9yLCAwLjI4KTtcbiAgICAgIGxhbXAuYWRkKFtsZywgZ2xvdywgYnVsYl0pO1xuICAgICAgbGFtcC5zZXRTaXplKDQ4LCA5Nik7XG4gICAgICBsYW1wLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGxhbXAub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX2x4OiBudW1iZXIsIF9seTogbnVtYmVyLCBldjogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgICBldi5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgZmxhbWVJZHggPSAoZmxhbWVJZHggKyAxKSAlIEZMQU1FX1RFU1RTLmxlbmd0aDtcbiAgICAgICAgY29uc3QgZnQgPSBGTEFNRV9URVNUU1tmbGFtZUlkeF07XG4gICAgICAgIGJ1bGIuc2V0RmlsbFN0eWxlKGZ0LmNvbG9yLCAxKTtcbiAgICAgICAgZ2xvdy5zZXRGaWxsU3R5bGUoZnQuY29sb3IsIDAuMzUpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygwLjkgKyBmbGFtZUlkeCAqIDAuMTIpO1xuICAgICAgICB0aGlzLnNob3dGbG9hdGluZ1RvYXN0KGxhbXAueCwgbGFtcC55IC0gOTYsIGZ0LmxhYmVsLCAnI0ZGRkZGRicsICcjMkIyMzM2Jyk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGJ1bGIsIHNjYWxlOiAxLjMyLCBkdXJhdGlvbjogMTEwLCB5b3lvOiB0cnVlIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIC8vIEdpYW50IENsaWNrYWJsZSBCdWJibGluZyBCZWFrZXIgVG95IChhdCB0aGUgZmFyIGVuZCBvZiBlYWNoIGRpc3RyaWN0J3Mgcm9hZClcbiAgICAgIGNvbnN0IGJlYWtlclggPSBkLmVuZFggLSA3NjtcbiAgICAgIGNvbnN0IGJlYWtlclkgPSA2OTY7XG4gICAgICBjb25zdCBiZWFrZXIgPSB0aGlzLmFkZC5jb250YWluZXIoYmVha2VyWCwgYmVha2VyWSkuc2V0RGVwdGgoMTIpO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4ZTBmMmZlLCAwLjkyKTtcbiAgICAgIGJnLmxpbmVTdHlsZSgzLjUsIDB4MmIyMzM2LCAxKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtMTgsIC00MiwgMzYsIDQ0LCA4KTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xOCwgLTQyLCAzNiwgNDQsIDgpO1xuICAgICAgY29uc3QgbGlxdWlkQ29sb3IgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5IZXhTdHJpbmdUb0NvbG9yKGQuYWNjZW50Q29sb3IpLmNvbG9yO1xuICAgICAgYmcuZmlsbFN0eWxlKGxpcXVpZENvbG9yLCAwLjkpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0xNCwgLTIyLCAyOCwgMjEsIDUpO1xuICAgICAgYmVha2VyLmFkZChiZyk7XG4gICAgICBiZWFrZXIuc2V0U2l6ZSg1MiwgNjApO1xuICAgICAgYmVha2VyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGJlYWtlci5vbigncG9pbnRlcmRvd24nLCAoX3A6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfbHg6IG51bWJlciwgX2x5OiBudW1iZXIsIGV2OiBQaGFzZXIuVHlwZXMuSW5wdXQuRXZlbnREYXRhKSA9PiB7XG4gICAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCdWJibGUoNSk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGJlYWtlciwgc2NhbGVYOiAxLjE4LCBzY2FsZVk6IDAuODgsIGR1cmF0aW9uOiAxMTAsIHlveW86IHRydWUgfSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKFxuICAgICAgICAgICAgYmVha2VyLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMiwgMTIpLFxuICAgICAgICAgICAgYmVha2VyLnkgLSAzNixcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oLTMwLCAzMCksXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMzAsIC03MCksXG4gICAgICAgICAgICBsaXF1aWRDb2xvcixcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNSwgOSksXG4gICAgICAgICAgICAwLjg1XG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIC8vIEJvYmJpbmcgV2F0ZXJmcm9udCBCb2F0IFRveVxuICAgICAgY29uc3QgYm9hdFggPSAoZC5zdGFydFggKyBkLmVuZFgpICogMC41O1xuICAgICAgY29uc3QgYm9hdFkgPSA5ODU7XG4gICAgICBjb25zdCBib2F0ID0gdGhpcy5hZGQuY29udGFpbmVyKGJvYXRYLCBib2F0WSkuc2V0RGVwdGgoOCk7XG4gICAgICBjb25zdCBidGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYnRnLmZpbGxTdHlsZShkLmlzTmlnaHQgPyAweDZkMjhkOSA6IDB4ZmY2YjZiLCAxKTtcbiAgICAgIGJ0Zy5saW5lU3R5bGUoNCwgMHgyYjIzMzYsIDEpO1xuICAgICAgYnRnLmJlZ2luUGF0aCgpO1xuICAgICAgYnRnLm1vdmVUbygtNDIsIDApO1xuICAgICAgYnRnLmxpbmVUbyg0MiwgMCk7XG4gICAgICBidGcubGluZVRvKDI4LCAyMCk7XG4gICAgICBidGcubGluZVRvKC0yOCwgMjApO1xuICAgICAgYnRnLmNsb3NlUGF0aCgpO1xuICAgICAgYnRnLmZpbGxQYXRoKCk7XG4gICAgICBidGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgYnRnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBidGcuZmlsbFJvdW5kZWRSZWN0KC0xNiwgLTIwLCAzMiwgMjAsIDYpO1xuICAgICAgYnRnLnN0cm9rZVJvdW5kZWRSZWN0KC0xNiwgLTIwLCAzMiwgMjAsIDYpO1xuICAgICAgYnRnLmZpbGxTdHlsZSgweGZhY2MxNSwgMSk7XG4gICAgICBidGcuZmlsbFJvdW5kZWRSZWN0KDQsIC0zMiwgMTAsIDE0LCAzKTtcbiAgICAgIGJ0Zy5zdHJva2VSb3VuZGVkUmVjdCg0LCAtMzIsIDEwLCAxNCwgMyk7XG4gICAgICBib2F0LmFkZChidGcpO1xuICAgICAgYm9hdC5zZXRTaXplKDk2LCA2Mik7XG4gICAgICBib2F0LnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGJvYXQub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX2x4OiBudW1iZXIsIF9seTogbnVtYmVyLCBldjogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgICBldi5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgaWYgKGQuaXNOaWdodCkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUZpcmV3b3JrKCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZpcmV3b3JrQnVyc3QoYm9hdC54LCBib2F0LnkgLSAxNjApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJvYXRIb3JuKCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBib2F0LFxuICAgICAgICAgIHk6IGJvYXRZIC0gMTQsXG4gICAgICAgICAgYW5nbGU6IDYsXG4gICAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgICB0aGlzLnNwYXduUGFydGljbGUoXG4gICAgICAgICAgICBib2F0LnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0zMCwgMzApLFxuICAgICAgICAgICAgYm9hdC55ICsgMTgsXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKC00NSwgNDUpLFxuICAgICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigtNDAsIC0xNSksXG4gICAgICAgICAgICAweGUwZjJmZSxcbiAgICAgICAgICAgIDUsXG4gICAgICAgICAgICAwLjU1XG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmJvYXRzLnB1c2goYm9hdCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQWxsU3BhY2VzKCk6IHZvaWQge1xuICAgIFNQQUNFUy5mb3JFYWNoKChzcGFjZSkgPT4ge1xuICAgICAgY29uc3QgdGV4S2V5ID0gZW5zdXJlQnVpbGRpbmdUZXh0dXJlKHRoaXMsIHNwYWNlKTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihzcGFjZS53b3JsZFgsIHNwYWNlLndvcmxkWSkuc2V0RGVwdGgoc3BhY2Uud29ybGRZIC8gMTApO1xuXG4gICAgICAvLyBHbG93aW5nIGludGVyYWN0aXZlIGRyb3Atem9uZSBwYWQgdW5kZXIgdGhlIGJ1aWxkaW5nXG4gICAgICBjb25zdCBhY2NlbnROdW0gPSBQaGFzZXIuRGlzcGxheS5Db2xvci5IZXhTdHJpbmdUb0NvbG9yKHNwYWNlLmFjY2VudENvbG9yKS5jb2xvcjtcbiAgICAgIGNvbnN0IGRyb3BSaW5nID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZSgwLCA2NiwgNzgsIGFjY2VudE51bSwgMC4xNClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDQsIGFjY2VudE51bSwgMC42NSk7XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRleEtleSkuc2V0RGlzcGxheVNpemUoMTk2LCAxOTYpLnNldE9yaWdpbigwLjUsIDAuNTYpO1xuXG4gICAgICAvLyBDcmlzcCBTcGFjZSBOdW1iZXIgUGlsbCAodG9wLWxlZnQgb2YgYnVpbGRpbmcpXG4gICAgICBjb25zdCBudW1CZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoLTY4LCAtNjgsIDQwLCAyNiwgMHgyYjIzMzYsIDAuOTQpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGZmZmZmZiwgMSk7XG4gICAgICBjb25zdCBudW1UZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoLTY4LCAtNjgsIFN0cmluZyhzcGFjZS5pZCkucGFkU3RhcnQoMiwgJzAnKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YU9uZVwiLCBcIlZhcmVsYVJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjRkZEMTY2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICAvLyBSZWFkYWJsZSBUaXRsZSBTaWduIFBsYXRlIGJlbG93IGJ1aWxkaW5nXG4gICAgICBjb25zdCBzaWduUGxhdGUgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDk2LCAxNzQsIDI4LCAweGZmZmZmZiwgMC45NilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4MmIyMzM2LCAxKTtcbiAgICAgIGNvbnN0IHNpZ25UZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgOTYsIHNwYWNlLnNob3J0VGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGFSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzJCMjMzNicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgLy8gVmlzaXRlZCBDaGVtaXN0cnkgU3RpY2tlciBTdGFtcCBCYWRnZSAodG9wLXJpZ2h0LCB2aXNpYmxlIG9uY2UgdmlzaXRlZClcbiAgICAgIGNvbnN0IHZpc2l0ZWRCYWRnZSA9IHRoaXMuYWRkLmNvbnRhaW5lcig2NCwgLTY0KTtcbiAgICAgIGNvbnN0IHN0YW1wQ2lyY2xlID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDIwLCAweDEwYjk4MSwgMSkuc2V0U3Ryb2tlU3R5bGUoMy41LCAweGZmZmZmZiwgMSk7XG4gICAgICBjb25zdCBzdGFtcEVtb2ppID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTEsICdcdTI3MTMnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdmlzaXRlZEJhZGdlLmFkZChbc3RhbXBDaXJjbGUsIHN0YW1wRW1vamldKTtcbiAgICAgIHZpc2l0ZWRCYWRnZS5zZXRWaXNpYmxlKHRoaXMudmlzaXRlZFNldC5oYXMoc3BhY2UuaWQpKTtcblxuICAgICAgY29udGFpbmVyLmFkZChbZHJvcFJpbmcsIHNwcml0ZSwgbnVtQmcsIG51bVRleHQsIHNpZ25QbGF0ZSwgc2lnblRleHQsIHZpc2l0ZWRCYWRnZV0pO1xuICAgICAgY29udGFpbmVyLnNldFNpemUoMTkyLCAxOTgpO1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgLy8gQ2xpY2tpbmcvdGFwcGluZyBhIGJ1aWxkaW5nIHNtb290aGx5IG1vdmVzIHRoZSBhdmF0YXIgdG8gaXQgYW5kIG9wZW5zIGl0cyBTcGFjZSBJbmZvIENhcmRcbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuYXZhdGFyRHJhZ2dpbmcpIHJldHVybjtcbiAgICAgICAgdGhpcy5pc1Bhbm5pbmcgPSBmYWxzZTtcbiAgICAgICAgY29uc3QgZG93blggPSBwb2ludGVyLng7XG4gICAgICAgIGNvbnN0IGRvd25ZID0gcG9pbnRlci55O1xuICAgICAgICBjb25zdCBvblVwID0gKHVwUHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVydXAnLCBvblVwKTtcbiAgICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihkb3duWCwgZG93blksIHVwUHRyLngsIHVwUHRyLnkpIDwgMTIpIHtcbiAgICAgICAgICAgIHRoaXMubW92ZUF2YXRhclRvU3BhY2Uoc3BhY2UuaWQsIHRydWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgb25VcCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5idWlsZGluZ3Muc2V0KHNwYWNlLmlkLCB7XG4gICAgICAgIHNwYWNlLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgZHJvcFJpbmcsXG4gICAgICAgIHZpc2l0ZWRCYWRnZSxcbiAgICAgICAgYW5pbVRpbWVyOiBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBiYXNlWTogc3BhY2Uud29ybGRZLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQXZhdGFyKCk6IHZvaWQge1xuICAgIHJlbmRlckF2YXRhclRleHR1cmUodGhpcywgJ3BsYXllcl9hdmF0YXInLCB0aGlzLmF2YXRhckNvbmZpZywgJ2lkbGUnLCBudWxsKTtcblxuICAgIHRoaXMuYXZhdGFyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDQyMCwgNjY1KS5zZXREZXB0aCg1MDApO1xuICAgIHRoaXMuYXZhdGFyU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncGxheWVyX2F2YXRhcicpXG4gICAgICAuc2V0RGlzcGxheVNpemUoMTI0LCAxMjQpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44Mik7XG5cbiAgICAvLyBTdWJ0bGUgZnJpZW5kbHkgXCJEcmFnIE1lIVwiIGhhbG8gdW5kZXIgZmVldFxuICAgIGNvbnN0IGZvb3RSaW5nID0gdGhpcy5hZGQuZWxsaXBzZSgwLCA0LCA2OCwgMjAsIDB4ZmZkMTY2LCAwLjM1KS5zZXRTdHJva2VTdHlsZSgzLCAweGZmOGE1YiwgMC44NSk7XG4gICAgdGhpcy5hdmF0YXJDb250YWluZXIuYWRkKFtmb290UmluZywgdGhpcy5hdmF0YXJTcHJpdGVdKTtcbiAgICB0aGlzLmF2YXRhckNvbnRhaW5lci5zZXRTaXplKDExMiwgMTI4KTtcbiAgICB0aGlzLmF2YXRhckNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IGRyYWdnYWJsZTogdHJ1ZSwgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmlucHV0LnNldERyYWdnYWJsZSh0aGlzLmF2YXRhckNvbnRhaW5lcik7XG5cbiAgICB0aGlzLmF2YXRhckNvbnRhaW5lci5vbignZHJhZ3N0YXJ0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdmF0YXJEcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmlzUGFubmluZyA9IGZhbHNlO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UG9wKHRydWUpO1xuICAgICAgdGhpcy5zZXRBdmF0YXJQb3NlKCdkcmFnJywgdGhpcy5hdmF0YXJBY2Nlc3NvcnkpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5hdmF0YXJTcHJpdGUsXG4gICAgICAgIHNjYWxlWDogMS4xMiAqICgxMjQgLyAyNTYpLFxuICAgICAgICBzY2FsZVk6IDEuMTIgKiAoMTI0IC8gMjU2KSxcbiAgICAgICAgZHVyYXRpb246IDEyMCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnYXZhdGFyLWRyYWctc3RhcnQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYXZhdGFyQ29udGFpbmVyLm9uKCdkcmFnJywgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZHJhZ1g6IG51bWJlciwgZHJhZ1k6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgY2xhbXBlZFggPSBQaGFzZXIuTWF0aC5DbGFtcChkcmFnWCwgNTAsIFdPUkxEX1dJRFRIIC0gNTApO1xuICAgICAgY29uc3QgY2xhbXBlZFkgPSBQaGFzZXIuTWF0aC5DbGFtcChkcmFnWSwgMzkwLCBXT1JMRF9IRUlHSFQgLSA2MCk7XG4gICAgICB0aGlzLmF2YXRhckNvbnRhaW5lci5zZXRQb3NpdGlvbihjbGFtcGVkWCwgY2xhbXBlZFkpO1xuICAgICAgdGhpcy5hdmF0YXJDb250YWluZXIuc2V0RGVwdGgoNjUwKTtcbiAgICAgIHRoaXMuY2hlY2tBdmF0YXJIb3ZlclNwYWNlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmF2YXRhckNvbnRhaW5lci5vbignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXZhdGFyRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBvcChmYWxzZSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmF2YXRhclNwcml0ZSxcbiAgICAgICAgc2NhbGVYOiAxMjQgLyAyNTYsXG4gICAgICAgIHNjYWxlWTogMTI0IC8gMjU2LFxuICAgICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCBuZWFyZXN0ID0gdGhpcy5maW5kTmVhcmVzdFNwYWNlKHRoaXMuYXZhdGFyQ29udGFpbmVyLngsIHRoaXMuYXZhdGFyQ29udGFpbmVyLnksIDE0NSk7XG4gICAgICBpZiAobmVhcmVzdCkge1xuICAgICAgICB0aGlzLmxhbmRBdmF0YXJPblNwYWNlKG5lYXJlc3QpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkU3BhY2VJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTcGFjZUlkID0gbnVsbDtcbiAgICAgICAgdGhpcy5zZXRBdmF0YXJQb3NlKCdpZGxlJywgbnVsbCk7XG4gICAgICAgIHRoaXMuYXZhdGFyQ29udGFpbmVyLnNldERlcHRoKDUwMCk7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3NwYWNlLWRpc21pc3NlZCcpO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVBY3RpdmVEaXN0cmljdEZyb21DYW1lcmEoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBDYW1lcmFBbmRJbnB1dCgpOiB2b2lkIHtcbiAgICAvLyBEcmFnIGVtcHR5IGNhbnZhcyB0byBwYW4gY2FtZXJhIHNtb290aGx5XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGN1cnJlbnRseU92ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10pID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLmF2YXRhckRyYWdnaW5nKSByZXR1cm47XG4gICAgICAvLyBEb24ndCBzdGFydCBwYW5uaW5nIGlmIGNsaWNraW5nIHRoZSBhdmF0YXJcbiAgICAgIGlmIChjdXJyZW50bHlPdmVyLmluY2x1ZGVzKHRoaXMuYXZhdGFyQ29udGFpbmVyKSkgcmV0dXJuO1xuICAgICAgdGhpcy5pc1Bhbm5pbmcgPSB0cnVlO1xuICAgICAgdGhpcy5wYW5TdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLnBhblN0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgIHRoaXMuY2FtU3RhcnRYID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWDtcbiAgICAgIHRoaXMuY2FtU3RhcnRZID0gdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQYW5uaW5nIHx8ICFwb2ludGVyLmlzRG93biB8fCB0aGlzLmF2YXRhckRyYWdnaW5nKSByZXR1cm47XG4gICAgICBjb25zdCB6b29tID0gdGhpcy5jYW1lcmFzLm1haW4uem9vbTtcbiAgICAgIGNvbnN0IGR4ID0gKHRoaXMucGFuU3RhcnRYIC0gcG9pbnRlci54KSAvIHpvb207XG4gICAgICBjb25zdCBkeSA9ICh0aGlzLnBhblN0YXJ0WSAtIHBvaW50ZXIueSkgLyB6b29tO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCA9IHRoaXMuY2FtU3RhcnRYICsgZHg7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zY3JvbGxZID0gdGhpcy5jYW1TdGFydFkgKyBkeTtcbiAgICAgIHRoaXMudXBkYXRlQWN0aXZlRGlzdHJpY3RGcm9tQ2FtZXJhKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzUGFubmluZyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgLy8gTW91c2Ugd2hlZWwgem9vbVxuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnd2hlZWwnLFxuICAgICAgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX292ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10sIF9keDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IGRlbHRhID0gZHkgPiAwID8gLTAuMDggOiAwLjA4O1xuICAgICAgICB0aGlzLnNldFpvb20odGhpcy50YXJnZXRab29tICsgZGVsdGEpO1xuICAgICAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kYXlTa3kgfHwgIXRoaXMubmlnaHRTa3kpIHJldHVybjtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoZ2FtZVNpemUud2lkdGgsIDMyMCk7XG4gICAgdGhpcy5kYXlTa3kuc2V0U2l6ZSh3ICogMi40LCA2MjApO1xuICAgIHRoaXMubmlnaHRTa3kuc2V0U2l6ZSh3ICogMi40LCA2MjApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRBdmF0YXJQb3NlKHBvc2U6ICdpZGxlJyB8ICdkcmFnJyB8ICdleGNpdGVkJywgYWNjZXNzb3J5OiBTcGFjZURlZlsnYWNjZXNzb3J5J10gfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXZhdGFyUG9zZSA9PT0gcG9zZSAmJiB0aGlzLmF2YXRhckFjY2Vzc29yeSA9PT0gYWNjZXNzb3J5KSByZXR1cm47XG4gICAgdGhpcy5hdmF0YXJQb3NlID0gcG9zZTtcbiAgICB0aGlzLmF2YXRhckFjY2Vzc29yeSA9IGFjY2Vzc29yeTtcbiAgICByZW5kZXJBdmF0YXJUZXh0dXJlKHRoaXMsICdwbGF5ZXJfYXZhdGFyJywgdGhpcy5hdmF0YXJDb25maWcsIHBvc2UsIGFjY2Vzc29yeSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmROZWFyZXN0U3BhY2UoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1heERpc3Q6IG51bWJlcik6IFNwYWNlRGVmIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFNwYWNlRGVmIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REID0gbWF4RGlzdDtcbiAgICBmb3IgKGNvbnN0IHMgb2YgU1BBQ0VTKSB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVHcmFkZUZpbHRlciAhPT0gJ2FsbCcgJiYgIXMuZ3JhZGVUaWVycy5pbmNsdWRlcyh0aGlzLmFjdGl2ZUdyYWRlRmlsdGVyKSkge1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIHMud29ybGRYLCBzLndvcmxkWSArIDM0KTtcbiAgICAgIGlmIChkIDwgYmVzdEQpIHtcbiAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICBiZXN0ID0gcztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQXZhdGFySG92ZXJTcGFjZSgpOiB2b2lkIHtcbiAgICBjb25zdCBuZWFyZXN0ID0gdGhpcy5maW5kTmVhcmVzdFNwYWNlKHRoaXMuYXZhdGFyQ29udGFpbmVyLngsIHRoaXMuYXZhdGFyQ29udGFpbmVyLnksIDEzOCk7XG4gICAgY29uc3QgbmV4dElkID0gbmVhcmVzdCA/IG5lYXJlc3QuaWQgOiBudWxsO1xuICAgIGlmIChuZXh0SWQgIT09IHRoaXMuaG92ZXJlZFNwYWNlSWQpIHtcbiAgICAgIHRoaXMuaG92ZXJlZFNwYWNlSWQgPSBuZXh0SWQ7XG4gICAgICBpZiAobmVhcmVzdCkge1xuICAgICAgICAvLyBEeW5hbWljIGNvc3R1bWUgbW9ycGhpbmcgb24gaG92ZXIhXG4gICAgICAgIHRoaXMuc2V0QXZhdGFyUG9zZSgnZXhjaXRlZCcsIG5lYXJlc3QuYWNjZXNzb3J5KTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmVha2VyQ2xpbmsoMS4xNSk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya2xlcyh0aGlzLmF2YXRhckNvbnRhaW5lci54LCB0aGlzLmF2YXRhckNvbnRhaW5lci55IC0gNDYsIG5lYXJlc3QuYWNjZW50Q29sb3IsIDYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRBdmF0YXJQb3NlKCdkcmFnJywgbnVsbCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYW5kQXZhdGFyT25TcGFjZShzcGFjZTogU3BhY2VEZWYpOiB2b2lkIHtcbiAgICB0aGlzLmhvdmVyZWRTcGFjZUlkID0gc3BhY2UuaWQ7XG4gICAgdGhpcy5zZWxlY3RlZFNwYWNlSWQgPSBzcGFjZS5pZDtcbiAgICB0aGlzLnNldEF2YXRhclBvc2UoJ2V4Y2l0ZWQnLCBzcGFjZS5hY2Nlc3NvcnkpO1xuICAgIHRoaXMuYXZhdGFyQ29udGFpbmVyLnNldERlcHRoKDUyMCk7XG5cbiAgICAvLyBHZW50bHkgc2V0dGxlIGF2YXRhciBhdCB0aGUgZnJvbnQgZW50cmFuY2Ugb2YgdGhlIGJ1aWxkaW5nXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYXZhdGFyQ29udGFpbmVyLFxuICAgICAgeDogc3BhY2Uud29ybGRYICsgNDgsXG4gICAgICB5OiBzcGFjZS53b3JsZFkgKyA3NixcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuc3Bhd25TcGFya2xlcyhzcGFjZS53b3JsZFgsIHNwYWNlLndvcmxkWSAtIDEyLCBzcGFjZS5hY2NlbnRDb2xvciwgMTApO1xuICAgIHRoaXMuYXVkaW8ucGxheUJlYWtlckNsaW5rKDEuMjUpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3NwYWNlLXNlbGVjdGVkJywgc3BhY2UpO1xuICB9XG5cbiAgcHVibGljIG1vdmVBdmF0YXJUb1NwYWNlKHNwYWNlSWQ6IG51bWJlciwgb3BlbkNhcmQgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3Qgc3BhY2UgPSBnZXRTcGFjZUJ5SWQoc3BhY2VJZCk7XG4gICAgaWYgKCFzcGFjZSkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRTcGFjZUlkID0gc3BhY2UuaWQ7XG4gICAgdGhpcy5zZXRBdmF0YXJQb3NlKCdleGNpdGVkJywgc3BhY2UuYWNjZXNzb3J5KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5wYW4oc3BhY2Uud29ybGRYLCBNYXRoLm1pbihzcGFjZS53b3JsZFksIDYyMCksIDQ4MCwgJ1NpbmUuZWFzZUluT3V0Jyk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5hdmF0YXJDb250YWluZXIsXG4gICAgICB4OiBzcGFjZS53b3JsZFggKyA0OCxcbiAgICAgIHk6IHNwYWNlLndvcmxkWSArIDc2LFxuICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtsZXMoc3BhY2Uud29ybGRYLCBzcGFjZS53b3JsZFkgLSAxMCwgc3BhY2UuYWNjZW50Q29sb3IsIDEwKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmVha2VyQ2xpbmsoMS4yKTtcbiAgICAgICAgdGhpcy51cGRhdGVBY3RpdmVEaXN0cmljdEZyb21DYW1lcmEoKTtcbiAgICAgICAgaWYgKG9wZW5DYXJkKSB7XG4gICAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc3BhY2Utc2VsZWN0ZWQnLCBzcGFjZSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMganVtcFRvRGlzdHJpY3QoZGlzdHJpY3RJZDogRGlzdHJpY3RJZCk6IHZvaWQge1xuICAgIGNvbnN0IGQgPSBnZXREaXN0cmljdEJ5SWQoZGlzdHJpY3RJZCk7XG4gICAgdGhpcy5hY3RpdmVEaXN0cmljdElkID0gZC5pZDtcbiAgICBjb25zdCB0YXJnZXRYID0gZC5zdGFydFggKyBNYXRoLm1pbig1NDAsIChkLmVuZFggLSBkLnN0YXJ0WCkgKiAwLjQ1KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5wYW4odGFyZ2V0WCwgNjAwLCA1MjAsICdDdWJpYy5lYXNlSW5PdXQnKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5hdmF0YXJDb250YWluZXIsXG4gICAgICB4OiB0YXJnZXRYLFxuICAgICAgeTogNjY4LFxuICAgICAgZHVyYXRpb246IDQ4MCxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG4gICAgdGhpcy5zZXRBdmF0YXJQb3NlKCdpZGxlJywgbnVsbCk7XG4gICAgdGhpcy5zZWxlY3RlZFNwYWNlSWQgPSBudWxsO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2Rpc3RyaWN0LWNoYW5nZWQnLCBkLmlkKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdzcGFjZS1kaXNtaXNzZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVBdmF0YXJDb25maWcoY29uZmlnOiBBdmF0YXJDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLmF2YXRhckNvbmZpZyA9IHsgLi4uY29uZmlnIH07XG4gICAgcmVuZGVyQXZhdGFyVGV4dHVyZSh0aGlzLCAncGxheWVyX2F2YXRhcicsIHRoaXMuYXZhdGFyQ29uZmlnLCB0aGlzLmF2YXRhclBvc2UsIHRoaXMuYXZhdGFyQWNjZXNzb3J5KTtcbiAgICB0aGlzLnNwYXduU3BhcmtsZXModGhpcy5hdmF0YXJDb250YWluZXIueCwgdGhpcy5hdmF0YXJDb250YWluZXIueSAtIDQ0LCAnI0ZGRDE2NicsIDgpO1xuICB9XG5cbiAgcHVibGljIG1hcmtTcGFjZVZpc2l0ZWQoc3BhY2VJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aXNpdGVkU2V0LmFkZChzcGFjZUlkKTtcbiAgICBjb25zdCBub2RlID0gdGhpcy5idWlsZGluZ3MuZ2V0KHNwYWNlSWQpO1xuICAgIGlmIChub2RlKSB7XG4gICAgICBub2RlLnZpc2l0ZWRCYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgbm9kZS52aXNpdGVkQmFkZ2Uuc2V0U2NhbGUoMC4xKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IG5vZGUudmlzaXRlZEJhZGdlLFxuICAgICAgICBzY2FsZTogMSxcbiAgICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya2xlcyhub2RlLnNwYWNlLndvcmxkWCwgbm9kZS5zcGFjZS53b3JsZFkgLSAzMCwgJyMxMEI5ODEnLCAxNik7XG4gICAgICB0aGlzLnNob3dGbG9hdGluZ1RvYXN0KG5vZGUuc3BhY2Uud29ybGRYLCBub2RlLnNwYWNlLndvcmxkWSAtIDkwLCAnXHUyNjA1IFN0aWNrZXIgRWFybmVkIScsICcjRkZGRkZGJywgJyMxMEI5ODEnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0R3JhZGVGaWx0ZXIodGllcjogR3JhZGVUaWVyIHwgJ2FsbCcpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUdyYWRlRmlsdGVyID0gdGllcjtcbiAgICB0aGlzLmJ1aWxkaW5ncy5mb3JFYWNoKChub2RlKSA9PiB7XG4gICAgICBjb25zdCBtYXRjaGVzID0gdGllciA9PT0gJ2FsbCcgfHwgbm9kZS5zcGFjZS5ncmFkZVRpZXJzLmluY2x1ZGVzKHRpZXIpO1xuICAgICAgbm9kZS5jb250YWluZXIuc2V0QWxwaGEobWF0Y2hlcyA/IDEgOiAwLjI4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRab29tKG5leHRab29tOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRhcmdldFpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKG5leHRab29tICogMTAwKSAvIDEwMCwgMC41NSwgMS4zNSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uem9vbVRvKHRoaXMudGFyZ2V0Wm9vbSwgMTgwLCAnU2luZS5lYXNlT3V0Jyk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnem9vbS1jaGFuZ2VkJywgdGhpcy50YXJnZXRab29tKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRab29tKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMudGFyZ2V0Wm9vbTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDYW1lcmFTbmFwc2hvdCgpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB6b29tOiBudW1iZXI7IGRpc3RyaWN0SWQ6IERpc3RyaWN0SWQgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5jYW1lcmFzLm1haW4ubWlkUG9pbnQueCksXG4gICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuY2FtZXJhcy5tYWluLm1pZFBvaW50LnkpLFxuICAgICAgem9vbTogdGhpcy50YXJnZXRab29tLFxuICAgICAgZGlzdHJpY3RJZDogdGhpcy5hY3RpdmVEaXN0cmljdElkLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0UGxheWVyU25hcHNob3QoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgZHJhZ2dpbmc6IGJvb2xlYW4gfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5hdmF0YXJDb250YWluZXI/LnggPz8gMCksXG4gICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuYXZhdGFyQ29udGFpbmVyPy55ID8/IDApLFxuICAgICAgZHJhZ2dpbmc6IHRoaXMuYXZhdGFyRHJhZ2dpbmcsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWN0aXZlRGlzdHJpY3RGcm9tQ2FtZXJhKCk6IHZvaWQge1xuICAgIGNvbnN0IG1pZFggPSB0aGlzLmNhbWVyYXMubWFpbi5taWRQb2ludC54O1xuICAgIGNvbnN0IGRpc3QgPSBnZXREaXN0cmljdEF0WChtaWRYKTtcbiAgICBpZiAoZGlzdC5pZCAhPT0gdGhpcy5hY3RpdmVEaXN0cmljdElkKSB7XG4gICAgICB0aGlzLmFjdGl2ZURpc3RyaWN0SWQgPSBkaXN0LmlkO1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnZGlzdHJpY3QtY2hhbmdlZCcsIGRpc3QuaWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QYXJ0aWNsZShcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHZ4OiBudW1iZXIsXG4gICAgdnk6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIG1heExpZmU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gMTQwKSByZXR1cm47XG4gICAgY29uc3QgZ2Z4ID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIHJhZGl1cywgY29sb3IsIDAuOTIpLnNldERlcHRoKDYyMCk7XG4gICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7IGdmeCwgdngsIHZ5LCBsaWZlOiAwLCBtYXhMaWZlIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBoZXhDb2xvcjogc3RyaW5nLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29sID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihoZXhDb2xvcikuY29sb3I7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoaSAvIGNvdW50KSAqIE1hdGguUEkgKiAyICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IFBoYXNlci5NYXRoLkJldHdlZW4oNDUsIDExNSk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGUoXG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIE1hdGguc2luKGFuZykgKiBzcGQgLSAzNSxcbiAgICAgICAgaSAlIDIgPT09IDAgPyBjb2wgOiAweGZmZDE2NixcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig0LCA3KSxcbiAgICAgICAgMC43XG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GaXJld29ya0J1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFsZXR0ZSA9IFsweGY0M2Y1ZSwgMHgzNGQzOTksIDB4ZmFjYzE1LCAweGMwODRmYywgMHgzOGJkZjhdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKGkgLyAxOCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IFBoYXNlci5NYXRoLkJldHdlZW4oNjUsIDE1MCk7XG4gICAgICB0aGlzLnNwYXduUGFydGljbGUoXG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig0LCA3KSxcbiAgICAgICAgMC45NVxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dGbG9hdGluZ1RvYXN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgZmc6IHN0cmluZywgYmc6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtc2csIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhT25lXCIsIFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiBmZyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiBiZyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDcwMCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0OCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDExNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgIGNvbnN0IGR0ID0gKHNlY29uZHMgLyBzdGVwcykgKiAxMDAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy51cGRhdGUodGhpcy5lbGFwc2VkICogMTAwMCwgZHQpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBTbW9vdGggcGFyYWxsYXggc2Nyb2xsaW5nICYgRGF5LXRvLU5pZ2h0IHNreSBjcm9zc2ZhZGUgYXBwcm9hY2hpbmcgRGlzdHJpY3QgOFxuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIHRoaXMuZGF5U2t5LnRpbGVQb3NpdGlvblggPSBjYW0uc2Nyb2xsWCAqIDAuMTUgKyB0aGlzLmVsYXBzZWQgKiA2O1xuICAgIHRoaXMubmlnaHRTa3kudGlsZVBvc2l0aW9uWCA9IGNhbS5zY3JvbGxYICogMC4xNSArIHRoaXMuZWxhcHNlZCAqIDQ7XG4gICAgY29uc3QgbmlnaHRBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKChjYW0ubWlkUG9pbnQueCAtIDEyNjAwKSAvIDEyMDAsIDAsIDEpO1xuICAgIHRoaXMubmlnaHRTa3kuc2V0QWxwaGEobmlnaHRBbHBoYSk7XG5cbiAgICAvLyBHZW50bGUgY2xvdWQgZHJpZnRcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jbG91ZHMpIHtcbiAgICAgIGMueCArPSBkdCAqIDEwO1xuICAgICAgaWYgKGMueCA+IFdPUkxEX1dJRFRIICsgMTIwKSBjLnggPSAtMTIwO1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSBib2F0IGJvYmJpbmdcbiAgICB0aGlzLmJvYXRzLmZvckVhY2goKGIsIGkpID0+IHtcbiAgICAgIGIueSA9IDk4NSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSArIGkgKiAxLjMpICogNTtcbiAgICAgIGIucm90YXRpb24gPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjYgKyBpKSAqIDAuMDQ7XG4gICAgfSk7XG5cbiAgICAvLyBHZW50bGUgYXZhdGFyIGlkbGUgYnJlYXRoaW5nXG4gICAgaWYgKCF0aGlzLmF2YXRhckRyYWdnaW5nICYmIHRoaXMuYXZhdGFyU3ByaXRlKSB7XG4gICAgICB0aGlzLmF2YXRhclNwcml0ZS55ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy40KSAqIDM7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSB2aXNpYmxlIGJ1aWxkaW5ncyAoYW1iaWVudCBleHRlcmlvciBkZXRhaWxzICYgZ2xvd2luZyBkcm9wIHJpbmdzKVxuICAgIGNvbnN0IHZpZXdMZWZ0ID0gY2FtLndvcmxkVmlldy54IC0gMjQwO1xuICAgIGNvbnN0IHZpZXdSaWdodCA9IGNhbS53b3JsZFZpZXcucmlnaHQgKyAyNDA7XG5cbiAgICB0aGlzLmJ1aWxkaW5ncy5mb3JFYWNoKChub2RlKSA9PiB7XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmhvdmVyZWRTcGFjZUlkID09PSBub2RlLnNwYWNlLmlkIHx8IHRoaXMuc2VsZWN0ZWRTcGFjZUlkID09PSBub2RlLnNwYWNlLmlkO1xuICAgICAgbm9kZS5kcm9wUmluZy5zZXRBbHBoYShpc0hvdmVyZWQgPyAwLjk1IDogdGhpcy5hdmF0YXJEcmFnZ2luZyA/IDAuNTUgOiAwLjIpO1xuICAgICAgbm9kZS5kcm9wUmluZy5zZXRTY2FsZShpc0hvdmVyZWQgPyAxLjA4ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNykgKiAwLjA1IDogMSk7XG5cbiAgICAgIGlmIChub2RlLnNwYWNlLndvcmxkWCA8IHZpZXdMZWZ0IHx8IG5vZGUuc3BhY2Uud29ybGRYID4gdmlld1JpZ2h0KSByZXR1cm47XG5cbiAgICAgIC8vIFN1YnRsZSBsaXZpbmcgYm9iIGZvciBib2F0cy9iYWxsb29ucy9zdWJtYXJpbmVzXG4gICAgICBpZiAobm9kZS5zcGFjZS5hbmltS2luZCA9PT0gJ2JvYmJpbmcnKSB7XG4gICAgICAgIG5vZGUuc3ByaXRlLnkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjQgKyBub2RlLnNwYWNlLmlkKSAqIDU7XG4gICAgICB9XG5cbiAgICAgIC8vIEFtYmllbnQgZXh0ZXJpb3IgcGFydGljbGVzIChzdGVhbSwgYnViYmxlcywgbmVvbiBzcGFya3MsIGZpcmV3b3Jrcywgc25vdylcbiAgICAgIG5vZGUuYW5pbVRpbWVyIC09IGR0O1xuICAgICAgaWYgKG5vZGUuYW5pbVRpbWVyIDw9IDApIHtcbiAgICAgICAgbm9kZS5hbmltVGltZXIgPSBub2RlLnNwYWNlLmFuaW1LaW5kID09PSAnZmlyZXdvcmtzJyA/IDEuNiA6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjk7XG4gICAgICAgIGNvbnN0IGJ4ID0gbm9kZS5zcGFjZS53b3JsZFg7XG4gICAgICAgIGNvbnN0IGJ5ID0gbm9kZS5zcGFjZS53b3JsZFkgLSA2NDtcbiAgICAgICAgY29uc3QgYWNjZW50ID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihub2RlLnNwYWNlLmFjY2VudENvbG9yKS5jb2xvcjtcblxuICAgICAgICBpZiAobm9kZS5zcGFjZS5hbmltS2luZCA9PT0gJ3N0ZWFtJyB8fCBub2RlLnNwYWNlLmFuaW1LaW5kID09PSAnc21va2UnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKGJ4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjgsIDI4KSwgYnksIFBoYXNlci5NYXRoLkJldHdlZW4oLTgsIDEyKSwgLTM2LCAweGZmZmZmZiwgNywgMS4xKTtcbiAgICAgICAgfSBlbHNlIGlmIChub2RlLnNwYWNlLmFuaW1LaW5kID09PSAnYnViYmxlcycpIHtcbiAgICAgICAgICB0aGlzLnNwYXduUGFydGljbGUoYnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yNCwgMjQpLCBieSArIDE4LCBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMCwgMTApLCAtNDYsIGFjY2VudCwgNSwgMC45NSk7XG4gICAgICAgIH0gZWxzZSBpZiAobm9kZS5zcGFjZS5hbmltS2luZCA9PT0gJ2ZpcmV3b3JrcycpIHtcbiAgICAgICAgICB0aGlzLnNwYXduRmlyZXdvcmtCdXJzdChieCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTMwLCAzMCksIGJ5IC0gNDUpO1xuICAgICAgICB9IGVsc2UgaWYgKG5vZGUuc3BhY2UuYW5pbUtpbmQgPT09ICdyb2NrZXQnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKGJ4LCBub2RlLnNwYWNlLndvcmxkWSArIDQ2LCBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yMiwgMjIpLCAyNiwgMHhmOTczMTYsIDYsIDAuNyk7XG4gICAgICAgIH0gZWxzZSBpZiAobm9kZS5zcGFjZS5hbmltS2luZCA9PT0gJ3Nub3cnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKGJ4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNjAsIDYwKSwgYnkgLSAyMCwgLTEyLCA0MiwgMHhmZmZmZmYsIDQsIDEuMyk7XG4gICAgICAgIH0gZWxzZSBpZiAobm9kZS5zcGFjZS5hbmltS2luZCA9PT0gJ29yYml0JyB8fCBub2RlLnNwYWNlLmFuaW1LaW5kID09PSAnbmVvbicgfHwgbm9kZS5zcGFjZS5hbmltS2luZCA9PT0gJ3NwYXJrbGUnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKGJ4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNDIsIDQyKSwgYnkgKyAxMiwgMCwgLTI0LCBhY2NlbnQsIDQsIDAuOCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHAuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcC5nZngueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgIHAuZ2Z4LnkgKz0gcC52eSAqIGR0O1xuICAgICAgICBwLmdmeC5zZXRBbHBoYSgxIC0gcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNpbUFjY3VtdWxhdG9yICs9IGR0O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBdmF0YXJDb25maWcsIERpc3RyaWN0RGVmLCBSYXJlSGF0RGVmLCBTcGFjZURlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDExMjA7XG5cbmV4cG9ydCBjb25zdCBESVNUUklDVFM6IERpc3RyaWN0RGVmW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnTWF0dGVyICYgS2l0Y2hlbiBUb3duJyxcbiAgICBzaG9ydE5hbWU6ICdLaXRjaGVuIFRvd24nLFxuICAgIGljb246ICdcdUQ4M0VcdURFRDYnLFxuICAgIGFwcGVhcmFuY2U6XG4gICAgICAnQSBjb3p5LCBzdW5saXQgd2F0ZXJmcm9udCB0b3duIHNxdWFyZSB3aXRoIGNvYmJsZXN0b25lIGxhbmVzLCBwYXN0ZWwgYnJpY2sgc3RvcmVmcm9udHMsIGEgYnVzdGxpbmcgaGFyYm9yIGRvY2ssIGEgbWFnaWNhbCBzdGVhbS1wdWZmaW5nIHRlYSBmYWN0b3J5LCBhbiBhcG90aGVjYXJ5IGNvdHRhZ2UsIGEgbGl2ZWx5IHN0cmVldCBiaXN0cm8sIGFuZCBhIHNsZWVrIGdsYXNzLWRvbWVkIG5hbm8tYXJlbmEuJyxcbiAgICBzdGFydFg6IDAsXG4gICAgZW5kWDogMTYyMCxcbiAgICBhY2NlbnRDb2xvcjogJyNGRjhBNUInLFxuICAgIHBpbGxDb2xvcjogJyNGRkYwRTYnLFxuICAgIGdyb3VuZENvbG9yOiAweGY3ZTRjNixcbiAgICBncm91bmRTdHJpcGVDb2xvcjogMHhlZmQzYTgsXG4gICAgcm9hZENvbG9yOiAweGQ5YzJhMyxcbiAgICBoaWxsQ29sb3I6IDB4YTZkYzhiLFxuICAgIHdhdGVyQ29sb3I6IDB4NGZjM2Y3LFxuICAgIGlzTmlnaHQ6IGZhbHNlLFxuICAgIHJld2FyZEhhdElkOiAnaGF0X2dvbGRlbl9rZXR0bGUnLFxuICAgIHJld2FyZEhhdE5hbWU6ICdHb2xkZW4gS2V0dGxlIENyb3duJyxcbiAgICByZXdhcmRIYXREZXNjOiAnQXdhcmRlZCBmb3IgZXhwbG9yaW5nIGFsbCA1IHNwYWNlcyBpbiBNYXR0ZXIgJiBLaXRjaGVuIFRvd24hJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdBdG9taWMgJiBQZXJpb2RpYyBIZWlnaHRzJyxcbiAgICBzaG9ydE5hbWU6ICdQZXJpb2RpYyBIZWlnaHRzJyxcbiAgICBpY29uOiAnXHUyNjlCXHVGRTBGJyxcbiAgICBhcHBlYXJhbmNlOlxuICAgICAgJ0FuIGVsZXZhdGVkIGhpbGx0b3Agc2NpLWZpIGFuZCBhcmNoaXRlY3R1cmFsIHRlcnJhY2Ugb3Zlcmxvb2tpbmcgdGhlIGlzbGFuZCwgZmVhdHVyaW5nIGx1bWlub3VzIG9yYml0YWwgd2Fsa3dheXMsIGEgc3RlYW1wdW5rIGJyYXNzIG11c2V1bSB2YXVsdCwgYSBwYXN0ZWwgc2t5bGluZSBvZiBlbGVtZW50IG5laWdoYm9yaG9vZHMsIGEgM0QgY3J5c3RhbGxpbmUgcGxhdGVhdSwgYW5kIGEgZ2xlYW1pbmcgbWlkLWNlbnR1cnkgcXVhbnR1bSBza3lzY3JhcGVyIGhvdGVsLicsXG4gICAgc3RhcnRYOiAxNjIwLFxuICAgIGVuZFg6IDMyNDAsXG4gICAgYWNjZW50Q29sb3I6ICcjN0M2Q0Y2JyxcbiAgICBwaWxsQ29sb3I6ICcjRUZFQkZGJyxcbiAgICBncm91bmRDb2xvcjogMHhlM2UwZjgsXG4gICAgZ3JvdW5kU3RyaXBlQ29sb3I6IDB4ZDJjZGYyLFxuICAgIHJvYWRDb2xvcjogMHhiOWI0ZTMsXG4gICAgaGlsbENvbG9yOiAweDk1YThmMCxcbiAgICB3YXRlckNvbG9yOiAweDYyYjZmZixcbiAgICBpc05pZ2h0OiBmYWxzZSxcbiAgICByZXdhcmRIYXRJZDogJ2hhdF9xdWFudHVtX2hhbG8nLFxuICAgIHJld2FyZEhhdE5hbWU6ICdRdWFudHVtIE9yYml0YWwgSGFsbycsXG4gICAgcmV3YXJkSGF0RGVzYzogJ0F3YXJkZWQgZm9yIGV4cGxvcmluZyBhbGwgNSBzcGFjZXMgaW4gQXRvbWljICYgUGVyaW9kaWMgSGVpZ2h0cyEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ0JvbmRpbmcgJiBNb2xlY3VsYXIgUGxhemEnLFxuICAgIHNob3J0TmFtZTogJ01vbGVjdWxhciBQbGF6YScsXG4gICAgaWNvbjogJ1x1RDgzRFx1REM4RScsXG4gICAgYXBwZWFyYW5jZTpcbiAgICAgICdBIGxpdmVseSBjZW50cmFsIHRvd24gcGxhemEgbGlua2luZyBnbGl0dGVyaW5nIGNyeXN0YWwgZGFuY2UgaGFsbHMsIGVsYXN0aWMgcGh5c2ljcyBwYXJrcywgbmF2eSBibHVlcHJpbnQgc3R1ZGlvcywgZ2xvc3N5IDNEIHNjdWxwdHVyZSBnYWxsZXJpZXMsIHdhdGVyY29sb3IgY291cmllciByb29mdG9wcywgYSBnbG93aW5nIGNvcHBlciBibGFja3NtaXRoIGZvcmdlLCBhbmQgYSB2aW50YWdlIHBvcnQgY3VzdG9tcyBvZmZpY2UuJyxcbiAgICBzdGFydFg6IDMyNDAsXG4gICAgZW5kWDogNTM2MCxcbiAgICBhY2NlbnRDb2xvcjogJyNFODRBOTMnLFxuICAgIHBpbGxDb2xvcjogJyNGRkVBRjMnLFxuICAgIGdyb3VuZENvbG9yOiAweGY2ZTZlZSxcbiAgICBncm91bmRTdHJpcGVDb2xvcjogMHhlY2QyZTAsXG4gICAgcm9hZENvbG9yOiAweGNmYjZjOCxcbiAgICBoaWxsQ29sb3I6IDB4OWJkNmI4LFxuICAgIHdhdGVyQ29sb3I6IDB4NDVjNGQ4LFxuICAgIGlzTmlnaHQ6IGZhbHNlLFxuICAgIHJld2FyZEhhdElkOiAnaGF0X2NyeXN0YWxfdGlhcmEnLFxuICAgIHJld2FyZEhhdE5hbWU6ICdDcnlzdGFsIEJvbmQgVGlhcmEnLFxuICAgIHJld2FyZEhhdERlc2M6ICdBd2FyZGVkIGZvciBleHBsb3JpbmcgYWxsIDcgc3BhY2VzIGluIEJvbmRpbmcgJiBNb2xlY3VsYXIgUGxhemEhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdSZWFjdGlvbiAmIFN0b2ljaGlvbWV0cnkgWWFyZCcsXG4gICAgc2hvcnROYW1lOiAnUmVhY3Rpb24gWWFyZCcsXG4gICAgaWNvbjogJ1x1RDgzRFx1REU4MCcsXG4gICAgYXBwZWFyYW5jZTpcbiAgICAgICdBbiBlbmVyZ2V0aWMgaW5kdXN0cmlhbC1zY2llbmNlIHZhbGxleSBjb21wbGV0ZSB3aXRoIHR3aW4tZG9tZSByZWFjdG9yIHNjYWxlcywgYSBidXN0bGluZyBjb2xvci1jb2RlZCByYWlsd2F5IHN3aXRjaHlhcmQsIGEgZ3VpbGQgY2FyZCBhcmVuYSwgYSBmb3JlbnNpY3Mgc3BvdC1wbGF0ZSBsYWIsIGEgZ2xvd2luZyBtb2xlIGJyaWRnZSwgYSByZXRyby1mdXR1cmlzdGljIHJvY2tldCBsYXVuY2hwYWQsIGFuIGlzb21ldHJpYyBtb2xlY3VsYXIgYmFrZXJ5LCBhIGdsYXNzIHN5bnRoZXNpcyBwbGFudCwgYW5kIGFuIGFsaWVuIG1ldGVvcml0ZSB2YXVsdC4nLFxuICAgIHN0YXJ0WDogNTM2MCxcbiAgICBlbmRYOiA3OTgwLFxuICAgIGFjY2VudENvbG9yOiAnI0Y1OUUwQicsXG4gICAgcGlsbENvbG9yOiAnI0ZGRjZERScsXG4gICAgZ3JvdW5kQ29sb3I6IDB4ZjRkZWMxLFxuICAgIGdyb3VuZFN0cmlwZUNvbG9yOiAweGU4Y2E5ZSxcbiAgICByb2FkQ29sb3I6IDB4YjhhODlhLFxuICAgIGhpbGxDb2xvcjogMHhkNGEzNzMsXG4gICAgd2F0ZXJDb2xvcjogMHgzZmE5YzksXG4gICAgaXNOaWdodDogZmFsc2UsXG4gICAgcmV3YXJkSGF0SWQ6ICdoYXRfcm9ja2V0X2NvbW1hbmRlcicsXG4gICAgcmV3YXJkSGF0TmFtZTogJ09yYml0YWwgQ29tbWFuZGVyIEhlbG0nLFxuICAgIHJld2FyZEhhdERlc2M6ICdBd2FyZGVkIGZvciBleHBsb3JpbmcgYWxsIDkgc3BhY2VzIGluIFJlYWN0aW9uICYgU3RvaWNoaW9tZXRyeSBZYXJkIScsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnR2FzIExhd3MgJiBTa3ktU2VhIEZyb250aWVyJyxcbiAgICBzaG9ydE5hbWU6ICdTa3ktU2VhIEZyb250aWVyJyxcbiAgICBpY29uOiAnXHVEODNDXHVERjg4JyxcbiAgICBhcHBlYXJhbmNlOlxuICAgICAgJ0EgZHJhbWF0aWMgdmVydGljYWwgYWR2ZW50dXJlIHpvbmUgc3RyZXRjaGluZyBmcm9tIGEgYmlvbHVtaW5lc2NlbnQgZGVlcC1zZWEgdHJlbmNoIGFuZCBzY3ViYSBwaWVyIHVwIGludG8gc3VubnkgY2xvdWQtZmlsbGVkIG1vdW50YWluIHBlYWtzIGFuZCBhIHRlcnJhY290dGEgTWFycyBncmVlbmhvdXNlIGRvbWUgcGVyY2hlZCBvbiBhIHJlZC1yb2NrIHBsYXRlYXUuJyxcbiAgICBzdGFydFg6IDc5ODAsXG4gICAgZW5kWDogOTM0MCxcbiAgICBhY2NlbnRDb2xvcjogJyMwRUE1RTknLFxuICAgIHBpbGxDb2xvcjogJyNFNUY3RkYnLFxuICAgIGdyb3VuZENvbG9yOiAweGQ5ZWVmNyxcbiAgICBncm91bmRTdHJpcGVDb2xvcjogMHhjMGUxZjAsXG4gICAgcm9hZENvbG9yOiAweGQ2OWY3ZSxcbiAgICBoaWxsQ29sb3I6IDB4OGNjN2Q5LFxuICAgIHdhdGVyQ29sb3I6IDB4MTY4YWFkLFxuICAgIGlzTmlnaHQ6IGZhbHNlLFxuICAgIHJld2FyZEhhdElkOiAnaGF0X2FieXNzYWxfaGVsbScsXG4gICAgcmV3YXJkSGF0TmFtZTogJ1NreS1TZWEgRXhwbG9yZXIgSGVsbScsXG4gICAgcmV3YXJkSGF0RGVzYzogJ0F3YXJkZWQgZm9yIGV4cGxvcmluZyBhbGwgNCBzcGFjZXMgaW4gR2FzIExhd3MgJiBTa3ktU2VhIEZyb250aWVyIScsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnU29sdXRpb25zLCBBY2lkcyAmIExhYiBSb3cnLFxuICAgIHNob3J0TmFtZTogJ0xhYiBSb3cnLFxuICAgIGljb246ICdcdUQ4M0VcdURERUEnLFxuICAgIGFwcGVhcmFuY2U6XG4gICAgICAnQSBjaGFybWluZyBzY2llbmNlIGJvdWxldmFyZCBsaW5lZCB3aXRoIGEgc3BhcmtsaW5nIGNyeXN0YWwgdGVhIGhvdXNlLCBhIHBhc3RlbCBjbGluaWNhbCBjbGVhbi1yb29tLCBhIHNub3d5IG1vdW50YWluIHdpbnRlciBkZXBvdCwgYSByYWluYm93IG5hdHVyZSBwb25kLCBhIGdsZWFtaW5nIGdsYXNzIHRpdHJhdGlvbiB0b3dlciwgYW5kIGEgYmlvbHVtaW5lc2NlbnQgbWljcm9zY29waWMgcGxhc21hIHR1bm5lbC4nLFxuICAgIHN0YXJ0WDogOTM0MCxcbiAgICBlbmRYOiAxMTE4MCxcbiAgICBhY2NlbnRDb2xvcjogJyMxMEI5ODEnLFxuICAgIHBpbGxDb2xvcjogJyNFNUZBRjInLFxuICAgIGdyb3VuZENvbG9yOiAweGUyZjVlYyxcbiAgICBncm91bmRTdHJpcGVDb2xvcjogMHhjY2VhZDksXG4gICAgcm9hZENvbG9yOiAweGM4ZDlkMixcbiAgICBoaWxsQ29sb3I6IDB4NzRjNjlkLFxuICAgIHdhdGVyQ29sb3I6IDB4MzhiNmIwLFxuICAgIGlzTmlnaHQ6IGZhbHNlLFxuICAgIHJld2FyZEhhdElkOiAnaGF0X3JhaW5ib3dfZ29nZ2xlcycsXG4gICAgcmV3YXJkSGF0TmFtZTogJ3BIIFJhaW5ib3cgR29nZ2xlcycsXG4gICAgcmV3YXJkSGF0RGVzYzogJ0F3YXJkZWQgZm9yIGV4cGxvcmluZyBhbGwgNiBzcGFjZXMgaW4gU29sdXRpb25zLCBBY2lkcyAmIExhYiBSb3chJyxcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIG5hbWU6ICdUaGVybW8sIEtpbmV0aWNzICYgRW5lcmd5IFBhcmsnLFxuICAgIHNob3J0TmFtZTogJ0VuZXJneSBQYXJrJyxcbiAgICBpY29uOiAnXHUyNkExJyxcbiAgICBhcHBlYXJhbmNlOlxuICAgICAgJ0FuIG91dGRvb3JzeS1tZWV0cy1oaWdoLXZvbHRhZ2Ugc2NpZW5jZSBwYXJrIGNvbWJpbmluZyBhIGNhbXBmaXJlIG1ldGFsbHVyZ3kgdGVudCwgYW4gYWxwaW5lIHRoZXJtYWwtZ2VhciBjYWJpbiwgYSBjYXJ0b2dyYXBoZXJcdTIwMTlzIGVudGhhbHB5IGxvZGdlLCBhIG5lb24gY29sbGlzaW9uIHNwZWVkd2F5LCBhIHB1bHNpbmcgZXF1aWxpYnJpdW0gcmVmaW5lcnksIGEgcG9ydGFibGUgYmF0dGVyeSBvdXRwb3N0LCBhbmQgYSBjb2FzdGFsIHN1c3BlbnNpb24gYnJpZGdlLicsXG4gICAgc3RhcnRYOiAxMTE4MCxcbiAgICBlbmRYOiAxMzI4MCxcbiAgICBhY2NlbnRDb2xvcjogJyNFRjQ0NDQnLFxuICAgIHBpbGxDb2xvcjogJyNGRkVCRUInLFxuICAgIGdyb3VuZENvbG9yOiAweGQ5ZWNkMCxcbiAgICBncm91bmRTdHJpcGVDb2xvcjogMHhjMmRmYjUsXG4gICAgcm9hZENvbG9yOiAweGE1OWI5NCxcbiAgICBoaWxsQ29sb3I6IDB4NTI5NDZiLFxuICAgIHdhdGVyQ29sb3I6IDB4MmI4Y2JlLFxuICAgIGlzTmlnaHQ6IGZhbHNlLFxuICAgIHJld2FyZEhhdElkOiAnaGF0X3ZvbHRhaWNfY3Jvd24nLFxuICAgIHJld2FyZEhhdE5hbWU6ICdWb2x0YWljIFNwYXJrIENyb3duJyxcbiAgICByZXdhcmRIYXREZXNjOiAnQXdhcmRlZCBmb3IgZXhwbG9yaW5nIGFsbCA3IHNwYWNlcyBpbiBUaGVybW8sIEtpbmV0aWNzICYgRW5lcmd5IFBhcmshJyxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIG5hbWU6ICdPcmdhbmljLCBOdWNsZWFyICYgR3JlZW4gSG9yaXpvbicsXG4gICAgc2hvcnROYW1lOiAnR3JlZW4gSG9yaXpvbicsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REY4NicsXG4gICAgYXBwZWFyYW5jZTpcbiAgICAgICdBIHNjZW5pYyBncmFuZC1maW5hbGUgaGVhZGxhbmQgZmVhdHVyaW5nIGEgc2xlZWsgY2FyYm9uLWNoYWluIGFzc2VtYmx5IGhpZ2h3YXksIGEgc3VubGl0IGJvdGFuaWNhbCBwZXJmdW1lcnkgZ3JlZW5ob3VzZSwgYSBjb2xvcmZ1bCBiZWFkLWFuZC1maWJlciBwb2x5bWVyIHN0dWRpbywgYSB3YXJtIGFyY2hhZW9sb2d5IG11c2V1bSwgYSBnbG93aW5nIENoZXJlbmtvdi1ibHVlIGNsZWFuLWVuZXJneSByZWFjdG9yLCBhIG1pZG5pZ2h0LXNreSBmaXJld29ya3MgYmFyZ2UsIGFuZCBhIHZpYnJhbnQgcml2ZXItdmFsbGV5IGVjby1yZXNjdWUgc3RhdGlvbi4nLFxuICAgIHN0YXJ0WDogMTMyODAsXG4gICAgZW5kWDogMTU0NjAsXG4gICAgYWNjZW50Q29sb3I6ICcjOEI1Q0Y2JyxcbiAgICBwaWxsQ29sb3I6ICcjRjJFQ0ZGJyxcbiAgICBncm91bmRDb2xvcjogMHgyYTMxNTQsXG4gICAgZ3JvdW5kU3RyaXBlQ29sb3I6IDB4MjMyOTQ4LFxuICAgIHJvYWRDb2xvcjogMHg0NTRlNzgsXG4gICAgaGlsbENvbG9yOiAweDM5NDU3NSxcbiAgICB3YXRlckNvbG9yOiAweDFiMjY0ZixcbiAgICBpc05pZ2h0OiB0cnVlLFxuICAgIHJld2FyZEhhdElkOiAnaGF0X2ZpcmV3b3Jrc19tYWVzdHJvJyxcbiAgICByZXdhcmRIYXROYW1lOiAnUXVhbnR1bSBGaXJld29ya3MgSGF0JyxcbiAgICByZXdhcmRIYXREZXNjOiAnQXdhcmRlZCBmb3IgZXhwbG9yaW5nIGFsbCA3IHNwYWNlcyBpbiBPcmdhbmljLCBOdWNsZWFyICYgR3JlZW4gSG9yaXpvbiEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gRElTVFJJQ1RTW0RJU1RSSUNUUy5sZW5ndGggLSAxXS5lbmRYO1xuXG5leHBvcnQgY29uc3QgUkFSRV9IQVRTOiBSYXJlSGF0RGVmW10gPSBESVNUUklDVFMubWFwKChkKSA9PiAoe1xuICBpZDogZC5yZXdhcmRIYXRJZCxcbiAgZGlzdHJpY3RJZDogZC5pZCxcbiAgbmFtZTogZC5yZXdhcmRIYXROYW1lLFxuICBkZXNjcmlwdGlvbjogZC5yZXdhcmRIYXREZXNjLFxuICBjb2xvcjogZC5hY2NlbnRDb2xvcixcbiAgYWNjZW50OiAnI0ZGRDE2NicsXG4gIGljb246IGQuaWNvbixcbn0pKTtcblxuZXhwb3J0IGNvbnN0IEFWQVRBUl9QUkVTRVRTOiBBdmF0YXJDb25maWdbXSA9IFtcbiAge1xuICAgIHByZXNldElkOiAnbWF5YScsXG4gICAgbmFtZTogJ01heWEnLFxuICAgIHNraW5Db2xvcjogJyNGNEMyOUYnLFxuICAgIGhhaXJDb2xvcjogJyM1QjNBMjknLFxuICAgIGhhaXJTdHlsZTogJ2JvYicsXG4gICAgY29hdENvbG9yOiAnI0ZGRkZGRicsXG4gICAgc2hpcnRDb2xvcjogJyMyRUM0QjYnLFxuICAgIGVxdWlwcGVkUmFyZUhhdDogbnVsbCxcbiAgfSxcbiAge1xuICAgIHByZXNldElkOiAnbGVvJyxcbiAgICBuYW1lOiAnTGVvJyxcbiAgICBza2luQ29sb3I6ICcjRDk5QjZDJyxcbiAgICBoYWlyQ29sb3I6ICcjMkQyNDM4JyxcbiAgICBoYWlyU3R5bGU6ICdzcGlreScsXG4gICAgY29hdENvbG9yOiAnI0ZGRjdFOCcsXG4gICAgc2hpcnRDb2xvcjogJyNGRjZCNkInLFxuICAgIGVxdWlwcGVkUmFyZUhhdDogbnVsbCxcbiAgfSxcbiAge1xuICAgIHByZXNldElkOiAncHJpeWEnLFxuICAgIG5hbWU6ICdQcml5YScsXG4gICAgc2tpbkNvbG9yOiAnI0E5NkI0MicsXG4gICAgaGFpckNvbG9yOiAnIzFFMUEyQicsXG4gICAgaGFpclN0eWxlOiAncGlndGFpbHMnLFxuICAgIGNvYXRDb2xvcjogJyNFOUY4RkYnLFxuICAgIHNoaXJ0Q29sb3I6ICcjOUI1REU1JyxcbiAgICBlcXVpcHBlZFJhcmVIYXQ6IG51bGwsXG4gIH0sXG4gIHtcbiAgICBwcmVzZXRJZDogJ3NhbScsXG4gICAgbmFtZTogJ1NhbScsXG4gICAgc2tpbkNvbG9yOiAnI0ZGRTBDNCcsXG4gICAgaGFpckNvbG9yOiAnI0Q5NzczNicsXG4gICAgaGFpclN0eWxlOiAnY3VybHknLFxuICAgIGNvYXRDb2xvcjogJyNGM0ZDRUInLFxuICAgIHNoaXJ0Q29sb3I6ICcjRjU5RTBCJyxcbiAgICBlcXVpcHBlZFJhcmVIYXQ6IG51bGwsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU0tJTl9TV0FUQ0hFUyA9IFsnI0ZGRTBDNCcsICcjRjRDMjlGJywgJyNEOTlCNkMnLCAnI0E5NkI0MicsICcjNzA0MjI5J107XG5leHBvcnQgY29uc3QgSEFJUl9TV0FUQ0hFUyA9IFsnIzJEMjQzOCcsICcjNUIzQTI5JywgJyNEOTc3MzYnLCAnI0U5QzQ2QScsICcjN0MzQUVEJywgJyNFMTFENDgnXTtcbmV4cG9ydCBjb25zdCBDT0FUX1NXQVRDSEVTID0gWycjRkZGRkZGJywgJyNFOUY4RkYnLCAnI0ZGRjNENicsICcjRkNFN0YzJywgJyNFQ0ZERjUnLCAnI0VERTlGRSddO1xuXG5jb25zdCBSQVdfU1BBQ0VTOiBPbWl0PFNwYWNlRGVmLCAnd29ybGRYJyB8ICd3b3JsZFknPltdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PSBESVNUUklDVCAxOiBNYXR0ZXIgJiBLaXRjaGVuIFRvd24gKDAxLTA1KSA9PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6IDEsXG4gICAgZGlzdHJpY3RJZDogMSxcbiAgICB0aXRsZTogJ0Zyb3N0ICYgU3RlYW0gRXhwcmVzcycsXG4gICAgc2hvcnRUaXRsZTogJ0Zyb3N0ICYgU3RlYW0nLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzAxJTIwZnJvc3QtYW5kLXN0ZWFtLWV4cHJlc3MvJyxcbiAgICBza2lsbEJhZGdlOiAnU3RhdGVzIG9mIE1hdHRlciAmIFBoYXNlIENoYW5nZXMnLFxuICAgIGdyYWRlTGFiZWw6ICdFbGVtZW50YXJ5LCBHMlx1MjAxM0c1JyxcbiAgICBncmFkZVRpZXJzOiBbJ2VsZW1lbnRhcnknXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgY2hlZXJmdWwganVuaW9yIGZhY3RvcnkgZW5naW5lZXIgd2VhcmluZyBvdmVyc2l6ZWQgaW5zdWxhdGVkIGdvZ2dsZXMgYW5kIG1pdHRlbnMuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ09wZXJhdGUgYSBtYWdpY2FsIGljZS1jcmVhbSBhbmQgdGVhIGZhY3Rvcnkgd2hlcmUgaW5ncmVkaWVudHMgbXVzdCBiZSBmcm96ZW4gaW50byBzb2xpZHMsIG1lbHRlZCBpbnRvIGxpcXVpZHMsIG9yIGJvaWxlZCBpbnRvIHN0ZWFtIHRvIHBhc3MgdGhyb3VnaCBzaGFwZWQgcGlwZXMgYW5kIGZ1bGZpbGwgY3VzdG9tZXIgb3JkZXJzLicsXG4gICAgYWNjZW50Q29sb3I6ICcjMzhCREY4JyxcbiAgICByb29mQ29sb3I6ICcjRkY4QTVCJyxcbiAgICB3YWxsQ29sb3I6ICcjRkZGNEU2JyxcbiAgICBhY2Nlc3Nvcnk6ICdnb2dnbGVzJyxcbiAgICBhbmltS2luZDogJ3N0ZWFtJyxcbiAgICBzdGlja2VyRW1vamk6ICdcdUQ4M0VcdUREQ0EnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgZGlzdHJpY3RJZDogMSxcbiAgICB0aXRsZTogJ1Npbmsgb3IgU2FpbCBTaGlweWFyZCcsXG4gICAgc2hvcnRUaXRsZTogJ1Npbmsgb3IgU2FpbCcsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvMDItc2luay1vci1zYWlsLXNoaXB5YXJkLycsXG4gICAgc2tpbGxCYWRnZTogJ01hc3MsIFZvbHVtZSAmIERlbnNpdHknLFxuICAgIGdyYWRlTGFiZWw6ICdFbGVtIC8gTWlkZGxlLCBHNFx1MjAxM0c3JyxcbiAgICBncmFkZVRpZXJzOiBbJ2VsZW1lbnRhcnknLCAnbWlkZGxlJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIHF1aXJreSBoYXJib3IgbWFzdGVyIGNhcnJ5aW5nIGEgYnJhc3MgY2xpcGJvYXJkIGFuZCB3YXRlcnByb29mIGJvb3RzLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdEZXNpZ24gY2FyZ28gYmFyZ2VzIG91dCBvZiB3b29kLCBjb3JrLCBhbHVtaW51bSwgYW5kIHN0ZWVsIGJsb2NrcyB0byBoYXVsIGhlYXZ5IGNyYXRlcyBhY3Jvc3MgYSBoYXJib3Igd2l0aG91dCBzaW5raW5nIGJlbG93IHRoZSBQbGltc29sbCB3YXRlcmxpbmUuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMwMjg0QzcnLFxuICAgIHJvb2ZDb2xvcjogJyNFNzZGNTEnLFxuICAgIHdhbGxDb2xvcjogJyNFMEYyRkUnLFxuICAgIGFjY2Vzc29yeTogJ2hhcmJvcl9jYXAnLFxuICAgIGFuaW1LaW5kOiAnYm9iYmluZycsXG4gICAgc3RpY2tlckVtb2ppOiAnXHUyNjkzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIGRpc3RyaWN0SWQ6IDEsXG4gICAgdGl0bGU6ICdQb3Rpb24gRmlsdGVyIFBhbnRyeScsXG4gICAgc2hvcnRUaXRsZTogJ1BvdGlvbiBQYW50cnknLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzAzLWFsY2hlbWlzdC1zaWZ0LWFuZC1icmV3LycsXG4gICAgc2tpbGxCYWRnZTogJ1NlcGFyYXRpbmcgTWl4dHVyZXMgXHUyMDE0IEZpbHRyYXRpb24sIE1hZ25ldGlzbSwgRXZhcG9yYXRpb24gJiBTaWV2aW5nJyxcbiAgICBncmFkZUxhYmVsOiAnRWxlbSAvIE1pZGRsZSwgRzNcdTIwMTNHNicsXG4gICAgZ3JhZGVUaWVyczogWydlbGVtZW50YXJ5JywgJ21pZGRsZSddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBuaW1ibGUgYXBwcmVudGljZSBhcG90aGVjYXJ5IHdpdGggYSBiZWx0IG9mIG1pbmlhdHVyZSBsYWIgdG9vbHMuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ1B1cmlmeSBjb250YW1pbmF0ZWQgYWxjaGVtaXN0IGluZ3JlZGllbnRzIG1peGVkIHdpdGggaXJvbiBmaWxpbmdzLCBwZWJibGVzLCBzYW5kLCBhbmQgZGlzc29sdmVkIHNhbHQgYmVmb3JlIHRoZSByb3lhbCBpbnNwZWN0aW9uIGJlbGwgcmluZ3MuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNBODU1RjcnLFxuICAgIHJvb2ZDb2xvcjogJyM2RDRDOTEnLFxuICAgIHdhbGxDb2xvcjogJyNGREVDQzgnLFxuICAgIGFjY2Vzc29yeTogJ2Fwb3RoZWNhcnlfaGF0JyxcbiAgICBhbmltS2luZDogJ2J1YmJsZXMnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1MjY5N1x1RkUwRicsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBkaXN0cmljdElkOiAxLFxuICAgIHRpdGxlOiAnS2l0Y2hlbiBBbGNoZW15OiBQaHlzaWNhbCBvciBDaGVtaWNhbD8nLFxuICAgIHNob3J0VGl0bGU6ICdLaXRjaGVuIEFsY2hlbXknLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzA0LWtpdGNoZW4tYWxjaGVteS1jYWZlLycsXG4gICAgc2tpbGxCYWRnZTogJ0lkZW50aWZ5aW5nIFBoeXNpY2FsIHZzLiBDaGVtaWNhbCBDaGFuZ2VzJyxcbiAgICBncmFkZUxhYmVsOiAnTWlkZGxlIFNjaWVuY2UsIEc1XHUyMDEzRzgnLFxuICAgIGdyYWRlVGllcnM6IFsnZWxlbWVudGFyeScsICdtaWRkbGUnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgZmFzdC1tb3ZpbmcgY3VsaW5hcnkgc2NpZW50aXN0IGluIGEgY2hlZiBoYXQgYW5kIGxhYiBjb2F0LicsXG4gICAgY29uY2VwdDpcbiAgICAgICdSdW4gYSBzY2llbmNlLXRoZW1lZCBzdHJlZXQgY2FmXHUwMEU5IHdoZXJlIGRpbmVycyBvcmRlciBlaXRoZXIgcmV2ZXJzaWJsZSBwaHlzaWNhbCBzbmFja3MgKHNsaWNlZCBmcnVpdCwgbWVsdGVkIGJ1dHRlciwgbWl4ZWQgc2FsYWQpIG9yIGlycmV2ZXJzaWJsZSBjaGVtaWNhbCBkaXNoZXMgKGNhcmFtZWxpemVkIHN1Z2FyLCBiYWtlZCBicmVhZCwgZml6enkgYmFraW5nLXNvZGEgbGVtb25hZGUpLicsXG4gICAgYWNjZW50Q29sb3I6ICcjRjk3MzE2JyxcbiAgICByb29mQ29sb3I6ICcjRkY1OTVFJyxcbiAgICB3YWxsQ29sb3I6ICcjRkZGOURCJyxcbiAgICBhY2Nlc3Nvcnk6ICdjaGVmX2hhdCcsXG4gICAgYW5pbUtpbmQ6ICdzdGVhbScsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNDXHVERjczJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGRpc3RyaWN0SWQ6IDEsXG4gICAgdGl0bGU6ICdQYXJ0aWNsZSBCb3VuY2UgQXJlbmEnLFxuICAgIHNob3J0VGl0bGU6ICdQYXJ0aWNsZSBCb3VuY2UnLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzA1LXRoZXJtYWwtcGFydGljbGUtYm91bmNlLycsXG4gICAgc2tpbGxCYWRnZTogJ1BhcnRpY2xlIE1vdGlvbiAmIFRoZXJtYWwgRW5lcmd5JyxcbiAgICBncmFkZUxhYmVsOiAnTWlkZGxlIFNjaWVuY2UsIEc2XHUyMDEzRzgnLFxuICAgIGdyYWRlVGllcnM6IFsnbWlkZGxlJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIGdsb3dpbmcgbmFuby1kcm9uZSBmbG9hdGluZyBpbnNpZGUgYSBnbGFzcyByZWFjdGlvbiBjaGFtYmVyLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdHdWlkZSBhIHN3YXJtIG9mIG1pY3Jvc2NvcGljIGF0b21zIHRocm91Z2ggb2JzdGFjbGUgY2hhbWJlcnMgYnkgYWRqdXN0aW5nIHRlbXBlcmF0dXJlIGFuZCBjb250YWluZXIgdm9sdW1lIHRvIHRyaWdnZXIgZXhwYW5zaW9uLCBjb250cmFjdGlvbiwgb3IgcGhhc2UgdHJhbnNpdGlvbnMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMwNkI2RDQnLFxuICAgIHJvb2ZDb2xvcjogJyMzMzQxNTUnLFxuICAgIHdhbGxDb2xvcjogJyMxRTI5M0InLFxuICAgIGFjY2Vzc29yeTogJ2Ryb25lX2FudGVubmEnLFxuICAgIGFuaW1LaW5kOiAnbmVvbicsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNDXHVERjIxXHVGRTBGJyxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PSBESVNUUklDVCAyOiBBdG9taWMgJiBQZXJpb2RpYyBIZWlnaHRzICgwNi0xMCkgPT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiA2LFxuICAgIGRpc3RyaWN0SWQ6IDIsXG4gICAgdGl0bGU6ICdTdWJhdG9taWMgRm9yZ2UnLFxuICAgIHNob3J0VGl0bGU6ICdTdWJhdG9taWMgRm9yZ2UnLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzA2LXN1YmF0b21pYy1mb3JnZS8nLFxuICAgIHNraWxsQmFkZ2U6ICdBdG9taWMgU3RydWN0dXJlIFx1MjAxNCBQcm90b25zLCBOZXV0cm9ucyAmIEVsZWN0cm9ucycsXG4gICAgZ3JhZGVMYWJlbDogJ01pZGRsZSAvIEhTLCBHN1x1MjAxM0cxMCcsXG4gICAgZ3JhZGVUaWVyczogWydtaWRkbGUnLCAnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBob2xvZ3JhcGhpYyBxdWFudHVtIHRlY2huaWNpYW4gb3BlcmF0aW5nIG1hZ25ldGljIHRvbmdzLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdBc3NlbWJsZSBzdGFibGUgdGFyZ2V0IGF0b21zIGluc2lkZSBhIGNvc21pYyBwYXJ0aWNsZSBhY2NlbGVyYXRvciBieSBsb2FkaW5nIGV4YWN0IGNvdW50cyBvZiBwcm90b25zLCBuZXV0cm9ucywgYW5kIGVsZWN0cm9ucyBiZWZvcmUgdGhlIGNvbnRhaW5tZW50IHJpbmcgZGVzdGFiaWxpemVzLicsXG4gICAgYWNjZW50Q29sb3I6ICcjMjJEM0VFJyxcbiAgICByb29mQ29sb3I6ICcjNEY0NkU1JyxcbiAgICB3YWxsQ29sb3I6ICcjRTBFN0ZGJyxcbiAgICBhY2Nlc3Nvcnk6ICdxdWFudHVtX3Zpc29yJyxcbiAgICBhbmltS2luZDogJ29yYml0JyxcbiAgICBzdGlja2VyRW1vamk6ICdcdTI2OUJcdUZFMEYnLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgZGlzdHJpY3RJZDogMixcbiAgICB0aXRsZTogJ0lzb3RvcGUgVmF1bHQnLFxuICAgIHNob3J0VGl0bGU6ICdJc290b3BlIFZhdWx0JyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8wNy1pc290b3BlLXZhdWx0LycsXG4gICAgc2tpbGxCYWRnZTogJ0lzb3RvcGVzLCBBdG9taWMgTWFzcyAmIEF2ZXJhZ2UgQXRvbWljIE1hc3MnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEc5XHUyMDEzRzExJyxcbiAgICBncmFkZVRpZXJzOiBbJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgZm9yZW5zaWMgcmFkaW9jaGVtaXN0IHdpdGggYSBtYWduaWZ5aW5nIHZpc29yLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdDYWxpYnJhdGUgYSBtdXNldW1cdTIwMTlzIG1hc3Mgc3BlY3Ryb21ldGVyIHZhdWx0IGJ5IG1peGluZyBuYXR1cmFsIGlzb3RvcGVzIG9mIGFuIGVsZW1lbnQgdG8gbWF0Y2ggdGhlIGV4YWN0IGF2ZXJhZ2UgYXRvbWljIG1hc3MgcHJpbnRlZCBvbiB0aGUgcGVyaW9kaWMgdmF1bHQgZG9vci4nLFxuICAgIGFjY2VudENvbG9yOiAnI0Q5NzcwNicsXG4gICAgcm9vZkNvbG9yOiAnIzBGNzY2RScsXG4gICAgd2FsbENvbG9yOiAnI0NDRkJGMScsXG4gICAgYWNjZXNzb3J5OiAnbWFnbmlmeWluZ192aXNvcicsXG4gICAgYW5pbUtpbmQ6ICdzcGFya2xlJyxcbiAgICBzdGlja2VyRW1vamk6ICdcdTI2OTZcdUZFMEYnLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgZGlzdHJpY3RJZDogMixcbiAgICB0aXRsZTogJ1BlcmlvZGljIENpdHkgUGxhbm5lcicsXG4gICAgc2hvcnRUaXRsZTogJ1BlcmlvZGljIENpdHknLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzA4LXBlcmlvZGljLWNpdHktcGxhbm5lci8nLFxuICAgIHNraWxsQmFkZ2U6ICdQZXJpb2RpYyBUYWJsZSBPcmdhbml6YXRpb24gXHUyMDE0IEdyb3VwcywgUGVyaW9kcyAmIEZhbWlsaWVzJyxcbiAgICBncmFkZUxhYmVsOiAnTWlkZGxlIC8gSFMsIEc3XHUyMDEzRzEwJyxcbiAgICBncmFkZVRpZXJzOiBbJ21pZGRsZScsICdoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBbiBlY2NlbnRyaWMgdXJiYW4gYXJjaGl0ZWN0IHdlYXJpbmcgYSBwZXJpb2RpYy10YWJsZSBzY2FyZi4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnUmVidWlsZCBhIHNjcmFtYmxlZCBQZXJpb2RpYyBDaXR5IHdoZXJlIGVsZW1lbnQgcmVzaWRlbnRzIChBbGthbGkgTWV0YWxzLCBIYWxvZ2VucywgTm9ibGUgR2FzZXMsIFRyYW5zaXRpb24gTWV0YWxzKSByZWZ1c2UgdG8gbW92ZSBpbiB1bmxlc3MgcGxhY2VkIGluIHRoZWlyIGV4YWN0IG5laWdoYm9yaG9vZCBhbmQgZmxvb3IuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNFQzQ4OTknLFxuICAgIHJvb2ZDb2xvcjogJyM4QjVDRjYnLFxuICAgIHdhbGxDb2xvcjogJyNGNUYzRkYnLFxuICAgIGFjY2Vzc29yeTogJ3BlcmlvZGljX3NjYXJmJyxcbiAgICBhbmltS2luZDogJ3NwYXJrbGUnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzQ1x1REZEOVx1RkUwRicsXG4gIH0sXG4gIHtcbiAgICBpZDogOSxcbiAgICBkaXN0cmljdElkOiAyLFxuICAgIHRpdGxlOiAnVHJlbmQgQ2xpbWJlcjogQXRvbWljIFJhZGl1cyAmIElvbml6YXRpb24nLFxuICAgIHNob3J0VGl0bGU6ICdUcmVuZCBDbGltYmVyJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8wOS1wZXJpb2RpYy1wZWFrLW5hdmlnYXRvci8nLFxuICAgIHNraWxsQmFkZ2U6ICdQZXJpb2RpYyBUcmVuZHMgXHUyMDE0IEF0b21pYyBSYWRpdXMsIElvbml6YXRpb24gRW5lcmd5ICYgRWxlY3Ryb25lZ2F0aXZpdHknLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIGNvbXBhY3QgdHJhY2tlZCBleHBsb3JhdGlvbiByb3ZlciB3aXRoIGEgZ2xvd2luZyBzcGVjdHJvbWV0ZXIgZGlzaC4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnUGlsb3QgYSBob3Zlci1yb3ZlciBhY3Jvc3MgYSAzRCB0ZXJyYWluIG1vZGVsZWQgYWZ0ZXIgdGhlIFBlcmlvZGljIFRhYmxlIHdoZXJlIGVsZXZhdGlvbiByZXByZXNlbnRzIGlvbml6YXRpb24gZW5lcmd5IG9yIGF0b21pYyByYWRpdXMsIGNvbGxlY3RpbmcgZW5lcmd5IGNyeXN0YWxzIGFsb25nIGxlZ2FsIGFzY2VuZGluZyBvciBkZXNjZW5kaW5nIHBhdGhzLicsXG4gICAgYWNjZW50Q29sb3I6ICcjMTRCOEE2JyxcbiAgICByb29mQ29sb3I6ICcjMEVBNUU5JyxcbiAgICB3YWxsQ29sb3I6ICcjRTBGMkZFJyxcbiAgICBhY2Nlc3Nvcnk6ICdyb3Zlcl9kaXNoJyxcbiAgICBhbmltS2luZDogJ3NwYXJrbGUnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1MjZGMFx1RkUwRicsXG4gIH0sXG4gIHtcbiAgICBpZDogMTAsXG4gICAgZGlzdHJpY3RJZDogMixcbiAgICB0aXRsZTogJ0VsZWN0cm9uIFNoZWxsIEFyY2hpdGVjdCcsXG4gICAgc2hvcnRUaXRsZTogJ0VsZWN0cm9uIEhvdGVsJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8xMC1xdWFudHVtLWhvdGVsLWNvbmNpZXJnZS8nLFxuICAgIHNraWxsQmFkZ2U6IFwiRWxlY3Ryb24gQ29uZmlndXJhdGlvbnMgJiBPcmJpdGFsIEZpbGxpbmcgXHUyMDE0IEF1ZmJhdSwgUGF1bGkgJiBIdW5kJ3MgUnVsZXNcIixcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHMTBcdTIwMTNHMTInLFxuICAgIGdyYWRlVGllcnM6IFsnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBzaGFycC1kcmVzc2VkIHF1YW50dW0gaG90ZWwgY29uY2llcmdlIHdpdGggYSBnbG93aW5nIGtleSByaW5nLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdDaGVjayBxdWFudHVtIGd1ZXN0cyBpbnRvIGFuIG9yYml0YWwgaG90ZWwgKDFzLCAycywgMnAsIDNzLCAzcCwgNHMsIDNkKSBmb2xsb3dpbmcgc3RyaWN0IHNwaW4tcGFpcmluZyBhbmQgbG93ZXN0LWVuZXJneSBmbG9vciBydWxlcyBiZWZvcmUgdGhlIGVuZXJneSBtZXRlciBvdmVybG9hZHMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNGNTlFMEInLFxuICAgIHJvb2ZDb2xvcjogJyM2MzY2RjEnLFxuICAgIHdhbGxDb2xvcjogJyNGRUYzQzcnLFxuICAgIGFjY2Vzc29yeTogJ2NvbmNpZXJnZV9jYXAnLFxuICAgIGFuaW1LaW5kOiAnb3JiaXQnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzQ1x1REZFOCcsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gRElTVFJJQ1QgMzogQm9uZGluZyAmIE1vbGVjdWxhciBQbGF6YSAoMTEtMTcpID09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogMTEsXG4gICAgZGlzdHJpY3RJZDogMyxcbiAgICB0aXRsZTogJ0lvbiBNYXRjaG1ha2VyJyxcbiAgICBzaG9ydFRpdGxlOiAnSW9uIE1hdGNobWFrZXInLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzExLWlvbi1tYXRjaG1ha2VyLycsXG4gICAgc2tpbGxCYWRnZTogJ0lvbmljIEJvbmRpbmcgJiBGb3JtdWxhIFdyaXRpbmcnLFxuICAgIGdyYWRlTGFiZWw6ICdNaWRkbGUgLyBIUywgRzhcdTIwMTNHMTEnLFxuICAgIGdyYWRlVGllcnM6IFsnbWlkZGxlJywgJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgY3J5c3RhbGxpbmUgbWF0Y2htYWtlciBzcHJpdGUgaG9sZGluZyBhIGdsb3dpbmcgY2hhcmdlLW1ldGVyIHdhbmQuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ1BhaXIgbG9uZWx5IG1ldGFsIGNhdGlvbnMgYW5kIG5vbm1ldGFsIGFuaW9ucyBvbiBhIGNyeXN0YWwgZGFuY2UgZmxvb3Igc28gZXZlcnkgY29tcG91bmQgcmVhY2hlcyBhbiBleGFjdCBuZXQgY2hhcmdlIG9mIHplcm8uJyxcbiAgICBhY2NlbnRDb2xvcjogJyNFQzQ4OTknLFxuICAgIHJvb2ZDb2xvcjogJyNCRTE4NUQnLFxuICAgIHdhbGxDb2xvcjogJyNGQ0U3RjMnLFxuICAgIGFjY2Vzc29yeTogJ2NyeXN0YWxfd2FuZCcsXG4gICAgYW5pbUtpbmQ6ICdzcGFya2xlJyxcbiAgICBzdGlja2VyRW1vamk6ICdcdUQ4M0RcdURDOEUnLFxuICB9LFxuICB7XG4gICAgaWQ6IDEyLFxuICAgIGRpc3RyaWN0SWQ6IDMsXG4gICAgdGl0bGU6ICdDb3ZhbGVudCBUdWctb2YtV2FyJyxcbiAgICBzaG9ydFRpdGxlOiAnQ292YWxlbnQgVHVnJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8xMi1ib25kaW5nLXR1Zy1vZi13YXIvJyxcbiAgICBza2lsbEJhZGdlOiAnQ292YWxlbnQgQm9uZGluZywgRWxlY3Ryb25lZ2F0aXZpdHkgJiBCb25kIFBvbGFyaXR5JyxcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHOVx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIG1vbGVjdWxhciB0ZXRoZXItb3BlcmF0b3IgZ2xpZGluZyBiZXR3ZWVuIGF0b21pYyBjb3Jlcy4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnU3RhYmlsaXplIGZyYWdpbGUgbW9sZWN1bGVzIGJ5IHBhaXJpbmcgbm9ubWV0YWwgYXRvbXMgaW50byBzaW5nbGUsIGRvdWJsZSwgb3IgdHJpcGxlIHNoYXJlZCBib25kcyB3aGlsZSBiYWxhbmNpbmcgZWxlY3Ryb25lZ2F0aXZpdHkgcHVsbCBhY3Jvc3MgdGhlIGJvbmQgYXhpcy4nLFxuICAgIGFjY2VudENvbG9yOiAnIzA2QjZENCcsXG4gICAgcm9vZkNvbG9yOiAnIzI1NjNFQicsXG4gICAgd2FsbENvbG9yOiAnI0RCRUFGRScsXG4gICAgYWNjZXNzb3J5OiAndGV0aGVyX3Zpc29yJyxcbiAgICBhbmltS2luZDogJ29yYml0JyxcbiAgICBzdGlja2VyRW1vamk6ICdcdUQ4M0VcdURERjInLFxuICB9LFxuICB7XG4gICAgaWQ6IDEzLFxuICAgIGRpc3RyaWN0SWQ6IDMsXG4gICAgdGl0bGU6ICdMZXdpcyBEb3QgQ2lyY3VpdCcsXG4gICAgc2hvcnRUaXRsZTogJ0xld2lzIENpcmN1aXQnLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzEzLWxld2lzLWRvdC1jaXJjdWl0LycsXG4gICAgc2tpbGxCYWRnZTogJ0RyYXdpbmcgTGV3aXMgRG90IFN0cnVjdHVyZXMgJiBGb3JtYWwgQ2hhcmdlJyxcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHMTBcdTIwMTNHMTInLFxuICAgIGdyYWRlVGllcnM6IFsnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBwcmVjaXNpb24gbWljcm8tY2lyY3VpdCBkcmFmdGVyIHdpdGggYSBsdW1pbm91cyBzdHlsdXMuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ1dpcmUgdW5zdGFibGUgbW9sZWN1bGFyIGJsdWVwcmludHMgaW50byB2YWxpZCBMZXdpcyBzdHJ1Y3R1cmVzIHNvIHRoZXkgY2FuIHBhc3Mgc3RydWN0dXJhbCBpbnNwZWN0aW9uIHdpdGhvdXQgc3RyYXkgbG9uZSBwYWlycyBvciBicm9rZW4gb2N0ZXRzLicsXG4gICAgYWNjZW50Q29sb3I6ICcjMTRCOEE2JyxcbiAgICByb29mQ29sb3I6ICcjMUUzQThBJyxcbiAgICB3YWxsQ29sb3I6ICcjMTcyNTU0JyxcbiAgICBhY2Nlc3Nvcnk6ICdkcmFmdGVyX2JlcmV0JyxcbiAgICBhbmltS2luZDogJ25lb24nLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRFx1RENEMCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMTQsXG4gICAgZGlzdHJpY3RJZDogMyxcbiAgICB0aXRsZTogJ1NoYXBlIFNoaWZ0ZXI6IFZTRVBSIDNEIExhYicsXG4gICAgc2hvcnRUaXRsZTogJ1ZTRVBSIDNEIExhYicsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvMTQtdnNlcHItc2hhcGUtc2hpZnRlci8nLFxuICAgIHNraWxsQmFkZ2U6ICdNb2xlY3VsYXIgR2VvbWV0cnkgJiBWU0VQUiBUaGVvcnknLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIGhvdmVyaW5nIGdlb21ldHJpYyBkcm9uZSBtYW5pcHVsYXRpbmcgbWFnbmV0aWMgc3BoZXJlcyBpbiAzRCBzcGFjZS4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnRml0IDNEIG1vbGVjdWxlcyB0aHJvdWdoIGdlb21ldHJpYyBsb2NrIGdhdGVzIChsaW5lYXIsIHRyaWdvbmFsIHBsYW5hciwgdGV0cmFoZWRyYWwsIHRyaWdvbmFsIHB5cmFtaWRhbCwgYmVudCkgYnkgYWRkaW5nIGJvbmRpbmcgYXRvbXMgYW5kIGludmlzaWJsZSBsb25lIHBhaXJzIHRoYXQgcHVzaCBib25kcyBhcGFydC4nLFxuICAgIGFjY2VudENvbG9yOiAnIzhCNUNGNicsXG4gICAgcm9vZkNvbG9yOiAnI0E4NTVGNycsXG4gICAgd2FsbENvbG9yOiAnI0ZGRkZGRicsXG4gICAgYWNjZXNzb3J5OiAnZ2VvbWV0cnlfaGFsbycsXG4gICAgYW5pbUtpbmQ6ICdvcmJpdCcsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNEXHVERDM3JyxcbiAgfSxcbiAge1xuICAgIGlkOiAxNSxcbiAgICBkaXN0cmljdElkOiAzLFxuICAgIHRpdGxlOiAnUG9sYXJpdHkgQ291cmllcicsXG4gICAgc2hvcnRUaXRsZTogJ1BvbGFyaXR5IENvdXJpZXInLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzE1LW1vbGVjdWxhci1jb3VyaWVyLycsXG4gICAgc2tpbGxCYWRnZTogJ0ludGVybW9sZWN1bGFyIEZvcmNlcyBcdTIwMTQgRGlzcGVyc2lvbiwgRGlwb2xlLURpcG9sZSAmIEh5ZHJvZ2VuIEJvbmRpbmcnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIGJvdW5jeSB3YXRlci1kcm9wbGV0IGNvdXJpZXIgd2VhcmluZyBhIHRpbnkgYmFja3BhY2suJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ0RlbGl2ZXIgY2FyZ28gZHJvcGxldHMgYWNyb3NzIHZlcnRpY2FsIGxhYiB3YWxscyBhbmQgYm9pbGluZy1wb2ludCB2ZW50cyBieSB0dW5pbmcgaW50ZXJtb2xlY3VsYXIgc3RpY2tpbmVzcyBiZXR3ZWVuIG1vbGVjdWxlcy4nLFxuICAgIGFjY2VudENvbG9yOiAnIzM4QkRGOCcsXG4gICAgcm9vZkNvbG9yOiAnIzAyODRDNycsXG4gICAgd2FsbENvbG9yOiAnI0YwRjlGRicsXG4gICAgYWNjZXNzb3J5OiAnY291cmllcl9jYXAnLFxuICAgIGFuaW1LaW5kOiAnYnViYmxlcycsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNEXHVEQ0E3JyxcbiAgfSxcbiAge1xuICAgIGlkOiAxNixcbiAgICBkaXN0cmljdElkOiAzLFxuICAgIHRpdGxlOiAnTWV0YWxsaWMgU2VhIENvbmR1Y3RvcicsXG4gICAgc2hvcnRUaXRsZTogJ01ldGFsbGljIEZvcmdlJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8xNi1tZXRhbGxpYy1zZWEtY29uZHVjdG9yLycsXG4gICAgc2tpbGxCYWRnZTogJ01ldGFsbGljIEJvbmRpbmcgJiBQcm9wZXJ0aWVzIG9mIEFsbG95cycsXG4gICAgZ3JhZGVMYWJlbDogJ0hTIENoZW1pc3RyeSwgRzlcdTIwMTNHMTEnLFxuICAgIGdyYWRlVGllcnM6IFsnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBmdXR1cmlzdGljIGJsYWNrc21pdGggd2l0aCBnbG93aW5nIG1hZ25ldGljIHRvbmdzLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdGb3JnZSBjdXN0b20gbWV0YWwgYWxsb3lzIChwdXJlIGNvcHBlciwgYnJvbnplLCBzdGVlbCkgdGhhdCBzdXJ2aXZlIGFudmlsIGhhbW1lciBzdHJpa2VzIHdoaWxlIHN0aWxsIGNvbmR1Y3RpbmcgZWxlY3RyaWNpdHkgdGhyb3VnaCBhIHNlYSBvZiBkZWxvY2FsaXplZCBlbGVjdHJvbnMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNFQTU4MEMnLFxuICAgIHJvb2ZDb2xvcjogJyNCNDUzMDknLFxuICAgIHdhbGxDb2xvcjogJyNGRUQ3QUEnLFxuICAgIGFjY2Vzc29yeTogJ3NtaXRoX2dvZ2dsZXMnLFxuICAgIGFuaW1LaW5kOiAnZmxhbWUnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1MjY5Mlx1RkUwRicsXG4gIH0sXG4gIHtcbiAgICBpZDogMTcsXG4gICAgZGlzdHJpY3RJZDogMyxcbiAgICB0aXRsZTogJ05vbWVuY2xhdHVyZSBEZXRlY3RpdmUnLFxuICAgIHNob3J0VGl0bGU6ICdQb3J0IEluc3BlY3RvcicsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvMTctcG9ydC1pbnNwZWN0b3IvJyxcbiAgICBza2lsbEJhZGdlOiAnTmFtaW5nIElvbmljICYgQ292YWxlbnQgQ29tcG91bmRzJyxcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHOVx1MjAxM0cxMScsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIHNoYXJwLWV5ZWQgY3VzdG9tcyBpbnNwZWN0b3IgaG9sZGluZyBhIGNoZW1pY2FsIGhhbmRib29rIGFuZCBydWJiZXIgc3RhbXAuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ0luc3BlY3QgbWlzbGFiZWxlZCBjaGVtaWNhbCBzaGlwcGluZyBjcmF0ZXMgYXQgYSBidXN5IHBvcnQgYmVmb3JlIGhhemFyZG91cyBjb21wb3VuZHMgZ2V0IGxvYWRlZCBvbnRvIHRoZSB3cm9uZyBmcmVpZ2h0ZXJzLicsXG4gICAgYWNjZW50Q29sb3I6ICcjRDk3NzA2JyxcbiAgICByb29mQ29sb3I6ICcjOTI0MDBFJyxcbiAgICB3YWxsQ29sb3I6ICcjRkVGM0M3JyxcbiAgICBhY2Nlc3Nvcnk6ICdpbnNwZWN0b3JfY2FwJyxcbiAgICBhbmltS2luZDogJ2JvYmJpbmcnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRFx1RENFNicsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gRElTVFJJQ1QgNDogUmVhY3Rpb24gJiBTdG9pY2hpb21ldHJ5IFlhcmQgKDE4LTI2KSA9PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6IDE4LFxuICAgIGRpc3RyaWN0SWQ6IDQsXG4gICAgdGl0bGU6ICdFcXVhdGlvbiBTY2FsZXM6IE5vdCBPbmUgQXRvbSBMb3N0JyxcbiAgICBzaG9ydFRpdGxlOiAnRXF1YXRpb24gU2NhbGVzJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8xOC1lcXVhdGlvbi1zY2FsZXMvJyxcbiAgICBza2lsbEJhZGdlOiAnQ29uc2VydmF0aW9uIG9mIE1hc3MgJiBCYWxhbmNpbmcgQ2hlbWljYWwgRXF1YXRpb25zJyxcbiAgICBncmFkZUxhYmVsOiAnTWlkZGxlIC8gSFMsIEc4XHUyMDEzRzExJyxcbiAgICBncmFkZVRpZXJzOiBbJ21pZGRsZScsICdoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIG1ldGljdWxvdXMgcmVhY3RvciBvcGVyYXRvciB0dXJuaW5nIGJyYXNzIGRpYWwgd2hlZWxzLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdLZWVwIGEgdHdpbi1jaGFtYmVyIHJlYWN0b3IgcGVyZmVjdGx5IGxldmVsIGJ5IGRpYWxpbmcgaW50ZWdlciBjb2VmZmljaWVudHMgdW50aWwgZXZlcnkgZWxlbWVudCBvbiB0aGUgcmVhY3RhbnQgcGFuIGV4YWN0bHkgZXF1YWxzIHRoZSBwcm9kdWN0IHBhbi4nLFxuICAgIGFjY2VudENvbG9yOiAnI0Y1OUUwQicsXG4gICAgcm9vZkNvbG9yOiAnI0I0NTMwOScsXG4gICAgd2FsbENvbG9yOiAnI0ZGRkJFQicsXG4gICAgYWNjZXNzb3J5OiAncmVhY3Rvcl9oZWxtJyxcbiAgICBhbmltS2luZDogJ2J1YmJsZXMnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1MjY5Nlx1RkUwRicsXG4gIH0sXG4gIHtcbiAgICBpZDogMTksXG4gICAgZGlzdHJpY3RJZDogNCxcbiAgICB0aXRsZTogJ1JlYWN0aW9uIENsYXNzaWZpZXIgRXhwcmVzcycsXG4gICAgc2hvcnRUaXRsZTogJ1JlYWN0aW9uIEV4cHJlc3MnLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzE5LW1vbGVjdWxhci1zd2l0Y2h5YXJkLycsXG4gICAgc2tpbGxCYWRnZTpcbiAgICAgICdDbGFzc2lmeWluZyBDaGVtaWNhbCBSZWFjdGlvbnMgXHUyMDE0IFN5bnRoZXNpcywgRGVjb21wb3NpdGlvbiwgU2luZ2xlL0RvdWJsZSBSZXBsYWNlbWVudCAmIENvbWJ1c3Rpb24nLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEc5XHUyMDEzRzExJyxcbiAgICBncmFkZVRpZXJzOiBbJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgcmFpbHdheSBzaWduYWwgb3BlcmF0b3IgaW4gYSBnbGFzcyBjb250cm9sIHRvd2VyIG92ZXJsb29raW5nIGZpdmUgZ2xvd2luZyBiYXlzLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdTd2l0Y2ggcmFpbHdheSB0cmFja3MgaW4gYSBjaGVtaWNhbCByZWZpbmVyeSBzbyBpbmNvbWluZyByZWFjdGlvbiByYWlsY2FycyBlbnRlciB0aGUgY29ycmVjdCBwcm9jZXNzaW5nIGJheSBiZWZvcmUgY29sbGlkaW5nLicsXG4gICAgYWNjZW50Q29sb3I6ICcjRUY0NDQ0JyxcbiAgICByb29mQ29sb3I6ICcjREMyNjI2JyxcbiAgICB3YWxsQ29sb3I6ICcjRkVFMkUyJyxcbiAgICBhY2Nlc3Nvcnk6ICdyYWlsd2F5X2NhcCcsXG4gICAgYW5pbUtpbmQ6ICdzdGVhbScsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNEXHVERTgyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyMCxcbiAgICBkaXN0cmljdElkOiA0LFxuICAgIHRpdGxlOiAnQWN0aXZpdHkgU2VyaWVzIER1ZWwnLFxuICAgIHNob3J0VGl0bGU6ICdBY3Rpdml0eSBEdWVsJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8yMC1yZWFjdGl2aXR5LXNob3dkb3duLycsXG4gICAgc2tpbGxCYWRnZTogJ1NpbmdsZSBSZXBsYWNlbWVudCBSZWFjdGlvbnMgJiBNZXRhbCBBY3Rpdml0eSBTZXJpZXMnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIGNvbXBldGl0aXZlIGd1aWxkIGNoZW1pc3Qgd2l0aCBhIGxlYXRoZXItYm91bmQgcmVhY3Rpdml0eSBkZWNrLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdPdXRtYW5ldXZlciByaXZhbCBjaGVtaXN0cyBpbiBhIGxhYm9yYXRvcnkgYXJlbmEgYnkgZHJvcHBpbmcgc29saWQgbWV0YWwgc3RyaXBzIGludG8gYXF1ZW91cyBzYWx0IHNvbHV0aW9ucyB0byBkaXNwbGFjZSB3ZWFrZXIgbWV0YWxzIGFuZCBjbGFpbSBwdXJlIG1ldGFsbGljIGluZ290cy4nLFxuICAgIGFjY2VudENvbG9yOiAnI0VBQjMwOCcsXG4gICAgcm9vZkNvbG9yOiAnIzdDMkQxMicsXG4gICAgd2FsbENvbG9yOiAnI0ZFRjlDMycsXG4gICAgYWNjZXNzb3J5OiAnZ3VpbGRfY3Jvd24nLFxuICAgIGFuaW1LaW5kOiAnc3BhcmtsZScsXG4gICAgc3RpY2tlckVtb2ppOiAnXHUyNjk0XHVGRTBGJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyMSxcbiAgICBkaXN0cmljdElkOiA0LFxuICAgIHRpdGxlOiAnUHJlY2lwaXRhdGUgRGV0ZWN0aXZlJyxcbiAgICBzaG9ydFRpdGxlOiAnUHJlY2lwaXRhdGUgTGFiJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8yMS1wcmVjaXBpdGF0ZS1kZXRlY3RpdmUvJyxcbiAgICBza2lsbEJhZGdlOiAnRG91YmxlIFJlcGxhY2VtZW50IFJlYWN0aW9ucyAmIFNvbHViaWxpdHkgUnVsZXMnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIGNyaW1lLWxhYiBhbmFseXRpY2FsIGNoZW1pc3Qgd2llbGRpbmcgYSBwcmVjaXNpb24gbWljcm9waXBldHRlLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdJZGVudGlmeSBzaXggdW5sYWJlbGVkIGNsZWFyIHRlc3QgdHViZXMgaW4gYSBmb3JlbnNpY3MgbGFiIGJ5IG1peGluZyBwYWlycyBvZiBkcm9wcyBvbiBhIHNwb3QgcGxhdGUgYW5kIG9ic2VydmluZyB3aGljaCBjb21iaW5hdGlvbnMgZm9ybSBpbnNvbHVibGUgc29saWQgcHJlY2lwaXRhdGVzLicsXG4gICAgYWNjZW50Q29sb3I6ICcjM0I4MkY2JyxcbiAgICByb29mQ29sb3I6ICcjMUQ0RUQ4JyxcbiAgICB3YWxsQ29sb3I6ICcjRUZGNkZGJyxcbiAgICBhY2Nlc3Nvcnk6ICdkZXRlY3RpdmVfaGF0JyxcbiAgICBhbmltS2luZDogJ2J1YmJsZXMnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRFx1REQwRCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMjIsXG4gICAgZGlzdHJpY3RJZDogNCxcbiAgICB0aXRsZTogJ01vbGUgQnJpZGdlIEJ1aWxkZXInLFxuICAgIHNob3J0VGl0bGU6ICdNb2xlIEJyaWRnZScsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvMjItbW9sZS1icmlkZ2UtYnVpbGRlci8nLFxuICAgIHNraWxsQmFkZ2U6IFwiVGhlIE1vbGUsIEF2b2dhZHJvJ3MgTnVtYmVyICYgTW9sYXIgTWFzcyBDb252ZXJzaW9uc1wiLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEc5XHUyMDEzRzExJyxcbiAgICBncmFkZVRpZXJzOiBbJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjpcbiAgICAgICdBIGNoZWVyZnVsIHN0b2ljaGlvbWV0cnkgYnJpZGdlIGVuZ2luZWVyIHdlYXJpbmcgYSBoYXJkIGhhdCBhbmQgY2FycnlpbmcgYSBtb2xhci1tYXNzIG1lYXN1cmluZyB0YXBlLicsXG4gICAgY29uY2VwdDpcbiAgICAgIFwiQnVpbGQgc3R1cmR5IGNvbnZlcnNpb24gYnJpZGdlcyBiZXR3ZWVuIGdyYW1zLCBtb2xlcywgYW5kIEF2b2dhZHJvJ3MgcGFydGljbGVzIHNvIGNoZW1pY2FsIHN1cHBseSB0cnVja3MgY2FuIGNyb3NzIHNhZmVseSB3aXRob3V0IGNvbGxhcHNpbmcgdGhlIHNwYW4uXCIsXG4gICAgYWNjZW50Q29sb3I6ICcjRjk3MzE2JyxcbiAgICByb29mQ29sb3I6ICcjRUE1ODBDJyxcbiAgICB3YWxsQ29sb3I6ICcjRkZFREQ1JyxcbiAgICBhY2Nlc3Nvcnk6ICdoYXJkX2hhdCcsXG4gICAgYW5pbUtpbmQ6ICdzcGFya2xlJyxcbiAgICBzdGlja2VyRW1vamk6ICdcdUQ4M0NcdURGMDknLFxuICB9LFxuICB7XG4gICAgaWQ6IDIzLFxuICAgIGRpc3RyaWN0SWQ6IDQsXG4gICAgdGl0bGU6ICdTdG9pY2hpb21ldHJ5IFJvY2tldCBGdWVsJyxcbiAgICBzaG9ydFRpdGxlOiAnUm9ja2V0IEZ1ZWwnLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzIzLW9yYml0YWwtc3RvaWNoaW9tZXRyeS8nLFxuICAgIHNraWxsQmFkZ2U6ICdNb2xlLXRvLU1vbGUgJiBNYXNzLXRvLU1hc3MgU3RvaWNoaW9tZXRyeScsXG4gICAgZ3JhZGVMYWJlbDogJ0hTIENoZW1pc3RyeSwgRzEwXHUyMDEzRzEyJyxcbiAgICBncmFkZVRpZXJzOiBbJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgbWlzc2lvbi1jb250cm9sIHByb3B1bHNpb24gZW5naW5lZXIgYXQgYSBsYXVuY2hwYWQgY29uc29sZS4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnRnVlbCBvcmJpdGFsIGxhdW5jaCB2ZWhpY2xlcyB3aXRoIGV4YWN0IHJhdGlvcyBvZiBsaXF1aWQgaHlkcm9nZW4gYW5kIGxpcXVpZCBveHlnZW4gKG9yIGh5ZHJhemluZSBhbmQgb3hpZGl6ZXIpIHRvIHJlYWNoIHRhcmdldCBhbHRpdHVkZSB3aXRob3V0IGNhcnJ5aW5nIGRlYWQtd2VpZ2h0IGxlZnRvdmVyIGZ1ZWwuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNFRjQ0NDQnLFxuICAgIHJvb2ZDb2xvcjogJyMzMzQxNTUnLFxuICAgIHdhbGxDb2xvcjogJyNGOEZBRkMnLFxuICAgIGFjY2Vzc29yeTogJ21pc3Npb25faGVhZHNldCcsXG4gICAgYW5pbUtpbmQ6ICdyb2NrZXQnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRFx1REU4MCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMjQsXG4gICAgZGlzdHJpY3RJZDogNCxcbiAgICB0aXRsZTogJ0xpbWl0aW5nIFJlYWN0YW50IEJha2VyeScsXG4gICAgc2hvcnRUaXRsZTogJ1JlYWN0YW50IEJha2VyeScsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvMjQtbW9sZWN1bGFyLWJha2Vob3VzZS8nLFxuICAgIHNraWxsQmFkZ2U6ICdMaW1pdGluZyBSZWFjdGFudHMsIEV4Y2VzcyBSZWFjdGFudHMgJiBUaGVvcmV0aWNhbCBZaWVsZCcsXG4gICAgZ3JhZGVMYWJlbDogJ0hTIENoZW1pc3RyeSwgRzEwXHUyMDEzRzEyJyxcbiAgICBncmFkZVRpZXJzOiBbJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0Egc2hhcnAgZmFjdG9yeSBmbG9vciBzdXBlcnZpc29yIHdpdGggYSB0YWJsZXQgYW5kIGhhcmQgaGF0LicsXG4gICAgY29uY2VwdDpcbiAgICAgICdSdW4gYSBtb2xlY3VsYXIgc2FuZHdpY2ggYW5kIHBoYXJtYWNldXRpY2FsIHRhYmxldCBmYWN0b3J5IHdoZXJlIGluY29taW5nIGNyYXRlcyBvZiByZWFjdGFudHMgaGF2ZSB1bmV2ZW4gc3RvY2tzIGFuZCB5b3UgbXVzdCBwcmVkaWN0IG1heGltdW0geWllbGQgYW5kIHNwb3QgdGhlIGJvdHRsZW5lY2sgaW5ncmVkaWVudC4nLFxuICAgIGFjY2VudENvbG9yOiAnI0Y1OUUwQicsXG4gICAgcm9vZkNvbG9yOiAnI0Q5NzcwNicsXG4gICAgd2FsbENvbG9yOiAnI0ZFRjNDNycsXG4gICAgYWNjZXNzb3J5OiAnc3VwZXJ2aXNvcl9jYXAnLFxuICAgIGFuaW1LaW5kOiAnc3RlYW0nLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRVx1REQ1MCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMjUsXG4gICAgZGlzdHJpY3RJZDogNCxcbiAgICB0aXRsZTogJ1BlcmNlbnQgWWllbGQgUGVyZmVjdG9yJyxcbiAgICBzaG9ydFRpdGxlOiAnWWllbGQgUGVyZmVjdG9yJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8yNS15aWVsZC1tYXN0ZXJ5LWxhYi8nLFxuICAgIHNraWxsQmFkZ2U6ICdBY3R1YWwgWWllbGQsIFRoZW9yZXRpY2FsIFlpZWxkICYgUGVyY2VudCBZaWVsZCcsXG4gICAgZ3JhZGVMYWJlbDogJ0hTIENoZW1pc3RyeSwgRzEwXHUyMDEzRzEyJyxcbiAgICBncmFkZVRpZXJzOiBbJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgY2hlbWljYWwgcHJvY2VzcyBlbmdpbmVlciBtb25pdG9yaW5nIGdsYXNzIHJlYWN0b3IgY29sdW1ucy4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnT3B0aW1pemUgYSBmaW5lLWNoZW1pY2FsIHN5bnRoZXNpcyBwbGFudCB3aGVyZSBzaWRlIHJlYWN0aW9ucywgc3BpbGxzLCBhbmQgaW5jb21wbGV0ZSBmaWx0cmF0aW9uIHJlZHVjZSBhY3R1YWwgeWllbGQgYmVsb3cgdGhlb3JldGljYWwgeWllbGQuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMxMEI5ODEnLFxuICAgIHJvb2ZDb2xvcjogJyMwNTk2NjknLFxuICAgIHdhbGxDb2xvcjogJyNFQ0ZERjUnLFxuICAgIGFjY2Vzc29yeTogJ3Byb2Nlc3Nfdmlzb3InLFxuICAgIGFuaW1LaW5kOiAnYnViYmxlcycsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNEXHVEQ0NBJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyNixcbiAgICBkaXN0cmljdElkOiA0LFxuICAgIHRpdGxlOiAnRW1waXJpY2FsIEZvcm11bGEgQ3JhY2tlcicsXG4gICAgc2hvcnRUaXRsZTogJ0Zvcm11bGEgQ3JhY2tlcicsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvMjYtYXN0cm8tY2hlbWljYWwtY29kZS8nLFxuICAgIHNraWxsQmFkZ2U6ICdQZXJjZW50IENvbXBvc2l0aW9uLCBFbXBpcmljYWwgJiBNb2xlY3VsYXIgRm9ybXVsYXMnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBbiBhc3Ryby1jaGVtaXN0IGluc3BlY3RpbmcgZ2xvd2luZyBtZXRlb3JpdGUgY29yZXMuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ1VubG9jayBteXN0ZXJpb3VzIGFsaWVuIG1pbmVyYWwgc2FtcGxlcyBieSBjb252ZXJ0aW5nIGVsZW1lbnRhbCBtYXNzIHBlcmNlbnRhZ2VzIGZyb20gYSBzY2FubmVyIGludG8gc2ltcGxlc3Qgd2hvbGUtbnVtYmVyIGVtcGlyaWNhbCBhbmQgbW9sZWN1bGFyIGZvcm11bGFzLicsXG4gICAgYWNjZW50Q29sb3I6ICcjRjU5RTBCJyxcbiAgICByb29mQ29sb3I6ICcjMzEyRTgxJyxcbiAgICB3YWxsQ29sb3I6ICcjMUUxQjRCJyxcbiAgICBhY2Nlc3Nvcnk6ICdhc3Ryb192aXNvcicsXG4gICAgYW5pbUtpbmQ6ICduZW9uJyxcbiAgICBzdGlja2VyRW1vamk6ICdcdTI2MDRcdUZFMEYnLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09IERJU1RSSUNUIDU6IEdhcyBMYXdzICYgU2t5LVNlYSBGcm9udGllciAoMjctMzApID09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogMjcsXG4gICAgZGlzdHJpY3RJZDogNSxcbiAgICB0aXRsZTogXCJTdWJtYXJpbmUgUHJlc3N1cmUgRGl2ZSAoQm95bGUncyBMYXcpXCIsXG4gICAgc2hvcnRUaXRsZTogJ1N1Ym1hcmluZSBEaXZlJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8yNy1hYnlzc2FsLXByZXNzdXJlLWRpdmUvJyxcbiAgICBza2lsbEJhZGdlOiBcIkJveWxlJ3MgTGF3IFx1MjAxNCBJbnZlcnNlIFByZXNzdXJlLVZvbHVtZSBSZWxhdGlvbnNoaXBcIixcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHOVx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIGRlZXAtc2VhIG9jZWFub2dyYXBoZXIgaW5zaWRlIGEgZ2xvd2luZyB5ZWxsb3cgcmVzZWFyY2ggc3ViLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdQaWxvdCBhIGZsZXhpYmxlLWJhbGxhc3QgcmVzZWFyY2ggc3VibWFyaW5lIGRvd24gYW4gb2NlYW4gdHJlbmNoIHdoaWxlIG1hbmFnaW5nIGludGVybmFsIGFpci1ibGFkZGVyIHZvbHVtZSBhcyBleHRlcm5hbCBoeWRyb3N0YXRpYyBwcmVzc3VyZSBjbGltYnMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNGQUNDMTUnLFxuICAgIHJvb2ZDb2xvcjogJyMwMjg0QzcnLFxuICAgIHdhbGxDb2xvcjogJyMwMzY5QTEnLFxuICAgIGFjY2Vzc29yeTogJ3N1Yl9oZWxtJyxcbiAgICBhbmltS2luZDogJ2J1YmJsZXMnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRVx1REQzRicsXG4gIH0sXG4gIHtcbiAgICBpZDogMjgsXG4gICAgZGlzdHJpY3RJZDogNSxcbiAgICB0aXRsZTogXCJIb3QgQWlyIEJhbGxvb24gUmFsbHkgKENoYXJsZXMncyAmIEdheS1MdXNzYWMncyBMYXdzKVwiLFxuICAgIHNob3J0VGl0bGU6ICdCYWxsb29uIFJhbGx5JyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8yOC1hZXJvLXRoZXJtYWwtcmFsbHkvJyxcbiAgICBza2lsbEJhZGdlOiBcIkNoYXJsZXMncyBMYXcgJiBHYXktTHVzc2FjJ3MgTGF3IFx1MjAxNCBUZW1wZXJhdHVyZSwgVm9sdW1lICYgUHJlc3N1cmVcIixcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHOVx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBbiBhZHZlbnR1cm91cyBhZXJvbmF1dCBpbiBhIHdpY2tlciBiYXNrZXQgd2l0aCBicmFzcyB0aGVybW9tZXRlcnMuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ1JhY2UgYSBob3QtYWlyIGJhbGxvb24gYWNyb3NzIG1vdW50YWluIHZhbGxleXMgYW5kIGNvbGQgc3Rvcm0gZnJvbnRzIGJ5IHJlZ3VsYXRpbmcgYnVybmVyIHRlbXBlcmF0dXJlIHRvIGNvbnRyb2wgZW52ZWxvcGUgdm9sdW1lIGFuZCBsaWZ0IHdpdGhvdXQgcnVwdHVyaW5nIHJpZ2lkIGdhcyBjYW5pc3RlcnMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNGNDNGNUUnLFxuICAgIHJvb2ZDb2xvcjogJyNGQjcxODUnLFxuICAgIHdhbGxDb2xvcjogJyNGRkYxRjInLFxuICAgIGFjY2Vzc29yeTogJ2Flcm9uYXV0X2dvZ2dsZXMnLFxuICAgIGFuaW1LaW5kOiAnYm9iYmluZycsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNDXHVERjg4JyxcbiAgfSxcbiAge1xuICAgIGlkOiAyOSxcbiAgICBkaXN0cmljdElkOiA1LFxuICAgIHRpdGxlOiAnTWFycyBIYWJpdGF0IERvbWUgKElkZWFsIEdhcyBMYXcpJyxcbiAgICBzaG9ydFRpdGxlOiAnTWFycyBEb21lJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8yOS1kb21lLXByZXNzdXJlLXBhbmljLycsXG4gICAgc2tpbGxCYWRnZTogJ0lkZWFsIEdhcyBMYXcgKFBWID0gblJUKSAmIENvbWJpbmVkIEdhcyBMYXcnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIE1hcnMgY29sb255IGxpZmUtc3VwcG9ydCBvZmZpY2VyIGluIGEgc2xlZWsgdmlzb3Igc3VpdC4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnS2VlcCBhIE1hcnRpYW4gZ3JlZW5ob3VzZSBkb21lIGJyZWF0aGFibGUgdGhyb3VnaCBmcmVlemluZyBuaWdodHMgYW5kIGR1c3Qgc3Rvcm1zIGJ5IGJhbGFuY2luZyBnYXMgbW9sZXMgKG4pLCB0ZW1wZXJhdHVyZSAoVCksIHZvbHVtZSAoViksIGFuZCBwcmVzc3VyZSAoUCkuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNFQTU4MEMnLFxuICAgIHJvb2ZDb2xvcjogJyNDMjQxMEMnLFxuICAgIHdhbGxDb2xvcjogJyNGRkVERDUnLFxuICAgIGFjY2Vzc29yeTogJ21hcnNfdmlzb3InLFxuICAgIGFuaW1LaW5kOiAnb3JiaXQnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRVx1REU5MCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMzAsXG4gICAgZGlzdHJpY3RJZDogNSxcbiAgICB0aXRsZTogXCJTY3ViYSBNaXggTWFzdGVyIChEYWx0b24ncyBMYXcpXCIsXG4gICAgc2hvcnRUaXRsZTogJ1NjdWJhIE1peCBNYXN0ZXInLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzMwLWRlcHRoLWdhcy1ibGVuZGVyLycsXG4gICAgc2tpbGxCYWRnZTogXCJEYWx0b24ncyBMYXcgb2YgUGFydGlhbCBQcmVzc3VyZXMgJiBHYXMgTWl4dHVyZXNcIixcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHMTBcdTIwMTNHMTInLFxuICAgIGdyYWRlVGllcnM6IFsnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBkaXZlLWJvYXQgZ2FzIGJsZW5kZXIgbWFuYWdpbmcgaGlnaC1wcmVzc3VyZSBtYW5pZm9sZCB2YWx2ZXMuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ0JsZW5kIHNhZmUgYnJlYXRoaW5nIGdhcyB0YW5rcyAoQWlyLCBOaXRyb3gsIEhlbGlveCkgZm9yIGRlZXAtd2F0ZXIgcmVzY3VlIGRpdmVycyBzbyBveHlnZW4gcGFydGlhbCBwcmVzc3VyZSBzdGF5cyBoaWdoIGVub3VnaCB0byBicmVhdGhlIHdpdGhvdXQgY2F1c2luZyBveHlnZW4gdG94aWNpdHkgb3Igbml0cm9nZW4gbmFyY29zaXMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMwNkI2RDQnLFxuICAgIHJvb2ZDb2xvcjogJyMwRTc0OTAnLFxuICAgIHdhbGxDb2xvcjogJyNFQ0ZFRkYnLFxuICAgIGFjY2Vzc29yeTogJ3NjdWJhX21hc2snLFxuICAgIGFuaW1LaW5kOiAnd2F2ZXMnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRVx1REVFNycsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gRElTVFJJQ1QgNjogU29sdXRpb25zLCBBY2lkcyAmIExhYiBSb3cgKDMxLTM2KSA9PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6IDMxLFxuICAgIGRpc3RyaWN0SWQ6IDYsXG4gICAgdGl0bGU6ICdTb2x1YmlsaXR5IEN1cnZlIENhZlx1MDBFOScsXG4gICAgc2hvcnRUaXRsZTogJ1NvbHViaWxpdHkgQ2FmXHUwMEU5JyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8zMS1zb2x1YmlsaXR5LWN1cnZlLWNhZmUvJyxcbiAgICBza2lsbEJhZGdlOiAnUmVhZGluZyBTb2x1YmlsaXR5IEN1cnZlcyBcdTIwMTQgVW5zYXR1cmF0ZWQsIFNhdHVyYXRlZCAmIFN1cGVyc2F0dXJhdGVkIFNvbHV0aW9ucycsXG4gICAgZ3JhZGVMYWJlbDogJ0hTIENoZW1pc3RyeSwgRzlcdTIwMTNHMTInLFxuICAgIGdyYWRlVGllcnM6IFsnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSB3aGltc2ljYWwgY3J5c3RhbC1jb25mZWN0aW9uZXIgYmFyaXN0YS4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnQ3JhZnQgY3J5c3RhbCByb2NrIGNhbmR5IGFuZCBzcGVjaWFsdHkgaG90L2ljZWQgdG9uaWNzIGJ5IGRpc3NvbHZpbmcgZXhhY3QgZ3JhbSBsb2FkcyBvZiBzYWx0cyBhbmQgc3VnYXJzIGF0IGNvbnRyb2xsZWQgd2F0ZXIgdGVtcGVyYXR1cmVzLicsXG4gICAgYWNjZW50Q29sb3I6ICcjRUM0ODk5JyxcbiAgICByb29mQ29sb3I6ICcjREIyNzc3JyxcbiAgICB3YWxsQ29sb3I6ICcjRkZGMUYyJyxcbiAgICBhY2Nlc3Nvcnk6ICdiYXJpc3RhX2NhcCcsXG4gICAgYW5pbUtpbmQ6ICdzdGVhbScsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNDXHVERjZDJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzMixcbiAgICBkaXN0cmljdElkOiA2LFxuICAgIHRpdGxlOiAnTW9sYXJpdHkgTWl4ZXIgTGFiJyxcbiAgICBzaG9ydFRpdGxlOiAnTW9sYXJpdHkgTWl4ZXInLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzMyLW1vbGFyaXR5LW1peGVyLWxhYi8nLFxuICAgIHNraWxsQmFkZ2U6ICdNb2xhcml0eSAoTSA9IG1vbC9MKSAmIFNvbHV0aW9uIERpbHV0aW9uIChNMVYxID0gTTJWMiknLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIHByZWNpc2lvbiBjbGluaWNhbCBwaGFybWFjaXN0IHdvcmtpbmcgdW5kZXIgYSBjbGVhbi1yb29tIGhvb2QuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ1ByZXBhcmUgZXhhY3QgbW9sYXJpdHkgSVYgZHJpcHMgYW5kIGR5ZSBiYXRocyBmcm9tIGNvbmNlbnRyYXRlZCBzdG9jayBib3R0bGVzIHVzaW5nIHZvbHVtZXRyaWMgZmxhc2tzIGFuZCBkaXN0aWxsZWQgd2F0ZXIgd2l0aG91dCB3YXN0aW5nIGV4cGVuc2l2ZSByZWFnZW50cy4nLFxuICAgIGFjY2VudENvbG9yOiAnIzA2QjZENCcsXG4gICAgcm9vZkNvbG9yOiAnIzBEOTQ4OCcsXG4gICAgd2FsbENvbG9yOiAnI0YwRkRGQScsXG4gICAgYWNjZXNzb3J5OiAncGhhcm1hY2lzdF9jYXAnLFxuICAgIGFuaW1LaW5kOiAnYnViYmxlcycsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNFXHVEREVBJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzMyxcbiAgICBkaXN0cmljdElkOiA2LFxuICAgIHRpdGxlOiAnSWN5IFJvYWQgU2FsdCBDcmV3IChDb2xsaWdhdGl2ZSBQcm9wZXJ0aWVzKScsXG4gICAgc2hvcnRUaXRsZTogJ0ljeSBSb2FkIENyZXcnLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzMzLWljeS1yb2FkLXNhbHQtY3Jldy8nLFxuICAgIHNraWxsQmFkZ2U6ICdGcmVlemluZyBQb2ludCBEZXByZXNzaW9uICYgQm9pbGluZyBQb2ludCBFbGV2YXRpb24nLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIHdpbnRlciBvcGVyYXRpb25zIGRpc3BhdGNoZXIgZGlyZWN0aW5nIHNub3ctc2FsdCB0cnVja3MgYWNyb3NzIGEgdmFsbGV5IG1hcC4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnS2VlcCBtb3VudGFpbiBoaWdod2F5IHBhc3NlcyBpY2UtZnJlZSBkdXJpbmcgYSBibGl6emFyZCBieSBjaG9vc2luZyB0aGUgb3B0aW1hbCBkZS1pY2luZyBzb2x1dGUgKHN1Z2FyLCBOYUNsLCBDYUNsMiwgTWdDbDIpIG9uIGEgdGlnaHQgbXVuaWNpcGFsIGJ1ZGdldC4nLFxuICAgIGFjY2VudENvbG9yOiAnIzM4QkRGOCcsXG4gICAgcm9vZkNvbG9yOiAnIzAyODRDNycsXG4gICAgd2FsbENvbG9yOiAnI0UwRjJGRScsXG4gICAgYWNjZXNzb3J5OiAnd2ludGVyX2JlYW5pZScsXG4gICAgYW5pbUtpbmQ6ICdzbm93JyxcbiAgICBzdGlja2VyRW1vamk6ICdcdTI3NDRcdUZFMEYnLFxuICB9LFxuICB7XG4gICAgaWQ6IDM0LFxuICAgIGRpc3RyaWN0SWQ6IDYsXG4gICAgdGl0bGU6ICdwSCBSYWluYm93IFJlc2N1ZScsXG4gICAgc2hvcnRUaXRsZTogJ3BIIFJhaW5ib3cnLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzM0LXBoLXJhaW5ib3ctcmVzY3VlLycsXG4gICAgc2tpbGxCYWRnZTogJ0FjaWRzLCBCYXNlcyAmIHRoZSBwSCBTY2FsZScsXG4gICAgZ3JhZGVMYWJlbDogJ0VsZW0gLyBNaWQgLyBIUywgRzVcdTIwMTNHMTAnLFxuICAgIGdyYWRlVGllcnM6IFsnZWxlbWVudGFyeScsICdtaWRkbGUnLCAnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQW4gZWNvbG9naWNhbCBmaWVsZCBiaW9sb2dpc3Qgd2l0aCBhIHdvb2RlbiB0ZXN0LWtpdCBzYXRjaGVsLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdSZXN0b3JlIHBvbGx1dGVkIHBvbmRzLCBzb2lscywgYW5kIGFxdWFyaXVtIHRhbmtzIHRvIGhlYWx0aHkgcEggbGV2ZWxzIHVzaW5nIHJlZCBjYWJiYWdlIGluZGljYXRvciBzdHJpcHMgYW5kIG5hdHVyYWwgYWNpZGljIG9yIGJhc2ljIGFtZW5kbWVudHMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMyMkM1NUUnLFxuICAgIHJvb2ZDb2xvcjogJyMxNkEzNEEnLFxuICAgIHdhbGxDb2xvcjogJyNEQ0ZDRTcnLFxuICAgIGFjY2Vzc29yeTogJ2Jpb2xvZ2lzdF9oYXQnLFxuICAgIGFuaW1LaW5kOiAnd2F2ZXMnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzQ1x1REYwOCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMzUsXG4gICAgZGlzdHJpY3RJZDogNixcbiAgICB0aXRsZTogJ1RpdHJhdGlvbiBEcm9wcGVyIENoYWxsZW5nZScsXG4gICAgc2hvcnRUaXRsZTogJ1RpdHJhdGlvbiBUb3dlcicsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvMzUtYnVyZXR0ZS1iYWxhbmNlLycsXG4gICAgc2tpbGxCYWRnZTogJ0FjaWQtQmFzZSBOZXV0cmFsaXphdGlvbiAmIFRpdHJhdGlvbiBDdXJ2ZXMnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBbiBhbmFseXRpY2FsIGNoZW1pc3QgY2FyZWZ1bGx5IHR1cm5pbmcgYSBnbGFzcyBzdG9wY29jay4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnRmluZCB0aGUgdW5rbm93biBtb2xhcml0eSBvZiBteXN0ZXJ5IGFjaWQgc2hpcG1lbnRzIGJ5IHJ1bm5pbmcgYSBsaXZlIGJ1cmV0dGUgdGl0cmF0aW9uIGFuZCBzdG9wcGluZyBhdCB0aGUgZXhhY3QgcGFsZS1waW5rIHBoZW5vbHBodGhhbGVpbiBlcXVpdmFsZW5jZSBwb2ludC4nLFxuICAgIGFjY2VudENvbG9yOiAnI0Y0NzJCNicsXG4gICAgcm9vZkNvbG9yOiAnI0VDNDg5OScsXG4gICAgd2FsbENvbG9yOiAnI0ZERjJGOCcsXG4gICAgYWNjZXNzb3J5OiAnYW5hbHlzdF9nbGFzc2VzJyxcbiAgICBhbmltS2luZDogJ2J1YmJsZXMnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRFx1RENBNycsXG4gIH0sXG4gIHtcbiAgICBpZDogMzYsXG4gICAgZGlzdHJpY3RJZDogNixcbiAgICB0aXRsZTogJ0Jsb29kc3RyZWFtIEJ1ZmZlciBQYXRyb2wnLFxuICAgIHNob3J0VGl0bGU6ICdCdWZmZXIgUGF0cm9sJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8zNi1wbGFzbWEtYnVmZmVyLXNoaWVsZC8nLFxuICAgIHNraWxsQmFkZ2U6ICdCdWZmZXIgU29sdXRpb25zICYgV2VhayBBY2lkLUJhc2UgRXF1aWxpYnJpdW0nLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMVx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIG1pY3Jvc2NvcGljIGJpby1ndWFyZGlhbiBnbGlkaW5nIHRocm91Z2ggdHJhbnNsdWNlbnQgcGxhc21hIGN1cnJlbnRzLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdQcm90ZWN0IGEgdGlueSBiaW9sb2dpY2FsIHZlc3NlbCBmcm9tIHN1ZGRlbiB3YXZlcyBvZiBtZXRhYm9saWMgYWNpZCAoSCspIGFuZCBiYXNlIChPSC0pIGJ5IG1haW50YWluaW5nIGEgYmFsYW5jZWQgY29uanVnYXRlIGFjaWQtYmFzZSBidWZmZXIgc2hpZWxkIChIMkNPMyAvIEhDTzMtKS4nLFxuICAgIGFjY2VudENvbG9yOiAnI0ZCNzE4NScsXG4gICAgcm9vZkNvbG9yOiAnI0UxMUQ0OCcsXG4gICAgd2FsbENvbG9yOiAnI0ZGRTRFNicsXG4gICAgYWNjZXNzb3J5OiAnYmlvX2hhbG8nLFxuICAgIGFuaW1LaW5kOiAnb3JiaXQnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRFx1REVFMVx1RkUwRicsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT0gRElTVFJJQ1QgNzogVGhlcm1vLCBLaW5ldGljcyAmIEVuZXJneSBQYXJrICgzNy00MykgPT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAzNyxcbiAgICBkaXN0cmljdElkOiA3LFxuICAgIHRpdGxlOiAnQ2Fsb3JpbWV0ZXIgQ2FtcGZpcmUnLFxuICAgIHNob3J0VGl0bGU6ICdDYWxvcmltZXRlciBDYW1wJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8zNy1jYWxvcmltZXRlci1jYW1wZmlyZS8nLFxuICAgIHNraWxsQmFkZ2U6ICdTcGVjaWZpYyBIZWF0IENhcGFjaXR5ICYgQ2Fsb3JpbWV0cnkgKHEgPSBtY1x1MDM5NFQpJyxcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHMTBcdTIwMTNHMTInLFxuICAgIGdyYWRlVGllcnM6IFsnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSB3aWxkZXJuZXNzIG1ldGFsbHVyZ2lzdCB0ZXN0aW5nIG9yZXMgYmVzaWRlIGEgY296eSBpbnN1bGF0ZWQgbGFiIHRlbnQuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ0lkZW50aWZ5IHVua25vd24gZm9yZ2VkIG1ldGFsIGluZ290cyBhbmQgYnJldyBleGFjdC10ZW1wZXJhdHVyZSB0aGVybWFsIGJhdGhzIGJ5IGRyb3BwaW5nIGhlYXRlZCBibG9ja3MgaW50byBpbnN1bGF0ZWQgY29mZmVlLWN1cCBjYWxvcmltZXRlcnMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNGOTczMTYnLFxuICAgIHJvb2ZDb2xvcjogJyNFQTU4MEMnLFxuICAgIHdhbGxDb2xvcjogJyNGRkVERDUnLFxuICAgIGFjY2Vzc29yeTogJ2V4cGxvcmVyX2hhdCcsXG4gICAgYW5pbUtpbmQ6ICdmbGFtZScsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNEXHVERDI1JyxcbiAgfSxcbiAge1xuICAgIGlkOiAzOCxcbiAgICBkaXN0cmljdElkOiA3LFxuICAgIHRpdGxlOiAnRW5kbyB2cy4gRXhvIFRoZXJtYWwgUGFjayBMYWInLFxuICAgIHNob3J0VGl0bGU6ICdUaGVybWFsIFBhY2sgTGFiJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS8zOC10aGVybWFsLXBhY2stbGFiLycsXG4gICAgc2tpbGxCYWRnZTogJ0VuZG90aGVybWljIHZzLiBFeG90aGVybWljIFJlYWN0aW9ucyAmIFBvdGVudGlhbCBFbmVyZ3kgRGlhZ3JhbXMnLFxuICAgIGdyYWRlTGFiZWw6ICdNaWRkbGUgLyBIUywgRzdcdTIwMTNHMTEnLFxuICAgIGdyYWRlVGllcnM6IFsnbWlkZGxlJywgJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0FuIG91dGRvb3ItZ2VhciBSJkQgY2hlbWlzdCB0ZXN0aW5nIHByb3RvdHlwZXMgaW4gYW4gYWxwaW5lIGNhYmluLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdEZXNpZ24gZW1lcmdlbmN5IGluc3RhbnQgY29sZCBwYWNrcyBmb3IgaW5qdXJlZCBoaWtlcnMgYW5kIGluc3RhbnQgaGFuZCB3YXJtZXJzIGZvciBhcmN0aWMgZXhwbG9yZXJzIGJ5IHNlbGVjdGluZyBzYWx0cyBhbmQgY2hlbWljYWwgcGFpcnMgd2l0aCB0aGUgcmlnaHQgZW50aGFscHkgc2lnbiAoXHUwMzk0SCkuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMzOEJERjgnLFxuICAgIHJvb2ZDb2xvcjogJyM3QzJEMTInLFxuICAgIHdhbGxDb2xvcjogJyNGREU2OEEnLFxuICAgIGFjY2Vzc29yeTogJ2FscGluZV9iZWFuaWUnLFxuICAgIGFuaW1LaW5kOiAnc3RlYW0nLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRVx1RERDQScsXG4gIH0sXG4gIHtcbiAgICBpZDogMzksXG4gICAgZGlzdHJpY3RJZDogNyxcbiAgICB0aXRsZTogXCJIZXNzJ3MgTGF3IFJvdXRlIFBsYW5uZXJcIixcbiAgICBzaG9ydFRpdGxlOiBcIkhlc3MncyBSb3V0ZVwiLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzM5LWVudGhhbHB5LXBhdGh3YXktcGxhbm5lci8nLFxuICAgIHNraWxsQmFkZ2U6IFwiSGVzcydzIExhdyAmIEVudGhhbHB5IG9mIFJlYWN0aW9uXCIsXG4gICAgZ3JhZGVMYWJlbDogJ0hTIENoZW1pc3RyeSwgRzExXHUyMDEzRzEyJyxcbiAgICBncmFkZVRpZXJzOiBbJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgdGhlcm1vZHluYW1pYyBjYXJ0b2dyYXBoZXIgbWFwcGluZyBlbGV2YXRpb24gZW5lcmd5IHRyYWlscy4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnQ2FsY3VsYXRlIHRoZSBoaWRkZW4gZW5lcmd5IGNvc3Qgb2YgYSBmb3JiaWRkZW4gZGlyZWN0IGNoZW1pY2FsIHJlYWN0aW9uIGJ5IGNoYWluaW5nIHRvZ2V0aGVyIGxlZ2FsIGRldG91ciByZWFjdGlvbiBjYXJkc1x1MjAxNHJldmVyc2luZyBvciBtdWx0aXBseWluZyB0aGVtIHVudGlsIGludGVybWVkaWF0ZXMgY2FuY2VsIG91dC4nLFxuICAgIGFjY2VudENvbG9yOiAnIzE2QTM0QScsXG4gICAgcm9vZkNvbG9yOiAnIzE1ODAzRCcsXG4gICAgd2FsbENvbG9yOiAnI0ZFRjlDMycsXG4gICAgYWNjZXNzb3J5OiAnY2FydG9ncmFwaGVyX2hhdCcsXG4gICAgYW5pbUtpbmQ6ICdzcGFya2xlJyxcbiAgICBzdGlja2VyRW1vamk6ICdcdUQ4M0RcdURERkFcdUZFMEYnLFxuICB9LFxuICB7XG4gICAgaWQ6IDQwLFxuICAgIGRpc3RyaWN0SWQ6IDcsXG4gICAgdGl0bGU6ICdDb2xsaXNpb24gVGhlb3J5IFNwZWVkd2F5JyxcbiAgICBzaG9ydFRpdGxlOiAnQ29sbGlzaW9uIFNwZWVkd2F5JyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS80MC1raW5ldGljcy1sYWItcnVzaC8nLFxuICAgIHNraWxsQmFkZ2U6ICdSZWFjdGlvbiBSYXRlcywgQ29sbGlzaW9uIFRoZW9yeSAmIENhdGFseXN0cycsXG4gICAgZ3JhZGVMYWJlbDogJ01pZGRsZSAvIEhTLCBHOFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydtaWRkbGUnLCAnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBraW5ldGljcyBlbmdpbmVlciBhZGp1c3RpbmcgY2hhbWJlciBkaWFscyBmcm9tIGFuIG9ic2VydmF0aW9uIGRlY2suJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ0hpdCBleGFjdCBwcm9kdWN0aW9uIGRlYWRsaW5lcyBpbiBhIGNoZW1pY2FsIHJlYWN0aW9uIGNoYW1iZXIgYnkgdHVuaW5nIHRlbXBlcmF0dXJlLCBjb25jZW50cmF0aW9uLCBzdXJmYWNlIGFyZWEgKGNydXNoaW5nIHNvbGlkIGNodW5rcyBpbnRvIHBvd2RlciksIGFuZCBjYXRhbHlzdCBiZWRzIHdpdGhvdXQgdHJpZ2dlcmluZyBydW5hd2F5IGV4cGxvc2lvbnMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNFRjQ0NDQnLFxuICAgIHJvb2ZDb2xvcjogJyMxRTI5M0InLFxuICAgIHdhbGxDb2xvcjogJyMwRjE3MkEnLFxuICAgIGFjY2Vzc29yeTogJ3JhY2VyX2hlbG1ldCcsXG4gICAgYW5pbUtpbmQ6ICduZW9uJyxcbiAgICBzdGlja2VyRW1vamk6ICdcdUQ4M0NcdURGQ0VcdUZFMEYnLFxuICB9LFxuICB7XG4gICAgaWQ6IDQxLFxuICAgIGRpc3RyaWN0SWQ6IDcsXG4gICAgdGl0bGU6IFwiRXF1aWxpYnJpdW0gU2Vlc2F3IChMZSBDaGF0ZWxpZXIncyBQcmluY2lwbGUpXCIsXG4gICAgc2hvcnRUaXRsZTogJ0VxdWlsaWJyaXVtIFNlZXNhdycsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvNDEtaW5kdXN0cmlhbC1lcXVpbGlicml1bS1iYWxhbmNlci8nLFxuICAgIHNraWxsQmFkZ2U6IFwiQ2hlbWljYWwgRXF1aWxpYnJpdW0gJiBMZSBDaGF0ZWxpZXIncyBQcmluY2lwbGVcIixcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHMTBcdTIwMTNHMTInLFxuICAgIGdyYWRlVGllcnM6IFsnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBjaGVtaWNhbCBwbGFudCBzdHJhdGVnaXN0IHdlYXJpbmcgYSBnbG93aW5nIGhlYWRzZXQuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ01heGltaXplIGFtbW9uaWEgb3IgZHllIHByb2R1Y3Rpb24gaW5zaWRlIGEgcmV2ZXJzaWJsZSBpbmR1c3RyaWFsIHJlYWN0b3IgYnkgYXBwbHlpbmcgc3RyYXRlZ2ljIHN0cmVzc2VzXHUyMDE0Y29uY2VudHJhdGlvbiBzcGlrZXMsIHByZXNzdXJlIHNxdWVlemVzLCBhbmQgdGVtcGVyYXR1cmUgc2hpZnRzXHUyMDE0dG8gcHVzaCBlcXVpbGlicml1bSB0b3dhcmQgdGhlIHByb2R1Y3Qgc2lkZS4nLFxuICAgIGFjY2VudENvbG9yOiAnIzBFQTVFOScsXG4gICAgcm9vZkNvbG9yOiAnIzAzNjlBMScsXG4gICAgd2FsbENvbG9yOiAnI0UwRjJGRScsXG4gICAgYWNjZXNzb3J5OiAncGxhbnRfaGVhZHNldCcsXG4gICAgYW5pbUtpbmQ6ICdzdGVhbScsXG4gICAgc3RpY2tlckVtb2ppOiAnXHUyMUNDJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0MixcbiAgICBkaXN0cmljdElkOiA3LFxuICAgIHRpdGxlOiAnVm9sdGFpYyBCYXR0ZXJ5IEJ1aWxkZXInLFxuICAgIHNob3J0VGl0bGU6ICdWb2x0YWljIEJhdHRlcnknLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzQyLXZvbHRhaWMtY2lyY3VpdC1sYWIvJyxcbiAgICBza2lsbEJhZGdlOiAnRWxlY3Ryb2NoZW1pc3RyeSwgR2FsdmFuaWMgQ2VsbHMgJiBTdGFuZGFyZCBSZWR1Y3Rpb24gUG90ZW50aWFscycsXG4gICAgZ3JhZGVMYWJlbDogJ0hTIENoZW1pc3RyeSwgRzExXHUyMDEzRzEyJyxcbiAgICBncmFkZVRpZXJzOiBbJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgZmllbGQgZWxlY3Ryb2NoZW1pc3Qgd2lyaW5nIHBvcnRhYmxlIGJlYWtlciBiYXR0ZXJpZXMuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ1Bvd2VyIG9mZi1ncmlkIHJlc2VhcmNoIG91dHBvc3RzIGJ5IHBhaXJpbmcgdHdvIGhhbGYtY2VsbCBtZXRhbCBlbGVjdHJvZGVzIGFuZCBhIHNhbHQgYnJpZGdlIHRvIGhpdCBleGFjdCB0YXJnZXQgdm9sdGFnZXMgKEVcdTAwQjBjZWxsID0gRVx1MDBCMGNhdGhvZGUgLSBFXHUwMEIwYW5vZGUpLicsXG4gICAgYWNjZW50Q29sb3I6ICcjRUFCMzA4JyxcbiAgICByb29mQ29sb3I6ICcjQ0E4QTA0JyxcbiAgICB3YWxsQ29sb3I6ICcjRkVGOUMzJyxcbiAgICBhY2Nlc3Nvcnk6ICdzcGFya19nb2dnbGVzJyxcbiAgICBhbmltS2luZDogJ25lb24nLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRFx1REQwQicsXG4gIH0sXG4gIHtcbiAgICBpZDogNDMsXG4gICAgZGlzdHJpY3RJZDogNyxcbiAgICB0aXRsZTogJ1JlZG94IFJ1c3QgUmVzY3VlJyxcbiAgICBzaG9ydFRpdGxlOiAnUmVkb3ggUmVzY3VlJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS80My1yZWRveC1ydXN0LXJlc2N1ZS8nLFxuICAgIHNraWxsQmFkZ2U6ICdPeGlkYXRpb24gTnVtYmVycyAmIFJlZG94IFJlYWN0aW9ucycsXG4gICAgZ3JhZGVMYWJlbDogJ0hTIENoZW1pc3RyeSwgRzEwXHUyMDEzRzEyJyxcbiAgICBncmFkZVRpZXJzOiBbJ2hpZ2gnXSxcbiAgICBwbGF5ZXJEZXNjcmlwdGlvbjogJ0EgbWFyaW5lIGNvcnJvc2lvbiBlbmdpbmVlciByYXBwZWxsaW5nIGFsb25nIGJyaWRnZSBnaXJkZXJzLicsXG4gICAgY29uY2VwdDpcbiAgICAgICdQcm90ZWN0IGEgY29hc3RhbCBzdGVlbCBicmlkZ2UgZnJvbSBzYWx0d2F0ZXIgb3hpZGF0aW9uIGJ5IHRyYWNraW5nIGVsZWN0cm9uIGxvc3MvZ2FpbiBhbmQgYXR0YWNoaW5nIHNhY3JpZmljaWFsIGFub2RlcyAoemluYyBvciBtYWduZXNpdW0gYmxvY2tzKSB0byB2dWxuZXJhYmxlIHBpZXJzLicsXG4gICAgYWNjZW50Q29sb3I6ICcjRUE1ODBDJyxcbiAgICByb29mQ29sb3I6ICcjNDc1NTY5JyxcbiAgICB3YWxsQ29sb3I6ICcjQ0JENUUxJyxcbiAgICBhY2Nlc3Nvcnk6ICdtYXJpbmVfaGVsbWV0JyxcbiAgICBhbmltS2luZDogJ3dhdmVzJyxcbiAgICBzdGlja2VyRW1vamk6ICdcdUQ4M0NcdURGMDknLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09IERJU1RSSUNUIDg6IE9yZ2FuaWMsIE51Y2xlYXIgJiBHcmVlbiBIb3Jpem9uICg0NC01MCkgPT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiA0NCxcbiAgICBkaXN0cmljdElkOiA4LFxuICAgIHRpdGxlOiAnSHlkcm9jYXJib24gSGlnaHdheScsXG4gICAgc2hvcnRUaXRsZTogJ0h5ZHJvY2FyYm9uIEh3eScsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvNDQtaHlkcm9jYXJib24taGlnaHdheS8nLFxuICAgIHNraWxsQmFkZ2U6ICdPcmdhbmljIENoZW1pc3RyeSBcdTIwMTQgQWxrYW5lcywgQWxrZW5lcywgQWxreW5lcyAmIElzb21lcnMnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIG1vbGVjdWxhciBkZXNpZ25lciBhcnJhbmdpbmcgZ2xvd2luZyBjYXJib24gbm9kZXMuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ0Fzc2VtYmxlIHNwZWNpZmljIGh5ZHJvY2FyYm9uIGZ1ZWxzIGFuZCBzdHJ1Y3R1cmFsIGlzb21lcnMgKHBlbnRhbmUsIGlzb3BlbnRhbmUsIG5lb3BlbnRhbmUsIHByb3BlbmUsIGJ1dHluZSkgb24gYSBjYXJib24tYmFja2JvbmUgYXNzZW1ibHkgdHJhY2sgd2hlcmUgZXZlcnkgY2FyYm9uIG11c3QgZm9ybSBleGFjdGx5IGZvdXIgYm9uZHMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMzOEJERjgnLFxuICAgIHJvb2ZDb2xvcjogJyM0NzU1NjknLFxuICAgIHdhbGxDb2xvcjogJyNGMUY1RjknLFxuICAgIGFjY2Vzc29yeTogJ2Rlc2lnbmVyX2JlcmV0JyxcbiAgICBhbmltS2luZDogJ25lb24nLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRFx1REVFM1x1RkUwRicsXG4gIH0sXG4gIHtcbiAgICBpZDogNDUsXG4gICAgZGlzdHJpY3RJZDogOCxcbiAgICB0aXRsZTogJ0Z1bmN0aW9uYWwgR3JvdXAgUGVyZnVtZXInLFxuICAgIHNob3J0VGl0bGU6ICdBcm9tYSBQZXJmdW1lcicsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvNDUtYXJvbWEtYWxjaGVtaXN0LWxhYi8nLFxuICAgIHNraWxsQmFkZ2U6ICdPcmdhbmljIEZ1bmN0aW9uYWwgR3JvdXBzIFx1MjAxNCBBbGNvaG9scywgRXN0ZXJzLCBDYXJib3h5bGljIEFjaWRzLCBLZXRvbmVzICYgQW1pbmVzJyxcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHMTFcdTIwMTNHMTInLFxuICAgIGdyYWRlVGllcnM6IFsnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBjcmVhdGl2ZSBib3RhbmljYWwgY2hlbWlzdCBpbiBhIHN1bmxpdCBncmVlbmhvdXNlIHN0dWRpby4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnU3ludGhlc2l6ZSBjdXN0b20gZnJ1aXQgc2NlbnRzIChiYW5hbmEgaXNvYW15bCBhY2V0YXRlLCB3aW50ZXJncmVlbiBtZXRoeWwgc2FsaWN5bGF0ZSwgdmFuaWxsYSB2YW5pbGxpbikgaW4gYSBib3V0aXF1ZSBwZXJmdW1lcnkgYnkgc3dhcHBpbmcgZnVuY3Rpb25hbCBncm91cHMgb250byBjYXJib24gc2tlbGV0b25zLicsXG4gICAgYWNjZW50Q29sb3I6ICcjRjQ3MkI2JyxcbiAgICByb29mQ29sb3I6ICcjMTBCOTgxJyxcbiAgICB3YWxsQ29sb3I6ICcjRUNGREY1JyxcbiAgICBhY2Nlc3Nvcnk6ICdib3RhbmljYWxfaGF0JyxcbiAgICBhbmltS2luZDogJ3NwYXJrbGUnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzQ1x1REYzOCcsXG4gIH0sXG4gIHtcbiAgICBpZDogNDYsXG4gICAgZGlzdHJpY3RJZDogOCxcbiAgICB0aXRsZTogJ1BvbHltZXIgTG9vbScsXG4gICAgc2hvcnRUaXRsZTogJ1BvbHltZXIgTG9vbScsXG4gICAgdXJsOiAnaHR0cHM6Ly9haWtpZGFzaWEuZ2l0aHViLmlvL0IwMS1TY2llbmNlLS1DaGVtaXN0cnkvNDYtcG9seW1lci1sb29tLycsXG4gICAgc2tpbGxCYWRnZTogJ1BvbHltZXJpemF0aW9uICYgU3ludGhldGljIHZzLiBOYXR1cmFsIE1hdGVyaWFscycsXG4gICAgZ3JhZGVMYWJlbDogJ01pZGRsZSAvIEhTLCBHN1x1MjAxM0cxMScsXG4gICAgZ3JhZGVUaWVyczogWydtaWRkbGUnLCAnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBtYXRlcmlhbHMtc2NpZW5jZSB3ZWF2ZXIgb3BlcmF0aW5nIGEgbmFub3NjYWxlIGxvb20uJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ1dlYXZlIGN1c3RvbSBwb2x5bWVycyAoZmxleGlibGUgY2xpbmcgZmlsbSwgYm91bmN5IHJ1YmJlciwgcmlnaWQgS2V2bGFyLWxpa2UgYXJtb3IpIGJ5IGxpbmtpbmcgbW9ub21lciBiZWFkcyBhbmQgYWRkaW5nIGNyb3NzLWxpbmtzIHRvIHN1cnZpdmUgbWVjaGFuaWNhbCBwdWxsIGFuZCBpbXBhY3QgdGVzdHMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNBODU1RjcnLFxuICAgIHJvb2ZDb2xvcjogJyM5MzMzRUEnLFxuICAgIHdhbGxDb2xvcjogJyNGQUY1RkYnLFxuICAgIGFjY2Vzc29yeTogJ3dlYXZlcl9iYW5kJyxcbiAgICBhbmltS2luZDogJ3NwYXJrbGUnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzRVx1RERGNicsXG4gIH0sXG4gIHtcbiAgICBpZDogNDcsXG4gICAgZGlzdHJpY3RJZDogOCxcbiAgICB0aXRsZTogJ0hhbGYtTGlmZSBBcmNoYWVvbG9neSBMYWInLFxuICAgIHNob3J0VGl0bGU6ICdIYWxmLUxpZmUgTGFiJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS80Ny1pc290b3BlLXRpbWUtbGFiLycsXG4gICAgc2tpbGxCYWRnZTogJ051Y2xlYXIgRGVjYXkgJiBSYWRpb2FjdGl2ZSBIYWxmLUxpZmUgRGF0aW5nJyxcbiAgICBncmFkZUxhYmVsOiAnSFMgQ2hlbWlzdHJ5LCBHMTBcdTIwMTNHMTInLFxuICAgIGdyYWRlVGllcnM6IFsnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQSBtdXNldW0gYXJjaGFlb21ldHJpc3Qgc2Nhbm5pbmcgcHJpY2VsZXNzIGFydGlmYWN0cy4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnRGF0ZSBhbmNpZW50IHNjcm9sbHMsIGRpbm9zYXVyLWVyYSB2b2xjYW5pYyByb2NrLCBhbmQgc3BhY2UgbWV0ZW9yaXRlcyBieSBtZWFzdXJpbmcgcmVtYWluaW5nIHBhcmVudC10by1kYXVnaHRlciBpc290b3BlIHJhdGlvcyAoQy0xNCwgSy00MCwgVS0yMzgpLicsXG4gICAgYWNjZW50Q29sb3I6ICcjRjU5RTBCJyxcbiAgICByb29mQ29sb3I6ICcjQjQ1MzA5JyxcbiAgICB3YWxsQ29sb3I6ICcjRkVGM0M3JyxcbiAgICBhY2Nlc3Nvcnk6ICdhcmNoYWVvbG9neV9oYXQnLFxuICAgIGFuaW1LaW5kOiAnc3BhcmtsZScsXG4gICAgc3RpY2tlckVtb2ppOiAnXHVEODNFXHVERDk1JyxcbiAgfSxcbiAge1xuICAgIGlkOiA0OCxcbiAgICBkaXN0cmljdElkOiA4LFxuICAgIHRpdGxlOiAnTnVjbGVhciBDaGFpbiBSZWFjdG9yIENvbnRyb2wnLFxuICAgIHNob3J0VGl0bGU6ICdDaGFpbiBSZWFjdG9yJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS80OC1jb3JlLWJhbGFuY2UtcHJvdG9jb2wvJyxcbiAgICBza2lsbEJhZGdlOiAnTnVjbGVhciBGaXNzaW9uLCBGdXNpb24gJiBCYWxhbmNpbmcgTnVjbGVhciBFcXVhdGlvbnMnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIG51Y2xlYXIgc2FmZXR5IGVuZ2luZWVyIGF0IGEgZ2xvd2luZyBnbGFzcyBjb250cm9sIGRlc2suJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ0tlZXAgYSBjbGVhbi1lbmVyZ3kgZmlzc2lvbiByZWFjdG9yIGdlbmVyYXRpbmcgc3RlYWR5IGNpdHkgcG93ZXIgYnkgYmFsYW5jaW5nIGFscGhhL2JldGEvbmV1dHJvbiBudWNsZWFyIGVxdWF0aW9ucyBhbmQgcmFpc2luZyBvciBsb3dlcmluZyBib3JvbiBjb250cm9sIHJvZHMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMzOEJERjgnLFxuICAgIHJvb2ZDb2xvcjogJyMwMjg0QzcnLFxuICAgIHdhbGxDb2xvcjogJyMwRjE3MkEnLFxuICAgIGFjY2Vzc29yeTogJ251Y2xlYXJfdmlzb3InLFxuICAgIGFuaW1LaW5kOiAnbmVvbicsXG4gICAgc3RpY2tlckVtb2ppOiAnXHUyNjIyXHVGRTBGJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0OSxcbiAgICBkaXN0cmljdElkOiA4LFxuICAgIHRpdGxlOiAnRmxhbWUgVGVzdCBGaXJld29ya3MgRmFjdG9yeScsXG4gICAgc2hvcnRUaXRsZTogJ0ZpcmV3b3JrcyBCYXknLFxuICAgIHVybDogJ2h0dHBzOi8vYWlraWRhc2lhLmdpdGh1Yi5pby9CMDEtU2NpZW5jZS0tQ2hlbWlzdHJ5LzQ5LXF1YW50dW0tc3Bhcmstc3ltcGhvbnkvJyxcbiAgICBza2lsbEJhZGdlOiAnQXRvbWljIEVtaXNzaW9uIFNwZWN0cmEgJiBRdWFudHVtIEVuZXJneSBMZXZlbHMnLFxuICAgIGdyYWRlTGFiZWw6ICdIUyBDaGVtaXN0cnksIEcxMFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydoaWdoJ10sXG4gICAgcGxheWVyRGVzY3JpcHRpb246ICdBIG1hc3RlciBweXJvdGVjaG5pY2lhbiB3ZWFyaW5nIHRpbnRlZCBzYWZldHkgZ2xhc3NlcyBvbiBhIHJvb2Z0b3AgYmFyZ2UuJyxcbiAgICBjb25jZXB0OlxuICAgICAgJ0Nob3Jlb2dyYXBoIGEgZmVzdGl2YWwgZmlyZXdvcmtzIHNob3cgYnkgcGFja2luZyBzaGVsbHMgd2l0aCBtZXRhbCBzYWx0cyAoTGksIE5hLCBLLCBDYSwgQ3UsIEJhLCBTcikgdGhhdCBlbWl0IGV4YWN0IHJhaW5ib3cgd2F2ZWxlbmd0aHMgd2hlbiBlbGVjdHJvbnMgZHJvcCBiZXR3ZWVuIGVuZXJneSBsZXZlbHMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyNGNDNGNUUnLFxuICAgIHJvb2ZDb2xvcjogJyM0QzFEOTUnLFxuICAgIHdhbGxDb2xvcjogJyMxRTFCNEInLFxuICAgIGFjY2Vzc29yeTogJ3B5cm9fZ2xhc3NlcycsXG4gICAgYW5pbUtpbmQ6ICdmaXJld29ya3MnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzQ1x1REY4NicsXG4gIH0sXG4gIHtcbiAgICBpZDogNTAsXG4gICAgZGlzdHJpY3RJZDogOCxcbiAgICB0aXRsZTogJ0dyZWVuIENoZW1pc3RyeSBDbGVhbnVwIENyZXcnLFxuICAgIHNob3J0VGl0bGU6ICdHcmVlbiBDbGVhbnVwJyxcbiAgICB1cmw6ICdodHRwczovL2Fpa2lkYXNpYS5naXRodWIuaW8vQjAxLVNjaWVuY2UtLUNoZW1pc3RyeS81MC1yaXZlci13YXRlcnNoZWQtcmVzY3VlLycsXG4gICAgc2tpbGxCYWRnZTogJ1dhdGVyIFF1YWxpdHksIFN0b2ljaGlvbWV0cnkgJiBFbnZpcm9ubWVudGFsIENoZW1pc3RyeSBDYXBzdG9uZScsXG4gICAgZ3JhZGVMYWJlbDogJ01pZCAvIEhTIC8gR0VELCBHOFx1MjAxM0cxMicsXG4gICAgZ3JhZGVUaWVyczogWydtaWRkbGUnLCAnaGlnaCddLFxuICAgIHBsYXllckRlc2NyaXB0aW9uOiAnQW4gZW52aXJvbm1lbnRhbCBjaGVtaXN0cnkgY29tbWFuZGVyIGNvb3JkaW5hdGluZyByaXZlciByZXNwb25zZSBib2F0cy4nLFxuICAgIGNvbmNlcHQ6XG4gICAgICAnUmVzY3VlIGEgdG93blx1MjAxOXMgcml2ZXIgd2F0ZXJzaGVkIGFmdGVyIGFuIGluZHVzdHJpYWwgc3BpbGwgYnkgZGlhZ25vc2luZyBwSCwgZGlzc29sdmVkIG94eWdlbiwgaGVhdnktbWV0YWwgcHJlY2lwaXRhdGVzLCBhbmQgdGhlcm1hbCBwb2xsdXRpb24gYWNyb3NzIGZpdmUgcml2ZXIgc3RhdGlvbnMuJyxcbiAgICBhY2NlbnRDb2xvcjogJyMxMEI5ODEnLFxuICAgIHJvb2ZDb2xvcjogJyMwNTk2NjknLFxuICAgIHdhbGxDb2xvcjogJyNEMUZBRTUnLFxuICAgIGFjY2Vzc29yeTogJ2Vjb19jYXAnLFxuICAgIGFuaW1LaW5kOiAnd2F2ZXMnLFxuICAgIHN0aWNrZXJFbW9qaTogJ1x1RDgzQ1x1REYzRicsXG4gIH0sXG5dO1xuXG4vLyBDb21wdXRlIHNjZW5pYyBzdGFnZ2VyZWQgMi1yb3cgcG9zaXRpb25zIHdpdGhpbiBlYWNoIGRpc3RyaWN0IHNvIGJ1aWxkaW5ncyBuZXZlciBvdmVybGFwXG4vLyBhbmQgZm9sbG93IGEgbGl2ZWx5IFRvY2EgQm9jYSBXb3JsZCBzdHJlZXQvdGVycmFjZSByaHl0aG0uXG5leHBvcnQgY29uc3QgU1BBQ0VTOiBTcGFjZURlZltdID0gKCgpID0+IHtcbiAgY29uc3QgYnlEaXN0cmljdCA9IG5ldyBNYXA8bnVtYmVyLCBPbWl0PFNwYWNlRGVmLCAnd29ybGRYJyB8ICd3b3JsZFknPltdPigpO1xuICBmb3IgKGNvbnN0IHMgb2YgUkFXX1NQQUNFUykge1xuICAgIGNvbnN0IGFyciA9IGJ5RGlzdHJpY3QuZ2V0KHMuZGlzdHJpY3RJZCkgPz8gW107XG4gICAgYXJyLnB1c2gocyk7XG4gICAgYnlEaXN0cmljdC5zZXQocy5kaXN0cmljdElkLCBhcnIpO1xuICB9XG5cbiAgY29uc3QgcGxhY2VkOiBTcGFjZURlZltdID0gW107XG4gIGZvciAoY29uc3QgZCBvZiBESVNUUklDVFMpIHtcbiAgICBjb25zdCBsaXN0ID0gYnlEaXN0cmljdC5nZXQoZC5pZCkgPz8gW107XG4gICAgY29uc3QgbWFyZ2luID0gMjAwO1xuICAgIGNvbnN0IHNwYW4gPSBkLmVuZFggLSBkLnN0YXJ0WCAtIG1hcmdpbiAqIDI7XG4gICAgY29uc3Qgc3RlcCA9IGxpc3QubGVuZ3RoID4gMSA/IHNwYW4gLyAobGlzdC5sZW5ndGggLSAxKSA6IDA7XG5cbiAgICBsaXN0LmZvckVhY2goKHMsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgd29ybGRYID0gTWF0aC5yb3VuZChkLnN0YXJ0WCArIG1hcmdpbiArIGlkeCAqIHN0ZXApO1xuICAgICAgLy8gU3RhZ2dlciBiZXR3ZWVuIHVwcGVyIHRlcnJhY2UgKHkgfiA1MzApIGFuZCBsb3dlciB3YXRlcmZyb250L2JvdWxldmFyZCAoeSB+IDc0NSlcbiAgICAgIC8vIHdpdGggc3VidGxlIGdlbnRsZSB1bmR1bGF0aW9uIGZvciBzdG9yeWJvb2sgY2hhcm1cbiAgICAgIGNvbnN0IGlzVXBwZXIgPSBpZHggJSAyID09PSAwO1xuICAgICAgY29uc3QgYmFzZVkgPSBpc1VwcGVyID8gNTQ1IDogNzU1O1xuICAgICAgY29uc3Qgd2F2ZSA9IE1hdGgucm91bmQoTWF0aC5zaW4oaWR4ICogMS40ICsgZC5pZCkgKiAxOCk7XG4gICAgICAvLyBTcGVjaWFsIGVsZXZhdGlvbiB0d2Vha3MgZm9yIEdhcyBMYXdzICYgU2t5LVNlYSBGcm9udGllciAoU3VibWFyaW5lIGxvd2VyLCBCYWxsb29uIGhpZ2hlciEpXG4gICAgICBsZXQgZXh0cmFZID0gMDtcbiAgICAgIGlmIChzLmlkID09PSAyNyB8fCBzLmlkID09PSAzMCkgZXh0cmFZID0gNjU7XG4gICAgICBpZiAocy5pZCA9PT0gMjgpIGV4dHJhWSA9IC00NTtcbiAgICAgIGlmIChzLmlkID09PSA0OSB8fCBzLmlkID09PSA1MCkgZXh0cmFZID0gMzA7XG4gICAgICBwbGFjZWQucHVzaCh7XG4gICAgICAgIC4uLnMsXG4gICAgICAgIHdvcmxkWCxcbiAgICAgICAgd29ybGRZOiBiYXNlWSArIHdhdmUgKyBleHRyYVksXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuICByZXR1cm4gcGxhY2VkLnNvcnQoKGEsIGIpID0+IGEuaWQgLSBiLmlkKTtcbn0pKCk7XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXREaXN0cmljdEJ5SWQoaWQ6IG51bWJlcik6IERpc3RyaWN0RGVmIHtcbiAgcmV0dXJuIERJU1RSSUNUUy5maW5kKChkKSA9PiBkLmlkID09PSBpZCkgPz8gRElTVFJJQ1RTWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3BhY2VCeUlkKGlkOiBudW1iZXIpOiBTcGFjZURlZiB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiBTUEFDRVMuZmluZCgocykgPT4gcy5pZCA9PT0gaWQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3BhY2VzSW5EaXN0cmljdChkaXN0cmljdElkOiBudW1iZXIpOiBTcGFjZURlZltdIHtcbiAgcmV0dXJuIFNQQUNFUy5maWx0ZXIoKHMpID0+IHMuZGlzdHJpY3RJZCA9PT0gZGlzdHJpY3RJZCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXREaXN0cmljdEF0WCh3b3JsZFg6IG51bWJlcik6IERpc3RyaWN0RGVmIHtcbiAgZm9yIChjb25zdCBkIG9mIERJU1RSSUNUUykge1xuICAgIGlmICh3b3JsZFggPj0gZC5zdGFydFggJiYgd29ybGRYIDwgZC5lbmRYKSB7XG4gICAgICByZXR1cm4gZDtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHdvcmxkWCA8IDAgPyBESVNUUklDVFNbMF0gOiBESVNUUklDVFNbRElTVFJJQ1RTLmxlbmd0aCAtIDFdO1xufVxuIiwgImltcG9ydCB0eXBlIFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBTcGFjZURlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgT1VUTElORSA9ICcjMkIyMzM2JztcblxuZnVuY3Rpb24gcm91bmRSZWN0UGF0aChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgcjogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgcmFkID0gTWF0aC5taW4ociwgdyAvIDIsIGggLyAyKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHggKyByYWQsIHkpO1xuICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcmFkKTtcbiAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHJhZCk7XG4gIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcmFkKTtcbiAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByYWQpO1xuICBjdHguY2xvc2VQYXRoKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdSb3VuZGVkQm94KFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICByOiBudW1iZXIsXG4gIGZpbGw6IHN0cmluZyxcbiAgc3Ryb2tlID0gT1VUTElORSxcbiAgbGluZVdpZHRoID0gNC41XG4pOiB2b2lkIHtcbiAgcm91bmRSZWN0UGF0aChjdHgsIHgsIHksIHcsIGgsIHIpO1xuICBjdHguZmlsbFN0eWxlID0gZmlsbDtcbiAgY3R4LmZpbGwoKTtcbiAgaWYgKGxpbmVXaWR0aCA+IDApIHtcbiAgICBjdHgubGluZVdpZHRoID0gbGluZVdpZHRoO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0NpcmNsZShcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICByOiBudW1iZXIsXG4gIGZpbGw6IHN0cmluZyxcbiAgc3Ryb2tlID0gT1VUTElORSxcbiAgbGluZVdpZHRoID0gNFxuKTogdm9pZCB7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyh4LCB5LCByLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSBmaWxsO1xuICBjdHguZmlsbCgpO1xuICBpZiAobGluZVdpZHRoID4gMCkge1xuICAgIGN0eC5saW5lV2lkdGggPSBsaW5lV2lkdGg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3V2luZG93KFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICBnbGFzc0NvbG9yID0gJyNCQUU2RkQnXG4pOiB2b2lkIHtcbiAgZHJhd1JvdW5kZWRCb3goY3R4LCB4LCB5LCB3LCBoLCA4LCBnbGFzc0NvbG9yLCBPVVRMSU5FLCAzLjUpO1xuICAvLyBTcGVjdWxhciBzaGluZVxuICBjdHguc2F2ZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwyNTUsMjU1LDAuNzUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgY3R4Lm1vdmVUbyh4ICsgNywgeSArIGggLSA5KTtcbiAgY3R4LmxpbmVUbyh4ICsgdyAtIDgsIHkgKyA4KTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3RG9vcihcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgY29sb3IgPSAnI0Q5NzcwNidcbik6IHZvaWQge1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oeCwgeSArIGgpO1xuICBjdHgubGluZVRvKHgsIHkgKyB3IC8gMik7XG4gIGN0eC5hcmMoeCArIHcgLyAyLCB5ICsgdyAvIDIsIHcgLyAyLCBNYXRoLlBJLCAwKTtcbiAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGgpO1xuICBjdHguY2xvc2VQYXRoKCk7XG4gIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gIGN0eC5zdHJva2UoKTtcbiAgZHJhd0NpcmNsZShjdHgsIHggKyB3IC0gOSwgeSArIGggKiAwLjYsIDMuNSwgJyNGREUwNDcnLCBPVVRMSU5FLCAyKTtcbn1cblxuZnVuY3Rpb24gZHJhd0JhZGdlTGFiZWwoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgdGV4dDogc3RyaW5nLFxuICBiZyA9ICcjMkIyMzM2JyxcbiAgZmcgPSAnI0ZGRkZGRicsXG4gIGZvbnRTaXplID0gMTVcbik6IHZvaWQge1xuICBjdHguc2F2ZSgpO1xuICBjdHguZm9udCA9IGBib2xkICR7Zm9udFNpemV9cHggXCJWYXJlbGFSb3VuZFwiLCBcIk51bml0b1wiLCBzYW5zLXNlcmlmYDtcbiAgY29uc3QgbSA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KTtcbiAgY29uc3QgcHcgPSBtLndpZHRoICsgMTg7XG4gIGNvbnN0IHBoID0gZm9udFNpemUgKyAxMDtcbiAgZHJhd1JvdW5kZWRCb3goY3R4LCB4IC0gcHcgLyAyLCB5IC0gcGggLyAyLCBwdywgcGgsIHBoIC8gMiwgYmcsIE9VVExJTkUsIDMpO1xuICBjdHguZmlsbFN0eWxlID0gZmc7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICBjdHguZmlsbFRleHQodGV4dCwgeCwgeSArIDEpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3R3JvdW5kU2hhZG93KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeCA9IDEyOCwgY3kgPSAyMjQsIHJ4ID0gODYsIHJ5ID0gMTgpOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZShjeCwgY3ksIHJ4LCByeSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNDMsIDM1LCA1NCwgMC4xNiknO1xuICBjdHguZmlsbCgpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3QmFzZUNvdHRhZ2UoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBzcGFjZTogU3BhY2VEZWYsXG4gIHJvb2ZTdHlsZTogJ2dhYmxlZCcgfCAnY3VydmVkJyB8ICdmbGF0JyB8ICdkb21lJyB8ICd0b3dlcidcbik6IHZvaWQge1xuICBjb25zdCBieCA9IDQ4O1xuICBjb25zdCBieSA9IDExMjtcbiAgY29uc3QgYncgPSAxNjA7XG4gIGNvbnN0IGJoID0gMTA4O1xuXG4gIGlmIChyb29mU3R5bGUgPT09ICdkb21lJykge1xuICAgIC8vIFNsZWVrIGRvbWUgYnVpbGRpbmdcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygxMjgsIDE0MCwgNzQsIE1hdGguUEksIDApO1xuICAgIGN0eC5saW5lVG8oMjAyLCAyMTgpO1xuICAgIGN0eC5saW5lVG8oNTQsIDIxOCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzcGFjZS53YWxsQ29sb3I7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gNC41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRG9tZSBnbGFzcyBjYXBcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygxMjgsIDEzOCwgNjAsIE1hdGguUEkgKiAxLjA1LCAtMC4wNSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNwYWNlLnJvb2ZDb2xvcjtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU3BlY3VsYXIgY3VydmUgb24gZG9tZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDEyOCwgMTM4LCA0NiwgTWF0aC5QSSAqIDEuMTgsIE1hdGguUEkgKiAxLjQ4KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsMjU1LDI1NSwwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGRyYXdEb29yKGN0eCwgMTEwLCAxNjgsIDM2LCA1MCwgc3BhY2UuYWNjZW50Q29sb3IpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGlmIChyb29mU3R5bGUgPT09ICd0b3dlcicpIHtcbiAgICBkcmF3Um91bmRlZEJveChjdHgsIDcyLCA2NiwgMTEyLCAxNTQsIDE4LCBzcGFjZS53YWxsQ29sb3IpO1xuICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNjQsIDUyLCAxMjgsIDI2LCAxMiwgc3BhY2Uucm9vZkNvbG9yKTtcbiAgICBkcmF3RG9vcihjdHgsIDExMCwgMTc0LCAzNiwgNDYsIHNwYWNlLmFjY2VudENvbG9yKTtcbiAgICByZXR1cm47XG4gIH1cblxuICAvLyBTdGFuZGFyZCBjb3p5IHdhbGwgYm9keVxuICBkcmF3Um91bmRlZEJveChjdHgsIGJ4LCBieSwgYncsIGJoLCAxOCwgc3BhY2Uud2FsbENvbG9yKTtcbiAgLy8gU3VidGxlIHdhbGwgYmFzZSB0cmltXG4gIGRyYXdSb3VuZGVkQm94KGN0eCwgYnggKyAyLCBieSArIGJoIC0gMTYsIGJ3IC0gNCwgMTYsIDgsICdyZ2JhKDQzLDM1LDU0LDAuMDgpJywgJ3RyYW5zcGFyZW50JywgMCk7XG5cbiAgaWYgKHJvb2ZTdHlsZSA9PT0gJ2dhYmxlZCcpIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygzNCwgYnkgKyAxMCk7XG4gICAgY3R4LmxpbmVUbygxMjgsIDUyKTtcbiAgICBjdHgubGluZVRvKDIyMiwgYnkgKyAxMCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzcGFjZS5yb29mQ29sb3I7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gNC41O1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0gZWxzZSBpZiAocm9vZlN0eWxlID09PSAnY3VydmVkJykge1xuICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMzgsIDc2LCAxODAsIDQ4LCAyNCwgc3BhY2Uucm9vZkNvbG9yKTtcbiAgICAvLyBIaWdobGlnaHQgc3RyaXBlXG4gICAgZHJhd1JvdW5kZWRCb3goY3R4LCA1MiwgODQsIDE1MiwgMTAsIDUsICdyZ2JhKDI1NSwyNTUsMjU1LDAuMjgpJywgJ3RyYW5zcGFyZW50JywgMCk7XG4gIH0gZWxzZSB7XG4gICAgLy8gRmxhdCBtb2Rlcm4gbGFiIHJvb2Ygd2l0aCBwYXJhcGV0XG4gICAgZHJhd1JvdW5kZWRCb3goY3R4LCA0MCwgOTYsIDE3NiwgMjYsIDEyLCBzcGFjZS5yb29mQ29sb3IpO1xuICB9XG5cbiAgZHJhd0Rvb3IoY3R4LCAxMTAsIDE2OCwgMzYsIDUyLCBzcGFjZS5hY2NlbnRDb2xvcik7XG59XG5cbmZ1bmN0aW9uIGRyYXdTcGVjaWZpY0J1aWxkaW5nKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzcGFjZTogU3BhY2VEZWYpOiB2b2lkIHtcbiAgZHJhd0dyb3VuZFNoYWRvdyhjdHgpO1xuXG4gIHN3aXRjaCAoc3BhY2UuaWQpIHtcbiAgICBjYXNlIDE6IHtcbiAgICAgIC8vIEZyb3N0ICYgU3RlYW0gRXhwcmVzczogS2V0dGxlICsgZnJlZXplciBjYXIgZmFjdG9yeVxuICAgICAgLy8gTGVmdCBhbWJlciBoZWF0IGNvaWwgY2hpbW5leVxuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCA1NiwgNTIsIDI0LCA1MiwgOCwgJyNGOTczMTYnKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMTc0LCA0OCwgMjQsIDU2LCA4LCAnIzM4QkRGOCcpO1xuICAgICAgZHJhd0Jhc2VDb3R0YWdlKGN0eCwgc3BhY2UsICdjdXJ2ZWQnKTtcbiAgICAgIC8vIExlZnQgYW1iZXIgY29pbCB3aW5kb3csIHJpZ2h0IGZyb3N0eSB3aW5kb3dcbiAgICAgIGRyYXdXaW5kb3coY3R4LCA1OCwgMTM0LCA0MiwgMzQsICcjRkRCQTc0Jyk7XG4gICAgICBkcmF3V2luZG93KGN0eCwgMTU2LCAxMzQsIDQyLCAzNCwgJyNCQUU2RkQnKTtcbiAgICAgIC8vIEtldHRsZSBsaWQga25vYlxuICAgICAgZHJhd0NpcmNsZShjdHgsIDEyOCwgNjYsIDE0LCAnI0ZGRDE2NicpO1xuICAgICAgZHJhd0JhZGdlTGFiZWwoY3R4LCAxMjgsIDEwMCwgJ0lDRSAmIFRFQScsICcjMkIyMzM2JywgJyNGRkYnLCAxMik7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSAyOiB7XG4gICAgICAvLyBTaW5rIG9yIFNhaWwgU2hpcHlhcmQ6IFdhdGVyZnJvbnQgcGllciwgY3JhbmUsIGJhcmdlXG4gICAgICAvLyBQaWVyIGRlY2tcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMjgsIDE3OCwgMjAwLCAyNiwgMTAsICcjQzI4NTUwJyk7XG4gICAgICAvLyBXb29kZW4gcGlsaW5nc1xuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCA0NCwgMjAwLCAxNCwgMjQsIDQsICcjOEQ1QjM0Jyk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDE5OCwgMjAwLCAxNCwgMjQsIDQsICcjOEQ1QjM0Jyk7XG4gICAgICAvLyBCb2F0aG91c2VcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNDIsIDEwNiwgOTgsIDc0LCAxNCwgc3BhY2Uud2FsbENvbG9yKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMzYsIDkyLCAxMTAsIDIyLCAxMCwgc3BhY2Uucm9vZkNvbG9yKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCA1NiwgMTI0LCAzMCwgMjYsICcjN0REM0ZDJyk7XG4gICAgICBkcmF3RG9vcihjdHgsIDk2LCAxMzgsIDI4LCA0MiwgJyMwMjg0QzcnKTtcbiAgICAgIC8vIFNoaXB5YXJkIGNyYW5lXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE2NCwgMTc4KTtcbiAgICAgIGN0eC5saW5lVG8oMTY0LCA2Mik7XG4gICAgICBjdHgubGluZVRvKDIyMCwgODIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNGNTlFMEInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBIYW5naW5nIGNyYXRlXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDIxMiwgODQpO1xuICAgICAgY3R4LmxpbmVUbygyMTIsIDEyNik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDE5NiwgMTI2LCAzMiwgMjgsIDYsICcjRjU5RTBCJyk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSAzOiB7XG4gICAgICAvLyBQb3Rpb24gRmlsdGVyIFBhbnRyeTogQ3Jvb2tlZCBhcG90aGVjYXJ5IGNvdHRhZ2Ugd2l0aCBmbGFza3NcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNTQsIDExMiwgMTQ4LCAxMDgsIDE4LCBzcGFjZS53YWxsQ29sb3IpO1xuICAgICAgLy8gQ3Jvb2tlZCB3aXRjaHkvYXBvdGhlY2FyeSByb29mXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDMyLCAxMjIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTA2LCA4NiwgMTQ2LCAzNik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNzYsIDg2LCAyMjQsIDEyMik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc3BhY2Uucm9vZkNvbG9yO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gR2xvd2luZyBwb3Rpb24gd2luZG93c1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDg0LCAxNTIsIDE4LCAnI0MwODRGQycpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDE3MiwgMTUyLCAxOCwgJyMzNEQzOTknKTtcbiAgICAgIGRyYXdEb29yKGN0eCwgMTEwLCAxNjYsIDM2LCA1NCwgJyM5MjQwMEUnKTtcbiAgICAgIC8vIEhhbmdpbmcgaG9yc2VzaG9lIG1hZ25ldCBzaWduXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDEyOCwgMTI4LCAxMiwgTWF0aC5QSSwgMCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0VGNDQ0NCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDQ6IHtcbiAgICAgIC8vIEtpdGNoZW4gQWxjaGVteSBDYWZlOiBTdHJpcGVkIGF3bmluZyAmIHNpenpsaW5nIGNvdW50ZXJcbiAgICAgIGRyYXdCYXNlQ290dGFnZShjdHgsIHNwYWNlLCAnZmxhdCcpO1xuICAgICAgLy8gU3RyaXBlZCBhd25pbmdcbiAgICAgIGNvbnN0IHN0cmlwZXMgPSA2O1xuICAgICAgY29uc3QgYXdXID0gMTY4IC8gc3RyaXBlcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RyaXBlczsgaSsrKSB7XG4gICAgICAgIGRyYXdSb3VuZGVkQm94KFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICA0NCArIGkgKiBhd1csXG4gICAgICAgICAgMTA2LFxuICAgICAgICAgIGF3VyArIDEsXG4gICAgICAgICAgMjYsXG4gICAgICAgICAgNixcbiAgICAgICAgICBpICUgMiA9PT0gMCA/ICcjRkY1OTVFJyA6ICcjRkZGRkZGJyxcbiAgICAgICAgICBPVVRMSU5FLFxuICAgICAgICAgIDMuNVxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgZHJhd1dpbmRvdyhjdHgsIDU4LCAxNDQsIDQ0LCAzNCwgJyNGRUYwOEEnKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCAxNTQsIDE0NCwgNDQsIDM0LCAnI0E3RjNEMCcpO1xuICAgICAgLy8gR2lhbnQgY2hlZiBoYXQgc2lnbiBvbiByb29mXG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTE2LCA2OCwgMTYsICcjRkZGRkZGJyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTQwLCA2OCwgMTYsICcjRkZGRkZGJyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTI4LCA1OCwgMTgsICcjRkZGRkZGJyk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDEwNiwgNzQsIDQ0LCAxOCwgNiwgJyNGRkZGRkYnKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDU6IHtcbiAgICAgIC8vIFBhcnRpY2xlIEJvdW5jZSBBcmVuYTogRGFyayBnbGFzcyBzdGFkaXVtIHdpdGggbmVvbiBhdG9tc1xuICAgICAgZHJhd0Jhc2VDb3R0YWdlKGN0eCwgc3BhY2UsICdkb21lJyk7XG4gICAgICAvLyBHbG93aW5nIGF0b21zIGluc2lkZSBnbGFzc1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDk0LCAxMjIsIDgsICcjMzhCREY4JywgJyNGRkYnLCAyKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMjgsIDEwMiwgOSwgJyNGNDNGNUUnLCAnI0ZGRicsIDIpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDE2MCwgMTI2LCA4LCAnI0ZBQ0MxNScsICcjRkZGJywgMik7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSA2OiB7XG4gICAgICAvLyBTdWJhdG9taWMgRm9yZ2U6IENvc21pYyBwYXJ0aWNsZSBhY2NlbGVyYXRvciBkb21lIHdpdGggb3JiaXRhbCByaW5nXG4gICAgICBkcmF3QmFzZUNvdHRhZ2UoY3R4LCBzcGFjZSwgJ2RvbWUnKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKDEyOCwgMTEyKTtcbiAgICAgIGN0eC5yb3RhdGUoLTAuMjIpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMCwgMCwgODgsIDIyLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzIyRDNFRSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA4OCwgMCwgOCwgJyNGRkQxNjYnLCBPVVRMSU5FLCAyLjUpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIC04OCwgMCwgOCwgJyNGNDcyQjYnLCBPVVRMSU5FLCAyLjUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDc6IHtcbiAgICAgIC8vIElzb3RvcGUgVmF1bHQ6IFN0ZWFtcHVuayB0ZWFsIGJhbmsgdmF1bHQgd2l0aCBicmFzcyBzY2FsZXNcbiAgICAgIGRyYXdCYXNlQ290dGFnZShjdHgsIHNwYWNlLCAnZmxhdCcpO1xuICAgICAgLy8gVmF1bHQgcm91bmQgZG9vclxuICAgICAgZHJhd0NpcmNsZShjdHgsIDEyOCwgMTc0LCAzNCwgJyNEOTc3MDYnKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMjgsIDE3NCwgMjIsICcjRkRFNjhBJyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTI4LCAxNzQsIDcsICcjMkIyMzM2JywgT1VUTElORSwgMik7XG4gICAgICAvLyBCYWxhbmNlIHNjYWxlcyBvbiByb29mXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0Y1OUUwQic7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTI4LCA5Nik7XG4gICAgICBjdHgubGluZVRvKDEyOCwgNTYpO1xuICAgICAgY3R4Lm1vdmVUbyg4NiwgNjIpO1xuICAgICAgY3R4LmxpbmVUbygxNzAsIDYyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA4NiwgNzgsIDEyLCAnI0ZERTA0NycpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDE3MCwgNzgsIDEyLCAnIzM0RDM5OScpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgODoge1xuICAgICAgLy8gUGVyaW9kaWMgQ2l0eSBQbGFubmVyOiBNaW5pYXR1cmUgcGFzdGVsIHNreWxpbmUgb2YgZWxlbWVudCB0b3dlcnNcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMzYsIDE5OCwgMTg0LCAyMiwgMTAsICcjQzRCNUZEJyk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDQ0LCAxMDQsIDQwLCA5NiwgMTAsICcjRkRBNEFGJyk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDg4LCAxMzQsIDQyLCA2NiwgMTAsICcjRkRFNjhBJyk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDEzNCwgMTE4LCA0MCwgODIsIDEwLCAnIzkzQzVGRCcpO1xuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCAxNzgsIDgyLCAzNiwgMTE4LCAxMCwgJyNBN0YzRDAnKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCA1NCwgMTE4LCAyMCwgMTgsICcjRkZGJyk7XG4gICAgICBkcmF3V2luZG93KGN0eCwgMTQ0LCAxMzIsIDIwLCAxOCwgJyNGRkYnKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCAxODYsIDk4LCAyMCwgMTgsICcjRkZGJyk7XG4gICAgICBkcmF3QmFkZ2VMYWJlbChjdHgsIDEyOCwgNjYsICdMaSAgQyAgTmUnLCAnIzdDM0FFRCcsICcjRkZGJywgMTMpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgOToge1xuICAgICAgLy8gVHJlbmQgQ2xpbWJlcjogVGVycmFjZWQgM0QgcGVyaW9kaWMgbW91bnRhaW5zIHdpdGggY3J5c3RhbHNcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjgsIDIxOCk7XG4gICAgICBjdHgubGluZVRvKDc0LCAxMTYpO1xuICAgICAgY3R4LmxpbmVUbygxMjAsIDE1Mik7XG4gICAgICBjdHgubGluZVRvKDE2NiwgNjYpO1xuICAgICAgY3R4LmxpbmVUbygyMjYsIDIxOCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzOEJERjgnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gU25vdyBwZWFrICsgY3J5c3RhbFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxNDgsIDEwMik7XG4gICAgICBjdHgubGluZVRvKDE2NiwgNjYpO1xuICAgICAgY3R4LmxpbmVUbygxODYsIDEwOCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZGRkYnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEdsb3dpbmcgY3J5c3RhbCBvbiBsZWZ0IHBlYWtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNjQsIDkyLCAxOCwgMjgsIDYsICcjRjQ3MkI2Jyk7XG4gICAgICAvLyBSb3ZlciBhdCBiYXNlXG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDg0LCAxODYsIDU2LCAyOCwgMTAsICcjRkFDQzE1Jyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgOTYsIDIxNCwgOSwgJyMzMzQxNTUnKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMjgsIDIxNCwgOSwgJyMzMzQxNTUnKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDEwOiB7XG4gICAgICAvLyBFbGVjdHJvbiBTaGVsbCBBcmNoaXRlY3Q6IE1pZC1jZW50dXJ5IFF1YW50dW0gSG90ZWwgd2l0aCBvcmJpdGFsIGZsb29yc1xuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCA2MiwgNDYsIDEzMiwgMTc0LCAxOCwgJyNGRUYzQzcnKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNTQsIDM4LCAxNDgsIDIyLCAxMCwgJyM2MzY2RjEnKTtcbiAgICAgIC8vIExhYmVsZWQgZmxvb3JzXG4gICAgICBjb25zdCBmbG9vcnMgPSBbJzJwJywgJzJzJywgJzFzJ107XG4gICAgICBmbG9vcnMuZm9yRWFjaCgobGJsLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgZnkgPSA3MiArIGlkeCAqIDQyO1xuICAgICAgICBkcmF3Um91bmRlZEJveChjdHgsIDc0LCBmeSwgMTA4LCAzMiwgOCwgJyNFMEU3RkYnLCBPVVRMSU5FLCAzKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzEyRTgxJztcbiAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxNHB4IFwiVmFyZWxhUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYmwsIDg0LCBmeSArIDIxKTtcbiAgICAgICAgZHJhd0NpcmNsZShjdHgsIDEyNiwgZnkgKyAxNiwgNywgJyNGNTlFMEInLCBPVVRMSU5FLCAyKTtcbiAgICAgICAgZHJhd0NpcmNsZShjdHgsIDE1MiwgZnkgKyAxNiwgNywgJyMyMkQzRUUnLCBPVVRMSU5FLCAyKTtcbiAgICAgIH0pO1xuICAgICAgZHJhd0Rvb3IoY3R4LCAxMTIsIDE5NCwgMzIsIDI2LCAnI0Y1OUUwQicpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgMTE6IHtcbiAgICAgIC8vIElvbiBNYXRjaG1ha2VyOiBDcnlzdGFsIGJhbGxyb29tIHdpdGggKyBhbmQgLSBsaWdodHNcbiAgICAgIGRyYXdCYXNlQ290dGFnZShjdHgsIHNwYWNlLCAnZ2FibGVkJyk7XG4gICAgICBkcmF3QmFkZ2VMYWJlbChjdHgsIDc2LCAxNDYsICdOYVx1MjA3QScsICcjRUM0ODk5JywgJyNGRkYnLCAxMyk7XG4gICAgICBkcmF3QmFkZ2VMYWJlbChjdHgsIDE4MCwgMTQ2LCAnQ2xcdTIwN0InLCAnIzNCODJGNicsICcjRkZGJywgMTMpO1xuICAgICAgLy8gR2lhbnQgY3J5c3RhbCBvbiByb29mXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDEyOCwgMjgpO1xuICAgICAgY3R4LmxpbmVUbygxNDgsIDU2KTtcbiAgICAgIGN0eC5saW5lVG8oMTI4LCA4MCk7XG4gICAgICBjdHgubGluZVRvKDEwOCwgNTYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRjQ3MkI2JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSAxMjoge1xuICAgICAgLy8gQ292YWxlbnQgVHVnLW9mLVdhcjogT3Blbi1haXIgYXJlbmEgd2l0aCBzdHJldGNoeSBib25kIGNhYmxlc1xuICAgICAgZHJhd0Jhc2VDb3R0YWdlKGN0eCwgc3BhY2UsICdjdXJ2ZWQnKTtcbiAgICAgIC8vIFN0cmV0Y2h5IGJvbmQgcm9wZSBhY3Jvc3Mgcm9vZlxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzOEJERjgnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY4LCA2OCk7XG4gICAgICBjdHgubGluZVRvKDE4OCwgNjgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDY4LCA2OCwgMTgsICcjNjBBNUZBJyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTg4LCA2OCwgMTgsICcjRjQ3MkI2Jyk7XG4gICAgICBkcmF3V2luZG93KGN0eCwgNjQsIDEzOCwgMzYsIDMwLCAnI0RCRUFGRScpO1xuICAgICAgZHJhd1dpbmRvdyhjdHgsIDE1NiwgMTM4LCAzNiwgMzAsICcjREJFQUZFJyk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSAxMzoge1xuICAgICAgLy8gTGV3aXMgRG90IENpcmN1aXQ6IE5hdnkgYmx1ZXByaW50IHdvcmtzaG9wIHdpdGggZ2xvd2luZyBnb2xkIGRvdHNcbiAgICAgIGRyYXdCYXNlQ290dGFnZShjdHgsIHNwYWNlLCAnZmxhdCcpO1xuICAgICAgLy8gQmx1ZXByaW50IGdyaWQgbGluZXNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIwLCAxODQsIDE2NiwgMC4zNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBmb3IgKGxldCBneCA9IDY0OyBneCA8IDIwMDsgZ3ggKz0gMjIpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGd4LCAxMjQpO1xuICAgICAgICBjdHgubGluZVRvKGd4LCAyMTQpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICAvLyBHb2xkIExld2lzIGRvdHMgb24gcm9vZiBzaWduXG4gICAgICBkcmF3QmFkZ2VMYWJlbChjdHgsIDEyOCwgNzQsICc6Tzo6Qzo6TzonLCAnIzBGMTcyQScsICcjRkFDQzE1JywgMTQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgMTQ6IHtcbiAgICAgIC8vIFZTRVBSIDNEIExhYjogTW9kZXJuIHdoaXRlIHNjdWxwdHVyZSBzdHVkaW8gd2l0aCB0ZXRyYWhlZHJhbCBzcGhlcmVzXG4gICAgICBkcmF3QmFzZUNvdHRhZ2UoY3R4LCBzcGFjZSwgJ2ZsYXQnKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCA2MCwgMTM0LCA0MiwgNDIsICcjRURFOUZFJyk7XG4gICAgICBkcmF3V2luZG93KGN0eCwgMTU0LCAxMzQsIDQyLCA0MiwgJyNFREU5RkUnKTtcbiAgICAgIC8vIDNEIG1vbGVjdWxlIHNjdWxwdHVyZSBvbiByb29mXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDEyOCwgNjYpO1xuICAgICAgY3R4LmxpbmVUbyg5NiwgODYpO1xuICAgICAgY3R4Lm1vdmVUbygxMjgsIDY2KTtcbiAgICAgIGN0eC5saW5lVG8oMTYwLCA4Nik7XG4gICAgICBjdHgubW92ZVRvKDEyOCwgNjYpO1xuICAgICAgY3R4LmxpbmVUbygxMjgsIDM4KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMjgsIDY2LCAxNCwgJyM4QjVDRjYnKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA5NiwgODYsIDEwLCAnIzM4QkRGOCcpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDE2MCwgODYsIDEwLCAnIzM4QkRGOCcpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDEyOCwgMzgsIDEwLCAnI0Y0NzJCNicpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgMTU6IHtcbiAgICAgIC8vIFBvbGFyaXR5IENvdXJpZXI6IFZlcnRpY2FsIGRlbGl2ZXJ5IHRvd2VyIHdpdGggd2F0ZXIgZHJvcGxldHNcbiAgICAgIGRyYXdCYXNlQ290dGFnZShjdHgsIHNwYWNlLCAndG93ZXInKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCA5MCwgOTIsIDMyLCAyNiwgJyNCQUU2RkQnKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCAxMzQsIDkyLCAzMiwgMjYsICcjQkFFNkZEJyk7XG4gICAgICBkcmF3V2luZG93KGN0eCwgOTAsIDEzMiwgNzYsIDI2LCAnIzdERDNGQycpO1xuICAgICAgLy8gRHJvcGxldCBlbWJsZW0gb24gdG9wXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDEyOCwgMjIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTQ4LCA0OCwgMTI4LCA1Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMDgsIDQ4LCAxMjgsIDIyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4QkRGOCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgMTY6IHtcbiAgICAgIC8vIE1ldGFsbGljIFNlYSBDb25kdWN0b3I6IENvcHBlciBibGFja3NtaXRoIGZvcmdlIHdpdGggYW52aWwgc2lnblxuICAgICAgZHJhd0Jhc2VDb3R0YWdlKGN0eCwgc3BhY2UsICdnYWJsZWQnKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCA2MCwgMTQwLCAzOCwgMzIsICcjRkI5MjNDJyk7XG4gICAgICBkcmF3V2luZG93KGN0eCwgMTU4LCAxNDAsIDM4LCAzMiwgJyMzOEJERjgnKTtcbiAgICAgIC8vIEFudmlsIHNpbGhvdWV0dGUgb24gcm9vZlxuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCA5NiwgNjIsIDY0LCAxOCwgNiwgJyM0NzU1NjknKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMTEwLCA3OCwgMzYsIDE2LCA0LCAnIzY0NzQ4QicpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgMTc6IHtcbiAgICAgIC8vIE5vbWVuY2xhdHVyZSBEZXRlY3RpdmU6IFBvcnQgY3VzdG9tcyBzdGF0aW9uIHdpdGggY3JhdGVzXG4gICAgICBkcmF3QmFzZUNvdHRhZ2UoY3R4LCBzcGFjZSwgJ2ZsYXQnKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMjYsIDE4NCwgMzQsIDM0LCA2LCAnI0Q5NzcwNicpO1xuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCAxOTYsIDE4NCwgMzQsIDM0LCA2LCAnI0I0NTMwOScpO1xuICAgICAgZHJhd1dpbmRvdyhjdHgsIDYyLCAxMzYsIDQwLCAzMiwgJyNGRUYwOEEnKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCAxNTQsIDEzNiwgNDAsIDMyLCAnI0ZFRjA4QScpO1xuICAgICAgZHJhd0JhZGdlTGFiZWwoY3R4LCAxMjgsIDc2LCAnUE9SVCBDVVNUT01TJywgJyM5MjQwMEUnLCAnI0ZGRicsIDExKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDE4OiB7XG4gICAgICAvLyBFcXVhdGlvbiBTY2FsZXM6IFR3aW4tY2hhbWJlciByZWFjdG9yIHdpdGggZ2lhbnQgYmFsYW5jZSBiZWFtXG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDQ4LCAxMjQsIDY0LCA5NCwgMTYsICcjRkZGQkVCJyk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDE0NCwgMTI0LCA2NCwgOTQsIDE2LCAnI0ZGRkJFQicpO1xuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCAxMDgsIDE0MiwgNDAsIDc2LCAxMCwgJyNCNDUzMDknKTtcbiAgICAgIC8vIEJhbGFuY2UgYmVhbSBvbiB0b3BcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gNztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTI4LCAxNDIpO1xuICAgICAgY3R4LmxpbmVUbygxMjgsIDc0KTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDgwKTtcbiAgICAgIGN0eC5saW5lVG8oMTkyLCA4MCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDk2LCAxNiwgJyNFRjQ0NDQnKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxOTIsIDk2LCAxNiwgJyMzQjgyRjYnKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDE5OiB7XG4gICAgICAvLyBSZWFjdGlvbiBDbGFzc2lmaWVyIEV4cHJlc3M6IFJhaWx3YXkgY29udHJvbCB0b3dlciAmIHRyYWNrc1xuICAgICAgZHJhd0Jhc2VDb3R0YWdlKGN0eCwgc3BhY2UsICd0b3dlcicpO1xuICAgICAgLy8gQ29udHJvbCB0b3dlciBnbGFzcyBjYWJcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNTYsIDU2LCAxNDQsIDQ0LCAxMiwgJyNCQUU2RkQnKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNDgsIDQ0LCAxNjAsIDE4LCA5LCAnI0RDMjYyNicpO1xuICAgICAgLy8gVHJhY2sgdGllcyBhdCBib3R0b21cbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMjQsIDIxMCwgMjA4LCAxMiwgNSwgJyM2NDc0OEInKTtcbiAgICAgIGRyYXdCYWRnZUxhYmVsKGN0eCwgMTI4LCAxMzQsICdFWFBSRVNTJywgJyNEQzI2MjYnLCAnI0ZGRicsIDEyKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDIyOiB7XG4gICAgICAvLyBNb2xlIEJyaWRnZSBCdWlsZGVyOiBTdXNwZW5zaW9uIGJyaWRnZSB3aXRoIDYuMDJ4MTBeMjMgcHlsb25zXG4gICAgICAvLyBMZWZ0ICYgcmlnaHQgdG93ZXJzXG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDQ2LCA2MiwgMjYsIDE1NiwgOCwgJyNFQTU4MEMnKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMTg0LCA2MiwgMjYsIDE1NiwgOCwgJyNFQTU4MEMnKTtcbiAgICAgIC8vIFJvYWR3YXkgZGVja1xuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCAyMCwgMTYyLCAyMTYsIDI0LCA4LCAnI0ZGRURENScpO1xuICAgICAgLy8gU3VzcGVuc2lvbiBjYWJsZXNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNTgsIDcyKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEyOCwgMTU2LCAxOTgsIDcyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGRyYXdCYWRnZUxhYmVsKGN0eCwgMTI4LCAxMTQsICc2LjAyXHUwMEQ3MTBcdTAwQjJcdTAwQjMnLCAnIzJCMjMzNicsICcjRkZEMTY2JywgMTMpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgMjM6IHtcbiAgICAgIC8vIFN0b2ljaGlvbWV0cnkgUm9ja2V0IEZ1ZWw6IE9yYml0YWwgcm9ja2V0IG9uIGxhdW5jaHBhZFxuICAgICAgLy8gTGF1bmNocGFkIGJhc2VcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNDQsIDE4OCwgMTY4LCAzMiwgMTAsICcjNDc1NTY5Jyk7XG4gICAgICAvLyBGdWVsIHRhbmtzIEgyIC8gTzJcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNDgsIDEyMCwgMzIsIDY4LCAxNCwgJyMzOEJERjgnKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMTc2LCAxMjAsIDMyLCA2OCwgMTQsICcjRjk3MzE2Jyk7XG4gICAgICAvLyBTbGVlayB3aGl0ZSByb2NrZXRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTI4LCAzMik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNTgsIDc4LCAxNTQsIDE3Nik7XG4gICAgICBjdHgubGluZVRvKDEwMiwgMTc2KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDk4LCA3OCwgMTI4LCAzMik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZGRkYnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gUm9ja2V0IG5vc2UgJiB3aW5kb3dcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMjgsIDEwNCwgMTQsICcjMzhCREY4Jyk7XG4gICAgICAvLyBGaW5zXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDEwMiwgMTQ4KTtcbiAgICAgIGN0eC5saW5lVG8oODQsIDE4NCk7XG4gICAgICBjdHgubGluZVRvKDEwNCwgMTc2KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0VGNDQ0NCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxNTQsIDE0OCk7XG4gICAgICBjdHgubGluZVRvKDE3MiwgMTg0KTtcbiAgICAgIGN0eC5saW5lVG8oMTUyLCAxNzYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRUY0NDQ0JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSAyNzoge1xuICAgICAgLy8gU3VibWFyaW5lIFByZXNzdXJlIERpdmU6IEJyaWdodCB5ZWxsb3cgc3VibWFyaW5lIG92ZXIgZGVlcC1zZWEgZG9ja1xuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCAzNiwgMTgyLCAxODQsIDM0LCAxNCwgJyMwMzY5QTEnKTtcbiAgICAgIC8vIFllbGxvdyBzdWJtYXJpbmUgaHVsbFxuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCA1NCwgMTA2LCAxNDgsIDY4LCAzNCwgJyNGQUNDMTUnKTtcbiAgICAgIC8vIENvbm5pbmcgdG93ZXJcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMTA0LCA3MiwgNDgsIDQwLCAxNCwgJyNGQUNDMTUnKTtcbiAgICAgIC8vIFBlcmlzY29wZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxMjgsIDcyKTtcbiAgICAgIGN0eC5saW5lVG8oMTI4LCA0OCk7XG4gICAgICBjdHgubGluZVRvKDE0NiwgNDgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gUG9ydGhvbGVzXG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgOTIsIDE0MCwgMTUsICcjN0REM0ZDJyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTI4LCAxNDAsIDE1LCAnIzdERDNGQycpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDE2NCwgMTQwLCAxNSwgJyM3REQzRkMnKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDI4OiB7XG4gICAgICAvLyBIb3QgQWlyIEJhbGxvb24gUmFsbHk6IEdpYW50IGNvbG9yZnVsIHN0cmlwZWQgYmFsbG9vbiArIGJhc2tldFxuICAgICAgLy8gQmFza2V0XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDEwNCwgMTc2LCA0OCwgMzgsIDEwLCAnI0Q5NzcwNicpO1xuICAgICAgLy8gUm9wZXNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxMTIsIDE3Nik7XG4gICAgICBjdHgubGluZVRvKDEwNCwgMTQ2KTtcbiAgICAgIGN0eC5tb3ZlVG8oMTQ0LCAxNzYpO1xuICAgICAgY3R4LmxpbmVUbygxNTIsIDE0Nik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBCYWxsb29uIGVudmVsb3BlXG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTI4LCA5MiwgNjIsICcjRjQzRjVFJyk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMjgsIDkyLCAzNCwgNjEsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZBQ0MxNSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMTI4LCA5MiwgMTQsIDYxLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzOEJERjgnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDI5OiB7XG4gICAgICAvLyBNYXJzIEhhYml0YXQgRG9tZTogVGVycmFjb3R0YSBiYXNlICsgZ2VvZGVzaWMgZ2xhc3MgZG9tZSB3aXRoIHBsYW50c1xuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCAzNiwgMTc4LCAxODQsIDQwLCAxNiwgJyNDMjQxMEMnKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMTI4LCAxNzgsIDc2LCBNYXRoLlBJLCAwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjgyKSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBHcmVlbiBwbGFudHMgaW5zaWRlIGRvbWVcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA5OCwgMTYyLCAxOCwgJyMyMkM1NUUnKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMjgsIDE1MiwgMjIsICcjMTZBMzRBJyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTU4LCAxNjQsIDE2LCAnIzRBREU4MCcpO1xuICAgICAgZHJhd0JhZGdlTGFiZWwoY3R4LCAxMjgsIDE5OCwgJ1BWID0gblJUJywgJyMyQjIzMzYnLCAnI0ZFRDdBQScsIDEyKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDM1OiB7XG4gICAgICAvLyBUaXRyYXRpb24gRHJvcHBlciBDaGFsbGVuZ2U6IEdpYW50IGdsYXNzIGJ1cmV0dGUgJiBwaW5rIEVybGVubWV5ZXIgZmxhc2tcbiAgICAgIC8vIEZsYXNrIGJhc2VcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTA2LCAxMjIpO1xuICAgICAgY3R4LmxpbmVUbygxNTAsIDEyMik7XG4gICAgICBjdHgubGluZVRvKDE4OCwgMjEyKTtcbiAgICAgIGN0eC5saW5lVG8oNjgsIDIxMik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGREYyRjgnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gUGFsZSBwaW5rIGxpcXVpZCBpbnNpZGVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oODYsIDE3Mik7XG4gICAgICBjdHgubGluZVRvKDE3MCwgMTcyKTtcbiAgICAgIGN0eC5saW5lVG8oMTg0LCAyMDgpO1xuICAgICAgY3R4LmxpbmVUbyg3MiwgMjA4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y5QThENCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgLy8gR2lhbnQgYnVyZXR0ZSBhYm92ZVxuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCAxMTQsIDM0LCAyOCwgODAsIDEwLCAnI0UwRjJGRScpO1xuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCAxMDIsIDg2LCA1MiwgMTAsIDUsICcjRUM0ODk5Jyk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSAzNzoge1xuICAgICAgLy8gQ2Fsb3JpbWV0ZXIgQ2FtcGZpcmU6IENvenkgd2lsZGVybmVzcyB0ZW50ICsgY2FtcGZpcmVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDIsIDIxNCk7XG4gICAgICBjdHgubGluZVRvKDExOCwgNzQpO1xuICAgICAgY3R4LmxpbmVUbygxOTQsIDIxNCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGQjkyM0MnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gVGVudCBvcGVuaW5nXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDkyLCAyMTQpO1xuICAgICAgY3R4LmxpbmVUbygxMTgsIDEzNCk7XG4gICAgICBjdHgubGluZVRvKDE0NCwgMjE0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzQzMTQwNyc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gQ2FtcGZpcmUgb24gcmlnaHRcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAyMDQsIDE5OCwgMTYsICcjRjk3MzE2Jyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMjA0LCAxOTQsIDksICcjRkRFMDQ3JywgJ3RyYW5zcGFyZW50JywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSAzODoge1xuICAgICAgLy8gRW5kbyB2cyBFeG8gVGhlcm1hbCBQYWNrIExhYjogU3BsaXQgaWN5LWJsdWUgJiBlbWJlci1vcmFuZ2UgY2FiaW5cbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNDgsIDExMiwgODAsIDEwOCwgMTIsICcjQkFFNkZEJyk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDEyOCwgMTEyLCA4MCwgMTA4LCAxMiwgJyNGRUQ3QUEnKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMzQsIDEyMCk7XG4gICAgICBjdHgubGluZVRvKDEyOCwgNTIpO1xuICAgICAgY3R4LmxpbmVUbygyMjIsIDEyMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3QzJEMTInO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0JhZGdlTGFiZWwoY3R4LCA4OCwgMTUyLCAnRU5ETycsICcjMDI4NEM3JywgJyNGRkYnLCAxMSk7XG4gICAgICBkcmF3QmFkZ2VMYWJlbChjdHgsIDE2OCwgMTUyLCAnRVhPJywgJyNFQTU4MEMnLCAnI0ZGRicsIDExKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDQxOiB7XG4gICAgICAvLyBFcXVpbGlicml1bSBTZWVzYXc6IEluZHVzdHJpYWwgcmVhY3RvciB3aXRoIGdpYW50IFx1MjFDQyByb29mIHNpZ25cbiAgICAgIGRyYXdCYXNlQ290dGFnZShjdHgsIHNwYWNlLCAnZmxhdCcpO1xuICAgICAgZHJhd1dpbmRvdyhjdHgsIDYwLCAxMzYsIDQwLCAzNCwgJyNCQUU2RkQnKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCAxNTYsIDEzNiwgNDAsIDM0LCAnI0E3RjNEMCcpO1xuICAgICAgZHJhd0JhZGdlTGFiZWwoY3R4LCAxMjgsIDY4LCAnQSBcdTIxQ0MgQicsICcjMDM2OUExJywgJyNGRkYnLCAxOCk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSA0Mjoge1xuICAgICAgLy8gVm9sdGFpYyBCYXR0ZXJ5IEJ1aWxkZXI6IFR3aW4gZ2xvd2luZyBiZWFrZXIgY2VsbHMgKyB2b2x0bWV0ZXJcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgNDQsIDExNCwgNjgsIDEwMiwgMTQsICcjRkVGOUMzJyk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDE0NCwgMTE0LCA2OCwgMTAyLCAxNCwgJyNCQUU2RkQnKTtcbiAgICAgIC8vIFNhbHQgYnJpZGdlIGFyY2hcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZGRkZGJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMTI4LCAxMjIsIDQyLCBNYXRoLlBJLCAwKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFZvbHRtZXRlciBiYWRnZVxuICAgICAgZHJhd0JhZGdlTGFiZWwoY3R4LCAxMjgsIDYwLCAnMS4xMCBWJywgJyMyQjIzMzYnLCAnI0ZBQ0MxNScsIDE1KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlIDQ4OiB7XG4gICAgICAvLyBOdWNsZWFyIENoYWluIFJlYWN0b3IgQ29udHJvbDogQ2hlcmVua292LWJsdWUgZ2xvd2luZyBwb3dlciBkb21lXG4gICAgICBkcmF3QmFzZUNvdHRhZ2UoY3R4LCBzcGFjZSwgJ2RvbWUnKTtcbiAgICAgIC8vIEdsb3dpbmcgQ2hlcmVua292IGNvcmUgd2luZG93XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTI4LCAxMjQsIDI0LCAnIzM4QkRGOCcsICcjRTBGMkZFJywgNCk7XG4gICAgICAvLyBCb3JvbiBjb250cm9sIHJvZHNcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMTEyLCA2NCwgOCwgNDIsIDQsICcjMzM0MTU1Jyk7XG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDEzNiwgNjQsIDgsIDQyLCA0LCAnIzMzNDE1NScpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgNDk6IHtcbiAgICAgIC8vIEZsYW1lIFRlc3QgRmlyZXdvcmtzIEZhY3Rvcnk6IFJvb2Z0b3AgZmlyZXdvcmtzIGJhcmdlXG4gICAgICAvLyBCYXJnZSBodWxsXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDMyLCAxNzQpO1xuICAgICAgY3R4LmxpbmVUbygyMjQsIDE3NCk7XG4gICAgICBjdHgubGluZVRvKDIwNCwgMjE0KTtcbiAgICAgIGN0eC5saW5lVG8oNTIsIDIxNCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM0QzFEOTUnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gTGF1bmNoIHR1YmVzXG4gICAgICBkcmF3Um91bmRlZEJveChjdHgsIDc0LCAxMjYsIDIyLCA0OCwgNiwgJyNGNDNGNUUnKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMTE3LCAxMTgsIDIyLCA1NiwgNiwgJyMxMEI5ODEnKTtcbiAgICAgIGRyYXdSb3VuZGVkQm94KGN0eCwgMTYwLCAxMjYsIDIyLCA0OCwgNiwgJyNGQUNDMTUnKTtcbiAgICAgIC8vIFN0YXJidXJzdCBhYm92ZVxuICAgICAgY29uc3QgY29sb3JzID0gWycjRjQzRjVFJywgJyMzNEQzOTknLCAnI0ZBQ0MxNScsICcjQzA4NEZDJywgJyMzOEJERjgnXTtcbiAgICAgIGNvbG9ycy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgYW5nID0gKGlkeCAvIGNvbG9ycy5sZW5ndGgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMjggKyBNYXRoLmNvcyhhbmcpICogMzQsIDY4ICsgTWF0aC5zaW4oYW5nKSAqIDI0LCA3LCBjLCAnI0ZGRicsIDIpO1xuICAgICAgfSk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTI4LCA2OCwgOSwgJyNGRkZGRkYnLCBPVVRMSU5FLCAyLjUpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgNTA6IHtcbiAgICAgIC8vIEdyZWVuIENoZW1pc3RyeSBDbGVhbnVwIENyZXc6IFJpdmVyLXZhbGxleSBlY28tcmVzY3VlIEhRXG4gICAgICBkcmF3QmFzZUNvdHRhZ2UoY3R4LCBzcGFjZSwgJ2N1cnZlZCcpO1xuICAgICAgZHJhd1dpbmRvdyhjdHgsIDYwLCAxMzYsIDQyLCAzMiwgJyNBN0YzRDAnKTtcbiAgICAgIGRyYXdXaW5kb3coY3R4LCAxNTQsIDEzNiwgNDIsIDMyLCAnI0JBRTZGRCcpO1xuICAgICAgLy8gU3BhcmtsaW5nIHJpdmVyIHJpYmJvbiBpbiBmcm9udFxuICAgICAgZHJhd1JvdW5kZWRCb3goY3R4LCAyNiwgMjAyLCAyMDQsIDE4LCA5LCAnIzM4QkRGOCcpO1xuICAgICAgZHJhd0JhZGdlTGFiZWwoY3R4LCAxMjgsIDY0LCAnRUNPIEhRJywgJyMwNTk2NjknLCAnI0ZGRicsIDEzKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBkZWZhdWx0OiB7XG4gICAgICAvLyBEaXN0aW5jdCBhcmNoZXR5cGUgdmFyaWF0aW9uIGZvciByZW1haW5pbmcgc3BhY2VzICgyMCwgMjEsIDI0LCAyNSwgMjYsIDMwLTM0LCAzNiwgMzksIDQwLCA0My00NylcbiAgICAgIGNvbnN0IHN0eWxlczogQXJyYXk8J2dhYmxlZCcgfCAnY3VydmVkJyB8ICdmbGF0JyB8ICdkb21lJyB8ICd0b3dlcic+ID0gW1xuICAgICAgICAnZ2FibGVkJyxcbiAgICAgICAgJ2N1cnZlZCcsXG4gICAgICAgICdmbGF0JyxcbiAgICAgICAgJ2RvbWUnLFxuICAgICAgICAndG93ZXInLFxuICAgICAgXTtcbiAgICAgIGNvbnN0IHJvb2YgPSBzdHlsZXNbc3BhY2UuaWQgJSBzdHlsZXMubGVuZ3RoXTtcbiAgICAgIGRyYXdCYXNlQ290dGFnZShjdHgsIHNwYWNlLCByb29mKTtcbiAgICAgIGlmIChyb29mICE9PSAnZG9tZScpIHtcbiAgICAgICAgZHJhd1dpbmRvdyhjdHgsIDYwLCAxMzYsIDQwLCAzMiwgJyNCQUU2RkQnKTtcbiAgICAgICAgZHJhd1dpbmRvdyhjdHgsIDE1NiwgMTM2LCA0MCwgMzIsICcjRkVGMDhBJyk7XG4gICAgICB9XG4gICAgICAvLyBSb29mIGVtYmxlbSBtZWRhbGxpb24gd2l0aCBzcGFjZSBzdGlja2VyIGVtb2ppXG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTI4LCA2OCwgMjIsICcjRkZGRkZGJywgT1VUTElORSwgNCk7XG4gICAgICBjdHguZm9udCA9ICcyMnB4IHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KHNwYWNlLnN0aWNrZXJFbW9qaSwgMTI4LCA3MCk7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVuc3VyZUJ1aWxkaW5nVGV4dHVyZShzY2VuZTogUGhhc2VyLlNjZW5lLCBzcGFjZTogU3BhY2VEZWYpOiBzdHJpbmcge1xuICBjb25zdCBrZXkgPSBgYnVpbGRpbmdfJHtzcGFjZS5pZH1gO1xuICBpZiAoc2NlbmUudGV4dHVyZXMuZXhpc3RzKGtleSkpIHJldHVybiBrZXk7XG5cbiAgY29uc3QgY2FudmFzVGV4ID0gc2NlbmUudGV4dHVyZXMuY3JlYXRlQ2FudmFzKGtleSwgMjU2LCAyNTYpO1xuICBpZiAoIWNhbnZhc1RleCkgcmV0dXJuIGtleTtcbiAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCAyNTYsIDI1Nik7XG4gIGRyYXdTcGVjaWZpY0J1aWxkaW5nKGN0eCwgc3BhY2UpO1xuICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICByZXR1cm4ga2V5O1xufVxuIiwgImltcG9ydCB0eXBlIFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBBY2Nlc3NvcnlLaW5kLCBBdmF0YXJDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBSQVJFX0hBVFMgfSBmcm9tICcuLi9kYXRhL2NoZW1pc3RyeURhdGEnO1xuXG5jb25zdCBPVVRMSU5FID0gJyMyQjIzMzYnO1xuXG5mdW5jdGlvbiBkcmF3Um91bmRSZWN0KFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICByOiBudW1iZXIsXG4gIGZpbGw6IHN0cmluZyxcbiAgbGluZVdpZHRoID0gNVxuKTogdm9pZCB7XG4gIGNvbnN0IHJhZCA9IE1hdGgubWluKHIsIHcgLyAyLCBoIC8gMik7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyh4ICsgcmFkLCB5KTtcbiAgY3R4LmFyY1RvKHggKyB3LCB5LCB4ICsgdywgeSArIGgsIHJhZCk7XG4gIGN0eC5hcmNUbyh4ICsgdywgeSArIGgsIHgsIHkgKyBoLCByYWQpO1xuICBjdHguYXJjVG8oeCwgeSArIGgsIHgsIHksIHJhZCk7XG4gIGN0eC5hcmNUbyh4LCB5LCB4ICsgdywgeSwgcmFkKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbFN0eWxlID0gZmlsbDtcbiAgY3R4LmZpbGwoKTtcbiAgaWYgKGxpbmVXaWR0aCA+IDApIHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgIGN0eC5saW5lV2lkdGggPSBsaW5lV2lkdGg7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGRyYXdDaXJjbGUoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgcjogbnVtYmVyLFxuICBmaWxsOiBzdHJpbmcsXG4gIGxpbmVXaWR0aCA9IDQuNVxuKTogdm9pZCB7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyh4LCB5LCByLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSBmaWxsO1xuICBjdHguZmlsbCgpO1xuICBpZiAobGluZVdpZHRoID4gMCkge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGxpbmVXaWR0aDtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd1JvbGVIYXQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGFjY2Vzc29yeTogQWNjZXNzb3J5S2luZCk6IHZvaWQge1xuICBzd2l0Y2ggKGFjY2Vzc29yeSkge1xuICAgIGNhc2UgJ2NoZWZfaGF0Jzoge1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDExMCwgNTIsIDIwLCAnI0ZGRkZGRicpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDE0NiwgNTIsIDIwLCAnI0ZGRkZGRicpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDEyOCwgNDIsIDI0LCAnI0ZGRkZGRicpO1xuICAgICAgZHJhd1JvdW5kUmVjdChjdHgsIDk4LCA1NiwgNjAsIDIyLCA4LCAnI0ZGRkZGRicpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgJ2hhcmRfaGF0JzpcbiAgICBjYXNlICdzdXBlcnZpc29yX2NhcCc6XG4gICAgY2FzZSAnbWFyaW5lX2hlbG1ldCc6XG4gICAgY2FzZSAncmVhY3Rvcl9oZWxtJzoge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxMjgsIDcyLCA0MiwgTWF0aC5QSSwgMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYWNjZXNzb3J5ID09PSAnbWFyaW5lX2hlbG1ldCcgPyAnIzM4QkRGOCcgOiAnI0ZBQ0MxNSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd1JvdW5kUmVjdChjdHgsIDgwLCA2OCwgOTYsIDEyLCA2LCAnI0Y1OUUwQicpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgJ2Fwb3RoZWNhcnlfaGF0JzpcbiAgICBjYXNlICdhcmNoYWVvbG9neV9oYXQnOlxuICAgIGNhc2UgJ2V4cGxvcmVyX2hhdCc6XG4gICAgY2FzZSAnYmlvbG9naXN0X2hhdCc6XG4gICAgY2FzZSAnY2FydG9ncmFwaGVyX2hhdCc6IHtcbiAgICAgIC8vIFdpZGUtYnJpbSBleHBsb3Jlci9hcG90aGVjYXJ5IGhhdFxuICAgICAgZHJhd1JvdW5kUmVjdChjdHgsIDc0LCA2OCwgMTA4LCAxNCwgNywgYWNjZXNzb3J5ID09PSAnYXBvdGhlY2FyeV9oYXQnID8gJyM3QzNBRUQnIDogJyNCNDUzMDknKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oOTYsIDY4KTtcbiAgICAgIGN0eC5saW5lVG8oMTI4LCAyNCk7XG4gICAgICBjdHgubGluZVRvKDE2MCwgNjgpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGFjY2Vzc29yeSA9PT0gJ2Fwb3RoZWNhcnlfaGF0JyA/ICcjOEI1Q0Y2JyA6ICcjRDk3NzA2JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgY2FzZSAncXVhbnR1bV92aXNvcic6XG4gICAgY2FzZSAnbWFnbmlmeWluZ192aXNvcic6XG4gICAgY2FzZSAndGV0aGVyX3Zpc29yJzpcbiAgICBjYXNlICdwcm9jZXNzX3Zpc29yJzpcbiAgICBjYXNlICdhc3Ryb192aXNvcic6XG4gICAgY2FzZSAnbWFyc192aXNvcic6XG4gICAgY2FzZSAnbnVjbGVhcl92aXNvcic6IHtcbiAgICAgIC8vIFNsZWVrIGdsb3dpbmcgc2NpLWZpIHZpc29yIG92ZXIgZXllc1xuICAgICAgZHJhd1JvdW5kUmVjdChjdHgsIDg2LCA5OCwgODQsIDI0LCAxMiwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjcyKScsIDQuNSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsMjU1LDI1NSwwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5tb3ZlVG8oOTYsIDEwNik7XG4gICAgICBjdHgubGluZVRvKDEyMCwgMTA2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBjYXNlICdzY3ViYV9tYXNrJzpcbiAgICBjYXNlICdzdWJfaGVsbSc6IHtcbiAgICAgIGRyYXdSb3VuZFJlY3QoY3R4LCA5MCwgOTYsIDc2LCAyOCwgMTIsICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC43MiknLCA0LjUpO1xuICAgICAgLy8gU25vcmtlbCB0dWJlXG4gICAgICBkcmF3Um91bmRSZWN0KGN0eCwgMTY4LCA2MCwgMTIsIDU2LCA2LCAnI0ZBQ0MxNScsIDQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgJ2d1aWxkX2Nyb3duJzpcbiAgICBjYXNlICdnZW9tZXRyeV9oYWxvJzpcbiAgICBjYXNlICdiaW9faGFsbyc6IHtcbiAgICAgIC8vIEZsb2F0aW5nIGdsb3dpbmcgaGFsbyAvIGNyb3duXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMjgsIDQ0LCAzOCwgMTIsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZEMTY2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA3O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgJ3dpbnRlcl9iZWFuaWUnOlxuICAgIGNhc2UgJ2FscGluZV9iZWFuaWUnOiB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDEyOCwgNzYsIDQyLCBNYXRoLlBJLCAwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4QkRGOCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDEyOCwgMzAsIDEyLCAnI0ZGRkZGRicpO1xuICAgICAgZHJhd1JvdW5kUmVjdChjdHgsIDg0LCA2OCwgODgsIDE0LCA3LCAnI0UwRjJGRScpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGNhc2UgJ3B5cm9fZ2xhc3Nlcyc6XG4gICAgY2FzZSAnZ29nZ2xlcyc6XG4gICAgY2FzZSAnc21pdGhfZ29nZ2xlcyc6XG4gICAgY2FzZSAnYWVyb25hdXRfZ29nZ2xlcyc6XG4gICAgY2FzZSAnc3BhcmtfZ29nZ2xlcyc6XG4gICAgY2FzZSAnYW5hbHlzdF9nbGFzc2VzJzoge1xuICAgICAgLy8gT3ZlcnNpemVkIGNvbG9yZnVsIHNhZmV0eSBnb2dnbGVzXG4gICAgICBkcmF3Um91bmRSZWN0KGN0eCwgODQsIDY4LCA4OCwgMTIsIDYsICcjRjU5RTBCJywgMy41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMDgsIDc2LCAxNiwgJyNGREUwNDcnKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxNDgsIDc2LCAxNiwgJyNGREUwNDcnKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMDgsIDc2LCAxMCwgJyMzOEJERjgnLCAyLjUpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDE0OCwgNzYsIDEwLCAnI0Y0NzJCNicsIDIuNSk7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgZGVmYXVsdDoge1xuICAgICAgLy8gU21hcnQgY2FwdGFpbiAvIGNvbmNpZXJnZSAvIGluc3BlY3RvciAvIGJhcmlzdGEgLyBlY28gY2FwXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDEyOCwgNzIsIDQwLCBNYXRoLlBJLCAwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzI1NjNFQic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd1JvdW5kUmVjdChjdHgsIDgyLCA2OCwgOTgsIDEyLCA2LCAnIzFFM0E4QScpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDEyOCwgNTIsIDgsICcjRkZEMTY2JywgMyk7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd1JhcmVIYXQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGhhdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgY29uc3QgaGF0ID0gUkFSRV9IQVRTLmZpbmQoKGgpID0+IGguaWQgPT09IGhhdElkKTtcbiAgaWYgKCFoYXQpIHJldHVybjtcbiAgLy8gR29sZGVuIHNjYWxsb3BlZCBzY2llbnRpc3QgY3Jvd24gLyBoYWxvIG1hdGNoaW5nIHRoZSBkaXN0cmljdCBhY2NlbnRcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDg4LCA3Mik7XG4gIGN0eC5saW5lVG8oOTQsIDM0KTtcbiAgY3R4LmxpbmVUbygxMTIsIDU0KTtcbiAgY3R4LmxpbmVUbygxMjgsIDI0KTtcbiAgY3R4LmxpbmVUbygxNDQsIDU0KTtcbiAgY3R4LmxpbmVUbygxNjIsIDM0KTtcbiAgY3R4LmxpbmVUbygxNjgsIDcyKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbFN0eWxlID0gaGF0LmFjY2VudDtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gIGN0eC5zdHJva2UoKTtcbiAgZHJhd0NpcmNsZShjdHgsIDEyOCwgNTQsIDEwLCBoYXQuY29sb3IsIDMuNSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJBdmF0YXJUZXh0dXJlKFxuICBzY2VuZTogUGhhc2VyLlNjZW5lLFxuICBrZXk6IHN0cmluZyxcbiAgY29uZmlnOiBBdmF0YXJDb25maWcsXG4gIHBvc2U6ICdpZGxlJyB8ICdkcmFnJyB8ICdleGNpdGVkJyxcbiAgcm9sZUFjY2Vzc29yeTogQWNjZXNzb3J5S2luZCB8IG51bGxcbik6IHZvaWQge1xuICBsZXQgY2FudmFzVGV4ID0gc2NlbmUudGV4dHVyZXMuZ2V0KGtleSkgYXMgUGhhc2VyLlRleHR1cmVzLkNhbnZhc1RleHR1cmUgfCB1bmRlZmluZWQ7XG4gIGlmICghc2NlbmUudGV4dHVyZXMuZXhpc3RzKGtleSkpIHtcbiAgICBjYW52YXNUZXggPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoa2V5LCAyNTYsIDI1NikgPz8gdW5kZWZpbmVkO1xuICB9XG4gIGlmICghY2FudmFzVGV4KSByZXR1cm47XG4gIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgMjU2LCAyNTYpO1xuXG4gIC8vIEdyb3VuZCBzaGFkb3cgKHNtYWxsZXIgd2hlbiBsaWZ0ZWQvZHJhZ2dpbmcpXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmVsbGlwc2UoMTI4LCAyMzYsIHBvc2UgPT09ICdkcmFnJyA/IDI4IDogNDIsIHBvc2UgPT09ICdkcmFnJyA/IDkgOiAxMywgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNDMsIDM1LCA1NCwgMC4yMiknO1xuICBjdHguZmlsbCgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIGNvbnN0IGJvZHlPZmZzZXRZID0gcG9zZSA9PT0gJ2RyYWcnID8gLTEwIDogcG9zZSA9PT0gJ2V4Y2l0ZWQnID8gLTYgOiAwO1xuICBjdHguc2F2ZSgpO1xuICBjdHgudHJhbnNsYXRlKDAsIGJvZHlPZmZzZXRZKTtcblxuICAvLyBMZWdzICYgc25lYWtlcnNcbiAgZHJhd1JvdW5kUmVjdChjdHgsIDEwNCwgMTk2LCAxOCwgMzAsIDgsICcjMzM0MTU1JywgNC41KTtcbiAgZHJhd1JvdW5kUmVjdChjdHgsIDEzNCwgMTk2LCAxOCwgMzAsIDgsICcjMzM0MTU1JywgNC41KTtcbiAgZHJhd1JvdW5kUmVjdChjdHgsIDk4LCAyMTgsIDI4LCAxNiwgOCwgJyNFRjQ0NDQnLCA0LjUpO1xuICBkcmF3Um91bmRSZWN0KGN0eCwgMTMwLCAyMTgsIDI4LCAxNiwgOCwgJyNFRjQ0NDQnLCA0LjUpO1xuXG4gIC8vIEFybXMgKHJhaXNlZCBleGNpdGVkbHkgd2hlbiBleGNpdGVkIG9yIGRyYWdnaW5nISlcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgY3R4LmxpbmVXaWR0aCA9IDE4O1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gIGNvbnN0IGFybVkgPSBwb3NlID09PSAnZXhjaXRlZCcgPyAxMjggOiBwb3NlID09PSAnZHJhZycgPyAxNDIgOiAxNzY7XG4gIGNvbnN0IGFybVhPZmYgPSBwb3NlID09PSAnZXhjaXRlZCcgPyA2MCA6IDU0O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oOTYsIDE1OCk7XG4gIGN0eC5saW5lVG8oMTI4IC0gYXJtWE9mZiwgYXJtWSk7XG4gIGN0eC5tb3ZlVG8oMTYwLCAxNTgpO1xuICBjdHgubGluZVRvKDEyOCArIGFybVhPZmYsIGFybVkpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgY3R4LnN0cm9rZVN0eWxlID0gY29uZmlnLmNvYXRDb2xvcjtcbiAgY3R4LmxpbmVXaWR0aCA9IDEwO1xuICBjdHguc3Ryb2tlKCk7XG4gIGRyYXdDaXJjbGUoY3R4LCAxMjggLSBhcm1YT2ZmLCBhcm1ZLCAxMCwgY29uZmlnLnNraW5Db2xvciwgNCk7XG4gIGRyYXdDaXJjbGUoY3R4LCAxMjggKyBhcm1YT2ZmLCBhcm1ZLCAxMCwgY29uZmlnLnNraW5Db2xvciwgNCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gTGFiIGNvYXQgYm9keVxuICBkcmF3Um91bmRSZWN0KGN0eCwgOTIsIDE0NiwgNzIsIDYyLCAyMCwgY29uZmlnLmNvYXRDb2xvciwgNSk7XG4gIC8vIElubmVyIHNoaXJ0IFZcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKDExNCwgMTQ4KTtcbiAgY3R4LmxpbmVUbygxNDIsIDE0OCk7XG4gIGN0eC5saW5lVG8oMTM2LCAxOTgpO1xuICBjdHgubGluZVRvKDEyMCwgMTk4KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbFN0eWxlID0gY29uZmlnLnNoaXJ0Q29sb3I7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBDdXRlIGJ1YmJsaW5nIG1pbmktZmxhc2sgaGVsZCB3aGVuIGlkbGVcbiAgaWYgKHBvc2UgPT09ICdpZGxlJykge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDEyMiwgMTY0KTtcbiAgICBjdHgubGluZVRvKDEzNCwgMTY0KTtcbiAgICBjdHgubGluZVRvKDE0MiwgMTg2KTtcbiAgICBjdHgubGluZVRvKDExNCwgMTg2KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzREMzk5JztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBIYWlyIGJhY2sgKGZvciBwaWd0YWlscy9ib2IpXG4gIGlmIChjb25maWcuaGFpclN0eWxlID09PSAncGlndGFpbHMnKSB7XG4gICAgZHJhd0NpcmNsZShjdHgsIDc2LCAxMDQsIDIwLCBjb25maWcuaGFpckNvbG9yKTtcbiAgICBkcmF3Q2lyY2xlKGN0eCwgMTgwLCAxMDQsIDIwLCBjb25maWcuaGFpckNvbG9yKTtcbiAgfVxuXG4gIC8vIEhlYWRcbiAgZHJhd0NpcmNsZShjdHgsIDEyOCwgMTA2LCA0NCwgY29uZmlnLnNraW5Db2xvciwgNSk7XG5cbiAgLy8gUm9zeSBjaGVla3NcbiAgZHJhd0NpcmNsZShjdHgsIDEwMiwgMTE4LCA3LCAncmdiYSgyNDQsIDExNCwgMTgyLCAwLjQ1KScsIDApO1xuICBkcmF3Q2lyY2xlKGN0eCwgMTU0LCAxMTgsIDcsICdyZ2JhKDI0NCwgMTE0LCAxODIsIDAuNDUpJywgMCk7XG5cbiAgLy8gRXllc1xuICBpZiAocG9zZSA9PT0gJ2V4Y2l0ZWQnKSB7XG4gICAgLy8gSGFwcHkgY3Jlc2NlbnQgZXllc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMTEwLCAxMDgsIDcsIE1hdGguUEkgKiAxLjEsIE1hdGguUEkgKiAxLjkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygxNDYsIDEwOCwgNywgTWF0aC5QSSAqIDEuMSwgTWF0aC5QSSAqIDEuOSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9IGVsc2Uge1xuICAgIGRyYXdDaXJjbGUoY3R4LCAxMTAsIDEwNiwgNi41LCBPVVRMSU5FLCAwKTtcbiAgICBkcmF3Q2lyY2xlKGN0eCwgMTQ2LCAxMDYsIDYuNSwgT1VUTElORSwgMCk7XG4gICAgZHJhd0NpcmNsZShjdHgsIDEwOCwgMTA0LCAyLjIsICcjRkZGRkZGJywgMCk7XG4gICAgZHJhd0NpcmNsZShjdHgsIDE0NCwgMTA0LCAyLjIsICcjRkZGRkZGJywgMCk7XG4gIH1cblxuICAvLyBTbWlsZVxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGlmIChwb3NlID09PSAnZXhjaXRlZCcgfHwgcG9zZSA9PT0gJ2RyYWcnKSB7XG4gICAgY3R4LmFyYygxMjgsIDExOCwgMTIsIDAsIE1hdGguUEkpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y0M0Y1RSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9IGVsc2Uge1xuICAgIGN0eC5hcmMoMTI4LCAxMTYsIDEwLCAwLjE1ICogTWF0aC5QSSwgMC44NSAqIE1hdGguUEkpO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIEhhaXIgZnJvbnQgYmFuZ3NcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKDEyOCwgOTYsIDQ0LCBNYXRoLlBJICogMS4wNSwgLTAuMDUpO1xuICBpZiAoY29uZmlnLmhhaXJTdHlsZSA9PT0gJ3NwaWt5Jykge1xuICAgIGN0eC5saW5lVG8oMTU2LCA4Nik7XG4gICAgY3R4LmxpbmVUbygxNDIsIDc0KTtcbiAgICBjdHgubGluZVRvKDEyOCwgODgpO1xuICAgIGN0eC5saW5lVG8oMTE0LCA3NCk7XG4gICAgY3R4LmxpbmVUbyg5OCwgODgpO1xuICB9IGVsc2UgaWYgKGNvbmZpZy5oYWlyU3R5bGUgPT09ICdjdXJseScpIHtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNTQsIDk2LCAxNDIsIDg2KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMjgsIDk2LCAxMTQsIDg2KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMDAsIDk2LCA4NiwgODgpO1xuICB9IGVsc2Uge1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEyOCwgNzYsIDg0LCA5Mik7XG4gIH1cbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbFN0eWxlID0gY29uZmlnLmhhaXJDb2xvcjtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIER5bmFtaWMgcm9sZSBhY2Nlc3Nvcnkgd2hlbiBvdmVyIGEgc3BhY2UsIGVsc2UgZXF1aXBwZWQgcmFyZSBoYXQsIGVsc2UgZGVmYXVsdCBmb3JlaGVhZCBnb2dnbGVzIVxuICBpZiAocm9sZUFjY2Vzc29yeSkge1xuICAgIGRyYXdSb2xlSGF0KGN0eCwgcm9sZUFjY2Vzc29yeSk7XG4gIH0gZWxzZSBpZiAoY29uZmlnLmVxdWlwcGVkUmFyZUhhdCkge1xuICAgIGRyYXdSYXJlSGF0KGN0eCwgY29uZmlnLmVxdWlwcGVkUmFyZUhhdCk7XG4gIH0gZWxzZSB7XG4gICAgLy8gQ2xhc3NpYyBmb3JlaGVhZCBleHBsb3JlciBnb2dnbGVzXG4gICAgZHJhd1JvdW5kUmVjdChjdHgsIDg4LCA2NiwgODAsIDEwLCA1LCAnI0Q5NzcwNicsIDMuNSk7XG4gICAgZHJhd0NpcmNsZShjdHgsIDExMCwgNzIsIDEzLCAnI0ZERTA0NycsIDQpO1xuICAgIGRyYXdDaXJjbGUoY3R4LCAxNDYsIDcyLCAxMywgJyNGREUwNDcnLCA0KTtcbiAgICBkcmF3Q2lyY2xlKGN0eCwgMTEwLCA3MiwgNywgJyNCQUU2RkQnLCAyKTtcbiAgICBkcmF3Q2lyY2xlKGN0eCwgMTQ2LCA3MiwgNywgJyNCQUU2RkQnLCAyKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG4gIGNhbnZhc1RleC5yZWZyZXNoKCk7XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEFWQVRBUl9QUkVTRVRTLFxuICBDT0FUX1NXQVRDSEVTLFxuICBESVNUUklDVFMsXG4gIEhBSVJfU1dBVENIRVMsXG4gIFJBUkVfSEFUUyxcbiAgU0tJTl9TV0FUQ0hFUyxcbiAgU1BBQ0VTLFxuICBnZXREaXN0cmljdEJ5SWQsXG4gIGdldFNwYWNlc0luRGlzdHJpY3QsXG59IGZyb20gJy4uL2RhdGEvY2hlbWlzdHJ5RGF0YSc7XG5pbXBvcnQgdHlwZSB7IEF2YXRhckNvbmZpZywgRGlzdHJpY3RJZCwgR3JhZGVUaWVyLCBTcGFjZURlZiB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgQXVkaW9TeXN0ZW0gfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlVSSB7XG4gIHByaXZhdGUgZXZlbnRzQnVzOiBFdmVudEVtaXR0ZXI7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvU3lzdGVtO1xuXG4gIHByaXZhdGUgcm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGlzdHJpY3RQaWxsc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9ncmVzc0J0bjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2VhcmNoSW5wdXQ6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2VhcmNoUmVzdWx0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ3JhZGVGaWx0ZXJTZWxlY3Q6IEhUTUxTZWxlY3RFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHpvb21MYWJlbDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gU3BhY2UgSW5mbyBDYXJkXG4gIHByaXZhdGUgc3BhY2VDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjdXJyZW50Q2FyZFNwYWNlOiBTcGFjZURlZiB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEZ1bGwtU2NyZWVuIElmcmFtZSBHYW1lIE92ZXJsYXkgKyBEb3VibGUtRXhpdCBDb25maXJtYXRpb25cbiAgcHJpdmF0ZSBpZnJhbWVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpZnJhbWVFbDogSFRNTElGcmFtZUVsZW1lbnQ7XG4gIHByaXZhdGUgaWZyYW1lVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaWZyYW1lTmV3VGFiTGluazogSFRNTEFuY2hvckVsZW1lbnQ7XG4gIHByaXZhdGUgZXhpdENvbmZpcm1Cb3g6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFjdGl2ZUlmcmFtZVNwYWNlOiBTcGFjZURlZiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHB1c2hlZEhpc3RvcnlTdGF0ZSA9IGZhbHNlO1xuXG4gIC8vIENvbGxhcHNpYmxlIENoYXJhY3RlciBUcmF5XG4gIHByaXZhdGUgY2hhclRyYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoYXJUcmF5Qm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hhclRyYXlUb2dnbGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRyYXlFeHBhbmRlZCA9IGZhbHNlO1xuXG4gIC8vIFBhc3Nwb3J0IE1vZGFsXG4gIHByaXZhdGUgcGFzc3BvcnRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGFzc3BvcnRDb250ZW50OiBIVE1MRWxlbWVudDtcblxuICAvLyBTdGF0ZSBjb3BpZXMgZm9yIFVJIHJlbmRlcmluZ1xuICBwcml2YXRlIHZpc2l0ZWRTZXQ6IFNldDxudW1iZXI+ID0gbmV3IFNldCgpO1xuICBwcml2YXRlIHVubG9ja2VkSGF0czogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG4gIHByaXZhdGUgYXZhdGFyQ29uZmlnOiBBdmF0YXJDb25maWc7XG4gIHByaXZhdGUgYWN0aXZlRGlzdHJpY3RJZDogRGlzdHJpY3RJZCA9IDE7XG4gIHByaXZhdGUgYWN0aXZlR3JhZGVGaWx0ZXI6IEdyYWRlVGllciB8ICdhbGwnID0gJ2FsbCc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgZXZlbnRzQnVzOiBFdmVudEVtaXR0ZXIsXG4gICAgYXVkaW86IEF1ZGlvU3lzdGVtLFxuICAgIGluaXRpYWw6IHtcbiAgICAgIHZpc2l0ZWRTcGFjZXM6IG51bWJlcltdO1xuICAgICAgdW5sb2NrZWRIYXRzOiBzdHJpbmdbXTtcbiAgICAgIGF2YXRhcjogQXZhdGFyQ29uZmlnO1xuICAgICAgYWN0aXZlRGlzdHJpY3Q6IERpc3RyaWN0SWQ7XG4gICAgICBtdXRlZDogYm9vbGVhbjtcbiAgICB9XG4gICkge1xuICAgIHRoaXMuZXZlbnRzQnVzID0gZXZlbnRzQnVzO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnZpc2l0ZWRTZXQgPSBuZXcgU2V0KGluaXRpYWwudmlzaXRlZFNwYWNlcyk7XG4gICAgdGhpcy51bmxvY2tlZEhhdHMgPSBuZXcgU2V0KGluaXRpYWwudW5sb2NrZWRIYXRzKTtcbiAgICB0aGlzLmF2YXRhckNvbmZpZyA9IHsgLi4uaW5pdGlhbC5hdmF0YXIgfTtcbiAgICB0aGlzLmFjdGl2ZURpc3RyaWN0SWQgPSBpbml0aWFsLmFjdGl2ZURpc3RyaWN0O1xuXG4gICAgdGhpcy5yb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKSE7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLnR1dG9yaWFsT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1vdmVybGF5JykhO1xuICAgIHRoaXMuaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gICAgdGhpcy5kaXN0cmljdFBpbGxzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzdHJpY3QtcGlsbHMnKSE7XG4gICAgdGhpcy5wcm9ncmVzc0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9ncmVzcy1idG4nKSE7XG4gICAgdGhpcy5zZWFyY2hJbnB1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGFjZS1zZWFyY2gnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMuc2VhcmNoUmVzdWx0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWFyY2gtcmVzdWx0cycpITtcbiAgICB0aGlzLmdyYWRlRmlsdGVyU2VsZWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyYWRlLWZpbHRlcicpIGFzIEhUTUxTZWxlY3RFbGVtZW50O1xuICAgIHRoaXMubXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuem9vbUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3pvb20tbGFiZWwnKSE7XG5cbiAgICB0aGlzLnNwYWNlQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGFjZS1pbmZvLWNhcmQnKSE7XG4gICAgdGhpcy5pZnJhbWVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lmcmFtZS1vdmVybGF5JykhO1xuICAgIHRoaXMuaWZyYW1lRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1pZnJhbWUnKSBhcyBIVE1MSUZyYW1lRWxlbWVudDtcbiAgICB0aGlzLmlmcmFtZVRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaWZyYW1lLWdhbWUtdGl0bGUnKSE7XG4gICAgdGhpcy5pZnJhbWVOZXdUYWJMaW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lmcmFtZS1uZXctdGFiJykgYXMgSFRNTEFuY2hvckVsZW1lbnQ7XG4gICAgdGhpcy5leGl0Q29uZmlybUJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdleGl0LWNvbmZpcm0tYm94JykhO1xuXG4gICAgdGhpcy5jaGFyVHJheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFyYWN0ZXItdHJheScpITtcbiAgICB0aGlzLmNoYXJUcmF5Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFyYWN0ZXItdHJheS1ib2R5JykhO1xuICAgIHRoaXMuY2hhclRyYXlUb2dnbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hhcmFjdGVyLXRyYXktdG9nZ2xlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnBhc3Nwb3J0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFzc3BvcnQtbW9kYWwnKSE7XG4gICAgdGhpcy5wYXNzcG9ydENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFzc3BvcnQtY29udGVudCcpITtcblxuICAgIHRoaXMucmVuZGVyRGlzdHJpY3RQaWxscygpO1xuICAgIHRoaXMucmVuZGVyUHJvZ3Jlc3NDb3VudGVyKCk7XG4gICAgdGhpcy5yZW5kZXJDaGFyYWN0ZXJUcmF5KCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKGluaXRpYWwubXV0ZWQpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIFRpdGxlIHNjcmVlbiBTdGFydCBDVEFcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtd29ybGQnKTtcbiAgICBzdGFydEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdGlja2VyQ2hpbWUoZmFsc2UpO1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2hhclRyYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdnYW1lLXN0YXJ0ZWQnKTtcbiAgICB9KTtcblxuICAgIC8vIEludHJvIFR1dG9yaWFsIERpc21pc3MgJiBIZWxwIFJlLW9wZW5cbiAgICBjb25zdCB0dXRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dG9yaWFsLWdvdC1pdCcpO1xuICAgIHR1dEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygxLjEpO1xuICAgICAgdGhpcy50dXRvcmlhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2hhclRyYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0dXRvcmlhbC1kaXNtaXNzZWQnKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJlYWtlckNsaW5rKDEuMSk7XG4gICAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2hhclRyYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnR1dG9yaWFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIEdyYWRlIEZpbHRlclxuICAgIHRoaXMuZ3JhZGVGaWx0ZXJTZWxlY3QuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3RpdmVHcmFkZUZpbHRlciA9IHRoaXMuZ3JhZGVGaWx0ZXJTZWxlY3QudmFsdWUgYXMgR3JhZGVUaWVyIHwgJ2FsbCc7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygxLjApO1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnZ3JhZGUtZmlsdGVyLWNoYW5nZWQnLCB0aGlzLmFjdGl2ZUdyYWRlRmlsdGVyKTtcbiAgICAgIHRoaXMudXBkYXRlU2VhcmNoUmVzdWx0cygpO1xuICAgIH0pO1xuXG4gICAgLy8gU2VhcmNoIElucHV0XG4gICAgdGhpcy5zZWFyY2hJbnB1dC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHRoaXMudXBkYXRlU2VhcmNoUmVzdWx0cygpKTtcbiAgICB0aGlzLnNlYXJjaElucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2ZvY3VzJywgKCkgPT4gdGhpcy51cGRhdGVTZWFyY2hSZXN1bHRzKCkpO1xuICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zZWFyY2hSZXN1bHRzLmNvbnRhaW5zKGUudGFyZ2V0IGFzIE5vZGUpICYmIGUudGFyZ2V0ICE9PSB0aGlzLnNlYXJjaElucHV0KSB7XG4gICAgICAgIHRoaXMuc2VhcmNoUmVzdWx0cy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIE11dGUgVG9nZ2xlXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbihtdXRlZCk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdtdXRlLWNoYW5nZWQnLCBtdXRlZCk7XG4gICAgfSk7XG5cbiAgICAvLyBab29tIENvbnRyb2xzXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi16b29tLWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmVha2VyQ2xpbmsoMS4yKTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3pvb20tc3RlcCcsIDAuMTQpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tem9vbS1vdXQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygwLjg1KTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3pvb20tc3RlcCcsIC0wLjE0KTtcbiAgICB9KTtcblxuICAgIC8vIFByb2dyZXNzIENvdW50ZXIgLT4gT3BlbnMgUGFzc3BvcnQgU3RpY2tlciBCb29rXG4gICAgdGhpcy5wcm9ncmVzc0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJlYWtlckNsaW5rKDEuMSk7XG4gICAgICB0aGlzLm9wZW5QYXNzcG9ydCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1wYXNzcG9ydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJlYWtlckNsaW5rKDAuOSk7XG4gICAgICB0aGlzLnBhc3Nwb3J0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2hhclRyYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBTcGFjZSBJbmZvIENhcmQgQWN0aW9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2FyZC1wbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmN1cnJlbnRDYXJkU3BhY2UpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN0aWNrZXJDaGltZShmYWxzZSk7XG4gICAgICB0aGlzLm9wZW5HYW1lSWZyYW1lKHRoaXMuY3VycmVudENhcmRTcGFjZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhcmQta2VlcC1leHBsb3JpbmcnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygwLjk1KTtcbiAgICAgIHRoaXMuaGlkZVNwYWNlQ2FyZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gRE9VQkxFLUVYSVQgUFJPVEVDVElPTiBvbiBGbG9hdGluZyBFeGl0IEJhclxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taWZyYW1lLWJhY2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygxLjApO1xuICAgICAgdGhpcy5leGl0Q29uZmlybUJveC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXhpdC1rZWVwLXBsYXlpbmcnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygxLjEpO1xuICAgICAgdGhpcy5leGl0Q29uZmlybUJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXhpdC1jb25maXJtLXllcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VHYW1lSWZyYW1lKHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gQnJvd3NlciBOYXRpdmUgQmFjayBCdXR0b24gU3VwcG9ydCAocG9wc3RhdGUpXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvcHN0YXRlJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlSWZyYW1lU3BhY2UpIHtcbiAgICAgICAgdGhpcy5wdXNoZWRIaXN0b3J5U3RhdGUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5jbG9zZUdhbWVJZnJhbWUodHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBDb2xsYXBzaWJsZSBCb3R0b20gQ2hhcmFjdGVyIFRyYXlcbiAgICB0aGlzLmNoYXJUcmF5VG9nZ2xlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5UG9wKCF0aGlzLnRyYXlFeHBhbmRlZCk7XG4gICAgICB0aGlzLnRyYXlFeHBhbmRlZCA9ICF0aGlzLnRyYXlFeHBhbmRlZDtcbiAgICAgIHRoaXMuY2hhclRyYXlCb2R5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLnRyYXlFeHBhbmRlZCk7XG4gICAgICB0aGlzLmNoYXJUcmF5VG9nZ2xlLnNldEF0dHJpYnV0ZSgnYXJpYS1leHBhbmRlZCcsIFN0cmluZyh0aGlzLnRyYXlFeHBhbmRlZCkpO1xuICAgICAgdGhpcy5jaGFyVHJheVRvZ2dsZS5pbm5lckhUTUwgPSB0aGlzLnRyYXlFeHBhbmRlZFxuICAgICAgICA/ICdcdUQ4M0VcdURERUEgRXhwbG9yZXIgV2FyZHJvYmUgXHUyNUJFJ1xuICAgICAgICA6ICdcdUQ4M0VcdURERUEgRXhwbG9yZXIgV2FyZHJvYmUgXHUyNUI0JztcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VHV0b3JpYWxJZk5lZWRlZChfc2VlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIC8vIDMtYnViYmxlIHZpc3VhbCBndWlkZSBpcyBhbHJlYWR5IGRpc3BsYXllZCBvbiB0aGUgVGl0bGUgU2NyZWVuIGJlZm9yZSBTdGFydDtcbiAgICAvLyBwbGF5ZXJzIGNhbiByZS1vcGVuIGl0IGFueXRpbWUgdmlhIHRoZSBcIj9cIiBidXR0b24gaW4gdGhlIHRvcCBIVUQgYmFyLlxuICB9XG5cbiAgcHVibGljIHNldEFjdGl2ZURpc3RyaWN0KGRpc3RyaWN0SWQ6IERpc3RyaWN0SWQpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZURpc3RyaWN0SWQgPSBkaXN0cmljdElkO1xuICAgIGNvbnN0IHBpbGxzID0gdGhpcy5kaXN0cmljdFBpbGxzRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5kaXN0cmljdC1waWxsJyk7XG4gICAgcGlsbHMuZm9yRWFjaCgocCkgPT4ge1xuICAgICAgY29uc3QgaWQgPSBOdW1iZXIocC5kYXRhc2V0LmRpc3RyaWN0SWQpO1xuICAgICAgcC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpZCA9PT0gZGlzdHJpY3RJZCk7XG4gICAgICBpZiAoaWQgPT09IGRpc3RyaWN0SWQpIHtcbiAgICAgICAgcC5zY3JvbGxJbnRvVmlldyh7IGJlaGF2aW9yOiAnc21vb3RoJywgaW5saW5lOiAnY2VudGVyJywgYmxvY2s6ICduZWFyZXN0JyB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVab29tTGFiZWwoem9vbTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy56b29tTGFiZWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHpvb20gKiAxMDApfSVgO1xuICB9XG5cbiAgcHVibGljIHNob3dTcGFjZUNhcmQoc3BhY2U6IFNwYWNlRGVmKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50Q2FyZFNwYWNlID0gc3BhY2U7XG4gICAgY29uc3QgZGlzdCA9IGdldERpc3RyaWN0QnlJZChzcGFjZS5kaXN0cmljdElkKTtcbiAgICBjb25zdCBudW1TdHIgPSBTdHJpbmcoc3BhY2UuaWQpLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgY29uc3QgdmlzaXRlZCA9IHRoaXMudmlzaXRlZFNldC5oYXMoc3BhY2UuaWQpO1xuXG4gICAgY29uc3QgYmFkZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXNwYWNlLWJhZGdlJykhO1xuICAgIGJhZGdlRWwudGV4dENvbnRlbnQgPSBgJHtkaXN0Lmljb259IERpc3RyaWN0ICR7ZGlzdC5pZH0gXHUyMDIyICR7c3BhY2UuZ3JhZGVMYWJlbH1gO1xuICAgIGJhZGdlRWwuc3R5bGUuYmFja2dyb3VuZCA9IGRpc3QuYWNjZW50Q29sb3I7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1zcGFjZS10aXRsZScpIS50ZXh0Q29udGVudCA9IGAke251bVN0cn0uICR7c3BhY2UudGl0bGV9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1zcGFjZS1za2lsbCcpIS50ZXh0Q29udGVudCA9IHNwYWNlLnNraWxsQmFkZ2U7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtcGxheWVyLWRlc2MnKSEudGV4dENvbnRlbnQgPSBzcGFjZS5wbGF5ZXJEZXNjcmlwdGlvbjtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1jb25jZXB0LWRlc2MnKSEudGV4dENvbnRlbnQgPSBzcGFjZS5jb25jZXB0O1xuXG4gICAgY29uc3Qgc3RhbXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXZpc2l0ZWQtc3RhbXAnKSE7XG4gICAgc3RhbXBFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdmlzaXRlZCk7XG5cbiAgICB0aGlzLnNwYWNlQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlU3BhY2VDYXJkKCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudENhcmRTcGFjZSA9IG51bGw7XG4gICAgdGhpcy5zcGFjZUNhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaXNJZnJhbWVPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZUlmcmFtZVNwYWNlICE9PSBudWxsO1xuICB9XG5cbiAgcHVibGljIG9wZW5HYW1lSWZyYW1lKHNwYWNlOiBTcGFjZURlZik6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlSWZyYW1lU3BhY2UgPSBzcGFjZTtcbiAgICB0aGlzLmhpZGVTcGFjZUNhcmQoKTtcbiAgICB0aGlzLmV4aXRDb25maXJtQm94LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaWZyYW1lVGl0bGVFbC50ZXh0Q29udGVudCA9IGAke1N0cmluZyhzcGFjZS5pZCkucGFkU3RhcnQoMiwgJzAnKX0uICR7c3BhY2UudGl0bGV9YDtcbiAgICB0aGlzLmlmcmFtZU5ld1RhYkxpbmsuaHJlZiA9IHNwYWNlLnVybDtcbiAgICB0aGlzLmlmcmFtZUVsLnNyYyA9IHNwYWNlLnVybDtcbiAgICB0aGlzLmlmcmFtZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICAvLyBQdXNoIGxpZ2h0d2VpZ2h0IGJyb3dzZXIgaGlzdG9yeSBzdGF0ZSBzbyBuYXRpdmUgQmFjayByZXR1cm5zIHNhZmVseSB0byBDaGVtaXN0cnkgV29ybGRcbiAgICB0cnkge1xuICAgICAgd2luZG93Lmhpc3RvcnkucHVzaFN0YXRlKHsgY2hlbWlzdHJ5V29ybGRTcGFjZTogc3BhY2UuaWQgfSwgJycsICcnKTtcbiAgICAgIHRoaXMucHVzaGVkSGlzdG9yeVN0YXRlID0gdHJ1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMucHVzaGVkSGlzdG9yeVN0YXRlID0gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnaWZyYW1lLW9wZW5lZCcsIHNwYWNlLmlkKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUdhbWVJZnJhbWUoYXdhcmRTdGlja2VyOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZmluaXNoZWRTcGFjZSA9IHRoaXMuYWN0aXZlSWZyYW1lU3BhY2U7XG4gICAgdGhpcy5hY3RpdmVJZnJhbWVTcGFjZSA9IG51bGw7XG4gICAgdGhpcy5leGl0Q29uZmlybUJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmlmcmFtZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5pZnJhbWVFbC5zcmMgPSAnYWJvdXQ6YmxhbmsnO1xuXG4gICAgaWYgKHRoaXMucHVzaGVkSGlzdG9yeVN0YXRlKSB7XG4gICAgICB0aGlzLnB1c2hlZEhpc3RvcnlTdGF0ZSA9IGZhbHNlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgd2luZG93Lmhpc3RvcnkuYmFjaygpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIElnbm9yZSBoaXN0b3J5IHJlc3RyaWN0aW9uXG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGZpbmlzaGVkU3BhY2UgJiYgYXdhcmRTdGlja2VyKSB7XG4gICAgICBjb25zdCB3YXNOZXcgPSAhdGhpcy52aXNpdGVkU2V0LmhhcyhmaW5pc2hlZFNwYWNlLmlkKTtcbiAgICAgIHRoaXMudmlzaXRlZFNldC5hZGQoZmluaXNoZWRTcGFjZS5pZCk7XG4gICAgICB0aGlzLnJlbmRlclByb2dyZXNzQ291bnRlcigpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3RpY2tlckNoaW1lKHdhc05ldyk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdzcGFjZS12aXNpdGVkJywgZmluaXNoZWRTcGFjZS5pZCk7XG4gICAgICB0aGlzLmNoZWNrRGlzdHJpY3RDb21wbGV0aW9uUmV3YXJkKGZpbmlzaGVkU3BhY2UuZGlzdHJpY3RJZCk7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnaWZyYW1lLWNsb3NlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0Rpc3RyaWN0Q29tcGxldGlvblJld2FyZChkaXN0cmljdElkOiBEaXN0cmljdElkKTogdm9pZCB7XG4gICAgY29uc3QgZGlzdCA9IGdldERpc3RyaWN0QnlJZChkaXN0cmljdElkKTtcbiAgICBjb25zdCBzcGFjZXNJbkRpc3QgPSBnZXRTcGFjZXNJbkRpc3RyaWN0KGRpc3RyaWN0SWQpO1xuICAgIGNvbnN0IGFsbFZpc2l0ZWQgPSBzcGFjZXNJbkRpc3QuZXZlcnkoKHMpID0+IHRoaXMudmlzaXRlZFNldC5oYXMocy5pZCkpO1xuICAgIGlmIChhbGxWaXNpdGVkICYmICF0aGlzLnVubG9ja2VkSGF0cy5oYXMoZGlzdC5yZXdhcmRIYXRJZCkpIHtcbiAgICAgIHRoaXMudW5sb2NrZWRIYXRzLmFkZChkaXN0LnJld2FyZEhhdElkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN0aWNrZXJDaGltZSh0cnVlKTtcbiAgICAgIHRoaXMucmVuZGVyQ2hhcmFjdGVyVHJheSgpO1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnaGF0LXVubG9ja2VkJywgZGlzdC5yZXdhcmRIYXRJZCk7XG4gICAgICB0aGlzLnNob3dSZXdhcmRCYW5uZXIoYFx1RDgzQ1x1REY4OSBEaXN0cmljdCAke2Rpc3QuaWR9IENvbXBsZXRlISBVbmxvY2tlZCBSYXJlIEhhdDogJHtkaXN0LnJld2FyZEhhdE5hbWV9YCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93UmV3YXJkQmFubmVyKG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgYmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jld2FyZC10b2FzdCcpITtcbiAgICBiYW5uZXIudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgYmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IGJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKSwgNDIwMCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRpc3RyaWN0UGlsbHMoKTogdm9pZCB7XG4gICAgdGhpcy5kaXN0cmljdFBpbGxzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgRElTVFJJQ1RTLmZvckVhY2goKGQpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgZGlzdHJpY3QtcGlsbCR7ZC5pZCA9PT0gdGhpcy5hY3RpdmVEaXN0cmljdElkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi5kYXRhc2V0LmRpc3RyaWN0SWQgPSBTdHJpbmcoZC5pZCk7XG4gICAgICBidG4uc3R5bGUuc2V0UHJvcGVydHkoJy0tcGlsbC1hY2NlbnQnLCBkLmFjY2VudENvbG9yKTtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJwaWxsLWljb25cIj4ke2QuaWNvbn08L3NwYW4+PHNwYW4gY2xhc3M9XCJwaWxsLXRleHRcIj4ke2Quc2hvcnROYW1lfTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygxLjA1KTtcbiAgICAgICAgdGhpcy5zZXRBY3RpdmVEaXN0cmljdChkLmlkKTtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnZGlzdHJpY3QtanVtcCcsIGQuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmRpc3RyaWN0UGlsbHNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQcm9ncmVzc0NvdW50ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5wcm9ncmVzc0J0bi5pbm5lckhUTUwgPSBgXHVEODNDXHVERkM1IDxzdHJvbmc+JHt0aGlzLnZpc2l0ZWRTZXQuc2l6ZX0gLyA1MDwvc3Ryb25nPiBTcGFjZXMgRXhwbG9yZWRgO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIHRoaXMubXV0ZUJ0bi50aXRsZSA9IG11dGVkID8gJ1VubXV0ZSBTb3VuZCAmIE11c2ljJyA6ICdNdXRlIFNvdW5kICYgTXVzaWMnO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTZWFyY2hSZXN1bHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHEgPSB0aGlzLnNlYXJjaElucHV0LnZhbHVlLnRyaW0oKS50b0xvd2VyQ2FzZSgpO1xuICAgIGlmICghcSAmJiB0aGlzLmFjdGl2ZUdyYWRlRmlsdGVyID09PSAnYWxsJykge1xuICAgICAgdGhpcy5zZWFyY2hSZXN1bHRzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBtYXRjaGVzID0gU1BBQ0VTLmZpbHRlcigocykgPT4ge1xuICAgICAgY29uc3QgZ3JhZGVPayA9IHRoaXMuYWN0aXZlR3JhZGVGaWx0ZXIgPT09ICdhbGwnIHx8IHMuZ3JhZGVUaWVycy5pbmNsdWRlcyh0aGlzLmFjdGl2ZUdyYWRlRmlsdGVyKTtcbiAgICAgIGlmICghZ3JhZGVPaykgcmV0dXJuIGZhbHNlO1xuICAgICAgaWYgKCFxKSByZXR1cm4gdHJ1ZTtcbiAgICAgIHJldHVybiAoXG4gICAgICAgIHMudGl0bGUudG9Mb3dlckNhc2UoKS5pbmNsdWRlcyhxKSB8fFxuICAgICAgICBzLnNraWxsQmFkZ2UudG9Mb3dlckNhc2UoKS5pbmNsdWRlcyhxKSB8fFxuICAgICAgICBTdHJpbmcocy5pZCkucGFkU3RhcnQoMiwgJzAnKS5pbmNsdWRlcyhxKVxuICAgICAgKTtcbiAgICB9KS5zbGljZSgwLCAxMik7XG5cbiAgICB0aGlzLnNlYXJjaFJlc3VsdHMuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKG1hdGNoZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNlYXJjaFJlc3VsdHMuaW5uZXJIVE1MID0gJzxkaXYgY2xhc3M9XCJzZWFyY2gtZW1wdHlcIj5ObyBjaGVtaXN0cnkgc3BhY2VzIG1hdGNoIHlvdXIgZmlsdGVyLjwvZGl2Pic7XG4gICAgfSBlbHNlIHtcbiAgICAgIG1hdGNoZXMuZm9yRWFjaCgocykgPT4ge1xuICAgICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGl0ZW0udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBpdGVtLmNsYXNzTmFtZSA9ICdzZWFyY2gtaXRlbSc7XG4gICAgICAgIGNvbnN0IHZpc2l0ZWQgPSB0aGlzLnZpc2l0ZWRTZXQuaGFzKHMuaWQpID8gJyBcdTI3MTMnIDogJyc7XG4gICAgICAgIGl0ZW0uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwicy1udW1cIj4ke1N0cmluZyhzLmlkKS5wYWRTdGFydCgyLCAnMCcpfTwvc3Bhbj48c3BhbiBjbGFzcz1cInMtdGl0bGVcIj4ke3MudGl0bGV9JHt2aXNpdGVkfTwvc3Bhbj48c3BhbiBjbGFzcz1cInMtZ3JhZGVcIj4ke3MuZ3JhZGVMYWJlbH08L3NwYW4+YDtcbiAgICAgICAgaXRlbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygxLjE1KTtcbiAgICAgICAgICB0aGlzLnNlYXJjaFJlc3VsdHMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5zZWFyY2hJbnB1dC52YWx1ZSA9ICcnO1xuICAgICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3NwYWNlLWp1bXAnLCBzLmlkKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc2VhcmNoUmVzdWx0cy5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnNlYXJjaFJlc3VsdHMuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNoYXJhY3RlclRyYXkoKTogdm9pZCB7XG4gICAgY29uc3QgcHJlc2V0c0h0bWwgPSBBVkFUQVJfUFJFU0VUUy5tYXAoXG4gICAgICAocCkgPT5cbiAgICAgICAgYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwicHJlc2V0LWJ0biR7dGhpcy5hdmF0YXJDb25maWcucHJlc2V0SWQgPT09IHAucHJlc2V0SWQgPyAnIGFjdGl2ZScgOiAnJ31cIiBkYXRhLXByZXNldD1cIiR7cC5wcmVzZXRJZH1cIj4ke3AubmFtZX08L2J1dHRvbj5gXG4gICAgKS5qb2luKCcnKTtcblxuICAgIGNvbnN0IHNraW5IdG1sID0gU0tJTl9TV0FUQ0hFUy5tYXAoXG4gICAgICAoYykgPT5cbiAgICAgICAgYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwic3dhdGNoLWJ0biR7dGhpcy5hdmF0YXJDb25maWcuc2tpbkNvbG9yID09PSBjID8gJyBhY3RpdmUnIDogJyd9XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y31cIiBkYXRhLXNraW49XCIke2N9XCIgYXJpYS1sYWJlbD1cIlNraW4gdG9uZVwiPjwvYnV0dG9uPmBcbiAgICApLmpvaW4oJycpO1xuXG4gICAgY29uc3QgaGFpckh0bWwgPSBIQUlSX1NXQVRDSEVTLm1hcChcbiAgICAgIChjKSA9PlxuICAgICAgICBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzd2F0Y2gtYnRuJHt0aGlzLmF2YXRhckNvbmZpZy5oYWlyQ29sb3IgPT09IGMgPyAnIGFjdGl2ZScgOiAnJ31cIiBzdHlsZT1cImJhY2tncm91bmQ6JHtjfVwiIGRhdGEtaGFpcj1cIiR7Y31cIiBhcmlhLWxhYmVsPVwiSGFpciBjb2xvclwiPjwvYnV0dG9uPmBcbiAgICApLmpvaW4oJycpO1xuXG4gICAgY29uc3QgY29hdEh0bWwgPSBDT0FUX1NXQVRDSEVTLm1hcChcbiAgICAgIChjKSA9PlxuICAgICAgICBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzd2F0Y2gtYnRuJHt0aGlzLmF2YXRhckNvbmZpZy5jb2F0Q29sb3IgPT09IGMgPyAnIGFjdGl2ZScgOiAnJ31cIiBzdHlsZT1cImJhY2tncm91bmQ6JHtjfVwiIGRhdGEtY29hdD1cIiR7Y31cIiBhcmlhLWxhYmVsPVwiTGFiIGNvYXQgY29sb3JcIj48L2J1dHRvbj5gXG4gICAgKS5qb2luKCcnKTtcblxuICAgIGNvbnN0IHJhcmVIdG1sID0gW1xuICAgICAgYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiaGF0LWJ0biR7dGhpcy5hdmF0YXJDb25maWcuZXF1aXBwZWRSYXJlSGF0ID09PSBudWxsID8gJyBhY3RpdmUnIDogJyd9XCIgZGF0YS1oYXQ9XCJcIj5Hb2dnbGVzPC9idXR0b24+YCxcbiAgICAgIC4uLlJBUkVfSEFUUy5tYXAoKGgpID0+IHtcbiAgICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnVubG9ja2VkSGF0cy5oYXMoaC5pZCk7XG4gICAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuYXZhdGFyQ29uZmlnLmVxdWlwcGVkUmFyZUhhdCA9PT0gaC5pZDtcbiAgICAgICAgcmV0dXJuIGA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImhhdC1idG4ke2FjdGl2ZSA/ICcgYWN0aXZlJyA6ICcnfSR7dW5sb2NrZWQgPyAnJyA6ICcgbG9ja2VkJ31cIiBkYXRhLWhhdD1cIiR7aC5pZH1cIiAke3VubG9ja2VkID8gJycgOiAnZGlzYWJsZWQnfSB0aXRsZT1cIiR7dW5sb2NrZWQgPyBoLm5hbWUgOiAnQ29tcGxldGUgRGlzdHJpY3QgJyArIGguZGlzdHJpY3RJZCArICcgdG8gdW5sb2NrJ31cIj4ke3VubG9ja2VkID8gaC5pY29uIDogJ1x1RDgzRFx1REQxMid9ICR7aC5uYW1lLnNwbGl0KCcgJylbMF19PC9idXR0b24+YDtcbiAgICAgIH0pLFxuICAgIF0uam9pbignJyk7XG5cbiAgICB0aGlzLmNoYXJUcmF5Qm9keS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidHJheS1ncm91cFwiPjxzcGFuIGNsYXNzPVwidHJheS1sYWJlbFwiPkV4cGxvcmVyczwvc3Bhbj48ZGl2IGNsYXNzPVwidHJheS1yb3dcIj4ke3ByZXNldHNIdG1sfTwvZGl2PjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInRyYXktZ3JvdXBcIj48c3BhbiBjbGFzcz1cInRyYXktbGFiZWxcIj5Ta2luPC9zcGFuPjxkaXYgY2xhc3M9XCJ0cmF5LXJvd1wiPiR7c2tpbkh0bWx9PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidHJheS1ncm91cFwiPjxzcGFuIGNsYXNzPVwidHJheS1sYWJlbFwiPkhhaXI8L3NwYW4+PGRpdiBjbGFzcz1cInRyYXktcm93XCI+JHtoYWlySHRtbH08L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJ0cmF5LWdyb3VwXCI+PHNwYW4gY2xhc3M9XCJ0cmF5LWxhYmVsXCI+TGFiIENvYXQ8L3NwYW4+PGRpdiBjbGFzcz1cInRyYXktcm93XCI+JHtjb2F0SHRtbH08L2Rpdj48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJ0cmF5LWdyb3VwXCI+PHNwYW4gY2xhc3M9XCJ0cmF5LWxhYmVsXCI+UmFyZSBIYXRzPC9zcGFuPjxkaXYgY2xhc3M9XCJ0cmF5LXJvd1wiPiR7cmFyZUh0bWx9PC9kaXY+PC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuY2hhclRyYXlCb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1wcmVzZXRdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHByZXNldCA9IEFWQVRBUl9QUkVTRVRTLmZpbmQoKHApID0+IHAucHJlc2V0SWQgPT09IGJ0bi5kYXRhc2V0LnByZXNldCk7XG4gICAgICAgIGlmICghcHJlc2V0KSByZXR1cm47XG4gICAgICAgIHRoaXMuYXZhdGFyQ29uZmlnID0geyAuLi5wcmVzZXQsIGVxdWlwcGVkUmFyZUhhdDogdGhpcy5hdmF0YXJDb25maWcuZXF1aXBwZWRSYXJlSGF0IH07XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVBvcCh0cnVlKTtcbiAgICAgICAgdGhpcy5yZW5kZXJDaGFyYWN0ZXJUcmF5KCk7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2F2YXRhci11cGRhdGVkJywgdGhpcy5hdmF0YXJDb25maWcpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNoYXJUcmF5Qm9keS5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtc2tpbl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdmF0YXJDb25maWcgPSB7IC4uLnRoaXMuYXZhdGFyQ29uZmlnLCBza2luQ29sb3I6IGJ0bi5kYXRhc2V0LnNraW4hIH07XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJlYWtlckNsaW5rKDEuMSk7XG4gICAgICAgIHRoaXMucmVuZGVyQ2hhcmFjdGVyVHJheSgpO1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdhdmF0YXItdXBkYXRlZCcsIHRoaXMuYXZhdGFyQ29uZmlnKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jaGFyVHJheUJvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWhhaXJdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXZhdGFyQ29uZmlnID0geyAuLi50aGlzLmF2YXRhckNvbmZpZywgaGFpckNvbG9yOiBidG4uZGF0YXNldC5oYWlyISB9O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFrZXJDbGluaygxLjE1KTtcbiAgICAgICAgdGhpcy5yZW5kZXJDaGFyYWN0ZXJUcmF5KCk7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2F2YXRhci11cGRhdGVkJywgdGhpcy5hdmF0YXJDb25maWcpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNoYXJUcmF5Qm9keS5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtY29hdF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdmF0YXJDb25maWcgPSB7IC4uLnRoaXMuYXZhdGFyQ29uZmlnLCBjb2F0Q29sb3I6IGJ0bi5kYXRhc2V0LmNvYXQhIH07XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJlYWtlckNsaW5rKDEuMik7XG4gICAgICAgIHRoaXMucmVuZGVyQ2hhcmFjdGVyVHJheSgpO1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdhdmF0YXItdXBkYXRlZCcsIHRoaXMuYXZhdGFyQ29uZmlnKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jaGFyVHJheUJvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWhhdF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKGJ0bi5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCB2YWwgPSBidG4uZGF0YXNldC5oYXQgfHwgbnVsbDtcbiAgICAgICAgdGhpcy5hdmF0YXJDb25maWcgPSB7IC4uLnRoaXMuYXZhdGFyQ29uZmlnLCBlcXVpcHBlZFJhcmVIYXQ6IHZhbCB9O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTdGlja2VyQ2hpbWUoZmFsc2UpO1xuICAgICAgICB0aGlzLnJlbmRlckNoYXJhY3RlclRyYXkoKTtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnYXZhdGFyLXVwZGF0ZWQnLCB0aGlzLmF2YXRhckNvbmZpZyk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblBhc3Nwb3J0KCk6IHZvaWQge1xuICAgIGNvbnN0IGh0bWwgPSBESVNUUklDVFMubWFwKChkKSA9PiB7XG4gICAgICBjb25zdCBzcGFjZXMgPSBnZXRTcGFjZXNJbkRpc3RyaWN0KGQuaWQpO1xuICAgICAgY29uc3QgY291bnQgPSBzcGFjZXMuZmlsdGVyKChzKSA9PiB0aGlzLnZpc2l0ZWRTZXQuaGFzKHMuaWQpKS5sZW5ndGg7XG4gICAgICBjb25zdCBjb21wbGV0ZWQgPSBjb3VudCA9PT0gc3BhY2VzLmxlbmd0aDtcbiAgICAgIGNvbnN0IHN0aWNrZXJzID0gc3BhY2VzXG4gICAgICAgIC5tYXAoKHMpID0+IHtcbiAgICAgICAgICBjb25zdCBpc1Zpc2l0ZWQgPSB0aGlzLnZpc2l0ZWRTZXQuaGFzKHMuaWQpO1xuICAgICAgICAgIHJldHVybiBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzdGlja2VyLXNsb3Qke2lzVmlzaXRlZCA/ICcgc3RhbXBlZCcgOiAnJ31cIiBkYXRhLWp1bXAtc3BhY2U9XCIke3MuaWR9XCIgdGl0bGU9XCIke3MuaWR9LiAke3MudGl0bGV9XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0aWNrZXItZW1vamlcIj4ke2lzVmlzaXRlZCA/IHMuc3RpY2tlckVtb2ppIDogJ1x1MjAyMid9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGlja2VyLW51bVwiPiR7U3RyaW5nKHMuaWQpLnBhZFN0YXJ0KDIsICcwJyl9PC9zcGFuPlxuICAgICAgICAgIDwvYnV0dG9uPmA7XG4gICAgICAgIH0pXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInBhc3Nwb3J0LWRpc3RyaWN0XCIgc3R5bGU9XCItLWRpc3QtYWNjZW50OiR7ZC5hY2NlbnRDb2xvcn1cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGQtaGVhZGVyXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBkLW5hbWVcIj4ke2QuaWNvbn0gRGlzdHJpY3QgJHtkLmlkfTogJHtkLm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwZC1jb3VudFwiPiR7Y291bnR9IC8gJHtzcGFjZXMubGVuZ3RofTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGQtc3RpY2tlcnNcIj4ke3N0aWNrZXJzfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwZC1yZXdhcmQke2NvbXBsZXRlZCA/ICcgdW5sb2NrZWQnIDogJyd9XCI+XG4gICAgICAgICAgICAke2NvbXBsZXRlZCA/ICdcdUQ4M0NcdURGQzYgVW5sb2NrZWQ6JyA6ICdcdUQ4M0RcdUREMTIgRGlzdHJpY3QgUmV3YXJkOid9IDxzdHJvbmc+JHtkLnJld2FyZEhhdE5hbWV9PC9zdHJvbmc+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMucGFzc3BvcnRDb250ZW50LmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5wYXNzcG9ydENvbnRlbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWp1bXAtc3BhY2VdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHNwYWNlSWQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuanVtcFNwYWNlKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmVha2VyQ2xpbmsoMS4xKTtcbiAgICAgICAgdGhpcy5wYXNzcG9ydE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdzcGFjZS1qdW1wJywgc3BhY2VJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMucGFzc3BvcnRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvU3lzdGVtIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NoZW1pc3RyeV93b3JsZF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9jaGVtaXN0cnlfd29ybGRfYmdtLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tZ3Iuc2V0TXV0ZWQobXV0ZWQpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kQnVzKCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IGJ1czogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLm1nci5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5tZ3IuY29udGV4dCB8fCAhdGhpcy5tZ3Iuc2Z4R2FpbikgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4OiB0aGlzLm1nci5jb250ZXh0LCBidXM6IHRoaXMubWdyLnNmeEdhaW4gfTtcbiAgfVxuXG4gIC8qKiBUYWN0aWxlIGxpcXVpZCBidWJibGluZyBzb3VuZCAoZm9yIGJlYWtlcnMsIHBvdGlvbnMsIHdhdGVyIHNwbGFzaGVzKSAqL1xuICBwbGF5QnViYmxlKGNvdW50ID0gNCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSB0YXJnZXQ7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA1NSArIE1hdGgucmFuZG9tKCkgKiAwLjAyNTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IGJhc2VGcmVxID0gMjYwICsgTWF0aC5yYW5kb20oKSAqIDI0MCArIGkgKiA0NTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgdCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAyLjE1LCB0ICsgMC4wNzUpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMDg1KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjA5KTtcbiAgICB9XG4gIH1cblxuICAvKiogU29mdCBnbGFzcyBiZWFrZXIgY2xpbmsgKGZvciBVSSBjbGlja3MsIHNlbGVjdGluZyBzcGFjZXMsIGZsYW1lLXRlc3QgbGFtcHMpICovXG4gIHBsYXlCZWFrZXJDbGluayhwaXRjaE11bHQgPSAxKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IHRhcmdldDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgZnJlcXMgPSBbMTE4MCAqIHBpdGNoTXVsdCwgMTc5MCAqIHBpdGNoTXVsdF07XG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoaWR4ID09PSAwID8gMC4xNCA6IDAuMDcsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIG5vdyArIChpZHggPT09IDAgPyAwLjE5IDogMC4xMikpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4yMSk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogUGxheWZ1bCBwb3Agd2hlbiBwaWNraW5nIHVwIG9yIGRyb3BwaW5nIHRoZSBhdmF0YXIgKi9cbiAgcGxheVBvcChyaXNpbmcgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IHRhcmdldDtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHJpc2luZyA/IDMyMCA6IDUyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUocmlzaW5nID8gNjIwIDogMjgwLCBub3cgKyAwLjA5KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjExKTtcbiAgfVxuXG4gIC8qKiBDaGVlcmZ1bCBtYXJpbWJhL2NoaW1lIGFycGVnZ2lvIHdoZW4gZWFybmluZyBhIHN0aWNrZXIgb3IgdW5sb2NraW5nIGEgaGF0ICovXG4gIHBsYXlTdGlja2VyQ2hpbWUoZ3JhbmQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSB0YXJnZXQ7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gZ3JhbmQgPyBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41LCAxMzE4LjVdIDogWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA4O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzYpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjM4KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBTb2Z0IHJhaW4gcGF0dGVyIHdoZW4gdGFwcGluZyBhIGNsb3VkICovXG4gIHBsYXlSYWluKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSB0YXJnZXQ7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDQ1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCBmID0gOTAwICsgTWF0aC5yYW5kb20oKSAqIDcwMDtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZiAqIDAuNjUsIHQgKyAwLjA0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA4LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4wNDUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjA1KTtcbiAgICB9XG4gIH1cblxuICAvKiogUGxheWZ1bCBib2F0IGhvcm4gKi9cbiAgcGxheUJvYXRIb3JuKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSB0YXJnZXQ7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIFsyMjAsIDI3Ny4xOF0uZm9yRWFjaCgoZnJlcSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDYyMCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjA4LCBub3cgKyAwLjAzKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA4LCBub3cgKyAwLjIyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjM0KTtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjM2KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBGaXJld29yayBidXJzdCBwb3AgKyBzaGltbWVyICovXG4gIHBsYXlGaXJld29yaygpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gdGFyZ2V0O1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAvLyBTb2Z0IHdoaXN0bGUgdXBcbiAgICBjb25zdCB3aGlzdGxlID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCB3R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgd2hpc3RsZS50eXBlID0gJ3NpbmUnO1xuICAgIHdoaXN0bGUuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcbiAgICB3aGlzdGxlLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE0ODAsIG5vdyArIDAuMTYpO1xuICAgIHdHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOCwgbm93KTtcbiAgICB3R2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTcpO1xuICAgIHdoaXN0bGUuY29ubmVjdCh3R2Fpbik7XG4gICAgd0dhaW4uY29ubmVjdChidXMpO1xuICAgIHdoaXN0bGUuc3RhcnQobm93KTtcbiAgICB3aGlzdGxlLnN0b3Aobm93ICsgMC4xOCk7XG5cbiAgICAvLyBTaGltbWVyIHNwYXJrbGVzXG4gICAgWzEzMjAsIDE1NjgsIDE3NjAsIDIwOTNdLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIDAuMTYgKyBpZHggKiAwLjAzO1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA5LCB0KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yNSk7XG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMjYpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgQXZhdGFyQ29uZmlnLCBEaXN0cmljdElkLCBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnY2hlbWlzdHJ5X3dvcmxkX3IwMV9zYXZlJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfQVZBVEFSOiBBdmF0YXJDb25maWcgPSB7XG4gIHByZXNldElkOiAnbWF5YScsXG4gIG5hbWU6ICdNYXlhJyxcbiAgc2tpbkNvbG9yOiAnI0Y0QzI5RicsXG4gIGhhaXJDb2xvcjogJyM1QjNBMjknLFxuICBoYWlyU3R5bGU6ICdib2InLFxuICBjb2F0Q29sb3I6ICcjRkZGRkZGJyxcbiAgc2hpcnRDb2xvcjogJyMyRUM0QjYnLFxuICBlcXVpcHBlZFJhcmVIYXQ6IG51bGwsXG59O1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdmlzaXRlZFNwYWNlczogW10sXG4gIHVubG9ja2VkSGF0czogW10sXG4gIGxhc3REaXN0cmljdElkOiAxLFxuICBsYXN0Q2FtZXJhWDogNzIwLFxuICBsYXN0Q2FtZXJhWTogNTQwLFxuICBsYXN0Wm9vbTogMC45MixcbiAgYXZhdGFyOiB7IC4uLkRFRkFVTFRfQVZBVEFSIH0sXG4gIHR1dG9yaWFsU2VlbjogZmFsc2UsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrKCk6IFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICBpZiAoIXJhdykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBKU09OLnN0cmluZ2lmeShkYXRhKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgb3IgcHJpdmF0ZSBtb2RlIFx1MjAxNCBzaWxlbnRseSBpZ25vcmVcbiAgfVxufVxuXG5mdW5jdGlvbiBoeWRyYXRlU2F2ZShyYXc6IFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbCB8IHVuZGVmaW5lZCk6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3QgdmlzaXRlZCA9IEFycmF5LmlzQXJyYXkocmF3LnZpc2l0ZWRTcGFjZXMpXG4gICAgPyBBcnJheS5mcm9tKG5ldyBTZXQocmF3LnZpc2l0ZWRTcGFjZXMuZmlsdGVyKChuKSA9PiBOdW1iZXIuaXNJbnRlZ2VyKG4pICYmIG4gPj0gMSAmJiBuIDw9IDUwKSkpXG4gICAgOiBbXTtcbiAgY29uc3QgaGF0cyA9IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkSGF0cylcbiAgICA/IEFycmF5LmZyb20obmV3IFNldChyYXcudW5sb2NrZWRIYXRzLmZpbHRlcigocyk6IHMgaXMgc3RyaW5nID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJykpKVxuICAgIDogW107XG4gIGNvbnN0IGRpc3RyaWN0ID1cbiAgICBOdW1iZXIuaXNJbnRlZ2VyKHJhdy5sYXN0RGlzdHJpY3RJZCkgJiZcbiAgICAocmF3Lmxhc3REaXN0cmljdElkIGFzIG51bWJlcikgPj0gMSAmJlxuICAgIChyYXcubGFzdERpc3RyaWN0SWQgYXMgbnVtYmVyKSA8PSA4XG4gICAgICA/IChyYXcubGFzdERpc3RyaWN0SWQgYXMgRGlzdHJpY3RJZClcbiAgICAgIDogMTtcbiAgY29uc3QgYXZhdGFyUmF3OiBQYXJ0aWFsPEF2YXRhckNvbmZpZz4gPVxuICAgIHJhdy5hdmF0YXIgJiYgdHlwZW9mIHJhdy5hdmF0YXIgPT09ICdvYmplY3QnID8gKHJhdy5hdmF0YXIgYXMgUGFydGlhbDxBdmF0YXJDb25maWc+KSA6IHt9O1xuICBjb25zdCBhdmF0YXI6IEF2YXRhckNvbmZpZyA9IHtcbiAgICAuLi5ERUZBVUxUX0FWQVRBUixcbiAgICAuLi5hdmF0YXJSYXcsXG4gICAgZXF1aXBwZWRSYXJlSGF0OlxuICAgICAgdHlwZW9mIGF2YXRhclJhdy5lcXVpcHBlZFJhcmVIYXQgPT09ICdzdHJpbmcnICYmIGhhdHMuaW5jbHVkZXMoYXZhdGFyUmF3LmVxdWlwcGVkUmFyZUhhdClcbiAgICAgICAgPyBhdmF0YXJSYXcuZXF1aXBwZWRSYXJlSGF0XG4gICAgICAgIDogbnVsbCxcbiAgfTtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHZpc2l0ZWRTcGFjZXM6IHZpc2l0ZWQsXG4gICAgdW5sb2NrZWRIYXRzOiBoYXRzLFxuICAgIGxhc3REaXN0cmljdElkOiBkaXN0cmljdCxcbiAgICBsYXN0Q2FtZXJhWDogTnVtYmVyLmlzRmluaXRlKHJhdy5sYXN0Q2FtZXJhWCkgPyAocmF3Lmxhc3RDYW1lcmFYIGFzIG51bWJlcikgOiBERUZBVUxUX1NBVkUubGFzdENhbWVyYVgsXG4gICAgbGFzdENhbWVyYVk6IE51bWJlci5pc0Zpbml0ZShyYXcubGFzdENhbWVyYVkpID8gKHJhdy5sYXN0Q2FtZXJhWSBhcyBudW1iZXIpIDogREVGQVVMVF9TQVZFLmxhc3RDYW1lcmFZLFxuICAgIGxhc3Rab29tOlxuICAgICAgTnVtYmVyLmlzRmluaXRlKHJhdy5sYXN0Wm9vbSkgJiYgKHJhdy5sYXN0Wm9vbSBhcyBudW1iZXIpID49IDAuNSAmJiAocmF3Lmxhc3Rab29tIGFzIG51bWJlcikgPD0gMS42XG4gICAgICAgID8gKHJhdy5sYXN0Wm9vbSBhcyBudW1iZXIpXG4gICAgICAgIDogREVGQVVMVF9TQVZFLmxhc3Rab29tLFxuICAgIGF2YXRhcixcbiAgICB0dXRvcmlhbFNlZW46IEJvb2xlYW4ocmF3LnR1dG9yaWFsU2VlbiksXG4gICAgbXV0ZWQ6IEJvb2xlYW4ocmF3Lm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGNsYXNzIFN0b3JhZ2VTeXN0ZW0ge1xuICBwcml2YXRlIGRhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gICAgbGV0IGxvYWRlZDogUGFydGlhbDxTYXZlRGF0YT4gfCBudWxsID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU1RPUkFHRV9LRVksIG51bGwpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgbG9hZGVkID0gbnVsbDtcbiAgICB9XG4gICAgaWYgKCFsb2FkZWQpIHtcbiAgICAgIGxvYWRlZCA9IHJlYWRMb2NhbEZhbGxiYWNrKCk7XG4gICAgfVxuICAgIHRoaXMuZGF0YSA9IGh5ZHJhdGVTYXZlKGxvYWRlZCk7XG4gICAgcmV0dXJuIHRoaXMuZGF0YTtcbiAgfVxuXG4gIGdldERhdGEoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB0aGlzLmRhdGE7XG4gIH1cblxuICB1cGRhdGUocGF0Y2g6IFBhcnRpYWw8U2F2ZURhdGE+KTogdm9pZCB7XG4gICAgdGhpcy5kYXRhID0ge1xuICAgICAgLi4udGhpcy5kYXRhLFxuICAgICAgLi4ucGF0Y2gsXG4gICAgfTtcbiAgfVxuXG4gIGFzeW5jIHBlcnNpc3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgd3JpdGVMb2NhbEZhbGxiYWNrKHRoaXMuZGF0YSk7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgdGhpcy5kYXRhKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIGFscmVhZHkgd3JpdHRlblxuICAgIH1cbiAgfVxuXG4gIHN0YXJ0QXV0b1NhdmUoc25hcHNob3RGbjogKCkgPT4gUGFydGlhbDxTYXZlRGF0YT4pOiB2b2lkIHtcbiAgICB0aGlzLnN0b3BBdXRvU2F2ZSgpO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMudXBkYXRlKHNuYXBzaG90Rm4oKSk7XG4gICAgICAgIHdyaXRlTG9jYWxGYWxsYmFjayh0aGlzLmRhdGEpO1xuICAgICAgICByZXR1cm4geyBbU1RPUkFHRV9LRVldOiB0aGlzLmRhdGEgfTtcbiAgICAgIH0sXG4gICAgICB7IGludGVydmFsTXM6IDEwMDAwIH1cbiAgICApO1xuICB9XG5cbiAgc3RvcEF1dG9TYXZlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMsV0FBVyxTQUFTLEtBQUs7QUFDaEMsWUFBSSxFQUFFLFFBQVEsaUJBQWlCLEVBQUcsU0FBUSxVQUFVLElBQUksT0FBTztBQUFBLFlBQzFELFFBQU8sUUFBUSxRQUFRLEdBQUc7QUFBQSxNQUNqQztBQVNBLGVBQVNBLGdCQUFlO0FBQ3RCLGFBQUssVUFBVSxJQUFJLE9BQU87QUFDMUIsYUFBSyxlQUFlO0FBQUEsTUFDdEI7QUFTQSxNQUFBQSxjQUFhLFVBQVUsYUFBYSxTQUFTLGFBQWE7QUFDeEQsWUFBSSxRQUFRLENBQUMsR0FDVCxRQUNBO0FBRUosWUFBSSxLQUFLLGlCQUFpQixFQUFHLFFBQU87QUFFcEMsYUFBSyxRQUFTLFNBQVMsS0FBSyxTQUFVO0FBQ3BDLGNBQUksSUFBSSxLQUFLLFFBQVEsSUFBSSxFQUFHLE9BQU0sS0FBSyxTQUFTLEtBQUssTUFBTSxDQUFDLElBQUksSUFBSTtBQUFBLFFBQ3RFO0FBRUEsWUFBSSxPQUFPLHVCQUF1QjtBQUNoQyxpQkFBTyxNQUFNLE9BQU8sT0FBTyxzQkFBc0IsTUFBTSxDQUFDO0FBQUEsUUFDMUQ7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxZQUFZLFNBQVMsVUFBVSxPQUFPO0FBQzNELFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUSxPQUNoQyxXQUFXLEtBQUssUUFBUSxHQUFHO0FBRS9CLFlBQUksQ0FBQyxTQUFVLFFBQU8sQ0FBQztBQUN2QixZQUFJLFNBQVMsR0FBSSxRQUFPLENBQUMsU0FBUyxFQUFFO0FBRXBDLGlCQUFTLElBQUksR0FBRyxJQUFJLFNBQVMsUUFBUSxLQUFLLElBQUksTUFBTSxDQUFDLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDbEUsYUFBRyxDQUFDLElBQUksU0FBUyxDQUFDLEVBQUU7QUFBQSxRQUN0QjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLGdCQUFnQixTQUFTLGNBQWMsT0FBTztBQUNuRSxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVEsT0FDaEMsWUFBWSxLQUFLLFFBQVEsR0FBRztBQUVoQyxZQUFJLENBQUMsVUFBVyxRQUFPO0FBQ3ZCLFlBQUksVUFBVSxHQUFJLFFBQU87QUFDekIsZUFBTyxVQUFVO0FBQUEsTUFDbkI7QUFTQSxNQUFBQSxjQUFhLFVBQVUsT0FBTyxTQUFTLEtBQUssT0FBTyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUk7QUFDckUsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxLQUFLLFFBQVEsR0FBRyxFQUFHLFFBQU87QUFFL0IsWUFBSSxZQUFZLEtBQUssUUFBUSxHQUFHLEdBQzVCLE1BQU0sVUFBVSxRQUNoQixNQUNBO0FBRUosWUFBSSxVQUFVLElBQUk7QUFDaEIsY0FBSSxVQUFVLEtBQU0sTUFBSyxlQUFlLE9BQU8sVUFBVSxJQUFJLFFBQVcsSUFBSTtBQUU1RSxrQkFBUSxLQUFLO0FBQUEsWUFDWCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxPQUFPLEdBQUc7QUFBQSxZQUNyRCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLEVBQUUsR0FBRztBQUFBLFlBQ3pELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUM3RCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUNqRSxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQ3JFLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxVQUMzRTtBQUVBLGVBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxNQUFNLE1BQUssQ0FBQyxHQUFHLElBQUksS0FBSyxLQUFLO0FBQ2xELGlCQUFLLElBQUksQ0FBQyxJQUFJLFVBQVUsQ0FBQztBQUFBLFVBQzNCO0FBRUEsb0JBQVUsR0FBRyxNQUFNLFVBQVUsU0FBUyxJQUFJO0FBQUEsUUFDNUMsT0FBTztBQUNMLGNBQUksU0FBUyxVQUFVLFFBQ25CO0FBRUosZUFBSyxJQUFJLEdBQUcsSUFBSSxRQUFRLEtBQUs7QUFDM0IsZ0JBQUksVUFBVSxDQUFDLEVBQUUsS0FBTSxNQUFLLGVBQWUsT0FBTyxVQUFVLENBQUMsRUFBRSxJQUFJLFFBQVcsSUFBSTtBQUVsRixvQkFBUSxLQUFLO0FBQUEsY0FDWCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxPQUFPO0FBQUc7QUFBQSxjQUNwRCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFBRztBQUFBLGNBQ3hELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSSxFQUFFO0FBQUc7QUFBQSxjQUM1RCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUksSUFBSSxFQUFFO0FBQUc7QUFBQSxjQUNoRTtBQUNFLG9CQUFJLENBQUMsS0FBTSxNQUFLLElBQUksR0FBRyxPQUFPLElBQUksTUFBTSxNQUFLLENBQUMsR0FBRyxJQUFJLEtBQUssS0FBSztBQUM3RCx1QkFBSyxJQUFJLENBQUMsSUFBSSxVQUFVLENBQUM7QUFBQSxnQkFDM0I7QUFFQSwwQkFBVSxDQUFDLEVBQUUsR0FBRyxNQUFNLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSTtBQUFBLFlBQ3BEO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVdBLE1BQUFBLGNBQWEsVUFBVSxLQUFLLFNBQVMsR0FBRyxPQUFPLElBQUksU0FBUztBQUMxRCxlQUFPLFlBQVksTUFBTSxPQUFPLElBQUksU0FBUyxLQUFLO0FBQUEsTUFDcEQ7QUFXQSxNQUFBQSxjQUFhLFVBQVUsT0FBTyxTQUFTLEtBQUssT0FBTyxJQUFJLFNBQVM7QUFDOUQsZUFBTyxZQUFZLE1BQU0sT0FBTyxJQUFJLFNBQVMsSUFBSTtBQUFBLE1BQ25EO0FBWUEsTUFBQUEsY0FBYSxVQUFVLGlCQUFpQixTQUFTLGVBQWUsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN4RixZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLEtBQUssUUFBUSxHQUFHLEVBQUcsUUFBTztBQUMvQixZQUFJLENBQUMsSUFBSTtBQUNQLHFCQUFXLE1BQU0sR0FBRztBQUNwQixpQkFBTztBQUFBLFFBQ1Q7QUFFQSxZQUFJLFlBQVksS0FBSyxRQUFRLEdBQUc7QUFFaEMsWUFBSSxVQUFVLElBQUk7QUFDaEIsY0FDRSxVQUFVLE9BQU8sT0FDaEIsQ0FBQyxRQUFRLFVBQVUsVUFDbkIsQ0FBQyxXQUFXLFVBQVUsWUFBWSxVQUNuQztBQUNBLHVCQUFXLE1BQU0sR0FBRztBQUFBLFVBQ3RCO0FBQUEsUUFDRixPQUFPO0FBQ0wsbUJBQVMsSUFBSSxHQUFHLFNBQVMsQ0FBQyxHQUFHLFNBQVMsVUFBVSxRQUFRLElBQUksUUFBUSxLQUFLO0FBQ3ZFLGdCQUNFLFVBQVUsQ0FBQyxFQUFFLE9BQU8sTUFDbkIsUUFBUSxDQUFDLFVBQVUsQ0FBQyxFQUFFLFFBQ3RCLFdBQVcsVUFBVSxDQUFDLEVBQUUsWUFBWSxTQUNyQztBQUNBLHFCQUFPLEtBQUssVUFBVSxDQUFDLENBQUM7QUFBQSxZQUMxQjtBQUFBLFVBQ0Y7QUFLQSxjQUFJLE9BQU8sT0FBUSxNQUFLLFFBQVEsR0FBRyxJQUFJLE9BQU8sV0FBVyxJQUFJLE9BQU8sQ0FBQyxJQUFJO0FBQUEsY0FDcEUsWUFBVyxNQUFNLEdBQUc7QUFBQSxRQUMzQjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLHFCQUFxQixTQUFTLG1CQUFtQixPQUFPO0FBQzdFLFlBQUk7QUFFSixZQUFJLE9BQU87QUFDVCxnQkFBTSxTQUFTLFNBQVMsUUFBUTtBQUNoQyxjQUFJLEtBQUssUUFBUSxHQUFHLEVBQUcsWUFBVyxNQUFNLEdBQUc7QUFBQSxRQUM3QyxPQUFPO0FBQ0wsZUFBSyxVQUFVLElBQUksT0FBTztBQUMxQixlQUFLLGVBQWU7QUFBQSxRQUN0QjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBS0EsTUFBQUEsY0FBYSxVQUFVLE1BQU1BLGNBQWEsVUFBVTtBQUNwRCxNQUFBQSxjQUFhLFVBQVUsY0FBY0EsY0FBYSxVQUFVO0FBSzVELE1BQUFBLGNBQWEsV0FBVztBQUt4QixNQUFBQSxjQUFhLGVBQWVBO0FBSzVCLFVBQUksZ0JBQWdCLE9BQU8sUUFBUTtBQUNqQyxlQUFPLFVBQVVBO0FBQUEsTUFDbkI7QUFBQTtBQUFBOzs7QUMvVUEsTUFBQUMsaUJBQW1COzs7QUNBbkIscUJBQXlCO0FBR3pCLE1BQU8sd0JBQVEsYUFBQUM7OztBQ0hmLHNCQUFtQjs7O0FDRVosTUFBTSxlQUFlO0FBRXJCLE1BQU0sWUFBMkI7QUFBQSxJQUN0QztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsZUFBZTtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsTUFBTTtBQUFBLE1BQ04sWUFDRTtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsYUFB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
