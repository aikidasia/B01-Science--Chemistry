import { MINERAL_EXHIBITS } from '../data/chemistry';
import { soundManager } from '../audio';
import { MineralExhibit, SaveState } from '../types';

export interface GalleryCallbacks {
  getSave: () => SaveState;
  onUnlock: (exhibit: MineralExhibit, paidCost: number) => void;
  onClose: () => void;
}

export class GalleryModal {
  private overlay: HTMLElement | null;
  private grid: HTMLElement | null;
  private gemsEl: HTMLElement | null;
  private progressEl: HTMLElement | null;
  private closeBtn: HTMLElement | null;
  private callbacks: GalleryCallbacks;
  private isOpen = false;

  constructor(callbacks: GalleryCallbacks) {
    this.callbacks = callbacks;
    this.overlay = document.getElementById('gallery-overlay');
    this.grid = document.getElementById('gallery-grid');
    this.gemsEl = document.getElementById('gallery-gems-count');
    this.progressEl = document.getElementById('gallery-progress-text');
    this.closeBtn = document.getElementById('gallery-close-btn');

    this.closeBtn?.addEventListener('click', () => {
      soundManager.play('click');
      this.close();
    });

    this.overlay?.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        soundManager.play('click');
        this.close();
      }
    });
  }

  public open(): void {
    this.isOpen = true;
    this.render();
    this.overlay?.classList.add('open');
  }

  public close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.overlay?.classList.remove('open');
    this.callbacks.onClose();
  }

  public get openState(): boolean {
    return this.isOpen;
  }

  public render(): void {
    if (!this.grid || !this.gemsEl || !this.progressEl) return;
    const save = this.callbacks.getSave();
    this.gemsEl.textContent = `◆ ${save.gems}`;
    this.progressEl.textContent = `${save.unlockedExhibits.length} / ${MINERAL_EXHIBITS.length} Exhibits`;

    this.grid.innerHTML = '';

    for (const ex of MINERAL_EXHIBITS) {
      const unlocked = save.unlockedExhibits.includes(ex.id);
      const synthesized = save.synthesizedFormulas.includes(ex.formulaPlain);
      const finalCost = synthesized ? Math.ceil(ex.cost * 0.5) : ex.cost;
      const canAfford = save.gems >= finalCost;

      const card = document.createElement('div');
      card.className = `exhibit-card ${unlocked ? 'unlocked' : 'locked'}`;

      const spriteBox = document.createElement('div');
      spriteBox.className = 'exhibit-sprite-box';

      const sprite = document.createElement('div');
      sprite.className = 'exhibit-sprite';
      // 4x1 horizontal spritesheet: background-size 400% 100%, position frameIndex * 33.333%
      const bgPosX = ex.frameIndex === 0 ? '0%' : `${(ex.frameIndex / 3) * 100}%`;
      sprite.style.backgroundImage = `url('${ex.sheetUrl}')`;
      sprite.style.backgroundSize = '400% 100%';
      sprite.style.backgroundPosition = `${bgPosX} 50%`;
      spriteBox.appendChild(sprite);

      const nameEl = document.createElement('div');
      nameEl.className = 'exhibit-name';
      nameEl.textContent = ex.mineralName;

      const formulaEl = document.createElement('div');
      formulaEl.className = 'exhibit-formula';
      formulaEl.textContent = `${ex.formulaDisplay} · ${ex.compoundName}`;

      const chemEl = document.createElement('div');
      chemEl.className = 'exhibit-chem';
      chemEl.textContent = ex.fact;

      card.appendChild(spriteBox);
      card.appendChild(nameEl);
      card.appendChild(formulaEl);
      card.appendChild(chemEl);

      if (unlocked) {
        const tag = document.createElement('div');
        tag.className = 'exhibit-unlocked-tag';
        tag.textContent = '★ ON DISPLAY';
        card.appendChild(tag);
      } else {
        if (synthesized) {
          const note = document.createElement('div');
          note.className = 'exhibit-discount-note';
          note.textContent = 'Synthesized! 50% Off';
          card.appendChild(note);
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'exhibit-action-btn';
        btn.disabled = !canAfford;
        btn.textContent = canAfford ? `UNLOCK ◆ ${finalCost}` : `NEED ◆ ${finalCost}`;
        btn.addEventListener('click', () => {
          if (save.gems < finalCost) return;
          soundManager.play('unlock');
          this.callbacks.onUnlock(ex, finalCost);
          this.render();
        });
        card.appendChild(btn);
      }

      this.grid.appendChild(card);
    }
  }
}
