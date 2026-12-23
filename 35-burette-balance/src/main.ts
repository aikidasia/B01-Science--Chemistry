import { LabAudio } from './audio';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { LabRenderer } from './renderer';
import { TitrationSimulation } from './simulation';
import type { GameHandleState, GameScreen, SaveData, ShipmentResult } from './types';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const titleOverlay = document.getElementById('title-overlay') as HTMLElement;
const topHud = document.getElementById('top-hud') as HTMLElement;
const controlDeck = document.getElementById('control-deck') as HTMLElement;
const analyzePanel = document.getElementById('analyze-panel') as HTMLElement;
const resultPanel = document.getElementById('result-panel') as HTMLElement;

const hudShipCode = document.getElementById('hud-ship-code') as HTMLElement;
const hudAcidName = document.getElementById('hud-acid-name') as HTMLElement;
const hudBaseSpec = document.getElementById('hud-base-spec') as HTMLElement;
const hudStars = document.getElementById('hud-stars') as HTMLElement;
const hudScore = document.getElementById('hud-score') as HTMLElement;

const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
const btnRetryTop = document.getElementById('btn-retry-top') as HTMLButtonElement;
const btnStream = document.getElementById('btn-stream') as HTMLButtonElement;
const btnDrip = document.getElementById('btn-drip') as HTMLButtonElement;
const btnDrop = document.getElementById('btn-drop') as HTMLButtonElement;
const btnSwirl = document.getElementById('btn-swirl') as HTMLButtonElement;
const btnLock = document.getElementById('btn-lock') as HTMLButtonElement;

const analyzeSub = document.getElementById('analyze-substitution') as HTMLElement;
const molarityChoicesEl = document.getElementById('molarity-choices') as HTMLElement;

const resultKicker = document.getElementById('result-kicker') as HTMLElement;
const resultTitle = document.getElementById('result-title') as HTMLElement;
const resultStarsEl = document.getElementById('result-stars') as HTMLElement;
const resultDetail = document.getElementById('result-detail') as HTMLElement;
const statDropErr = document.getElementById('stat-drop-err') as HTMLElement;
const statTrueM = document.getElementById('stat-true-m') as HTMLElement;
const statVol = document.getElementById('stat-vol') as HTMLElement;
const statPts = document.getElementById('stat-pts') as HTMLElement;
const btnRetryResult = document.getElementById('btn-retry-result') as HTMLButtonElement;
const btnNextShipment = document.getElementById('btn-next-shipment') as HTMLButtonElement;

let saveData: SaveData = structuredClone(DEFAULT_SAVE);
const audio = new LabAudio(false);
const renderer = new LabRenderer(canvas);

function computeTotalStars(bestStars: Record<number, number>): number {
  return Object.values(bestStars).reduce((sum, s) => sum + s, 0);
}

const sim = new TitrationSimulation(audio, {
  onScreenChange: (screen) => syncScreenUI(screen),
  onResultReady: (res) => handleResultReady(res),
});

function resizeCanvas(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(320, window.innerWidth);
  const h = Math.max(240, window.innerHeight);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  renderer.resize(w, h);
}

function updateHud(): void {
  const s = sim.shipment;
  hudShipCode.textContent = s.code;
  hudAcidName.textContent = `${s.acidFormula} • ${s.acidVolumeMl.toFixed(1)} mL`;
  hudBaseSpec.innerHTML = `<span class="chip-dim">NaOH</span> ${s.baseMolarity.toFixed(3)} M`;
  hudStars.textContent = `★ ${sim.totalStars}`;
  hudScore.textContent = `${sim.score} PTS`;
  btnMute.textContent = audio.isMuted() ? 'SFX OFF' : 'SFX ON';
}

function syncScreenUI(screen: GameScreen): void {
  titleOverlay.classList.toggle('hidden', screen !== 'title');
  topHud.classList.toggle('hidden', screen === 'title');
  controlDeck.classList.toggle('hidden', screen !== 'playing');
  analyzePanel.classList.toggle('hidden', screen !== 'analyze');
  resultPanel.classList.toggle('hidden', screen !== 'result');

  if (screen === 'playing') {
    updateHud();
  } else if (screen === 'analyze') {
    renderAnalyzePanel();
  }
  syncGameHandleState();
}

