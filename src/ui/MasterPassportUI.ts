import EventEmitter from 'eventemitter3';
import { COAT_SWATCHES } from '../data/chemistryData';
import {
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
  MasterPassportTab,
  RareHatDef,
  RegionCategoryId,
  RegionDef,
  RegionId,
} from '../types';
import type { AudioSystem } from '../systems/audio';

export interface MasterPassportHost {
  getActiveRegionId(): RegionId;
  getVisitedByRegion(): Record<RegionId, Set<number>>;
  getUnlockedHats(): Set<string>;
  getAvatarConfig(): AvatarConfig;
  onEquipHat(hatId: string | null): void;
  onUpdateCoatColor(color: string): void;
  onSwitchRegion(regionId: RegionId, opts?: { districtId?: DistrictId; spaceId?: number }): void;
}

interface GlobalMilestoneDef {
  id: string;
  icon: string;
  title: string;
  requirement: string;
  accent: string;
  evaluate: (stats: GlobalProgressStats) => { current: number; target: number; unlocked: boolean };
}

interface GlobalProgressStats {
  totalVisited: number;
  totalSpaces: number;
  completedRegions: number;
  totalRegions: number;
  completedDistricts: number;
  totalDistricts: number;
  unlockedOutfits: number;
  totalOutfits: number;
}

interface OutfitCatalogEntry {
  hat: RareHatDef;
  region: RegionDef;
  districtName: string;
  districtIcon: string;
  districtVisited: number;
  districtTotal: number;
  unlocked: boolean;
}

