import EventEmitter from 'eventemitter3';
import { AVATAR_PRESETS, COAT_SWATCHES, HAIR_SWATCHES, SKIN_SWATCHES } from '../data/chemistryData';
import {
  ATLAS_TARGET_CAPACITY,
  REGION_CATEGORIES,
  REGION_LIST,
  formatSpaceNumber,
  getDistrictById,
  getRegion,
  getRegionCategory,
  getRegionSpaceRange,
  getSpacesInDistrict,
} from '../data/regions';
import type {
  AvatarConfig,
  DistrictId,
  GradeTier,
  MasterPassportTab,
  RegionCategoryId,
  RegionDef,
  RegionId,
  SpaceDef,
} from '../types';
import type { AudioSystem } from '../systems/audio';
import { MasterPassportUI } from './MasterPassportUI';

export interface OverlayInitialState {
  activeRegion: RegionId;
  visitedByRegion: Record<RegionId, number[]>;
  unlockedHats: string[];
  avatar: AvatarConfig;
  activeDistrict: DistrictId;
  muted: boolean;
}

export class OverlayUI {
  private eventsBus: EventEmitter;
  private audio: AudioSystem;

  private titleOverlay: HTMLElement;
  private titleRegionPill: HTMLElement;
  private titleHeading: HTMLElement;
  private titleRegIcon: HTMLElement;
  private titleRegMeta: HTMLElement;
  private titleRegName: HTMLElement;
  private titleOpenAtlasBtn: HTMLButtonElement;
  private tutorialOverlay: HTMLElement;
  private tutorialHeading: HTMLElement;
  private hudTop: HTMLElement;
  private regionAtlasBtn: HTMLButtonElement;
  private districtPillsEl: HTMLElement;
  private progressBtn: HTMLElement;
  private masterPassportBtn: HTMLButtonElement;
  private masterPassportCountEl: HTMLElement;
  private searchInput: HTMLInputElement;
  private searchResults: HTMLElement;
  private gradeFilterSelect: HTMLSelectElement;
  private muteBtn: HTMLButtonElement;
  private zoomLabel: HTMLElement;

  // World Atlas / Region Directory Modal
  private atlasModal: HTMLElement;
  private atlasSummaryStats: HTMLElement;
  private atlasSearchInput: HTMLInputElement;
  private atlasSearchClearBtn: HTMLButtonElement;
  private atlasResultCount: HTMLElement;
  private atlasCategoryTabs: HTMLElement;
  private atlasContent: HTMLElement;
  private atlasCategoryFilter: RegionCategoryId | 'all' = 'all';
  private atlasSearchQuery = '';
  private atlasOpen = false;

  // Space Info Card
  private spaceCard: HTMLElement;
  private currentCardSpace: SpaceDef | null = null;

  // Full-Screen Iframe Game Overlay + Double-Exit Confirmation
  private iframeOverlay: HTMLElement;
  private iframeEl: HTMLIFrameElement;
  private iframeTitleEl: HTMLElement;
  private iframeBackBtn: HTMLButtonElement;
  private iframeNewTabLink: HTMLAnchorElement;
  private exitConfirmBox: HTMLElement;
  private exitConfirmMsg: HTMLElement;
  private activeIframeSpace: SpaceDef | null = null;
  private activeIframeRegionId: RegionId = 'chemistry';
  private pushedHistoryState = false;
  private exitConfirmTimer: number | null = null;

  // Collapsible Character Tray
  private charTray: HTMLElement;
  private charTrayBody: HTMLElement;
  private charTrayToggle: HTMLButtonElement;
  private trayExpanded = false;

  // Passport Modal & Unified Master Passport
  private passportModal: HTMLElement;
  private passportTitle: HTMLElement;
  private passportContent: HTMLElement;
  private masterPassport: MasterPassportUI;

  // State copies for UI rendering
  private activeRegionId: RegionId = 'chemistry';
  private visitedByRegion: Record<RegionId, Set<number>>;
  private unlockedHats: Set<string> = new Set();
  private avatarConfig: AvatarConfig;
  private activeDistrictId: DistrictId = 1;
  private activeGradeFilter: GradeTier | 'all' = 'all';

  constructor(eventsBus: EventEmitter, audio: AudioSystem, initial: OverlayInitialState) {
    this.eventsBus = eventsBus;
    this.audio = audio;
    this.activeRegionId = initial.activeRegion;
    this.visitedByRegion = {
      chemistry: new Set(initial.visitedByRegion.chemistry),
      physics: new Set(initial.visitedByRegion.physics),
      earth_space: new Set(initial.visitedByRegion.earth_space),
      biology: new Set(initial.visitedByRegion.biology),
      math_elementary: new Set(initial.visitedByRegion.math_elementary),
      math_prealgebra: new Set(initial.visitedByRegion.math_prealgebra),
      math_highschool: new Set(initial.visitedByRegion.math_highschool),
      history: new Set(initial.visitedByRegion.history),
      us_history: new Set(initial.visitedByRegion.us_history),
      civics_econ_geo: new Set(initial.visitedByRegion.civics_econ_geo),
      ela_storybook: new Set(initial.visitedByRegion.ela_storybook),
      ela_syntax: new Set(initial.visitedByRegion.ela_syntax),
      ela_rhetoric: new Set(initial.visitedByRegion.ela_rhetoric),
      fintech_cs_stem: new Set(initial.visitedByRegion.fintech_cs_stem),
      human_immune: new Set(initial.visitedByRegion.human_immune),
      origin_ecology: new Set(initial.visitedByRegion.origin_ecology),
      black_holes_space: new Set(initial.visitedByRegion.black_holes_space),
      futurism_science: new Set(initial.visitedByRegion.futurism_science),
      cs_ai_engineering: new Set(initial.visitedByRegion.cs_ai_engineering),
      anatomy_astronomy_earth: new Set(initial.visitedByRegion.anatomy_astronomy_earth),
      mind_society_media: new Set(initial.visitedByRegion.mind_society_media),
      econ_science_history: new Set(initial.visitedByRegion.econ_science_history),
      inner_solar_system: new Set(initial.visitedByRegion.inner_solar_system),
      outer_solar_system: new Set(initial.visitedByRegion.outer_solar_system),
      exoplanets_alien_worlds: new Set(initial.visitedByRegion.exoplanets_alien_worlds),
      deep_cosmos_toe: new Set(initial.visitedByRegion.deep_cosmos_toe),
      bronze_age_medieval: new Set(initial.visitedByRegion.bronze_age_medieval),
      global_medieval_empires: new Set(initial.visitedByRegion.global_medieval_empires),
      early_modern_empires: new Set(initial.visitedByRegion.early_modern_empires),
      industrial_grand_strategy: new Set(initial.visitedByRegion.industrial_grand_strategy),
    };
    this.unlockedHats = new Set(initial.unlockedHats);
    this.avatarConfig = { ...initial.avatar };
    this.activeDistrictId = initial.activeDistrict;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.titleRegionPill = document.getElementById('title-region-pill')!;
    this.titleHeading = document.getElementById('title-heading')!;
    this.titleRegIcon = document.getElementById('title-reg-icon')!;
    this.titleRegMeta = document.getElementById('title-reg-meta')!;
    this.titleRegName = document.getElementById('title-reg-name')!;
    this.titleOpenAtlasBtn = document.getElementById('btn-title-open-atlas') as HTMLButtonElement;
    this.tutorialOverlay = document.getElementById('tutorial-overlay')!;
    this.tutorialHeading = document.getElementById('tutorial-heading')!;
    this.hudTop = document.getElementById('hud-top')!;
    this.regionAtlasBtn = document.getElementById('btn-region-atlas') as HTMLButtonElement;
    this.districtPillsEl = document.getElementById('district-pills')!;
    this.progressBtn = document.getElementById('progress-btn')!;
    this.masterPassportBtn = document.getElementById('btn-master-passport') as HTMLButtonElement;
    this.masterPassportCountEl = document.getElementById('mp-trigger-count')!;
    this.searchInput = document.getElementById('space-search') as HTMLInputElement;
    this.searchResults = document.getElementById('search-results')!;
    this.gradeFilterSelect = document.getElementById('grade-filter') as HTMLSelectElement;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
    this.zoomLabel = document.getElementById('zoom-label')!;

    this.atlasModal = document.getElementById('world-atlas-modal')!;
    this.atlasSummaryStats = document.getElementById('atlas-summary-stats')!;
    this.atlasSearchInput = document.getElementById('atlas-search') as HTMLInputElement;
    this.atlasSearchClearBtn = document.getElementById('btn-atlas-search-clear') as HTMLButtonElement;
    this.atlasResultCount = document.getElementById('atlas-result-count')!;
    this.atlasCategoryTabs = document.getElementById('atlas-category-tabs')!;
    this.atlasContent = document.getElementById('atlas-content')!;

    this.spaceCard = document.getElementById('space-info-card')!;
    this.iframeOverlay = document.getElementById('iframe-overlay')!;
    this.iframeEl = document.getElementById('game-iframe') as HTMLIFrameElement;
    this.iframeTitleEl = document.getElementById('iframe-game-title')!;
    this.iframeBackBtn = document.getElementById('btn-iframe-back') as HTMLButtonElement;
    this.iframeNewTabLink = document.getElementById('iframe-new-tab') as HTMLAnchorElement;
    this.exitConfirmBox = document.getElementById('exit-confirm-box')!;
    this.exitConfirmMsg = document.getElementById('exit-confirm-msg')!;

    this.charTray = document.getElementById('character-tray')!;
    this.charTrayBody = document.getElementById('character-tray-body')!;
    this.charTrayToggle = document.getElementById('character-tray-toggle') as HTMLButtonElement;

    this.passportModal = document.getElementById('passport-modal')!;
    this.passportTitle = document.getElementById('passport-title')!;
    this.passportContent = document.getElementById('passport-content')!;

    this.masterPassport = new MasterPassportUI(this.eventsBus, this.audio, {
      getActiveRegionId: () => this.activeRegionId,
      getVisitedByRegion: () => this.visitedByRegion,
      getUnlockedHats: () => this.unlockedHats,
      getAvatarConfig: () => this.avatarConfig,
      onEquipHat: (hatId) => {
        this.avatarConfig = { ...this.avatarConfig, equippedRareHat: hatId };
        this.renderCharacterTray();
        this.eventsBus.emit('avatar-updated', this.avatarConfig);
      },
      onUpdateCoatColor: (color) => {
        this.avatarConfig = { ...this.avatarConfig, coatColor: color };
        this.renderCharacterTray();
        this.eventsBus.emit('avatar-updated', this.avatarConfig);
      },
      onSwitchRegion: (regionId, opts) => {
        this.eventsBus.emit('region-switch-requested', opts ? { regionId, ...opts } : regionId);
      },
    });

    this.renderAtlasCategoryTabs();
    this.syncRegionBranding();
    this.renderDistrictPills();
    this.renderProgressCounter();
    this.renderCharacterTray();
    this.updateMuteButton(initial.muted);
    this.bindEvents();
  }

