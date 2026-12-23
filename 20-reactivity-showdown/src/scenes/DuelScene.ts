import Phaser from 'phaser';
import {
  ACTIVITY_SERIES,
  createPlayerDeck,
  createProctorDeck,
  evaluateDisplacement,
} from '../chemistry';
import { soundEngine } from '../audio';
import { loadBestScore, saveBestScore } from '../platform';
import {
  BoardSlotState,
  GameScreen,
  GameStateSnapshot,
  MetalCardDef,
  SolutionCardDef,
} from '../types';

const MAX_TURNS = 16;
const BOARD_SLOT_COUNT = 4;
const HAND_LIMIT = 5;
const TOTAL_SOLUTIONS = 10;

interface SlotVisual {
  container: Phaser.GameObjects.Container;
  hitZone: Phaser.GameObjects.Rectangle;
  basePlate: Phaser.GameObjects.Graphics;
  targetGlow: Phaser.GameObjects.Graphics;
  liquidGlow: Phaser.GameObjects.Graphics;
  beaker: Phaser.GameObjects.Sprite;
  acidSprite: Phaser.GameObjects.Image;
  burnerSprite: Phaser.GameObjects.Sprite;
  formulaText: Phaser.GameObjects.Text;
  nameText: Phaser.GameObjects.Text;
  targetBadge: Phaser.GameObjects.Text;
  statusBadge: Phaser.GameObjects.Text;
  burnerBadge: Phaser.GameObjects.Text;
}

interface HandCardVisual {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  foilSweep: Phaser.GameObjects.Graphics;
  strip: Phaser.GameObjects.Image;
  symbolText: Phaser.GameObjects.Text;
  nameText: Phaser.GameObjects.Text;
  tierText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Rectangle;
  baseX: number;
  baseY: number;
  cardWidth: number;
  cardHeight: number;
  cardIndex: number;
  shimmerPhase: number;
}

export class DuelScene extends Phaser.Scene {
  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private bestScore = 0;
  private turnsLeft = MAX_TURNS;
  private turnNumber = 1;
  private ingotsClaimed = 0;
  private streak = 0;
  private validPlays = 0;
  private invalidPlays = 0;
  private victory = false;

  private proctorDeck: SolutionCardDef[] = [];
  private playerDeck: MetalCardDef[] = [];
  private playerHand: MetalCardDef[] = [];
  private boardSlots: BoardSlotState[] = [];

  private selectedHandIndex = -1;
  private burnerTargetingMode = false;
  private acidGuardActive = false;
  private guardCharges = 3;
  private burnerCharges = 3;
  private busy = false;
  private scrollVisible = false;
  private proctorTurnCounter = 0;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private uiScale = 1;

  // Scene display layers
  private bgImage!: Phaser.GameObjects.Image;
  private ambientDust!: Phaser.GameObjects.Particles.ParticleEmitter;
  private hudContainer!: Phaser.GameObjects.Container;
  private boardContainer!: Phaser.GameObjects.Container;
  private handContainer!: Phaser.GameObjects.Container;
  private fxContainer!: Phaser.GameObjects.Container;
  private scrollContainer!: Phaser.GameObjects.Container;
  private titleContainer!: Phaser.GameObjects.Container;
  private gameOverContainer!: Phaser.GameObjects.Container;

  // HUD references
  private proctorPortrait!: Phaser.GameObjects.Image;
  private proctorSpeechText!: Phaser.GameObjects.Text;
  private equationBannerBg!: Phaser.GameObjects.Graphics;
  private equationBannerText!: Phaser.GameObjects.Text;
  private solutionsText!: Phaser.GameObjects.Text;
  private turnsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private ingotsText!: Phaser.GameObjects.Text;
  private deckCountText!: Phaser.GameObjects.Text;
  private muteBtnText!: Phaser.GameObjects.Text;
  private guardCountText!: Phaser.GameObjects.Text;
  private guardStatusText!: Phaser.GameObjects.Text;
  private burnerCountText!: Phaser.GameObjects.Text;
  private burnerBtnBg!: Phaser.GameObjects.Graphics;
  private guardBtnBg!: Phaser.GameObjects.Graphics;
  private handPromptText!: Phaser.GameObjects.Text;

  // Dynamic visual pools
  private slotVisuals: SlotVisual[] = [];
  private handVisuals: HandCardVisual[] = [];
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keyHandler?: (ev: KeyboardEvent) => void;
  private shimmerTime = 0;

  constructor() {
    super('DuelScene');
  }

  public init(): void {
    this.screen = 'title';
    this.score = 0;
    this.turnsLeft = MAX_TURNS;
    this.turnNumber = 1;
    this.ingotsClaimed = 0;
    this.streak = 0;
    this.validPlays = 0;
    this.invalidPlays = 0;
    this.victory = false;
    this.selectedHandIndex = -1;
    this.burnerTargetingMode = false;
    this.acidGuardActive = false;
    this.guardCharges = 3;
    this.burnerCharges = 3;
    this.busy = false;
    this.scrollVisible = false;
    this.proctorTurnCounter = 0;
    this.slotVisuals = [];
    this.handVisuals = [];
    this.shimmerTime = 0;
  }

  public create(): void {
    this.viewW = this.scale.width;
    this.viewH = this.scale.height;
    this.cameras.main.setBackgroundColor('#140c07');

    // Hydrate best score asynchronously without blocking boot
    void loadBestScore().then((best) => {
      this.bestScore = Math.max(this.bestScore, best);
    });

    // Background tabletop
    this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, 'lab_tabletop').setOrigin(0.5);

    // Subtle floating warm alchemical dust motes
    this.ambientDust = this.add.particles(0, 0, 'fx_spark', {
      x: { min: 40, max: Math.max(80, this.viewW - 40) },
      y: { min: 40, max: Math.max(80, this.viewH - 40) },
      lifespan: 4500,
      speedY: { min: -12, max: -4 },
      speedX: { min: -6, max: 6 },
      scale: { start: 0.14, end: 0.02 },
      alpha: { start: 0.25, end: 0 },
      tint: [0xffd86b, 0xf5e2a8, 0xd9ecff],
      frequency: 260,
      quantity: 1,
    });
    this.ambientDust.setDepth(1);

    // Ordered layers
    this.boardContainer = this.add.container(0, 0).setDepth(10);
    this.handContainer = this.add.container(0, 0).setDepth(20);
    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.fxContainer = this.add.container(0, 0).setDepth(40);
    this.scrollContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
    this.titleContainer = this.add.container(0, 0).setDepth(60);
    this.gameOverContainer = this.add.container(0, 0).setDepth(70).setVisible(false);

    // Setup initial preview duel state so live tabletop looks rich behind Title Screen
    this.setupNewDuelState();
    this.buildHUD();
    this.buildBoardSlots();
    this.buildScrollOverlay();
    this.buildTitleOverlay();
    this.buildGameOverOverlay();
    this.rebuildHandVisuals();
    this.layoutAll();
    this.refreshUI();

    // Unlock audio on first pointer interaction
    this.input.on('pointerdown', () => {
      soundEngine.unlock();
    });