function renderAnalyzePanel(): void {
  const s = sim.shipment;
  analyzeSub.innerHTML = `M<sub>a</sub> = (${s.baseMolarity.toFixed(3)} M × ${sim.volumeAddedMl.toFixed(2)} mL) / ${s.acidVolumeMl.toFixed(1)} mL`;
  molarityChoicesEl.innerHTML = '';
  for (const choice of sim.molarityChoices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.textContent = choice.label;
    btn.addEventListener('click', () => {
      audio.unlock();
      sim.submitMolarityChoice(choice);
    });
    molarityChoicesEl.appendChild(btn);
  }
}

function handleResultReady(res: ShipmentResult): void {
  const prevBest = saveData.bestStars[res.shipment.id] ?? 0;
  if (res.stars > prevBest) {
    saveData.bestStars[res.shipment.id] = res.stars;
  }
  saveData.highScore = Math.max(saveData.highScore, sim.score);
  saveData.highestUnlocked = Math.max(saveData.highestUnlocked, res.shipment.id + 1);
  sim.totalStars = computeTotalStars(saveData.bestStars);
  void persistSaveData(saveData);
  updateHud();

  resultKicker.textContent = `${res.shipment.code} • ${res.shipment.acidName.toUpperCase()}`;
  resultTitle.textContent = res.verdictTitle;
  resultDetail.textContent = res.verdictDetail;

  resultStarsEl.innerHTML = '';
  for (let i = 1; i <= 3; i++) {
    const span = document.createElement('span');
    span.textContent = '★';
    span.className = i <= res.stars ? 'star-on' : 'star-off';
    resultStarsEl.appendChild(span);
  }

  const sign = res.dropError > 0.05 ? '+' : '';
  statDropErr.textContent =
    res.absDropError < 0.25 ? 'EXACT!' : `${sign}${res.dropError.toFixed(1)} drops`;
  statTrueM.textContent = `${res.trueMolarity.toFixed(3)} M`;
  statVol.textContent = `${res.measuredVolumeMl.toFixed(2)} mL`;
  statPts.textContent = `+${res.pointsEarned}`;
}

// Hold-control helpers for mouse & touch
let streamHeld = false;
let dripHeld = false;
let draggingStopcock = false;

function refreshValveFromInputs(): void {
  if (sim.screen !== 'playing') {
    sim.setValveTarget(0, false);
    btnStream.classList.remove('active');
    btnDrip.classList.remove('active');
    return;
  }
  if (draggingStopcock) return;
  if (streamHeld) {
    sim.setValveTarget(1.0, true);
    btnStream.classList.add('active');
    btnDrip.classList.remove('active');
  } else if (dripHeld) {
    sim.setValveTarget(0.36, true);
    btnDrip.classList.add('active');
    btnStream.classList.remove('active');
  } else {
    sim.setValveTarget(0, false);
    btnStream.classList.remove('active');
    btnDrip.classList.remove('active');
  }
}

function bindHoldButton(btn: HTMLButtonElement, onHold: (active: boolean) => void): void {
  const start = (e: Event) => {
    e.preventDefault();
    audio.unlock();
    onHold(true);
    refreshValveFromInputs();
  };
  const end = () => {
    onHold(false);
    refreshValveFromInputs();
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointerleave', end);
  btn.addEventListener('pointercancel', end);
}

bindHoldButton(btnStream, (v) => {
  streamHeld = v;
});
bindHoldButton(btnDrip, (v) => {
  dripHeld = v;
});

btnDrop.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.unlock();
  sim.addSingleDrop();
  navigator.vibrate?.(10);
});

btnSwirl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.unlock();
  sim.swirlAndSteady();
  navigator.vibrate?.(12);
});

btnLock.addEventListener('click', () => {
  audio.unlock();
  streamHeld = false;
  dripHeld = false;
  sim.lockEndpoint();
});

btnStart.addEventListener('click', () => {
  sim.startLab(0);
});