  private get activeRegion(): RegionDef {
    return getRegion(this.activeRegionId);
  }

  private get activeVisitedSet(): Set<number> {
    return this.visitedByRegion[this.activeRegionId];
  }

  private getTotalVisitedCount(): number {
    return (
      this.visitedByRegion.chemistry.size +
      this.visitedByRegion.physics.size +
      this.visitedByRegion.earth_space.size +
      this.visitedByRegion.biology.size +
      this.visitedByRegion.math_elementary.size +
      this.visitedByRegion.math_prealgebra.size +
      this.visitedByRegion.math_highschool.size +
      this.visitedByRegion.history.size +
      this.visitedByRegion.us_history.size +
      this.visitedByRegion.civics_econ_geo.size +
      this.visitedByRegion.ela_storybook.size +
      this.visitedByRegion.ela_syntax.size +
      this.visitedByRegion.ela_rhetoric.size +
      this.visitedByRegion.fintech_cs_stem.size +
      this.visitedByRegion.human_immune.size +
      this.visitedByRegion.origin_ecology.size +
      this.visitedByRegion.black_holes_space.size +
      this.visitedByRegion.futurism_science.size +
      this.visitedByRegion.cs_ai_engineering.size +
      this.visitedByRegion.anatomy_astronomy_earth.size +
      this.visitedByRegion.mind_society_media.size +
      this.visitedByRegion.econ_science_history.size +
      this.visitedByRegion.inner_solar_system.size +
      this.visitedByRegion.outer_solar_system.size +
      this.visitedByRegion.exoplanets_alien_worlds.size +
      this.visitedByRegion.deep_cosmos_toe.size +
      this.visitedByRegion.bronze_age_medieval.size +
      this.visitedByRegion.global_medieval_empires.size +
      this.visitedByRegion.early_modern_empires.size +
      this.visitedByRegion.industrial_grand_strategy.size
    );
  }

  private showExitConfirm(): void {
    this.exitConfirmBox.classList.remove('hidden');
    if (this.exitConfirmTimer !== null) {
      window.clearTimeout(this.exitConfirmTimer);
    }
    this.exitConfirmTimer = window.setTimeout(() => {
      this.hideExitConfirm();
    }, 5000);
  }