const GLOBAL_MILESTONES: GlobalMilestoneDef[] = [
  {
    id: 'ms_first_stamp',
    icon: '🌟',
    title: 'First Stamp',
    requirement: 'Explore 1 space',
    accent: '#F59E0B',
    evaluate: (s) => ({ current: Math.min(s.totalVisited, 1), target: 1, unlocked: s.totalVisited >= 1 }),
  },
  {
    id: 'ms_curious_cadet',
    icon: '🧪',
    title: 'Curious Cadet',
    requirement: 'Explore 10 spaces',
    accent: '#10B981',
    evaluate: (s) => ({ current: Math.min(s.totalVisited, 10), target: 10, unlocked: s.totalVisited >= 10 }),
  },
  {
    id: 'ms_district_champ',
    icon: '🎖️',
    title: 'District Trailblazer',
    requirement: 'Complete 1 district',
    accent: '#6366F1',
    evaluate: (s) => ({
      current: Math.min(s.completedDistricts, 1),
      target: 1,
      unlocked: s.completedDistricts >= 1,
    }),
  },
  {
    id: 'ms_world_master',
    icon: '🏆',
    title: 'World Master',
    requirement: 'Complete 1 region (50/50)',
    accent: '#EC4899',
    evaluate: (s) => ({
      current: Math.min(s.completedRegions, 1),
      target: 1,
      unlocked: s.completedRegions >= 1,
    }),
  },
  {
    id: 'ms_century_scholar',
    icon: '🔭',
    title: 'Century Scholar',
    requirement: 'Explore 100 spaces',
    accent: '#0EA5E9',
    evaluate: (s) => ({ current: Math.min(s.totalVisited, 100), target: 100, unlocked: s.totalVisited >= 100 }),
  },
  {
    id: 'ms_five_worlds',
    icon: '🧭',
    title: 'Five-World Voyager',
    requirement: 'Complete 5 regions',
    accent: '#F97316',
    evaluate: (s) => ({
      current: Math.min(s.completedRegions, 5),
      target: 5,
      unlocked: s.completedRegions >= 5,
    }),
  },
  {
    id: 'ms_grand_polymath',
    icon: '🌌',
    title: 'Grand Polymath',
    requirement: 'Explore 750 spaces',
    accent: '#8B5CF6',
    evaluate: (s) => ({ current: Math.min(s.totalVisited, 750), target: 750, unlocked: s.totalVisited >= 750 }),
  },
  {
    id: 'ms_atlas_legend',
    icon: '👑',
    title: '30-World Legend',
    requirement: 'Complete all 30 worlds (1,500)',
    accent: '#EAB308',
    evaluate: (s) => ({
      current: Math.min(s.totalVisited, s.totalSpaces),
      target: s.totalSpaces,
      unlocked: s.totalVisited >= s.totalSpaces,
    }),
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class MasterPassportUI {
  private eventsBus: EventEmitter;
  private audio: AudioSystem;
  private host: MasterPassportHost;

  private modal: HTMLElement;
  private subtitleEl: HTMLElement;
  private summaryStrip: HTMLElement;
  private navTabsEl: HTMLElement;
  private bodyEl: HTMLElement;

  private isOpen = false;
  private activeTab: MasterPassportTab = 'regions';

  // Regions tab filters
  private regionSearch = '';
  private regionCategory: RegionCategoryId | 'all' = 'all';
  private regionStatus: 'all' | 'in_progress' | 'completed' | 'unexplored' = 'all';

  // Sticker book tab state
  private inspectedRegionId: RegionId = 'chemistry';
  private stickerFilter: 'all' | 'earned' | 'locked' = 'all';

  // Outfits tab filters
  private outfitSearch = '';
  private outfitCategory: RegionCategoryId | 'all' = 'all';
  private outfitStatus: 'all' | 'unlocked' | 'locked' = 'all';

  constructor(eventsBus: EventEmitter, audio: AudioSystem, host: MasterPassportHost) {
    this.eventsBus = eventsBus;
    this.audio = audio;
    this.host = host;
    this.inspectedRegionId = host.getActiveRegionId();

    this.modal = document.getElementById('master-passport-modal')!;
    this.subtitleEl = document.getElementById('mp-header-subtitle')!;
    this.summaryStrip = document.getElementById('mp-summary-strip')!;
    this.navTabsEl = document.getElementById('mp-nav-tabs')!;
    this.bodyEl = document.getElementById('mp-body')!;

    this.bindStaticEvents();
  }

  private bindStaticEvents(): void {
    document.getElementById('btn-close-master-passport')?.addEventListener('click', () => {
      this.audio.playBeakerClink(0.9);
      this.close();
    });

    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.audio.playBeakerClink(0.9);
        this.close();
      }
    });
  }

  public isModalOpen(): boolean {
    return this.isOpen;
  }

  public open(tab?: MasterPassportTab): void {
    if (tab) {
      this.activeTab = tab;
    }
    this.inspectedRegionId = this.host.getActiveRegionId();
    this.isOpen = true;
    this.render();
    this.modal.classList.remove('hidden');
    this.eventsBus.emit('master-passport-toggled', true);
  }

  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.modal.classList.add('hidden');
    this.eventsBus.emit('master-passport-toggled', false);
  }

  public refreshIfOpen(): void {
    if (this.isOpen) {
      this.render();
    }
  }

  private isDistrictComplete(region: RegionDef, districtId: DistrictId): boolean {
    const visited = this.host.getVisitedByRegion()[region.id];
    const spaces = getSpacesInDistrict(region.id, districtId);
    return spaces.length > 0 && spaces.every((s) => visited.has(s.id));
  }

  private isHatUnlocked(region: RegionDef, hat: RareHatDef): boolean {
    return this.host.getUnlockedHats().has(hat.id) || this.isDistrictComplete(region, hat.districtId);
  }

  private computeGlobalStats(): GlobalProgressStats {
    const visitedByRegion = this.host.getVisitedByRegion();
    let totalVisited = 0;
    let totalSpaces = 0;
    let completedRegions = 0;
    let completedDistricts = 0;
    let totalDistricts = 0;
    let unlockedOutfits = 0;
    let totalOutfits = 0;

    for (const reg of REGION_LIST) {
      const visitedSet = visitedByRegion[reg.id];
      const regVisited = visitedSet.size;
      const regTotal = reg.spaces.length;
      totalVisited += regVisited;
      totalSpaces += regTotal;
      if (regTotal > 0 && regVisited >= regTotal) {
        completedRegions += 1;
      }

      for (const dist of reg.districts) {
        totalDistricts += 1;
        if (this.isDistrictComplete(reg, dist.id)) {
          completedDistricts += 1;
        }
      }

      for (const hat of reg.rareHats) {
        totalOutfits += 1;
        if (this.isHatUnlocked(reg, hat)) {
          unlockedOutfits += 1;
        }
      }
    }

    return {
      totalVisited,
      totalSpaces,
      completedRegions,
      totalRegions: REGION_LIST.length,
      completedDistricts,
      totalDistricts,
      unlockedOutfits,
      totalOutfits,
    };
  }

  private findEquippedHatInfo(hatId: string | null): { hat: RareHatDef; region: RegionDef } | null {
    if (!hatId) return null;
    for (const reg of REGION_LIST) {
      const found = reg.rareHats.find((h) => h.id === hatId);
      if (found) return { hat: found, region: reg };
    }
    return null;
  }

  private render(): void {
    const stats = this.computeGlobalStats();
    const overallPct = stats.totalSpaces > 0 ? Math.round((stats.totalVisited / stats.totalSpaces) * 100) : 0;

    this.subtitleEl.textContent = `${stats.totalRegions} Exploration Worlds • ${stats.totalVisited.toLocaleString()} / ${stats.totalSpaces.toLocaleString()} Spaces (${overallPct}%) • ${stats.unlockedOutfits} Outfits Unlocked`;

    this.renderSummaryStrip(stats, overallPct);
    this.renderNavTabs(stats);
    this.renderActiveTab(stats);
  }

  private renderSummaryStrip(stats: GlobalProgressStats, overallPct: number): void {
    const regionPct = stats.totalRegions > 0 ? Math.round((stats.completedRegions / stats.totalRegions) * 100) : 0;
    const distPct = stats.totalDistricts > 0 ? Math.round((stats.completedDistricts / stats.totalDistricts) * 100) : 0;
    const outfitPct = stats.totalOutfits > 0 ? Math.round((stats.unlockedOutfits / stats.totalOutfits) * 100) : 0;

    this.summaryStrip.innerHTML = `
      <div class="mp-stat-card" style="--stat-accent:#FF7A59">
        <div class="mp-stat-top">
          <span class="mp-stat-icon">🌟</span>
          <span class="mp-stat-label">Spaces Explored</span>
        </div>
        <div class="mp-stat-value">${stats.totalVisited.toLocaleString()} <span class="mp-stat-max">/ ${stats.totalSpaces.toLocaleString()}</span></div>
        <div class="mp-stat-bar"><div class="mp-stat-fill" style="width:${overallPct}%"></div></div>
      </div>
      <div class="mp-stat-card" style="--stat-accent:#10B981">
        <div class="mp-stat-top">
          <span class="mp-stat-icon">🏆</span>
          <span class="mp-stat-label">Regions Mastered</span>
        </div>
        <div class="mp-stat-value">${stats.completedRegions} <span class="mp-stat-max">/ ${stats.totalRegions}</span></div>
        <div class="mp-stat-bar"><div class="mp-stat-fill" style="width:${regionPct}%"></div></div>
      </div>
      <div class="mp-stat-card" style="--stat-accent:#6366F1">
        <div class="mp-stat-top">
          <span class="mp-stat-icon">🏅</span>
          <span class="mp-stat-label">District Badges</span>
        </div>
        <div class="mp-stat-value">${stats.completedDistricts} <span class="mp-stat-max">/ ${stats.totalDistricts}</span></div>
        <div class="mp-stat-bar"><div class="mp-stat-fill" style="width:${distPct}%"></div></div>
      </div>
      <div class="mp-stat-card" style="--stat-accent:#F59E0B">
        <div class="mp-stat-top">
          <span class="mp-stat-icon">🥼</span>
          <span class="mp-stat-label">Explorer Outfits</span>
        </div>
        <div class="mp-stat-value">${stats.unlockedOutfits} <span class="mp-stat-max">/ ${stats.totalOutfits}</span></div>
        <div class="mp-stat-bar"><div class="mp-stat-fill" style="width:${outfitPct}%"></div></div>
      </div>
    `;
  }

  private renderNavTabs(stats: GlobalProgressStats): void {
    const tabs: Array<{ id: MasterPassportTab; icon: string; label: string; badge: string }> = [
      { id: 'regions', icon: '🗺️', label: 'Regional Breakdown', badge: `${stats.completedRegions}/${stats.totalRegions}` },
      { id: 'stickers', icon: '🏅', label: 'Sticker Book', badge: `${stats.totalVisited.toLocaleString()}` },
      { id: 'outfits', icon: '🥼', label: 'Outfit Unlocks', badge: `${stats.unlockedOutfits}/${stats.totalOutfits}` },
    ];

    this.navTabsEl.innerHTML = tabs
      .map(
        (t) => `
        <button type="button" role="tab" aria-selected="${this.activeTab === t.id}"
          class="mp-nav-tab${this.activeTab === t.id ? ' active' : ''}" data-mp-tab="${t.id}">
          <span>${t.icon} ${t.label}</span>
          <span class="mp-nav-badge">${t.badge}</span>
        </button>`
      )
      .join('');

    this.navTabsEl.querySelectorAll<HTMLButtonElement>('[data-mp-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.dataset.mpTab as MasterPassportTab;
        if (nextTab === this.activeTab) return;
        this.audio.playBeakerClink(1.1);
        this.activeTab = nextTab;
        this.render();
      });
    });
  }

  private renderActiveTab(stats: GlobalProgressStats): void {
    this.bodyEl.scrollTop = 0;
    if (this.activeTab === 'regions') {
      this.renderRegionsTab();
    } else if (this.activeTab === 'stickers') {
      this.renderStickersTab(stats);
    } else {
      this.renderOutfitsTab();
    }
  }

  /* ==================== TAB 1: REGIONAL BREAKDOWN ==================== */
  private renderRegionsTab(): void {
    const activeRegionId = this.host.getActiveRegionId();
    const visitedByRegion = this.host.getVisitedByRegion();
    const q = this.regionSearch.trim().toLowerCase();

    const matchesFilter = (reg: RegionDef): boolean => {
      if (this.regionCategory !== 'all' && reg.category !== this.regionCategory) return false;
      const count = visitedByRegion[reg.id].size;
      const total = reg.spaces.length;
      if (this.regionStatus === 'completed' && count < total) return false;
      if (this.regionStatus === 'in_progress' && (count === 0 || count >= total)) return false;
      if (this.regionStatus === 'unexplored' && count > 0) return false;
      if (!q) return true;
      const cat = getRegionCategory(reg.category);
      const numPad = String(reg.regionNumber).padStart(2, '0');
      const range = getRegionSpaceRange(reg);
      return (
        reg.name.toLowerCase().includes(q) ||
        reg.shortName.toLowerCase().includes(q) ||
        reg.code.toLowerCase().includes(q) ||
        `r${numPad}`.includes(q) ||
        numPad === q ||
        String(reg.regionNumber) === q ||
        reg.subjectLabel.toLowerCase().includes(q) ||
        cat.label.toLowerCase().includes(q) ||
        range.includes(q)
      );
    };

    const filtered = REGION_LIST.filter(matchesFilter);

    const catPillsHtml = [
      `<button type="button" class="mp-filter-pill${this.regionCategory === 'all' ? ' active' : ''}" data-reg-cat="all" style="--pill-accent:#2B2336">🌐 All 30</button>`,
      ...REGION_CATEGORIES.map(
        (c) =>
          `<button type="button" class="mp-filter-pill${this.regionCategory === c.id ? ' active' : ''}" data-reg-cat="${c.id}" style="--pill-accent:${c.accentColor}">${c.icon} ${c.shortLabel}</button>`
      ),
    ].join('');

    const statusOptions: Array<{ id: typeof this.regionStatus; label: string }> = [
      { id: 'all', label: 'All Status' },
      { id: 'in_progress', label: '✨ In Progress' },
      { id: 'completed', label: '🏆 Completed' },
      { id: 'unexplored', label: '🧭 Unexplored' },
    ];
    const statusHtml = statusOptions
      .map(
        (s) =>
          `<button type="button" class="mp-status-pill${this.regionStatus === s.id ? ' active' : ''}" data-reg-status="${s.id}">${s.label}</button>`
      )
      .join('');

    let listHtml = '';
    if (filtered.length === 0) {
      listHtml = `
        <div class="mp-empty">
          <p>No exploration worlds match your current filter.</p>
          <button type="button" class="mp-reset-btn" id="btn-mp-reg-reset">Show All 30 Worlds</button>
        </div>
      `;
    } else {
      const categoriesToRender =
        this.regionCategory === 'all'
          ? REGION_CATEGORIES
          : REGION_CATEGORIES.filter((c) => c.id === this.regionCategory);

      listHtml = categoriesToRender
        .map((cat) => {
          const regs = filtered.filter((r) => r.category === cat.id);
          if (regs.length === 0) return '';
          const catVisited = regs.reduce((sum, r) => sum + visitedByRegion[r.id].size, 0);
          const catTotal = regs.reduce((sum, r) => sum + r.spaces.length, 0);

          const cardsHtml = regs
            .map((reg) => {
              const visitedSet = visitedByRegion[reg.id];
              const count = visitedSet.size;
              const total = reg.spaces.length;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              const isComplete = total > 0 && count >= total;
              const isActive = reg.id === activeRegionId;
              const range = getRegionSpaceRange(reg);

              const completedDistCount = reg.districts.filter((d) => this.isDistrictComplete(reg, d.id)).length;
              const districtDotsHtml = reg.districts
                .map((d) => {
                  const dSpaces = getSpacesInDistrict(reg.id, d.id);
                  const dVisited = dSpaces.filter((s) => visitedSet.has(s.id)).length;
                  const dDone = dSpaces.length > 0 && dVisited >= dSpaces.length;
                  return `<span class="mp-dist-dot${dDone ? ' done' : dVisited > 0 ? ' partial' : ''}" style="--dot-accent:${d.accentColor}" title="District ${d.id}: ${escapeHtml(d.name)} (${dVisited}/${dSpaces.length})">${dDone ? d.icon : d.id}</span>`;
                })
                .join('');

              const badgeHtml = isComplete
                ? '<span class="mp-region-status done">🏆 Mastered</span>'
                : count > 0
                  ? '<span class="mp-region-status active">✨ Exploring</span>'
                  : '<span class="mp-region-status">🧭 New</span>';

              return `
                <article class="mp-region-card${isActive ? ' current' : ''}${isComplete ? ' mastered' : ''}" style="--region-accent:${reg.accentColor}">
                  <div class="mp-rc-top">
                    <div class="mp-rc-icon">${reg.icon}</div>
                    <div class="mp-rc-meta">
                      <div class="mp-rc-tags">
                        <span class="mp-rc-code">${reg.code}</span>
                        <span class="mp-rc-range">${range}</span>
                        ${badgeHtml}
                      </div>
                      <h3 class="mp-rc-title">${escapeHtml(reg.name)}</h3>
                    </div>
                  </div>
                  <div class="mp-rc-progress-row">
                    <div class="mp-rc-bar-track"><div class="mp-rc-bar-fill" style="width:${pct}%"></div></div>
                    <span class="mp-rc-count">${reg.stickerStampIcon} ${count}/${total}</span>
                  </div>
                  <div class="mp-rc-districts" aria-label="District badges (${completedDistCount} of 8 complete)">
                    <span class="mp-rc-dist-label">Districts (${completedDistCount}/8):</span>
                    <div class="mp-dist-dots">${districtDotsHtml}</div>
                  </div>
                  <div class="mp-rc-actions">
                    <button type="button" class="mp-rc-btn secondary" data-inspect-region="${reg.id}">🏅 Stickers</button>
                    <button type="button" class="mp-rc-btn primary${isActive ? ' is-current' : ''}" data-jump-region="${reg.id}">
                      ${isActive ? '★ Current World' : '🚀 Travel Here'}
                    </button>
                  </div>
                </article>
              `;
            })
            .join('');

          return `
            <section class="mp-section">
              <div class="mp-section-head">
                <span class="mp-section-pill" style="--cat-accent:${cat.accentColor}">${cat.icon} ${cat.label}</span>
                <span class="mp-section-stat">${regs.length} ${regs.length === 1 ? 'World' : 'Worlds'} • ${catVisited}/${catTotal} Stickers</span>
              </div>
              <div class="mp-region-grid">${cardsHtml}</div>
            </section>
          `;
        })
        .join('');
    }

    this.bodyEl.innerHTML = `
      <div class="mp-toolbar">
        <div class="mp-search-row">
          <div class="mp-search-box">
            <span>🔎</span>
            <input id="mp-region-search" type="text" value="${escapeHtml(this.regionSearch)}" placeholder="Search 30 worlds by name, number (01–30), or subject..." autocomplete="off">
            <button type="button" id="mp-region-search-clear" class="mp-clear-btn${this.regionSearch ? '' : ' hidden'}" aria-label="Clear search">✕</button>
          </div>
          <div class="mp-status-group">${statusHtml}</div>
          <span class="mp-result-count">Showing ${filtered.length} of ${REGION_LIST.length}</span>
        </div>
        <div class="mp-filter-row">${catPillsHtml}</div>
      </div>
      <div class="mp-scroll-area">${listHtml}</div>
    `;

    const searchInput = document.getElementById('mp-region-search') as HTMLInputElement | null;
    searchInput?.addEventListener('input', () => {
      this.regionSearch = searchInput.value;
      this.renderRegionsTab();
      const restored = document.getElementById('mp-region-search') as HTMLInputElement | null;
      if (restored) {
        restored.focus();
        restored.setSelectionRange(restored.value.length, restored.value.length);
      }
    });

    document.getElementById('mp-region-search-clear')?.addEventListener('click', () => {
      this.regionSearch = '';
      this.renderRegionsTab();
    });

    document.getElementById('btn-mp-reg-reset')?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.0);
      this.regionSearch = '';
      this.regionCategory = 'all';
      this.regionStatus = 'all';
      this.renderRegionsTab();
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-reg-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeakerClink(1.05);
        this.regionCategory = btn.dataset.regCat as RegionCategoryId | 'all';
        this.renderRegionsTab();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-reg-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeakerClink(1.05);
        this.regionStatus = btn.dataset.regStatus as typeof this.regionStatus;
        this.renderRegionsTab();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-inspect-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeakerClink(1.1);
        this.inspectedRegionId = btn.dataset.inspectRegion as RegionId;
        this.activeTab = 'stickers';
        this.render();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-jump-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const regId = btn.dataset.jumpRegion as RegionId;
        this.audio.playStickerChime(false);
        this.close();
        this.host.onSwitchRegion(regId);
      });
    });
  }

  /* ==================== TAB 2: STICKER BOOK COLLECTION ==================== */
  private renderStickersTab(stats: GlobalProgressStats): void {
    const visitedByRegion = this.host.getVisitedByRegion();
    const inspected = getRegion(this.inspectedRegionId);
    const inspectedVisited = visitedByRegion[inspected.id];

    // 1. Global Milestone Rewards
    const milestonesHtml = GLOBAL_MILESTONES.map((ms) => {
      const res = ms.evaluate(stats);
      const pct = res.target > 0 ? Math.min(100, Math.round((res.current / res.target) * 100)) : 0;
      return `
        <div class="mp-milestone-card${res.unlocked ? ' unlocked' : ''}" style="--ms-accent:${ms.accent}">
          <div class="mp-ms-badge">${res.unlocked ? ms.icon : '🔒'}</div>
          <div class="mp-ms-info">
            <div class="mp-ms-title">${ms.title}</div>
            <div class="mp-ms-req">${ms.requirement}</div>
            <div class="mp-ms-bar-row">
              <div class="mp-ms-track"><div class="mp-ms-fill" style="width:${pct}%"></div></div>
              <span class="mp-ms-count">${res.current}/${res.target}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // 2. 30 Region Mastery Badges Wall
    const sealsHtml = REGION_LIST.map((reg) => {
      const count = visitedByRegion[reg.id].size;
      const total = reg.spaces.length;
      const mastered = total > 0 && count >= total;
      const selected = reg.id === inspected.id;
      const shortCode = `R${String(reg.regionNumber).padStart(2, '0')}`;
      return `
        <button type="button" class="mp-seal-btn${mastered ? ' mastered' : count > 0 ? ' started' : ''}${selected ? ' selected' : ''}"
          data-seal-region="${reg.id}" style="--region-accent:${reg.accentColor}"
          title="${reg.code}: ${escapeHtml(reg.name)} (${count}/${total} stickers)">
          <span class="mp-seal-icon">${reg.icon}</span>
          <span class="mp-seal-code">${shortCode}</span>
          <span class="mp-seal-count">${mastered ? '🏆' : `${count}/${total}`}</span>
        </button>
      `;
    }).join('');

    // 3. Selected Region 50-Space Sticker Inspector
    const regionOptionsHtml = REGION_LIST.map(
      (r) =>
        `<option value="${r.id}"${r.id === inspected.id ? ' selected' : ''}>${r.icon} ${r.code}: ${escapeHtml(r.shortName)} (${visitedByRegion[r.id].size}/${r.spaces.length})</option>`
    ).join('');

    const districtsHtml = inspected.districts
      .map((d) => {
        const spaces = getSpacesInDistrict(inspected.id, d.id);
        const visitedCount = spaces.filter((s) => inspectedVisited.has(s.id)).length;
        const distComplete = spaces.length > 0 && visitedCount >= spaces.length;

        const filteredSpaces = spaces.filter((s) => {
          const isVisited = inspectedVisited.has(s.id);
          if (this.stickerFilter === 'earned') return isVisited;
          if (this.stickerFilter === 'locked') return !isVisited;
          return true;
        });

        if (filteredSpaces.length === 0) return '';

        const slotsHtml = filteredSpaces
          .map((s) => {
            const isVisited = inspectedVisited.has(s.id);
            const num = formatSpaceNumber(inspected.id, s.id);
            return `
              <button type="button" class="mp-sticker-slot${isVisited ? ' stamped' : ''}"
                data-sticker-region="${inspected.id}" data-sticker-space="${s.id}"
                title="${num}. ${escapeHtml(s.title)} (${isVisited ? 'Earned — Click to visit' : 'Locked — Click to explore'})">
                <span class="mp-slot-emoji">${isVisited ? s.stickerEmoji : '•'}</span>
                <span class="mp-slot-num">${num}</span>
              </button>
            `;
          })
          .join('');

        return `
          <div class="mp-sticker-district" style="--dist-accent:${d.accentColor}">
            <div class="mp-sd-head">
              <span class="mp-sd-title">${d.icon} D${d.id}: ${escapeHtml(d.name)}</span>
              <span class="mp-sd-count">${distComplete ? '🏆 ' : ''}${visitedCount}/${spaces.length}</span>
            </div>
            <div class="mp-sd-grid">${slotsHtml}</div>
            <div class="mp-sd-reward${distComplete ? ' unlocked' : ''}">
              ${distComplete ? '🏆 Reward Unlocked:' : '🔒 District Hat:'} <strong>${escapeHtml(d.rewardHatName)}</strong>
            </div>
          </div>
        `;
      })
      .join('');

    const emptyDistrictsMsg = districtsHtml
      ? districtsHtml
      : `<div class="mp-empty"><p>No ${this.stickerFilter === 'earned' ? 'earned' : 'locked'} stickers in ${escapeHtml(inspected.shortName)} yet.</p></div>`;

    this.bodyEl.innerHTML = `
      <div class="mp-scroll-area">
        <section class="mp-section">
          <div class="mp-section-head">
            <span class="mp-section-pill" style="--cat-accent:#F59E0B">✨ Global Milestone Rewards</span>
            <span class="mp-section-stat">${GLOBAL_MILESTONES.filter((m) => m.evaluate(stats).unlocked).length} / ${GLOBAL_MILESTONES.length} Earned</span>
          </div>
          <div class="mp-milestone-grid">${milestonesHtml}</div>
        </section>

        <section class="mp-section">
          <div class="mp-section-head">
            <span class="mp-section-pill" style="--cat-accent:#10B981">🏆 30 World Mastery Seals</span>
            <span class="mp-section-stat">Tap any world seal to inspect its 50 stickers</span>
          </div>
          <div class="mp-seals-wall">${sealsHtml}</div>
        </section>

        <section class="mp-section mp-inspector-section" style="--region-accent:${inspected.accentColor}">
          <div class="mp-inspector-bar">
            <div class="mp-inspector-left">
              <label for="mp-sticker-region-select" class="mp-inspector-label">Inspecting World:</label>
              <select id="mp-sticker-region-select" class="mp-select">${regionOptionsHtml}</select>
            </div>
            <div class="mp-inspector-right">
              <div class="mp-status-group">
                <button type="button" class="mp-status-pill${this.stickerFilter === 'all' ? ' active' : ''}" data-st-filter="all">All (50)</button>
                <button type="button" class="mp-status-pill${this.stickerFilter === 'earned' ? ' active' : ''}" data-st-filter="earned">✓ Earned (${inspectedVisited.size})</button>
                <button type="button" class="mp-status-pill${this.stickerFilter === 'locked' ? ' active' : ''}" data-st-filter="locked">🔒 Locked (${inspected.spaces.length - inspectedVisited.size})</button>
              </div>
              <button type="button" class="mp-rc-btn primary" id="btn-mp-inspector-travel">🚀 Visit ${escapeHtml(inspected.shortName)}</button>
            </div>
          </div>
          <div class="mp-sticker-districts-grid">${emptyDistrictsMsg}</div>
        </section>
      </div>
    `;

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-seal-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeakerClink(1.1);
        this.inspectedRegionId = btn.dataset.sealRegion as RegionId;
        this.renderStickersTab(stats);
      });
    });

    const selectEl = document.getElementById('mp-sticker-region-select') as HTMLSelectElement | null;
    selectEl?.addEventListener('change', () => {
      this.audio.playBeakerClink(1.05);
      this.inspectedRegionId = selectEl.value as RegionId;
      this.renderStickersTab(stats);
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-st-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeakerClink(1.05);
        this.stickerFilter = btn.dataset.stFilter as typeof this.stickerFilter;
        this.renderStickersTab(stats);
      });
    });

    document.getElementById('btn-mp-inspector-travel')?.addEventListener('click', () => {
      this.audio.playStickerChime(false);
      this.close();
      this.host.onSwitchRegion(inspected.id);
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-sticker-space]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const regId = btn.dataset.stickerRegion as RegionId;
        const spaceId = Number(btn.dataset.stickerSpace);
        this.audio.playBeakerClink(1.15);
        this.close();
        this.host.onSwitchRegion(regId, { spaceId });
      });
    });
  }

  /* ==================== TAB 3: SCIENTIST & EXPLORER OUTFIT UNLOCKS ==================== */
  private renderOutfitsTab(): void {
    const visitedByRegion = this.host.getVisitedByRegion();
    const avatar = this.host.getAvatarConfig();
    const equippedInfo = this.findEquippedHatInfo(avatar.equippedRareHat);

    const catalog: OutfitCatalogEntry[] = [];
    for (const reg of REGION_LIST) {
      const visitedSet = visitedByRegion[reg.id];
      for (const hat of reg.rareHats) {
        const dist = getDistrictById(reg.id, hat.districtId);
        const dSpaces = getSpacesInDistrict(reg.id, hat.districtId);
        const dVisited = dSpaces.filter((s) => visitedSet.has(s.id)).length;
        catalog.push({
          hat,
          region: reg,
          districtName: dist.name,
          districtIcon: dist.icon,
          districtVisited: dVisited,
          districtTotal: dSpaces.length,
          unlocked: this.isHatUnlocked(reg, hat),
        });
      }
    }

    const q = this.outfitSearch.trim().toLowerCase();
    const filtered = catalog.filter((entry) => {
      if (this.outfitCategory !== 'all' && entry.region.category !== this.outfitCategory) return false;
      if (this.outfitStatus === 'unlocked' && !entry.unlocked) return false;
      if (this.outfitStatus === 'locked' && entry.unlocked) return false;
      if (!q) return true;
      return (
        entry.hat.name.toLowerCase().includes(q) ||
        entry.hat.description.toLowerCase().includes(q) ||
        entry.region.name.toLowerCase().includes(q) ||
        entry.region.shortName.toLowerCase().includes(q) ||
        entry.region.code.toLowerCase().includes(q) ||
        entry.districtName.toLowerCase().includes(q)
      );
    });

    // Sort unlocked first when showing All, preserving region order within each group
    const sorted = [...filtered].sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      if (a.region.regionNumber !== b.region.regionNumber) {
        return a.region.regionNumber - b.region.regionNumber;
      }
      return a.hat.districtId - b.hat.districtId;
    });

    const catPillsHtml = [
      `<button type="button" class="mp-filter-pill${this.outfitCategory === 'all' ? ' active' : ''}" data-outfit-cat="all" style="--pill-accent:#2B2336">🌐 All 240</button>`,
      ...REGION_CATEGORIES.map(
        (c) =>
          `<button type="button" class="mp-filter-pill${this.outfitCategory === c.id ? ' active' : ''}" data-outfit-cat="${c.id}" style="--pill-accent:${c.accentColor}">${c.icon} ${c.shortLabel}</button>`
      ),
    ].join('');

    const unlockedCount = catalog.filter((e) => e.unlocked).length;
    const coatSwatchesHtml = COAT_SWATCHES.map(
      (c) =>
        `<button type="button" class="mp-coat-swatch${avatar.coatColor === c ? ' active' : ''}" style="background:${c}" data-mp-coat="${c}" aria-label="Lab coat color ${c}" title="Change lab coat color"></button>`
    ).join('');

    const equippedBannerHtml = `
      <div class="mp-wardrobe-banner">
        <div class="mp-wb-left">
          <div class="mp-wb-emblem" style="background:${equippedInfo ? equippedInfo.hat.color : '#FDE047'}; --emblem-accent:${equippedInfo ? equippedInfo.hat.accent : '#D97706'}">
            ${equippedInfo ? equippedInfo.hat.icon : '🥽'}
          </div>
          <div class="mp-wb-info">
            <span class="mp-wb-eyebrow">Currently Equipped on ${escapeHtml(avatar.name)}</span>
            <strong class="mp-wb-name">${equippedInfo ? escapeHtml(equippedInfo.hat.name) : 'Classic Explorer Goggles'}</strong>
            <span class="mp-wb-sub">${
              equippedInfo
                ? `${equippedInfo.region.icon} ${equippedInfo.region.code} • ${escapeHtml(equippedInfo.region.shortName)}`
                : 'Default lab scientist headgear • Unlock rare outfits by completing districts!'
            }</span>
          </div>
        </div>
        <div class="mp-wb-right">
          <div class="mp-wb-coats">
            <span class="mp-wb-coat-label">Lab Coat:</span>
            <div class="mp-wb-coat-row">${coatSwatchesHtml}</div>
          </div>
          ${
            equippedInfo
              ? '<button type="button" class="mp-rc-btn secondary" id="btn-mp-reset-goggles">🥽 Reset to Goggles</button>'
              : ''
          }
        </div>
      </div>
    `;

    let cardsHtml = '';
    if (sorted.length === 0) {
      cardsHtml = `
        <div class="mp-empty">
          <p>${
            this.outfitStatus === 'unlocked' && unlockedCount === 0
              ? 'Complete any district across the 30 worlds to unlock your first rare scientist/explorer outfit!'
              : 'No scientist or explorer outfits match your current filter.'
          }</p>
          <button type="button" class="mp-reset-btn" id="btn-mp-outfit-reset">Show All Outfits</button>
        </div>
      `;
    } else {
      cardsHtml = `<div class="mp-outfit-grid">${sorted
        .map((entry) => {
          const isEquipped = avatar.equippedRareHat === entry.hat.id;
          const pct = entry.districtTotal > 0 ? Math.round((entry.districtVisited / entry.districtTotal) * 100) : 0;
          const shortCode = `R${String(entry.region.regionNumber).padStart(2, '0')}`;

          const actionBtnHtml = entry.unlocked
            ? isEquipped
              ? `<button type="button" class="mp-outfit-btn equipped" data-equip-hat="">✓ Equipped</button>`
              : `<button type="button" class="mp-outfit-btn equip" data-equip-hat="${entry.hat.id}">✨ Equip Outfit</button>`
            : `<button type="button" class="mp-outfit-btn go-unlock" data-unlock-region="${entry.region.id}" data-unlock-district="${entry.hat.districtId}">🗺️ Visit District ${entry.hat.districtId}</button>`;

          return `
            <article class="mp-outfit-card${entry.unlocked ? ' unlocked' : ' locked'}${isEquipped ? ' equipped' : ''}"
              style="--hat-color:${entry.hat.color}; --hat-accent:${entry.hat.accent}; --region-accent:${entry.region.accentColor}">
              <div class="mp-oc-top">
                <div class="mp-oc-icon-wrap">
                  <span class="mp-oc-icon">${entry.unlocked ? entry.hat.icon : '🔒'}</span>
                </div>
                <div class="mp-oc-meta">
                  <span class="mp-oc-region">${entry.region.icon} ${shortCode} • ${escapeHtml(entry.region.shortName)}</span>
                  <h4 class="mp-oc-name">${escapeHtml(entry.hat.name)}</h4>
                </div>
              </div>
              <p class="mp-oc-cond">
                ${entry.unlocked ? '🏆 Unlocked:' : 'Unlock:'} Complete <strong>D${entry.hat.districtId} ${escapeHtml(entry.districtName)}</strong>
              </p>
              <div class="mp-oc-progress">
                <div class="mp-oc-track"><div class="mp-oc-fill" style="width:${pct}%"></div></div>
                <span class="mp-oc-count">${entry.districtVisited}/${entry.districtTotal}</span>
              </div>
              ${actionBtnHtml}
            </article>
          `;
        })
        .join('')}</div>`;
    }

    this.bodyEl.innerHTML = `
      <div class="mp-toolbar">
        ${equippedBannerHtml}
        <div class="mp-search-row">
          <div class="mp-search-box">
            <span>🔎</span>
            <input id="mp-outfit-search" type="text" value="${escapeHtml(this.outfitSearch)}" placeholder="Search 240 scientist &amp; explorer hats, regions, or districts..." autocomplete="off">
            <button type="button" id="mp-outfit-search-clear" class="mp-clear-btn${this.outfitSearch ? '' : ' hidden'}" aria-label="Clear search">✕</button>
          </div>
          <div class="mp-status-group">
            <button type="button" class="mp-status-pill${this.outfitStatus === 'all' ? ' active' : ''}" data-outfit-status="all">All (${catalog.length})</button>
            <button type="button" class="mp-status-pill${this.outfitStatus === 'unlocked' ? ' active' : ''}" data-outfit-status="unlocked">✨ Unlocked (${unlockedCount})</button>
            <button type="button" class="mp-status-pill${this.outfitStatus === 'locked' ? ' active' : ''}" data-outfit-status="locked">🔒 Locked (${catalog.length - unlockedCount})</button>
          </div>
        </div>
        <div class="mp-filter-row">${catPillsHtml}</div>
      </div>
      <div class="mp-scroll-area">${cardsHtml}</div>
    `;

    const searchInput = document.getElementById('mp-outfit-search') as HTMLInputElement | null;
    searchInput?.addEventListener('input', () => {
      this.outfitSearch = searchInput.value;
      this.renderOutfitsTab();
      const restored = document.getElementById('mp-outfit-search') as HTMLInputElement | null;
      if (restored) {
        restored.focus();
        restored.setSelectionRange(restored.value.length, restored.value.length);
      }
    });

    document.getElementById('mp-outfit-search-clear')?.addEventListener('click', () => {
      this.outfitSearch = '';
      this.renderOutfitsTab();
    });

    document.getElementById('btn-mp-outfit-reset')?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.0);
      this.outfitSearch = '';
      this.outfitCategory = 'all';
      this.outfitStatus = 'all';
      this.renderOutfitsTab();
    });

    document.getElementById('btn-mp-reset-goggles')?.addEventListener('click', () => {
      this.audio.playBeakerClink(1.0);
      this.host.onEquipHat(null);
      this.renderOutfitsTab();
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-mp-coat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeakerClink(1.2);
        this.host.onUpdateCoatColor(btn.dataset.mpCoat!);
        this.renderOutfitsTab();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-outfit-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeakerClink(1.05);
        this.outfitCategory = btn.dataset.outfitCat as RegionCategoryId | 'all';
        this.renderOutfitsTab();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-outfit-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeakerClink(1.05);
        this.outfitStatus = btn.dataset.outfitStatus as typeof this.outfitStatus;
        this.renderOutfitsTab();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-equip-hat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hatId = btn.dataset.equipHat || null;
        this.audio.playStickerChime(Boolean(hatId));
        this.host.onEquipHat(hatId);
        this.renderOutfitsTab();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-unlock-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const regId = btn.dataset.unlockRegion as RegionId;
        const distId = Number(btn.dataset.unlockDistrict) as DistrictId;
        this.audio.playBeakerClink(1.15);
        this.close();
        this.host.onSwitchRegion(regId, { districtId: distId });
      });
    });
  }
}
