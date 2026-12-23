(() => {
  // src/audio.ts
  var SFX_URLS = {
    card_place: "assets/audio/sfx_card_place.wav",
    card_pickup: "assets/audio/sfx_card_pickup.wav",
    flip: "assets/audio/sfx_flip.wav",
    multiply: "assets/audio/sfx_multiply.wav",
    cancel_pop: "assets/audio/sfx_cancel_pop.wav",
    neutralize: "assets/audio/sfx_neutralize.wav",
    glyph: "assets/audio/sfx_glyph.wav",
    sabotage_warn: "assets/audio/sfx_sabotage_warn.wav",
    sabotage_hit: "assets/audio/sfx_sabotage_hit.wav",
    unlock: "assets/audio/sfx_unlock.wav",
    ui_tap: "assets/audio/sfx_ui_tap.wav"
  };
  var SoundManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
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
      if (!this.loadingStarted && this.ctx) {
        this.loadingStarted = true;
        this.preloadSfx();
      }
      if (!this.bgmEl) {
        const audio = new Audio("assets/audio/bgm_cartography.mp3");
        audio.loop = true;
        audio.volume = 0.24;
        audio.muted = this.muted;
        this.bgmEl = audio;
      }
      this.unlocked = true;
      if (!this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      const ctx = this.ctx;
      if (!ctx) return;
      Object.keys(SFX_URLS).forEach((name) => {
        fetch(SFX_URLS[name]).then((res) => res.ok ? res.arrayBuffer() : null).then((buf) => buf ? ctx.decodeAudioData(buf) : null).then((decoded) => {
          if (decoded) this.buffers.set(name, decoded);
        }).catch(() => {
        });
      });
    }
    play(name, volume = 0.75, pitchJitter = 0.04) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      const buffer = this.buffers.get(name);
      if (!buffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      if (pitchJitter > 0) {
        src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
      }
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    }
  };

  // src/canvasFx.ts
  var TabletopCanvasFX = class {
    canvas;
    ctx;
    bgImg;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    elapsed = 0;
    particles = [];
    popups = [];
    dustMotes = [];
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImg.src = "assets/backgrounds/tabletop_parchment.png";
      for (let i = 0; i < 24; i++) {
        this.dustMotes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 2,
          speed: 6e-3 + Math.random() * 0.012,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    spawnBurst(x, y, color, count = 14, kind = "spark") {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = kind === "confetti" ? 80 + Math.random() * 160 : 45 + Math.random() * 115;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === "confetti" ? 40 : 12),
          radius: kind === "confetti" ? 4 + Math.random() * 3.5 : 2.5 + Math.random() * 3,
          alpha: 1,
          life: 0,
          maxLife: kind === "confetti" ? 1 + Math.random() * 0.5 : 0.48 + Math.random() * 0.28,
          color,
          kind,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 8
        });
      }
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 14,
        alpha: 0.75,
        life: 0,
        maxLife: 0.45,
        color,
        kind: "ring"
      });
    }
    spawnPopup(x, y, text, color = "#24585B", bgColor = "#FAF4E4", subtext) {
      this.popups.push({
        x,
        y,
        vy: -42,
        text,
        subtext,
        color,
        bgColor,
        life: 0,
        maxLife: 1.45
      });
    }
    update(dt, slots) {
      this.elapsed += dt;
      for (const s of slots) {
        if (s.fumeIntensity > 0.05 && Math.random() < dt * (4 + s.fumeIntensity * 12)) {
          const rx = s.x + (Math.random() - 0.5) * s.w * 0.85;
          const ry = s.y + (Math.random() - 0.5) * s.h * 0.7;
          this.particles.push({
            x: rx,
            y: ry,
            vx: (Math.random() - 0.5) * 26,
            vy: -14 - Math.random() * 24,
            radius: 16 + Math.random() * 22 * s.fumeIntensity,
            alpha: 0.22 + s.fumeIntensity * 0.22,
            life: 0,
            maxLife: 1.4 + Math.random() * 0.9,
            color: "#4F7A5A",
            kind: "fume"
          });
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        const progress = p.life / p.maxLife;
        if (p.kind === "ring") {
          p.radius += dt * 135;
          p.alpha = 0.75 * (1 - progress);
        } else if (p.kind === "fume") {
          p.x += p.vx * dt + Math.sin(this.elapsed * 2 + i) * 8 * dt;
          p.y += p.vy * dt;
          p.radius += dt * 12;
          p.alpha = (progress < 0.25 ? progress / 0.25 : 1 - (progress - 0.25) / 0.75) * 0.34;
        } else if (p.kind === "confetti") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 170 * dt;
          p.vx *= 0.985;
          p.rotation = (p.rotation ?? 0) + (p.vRot ?? 0) * dt;
          p.alpha = 1 - Math.pow(progress, 2);
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.94;
          p.vy *= 0.94;
          p.alpha = 1 - progress;
        }
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life += dt;
        if (pop.life >= pop.maxLife) {
          this.popups.splice(i, 1);
          continue;
        }
        pop.y += pop.vy * dt;
        pop.vy *= 0.96;
      }
    }
    render(slots) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
        const imgRatio = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewRatio = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let ox = 0;
        let oy = 0;
        if (viewRatio > imgRatio) {
          drawW = this.width;
          drawH = this.width / imgRatio;
          oy = (this.height - drawH) * 0.5;
        } else {
          drawH = this.height;
          drawW = this.height * imgRatio;
          ox = (this.width - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImg, ox, oy, drawW, drawH);
      } else {
        ctx.fillStyle = "#F5EEDB";
        ctx.fillRect(0, 0, this.width, this.height);
      }
      ctx.save();
      for (const m of this.dustMotes) {
        const mx = (m.x + this.elapsed * m.speed * 0.35) % 1 * this.width;
        const my = (m.y + Math.sin(this.elapsed * 0.6 + m.phase) * 0.015 + 1) % 1 * this.height;
        ctx.fillStyle = "rgba(155, 118, 60, 0.16)";
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (slots.length >= 2) {
        ctx.save();
        for (let i = 0; i < slots.length - 1; i++) {
          const a = slots[i];
          const b = slots[i + 1];
          const sameRow = Math.abs(a.y - b.y) < 40;
          if (!sameRow) continue;
          const startX = a.x + a.w * 0.5 + 3;
          const endX = b.x - b.w * 0.5 - 3;
          const midY = (a.y + b.y) * 0.5;
          if (endX - startX < 8) continue;
          const active = a.occupied && b.occupied;
          ctx.strokeStyle = active ? "#2A6B6E" : "rgba(92, 71, 52, 0.38)";
          ctx.lineWidth = active ? 3.2 : 2.2;
          ctx.setLineDash([6, 4]);
          ctx.lineDashOffset = active ? -this.elapsed * 22 : 0;
          ctx.beginPath();
          ctx.moveTo(startX, midY);
          ctx.lineTo(endX - 6, midY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = active ? "#2A6B6E" : "rgba(92, 71, 52, 0.45)";
          ctx.beginPath();
          ctx.moveTo(endX, midY);
          ctx.lineTo(endX - 9, midY - 6);
          ctx.lineTo(endX - 9, midY + 6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      for (const s of slots) {
        if (s.sabotageWarning > 0) {
          const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 12);
          ctx.save();
          ctx.strokeStyle = `rgba(184, 59, 46, ${0.35 + pulse * 0.45})`;
          ctx.lineWidth = 3.5;
          ctx.strokeRect(
            s.x - s.w * 0.5 - 5,
            s.y - s.h * 0.5 - 5,
            s.w + 10,
            s.h + 10
          );
          ctx.restore();
        } else if (s.shielded) {
          ctx.save();
          ctx.strokeStyle = "rgba(184, 134, 59, 0.42)";
          ctx.lineWidth = 2.5;
          ctx.strokeRect(
            s.x - s.w * 0.5 - 4,
            s.y - s.h * 0.5 - 4,
            s.w + 8,
            s.h + 8
          );
          ctx.restore();
        }
      }
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        if (p.kind === "fume") {
          const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
          grad.addColorStop(0, "rgba(72, 118, 78, 0.55)");
          grad.addColorStop(1, "rgba(72, 118, 78, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "ring") {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === "confetti") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation ?? 0);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.radius, -p.radius * 0.55, p.radius * 2, p.radius * 1.1);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      for (const pop of this.popups) {
        const progress = pop.life / pop.maxLife;
        const alpha = progress < 0.15 ? progress / 0.15 : 1 - Math.pow((progress - 0.15) / 0.85, 2);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.font = '700 15px "Space Mono", monospace';
        const metrics = ctx.measureText(pop.text);
        const padX = 12;
        const boxW = Math.max(88, metrics.width + padX * 2);
        const boxH = pop.subtext ? 42 : 28;
        const bx = pop.x - boxW * 0.5;
        const by = pop.y - boxH * 0.5;
        ctx.fillStyle = pop.bgColor;
        ctx.strokeStyle = pop.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pop.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pop.text, pop.x, pop.subtext ? pop.y - 7 : pop.y + 1);
        if (pop.subtext) {
          ctx.font = '700 11px "Spectral", serif';
          ctx.fillStyle = "#4A3A2C";
          ctx.fillText(pop.subtext, pop.x, pop.y + 10);
        }
        ctx.restore();
      }
    }
  };

  // src/chemistry.ts
  function getScaledReaction(def, placed) {
    const baseR = placed.flipped ? def.products : def.reactants;
    const baseP = placed.flipped ? def.reactants : def.products;
    const sign = placed.flipped ? -1 : 1;
    return {
      reactants: baseR.map((t) => ({ id: t.id, coeff: t.coeff * placed.multiplier })),
      products: baseP.map((t) => ({ id: t.id, coeff: t.coeff * placed.multiplier })),
      deltaH: def.deltaH * sign * placed.multiplier
    };
  }
  function mapsEqual(a, b) {
    if (a.size !== b.size) return false;
    for (const [k, v] of a.entries()) {
      if (b.get(k) !== v) return false;
    }
    return true;
  }
  function computeNetTally(level, placedCards) {
    const left = /* @__PURE__ */ new Map();
    const right = /* @__PURE__ */ new Map();
    const order = [];
    const track = (id) => {
      if (!order.includes(id)) order.push(id);
    };
    let netDeltaH = 0;
    for (const placed of placedCards) {
      if (placed.sabotaged) continue;
      const def = level.cards.find((c) => c.id === placed.cardId);
      if (!def) continue;
      const scaled = getScaledReaction(def, placed);
      netDeltaH += scaled.deltaH;
      for (const r of scaled.reactants) {
        track(r.id);
        left.set(r.id, (left.get(r.id) ?? 0) + r.coeff);
      }
      for (const p of scaled.products) {
        track(p.id);
        right.set(p.id, (right.get(p.id) ?? 0) + p.coeff);
      }
    }
    const netReactants = [];
    const netProducts = [];
    const cancelled = [];
    let totalCancelledMoles = 0;
    for (const id of order) {
      const l = left.get(id) ?? 0;
      const r = right.get(id) ?? 0;
      const cancelAmt = Math.min(l, r);
      if (cancelAmt > 0) {
        cancelled.push({ id, amount: cancelAmt });
        totalCancelledMoles += cancelAmt;
      }
      if (l > r) {
        netReactants.push({ id, coeff: l - r });
      } else if (r > l) {
        netProducts.push({ id, coeff: r - l });
      }
    }
    const targetLeft = /* @__PURE__ */ new Map();
    for (const t of level.targetReactants) targetLeft.set(t.id, t.coeff);
    const targetRight = /* @__PURE__ */ new Map();
    for (const t of level.targetProducts) targetRight.set(t.id, t.coeff);
    const actualLeft = /* @__PURE__ */ new Map();
    for (const t of netReactants) actualLeft.set(t.id, t.coeff);
    const actualRight = /* @__PURE__ */ new Map();
    for (const t of netProducts) actualRight.set(t.id, t.coeff);
    const hasUnsabotaged = placedCards.some((p) => !p.sabotaged);
    const matchesTarget = hasUnsabotaged && mapsEqual(actualLeft, targetLeft) && mapsEqual(actualRight, targetRight) && netDeltaH === level.targetDeltaH;
    return {
      reactants: netReactants,
      products: netProducts,
      cancelled,
      totalCancelledMoles,
      netDeltaH,
      matchesTarget
    };
  }

  // src/levels.ts
  function formatFormulaHTML(id) {
    const match = id.match(/^(.+?)(\([a-z]+\))$/);
    const formulaPart = match ? match[1] : id;
    const statePart = match ? match[2] : "";
    const formattedFormula = formulaPart.replace(
      /([A-Za-z\)])(\d+)/g,
      "$1<sub>$2</sub>"
    );
    const formattedState = statePart ? `<span class="phase-tag">${statePart}</span>` : "";
    return `${formattedFormula}${formattedState}`;
  }
  function formatTermHTML(term) {
    const coeffHtml = term.coeff > 1 ? `<span class="coeff">${term.coeff}</span>` : "";
    return `<span class="chem-term">${coeffHtml}${formatFormulaHTML(term.id)}</span>`;
  }
  function formatSideHTML(terms) {
    if (terms.length === 0) {
      return '<span class="chem-empty">\u2014</span>';
    }
    return terms.map((t) => formatTermHTML(t)).join(' <span class="chem-plus">+</span> ');
  }
  function formatDeltaH(value) {
    if (value > 0) return `+${value} kJ`;
    if (value < 0) return `\u2212${Math.abs(value)} kJ`;
    return `0 kJ`;
  }
  var LEVELS = [
    {
      id: 1,
      name: "Carbon Ridge Trail",
      subtitle: "Survey I \u2022 Reversing & Scaling",
      elevationLabel: "\u0394H Trail: \u2212221 kJ",
      targetReactants: [
        { id: "C(s)", coeff: 2 },
        { id: "O2(g)", coeff: 1 }
      ],
      targetProducts: [{ id: "CO(g)", coeff: 2 }],
      targetDeltaH: -221,
      slotCount: 2,
      cards: [
        {
          id: "l1_c1",
          code: "DETOUR A",
          title: "Complete Carbon Combustion",
          reactants: [
            { id: "C(s)", coeff: 1 },
            { id: "O2(g)", coeff: 1 }
          ],
          products: [{ id: "CO2(g)", coeff: 1 }],
          deltaH: -394
        },
        {
          id: "l1_c2",
          code: "DETOUR B",
          title: "Carbon Monoxide Oxidation",
          reactants: [
            { id: "CO(g)", coeff: 2 },
            { id: "O2(g)", coeff: 1 }
          ],
          products: [{ id: "CO2(g)", coeff: 2 }],
          deltaH: -567
        }
      ],
      neutralizers: 0,
      glyphs: 0,
      rivalEnabled: false,
      rivalIntervalSec: 0,
      hint: "Place both detours, scale Detour A to \xD72, and Flip Detour B so 2 CO\u2082(g) cancels out."
    },
    {
      id: 2,
      name: "Sulfur Spire Ascent",
      subtitle: "Survey II \u2022 Volatile Fumes",
      elevationLabel: "\u0394H Trail: \u2212792 kJ",
      targetReactants: [
        { id: "S(s)", coeff: 2 },
        { id: "O2(g)", coeff: 3 }
      ],
      targetProducts: [{ id: "SO3(g)", coeff: 2 }],
      targetDeltaH: -792,
      slotCount: 2,
      cards: [
        {
          id: "l2_c1",
          code: "DETOUR A",
          title: "Sulfur Dioxide Roasting",
          reactants: [
            { id: "S(s)", coeff: 1 },
            { id: "O2(g)", coeff: 1 }
          ],
          products: [{ id: "SO2(g)", coeff: 1 }],
          deltaH: -297,
          volatile: true
        },
        {
          id: "l2_c2",
          code: "DETOUR B",
          title: "Sulfur Trioxide Thermal Split",
          reactants: [{ id: "SO3(g)", coeff: 2 }],
          products: [
            { id: "SO2(g)", coeff: 2 },
            { id: "O2(g)", coeff: 1 }
          ],
          deltaH: 198
        }
      ],
      neutralizers: 2,
      glyphs: 0,
      rivalEnabled: false,
      rivalIntervalSec: 0,
      hint: "Drop a Neutralizer on the Volatile sulfur step to absorb fumes, scale Detour A to \xD72, and Flip Detour B."
    },
    {
      id: 3,
      name: "Ethene Ridge Crossing",
      subtitle: "Survey III \u2022 Rival Cartel Sabotage",
      elevationLabel: "\u0394H Trail: +52 kJ",
      targetReactants: [
        { id: "C(s)", coeff: 2 },
        { id: "H2(g)", coeff: 2 }
      ],
      targetProducts: [{ id: "C2H4(g)", coeff: 1 }],
      targetDeltaH: 52,
      slotCount: 3,
      cards: [
        {
          id: "l3_c1",
          code: "DETOUR A",
          title: "Graphite Oxidation",
          reactants: [
            { id: "C(s)", coeff: 1 },
            { id: "O2(g)", coeff: 1 }
          ],
          products: [{ id: "CO2(g)", coeff: 1 }],
          deltaH: -394
        },
        {
          id: "l3_c2",
          code: "DETOUR B",
          title: "Hydrogen Condensation",
          reactants: [
            { id: "H2(g)", coeff: 2 },
            { id: "O2(g)", coeff: 1 }
          ],
          products: [{ id: "H2O(l)", coeff: 2 }],
          deltaH: -572
        },
        {
          id: "l3_c3",
          code: "DETOUR C",
          title: "Ethene Combustion",
          reactants: [
            { id: "C2H4(g)", coeff: 1 },
            { id: "O2(g)", coeff: 3 }
          ],
          products: [
            { id: "CO2(g)", coeff: 2 },
            { id: "H2O(l)", coeff: 2 }
          ],
          deltaH: -1412
        }
      ],
      neutralizers: 1,
      glyphs: 2,
      rivalEnabled: true,
      rivalIntervalSec: 12,
      hint: "Use Protective Glyphs to shield key steps from the Rival Cartel. Scale Detour A \xD72, keep B \xD71, and Flip C."
    },
    {
      id: 4,
      name: "Ostwald Valley Circuit",
      subtitle: "Survey IV \u2022 Fumes & Rival Agents",
      elevationLabel: "\u0394H Trail: \u2212906 kJ",
      targetReactants: [
        { id: "NH3(g)", coeff: 4 },
        { id: "O2(g)", coeff: 5 }
      ],
      targetProducts: [
        { id: "NO(g)", coeff: 4 },
        { id: "H2O(g)", coeff: 6 }
      ],
      targetDeltaH: -906,
      slotCount: 3,
      cards: [
        {
          id: "l4_c1",
          code: "DETOUR A",
          title: "Ammonia Synthesis",
          reactants: [
            { id: "N2(g)", coeff: 1 },
            { id: "H2(g)", coeff: 3 }
          ],
          products: [{ id: "NH3(g)", coeff: 2 }],
          deltaH: -92,
          volatile: true
        },
        {
          id: "l4_c2",
          code: "DETOUR B",
          title: "Nitric Oxide Arc",
          reactants: [
            { id: "N2(g)", coeff: 1 },
            { id: "O2(g)", coeff: 1 }
          ],
          products: [{ id: "NO(g)", coeff: 2 }],
          deltaH: 181
        },
        {
          id: "l4_c3",
          code: "DETOUR C",
          title: "Steam Formation",
          reactants: [
            { id: "H2(g)", coeff: 2 },
            { id: "O2(g)", coeff: 1 }
          ],
          products: [{ id: "H2O(g)", coeff: 2 }],
          deltaH: -484
        }
      ],
      neutralizers: 2,
      glyphs: 2,
      rivalEnabled: true,
      rivalIntervalSec: 10,
      hint: "Flip Detour A at \xD72, scale Detour B to \xD72, and scale Detour C to \xD73 so N\u2082(g) and H\u2082(g) cancel cleanly."
    },
    {
      id: 5,
      name: "Propane Summit Traverse",
      subtitle: "Survey V \u2022 4-Step Master Route",
      elevationLabel: "\u0394H Trail: \u2212104 kJ",
      targetReactants: [
        { id: "C(s)", coeff: 3 },
        { id: "H2(g)", coeff: 4 }
      ],
      targetProducts: [{ id: "C3H8(g)", coeff: 1 }],
      targetDeltaH: -104,
      slotCount: 4,
      cards: [
        {
          id: "l5_c1",
          code: "DETOUR A",
          title: "Carbon Oxidation",
          reactants: [
            { id: "C(s)", coeff: 1 },
            { id: "O2(g)", coeff: 1 }
          ],
          products: [{ id: "CO2(g)", coeff: 1 }],
          deltaH: -394
        },
        {
          id: "l5_c2",
          code: "DETOUR B",
          title: "Vapor Synthesis",
          reactants: [
            { id: "H2(g)", coeff: 2 },
            { id: "O2(g)", coeff: 1 }
          ],
          products: [{ id: "H2O(g)", coeff: 2 }],
          deltaH: -484,
          volatile: true
        },
        {
          id: "l5_c3",
          code: "DETOUR C",
          title: "Water Vaporization",
          reactants: [{ id: "H2O(l)", coeff: 2 }],
          products: [{ id: "H2O(g)", coeff: 2 }],
          deltaH: 88
        },
        {
          id: "l5_c4",
          code: "DETOUR D",
          title: "Propane Combustion",
          reactants: [
            { id: "C3H8(g)", coeff: 1 },
            { id: "O2(g)", coeff: 5 }
          ],
          products: [
            { id: "CO2(g)", coeff: 3 },
            { id: "H2O(l)", coeff: 4 }
          ],
          deltaH: -2222,
          volatile: true
        }
      ],
      neutralizers: 2,
      glyphs: 3,
      rivalEnabled: true,
      rivalIntervalSec: 9.5,
      hint: "Scale A \xD73, B \xD72, Flip C \xD72 (condensing steam to liquid), and Flip D \xD71 to cancel O\u2082, CO\u2082, H\u2082O(g), and H\u2082O(l)."
    }
  ];

  // src/platform.ts
  var STORAGE_KEY = "enthalpy_pathway_planner_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    completedLevels: [],
    bestScores: {},
    muted: false
  };
  function parseSave(raw) {
    if (!raw) return { ...DEFAULT_SAVE, completedLevels: [], bestScores: {} };
    try {
      const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (typeof obj !== "object" || obj === null) {
        return { ...DEFAULT_SAVE, completedLevels: [], bestScores: {} };
      }
      const rec = obj;
      return {
        completedLevels: Array.isArray(rec.completedLevels) ? rec.completedLevels.filter((n) => typeof n === "number") : [],
        bestScores: typeof rec.bestScores === "object" && rec.bestScores !== null ? rec.bestScores : {},
        muted: typeof rec.muted === "boolean" ? rec.muted : false
      };
    } catch {
      return { ...DEFAULT_SAVE, completedLevels: [], bestScores: {} };
    }
  }
  async function loadSaveData() {
    if (window.pillowfort?.storage?.get) {
      try {
        const result = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(void 0), 500))
        ]);
        if (result !== void 0) return parseSave(result);
      } catch {
      }
    }
    try {
      const local = window.localStorage?.getItem(STORAGE_KEY);
      if (local) return parseSave(local);
    } catch {
    }
    const mem = memoryFallback.get(STORAGE_KEY);
    return parseSave(mem);
  }
  function persistSaveData(data) {
    const serialized = JSON.stringify(data);
    memoryFallback.set(STORAGE_KEY, serialized);
    if (window.pillowfort?.storage?.set) {
      try {
        void window.pillowfort.storage.set(STORAGE_KEY, data);
        return;
      } catch {
      }
    }
    try {
      window.localStorage?.setItem(STORAGE_KEY, serialized);
    } catch {
    }
  }

  // src/game.ts
  var EnthalpyGame = class {
    fx;
    sound;
    saveData = { completedLevels: [], bestScores: {}, muted: false };
    screen = "title";
    paused = false;
    rafId = 0;
    lastTime = 0;
    levelIndex = 0;
    score = 0;
    multiplier = 3;
    levelElapsedSec = 0;
    movesCount = 0;
    placed = [];
    neutralizersLeft = 0;
    glyphsLeft = 0;
    rivalCooldownSec = 0;
    sabotageTarget = null;
    lastCancelledMoles = 0;
    lastTally;
    selected = null;
    dragging = null;
    showHint = false;
    showHelp = false;
    showLevelModal = false;
    // DOM references
    titleOverlay;
    hudRoot;
    levelBadgeEl;
    scoreValEl;
    multValEl;
    muteBtnEl;
    targetEqEl;
    targetDeltaEl;
    targetStatusEl;
    targetCardEl;
    boardGridEl;
    netEqEl;
    netDeltaEl;
    cancelledListEl;
    trayCardsEl;
    hintBarEl;
    completeModalEl;
    helpModalEl;
    levelModalEl;
    boundResize;
    boundKeyDown;
    boundPointerMove;
    boundPointerUp;
    constructor() {
      const canvas = document.getElementById("board-canvas");
      this.fx = new TabletopCanvasFX(canvas);
      this.sound = new SoundManager(false);
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudRoot = document.getElementById("game-ui");
      this.levelBadgeEl = document.getElementById("hud-level-name");
      this.scoreValEl = document.getElementById("hud-score");
      this.multValEl = document.getElementById("hud-mult");
      this.muteBtnEl = document.getElementById("btn-mute");
      this.targetEqEl = document.getElementById("target-eq");
      this.targetDeltaEl = document.getElementById("target-delta");
      this.targetStatusEl = document.getElementById("target-status");
      this.targetCardEl = document.getElementById("target-banner");
      this.boardGridEl = document.getElementById("pathway-board");
      this.netEqEl = document.getElementById("net-eq");
      this.netDeltaEl = document.getElementById("net-delta");
      this.cancelledListEl = document.getElementById("cancelled-pills");
      this.trayCardsEl = document.getElementById("card-tray");
      this.hintBarEl = document.getElementById("hint-banner");
      this.completeModalEl = document.getElementById("complete-modal");
      this.helpModalEl = document.getElementById("help-modal");
      this.levelModalEl = document.getElementById("level-modal");
      this.lastTally = computeNetTally(LEVELS[0], []);
      this.boundResize = () => this.fx.resize();
      this.boundKeyDown = (e) => this.handleKeyDown(e);
      this.boundPointerMove = (e) => this.handlePointerMove(e);
      this.boundPointerUp = (e) => this.handlePointerUp(e);
      this.bindStaticEvents();
      this.loadLevel(0, false);
      this.renderAll();
      loadSaveData().then((saved) => {
        this.saveData = saved;
        this.sound.setMuted(saved.muted);
        this.updateMuteButton();
        this.renderLevelModal();
      });
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }
    get level() {
      return LEVELS[this.levelIndex];
    }
    bindStaticEvents() {
      window.addEventListener("resize", this.boundResize);
      window.addEventListener("keydown", this.boundKeyDown);
      window.addEventListener("pointermove", this.boundPointerMove);
      window.addEventListener("pointerup", this.boundPointerUp);
      window.addEventListener("pointercancel", this.boundPointerUp);
      const unlockOnce = () => {
        this.sound.unlock();
      };
      window.addEventListener("pointerdown", unlockOnce, { once: true });
      window.addEventListener("keydown", unlockOnce, { once: true });
      document.getElementById("btn-start")?.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.play("ui_tap");
        this.startGame(0);
      });
      document.getElementById("btn-title-levels")?.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.play("ui_tap");
        this.openLevelModal();
      });
      document.getElementById("btn-title-guide")?.addEventListener("click", () => {
        this.sound.unlock();
        this.sound.play("ui_tap");
        this.toggleHelp(true);
      });
      document.getElementById("btn-levels")?.addEventListener("click", () => {
        this.sound.play("ui_tap");
        this.openLevelModal();
      });
      document.getElementById("btn-hint")?.addEventListener("click", () => {
        this.sound.play("ui_tap");
        this.showHint = !this.showHint;
        this.renderHintBar();
      });
      document.getElementById("btn-reset")?.addEventListener("click", () => {
        this.sound.play("ui_tap");
        this.loadLevel(this.levelIndex, true);
      });
      document.getElementById("btn-help")?.addEventListener("click", () => {
        this.sound.play("ui_tap");
        this.toggleHelp(true);
      });
      document.getElementById("btn-close-help")?.addEventListener("click", () => {
        this.sound.play("ui_tap");
        this.toggleHelp(false);
      });
      document.getElementById("btn-close-levels")?.addEventListener("click", () => {
        this.sound.play("ui_tap");
        this.closeLevelModal();
      });
      this.muteBtnEl.addEventListener("click", () => {
        this.sound.unlock();
        const muted = this.sound.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteButton();
        if (!muted) this.sound.play("ui_tap");
      });
      document.getElementById("btn-next-level")?.addEventListener("click", () => {
        this.sound.play("ui_tap");
        if (this.levelIndex + 1 < LEVELS.length) {
          this.loadLevel(this.levelIndex + 1, true);
          this.screen = "playing";
        } else {
          this.loadLevel(0, true);
          this.screen = "playing";
        }
        this.renderAll();
      });
      document.getElementById("btn-replay-level")?.addEventListener("click", () => {
        this.sound.play("ui_tap");
        this.loadLevel(this.levelIndex, true);
        this.screen = "playing";
        this.renderAll();
      });
    }
    handleKeyDown(e) {
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.sound.unlock();
        this.startGame(this.levelIndex);
        return;
      }
      if (this.screen === "level_complete" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        const next = this.levelIndex + 1 < LEVELS.length ? this.levelIndex + 1 : 0;
        this.loadLevel(next, true);
        this.screen = "playing";
        this.renderAll();
        return;
      }
      if (e.key === "Escape") {
        this.selected = null;
        this.toggleHelp(false);
        this.closeLevelModal();
        this.renderTray();
      } else if (e.key.toLowerCase() === "r" && this.screen === "playing") {
        this.loadLevel(this.levelIndex, true);
      } else if (e.key.toLowerCase() === "h" && this.screen === "playing") {
        this.showHint = !this.showHint;
        this.renderHintBar();
      } else if (e.key.toLowerCase() === "m") {
        const muted = this.sound.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteButton();
      }
    }
    startGame(levelIdx = 0) {
      this.screen = "playing";
      this.showHelp = false;
      this.showLevelModal = false;
      this.loadLevel(levelIdx, true);
      this.renderAll();
    }
    loadLevel(idx, render = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
      const lvl = this.level;
      this.placed = [];
      this.neutralizersLeft = lvl.neutralizers;
      this.glyphsLeft = lvl.glyphs;
      this.multiplier = 3;
      this.levelElapsedSec = 0;
      this.movesCount = 0;
      this.lastCancelledMoles = 0;
      this.selected = null;
      this.showHint = false;
      this.sabotageTarget = null;
      this.rivalCooldownSec = lvl.rivalEnabled ? Math.max(7, lvl.rivalIntervalSec * 0.75) : 0;
      this.lastTally = computeNetTally(lvl, this.placed);
      if (render) {
        this.renderAll();
      }
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
      this.lastTime = performance.now();
    }
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.step(dt);
      }
    }
    loop = (now) => {
      const rawDt = (now - this.lastTime) / 1e3;
      this.lastTime = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));
      if (!this.paused) {
        this.step(dt);
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    step(dt) {
      if (this.screen === "playing" && !this.showHelp && !this.showLevelModal) {
        this.levelElapsedSec += dt;
        this.updateVolatiles(dt);
        this.updateRivalSabotage(dt);
      }
      const slotVisuals = this.collectSlotVisuals();
      this.fx.update(dt, slotVisuals);
      this.fx.render(slotVisuals);
    }
    updateVolatiles(dt) {
      let fumingCount = 0;
      let uiNeedsStabilityUpdate = false;
      for (const p of this.placed) {
        const def = this.level.cards.find((c) => c.id === p.cardId);
        if (!def?.volatile || p.neutralized) continue;
        const prev = p.stability;
        p.stability = Math.max(0, p.stability - dt * 4.2);
        if (Math.floor(prev) !== Math.floor(p.stability)) {
          uiNeedsStabilityUpdate = true;
        }
        if (p.stability < 68) {
          fumingCount++;
        }
      }
      if (fumingCount > 0) {
        const prevMult = Math.round(this.multiplier * 10);
        this.multiplier = Math.max(1, this.multiplier - dt * 0.08 * fumingCount);
        if (Math.round(this.multiplier * 10) !== prevMult) {
          this.renderHudNumbers();
        }
      }
      if (uiNeedsStabilityUpdate) {
        this.updateSlotStabilityBars();
      }
    }
    updateRivalSabotage(dt) {
      if (!this.level.rivalEnabled) return;
      if (this.sabotageTarget) {
        const targetPlaced = this.placed.find(
          (p) => p.slotIndex === this.sabotageTarget.slotIndex
        );
        if (!targetPlaced || targetPlaced.sabotaged) {
          this.sabotageTarget = null;
          this.rivalCooldownSec = this.level.rivalIntervalSec;
          this.renderBoard();
          return;
        }
        if (targetPlaced.shielded) {
          const pos = this.getSlotCenter(targetPlaced.slotIndex);
          this.sound.play("glyph");
          this.fx.spawnBurst(pos.x, pos.y, "#C59339", 18);
          this.fx.spawnPopup(pos.x, pos.y - 24, "SABOTAGE DEFLECTED!", "#9A6B1E", "#FFF8E7", "+150 pts");
          this.score += 150;
          this.sabotageTarget = null;
          this.rivalCooldownSec = this.level.rivalIntervalSec;
          this.renderHudNumbers();
          this.renderBoard();
          return;
        }
        const prevSec = Math.ceil(this.sabotageTarget.remainingSec);
        this.sabotageTarget.remainingSec -= dt;
        const nextSec = Math.ceil(this.sabotageTarget.remainingSec);
        if (this.sabotageTarget.remainingSec <= 0) {
          targetPlaced.sabotaged = true;
          targetPlaced.flipped = !targetPlaced.flipped;
          this.multiplier = Math.max(1, this.multiplier - 0.3);
          const pos = this.getSlotCenter(targetPlaced.slotIndex);
          this.sound.play("sabotage_hit");
          this.fx.spawnBurst(pos.x, pos.y, "#B83B2E", 16);
          this.fx.spawnPopup(pos.x, pos.y - 24, "RIVAL SABOTAGE!", "#9E2A20", "#FCECE9", "Tap seal to break");
          this.sabotageTarget = null;
          this.rivalCooldownSec = this.level.rivalIntervalSec + 2;
          this.recalculateTally(false);
          this.renderAll();
        } else if (prevSec !== nextSec) {
          this.updateSabotageCountdownBadges();
        }
        return;
      }
      const candidates = this.placed.filter((p) => !p.sabotaged && !p.shielded);
      if (candidates.length === 0) return;
      this.rivalCooldownSec -= dt;
      if (this.rivalCooldownSec <= 0) {
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        this.sabotageTarget = {
          slotIndex: chosen.slotIndex,
          remainingSec: 7,
          totalSec: 7
        };
        this.sound.play("sabotage_warn");
        const pos = this.getSlotCenter(chosen.slotIndex);
        this.fx.spawnPopup(pos.x, pos.y - 30, "RIVAL TARGETING!", "#9E2A20", "#FCECE9", "Drop Protective Glyph");
        this.renderBoard();
      }
    }
    getSlotCenter(slotIndex) {
      const el = this.boardGridEl.querySelector(
        `[data-slot-index="${slotIndex}"]`
      );
      if (!el) return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 };
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
    }
    collectSlotVisuals() {
      const els = this.boardGridEl.querySelectorAll("[data-slot-index]");
      const list = [];
      els.forEach((el) => {
        const idx = Number(el.dataset.slotIndex);
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        const p = this.placed.find((item) => item.slotIndex === idx);
        const def = p ? this.level.cards.find((c) => c.id === p.cardId) : void 0;
        let fumeIntensity = 0;
        if (p && def?.volatile && !p.neutralized && p.stability < 70) {
          fumeIntensity = Math.min(1, (70 - p.stability) / 55);
        }
        const sabotageWarning = this.sabotageTarget && this.sabotageTarget.slotIndex === idx ? 1 - this.sabotageTarget.remainingSec / this.sabotageTarget.totalSec : 0;
        list.push({
          slotIndex: idx,
          x: r.left + r.width * 0.5,
          y: r.top + r.height * 0.5,
          w: r.width,
          h: r.height,
          occupied: Boolean(p),
          fumeIntensity,
          shielded: Boolean(p?.shielded),
          sabotageWarning,
          sabotaged: Boolean(p?.sabotaged)
        });
      });
      return list;
    }
    // --- Card Actions ---
    placeReactionCard(cardId, slotIndex) {
      if (this.screen !== "playing") return;
      if (this.placed.some((p) => p.cardId === cardId)) return;
      if (this.placed.some((p) => p.slotIndex === slotIndex)) return;
      this.placed.push({
        slotIndex,
        cardId,
        flipped: false,
        multiplier: 1,
        stability: 100,
        neutralized: false,
        shielded: false,
        sabotaged: false
      });
      this.movesCount++;
      this.selected = null;
      this.sound.play("card_place");
      navigator.vibrate?.(12);
      const pos = this.getSlotCenter(slotIndex);
      this.fx.spawnBurst(pos.x, pos.y, "#B8863B", 10);
      this.recalculateTally(true, pos.x, pos.y);
      this.renderAll();
    }
    removePlacedCard(slotIndex) {
      if (this.screen !== "playing") return;
      const idx = this.placed.findIndex((p) => p.slotIndex === slotIndex);
      if (idx === -1) return;
      if (this.placed[idx].sabotaged) return;
      this.placed.splice(idx, 1);
      if (this.sabotageTarget?.slotIndex === slotIndex) {
        this.sabotageTarget = null;
      }
      this.sound.play("card_pickup");
      this.recalculateTally(false);
      this.renderAll();
    }
    toggleFlip(slotIndex) {
      if (this.screen !== "playing") return;
      const p = this.placed.find((item) => item.slotIndex === slotIndex);
      if (!p || p.sabotaged) return;
      p.flipped = !p.flipped;
      this.movesCount++;
      this.sound.play("flip");
      navigator.vibrate?.(10);
      const pos = this.getSlotCenter(slotIndex);
      const def = this.level.cards.find((c) => c.id === p.cardId);
      if (def) {
        const scaled = getScaledReaction(def, p);
        this.fx.spawnPopup(
          pos.x,
          pos.y - 24,
          `\u0394H = ${formatDeltaH(scaled.deltaH)}`,
          "#2A6B6E",
          "#FAF4E4",
          p.flipped ? "Reversed \u21C4" : "Forward \u2192"
        );
      }
      this.recalculateTally(true, pos.x, pos.y);
      this.renderAll();
    }
    cycleMultiplier(slotIndex) {
      if (this.screen !== "playing") return;
      const p = this.placed.find((item) => item.slotIndex === slotIndex);
      if (!p || p.sabotaged) return;
      p.multiplier = p.multiplier === 1 ? 2 : p.multiplier === 2 ? 3 : 1;
      this.movesCount++;
      this.sound.play("multiply");
      navigator.vibrate?.(10);
      const pos = this.getSlotCenter(slotIndex);
      const def = this.level.cards.find((c) => c.id === p.cardId);
      if (def) {
        const scaled = getScaledReaction(def, p);
        this.fx.spawnPopup(
          pos.x,
          pos.y - 24,
          `\xD7${p.multiplier} \u2022 ${formatDeltaH(scaled.deltaH)}`,
          "#8E5B1E",
          "#FAF4E4"
        );
      }
      this.recalculateTally(true, pos.x, pos.y);
      this.renderAll();
    }
    applyUtility(utility, slotIndex) {
      if (this.screen !== "playing") return;
      const p = this.placed.find((item) => item.slotIndex === slotIndex);
      if (!p) return;
      const pos = this.getSlotCenter(slotIndex);
      if (utility === "neutralizer") {
        const def = this.level.cards.find((c) => c.id === p.cardId);
        if (this.neutralizersLeft <= 0 || !def?.volatile || p.neutralized) return;
        this.neutralizersLeft--;
        p.neutralized = true;
        p.stability = 100;
        this.multiplier = Math.min(3, this.multiplier + 0.5);
        this.score += 120;
        this.selected = null;
        this.sound.play("neutralize");
        navigator.vibrate?.(15);
        this.fx.spawnBurst(pos.x, pos.y, "#2A9D8F", 18);
        this.fx.spawnPopup(pos.x, pos.y - 26, "FUMES ABSORBED!", "#1F7A6E", "#EAF8F5", "+0.5\xD7 Multiplier");
        this.renderAll();
        return;
      }
      if (utility === "glyph") {
        if (this.glyphsLeft <= 0) return;
        if (p.shielded && !p.sabotaged) return;
        this.glyphsLeft--;
        p.shielded = true;
        if (p.sabotaged) {
          p.sabotaged = false;
        }
        if (this.sabotageTarget?.slotIndex === slotIndex) {
          this.sabotageTarget = null;
          this.rivalCooldownSec = this.level.rivalIntervalSec;
          this.score += 150;
        } else {
          this.score += 80;
        }
        this.selected = null;
        this.sound.play("glyph");
        navigator.vibrate?.(15);
        this.fx.spawnBurst(pos.x, pos.y, "#C59339", 18);
        this.fx.spawnPopup(pos.x, pos.y - 26, "GLYPH WARDED!", "#8A5E14", "#FFF8E7", "Protected from Rival");
        this.recalculateTally(true, pos.x, pos.y);
        this.renderAll();
      }
    }
    breakSabotageSeal(slotIndex) {
      const p = this.placed.find((item) => item.slotIndex === slotIndex);
      if (!p || !p.sabotaged) return;
      p.sabotaged = false;
      this.sound.play("card_place");
      const pos = this.getSlotCenter(slotIndex);
      this.fx.spawnBurst(pos.x, pos.y, "#B8863B", 12);
      this.fx.spawnPopup(pos.x, pos.y - 20, "SEAL BROKEN", "#3A2E25", "#FAF4E4");
      this.recalculateTally(true, pos.x, pos.y);
      this.renderAll();
    }
    recalculateTally(triggerJuice, fxX, fxY) {
      const tally = computeNetTally(this.level, this.placed);
      const prevCancelled = this.lastCancelledMoles;
      this.lastTally = tally;
      this.lastCancelledMoles = tally.totalCancelledMoles;
      if (triggerJuice && tally.totalCancelledMoles > prevCancelled) {
        this.sound.play("cancel_pop", 0.85);
        const cx = fxX ?? window.innerWidth * 0.5;
        const cy = fxY ?? window.innerHeight * 0.5;
        this.fx.spawnBurst(cx, cy, "#2A6B6E", 16);
        const latest = tally.cancelled[tally.cancelled.length - 1];
        const cancelLabel = latest ? `CANCELLED ${latest.amount} ${latest.id.replace(/\(.\)/g, "")}!` : "INTERMEDIATE CANCELLED!";
        this.fx.spawnPopup(
          cx,
          cy - 44,
          `\u03A3 \u0394H = ${formatDeltaH(tally.netDeltaH)}`,
          "#1D5B5E",
          "#EBF7F6",
          cancelLabel
        );
        this.score += (tally.totalCancelledMoles - prevCancelled) * 40;
      }
      if (tally.matchesTarget && this.screen === "playing") {
        this.completeLevel();
      }
    }
    completeLevel() {
      this.screen = "level_complete";
      this.sabotageTarget = null;
      const basePoints = 500 + this.levelIndex * 150;
      const multBonus = Math.round(basePoints * this.multiplier);
      const speedBonus = Math.max(0, Math.round(250 - this.levelElapsedSec * 3));
      const levelEarned = multBonus + speedBonus;
      this.score += levelEarned;
      if (!this.saveData.completedLevels.includes(this.level.id)) {
        this.saveData.completedLevels.push(this.level.id);
      }
      const prevBest = this.saveData.bestScores[this.level.id] ?? 0;
      if (levelEarned > prevBest) {
        this.saveData.bestScores[this.level.id] = levelEarned;
      }
      persistSaveData(this.saveData);
      this.sound.play("unlock", 0.9, 0);
      navigator.vibrate?.([20, 40, 30]);
      const cx = window.innerWidth * 0.5;
      const cy = window.innerHeight * 0.34;
      this.fx.spawnBurst(cx - 100, cy, "#C59339", 18, "confetti");
      this.fx.spawnBurst(cx + 100, cy, "#2A6B6E", 18, "confetti");
      this.fx.spawnPopup(
        cx,
        cy - 10,
        `ROUTE UNLOCKED: ${formatDeltaH(this.level.targetDeltaH)}`,
        "#1F5E5B",
        "#FFFBF0"
      );
      this.renderCompleteModal(levelEarned, speedBonus);
      this.renderAll();
    }
    // --- Drag & Drop Pointer Handling ---
    startCardPointerDown(e, selection, labelHtml) {
      if (this.screen !== "playing") return;
      this.sound.unlock();
      e.preventDefault();
      this.dragging = {
        selection,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        ghostEl: null
      };
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost";
      ghost.innerHTML = labelHtml;
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
      ghost.style.display = "none";
      document.body.appendChild(ghost);
      this.dragging.ghostEl = ghost;
    }
    handlePointerMove(e) {
      if (!this.dragging || e.pointerId !== this.dragging.pointerId) return;
      const dx = e.clientX - this.dragging.startX;
      const dy = e.clientY - this.dragging.startY;
      if (!this.dragging.moved && Math.hypot(dx, dy) > 8) {
        this.dragging.moved = true;
        this.selected = this.dragging.selection;
        this.sound.play("card_pickup", 0.55);
        if (this.dragging.ghostEl) {
          this.dragging.ghostEl.style.display = "flex";
        }
        this.highlightDropTargets(true);
      }
      if (this.dragging.moved && this.dragging.ghostEl) {
        this.dragging.ghostEl.style.left = `${e.clientX}px`;
        this.dragging.ghostEl.style.top = `${e.clientY}px`;
      }
    }
    handlePointerUp(e) {
      if (!this.dragging || e.pointerId !== this.dragging.pointerId) return;
      const drag = this.dragging;
      this.dragging = null;
      if (drag.ghostEl) {
        drag.ghostEl.remove();
      }
      this.highlightDropTargets(false);
      if (!drag.moved) {
        const isSame = this.selected && this.selected.kind === drag.selection.kind && (this.selected.kind === "reaction" && drag.selection.kind === "reaction" && this.selected.cardId === drag.selection.cardId || this.selected.kind === "utility" && drag.selection.kind === "utility" && this.selected.utility === drag.selection.utility);
        this.selected = isSame ? null : drag.selection;
        this.sound.play("ui_tap", 0.6);
        this.renderBoard();
        this.renderTray();
        return;
      }
      const targetEl = document.elementFromPoint(e.clientX, e.clientY);
      const slotEl = targetEl?.closest("[data-slot-index]");
      if (slotEl) {
        const slotIndex = Number(slotEl.dataset.slotIndex);
        if (drag.selection.kind === "reaction") {
          this.placeReactionCard(drag.selection.cardId, slotIndex);
        } else {
          this.applyUtility(drag.selection.utility, slotIndex);
        }
      } else {
        this.selected = null;
        this.renderBoard();
        this.renderTray();
      }
    }
    highlightDropTargets(active) {
      const slots = this.boardGridEl.querySelectorAll("[data-slot-index]");
      slots.forEach((el) => {
        const idx = Number(el.dataset.slotIndex);
        const p = this.placed.find((item) => item.slotIndex === idx);
        let valid = false;
        if (active && this.selected) {
          if (this.selected.kind === "reaction") {
            valid = !p;
          } else if (this.selected.utility === "neutralizer") {
            const def = p ? this.level.cards.find((c) => c.id === p.cardId) : void 0;
            valid = Boolean(p && def?.volatile && !p.neutralized);
          } else if (this.selected.utility === "glyph") {
            valid = Boolean(p && (!p.shielded || p.sabotaged));
          }
        }
        el.classList.toggle("drop-ready", valid);
      });
    }
    // --- Rendering ---
    renderAll() {
      this.titleOverlay.classList.toggle("hidden", this.screen !== "title");
      this.hudRoot.classList.toggle("hidden", this.screen === "title");
      this.completeModalEl.classList.toggle("hidden", this.screen !== "level_complete");
      this.renderHudNumbers();
      this.renderTargetBanner();
      this.renderBoard();
      this.renderNetTally();
      this.renderTray();
      this.renderHintBar();
      this.updateMuteButton();
    }
    renderHudNumbers() {
      this.levelBadgeEl.textContent = `${this.level.id}. ${this.level.name}`;
      this.scoreValEl.textContent = `${this.score}`;
      this.multValEl.textContent = `\xD7${this.multiplier.toFixed(1)}`;
      this.multValEl.classList.toggle("mult-low", this.multiplier < 2);
    }
    updateMuteButton() {
      const muted = this.sound.isMuted();
      this.muteBtnEl.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Audio";
      this.muteBtnEl.setAttribute("aria-pressed", String(muted));
    }
    renderTargetBanner() {
      const lvl = this.level;
      const unlocked = this.lastTally.matchesTarget;
      this.targetEqEl.innerHTML = `${formatSideHTML(lvl.targetReactants)} <span class="rxn-arrow">\u27F6</span> ${formatSideHTML(lvl.targetProducts)}`;
      this.targetDeltaEl.textContent = unlocked ? `\u0394H = ${formatDeltaH(lvl.targetDeltaH)}` : "\u0394H = ? kJ";
      this.targetStatusEl.textContent = unlocked ? "ROUTE UNLOCKED" : "FORBIDDEN DIRECT ROUTE";
      this.targetCardEl.classList.toggle("unlocked", unlocked);
    }
    renderBoard() {
      const lvl = this.level;
      this.boardGridEl.style.setProperty("--slot-count", String(lvl.slotCount));
      this.boardGridEl.innerHTML = "";
      for (let i = 0; i < lvl.slotCount; i++) {
        const p = this.placed.find((item) => item.slotIndex === i);
        const slotEl = document.createElement("div");
        slotEl.className = "pathway-slot";
        slotEl.dataset.slotIndex = String(i);
        if (this.selected) {
          if (this.selected.kind === "reaction" && !p) {
            slotEl.classList.add("drop-ready");
          } else if (this.selected.kind === "utility" && p) {
            const def = lvl.cards.find((c) => c.id === p.cardId);
            if (this.selected.utility === "neutralizer" && def?.volatile && !p.neutralized || this.selected.utility === "glyph" && (!p.shielded || p.sabotaged)) {
              slotEl.classList.add("drop-ready");
            }
          }
        }
        if (!p) {
          slotEl.classList.add("empty-slot");
          slotEl.innerHTML = `
          <div class="slot-step-tag">STEP ${i + 1}</div>
          <div class="slot-empty-prompt">${this.selected?.kind === "reaction" ? "Tap to Place Detour" : "Drop Detour Card"}</div>
        `;
          slotEl.addEventListener("click", () => {
            if (this.selected?.kind === "reaction") {
              this.placeReactionCard(this.selected.cardId, i);
            }
          });
        } else {
          const def = lvl.cards.find((c) => c.id === p.cardId);
          const scaled = getScaledReaction(def, p);
          const isWarn = this.sabotageTarget?.slotIndex === i;
          slotEl.classList.add("filled-slot");
          if (p.flipped) slotEl.classList.add("card-flipped");
          if (p.shielded) slotEl.classList.add("card-shielded");
          if (p.sabotaged) slotEl.classList.add("card-sabotaged");
          if (def.volatile && !p.neutralized) slotEl.classList.add("card-volatile");
          const statusBadges = [];
          if (def.volatile) {
            if (p.neutralized) {
              statusBadges.push('<span class="badge badge-neutralized">\u2713 Stabilized</span>');
            } else {
              statusBadges.push('<span class="badge badge-volatile">\u2601 Volatile</span>');
            }
          }
          if (p.shielded) {
            statusBadges.push(
              '<span class="badge badge-shield"><img src="assets/sprites/protective_glyph.png" alt="" class="mini-icon"/> Ward</span>'
            );
          }
          if (isWarn && this.sabotageTarget) {
            statusBadges.push(
              `<span class="badge badge-warn" data-sabotage-badge="${i}">\u26A0 Rival ${Math.ceil(this.sabotageTarget.remainingSec)}s</span>`
            );
          }
          const volatileBar = def.volatile && !p.neutralized ? `<div class="stability-track" title="Volatile stability">
                 <div class="stability-fill" data-stability-slot="${i}" style="width:${Math.round(p.stability)}%"></div>
               </div>` : "";
          const sabotageOverlay = p.sabotaged ? `<button type="button" class="sabotage-overlay" data-break-slot="${i}">
               <img src="assets/sprites/rival_sabotage.png" alt="Sabotaged" class="sabotage-seal-img"/>
               <span>RIVAL SEAL \u2014 TAP TO BREAK</span>
             </button>` : "";
          slotEl.innerHTML = `
          <div class="placed-header">
            <span class="card-code">${def.code}</span>
            <div class="badge-row">${statusBadges.join("")}</div>
            <button type="button" class="btn-remove" data-remove-slot="${i}" title="Return to tray" aria-label="Remove card">\xD7</button>
          </div>
          <div class="placed-eq">
            ${formatSideHTML(scaled.reactants)}
            <span class="rxn-arrow">\u2192</span>
            ${formatSideHTML(scaled.products)}
          </div>
          <div class="placed-delta ${scaled.deltaH < 0 ? "exo" : "endo"}">
            \u0394H = ${formatDeltaH(scaled.deltaH)}
          </div>
          ${volatileBar}
          <div class="card-controls">
            <button type="button" class="ctrl-btn ${p.flipped ? "active" : ""}" data-flip-slot="${i}">\u21C4 Flip</button>
            <button type="button" class="ctrl-btn ${p.multiplier > 1 ? "active" : ""}" data-mult-slot="${i}">\xD7${p.multiplier}</button>
          </div>
          ${sabotageOverlay}
        `;
          slotEl.addEventListener("click", (e) => {
            const target = e.target;
            if (target.closest("button")) return;
            if (this.selected?.kind === "utility") {
              this.applyUtility(this.selected.utility, i);
            }
          });
          slotEl.querySelector(`[data-remove-slot="${i}"]`)?.addEventListener("click", (e) => {
            e.stopPropagation();
            this.removePlacedCard(i);
          });
          slotEl.querySelector(`[data-flip-slot="${i}"]`)?.addEventListener("click", (e) => {
            e.stopPropagation();
            this.toggleFlip(i);
          });
          slotEl.querySelector(`[data-mult-slot="${i}"]`)?.addEventListener("click", (e) => {
            e.stopPropagation();
            this.cycleMultiplier(i);
          });
          slotEl.querySelector(`[data-break-slot="${i}"]`)?.addEventListener("click", (e) => {
            e.stopPropagation();
            this.breakSabotageSeal(i);
          });
        }
        this.boardGridEl.appendChild(slotEl);
      }
    }
    updateSlotStabilityBars() {
      for (const p of this.placed) {
        const bar = this.boardGridEl.querySelector(
          `[data-stability-slot="${p.slotIndex}"]`
        );
        if (bar) {
          bar.style.width = `${Math.round(p.stability)}%`;
          bar.classList.toggle("danger", p.stability < 45);
        }
      }
    }
    updateSabotageCountdownBadges() {
      if (!this.sabotageTarget) return;
      const badge = this.boardGridEl.querySelector(
        `[data-sabotage-badge="${this.sabotageTarget.slotIndex}"]`
      );
      if (badge) {
        badge.textContent = `\u26A0 Rival ${Math.max(1, Math.ceil(this.sabotageTarget.remainingSec))}s`;
      }
    }
    renderNetTally() {
      const t = this.lastTally;
      if (this.placed.length === 0) {
        this.netEqEl.innerHTML = '<span class="net-placeholder">Place detour reaction cards onto the pathway above to sum \u0394H.</span>';
        this.netDeltaEl.textContent = "\u03A3 \u0394H = 0 kJ";
        this.cancelledListEl.innerHTML = "";
        return;
      }
      this.netEqEl.innerHTML = `${formatSideHTML(t.reactants)} <span class="rxn-arrow">\u27F6</span> ${formatSideHTML(t.products)}`;
      this.netDeltaEl.textContent = `\u03A3 \u0394H = ${formatDeltaH(t.netDeltaH)}`;
      this.netDeltaEl.classList.toggle("matched", t.matchesTarget);
      if (t.cancelled.length > 0) {
        this.cancelledListEl.innerHTML = '<span class="cancel-heading">Cancelled:</span>' + t.cancelled.map(
          (c) => `<span class="cancel-pill"><s>${c.amount > 1 ? c.amount : ""}${formatFormulaHTML(c.id)}</s></span>`
        ).join("");
      } else {
        this.cancelledListEl.innerHTML = '<span class="cancel-heading muted">No intermediates cancelled yet</span>';
      }
    }
    renderTray() {
      const lvl = this.level;
      this.trayCardsEl.innerHTML = "";
      for (const card of lvl.cards) {
        const isPlaced = this.placed.some((p) => p.cardId === card.id);
        const isSelected = this.selected?.kind === "reaction" && this.selected.cardId === card.id;
        const cardEl = document.createElement("div");
        cardEl.className = "tray-card";
        if (isPlaced) cardEl.classList.add("placed");
        if (isSelected) cardEl.classList.add("selected");
        if (card.volatile) cardEl.classList.add("volatile-card");
        const eqHtml = `${formatSideHTML(card.reactants)} <span class="rxn-arrow">\u2192</span> ${formatSideHTML(card.products)}`;
        cardEl.innerHTML = `
        <div class="tray-card-top">
          <span class="card-code">${card.code}</span>
          ${card.volatile ? '<span class="badge badge-volatile">\u2601 Volatile</span>' : ""}
        </div>
        <div class="tray-card-eq">${eqHtml}</div>
        <div class="tray-card-foot">
          <span class="tray-delta ${card.deltaH < 0 ? "exo" : "endo"}">\u0394H = ${formatDeltaH(card.deltaH)}</span>
          <span class="tray-status">${isPlaced ? "On Board" : "Drag / Tap"}</span>
        </div>
      `;
        if (!isPlaced) {
          cardEl.addEventListener("pointerdown", (e) => {
            this.startCardPointerDown(
              e,
              { kind: "reaction", cardId: card.id },
              `<div class="ghost-code">${card.code}</div><div class="ghost-eq">${eqHtml}</div>`
            );
          });
        }
        this.trayCardsEl.appendChild(cardEl);
      }
      if (lvl.neutralizers > 0) {
        const isSelected = this.selected?.kind === "utility" && this.selected.utility === "neutralizer";
        const utilEl = document.createElement("div");
        utilEl.className = `tray-card utility-card util-neutralizer ${this.neutralizersLeft <= 0 ? "placed" : ""} ${isSelected ? "selected" : ""}`;
        utilEl.innerHTML = `
        <img src="assets/sprites/neutralizer_vial.png" alt="Neutralizer" class="util-sprite"/>
        <div class="util-info">
          <div class="util-title">Neutralizer</div>
          <div class="util-desc">Absorb volatile fumes</div>
          <div class="util-count">\xD7${this.neutralizersLeft} left</div>
        </div>
      `;
        if (this.neutralizersLeft > 0) {
          utilEl.addEventListener("pointerdown", (e) => {
            this.startCardPointerDown(
              e,
              { kind: "utility", utility: "neutralizer" },
              `<img src="assets/sprites/neutralizer_vial.png" class="ghost-icon"/><span>Neutralizer</span>`
            );
          });
        }
        this.trayCardsEl.appendChild(utilEl);
      }
      if (lvl.glyphs > 0) {
        const isSelected = this.selected?.kind === "utility" && this.selected.utility === "glyph";
        const utilEl = document.createElement("div");
        utilEl.className = `tray-card utility-card util-glyph ${this.glyphsLeft <= 0 ? "placed" : ""} ${isSelected ? "selected" : ""}`;
        utilEl.innerHTML = `
        <img src="assets/sprites/protective_glyph.png" alt="Protective Glyph" class="util-sprite"/>
        <div class="util-info">
          <div class="util-title">Protective Glyph</div>
          <div class="util-desc">Shield from Rival</div>
          <div class="util-count">\xD7${this.glyphsLeft} left</div>
        </div>
      `;
        if (this.glyphsLeft > 0) {
          utilEl.addEventListener("pointerdown", (e) => {
            this.startCardPointerDown(
              e,
              { kind: "utility", utility: "glyph" },
              `<img src="assets/sprites/protective_glyph.png" class="ghost-icon"/><span>Protective Glyph</span>`
            );
          });
        }
        this.trayCardsEl.appendChild(utilEl);
      }
    }
    renderHintBar() {
      this.hintBarEl.classList.toggle("hidden", !this.showHint);
      if (this.showHint) {
        this.hintBarEl.textContent = `Cartographer's Note: ${this.level.hint}`;
      }
    }
    renderCompleteModal(levelEarned, speedBonus) {
      const isFinal = this.levelIndex + 1 >= LEVELS.length;
      document.getElementById("complete-title").textContent = isFinal ? "Master Cartographer!" : `Route ${this.level.id} Mapped!`;
      document.getElementById("complete-route-name").textContent = this.level.name;
      document.getElementById("complete-eq").innerHTML = `${formatSideHTML(
        this.level.targetReactants
      )} <span class="rxn-arrow">\u27F6</span> ${formatSideHTML(
        this.level.targetProducts
      )}  <strong class="unlocked-dh">\u0394H = ${formatDeltaH(
        this.level.targetDeltaH
      )}</strong>`;
      document.getElementById("complete-stats").innerHTML = `
      <div><span>Multiplier</span><strong>\xD7${this.multiplier.toFixed(1)}</strong></div>
      <div><span>Speed Bonus</span><strong>+${speedBonus}</strong></div>
      <div><span>Route Score</span><strong>+${levelEarned}</strong></div>
      <div><span>Total Score</span><strong>${this.score}</strong></div>
    `;
      const nextBtn = document.getElementById("btn-next-level");
      nextBtn.textContent = isFinal ? "Survey Again" : "Next Route \u2192";
    }
    toggleHelp(show) {
      this.showHelp = show;
      this.helpModalEl.classList.toggle("hidden", !show);
    }
    openLevelModal() {
      this.showLevelModal = true;
      this.renderLevelModal();
      this.levelModalEl.classList.remove("hidden");
    }
    closeLevelModal() {
      this.showLevelModal = false;
      this.levelModalEl.classList.add("hidden");
    }
    renderLevelModal() {
      const listEl = document.getElementById("level-list");
      if (!listEl) return;
      listEl.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const done = this.saveData.completedLevels.includes(lvl.id);
        const best = this.saveData.bestScores[lvl.id];
        const item = document.createElement("button");
        item.type = "button";
        item.className = `level-item ${idx === this.levelIndex ? "current" : ""} ${done ? "completed" : ""}`;
        item.innerHTML = `
        <div class="level-item-left">
          <div class="level-item-title">${lvl.id}. ${lvl.name}</div>
          <div class="level-item-sub">${lvl.subtitle} \u2022 ${lvl.slotCount} Steps</div>
        </div>
        <div class="level-item-right">
          ${done ? `<span class="badge badge-neutralized">\u2713 ${best ?? 0} pts</span>` : '<span class="badge">Survey</span>'}
        </div>
      `;
        item.addEventListener("click", () => {
          this.sound.play("ui_tap");
          this.closeLevelModal();
          this.startGame(idx);
        });
        listEl.appendChild(item);
      });
    }
    getHandle() {
      const self = this;
      return {
        get state() {
          const activeFumes = self.placed.filter((p) => {
            const def = self.level.cards.find((c) => c.id === p.cardId);
            return Boolean(def?.volatile && !p.neutralized && p.stability < 68);
          }).length;
          const sabotagedSlots = self.placed.filter((p) => p.sabotaged).length;
          return {
            screen: self.screen,
            score: self.score,
            lives: 3,
            levelIndex: self.levelIndex,
            levelName: self.level.name,
            multiplier: Number(self.multiplier.toFixed(2)),
            placedCount: self.placed.length,
            netDeltaH: self.lastTally.netDeltaH,
            targetDeltaH: self.level.targetDeltaH,
            matchesTarget: self.lastTally.matchesTarget,
            activeFumes,
            sabotagedSlots,
            player: { x: 0, y: 0 }
          };
        },
        sim: (seconds) => self.sim(seconds),
        pause: () => self.pause(),
        resume: () => self.resume(),
        startGame: (idx) => self.startGame(idx ?? 0),
        loadLevel: (idx) => {
          self.loadLevel(idx, true);
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const game = new EnthalpyGame();
    window.game = game.getHandle();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      void boot();
    });
  } else {
    void boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9jYW52YXNGeC50cyIsICIuLi9zcmMvY2hlbWlzdHJ5LnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9nYW1lLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJleHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnY2FyZF9wbGFjZSdcbiAgfCAnY2FyZF9waWNrdXAnXG4gIHwgJ2ZsaXAnXG4gIHwgJ211bHRpcGx5J1xuICB8ICdjYW5jZWxfcG9wJ1xuICB8ICduZXV0cmFsaXplJ1xuICB8ICdnbHlwaCdcbiAgfCAnc2Fib3RhZ2Vfd2FybidcbiAgfCAnc2Fib3RhZ2VfaGl0J1xuICB8ICd1bmxvY2snXG4gIHwgJ3VpX3RhcCc7XG5cbmNvbnN0IFNGWF9VUkxTOiBSZWNvcmQ8U2Z4TmFtZSwgc3RyaW5nPiA9IHtcbiAgY2FyZF9wbGFjZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2FyZF9wbGFjZS53YXYnLFxuICBjYXJkX3BpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfY2FyZF9waWNrdXAud2F2JyxcbiAgZmxpcDogJ2Fzc2V0cy9hdWRpby9zZnhfZmxpcC53YXYnLFxuICBtdWx0aXBseTogJ2Fzc2V0cy9hdWRpby9zZnhfbXVsdGlwbHkud2F2JyxcbiAgY2FuY2VsX3BvcDogJ2Fzc2V0cy9hdWRpby9zZnhfY2FuY2VsX3BvcC53YXYnLFxuICBuZXV0cmFsaXplOiAnYXNzZXRzL2F1ZGlvL3NmeF9uZXV0cmFsaXplLndhdicsXG4gIGdseXBoOiAnYXNzZXRzL2F1ZGlvL3NmeF9nbHlwaC53YXYnLFxuICBzYWJvdGFnZV93YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF9zYWJvdGFnZV93YXJuLndhdicsXG4gIHNhYm90YWdlX2hpdDogJ2Fzc2V0cy9hdWRpby9zZnhfc2Fib3RhZ2VfaGl0LndhdicsXG4gIHVubG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfdW5sb2NrLndhdicsXG4gIHVpX3RhcDogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfdGFwLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeE5hbWUsIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdTdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwubXV0ZWQgPSBtdXRlZDtcbiAgICAgIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbUVsLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgd2luZG93LkF1ZGlvQ29udGV4dCB8fFxuICAgICAgICAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pXG4gICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmxvYWRpbmdTdGFydGVkICYmIHRoaXMuY3R4KSB7XG4gICAgICB0aGlzLmxvYWRpbmdTdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5iZ21FbCkge1xuICAgICAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9iZ21fY2FydG9ncmFwaHkubXAzJyk7XG4gICAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnZvbHVtZSA9IDAuMjQ7XG4gICAgICBhdWRpby5tdXRlZCA9IHRoaXMubXV0ZWQ7XG4gICAgICB0aGlzLmJnbUVsID0gYXVkaW87XG4gICAgfVxuXG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkU2Z4KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgKE9iamVjdC5rZXlzKFNGWF9VUkxTKSBhcyBTZnhOYW1lW10pLmZvckVhY2goKG5hbWUpID0+IHtcbiAgICAgIGZldGNoKFNGWF9VUkxTW25hbWVdKVxuICAgICAgICAudGhlbigocmVzKSA9PiAocmVzLm9rID8gcmVzLmFycmF5QnVmZmVyKCkgOiBudWxsKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4gKGJ1ZiA/IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnVmKSA6IG51bGwpKVxuICAgICAgICAudGhlbigoZGVjb2RlZCkgPT4ge1xuICAgICAgICAgIGlmIChkZWNvZGVkKSB0aGlzLmJ1ZmZlcnMuc2V0KG5hbWUsIGRlY29kZWQpO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIC8vIEdyYWNlZnVsIGZhbGxiYWNrIGlmIG9mZmxpbmUgb3IgaGVhZGxlc3NcbiAgICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCB2b2x1bWUgPSAwLjc1LCBwaXRjaEppdHRlciA9IDAuMDQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGNvbnN0IGJ1ZmZlciA9IHRoaXMuYnVmZmVycy5nZXQobmFtZSk7XG4gICAgaWYgKCFidWZmZXIpIHJldHVybjtcblxuICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWZmZXI7XG4gICAgaWYgKHBpdGNoSml0dGVyID4gMCkge1xuICAgICAgc3JjLnBsYXliYWNrUmF0ZS52YWx1ZSA9IDEgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIHBpdGNoSml0dGVyO1xuICAgIH1cbiAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIHNyYy5zdGFydCgwKTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGtpbmQ6ICdzcGFyaycgfCAnZnVtZScgfCAncmluZycgfCAnY29uZmV0dGknO1xuICByb3RhdGlvbj86IG51bWJlcjtcbiAgdlJvdD86IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUG9wdXAge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdGV4dDogc3RyaW5nO1xuICBzdWJ0ZXh0Pzogc3RyaW5nO1xuICBjb2xvcjogc3RyaW5nO1xuICBiZ0NvbG9yOiBzdHJpbmc7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNsb3RWaXN1YWxJbmZvIHtcbiAgc2xvdEluZGV4OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgb2NjdXBpZWQ6IGJvb2xlYW47XG4gIGZ1bWVJbnRlbnNpdHk6IG51bWJlcjsgLy8gMC4uMVxuICBzaGllbGRlZDogYm9vbGVhbjtcbiAgc2Fib3RhZ2VXYXJuaW5nOiBudW1iZXI7IC8vIDAuLjEgKDEgPSBpbW1pbmVudClcbiAgc2Fib3RhZ2VkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgVGFibGV0b3BDYW52YXNGWCB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ0xvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHBvcHVwczogRmxvYXRpbmdQb3B1cFtdID0gW107XG4gIHByaXZhdGUgZHVzdE1vdGVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG5cbiAgICB0aGlzLmJnSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWcuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90YWJsZXRvcF9wYXJjaG1lbnQucG5nJztcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjAsXG4gICAgICAgIHNwZWVkOiAwLjAwNiArIE1hdGgucmFuZG9tKCkgKiAwLjAxMixcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25CdXJzdChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgY291bnQgPSAxNCxcbiAgICBraW5kOiAnc3BhcmsnIHwgJ2NvbmZldHRpJyA9ICdzcGFyaydcbiAgKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGVlZCA9IGtpbmQgPT09ICdjb25mZXR0aScgPyA4MCArIE1hdGgucmFuZG9tKCkgKiAxNjAgOiA0NSArIE1hdGgucmFuZG9tKCkgKiAxMTU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAoa2luZCA9PT0gJ2NvbmZldHRpJyA/IDQwIDogMTIpLFxuICAgICAgICByYWRpdXM6IGtpbmQgPT09ICdjb25mZXR0aScgPyA0ICsgTWF0aC5yYW5kb20oKSAqIDMuNSA6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZToga2luZCA9PT0gJ2NvbmZldHRpJyA/IDEuMCArIE1hdGgucmFuZG9tKCkgKiAwLjUgOiAwLjQ4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBraW5kLFxuICAgICAgICByb3RhdGlvbjogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2Um90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgcmFkaXVzOiAxNCxcbiAgICAgIGFscGhhOiAwLjc1LFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDAuNDUsXG4gICAgICBjb2xvcixcbiAgICAgIGtpbmQ6ICdyaW5nJyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3blBvcHVwKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGNvbG9yID0gJyMyNDU4NUInLFxuICAgIGJnQ29sb3IgPSAnI0ZBRjRFNCcsXG4gICAgc3VidGV4dD86IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICB0aGlzLnBvcHVwcy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdnk6IC00MixcbiAgICAgIHRleHQsXG4gICAgICBzdWJ0ZXh0LFxuICAgICAgY29sb3IsXG4gICAgICBiZ0NvbG9yLFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDEuNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIsIHNsb3RzOiBTbG90VmlzdWFsSW5mb1tdKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gRW1pdCBjcmVlcGluZyBmdW1lIG1pc3QgZnJvbSB2b2xhdGlsZSBzbG90c1xuICAgIGZvciAoY29uc3QgcyBvZiBzbG90cykge1xuICAgICAgaWYgKHMuZnVtZUludGVuc2l0eSA+IDAuMDUgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogKDQgKyBzLmZ1bWVJbnRlbnNpdHkgKiAxMikpIHtcbiAgICAgICAgY29uc3QgcnggPSBzLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBzLncgKiAwLjg1O1xuICAgICAgICBjb25zdCByeSA9IHMueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHMuaCAqIDAuNztcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogcngsXG4gICAgICAgICAgeTogcnksXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgICAgIHZ5OiAtMTQgLSBNYXRoLnJhbmRvbSgpICogMjQsXG4gICAgICAgICAgcmFkaXVzOiAxNiArIE1hdGgucmFuZG9tKCkgKiAyMiAqIHMuZnVtZUludGVuc2l0eSxcbiAgICAgICAgICBhbHBoYTogMC4yMiArIHMuZnVtZUludGVuc2l0eSAqIDAuMjIsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAxLjQgKyBNYXRoLnJhbmRvbSgpICogMC45LFxuICAgICAgICAgIGNvbG9yOiAnIzRGN0E1QScsXG4gICAgICAgICAga2luZDogJ2Z1bWUnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBpZiAocC5raW5kID09PSAncmluZycpIHtcbiAgICAgICAgcC5yYWRpdXMgKz0gZHQgKiAxMzU7XG4gICAgICAgIHAuYWxwaGEgPSAwLjc1ICogKDEgLSBwcm9ncmVzcyk7XG4gICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ2Z1bWUnKSB7XG4gICAgICAgIHAueCArPSBwLnZ4ICogZHQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyICsgaSkgKiA4ICogZHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIHAucmFkaXVzICs9IGR0ICogMTI7XG4gICAgICAgIHAuYWxwaGEgPSAocHJvZ3Jlc3MgPCAwLjI1ID8gcHJvZ3Jlc3MgLyAwLjI1IDogMSAtIChwcm9ncmVzcyAtIDAuMjUpIC8gMC43NSkgKiAwLjM0O1xuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdjb25mZXR0aScpIHtcbiAgICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgICAgcC52eSArPSAxNzAgKiBkdDtcbiAgICAgICAgcC52eCAqPSAwLjk4NTtcbiAgICAgICAgcC5yb3RhdGlvbiA9IChwLnJvdGF0aW9uID8/IDApICsgKHAudlJvdCA/PyAwKSAqIGR0O1xuICAgICAgICBwLmFscGhhID0gMSAtIE1hdGgucG93KHByb2dyZXNzLCAyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIHAudnggKj0gMC45NDtcbiAgICAgICAgcC52eSAqPSAwLjk0O1xuICAgICAgICBwLmFscGhhID0gMSAtIHByb2dyZXNzO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmbG9hdGluZyBwb3B1cHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wb3B1cHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHBvcCA9IHRoaXMucG9wdXBzW2ldO1xuICAgICAgcG9wLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocG9wLmxpZmUgPj0gcG9wLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wb3B1cHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHBvcC55ICs9IHBvcC52eSAqIGR0O1xuICAgICAgcG9wLnZ5ICo9IDAuOTY7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcihzbG90czogU2xvdFZpc3VhbEluZm9bXSk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gMS4gUGFyY2htZW50IHRhYmxldG9wIGJhY2tncm91bmRcbiAgICBpZiAodGhpcy5iZ0xvYWRlZCAmJiB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3UmF0aW8gPSB0aGlzLndpZHRoIC8gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHJhd1cgPSB0aGlzLndpZHRoO1xuICAgICAgbGV0IGRyYXdIID0gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgb3ggPSAwO1xuICAgICAgbGV0IG95ID0gMDtcbiAgICAgIGlmICh2aWV3UmF0aW8gPiBpbWdSYXRpbykge1xuICAgICAgICBkcmF3VyA9IHRoaXMud2lkdGg7XG4gICAgICAgIGRyYXdIID0gdGhpcy53aWR0aCAvIGltZ1JhdGlvO1xuICAgICAgICBveSA9ICh0aGlzLmhlaWdodCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdIID0gdGhpcy5oZWlnaHQ7XG4gICAgICAgIGRyYXdXID0gdGhpcy5oZWlnaHQgKiBpbWdSYXRpbztcbiAgICAgICAgb3ggPSAodGhpcy53aWR0aCAtIGRyYXdXKSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgb3gsIG95LCBkcmF3VywgZHJhd0gpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGNUVFREInO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICAvLyAyLiBTdWJ0bGUgYW5pbWF0ZWQgZWxldmF0aW9uIHN1cnZleW9yIG1vdGVzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIGNvbnN0IG14ID0gKChtLnggKyB0aGlzLmVsYXBzZWQgKiBtLnNwZWVkICogMC4zNSkgJSAxKSAqIHRoaXMud2lkdGg7XG4gICAgICBjb25zdCBteSA9XG4gICAgICAgICgobS55ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC42ICsgbS5waGFzZSkgKiAwLjAxNSArIDEpICUgMSkgKlxuICAgICAgICB0aGlzLmhlaWdodDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNTUsIDExOCwgNjAsIDAuMTYpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobXgsIG15LCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAzLiBCb2xkIGRpcmVjdGlvbmFsIGVsZXZhdGlvbiBwYXRod2F5IGNvbm5lY3RvcnMgYmV0d2VlbiBib2FyZCBzbG90c1xuICAgIGlmIChzbG90cy5sZW5ndGggPj0gMikge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2xvdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSBzbG90c1tpXTtcbiAgICAgICAgY29uc3QgYiA9IHNsb3RzW2kgKyAxXTtcbiAgICAgICAgLy8gT25seSBkcmF3IGhvcml6b250YWwgY29ubmVjdG9ycyB3aGVuIHNsb3RzIGFyZSByb3VnaGx5IG9uIHRoZSBzYW1lIHJvd1xuICAgICAgICBjb25zdCBzYW1lUm93ID0gTWF0aC5hYnMoYS55IC0gYi55KSA8IDQwO1xuICAgICAgICBpZiAoIXNhbWVSb3cpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IHN0YXJ0WCA9IGEueCArIGEudyAqIDAuNSArIDM7XG4gICAgICAgIGNvbnN0IGVuZFggPSBiLnggLSBiLncgKiAwLjUgLSAzO1xuICAgICAgICBjb25zdCBtaWRZID0gKGEueSArIGIueSkgKiAwLjU7XG4gICAgICAgIGlmIChlbmRYIC0gc3RhcnRYIDwgOCkgY29udGludWU7XG5cbiAgICAgICAgY29uc3QgYWN0aXZlID0gYS5vY2N1cGllZCAmJiBiLm9jY3VwaWVkO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBhY3RpdmUgPyAnIzJBNkI2RScgOiAncmdiYSg5MiwgNzEsIDUyLCAwLjM4KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBhY3RpdmUgPyAzLjIgOiAyLjI7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgICAgICBjdHgubGluZURhc2hPZmZzZXQgPSBhY3RpdmUgPyAtdGhpcy5lbGFwc2VkICogMjIgOiAwO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oc3RhcnRYLCBtaWRZKTtcbiAgICAgICAgY3R4LmxpbmVUbyhlbmRYIC0gNiwgbWlkWSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBCb2xkIGFycm93aGVhZFxuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYWN0aXZlID8gJyMyQTZCNkUnIDogJ3JnYmEoOTIsIDcxLCA1MiwgMC40NSknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oZW5kWCwgbWlkWSk7XG4gICAgICAgIGN0eC5saW5lVG8oZW5kWCAtIDksIG1pZFkgLSA2KTtcbiAgICAgICAgY3R4LmxpbmVUbyhlbmRYIC0gOSwgbWlkWSArIDYpO1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDQuIFNsb3QgYXVyYSBoaWdobGlnaHRzIChzYWJvdGFnZSB3YXJuaW5nIC8gc2hpZWxkIC8gZnVtZXMpXG4gICAgZm9yIChjb25zdCBzIG9mIHNsb3RzKSB7XG4gICAgICBpZiAocy5zYWJvdGFnZVdhcm5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTIpO1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgxODQsIDU5LCA0NiwgJHswLjM1ICsgcHVsc2UgKiAwLjQ1fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgICBjdHguc3Ryb2tlUmVjdChcbiAgICAgICAgICBzLnggLSBzLncgKiAwLjUgLSA1LFxuICAgICAgICAgIHMueSAtIHMuaCAqIDAuNSAtIDUsXG4gICAgICAgICAgcy53ICsgMTAsXG4gICAgICAgICAgcy5oICsgMTBcbiAgICAgICAgKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH0gZWxzZSBpZiAocy5zaGllbGRlZCkge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODQsIDEzNCwgNTksIDAuNDIpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgICAgY3R4LnN0cm9rZVJlY3QoXG4gICAgICAgICAgcy54IC0gcy53ICogMC41IC0gNCxcbiAgICAgICAgICBzLnkgLSBzLmggKiAwLjUgLSA0LFxuICAgICAgICAgIHMudyArIDgsXG4gICAgICAgICAgcy5oICsgOFxuICAgICAgICApO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFBhcnRpY2xlcyAoZnVtZXMsIHNwYXJrcywgcmluZ3MsIGNvbmZldHRpKVxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHAuYWxwaGEpKTtcbiAgICAgIGlmIChwLmtpbmQgPT09ICdmdW1lJykge1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHAueCwgcC55LCAxLCBwLngsIHAueSwgcC5yYWRpdXMpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg3MiwgMTE4LCA3OCwgMC41NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNzIsIDExOCwgNzgsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocC54LCBwLnksIHAucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ3JpbmcnKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHAuY29sb3I7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdjb25mZXR0aScpIHtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICAgIGN0eC5yb3RhdGUocC5yb3RhdGlvbiA/PyAwKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICAgIGN0eC5maWxsUmVjdCgtcC5yYWRpdXMsIC1wLnJhZGl1cyAqIDAuNTUsIHAucmFkaXVzICogMiwgcC5yYWRpdXMgKiAxLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNi4gRmxvYXRpbmcgbnVtZXJpYyBlbnRoYWxweSAmIGNhbmNlbGxhdGlvbiBwb3B1cHNcbiAgICBmb3IgKGNvbnN0IHBvcCBvZiB0aGlzLnBvcHVwcykge1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSBwb3AubGlmZSAvIHBvcC5tYXhMaWZlO1xuICAgICAgY29uc3QgYWxwaGEgPSBwcm9ncmVzcyA8IDAuMTUgPyBwcm9ncmVzcyAvIDAuMTUgOiAxIC0gTWF0aC5wb3coKHByb2dyZXNzIC0gMC4xNSkgLyAwLjg1LCAyKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBhbHBoYSkpO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDE1cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCBtZXRyaWNzID0gY3R4Lm1lYXN1cmVUZXh0KHBvcC50ZXh0KTtcbiAgICAgIGNvbnN0IHBhZFggPSAxMjtcbiAgICAgIGNvbnN0IGJveFcgPSBNYXRoLm1heCg4OCwgbWV0cmljcy53aWR0aCArIHBhZFggKiAyKTtcbiAgICAgIGNvbnN0IGJveEggPSBwb3Auc3VidGV4dCA/IDQyIDogMjg7XG4gICAgICBjb25zdCBieCA9IHBvcC54IC0gYm94VyAqIDAuNTtcbiAgICAgIGNvbnN0IGJ5ID0gcG9wLnkgLSBib3hIICogMC41O1xuXG4gICAgICAvLyBFZGl0b3JpYWwgcGlsbCBwbGF0ZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBvcC5iZ0NvbG9yO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcG9wLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGJ4LCBieSwgYm94VywgYm94SCwgNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gcG9wLmNvbG9yO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KHBvcC50ZXh0LCBwb3AueCwgcG9wLnN1YnRleHQgPyBwb3AueSAtIDcgOiBwb3AueSArIDEpO1xuXG4gICAgICBpZiAocG9wLnN1YnRleHQpIHtcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGVjdHJhbFwiLCBzZXJpZic7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzRBM0EyQyc7XG4gICAgICAgIGN0eC5maWxsVGV4dChwb3Auc3VidGV4dCwgcG9wLngsIHBvcC55ICsgMTApO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBDYW5jZWxsZWRTcGVjaWVzLFxuICBMZXZlbERlZixcbiAgTmV0VGFsbHksXG4gIFBsYWNlZENhcmQsXG4gIFJlYWN0aW9uQ2FyZERlZixcbiAgU3BlY2llc1Rlcm0sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNjYWxlZFJlYWN0aW9uIHtcbiAgcmVhY3RhbnRzOiBTcGVjaWVzVGVybVtdO1xuICBwcm9kdWN0czogU3BlY2llc1Rlcm1bXTtcbiAgZGVsdGFIOiBudW1iZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTY2FsZWRSZWFjdGlvbihcbiAgZGVmOiBSZWFjdGlvbkNhcmREZWYsXG4gIHBsYWNlZDogUGljazxQbGFjZWRDYXJkLCAnZmxpcHBlZCcgfCAnbXVsdGlwbGllcic+XG4pOiBTY2FsZWRSZWFjdGlvbiB7XG4gIGNvbnN0IGJhc2VSID0gcGxhY2VkLmZsaXBwZWQgPyBkZWYucHJvZHVjdHMgOiBkZWYucmVhY3RhbnRzO1xuICBjb25zdCBiYXNlUCA9IHBsYWNlZC5mbGlwcGVkID8gZGVmLnJlYWN0YW50cyA6IGRlZi5wcm9kdWN0cztcbiAgY29uc3Qgc2lnbiA9IHBsYWNlZC5mbGlwcGVkID8gLTEgOiAxO1xuXG4gIHJldHVybiB7XG4gICAgcmVhY3RhbnRzOiBiYXNlUi5tYXAoKHQpID0+ICh7IGlkOiB0LmlkLCBjb2VmZjogdC5jb2VmZiAqIHBsYWNlZC5tdWx0aXBsaWVyIH0pKSxcbiAgICBwcm9kdWN0czogYmFzZVAubWFwKCh0KSA9PiAoeyBpZDogdC5pZCwgY29lZmY6IHQuY29lZmYgKiBwbGFjZWQubXVsdGlwbGllciB9KSksXG4gICAgZGVsdGFIOiBkZWYuZGVsdGFIICogc2lnbiAqIHBsYWNlZC5tdWx0aXBsaWVyLFxuICB9O1xufVxuXG5mdW5jdGlvbiBtYXBzRXF1YWwoYTogTWFwPHN0cmluZywgbnVtYmVyPiwgYjogTWFwPHN0cmluZywgbnVtYmVyPik6IGJvb2xlYW4ge1xuICBpZiAoYS5zaXplICE9PSBiLnNpemUpIHJldHVybiBmYWxzZTtcbiAgZm9yIChjb25zdCBbaywgdl0gb2YgYS5lbnRyaWVzKCkpIHtcbiAgICBpZiAoYi5nZXQoaykgIT09IHYpIHJldHVybiBmYWxzZTtcbiAgfVxuICByZXR1cm4gdHJ1ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVOZXRUYWxseShcbiAgbGV2ZWw6IExldmVsRGVmLFxuICBwbGFjZWRDYXJkczogUGxhY2VkQ2FyZFtdXG4pOiBOZXRUYWxseSB7XG4gIGNvbnN0IGxlZnQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICBjb25zdCByaWdodCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG4gIGNvbnN0IG9yZGVyOiBzdHJpbmdbXSA9IFtdO1xuXG4gIGNvbnN0IHRyYWNrID0gKGlkOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoIW9yZGVyLmluY2x1ZGVzKGlkKSkgb3JkZXIucHVzaChpZCk7XG4gIH07XG5cbiAgbGV0IG5ldERlbHRhSCA9IDA7XG5cbiAgZm9yIChjb25zdCBwbGFjZWQgb2YgcGxhY2VkQ2FyZHMpIHtcbiAgICAvLyBTYWJvdGFnZWQgY2FyZHMgYXJlIHRlbXBvcmFyaWx5IGRpc3J1cHRlZCBhbmQgZG9uJ3QgY2xlYW5seSBjb250cmlidXRlIHVudGlsIGNsZWFyZWRcbiAgICBpZiAocGxhY2VkLnNhYm90YWdlZCkgY29udGludWU7XG4gICAgY29uc3QgZGVmID0gbGV2ZWwuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gcGxhY2VkLmNhcmRJZCk7XG4gICAgaWYgKCFkZWYpIGNvbnRpbnVlO1xuXG4gICAgY29uc3Qgc2NhbGVkID0gZ2V0U2NhbGVkUmVhY3Rpb24oZGVmLCBwbGFjZWQpO1xuICAgIG5ldERlbHRhSCArPSBzY2FsZWQuZGVsdGFIO1xuXG4gICAgZm9yIChjb25zdCByIG9mIHNjYWxlZC5yZWFjdGFudHMpIHtcbiAgICAgIHRyYWNrKHIuaWQpO1xuICAgICAgbGVmdC5zZXQoci5pZCwgKGxlZnQuZ2V0KHIuaWQpID8/IDApICsgci5jb2VmZik7XG4gICAgfVxuICAgIGZvciAoY29uc3QgcCBvZiBzY2FsZWQucHJvZHVjdHMpIHtcbiAgICAgIHRyYWNrKHAuaWQpO1xuICAgICAgcmlnaHQuc2V0KHAuaWQsIChyaWdodC5nZXQocC5pZCkgPz8gMCkgKyBwLmNvZWZmKTtcbiAgICB9XG4gIH1cblxuICBjb25zdCBuZXRSZWFjdGFudHM6IFNwZWNpZXNUZXJtW10gPSBbXTtcbiAgY29uc3QgbmV0UHJvZHVjdHM6IFNwZWNpZXNUZXJtW10gPSBbXTtcbiAgY29uc3QgY2FuY2VsbGVkOiBDYW5jZWxsZWRTcGVjaWVzW10gPSBbXTtcbiAgbGV0IHRvdGFsQ2FuY2VsbGVkTW9sZXMgPSAwO1xuXG4gIGZvciAoY29uc3QgaWQgb2Ygb3JkZXIpIHtcbiAgICBjb25zdCBsID0gbGVmdC5nZXQoaWQpID8/IDA7XG4gICAgY29uc3QgciA9IHJpZ2h0LmdldChpZCkgPz8gMDtcbiAgICBjb25zdCBjYW5jZWxBbXQgPSBNYXRoLm1pbihsLCByKTtcbiAgICBpZiAoY2FuY2VsQW10ID4gMCkge1xuICAgICAgY2FuY2VsbGVkLnB1c2goeyBpZCwgYW1vdW50OiBjYW5jZWxBbXQgfSk7XG4gICAgICB0b3RhbENhbmNlbGxlZE1vbGVzICs9IGNhbmNlbEFtdDtcbiAgICB9XG4gICAgaWYgKGwgPiByKSB7XG4gICAgICBuZXRSZWFjdGFudHMucHVzaCh7IGlkLCBjb2VmZjogbCAtIHIgfSk7XG4gICAgfSBlbHNlIGlmIChyID4gbCkge1xuICAgICAgbmV0UHJvZHVjdHMucHVzaCh7IGlkLCBjb2VmZjogciAtIGwgfSk7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgdGFyZ2V0TGVmdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG4gIGZvciAoY29uc3QgdCBvZiBsZXZlbC50YXJnZXRSZWFjdGFudHMpIHRhcmdldExlZnQuc2V0KHQuaWQsIHQuY29lZmYpO1xuICBjb25zdCB0YXJnZXRSaWdodCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG4gIGZvciAoY29uc3QgdCBvZiBsZXZlbC50YXJnZXRQcm9kdWN0cykgdGFyZ2V0UmlnaHQuc2V0KHQuaWQsIHQuY29lZmYpO1xuXG4gIGNvbnN0IGFjdHVhbExlZnQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IHQgb2YgbmV0UmVhY3RhbnRzKSBhY3R1YWxMZWZ0LnNldCh0LmlkLCB0LmNvZWZmKTtcbiAgY29uc3QgYWN0dWFsUmlnaHQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IHQgb2YgbmV0UHJvZHVjdHMpIGFjdHVhbFJpZ2h0LnNldCh0LmlkLCB0LmNvZWZmKTtcblxuICBjb25zdCBoYXNVbnNhYm90YWdlZCA9IHBsYWNlZENhcmRzLnNvbWUoKHApID0+ICFwLnNhYm90YWdlZCk7XG4gIGNvbnN0IG1hdGNoZXNUYXJnZXQgPVxuICAgIGhhc1Vuc2Fib3RhZ2VkICYmXG4gICAgbWFwc0VxdWFsKGFjdHVhbExlZnQsIHRhcmdldExlZnQpICYmXG4gICAgbWFwc0VxdWFsKGFjdHVhbFJpZ2h0LCB0YXJnZXRSaWdodCkgJiZcbiAgICBuZXREZWx0YUggPT09IGxldmVsLnRhcmdldERlbHRhSDtcblxuICByZXR1cm4ge1xuICAgIHJlYWN0YW50czogbmV0UmVhY3RhbnRzLFxuICAgIHByb2R1Y3RzOiBuZXRQcm9kdWN0cyxcbiAgICBjYW5jZWxsZWQsXG4gICAgdG90YWxDYW5jZWxsZWRNb2xlcyxcbiAgICBuZXREZWx0YUgsXG4gICAgbWF0Y2hlc1RhcmdldCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBMZXZlbERlZiwgU3BlY2llc1Rlcm0gfSBmcm9tICcuL3R5cGVzJztcblxuLyoqXG4gKiBGb3JtYXRzIGEgY2Fub25pY2FsIGNoZW1pY2FsIGZvcm11bGEgbGlrZSBcIkZlMk8zKHMpXCIgb3IgXCJDTzIoZylcIiBpbnRvXG4gKiBjbGVhbiBlZGl0b3JpYWwgSFRNTCB3aXRoIHByb3BlciBzdWJzY3JpcHRzIGFuZCBzdHlsZWQgcGhhc2UgdGFncy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEZvcm11bGFIVE1MKGlkOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBtYXRjaCA9IGlkLm1hdGNoKC9eKC4rPykoXFwoW2Etel0rXFwpKSQvKTtcbiAgY29uc3QgZm9ybXVsYVBhcnQgPSBtYXRjaCA/IG1hdGNoWzFdIDogaWQ7XG4gIGNvbnN0IHN0YXRlUGFydCA9IG1hdGNoID8gbWF0Y2hbMl0gOiAnJztcblxuICBjb25zdCBmb3JtYXR0ZWRGb3JtdWxhID0gZm9ybXVsYVBhcnQucmVwbGFjZShcbiAgICAvKFtBLVphLXpcXCldKShcXGQrKS9nLFxuICAgICckMTxzdWI+JDI8L3N1Yj4nXG4gICk7XG4gIGNvbnN0IGZvcm1hdHRlZFN0YXRlID0gc3RhdGVQYXJ0XG4gICAgPyBgPHNwYW4gY2xhc3M9XCJwaGFzZS10YWdcIj4ke3N0YXRlUGFydH08L3NwYW4+YFxuICAgIDogJyc7XG4gIHJldHVybiBgJHtmb3JtYXR0ZWRGb3JtdWxhfSR7Zm9ybWF0dGVkU3RhdGV9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFRlcm1IVE1MKHRlcm06IFNwZWNpZXNUZXJtKTogc3RyaW5nIHtcbiAgY29uc3QgY29lZmZIdG1sID1cbiAgICB0ZXJtLmNvZWZmID4gMSA/IGA8c3BhbiBjbGFzcz1cImNvZWZmXCI+JHt0ZXJtLmNvZWZmfTwvc3Bhbj5gIDogJyc7XG4gIHJldHVybiBgPHNwYW4gY2xhc3M9XCJjaGVtLXRlcm1cIj4ke2NvZWZmSHRtbH0ke2Zvcm1hdEZvcm11bGFIVE1MKHRlcm0uaWQpfTwvc3Bhbj5gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0U2lkZUhUTUwodGVybXM6IFNwZWNpZXNUZXJtW10pOiBzdHJpbmcge1xuICBpZiAodGVybXMubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuICc8c3BhbiBjbGFzcz1cImNoZW0tZW1wdHlcIj5cdTIwMTQ8L3NwYW4+JztcbiAgfVxuICByZXR1cm4gdGVybXNcbiAgICAubWFwKCh0KSA9PiBmb3JtYXRUZXJtSFRNTCh0KSlcbiAgICAuam9pbignIDxzcGFuIGNsYXNzPVwiY2hlbS1wbHVzXCI+Kzwvc3Bhbj4gJyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXREZWx0YUgodmFsdWU6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmICh2YWx1ZSA+IDApIHJldHVybiBgKyR7dmFsdWV9IGtKYDtcbiAgaWYgKHZhbHVlIDwgMCkgcmV0dXJuIGBcdTIyMTIke01hdGguYWJzKHZhbHVlKX0ga0pgO1xuICByZXR1cm4gYDAga0pgO1xufVxuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0NhcmJvbiBSaWRnZSBUcmFpbCcsXG4gICAgc3VidGl0bGU6ICdTdXJ2ZXkgSSBcdTIwMjIgUmV2ZXJzaW5nICYgU2NhbGluZycsXG4gICAgZWxldmF0aW9uTGFiZWw6ICdcdTAzOTRIIFRyYWlsOiBcdTIyMTIyMjEga0onLFxuICAgIHRhcmdldFJlYWN0YW50czogW1xuICAgICAgeyBpZDogJ0MocyknLCBjb2VmZjogMiB9LFxuICAgICAgeyBpZDogJ08yKGcpJywgY29lZmY6IDEgfSxcbiAgICBdLFxuICAgIHRhcmdldFByb2R1Y3RzOiBbeyBpZDogJ0NPKGcpJywgY29lZmY6IDIgfV0sXG4gICAgdGFyZ2V0RGVsdGFIOiAtMjIxLFxuICAgIHNsb3RDb3VudDogMixcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2wxX2MxJyxcbiAgICAgICAgY29kZTogJ0RFVE9VUiBBJyxcbiAgICAgICAgdGl0bGU6ICdDb21wbGV0ZSBDYXJib24gQ29tYnVzdGlvbicsXG4gICAgICAgIHJlYWN0YW50czogW1xuICAgICAgICAgIHsgaWQ6ICdDKHMpJywgY29lZmY6IDEgfSxcbiAgICAgICAgICB7IGlkOiAnTzIoZyknLCBjb2VmZjogMSB9LFxuICAgICAgICBdLFxuICAgICAgICBwcm9kdWN0czogW3sgaWQ6ICdDTzIoZyknLCBjb2VmZjogMSB9XSxcbiAgICAgICAgZGVsdGFIOiAtMzk0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMV9jMicsXG4gICAgICAgIGNvZGU6ICdERVRPVVIgQicsXG4gICAgICAgIHRpdGxlOiAnQ2FyYm9uIE1vbm94aWRlIE94aWRhdGlvbicsXG4gICAgICAgIHJlYWN0YW50czogW1xuICAgICAgICAgIHsgaWQ6ICdDTyhnKScsIGNvZWZmOiAyIH0sXG4gICAgICAgICAgeyBpZDogJ08yKGcpJywgY29lZmY6IDEgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcHJvZHVjdHM6IFt7IGlkOiAnQ08yKGcpJywgY29lZmY6IDIgfV0sXG4gICAgICAgIGRlbHRhSDogLTU2NyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBuZXV0cmFsaXplcnM6IDAsXG4gICAgZ2x5cGhzOiAwLFxuICAgIHJpdmFsRW5hYmxlZDogZmFsc2UsXG4gICAgcml2YWxJbnRlcnZhbFNlYzogMCxcbiAgICBoaW50OiAnUGxhY2UgYm90aCBkZXRvdXJzLCBzY2FsZSBEZXRvdXIgQSB0byBcdTAwRDcyLCBhbmQgRmxpcCBEZXRvdXIgQiBzbyAyIENPXHUyMDgyKGcpIGNhbmNlbHMgb3V0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnU3VsZnVyIFNwaXJlIEFzY2VudCcsXG4gICAgc3VidGl0bGU6ICdTdXJ2ZXkgSUkgXHUyMDIyIFZvbGF0aWxlIEZ1bWVzJyxcbiAgICBlbGV2YXRpb25MYWJlbDogJ1x1MDM5NEggVHJhaWw6IFx1MjIxMjc5MiBrSicsXG4gICAgdGFyZ2V0UmVhY3RhbnRzOiBbXG4gICAgICB7IGlkOiAnUyhzKScsIGNvZWZmOiAyIH0sXG4gICAgICB7IGlkOiAnTzIoZyknLCBjb2VmZjogMyB9LFxuICAgIF0sXG4gICAgdGFyZ2V0UHJvZHVjdHM6IFt7IGlkOiAnU08zKGcpJywgY29lZmY6IDIgfV0sXG4gICAgdGFyZ2V0RGVsdGFIOiAtNzkyLFxuICAgIHNsb3RDb3VudDogMixcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2wyX2MxJyxcbiAgICAgICAgY29kZTogJ0RFVE9VUiBBJyxcbiAgICAgICAgdGl0bGU6ICdTdWxmdXIgRGlveGlkZSBSb2FzdGluZycsXG4gICAgICAgIHJlYWN0YW50czogW1xuICAgICAgICAgIHsgaWQ6ICdTKHMpJywgY29lZmY6IDEgfSxcbiAgICAgICAgICB7IGlkOiAnTzIoZyknLCBjb2VmZjogMSB9LFxuICAgICAgICBdLFxuICAgICAgICBwcm9kdWN0czogW3sgaWQ6ICdTTzIoZyknLCBjb2VmZjogMSB9XSxcbiAgICAgICAgZGVsdGFIOiAtMjk3LFxuICAgICAgICB2b2xhdGlsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDJfYzInLFxuICAgICAgICBjb2RlOiAnREVUT1VSIEInLFxuICAgICAgICB0aXRsZTogJ1N1bGZ1ciBUcmlveGlkZSBUaGVybWFsIFNwbGl0JyxcbiAgICAgICAgcmVhY3RhbnRzOiBbeyBpZDogJ1NPMyhnKScsIGNvZWZmOiAyIH1dLFxuICAgICAgICBwcm9kdWN0czogW1xuICAgICAgICAgIHsgaWQ6ICdTTzIoZyknLCBjb2VmZjogMiB9LFxuICAgICAgICAgIHsgaWQ6ICdPMihnKScsIGNvZWZmOiAxIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGRlbHRhSDogMTk4LFxuICAgICAgfSxcbiAgICBdLFxuICAgIG5ldXRyYWxpemVyczogMixcbiAgICBnbHlwaHM6IDAsXG4gICAgcml2YWxFbmFibGVkOiBmYWxzZSxcbiAgICByaXZhbEludGVydmFsU2VjOiAwLFxuICAgIGhpbnQ6ICdEcm9wIGEgTmV1dHJhbGl6ZXIgb24gdGhlIFZvbGF0aWxlIHN1bGZ1ciBzdGVwIHRvIGFic29yYiBmdW1lcywgc2NhbGUgRGV0b3VyIEEgdG8gXHUwMEQ3MiwgYW5kIEZsaXAgRGV0b3VyIEIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdFdGhlbmUgUmlkZ2UgQ3Jvc3NpbmcnLFxuICAgIHN1YnRpdGxlOiAnU3VydmV5IElJSSBcdTIwMjIgUml2YWwgQ2FydGVsIFNhYm90YWdlJyxcbiAgICBlbGV2YXRpb25MYWJlbDogJ1x1MDM5NEggVHJhaWw6ICs1MiBrSicsXG4gICAgdGFyZ2V0UmVhY3RhbnRzOiBbXG4gICAgICB7IGlkOiAnQyhzKScsIGNvZWZmOiAyIH0sXG4gICAgICB7IGlkOiAnSDIoZyknLCBjb2VmZjogMiB9LFxuICAgIF0sXG4gICAgdGFyZ2V0UHJvZHVjdHM6IFt7IGlkOiAnQzJINChnKScsIGNvZWZmOiAxIH1dLFxuICAgIHRhcmdldERlbHRhSDogNTIsXG4gICAgc2xvdENvdW50OiAzLFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDNfYzEnLFxuICAgICAgICBjb2RlOiAnREVUT1VSIEEnLFxuICAgICAgICB0aXRsZTogJ0dyYXBoaXRlIE94aWRhdGlvbicsXG4gICAgICAgIHJlYWN0YW50czogW1xuICAgICAgICAgIHsgaWQ6ICdDKHMpJywgY29lZmY6IDEgfSxcbiAgICAgICAgICB7IGlkOiAnTzIoZyknLCBjb2VmZjogMSB9LFxuICAgICAgICBdLFxuICAgICAgICBwcm9kdWN0czogW3sgaWQ6ICdDTzIoZyknLCBjb2VmZjogMSB9XSxcbiAgICAgICAgZGVsdGFIOiAtMzk0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsM19jMicsXG4gICAgICAgIGNvZGU6ICdERVRPVVIgQicsXG4gICAgICAgIHRpdGxlOiAnSHlkcm9nZW4gQ29uZGVuc2F0aW9uJyxcbiAgICAgICAgcmVhY3RhbnRzOiBbXG4gICAgICAgICAgeyBpZDogJ0gyKGcpJywgY29lZmY6IDIgfSxcbiAgICAgICAgICB7IGlkOiAnTzIoZyknLCBjb2VmZjogMSB9LFxuICAgICAgICBdLFxuICAgICAgICBwcm9kdWN0czogW3sgaWQ6ICdIMk8obCknLCBjb2VmZjogMiB9XSxcbiAgICAgICAgZGVsdGFIOiAtNTcyLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsM19jMycsXG4gICAgICAgIGNvZGU6ICdERVRPVVIgQycsXG4gICAgICAgIHRpdGxlOiAnRXRoZW5lIENvbWJ1c3Rpb24nLFxuICAgICAgICByZWFjdGFudHM6IFtcbiAgICAgICAgICB7IGlkOiAnQzJINChnKScsIGNvZWZmOiAxIH0sXG4gICAgICAgICAgeyBpZDogJ08yKGcpJywgY29lZmY6IDMgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcHJvZHVjdHM6IFtcbiAgICAgICAgICB7IGlkOiAnQ08yKGcpJywgY29lZmY6IDIgfSxcbiAgICAgICAgICB7IGlkOiAnSDJPKGwpJywgY29lZmY6IDIgfSxcbiAgICAgICAgXSxcbiAgICAgICAgZGVsdGFIOiAtMTQxMixcbiAgICAgIH0sXG4gICAgXSxcbiAgICBuZXV0cmFsaXplcnM6IDEsXG4gICAgZ2x5cGhzOiAyLFxuICAgIHJpdmFsRW5hYmxlZDogdHJ1ZSxcbiAgICByaXZhbEludGVydmFsU2VjOiAxMixcbiAgICBoaW50OiAnVXNlIFByb3RlY3RpdmUgR2x5cGhzIHRvIHNoaWVsZCBrZXkgc3RlcHMgZnJvbSB0aGUgUml2YWwgQ2FydGVsLiBTY2FsZSBEZXRvdXIgQSBcdTAwRDcyLCBrZWVwIEIgXHUwMEQ3MSwgYW5kIEZsaXAgQy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJ09zdHdhbGQgVmFsbGV5IENpcmN1aXQnLFxuICAgIHN1YnRpdGxlOiAnU3VydmV5IElWIFx1MjAyMiBGdW1lcyAmIFJpdmFsIEFnZW50cycsXG4gICAgZWxldmF0aW9uTGFiZWw6ICdcdTAzOTRIIFRyYWlsOiBcdTIyMTI5MDYga0onLFxuICAgIHRhcmdldFJlYWN0YW50czogW1xuICAgICAgeyBpZDogJ05IMyhnKScsIGNvZWZmOiA0IH0sXG4gICAgICB7IGlkOiAnTzIoZyknLCBjb2VmZjogNSB9LFxuICAgIF0sXG4gICAgdGFyZ2V0UHJvZHVjdHM6IFtcbiAgICAgIHsgaWQ6ICdOTyhnKScsIGNvZWZmOiA0IH0sXG4gICAgICB7IGlkOiAnSDJPKGcpJywgY29lZmY6IDYgfSxcbiAgICBdLFxuICAgIHRhcmdldERlbHRhSDogLTkwNixcbiAgICBzbG90Q291bnQ6IDMsXG4gICAgY2FyZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNF9jMScsXG4gICAgICAgIGNvZGU6ICdERVRPVVIgQScsXG4gICAgICAgIHRpdGxlOiAnQW1tb25pYSBTeW50aGVzaXMnLFxuICAgICAgICByZWFjdGFudHM6IFtcbiAgICAgICAgICB7IGlkOiAnTjIoZyknLCBjb2VmZjogMSB9LFxuICAgICAgICAgIHsgaWQ6ICdIMihnKScsIGNvZWZmOiAzIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHByb2R1Y3RzOiBbeyBpZDogJ05IMyhnKScsIGNvZWZmOiAyIH1dLFxuICAgICAgICBkZWx0YUg6IC05MixcbiAgICAgICAgdm9sYXRpbGU6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w0X2MyJyxcbiAgICAgICAgY29kZTogJ0RFVE9VUiBCJyxcbiAgICAgICAgdGl0bGU6ICdOaXRyaWMgT3hpZGUgQXJjJyxcbiAgICAgICAgcmVhY3RhbnRzOiBbXG4gICAgICAgICAgeyBpZDogJ04yKGcpJywgY29lZmY6IDEgfSxcbiAgICAgICAgICB7IGlkOiAnTzIoZyknLCBjb2VmZjogMSB9LFxuICAgICAgICBdLFxuICAgICAgICBwcm9kdWN0czogW3sgaWQ6ICdOTyhnKScsIGNvZWZmOiAyIH1dLFxuICAgICAgICBkZWx0YUg6IDE4MSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDRfYzMnLFxuICAgICAgICBjb2RlOiAnREVUT1VSIEMnLFxuICAgICAgICB0aXRsZTogJ1N0ZWFtIEZvcm1hdGlvbicsXG4gICAgICAgIHJlYWN0YW50czogW1xuICAgICAgICAgIHsgaWQ6ICdIMihnKScsIGNvZWZmOiAyIH0sXG4gICAgICAgICAgeyBpZDogJ08yKGcpJywgY29lZmY6IDEgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcHJvZHVjdHM6IFt7IGlkOiAnSDJPKGcpJywgY29lZmY6IDIgfV0sXG4gICAgICAgIGRlbHRhSDogLTQ4NCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBuZXV0cmFsaXplcnM6IDIsXG4gICAgZ2x5cGhzOiAyLFxuICAgIHJpdmFsRW5hYmxlZDogdHJ1ZSxcbiAgICByaXZhbEludGVydmFsU2VjOiAxMCxcbiAgICBoaW50OiAnRmxpcCBEZXRvdXIgQSBhdCBcdTAwRDcyLCBzY2FsZSBEZXRvdXIgQiB0byBcdTAwRDcyLCBhbmQgc2NhbGUgRGV0b3VyIEMgdG8gXHUwMEQ3MyBzbyBOXHUyMDgyKGcpIGFuZCBIXHUyMDgyKGcpIGNhbmNlbCBjbGVhbmx5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnUHJvcGFuZSBTdW1taXQgVHJhdmVyc2UnLFxuICAgIHN1YnRpdGxlOiAnU3VydmV5IFYgXHUyMDIyIDQtU3RlcCBNYXN0ZXIgUm91dGUnLFxuICAgIGVsZXZhdGlvbkxhYmVsOiAnXHUwMzk0SCBUcmFpbDogXHUyMjEyMTA0IGtKJyxcbiAgICB0YXJnZXRSZWFjdGFudHM6IFtcbiAgICAgIHsgaWQ6ICdDKHMpJywgY29lZmY6IDMgfSxcbiAgICAgIHsgaWQ6ICdIMihnKScsIGNvZWZmOiA0IH0sXG4gICAgXSxcbiAgICB0YXJnZXRQcm9kdWN0czogW3sgaWQ6ICdDM0g4KGcpJywgY29lZmY6IDEgfV0sXG4gICAgdGFyZ2V0RGVsdGFIOiAtMTA0LFxuICAgIHNsb3RDb3VudDogNCxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2w1X2MxJyxcbiAgICAgICAgY29kZTogJ0RFVE9VUiBBJyxcbiAgICAgICAgdGl0bGU6ICdDYXJib24gT3hpZGF0aW9uJyxcbiAgICAgICAgcmVhY3RhbnRzOiBbXG4gICAgICAgICAgeyBpZDogJ0MocyknLCBjb2VmZjogMSB9LFxuICAgICAgICAgIHsgaWQ6ICdPMihnKScsIGNvZWZmOiAxIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHByb2R1Y3RzOiBbeyBpZDogJ0NPMihnKScsIGNvZWZmOiAxIH1dLFxuICAgICAgICBkZWx0YUg6IC0zOTQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w1X2MyJyxcbiAgICAgICAgY29kZTogJ0RFVE9VUiBCJyxcbiAgICAgICAgdGl0bGU6ICdWYXBvciBTeW50aGVzaXMnLFxuICAgICAgICByZWFjdGFudHM6IFtcbiAgICAgICAgICB7IGlkOiAnSDIoZyknLCBjb2VmZjogMiB9LFxuICAgICAgICAgIHsgaWQ6ICdPMihnKScsIGNvZWZmOiAxIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHByb2R1Y3RzOiBbeyBpZDogJ0gyTyhnKScsIGNvZWZmOiAyIH1dLFxuICAgICAgICBkZWx0YUg6IC00ODQsXG4gICAgICAgIHZvbGF0aWxlOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNV9jMycsXG4gICAgICAgIGNvZGU6ICdERVRPVVIgQycsXG4gICAgICAgIHRpdGxlOiAnV2F0ZXIgVmFwb3JpemF0aW9uJyxcbiAgICAgICAgcmVhY3RhbnRzOiBbeyBpZDogJ0gyTyhsKScsIGNvZWZmOiAyIH1dLFxuICAgICAgICBwcm9kdWN0czogW3sgaWQ6ICdIMk8oZyknLCBjb2VmZjogMiB9XSxcbiAgICAgICAgZGVsdGFIOiA4OCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDVfYzQnLFxuICAgICAgICBjb2RlOiAnREVUT1VSIEQnLFxuICAgICAgICB0aXRsZTogJ1Byb3BhbmUgQ29tYnVzdGlvbicsXG4gICAgICAgIHJlYWN0YW50czogW1xuICAgICAgICAgIHsgaWQ6ICdDM0g4KGcpJywgY29lZmY6IDEgfSxcbiAgICAgICAgICB7IGlkOiAnTzIoZyknLCBjb2VmZjogNSB9LFxuICAgICAgICBdLFxuICAgICAgICBwcm9kdWN0czogW1xuICAgICAgICAgIHsgaWQ6ICdDTzIoZyknLCBjb2VmZjogMyB9LFxuICAgICAgICAgIHsgaWQ6ICdIMk8obCknLCBjb2VmZjogNCB9LFxuICAgICAgICBdLFxuICAgICAgICBkZWx0YUg6IC0yMjIyLFxuICAgICAgICB2b2xhdGlsZTogdHJ1ZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBuZXV0cmFsaXplcnM6IDIsXG4gICAgZ2x5cGhzOiAzLFxuICAgIHJpdmFsRW5hYmxlZDogdHJ1ZSxcbiAgICByaXZhbEludGVydmFsU2VjOiA5LjUsXG4gICAgaGludDogJ1NjYWxlIEEgXHUwMEQ3MywgQiBcdTAwRDcyLCBGbGlwIEMgXHUwMEQ3MiAoY29uZGVuc2luZyBzdGVhbSB0byBsaXF1aWQpLCBhbmQgRmxpcCBEIFx1MDBENzEgdG8gY2FuY2VsIE9cdTIwODIsIENPXHUyMDgyLCBIXHUyMDgyTyhnKSwgYW5kIEhcdTIwODJPKGwpLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2VudGhhbHB5X3BhdGh3YXlfcGxhbm5lcl92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGNvbXBsZXRlZExldmVsczogW10sXG4gIGJlc3RTY29yZXM6IHt9LFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBwYXJzZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdykgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRMZXZlbHM6IFtdLCBiZXN0U2NvcmVzOiB7fSB9O1xuICB0cnkge1xuICAgIGNvbnN0IG9iaiA9IHR5cGVvZiByYXcgPT09ICdzdHJpbmcnID8gSlNPTi5wYXJzZShyYXcpIDogcmF3O1xuICAgIGlmICh0eXBlb2Ygb2JqICE9PSAnb2JqZWN0JyB8fCBvYmogPT09IG51bGwpIHtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgY29tcGxldGVkTGV2ZWxzOiBbXSwgYmVzdFNjb3Jlczoge30gfTtcbiAgICB9XG4gICAgY29uc3QgcmVjID0gb2JqIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICAgIHJldHVybiB7XG4gICAgICBjb21wbGV0ZWRMZXZlbHM6IEFycmF5LmlzQXJyYXkocmVjLmNvbXBsZXRlZExldmVscylcbiAgICAgICAgPyByZWMuY29tcGxldGVkTGV2ZWxzLmZpbHRlcigobik6IG4gaXMgbnVtYmVyID0+IHR5cGVvZiBuID09PSAnbnVtYmVyJylcbiAgICAgICAgOiBbXSxcbiAgICAgIGJlc3RTY29yZXM6XG4gICAgICAgIHR5cGVvZiByZWMuYmVzdFNjb3JlcyA9PT0gJ29iamVjdCcgJiYgcmVjLmJlc3RTY29yZXMgIT09IG51bGxcbiAgICAgICAgICA/IChyZWMuYmVzdFNjb3JlcyBhcyBSZWNvcmQ8bnVtYmVyLCBudW1iZXI+KVxuICAgICAgICAgIDoge30sXG4gICAgICBtdXRlZDogdHlwZW9mIHJlYy5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gcmVjLm11dGVkIDogZmFsc2UsXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRMZXZlbHM6IFtdLCBiZXN0U2NvcmVzOiB7fSB9O1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldChTVE9SQUdFX0tFWSksXG4gICAgICAgIG5ldyBQcm9taXNlPHVuZGVmaW5lZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZSh1bmRlZmluZWQpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJlc3VsdCAhPT0gdW5kZWZpbmVkKSByZXR1cm4gcGFyc2VTYXZlKHJlc3VsdCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWwgZmFsbGJhY2tcbiAgICB9XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IGxvY2FsID0gd2luZG93LmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKGxvY2FsKSByZXR1cm4gcGFyc2VTYXZlKGxvY2FsKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBTZWN1cml0eUVycm9yXG4gIH1cblxuICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICByZXR1cm4gcGFyc2VTYXZlKG1lbSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KGRhdGEpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuXG4gIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHZvaWQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGRhdGEpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCBiYWNrIGJlbG93XG4gICAgfVxuICB9XG5cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlPy5zZXRJdGVtKFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIFNlY3VyaXR5RXJyb3IgaW4gc2FuZGJveGVkIGlmcmFtZVxuICB9XG59XG4iLCAiaW1wb3J0IHsgU291bmRNYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBTbG90VmlzdWFsSW5mbywgVGFibGV0b3BDYW52YXNGWCB9IGZyb20gJy4vY2FudmFzRngnO1xuaW1wb3J0IHsgY29tcHV0ZU5ldFRhbGx5LCBnZXRTY2FsZWRSZWFjdGlvbiB9IGZyb20gJy4vY2hlbWlzdHJ5JztcbmltcG9ydCB7XG4gIGZvcm1hdERlbHRhSCxcbiAgZm9ybWF0Rm9ybXVsYUhUTUwsXG4gIGZvcm1hdFNpZGVIVE1MLFxuICBMRVZFTFMsXG59IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBEcmFnU2VsZWN0aW9uLFxuICBHYW1lSGFuZGxlLFxuICBMZXZlbERlZixcbiAgTmV0VGFsbHksXG4gIFBsYWNlZENhcmQsXG4gIFNhYm90YWdlVGFyZ2V0LFxuICBTYXZlRGF0YSxcbiAgU2NyZWVuU3RhdGUsXG4gIFV0aWxpdHlLaW5kLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEVudGhhbHB5R2FtZSB7XG4gIHByaXZhdGUgZng6IFRhYmxldG9wQ2FudmFzRlg7XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kTWFuYWdlcjtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IGNvbXBsZXRlZExldmVsczogW10sIGJlc3RTY29yZXM6IHt9LCBtdXRlZDogZmFsc2UgfTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbXVsdGlwbGllciA9IDMuMDtcbiAgcHJpdmF0ZSBsZXZlbEVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIG1vdmVzQ291bnQgPSAwO1xuXG4gIHByaXZhdGUgcGxhY2VkOiBQbGFjZWRDYXJkW10gPSBbXTtcbiAgcHJpdmF0ZSBuZXV0cmFsaXplcnNMZWZ0ID0gMDtcbiAgcHJpdmF0ZSBnbHlwaHNMZWZ0ID0gMDtcblxuICBwcml2YXRlIHJpdmFsQ29vbGRvd25TZWMgPSAwO1xuICBwcml2YXRlIHNhYm90YWdlVGFyZ2V0OiBTYWJvdGFnZVRhcmdldCB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgbGFzdENhbmNlbGxlZE1vbGVzID0gMDtcbiAgcHJpdmF0ZSBsYXN0VGFsbHk6IE5ldFRhbGx5O1xuXG4gIHByaXZhdGUgc2VsZWN0ZWQ6IERyYWdTZWxlY3Rpb24gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2luZzoge1xuICAgIHNlbGVjdGlvbjogRHJhZ1NlbGVjdGlvbjtcbiAgICBwb2ludGVySWQ6IG51bWJlcjtcbiAgICBzdGFydFg6IG51bWJlcjtcbiAgICBzdGFydFk6IG51bWJlcjtcbiAgICBtb3ZlZDogYm9vbGVhbjtcbiAgICBnaG9zdEVsOiBIVE1MRWxlbWVudCB8IG51bGw7XG4gIH0gfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHNob3dIaW50ID0gZmFsc2U7XG4gIHByaXZhdGUgc2hvd0hlbHAgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaG93TGV2ZWxNb2RhbCA9IGZhbHNlO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbEJhZGdlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlVmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11bHRWYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkVsOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0YXJnZXRFcUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0YXJnZXREZWx0YUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0YXJnZXRTdGF0dXNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGFyZ2V0Q2FyZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBib2FyZEdyaWRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbmV0RXFFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbmV0RGVsdGFFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FuY2VsbGVkTGlzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0cmF5Q2FyZHNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGludEJhckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZU1vZGFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhlbHBNb2RhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbE1vZGFsRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYm91bmRSZXNpemU6ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgYm91bmRLZXlEb3duOiAoZTogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZFBvaW50ZXJNb3ZlOiAoZTogUG9pbnRlckV2ZW50KSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kUG9pbnRlclVwOiAoZTogUG9pbnRlckV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib2FyZC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmZ4ID0gbmV3IFRhYmxldG9wQ2FudmFzRlgoY2FudmFzKTtcbiAgICB0aGlzLnNvdW5kID0gbmV3IFNvdW5kTWFuYWdlcihmYWxzZSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLXVpJykhO1xuICAgIHRoaXMubGV2ZWxCYWRnZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1uYW1lJykhO1xuICAgIHRoaXMuc2NvcmVWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5tdWx0VmFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW11bHQnKSE7XG4gICAgdGhpcy5tdXRlQnRuRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRhcmdldEVxRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LWVxJykhO1xuICAgIHRoaXMudGFyZ2V0RGVsdGFFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtZGVsdGEnKSE7XG4gICAgdGhpcy50YXJnZXRTdGF0dXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtc3RhdHVzJykhO1xuICAgIHRoaXMudGFyZ2V0Q2FyZEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC1iYW5uZXInKSE7XG4gICAgdGhpcy5ib2FyZEdyaWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXRod2F5LWJvYXJkJykhO1xuICAgIHRoaXMubmV0RXFFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCduZXQtZXEnKSE7XG4gICAgdGhpcy5uZXREZWx0YUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25ldC1kZWx0YScpITtcbiAgICB0aGlzLmNhbmNlbGxlZExpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYW5jZWxsZWQtcGlsbHMnKSE7XG4gICAgdGhpcy50cmF5Q2FyZHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXRyYXknKSE7XG4gICAgdGhpcy5oaW50QmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1iYW5uZXInKSE7XG4gICAgdGhpcy5jb21wbGV0ZU1vZGFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtbW9kYWwnKSE7XG4gICAgdGhpcy5oZWxwTW9kYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWxwLW1vZGFsJykhO1xuICAgIHRoaXMubGV2ZWxNb2RhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLW1vZGFsJykhO1xuXG4gICAgdGhpcy5sYXN0VGFsbHkgPSBjb21wdXRlTmV0VGFsbHkoTEVWRUxTWzBdLCBbXSk7XG5cbiAgICB0aGlzLmJvdW5kUmVzaXplID0gKCkgPT4gdGhpcy5meC5yZXNpemUoKTtcbiAgICB0aGlzLmJvdW5kS2V5RG93biA9IChlKSA9PiB0aGlzLmhhbmRsZUtleURvd24oZSk7XG4gICAgdGhpcy5ib3VuZFBvaW50ZXJNb3ZlID0gKGUpID0+IHRoaXMuaGFuZGxlUG9pbnRlck1vdmUoZSk7XG4gICAgdGhpcy5ib3VuZFBvaW50ZXJVcCA9IChlKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJVcChlKTtcblxuICAgIHRoaXMuYmluZFN0YXRpY0V2ZW50cygpO1xuICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzcyBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBsb2FkU2F2ZURhdGEoKS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHNhdmVkO1xuICAgICAgdGhpcy5zb3VuZC5zZXRNdXRlZChzYXZlZC5tdXRlZCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICAgIHRoaXMucmVuZGVyTGV2ZWxNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMubG9vcCh0aGlzLmxhc3RUaW1lKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0IGxldmVsKCk6IExldmVsRGVmIHtcbiAgICByZXR1cm4gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5ib3VuZEtleURvd24pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIHRoaXMuYm91bmRQb2ludGVyTW92ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHRoaXMuYm91bmRQb2ludGVyVXApO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgdGhpcy5ib3VuZFBvaW50ZXJVcCk7XG5cbiAgICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV90YXAnKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKDApO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1sZXZlbHMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV90YXAnKTtcbiAgICAgIHRoaXMub3BlbkxldmVsTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtZ3VpZGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV90YXAnKTtcbiAgICAgIHRoaXMudG9nZ2xlSGVscCh0cnVlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV2ZWxzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV90YXAnKTtcbiAgICAgIHRoaXMub3BlbkxldmVsTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGludCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWlfdGFwJyk7XG4gICAgICB0aGlzLnNob3dIaW50ID0gIXRoaXMuc2hvd0hpbnQ7XG4gICAgICB0aGlzLnJlbmRlckhpbnRCYXIoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpX3RhcCcpO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCB0cnVlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWlfdGFwJyk7XG4gICAgICB0aGlzLnRvZ2dsZUhlbHAodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWhlbHAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpX3RhcCcpO1xuICAgICAgdGhpcy50b2dnbGVIZWxwKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtbGV2ZWxzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV90YXAnKTtcbiAgICAgIHRoaXMuY2xvc2VMZXZlbE1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG5FbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICBpZiAoIW11dGVkKSB0aGlzLnNvdW5kLnBsYXkoJ3VpX3RhcCcpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV90YXAnKTtcbiAgICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXggKyAxLCB0cnVlKTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxvYWRMZXZlbCgwLCB0cnVlKTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktbGV2ZWwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpX3RhcCcpO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCB0cnVlKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2xldmVsX2NvbXBsZXRlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCA/IHRoaXMubGV2ZWxJbmRleCArIDEgOiAwO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwobmV4dCwgdHJ1ZSk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWQgPSBudWxsO1xuICAgICAgdGhpcy50b2dnbGVIZWxwKGZhbHNlKTtcbiAgICAgIHRoaXMuY2xvc2VMZXZlbE1vZGFsKCk7XG4gICAgICB0aGlzLnJlbmRlclRyYXkoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdyJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIHRydWUpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ2gnICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2hvd0hpbnQgPSAhdGhpcy5zaG93SGludDtcbiAgICAgIHRoaXMucmVuZGVySGludEJhcigpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ20nKSB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZShsZXZlbElkeCA9IDApOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNob3dIZWxwID0gZmFsc2U7XG4gICAgdGhpcy5zaG93TGV2ZWxNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMubG9hZExldmVsKGxldmVsSWR4LCB0cnVlKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHVibGljIGxvYWRMZXZlbChpZHg6IG51bWJlciwgcmVuZGVyID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpZHgpKTtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmxldmVsO1xuICAgIHRoaXMucGxhY2VkID0gW107XG4gICAgdGhpcy5uZXV0cmFsaXplcnNMZWZ0ID0gbHZsLm5ldXRyYWxpemVycztcbiAgICB0aGlzLmdseXBoc0xlZnQgPSBsdmwuZ2x5cGhzO1xuICAgIHRoaXMubXVsdGlwbGllciA9IDMuMDtcbiAgICB0aGlzLmxldmVsRWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy5tb3Zlc0NvdW50ID0gMDtcbiAgICB0aGlzLmxhc3RDYW5jZWxsZWRNb2xlcyA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgdGhpcy5zaG93SGludCA9IGZhbHNlO1xuICAgIHRoaXMuc2Fib3RhZ2VUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMucml2YWxDb29sZG93blNlYyA9IGx2bC5yaXZhbEVuYWJsZWQgPyBNYXRoLm1heCg3LCBsdmwucml2YWxJbnRlcnZhbFNlYyAqIDAuNzUpIDogMDtcblxuICAgIHRoaXMubGFzdFRhbGx5ID0gY29tcHV0ZU5ldFRhbGx5KGx2bCwgdGhpcy5wbGFjZWQpO1xuICAgIGlmIChyZW5kZXIpIHtcbiAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZXN1bWUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgcmF3RHQgPSAobm93IC0gdGhpcy5sYXN0VGltZSkgLyAxMDAwO1xuICAgIHRoaXMubGFzdFRpbWUgPSBub3c7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCByYXdEdCkpO1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2hvd0hlbHAgJiYgIXRoaXMuc2hvd0xldmVsTW9kYWwpIHtcbiAgICAgIHRoaXMubGV2ZWxFbGFwc2VkU2VjICs9IGR0O1xuICAgICAgdGhpcy51cGRhdGVWb2xhdGlsZXMoZHQpO1xuICAgICAgdGhpcy51cGRhdGVSaXZhbFNhYm90YWdlKGR0KTtcbiAgICB9XG5cbiAgICBjb25zdCBzbG90VmlzdWFscyA9IHRoaXMuY29sbGVjdFNsb3RWaXN1YWxzKCk7XG4gICAgdGhpcy5meC51cGRhdGUoZHQsIHNsb3RWaXN1YWxzKTtcbiAgICB0aGlzLmZ4LnJlbmRlcihzbG90VmlzdWFscyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVZvbGF0aWxlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGZ1bWluZ0NvdW50ID0gMDtcbiAgICBsZXQgdWlOZWVkc1N0YWJpbGl0eVVwZGF0ZSA9IGZhbHNlO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGxhY2VkKSB7XG4gICAgICBjb25zdCBkZWYgPSB0aGlzLmxldmVsLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IHAuY2FyZElkKTtcbiAgICAgIGlmICghZGVmPy52b2xhdGlsZSB8fCBwLm5ldXRyYWxpemVkKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgcHJldiA9IHAuc3RhYmlsaXR5O1xuICAgICAgcC5zdGFiaWxpdHkgPSBNYXRoLm1heCgwLCBwLnN0YWJpbGl0eSAtIGR0ICogNC4yKTtcbiAgICAgIGlmIChNYXRoLmZsb29yKHByZXYpICE9PSBNYXRoLmZsb29yKHAuc3RhYmlsaXR5KSkge1xuICAgICAgICB1aU5lZWRzU3RhYmlsaXR5VXBkYXRlID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChwLnN0YWJpbGl0eSA8IDY4KSB7XG4gICAgICAgIGZ1bWluZ0NvdW50Kys7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGZ1bWluZ0NvdW50ID4gMCkge1xuICAgICAgY29uc3QgcHJldk11bHQgPSBNYXRoLnJvdW5kKHRoaXMubXVsdGlwbGllciAqIDEwKTtcbiAgICAgIHRoaXMubXVsdGlwbGllciA9IE1hdGgubWF4KDEuMCwgdGhpcy5tdWx0aXBsaWVyIC0gZHQgKiAwLjA4ICogZnVtaW5nQ291bnQpO1xuICAgICAgaWYgKE1hdGgucm91bmQodGhpcy5tdWx0aXBsaWVyICogMTApICE9PSBwcmV2TXVsdCkge1xuICAgICAgICB0aGlzLnJlbmRlckh1ZE51bWJlcnMoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodWlOZWVkc1N0YWJpbGl0eVVwZGF0ZSkge1xuICAgICAgdGhpcy51cGRhdGVTbG90U3RhYmlsaXR5QmFycygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUml2YWxTYWJvdGFnZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxldmVsLnJpdmFsRW5hYmxlZCkgcmV0dXJuO1xuXG4gICAgLy8gQWN0aXZlIGNvdW50ZG93biBvbiBhIHRhcmdldGVkIHNsb3RcbiAgICBpZiAodGhpcy5zYWJvdGFnZVRhcmdldCkge1xuICAgICAgY29uc3QgdGFyZ2V0UGxhY2VkID0gdGhpcy5wbGFjZWQuZmluZChcbiAgICAgICAgKHApID0+IHAuc2xvdEluZGV4ID09PSB0aGlzLnNhYm90YWdlVGFyZ2V0IS5zbG90SW5kZXhcbiAgICAgICk7XG4gICAgICBpZiAoIXRhcmdldFBsYWNlZCB8fCB0YXJnZXRQbGFjZWQuc2Fib3RhZ2VkKSB7XG4gICAgICAgIHRoaXMuc2Fib3RhZ2VUYXJnZXQgPSBudWxsO1xuICAgICAgICB0aGlzLnJpdmFsQ29vbGRvd25TZWMgPSB0aGlzLmxldmVsLnJpdmFsSW50ZXJ2YWxTZWM7XG4gICAgICAgIHRoaXMucmVuZGVyQm9hcmQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGFyZ2V0UGxhY2VkLnNoaWVsZGVkKSB7XG4gICAgICAgIC8vIFNoaWVsZCBkZWZsZWN0ZWQgaXQhXG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0U2xvdENlbnRlcih0YXJnZXRQbGFjZWQuc2xvdEluZGV4KTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCdnbHlwaCcpO1xuICAgICAgICB0aGlzLmZ4LnNwYXduQnVyc3QocG9zLngsIHBvcy55LCAnI0M1OTMzOScsIDE4KTtcbiAgICAgICAgdGhpcy5meC5zcGF3blBvcHVwKHBvcy54LCBwb3MueSAtIDI0LCAnU0FCT1RBR0UgREVGTEVDVEVEIScsICcjOUE2QjFFJywgJyNGRkY4RTcnLCAnKzE1MCBwdHMnKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICAgIHRoaXMuc2Fib3RhZ2VUYXJnZXQgPSBudWxsO1xuICAgICAgICB0aGlzLnJpdmFsQ29vbGRvd25TZWMgPSB0aGlzLmxldmVsLnJpdmFsSW50ZXJ2YWxTZWM7XG4gICAgICAgIHRoaXMucmVuZGVySHVkTnVtYmVycygpO1xuICAgICAgICB0aGlzLnJlbmRlckJvYXJkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcHJldlNlYyA9IE1hdGguY2VpbCh0aGlzLnNhYm90YWdlVGFyZ2V0LnJlbWFpbmluZ1NlYyk7XG4gICAgICB0aGlzLnNhYm90YWdlVGFyZ2V0LnJlbWFpbmluZ1NlYyAtPSBkdDtcbiAgICAgIGNvbnN0IG5leHRTZWMgPSBNYXRoLmNlaWwodGhpcy5zYWJvdGFnZVRhcmdldC5yZW1haW5pbmdTZWMpO1xuXG4gICAgICBpZiAodGhpcy5zYWJvdGFnZVRhcmdldC5yZW1haW5pbmdTZWMgPD0gMCkge1xuICAgICAgICAvLyBTYWJvdGFnZSBzdHJpa2VzIVxuICAgICAgICB0YXJnZXRQbGFjZWQuc2Fib3RhZ2VkID0gdHJ1ZTtcbiAgICAgICAgLy8gU2NyYW1ibGUgZmxpcC9tdWx0aXBsaWVyIHRvIGZvcmNlIGF0dGVudGlvblxuICAgICAgICB0YXJnZXRQbGFjZWQuZmxpcHBlZCA9ICF0YXJnZXRQbGFjZWQuZmxpcHBlZDtcbiAgICAgICAgdGhpcy5tdWx0aXBsaWVyID0gTWF0aC5tYXgoMS4wLCB0aGlzLm11bHRpcGxpZXIgLSAwLjMpO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNsb3RDZW50ZXIodGFyZ2V0UGxhY2VkLnNsb3RJbmRleCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnc2Fib3RhZ2VfaGl0Jyk7XG4gICAgICAgIHRoaXMuZnguc3Bhd25CdXJzdChwb3MueCwgcG9zLnksICcjQjgzQjJFJywgMTYpO1xuICAgICAgICB0aGlzLmZ4LnNwYXduUG9wdXAocG9zLngsIHBvcy55IC0gMjQsICdSSVZBTCBTQUJPVEFHRSEnLCAnIzlFMkEyMCcsICcjRkNFQ0U5JywgJ1RhcCBzZWFsIHRvIGJyZWFrJyk7XG4gICAgICAgIHRoaXMuc2Fib3RhZ2VUYXJnZXQgPSBudWxsO1xuICAgICAgICB0aGlzLnJpdmFsQ29vbGRvd25TZWMgPSB0aGlzLmxldmVsLnJpdmFsSW50ZXJ2YWxTZWMgKyAyO1xuICAgICAgICB0aGlzLnJlY2FsY3VsYXRlVGFsbHkoZmFsc2UpO1xuICAgICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgICAgfSBlbHNlIGlmIChwcmV2U2VjICE9PSBuZXh0U2VjKSB7XG4gICAgICAgIHRoaXMudXBkYXRlU2Fib3RhZ2VDb3VudGRvd25CYWRnZXMoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDb29sZG93biB1bnRpbCBuZXh0IHJpdmFsIGF0dGVtcHRcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gdGhpcy5wbGFjZWQuZmlsdGVyKChwKSA9PiAhcC5zYWJvdGFnZWQgJiYgIXAuc2hpZWxkZWQpO1xuICAgIGlmIChjYW5kaWRhdGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5yaXZhbENvb2xkb3duU2VjIC09IGR0O1xuICAgIGlmICh0aGlzLnJpdmFsQ29vbGRvd25TZWMgPD0gMCkge1xuICAgICAgY29uc3QgY2hvc2VuID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgICAgdGhpcy5zYWJvdGFnZVRhcmdldCA9IHtcbiAgICAgICAgc2xvdEluZGV4OiBjaG9zZW4uc2xvdEluZGV4LFxuICAgICAgICByZW1haW5pbmdTZWM6IDcuMCxcbiAgICAgICAgdG90YWxTZWM6IDcuMCxcbiAgICAgIH07XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3NhYm90YWdlX3dhcm4nKTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0U2xvdENlbnRlcihjaG9zZW4uc2xvdEluZGV4KTtcbiAgICAgIHRoaXMuZnguc3Bhd25Qb3B1cChwb3MueCwgcG9zLnkgLSAzMCwgJ1JJVkFMIFRBUkdFVElORyEnLCAnIzlFMkEyMCcsICcjRkNFQ0U5JywgJ0Ryb3AgUHJvdGVjdGl2ZSBHbHlwaCcpO1xuICAgICAgdGhpcy5yZW5kZXJCb2FyZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2xvdENlbnRlcihzbG90SW5kZXg6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgZWwgPSB0aGlzLmJvYXJkR3JpZEVsLnF1ZXJ5U2VsZWN0b3IoXG4gICAgICBgW2RhdGEtc2xvdC1pbmRleD1cIiR7c2xvdEluZGV4fVwiXWBcbiAgICApIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoIWVsKSByZXR1cm4geyB4OiB3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSwgeTogd2luZG93LmlubmVySGVpZ2h0ICogMC40NSB9O1xuICAgIGNvbnN0IHIgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICByZXR1cm4geyB4OiByLmxlZnQgKyByLndpZHRoICogMC41LCB5OiByLnRvcCArIHIuaGVpZ2h0ICogMC41IH07XG4gIH1cblxuICBwcml2YXRlIGNvbGxlY3RTbG90VmlzdWFscygpOiBTbG90VmlzdWFsSW5mb1tdIHtcbiAgICBjb25zdCBlbHMgPSB0aGlzLmJvYXJkR3JpZEVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1zbG90LWluZGV4XScpO1xuICAgIGNvbnN0IGxpc3Q6IFNsb3RWaXN1YWxJbmZvW10gPSBbXTtcbiAgICBlbHMuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlbC5kYXRhc2V0LnNsb3RJbmRleCk7XG4gICAgICBjb25zdCByID0gZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAoci53aWR0aCA9PT0gMCB8fCByLmhlaWdodCA9PT0gMCkgcmV0dXJuO1xuICAgICAgY29uc3QgcCA9IHRoaXMucGxhY2VkLmZpbmQoKGl0ZW0pID0+IGl0ZW0uc2xvdEluZGV4ID09PSBpZHgpO1xuICAgICAgY29uc3QgZGVmID0gcCA/IHRoaXMubGV2ZWwuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gcC5jYXJkSWQpIDogdW5kZWZpbmVkO1xuICAgICAgbGV0IGZ1bWVJbnRlbnNpdHkgPSAwO1xuICAgICAgaWYgKHAgJiYgZGVmPy52b2xhdGlsZSAmJiAhcC5uZXV0cmFsaXplZCAmJiBwLnN0YWJpbGl0eSA8IDcwKSB7XG4gICAgICAgIGZ1bWVJbnRlbnNpdHkgPSBNYXRoLm1pbigxLCAoNzAgLSBwLnN0YWJpbGl0eSkgLyA1NSk7XG4gICAgICB9XG4gICAgICBjb25zdCBzYWJvdGFnZVdhcm5pbmcgPVxuICAgICAgICB0aGlzLnNhYm90YWdlVGFyZ2V0ICYmIHRoaXMuc2Fib3RhZ2VUYXJnZXQuc2xvdEluZGV4ID09PSBpZHhcbiAgICAgICAgICA/IDEgLSB0aGlzLnNhYm90YWdlVGFyZ2V0LnJlbWFpbmluZ1NlYyAvIHRoaXMuc2Fib3RhZ2VUYXJnZXQudG90YWxTZWNcbiAgICAgICAgICA6IDA7XG4gICAgICBsaXN0LnB1c2goe1xuICAgICAgICBzbG90SW5kZXg6IGlkeCxcbiAgICAgICAgeDogci5sZWZ0ICsgci53aWR0aCAqIDAuNSxcbiAgICAgICAgeTogci50b3AgKyByLmhlaWdodCAqIDAuNSxcbiAgICAgICAgdzogci53aWR0aCxcbiAgICAgICAgaDogci5oZWlnaHQsXG4gICAgICAgIG9jY3VwaWVkOiBCb29sZWFuKHApLFxuICAgICAgICBmdW1lSW50ZW5zaXR5LFxuICAgICAgICBzaGllbGRlZDogQm9vbGVhbihwPy5zaGllbGRlZCksXG4gICAgICAgIHNhYm90YWdlV2FybmluZyxcbiAgICAgICAgc2Fib3RhZ2VkOiBCb29sZWFuKHA/LnNhYm90YWdlZCksXG4gICAgICB9KTtcbiAgICB9KTtcbiAgICByZXR1cm4gbGlzdDtcbiAgfVxuXG4gIC8vIC0tLSBDYXJkIEFjdGlvbnMgLS0tXG5cbiAgcHJpdmF0ZSBwbGFjZVJlYWN0aW9uQ2FyZChjYXJkSWQ6IHN0cmluZywgc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBsYWNlZC5zb21lKChwKSA9PiBwLmNhcmRJZCA9PT0gY2FyZElkKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBsYWNlZC5zb21lKChwKSA9PiBwLnNsb3RJbmRleCA9PT0gc2xvdEluZGV4KSkgcmV0dXJuO1xuXG4gICAgdGhpcy5wbGFjZWQucHVzaCh7XG4gICAgICBzbG90SW5kZXgsXG4gICAgICBjYXJkSWQsXG4gICAgICBmbGlwcGVkOiBmYWxzZSxcbiAgICAgIG11bHRpcGxpZXI6IDEsXG4gICAgICBzdGFiaWxpdHk6IDEwMCxcbiAgICAgIG5ldXRyYWxpemVkOiBmYWxzZSxcbiAgICAgIHNoaWVsZGVkOiBmYWxzZSxcbiAgICAgIHNhYm90YWdlZDogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy5tb3Zlc0NvdW50Kys7XG4gICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCdjYXJkX3BsYWNlJyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNsb3RDZW50ZXIoc2xvdEluZGV4KTtcbiAgICB0aGlzLmZ4LnNwYXduQnVyc3QocG9zLngsIHBvcy55LCAnI0I4ODYzQicsIDEwKTtcblxuICAgIHRoaXMucmVjYWxjdWxhdGVUYWxseSh0cnVlLCBwb3MueCwgcG9zLnkpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZVBsYWNlZENhcmQoc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGlkeCA9IHRoaXMucGxhY2VkLmZpbmRJbmRleCgocCkgPT4gcC5zbG90SW5kZXggPT09IHNsb3RJbmRleCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybjtcbiAgICBpZiAodGhpcy5wbGFjZWRbaWR4XS5zYWJvdGFnZWQpIHJldHVybjtcblxuICAgIHRoaXMucGxhY2VkLnNwbGljZShpZHgsIDEpO1xuICAgIGlmICh0aGlzLnNhYm90YWdlVGFyZ2V0Py5zbG90SW5kZXggPT09IHNsb3RJbmRleCkge1xuICAgICAgdGhpcy5zYWJvdGFnZVRhcmdldCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuc291bmQucGxheSgnY2FyZF9waWNrdXAnKTtcbiAgICB0aGlzLnJlY2FsY3VsYXRlVGFsbHkoZmFsc2UpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUZsaXAoc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHAgPSB0aGlzLnBsYWNlZC5maW5kKChpdGVtKSA9PiBpdGVtLnNsb3RJbmRleCA9PT0gc2xvdEluZGV4KTtcbiAgICBpZiAoIXAgfHwgcC5zYWJvdGFnZWQpIHJldHVybjtcblxuICAgIHAuZmxpcHBlZCA9ICFwLmZsaXBwZWQ7XG4gICAgdGhpcy5tb3Zlc0NvdW50Kys7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCdmbGlwJyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMCk7XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNsb3RDZW50ZXIoc2xvdEluZGV4KTtcbiAgICBjb25zdCBkZWYgPSB0aGlzLmxldmVsLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IHAuY2FyZElkKTtcbiAgICBpZiAoZGVmKSB7XG4gICAgICBjb25zdCBzY2FsZWQgPSBnZXRTY2FsZWRSZWFjdGlvbihkZWYsIHApO1xuICAgICAgdGhpcy5meC5zcGF3blBvcHVwKFxuICAgICAgICBwb3MueCxcbiAgICAgICAgcG9zLnkgLSAyNCxcbiAgICAgICAgYFx1MDM5NEggPSAke2Zvcm1hdERlbHRhSChzY2FsZWQuZGVsdGFIKX1gLFxuICAgICAgICAnIzJBNkI2RScsXG4gICAgICAgICcjRkFGNEU0JyxcbiAgICAgICAgcC5mbGlwcGVkID8gJ1JldmVyc2VkIFx1MjFDNCcgOiAnRm9yd2FyZCBcdTIxOTInXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMucmVjYWxjdWxhdGVUYWxseSh0cnVlLCBwb3MueCwgcG9zLnkpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGN5Y2xlTXVsdGlwbGllcihzbG90SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcCA9IHRoaXMucGxhY2VkLmZpbmQoKGl0ZW0pID0+IGl0ZW0uc2xvdEluZGV4ID09PSBzbG90SW5kZXgpO1xuICAgIGlmICghcCB8fCBwLnNhYm90YWdlZCkgcmV0dXJuO1xuXG4gICAgcC5tdWx0aXBsaWVyID0gcC5tdWx0aXBsaWVyID09PSAxID8gMiA6IHAubXVsdGlwbGllciA9PT0gMiA/IDMgOiAxO1xuICAgIHRoaXMubW92ZXNDb3VudCsrO1xuICAgIHRoaXMuc291bmQucGxheSgnbXVsdGlwbHknKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEwKTtcblxuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0U2xvdENlbnRlcihzbG90SW5kZXgpO1xuICAgIGNvbnN0IGRlZiA9IHRoaXMubGV2ZWwuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gcC5jYXJkSWQpO1xuICAgIGlmIChkZWYpIHtcbiAgICAgIGNvbnN0IHNjYWxlZCA9IGdldFNjYWxlZFJlYWN0aW9uKGRlZiwgcCk7XG4gICAgICB0aGlzLmZ4LnNwYXduUG9wdXAoXG4gICAgICAgIHBvcy54LFxuICAgICAgICBwb3MueSAtIDI0LFxuICAgICAgICBgXHUwMEQ3JHtwLm11bHRpcGxpZXJ9IFx1MjAyMiAke2Zvcm1hdERlbHRhSChzY2FsZWQuZGVsdGFIKX1gLFxuICAgICAgICAnIzhFNUIxRScsXG4gICAgICAgICcjRkFGNEU0J1xuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlY2FsY3VsYXRlVGFsbHkodHJ1ZSwgcG9zLngsIHBvcy55KTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVV0aWxpdHkodXRpbGl0eTogVXRpbGl0eUtpbmQsIHNsb3RJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBwID0gdGhpcy5wbGFjZWQuZmluZCgoaXRlbSkgPT4gaXRlbS5zbG90SW5kZXggPT09IHNsb3RJbmRleCk7XG4gICAgaWYgKCFwKSByZXR1cm47XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNsb3RDZW50ZXIoc2xvdEluZGV4KTtcblxuICAgIGlmICh1dGlsaXR5ID09PSAnbmV1dHJhbGl6ZXInKSB7XG4gICAgICBjb25zdCBkZWYgPSB0aGlzLmxldmVsLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IHAuY2FyZElkKTtcbiAgICAgIGlmICh0aGlzLm5ldXRyYWxpemVyc0xlZnQgPD0gMCB8fCAhZGVmPy52b2xhdGlsZSB8fCBwLm5ldXRyYWxpemVkKSByZXR1cm47XG5cbiAgICAgIHRoaXMubmV1dHJhbGl6ZXJzTGVmdC0tO1xuICAgICAgcC5uZXV0cmFsaXplZCA9IHRydWU7XG4gICAgICBwLnN0YWJpbGl0eSA9IDEwMDtcbiAgICAgIHRoaXMubXVsdGlwbGllciA9IE1hdGgubWluKDMuMCwgdGhpcy5tdWx0aXBsaWVyICsgMC41KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG5cbiAgICAgIHRoaXMuc291bmQucGxheSgnbmV1dHJhbGl6ZScpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG4gICAgICB0aGlzLmZ4LnNwYXduQnVyc3QocG9zLngsIHBvcy55LCAnIzJBOUQ4RicsIDE4KTtcbiAgICAgIHRoaXMuZnguc3Bhd25Qb3B1cChwb3MueCwgcG9zLnkgLSAyNiwgJ0ZVTUVTIEFCU09SQkVEIScsICcjMUY3QTZFJywgJyNFQUY4RjUnLCAnKzAuNVx1MDBENyBNdWx0aXBsaWVyJyk7XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh1dGlsaXR5ID09PSAnZ2x5cGgnKSB7XG4gICAgICBpZiAodGhpcy5nbHlwaHNMZWZ0IDw9IDApIHJldHVybjtcbiAgICAgIGlmIChwLnNoaWVsZGVkICYmICFwLnNhYm90YWdlZCkgcmV0dXJuO1xuXG4gICAgICB0aGlzLmdseXBoc0xlZnQtLTtcbiAgICAgIHAuc2hpZWxkZWQgPSB0cnVlO1xuICAgICAgaWYgKHAuc2Fib3RhZ2VkKSB7XG4gICAgICAgIHAuc2Fib3RhZ2VkID0gZmFsc2U7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zYWJvdGFnZVRhcmdldD8uc2xvdEluZGV4ID09PSBzbG90SW5kZXgpIHtcbiAgICAgICAgdGhpcy5zYWJvdGFnZVRhcmdldCA9IG51bGw7XG4gICAgICAgIHRoaXMucml2YWxDb29sZG93blNlYyA9IHRoaXMubGV2ZWwucml2YWxJbnRlcnZhbFNlYztcbiAgICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNjb3JlICs9IDgwO1xuICAgICAgfVxuICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG5cbiAgICAgIHRoaXMuc291bmQucGxheSgnZ2x5cGgnKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuICAgICAgdGhpcy5meC5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgJyNDNTkzMzknLCAxOCk7XG4gICAgICB0aGlzLmZ4LnNwYXduUG9wdXAocG9zLngsIHBvcy55IC0gMjYsICdHTFlQSCBXQVJERUQhJywgJyM4QTVFMTQnLCAnI0ZGRjhFNycsICdQcm90ZWN0ZWQgZnJvbSBSaXZhbCcpO1xuICAgICAgdGhpcy5yZWNhbGN1bGF0ZVRhbGx5KHRydWUsIHBvcy54LCBwb3MueSk7XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnJlYWtTYWJvdGFnZVNlYWwoc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gdGhpcy5wbGFjZWQuZmluZCgoaXRlbSkgPT4gaXRlbS5zbG90SW5kZXggPT09IHNsb3RJbmRleCk7XG4gICAgaWYgKCFwIHx8ICFwLnNhYm90YWdlZCkgcmV0dXJuO1xuICAgIHAuc2Fib3RhZ2VkID0gZmFsc2U7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCdjYXJkX3BsYWNlJyk7XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRTbG90Q2VudGVyKHNsb3RJbmRleCk7XG4gICAgdGhpcy5meC5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgJyNCODg2M0InLCAxMik7XG4gICAgdGhpcy5meC5zcGF3blBvcHVwKHBvcy54LCBwb3MueSAtIDIwLCAnU0VBTCBCUk9LRU4nLCAnIzNBMkUyNScsICcjRkFGNEU0Jyk7XG4gICAgdGhpcy5yZWNhbGN1bGF0ZVRhbGx5KHRydWUsIHBvcy54LCBwb3MueSk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjYWxjdWxhdGVUYWxseSh0cmlnZ2VySnVpY2U6IGJvb2xlYW4sIGZ4WD86IG51bWJlciwgZnhZPzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdGFsbHkgPSBjb21wdXRlTmV0VGFsbHkodGhpcy5sZXZlbCwgdGhpcy5wbGFjZWQpO1xuICAgIGNvbnN0IHByZXZDYW5jZWxsZWQgPSB0aGlzLmxhc3RDYW5jZWxsZWRNb2xlcztcbiAgICB0aGlzLmxhc3RUYWxseSA9IHRhbGx5O1xuICAgIHRoaXMubGFzdENhbmNlbGxlZE1vbGVzID0gdGFsbHkudG90YWxDYW5jZWxsZWRNb2xlcztcblxuICAgIGlmICh0cmlnZ2VySnVpY2UgJiYgdGFsbHkudG90YWxDYW5jZWxsZWRNb2xlcyA+IHByZXZDYW5jZWxsZWQpIHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2FuY2VsX3BvcCcsIDAuODUpO1xuICAgICAgY29uc3QgY3ggPSBmeFggPz8gd2luZG93LmlubmVyV2lkdGggKiAwLjU7XG4gICAgICBjb25zdCBjeSA9IGZ4WSA/PyB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjU7XG4gICAgICB0aGlzLmZ4LnNwYXduQnVyc3QoY3gsIGN5LCAnIzJBNkI2RScsIDE2KTtcbiAgICAgIGNvbnN0IGxhdGVzdCA9IHRhbGx5LmNhbmNlbGxlZFt0YWxseS5jYW5jZWxsZWQubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBjYW5jZWxMYWJlbCA9IGxhdGVzdFxuICAgICAgICA/IGBDQU5DRUxMRUQgJHtsYXRlc3QuYW1vdW50fSAke2xhdGVzdC5pZC5yZXBsYWNlKC9cXCguXFwpL2csICcnKX0hYFxuICAgICAgICA6ICdJTlRFUk1FRElBVEUgQ0FOQ0VMTEVEISc7XG4gICAgICB0aGlzLmZ4LnNwYXduUG9wdXAoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSAtIDQ0LFxuICAgICAgICBgXHUwM0EzIFx1MDM5NEggPSAke2Zvcm1hdERlbHRhSCh0YWxseS5uZXREZWx0YUgpfWAsXG4gICAgICAgICcjMUQ1QjVFJyxcbiAgICAgICAgJyNFQkY3RjYnLFxuICAgICAgICBjYW5jZWxMYWJlbFxuICAgICAgKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gKHRhbGx5LnRvdGFsQ2FuY2VsbGVkTW9sZXMgLSBwcmV2Q2FuY2VsbGVkKSAqIDQwO1xuICAgIH1cblxuICAgIGlmICh0YWxseS5tYXRjaGVzVGFyZ2V0ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuY29tcGxldGVMZXZlbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdsZXZlbF9jb21wbGV0ZSc7XG4gICAgdGhpcy5zYWJvdGFnZVRhcmdldCA9IG51bGw7XG5cbiAgICBjb25zdCBiYXNlUG9pbnRzID0gNTAwICsgdGhpcy5sZXZlbEluZGV4ICogMTUwO1xuICAgIGNvbnN0IG11bHRCb251cyA9IE1hdGgucm91bmQoYmFzZVBvaW50cyAqIHRoaXMubXVsdGlwbGllcik7XG4gICAgY29uc3Qgc3BlZWRCb251cyA9IE1hdGgubWF4KDAsIE1hdGgucm91bmQoMjUwIC0gdGhpcy5sZXZlbEVsYXBzZWRTZWMgKiAzKSk7XG4gICAgY29uc3QgbGV2ZWxFYXJuZWQgPSBtdWx0Qm9udXMgKyBzcGVlZEJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gbGV2ZWxFYXJuZWQ7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKHRoaXMubGV2ZWwuaWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZExldmVscy5wdXNoKHRoaXMubGV2ZWwuaWQpO1xuICAgIH1cbiAgICBjb25zdCBwcmV2QmVzdCA9IHRoaXMuc2F2ZURhdGEuYmVzdFNjb3Jlc1t0aGlzLmxldmVsLmlkXSA/PyAwO1xuICAgIGlmIChsZXZlbEVhcm5lZCA+IHByZXZCZXN0KSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RTY29yZXNbdGhpcy5sZXZlbC5pZF0gPSBsZXZlbEVhcm5lZDtcbiAgICB9XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgdGhpcy5zb3VuZC5wbGF5KCd1bmxvY2snLCAwLjksIDApO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzIwLCA0MCwgMzBdKTtcblxuICAgIGNvbnN0IGN4ID0gd2luZG93LmlubmVyV2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjM0O1xuICAgIHRoaXMuZnguc3Bhd25CdXJzdChjeCAtIDEwMCwgY3ksICcjQzU5MzM5JywgMTgsICdjb25mZXR0aScpO1xuICAgIHRoaXMuZnguc3Bhd25CdXJzdChjeCArIDEwMCwgY3ksICcjMkE2QjZFJywgMTgsICdjb25mZXR0aScpO1xuICAgIHRoaXMuZnguc3Bhd25Qb3B1cChcbiAgICAgIGN4LFxuICAgICAgY3kgLSAxMCxcbiAgICAgIGBST1VURSBVTkxPQ0tFRDogJHtmb3JtYXREZWx0YUgodGhpcy5sZXZlbC50YXJnZXREZWx0YUgpfWAsXG4gICAgICAnIzFGNUU1QicsXG4gICAgICAnI0ZGRkJGMCdcbiAgICApO1xuXG4gICAgdGhpcy5yZW5kZXJDb21wbGV0ZU1vZGFsKGxldmVsRWFybmVkLCBzcGVlZEJvbnVzKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgLy8gLS0tIERyYWcgJiBEcm9wIFBvaW50ZXIgSGFuZGxpbmcgLS0tXG5cbiAgcHJpdmF0ZSBzdGFydENhcmRQb2ludGVyRG93bihlOiBQb2ludGVyRXZlbnQsIHNlbGVjdGlvbjogRHJhZ1NlbGVjdGlvbiwgbGFiZWxIdG1sOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuXG4gICAgdGhpcy5kcmFnZ2luZyA9IHtcbiAgICAgIHNlbGVjdGlvbixcbiAgICAgIHBvaW50ZXJJZDogZS5wb2ludGVySWQsXG4gICAgICBzdGFydFg6IGUuY2xpZW50WCxcbiAgICAgIHN0YXJ0WTogZS5jbGllbnRZLFxuICAgICAgbW92ZWQ6IGZhbHNlLFxuICAgICAgZ2hvc3RFbDogbnVsbCxcbiAgICB9O1xuXG4gICAgY29uc3QgZ2hvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBnaG9zdC5jbGFzc05hbWUgPSAnZHJhZy1naG9zdCc7XG4gICAgZ2hvc3QuaW5uZXJIVE1MID0gbGFiZWxIdG1sO1xuICAgIGdob3N0LnN0eWxlLmxlZnQgPSBgJHtlLmNsaWVudFh9cHhgO1xuICAgIGdob3N0LnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG4gICAgZ2hvc3Quc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKGdob3N0KTtcbiAgICB0aGlzLmRyYWdnaW5nLmdob3N0RWwgPSBnaG9zdDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nIHx8IGUucG9pbnRlcklkICE9PSB0aGlzLmRyYWdnaW5nLnBvaW50ZXJJZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR4ID0gZS5jbGllbnRYIC0gdGhpcy5kcmFnZ2luZy5zdGFydFg7XG4gICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmRyYWdnaW5nLnN0YXJ0WTtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmcubW92ZWQgJiYgTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgdGhpcy5kcmFnZ2luZy5tb3ZlZCA9IHRydWU7XG4gICAgICB0aGlzLnNlbGVjdGVkID0gdGhpcy5kcmFnZ2luZy5zZWxlY3Rpb247XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NhcmRfcGlja3VwJywgMC41NSk7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZy5naG9zdEVsKSB7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmcuZ2hvc3RFbC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgfVxuICAgICAgdGhpcy5oaWdobGlnaHREcm9wVGFyZ2V0cyh0cnVlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnZ2luZy5tb3ZlZCAmJiB0aGlzLmRyYWdnaW5nLmdob3N0RWwpIHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcuZ2hvc3RFbC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ2dpbmcuZ2hvc3RFbC5zdHlsZS50b3AgPSBgJHtlLmNsaWVudFl9cHhgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlclVwKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZyB8fCBlLnBvaW50ZXJJZCAhPT0gdGhpcy5kcmFnZ2luZy5wb2ludGVySWQpIHJldHVybjtcbiAgICBjb25zdCBkcmFnID0gdGhpcy5kcmFnZ2luZztcbiAgICB0aGlzLmRyYWdnaW5nID0gbnVsbDtcblxuICAgIGlmIChkcmFnLmdob3N0RWwpIHtcbiAgICAgIGRyYWcuZ2hvc3RFbC5yZW1vdmUoKTtcbiAgICB9XG4gICAgdGhpcy5oaWdobGlnaHREcm9wVGFyZ2V0cyhmYWxzZSk7XG5cbiAgICBpZiAoIWRyYWcubW92ZWQpIHtcbiAgICAgIC8vIFRyZWF0IGFzIGEgdGFwL2NsaWNrIHNlbGVjdGlvbiFcbiAgICAgIGNvbnN0IGlzU2FtZSA9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWQgJiZcbiAgICAgICAgdGhpcy5zZWxlY3RlZC5raW5kID09PSBkcmFnLnNlbGVjdGlvbi5raW5kICYmXG4gICAgICAgICgodGhpcy5zZWxlY3RlZC5raW5kID09PSAncmVhY3Rpb24nICYmXG4gICAgICAgICAgZHJhZy5zZWxlY3Rpb24ua2luZCA9PT0gJ3JlYWN0aW9uJyAmJlxuICAgICAgICAgIHRoaXMuc2VsZWN0ZWQuY2FyZElkID09PSBkcmFnLnNlbGVjdGlvbi5jYXJkSWQpIHx8XG4gICAgICAgICAgKHRoaXMuc2VsZWN0ZWQua2luZCA9PT0gJ3V0aWxpdHknICYmXG4gICAgICAgICAgICBkcmFnLnNlbGVjdGlvbi5raW5kID09PSAndXRpbGl0eScgJiZcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWQudXRpbGl0eSA9PT0gZHJhZy5zZWxlY3Rpb24udXRpbGl0eSkpO1xuICAgICAgdGhpcy5zZWxlY3RlZCA9IGlzU2FtZSA/IG51bGwgOiBkcmFnLnNlbGVjdGlvbjtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWlfdGFwJywgMC42KTtcbiAgICAgIHRoaXMucmVuZGVyQm9hcmQoKTtcbiAgICAgIHRoaXMucmVuZGVyVHJheSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGRyb3AgdGFyZ2V0IHVuZGVyIHBvaW50ZXJcbiAgICBjb25zdCB0YXJnZXRFbCA9IGRvY3VtZW50LmVsZW1lbnRGcm9tUG9pbnQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIGNvbnN0IHNsb3RFbCA9IHRhcmdldEVsPy5jbG9zZXN0PEhUTUxFbGVtZW50PignW2RhdGEtc2xvdC1pbmRleF0nKTtcbiAgICBpZiAoc2xvdEVsKSB7XG4gICAgICBjb25zdCBzbG90SW5kZXggPSBOdW1iZXIoc2xvdEVsLmRhdGFzZXQuc2xvdEluZGV4KTtcbiAgICAgIGlmIChkcmFnLnNlbGVjdGlvbi5raW5kID09PSAncmVhY3Rpb24nKSB7XG4gICAgICAgIHRoaXMucGxhY2VSZWFjdGlvbkNhcmQoZHJhZy5zZWxlY3Rpb24uY2FyZElkLCBzbG90SW5kZXgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hcHBseVV0aWxpdHkoZHJhZy5zZWxlY3Rpb24udXRpbGl0eSwgc2xvdEluZGV4KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZWxlY3RlZCA9IG51bGw7XG4gICAgICB0aGlzLnJlbmRlckJvYXJkKCk7XG4gICAgICB0aGlzLnJlbmRlclRyYXkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhpZ2hsaWdodERyb3BUYXJnZXRzKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHNsb3RzID0gdGhpcy5ib2FyZEdyaWRFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtc2xvdC1pbmRleF0nKTtcbiAgICBzbG90cy5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGVsLmRhdGFzZXQuc2xvdEluZGV4KTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBsYWNlZC5maW5kKChpdGVtKSA9PiBpdGVtLnNsb3RJbmRleCA9PT0gaWR4KTtcbiAgICAgIGxldCB2YWxpZCA9IGZhbHNlO1xuICAgICAgaWYgKGFjdGl2ZSAmJiB0aGlzLnNlbGVjdGVkKSB7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkLmtpbmQgPT09ICdyZWFjdGlvbicpIHtcbiAgICAgICAgICB2YWxpZCA9ICFwO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWQudXRpbGl0eSA9PT0gJ25ldXRyYWxpemVyJykge1xuICAgICAgICAgIGNvbnN0IGRlZiA9IHAgPyB0aGlzLmxldmVsLmNhcmRzLmZpbmQoKGMpID0+IGMuaWQgPT09IHAuY2FyZElkKSA6IHVuZGVmaW5lZDtcbiAgICAgICAgICB2YWxpZCA9IEJvb2xlYW4ocCAmJiBkZWY/LnZvbGF0aWxlICYmICFwLm5ldXRyYWxpemVkKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNlbGVjdGVkLnV0aWxpdHkgPT09ICdnbHlwaCcpIHtcbiAgICAgICAgICB2YWxpZCA9IEJvb2xlYW4ocCAmJiAoIXAuc2hpZWxkZWQgfHwgcC5zYWJvdGFnZWQpKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnZHJvcC1yZWFkeScsIHZhbGlkKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIC0tLSBSZW5kZXJpbmcgLS0tXG5cbiAgcHJpdmF0ZSByZW5kZXJBbGwoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5jb21wbGV0ZU1vZGFsRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5zY3JlZW4gIT09ICdsZXZlbF9jb21wbGV0ZScpO1xuXG4gICAgdGhpcy5yZW5kZXJIdWROdW1iZXJzKCk7XG4gICAgdGhpcy5yZW5kZXJUYXJnZXRCYW5uZXIoKTtcbiAgICB0aGlzLnJlbmRlckJvYXJkKCk7XG4gICAgdGhpcy5yZW5kZXJOZXRUYWxseSgpO1xuICAgIHRoaXMucmVuZGVyVHJheSgpO1xuICAgIHRoaXMucmVuZGVySGludEJhcigpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIdWROdW1iZXJzKCk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxCYWRnZUVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5sZXZlbC5pZH0uICR7dGhpcy5sZXZlbC5uYW1lfWA7XG4gICAgdGhpcy5zY29yZVZhbEVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5zY29yZX1gO1xuICAgIHRoaXMubXVsdFZhbEVsLnRleHRDb250ZW50ID0gYFx1MDBENyR7dGhpcy5tdWx0aXBsaWVyLnRvRml4ZWQoMSl9YDtcbiAgICB0aGlzLm11bHRWYWxFbC5jbGFzc0xpc3QudG9nZ2xlKCdtdWx0LWxvdycsIHRoaXMubXVsdGlwbGllciA8IDIuMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG5FbC50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIEF1ZGlvJztcbiAgICB0aGlzLm11dGVCdG5FbC5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUYXJnZXRCYW5uZXIoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5sZXZlbDtcbiAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMubGFzdFRhbGx5Lm1hdGNoZXNUYXJnZXQ7XG4gICAgdGhpcy50YXJnZXRFcUVsLmlubmVySFRNTCA9IGAke2Zvcm1hdFNpZGVIVE1MKGx2bC50YXJnZXRSZWFjdGFudHMpfSA8c3BhbiBjbGFzcz1cInJ4bi1hcnJvd1wiPlx1MjdGNjwvc3Bhbj4gJHtmb3JtYXRTaWRlSFRNTChsdmwudGFyZ2V0UHJvZHVjdHMpfWA7XG4gICAgdGhpcy50YXJnZXREZWx0YUVsLnRleHRDb250ZW50ID0gdW5sb2NrZWRcbiAgICAgID8gYFx1MDM5NEggPSAke2Zvcm1hdERlbHRhSChsdmwudGFyZ2V0RGVsdGFIKX1gXG4gICAgICA6ICdcdTAzOTRIID0gPyBrSic7XG4gICAgdGhpcy50YXJnZXRTdGF0dXNFbC50ZXh0Q29udGVudCA9IHVubG9ja2VkXG4gICAgICA/ICdST1VURSBVTkxPQ0tFRCdcbiAgICAgIDogJ0ZPUkJJRERFTiBESVJFQ1QgUk9VVEUnO1xuICAgIHRoaXMudGFyZ2V0Q2FyZEVsLmNsYXNzTGlzdC50b2dnbGUoJ3VubG9ja2VkJywgdW5sb2NrZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCb2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmxldmVsO1xuICAgIHRoaXMuYm9hcmRHcmlkRWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tc2xvdC1jb3VudCcsIFN0cmluZyhsdmwuc2xvdENvdW50KSk7XG4gICAgdGhpcy5ib2FyZEdyaWRFbC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbHZsLnNsb3RDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wbGFjZWQuZmluZCgoaXRlbSkgPT4gaXRlbS5zbG90SW5kZXggPT09IGkpO1xuICAgICAgY29uc3Qgc2xvdEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzbG90RWwuY2xhc3NOYW1lID0gJ3BhdGh3YXktc2xvdCc7XG4gICAgICBzbG90RWwuZGF0YXNldC5zbG90SW5kZXggPSBTdHJpbmcoaSk7XG5cbiAgICAgIC8vIEhpZ2hsaWdodCBpZiBzZWxlY3RlZCBpdGVtIGNhbiBiZSBhcHBsaWVkIGhlcmVcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkKSB7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkLmtpbmQgPT09ICdyZWFjdGlvbicgJiYgIXApIHtcbiAgICAgICAgICBzbG90RWwuY2xhc3NMaXN0LmFkZCgnZHJvcC1yZWFkeScpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWQua2luZCA9PT0gJ3V0aWxpdHknICYmIHApIHtcbiAgICAgICAgICBjb25zdCBkZWYgPSBsdmwuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gcC5jYXJkSWQpO1xuICAgICAgICAgIGlmIChcbiAgICAgICAgICAgICh0aGlzLnNlbGVjdGVkLnV0aWxpdHkgPT09ICduZXV0cmFsaXplcicgJiYgZGVmPy52b2xhdGlsZSAmJiAhcC5uZXV0cmFsaXplZCkgfHxcbiAgICAgICAgICAgICh0aGlzLnNlbGVjdGVkLnV0aWxpdHkgPT09ICdnbHlwaCcgJiYgKCFwLnNoaWVsZGVkIHx8IHAuc2Fib3RhZ2VkKSlcbiAgICAgICAgICApIHtcbiAgICAgICAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdkcm9wLXJlYWR5Jyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghcCkge1xuICAgICAgICBzbG90RWwuY2xhc3NMaXN0LmFkZCgnZW1wdHktc2xvdCcpO1xuICAgICAgICBzbG90RWwuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbG90LXN0ZXAtdGFnXCI+U1RFUCAke2kgKyAxfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbG90LWVtcHR5LXByb21wdFwiPiR7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkPy5raW5kID09PSAncmVhY3Rpb24nXG4gICAgICAgICAgICAgID8gJ1RhcCB0byBQbGFjZSBEZXRvdXInXG4gICAgICAgICAgICAgIDogJ0Ryb3AgRGV0b3VyIENhcmQnXG4gICAgICAgICAgfTwvZGl2PlxuICAgICAgICBgO1xuICAgICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWQ/LmtpbmQgPT09ICdyZWFjdGlvbicpIHtcbiAgICAgICAgICAgIHRoaXMucGxhY2VSZWFjdGlvbkNhcmQodGhpcy5zZWxlY3RlZC5jYXJkSWQsIGkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBkZWYgPSBsdmwuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gcC5jYXJkSWQpITtcbiAgICAgICAgY29uc3Qgc2NhbGVkID0gZ2V0U2NhbGVkUmVhY3Rpb24oZGVmLCBwKTtcbiAgICAgICAgY29uc3QgaXNXYXJuID0gdGhpcy5zYWJvdGFnZVRhcmdldD8uc2xvdEluZGV4ID09PSBpO1xuXG4gICAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdmaWxsZWQtc2xvdCcpO1xuICAgICAgICBpZiAocC5mbGlwcGVkKSBzbG90RWwuY2xhc3NMaXN0LmFkZCgnY2FyZC1mbGlwcGVkJyk7XG4gICAgICAgIGlmIChwLnNoaWVsZGVkKSBzbG90RWwuY2xhc3NMaXN0LmFkZCgnY2FyZC1zaGllbGRlZCcpO1xuICAgICAgICBpZiAocC5zYWJvdGFnZWQpIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdjYXJkLXNhYm90YWdlZCcpO1xuICAgICAgICBpZiAoZGVmLnZvbGF0aWxlICYmICFwLm5ldXRyYWxpemVkKSBzbG90RWwuY2xhc3NMaXN0LmFkZCgnY2FyZC12b2xhdGlsZScpO1xuXG4gICAgICAgIGNvbnN0IHN0YXR1c0JhZGdlczogc3RyaW5nW10gPSBbXTtcbiAgICAgICAgaWYgKGRlZi52b2xhdGlsZSkge1xuICAgICAgICAgIGlmIChwLm5ldXRyYWxpemVkKSB7XG4gICAgICAgICAgICBzdGF0dXNCYWRnZXMucHVzaCgnPHNwYW4gY2xhc3M9XCJiYWRnZSBiYWRnZS1uZXV0cmFsaXplZFwiPlx1MjcxMyBTdGFiaWxpemVkPC9zcGFuPicpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzdGF0dXNCYWRnZXMucHVzaCgnPHNwYW4gY2xhc3M9XCJiYWRnZSBiYWRnZS12b2xhdGlsZVwiPlx1MjYwMSBWb2xhdGlsZTwvc3Bhbj4nKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHAuc2hpZWxkZWQpIHtcbiAgICAgICAgICBzdGF0dXNCYWRnZXMucHVzaChcbiAgICAgICAgICAgICc8c3BhbiBjbGFzcz1cImJhZGdlIGJhZGdlLXNoaWVsZFwiPjxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvcHJvdGVjdGl2ZV9nbHlwaC5wbmdcIiBhbHQ9XCJcIiBjbGFzcz1cIm1pbmktaWNvblwiLz4gV2FyZDwvc3Bhbj4nXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoaXNXYXJuICYmIHRoaXMuc2Fib3RhZ2VUYXJnZXQpIHtcbiAgICAgICAgICBzdGF0dXNCYWRnZXMucHVzaChcbiAgICAgICAgICAgIGA8c3BhbiBjbGFzcz1cImJhZGdlIGJhZGdlLXdhcm5cIiBkYXRhLXNhYm90YWdlLWJhZGdlPVwiJHtpfVwiPlx1MjZBMCBSaXZhbCAke01hdGguY2VpbCh0aGlzLnNhYm90YWdlVGFyZ2V0LnJlbWFpbmluZ1NlYyl9czwvc3Bhbj5gXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHZvbGF0aWxlQmFyID1cbiAgICAgICAgICBkZWYudm9sYXRpbGUgJiYgIXAubmV1dHJhbGl6ZWRcbiAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJzdGFiaWxpdHktdHJhY2tcIiB0aXRsZT1cIlZvbGF0aWxlIHN0YWJpbGl0eVwiPlxuICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhYmlsaXR5LWZpbGxcIiBkYXRhLXN0YWJpbGl0eS1zbG90PVwiJHtpfVwiIHN0eWxlPVwid2lkdGg6JHtNYXRoLnJvdW5kKHAuc3RhYmlsaXR5KX0lXCI+PC9kaXY+XG4gICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICA6ICcnO1xuXG4gICAgICAgIGNvbnN0IHNhYm90YWdlT3ZlcmxheSA9IHAuc2Fib3RhZ2VkXG4gICAgICAgICAgPyBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzYWJvdGFnZS1vdmVybGF5XCIgZGF0YS1icmVhay1zbG90PVwiJHtpfVwiPlxuICAgICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9yaXZhbF9zYWJvdGFnZS5wbmdcIiBhbHQ9XCJTYWJvdGFnZWRcIiBjbGFzcz1cInNhYm90YWdlLXNlYWwtaW1nXCIvPlxuICAgICAgICAgICAgICAgPHNwYW4+UklWQUwgU0VBTCBcdTIwMTQgVEFQIFRPIEJSRUFLPC9zcGFuPlxuICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICA6ICcnO1xuXG4gICAgICAgIHNsb3RFbC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBsYWNlZC1oZWFkZXJcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1jb2RlXCI+JHtkZWYuY29kZX08L3NwYW4+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmFkZ2Utcm93XCI+JHtzdGF0dXNCYWRnZXMuam9pbignJyl9PC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImJ0bi1yZW1vdmVcIiBkYXRhLXJlbW92ZS1zbG90PVwiJHtpfVwiIHRpdGxlPVwiUmV0dXJuIHRvIHRyYXlcIiBhcmlhLWxhYmVsPVwiUmVtb3ZlIGNhcmRcIj5cdTAwRDc8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGxhY2VkLWVxXCI+XG4gICAgICAgICAgICAke2Zvcm1hdFNpZGVIVE1MKHNjYWxlZC5yZWFjdGFudHMpfVxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJyeG4tYXJyb3dcIj5cdTIxOTI8L3NwYW4+XG4gICAgICAgICAgICAke2Zvcm1hdFNpZGVIVE1MKHNjYWxlZC5wcm9kdWN0cyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBsYWNlZC1kZWx0YSAke3NjYWxlZC5kZWx0YUggPCAwID8gJ2V4bycgOiAnZW5kbyd9XCI+XG4gICAgICAgICAgICBcdTAzOTRIID0gJHtmb3JtYXREZWx0YUgoc2NhbGVkLmRlbHRhSCl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHt2b2xhdGlsZUJhcn1cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1jb250cm9sc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJjdHJsLWJ0biAke3AuZmxpcHBlZCA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1mbGlwLXNsb3Q9XCIke2l9XCI+XHUyMUM0IEZsaXA8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiY3RybC1idG4gJHtwLm11bHRpcGxpZXIgPiAxID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLW11bHQtc2xvdD1cIiR7aX1cIj5cdTAwRDcke3AubXVsdGlwbGllcn08L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAke3NhYm90YWdlT3ZlcmxheX1cbiAgICAgICAgYDtcblxuICAgICAgICAvLyBBbGxvdyB0YXBwaW5nIGEgcGxhY2VkIHNsb3Qgd2hlbiBob2xkaW5nIGEgdXRpbGl0eSBjYXJkXG4gICAgICAgIHNsb3RFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICAgICAgaWYgKHRhcmdldC5jbG9zZXN0KCdidXR0b24nKSkgcmV0dXJuO1xuICAgICAgICAgIGlmICh0aGlzLnNlbGVjdGVkPy5raW5kID09PSAndXRpbGl0eScpIHtcbiAgICAgICAgICAgIHRoaXMuYXBwbHlVdGlsaXR5KHRoaXMuc2VsZWN0ZWQudXRpbGl0eSwgaSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBzbG90RWxcbiAgICAgICAgICAucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oYFtkYXRhLXJlbW92ZS1zbG90PVwiJHtpfVwiXWApXG4gICAgICAgICAgPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICAgICAgdGhpcy5yZW1vdmVQbGFjZWRDYXJkKGkpO1xuICAgICAgICAgIH0pO1xuICAgICAgICBzbG90RWxcbiAgICAgICAgICAucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oYFtkYXRhLWZsaXAtc2xvdD1cIiR7aX1cIl1gKVxuICAgICAgICAgID8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICAgIHRoaXMudG9nZ2xlRmxpcChpKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgc2xvdEVsXG4gICAgICAgICAgLnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KGBbZGF0YS1tdWx0LXNsb3Q9XCIke2l9XCJdYClcbiAgICAgICAgICA/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgICAgICB0aGlzLmN5Y2xlTXVsdGlwbGllcihpKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgc2xvdEVsXG4gICAgICAgICAgLnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KGBbZGF0YS1icmVhay1zbG90PVwiJHtpfVwiXWApXG4gICAgICAgICAgPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICAgICAgdGhpcy5icmVha1NhYm90YWdlU2VhbChpKTtcbiAgICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5ib2FyZEdyaWRFbC5hcHBlbmRDaGlsZChzbG90RWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2xvdFN0YWJpbGl0eUJhcnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGxhY2VkKSB7XG4gICAgICBjb25zdCBiYXIgPSB0aGlzLmJvYXJkR3JpZEVsLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KFxuICAgICAgICBgW2RhdGEtc3RhYmlsaXR5LXNsb3Q9XCIke3Auc2xvdEluZGV4fVwiXWBcbiAgICAgICk7XG4gICAgICBpZiAoYmFyKSB7XG4gICAgICAgIGJhci5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQocC5zdGFiaWxpdHkpfSVgO1xuICAgICAgICBiYXIuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgcC5zdGFiaWxpdHkgPCA0NSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTYWJvdGFnZUNvdW50ZG93bkJhZGdlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2Fib3RhZ2VUYXJnZXQpIHJldHVybjtcbiAgICBjb25zdCBiYWRnZSA9IHRoaXMuYm9hcmRHcmlkRWwucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oXG4gICAgICBgW2RhdGEtc2Fib3RhZ2UtYmFkZ2U9XCIke3RoaXMuc2Fib3RhZ2VUYXJnZXQuc2xvdEluZGV4fVwiXWBcbiAgICApO1xuICAgIGlmIChiYWRnZSkge1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBgXHUyNkEwIFJpdmFsICR7TWF0aC5tYXgoMSwgTWF0aC5jZWlsKHRoaXMuc2Fib3RhZ2VUYXJnZXQucmVtYWluaW5nU2VjKSl9c2A7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJOZXRUYWxseSgpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5sYXN0VGFsbHk7XG4gICAgaWYgKHRoaXMucGxhY2VkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5uZXRFcUVsLmlubmVySFRNTCA9XG4gICAgICAgICc8c3BhbiBjbGFzcz1cIm5ldC1wbGFjZWhvbGRlclwiPlBsYWNlIGRldG91ciByZWFjdGlvbiBjYXJkcyBvbnRvIHRoZSBwYXRod2F5IGFib3ZlIHRvIHN1bSBcdTAzOTRILjwvc3Bhbj4nO1xuICAgICAgdGhpcy5uZXREZWx0YUVsLnRleHRDb250ZW50ID0gJ1x1MDNBMyBcdTAzOTRIID0gMCBrSic7XG4gICAgICB0aGlzLmNhbmNlbGxlZExpc3RFbC5pbm5lckhUTUwgPSAnJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm5ldEVxRWwuaW5uZXJIVE1MID0gYCR7Zm9ybWF0U2lkZUhUTUwodC5yZWFjdGFudHMpfSA8c3BhbiBjbGFzcz1cInJ4bi1hcnJvd1wiPlx1MjdGNjwvc3Bhbj4gJHtmb3JtYXRTaWRlSFRNTCh0LnByb2R1Y3RzKX1gO1xuICAgIHRoaXMubmV0RGVsdGFFbC50ZXh0Q29udGVudCA9IGBcdTAzQTMgXHUwMzk0SCA9ICR7Zm9ybWF0RGVsdGFIKHQubmV0RGVsdGFIKX1gO1xuICAgIHRoaXMubmV0RGVsdGFFbC5jbGFzc0xpc3QudG9nZ2xlKCdtYXRjaGVkJywgdC5tYXRjaGVzVGFyZ2V0KTtcblxuICAgIGlmICh0LmNhbmNlbGxlZC5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmNhbmNlbGxlZExpc3RFbC5pbm5lckhUTUwgPVxuICAgICAgICAnPHNwYW4gY2xhc3M9XCJjYW5jZWwtaGVhZGluZ1wiPkNhbmNlbGxlZDo8L3NwYW4+JyArXG4gICAgICAgIHQuY2FuY2VsbGVkXG4gICAgICAgICAgLm1hcChcbiAgICAgICAgICAgIChjKSA9PlxuICAgICAgICAgICAgICBgPHNwYW4gY2xhc3M9XCJjYW5jZWwtcGlsbFwiPjxzPiR7Yy5hbW91bnQgPiAxID8gYy5hbW91bnQgOiAnJ30ke2Zvcm1hdEZvcm11bGFIVE1MKGMuaWQpfTwvcz48L3NwYW4+YFxuICAgICAgICAgIClcbiAgICAgICAgICAuam9pbignJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FuY2VsbGVkTGlzdEVsLmlubmVySFRNTCA9XG4gICAgICAgICc8c3BhbiBjbGFzcz1cImNhbmNlbC1oZWFkaW5nIG11dGVkXCI+Tm8gaW50ZXJtZWRpYXRlcyBjYW5jZWxsZWQgeWV0PC9zcGFuPic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUcmF5KCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMubGV2ZWw7XG4gICAgdGhpcy50cmF5Q2FyZHNFbC5pbm5lckhUTUwgPSAnJztcblxuICAgIC8vIDEuIFJlYWN0aW9uIGNhcmRzIG5vdCB5ZXQgcGxhY2VkXG4gICAgZm9yIChjb25zdCBjYXJkIG9mIGx2bC5jYXJkcykge1xuICAgICAgY29uc3QgaXNQbGFjZWQgPSB0aGlzLnBsYWNlZC5zb21lKChwKSA9PiBwLmNhcmRJZCA9PT0gY2FyZC5pZCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID1cbiAgICAgICAgdGhpcy5zZWxlY3RlZD8ua2luZCA9PT0gJ3JlYWN0aW9uJyAmJiB0aGlzLnNlbGVjdGVkLmNhcmRJZCA9PT0gY2FyZC5pZDtcblxuICAgICAgY29uc3QgY2FyZEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkRWwuY2xhc3NOYW1lID0gJ3RyYXktY2FyZCc7XG4gICAgICBpZiAoaXNQbGFjZWQpIGNhcmRFbC5jbGFzc0xpc3QuYWRkKCdwbGFjZWQnKTtcbiAgICAgIGlmIChpc1NlbGVjdGVkKSBjYXJkRWwuY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgIGlmIChjYXJkLnZvbGF0aWxlKSBjYXJkRWwuY2xhc3NMaXN0LmFkZCgndm9sYXRpbGUtY2FyZCcpO1xuXG4gICAgICBjb25zdCBlcUh0bWwgPSBgJHtmb3JtYXRTaWRlSFRNTChjYXJkLnJlYWN0YW50cyl9IDxzcGFuIGNsYXNzPVwicnhuLWFycm93XCI+XHUyMTkyPC9zcGFuPiAke2Zvcm1hdFNpZGVIVE1MKGNhcmQucHJvZHVjdHMpfWA7XG4gICAgICBjYXJkRWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidHJheS1jYXJkLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1jb2RlXCI+JHtjYXJkLmNvZGV9PC9zcGFuPlxuICAgICAgICAgICR7Y2FyZC52b2xhdGlsZSA/ICc8c3BhbiBjbGFzcz1cImJhZGdlIGJhZGdlLXZvbGF0aWxlXCI+XHUyNjAxIFZvbGF0aWxlPC9zcGFuPicgOiAnJ31cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0cmF5LWNhcmQtZXFcIj4ke2VxSHRtbH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRyYXktY2FyZC1mb290XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cmF5LWRlbHRhICR7Y2FyZC5kZWx0YUggPCAwID8gJ2V4bycgOiAnZW5kbyd9XCI+XHUwMzk0SCA9ICR7Zm9ybWF0RGVsdGFIKGNhcmQuZGVsdGFIKX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cmF5LXN0YXR1c1wiPiR7aXNQbGFjZWQgPyAnT24gQm9hcmQnIDogJ0RyYWcgLyBUYXAnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBpZiAoIWlzUGxhY2VkKSB7XG4gICAgICAgIGNhcmRFbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICAgICAgdGhpcy5zdGFydENhcmRQb2ludGVyRG93bihcbiAgICAgICAgICAgIGUsXG4gICAgICAgICAgICB7IGtpbmQ6ICdyZWFjdGlvbicsIGNhcmRJZDogY2FyZC5pZCB9LFxuICAgICAgICAgICAgYDxkaXYgY2xhc3M9XCJnaG9zdC1jb2RlXCI+JHtjYXJkLmNvZGV9PC9kaXY+PGRpdiBjbGFzcz1cImdob3N0LWVxXCI+JHtlcUh0bWx9PC9kaXY+YFxuICAgICAgICAgICk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnRyYXlDYXJkc0VsLmFwcGVuZENoaWxkKGNhcmRFbCk7XG4gICAgfVxuXG4gICAgLy8gMi4gVXRpbGl0eSBjYXJkcyAoTmV1dHJhbGl6ZXIgJiBQcm90ZWN0aXZlIEdseXBoKVxuICAgIGlmIChsdmwubmV1dHJhbGl6ZXJzID4gMCkge1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWQ/LmtpbmQgPT09ICd1dGlsaXR5JyAmJiB0aGlzLnNlbGVjdGVkLnV0aWxpdHkgPT09ICduZXV0cmFsaXplcic7XG4gICAgICBjb25zdCB1dGlsRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHV0aWxFbC5jbGFzc05hbWUgPSBgdHJheS1jYXJkIHV0aWxpdHktY2FyZCB1dGlsLW5ldXRyYWxpemVyICR7XG4gICAgICAgIHRoaXMubmV1dHJhbGl6ZXJzTGVmdCA8PSAwID8gJ3BsYWNlZCcgOiAnJ1xuICAgICAgfSAke2lzU2VsZWN0ZWQgPyAnc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIHV0aWxFbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvbmV1dHJhbGl6ZXJfdmlhbC5wbmdcIiBhbHQ9XCJOZXV0cmFsaXplclwiIGNsYXNzPVwidXRpbC1zcHJpdGVcIi8+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1dGlsLWluZm9cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXRpbC10aXRsZVwiPk5ldXRyYWxpemVyPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInV0aWwtZGVzY1wiPkFic29yYiB2b2xhdGlsZSBmdW1lczwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1dGlsLWNvdW50XCI+XHUwMEQ3JHt0aGlzLm5ldXRyYWxpemVyc0xlZnR9IGxlZnQ8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgaWYgKHRoaXMubmV1dHJhbGl6ZXJzTGVmdCA+IDApIHtcbiAgICAgICAgdXRpbEVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgICAgICB0aGlzLnN0YXJ0Q2FyZFBvaW50ZXJEb3duKFxuICAgICAgICAgICAgZSxcbiAgICAgICAgICAgIHsga2luZDogJ3V0aWxpdHknLCB1dGlsaXR5OiAnbmV1dHJhbGl6ZXInIH0sXG4gICAgICAgICAgICBgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9uZXV0cmFsaXplcl92aWFsLnBuZ1wiIGNsYXNzPVwiZ2hvc3QtaWNvblwiLz48c3Bhbj5OZXV0cmFsaXplcjwvc3Bhbj5gXG4gICAgICAgICAgKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnRyYXlDYXJkc0VsLmFwcGVuZENoaWxkKHV0aWxFbCk7XG4gICAgfVxuXG4gICAgaWYgKGx2bC5nbHlwaHMgPiAwKSB7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID1cbiAgICAgICAgdGhpcy5zZWxlY3RlZD8ua2luZCA9PT0gJ3V0aWxpdHknICYmIHRoaXMuc2VsZWN0ZWQudXRpbGl0eSA9PT0gJ2dseXBoJztcbiAgICAgIGNvbnN0IHV0aWxFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdXRpbEVsLmNsYXNzTmFtZSA9IGB0cmF5LWNhcmQgdXRpbGl0eS1jYXJkIHV0aWwtZ2x5cGggJHtcbiAgICAgICAgdGhpcy5nbHlwaHNMZWZ0IDw9IDAgPyAncGxhY2VkJyA6ICcnXG4gICAgICB9ICR7aXNTZWxlY3RlZCA/ICdzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgdXRpbEVsLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9wcm90ZWN0aXZlX2dseXBoLnBuZ1wiIGFsdD1cIlByb3RlY3RpdmUgR2x5cGhcIiBjbGFzcz1cInV0aWwtc3ByaXRlXCIvPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidXRpbC1pbmZvXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInV0aWwtdGl0bGVcIj5Qcm90ZWN0aXZlIEdseXBoPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInV0aWwtZGVzY1wiPlNoaWVsZCBmcm9tIFJpdmFsPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInV0aWwtY291bnRcIj5cdTAwRDcke3RoaXMuZ2x5cGhzTGVmdH0gbGVmdDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBpZiAodGhpcy5nbHlwaHNMZWZ0ID4gMCkge1xuICAgICAgICB1dGlsRWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICAgIHRoaXMuc3RhcnRDYXJkUG9pbnRlckRvd24oXG4gICAgICAgICAgICBlLFxuICAgICAgICAgICAgeyBraW5kOiAndXRpbGl0eScsIHV0aWxpdHk6ICdnbHlwaCcgfSxcbiAgICAgICAgICAgIGA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3Byb3RlY3RpdmVfZ2x5cGgucG5nXCIgY2xhc3M9XCJnaG9zdC1pY29uXCIvPjxzcGFuPlByb3RlY3RpdmUgR2x5cGg8L3NwYW4+YFxuICAgICAgICAgICk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy50cmF5Q2FyZHNFbC5hcHBlbmRDaGlsZCh1dGlsRWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySGludEJhcigpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRCYXJFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdGhpcy5zaG93SGludCk7XG4gICAgaWYgKHRoaXMuc2hvd0hpbnQpIHtcbiAgICAgIHRoaXMuaGludEJhckVsLnRleHRDb250ZW50ID0gYENhcnRvZ3JhcGhlcidzIE5vdGU6ICR7dGhpcy5sZXZlbC5oaW50fWA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb21wbGV0ZU1vZGFsKGxldmVsRWFybmVkOiBudW1iZXIsIHNwZWVkQm9udXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLmxldmVsSW5kZXggKyAxID49IExFVkVMUy5sZW5ndGg7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXRpdGxlJykhLnRleHRDb250ZW50ID0gaXNGaW5hbFxuICAgICAgPyAnTWFzdGVyIENhcnRvZ3JhcGhlciEnXG4gICAgICA6IGBSb3V0ZSAke3RoaXMubGV2ZWwuaWR9IE1hcHBlZCFgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1yb3V0ZS1uYW1lJykhLnRleHRDb250ZW50ID0gdGhpcy5sZXZlbC5uYW1lO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1lcScpIS5pbm5lckhUTUwgPSBgJHtmb3JtYXRTaWRlSFRNTChcbiAgICAgIHRoaXMubGV2ZWwudGFyZ2V0UmVhY3RhbnRzXG4gICAgKX0gPHNwYW4gY2xhc3M9XCJyeG4tYXJyb3dcIj5cdTI3RjY8L3NwYW4+ICR7Zm9ybWF0U2lkZUhUTUwoXG4gICAgICB0aGlzLmxldmVsLnRhcmdldFByb2R1Y3RzXG4gICAgKX0gIDxzdHJvbmcgY2xhc3M9XCJ1bmxvY2tlZC1kaFwiPlx1MDM5NEggPSAke2Zvcm1hdERlbHRhSChcbiAgICAgIHRoaXMubGV2ZWwudGFyZ2V0RGVsdGFIXG4gICAgKX08L3N0cm9uZz5gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1zdGF0cycpIS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2PjxzcGFuPk11bHRpcGxpZXI8L3NwYW4+PHN0cm9uZz5cdTAwRDcke3RoaXMubXVsdGlwbGllci50b0ZpeGVkKDEpfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdj48c3Bhbj5TcGVlZCBCb251czwvc3Bhbj48c3Ryb25nPiske3NwZWVkQm9udXN9PC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2PjxzcGFuPlJvdXRlIFNjb3JlPC9zcGFuPjxzdHJvbmc+KyR7bGV2ZWxFYXJuZWR9PC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2PjxzcGFuPlRvdGFsIFNjb3JlPC9zcGFuPjxzdHJvbmc+JHt0aGlzLnNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgIGA7XG4gICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpITtcbiAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdTdXJ2ZXkgQWdhaW4nIDogJ05leHQgUm91dGUgXHUyMTkyJztcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlSGVscChzaG93OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zaG93SGVscCA9IHNob3c7XG4gICAgdGhpcy5oZWxwTW9kYWxFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvdyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5MZXZlbE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuc2hvd0xldmVsTW9kYWwgPSB0cnVlO1xuICAgIHRoaXMucmVuZGVyTGV2ZWxNb2RhbCgpO1xuICAgIHRoaXMubGV2ZWxNb2RhbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZUxldmVsTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zaG93TGV2ZWxNb2RhbCA9IGZhbHNlO1xuICAgIHRoaXMubGV2ZWxNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJMZXZlbE1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGxpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1saXN0Jyk7XG4gICAgaWYgKCFsaXN0RWwpIHJldHVybjtcbiAgICBsaXN0RWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBMRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyhsdmwuaWQpO1xuICAgICAgY29uc3QgYmVzdCA9IHRoaXMuc2F2ZURhdGEuYmVzdFNjb3Jlc1tsdmwuaWRdO1xuICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgaXRlbS50eXBlID0gJ2J1dHRvbic7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9IGBsZXZlbC1pdGVtICR7aWR4ID09PSB0aGlzLmxldmVsSW5kZXggPyAnY3VycmVudCcgOiAnJ30gJHtcbiAgICAgICAgZG9uZSA/ICdjb21wbGV0ZWQnIDogJydcbiAgICAgIH1gO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZXZlbC1pdGVtLWxlZnRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtaXRlbS10aXRsZVwiPiR7bHZsLmlkfS4gJHtsdmwubmFtZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtaXRlbS1zdWJcIj4ke2x2bC5zdWJ0aXRsZX0gXHUyMDIyICR7bHZsLnNsb3RDb3VudH0gU3RlcHM8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZXZlbC1pdGVtLXJpZ2h0XCI+XG4gICAgICAgICAgJHtkb25lID8gYDxzcGFuIGNsYXNzPVwiYmFkZ2UgYmFkZ2UtbmV1dHJhbGl6ZWRcIj5cdTI3MTMgJHtiZXN0ID8/IDB9IHB0czwvc3Bhbj5gIDogJzxzcGFuIGNsYXNzPVwiYmFkZ2VcIj5TdXJ2ZXk8L3NwYW4+J31cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgaXRlbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV90YXAnKTtcbiAgICAgICAgdGhpcy5jbG9zZUxldmVsTW9kYWwoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoaWR4KTtcbiAgICAgIH0pO1xuICAgICAgbGlzdEVsLmFwcGVuZENoaWxkKGl0ZW0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldEhhbmRsZSgpOiBHYW1lSGFuZGxlIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICByZXR1cm4ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICBjb25zdCBhY3RpdmVGdW1lcyA9IHNlbGYucGxhY2VkLmZpbHRlcigocCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGRlZiA9IHNlbGYubGV2ZWwuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gcC5jYXJkSWQpO1xuICAgICAgICAgIHJldHVybiBCb29sZWFuKGRlZj8udm9sYXRpbGUgJiYgIXAubmV1dHJhbGl6ZWQgJiYgcC5zdGFiaWxpdHkgPCA2OCk7XG4gICAgICAgIH0pLmxlbmd0aDtcbiAgICAgICAgY29uc3Qgc2Fib3RhZ2VkU2xvdHMgPSBzZWxmLnBsYWNlZC5maWx0ZXIoKHApID0+IHAuc2Fib3RhZ2VkKS5sZW5ndGg7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzZWxmLnNjcmVlbixcbiAgICAgICAgICBzY29yZTogc2VsZi5zY29yZSxcbiAgICAgICAgICBsaXZlczogMyxcbiAgICAgICAgICBsZXZlbEluZGV4OiBzZWxmLmxldmVsSW5kZXgsXG4gICAgICAgICAgbGV2ZWxOYW1lOiBzZWxmLmxldmVsLm5hbWUsXG4gICAgICAgICAgbXVsdGlwbGllcjogTnVtYmVyKHNlbGYubXVsdGlwbGllci50b0ZpeGVkKDIpKSxcbiAgICAgICAgICBwbGFjZWRDb3VudDogc2VsZi5wbGFjZWQubGVuZ3RoLFxuICAgICAgICAgIG5ldERlbHRhSDogc2VsZi5sYXN0VGFsbHkubmV0RGVsdGFILFxuICAgICAgICAgIHRhcmdldERlbHRhSDogc2VsZi5sZXZlbC50YXJnZXREZWx0YUgsXG4gICAgICAgICAgbWF0Y2hlc1RhcmdldDogc2VsZi5sYXN0VGFsbHkubWF0Y2hlc1RhcmdldCxcbiAgICAgICAgICBhY3RpdmVGdW1lcyxcbiAgICAgICAgICBzYWJvdGFnZWRTbG90cyxcbiAgICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4gc2VsZi5zaW0oc2Vjb25kcyksXG4gICAgICBwYXVzZTogKCkgPT4gc2VsZi5wYXVzZSgpLFxuICAgICAgcmVzdW1lOiAoKSA9PiBzZWxmLnJlc3VtZSgpLFxuICAgICAgc3RhcnRHYW1lOiAoaWR4PzogbnVtYmVyKSA9PiBzZWxmLnN0YXJ0R2FtZShpZHggPz8gMCksXG4gICAgICBsb2FkTGV2ZWw6IChpZHg6IG51bWJlcikgPT4ge1xuICAgICAgICBzZWxmLmxvYWRMZXZlbChpZHgsIHRydWUpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRW50aGFscHlHYW1lIH0gZnJvbSAnLi9nYW1lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnRzIGlmIGZvbnQgbG9hZGluZyBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGdhbWUgPSBuZXcgRW50aGFscHlHYW1lKCk7XG4gIHdpbmRvdy5nYW1lID0gZ2FtZS5nZXRIYW5kbGUoKTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICAgIHZvaWQgYm9vdCgpO1xuICB9KTtcbn0gZWxzZSB7XG4gIHZvaWQgYm9vdCgpO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFhQSxNQUFNLFdBQW9DO0FBQUEsSUFDeEMsWUFBWTtBQUFBLElBQ1osYUFBYTtBQUFBLElBQ2IsTUFBTTtBQUFBLElBQ04sVUFBVTtBQUFBLElBQ1YsWUFBWTtBQUFBLElBQ1osWUFBWTtBQUFBLElBQ1osT0FBTztBQUFBLElBQ1AsZUFBZTtBQUFBLElBQ2YsY0FBYztBQUFBLElBQ2QsUUFBUTtBQUFBLElBQ1IsUUFBUTtBQUFBLEVBQ1Y7QUFFTyxNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNoQixNQUEyQjtBQUFBLElBQzNCLFVBQVUsb0JBQUksSUFBMEI7QUFBQSxJQUN4QyxRQUFpQztBQUFBLElBQ2pDLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUNSLGlCQUFpQjtBQUFBLElBRXpCLFlBQVksZUFBZSxPQUFPO0FBQ2hDLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FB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