  private hideExitConfirm(): void {
    this.exitConfirmBox.classList.add('hidden');
    if (this.exitConfirmTimer !== null) {
      window.clearTimeout(this.exitConfirmTimer);
      this.exitConfirmTimer = null;
    }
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

    // Top Bar Master Passport Button -> Opens Unified Master Passport across all 30 Worlds
    this.masterPassportBtn.addEventListener('click', () => {
      this.audio.playBeakerClink(1.15);
      this.openMasterPassport();
    });

    document.getElementById('btn-open-master-from-passport')?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.15);
      this.passportModal.classList.add('hidden');
      this.openMasterPassport();
    });

    document.getElementById('btn-close-passport')?.addEventListener('click', () => {
      this.audio.playBeakerClink(0.9);
      this.passportModal.classList.add('hidden');
      this.hudTop.classList.remove('hidden');
      this.charTray.classList.remove('hidden');
    });

    this.passportModal.addEventListener('click', (e) => {
      if (e.target === this.passportModal) {
        this.audio.playBeakerClink(0.9);
        this.passportModal.classList.add('hidden');
      }
    });

    // Space Info Card Actions
    document.getElementById('btn-card-play')?.addEventListener('click', () => {
      if (!this.currentCardSpace || this.currentCardSpace.pending || !this.currentCardSpace.url) return;
      this.audio.playStickerChime(false);
      this.openGameIframe(this.currentCardSpace);
    });

    document.getElementById('btn-card-keep-exploring')?.addEventListener('click', () => {
      this.audio.playBeakerClink(0.95);
      this.hideSpaceCard();
    });

    // DOUBLE-EXIT PROTECTION on Floating Exit Bar (auto-dismisses after 5s if ignored)
    this.iframeBackBtn.addEventListener('click', () => {
      this.audio.playBeakerClink(1.0);
      if (this.exitConfirmBox.classList.contains('hidden')) {
        this.showExitConfirm();
      } else {
        this.hideExitConfirm();
      }
    });

    document.getElementById('btn-exit-keep-playing')?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.1);
      this.hideExitConfirm();
    });

    document.getElementById('btn-exit-confirm-yes')?.addEventListener('click', () => {
      this.closeGameIframe(true);
    });

    // Browser Native Back Button Support (popstate) — triggers Double-Exit confirmation
    window.addEventListener('popstate', () => {
      if (this.activeIframeSpace) {
        this.audio.playBeakerClink(1.0);
        this.showExitConfirm();
        try {
          window.history.pushState(
            { worldRegion: this.activeIframeRegionId, worldSpace: this.activeIframeSpace.id },
            '',
            ''
          );
          this.pushedHistoryState = true;
        } catch {
          this.pushedHistoryState = false;
        }
      }
    });

    // Collapsible Bottom Character Tray
    this.charTrayToggle.addEventListener('click', () => {
      this.audio.playPop(!this.trayExpanded);
      this.trayExpanded = !this.trayExpanded;
      this.charTrayBody.classList.toggle('hidden', !this.trayExpanded);
      this.charTrayToggle.setAttribute('aria-expanded', String(this.trayExpanded));
      this.updateTrayToggleLabel();
    });

    // World Atlas / Region Directory triggers & modal controls
    this.regionAtlasBtn.addEventListener('click', () => {
      this.audio.playBeakerClink(1.1);
      this.openWorldAtlas();
    });

    this.titleOpenAtlasBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playBeakerClink(1.1);
      this.openWorldAtlas();
    });

    document.getElementById('btn-close-atlas')?.addEventListener('click', () => {
      this.audio.playBeakerClink(0.9);
      this.closeWorldAtlas();
    });

    this.atlasModal.addEventListener('click', (e) => {
      if (e.target === this.atlasModal) {
        this.audio.playBeakerClink(0.9);
        this.closeWorldAtlas();
      }
    });

    this.atlasSearchInput.addEventListener('input', () => {
      this.atlasSearchQuery = this.atlasSearchInput.value.trim();
      this.atlasSearchClearBtn.classList.toggle('hidden', this.atlasSearchQuery.length === 0);
      this.renderAtlasDirectory();
    });

    this.atlasSearchClearBtn.addEventListener('click', () => {
      this.atlasSearchInput.value = '';
      this.atlasSearchQuery = '';
      this.atlasSearchClearBtn.classList.add('hidden');
      this.atlasSearchInput.focus();
      this.renderAtlasDirectory();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (this.masterPassport.isModalOpen()) {
        this.audio.playBeakerClink(0.9);
        this.closeMasterPassport();
      } else if (this.atlasOpen) {
        this.audio.playBeakerClink(0.9);
        this.closeWorldAtlas();
      } else if (!this.passportModal.classList.contains('hidden')) {
        this.audio.playBeakerClink(0.9);
        this.passportModal.classList.add('hidden');
      }
    });
  }

  private updateTrayToggleLabel(): void {
    const icon = this.activeRegion.icon;
    this.charTrayToggle.innerHTML = this.trayExpanded
      ? `${icon} Explorer Wardrobe ▾`
      : `${icon} Explorer Wardrobe ▴`;
  }

  public isMasterPassportOpen(): boolean {
    return this.masterPassport.isModalOpen();
  }

  public openMasterPassport(tab?: MasterPassportTab): void {
    this.searchResults.classList.add('hidden');
    this.passportModal.classList.add('hidden');
    if (this.atlasOpen) {
      this.closeWorldAtlas();
    }
    this.masterPassport.open(tab);
  }

  public closeMasterPassport(): void {
    this.masterPassport.close();
  }

  public isAtlasOpen(): boolean {
    return this.atlasOpen;
  }

  public openWorldAtlas(): void {
    this.atlasOpen = true;
    this.searchResults.classList.add('hidden');
    this.renderAtlasCategoryTabs();
    this.renderAtlasDirectory();
    this.atlasModal.classList.remove('hidden');
    this.eventsBus.emit('atlas-toggled', true);

    window.requestAnimationFrame(() => {
      const activeCard = this.atlasContent.querySelector<HTMLElement>('.atlas-region-card.active');
      if (activeCard && !this.atlasSearchQuery && this.atlasCategoryFilter === 'all') {
        activeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  public closeWorldAtlas(): void {
    if (!this.atlasOpen) return;
    this.atlasOpen = false;
    this.atlasModal.classList.add('hidden');
    this.eventsBus.emit('atlas-toggled', false);
  }

  private updateRegionTriggers(): void {
    const reg = this.activeRegion;
    const count = this.activeVisitedSet.size;
    const totalInRegion = reg.spaces.length;
    const shortCode = `R${String(reg.regionNumber).padStart(2, '0')}`;
    const spaceRange = getRegionSpaceRange(reg);

    this.regionAtlasBtn.style.setProperty('--region-accent', reg.accentColor);
    this.regionAtlasBtn.innerHTML = `
      <span class="atlas-trigger-badge">${reg.icon} ${shortCode}</span>
      <span class="atlas-trigger-name">${reg.shortName}</span>
      <span class="atlas-trigger-progress">${count}/${totalInRegion}</span>
      <span class="atlas-trigger-chevron">🗺️ ▾</span>
    `;
    this.regionAtlasBtn.title = `${reg.code}: ${reg.name} (${count}/${totalInRegion} explored) • Click to open World Atlas`;

    this.titleRegIcon.textContent = reg.icon;
    this.titleRegIcon.style.setProperty('--region-accent', reg.accentColor);
    this.titleRegMeta.textContent = `${reg.code} • Spaces ${spaceRange} • ${count}/${totalInRegion} Explored`;
    this.titleRegName.textContent = reg.name;
    this.titleOpenAtlasBtn.textContent = `🗺️ World Atlas (${REGION_LIST.length}) ▾`;
  }

  private renderAtlasCategoryTabs(): void {
    this.atlasCategoryTabs.innerHTML = '';

    const allTab = document.createElement('button');
    allTab.type = 'button';
    allTab.role = 'tab';
    allTab.ariaSelected = String(this.atlasCategoryFilter === 'all');
    allTab.className = `atlas-cat-tab${this.atlasCategoryFilter === 'all' ? ' active' : ''}`;
    allTab.style.setProperty('--cat-accent', '#2B2336');
    allTab.innerHTML = `<span>🌐 All Regions</span><span class="atlas-cat-count">${REGION_LIST.length}</span>`;
    allTab.addEventListener('click', () => {
      this.audio.playBeakerClink(1.05);
      this.atlasCategoryFilter = 'all';
      this.renderAtlasCategoryTabs();
      this.renderAtlasDirectory();
    });
    this.atlasCategoryTabs.appendChild(allTab);

    REGION_CATEGORIES.forEach((cat) => {
      const catCount = REGION_LIST.filter((r) => r.category === cat.id).length;
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.role = 'tab';
      tab.ariaSelected = String(this.atlasCategoryFilter === cat.id);
      tab.className = `atlas-cat-tab${this.atlasCategoryFilter === cat.id ? ' active' : ''}`;
      tab.style.setProperty('--cat-accent', cat.accentColor);
      tab.innerHTML = `<span>${cat.icon} ${cat.shortLabel}</span><span class="atlas-cat-count">${catCount}</span>`;
      tab.addEventListener('click', () => {
        this.audio.playBeakerClink(1.05);
        this.atlasCategoryFilter = cat.id;
        this.renderAtlasCategoryTabs();
        this.renderAtlasDirectory();
      });
      this.atlasCategoryTabs.appendChild(tab);
    });
  }

  private matchesAtlasSearch(reg: RegionDef, query: string): boolean {
    if (!query) return true;
    const q = query.toLowerCase();
    const cat = getRegionCategory(reg.category);
    const numPad = String(reg.regionNumber).padStart(2, '0');
    const range = getRegionSpaceRange(reg);
    return (
      reg.name.toLowerCase().includes(q) ||
      reg.shortName.toLowerCase().includes(q) ||
      reg.code.toLowerCase().includes(q) ||
      `r${numPad}`.includes(q) ||
      `region ${reg.regionNumber}`.includes(q) ||
      numPad === q ||
      String(reg.regionNumber) === q ||
      reg.subjectLabel.toLowerCase().includes(q) ||
      cat.label.toLowerCase().includes(q) ||
      cat.shortLabel.toLowerCase().includes(q) ||
      range.includes(q)
    );
  }

  private buildAtlasRegionCard(reg: RegionDef): HTMLButtonElement {
    const visitedCount = this.visitedByRegion[reg.id].size;
    const totalCount = reg.spaces.length;
    const pct = totalCount > 0 ? Math.min(100, Math.round((visitedCount / totalCount) * 100)) : 0;
    const isActive = reg.id === this.activeRegionId;
    const spaceRange = getRegionSpaceRange(reg);

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `atlas-region-card${isActive ? ' active' : ''}`;
    card.dataset.regionId = reg.id;
    card.style.setProperty('--region-accent', reg.accentColor);

    card.innerHTML = `
      <div class="arc-top">
        <div class="arc-icon">${reg.icon}</div>
        <div class="arc-meta">
          <div class="arc-badges">
            <span class="arc-code">${reg.code}</span>
            <span class="arc-range">Spaces ${spaceRange}</span>
            ${isActive ? '<span class="arc-active-badge">★ Active</span>' : ''}
          </div>
          <span class="arc-subject">${reg.subjectLabel}</span>
        </div>
      </div>
      <div class="arc-title">${reg.name}</div>
      <div class="arc-progress">
        <div class="arc-bar-track">
          <div class="arc-bar-fill" style="width:${pct}%"></div>
        </div>
        <span class="arc-count">${visitedCount === totalCount ? '🏆 ' : ''}${visitedCount}/${totalCount}</span>
      </div>
    `;

    card.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playStickerChime(false);
      if (reg.id !== this.activeRegionId) {
        this.eventsBus.emit('region-switch-requested', reg.id);
      }
      this.closeWorldAtlas();
    });

    return card;
  }

  private renderAtlasDirectory(): void {
    const totalVisited = this.getTotalVisitedCount();
    const totalSpacesAll = REGION_LIST.reduce((acc, r) => acc + r.spaces.length, 0);
    const capacity = Math.max(ATLAS_TARGET_CAPACITY, REGION_LIST.length);
    this.atlasSummaryStats.textContent = `${REGION_LIST.length} / ${capacity} Regions Active • ${totalVisited.toLocaleString()} / ${totalSpacesAll.toLocaleString()} Spaces Explored`;

    const query = this.atlasSearchQuery;
    const filtered = REGION_LIST.filter((reg) => {
      const catOk = this.atlasCategoryFilter === 'all' || reg.category === this.atlasCategoryFilter;
      return catOk && this.matchesAtlasSearch(reg, query);
    });

    this.atlasResultCount.textContent =
      filtered.length === REGION_LIST.length
        ? `${REGION_LIST.length} Regions`
        : `Showing ${filtered.length} of ${REGION_LIST.length}`;

    this.atlasContent.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'atlas-empty';
      empty.innerHTML = `
        <p>No regions match "${query.replace(/</g, '&lt;')}".</p>
        <button type="button" class="atlas-reset-btn">Show All Regions</button>
      `;
      empty.querySelector('.atlas-reset-btn')?.addEventListener('click', () => {
        this.atlasCategoryFilter = 'all';
        this.atlasSearchQuery = '';
        this.atlasSearchInput.value = '';
        this.atlasSearchClearBtn.classList.add('hidden');
        this.renderAtlasCategoryTabs();
        this.renderAtlasDirectory();
      });
      this.atlasContent.appendChild(empty);
      return;
    }

    const categoriesToRender =
      this.atlasCategoryFilter === 'all'
        ? REGION_CATEGORIES
        : REGION_CATEGORIES.filter((c) => c.id === this.atlasCategoryFilter);

    categoriesToRender.forEach((cat) => {
      const regs = filtered.filter((r) => r.category === cat.id);
      if (regs.length === 0) return;

      const catVisited = regs.reduce((sum, r) => sum + this.visitedByRegion[r.id].size, 0);
      const catTotalSpaces = regs.reduce((sum, r) => sum + r.spaces.length, 0);

      const section = document.createElement('section');
      section.className = 'atlas-section';
      section.innerHTML = `
        <div class="atlas-section-head">
          <div class="atlas-section-title-wrap">
            <span class="atlas-section-pill" style="--cat-accent:${cat.accentColor}">${cat.icon} ${cat.label}</span>
            <span class="atlas-section-desc">${cat.description}</span>
          </div>
          <span class="atlas-section-progress">${regs.length} ${regs.length === 1 ? 'Region' : 'Regions'} • ${catVisited}/${catTotalSpaces} spaces</span>
        </div>
      `;

      const grid = document.createElement('div');
      grid.className = 'atlas-grid';
      regs.forEach((reg) => {
        grid.appendChild(this.buildAtlasRegionCard(reg));
      });
      section.appendChild(grid);
      this.atlasContent.appendChild(section);
    });

    // Show scalable 30-region expansion horizon on the unfiltered All view
    const remainingSlots = ATLAS_TARGET_CAPACITY - REGION_LIST.length;
    if (this.atlasCategoryFilter === 'all' && !query && remainingSlots > 0) {
      const startNum = REGION_LIST.length + 1;
      const startSpace = REGION_LIST.length * 50 + 1;
      const endSpace = ATLAS_TARGET_CAPACITY * 50;

      const expansion = document.createElement('section');
      expansion.className = 'atlas-expansion';
      expansion.innerHTML = `
        <div class="atlas-expansion-head">
          <span>🧭 Expansion Horizon — Regions ${startNum}–${ATLAS_TARGET_CAPACITY} Ready</span>
          <span>${remainingSlots} Upcoming Slots • Spaces ${startSpace}–${endSpace}</span>
        </div>
      `;

      const slotGrid = document.createElement('div');
      slotGrid.className = 'atlas-expansion-grid';
      for (let num = startNum; num <= ATLAS_TARGET_CAPACITY; num++) {
        const sStart = (num - 1) * 50 + 1;
        const sEnd = num * 50;
        const chip = document.createElement('div');
        chip.className = 'atlas-slot-chip';
        chip.innerHTML = `<strong>R${String(num).padStart(2, '0')}</strong><span>${sStart}–${sEnd}</span>`;
        slotGrid.appendChild(chip);
      }
      expansion.appendChild(slotGrid);
      this.atlasContent.appendChild(expansion);
    }
  }

  private renderGradeFilterOptions(): void {
    const options: Array<{ value: GradeTier | 'all'; label: string }> =
      this.activeRegionId === 'industrial_grand_strategy'
        ? [
            { value: 'all', label: 'All Topics (Industrial Era & Modern Systems)' },
            { value: 'steam_rail_wwi', label: '19th-Century Steam, Rail, Telegraph & WWI' },
            { value: 'interwar_radar_wwii_supply', label: 'Interwar Treaties, Radar, Codebreaking & WWII Supply' },
            { value: 'pacific_normandy_coldwar', label: 'Pacific Carriers, Normandy & Cold War Airlifts' },
            { value: 'space_trade_orbital', label: 'Space Race, Global Container Trade & Orbital GPS' },
            { value: 'humanitarian_grand_capstone', label: 'Humanitarian Relief, Cartography & 5,000-Year Capstone' },
          ]
        : this.activeRegionId === 'early_modern_empires'
        ? [
            { value: 'all', label: 'All Topics (Early Modern & Age of Sail)' },
            { value: 'gunpowder_empires_sail', label: 'Gunpowder Empires, Star-Forts & Age of Sail' },
            { value: 'sengoku_imjin_westphalia', label: 'Sengoku Japan, Admiral Yi, Westphalia & Vauban' },
            { value: 'qing_maratha_chronometers', label: 'Qing Grand Canal, Monsoon Rivers & Chronometers' },
            { value: 'napoleonic_trafalgar_minard', label: "Napoleonic Campaigns, Trafalgar & Minard's 1812" },
            { value: 'vienna_revolutions_steam', label: 'Congress of Vienna, Andes & Steam-Telegraph Dawn' },
          ]
        : this.activeRegionId === 'global_medieval_empires'
        ? [
            { value: 'all', label: 'All Topics (Global Medieval Empires)' },
            { value: 'mongol_steppe_song', label: 'Mongol Steppe, Yam Relay & Song Sieges' },
            { value: 'islamic_indian_ocean', label: 'Islamic Golden Age, Indian Ocean & Asian Fortresses' },
            { value: 'europe_hundred_years', label: "Hundred Years' War, Grunwald & Hussite Forts" },
            { value: 'timurid_ming_africa', label: 'Timurids, Ottomans, Ming, Joseon & Africa' },
            { value: 'americas_medieval_capstone', label: 'Americas, Medieval Trade, Charters & Capstone' },
          ]
        : this.activeRegionId === 'bronze_age_medieval'
        ? [
            { value: 'all', label: 'All Topics (Bronze Age, Classical & Medieval)' },
            { value: 'bronze_near_east', label: 'Bronze Age, Egypt, Assyria & Persia' },
            { value: 'classical_greece_macedon', label: 'Classical Greece, Macedon & Alexander' },
            { value: 'rome_republic_empire', label: 'Rise of Rome, Punic Wars & Pax Romana' },
            { value: 'silk_road_byzantium', label: 'China, Silk Road, India & Byzantium' },
            { value: 'medieval_vikings_hanseatic', label: 'Vikings, Normans, Crusades & Hanseatic' },
          ]
        : this.activeRegionId === 'deep_cosmos_toe'
        ? [
            { value: 'all', label: 'All Topics (Deep Cosmos, Black Holes & ToE)' },
            { value: 'extreme_stars_bh', label: 'Extreme Stars, Black Holes & Quasars' },
            { value: 'cosmic_web_dark_energy', label: 'Cosmic Web, Early Galaxies & Dark Energy' },
            { value: 'quantum_relativity_toe', label: 'Quantum Mechanics, Relativity & ToE' },
            { value: 'dark_matter_dawn', label: 'Dark Matter, Neutrinos, Nebulae & Dawn' },
            { value: 'horizons_fleet_capstone', label: 'Cosmic Horizons, Messier & Capstone' },
          ]
        : this.activeRegionId === 'exoplanets_alien_worlds'
        ? [
            { value: 'all', label: 'All Topics (Exoplanets, Alien Worlds & Star Nurseries)' },
            { value: 'exoplanet_detection', label: 'Detection, Neighboring & Extreme Worlds' },
            { value: 'coronagraphs_chemistry', label: 'Coronagraphs, Exomoons & Chemistry' },
            { value: 'astrobiology_seti', label: 'Astrobiology Court, SETI & Galactic Map' },
            { value: 'alien_climates_skies', label: 'Alien Climates, Spectra & Crimson Flora' },
            { value: 'microlensing_nurseries', label: 'Microlensing, Star Nurseries & Capstone' },
          ]
        : this.activeRegionId === 'outer_solar_system'
        ? [
            { value: 'all', label: 'All Topics (Outer Solar System & Kuiper Frontier)' },
            { value: 'jovian_saturnian', label: 'Jupiter, Saturn & Exotic Ocean Moons' },
            { value: 'ice_giants_kuiper', label: 'Ice Giants, Voyager & Kuiper Rim' },
            { value: 'probes_cryovolcanism', label: 'Deep-Space Probes & Cryovolcanoes' },
            { value: 'auroras_forensics', label: 'Auroras, Exotic Weather & Radio Lab' },
            { value: 'grand_tour_capstone', label: 'Autonomy & Grand Tour Capstone' },
          ]
        : this.activeRegionId === 'inner_solar_system'
        ? [
            { value: 'all', label: 'All Topics (Inner Solar System & Robotic Missions)' },
            { value: 'solar_inner_worlds', label: 'Solar Corona, Mercury, Venus & Earth-Moon' },
            { value: 'mars_asteroids', label: 'Mars Missions, Asteroids & Comets' },
            { value: 'deep_space_nav', label: 'Deep-Space Nav, Power & Planetary Defense' },
            { value: 'propulsion_observatories', label: 'Propulsion, Rings & Space Observatories' },
            { value: 'fleet_capstone', label: 'Mars Reality, Laser Comms & Fleet Capstone' },
          ]
        : this.activeRegionId === 'econ_science_history'
        ? [
            { value: 'all', label: 'All Topics (Economics, Science History, Theater & World History)' },
            { value: 'econ_markets', label: 'Micro- & Macroeconomics Market Harbor' },
            { value: 'business_leadership', label: 'Business Soft Skills & Leadership' },
            { value: 'history_of_science', label: 'History of Science (Alexandria to Tectonics)' },
            { value: 'theater_world_hist', label: 'Global Theater & World History' },
            { value: 'euro_black_capstone', label: 'European, Black American History & Capstone' },
          ]
        : this.activeRegionId === 'mind_society_media'
        ? [
            { value: 'all', label: 'All Topics (Mind, Society, Philosophy & Media)' },
            { value: 'cognition_psych', label: 'Psychology, Cognition & Perception' },
            { value: 'sociology_civic', label: 'Sociology, Networks & Third Places' },
            { value: 'philosophy_ethics', label: 'Philosophy, Ethics, Logic & Wisdom' },
            { value: 'linguistics_scripts', label: 'Linguistics, Syntax & World Scripts' },
            { value: 'media_capstone', label: 'Media Literacy, Sleep & Capstone' },
          ]
        : this.activeRegionId === 'anatomy_astronomy_earth'
        ? [
            { value: 'all', label: 'All Topics (Anatomy, Astronomy, Earth & Science)' },
            { value: 'anatomy_physiology', label: 'Anatomy, Neural & Physiology' },
            { value: 'astronomy_cosmos', label: 'Astronomy & Celestial Dome' },
            { value: 'geology_earth', label: 'Deep Earth & Geology Canyon' },
            { value: 'zoology_behavior', label: 'Zoology & Animal Behavior' },
            { value: 'sci_thinking_capstone', label: 'Scientific Thinking & 1,000th Capstone' },
          ]
        : this.activeRegionId === 'cs_ai_engineering'
        ? [
            { value: 'all', label: 'All Topics (CS, AI & Engineering)' },
            { value: 'cs_hardware_net', label: 'Hardware, OS & Internet' },
            { value: 'ai_ux_design', label: 'AI, Machine Learning & UX' },
            { value: 'mech_thermo_civil', label: 'Mechanical, Thermal & Civil' },
            { value: 'robotics_aero_green', label: 'Bio-Med, Aero, Robotics & Green' },
            { value: 'maker_systems_cap', label: 'Maker Fab, Drones, Git & Capstone' },
          ]
        : this.activeRegionId === 'futurism_science'
        ? [
            { value: 'all', label: 'All Topics (Climate, Fusion, AI, Cities)' },
            { value: 'climate_nuclear', label: 'Climate Action, Nuclear & Fusion' },
            { value: 'ai_quantum_food', label: 'AI, Quantum & Green Megaprojects' },
            { value: 'biotech_resilience', label: 'Biotech, Biosecurity & Resilience' },
            { value: 'future_cities_grid', label: 'Future Cities & Clean Energy Grid' },
            { value: 'materials_governance', label: 'Frontier Materials & 1,000-Year Summit' },
          ]
        : this.activeRegionId === 'black_holes_space'
        ? [
            { value: 'all', label: 'All Topics (Black Holes, Dyson, Space)' },
            { value: 'black_holes_stars', label: 'Black Holes, Stars & Cosmic Fate' },
            { value: 'megastructures_colonies', label: 'Megastructures & Space Colonies' },
            { value: 'alien_quantum', label: 'Alien Worlds & Quantum Spacetime' },
            { value: 'cosmic_origins_moons', label: 'Cosmic Origins, Galaxies & Moons' },
            { value: 'defense_kardashev', label: 'Planetary Defense & Kardashev Summit' },
          ]
        : this.activeRegionId === 'origin_ecology'
        ? [
            { value: 'all', label: 'All Topics (Ants, Evolution, Earth)' },
            { value: 'ants_scale', label: 'Ants & Scale of Life' },
            { value: 'evolution_deeptime', label: 'Deep Time & Evolution' },
            { value: 'ocean_ecology', label: 'Deep Ocean, Forest & Biomes' },
            { value: 'human_mind_society', label: 'Human Origins, Mind & Society' },
            { value: 'earth_biosphere', label: 'Extreme Earth & Biosphere' },
          ]
        : this.activeRegionId === 'human_immune'
        ? [
            { value: 'all', label: 'All Topics (Immune, Brain, Organs)' },
            { value: 'immune_system', label: 'Immune System & Defense' },
            { value: 'pathogens_diseases', label: 'Pathogens & Vaccines' },
            { value: 'microbiology_genetics', label: 'Microbiology & Genetics' },
            { value: 'brain_senses', label: 'Brain, Sleep & Senses' },
            { value: 'human_body_organs', label: 'Vital Organs & DNA Repair' },
          ]
        : this.activeRegionId === 'fintech_cs_stem'
        ? [
            { value: 'all', label: 'All Tracks (G6–G12 / AP / Test Prep)' },
            { value: 'fintech_lit', label: 'Financial Literacy' },
            { value: 'cs_data', label: 'Computer Science & AI' },
            { value: 'ap_stats', label: 'Probability & Statistics' },
            { value: 'precalc_calc', label: 'Precalculus & Calculus' },
            { value: 'applied_stem', label: 'Applied STEM & Green Tech' },
            { value: 'test_prep_cap', label: 'SAT/ACT/GED/ASVAB & Capstone' },
          ]
        : this.activeRegionId === 'ela_rhetoric'
          ? [
              { value: 'all', label: 'All Courses (G9–G12 / SAT / GED)' },
              { value: 'g9_g12_ela', label: 'G9–G12 ELA' },
              { value: 'ap_lang', label: 'AP Language & Rhetoric' },
              { value: 'sat_act', label: 'SAT / ACT Prep' },
              { value: 'ged_rla', label: 'GED RLA' },
            ]
          : this.activeRegionId === 'ela_syntax'
            ? [
                { value: 'all', label: 'All Grades (G5–G8)' },
                { value: 'g5', label: 'Grade 5' },
                { value: 'g6', label: 'Grade 6' },
                { value: 'g7', label: 'Grade 7' },
                { value: 'g8', label: 'Grade 8' },
              ]
            : this.activeRegionId === 'ela_storybook'
              ? [
                  { value: 'all', label: 'All Grades (Pre-K–G5)' },
                  { value: 'prek_k', label: 'Pre-K–K' },
                  { value: 'g1_g2', label: 'G1–G2' },
                  { value: 'g3_g4', label: 'G3–G4' },
                  { value: 'g5', label: 'G5' },
                ]
              : this.activeRegionId === 'civics_econ_geo'
                ? [
                    { value: 'all', label: 'All Grades & Subjects' },
                    { value: 'g4_g6_geo', label: 'Grade 4–6 Geography/Civics' },
                    { value: 'g7_g8_ss', label: 'Grade 7–8 Social Studies' },
                    { value: 'hs_civics', label: 'HS Civics & Gov' },
                    { value: 'hs_econ', label: 'HS Economics' },
                    { value: 'hs_geo', label: 'HS Geography' },
                    { value: 'ged_sat', label: 'GED / SAT Capstone' },
                  ]
                : this.activeRegionId === 'us_history'
                  ? [
                      { value: 'all', label: 'All Grades' },
                      { value: 'g5_ss', label: 'Grade 5 Social Studies' },
                      { value: 'g8_ss', label: 'Grade 8 Social Studies' },
                      { value: 'hs_ush', label: 'HS U.S. History' },
                      { value: 'hs_wh', label: 'HS World History' },
                    ]
                  : this.activeRegionId === 'history'
                    ? [
                        { value: 'all', label: 'All Grades' },
                        { value: 'g6_ss', label: 'Grade 6 Social Studies' },
                        { value: 'g7_ss', label: 'Grade 7 Social Studies' },
                        { value: 'hs_wh', label: 'HS World History' },
                      ]
                    : this.activeRegionId === 'math_highschool'
                      ? [
                          { value: 'all', label: 'All Courses' },
                          { value: 'alg1', label: 'Algebra 1' },
                          { value: 'geometry', label: 'Geometry' },
                          { value: 'alg2', label: 'Algebra 2' },
                          { value: 'precalc', label: 'Precalculus' },
                          { value: 'calculus', label: 'Calculus' },
                          { value: 'ged_sat', label: 'GED / SAT' },
                        ]
                      : this.activeRegionId === 'math_prealgebra'
                        ? [
                            { value: 'all', label: 'All Grades' },
                            { value: 'g6', label: 'Grade 6' },
                            { value: 'g7', label: 'Grade 7' },
                            { value: 'g8', label: 'Grade 8' },
                          ]
                        : this.activeRegionId === 'math_elementary'
                          ? [
                              { value: 'all', label: 'All Grades' },
                              { value: 'prek_k', label: 'Pre-K / K' },
                              { value: 'g1_g2', label: 'G1–G2' },
                              { value: 'g3', label: 'G3' },
                              { value: 'g4', label: 'G4' },
                              { value: 'g5', label: 'G5' },
                            ]
                          : [
                              { value: 'all', label: 'All Grades' },
                              { value: 'elementary', label: 'Elementary' },
                              { value: 'middle', label: 'Middle School' },
                              { value: 'high', label: 'High School' },
                            ];

    this.gradeFilterSelect.innerHTML = options
      .map((opt) => `<option value="${opt.value}">${opt.label}</option>`)
      .join('');
    this.activeGradeFilter = 'all';
    this.gradeFilterSelect.value = 'all';
  }

  private syncRegionBranding(): void {
    const reg = this.activeRegion;
    document.title = `${reg.name} — ${reg.code}`;
    this.titleRegionPill.textContent = `${reg.code} • ${reg.subjectLabel} • 8 Districts • 50 Playable Spaces`;
    this.titleHeading.textContent = reg.name;
    this.tutorialHeading.textContent = `Welcome to ${reg.name}!`;
    this.searchInput.placeholder =
      reg.id === 'industrial_grand_strategy'
        ? 'Find Nightingale, Telegraph, Trench Rail, Dowding, Bletchley, Liberty Ship, D-Day, Berlin Airlift, Saturn V, GPS, 1500...'
        : reg.id === 'early_modern_empires'
        ? 'Find Danube, Rhodes, Star-Fort, Manila Galleon, Admiral Yi, Vauban, Grand Canal, Trafalgar, Minard, Chappe, Suez...'
        : reg.id === 'global_medieval_empires'
        ? 'Find Yam Relay, Baghdad, Angkor, Agincourt, Samarkand, Zheng He, Timbuktu, Inca, Magna Carta...'
        : reg.id === 'bronze_age_medieval'
        ? 'Find Kadesh, Marathon, Hannibal, Alesia, Silk Road, Byzantium, Vikings, Hanseatic...'
        : reg.id === 'deep_cosmos_toe'
        ? 'Find Betelgeuse, M87*, Laniakea, Double-Slit, IceCube, GW170817, Messier...'
        : reg.id === 'exoplanets_alien_worlds'
        ? 'Find TRAPPIST-1, Proxima b, WASP-76b, K2-18b, J1407b, SETI, JWST, Pillars...'
        : reg.id === 'outer_solar_system'
        ? 'Find Jupiter, Europa, Saturn, Titan, Enceladus, Uranus, Voyager, Pluto...'
        : reg.id === 'inner_solar_system'
        ? 'Find Parker, Mercury, Venus, Apollo, Ingenuity, Bennu, DSN, JWST...'
        : reg.id === 'econ_science_history'
        ? 'Find supply, GDP, Newton, Photo 51, Silk Road, Gutenberg, Harlem...'
        : reg.id === 'mind_society_media'
        ? 'Find Pavlov, Gestalt, Rawls, IPA, deepfake...'
        : reg.id === 'anatomy_astronomy_earth'
        ? 'Find axon, eclipse, strata, sonar, lunar...'
        : reg.id === 'cs_ai_engineering'
        ? 'Find CPU, AI, wind tunnel, PCB, Git...'
        : reg.id === 'futurism_science'
        ? 'Find climate, fusion, quantum, cities...'
        : reg.id === 'black_holes_space'
        ? 'Find black holes, Dyson, LIGO, Mars...'
        : reg.id === 'origin_ecology'
        ? 'Find ants, dinos, ocean, aurora...'
        : reg.id === 'human_immune'
        ? 'Find immune, virus, brain, organs...'
        : reg.id === 'fintech_cs_stem'
        ? 'Find fintech, code, stats, STEM...'
        : reg.id === 'ela_rhetoric'
          ? 'Find rhetoric, SAT/ACT, lit...'
          : reg.id === 'ela_syntax'
            ? 'Find syntax, rhetoric, literary...'
            : reg.id === 'ela_storybook'
              ? 'Find phonics, grammar, vocab...'
              : reg.id === 'civics_econ_geo'
                ? 'Find civics, econ, geo...'
                : reg.id === 'us_history'
                  ? 'Find US/global history...'
                  : reg.id === 'history'
                    ? 'Find history space...'
                    : reg.id === 'math_highschool'
                      ? 'Find calculus/algebra space...'
                      : reg.id === 'math_prealgebra'
                        ? 'Find pre-algebra space...'
                        : reg.id === 'math_elementary'
                          ? 'Find math space...'
                          : reg.id === 'biology'
                            ? 'Find biology space...'
                            : reg.id === 'earth_space'
                              ? 'Find earth/space...'
                              : reg.id === 'physics'
                                ? 'Find physics space...'
                                : 'Find chemistry space...';
    this.renderGradeFilterOptions();
    this.updateTrayToggleLabel();
    this.updateRegionTriggers();
    if (this.atlasOpen) {
      this.renderAtlasDirectory();
    }
  }

  public setActiveRegion(regionId: RegionId, activeDistrictId: DistrictId): void {
    this.activeRegionId = regionId;
    this.activeDistrictId = activeDistrictId;
    this.hideSpaceCard();
    this.searchResults.classList.add('hidden');
    this.searchInput.value = '';
    this.syncRegionBranding();
    this.renderDistrictPills();
    this.renderProgressCounter();
    this.renderCharacterTray();
  }

  public showTutorialIfNeeded(_seen: boolean): void {
    // 3-bubble visual guide is shown on the Title Screen and re-openable via "?"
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
    const reg = this.activeRegion;
    const dist = getDistrictById(reg.id, space.districtId);
    const numStr = formatSpaceNumber(reg.id, space.id);
    const visited = this.activeVisitedSet.has(space.id);

    const badgeEl = document.getElementById('card-space-badge')!;
    badgeEl.textContent = `${dist.icon} District ${dist.id} • ${space.gradeLabel}`;
    badgeEl.style.background = dist.accentColor;

    document.getElementById('card-space-title')!.textContent = `${numStr}. ${space.title}`;
    document.getElementById('card-space-skill')!.textContent = space.skillBadge;
    document.getElementById('card-player-desc')!.textContent = space.playerDescription;
    document.getElementById('card-concept-desc')!.textContent = space.concept;

    const missionLabel = document.getElementById('card-mission-label');
    if (missionLabel) {
      missionLabel.textContent =
        reg.id === 'industrial_grand_strategy' ||
        reg.id === 'early_modern_empires' ||
        reg.id === 'global_medieval_empires' ||
        reg.id === 'bronze_age_medieval' ||
        reg.id === 'deep_cosmos_toe' ||
        reg.id === 'exoplanets_alien_worlds' ||
        reg.id === 'outer_solar_system' ||
        reg.id === 'inner_solar_system' ||
        reg.id === 'econ_science_history' ||
        reg.id === 'mind_society_media' ||
        reg.id === 'anatomy_astronomy_earth' ||
        reg.id === 'cs_ai_engineering' ||
        reg.id === 'futurism_science' ||
        reg.id === 'black_holes_space' ||
        reg.id === 'origin_ecology' ||
        reg.id === 'human_immune'
          ? 'Concept & Learning Skill:'
          : reg.id === 'fintech_cs_stem'
          ? 'Concept & STEM / Financial Skill:'
          : reg.id === 'ela_rhetoric'
            ? 'Concept & ELA / Exam Skill:'
            : reg.id === 'ela_syntax'
              ? 'ELA Concept & Skill:'
              : reg.id === 'ela_storybook'
                ? 'ELA Concept & Reading Skill:'
                : reg.id === 'civics_econ_geo'
                  ? 'Civic, Econ & Geo Concept:'
                  : reg.id === 'us_history' || reg.id === 'history'
                    ? 'Historical Concept & Skill:'
                    : reg.id === 'math_highschool' || reg.id === 'math_prealgebra' || reg.id === 'math_elementary'
                      ? 'Math Mission & Concept:'
                      : reg.id === 'biology'
                        ? 'Biology & Life Mission:'
                        : reg.id === 'earth_space'
                          ? 'Earth & Space Mission:'
                          : reg.id === 'physics'
                            ? 'Physics Mission & Concept:'
                            : 'Science Mission & Concept:';
    }

    const playBtn = document.getElementById('btn-card-play') as HTMLButtonElement | null;
    if (playBtn) {
      const isPending = Boolean(space.pending || !space.url);
      playBtn.disabled = isPending;
      playBtn.classList.toggle('btn-pending', isPending);
      playBtn.textContent = isPending ? '⏳ Coming Soon — Pending Upload' : '▶ Play Game!';
    }

    const stampEl = document.getElementById('card-visited-stamp')!;
    stampEl.textContent = reg.stickerStampText;
    stampEl.style.background =
      reg.id === 'industrial_grand_strategy'
        ? '#0284C7'
        : reg.id === 'early_modern_empires'
        ? '#BE123C'
        : reg.id === 'global_medieval_empires'
        ? '#0F766E'
        : reg.id === 'bronze_age_medieval'
        ? '#B45309'
        : reg.id === 'deep_cosmos_toe'
        ? '#F97316'
        : reg.id === 'exoplanets_alien_worlds'
        ? '#6366F1'
        : reg.id === 'outer_solar_system'
        ? '#0EA5E9'
        : reg.id === 'inner_solar_system'
        ? '#F59E0B'
        : reg.id === 'econ_science_history'
        ? '#E85D4A'
        : reg.id === 'mind_society_media'
        ? '#14B8A6'
        : reg.id === 'anatomy_astronomy_earth'
        ? '#F43F5E'
        : reg.id === 'cs_ai_engineering'
        ? '#0D9488'
        : reg.id === 'futurism_science'
        ? '#8B5CF6'
        : reg.id === 'black_holes_space'
        ? '#F59E0B'
        : reg.id === 'origin_ecology'
        ? '#10B981'
        : reg.id === 'human_immune'
        ? '#14B8A6'
        : reg.id === 'fintech_cs_stem'
        ? '#10B981'
        : reg.id === 'ela_rhetoric'
          ? '#0EA5E9'
          : reg.id === 'ela_syntax'
            ? '#7C3AED'
            : reg.id === 'ela_storybook'
              ? '#F43F5E'
              : reg.id === 'civics_econ_geo'
                ? '#0D9488'
                : reg.id === 'us_history'
                  ? '#2563EB'
                  : reg.id === 'history'
                    ? '#B45309'
                    : reg.id === 'math_highschool'
                      ? '#EC4899'
                      : reg.id === 'math_prealgebra'
                        ? '#4F46E5'
                        : reg.id === 'math_elementary'
                          ? '#F59E0B'
                          : reg.id === 'biology'
                            ? '#16A34A'
                            : reg.id === 'earth_space'
                              ? '#0EA5E9'
                              : reg.id === 'physics'
                                ? '#D97706'
                                : '#10B981';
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
    if (space.pending || !space.url) return;
    const reg = this.activeRegion;
    this.activeIframeSpace = space;
    this.activeIframeRegionId = reg.id;
    this.hideSpaceCard();
    this.hideExitConfirm();

    const numStr = formatSpaceNumber(reg.id, space.id);
    const backTargetName =
      reg.id === 'industrial_grand_strategy'
        ? 'Industrial Era Grand Strategy World'
        : reg.id === 'early_modern_empires'
        ? 'Early Modern Empires & Sail World'
        : reg.id === 'global_medieval_empires'
        ? 'Global Medieval Empires World'
        : reg.id === 'bronze_age_medieval'
        ? 'Bronze Age & Medieval Logistics World'
        : reg.id === 'deep_cosmos_toe'
        ? 'Deep Cosmos & Theory of Everything World'
        : reg.id === 'exoplanets_alien_worlds'
        ? 'Exoplanets & Alien Worlds'
        : reg.id === 'outer_solar_system'
        ? 'Outer Solar System & Kuiper Frontier World'
        : reg.id === 'inner_solar_system'
        ? 'Inner Solar System & Robotic Missions World'
        : reg.id === 'econ_science_history'
        ? 'Economics, Science History & World History World'
        : reg.id === 'mind_society_media'
        ? 'Mind, Society, Philosophy & Media World'
        : reg.id === 'anatomy_astronomy_earth'
        ? 'Anatomy, Astronomy, Earth & Science World'
        : reg.id === 'cs_ai_engineering'
        ? 'CS, AI & Engineering World'
        : reg.id === 'futurism_science'
        ? 'Futurism & Science World'
        : reg.id === 'black_holes_space'
        ? 'Black Holes & Space World'
        : reg.id === 'origin_ecology'
        ? 'Evolution & Ecology World'
        : reg.id === 'human_immune'
        ? 'Human & Immune World'
        : reg.id === 'fintech_cs_stem'
        ? 'Fintech, Code & STEM World'
        : reg.id === 'ela_rhetoric'
          ? 'High School Rhetoric & SAT World'
          : reg.id === 'ela_syntax'
            ? 'Syntax & Argument World'
            : reg.id === 'ela_storybook'
              ? 'Storybook Phonics & Reading World'
              : reg.id === 'civics_econ_geo'
                ? 'Civics, Economics & Geography World'
                : reg.id === 'us_history'
                  ? 'U.S. History & Global Revolutions World'
                  : reg.id === 'history'
                    ? 'Ancient & World History World'
                    : reg.id === 'math_highschool'
                      ? 'High School Math World'
                      : reg.id === 'math_prealgebra'
                        ? 'Pre-Algebra World'
                        : reg.id === 'math_elementary'
                          ? 'Math World'
                          : reg.name;
    this.iframeTitleEl.textContent = `${numStr}. ${space.title}`;
    this.iframeEl.title = `Playable ${reg.shortName} Simulation`;
    this.iframeBackBtn.textContent = `← Back to ${backTargetName}`;
    this.exitConfirmMsg.textContent = `Leave this game and return to ${backTargetName}?`;
    this.iframeNewTabLink.href = space.url;
    this.iframeEl.src = space.url;
    this.iframeOverlay.classList.remove('hidden');

    // Push lightweight browser history state so native Back returns safely to the active World
    try {
      window.history.pushState({ worldRegion: reg.id, worldSpace: space.id }, '', '');
      this.pushedHistoryState = true;
    } catch {
      this.pushedHistoryState = false;
    }

    this.eventsBus.emit('iframe-opened', space.id);
  }

  public closeGameIframe(awardSticker: boolean): void {
    const finishedSpace = this.activeIframeSpace;
    const finishedRegionId = this.activeIframeRegionId;
    this.activeIframeSpace = null;
    this.hideExitConfirm();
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
      const targetSet = this.visitedByRegion[finishedRegionId];
      const wasNew = !targetSet.has(finishedSpace.id);
      targetSet.add(finishedSpace.id);
      this.renderProgressCounter();
      this.audio.playStickerChime(wasNew);
      this.eventsBus.emit('space-visited', { regionId: finishedRegionId, spaceId: finishedSpace.id });
      this.checkDistrictCompletionReward(finishedRegionId, finishedSpace.districtId);
    }

    this.eventsBus.emit('iframe-closed');
  }

  private checkDistrictCompletionReward(regionId: RegionId, districtId: DistrictId): void {
    const dist = getDistrictById(regionId, districtId);
    const spacesInDist = getSpacesInDistrict(regionId, districtId);
    const targetSet = this.visitedByRegion[regionId];
    const allVisited = spacesInDist.every((s) => targetSet.has(s.id));
    if (allVisited && !this.unlockedHats.has(dist.rewardHatId)) {
      this.unlockedHats.add(dist.rewardHatId);
      this.audio.playStickerChime(true);
      this.renderCharacterTray();
      this.eventsBus.emit('hat-unlocked', { regionId, hatId: dist.rewardHatId });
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
    this.activeRegion.districts.forEach((d) => {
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
    const count = this.activeVisitedSet.size;
    const total = this.getTotalVisitedCount();
    const maxAll = REGION_LIST.length * 50;
    this.progressBtn.innerHTML = `🏅 <strong>${count} / 50</strong> Spaces Explored`;
    this.progressBtn.title = `Open ${this.activeRegion.name} Passport • Total across all regions: ${total} / ${maxAll}`;
    this.masterPassportCountEl.textContent = `${total.toLocaleString()}/${maxAll.toLocaleString()}`;
    this.masterPassportBtn.title = `Open Unified Master Passport (${total.toLocaleString()} / ${maxAll.toLocaleString()} spaces across ${REGION_LIST.length} worlds)`;
    this.updateRegionTriggers();
    this.masterPassport.refreshIfOpen();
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
    const reg = this.activeRegion;
    const matches = reg.spaces
      .filter((s) => {
        const gradeOk = this.activeGradeFilter === 'all' || s.gradeTiers.includes(this.activeGradeFilter);
        if (!gradeOk) return false;
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.skillBadge.toLowerCase().includes(q) ||
          formatSpaceNumber(reg.id, s.id).includes(q) ||
          String(s.id).includes(q)
        );
      })
      .slice(0, 12);

    this.searchResults.innerHTML = '';
    if (matches.length === 0) {
      this.searchResults.innerHTML = `<div class="search-empty">No ${reg.shortName.toLowerCase()} spaces match your filter.</div>`;
    } else {
      matches.forEach((s) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'search-item';
        const visited = this.activeVisitedSet.has(s.id) ? ` ${reg.stickerStampIcon}` : '';
        item.innerHTML = `<span class="s-num">${formatSpaceNumber(reg.id, s.id)}</span><span class="s-title">${s.title}${visited}</span><span class="s-grade">${s.gradeLabel}</span>`;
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
      ...this.activeRegion.rareHats.map((h) => {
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
    const reg = this.activeRegion;
    const totalAll = this.getTotalVisitedCount();
    const maxAll = REGION_LIST.length * 50;
    const passportLabel =
      reg.id === 'industrial_grand_strategy'
        ? 'Grand Strategy & Systems Passport'
        : reg.id === 'early_modern_empires'
        ? 'Early Modern Navigator Passport'
        : reg.id === 'global_medieval_empires'
        ? 'Global Medieval Envoy Passport'
        : reg.id === 'bronze_age_medieval'
        ? 'Ancient & Medieval Cartographer Passport'
        : reg.id === 'deep_cosmos_toe'
        ? 'Deep-Cosmos & Theory of Everything Passport'
        : reg.id === 'exoplanets_alien_worlds'
        ? 'Exoplanet Hunter Discovery Passport'
        : reg.id === 'outer_solar_system'
        ? 'Outer Solar System Grand Tour Passport'
        : reg.id === 'inner_solar_system'
        ? 'Inner Solar System Mission Passport'
        : reg.id === 'econ_science_history'
        ? 'Economics, Science History & World History Passport'
        : reg.id === 'mind_society_media'
        ? 'Mind, Society, Philosophy & Media Passport'
        : reg.id === 'anatomy_astronomy_earth'
        ? 'Anatomy, Astronomy, Earth & Science Passport'
        : reg.id === 'cs_ai_engineering'
        ? 'Maker-Engineer Passport'
        : reg.id === 'futurism_science'
        ? 'Future-Steward Passport'
        : reg.id === 'black_holes_space'
        ? 'Cosmic Megastructures Passport'
        : reg.id === 'origin_ecology'
        ? 'Living-Earth Field Passport'
        : reg.id === 'human_immune'
        ? 'Human & Immune Bio-Explorer Passport'
        : reg.id === 'fintech_cs_stem'
        ? 'Innovation & Mastery Passport'
        : reg.id === 'ela_rhetoric'
          ? 'Rhetoric & Press Passport'
          : reg.id === 'ela_syntax'
            ? "Chief Editor's Passport"
            : reg.id === 'ela_storybook'
              ? 'Storybook Explorer Passport'
              : reg.id === 'civics_econ_geo'
                ? 'Global Steward Passport'
                : `${reg.name} Passport`;
    this.passportTitle.textContent = `${reg.icon} ${passportLabel} (${this.activeVisitedSet.size}/50 • Total: ${totalAll}/${maxAll})`;

    const html = reg.districts
      .map((d) => {
        const spaces = getSpacesInDistrict(reg.id, d.id);
        const count = spaces.filter((s) => this.activeVisitedSet.has(s.id)).length;
        const completed = count === spaces.length;
        const stickers = spaces
          .map((s) => {
            const isVisited = this.activeVisitedSet.has(s.id);
            const num = formatSpaceNumber(reg.id, s.id);
            return `<button type="button" class="sticker-slot${isVisited ? ' stamped' : ''}" data-jump-space="${s.id}" title="${num}. ${s.title}">
            <span class="sticker-emoji">${isVisited ? s.stickerEmoji : '•'}</span>
            <span class="sticker-num">${num}</span>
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
      })
      .join('');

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
