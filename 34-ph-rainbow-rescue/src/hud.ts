import EventEmitter from 'eventemitter3';
import {
  getBandLabel,
  getPhColorHex,
  getPhColorName,
} from './chemistry';
import { REGIONS } from './levels';
import { AmendmentId, HudSnapshot, RegionConfig } from './types';

export class HudController {
  private titleOverlay: HTMLElement;
  private hudTop: HTMLElement;
  private hudBottom: HTMLElement;
  private fieldGuide: HTMLElement;
  private eventBanner: HTMLElement;
  private modalBackdrop: HTMLElement;
  private modalContent: HTMLElement;

  private regionNameEl: HTMLElement;
  private progressEl: HTMLElement;
  private gearDroppersEl: HTMLElement;
  private gearMeterEl: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private guideSpotName: HTMLElement;
  private guideOrganism: HTMLElement;
  private guideTargetDot: HTMLElement;
  private guideTargetText: HTMLElement;
  private guideCurrentDot: HTMLElement;
  private guideCurrentText: HTMLElement;
  private guideStatus: HTMLElement;
  private guideTip: HTMLElement;

  private dipBtn: HTMLButtonElement;
  private amendBtns: NodeListOf<HTMLButtonElement>;

  private bannerTimer: number | null = null;
  private lastSnapshot: HudSnapshot | null = null;

  constructor(private bus: EventEmitter) {
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudTop = document.getElementById('hud-top')!;
    this.hudBottom = document.getElementById('hud-bottom')!;
    this.fieldGuide = document.getElementById('field-guide')!;
    this.eventBanner = document.getElementById('event-banner')!;
    this.modalBackdrop = document.getElementById('modal-backdrop')!;
    this.modalContent = document.getElementById('modal-content')!;

    this.regionNameEl = document.getElementById('hud-region-name')!;
    this.progressEl = document.getElementById('hud-progress')!;
    this.gearDroppersEl = document.getElementById('gear-droppers')!;
    this.gearMeterEl = document.getElementById('gear-meter')!;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;

    this.guideSpotName = document.getElementById('guide-spot-name')!;
    this.guideOrganism = document.getElementById('guide-organism')!;
    this.guideTargetDot = document.getElementById('guide-target-dot')!;
    this.guideTargetText = document.getElementById('guide-target-text')!;
    this.guideCurrentDot = document.getElementById('guide-current-dot')!;
    this.guideCurrentText = document.getElementById('guide-current-text')!;
    this.guideStatus = document.getElementById('guide-status')!;
    this.guideTip = document.getElementById('guide-tip')!;

    this.dipBtn = document.getElementById('btn-dip') as HTMLButtonElement;
    this.amendBtns = document.querySelectorAll<HTMLButtonElement>('[data-amend]');

    this.updateDeviceCopy();
    this.bindControls();
  }

