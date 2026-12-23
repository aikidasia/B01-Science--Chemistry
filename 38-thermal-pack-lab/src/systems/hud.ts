import {
  ACTIVATORS,
  FILL_RATIOS,
  ORDERS,
  POUCH_MATERIALS,
  REAGENTS,
  computeReactionPhysics,
  getOrder,
  getPouchMaterial,
  getReagent,
} from '../data/chemistry';
import type { ConsoleButtonId, LabSnapshot } from '../types';
import type { LabSimulation } from './simulation';

export class LabHud {
  private readonly titleOverlay = document.getElementById('title-overlay')!;
  private readonly hudRoot = document.getElementById('hud-root')!;
  private readonly btnStart = document.getElementById('btn-start-game')!;
  private readonly titleInputHint = document.getElementById('title-input-hint')!;

  private readonly pillOrderName = document.getElementById('pill-order-name')!;
  private readonly pillOrderTarget = document.getElementById('pill-order-target')!;
  private readonly pillOrderSign = document.getElementById('pill-order-sign')!;
  private readonly pillOrderDrop = document.getElementById('pill-order-drop')!;
  private readonly hudScore = document.getElementById('hud-score')!;
  private readonly btnThermalCam = document.getElementById('btn-thermal-cam')!;
  private readonly btnMute = document.getElementById('btn-mute')!;
  private readonly btnOrdersToggle = document.getElementById('btn-orders-toggle')!;
  private readonly ordersPanel = document.getElementById('orders-panel')!;
  private readonly ordersList = document.getElementById('orders-list')!;
  private readonly ordersProgressLabel = document.getElementById('orders-progress-label')!;

  private readonly benchStatus = document.getElementById('bench-status')!;
  private readonly evalCard = document.getElementById('eval-card')!;
  private readonly evalTitle = document.getElementById('eval-title')!;
  private readonly evalStars = document.getElementById('eval-stars')!;
  private readonly evalMetrics = document.getElementById('eval-metrics')!;
  private readonly btnEvalRetest = document.getElementById('btn-eval-retest')!;
  private readonly btnEvalNext = document.getElementById('btn-eval-next')!;

  private readonly diagramSvg = document.getElementById('pe-diagram')!;
  private readonly diagramTypeBadge = document.getElementById('diagram-type-badge')!;
  private readonly hudTemp = document.getElementById('hud-temp')!;
  private readonly hudPressure = document.getElementById('hud-pressure')!;
  private readonly tempMeterFill = document.getElementById('temp-meter-fill')!;
  private readonly pressureMeterFill = document.getElementById('pressure-meter-fill')!;

  private readonly consoleBox = document.getElementById('console-box')!;
  private readonly consoleStatus = document.getElementById('console-status')!;
  private readonly consoleButtons: HTMLButtonElement[];

  private readonly reagentChips = document.getElementById('reagent-chips')!;
  private readonly activatorChips = document.getElementById('activator-chips')!;
  private readonly fillChips = document.getElementById('fill-chips')!;
  private readonly pouchChips = document.getElementById('pouch-chips')!;
  private readonly btnPrimaryAction = document.getElementById(
    'btn-primary-action'
  ) as HTMLButtonElement;

  private glitchTick = 0;

  constructor(private readonly sim: LabSimulation) {
    this.consoleButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('[data-console]')
    );

    if (window.matchMedia?.('(pointer: coarse)').matches) {
      this.titleInputHint.textContent = 'Tap to Start Lab Shift';
    }