btnRetryTop.addEventListener('click', () => {
  audio.unlock();
  audio.play('ui_click', 0.6);
  streamHeld = false;
  dripHeld = false;
  sim.loadShipment(sim.shipmentIndex, true);
});

btnRetryResult.addEventListener('click', () => {
  audio.unlock();
  audio.play('ui_click', 0.6);
  sim.loadShipment(sim.shipmentIndex, true);
});

btnNextShipment.addEventListener('click', () => {
  audio.unlock();
  audio.play('ui_click', 0.65);
  sim.loadShipment(sim.shipmentIndex + 1, true);
});

btnMute.addEventListener('click', () => {
  audio.unlock();
  const muted = audio.toggleMute();
  saveData.muted = muted;
  void persistSaveData(saveData);
  updateHud();
});

// Direct canvas interaction: drag glass stopcock valve or tap flask to swirl
canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (sim.screen !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const L = renderer.layout;

  if (
    x >= L.stopcockHit.x &&
    x <= L.stopcockHit.x + L.stopcockHit.w &&
    y >= L.stopcockHit.y &&
    y <= L.stopcockHit.y + L.stopcockHit.h
  ) {
    draggingStopcock = true;
    canvas.setPointerCapture(e.pointerId);
    sim.setValveTarget(0.35, true);
    return;
  }

  if (
    x >= L.flaskHit.x &&
    x <= L.flaskHit.x + L.flaskHit.w &&
    y >= L.flaskHit.y &&
    y <= L.flaskHit.y + L.flaskHit.h
  ) {
    sim.swirlAndSteady();
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!draggingStopcock || sim.screen !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const y = e.clientY - rect.top;
  const dy = y - renderer.layout.stopcockY;
  // Dragging downward opens stopcock from 0 to 1
  const val = Math.max(0, Math.min(1, (dy + 18) / 52));
  sim.setValveTarget(val, false);
});

function releaseStopcockDrag(): void {
  if (draggingStopcock) {
    draggingStopcock = false;
    sim.setValveTarget(0, true);
  }
}
canvas.addEventListener('pointerup', releaseStopcockDrag);
canvas.addEventListener('pointercancel', releaseStopcockDrag);

// Keyboard controls
window.addEventListener('keydown', (e) => {
  if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) return;
  audio.unlock();

  if (sim.screen === 'title') {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      sim.startLab(0);
    }
    return;
  }

  if (sim.screen === 'result') {
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      sim.loadShipment(sim.shipmentIndex + 1, true);
    } else if (e.code === 'KeyR') {
      sim.loadShipment(sim.shipmentIndex, true);
    }
    return;
  }

  if (sim.screen !== 'playing') return;

  if (e.code === 'KeyF' || e.code === 'ArrowUp') {
    streamHeld = true;
    refreshValveFromInputs();
  } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
    dripHeld = true;
    refreshValveFromInputs();
  } else if (e.code === 'Space') {
    e.preventDefault();
    sim.addSingleDrop();
  } else if (e.code === 'KeyS') {
    sim.swirlAndSteady();
  } else if (e.code === 'Enter') {
    e.preventDefault();
    streamHeld = false;
    dripHeld = false;
    sim.lockEndpoint();
  } else if (e.code === 'KeyR') {
    streamHeld = false;
    dripHeld = false;
    sim.loadShipment(sim.shipmentIndex, true);
  } else if (e.code === 'KeyM') {
    const muted = audio.toggleMute();
    saveData.muted = muted;
    updateHud();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyF' || e.code === 'ArrowUp') {
    streamHeld = false;
    refreshValveFromInputs();
  } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
    dripHeld = false;
    refreshValveFromInputs();
  }
});

