import EventEmitter from 'eventemitter3';
import {
  AVATAR_PRESETS,
  COAT_SWATCHES,
  DISTRICTS,
  HAIR_SWATCHES,
  RARE_HATS,
  SKIN_SWATCHES,
  SPACES,
  getDistrictById,
  getSpacesInDistrict,
} from '../data/chemistryData';
import type { AvatarConfig, DistrictId, GradeTier, SpaceDef } from '../types';
import type { AudioSystem } from '../systems/audio';

export class OverlayUI {
  private eventsBus: EventEmitter;
  private audio: AudioSystem;

  private root: HTMLElement;
  private titleOverlay: HTMLElement;
  private tutorialOverlay: HTMLElement;
  private hudTop: HTMLElement;
  private districtPillsEl: HTMLElement;
  private progressBtn: HTMLElement;
  private searchInput: HTMLInputElement;
  private searchResults: HTMLElement;
  private gradeFilterSelect: HTMLSelectElement;
  private muteBtn: HTMLButtonElement;
  private zoomLabel: HTMLElement;

  // Space Info Card
  private spaceCard: HTMLElement;
  private currentCardSpace: SpaceDef | null = null;

  // Full-Screen Iframe Game Overlay + Double-Exit Confirmation
  private iframeOverlay: HTMLElement;
  private iframeEl: HTMLIFrameElement;
  private iframeTitleEl: HTMLElement;
  private iframeNewTabLink: HTMLAnchorElement;
  private exitConfirmBox: HTMLElement;
  private activeIframeSpace: SpaceDef | null = null;
  private pushedHistoryState = false;

  // Collapsible Character Tray
  private charTray: HTMLElement;
  private charTrayBody: HTMLElement;
  private charTrayToggle: HTMLButtonElement;
  private trayExpanded = false;

  // Passport Modal
  private passportModal: HTMLElement;
  private passportContent: HTMLElement;

  // State copies for UI rendering
  private visitedSet: Set<number> = new Set();
  private unlockedHats: Set<string> = new Set();
  private avatarConfig: AvatarConfig;
  private activeDistrictId: DistrictId = 1;
  private activeGradeFilter: GradeTier | 'all' = 'all';

  constructor(
    eventsBus: EventEmitter,
    audio: AudioSystem,
    initial: {
      visitedSpaces: number[];
      unlockedHats: string[];
      avatar: AvatarConfig;
      activeDistrict: DistrictId;
      muted: boolean;
    }
  ) {
    this.eventsBus = eventsBus;
    this.audio = audio;
    this.visitedSet = new Set(initial.visitedSpaces);
    this.unlockedHats = new Set(initial.unlockedHats);
    this.avatarConfig = { ...initial.avatar };
    this.activeDistrictId = initial.activeDistrict;

    this.root = document.getElementById('ui-root')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.tutorialOverlay = document.getElementById('tutorial-overlay')!;
    this.hudTop = document.getElementById('hud-top')!;
    this.districtPillsEl = document.getElementById('district-pills')!;
    this.progressBtn = document.getElementById('progress-btn')!;
    this.searchInput = document.getElementById('space-search') as HTMLInputElement;
    this.searchResults = document.getElementById('search-results')!;
    this.gradeFilterSelect = document.getElementById('grade-filter') as HTMLSelectElement;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
    this.zoomLabel = document.getElementById('zoom-label')!;

    this.spaceCard = document.getElementById('space-info-card')!;
    this.iframeOverlay = document.getElementById('iframe-overlay')!;
    this.iframeEl = document.getElementById('game-iframe') as HTMLIFrameElement;
    this.iframeTitleEl = document.getElementById('iframe-game-title')!;
    this.iframeNewTabLink = document.getElementById('iframe-new-tab') as HTMLAnchorElement;
    this.exitConfirmBox = document.getElementById('exit-confirm-box')!;

    this.charTray = document.getElementById('character-tray')!;
    this.charTrayBody = document.getElementById('character-tray-body')!;
    this.charTrayToggle = document.getElementById('character-tray-toggle') as HTMLButtonElement;

    this.passportModal = document.getElementById('passport-modal')!;
    this.passportContent = document.getElementById('passport-content')!;

    this.renderDistrictPills();
    this.renderProgressCounter();
    this.renderCharacterTray();
    this.updateMuteButton(initial.muted);
    this.bindEvents();
  }

