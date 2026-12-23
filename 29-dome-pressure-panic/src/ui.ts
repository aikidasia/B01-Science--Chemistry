import { GasSimulation, VOLUME_STEPS } from './simulation';
import { AudioManager } from './audio';
import { HabitatScene } from './scenes/HabitatScene';

export class UIController {
  private sim: GasSimulation;
  private audio: AudioManager;
  private getScene: () => HabitatScene | null;
  private onStartGame: () => void;
  private onRestartGame: () => void;

  // Cached DOM references
  private hudRoot = document.getElementById('hud-root')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private endOverlay = document.getElementById('end-overlay')!;

  private hudSol = document.getElementById('hud-sol')!;
  private hudWeather = document.getElementById('hud-weather')!;
  private hudSolFill = document.getElementById('hud-sol-fill')!;
  private eqN = document.getElementById('eq-n')!;
  private eqT = document.getElementById('eq-t')!;
  private eqV = document.getElementById('eq-v')!;
  private eqP = document.getElementById('eq-p')!;
  private hudHullPct = document.getElementById('hud-hull-pct')!;
  private hudHullFill = document.getElementById('hud-hull-fill')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudExtTemp = document.getElementById('hud-ext-temp')!;
  private hudAlert = document.getElementById('hud-alert')!;

  private pressureMeter = document.getElementById('pressure-meter')!;
  private pmValue = document.getElementById('pm-value')!;
  private pmFill = document.getElementById('pm-fill')!;
  private pmStatus = document.getElementById('pm-status')!;

  private ctrlNVal = document.getElementById('ctrl-n-val')!;
  private ctrlTVal = document.getElementById('ctrl-t-val')!;
  private ctrlVVal = document.getElementById('ctrl-v-val')!;
  private ctrlCracksVal = document.getElementById('ctrl-cracks-val')!;
  private patchStatus = document.getElementById('patch-status')!;

  private btnInject = document.getElementById('btn-inject') as HTMLButtonElement;
  private btnVent = document.getElementById('btn-vent') as HTMLButtonElement;
  private btnHeater = document.getElementById('btn-heater') as HTMLButtonElement;
  private btnHeaterLabel = document.getElementById('btn-heater-label')!;
  private btnVolDown = document.getElementById('btn-vol-down') as HTMLButtonElement;
  private btnVolUp = document.getElementById('btn-vol-up') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endDesc = document.getElementById('end-desc')!;
  private endSol = document.getElementById('end-sol')!;
  private endSealed = document.getElementById('end-sealed')!;
  private endScore = document.getElementById('end-score')!;

  private prevGamepadButtons: boolean[] = [];

  constructor(
    sim: GasSimulation,
    audio: AudioManager,
    getScene: () => HabitatScene | null,
    onStartGame: () => void,
    onRestartGame: () => void,
  ) {
    this.sim = sim;
    this.audio = audio;
    this.getScene = getScene;
    this.onStartGame = onStartGame;
    this.onRestartGame = onRestartGame;

    this.bindControls();
    this.updatePointerCopy();
  }