// Hardware gamepad polling
let prevPadA = false;
let prevPadB = false;
let prevPadStart = false;
function pollGamepad(): void {
  const pads = navigator.getGamepads?.();
  if (!pads) return;
  const pad = pads[0];
  if (!pad) return;

  const btnA = Boolean(pad.buttons[0]?.pressed);
  const btnB = Boolean(pad.buttons[1]?.pressed);
  const btnX = Boolean(pad.buttons[2]?.pressed);
  const btnRT = Boolean(pad.buttons[7]?.pressed || pad.buttons[5]?.pressed);
  const btnStart = Boolean(pad.buttons[9]?.pressed || pad.buttons[3]?.pressed);

  if (sim.screen === 'title' && (btnA || btnStart)) {
    sim.startLab(0);
  } else if (sim.screen === 'playing') {
    if (btnA && !prevPadA) sim.addSingleDrop();
    if (btnB && !prevPadB) sim.swirlAndSteady();
    if (btnStart && !prevPadStart) sim.lockEndpoint();
    if (!streamHeld && !dripHeld && !draggingStopcock) {
      sim.setValveTarget(btnRT ? 1.0 : btnX ? 0.36 : 0, false);
    }
  } else if (sim.screen === 'result' && btnA && !prevPadA) {
    sim.loadShipment(sim.shipmentIndex + 1, true);
  }

  prevPadA = btnA;
  prevPadB = btnB;
  prevPadStart = btnStart;
}

// Exposed window.game state & deterministic sim() handle
const gameHandleState: GameHandleState = {
  screen: 'title',
  score: 0,
  lives: 3,
  shipmentIndex: 0,
  shipmentCode: sim.shipment.code,
  volumeAddedMl: 0,
  equivalenceMl: sim.shipment.equivalenceMl,
  currentPh: sim.currentPh,
  valveOpen: 0,
  draftActive: false,
  shieldActive: false,
  starsEarned: 0,
  totalStars: 0,
  player: {
    valve: 0,
    swirlEnergy: 0,
    shieldTimer: 0,
  },
};

function syncGameHandleState(): void {
  gameHandleState.screen = sim.screen;
  gameHandleState.score = sim.score;
  gameHandleState.shipmentIndex = sim.shipmentIndex;
  gameHandleState.shipmentCode = sim.shipment.code;
  gameHandleState.volumeAddedMl = Number(sim.volumeAddedMl.toFixed(3));
  gameHandleState.equivalenceMl = sim.shipment.equivalenceMl;
  gameHandleState.currentPh = Number(sim.currentPh.toFixed(3));
  gameHandleState.valveOpen = Number(sim.valveOpen.toFixed(3));
  gameHandleState.draftActive = sim.draftActive;
  gameHandleState.shieldActive = sim.shieldTimer > 0;
  gameHandleState.starsEarned = sim.lastResult?.stars ?? 0;
  gameHandleState.totalStars = sim.totalStars;
  gameHandleState.player.valve = Number(sim.valveOpen.toFixed(3));
  gameHandleState.player.swirlEnergy = Number(sim.swirlEnergy.toFixed(3));
  gameHandleState.player.shieldTimer = Number(sim.shieldTimer.toFixed(2));
}

window.game = {
  state: gameHandleState,
  sim(seconds: number) {
    const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      sim.step(dt);
    }
    syncGameHandleState();
    renderer.render(sim);
  },
  pause() {
    sim.paused = true;
  },
  resume() {
    sim.paused = false;
  },
  startLab() {
    sim.startLab(0);
  },
  addSingleDrop() {
    sim.addSingleDrop();
  },
  lockEndpoint() {
    sim.lockEndpoint();
  },
};

// Main rAF loop
let lastFrameTime = performance.now();
function loop(now: number): void {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
  lastFrameTime = now;

  pollGamepad();
  sim.step(dt);

  // Visual cue on Swirl/Steady button during stray lab drafts
  if (sim.screen === 'playing') {
    btnSwirl.classList.toggle('draft-alert', sim.draftActive && sim.shieldTimer <= 0);
  }

  syncGameHandleState();
  renderer.render(sim);
  requestAnimationFrame(loop);
}

// Boot
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

void loadSaveData().then((loaded) => {
  saveData = loaded;
  audio.setMuted(loaded.muted);
  sim.totalStars = computeTotalStars(loaded.bestStars);
  updateHud();
  registerAutoSave(() => saveData);
});

const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
Promise.race([fontsReady, new Promise((r) => setTimeout(r, 400))]).finally(() => {
  resizeCanvas();
  syncScreenUI('title');
  requestAnimationFrame(loop);
});