  private bindEvents(): void {
    // Title screen Start CTA
    const startBtn = document.getElementById('btn-start-world');
    startBtn?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playStickerChime(false);
      this.titleOverlay.classList.add('hidden');
      this.hudTop.classList.remove('hidden');
      this.charTray.classList.remove('hidden');
      this.eventsBus.emit('game-started');
    });

    // Intro Tutorial Dismiss & Help Re-open
    const tutBtn = document.getElementById('btn-tutorial-got-it');
    tutBtn?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.1);
      this.tutorialOverlay.classList.add('hidden');
      this.hudTop.classList.remove('hidden');
      this.charTray.classList.remove('hidden');
      this.eventsBus.emit('tutorial-dismissed');
    });

    document.getElementById('btn-help')?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.1);
      this.hudTop.classList.add('hidden');
      this.charTray.classList.add('hidden');
      this.tutorialOverlay.classList.remove('hidden');
    });

    // Grade Filter
    this.gradeFilterSelect.addEventListener('change', () => {
      this.activeGradeFilter = this.gradeFilterSelect.value as GradeTier | 'all';
      this.audio.playBeakerClink(1.0);
      this.eventsBus.emit('grade-filter-changed', this.activeGradeFilter);
      this.updateSearchResults();
    });

    // Search Input
    this.searchInput.addEventListener('input', () => this.updateSearchResults());
    this.searchInput.addEventListener('focus', () => this.updateSearchResults());
    document.addEventListener('click', (e) => {
      if (!this.searchResults.contains(e.target as Node) && e.target !== this.searchInput) {
        this.searchResults.classList.add('hidden');
      }
    });

    // Mute Toggle
    this.muteBtn.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.updateMuteButton(muted);
      this.eventsBus.emit('mute-changed', muted);
    });

    // Zoom Controls
    document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.2);
      this.eventsBus.emit('zoom-step', 0.14);
    });
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
      this.audio.playBeakerClink(0.85);
      this.eventsBus.emit('zoom-step', -0.14);
    });

    // Progress Counter -> Opens Passport Sticker Book
    this.progressBtn.addEventListener('click', () => {
      this.audio.playBeakerClink(1.1);
      this.openPassport();
    });

    document.getElementById('btn-close-passport')?.addEventListener('click', () => {
      this.audio.playBeakerClink(0.9);
      this.passportModal.classList.add('hidden');
      this.hudTop.classList.remove('hidden');
      this.charTray.classList.remove('hidden');
    });

    // Space Info Card Actions
    document.getElementById('btn-card-play')?.addEventListener('click', () => {
      if (!this.currentCardSpace) return;
      this.audio.playStickerChime(false);
      this.openGameIframe(this.currentCardSpace);
    });

    document.getElementById('btn-card-keep-exploring')?.addEventListener('click', () => {
      this.audio.playBeakerClink(0.95);
      this.hideSpaceCard();
    });

    // DOUBLE-EXIT PROTECTION on Floating Exit Bar
    document.getElementById('btn-iframe-back')?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.0);
      this.exitConfirmBox.classList.toggle('hidden');
    });

    document.getElementById('btn-exit-keep-playing')?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.1);
      this.exitConfirmBox.classList.add('hidden');
    });

    document.getElementById('btn-exit-confirm-yes')?.addEventListener('click', () => {
      this.closeGameIframe(true);
    });

    // Browser Native Back Button Support (popstate)
    window.addEventListener('popstate', () => {
      if (this.activeIframeSpace) {
        this.pushedHistoryState = false;
        this.closeGameIframe(true);
      }
    });

    // Collapsible Bottom Character Tray
    this.charTrayToggle.addEventListener('click', () => {
      this.audio.playPop(!this.trayExpanded);
      this.trayExpanded = !this.trayExpanded;
      this.charTrayBody.classList.toggle('hidden', !this.trayExpanded);
      this.charTrayToggle.setAttribute('aria-expanded', String(this.trayExpanded));
      this.charTrayToggle.innerHTML = this.trayExpanded
        ? '🧪 Explorer Wardrobe ▾'
        : '🧪 Explorer Wardrobe ▴';
    });
  }

  public showTutorialIfNeeded(_seen: boolean): void {
    // 3-bubble visual guide is already displayed on the Title Screen before Start;
    // players can re-open it anytime via the "?" button in the top HUD bar.
  }

  public setActiveDistrict(districtId: DistrictId): void {
    this.activeDistrictId = districtId;
    const pills = this.districtPillsEl.querySelectorAll<HTMLButtonElement>('.district-pill');
    pills.forEach((p) => {
      const id = Number(p.dataset.districtId);
      p.classList.toggle('active', id === districtId);
      if (id === districtId) {
        p.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });
  }

  public updateZoomLabel(zoom: number): void {
    this.zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
  }

  public showSpaceCard(space: SpaceDef): void {
    this.currentCardSpace = space;
    const dist = getDistrictById(space.districtId);
    const numStr = String(space.id).padStart(2, '0');
    const visited = this.visitedSet.has(space.id);

    const badgeEl = document.getElementById('card-space-badge')!;
    badgeEl.textContent = `${dist.icon} District ${dist.id} • ${space.gradeLabel}`;
    badgeEl.style.background = dist.accentColor;

    document.getElementById('card-space-title')!.textContent = `${numStr}. ${space.title}`;
    document.getElementById('card-space-skill')!.textContent = space.skillBadge;
    document.getElementById('card-player-desc')!.textContent = space.playerDescription;
    document.getElementById('card-concept-desc')!.textContent = space.concept;

    const stampEl = document.getElementById('card-visited-stamp')!;
    stampEl.classList.toggle('hidden', !visited);

    this.spaceCard.classList.remove('hidden');
  }

  public hideSpaceCard(): void {
    this.currentCardSpace = null;
    this.spaceCard.classList.add('hidden');
  }

  public isIframeOpen(): boolean {
    return this.activeIframeSpace !== null;
  }

  public openGameIframe(space: SpaceDef): void {
    this.activeIframeSpace = space;
    this.hideSpaceCard();
    this.exitConfirmBox.classList.add('hidden');
    this.iframeTitleEl.textContent = `${String(space.id).padStart(2, '0')}. ${space.title}`;
    this.iframeNewTabLink.href = space.url;
    this.iframeEl.src = space.url;
    this.iframeOverlay.classList.remove('hidden');

    // Push lightweight browser history state so native Back returns safely to Chemistry World
    try {
      window.history.pushState({ chemistryWorldSpace: space.id }, '', '');
      this.pushedHistoryState = true;
    } catch {
      this.pushedHistoryState = false;
    }

    this.eventsBus.emit('iframe-opened', space.id);
  }

  public closeGameIframe(awardSticker: boolean): void {
    const finishedSpace = this.activeIframeSpace;
    this.activeIframeSpace = null;
    this.exitConfirmBox.classList.add('hidden');
    this.iframeOverlay.classList.add('hidden');
    this.iframeEl.src = 'about:blank';

    if (this.pushedHistoryState) {
      this.pushedHistoryState = false;
      try {
        window.history.back();
      } catch {
        // Ignore history restriction
      }
    }

    if (finishedSpace && awardSticker) {
      const wasNew = !this.visitedSet.has(finishedSpace.id);
      this.visitedSet.add(finishedSpace.id);
      this.renderProgressCounter();
      this.audio.playStickerChime(wasNew);
      this.eventsBus.emit('space-visited', finishedSpace.id);
      this.checkDistrictCompletionReward(finishedSpace.districtId);
    }

    this.eventsBus.emit('iframe-closed');
  }

  private checkDistrictCompletionReward(districtId: DistrictId): void {
    const dist = getDistrictById(districtId);
    const spacesInDist = getSpacesInDistrict(districtId);
    const allVisited = spacesInDist.every((s) => this.visitedSet.has(s.id));
    if (allVisited && !this.unlockedHats.has(dist.rewardHatId)) {
      this.unlockedHats.add(dist.rewardHatId);
      this.audio.playStickerChime(true);
      this.renderCharacterTray();
      this.eventsBus.emit('hat-unlocked', dist.rewardHatId);
      this.showRewardBanner(`🎉 District ${dist.id} Complete! Unlocked Rare Hat: ${dist.rewardHatName}`);
    }
  }

  private showRewardBanner(msg: string): void {
    const banner = document.getElementById('reward-toast')!;
    banner.textContent = msg;
    banner.classList.remove('hidden');
    window.setTimeout(() => banner.classList.add('hidden'), 4200);
  }

  private renderDistrictPills(): void {
    this.districtPillsEl.innerHTML = '';
    DISTRICTS.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `district-pill${d.id === this.activeDistrictId ? ' active' : ''}`;
      btn.dataset.districtId = String(d.id);
      btn.style.setProperty('--pill-accent', d.accentColor);
      btn.innerHTML = `<span class="pill-icon">${d.icon}</span><span class="pill-text">${d.shortName}</span>`;
      btn.addEventListener('click', () => {
        this.audio.playBeakerClink(1.05);
        this.setActiveDistrict(d.id);
        this.eventsBus.emit('district-jump', d.id);
      });
      this.districtPillsEl.appendChild(btn);
    });
  }

  private renderProgressCounter(): void {
    this.progressBtn.innerHTML = `🏅 <strong>${this.visitedSet.size} / 50</strong> Spaces Explored`;
  }

  private updateMuteButton(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.title = muted ? 'Unmute Sound & Music' : 'Mute Sound & Music';
  }

  private updateSearchResults(): void {
    const q = this.searchInput.value.trim().toLowerCase();
    if (!q && this.activeGradeFilter === 'all') {
      this.searchResults.classList.add('hidden');
      return;
    }
    const matches = SPACES.filter((s) => {
      const gradeOk = this.activeGradeFilter === 'all' || s.gradeTiers.includes(this.activeGradeFilter);
      if (!gradeOk) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.skillBadge.toLowerCase().includes(q) ||
        String(s.id).padStart(2, '0').includes(q)
      );
    }).slice(0, 12);

    this.searchResults.innerHTML = '';
    if (matches.length === 0) {
      this.searchResults.innerHTML = '<div class="search-empty">No chemistry spaces match your filter.</div>';
    } else {
      matches.forEach((s) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'search-item';
        const visited = this.visitedSet.has(s.id) ? ' ✓' : '';
        item.innerHTML = `<span class="s-num">${String(s.id).padStart(2, '0')}</span><span class="s-title">${s.title}${visited}</span><span class="s-grade">${s.gradeLabel}</span>`;
        item.addEventListener('click', () => {
          this.audio.playBeakerClink(1.15);
          this.searchResults.classList.add('hidden');
          this.searchInput.value = '';
          this.eventsBus.emit('space-jump', s.id);
        });
        this.searchResults.appendChild(item);
      });
    }
    this.searchResults.classList.remove('hidden');
  }

  private renderCharacterTray(): void {
    const presetsHtml = AVATAR_PRESETS.map(
      (p) =>
        `<button type="button" class="preset-btn${this.avatarConfig.presetId === p.presetId ? ' active' : ''}" data-preset="${p.presetId}">${p.name}</button>`
    ).join('');

    const skinHtml = SKIN_SWATCHES.map(
      (c) =>
        `<button type="button" class="swatch-btn${this.avatarConfig.skinColor === c ? ' active' : ''}" style="background:${c}" data-skin="${c}" aria-label="Skin tone"></button>`
    ).join('');

    const hairHtml = HAIR_SWATCHES.map(
      (c) =>
        `<button type="button" class="swatch-btn${this.avatarConfig.hairColor === c ? ' active' : ''}" style="background:${c}" data-hair="${c}" aria-label="Hair color"></button>`
    ).join('');

    const coatHtml = COAT_SWATCHES.map(
      (c) =>
        `<button type="button" class="swatch-btn${this.avatarConfig.coatColor === c ? ' active' : ''}" style="background:${c}" data-coat="${c}" aria-label="Lab coat color"></button>`
    ).join('');

    const rareHtml = [
      `<button type="button" class="hat-btn${this.avatarConfig.equippedRareHat === null ? ' active' : ''}" data-hat="">Goggles</button>`,
      ...RARE_HATS.map((h) => {
        const unlocked = this.unlockedHats.has(h.id);
        const active = this.avatarConfig.equippedRareHat === h.id;
        return `<button type="button" class="hat-btn${active ? ' active' : ''}${unlocked ? '' : ' locked'}" data-hat="${h.id}" ${unlocked ? '' : 'disabled'} title="${unlocked ? h.name : 'Complete District ' + h.districtId + ' to unlock'}">${unlocked ? h.icon : '🔒'} ${h.name.split(' ')[0]}</button>`;
      }),
    ].join('');

    this.charTrayBody.innerHTML = `
      <div class="tray-group"><span class="tray-label">Explorers</span><div class="tray-row">${presetsHtml}</div></div>
      <div class="tray-group"><span class="tray-label">Skin</span><div class="tray-row">${skinHtml}</div></div>
      <div class="tray-group"><span class="tray-label">Hair</span><div class="tray-row">${hairHtml}</div></div>
      <div class="tray-group"><span class="tray-label">Lab Coat</span><div class="tray-row">${coatHtml}</div></div>
      <div class="tray-group"><span class="tray-label">Rare Hats</span><div class="tray-row">${rareHtml}</div></div>
    `;

    this.charTrayBody.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = AVATAR_PRESETS.find((p) => p.presetId === btn.dataset.preset);
        if (!preset) return;
        this.avatarConfig = { ...preset, equippedRareHat: this.avatarConfig.equippedRareHat };
        this.audio.playPop(true);
        this.renderCharacterTray();
        this.eventsBus.emit('avatar-updated', this.avatarConfig);
      });
    });

    this.charTrayBody.querySelectorAll<HTMLButtonElement>('[data-skin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.avatarConfig = { ...this.avatarConfig, skinColor: btn.dataset.skin! };
        this.audio.playBeakerClink(1.1);
        this.renderCharacterTray();
        this.eventsBus.emit('avatar-updated', this.avatarConfig);
      });
    });

    this.charTrayBody.querySelectorAll<HTMLButtonElement>('[data-hair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.avatarConfig = { ...this.avatarConfig, hairColor: btn.dataset.hair! };
        this.audio.playBeakerClink(1.15);
        this.renderCharacterTray();
        this.eventsBus.emit('avatar-updated', this.avatarConfig);
      });
    });

    this.charTrayBody.querySelectorAll<HTMLButtonElement>('[data-coat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.avatarConfig = { ...this.avatarConfig, coatColor: btn.dataset.coat! };
        this.audio.playBeakerClink(1.2);
        this.renderCharacterTray();
        this.eventsBus.emit('avatar-updated', this.avatarConfig);
      });
    });

    this.charTrayBody.querySelectorAll<HTMLButtonElement>('[data-hat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const val = btn.dataset.hat || null;
        this.avatarConfig = { ...this.avatarConfig, equippedRareHat: val };
        this.audio.playStickerChime(false);
        this.renderCharacterTray();
        this.eventsBus.emit('avatar-updated', this.avatarConfig);
      });
    });
  }

  private openPassport(): void {
    const html = DISTRICTS.map((d) => {
      const spaces = getSpacesInDistrict(d.id);
      const count = spaces.filter((s) => this.visitedSet.has(s.id)).length;
      const completed = count === spaces.length;
      const stickers = spaces
        .map((s) => {
          const isVisited = this.visitedSet.has(s.id);
          return `<button type="button" class="sticker-slot${isVisited ? ' stamped' : ''}" data-jump-space="${s.id}" title="${s.id}. ${s.title}">
            <span class="sticker-emoji">${isVisited ? s.stickerEmoji : '•'}</span>
            <span class="sticker-num">${String(s.id).padStart(2, '0')}</span>
          </button>`;
        })
        .join('');

      return `
        <div class="passport-district" style="--dist-accent:${d.accentColor}">
          <div class="pd-header">
            <span class="pd-name">${d.icon} District ${d.id}: ${d.name}</span>
            <span class="pd-count">${count} / ${spaces.length}</span>
          </div>
          <div class="pd-stickers">${stickers}</div>
          <div class="pd-reward${completed ? ' unlocked' : ''}">
            ${completed ? '🏆 Unlocked:' : '🔒 District Reward:'} <strong>${d.rewardHatName}</strong>
          </div>
        </div>
      `;
    }).join('');

    this.passportContent.innerHTML = html;
    this.passportContent.querySelectorAll<HTMLButtonElement>('[data-jump-space]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const spaceId = Number(btn.dataset.jumpSpace);
        this.audio.playBeakerClink(1.1);
        this.passportModal.classList.add('hidden');
        this.eventsBus.emit('space-jump', spaceId);
      });
    });

    this.passportModal.classList.remove('hidden');
  }
}