  private updatePointerCopy(): void {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (coarse) {
      // Hide desktop keybind hints on touch devices
      const subs = document.querySelectorAll<HTMLElement>('.btn-sub');
      subs.forEach((el) => {
        el.textContent = el.textContent?.replace(/\s*\[[^\]]+\]/g, '') ?? '';
      });
    }
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('click', 0.6);
      this.onStartGame();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('click', 0.6);
      this.onRestartGame();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    });

    // Inject Gas (tap + press-and-hold)
    const startInject = (e: Event) => {
      e.preventDefault();
      this.audio.unlock();
      this.sim.injectPulse(135);
      this.sim.state.injecting = true;
      this.btnInject.classList.add('active');
      this.audio.playSfx('inject', 0.65);
      this.getScene()?.spawnInjectBurst();
    };
    const stopInject = () => {
      this.sim.state.injecting = false;
      this.btnInject.classList.remove('active');
    };
    this.btnInject.addEventListener('pointerdown', startInject);
    window.addEventListener('pointerup', stopInject);
    this.btnInject.addEventListener('pointercancel', stopInject);

    // Vent Gas (tap + press-and-hold)
    const startVent = (e: Event) => {
      e.preventDefault();
      this.audio.unlock();
      this.sim.ventPulse(160);
      this.sim.state.venting = true;
      this.btnVent.classList.add('active');
      this.audio.playSfx('vent', 0.65);
      this.getScene()?.spawnVentBurst();
    };
    const stopVent = () => {
      this.sim.state.venting = false;
      this.btnVent.classList.remove('active');
    };
    this.btnVent.addEventListener('pointerdown', startVent);
    window.addEventListener('pointerup', stopVent);
    this.btnVent.addEventListener('pointercancel', stopVent);

    // Solar Heater Toggle
    this.btnHeater.addEventListener('click', () => {
      this.audio.unlock();
      this.sim.toggleHeater();
      this.audio.playSfx('heater', 0.6);
    });

    // Auxiliary Volume Controls
    this.btnVolDown.addEventListener('click', () => {
      this.audio.unlock();
      if (this.sim.adjustVolume(-1)) {
        this.audio.playSfx('chamber', 0.65);
      }
    });
    this.btnVolUp.addEventListener('click', () => {
      this.audio.unlock();
      if (this.sim.adjustVolume(1)) {
        this.audio.playSfx('chamber', 0.65);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.sim.state.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        this.audio.unlock();
        this.onStartGame();
        return;
      }
      if (this.sim.state.screen !== 'playing') return;

      const key = e.key.toLowerCase();
      if (key === 'q') {
        this.audio.unlock();
        this.sim.injectPulse(135);
        this.sim.state.injecting = true;
        this.audio.playSfx('inject', 0.6);
        this.getScene()?.spawnInjectBurst();
      } else if (key === 'e') {
        this.audio.unlock();
        this.sim.ventPulse(160);
        this.sim.state.venting = true;
        this.audio.playSfx('vent', 0.6);
        this.getScene()?.spawnVentBurst();
      } else if (key === 'h') {
        this.audio.unlock();
        this.sim.toggleHeater();
        this.audio.playSfx('heater', 0.6);
      } else if (key === 'a' || key === '[') {
        this.audio.unlock();
        if (this.sim.adjustVolume(-1)) this.audio.playSfx('chamber', 0.6);
      } else if (key === 'd' || key === ']') {
        this.audio.unlock();
        if (this.sim.adjustVolume(1)) this.audio.playSfx('chamber', 0.6);
      }
    });

    window.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'q') this.sim.state.injecting = false;
      if (key === 'e') this.sim.state.venting = false;
    });
  }

  public pollGamepad(): void {
    if (this.sim.state.screen !== 'playing') return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.prevGamepadButtons[idx];

    // A (0): Inject, B (1): Vent, Y (3): Heater, LB (4): Vol-, RB (5): Vol+
    if (justPressed(0)) {
      this.sim.injectPulse(135);
      this.audio.playSfx('inject', 0.6);
      this.getScene()?.spawnInjectBurst();
    }
    if (justPressed(1)) {
      this.sim.ventPulse(160);
      this.audio.playSfx('vent', 0.6);
      this.getScene()?.spawnVentBurst();
    }
    if (justPressed(3)) {
      this.sim.toggleHeater();
      this.audio.playSfx('heater', 0.6);
    }
    if (justPressed(4) && this.sim.adjustVolume(-1)) {
      this.audio.playSfx('chamber', 0.6);
    }
    if (justPressed(5) && this.sim.adjustVolume(1)) {
      this.audio.playSfx('chamber', 0.6);
    }

    this.prevGamepadButtons = pad.buttons.map((b) => b.pressed);
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudRoot.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
  }

  public showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');
  }

  public showEnd(victory: boolean, reason: string): void {
    const st = this.sim.state;
    this.endKicker.textContent = victory ? 'MISSION ACCOMPLISHED' : 'LIFE SUPPORT FAILURE';
    this.endTitle.textContent = victory ? 'HABITAT STABILIZED' : 'DOME BREACHED';
    this.endDesc.textContent = reason;
    this.endSol.textContent = `${st.sol} / ${st.maxSols}`;
    this.endSealed.textContent = String(st.leaksSealed);
    this.endScore.textContent = String(Math.floor(st.score));
    this.endOverlay.classList.remove('hidden');
  }

  public sync(): void {
    const st = this.sim.state;
    if (st.screen !== 'playing') return;

    // Sol & Weather
    this.hudSol.textContent = `SOL ${st.sol} / ${st.maxSols}`;
    this.hudWeather.textContent = st.weatherLabel;
    this.hudWeather.className = `weather-pill ${st.weather}`;
    const solPct = Math.min(100, (st.solTime / st.solDuration) * 100);
    this.hudSolFill.style.width = `${solPct.toFixed(1)}%`;

    // Live PV = nRT readouts
    const nStr = `${Math.round(st.moles)} mol`;
    const cTemp = Math.round(st.tempK - 273.15);
    const tStr = `${Math.round(st.tempK)}K (${cTemp >= 0 ? '+' : ''}${cTemp}°C)`;
    const vStr = `${st.volumeM3} m³`;
    const pStr = `${st.pressureKpa.toFixed(1)} kPa`;

    this.eqN.textContent = nStr;
    this.eqT.textContent = `${Math.round(st.tempK)} K`;
    this.eqV.textContent = vStr;
    this.eqP.textContent = pStr;

    this.ctrlNVal.textContent = nStr;
    this.ctrlTVal.textContent = tStr;
    this.ctrlVVal.textContent = vStr;
    this.hudExtTemp.textContent = `EXT ${Math.round(st.externalTempK)}K`;

    // Hull Integrity & Score
    const hull = Math.max(0, Math.round(st.hullIntegrity));
    this.hudHullPct.textContent = `${hull}%`;
    this.hudHullFill.style.width = `${hull}%`;
    this.hudHullFill.style.backgroundColor =
      hull > 55 ? 'var(--safe)' : hull > 25 ? 'var(--amber)' : 'var(--danger)';
    this.hudScore.textContent = String(Math.floor(st.score));

    // Prominent Main Pressure Meter (pulses bright red & shakes violently in danger!)
    this.pmValue.textContent = st.pressureKpa.toFixed(1);
    const gaugePct = Math.max(0, Math.min(100, (st.pressureKpa / 180) * 100));
    this.pmFill.style.height = `${gaugePct.toFixed(1)}%`;

    this.pressureMeter.classList.remove('caution', 'danger');
    if (st.pressureZone === 'high_danger') {
      this.pressureMeter.classList.add('danger');
      this.pmStatus.textContent = 'OVERPRESSURE!';
    } else if (st.pressureZone === 'low_danger') {
      this.pressureMeter.classList.add('danger');
      this.pmStatus.textContent = 'DEPRESSURIZING!';
    } else if (st.pressureZone === 'high_caution') {
      this.pressureMeter.classList.add('caution');
      this.pmStatus.textContent = 'HIGH';
    } else if (st.pressureZone === 'low_caution') {
      this.pressureMeter.classList.add('caution');
      this.pmStatus.textContent = 'LOW';
    } else {
      this.pmStatus.textContent = 'NOMINAL';
    }

    // Heater button state
    this.btnHeaterLabel.textContent = st.heaterOn ? 'HEATER: ON' : 'HEATER: OFF';
    this.btnHeater.classList.toggle('heater-on', st.heaterOn);

    // Volume buttons disabled at bounds
    this.btnVolDown.disabled = st.volumeIndex <= 0;
    this.btnVolUp.disabled = st.volumeIndex >= VOLUME_STEPS.length - 1;

    // Cracks / Sealant status
    const cCount = st.cracks.length;
    this.ctrlCracksVal.textContent = cCount === 1 ? '1 LEAK' : `${cCount} LEAKS`;
    if (cCount > 0) {
      this.patchStatus.classList.add('has-cracks');
      this.patchStatus.textContent = 'DRAG PATCH FROM BAY ONTO CRACK!';
    } else {
      this.patchStatus.classList.remove('has-cracks');
      this.patchStatus.textContent = 'DOME INTACT';
    }

    // Alert Toast
    if (st.alertTimer > 0 && st.alertMessage) {
      this.hudAlert.textContent = st.alertMessage;
      this.hudAlert.classList.add('visible');
      this.hudAlert.classList.toggle('info', st.alertIsInfo);
    } else if (st.pressureZone === 'high_danger') {
      this.hudAlert.textContent = 'WARNING: HIGH PRESSURE — VENT GAS OR EXPAND VOLUME!';
      this.hudAlert.classList.add('visible');
      this.hudAlert.classList.remove('info');
    } else if (st.pressureZone === 'low_danger') {
      this.hudAlert.textContent = 'WARNING: LOW PRESSURE — INJECT GAS OR HEAT DOME!';
      this.hudAlert.classList.add('visible');
      this.hudAlert.classList.remove('info');
    } else {
      this.hudAlert.classList.remove('visible');
    }
  }
}
