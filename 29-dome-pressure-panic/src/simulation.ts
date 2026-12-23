import { CrackEntity, GasSimState, PressureZone, WeatherPhase } from './types';

/** Ideal Gas Constant in kPa * m^3 / (mol * K) */
export const R_KPA_M3 = 0.008314;

/** Discrete auxiliary dome chamber volume steps (m^3) */
export const VOLUME_STEPS = [80, 100, 125, 150] as const;

export const SAFE_P_MIN = 75;
export const SAFE_P_MAX = 125;
export const DANGER_P_MIN = 62;
export const DANGER_P_MAX = 138;

export interface SimCallbacks {
  onCrackSpawned?: (crack: CrackEntity) => void;
  onCrackSealed?: (crackId: number) => void;
  onSolComplete?: (sol: number) => void;
  onEnd?: (victory: boolean, reason: string) => void;
}

export class GasSimulation {
  public state: GasSimState;
  private nextCrackId = 1;
  private crackCooldown = 6;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.state = this.createInitialState(0);
  }

  private createInitialState(highScore: number): GasSimState {
    const moles = 4150;
    const tempK = 294;
    const volumeIndex = 1;
    const volumeM3 = VOLUME_STEPS[volumeIndex];
    const pressureKpa = this.computePressure(moles, tempK, volumeM3);
    return {
      screen: 'title',
      sol: 1,
      maxSols: 3,
      solTime: 0,
      solDuration: 45,
      weather: 'dusk',
      weatherLabel: 'MARTIAN DUSK',
      pressureKpa,
      volumeM3,
      volumeIndex,
      moles,
      tempK,
      externalTempK: 245,
      heaterOn: false,
      injecting: false,
      venting: false,
      pressureZone: 'safe',
      hullIntegrity: 100,
      score: 0,
      highScore,
      leaksSealed: 0,
      failReason: '',
      alertMessage: '',
      alertIsInfo: false,
      alertTimer: 0,
      cracks: [],
      nightFactor: 0.15,
      stormIntensity: 0,
    };
  }

  public computePressure(n: number, T: number, V: number): number {
    return (n * R_KPA_M3 * T) / Math.max(1, V);
  }

  public classifyPressure(p: number): PressureZone {
    if (p < DANGER_P_MIN) return 'low_danger';
    if (p < SAFE_P_MIN) return 'low_caution';
    if (p > DANGER_P_MAX) return 'high_danger';
    if (p > SAFE_P_MAX) return 'high_caution';
    return 'safe';
  }

  public startNewShift(): void {
    const hs = this.state.highScore;
    this.state = this.createInitialState(hs);
    this.state.screen = 'playing';
    this.nextCrackId = 1;
    this.crackCooldown = 14;
    this.pushAlert('SOL 1 STARTED — KEEP PRESSURE 75–125 kPa', true, 3.2);
  }

  public setHighScore(hs: number): void {
    this.state.highScore = Math.max(this.state.highScore, hs);
  }

  public pushAlert(msg: string, isInfo = false, duration = 2.8): void {
    this.state.alertMessage = msg;
    this.state.alertIsInfo = isInfo;
    this.state.alertTimer = duration;
  }

  public injectPulse(amount = 140): void {
    if (this.state.screen !== 'playing') return;
    this.state.moles = Math.min(9500, this.state.moles + amount);
    this.recalcLive();
  }

  public ventPulse(amount = 165): void {
    if (this.state.screen !== 'playing') return;
    this.state.moles = Math.max(800, this.state.moles - amount);
    this.recalcLive();
  }

  public toggleHeater(): boolean {
    if (this.state.screen !== 'playing') return this.state.heaterOn;
    this.state.heaterOn = !this.state.heaterOn;
    return this.state.heaterOn;
  }

  public adjustVolume(delta: -1 | 1): boolean {
    if (this.state.screen !== 'playing') return false;
    const next = Math.max(0, Math.min(VOLUME_STEPS.length - 1, this.state.volumeIndex + delta));
    if (next === this.state.volumeIndex) return false;
    this.state.volumeIndex = next;
    this.state.volumeM3 = VOLUME_STEPS[next];
    this.recalcLive();
    return true;
  }

  public sealCrack(crackId: number): boolean {
    const idx = this.state.cracks.findIndex((c) => c.id === crackId);
    if (idx === -1) return false;
    this.state.cracks.splice(idx, 1);
    this.state.leaksSealed += 1;
    this.state.score += 120;
    this.pushAlert('MICRO-CRACK SEALED! +120', true, 2.0);
    this.callbacks.onCrackSealed?.(crackId);
    return true;
  }

  private recalcLive(): void {
    const s = this.state;
    s.pressureKpa = this.computePressure(s.moles, s.tempK, s.volumeM3);
    s.pressureZone = this.classifyPressure(s.pressureKpa);
  }

  public step(dt: number): void {
    const s = this.state;
    if (s.screen !== 'playing') return;

    const clampedDt = Math.min(dt, 0.1);
    s.solTime += clampedDt;

    if (s.alertTimer > 0) {
      s.alertTimer = Math.max(0, s.alertTimer - clampedDt);
    }

    // 1. Continuous hold actions for Inject / Vent
    if (s.injecting) {
      s.moles = Math.min(9500, s.moles + 420 * clampedDt);
    }
    if (s.venting) {
      s.moles = Math.max(800, s.moles - 480 * clampedDt);
    }

    // 2. Determine weather phase and external temperature based on Sol & time
    const prevWeather = s.weather;
    this.updateWeatherPhase(clampedDt);
    if (s.weather !== prevWeather) {
      if (s.weather === 'night') {
        this.pushAlert('THERMAL DROP! FREEZING NIGHT — ENGAGE HEATERS', false, 3.2);
      } else if (s.weather === 'storm') {
        this.crackCooldown = Math.min(this.crackCooldown, 2.2);
        this.pushAlert('DUST STORM! WATCH DOME FOR MICRO-CRACKS', false, 3.4);
      } else if (s.weather === 'surge') {
        this.pushAlert('SOLAR SURGE! HEAT SPIKE — VENT OR EXPAND VOLUME', false, 3.2);
      }
    }

    // 3. Thermal exchange: dome T drifts toward externalTempK, countered by Solar Heaters
    const insulationCoeff = s.weather === 'night' ? 0.088 : s.weather === 'surge' ? 0.095 : 0.055;
    const thermalDrift = (s.externalTempK - s.tempK) * insulationCoeff;
    // Solar heaters provide strong thermal output (+14.5 K/s minus slight diminishing)
    const heaterOutput = s.heaterOn ? 14.2 : 0;
    // Slight baseline metabolic/equipment warmth
    const baselineWarmth = 1.6;
    s.tempK = Math.max(175, Math.min(410, s.tempK + (thermalDrift + heaterOutput + baselineWarmth) * clampedDt));

    // 4. Micro-crack spawning during dust storms (and occasional thermal stress in Sol 3)
    const canSpawnCrack = s.weather === 'storm' || (s.sol >= 3 && s.solTime > 10);
    if (canSpawnCrack) {
      this.crackCooldown -= clampedDt;
      const maxCracks = s.sol >= 3 ? 3 : 2;
      if (this.crackCooldown <= 0 && s.cracks.length < maxCracks) {
        this.spawnCrack();
        this.crackCooldown = s.sol >= 3 ? 9.5 : 12.5;
      }
    }

    // 5. Process active micro-cracks & protective plant spores
    let totalLeakRate = 0;
    for (const crack of s.cracks) {
      crack.age += clampedDt;
      // Experimental greenhouse plants release protective spores that coat cracks over ~4.5s
      crack.sporeCover = Math.min(1, crack.sporeCover + 0.22 * clampedDt);
      const sporeSlowdown = 1 - 0.45 * crack.sporeCover; // up to 45% slower leak!
      // Leak scales slightly with pressure differential
      const pressureFactor = Math.max(0.4, s.pressureKpa / 101.3);
      totalLeakRate += 155 * crack.severity * sporeSlowdown * pressureFactor;
    }

    // Tiny baseline crew O2 consumption / plant replenishment balance
    const netBioFlux = -8; // slight net consumption encourages active monitoring
    s.moles = Math.max(500, s.moles + (netBioFlux - totalLeakRate) * clampedDt);

    // 6. Live Ideal Gas Law recalculation: P = nRT / V
    this.recalcLive();

    // 7. Hull integrity & score update
    if (s.pressureZone === 'safe') {
      s.hullIntegrity = Math.min(100, s.hullIntegrity + 2.8 * clampedDt);
      s.score += 18 * clampedDt;
    } else if (s.pressureZone === 'low_caution' || s.pressureZone === 'high_caution') {
      s.hullIntegrity = Math.max(0, s.hullIntegrity - 2.2 * clampedDt);
      s.score += 5 * clampedDt;
    } else {
      // Danger zone! Rapid hull / life-support failure
      const excess =
        s.pressureZone === 'high_danger'
          ? (s.pressureKpa - DANGER_P_MAX) * 0.25
          : (DANGER_P_MIN - s.pressureKpa) * 0.28;
      s.hullIntegrity = Math.max(0, s.hullIntegrity - (9.5 + Math.max(0, excess)) * clampedDt);
    }

    // Extreme temperature stress
    if (s.tempK < 250 || s.tempK > 345) {
      s.hullIntegrity = Math.max(0, s.hullIntegrity - 3.5 * clampedDt);
    }

    // 8. Check failure
    if (s.hullIntegrity <= 0) {
      s.screen = 'gameover';
      s.failReason =
        s.pressureKpa > SAFE_P_MAX
          ? `Over-pressurization rupture (${s.pressureKpa.toFixed(1)} kPa). Vent gas or expand auxiliary chambers!`
          : `Severe depressurization (${s.pressureKpa.toFixed(1)} kPa). Seal micro-cracks, heat the dome, or inject gas moles!`;
      s.highScore = Math.max(s.highScore, Math.floor(s.score));
      this.callbacks.onEnd?.(false, s.failReason);
      return;
    }

    // 9. Check Sol progression
    if (s.solTime >= s.solDuration) {
      s.score += 300 * s.sol;
      if (s.sol >= s.maxSols) {
        s.screen = 'victory';
        s.highScore = Math.max(s.highScore, Math.floor(s.score));
        this.callbacks.onSolComplete?.(s.sol);
        this.callbacks.onEnd?.(true, 'All 3 Martian Sols survived! Greenhouse atmosphere stabilized.');
        return;
      }
      this.callbacks.onSolComplete?.(s.sol);
      s.sol += 1;
      s.solTime = 0;
      this.crackCooldown = 5.5;
      this.pushAlert(`SOL ${s.sol} BEGINS — SYSTEMS NOMINAL`, true, 3.0);
    }
  }

  private updateWeatherPhase(dt: number): void {
    const s = this.state;
    const p = s.solTime / s.solDuration;
    let targetWeather: WeatherPhase = 'dusk';
    let targetExtTemp = 248;
    let targetNight = 0.15;
    let targetStorm = 0;

    if (s.sol === 1) {
      // Sol 1: Calm dusk -> Freezing night -> Dawn dust squall
      if (p < 0.28) {
        targetWeather = 'dusk';
        targetExtTemp = 248;
        targetNight = 0.15;
      } else if (p < 0.72) {
        targetWeather = 'night';
        targetExtTemp = 158;
        targetNight = 0.92;
      } else {
        targetWeather = 'storm';
        targetExtTemp = 215;
        targetNight = 0.35;
        targetStorm = 0.85;
      }
    } else if (s.sol === 2) {
      // Sol 2: Dust Storm -> Freezing Thermal Plunge -> Solar Surge
      if (p < 0.42) {
        targetWeather = 'storm';
        targetExtTemp = 225;
        targetNight = 0.25;
        targetStorm = 1.0;
      } else if (p < 0.74) {
        targetWeather = 'night';
        targetExtTemp = 148;
        targetNight = 0.95;
        targetStorm = 0.25;
      } else {
        targetWeather = 'surge';
        targetExtTemp = 345;
        targetNight = 0.0;
        targetStorm = 0.15;
      }
    } else {
      // Sol 3: Superstorm -> Deep Thermal Plunge -> Solar Flare Surge
      if (p < 0.36) {
        targetWeather = 'storm';
        targetExtTemp = 210;
        targetNight = 0.35;
        targetStorm = 1.0;
      } else if (p < 0.68) {
        targetWeather = 'night';
        targetExtTemp = 140;
        targetNight = 1.0;
        targetStorm = 0.55;
      } else {
        targetWeather = 'surge';
        targetExtTemp = 365;
        targetNight = 0.0;
        targetStorm = 0.35;
      }
    }

    s.weather = targetWeather;
    s.weatherLabel =
      targetWeather === 'dusk'
        ? 'MARTIAN DUSK'
        : targetWeather === 'night'
          ? 'THERMAL DROP'
          : targetWeather === 'storm'
            ? 'DUST STORM'
            : 'SOLAR SURGE';

    s.externalTempK += (targetExtTemp - s.externalTempK) * Math.min(1, dt * 1.4);
    s.nightFactor += (targetNight - s.nightFactor) * Math.min(1, dt * 0.9);
    s.stormIntensity += (targetStorm - s.stormIntensity) * Math.min(1, dt * 1.1);
  }

  private spawnCrack(): void {
    // Pick an angle along the upper geodesic dome arch that doesn't overlap existing cracks
    const candidateAngles = [Math.PI * 1.2, Math.PI * 1.36, Math.PI * 1.5, Math.PI * 1.64, Math.PI * 1.8];
    const used = this.state.cracks.map((c) => c.angle);
    const available = candidateAngles.filter((a) => used.every((u) => Math.abs(u - a) > 0.18));
    const angle =
      available.length > 0
        ? available[Math.floor(Math.random() * available.length)]
        : Math.PI * (1.2 + Math.random() * 0.6);

    const crack: CrackEntity = {
      id: this.nextCrackId++,
      angle,
      radiusFrac: 0.84 + Math.random() * 0.08,
      severity: 0.85 + Math.random() * 0.35,
      sporeCover: 0,
      age: 0,
    };
    this.state.cracks.push(crack);
    this.pushAlert('MICRO-CRACK DETECTED! DRAG SEALANT PATCH TO LEAK', false, 3.0);
    this.callbacks.onCrackSpawned?.(crack);
  }
}