  private updateDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const hint = document.getElementById('title-controls-hint');
    if (hint && isCoarse) {
      hint.textContent = 'Tap anywhere to walk • Tap a beaker or Dip Strip • Tap bottles to dose';
    }
  }

  private bindControls(): void {
    const playBtn = document.getElementById('btn-play');
    playBtn?.addEventListener('click', () => {
      this.bus.emit('ui:start');
    });

    const titleRegionsBtn = document.getElementById('btn-regions-title');
    titleRegionsBtn?.addEventListener('click', () => {
      this.showRegionModal();
    });

    const mapBtn = document.getElementById('btn-map');
    mapBtn?.addEventListener('click', () => {
      this.showRegionModal();
    });

    this.muteBtn.addEventListener('click', () => {
      this.bus.emit('ui:toggleMute');
    });

    this.dipBtn.addEventListener('click', () => {
      this.bus.emit('ui:dip');
    });

    this.amendBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.amend as AmendmentId | undefined;
        if (id) this.bus.emit('ui:amend', id);
      });
    });

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) {
        this.hideModal();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (!this.titleOverlay.classList.contains('hidden')) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.bus.emit('ui:start');
        }
      }
    });
  }

  public update(snapshot: HudSnapshot): void {
    this.lastSnapshot = snapshot;

    const isPlaying = snapshot.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', snapshot.screen !== 'title');
    this.hudTop.classList.toggle('hidden', !isPlaying);
    this.hudBottom.classList.toggle('hidden', !isPlaying);
    this.fieldGuide.classList.toggle('hidden', !isPlaying || !snapshot.activeSpot);

    this.regionNameEl.textContent = snapshot.regionName;
    this.progressEl.textContent = `Restored ${snapshot.restoredCount} / ${snapshot.totalSpots}`;

    this.gearDroppersEl.textContent = snapshot.hasDroppers
      ? 'Pocket Droppers: Active'
      : 'Pocket Droppers: Locked';
    this.gearDroppersEl.classList.toggle('unlocked', snapshot.hasDroppers);

    this.gearMeterEl.textContent = snapshot.hasDigitalMeter
      ? 'Digital pH Meter: Active'
      : 'Digital pH Meter: Locked';
    this.gearMeterEl.classList.toggle('unlocked', snapshot.hasDigitalMeter);

    this.muteBtn.textContent = snapshot.muted ? 'Muted' : 'Sound';

    const spot = snapshot.activeSpot;
    if (spot) {
      this.guideSpotName.textContent = spot.config.name;
      this.guideOrganism.textContent = `Organism: ${spot.config.organism}`;

      const midTarget = (spot.config.targetMin + spot.config.targetMax) / 2;
      this.guideTargetDot.style.background = getPhColorHex(midTarget);
      this.guideTargetText.textContent = getBandLabel(
        spot.config.targetMin,
        spot.config.targetMax,
        snapshot.hasDigitalMeter
      );

      if (spot.tested) {
        this.guideCurrentDot.style.background = getPhColorHex(spot.ph);
        this.guideCurrentText.textContent = snapshot.hasDigitalMeter
          ? `pH ${spot.ph.toFixed(1)} · ${getPhColorName(spot.ph).split(' ')[0]}`
          : getPhColorName(spot.ph);
      } else {
        this.guideCurrentDot.style.background = '#d8cbb2';
        this.guideCurrentText.textContent = 'Untested';
      }

      if (spot.restored) {
        this.guideStatus.className = 'guide-status restored';
        this.guideStatus.textContent = 'Healthy & Restored!';
      } else if (spot.cooldownSec > 0) {
        this.guideStatus.className = 'guide-status cooldown';
        this.guideStatus.textContent = `Fizz Cooldown: ${spot.cooldownSec.toFixed(1)}s`;
      } else if (!spot.tested) {
        this.guideStatus.className = 'guide-status needs-dip';
        this.guideStatus.textContent = snapshot.inRange
          ? 'Ready — Dip Indicator Strip!'
          : 'Walk Closer to Test';
      } else {
        this.guideStatus.className = 'guide-status active';
        this.guideStatus.textContent = snapshot.inRange
          ? 'Add Measured Amendment'
          : 'Walk Closer to Dose';
      }

      if (spot.restored) {
        this.guideTip.textContent =
          'Thriving! Move on to the next sampling spot to restore the rest of this habitat.';
      } else if (!spot.tested) {
        this.guideTip.textContent =
          'Walk near the beaker and press Space (or tap Dip Strip) to see its watercolor pH bloom!';
      } else {
        this.guideTip.textContent = spot.config.hint;
      }
    }

    const canDip = Boolean(isPlaying && spot && snapshot.inRange && !spot.restored);
    const canDose = Boolean(
      isPlaying && spot && snapshot.inRange && spot.tested && !spot.restored && spot.cooldownSec <= 0
    );

    this.dipBtn.disabled = !canDip;
    this.amendBtns.forEach((btn) => {
      btn.disabled = !canDose;
    });
  }

  public showBanner(message: string, durationMs = 4200): void {
    this.eventBanner.textContent = message;
    this.eventBanner.classList.add('visible');
    if (this.bannerTimer !== null) {
      window.clearTimeout(this.bannerTimer);
    }
    this.bannerTimer = window.setTimeout(() => {
      this.eventBanner.classList.remove('visible');
      this.bannerTimer = null;
    }, durationMs);
  }

  public showRegionComplete(region: RegionConfig, hasNext: boolean): void {
    this.modalContent.innerHTML = `
      <div class="badge-chip">${region.badgeName}</div>
      <h2 class="modal-title">${region.name} Restored!</h2>
      <p class="modal-body">${region.unlockDescription}</p>
      <div class="title-actions">
        ${
          hasNext
            ? '<button id="modal-next-btn" class="btn-primary" type="button">Next Habitat</button>'
            : '<button id="modal-replay-btn" class="btn-primary" type="button">Play Again</button>'
        }
        <button id="modal-map-btn" class="btn-secondary" type="button">Choose Habitat</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');

    document.getElementById('modal-next-btn')?.addEventListener('click', () => {
      this.hideModal();
      this.bus.emit('ui:selectRegion', region.index + 1);
    });
    document.getElementById('modal-replay-btn')?.addEventListener('click', () => {
      this.hideModal();
      this.bus.emit('ui:selectRegion', 0);
    });
    document.getElementById('modal-map-btn')?.addEventListener('click', () => {
      this.showRegionModal();
    });
  }

  public showRegionModal(): void {
    const completed = new Set(this.lastSnapshot?.completedRegions ?? []);
    const activeIdx = this.lastSnapshot?.regionIndex ?? 0;

    const cardsHtml = REGIONS.map((r) => {
      const done = completed.has(r.id);
      return `
        <button class="region-choice ${r.index === activeIdx ? 'active' : ''}" data-region-idx="${r.index}" type="button">
          <span class="region-choice-name">${r.index + 1}. ${r.name}</span>
          <span class="region-choice-meta">${r.subtitle} ${done ? '· Restored' : ''}</span>
        </button>
      `;
    }).join('');

    this.modalContent.innerHTML = `
      <h2 class="modal-title">Field Habitats</h2>
      <p class="modal-body">Select any ecological sanctuary to explore and restore.</p>
      <div class="region-list">${cardsHtml}</div>
      <div class="title-actions">
        <button id="modal-close-btn" class="btn-secondary" type="button">Close</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');

    this.modalContent.querySelectorAll<HTMLButtonElement>('[data-region-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.regionIdx ?? 0);
        this.hideModal();
        this.bus.emit('ui:selectRegion', idx);
      });
    });

    document.getElementById('modal-close-btn')?.addEventListener('click', () => {
      this.hideModal();
    });
  }

  public hideModal(): void {
    this.modalBackdrop.classList.add('hidden');
  }
}