    // Responsive resize handler (cleaned up on shutdown)
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.viewW = gameSize.width;
      this.viewH = gameSize.height;
      this.layoutAll();
    };
    this.scale.on('resize', this.resizeHandler);

    // Keyboard controls for accessibility & speed
    this.keyHandler = (ev: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          ev.preventDefault();
          this.startDuel();
        }
        return;
      }
      if (this.screen === 'gameover') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          ev.preventDefault();
          this.restartDuel();
        }
        return;
      }
      if (ev.code === 'Tab') {
        ev.preventDefault();
        this.toggleScroll();
        return;
      }
      if (ev.code === 'Escape') {
        if (this.scrollVisible) {
          this.toggleScroll();
        } else {
          this.selectedHandIndex = -1;
          this.burnerTargetingMode = false;
          this.refreshUI();
        }
        return;
      }
      if (this.busy || this.scrollVisible) return;

      if (ev.key >= '1' && ev.key <= '5') {
        const idx = parseInt(ev.key, 10) - 1;
        if (idx < this.playerHand.length) {
          this.selectHandCard(idx);
        }
      } else if (ev.key.toLowerCase() === 'g') {
        this.activateCorrosionGuard();
      } else if (ev.key.toLowerCase() === 'b') {
        this.toggleBurnerMode();
      } else if (ev.key.toLowerCase() === 'q') {
        this.handleSlotClick(0);
      } else if (ev.key.toLowerCase() === 'w') {
        this.handleSlotClick(1);
      } else if (ev.key.toLowerCase() === 'e') {
        this.handleSlotClick(2);
      } else if (ev.key.toLowerCase() === 'r') {
        this.handleSlotClick(3);
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.keyHandler) {
        window.removeEventListener('keydown', this.keyHandler);
      }
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.shimmerTime += dt;

    // Animate metallic foil diagonal shimmer across hand cards
    for (const card of this.handVisuals) {
      const isSelected = card.cardIndex === this.selectedHandIndex;
      const speed = isSelected ? 2.4 : 0.9;
      const cycle = ((this.shimmerTime * speed + card.shimmerPhase) % 3.2);
      card.foilSweep.clear();
      if (cycle < 1.15) {
        const t = cycle / 1.15;
        const w = card.cardWidth;
        const h = card.cardHeight;
        const sweepX = -w * 0.8 + t * (w * 1.9);
        const alpha = Math.sin(t * Math.PI) * (isSelected ? 0.55 : 0.28);
        card.foilSweep.fillStyle(isSelected ? 0xfff3b0 : 0xffffff, alpha);
        card.foilSweep.beginPath();
        card.foilSweep.moveTo(Math.max(-w / 2 + 4, sweepX - 18), -h / 2 + 4);
        card.foilSweep.lineTo(Math.min(w / 2 - 4, sweepX + 10), -h / 2 + 4);
        card.foilSweep.lineTo(Math.min(w / 2 - 4, sweepX - 18), h / 2 - 4);
        card.foilSweep.lineTo(Math.max(-w / 2 + 4, sweepX - 46), h / 2 - 4);
        card.foilSweep.closePath();
        card.foilSweep.fillPath();
      }
    }
  }

  // ---------- Public API for window.game ----------

  public getStateSnapshot(): GameStateSnapshot {
    const activeBoardSolutions = this.boardSlots.filter((s) => s.solution !== null).length;
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      lives: this.turnsLeft,
      maxTurns: MAX_TURNS,
      turnNumber: this.turnNumber,
      solutionsRemaining: this.proctorDeck.length + activeBoardSolutions,
      totalSolutions: TOTAL_SOLUTIONS,
      ingotsClaimed: this.ingotsClaimed,
      streak: this.streak,
      validPlays: this.validPlays,
      invalidPlays: this.invalidPlays,
      acidGuardActive: this.acidGuardActive,
      guardCharges: this.guardCharges,
      burnerCharges: this.burnerCharges,
      victory: this.victory,
      player: {
        handSize: this.playerHand.length,
        deckRemaining: this.playerDeck.length,
        selectedHandIndex: this.selectedHandIndex,
      },
    };
  }

  public startDuel(): void {
    if (this.screen === 'playing') return;
    soundEngine.unlock();
    soundEngine.playCardDraw();
    this.screen = 'playing';
    this.titleContainer.setVisible(false);
    this.gameOverContainer.setVisible(false);
    this.scrollVisible = false;
    this.scrollContainer.setVisible(false);
    this.setProctorSpeech('Show me your mastery of the Activity Series. Displace all 10 solutions!');
    this.refreshUI();
  }

  public restartDuel(): void {
    soundEngine.unlock();
    soundEngine.playCardDraw();
    this.setupNewDuelState();
    this.screen = 'playing';
    this.titleContainer.setVisible(false);
    this.gameOverContainer.setVisible(false);
    this.scrollVisible = false;
    this.scrollContainer.setVisible(false);
    this.rebuildHandVisuals();
    this.layoutAll();
    this.setProctorSpeech('A fresh bench of salt solutions! Choose your metal strips wisely.');
    this.refreshUI();
  }

  public playMetalOnSlot(handIndex: number, slotIndex: number): boolean {
    if (this.screen !== 'playing' || this.busy) return false;
    if (handIndex < 0 || handIndex >= this.playerHand.length) return false;
    if (slotIndex < 0 || slotIndex >= this.boardSlots.length) return false;
    const slot = this.boardSlots[slotIndex];
    if (!slot.solution || slot.acidTurns > 0) return false;
    this.selectedHandIndex = handIndex;
    this.executeReaction(handIndex, slotIndex);
    return true;
  }

  public toggleScroll(): void {
    soundEngine.unlock();
    soundEngine.playCardSelect();
    this.scrollVisible = !this.scrollVisible;
    this.scrollContainer.setVisible(this.scrollVisible);
  }

  public activateCorrosionGuard(): boolean {
    if (this.screen !== 'playing' || this.busy) return false;
    if (this.guardCharges <= 0) {
      this.setProctorSpeech('Your Corrosion Guard charges are depleted.');
      return false;
    }

    soundEngine.unlock();
    const corrodedSlots = this.boardSlots.filter((s) => s.acidTurns > 0);
    if (corrodedSlots.length > 0) {
      this.guardCharges--;
      soundEngine.playGuardShield();
      for (const s of corrodedSlots) {
        s.acidTurns = 0;
        const vis = this.slotVisuals[s.index];
        this.spawnBurst(vis.container.x, vis.container.y, 0x52c4ff, 18);
      }
      this.setProctorSpeech('Corrosion Guard neutralized the Acid Spill! The slot is open.');
      this.showEquationBanner('Acid Spill Neutralized — Ceramic Guard Restored Slot!', '#7ee8fa');
      this.refreshUI();
      return true;
    }

    if (this.acidGuardActive) {
      this.setProctorSpeech('Your Corrosion Guard ward is already armed.');
      return false;
    }

    this.guardCharges--;
    this.acidGuardActive = true;
    soundEngine.playGuardShield();
    this.setProctorSpeech('Corrosion Guard armed! The next Acid Spill will be deflected.');
    this.showEquationBanner('Corrosion Guard Armed — Next Acid Spill Blocked!', '#7ee8fa');
    this.refreshUI();
    return true;
  }

  public placeBurnerOnSlot(slotIndex: number): boolean {
    if (this.screen !== 'playing' || this.busy) return false;
    if (this.burnerCharges <= 0) return false;
    const slot = this.boardSlots[slotIndex];
    if (!slot || !slot.solution) return false;

    soundEngine.unlock();
    soundEngine.playBurnerIgnite();
    this.burnerCharges--;
    slot.burnerTurns = 3;
    this.burnerTargetingMode = false;

    const vis = this.slotVisuals[slotIndex];
    this.spawnBurst(vis.container.x, vis.container.y + 18, 0xffaa33, 14);
    this.setProctorSpeech('Bunsen Burner ignited! Thermal energy doubles crystal score on & beside it.');
    this.showEquationBanner(`Bunsen Burner Lit on ${slot.solution.formula} — ×2 Reaction Score!`, '#ffcc66');
    this.refreshUI();
    return true;
  }

  // ---------- Core Duel Setup ----------

  private setupNewDuelState(): void {
    this.score = 0;
    this.turnsLeft = MAX_TURNS;
    this.turnNumber = 1;
    this.ingotsClaimed = 0;
    this.streak = 0;
    this.validPlays = 0;
    this.invalidPlays = 0;
    this.victory = false;
    this.selectedHandIndex = -1;
    this.burnerTargetingMode = false;
    this.acidGuardActive = false;
    this.guardCharges = 3;
    this.burnerCharges = 3;
    this.busy = false;
    this.proctorTurnCounter = 0;

    this.proctorDeck = createProctorDeck();
    this.playerDeck = createPlayerDeck();
    this.playerHand = [];
    this.boardSlots = [];

    for (let i = 0; i < BOARD_SLOT_COUNT; i++) {
      const nextSol = this.proctorDeck.shift() ?? null;
      this.boardSlots.push({
        index: i,
        solution: nextSol,
        acidTurns: 0,
        burnerTurns: 0,
      });
    }

    this.drawUpToHandLimit();
  }

  private drawUpToHandLimit(): void {
    while (this.playerHand.length < HAND_LIMIT && this.playerDeck.length > 0) {
      const card = this.playerDeck.shift();
      if (card) this.playerHand.push(card);
    }
  }

  private isSlotBurnerBoosted(slotIndex: number): boolean {
    for (let i = 0; i < this.boardSlots.length; i++) {
      if (this.boardSlots[i].burnerTurns > 0 && Math.abs(i - slotIndex) <= 1) {
        return true;
      }
    }
    return false;
  }

  // ---------- UI Construction ----------

  private buildHUD(): void {
    this.hudContainer.removeAll(true);

    // Top bar backing plate
    const topBarBg = this.add.graphics().setName('topBarBg');
    this.hudContainer.add(topBarBg);

    // Proctor portrait frame + portrait
    const proctorFrame = this.add.graphics().setName('proctorFrame');
    this.proctorPortrait = this.add
      .image(0, 0, 'proctor_portrait')
      .setOrigin(0.5, 0.56)
      .setName('proctorPortrait');

    // Subtle idle breathing tween on Proctor
    this.tweens.add({
      targets: this.proctorPortrait,
      y: '+=2',
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.proctorSpeechText = this.add.text(0, 0, 'Select a Metal Strip and drop it into a Salt Solution.', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '15px',
      color: '#f5e8cc',
      wordWrap: { width: 340 },
    });

    // Stat pills
    this.solutionsText = this.add.text(0, 0, 'Solutions: 10/10', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#9ce6ff',
    });

    this.turnsText = this.add.text(0, 0, 'Turns: 16', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffd97d',
    });

    this.ingotsText = this.add.text(0, 0, 'Ingots: 0', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffe8a3',
    });

    this.scoreText = this.add.text(0, 0, 'Score: 0', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffffff',
    });

    // Reactivity Scroll toggle button
    const scrollBtnBg = this.add.graphics().setName('scrollBtnBg');
    const scrollBtnText = this.add
      .text(0, 0, 'Reactivity Scroll', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#291808',
      })
      .setOrigin(0.5)
      .setName('scrollBtnText');
    const scrollBtnHit = this.add
      .rectangle(0, 0, 152, 36, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setName('scrollBtnHit');
    scrollBtnHit.on('pointerdown', () => this.toggleScroll());

    // Mute button
    const muteBtnBg = this.add.graphics().setName('muteBtnBg');
    this.muteBtnText = this.add
      .text(0, 0, 'Sound: ON', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f2d388',
      })
      .setOrigin(0.5);
    const muteBtnHit = this.add
      .rectangle(0, 0, 92, 36, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setName('muteBtnHit');
    muteBtnHit.on('pointerdown', () => {
      soundEngine.unlock();
      const muted = soundEngine.toggleMute();
      this.muteBtnText.setText(muted ? 'Sound: OFF' : 'Sound: ON');
    });

    // Equation / Reaction Feedback Banner (just below top bar)
    this.equationBannerBg = this.add.graphics();
    this.equationBannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#ffe599',
        align: 'center',
      })
      .setOrigin(0.5);

    // Left Bench Gear Buttons: Corrosion Guard, Bunsen Burner, Redraw Hand
    this.guardBtnBg = this.add.graphics();
    const guardIcon = this.add.image(0, 0, 'corrosion_guard').setOrigin(0.5).setName('guardIcon');
    const guardLabel = this.add
      .text(0, 0, 'Corrosion\nGuard', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#d9f1ff',
        align: 'center',
      })
      .setOrigin(0.5)
      .setName('guardLabel');
    this.guardCountText = this.add
      .text(0, 0, '×3', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffd97d',
      })
      .setOrigin(0.5);
    this.guardStatusText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#7ee8fa',
      })
      .setOrigin(0.5);
    const guardHit = this.add
      .rectangle(0, 0, 96, 92, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setName('guardHit');
    guardHit.on('pointerdown', () => this.activateCorrosionGuard());

    this.burnerBtnBg = this.add.graphics();
    const burnerIcon = this.add.image(0, 0, 'bunsen_burner').setOrigin(0.5, 0.68).setName('burnerIcon');
    const burnerLabel = this.add
      .text(0, 0, 'Bunsen\nBurner ×2', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe2a8',
        align: 'center',
      })
      .setOrigin(0.5)
      .setName('burnerLabel');
    this.burnerCountText = this.add
      .text(0, 0, '×3', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffd97d',
      })
      .setOrigin(0.5);
    const burnerHit = this.add
      .rectangle(0, 0, 96, 92, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setName('burnerHit');
    burnerHit.on('pointerdown', () => this.toggleBurnerMode());

    // Redraw Hand button
    const redrawBtnBg = this.add.graphics().setName('redrawBtnBg');
    const redrawLabel = this.add
      .text(0, 0, 'Cycle Hand\n(-1 Turn)', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e8d5b7',
        align: 'center',
      })
      .setOrigin(0.5)
      .setName('redrawLabel');
    const redrawHit = this.add
      .rectangle(0, 0, 96, 48, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setName('redrawHit');
    redrawHit.on('pointerdown', () => this.cycleHand());

    // Deck counter & prompt above hand
    this.deckCountText = this.add
      .text(0, 0, 'Metal Deck: 17', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e6c993',
      })
      .setOrigin(0, 0.5);

    this.handPromptText = this.add
      .text(0, 0, 'Tap or drag a Metal Strip onto a Solution Beaker', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        color: '#f0dec0',
      })
      .setOrigin(0.5, 0.5);

    this.hudContainer.add([
      proctorFrame,
      this.proctorPortrait,
      this.proctorSpeechText,
      this.solutionsText,
      this.turnsText,
      this.ingotsText,
      this.scoreText,
      scrollBtnBg,
      scrollBtnText,
      scrollBtnHit,
      muteBtnBg,
      this.muteBtnText,
      muteBtnHit,
      this.equationBannerBg,
      this.equationBannerText,
      this.guardBtnBg,
      guardIcon,
      guardLabel,
      this.guardCountText,
      this.guardStatusText,
      guardHit,
      this.burnerBtnBg,
      burnerIcon,
      burnerLabel,
      this.burnerCountText,
      burnerHit,
      redrawBtnBg,
      redrawLabel,
      redrawHit,
      this.deckCountText,
      this.handPromptText,
    ]);
  }

  private buildBoardSlots(): void {
    this.boardContainer.removeAll(true);
    this.slotVisuals = [];

    for (let i = 0; i < BOARD_SLOT_COUNT; i++) {
      const container = this.add.container(0, 0);
      const basePlate = this.add.graphics();
      const targetGlow = this.add.graphics();
      const liquidGlow = this.add.graphics();

      const beaker = this.add.sprite(0, 0, 'beaker_solution').setOrigin(0.5, 0.65);
      const burnerSprite = this.add
        .sprite(0, 0, 'bunsen_burner_anim', 0)
        .setOrigin(0.5, 0.68)
        .setVisible(false);
      burnerSprite.play('burner_flicker');

      const acidSprite = this.add.image(0, 0, 'acid_spill').setOrigin(0.5, 0.5).setVisible(false);

      const formulaText = this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#fff6de',
          stroke: '#1f1208',
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      const nameText = this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          color: '#e5d4b3',
          align: 'center',
        })
        .setOrigin(0.5);

      const targetBadge = this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#ffe599',
          backgroundColor: '#2a1b0e',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5);

      const statusBadge = this.add
        .text(0, 0, 'CORRODED (1T)', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#d9ff8f',
          backgroundColor: '#1a3812',
          padding: { x: 6, y: 3 },
        })
        .setOrigin(0.5)
        .setVisible(false);

      const burnerBadge = this.add
        .text(0, 0, '×2 HEAT', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#fff0c2',
          backgroundColor: '#9c420c',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setVisible(false);

      const hitZone = this.add
        .rectangle(0, 0, 170, 220, 0x000000, 0)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => this.handleSlotClick(i));
      hitZone.on('pointerover', () => {
        if (this.screen === 'playing' && !this.busy && (this.selectedHandIndex >= 0 || this.burnerTargetingMode)) {
          this.tweens.add({
            targets: container,
            scale: 1.04,
            duration: 110,
            ease: 'Quad.easeOut',
          });
        }
      });
      hitZone.on('pointerout', () => {
        this.tweens.add({
          targets: container,
          scale: 1,
          duration: 110,
          ease: 'Quad.easeOut',
        });
      });

      container.add([
        basePlate,
        targetGlow,
        liquidGlow,
        beaker,
        burnerSprite,
        acidSprite,
        formulaText,
        nameText,
        targetBadge,
        statusBadge,
        burnerBadge,
        hitZone,
      ]);
      this.boardContainer.add(container);

      this.slotVisuals.push({
        container,
        hitZone,
        basePlate,
        targetGlow,
        liquidGlow,
        beaker,
        acidSprite,
        burnerSprite,
        formulaText,
        nameText,
        targetBadge,
        statusBadge,
        burnerBadge,
      });
    }
  }

  private rebuildHandVisuals(): void {
    this.handContainer.removeAll(true);
    this.handVisuals = [];

    this.playerHand.forEach((metal, idx) => {
      const container = this.add.container(0, 0);
      const bg = this.add.graphics();
      const strip = this.add.image(0, 0, 'metal_strip').setOrigin(0.5, 0.68).setTint(metal.tint);
      const foilSweep = this.add.graphics();

      const symbolText = this.add
        .text(0, 0, metal.symbol, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '28px',
          fontStyle: 'bold',
          color: '#fff8e7',
          stroke: '#1d1208',
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      const nameText = this.add
        .text(0, 0, metal.name, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#f2dec0',
        })
        .setOrigin(0.5);

      const tierLabel =
        metal.tier === 'alkali'
          ? 'ALKALI'
          : metal.tier === 'active'
            ? 'ACTIVE'
            : metal.tier === 'transition'
              ? 'METAL'
              : 'NOBLE';

      const tierText = this.add
        .text(0, 0, tierLabel, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#d4b47c',
        })
        .setOrigin(0.5);

      const hitZone = this.add
        .rectangle(0, 0, 128, 176, 0x000000, 0)
        .setInteractive({ useHandCursor: true, draggable: true });

      const vis: HandCardVisual = {
        container,
        bg,
        foilSweep,
        strip,
        symbolText,
        nameText,
        tierText,
        hitZone,
        baseX: 0,
        baseY: 0,
        cardWidth: 128,
        cardHeight: 176,
        cardIndex: idx,
        shimmerPhase: idx * 0.62,
      };

      let dragMoved = false;
      hitZone.on('pointerdown', () => {
        dragMoved = false;
        soundEngine.unlock();
      });

      hitZone.on('dragstart', () => {
        if (this.screen !== 'playing' || this.busy || this.scrollVisible) return;
        this.burnerTargetingMode = false;
        this.selectedHandIndex = idx;
        container.setDepth(100);
        soundEngine.playCardSelect();
        this.refreshSlotHighlights();
      });

      hitZone.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (this.screen !== 'playing' || this.busy || this.scrollVisible) return;
        if (Math.abs(dragX) > 8 || Math.abs(dragY) > 8) {
          dragMoved = true;
        }
        container.x = vis.baseX + dragX;
        container.y = vis.baseY + dragY;
      });

      hitZone.on('dragend', (pointer: Phaser.Input.Pointer) => {
        container.setDepth(0);
        if (this.screen !== 'playing' || this.busy || this.scrollVisible) {
          this.snapCardBack(vis);
          return;
        }
        if (dragMoved) {
          const targetSlot = this.findSlotAtPoint(pointer.x, pointer.y);
          if (targetSlot >= 0) {
            this.handleSlotClick(targetSlot);
            return;
          }
          this.snapCardBack(vis);
        } else {
          this.selectHandCard(idx);
        }
      });

      container.add([bg, strip, foilSweep, symbolText, nameText, tierText, hitZone]);
      this.handContainer.add(container);
      this.handVisuals.push(vis);
    });
  }

  private snapCardBack(vis: HandCardVisual): void {
    const lifted = vis.cardIndex === this.selectedHandIndex ? -16 : 0;
    this.tweens.add({
      targets: vis.container,
      x: vis.baseX,
      y: vis.baseY + lifted,
      duration: 160,
      ease: 'Back.easeOut',
    });
  }

  private findSlotAtPoint(px: number, py: number): number {
    for (let i = 0; i < this.slotVisuals.length; i++) {
      const sv = this.slotVisuals[i];
      const hw = sv.hitZone.width * 0.56;
      const hh = sv.hitZone.height * 0.56;
      if (
        px >= sv.container.x - hw &&
        px <= sv.container.x + hw &&
        py >= sv.container.y - hh &&
        py <= sv.container.y + hh
      ) {
        return i;
      }
    }
    return -1;
  }

  private buildScrollOverlay(): void {
    this.scrollContainer.removeAll(true);

    const dimmer = this.add
      .rectangle(0, 0, 1280, 720, 0x0a0603, 0.72)
      .setOrigin(0)
      .setInteractive()
      .setName('scrollDimmer');
    dimmer.on('pointerdown', () => this.toggleScroll());

    const panel = this.add.graphics().setName('scrollPanel');
    const title = this.add
      .text(0, 0, 'THE METAL ACTIVITY SERIES', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#2c1808',
      })
      .setOrigin(0.5)
      .setName('scrollTitle');

    const subtitle = this.add
      .text(0, 0, 'A solid metal displaces any metal (or H⁺) ranked BELOW it in aqueous solution.', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        color: '#4f3116',
        align: 'center',
      })
      .setOrigin(0.5)
      .setName('scrollSubtitle');

    const closeBtnBg = this.add.graphics().setName('scrollCloseBg');
    const closeText = this.add
      .text(0, 0, 'Close Scroll', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff4d6',
      })
      .setOrigin(0.5)
      .setName('scrollCloseText');
    const closeHit = this.add
      .rectangle(0, 0, 130, 38, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setName('scrollCloseHit');
    closeHit.on('pointerdown', () => this.toggleScroll());

    this.scrollContainer.add([dimmer, panel, title, subtitle, closeBtnBg, closeText, closeHit]);

    // Series entries
    ACTIVITY_SERIES.forEach((entry, idx) => {
      const chipBg = this.add.graphics().setName(`seriesChipBg_${idx}`);
      const chipText = this.add
        .text(0, 0, `${entry.symbol}\n${entry.name}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: entry.isReference ? '#0d3b54' : '#261407',
          align: 'center',
        })
        .setOrigin(0.5)
        .setName(`seriesChipText_${idx}`);
      this.scrollContainer.add([chipBg, chipText]);
    });

    const arrowLabel = this.add
      .text(0, 0, 'MOST REACTIVE  ──────────────────────────────►  LEAST REACTIVE', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7a3e0a',
      })
      .setOrigin(0.5)
      .setName('scrollArrowLabel');
    this.scrollContainer.add(arrowLabel);
  }

  private buildTitleOverlay(): void {
    this.titleContainer.removeAll(true);

    const backdrop = this.add
      .rectangle(0, 0, 1280, 720, 0x0e0703, 0.56)
      .setOrigin(0)
      .setInteractive()
      .setName('titleBackdrop');

    const plaque = this.add.graphics().setName('titlePlaque');
    const proctorBadge = this.add
      .image(0, 0, 'proctor_portrait')
      .setOrigin(0.5, 0.55)
      .setName('titleProctor');

    const heading = this.add
      .text(0, 0, 'REACTIVITY SHOWDOWN', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#ffdf85',
        stroke: '#241206',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setName('titleHeading');

    const tagline = this.add
      .text(0, 0, 'Guild Chemistry Card Duel  •  Single Replacement & Metal Activity Series', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '17px',
        color: '#f2dec0',
        align: 'center',
      })
      .setOrigin(0.5)
      .setName('titleTagline');

    const rules = this.add
      .text(
        0,
        0,
        'Drop higher-reactivity Metal Strips into the Proctor’s Salt Solutions\nto precipitate gleaming Metallic Ingots and clear all 10 Solutions!',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '16px',
          color: '#e5d0ad',
          align: 'center',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5)
      .setName('titleRules');

    const startBtnBg = this.add.graphics().setName('startBtnBg');
    const startBtnText = this.add
      .text(0, 0, 'START DUEL', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#241205',
      })
      .setOrigin(0.5)
      .setName('startBtnText');

    const startBtnHit = this.add
      .rectangle(0, 0, 240, 56, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setName('startBtnHit');

    startBtnHit.on('pointerdown', () => this.startDuel());
    backdrop.on('pointerdown', () => this.startDuel());

    this.titleContainer.add([
      backdrop,
      plaque,
      proctorBadge,
      heading,
      tagline,
      rules,
      startBtnBg,
      startBtnText,
      startBtnHit,
    ]);
  }

  private buildGameOverOverlay(): void {
    this.gameOverContainer.removeAll(true);

    const backdrop = this.add
      .rectangle(0, 0, 1280, 720, 0x0b0502, 0.76)
      .setOrigin(0)
      .setInteractive()
      .setName('goBackdrop');
    const plaque = this.add.graphics().setName('goPlaque');
    const ingotIcon = this.add.image(0, 0, 'metal_ingot').setOrigin(0.5).setName('goIngot');

    const heading = this.add
      .text(0, 0, 'GUILD VICTORY!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#ffe07d',
        stroke: '#241205',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setName('goHeading');

    const stats = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        color: '#f4e3c1',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5)
      .setName('goStats');

    const replayBtnBg = this.add.graphics().setName('goReplayBg');
    const replayBtnText = this.add
      .text(0, 0, 'PLAY AGAIN', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#241205',
      })
      .setOrigin(0.5)
      .setName('goReplayText');
    const replayBtnHit = this.add
      .rectangle(0, 0, 220, 52, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setName('goReplayHit');
    replayBtnHit.on('pointerdown', () => this.restartDuel());

    this.gameOverContainer.add([
      backdrop,
      plaque,
      ingotIcon,
      heading,
      stats,
      replayBtnBg,
      replayBtnText,
      replayBtnHit,
    ]);
  }

  // ---------- Responsive Layout ----------

  private layoutAll(): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 880;
    this.uiScale = Phaser.Math.Clamp(Math.min(w / 1280, h / 720), 0.58, 1.15);

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Top HUD Bar
    const topH = compact ? 54 : 68;
    const topBarBg = this.hudContainer.getByName('topBarBg') as Phaser.GameObjects.Graphics;
    topBarBg.clear();
    topBarBg.fillStyle(0x180e07, 0.88);
    topBarBg.fillRect(0, 0, w, topH);
    topBarBg.lineStyle(2, 0xc79a4b, 0.85);
    topBarBg.lineBetween(0, topH, w, topH);

    // Proctor portrait (clear of top-left host menu margin on phones)
    const leftSafe = compact ? 56 : 22;
    const pRadius = compact ? 22 : 28;
    const px = leftSafe + pRadius;
    const py = topH / 2 + 2;
    const proctorFrame = this.hudContainer.getByName('proctorFrame') as Phaser.GameObjects.Graphics;
    proctorFrame.clear();
    proctorFrame.fillStyle(0x2d1a0d, 1);
    proctorFrame.fillCircle(px, py, pRadius);
    proctorFrame.lineStyle(2.5, 0xd9ac57, 1);
    proctorFrame.strokeCircle(px, py, pRadius);
    this.proctorPortrait.setPosition(px, py).setScale((pRadius * 2.15) / 512);

    // Proctor speech text
    const speechX = px + pRadius + 12;
    const rightClusterW = compact ? 420 : 590;
    const speechMaxW = Math.max(150, w - speechX - rightClusterW);
    this.proctorSpeechText
      .setPosition(speechX, compact ? 10 : 14)
      .setFontSize(compact ? 12 : 15)
      .setWordWrapWidth(speechMaxW);

    // Right HUD cluster: Buttons + Stats
    const muteW = compact ? 74 : 92;
    const scrollW = compact ? 118 : 148;
    const btnH = compact ? 32 : 36;
    const muteX = w - 14 - muteW / 2;
    const scrollX = muteX - muteW / 2 - 10 - scrollW / 2;

    const muteBtnBg = this.hudContainer.getByName('muteBtnBg') as Phaser.GameObjects.Graphics;
    muteBtnBg.clear();
    muteBtnBg.fillStyle(0x2e1c0f, 1);
    muteBtnBg.fillRoundedRect(muteX - muteW / 2, topH / 2 - btnH / 2, muteW, btnH, 6);
    muteBtnBg.lineStyle(1.5, 0xc79a4b, 0.9);
    muteBtnBg.strokeRoundedRect(muteX - muteW / 2, topH / 2 - btnH / 2, muteW, btnH, 6);
    this.muteBtnText.setPosition(muteX, topH / 2).setFontSize(compact ? 12 : 14);
    (this.hudContainer.getByName('muteBtnHit') as Phaser.GameObjects.Rectangle)
      .setPosition(muteX, topH / 2)
      .setSize(muteW, Math.max(btnH, 44));

    const scrollBtnBg = this.hudContainer.getByName('scrollBtnBg') as Phaser.GameObjects.Graphics;
    scrollBtnBg.clear();
    scrollBtnBg.fillStyle(0xe8c474, 1);
    scrollBtnBg.fillRoundedRect(scrollX - scrollW / 2, topH / 2 - btnH / 2, scrollW, btnH, 6);
    scrollBtnBg.lineStyle(2, 0xfff0c2, 0.9);
    scrollBtnBg.strokeRoundedRect(scrollX - scrollW / 2, topH / 2 - btnH / 2, scrollW, btnH, 6);
    (this.hudContainer.getByName('scrollBtnText') as Phaser.GameObjects.Text)
      .setPosition(scrollX, topH / 2)
      .setFontSize(compact ? 12 : 15);
    (this.hudContainer.getByName('scrollBtnHit') as Phaser.GameObjects.Rectangle)
      .setPosition(scrollX, topH / 2)
      .setSize(scrollW, Math.max(btnH, 44));

    // Stat readouts just left of Scroll button
    const statsRight = scrollX - scrollW / 2 - 14;
    const statFont = compact ? 12 : 15;
    this.scoreText.setFontSize(statFont).setOrigin(1, 0.5).setPosition(statsRight, topH * 0.31);
    this.ingotsText.setFontSize(statFont).setOrigin(1, 0.5).setPosition(statsRight, topH * 0.71);
    this.solutionsText
      .setFontSize(statFont)
      .setOrigin(1, 0.5)
      .setPosition(statsRight - (compact ? 94 : 122), topH * 0.31);
    this.turnsText
      .setFontSize(statFont)
      .setOrigin(1, 0.5)
      .setPosition(statsRight - (compact ? 94 : 122), topH * 0.71);

    // Equation banner position
    const eqY = topH + (compact ? 16 : 24);
    this.equationBannerText.setPosition(w / 2, eqY).setFontSize(compact ? 13 : 17);
    this.redrawEquationBanner();

    // Left Bench Gear Column
    const gearX = compact ? 52 : 76;
    const boardCenterY = topH + (h - topH) * (compact ? 0.36 : 0.38);
    const gearW = compact ? 82 : 104;
    const gearH = compact ? 74 : 96;
    const guardY = boardCenterY - gearH * 0.62;
    const burnerY = boardCenterY + gearH * 0.56;
    const redrawY = burnerY + gearH * 0.5 + (compact ? 26 : 34);

    this.layoutGearButton(
      this.guardBtnBg,
      'guardIcon',
      'guardLabel',
      this.guardCountText,
      this.guardStatusText,
      'guardHit',
      gearX,
      guardY,
      gearW,
      gearH,
      this.acidGuardActive ? 0x1a4966 : 0x24160c,
      this.acidGuardActive ? 0x6ce5ff : 0xc79a4b,
      compact
    );
    this.layoutGearButton(
      this.burnerBtnBg,
      'burnerIcon',
      'burnerLabel',
      this.burnerCountText,
      null,
      'burnerHit',
      gearX,
      burnerY,
      gearW,
      gearH,
      this.burnerTargetingMode ? 0x5c290c : 0x24160c,
      this.burnerTargetingMode ? 0xffb84d : 0xc79a4b,
      compact
    );

    const redrawBtnBg = this.hudContainer.getByName('redrawBtnBg') as Phaser.GameObjects.Graphics;
    const redrawH = compact ? 38 : 46;
    redrawBtnBg.clear();
    redrawBtnBg.fillStyle(0x2b190d, 0.94);
    redrawBtnBg.fillRoundedRect(gearX - gearW / 2, redrawY - redrawH / 2, gearW, redrawH, 8);
    redrawBtnBg.lineStyle(1.5, 0x9e7a43, 0.9);
    redrawBtnBg.strokeRoundedRect(gearX - gearW / 2, redrawY - redrawH / 2, gearW, redrawH, 8);
    (this.hudContainer.getByName('redrawLabel') as Phaser.GameObjects.Text)
      .setPosition(gearX, redrawY)
      .setFontSize(compact ? 11 : 12);
    (this.hudContainer.getByName('redrawHit') as Phaser.GameObjects.Rectangle)
      .setPosition(gearX, redrawY)
      .setSize(gearW, Math.max(redrawH, 44));

    // 4 Board Solution Slots
    const boardLeft = gearX + gearW / 2 + (compact ? 18 : 34);
    const boardRight = w - (compact ? 18 : 42);
    const availBoardW = Math.max(360, boardRight - boardLeft);
    const slotGap = compact ? 12 : 24;
    const slotW = Math.min(compact ? 148 : 206, (availBoardW - slotGap * (BOARD_SLOT_COUNT - 1)) / BOARD_SLOT_COUNT);
    const slotH = compact ? Math.min(148, h * 0.36) : Math.min(238, h * 0.34);
    const totalSlotsW = slotW * BOARD_SLOT_COUNT + slotGap * (BOARD_SLOT_COUNT - 1);
    const startSlotX = boardLeft + (availBoardW - totalSlotsW) / 2 + slotW / 2;

    this.slotVisuals.forEach((sv, idx) => {
      const sx = startSlotX + idx * (slotW + slotGap);
      const sy = boardCenterY + (compact ? 6 : 12);
      sv.container.setPosition(sx, sy);
      sv.hitZone.setSize(slotW, slotH);

      sv.basePlate.clear();
      sv.basePlate.fillStyle(0x21130a, 0.86);
      sv.basePlate.fillRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 12);
      sv.basePlate.lineStyle(2, 0xb88b44, 0.85);
      sv.basePlate.strokeRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 12);

      const beakerScale = (slotH * 0.62) / 318;
      sv.beaker.setPosition(0, -slotH * 0.02).setScale(beakerScale);
      sv.acidSprite.setPosition(0, 0).setScale((slotW * 0.88) / 285);
      sv.burnerSprite.setPosition(slotW * 0.3, slotH * 0.1).setScale((slotH * 0.56) / 340);

      sv.formulaText.setPosition(0, slotH * 0.27).setFontSize(compact ? 17 : 23);
      sv.nameText.setPosition(0, slotH * 0.41).setFontSize(compact ? 10 : 12);
      sv.targetBadge.setOrigin(0, 0.5).setPosition(-slotW * 0.45, -slotH * 0.41).setFontSize(compact ? 10 : 12);
      sv.statusBadge.setPosition(0, 0).setFontSize(compact ? 10 : 12);
      sv.burnerBadge.setOrigin(1, 0.5).setPosition(slotW * 0.45, -slotH * 0.41).setFontSize(compact ? 10 : 11);
    });

    // Player Hand Cards at bottom
    const handAreaY = h - (compact ? 64 : 104);
    const cardW = compact ? Math.min(106, (w - 110) / 5.4) : Math.min(138, (w - 180) / 5.6);
    const cardH = compact ? Math.min(104, h * 0.27) : Math.min(176, h * 0.25);
    const cardGap = compact ? 10 : 18;
    const count = this.handVisuals.length;
    const totalHandW = count * cardW + Math.max(0, count - 1) * cardGap;
    const handStartX = w / 2 - totalHandW / 2 + cardW / 2;

    if (compact) {
      this.deckCountText
        .setOrigin(1, 0.5)
        .setPosition(w - 16, handAreaY - cardH / 2 - 12)
        .setFontSize(12);
    } else {
      this.deckCountText
        .setOrigin(0, 0.5)
        .setPosition(28, handAreaY - cardH / 2 - 16)
        .setFontSize(14);
    }
    this.handPromptText
      .setPosition(w / 2, handAreaY - cardH / 2 - (compact ? 12 : 16))
      .setFontSize(compact ? 12 : 14);

    this.handVisuals.forEach((vis, i) => {
      const cx = handStartX + i * (cardW + cardGap);
      const cy = handAreaY;
      vis.baseX = cx;
      vis.baseY = cy;
      vis.cardWidth = cardW;
      vis.cardHeight = cardH;
      const lifted = i === this.selectedHandIndex ? -16 : 0;
      vis.container.setPosition(cx, cy + lifted);
      vis.hitZone.setSize(cardW, cardH);

      const metal = this.playerHand[i];
      if (metal) {
        this.drawHandCardFrame(vis, metal, i === this.selectedHandIndex);
      }

      const stripScale = (cardH * 0.56) / 320;
      vis.strip.setPosition(0, -cardH * 0.04).setScale(stripScale);
      vis.symbolText.setPosition(0, -cardH * 0.06).setFontSize(compact ? 22 : 30);
      vis.nameText.setPosition(0, cardH * 0.29).setFontSize(compact ? 11 : 14);
      vis.tierText.setPosition(0, -cardH * 0.39).setFontSize(compact ? 9 : 11);
    });

    this.layoutScrollOverlay();
    this.layoutTitleOverlay();
    this.layoutGameOverOverlay();
    this.refreshSlotHighlights();
  }

  private layoutGearButton(
    bg: Phaser.GameObjects.Graphics,
    iconName: string,
    labelName: string,
    countText: Phaser.GameObjects.Text,
    statusText: Phaser.GameObjects.Text | null,
    hitName: string,
    x: number,
    y: number,
    w: number,
    h: number,
    fillColor: number,
    strokeColor: number,
    compact: boolean
  ): void {
    bg.clear();
    bg.fillStyle(fillColor, 0.94);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    bg.lineStyle(2, strokeColor, 0.95);
    bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);

    const icon = this.hudContainer.getByName(iconName) as Phaser.GameObjects.Image;
    const iconSize = compact ? 32 : 44;
    icon.setPosition(x, y - h * 0.16).setScale(iconSize / 256);

    const label = this.hudContainer.getByName(labelName) as Phaser.GameObjects.Text;
    label.setPosition(x, y + h * 0.24).setFontSize(compact ? 10 : 12);

    countText.setPosition(x + w * 0.33, y - h * 0.34).setFontSize(compact ? 11 : 13);
    if (statusText) {
      statusText.setPosition(x, y - h * 0.38).setFontSize(compact ? 9 : 10);
    }

    (this.hudContainer.getByName(hitName) as Phaser.GameObjects.Rectangle)
      .setPosition(x, y)
      .setSize(Math.max(w, 44), Math.max(h, 44));
  }

  private drawHandCardFrame(vis: HandCardVisual, metal: MetalCardDef, selected: boolean): void {
    const w = vis.cardWidth;
    const h = vis.cardHeight;
    vis.bg.clear();
    // Outer shadow
    vis.bg.fillStyle(0x090502, 0.55);
    vis.bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 10);
    // Leather-bound metallic card body
    vis.bg.fillStyle(selected ? 0x3b2612 : 0x26170c, 0.96);
    vis.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    // Metallic foil border
    vis.bg.lineStyle(selected ? 3.5 : 2, selected ? 0xffe478 : metal.foilColor, 1);
    vis.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    // Inner brass hairline
    vis.bg.lineStyle(1, 0xfff2cc, selected ? 0.55 : 0.22);
    vis.bg.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 7);
  }

  private layoutScrollOverlay(): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 880;
    const dimmer = this.scrollContainer.getByName('scrollDimmer') as Phaser.GameObjects.Rectangle;
    dimmer.setSize(w, h);

    const pw = Math.min(w - 36, 900);
    const ph = Math.min(h - 36, compact ? 320 : 410);
    const px = w / 2 - pw / 2;
    const py = h / 2 - ph / 2;

    const panel = this.scrollContainer.getByName('scrollPanel') as Phaser.GameObjects.Graphics;
    panel.clear();
    panel.fillStyle(0xf2e2be, 0.98);
    panel.fillRoundedRect(px, py, pw, ph, 14);
    panel.lineStyle(4, 0x9c6d2c, 1);
    panel.strokeRoundedRect(px, py, pw, ph, 14);
    panel.lineStyle(1.5, 0xc79a4b, 0.8);
    panel.strokeRoundedRect(px + 8, py + 8, pw - 16, ph - 16, 10);

    (this.scrollContainer.getByName('scrollTitle') as Phaser.GameObjects.Text)
      .setPosition(w / 2, py + (compact ? 28 : 40))
      .setFontSize(compact ? 20 : 26);

    (this.scrollContainer.getByName('scrollSubtitle') as Phaser.GameObjects.Text)
      .setPosition(w / 2, py + (compact ? 54 : 74))
      .setFontSize(compact ? 12 : 15)
      .setWordWrapWidth(pw - 44);

    // 2 rows of chips (7 on top, 6 on bottom) for ultra-clean legibility
    const colsTop = 7;
    const chipGap = compact ? 6 : 10;
    const chipW = (pw - 48 - chipGap * (colsTop - 1)) / colsTop;
    const chipH = compact ? 48 : 66;
    const row1Y = py + (compact ? 102 : 142);
    const row2Y = row1Y + chipH + (compact ? 12 : 18);

    ACTIVITY_SERIES.forEach((entry, idx) => {
      const isRow1 = idx < colsTop;
      const col = isRow1 ? idx : idx - colsTop;
      const rowCols = isRow1 ? colsTop : ACTIVITY_SERIES.length - colsTop;
      const rowW = rowCols * chipW + (rowCols - 1) * chipGap;
      const cx = w / 2 - rowW / 2 + col * (chipW + chipGap) + chipW / 2;
      const cy = isRow1 ? row1Y : row2Y;

      const chipBg = this.scrollContainer.getByName(`seriesChipBg_${idx}`) as Phaser.GameObjects.Graphics;
      chipBg.clear();
      chipBg.fillStyle(entry.isReference ? 0xccefff : 0xfff6e0, 1);
      chipBg.fillRoundedRect(cx - chipW / 2, cy - chipH / 2, chipW, chipH, 8);
      chipBg.lineStyle(2, entry.isReference ? 0x2e86ab : 0xb08036, 1);
      chipBg.strokeRoundedRect(cx - chipW / 2, cy - chipH / 2, chipW, chipH, 8);

      const chipText = this.scrollContainer.getByName(`seriesChipText_${idx}`) as Phaser.GameObjects.Text;
      chipText.setPosition(cx, cy).setFontSize(compact ? 11 : 14);
    });

    (this.scrollContainer.getByName('scrollArrowLabel') as Phaser.GameObjects.Text)
      .setPosition(w / 2, row2Y + chipH / 2 + (compact ? 22 : 30))
      .setFontSize(compact ? 11 : 13);

    const closeY = py + ph - (compact ? 28 : 38);
    const closeBg = this.scrollContainer.getByName('scrollCloseBg') as Phaser.GameObjects.Graphics;
    closeBg.clear();
    closeBg.fillStyle(0x522e12, 1);
    closeBg.fillRoundedRect(w / 2 - 68, closeY - 18, 136, 36, 8);
    closeBg.lineStyle(1.5, 0xe8c474, 1);
    closeBg.strokeRoundedRect(w / 2 - 68, closeY - 18, 136, 36, 8);
    (this.scrollContainer.getByName('scrollCloseText') as Phaser.GameObjects.Text).setPosition(w / 2, closeY);
    (this.scrollContainer.getByName('scrollCloseHit') as Phaser.GameObjects.Rectangle)
      .setPosition(w / 2, closeY)
      .setSize(144, 44);
  }

  private layoutTitleOverlay(): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 880;
    (this.titleContainer.getByName('titleBackdrop') as Phaser.GameObjects.Rectangle).setSize(w, h);

    const pw = Math.min(w - 36, 680);
    const ph = Math.min(h - 32, compact ? 320 : 410);
    const px = w / 2 - pw / 2;
    const py = h / 2 - ph / 2;

    const plaque = this.titleContainer.getByName('titlePlaque') as Phaser.GameObjects.Graphics;
    plaque.clear();
    plaque.fillStyle(0x1f1209, 0.94);
    plaque.fillRoundedRect(px, py, pw, ph, 16);
    plaque.lineStyle(3, 0xd9ac57, 1);
    plaque.strokeRoundedRect(px, py, pw, ph, 16);
    plaque.lineStyle(1, 0xfff0c2, 0.45);
    plaque.strokeRoundedRect(px + 8, py + 8, pw - 16, ph - 16, 12);

    const proctor = this.titleContainer.getByName('titleProctor') as Phaser.GameObjects.Image;
    proctor.setPosition(w / 2, py + (compact ? 54 : 74)).setScale(compact ? 0.17 : 0.24);

    (this.titleContainer.getByName('titleHeading') as Phaser.GameObjects.Text)
      .setPosition(w / 2, py + (compact ? 116 : 156))
      .setFontSize(compact ? 30 : 44);

    (this.titleContainer.getByName('titleTagline') as Phaser.GameObjects.Text)
      .setPosition(w / 2, py + (compact ? 150 : 202))
      .setFontSize(compact ? 13 : 16)
      .setWordWrapWidth(pw - 40);

    (this.titleContainer.getByName('titleRules') as Phaser.GameObjects.Text)
      .setPosition(w / 2, py + (compact ? 198 : 262))
      .setFontSize(compact ? 12 : 16)
      .setWordWrapWidth(pw - 48);

    const btnY = py + ph - (compact ? 44 : 56);
    const btnW = compact ? 190 : 230;
    const btnH = compact ? 44 : 54;
    const btnBg = this.titleContainer.getByName('startBtnBg') as Phaser.GameObjects.Graphics;
    btnBg.clear();
    btnBg.fillStyle(0xf0c254, 1);
    btnBg.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
    btnBg.lineStyle(2.5, 0xfff4cc, 1);
    btnBg.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);

    (this.titleContainer.getByName('startBtnText') as Phaser.GameObjects.Text)
      .setPosition(w / 2, btnY)
      .setFontSize(compact ? 19 : 23);
    (this.titleContainer.getByName('startBtnHit') as Phaser.GameObjects.Rectangle)
      .setPosition(w / 2, btnY)
      .setSize(btnW, Math.max(btnH, 48));
  }

  private layoutGameOverOverlay(): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 880;
    (this.gameOverContainer.getByName('goBackdrop') as Phaser.GameObjects.Rectangle).setSize(w, h);

    const pw = Math.min(w - 36, 560);
    const ph = Math.min(h - 32, compact ? 300 : 380);
    const px = w / 2 - pw / 2;
    const py = h / 2 - ph / 2;

    const plaque = this.gameOverContainer.getByName('goPlaque') as Phaser.GameObjects.Graphics;
    plaque.clear();
    plaque.fillStyle(0x1f1209, 0.96);
    plaque.fillRoundedRect(px, py, pw, ph, 16);
    plaque.lineStyle(3, 0xe3b859, 1);
    plaque.strokeRoundedRect(px, py, pw, ph, 16);

    (this.gameOverContainer.getByName('goIngot') as Phaser.GameObjects.Image)
      .setPosition(w / 2, py + (compact ? 48 : 66))
      .setScale(compact ? 0.25 : 0.34);

    (this.gameOverContainer.getByName('goHeading') as Phaser.GameObjects.Text)
      .setPosition(w / 2, py + (compact ? 98 : 132))
      .setFontSize(compact ? 28 : 40);

    (this.gameOverContainer.getByName('goStats') as Phaser.GameObjects.Text)
      .setPosition(w / 2, py + (compact ? 172 : 226))
      .setFontSize(compact ? 14 : 18);

    const btnY = py + ph - (compact ? 42 : 54);
    const btnW = compact ? 180 : 216;
    const btnH = compact ? 44 : 50;
    const btnBg = this.gameOverContainer.getByName('goReplayBg') as Phaser.GameObjects.Graphics;
    btnBg.clear();
    btnBg.fillStyle(0xf0c254, 1);
    btnBg.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
    btnBg.lineStyle(2, 0xfff4cc, 1);
    btnBg.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);

    (this.gameOverContainer.getByName('goReplayText') as Phaser.GameObjects.Text)
      .setPosition(w / 2, btnY)
      .setFontSize(compact ? 18 : 22);
    (this.gameOverContainer.getByName('goReplayHit') as Phaser.GameObjects.Rectangle)
      .setPosition(w / 2, btnY)
      .setSize(btnW, Math.max(btnH, 48));
  }

  // ---------- Interactive Gameplay Actions ----------

  private selectHandCard(index: number): void {
    if (this.screen !== 'playing' || this.busy || this.scrollVisible) return;
    soundEngine.unlock();
    soundEngine.playCardSelect();
    this.burnerTargetingMode = false;
    this.selectedHandIndex = this.selectedHandIndex === index ? -1 : index;
    this.refreshUI();
  }

  private toggleBurnerMode(): void {
    if (this.screen !== 'playing' || this.busy || this.scrollVisible) return;
    soundEngine.unlock();
    if (this.burnerCharges <= 0) {
      this.setProctorSpeech('No Bunsen Burner fuel left for this duel.');
      return;
    }
    soundEngine.playCardSelect();
    this.burnerTargetingMode = !this.burnerTargetingMode;
    if (this.burnerTargetingMode) {
      this.selectedHandIndex = -1;
      this.setProctorSpeech('Select any active Solution Beaker to ignite a ×2 Bunsen Burner!');
    }
    this.refreshUI();
  }

  private cycleHand(): void {
    if (this.screen !== 'playing' || this.busy || this.scrollVisible) return;
    if (this.playerDeck.length === 0) {
      this.setProctorSpeech('Your reactivity deck has no fresh strips to cycle!');
      return;
    }
    soundEngine.unlock();
    soundEngine.playCardDraw();
    // Put current hand back at bottom of deck and draw fresh cards
    this.playerDeck.push(...this.playerHand);
    this.playerHand = [];
    this.selectedHandIndex = -1;
    this.burnerTargetingMode = false;
    this.drawUpToHandLimit();
    this.turnsLeft = Math.max(0, this.turnsLeft - 1);
    this.turnNumber++;
    this.rebuildHandVisuals();
    this.layoutAll();
    this.setProctorSpeech('Hand cycled for fresh metal strips (-1 Turn).');
    this.refreshUI();
    this.checkEndConditions();
  }

  private handleSlotClick(slotIndex: number): void {
    if (this.screen !== 'playing' || this.busy || this.scrollVisible) return;
    const slot = this.boardSlots[slotIndex];
    if (!slot || !slot.solution) return;

    if (this.burnerTargetingMode) {
      this.placeBurnerOnSlot(slotIndex);
      return;
    }

    if (slot.acidTurns > 0) {
      soundEngine.playAcidSizzle();
      this.setProctorSpeech('That slot is locked by an Acid Spill! Use Corrosion Guard or wait 1 turn.');
      this.cameras.main.shake(90, 0.0025);
      return;
    }

    if (this.selectedHandIndex < 0 || this.selectedHandIndex >= this.playerHand.length) {
      this.setProctorSpeech('Select a Metal Strip from your hand first, then click a Solution Beaker.');
      return;
    }

    this.executeReaction(this.selectedHandIndex, slotIndex);
  }

  private executeReaction(handIndex: number, slotIndex: number): void {
    const metal = this.playerHand[handIndex];
    const slot = this.boardSlots[slotIndex];
    if (!metal || !slot || !slot.solution) return;

    this.busy = true;
    const solution = slot.solution;
    const boosted = this.isSlotBurnerBoosted(slotIndex);
    const result = evaluateDisplacement(metal, solution, this.streak, boosted);

    const cardVis = this.handVisuals[handIndex];
    const slotVis = this.slotVisuals[slotIndex];

    // Animate metal strip plunging into beaker
    const flyingStrip = this.add
      .image(cardVis.container.x, cardVis.container.y, 'metal_strip')
      .setScale(cardVis.strip.scaleX)
      .setTint(metal.tint);
    this.fxContainer.add(flyingStrip);
    cardVis.container.setVisible(false);

    this.tweens.add({
      targets: flyingStrip,
      x: slotVis.container.x,
      y: slotVis.container.y - 16,
      angle: 18,
      scale: cardVis.strip.scaleX * 0.82,
      duration: 240,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        flyingStrip.destroy();
        if (result.valid) {
          this.handleValidReaction(handIndex, slotIndex, result);
        } else {
          this.handleInvalidReaction(handIndex, slotIndex, result);
        }
      },
    });
  }

  private handleValidReaction(
    handIndex: number,
    slotIndex: number,
    result: ReturnType<typeof evaluateDisplacement>
  ): void {
    const slot = this.boardSlots[slotIndex];
    const sv = this.slotVisuals[slotIndex];

    this.validPlays++;
    this.streak++;
    this.score += result.scoreGained;
    this.ingotsClaimed++;
    this.turnsLeft = Math.max(0, this.turnsLeft - 1);
    this.turnNumber++;

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      saveBestScore(this.bestScore);
    }

    soundEngine.playPrecipitation(result.burnerBoosted);

    // Play animated beaker precipitation spritesheet!
    const precipScale = (sv.hitZone.height * 0.62) / 318;
    sv.beaker.setTexture('beaker_precip_anim', 0).setScale(precipScale * 0.84);
    sv.beaker.play('beaker_precipitate');

    // Immediately reflect updated stats in HUD
    this.scoreText.setText(`Score: ${this.score}`);
    this.ingotsText.setText(`Ingots: ${this.ingotsClaimed}`);
    this.turnsText.setText(`Turns: ${this.turnsLeft}`);
    this.turnsText.setColor(this.turnsLeft <= 4 ? '#ff8470' : '#ffd97d');

    // Brilliant gold & silver crystal light bursts + rising bubbles
    this.spawnCrystalLightBurst(sv.container.x, sv.container.y, result.solution.ingotTint, result.burnerBoosted);

    // Claim gleaming pure metallic ingot flying up to Ingots counter
    const ingot = this.add
      .image(sv.container.x, sv.container.y - 12, 'metal_ingot')
      .setScale(0.1)
      .setTint(result.solution.ingotTint);
    this.fxContainer.add(ingot);

    this.tweens.add({
      targets: ingot,
      scale: 0.34,
      y: sv.container.y - 68,
      duration: 280,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: ingot,
          x: this.ingotsText.x - 40,
          y: this.ingotsText.y,
          scale: 0.14,
          alpha: 0.2,
          duration: 420,
          ease: 'Cubic.easeIn',
          onComplete: () => ingot.destroy(),
        });
      },
    });

    // Floating score popup
    const bonusTags: string[] = [];
    if (result.precisionBonus) bonusTags.push('PRECISION +75');
    if (result.burnerBoosted) bonusTags.push('×2 BURNER');
    const popLabel = `+${result.scoreGained}${bonusTags.length ? `\n${bonusTags.join(' • ')}` : ''}`;
    this.spawnFloatingText(sv.container.x, sv.container.y - 44, popLabel, '#ffe57f');

    this.showEquationBanner(result.equation, '#ffe599');
    this.setProctorSpeech(result.reason);

    // Remove played metal card and clear solution slot
    this.playerHand.splice(handIndex, 1);
    this.selectedHandIndex = -1;
    slot.solution = null;

    this.time.delayedCall(780, () => {
      sv.beaker.stop();
      sv.beaker.setTexture('beaker_solution');
      this.finishPlayerTurn();
    });
  }

  private handleInvalidReaction(
    handIndex: number,
    slotIndex: number,
    result: ReturnType<typeof evaluateDisplacement>
  ): void {
    const sv = this.slotVisuals[slotIndex];

    this.invalidPlays++;
    this.streak = 0;
    // Proctor penalty: loses the turn + 1 penalty turn!
    this.turnsLeft = Math.max(0, this.turnsLeft - 2);
    this.turnNumber++;

    soundEngine.playInvalidFizzle();
    this.cameras.main.shake(140, 0.0045);

    // Gray smoke fizzle particles
    const puff = this.add.particles(sv.container.x, sv.container.y - 10, 'fx_smoke', {
      speed: { min: 25, max: 80 },
      angle: { min: 210, max: 330 },
      scale: { start: 0.5, end: 1.4 },
      alpha: { start: 0.7, end: 0 },
      lifespan: 650,
      quantity: 12,
      emitting: false,
    });
    this.fxContainer.add(puff);
    puff.explode(12);
    this.time.delayedCall(700, () => puff.destroy());

    this.spawnFloatingText(sv.container.x, sv.container.y - 36, 'NO REACTION!\n-1 Penalty Turn', '#ff8c7a');
    this.showEquationBanner(result.equation, '#ff9482');
    this.setProctorSpeech(`Penalty! ${result.reason}`);

    // Wasted metal card is discarded
    this.playerHand.splice(handIndex, 1);
    this.selectedHandIndex = -1;

    this.time.delayedCall(620, () => {
      this.finishPlayerTurn();
    });
  }

  private finishPlayerTurn(): void {
    // Draw replacement metal card(s)
    this.drawUpToHandLimit();
    this.rebuildHandVisuals();

    // Check immediate Victory before Proctor refills
    if (this.checkEndConditions()) {
      this.busy = false;
      this.layoutAll();
      this.refreshUI();
      return;
    }

    // Proctor's Turn: tick hazards/burners, refill empty slots, occasional Acid Spill
    this.proctorTurnCounter++;
    for (const s of this.boardSlots) {
      if (s.acidTurns > 0) s.acidTurns--;
      if (s.burnerTurns > 0) s.burnerTurns--;
      if (!s.solution && this.proctorDeck.length > 0) {
        s.solution = this.proctorDeck.shift() ?? null;
      }
    }

    // Every 3 turns, Guild Proctor splashes an Acid Spill on a random active slot
    if (this.proctorTurnCounter % 3 === 0) {
      const candidates = this.boardSlots.filter((s) => s.solution !== null && s.acidTurns === 0);
      if (candidates.length > 0) {
        if (this.acidGuardActive) {
          this.acidGuardActive = false;
          soundEngine.playGuardShield();
          this.setProctorSpeech('Your Corrosion Guard deflected my Acid Spill!');
          this.showEquationBanner('Corrosion Guard Blocked Incoming Acid Spill!', '#7ee8fa');
        } else {
          const victim = candidates[Math.floor(Math.random() * candidates.length)];
          victim.acidTurns = 1;
          soundEngine.playAcidSizzle();
          const sv = this.slotVisuals[victim.index];
          this.spawnBurst(sv.container.x, sv.container.y, 0x82e635, 16);
          this.setProctorSpeech(`Acid Spill! ${victim.solution?.formula} is corroded and locked for 1 turn.`);
        }
      }
    }

    this.busy = false;
    this.layoutAll();
    this.refreshUI();
    this.checkEndConditions();
  }

  private checkEndConditions(): boolean {
    const activeCount = this.boardSlots.filter((s) => s.solution !== null).length;
    const totalRemaining = this.proctorDeck.length + activeCount;

    if (totalRemaining === 0) {
      this.endDuel(true);
      return true;
    }

    if (this.turnsLeft <= 0 || (this.playerHand.length === 0 && this.playerDeck.length === 0)) {
      this.endDuel(false);
      return true;
    }

    return false;
  }

  private endDuel(didWin: boolean): void {
    this.screen = 'gameover';
    this.victory = didWin;
    this.busy = false;
    this.selectedHandIndex = -1;
    this.burnerTargetingMode = false;

    if (didWin) {
      // Bonus for unused turns
      const turnBonus = this.turnsLeft * 50;
      this.score += turnBonus;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }
      // Celebratory gold crystal shower
      this.spawnCrystalLightBurst(this.viewW * 0.35, this.viewH * 0.42, 0xffd95e, true);
      this.spawnCrystalLightBurst(this.viewW * 0.65, this.viewH * 0.42, 0xe8f4ff, true);
    }

    soundEngine.playFanfare(didWin);

    const totalAttempts = Math.max(1, this.validPlays + this.invalidPlays);
    const accuracy = Math.round((this.validPlays / totalAttempts) * 100);
    const grade = !didWin
      ? 'C'
      : accuracy >= 90 && this.turnsLeft >= 4
        ? 'S'
        : accuracy >= 75
          ? 'A'
          : 'B';

    const heading = this.gameOverContainer.getByName('goHeading') as Phaser.GameObjects.Text;
    heading.setText(didWin ? 'GUILD VICTORY!' : 'DUEL EXPIRED');
    heading.setColor(didWin ? '#ffe07d' : '#ff9982');

    const stats = this.gameOverContainer.getByName('goStats') as Phaser.GameObjects.Text;
    stats.setText(
      [
        `Final Score: ${this.score}   •   Best: ${this.bestScore}`,
        `Ingots Claimed: ${this.ingotsClaimed} / ${TOTAL_SOLUTIONS}   •   Guild Rank: ${grade}`,
        `Reaction Accuracy: ${accuracy}% (${this.validPlays} Valid / ${this.invalidPlays} Fizzled)`,
        didWin
          ? 'All rival salt solutions displaced! The Guild honors your mastery.'
          : 'The Proctor’s hourglass ran dry. Review the Reactivity Scroll and try again!',
      ].join('\n')
    );

    this.gameOverContainer.setVisible(true);
    this.layoutGameOverOverlay();
  }

  // ---------- Visual Feedback & Refresh ----------

  private refreshUI(): void {
    const activeCount = this.boardSlots.filter((s) => s.solution !== null).length;
    const remaining = this.proctorDeck.length + activeCount;

    this.solutionsText.setText(`Solutions: ${remaining}/${TOTAL_SOLUTIONS}`);
    this.turnsText.setText(`Turns: ${this.turnsLeft}`);
    this.turnsText.setColor(this.turnsLeft <= 4 ? '#ff8470' : '#ffd97d');
    this.ingotsText.setText(`Ingots: ${this.ingotsClaimed}`);
    this.scoreText.setText(`Score: ${this.score}`);
    this.deckCountText.setText(`Metal Deck: ${this.playerDeck.length}`);

    this.guardCountText.setText(`×${this.guardCharges}`);
    this.guardStatusText.setText(this.acidGuardActive ? 'ARMED' : '');
    this.burnerCountText.setText(`×${this.burnerCharges}`);

    if (this.burnerTargetingMode) {
      this.handPromptText.setText('Click any active Solution Beaker to ignite a ×2 Bunsen Burner');
    } else if (this.selectedHandIndex >= 0 && this.playerHand[this.selectedHandIndex]) {
      const m = this.playerHand[this.selectedHandIndex];
      this.handPromptText.setText(`Selected ${m.name} (${m.symbol}) — Click a Solution Beaker to react!`);
    } else {
      const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
      this.handPromptText.setText(
        isTouch
          ? 'Tap or drag a Metal Strip onto a Solution Beaker'
          : 'Click or drag a Metal Strip onto a Solution Beaker (Tab: Reactivity Scroll)'
      );
    }

    // Update board slots
    this.boardSlots.forEach((slot, idx) => {
      const sv = this.slotVisuals[idx];
      if (!sv) return;
      const hasSol = slot.solution !== null;
      sv.beaker.setVisible(hasSol);
      sv.formulaText.setVisible(hasSol);
      sv.nameText.setVisible(hasSol);
      sv.targetBadge.setVisible(hasSol);
      sv.acidSprite.setVisible(hasSol && slot.acidTurns > 0);
      sv.statusBadge.setVisible(hasSol && slot.acidTurns > 0);
      sv.burnerSprite.setVisible(hasSol && slot.burnerTurns > 0);
      sv.burnerBadge.setVisible(hasSol && this.isSlotBurnerBoosted(idx));

      sv.liquidGlow.clear();
      if (hasSol && slot.solution) {
        sv.formulaText.setText(slot.solution.formula);
        sv.nameText.setText(slot.solution.name);
        sv.targetBadge.setText(
          slot.solution.isAcid
            ? `Displace: H⁺`
            : `Displace: ${slot.solution.targetSymbol}`
        );
        sv.beaker.setTint(Phaser.Display.Color.Interpolate.ColorWithColor(
          Phaser.Display.Color.ValueToColor(0xffffff),
          Phaser.Display.Color.ValueToColor(slot.solution.liquidTint),
          100,
          48
        ).color);

        // Luminous colored solution glow behind glass beaker
        const glowR = sv.hitZone.width * 0.34;
        sv.liquidGlow.fillStyle(slot.solution.liquidTint, 0.24);
        sv.liquidGlow.fillCircle(0, 6, glowR);
      }
    });

    // Update hand card frames & lift
    this.handVisuals.forEach((vis, i) => {
      const metal = this.playerHand[i];
      if (!metal) return;
      const selected = i === this.selectedHandIndex;
      this.drawHandCardFrame(vis, metal, selected);
      this.tweens.add({
        targets: vis.container,
        y: vis.baseY + (selected ? -16 : 0),
        duration: 130,
        ease: 'Quad.easeOut',
      });
    });

    this.refreshSlotHighlights();
  }

  private refreshSlotHighlights(): void {
    const showTarget = this.screen === 'playing' && !this.busy && (this.selectedHandIndex >= 0 || this.burnerTargetingMode);
    this.boardSlots.forEach((slot, idx) => {
      const sv = this.slotVisuals[idx];
      if (!sv) return;
      sv.targetGlow.clear();
      if (!slot.solution) return;

      const w = sv.hitZone.width;
      const h = sv.hitZone.height;
      if (slot.acidTurns > 0) {
        sv.targetGlow.lineStyle(3, 0x7be038, 0.9);
        sv.targetGlow.strokeRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 13);
      } else if (showTarget) {
        const col = this.burnerTargetingMode ? 0xffaa33 : 0xffe478;
        sv.targetGlow.lineStyle(3, col, 0.9);
        sv.targetGlow.strokeRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 14);
      }
    });
  }

  private setProctorSpeech(msg: string): void {
    this.proctorSpeechText.setText(`Proctor: "${msg}"`);
  }

  private showEquationBanner(text: string, color: string): void {
    this.equationBannerText.setText(text).setColor(color).setAlpha(1);
    this.redrawEquationBanner();
  }

  private redrawEquationBanner(): void {
    this.equationBannerBg.clear();
    const txt = this.equationBannerText.text;
    if (!txt) return;
    const padX = 18;
    const padY = 6;
    const bw = Math.min(this.viewW - 40, this.equationBannerText.width + padX * 2);
    const bh = this.equationBannerText.height + padY * 2;
    this.equationBannerBg.fillStyle(0x1a0e06, 0.88);
    this.equationBannerBg.fillRoundedRect(
      this.equationBannerText.x - bw / 2,
      this.equationBannerText.y - bh / 2,
      bw,
      bh,
      8
    );
    this.equationBannerBg.lineStyle(1.5, 0xd9ac57, 0.8);
    this.equationBannerBg.strokeRoundedRect(
      this.equationBannerText.x - bw / 2,
      this.equationBannerText.y - bh / 2,
      bw,
      bh,
      8
    );
  }

  private spawnCrystalLightBurst(x: number, y: number, ingotTint: number, boosted: boolean): void {
    // Expanding golden & silver foil light rings
    const ring1 = this.add.circle(x, y, 14, 0xfff3b0, 0.55).setStrokeStyle(3, 0xffd84d, 1);
    const ring2 = this.add.circle(x, y, 10, 0xffffff, 0.35).setStrokeStyle(2, 0xe8f4ff, 0.95);
    this.fxContainer.add([ring1, ring2]);

    this.tweens.add({
      targets: ring1,
      radius: boosted ? 115 : 88,
      alpha: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
      onComplete: () => ring1.destroy(),
    });
    this.tweens.add({
      targets: ring2,
      radius: boosted ? 90 : 66,
      alpha: 0,
      duration: 420,
      delay: 70,
      ease: 'Cubic.easeOut',
      onComplete: () => ring2.destroy(),
    });

    // Gold & silver crystal sparkle burst
    const sparks = this.add.particles(x, y, 'fx_spark', {
      speed: { min: 70, max: boosted ? 240 : 180 },
      angle: { min: 0, max: 360 },
      scale: { start: boosted ? 0.95 : 0.72, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 450, max: 820 },
      tint: [0xffe066, 0xffffff, 0xe3f2ff, ingotTint],
      blendMode: 'ADD',
      emitting: false,
    });
    this.fxContainer.add(sparks);
    sparks.explode(boosted ? 36 : 24);

    // Rising effervescent beaker bubbles
    const bubbles = this.add.particles(x, y + 10, 'fx_bubble', {
      x: { min: -28, max: 28 },
      speedY: { min: -130, max: -55 },
      speedX: { min: -18, max: 18 },
      scale: { start: 0.45, end: 0.85 },
      alpha: { start: 0.9, end: 0 },
      lifespan: 720,
      tint: [0xffffff, 0xc7f0ff, 0xffe9a3],
      emitting: false,
    });
    this.fxContainer.add(bubbles);
    bubbles.explode(16);

    this.time.delayedCall(900, () => {
      sparks.destroy();
      bubbles.destroy();
    });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    const p = this.add.particles(x, y, 'fx_spark', {
      speed: { min: 55, max: 150 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 520,
      tint: [color, 0xffffff],
      blendMode: 'ADD',
      emitting: false,
    });
    this.fxContainer.add(p);
    p.explode(count);
    this.time.delayedCall(600, () => p.destroy());
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const t = this.add
      .text(x, y, message, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color,
        stroke: '#1c0f06',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5);
    this.fxContainer.add(t);

    this.tweens.add({
      targets: t,
      y: y - 54,
      alpha: 0,
      duration: 1150,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }
}
