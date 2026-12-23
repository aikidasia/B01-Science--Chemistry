import { formatFormulaHTML } from '../data/samples';
import type { ChemistrySample, GameStateSnapshot, StageId } from '../types';

export interface ConsoleCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onSelectStage1Option: (elIdx: number, value: number) => void;
  onSelectStage2Option: (elIdx: number, value: number) => void;
  onSelectWholeMult: (mult: number) => void;
  onSelectMolFactor: (factor: number) => void;
  onLockStage: () => void;
  onToggleMute: () => void;
}

export class ConsoleUI {
  private uiLayer = document.getElementById('ui-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private helpModal = document.getElementById('help-modal')!;

  private hudPod = document.getElementById('hud-pod')!;
  private hudCredits = document.getElementById('hud-credits')!;
  private hudBoost = document.getElementById('hud-boost')!;
  private hudBoostBar = document.getElementById('hud-boost-bar')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
  private btnCloseHelp = document.getElementById('btn-close-help') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnLockStage = document.getElementById('btn-lock-stage') as HTMLButtonElement;

  private sampleCode = document.getElementById('sample-code')!;
  private sampleName = document.getElementById('sample-name')!;
  private samplePeak = document.getElementById('sample-peak')!;
  private activeBuffBanner = document.getElementById('active-buff-banner')!;

  private stepPills = [
    document.getElementById('step-pill-1')!,
    document.getElementById('step-pill-2')!,
    document.getElementById('step-pill-3')!,
  ];
  private stageGuide = document.getElementById('stage-guide')!;
  private elementsList = document.getElementById('elements-list')!;
  private stage3Panel = document.getElementById('stage3-panel')!;
  private statusMsg = document.getElementById('status-msg')!;

  private titleHighscore = document.getElementById('title-highscore')!;
  private goCredits = document.getElementById('go-credits')!;
  private goPods = document.getElementById('go-pods')!;
  private goStreak = document.getElementById('go-streak')!;

  private callbacks: ConsoleCallbacks;

  constructor(callbacks: ConsoleCallbacks) {
    this.callbacks = callbacks;
    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnRestart.addEventListener('click', () => this.callbacks.onRestart());
    this.btnLockStage.addEventListener('click', () => this.callbacks.onLockStage());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
    this.btnHelp.addEventListener('click', () => {
      this.helpModal.classList.remove('hidden');
    });
    this.btnCloseHelp.addEventListener('click', () => {
      this.helpModal.classList.add('hidden');
    });
  }

  public syncScreen(state: GameStateSnapshot): void {
    this.titleHighscore.textContent = String(state.highScore);
    this.btnMute.textContent = state.muted ? 'SFX OFF' : 'SFX ON';

    if (state.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.uiLayer.classList.add('hidden');
      this.gameoverOverlay.classList.add('hidden');
    } else if (state.screen === 'playing') {
      this.titleOverlay.classList.add('hidden');
      this.gameoverOverlay.classList.add('hidden');
      this.uiLayer.classList.remove('hidden');
    } else {
      this.titleOverlay.classList.add('hidden');
      this.uiLayer.classList.add('hidden');
      this.gameoverOverlay.classList.remove('hidden');
      this.goCredits.textContent = String(state.credits);
      this.goPods.textContent = `${state.totalSamples} / ${state.totalSamples}`;
      this.goStreak.textContent = `${state.bestStreak}×`;
    }
  }

  public syncHud(state: GameStateSnapshot): void {
    const podNum = String(Math.min(state.sampleIndex + 1, state.totalSamples)).padStart(2, '0');
    const totNum = String(state.totalSamples).padStart(2, '0');
    this.hudPod.textContent = `${podNum} / ${totNum}`;
    this.hudCredits.textContent = String(state.credits);
    this.hudBoost.textContent = `${state.boostMultiplier.toFixed(1)}×`;

    const pct =
      state.boostMaxTimer > 0
        ? Math.max(0, Math.min(100, (state.boostTimer / state.boostMaxTimer) * 100))
        : 0;
    this.hudBoostBar.style.width = `${pct}%`;

    this.uiLayer.classList.toggle('boost-active', state.boostMultiplier > 1.0);
    this.uiLayer.classList.toggle('power-flicker', state.powerFluctuating);

    // Active buffs banner
    const buffTags: string[] = [];
    if (state.buffs.doubleCredits) buffTags.push('2× CREDITS READY');
    if (state.buffs.stabilizeRemaining > 0) {
      buffTags.push(`BOOST FROZEN (${Math.ceil(state.buffs.stabilizeRemaining)}s)`);
    }
    if (buffTags.length > 0) {
      this.activeBuffBanner.textContent = buffTags.join('  •  ');
      this.activeBuffBanner.classList.remove('hidden');
    } else {
      this.activeBuffBanner.classList.add('hidden');
    }
  }

  public setStatus(text: string, tone: 'neutral' | 'err' | 'ok' = 'neutral'): void {
    this.statusMsg.textContent = text;
    this.statusMsg.classList.remove('err', 'ok');
    if (tone === 'err') this.statusMsg.classList.add('err');
    if (tone === 'ok') this.statusMsg.classList.add('ok');
  }

  public renderSampleStage(
    sample: ChemistrySample,
    stage: StageId,
    selectedStage1: Array<number | null>,
    selectedStage2: Array<number | null>,
    selectedWholeMult: number,
    selectedMolFactor: number
  ): void {
    this.sampleCode.textContent = sample.code;
    this.sampleName.textContent = sample.name;
    this.samplePeak.textContent = `SCANNER PEAK: ${sample.targetMolarMass.toFixed(1)} g/mol`;

    this.stepPills.forEach((pill, i) => {
      const s = i + 1;
      pill.classList.remove('active', 'done');
      if (s < stage) pill.classList.add('done');
      else if (s === stage) pill.classList.add('active');
    });

    if (stage === 1) {
      const tip = sample.tutorialHint
        ? ` <em>(${sample.tutorialHint})</em>`
        : '';
      this.stageGuide.innerHTML =
        `<strong>STAGE 1 — MASS → MOLES:</strong> Divide each element's % mass by its atomic mass (g/mol).${tip}`;
      this.btnLockStage.textContent = 'LOCK STAGE 1';
      this.btnLockStage.classList.remove('transmit');
      this.elementsList.classList.remove('hidden');
      this.stage3Panel.classList.add('hidden');

      this.elementsList.innerHTML = '';
      sample.elements.forEach((el, idx) => {
        const row = document.createElement('div');
        row.className = 'element-row';
        row.innerHTML = `
          <div class="el-info">
            <div class="el-symbol">${el.symbol}</div>
            <div class="el-meta">
              <div class="el-pct">${el.massPct.toFixed(1)}%</div>
              <div class="el-amass">Ar = ${el.atomicMass.toFixed(1)}</div>
            </div>
          </div>
          <div class="el-choices"></div>
        `;
        const choicesWrap = row.querySelector('.el-choices')!;
        el.moleChoices.forEach((val) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dial-opt';
          if (selectedStage1[idx] !== null && Math.abs(selectedStage1[idx]! - val) < 0.01) {
            btn.classList.add('selected');
          }
          btn.textContent = `${val.toFixed(2)} mol`;
          btn.addEventListener('click', () =>
            this.callbacks.onSelectStage1Option(idx, val)
          );
          choicesWrap.appendChild(btn);
        });
        this.elementsList.appendChild(row);
      });
    } else if (stage === 2) {
      const minMole = Math.min(...sample.elements.map((e) => e.moles));
      this.stageGuide.innerHTML =
        `<strong>STAGE 2 — DIVIDE BY SMALLEST:</strong> Divide every mole value by <strong>${minMole.toFixed(2)} mol</strong> to find the raw ratio.`;
      this.btnLockStage.textContent = 'LOCK STAGE 2';
      this.btnLockStage.classList.remove('transmit');
      this.elementsList.classList.remove('hidden');
      this.stage3Panel.classList.add('hidden');

      this.elementsList.innerHTML = '';
      sample.elements.forEach((el, idx) => {
        const isSmallest = Math.abs(el.moles - minMole) < 0.02;
        const row = document.createElement('div');
        row.className = 'element-row';
        row.innerHTML = `
          <div class="el-info">
            <div class="el-symbol">${el.symbol}</div>
            <div class="el-meta">
              <div class="el-pct">${el.moles.toFixed(2)} mol</div>
              <div class="el-amass">${isSmallest ? 'SMALLEST' : `÷ ${minMole.toFixed(2)}`}</div>
            </div>
          </div>
          <div class="el-choices"></div>
        `;
        const choicesWrap = row.querySelector('.el-choices')!;
        el.ratioChoices.forEach((val) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dial-opt';
          if (selectedStage2[idx] !== null && Math.abs(selectedStage2[idx]! - val) < 0.01) {
            btn.classList.add('selected');
          }
          btn.textContent = val.toFixed(2);
          btn.addEventListener('click', () =>
            this.callbacks.onSelectStage2Option(idx, val)
          );
          choicesWrap.appendChild(btn);
        });
        this.elementsList.appendChild(row);
      });
    } else {
      // Stage 3: Scale to whole numbers & match Scanner Molar Mass Peak
      const rawRatiosText = sample.elements
        .map((e) => `${e.symbol}:${e.ratio.toFixed(2)}`)
        .join('  ');
      this.stageGuide.innerHTML =
        `<strong>STAGE 3 — WHOLE NUMBERS &amp; PEAK:</strong> Clear decimals (<em>${rawRatiosText}</em>), then scale to match <strong>${sample.targetMolarMass.toFixed(1)} g/mol</strong>.`;
      this.btnLockStage.textContent = 'CRACK POD & TRANSMIT';
      this.btnLockStage.classList.add('transmit');
      this.elementsList.classList.add('hidden');
      this.stage3Panel.classList.remove('hidden');

      const empElements = sample.elements.map((el) => ({
        symbol: el.symbol,
        count: el.ratio * selectedWholeMult,
      }));
      const molElements = empElements.map((el) => ({
        symbol: el.symbol,
        count: el.count * selectedMolFactor,
      }));
      const liveMolMass = sample.elements.reduce(
        (sum, el) =>
          sum + el.atomicMass * el.ratio * selectedWholeMult * selectedMolFactor,
        0
      );
      const isPeakMatch =
        Math.abs(liveMolMass - sample.targetMolarMass) < 1.2 &&
        empElements.every((e) => Math.abs(e.count - Math.round(e.count)) < 0.06);

      this.stage3Panel.innerHTML = `
        <div class="scale-card">
          <div class="scale-row">
            <span class="scale-label">A. WHOLE-NUMBER MULTIPLIER (EMPIRICAL)</span>
            <div class="btn-row" id="whole-mult-row"></div>
          </div>
          <div class="scale-row">
            <span class="scale-label">B. MOLECULAR FACTOR (MATCH PEAK)</span>
            <div class="btn-row" id="mol-factor-row"></div>
          </div>
        </div>
        <div class="formula-readout-box">
          <div class="formula-cell">
            <span class="hud-label">EMPIRICAL FORMULA</span>
            <div class="formula-big">${formatFormulaHTML(empElements)}</div>
          </div>
          <div class="formula-cell">
            <span class="hud-label">MOLECULAR FORMULA</span>
            <div class="formula-big">${formatFormulaHTML(molElements)}</div>
            <div class="mass-compare">
              CALC: <span class="${isPeakMatch ? 'match' : 'mismatch'}">${liveMolMass.toFixed(1)}</span> / PEAK: ${sample.targetMolarMass.toFixed(1)} g/mol
            </div>
          </div>
        </div>
      `;

      const wholeRow = this.stage3Panel.querySelector('#whole-mult-row')!;
      [1, 2, 3].forEach((m) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `mult-btn ${selectedWholeMult === m ? 'selected' : ''}`;
        btn.textContent = `×${m}`;
        btn.addEventListener('click', () => this.callbacks.onSelectWholeMult(m));
        wholeRow.appendChild(btn);
      });

      const molRow = this.stage3Panel.querySelector('#mol-factor-row')!;
      [1, 2, 3, 4, 6].forEach((f) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `mult-btn ${selectedMolFactor === f ? 'selected' : ''}`;
        btn.textContent = `×${f}`;
        btn.addEventListener('click', () => this.callbacks.onSelectMolFactor(f));
        molRow.appendChild(btn);
      });
    }
  }
}