    this.buildStaticControls();
    this.bindEvents();
    this.render(this.sim.getSnapshot());
  }

  private buildStaticControls(): void {
    // Reagents
    this.reagentChips.innerHTML = '';
    for (const r of REAGENTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip-btn ${r.type === 'exothermic' ? 'exo-chip' : ''}`;
      btn.dataset.reagent = r.id;
      btn.innerHTML = `<span>${r.shortName}</span><span class="chip-formula">${r.formula}</span>`;
      btn.addEventListener('click', () => this.sim.setReagent(r.id));
      this.reagentChips.appendChild(btn);
    }

    // Activators
    this.activatorChips.innerHTML = '';
    for (const a of ACTIVATORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.dataset.activator = a.id;
      btn.textContent = a.shortName;
      btn.addEventListener('click', () => this.sim.setActivator(a.id));
      this.activatorChips.appendChild(btn);
    }

    // Fill ratios
    this.fillChips.innerHTML = '';
    for (const f of FILL_RATIOS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.dataset.fill = String(f.value);
      btn.textContent = f.label;
      btn.addEventListener('click', () => this.sim.setFillRatio(f.value));
      this.fillChips.appendChild(btn);
    }

    // Pouch materials
    this.pouchChips.innerHTML = '';
    for (const p of POUCH_MATERIALS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.dataset.pouch = p.id;
      btn.textContent = p.shortName;
      btn.addEventListener('click', () => this.sim.setPouchMaterial(p.id));
      this.pouchChips.appendChild(btn);
    }
  }

  private bindEvents(): void {
    const startHandler = () => this.sim.startGame();
    this.btnStart.addEventListener('click', startHandler);
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) startHandler();
    });

    this.btnThermalCam.addEventListener('click', () => this.sim.toggleThermalCam());
    this.btnMute.addEventListener('click', () => this.sim.toggleMute());
    this.btnOrdersToggle.addEventListener('click', () => {
      this.ordersPanel.classList.toggle('mobile-open');
    });

    this.btnPrimaryAction.addEventListener('click', () => this.sim.advanceBenchAction());
    this.btnEvalRetest.addEventListener('click', () => {
      this.sim.resetBenchForOrder();
      this.render(this.sim.getSnapshot());
    });
    this.btnEvalNext.addEventListener('click', () => this.sim.selectNextOrder());

    for (const btn of this.consoleButtons) {
      btn.addEventListener('click', () => {
        const id = btn.dataset.console as ConsoleButtonId;
        this.sim.pressConsoleButton(id);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (this.sim.getSnapshot().screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.sim.startGame();
        }
        return;
      }
      if (e.key === 't' || e.key === 'T') {
        this.sim.toggleThermalCam();
      } else if (e.key === 'm' || e.key === 'M') {
        this.sim.toggleMute();
      } else if (e.key === ' ' || e.key === 'Enter') {
        const snap = this.sim.getSnapshot();
        if (!snap.leakActive && snap.phase !== 'reacting' && snap.phase !== 'dropping') {
          e.preventDefault();
          this.sim.advanceBenchAction();
        }
      }
    });

    this.sim.on('change', (snap: LabSnapshot) => this.render(snap));
    this.sim.on('telemetryTick', () => this.renderTelemetry(this.sim.getSnapshot()));
  }

  public render(snap: LabSnapshot): void {
    // Title vs Playing
    if (snap.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.hudRoot.classList.add('hidden');
      return;
    }
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');

    const order = getOrder(snap.activeOrderId);
    const completedCount = Object.keys(snap.completedOrders).length;

    // Top bar
    this.pillOrderName.textContent = `${order.code}: ${order.title}`;
    this.pillOrderTarget.textContent = `${order.targetMinC}°C to ${order.targetMaxC}°C`;
    this.pillOrderSign.textContent =
      order.requiredType === 'endothermic' ? '+ΔH Endo' : '-ΔH Exo';
    this.pillOrderSign.className = `tag ${
      order.requiredType === 'endothermic' ? 'tag-endo' : 'tag-exo'
    }`;
    this.pillOrderDrop.textContent = `Drop ${order.dropHeightM.toFixed(1)}m`;

    this.hudScore.textContent = `${completedCount}/${ORDERS.length} | ${snap.score} pts`;
    this.ordersProgressLabel.textContent = `${completedCount}/${ORDERS.length}`;

    this.btnThermalCam.textContent = `Thermal Cam: ${snap.thermalCamOn ? 'ON' : 'OFF'}`;
    this.btnThermalCam.classList.toggle('active-thermal', snap.thermalCamOn);
    this.btnMute.textContent = `Audio: ${snap.muted ? 'OFF' : 'ON'}`;

    // Orders list
    this.ordersList.innerHTML = '';
    for (const o of ORDERS) {
      const done = snap.completedOrders[o.id];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `order-card ${o.id === snap.activeOrderId ? 'selected' : ''} ${
        o.requiredType === 'exothermic' ? 'exo-order' : ''
      }`;
      const stars = done ? '★'.repeat(done.stars) + '☆'.repeat(3 - done.stars) : '☆☆☆';
      const signText = o.requiredType === 'endothermic' ? '+ΔH' : '-ΔH';
      card.innerHTML = `
        <div class="order-card-top">
          <span>${o.title}</span>
          <span class="stars-text">${stars}</span>
        </div>
        <div class="order-card-meta">
          <span>${o.targetMinC}°..${o.targetMaxC}°C (${signText})</span>
          <span>Drop ${o.dropHeightM.toFixed(1)}m</span>
        </div>
      `;
      card.addEventListener('click', () => {
        this.sim.selectOrder(o.id);
        this.ordersPanel.classList.remove('mobile-open');
      });
      this.ordersList.appendChild(card);
    }

    // Status banner
    this.benchStatus.textContent = snap.statusMessage;
    this.benchStatus.classList.toggle('alarm', snap.leakActive);

    // Evaluation card
    if (snap.phase === 'evaluated' && snap.lastEvaluation) {
      const ev = snap.lastEvaluation;
      this.evalCard.classList.add('visible');
      this.evalCard.classList.toggle('failed', !ev.passed);
      this.evalTitle.textContent = ev.passed
        ? `Order Certified — Grade ${ev.grade}`
        : 'Prototype Rejected';
      this.evalStars.textContent = ev.passed
        ? '★'.repeat(ev.stars) + '☆'.repeat(3 - ev.stars)
        : '✕ ✕ ✕';
      this.evalMetrics.innerHTML = `
        Measured Temp: <strong>${ev.measuredTempC.toFixed(1)}°C</strong> (${ev.tempPassed ? 'PASS' : 'OUT OF RANGE'})<br/>
        Enthalpy Sign: <strong>${ev.deltaH > 0 ? '+' : ''}${ev.deltaH.toFixed(1)} kJ/mol</strong> (${ev.enthalpyPassed ? 'PASS' : 'MISMATCH'})<br/>
        Drop Endurance: <strong>${order.dropHeightM.toFixed(1)}m</strong> (${ev.dropPassed ? 'SURVIVED' : 'RUPTURED'})
      `;
    } else {
      this.evalCard.classList.remove('visible');
    }

    // Chip selection state
    const mixingLocked = snap.phase !== 'mixing' || snap.leakActive;
    for (const el of this.reagentChips.querySelectorAll<HTMLButtonElement>('button')) {
      el.classList.toggle('selected', el.dataset.reagent === snap.config.reagentId);
      el.disabled = mixingLocked;
    }
    for (const el of this.activatorChips.querySelectorAll<HTMLButtonElement>('button')) {
      el.classList.toggle('selected', el.dataset.activator === snap.config.activatorId);
      el.disabled = mixingLocked;
    }
    for (const el of this.fillChips.querySelectorAll<HTMLButtonElement>('button')) {
      el.classList.toggle('selected', Number(el.dataset.fill) === snap.config.fillRatio);
      el.disabled = mixingLocked;
    }
    for (const el of this.pouchChips.querySelectorAll<HTMLButtonElement>('button')) {
      el.classList.toggle('selected', el.dataset.pouch === snap.config.pouchId);
      el.disabled = mixingLocked;
    }

    // Primary workflow button
    this.btnPrimaryAction.classList.remove('exo-action', 'drop-action');
    if (snap.leakActive) {
      this.btnPrimaryAction.textContent = 'Reset Console!';
      this.btnPrimaryAction.disabled = true;
    } else if (snap.phase === 'mixing') {
      this.btnPrimaryAction.textContent = 'Seal Pouch';
      this.btnPrimaryAction.disabled = false;
    } else if (snap.phase === 'sealed') {
      this.btnPrimaryAction.textContent = 'Crush Capsule';
      this.btnPrimaryAction.disabled = false;
      const r = getReagent(snap.config.reagentId);
      if (r.type === 'exothermic') this.btnPrimaryAction.classList.add('exo-action');
    } else if (snap.phase === 'reacting') {
      this.btnPrimaryAction.textContent = 'Reacting...';
      this.btnPrimaryAction.disabled = true;
    } else if (snap.phase === 'ready_drop') {
      this.btnPrimaryAction.textContent = `Run ${order.dropHeightM.toFixed(1)}m Drop`;
      this.btnPrimaryAction.classList.add('drop-action');
      this.btnPrimaryAction.disabled = false;
    } else if (snap.phase === 'dropping') {
      this.btnPrimaryAction.textContent = 'Dropping...';
      this.btnPrimaryAction.disabled = true;
    } else {
      this.btnPrimaryAction.textContent = 'New Prototype';
      this.btnPrimaryAction.disabled = false;
    }

    // Control Console
    this.consoleBox.classList.toggle('leak-active', snap.leakActive);
    if (snap.leakActive) {
      const nextBtn = snap.leakSequence[snap.leakStepIndex];
      this.consoleStatus.textContent = `RESET ${snap.leakStepIndex + 1}/${snap.leakSequence.length}: PRESS ${nextBtn}`;
    } else {
      this.consoleStatus.textContent = 'CONSOLE: SENSORS NOMINAL';
    }

    for (const btn of this.consoleButtons) {
      const id = btn.dataset.console as ConsoleButtonId;
      btn.classList.remove('target-step', 'done-step');
      if (snap.leakActive) {
        const expected = snap.leakSequence[snap.leakStepIndex];
        const doneSlice = snap.leakSequence.slice(0, snap.leakStepIndex);
        if (id === expected) {
          btn.classList.add('target-step');
        } else if (doneSlice.includes(id)) {
          btn.classList.add('done-step');
        }
      }
    }

    this.renderTelemetry(snap);
  }

  private renderTelemetry(snap: LabSnapshot): void {
    const reagent = getReagent(snap.config.reagentId);
    const pouch = getPouchMaterial(snap.config.pouchId);
    const physics = computeReactionPhysics(snap.config);

    // Temperature readout (erratic glitch during leak!)
    this.hudTemp.classList.remove('endo', 'exo', 'danger');
    if (snap.leakActive) {
      this.glitchTick += 1;
      const erratic = (
        Math.sin(this.glitchTick * 1.9) * 58 +
        25 +
        (this.glitchTick % 7) * 3.1
      ).toFixed(1);
      this.hudTemp.textContent = `ERR ${erratic}°C`;
      this.hudTemp.classList.add('danger');
      this.tempMeterFill.style.width = `${30 + ((this.glitchTick * 19) % 70)}%`;
      this.tempMeterFill.style.background = '#f43f5e';
    } else {
      this.hudTemp.textContent = `${snap.currentTempC.toFixed(1)}°C`;
      if (snap.currentTempC < 18) {
        this.hudTemp.classList.add('endo');
        this.tempMeterFill.style.background = '#38bdf8';
      } else if (snap.currentTempC > 24) {
        this.hudTemp.classList.add('exo');
        this.tempMeterFill.style.background = '#fb923c';
      } else {
        this.tempMeterFill.style.background = '#94a3b8';
      }
      const normTemp = Math.max(0, Math.min(100, ((snap.currentTempC + 15) / 100) * 100));
      this.tempMeterFill.style.width = `${normTemp}%`;
    }

    // Pressure readout
    this.hudPressure.classList.remove('danger');
    const pressurePct = Math.min(100, (snap.pressurePsi / pouch.maxPressurePsi) * 100);
    if (snap.leakActive) {
      this.hudPressure.textContent = 'RUPTURED';
      this.hudPressure.classList.add('danger');
      this.pressureMeterFill.style.width = '100%';
      this.pressureMeterFill.style.background = '#f43f5e';
    } else {
      this.hudPressure.textContent = `${snap.pressurePsi}/${pouch.maxPressurePsi} PSI`;
      this.pressureMeterFill.style.width = `${pressurePct}%`;
      this.pressureMeterFill.style.background =
        pressurePct > 85 ? '#f43f5e' : pressurePct > 65 ? '#fbbf24' : '#34d399';
    }

    // Live Potential Energy Diagram SVG
    this.renderEnergyDiagram(snap, reagent.type === 'endothermic', physics.compatible);
  }

  private renderEnergyDiagram(
    snap: LabSnapshot,
    isEndo: boolean,
    compatible: boolean
  ): void {
    const reagent = getReagent(snap.config.reagentId);
    const strokeColor = !compatible ? '#64748b' : isEndo ? '#38bdf8' : '#fb923c';
    const badgeText = !compatible
      ? 'NO REACTION'
      : isEndo
        ? `+${reagent.deltaH.toFixed(1)} kJ (ENDO)`
        : `${reagent.deltaH.toFixed(1)} kJ (EXO)`;

    this.diagramTypeBadge.textContent = badgeText;
    this.diagramTypeBadge.className = `tag ${isEndo ? 'tag-endo' : 'tag-exo'}`;

    // Key Y coordinates in 280x142 viewBox
    // Top=18, Bottom=122
    const yReact = isEndo ? 96 : 56;
    const yProd = !compatible ? yReact : isEndo ? 52 : 102;
    const yPeak = Math.min(yReact, yProd) - (compatible ? 28 : 10);

    // Reaction curve control points
    const x0 = 28;
    const x1 = 76;
    const xPeak = 136;
    const x2 = 196;
    const x3 = 256;

    const pathD = `M ${x0} ${yReact} L ${x1} ${yReact} C ${x1 + 24} ${yReact}, ${xPeak - 22} ${yPeak}, ${xPeak} ${yPeak} C ${xPeak + 22} ${yPeak}, ${x2 - 24} ${yProd}, ${x2} ${yProd} L ${x3} ${yProd}`;

    // Compute animated progress marker along the curve
    const t = snap.reactionProgress;
    let mx = x0 + 18;
    let my = yReact;
    if (t > 0) {
      if (t < 0.2) {
        const u = t / 0.2;
        mx = x0 + (x1 - x0) * u;
        my = yReact;
      } else if (t < 0.55) {
        const u = (t - 0.2) / 0.35;
        // Cubic Bezier from (x1, yReact) -> (xPeak, yPeak)
        const p0x = x1, p0y = yReact;
        const p1x = x1 + 24, p1y = yReact;
        const p2x = xPeak - 22, p2y = yPeak;
        const p3x = xPeak, p3y = yPeak;
        const inv = 1 - u;
        mx = inv ** 3 * p0x + 3 * inv ** 2 * u * p1x + 3 * inv * u ** 2 * p2x + u ** 3 * p3x;
        my = inv ** 3 * p0y + 3 * inv ** 2 * u * p1y + 3 * inv * u ** 2 * p2y + u ** 3 * p3y;
      } else if (t < 0.85) {
        const u = (t - 0.55) / 0.3;
        const p0x = xPeak, p0y = yPeak;
        const p1x = xPeak + 22, p1y = yPeak;
        const p2x = x2 - 24, p2y = yProd;
        const p3x = x2, p3y = yProd;
        const inv = 1 - u;
        mx = inv ** 3 * p0x + 3 * inv ** 2 * u * p1x + 3 * inv * u ** 2 * p2x + u ** 3 * p3x;
        my = inv ** 3 * p0y + 3 * inv ** 2 * u * p1y + 3 * inv * u ** 2 * p2y + u ** 3 * p3y;
      } else {
        const u = (t - 0.85) / 0.15;
        mx = x2 + (x3 - x2 - 12) * u;
        my = yProd;
      }
    }

    const dhMidY = (yReact + yProd) / 2 + 4;
    const dhLabel = !compatible ? 'ΔH = 0' : isEndo ? '+ΔH' : '-ΔH';

    this.diagramSvg.innerHTML = `
      <!-- Axes -->
      <line x1="22" y1="12" x2="22" y2="124" stroke="#475569" stroke-width="1.5" />
      <line x1="22" y1="124" x2="268" y2="124" stroke="#475569" stroke-width="1.5" />
      <text x="12" y="72" fill="#94a3b8" font-size="9" font-family="Space Mono, monospace" transform="rotate(-90 12 72)" text-anchor="middle">ENERGY</text>
      <text x="148" y="137" fill="#94a3b8" font-size="9" font-family="Space Mono, monospace" text-anchor="middle">REACTION PROGRESS</text>

      <!-- Reference dashed lines -->
      <line x1="${x1}" y1="${yReact}" x2="${x3}" y2="${yReact}" stroke="#334155" stroke-dasharray="3 3" stroke-width="1" />
      <line x1="${xPeak}" y1="${yPeak}" x2="${xPeak}" y2="${yReact}" stroke="#fbbf24" stroke-dasharray="2 2" stroke-width="1.2" />
      <text x="${xPeak + 5}" y="${(yPeak + yReact) / 2 + 2}" fill="#fbbf24" font-size="10" font-weight="700" font-family="Space Mono, monospace">Ea</text>

      <!-- Delta H bracket -->
      ${
        compatible
          ? `<line x1="228" y1="${yReact}" x2="228" y2="${yProd}" stroke="${strokeColor}" stroke-width="2" />
             <text x="234" y="${dhMidY}" fill="${strokeColor}" font-size="11" font-weight="700" font-family="Space Mono, monospace">${dhLabel}</text>`
          : ''
      }

      <!-- Energy curve -->
      <path d="${pathD}" fill="none" stroke="${strokeColor}" stroke-width="3" stroke-linecap="round" />

      <!-- Labels -->
      <text x="${x0 + 4}" y="${yReact - 6}" fill="#cbd5e1" font-size="9" font-family="Space Mono, monospace">Reactants</text>
      <text x="${x2 + 2}" y="${yProd - 6}" fill="#cbd5e1" font-size="9" font-family="Space Mono, monospace">Products</text>

      <!-- Live progress marker -->
      <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7" fill="${strokeColor}" opacity="0.28" />
      <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4.5" fill="#ffffff" stroke="${strokeColor}" stroke-width="2" />
    `;
  }
}
