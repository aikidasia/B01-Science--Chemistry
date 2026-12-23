import Phaser from 'phaser';
import {
  ALARM_THRESHOLD,
  DECK_Y,
  LOWER_NODE_Y,
  MAGNESIUM_DURATION,
  NODE_INTERACT_RADIUS,
  PIER_SNAP_RADIUS,
  PIER_X,
  PLAYER_RAPPEL_SPEED,
  PLAYER_RUN_SPEED,
  RADAR_RANGES,
  RADAR_UPGRADE_COSTS,
  REDOX_INFO,
  SEALANT_COOLDOWN,
  SEALANT_DURATION,
  SEALANT_SLOW_FACTOR,
  SONAR_COOLDOWN,
  SONAR_MAX_RADIUS,
  SONAR_REVEAL_DURATION,
  UPPER_NODE_Y,
  WAVES,
  WATER_Y,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  ZINC_DURATION,
} from '../config';
import {
  AnimMeta,
  BridgeNode,
  ElectronParticle,
  GameScreen,
  RogueBarge,
  SaveRecord,
  SonarPulse,
} from '../types';
import { audioManager } from '../audio';
import { registerAutoSave, saveRecords, setTouchGamepad } from '../platform';

interface HudRefs {
  container: Phaser.GameObjects.Container;
  integrityBarBg: Phaser.GameObjects.Rectangle;
  integrityBarFill: Phaser.GameObjects.Rectangle;
  integrityText: Phaser.GameObjects.Text;
  waveText: Phaser.GameObjects.Text;
  scoreText: Phaser.GameObjects.Text;
  radarGfx: Phaser.GameObjects.Graphics;
  bannerBg: Phaser.GameObjects.Rectangle;
  bannerText: Phaser.GameObjects.Text;
  readoutBg: Phaser.GameObjects.Rectangle;
  readoutTitle: Phaser.GameObjects.Text;
  readoutEq: Phaser.GameObjects.Text;
  readoutAdvice: Phaser.GameObjects.Text;
  muteBtn: Phaser.GameObjects.Rectangle;
  muteLabel: Phaser.GameObjects.Text;
  actionButtons: {
    key: string;
    bg: Phaser.GameObjects.Rectangle;
    label: Phaser.GameObjects.Text;
    sub: Phaser.GameObjects.Text;
  }[];
  endContainer?: Phaser.GameObjects.Container;
}

export class GameScene extends Phaser.Scene {
  private screenState: GameScreen = 'playing';
  private score = 0;
  private credits = 0;
  private highScore = 0;
  private bestWave = 1;
  private waveIndex = 0;
  private waveTimeLeft = WAVES[0].duration;
  private integrity = 100;
  private radarLevel = 1;
  private sonarCooldown = 0;
  private sonarRevealTimer = 0;
  private sealantCooldown = 0;
  private fogDensity = 0.08;
  private corrosionSpawnTimer = 2.0;
  private bargeSpawnTimer = 14.0;
  private nextBargeId = 1;
  private nodesRepaired = 0;
  private elapsed = 0;
  private bannerTimer = 0;
  private lightningAlpha = 0;

  // Player state
  private player!: Phaser.GameObjects.Sprite;
  private playerX: number = PIER_X[1];
  private playerY: number = DECK_Y;
  private playerFacing: 1 | -1 = 1;
  private rappelling = false;
  private rappelPierIndex = 1;
  private actionLockTimer = 0;
  private stunTimer = 0;
  private currentAnim = '';
  private animMetas = new Map<string, AnimMeta>();
  private hasVideoAnims = false;

  // World container & dedicated 1:1 UI camera
  private worldContainer!: Phaser.GameObjects.Container;
  private uiCam!: Phaser.Cameras.Scene2D.Camera;
  private skyTile!: Phaser.GameObjects.TileSprite;
  private oceanTile!: Phaser.GameObjects.TileSprite;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private ropeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private fogGfx!: Phaser.GameObjects.Graphics;

  // Entities
  private nodes: BridgeNode[] = [];
  private anodeSprites = new Map<number, Phaser.GameObjects.Image>();
  private nodeLabels = new Map<number, Phaser.GameObjects.Text>();
  private barges: RogueBarge[] = [];
  private sonarPulses: SonarPulse[] = [];
  private electrons: ElectronParticle[] = [];
  private floatingTexts: { obj: Phaser.GameObjects.Text; vy: number; life: number }[] = [];

  // Input
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private activeNodeId: number | null = null;
  private hud!: HudRefs;
  private unsubAutoSave?: () => void;
  private paused = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(): void {
    this.screenState = 'playing';
    this.score = 0;
    this.credits = 0;
    this.waveIndex = 0;
    this.waveTimeLeft = WAVES[0].duration;
    this.integrity = 100;
    this.radarLevel = 1;
    this.sonarCooldown = 0;
    this.sonarRevealTimer = 0;
    this.sealantCooldown = 0;
    this.fogDensity = WAVES[0].fogTarget;
    this.corrosionSpawnTimer = 1.6;
    this.bargeSpawnTimer = 18;
    this.nextBargeId = 1;
    this.nodesRepaired = 0;
    this.elapsed = 0;
    this.bannerTimer = 0;
    this.lightningAlpha = 0;
    this.playerX = PIER_X[1];
    this.playerY = DECK_Y;
    this.playerFacing = 1;
    this.rappelling = false;
    this.rappelPierIndex = 1;
    this.actionLockTimer = 0;
    this.stunTimer = 0;
    this.currentAnim = '';
    this.activeNodeId = null;
    this.nodes = [];
    this.anodeSprites.clear();
    this.nodeLabels.clear();
    this.barges = [];
    this.sonarPulses = [];
    this.electrons = [];
    this.floatingTexts = [];
    this.paused = false;
  }

  create(): void {
    const rec = (this.registry.get('records') as SaveRecord | undefined) ?? {
      schemaVersion: 1,
      highScore: 0,
      bestWave: 1,
      muted: false,
    };
    this.highScore = rec.highScore;
    this.bestWave = rec.bestWave;

    setTouchGamepad(true);
    audioManager.unlockAndStartBgm(this);
    this.cameras.main.setBackgroundColor('#0b141c');

    this.animMetas.clear();
    for (const anim of ['engineer_idle', 'engineer_run', 'engineer_climb', 'engineer_action', 'engineer_hurt']) {
      const meta = this.cache.json.get(`${anim}__anims`) as AnimMeta | undefined;
      if (meta) this.animMetas.set(anim, meta);
    }
    this.hasVideoAnims = this.anims.exists('engineer_idle');

    // Root world container so uiCam can cleanly ignore all world objects
    this.worldContainer = this.add.container(0, 0);

    // 1. Stormy sky backdrop (oversized so zooming out on narrow screens never shows black gaps)
    this.skyTile = this.add
      .tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH + 1400, WORLD_HEIGHT + 400, 'sky_storm');
    this.worldContainer.add(this.skyTile);

    // 2. Bridge piers & girder spans
    for (let i = 0; i < PIER_X.length; i++) {
      const px = PIER_X[i];
      const pier = this.add.image(px, 396, 'pier_column').setDisplaySize(138, 330);
      const stencil = this.add
        .text(px, DECK_Y + 52, `PIER 0${i + 1}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#94a3b8',
          backgroundColor: '#0b1620cc',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5);
      this.worldContainer.add([pier, stencil]);
    }

    for (let x = 160; x < WORLD_WIDTH + 160; x += 380) {
      const span = this.add.image(x, DECK_Y + 34, 'girder_span').setDisplaySize(390, 96);
      this.worldContainer.add(span);
    }

    // 3. World-space graphics for node highlights & rust
    this.worldGfx = this.add.graphics();
    this.worldContainer.add(this.worldGfx);

    // 4. Create 10 bridge inspection nodes
    let idCounter = 0;
    for (let p = 0; p < PIER_X.length; p++) {
      const px = PIER_X[p];
      const tiers: Array<{ tier: 'upper' | 'lower'; y: number }> = [
        { tier: 'upper', y: UPPER_NODE_Y },
        { tier: 'lower', y: LOWER_NODE_Y },
      ];
      for (const t of tiers) {
        const node: BridgeNode = {
          id: idCounter++,
          pierIndex: p,
          tier: t.tier,
          x: px,
          y: t.y,
          corrosion: 0,
          activeCorrosion: false,
          severity: t.tier === 'lower' ? 'severe' : 'moderate',
          subSurface: false,
          revealed: true,
          scanned: false,
          anode: 'none',
          anodeCharge: 0,
          sealantTimer: 0,
          exposedTimer: 0,
          cascadeTimer: 0,
          flashTimer: 0,
        };
        this.nodes.push(node);

        const anodeImg = this.add
          .image(px + 28, t.y, 'anodes_sheet', 0)
          .setDisplaySize(44, 44)
          .setVisible(false);
        this.anodeSprites.set(node.id, anodeImg);
        this.worldContainer.add(anodeImg);

        const lbl = this.add
          .text(px, t.y - 34, '', {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '11px',
            color: '#f8fafc',
            backgroundColor: '#07131ed9',
            padding: { x: 5, y: 2 },
          })
          .setOrigin(0.5)
          .setVisible(false);
        this.nodeLabels.set(node.id, lbl);
        this.worldContainer.add(lbl);
      }
    }

    this.igniteNode(this.nodes[2], 'moderate', false, 24);
    this.igniteNode(this.nodes[5], 'severe', false, 18);

    // 5. Rappel rope & engineer sprite
    this.ropeGfx = this.add.graphics();
    this.worldContainer.add(this.ropeGfx);

    this.player = this.hasVideoAnims
      ? this.add.sprite(this.playerX, this.playerY, 'engineer_idle__f000')
      : this.add.sprite(this.playerX, this.playerY, 'engineer_fallback');
    this.playEngineerAnim('engineer_idle', true);
    this.worldContainer.add(this.player);

    // 6. Foreground stormy ocean waves lapping at the pier footings
    this.oceanTile = this.add
      .tileSprite(WORLD_WIDTH / 2, WATER_Y - 12, WORLD_WIDTH + 1400, 420, 'ocean_waves')
      .setTileScale(0.5, 0.42)
      .setAlpha(0.95);
    this.worldContainer.add(this.oceanTile);

    // 7. Electron cascades, sonar pulses, rain & fog
    this.fxGfx = this.add.graphics();
    this.fogGfx = this.add.graphics();
    this.worldContainer.add([this.fxGfx, this.fogGfx]);

    // 8. Cameras: main camera follows engineer; uiCam renders HUD at crisp 1:1 viewport pixels
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    this.hud = this.createHud();
    this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.cameras.main.ignore(this.hud.container);
    this.uiCam.ignore(this.worldContainer);

    // 9. Input bindings
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = this.input.keyboard.addKeys({
        w: Phaser.Input.Keyboard.KeyCodes.W,
        a: Phaser.Input.Keyboard.KeyCodes.A,
        s: Phaser.Input.Keyboard.KeyCodes.S,
        d: Phaser.Input.Keyboard.KeyCodes.D,
        e: Phaser.Input.Keyboard.KeyCodes.E,
        space: Phaser.Input.Keyboard.KeyCodes.SPACE,
        one: Phaser.Input.Keyboard.KeyCodes.ONE,
        two: Phaser.Input.Keyboard.KeyCodes.TWO,
        three: Phaser.Input.Keyboard.KeyCodes.THREE,
        q: Phaser.Input.Keyboard.KeyCodes.Q,
        u: Phaser.Input.Keyboard.KeyCodes.U,
        enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      }) as Record<string, Phaser.Input.Keyboard.Key>;

      this.input.keyboard.on('keydown-E', () => this.tryScan());
      this.input.keyboard.on('keydown-SPACE', () => {
        if (this.screenState === 'playing') this.tryScan();
        else this.restartRun();
      });
      this.input.keyboard.on('keydown-ONE', () => this.tryBoltAnode('zn'));
      this.input.keyboard.on('keydown-TWO', () => this.tryBoltAnode('mg'));
      this.input.keyboard.on('keydown-THREE', () => this.tryApplySealant());
      this.input.keyboard.on('keydown-Q', () => this.trySonarSweep());
      this.input.keyboard.on('keydown-U', () => this.tryUpgradeRadar());
      this.input.keyboard.on('keydown-ENTER', () => {
        if (this.screenState !== 'playing') this.restartRun();
      });
    }

    // World pointer click for direct node scanning
    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      audioManager.unlockAndStartBgm(this);
      if (this.screenState !== 'playing') return;
      if (ptr.y > this.scale.height - 92 || ptr.y < 76) return;
      const worldPt = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
      for (const n of this.nodes) {
        if (Phaser.Math.Distance.Between(worldPt.x, worldPt.y, n.x, n.y) < 58) {
          if (Phaser.Math.Distance.Between(this.playerX, this.playerY, n.x, n.y) <= RADAR_RANGES[this.radarLevel - 1] + 40) {
            this.scanSingleNode(n);
          }
          break;
        }
      }
    });

    this.layoutAll(this.scale.width, this.scale.height);

    const onResize = (size: Phaser.Structs.Size) => {
      this.layoutAll(size.width, size.height);
    };
    this.scale.on('resize', onResize);

    this.unsubAutoSave = registerAutoSave(() => this.buildRecord());

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.unsubAutoSave?.();
      setTouchGamepad(false);
    });

    this.showBanner(`WAVE 1: ${WAVES[0].name} — SCAN & PROTECT PIERS`, 3.2);
    this.syncWindowHandle();
  }

  private buildRecord(): SaveRecord {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.highScore, Math.round(this.score)),
      bestWave: Math.max(this.bestWave, this.waveIndex + 1),
      muted: audioManager.isMuted(),
    };
  }

  private playEngineerAnim(animKey: string, force = false): void {
    if (!force && this.currentAnim === animKey) return;
    this.currentAnim = animKey;

    if (this.hasVideoAnims && this.anims.exists(animKey)) {
      const meta = this.animMetas.get(animKey);
      const origin = meta?.origin ?? [0.5, 0.96];
      this.player.setOrigin(origin[0], origin[1]);
      this.player.setScale(1);
      this.player.play(animKey, true);
      if (animKey === 'engineer_run' && meta?.cycleSeconds) {
        const stride = meta.strideHeights ?? 1.34;
        const rate = Phaser.Math.Clamp((PLAYER_RUN_SPEED * meta.cycleSeconds) / (stride * 88), 0.7, 1.8);
        this.player.anims.timeScale = rate;
      } else {
        this.player.anims.timeScale = 1;
      }
    } else {
      this.player.setOrigin(0.5, 1.0);
      this.player.setScale(1);
    }
  }

  private igniteNode(
    node: BridgeNode,
    severity: 'moderate' | 'severe',
    subSurface: boolean,
    initialCorrosion = 12
  ): void {
    node.activeCorrosion = true;
    node.severity = severity;
    node.subSurface = subSurface;
    node.revealed = !subSurface;
    node.scanned = false;
    node.corrosion = Math.max(node.corrosion, initialCorrosion);
  }

  private findNearestNode(maxDist = NODE_INTERACT_RADIUS): BridgeNode | null {
    let best: BridgeNode | null = null;
    let bestD = maxDist;
    for (const n of this.nodes) {
      const d = Phaser.Math.Distance.Between(this.playerX, this.playerY - 26, n.x, n.y);
      if (d < bestD) {
        bestD = d;
        best = n;
      }
    }
    return best;
  }

  private tryScan(): void {
    if (this.screenState !== 'playing' || this.stunTimer > 0) return;
    audioManager.unlockAndStartBgm(this);
    const range = RADAR_RANGES[this.radarLevel - 1];
    let scannedCount = 0;
    let closest: BridgeNode | null = null;
    let bestD = Infinity;

    for (const n of this.nodes) {
      const d = Phaser.Math.Distance.Between(this.playerX, this.playerY - 26, n.x, n.y);
      if (d <= range) {
        this.scanSingleNode(n, false);
        scannedCount++;
        if (d < bestD) {
          bestD = d;
          closest = n;
        }
      }
    }

    this.triggerActionPose();
    audioManager.playSfx(this, 'sfx_scan', 0.65);

    if (closest) {
      this.activeNodeId = closest.id;
      this.spawnFloatingText(closest.x, closest.y - 44, scannedCount > 1 ? `SCANNED ${scannedCount} NODES` : 'REDOX SCANNED', '#38bdf8');
    } else {
      this.spawnFloatingText(this.playerX, this.playerY - 82, 'MOVE CLOSER TO PIER', '#94a3b8');
    }
  }

  private scanSingleNode(n: BridgeNode, playFeedback = true): void {
    const wasHidden = n.subSurface && !n.revealed;
    n.revealed = true;
    n.scanned = true;
    n.flashTimer = 0.35;
    this.activeNodeId = n.id;
    if (wasHidden) {
      this.score += 60;
      this.credits += 45;
      this.spawnFloatingText(n.x, n.y - 54, 'SUB-SURFACE RUST FOUND! +60', '#c084fc');
    }
    if (playFeedback) {
      this.triggerActionPose();
      audioManager.playSfx(this, 'sfx_scan', 0.6);
    }
  }

  private tryBoltAnode(type: 'zn' | 'mg'): void {
    if (this.screenState !== 'playing' || this.stunTimer > 0) return;
    audioManager.unlockAndStartBgm(this);
    const node = this.findNearestNode(NODE_INTERACT_RADIUS + 18);
    if (!node) {
      this.spawnFloatingText(this.playerX, this.playerY - 82, 'APPROACH A PIER NODE', '#fbbf24');
      return;
    }

    node.revealed = true;
    node.scanned = true;
    this.activeNodeId = node.id;
    node.anode = type;
    node.anodeCharge = 100;
    node.exposedTimer = 0;
    this.triggerActionPose();
    audioManager.playSfx(this, 'sfx_bolt', 0.72);

    const sprite = this.anodeSprites.get(node.id);
    if (sprite) {
      sprite.setFrame(type === 'zn' ? 0 : 1).setVisible(true).setAlpha(1);
    }

    const optimal =
      (node.severity === 'moderate' && type === 'zn') ||
      (node.severity === 'severe' && type === 'mg');
    const sufficient = type === 'mg' || node.severity === 'moderate';

    if (sufficient) {
      node.corrosion = Math.max(0, node.corrosion - (optimal ? 28 : 20));
      node.cascadeTimer = 1.6;
      this.nodesRepaired++;
      const pts = optimal ? (type === 'mg' ? 200 : 160) : 110;
      const cred = optimal ? 85 : 55;
      this.score += pts;
      this.credits += cred;
      audioManager.playSfx(this, 'sfx_cascade', 0.7);
      this.spawnElectronCascade(node);
      this.spawnFloatingText(
        node.x,
        node.y - 46,
        optimal ? `CATHODIC FLOW! +${pts}` : `${type.toUpperCase()} BOLTED +${pts}`,
        '#38bdf8'
      );
    } else {
      node.corrosion = Math.max(0, node.corrosion - 8);
      this.score += 35;
      this.credits += 20;
      this.spawnFloatingText(node.x, node.y - 46, 'LOW ΔE! NEED Mg FOR Fe³⁺', '#fb923c');
    }
  }

  private tryApplySealant(): void {
    if (this.screenState !== 'playing' || this.stunTimer > 0) return;
    audioManager.unlockAndStartBgm(this);
    if (this.sealantCooldown > 0) {
      this.spawnFloatingText(this.playerX, this.playerY - 82, `SEALANT ${this.sealantCooldown.toFixed(1)}s`, '#fbbf24');
      return;
    }
    const node = this.findNearestNode(NODE_INTERACT_RADIUS + 18);
    if (!node) {
      this.spawnFloatingText(this.playerX, this.playerY - 82, 'APPROACH A PIER NODE', '#fbbf24');
      return;
    }
    node.sealantTimer = SEALANT_DURATION;
    node.exposedTimer = 0;
    node.flashTimer = 0.4;
    this.sealantCooldown = SEALANT_COOLDOWN;
    this.score += 50;
    this.credits += 30;
    this.triggerActionPose();
    audioManager.playSfx(this, 'sfx_sealant', 0.7);
    this.spawnFloatingText(node.x, node.y - 46, 'SEALANT APPLIED (-78% RUST)', '#fde047');
  }

  private trySonarSweep(): void {
    if (this.screenState !== 'playing' || this.stunTimer > 0) return;
    audioManager.unlockAndStartBgm(this);
    if (this.sonarCooldown > 0) {
      this.spawnFloatingText(this.playerX, this.playerY - 82, `SONAR ${this.sonarCooldown.toFixed(1)}s`, '#7dd3fc');
      return;
    }
    this.sonarCooldown = SONAR_COOLDOWN;
    this.sonarRevealTimer = SONAR_REVEAL_DURATION;
    this.sonarPulses.push({
      x: this.playerX,
      y: this.playerY - 32,
      radius: 24,
      maxRadius: SONAR_MAX_RADIUS,
      alpha: 0.95,
    });
    audioManager.playSfx(this, 'sfx_sonar', 0.75);

    let revealed = 0;
    for (const n of this.nodes) {
      if (Phaser.Math.Distance.Between(this.playerX, this.playerY, n.x, n.y) <= SONAR_MAX_RADIUS) {
        if (n.subSurface && !n.revealed) {
          n.revealed = true;
          revealed++;
        }
      }
    }
    if (revealed > 0) {
      this.score += revealed * 60;
      this.credits += revealed * 40;
      this.spawnFloatingText(this.playerX, this.playerY - 86, `SONAR REVEALED ${revealed} HIDDEN SPOTS!`, '#22d3ee');
    } else {
      this.spawnFloatingText(this.playerX, this.playerY - 86, 'SONAR SWEEP ACTIVE', '#22d3ee');
    }
  }

  private tryUpgradeRadar(): void {
    if (this.screenState !== 'playing') return;
    audioManager.unlockAndStartBgm(this);
    if (this.radarLevel >= 3) {
      this.spawnFloatingText(this.playerX, this.playerY - 86, 'RADAR MAX LEVEL', '#38bdf8');
      return;
    }
    const cost = RADAR_UPGRADE_COSTS[this.radarLevel];
    if (this.credits < cost) {
      this.spawnFloatingText(this.playerX, this.playerY - 86, `NEED ⚡${cost} CREDITS`, '#fbbf24');
      return;
    }
    this.credits -= cost;
    this.radarLevel++;
    audioManager.playSfx(this, 'sfx_upgrade', 0.75);
    this.showBanner(`SCANNER RADAR UPGRADED TO LV ${this.radarLevel}! RANGE ${RADAR_RANGES[this.radarLevel - 1]}m`, 2.6);
  }

  private triggerActionPose(): void {
    this.actionLockTimer = 0.42;
    this.playEngineerAnim('engineer_action', true);
  }

  private spawnElectronCascade(node: BridgeNode): void {
    const targets: Array<{ x: number; y: number }> = [
      { x: node.x - 110, y: node.y },
      { x: node.x + 110, y: node.y },
      { x: node.x, y: node.tier === 'upper' ? LOWER_NODE_Y : UPPER_NODE_Y },
      { x: node.x - 65, y: DECK_Y + 34 },
      { x: node.x + 65, y: DECK_Y + 34 },
    ];
    for (let i = 0; i < 24; i++) {
      const tgt = targets[i % targets.length];
      this.electrons.push({
        x: node.x + (Math.random() - 0.5) * 20,
        y: node.y + (Math.random() - 0.5) * 20,
        tx: tgt.x + (Math.random() - 0.5) * 24,
        ty: tgt.y + (Math.random() - 0.5) * 24,
        t: 0,
        speed: 1.4 + Math.random() * 1.4,
        color: i % 3 === 0 ? 0xe0f2fe : 0x38bdf8,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color,
        stroke: '#040d14',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.worldContainer.add(txt);
    this.floatingTexts.push({ obj: txt, vy: -34, life: 1.35 });
  }

  private showBanner(msg: string, duration = 2.8): void {
    this.hud.bannerText.setText(msg);
    this.hud.bannerBg.setVisible(true);
    this.hud.bannerText.setVisible(true);
    this.bannerTimer = duration;
  }

  private spawnRogueBarge(): void {
    const targetPier = Phaser.Math.Between(0, PIER_X.length - 1);
    const dir: 1 | -1 = targetPier < 2 ? 1 : targetPier > 2 ? -1 : Math.random() < 0.5 ? 1 : -1;
    const startX = dir === 1 ? -180 : WORLD_WIDTH + 180;
    const sprite = this.add
      .image(startX, WATER_Y - 12, 'barge')
      .setDisplaySize(230, 115)
      .setFlipX(dir === -1);
    this.worldContainer.add(sprite);

    this.barges.push({
      id: this.nextBargeId++,
      targetPierIndex: targetPier,
      direction: dir,
      x: startX,
      y: WATER_Y - 12,
      speed: 165 + this.waveIndex * 18,
      warningTimer: 2.0,
      impacted: false,
      retreatTimer: 0,
      sprite,
    });

    this.showBanner(`⚠ ROGUE BARGE INBOUND → PIER 0${targetPier + 1}! DODGE LOWER FOOTING!`, 3.2);
  }

  private handleBargeImpact(barge: RogueBarge): void {
    barge.impacted = true;
    barge.retreatTimer = 2.4;
    this.cameras.main.shake(380, 0.012);
    audioManager.playSfx(this, 'sfx_barge_crash', 0.85);

    const pierX = PIER_X[barge.targetPierIndex];
    const lowerNode = this.nodes.find((n) => n.pierIndex === barge.targetPierIndex && n.tier === 'lower');
    if (lowerNode) {
      const knockedAnode = lowerNode.anode !== 'none';
      lowerNode.anode = 'none';
      lowerNode.anodeCharge = 0;
      lowerNode.exposedTimer = 16;
      lowerNode.activeCorrosion = true;
      lowerNode.severity = 'severe';
      lowerNode.revealed = true;
      lowerNode.corrosion = Math.min(100, lowerNode.corrosion + 24);
      lowerNode.flashTimer = 0.7;
      this.anodeSprites.get(lowerNode.id)?.setVisible(false);

      this.spawnFloatingText(
        pierX,
        LOWER_NODE_Y - 48,
        knockedAnode ? 'BARGE HIT! ANODE KNOCKED OFF!' : 'BARGE IMPACT! EXPOSED STEEL!',
        '#f87171'
      );
    }

    this.integrity = Math.max(0, this.integrity - 7);

    if (Math.abs(this.playerX - pierX) < 75 && this.playerY > LOWER_NODE_Y - 55) {
      this.stunTimer = 1.25;
      this.playerY = Math.max(DECK_Y, this.playerY - 70);
      this.playEngineerAnim('engineer_hurt', true);
      this.spawnFloatingText(this.playerX, this.playerY - 82, 'KNOCKED BACK!', '#fb7185');
    }
  }

  private readGamepadAxes(): { dx: number; dy: number } {
    const res = { dx: 0, dy: 0 };
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (!pad) return res;
      if (Math.abs(pad.axes[0] ?? 0) > 0.25) res.dx = pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.25) res.dy = pad.axes[1];
      if (pad.buttons[14]?.pressed) res.dx = -1;
      if (pad.buttons[15]?.pressed) res.dx = 1;
      if (pad.buttons[12]?.pressed) res.dy = -1;
      if (pad.buttons[13]?.pressed) res.dy = 1;
    } catch {
      // ignore
    }
    return res;
  }

  private stepSimulation(dt: number): void {
    this.elapsed += dt;
    this.skyTile.tilePositionX += dt * (12 + this.waveIndex * 4);
    this.oceanTile.tilePositionX += dt * (46 + this.waveIndex * 10);
    this.oceanTile.y = WATER_Y - 12 + Math.sin(this.elapsed * 2.4) * (4 + this.waveIndex);

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.hud.bannerBg.setVisible(false);
        this.hud.bannerText.setVisible(false);
      }
    }

    if (this.screenState !== 'playing') {
      this.renderWorldEffects(dt);
      this.syncWindowHandle();
      return;
    }

    const wave = WAVES[this.waveIndex];

    this.sonarCooldown = Math.max(0, this.sonarCooldown - dt);
    this.sonarRevealTimer = Math.max(0, this.sonarRevealTimer - dt);
    this.sealantCooldown = Math.max(0, this.sealantCooldown - dt);
    this.actionLockTimer = Math.max(0, this.actionLockTimer - dt);
    this.stunTimer = Math.max(0, this.stunTimer - dt);

    const fogWaveMod = Math.sin(this.elapsed * 0.22) * 0.14;
    const desiredFog = Phaser.Math.Clamp(wave.fogTarget + fogWaveMod, 0.04, 0.78);
    this.fogDensity = Phaser.Math.Linear(this.fogDensity, desiredFog, dt * 0.7);

    if (this.waveIndex >= 3 && Math.random() < dt * 0.12) {
      this.lightningAlpha = 0.45;
    }
    this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 1.8);

    this.updatePlayer(dt);

    this.waveTimeLeft -= dt;
    if (this.waveTimeLeft <= 0) {
      if (this.waveIndex < WAVES.length - 1) {
        this.waveIndex++;
        this.bestWave = Math.max(this.bestWave, this.waveIndex + 1);
        const nextWave = WAVES[this.waveIndex];
        this.waveTimeLeft = nextWave.duration;
        this.score += 300;
        this.credits += 150;
        this.integrity = Math.min(100, this.integrity + 12);
        audioManager.playSfx(this, 'sfx_upgrade', 0.7);
        this.showBanner(`WAVE ${nextWave.wave}: ${nextWave.name}! +150⚡`, 3.4);
        saveRecords(this.buildRecord());
      } else {
        this.finishRun('victory');
        return;
      }
    }

    this.corrosionSpawnTimer -= dt;
    if (this.corrosionSpawnTimer <= 0) {
      this.corrosionSpawnTimer = wave.corrosionInterval;
      const candidates = this.nodes.filter((n) => !n.activeCorrosion && n.anode === 'none');
      if (candidates.length > 0) {
        const pick = candidates[Phaser.Math.Between(0, candidates.length - 1)];
        const severity: 'moderate' | 'severe' =
          Math.random() < wave.severeChance ? 'severe' : 'moderate';
        const subSurface = Math.random() < wave.subSurfaceChance;
        this.igniteNode(pick, severity, subSurface, 10);
      }
    }

    if (wave.bargeInterval < 100) {
      this.bargeSpawnTimer -= dt;
      if (this.bargeSpawnTimer <= 0) {
        this.bargeSpawnTimer = wave.bargeInterval;
        this.spawnRogueBarge();
      }
    }

    for (let i = this.barges.length - 1; i >= 0; i--) {
      const b = this.barges[i];
      if (!b.impacted) {
        const targetX = PIER_X[b.targetPierIndex] - b.direction * 115;
        b.x += b.direction * b.speed * dt;
        if ((b.direction === 1 && b.x >= targetX) || (b.direction === -1 && b.x <= targetX)) {
          this.handleBargeImpact(b);
        }
      } else {
        b.retreatTimer -= dt;
        b.x -= b.direction * 75 * dt;
        if (b.sprite) b.sprite.setAlpha(Math.max(0, b.retreatTimer / 2.4));
        if (b.retreatTimer <= 0) {
          b.sprite?.destroy();
          this.barges.splice(i, 1);
          continue;
        }
      }
      if (b.sprite) {
        b.sprite.setPosition(b.x, b.y + Math.sin(this.elapsed * 3.5 + b.id) * 4);
      }
    }

    const radarRange = RADAR_RANGES[this.radarLevel - 1];
    let criticalCount = 0;
    let integrityDrain = 0;

    for (const n of this.nodes) {
      n.cascadeTimer = Math.max(0, n.cascadeTimer - dt);
      n.flashTimer = Math.max(0, n.flashTimer - dt);
      n.sealantTimer = Math.max(0, n.sealantTimer - dt);
      n.exposedTimer = Math.max(0, n.exposedTimer - dt);

      if (n.subSurface && !n.revealed) {
        const dist = Phaser.Math.Distance.Between(this.playerX, this.playerY - 26, n.x, n.y);
        if (dist <= radarRange) {
          n.revealed = true;
          this.spawnFloatingText(n.x, n.y - 44, 'RADAR DETECTED SUB-SURFACE RUST!', '#c084fc');
        }
      }

      if (n.anode !== 'none') {
        const dur = n.anode === 'zn' ? ZINC_DURATION : MAGNESIUM_DURATION;
        const loadMult = n.activeCorrosion ? 1.0 : 0.35;
        n.anodeCharge = Math.max(0, n.anodeCharge - (100 / dur) * loadMult * dt);

        const anodeSprite = this.anodeSprites.get(n.id);
        if (anodeSprite) {
          anodeSprite.setVisible(true);
          const scaleRatio = 0.6 + 0.4 * (n.anodeCharge / 100);
          anodeSprite.setDisplaySize(44 * scaleRatio, 44 * scaleRatio);
          anodeSprite.setAlpha(n.anodeCharge < 20 ? 0.55 + Math.sin(this.elapsed * 14) * 0.35 : 1);
        }

        if (n.anodeCharge <= 0) {
          n.anode = 'none';
          anodeSprite?.setVisible(false);
          this.spawnFloatingText(n.x, n.y - 42, 'ANODE DEPLETED!', '#fb923c');
        }
      }

      if (n.activeCorrosion) {
        const hasFullProtection =
          n.anode === 'mg' || (n.anode === 'zn' && n.severity === 'moderate');
        const hasPartialProtection = n.anode === 'zn' && n.severity === 'severe';

        if (hasFullProtection) {
          n.corrosion = Math.max(0, n.corrosion - 6.5 * dt);
          if (n.corrosion <= 0) {
            n.activeCorrosion = false;
            n.subSurface = false;
          }
        } else {
          let rate = wave.corrosionRate * (n.severity === 'severe' ? 1.32 : 0.9);
          if (hasPartialProtection) rate *= 0.55;
          if (n.exposedTimer > 0) rate *= 1.75;
          if (n.sealantTimer > 0) rate *= SEALANT_SLOW_FACTOR;
          n.corrosion = Math.min(100, n.corrosion + rate * dt);
        }
      }

      if (n.corrosion >= ALARM_THRESHOLD) criticalCount++;
      if (n.corrosion >= 90) integrityDrain += dt * (n.corrosion >= 100 ? 3.2 : 1.1);
    }

    if (criticalCount > 0) audioManager.playAlarm(this);
    if (integrityDrain > 0) this.integrity = Math.max(0, this.integrity - integrityDrain);
    if (this.integrity <= 0) {
      this.finishRun('gameover');
      return;
    }

    this.score += dt * (3 + this.waveIndex);

    this.renderWorldEffects(dt);
    this.updateHud(criticalCount);
    this.syncWindowHandle();
  }

  private updatePlayer(dt: number): void {
    const gp = this.readGamepadAxes();
    let dx = gp.dx;
    let dy = gp.dy;

    if (this.cursors?.left.isDown || this.keys?.a?.isDown) dx = -1;
    else if (this.cursors?.right.isDown || this.keys?.d?.isDown) dx = 1;

    if (this.cursors?.up.isDown || this.keys?.w?.isDown) dy = -1;
    else if (this.cursors?.down.isDown || this.keys?.s?.isDown) dy = 1;

    if (this.stunTimer > 0) {
      dx = 0;
      dy = 0;
    }

    let closestPierIdx = 0;
    let closestPierDist = Infinity;
    for (let i = 0; i < PIER_X.length; i++) {
      const d = Math.abs(this.playerX - PIER_X[i]);
      if (d < closestPierDist) {
        closestPierDist = d;
        closestPierIdx = i;
      }
    }

    if (!this.rappelling) {
      this.playerX = Phaser.Math.Clamp(
        this.playerX + dx * PLAYER_RUN_SPEED * dt,
        110,
        WORLD_WIDTH - 110
      );
      this.playerY = DECK_Y;

      if (dx !== 0) {
        this.playerFacing = dx > 0 ? 1 : -1;
      }

      if (dy > 0.2 && closestPierDist <= PIER_SNAP_RADIUS) {
        this.rappelling = true;
        this.rappelPierIndex = closestPierIdx;
        this.playerX = PIER_X[closestPierIdx];
      }
    } else {
      const pierX = PIER_X[this.rappelPierIndex];
      this.playerX = Phaser.Math.Linear(this.playerX, pierX, Math.min(1, dt * 16));
      this.playerY = Phaser.Math.Clamp(
        this.playerY + dy * PLAYER_RAPPEL_SPEED * dt,
        DECK_Y,
        LOWER_NODE_Y + 26
      );

      if (this.playerY <= DECK_Y + 3 && (dy < 0 || Math.abs(dx) > 0.25)) {
        this.playerY = DECK_Y;
        this.rappelling = false;
      }
    }

    this.player.setPosition(this.playerX, this.playerY);
    this.player.setFlipX(this.playerFacing === -1);

    if (this.stunTimer > 0) {
      this.playEngineerAnim('engineer_hurt');
    } else if (this.actionLockTimer <= 0) {
      if (this.rappelling) {
        this.playEngineerAnim('engineer_climb');
        if (this.hasVideoAnims && this.player.anims) {
          this.player.anims.timeScale = Math.abs(dy) > 0.15 ? 1.15 : 0.12;
        }
      } else if (Math.abs(dx) > 0.15) {
        this.playEngineerAnim('engineer_run');
      } else {
        this.playEngineerAnim('engineer_idle');
      }
    }

    const near = this.findNearestNode(NODE_INTERACT_RADIUS + 20);
    if (near && (near.scanned || near.revealed)) {
      this.activeNodeId = near.id;
    }
  }

  private renderWorldEffects(dt: number): void {
    this.worldGfx.clear();
    this.ropeGfx.clear();
    this.fxGfx.clear();
    this.fogGfx.clear();

    const radarRange = RADAR_RANGES[this.radarLevel - 1];
    this.worldGfx.lineStyle(1.5, 0x38bdf8, 0.24);
    this.worldGfx.strokeCircle(this.playerX, this.playerY - 28, radarRange);

    if (this.rappelling) {
      const anchorX = PIER_X[this.rappelPierIndex];
      this.ropeGfx.lineStyle(3, 0xcbd5e1, 0.9);
      this.ropeGfx.lineBetween(anchorX, DECK_Y + 4, this.playerX, this.playerY - 46);
      this.ropeGfx.fillStyle(0xfbbf24, 1);
      this.ropeGfx.fillCircle(anchorX, DECK_Y + 4, 5);
    }

    const sonarActive = this.sonarRevealTimer > 0;
    for (const n of this.nodes) {
      const lbl = this.nodeLabels.get(n.id);
      const isSelected = n.id === this.activeNodeId;

      if (sonarActive) {
        this.worldGfx.lineStyle(2, 0x22d3ee, 0.45);
        this.worldGfx.strokeRect(n.x - 42, n.y - 28, 84, 56);
      }

      if (n.subSurface && !n.revealed) {
        const pulse = 0.2 + 0.15 * Math.sin(this.elapsed * 5 + n.id);
        this.worldGfx.lineStyle(2, 0xc084fc, pulse);
        this.worldGfx.strokeCircle(n.x, n.y, 20);
        lbl?.setVisible(false);
        continue;
      }

      if (n.corrosion > 1) {
        const pct = n.corrosion / 100;
        const rustRadius = 16 + pct * 28;
        const rustColor = n.severity === 'severe' ? 0xea580c : 0xd97706;
        this.worldGfx.fillStyle(rustColor, 0.22 + pct * 0.45);
        this.worldGfx.fillCircle(n.x, n.y, rustRadius);

        if (n.corrosion >= ALARM_THRESHOLD) {
          const alarmAlpha = 0.45 + 0.45 * Math.sin(this.elapsed * 12);
          this.worldGfx.lineStyle(3, 0xef4444, alarmAlpha);
          this.worldGfx.strokeCircle(n.x, n.y, rustRadius + 8);
        }
      }

      if (n.sealantTimer > 0) {
        this.worldGfx.lineStyle(2.5, 0xfde047, 0.78);
        this.worldGfx.strokeRoundedRect(n.x - 32, n.y - 24, 64, 48, 8);
      }

      if (n.exposedTimer > 0 && n.sealantTimer <= 0) {
        this.worldGfx.lineStyle(2, 0xfb7185, 0.75);
        this.worldGfx.strokeCircle(n.x, n.y, 26);
      }

      if (n.anode !== 'none') {
        const glowA = n.cascadeTimer > 0 ? 0.85 : 0.35 + 0.15 * Math.sin(this.elapsed * 6 + n.id);
        this.worldGfx.lineStyle(2.5, 0x38bdf8, glowA);
        this.worldGfx.strokeCircle(n.x, n.y, 24);
      }

      if (isSelected) {
        this.worldGfx.lineStyle(2, 0xe0f2fe, 0.85);
        this.worldGfx.strokeCircle(n.x, n.y, 34);
      }

      if (lbl) {
        if (n.activeCorrosion || n.anode !== 'none' || n.exposedTimer > 0) {
          let tag = '';
          if (n.anode !== 'none') {
            tag = `${n.anode.toUpperCase()} ${Math.round(n.anodeCharge)}%`;
            lbl.setColor('#7dd3fc');
          } else if (n.scanned) {
            tag = n.severity === 'severe' ? `Fe³⁺ ${Math.round(n.corrosion)}% [Mg]` : `Fe²⁺ ${Math.round(n.corrosion)}% [Zn]`;
            lbl.setColor(n.corrosion >= ALARM_THRESHOLD ? '#fca5a5' : '#fdba74');
          } else {
            tag = `RUST ${Math.round(n.corrosion)}% [SCAN]`;
            lbl.setColor(n.corrosion >= ALARM_THRESHOLD ? '#fca5a5' : '#fde68a');
          }
          lbl.setText(tag).setVisible(true);
        } else {
          lbl.setVisible(false);
        }
      }
    }

    for (let i = this.sonarPulses.length - 1; i >= 0; i--) {
      const p = this.sonarPulses[i];
      p.radius += dt * 620;
      p.alpha = Math.max(0, 1 - p.radius / p.maxRadius);
      this.fxGfx.lineStyle(4, 0x22d3ee, p.alpha);
      this.fxGfx.strokeCircle(p.x, p.y, p.radius);
      this.fxGfx.lineStyle(1.5, 0xe0f2fe, p.alpha * 0.65);
      this.fxGfx.strokeCircle(p.x, p.y, Math.max(8, p.radius - 18));
      if (p.radius >= p.maxRadius) this.sonarPulses.splice(i, 1);
    }

    for (let i = this.electrons.length - 1; i >= 0; i--) {
      const e = this.electrons[i];
      e.t += dt * e.speed;
      if (e.t >= 1) {
        this.electrons.splice(i, 1);
        continue;
      }
      const cx = Phaser.Math.Linear(e.x, e.tx, e.t);
      const cy = Phaser.Math.Linear(e.y, e.ty, e.t);
      const px = Phaser.Math.Linear(e.x, e.tx, Math.max(0, e.t - 0.14));
      const py = Phaser.Math.Linear(e.y, e.ty, Math.max(0, e.t - 0.14));
      const jitter = Math.sin(e.t * 28 + i) * 5;
      this.fxGfx.lineStyle(2.5, e.color, 1 - e.t * 0.7);
      this.fxGfx.lineBetween(px, py + jitter * 0.4, cx, cy + jitter);
      this.fxGfx.fillStyle(0xe0f2fe, 1 - e.t * 0.5);
      this.fxGfx.fillCircle(cx, cy + jitter, 3);
    }

    const rainCount = Math.round(18 + WAVES[this.waveIndex].rainIntensity * 46);
    this.fxGfx.lineStyle(1.2, 0xbae6fd, 0.22);
    for (let i = 0; i < rainCount; i++) {
      const rx = (i * 61 + this.elapsed * 290) % WORLD_WIDTH;
      const ry = (i * 89 + this.elapsed * 590) % WORLD_HEIGHT;
      this.fxGfx.lineBetween(rx, ry, rx - 9, ry + 24);
    }

    const effectiveFog = sonarActive ? this.fogDensity * 0.28 : this.fogDensity;
    if (effectiveFog > 0.05) {
      this.fogGfx.fillStyle(0x94b8c8, effectiveFog * 0.62);
      this.fogGfx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.fogGfx.fillStyle(0x38bdf8, 0.05);
      this.fogGfx.fillCircle(this.playerX, this.playerY - 26, radarRange * 0.85);
    }
    if (this.lightningAlpha > 0.01) {
      this.fogGfx.fillStyle(0xe0f2fe, this.lightningAlpha);
      this.fogGfx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.obj.y += ft.vy * dt;
      ft.obj.setAlpha(Math.min(1, ft.life * 1.4));
      if (ft.life <= 0) {
        ft.obj.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private createHud(): HudRefs {
    const container = this.add.container(0, 0).setDepth(60);

    const integrityBarBg = this.add.rectangle(0, 0, 168, 12, 0x0f1f2d, 0.92).setStrokeStyle(1.5, 0x38bdf8, 0.7);
    const integrityBarFill = this.add.rectangle(0, 0, 164, 8, 0x22c55e, 1).setOrigin(0, 0.5);
    const integrityText = this.add.text(0, 0, 'BRIDGE 100%', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '15px',
      color: '#f1f5f9',
      stroke: '#040d14',
      strokeThickness: 3,
    });

    const waveText = this.add
      .text(0, 0, 'WAVE 1/5 • COASTAL MIST • 0:36', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#e0f2fe',
        backgroundColor: '#07131ed8',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5, 0);

    const scoreText = this.add
      .text(0, 0, 'SCORE 0 • ⚡0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#fde047',
        backgroundColor: '#07131ed8',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(1, 0);

    const radarGfx = this.add.graphics();

    const bannerBg = this.add
      .rectangle(0, 0, 440, 28, 0x07131e, 0.9)
      .setStrokeStyle(1.5, 0xf59e0b, 0.9)
      .setVisible(false);
    const bannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#fef08a',
      })
      .setOrigin(0.5)
      .setVisible(false);

    const readoutBg = this.add
      .rectangle(0, 0, 268, 70, 0x06131e, 0.88)
      .setStrokeStyle(1.5, 0x38bdf8, 0.75);
    const readoutTitle = this.add
      .text(0, 0, 'REDOX SCANNER READY', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#38bdf8',
      })
      .setOrigin(1, 0);
    const readoutEq = this.add
      .text(0, 0, 'Approach pier & press [E] Scan', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#f1f5f9',
      })
      .setOrigin(1, 0);
    const readoutAdvice = this.add
      .text(0, 0, 'Zn: Fe²⁺  |  Mg: Fe³⁺', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        color: '#94a3b8',
      })
      .setOrigin(1, 0);

    const muteBtn = this.add
      .rectangle(0, 0, 38, 28, 0x0b1c2a, 0.92)
      .setStrokeStyle(1.5, 0x38bdf8, 0.65)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    const muteLabel = this.add
      .text(0, 0, audioManager.isMuted() ? 'MUTE' : 'SFX', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        color: '#bae6fd',
      })
      .setOrigin(0.5);
    muteBtn.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      ptr.event?.stopPropagation?.();
      const m = audioManager.toggleMute(this);
      muteLabel.setText(m ? 'MUTE' : 'SFX');
      saveRecords(this.buildRecord());
    });

    container.add([
      integrityBarBg,
      integrityBarFill,
      integrityText,
      waveText,
      scoreText,
      radarGfx,
      bannerBg,
      bannerText,
      readoutBg,
      readoutTitle,
      readoutEq,
      readoutAdvice,
      muteBtn,
      muteLabel,
    ]);

    const defs = [
      { key: 'scan', title: 'SCAN', sub: '[E]', color: 0x0284c7, fn: () => this.tryScan() },
      { key: 'zn', title: 'Zn ANODE', sub: '[1] Fe²⁺', color: 0x0f766e, fn: () => this.tryBoltAnode('zn') },
      { key: 'mg', title: 'Mg ANODE', sub: '[2] Fe³⁺', color: 0x0369a1, fn: () => this.tryBoltAnode('mg') },
      { key: 'seal', title: 'SEALANT', sub: '[3] Slow', color: 0xa16207, fn: () => this.tryApplySealant() },
      { key: 'sonar', title: 'SONAR', sub: '[Q] Fog', color: 0x155e75, fn: () => this.trySonarSweep() },
      { key: 'radar', title: 'RADAR+', sub: '[U] ⚡220', color: 0x4c1d95, fn: () => this.tryUpgradeRadar() },
    ];

    const actionButtons = defs.map((d) => {
      const bg = this.add
        .rectangle(0, 0, 88, 46, d.color, 0.9)
        .setStrokeStyle(1.5, 0xbae6fd, 0.75)
        .setScrollFactor(0)
        .setInteractive({ useHandCursor: true });
      const label = this.add
        .text(0, 0, d.title, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          color: '#f8fafc',
        })
        .setOrigin(0.5);
      const sub = this.add
        .text(0, 0, d.sub, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '10px',
          color: '#e0f2fe',
        })
        .setOrigin(0.5);

      bg.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
        ptr.event?.stopPropagation?.();
        d.fn();
      });
      container.add([bg, label, sub]);
      return { key: d.key, bg, label, sub };
    });

    container.setScrollFactor(0, 0, true);
    muteBtn.setScrollFactor(0);
    for (const b of actionButtons) b.bg.setScrollFactor(0);

    return {
      container,
      integrityBarBg,
      integrityBarFill,
      integrityText,
      waveText,
      scoreText,
      radarGfx,
      bannerBg,
      bannerText,
      readoutBg,
      readoutTitle,
      readoutEq,
      readoutAdvice,
      muteBtn,
      muteLabel,
      actionButtons,
    };
  }

  private layoutAll(width: number, height: number): void {
    const cam = this.cameras.main;
    const zoom = Phaser.Math.Clamp(height / WORLD_HEIGHT, 0.62, 1.25);
    cam.setZoom(zoom);
    if (this.uiCam) {
      this.uiCam.setSize(width, height);
    }

    const compact = height < 460 || width < 860;
    const padX = compact ? 16 : 20;
    const padY = compact ? 12 : 16;

    // Top-left Integrity (clear of phone top-left host Play menu)
    const leftX = compact ? 58 : padX;
    this.hud.integrityText.setPosition(leftX, padY);
    this.hud.integrityBarBg.setPosition(leftX + 84, padY + 28);
    this.hud.integrityBarFill.setPosition(leftX + 2, padY + 28);

    // Top-center Wave + Mini Radar Strip
    this.hud.waveText.setPosition(width / 2, padY);

    // Top-right Score + Mute + Redox Diagnostic
    this.hud.muteBtn.setPosition(width - padX - 19, padY + 14);
    this.hud.muteLabel.setPosition(width - padX - 19, padY + 14);
    this.hud.scoreText.setPosition(width - padX - 44, padY);

    const roY = padY + 34;
    this.hud.readoutBg.setPosition(width - padX - 134, roY + 35);
    this.hud.readoutTitle.setPosition(width - padX - 10, roY + 7);
    this.hud.readoutEq.setPosition(width - padX - 10, roY + 26);
    this.hud.readoutAdvice.setPosition(width - padX - 10, roY + 46);

    // Event Banner (centered cleanly below mini radar)
    const bannerY = padY + (compact ? 68 : 74);
    this.hud.bannerBg.setPosition(width / 2, bannerY);
    this.hud.bannerText.setPosition(width / 2, bannerY);

    // Bottom-center Action Dock
    const btnCount = this.hud.actionButtons.length;
    const btnW = compact ? Math.min(76, Math.floor((width - 210) / btnCount)) : 96;
    const btnH = compact ? 44 : 48;
    const gap = compact ? 6 : 10;
    const totalW = btnCount * btnW + (btnCount - 1) * gap;
    const startX = width / 2 - totalW / 2 + btnW / 2;
    const dockY = height - padY - btnH / 2;

    this.hud.actionButtons.forEach((b, idx) => {
      const bx = startX + idx * (btnW + gap);
      b.bg.setPosition(bx, dockY).setSize(btnW, btnH);
      b.label.setPosition(bx, dockY - 8).setFontSize(compact ? '11px' : '12px');
      b.sub.setPosition(bx, dockY + 9).setFontSize(compact ? '9px' : '10px');
    });

    if (this.hud.endContainer) {
      this.rebuildEndOverlay();
    }
  }

  private updateHud(criticalCount: number): void {
    const w = this.scale.width;
    const compact = this.scale.height < 460 || w < 860;
    const wave = WAVES[this.waveIndex];
    const secs = Math.max(0, Math.ceil(this.waveTimeLeft));
    const mm = Math.floor(secs / 60);
    const ss = String(secs % 60).padStart(2, '0');

    this.hud.integrityText.setText(`BRIDGE ${Math.round(this.integrity)}%`);
    const fillW = Math.max(2, Math.round(164 * (this.integrity / 100)));
    this.hud.integrityBarFill.width = fillW;
    this.hud.integrityBarFill.setFillStyle(
      this.integrity > 55 ? 0x22c55e : this.integrity > 28 ? 0xf59e0b : 0xef4444
    );

    this.hud.waveText.setText(`WAVE ${wave.wave}/${WAVES.length} • ${wave.name} • ${mm}:${ss}`);
    this.hud.scoreText.setText(`SCORE ${Math.round(this.score)} • ⚡${Math.round(this.credits)}`);

    const rg = this.hud.radarGfx;
    rg.clear();
    const stripW = 190;
    const stripH = 22;
    const sx = w / 2 - stripW / 2;
    const sy = (compact ? 12 : 16) + 30;
    rg.fillStyle(0x06131e, 0.88);
    rg.fillRoundedRect(sx, sy, stripW, stripH, 5);
    rg.lineStyle(1, 0x38bdf8, 0.55);
    rg.strokeRoundedRect(sx, sy, stripW, stripH, 5);

    for (let p = 0; p < PIER_X.length; p++) {
      const px = sx + 22 + p * 36;
      const pNodes = this.nodes.filter((n) => n.pierIndex === p);
      pNodes.forEach((n, idx) => {
        const py = sy + (idx === 0 ? 7 : 15);
        let col = 0x475569;
        if (n.subSurface && !n.revealed) col = 0xa855f7;
        else if (n.corrosion >= ALARM_THRESHOLD) col = 0xef4444;
        else if (n.activeCorrosion && n.anode === 'none') col = 0xf59e0b;
        else if (n.anode !== 'none') col = 0x38bdf8;
        rg.fillStyle(col, 1);
        rg.fillCircle(px, py, 3.2);
      });
    }
    const engNorm = Phaser.Math.Clamp((this.playerX - 200) / (WORLD_WIDTH - 400), 0, 1);
    rg.fillStyle(0xfef08a, 1);
    rg.fillTriangle(
      sx + 18 + engNorm * (stripW - 36),
      sy + 2,
      sx + 14 + engNorm * (stripW - 36),
      sy - 4,
      sx + 22 + engNorm * (stripW - 36),
      sy - 4
    );

    const node = this.nodes.find((n) => n.id === this.activeNodeId) ?? this.findNearestNode(220);
    if (node) {
      const tierLabel = node.tier === 'upper' ? 'UPPER GIRDER' : 'SPLASH FOOTING';
      const info = REDOX_INFO[node.severity];
      if (node.anode !== 'none') {
        const aEq = node.anode === 'zn' ? 'Zn → Zn²⁺ + 2e⁻ (Protected)' : 'Mg → Mg²⁺ + 2e⁻ (High ΔE)';
        this.hud.readoutTitle.setText(`PIER 0${node.pierIndex + 1} ${tierLabel} • SAFE`).setColor('#38bdf8');
        this.hud.readoutEq.setText(aEq).setColor('#bae6fd');
        this.hud.readoutAdvice.setText(`Anode: ${Math.round(node.anodeCharge)}% | Rust: ${Math.round(node.corrosion)}%`);
      } else if (node.activeCorrosion && node.scanned) {
        this.hud.readoutTitle
          .setText(`PIER 0${node.pierIndex + 1} • ${info.oxChange}`)
          .setColor(node.severity === 'severe' ? '#f87171' : '#fbbf24');
        this.hud.readoutEq.setText(info.equation).setColor('#f8fafc');
        this.hud.readoutAdvice.setText(
          node.severity === 'severe' ? 'BOLT [2] MAGNESIUM (Mg -2.37V)' : 'BOLT [1] ZINC (Zn -0.76V)'
        );
      } else if (node.activeCorrosion) {
        this.hud.readoutTitle.setText(`PIER 0${node.pierIndex + 1} ${tierLabel} • RUSTING`).setColor('#fbbf24');
        this.hud.readoutEq.setText(`Corrosion: ${Math.round(node.corrosion)}%`).setColor('#fde68a');
        this.hud.readoutAdvice.setText('Press [E] SCAN to inspect oxidation');
      } else {
        this.hud.readoutTitle.setText(`PIER 0${node.pierIndex + 1} ${tierLabel} • NOMINAL`).setColor('#4ade80');
        this.hud.readoutEq.setText('Fe(0) Passive Steel Barrier').setColor('#cbd5e1');
        this.hud.readoutAdvice.setText(
          criticalCount > 0 ? `⚠ ${criticalCount} CRITICAL ALARM(S)!` : 'Monitor piers & incoming barges'
        );
      }
    }

    for (const b of this.hud.actionButtons) {
      if (b.key === 'sonar') {
        b.sub.setText(this.sonarCooldown > 0 ? `${this.sonarCooldown.toFixed(0)}s` : '[Q] READY');
        b.bg.setAlpha(this.sonarCooldown > 0 ? 0.45 : 0.9);
      } else if (b.key === 'seal') {
        b.sub.setText(this.sealantCooldown > 0 ? `${this.sealantCooldown.toFixed(0)}s` : '[3] READY');
        b.bg.setAlpha(this.sealantCooldown > 0 ? 0.45 : 0.9);
      } else if (b.key === 'radar') {
        if (this.radarLevel >= 3) {
          b.label.setText('RADAR MAX');
          b.sub.setText('LV 3');
          b.bg.setAlpha(0.5);
        } else {
          const cost = RADAR_UPGRADE_COSTS[this.radarLevel];
          b.label.setText(`RADAR LV${this.radarLevel + 1}`);
          b.sub.setText(`[U] ⚡${cost}`);
          b.bg.setAlpha(this.credits >= cost ? 0.95 : 0.48);
        }
      }
    }
  }

  private finishRun(outcome: 'gameover' | 'victory'): void {
    this.screenState = outcome;
    setTouchGamepad(false);
    const rec = this.buildRecord();
    this.highScore = rec.highScore;
    this.bestWave = rec.bestWave;
    this.registry.set('records', rec);
    saveRecords(rec);

    if (outcome === 'victory') audioManager.playSfx(this, 'sfx_upgrade', 0.85);
    else audioManager.playSfx(this, 'sfx_barge_crash', 0.85);

    this.rebuildEndOverlay();
    this.syncWindowHandle();
  }

  private rebuildEndOverlay(): void {
    this.hud.endContainer?.destroy(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460;
    const cx = w / 2;
    const cy = h / 2;
    const pw = Math.min(w - 36, 520);
    const ph = compact ? 270 : 320;
    const win = this.screenState === 'victory';

    const ec = this.add.container(0, 0).setDepth(80);
    const backdrop = this.add.rectangle(cx, cy, w, h, 0x040b12, 0.72);
    const box = this.add
      .rectangle(cx, cy, pw, ph, 0x071420, 0.96)
      .setStrokeStyle(2.5, win ? 0x38bdf8 : 0xef4444, 0.9);

    const heading = this.add
      .text(cx, cy - ph / 2 + 44, win ? 'BRIDGE SECURED!' : 'BRIDGE INTEGRITY FAILED', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '28px' : '36px',
        color: win ? '#38bdf8' : '#f87171',
      })
      .setOrigin(0.5);

    const summary = this.add
      .text(
        cx,
        cy - 10,
        `FINAL SCORE: ${Math.round(this.score)}   •   BEST: ${this.highScore}\n` +
          `WAVES SURVIVED: ${win ? WAVES.length : this.waveIndex}/${WAVES.length}   •   ANODES BOLTED: ${this.nodesRepaired}\n` +
          `FINAL INTEGRITY: ${Math.round(this.integrity)}%`,
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '12px' : '14px',
          color: '#e2e8f0',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const btnY = cy + ph / 2 - 52;
    const btn = this.add
      .rectangle(cx, btnY, 230, 48, 0x0ea5e9)
      .setStrokeStyle(2, 0xe0f2fe, 0.9)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    const btnTxt = this.add
      .text(cx, btnY, 'DEPLOY AGAIN', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        color: '#04121d',
      })
      .setOrigin(0.5);

    btn.on('pointerdown', () => this.restartRun());

    ec.add([backdrop, box, heading, summary, btn, btnTxt]);
    ec.setScrollFactor(0, 0, true);
    btn.setScrollFactor(0);
    this.cameras.main.ignore(ec);
    this.hud.endContainer = ec;
  }

  private restartRun(): void {
    audioManager.playSfx(this, 'sfx_click', 0.6);
    this.scene.restart();
  }

  private syncWindowHandle(): void {
    const near = this.findNearestNode(NODE_INTERACT_RADIUS + 40);
    const activeAlarms = this.nodes.filter((n) => n.corrosion >= ALARM_THRESHOLD).length;

    window.game = {
      state: {
        screen: this.screenState,
        score: Math.round(this.score),
        credits: Math.round(this.credits),
        highScore: Math.max(this.highScore, Math.round(this.score)),
        wave: this.waveIndex + 1,
        maxWaves: WAVES.length,
        waveTimeLeft: Math.round(this.waveTimeLeft * 10) / 10,
        integrity: Math.round(this.integrity),
        lives: this.integrity > 0 ? 1 : 0,
        radarLevel: this.radarLevel,
        sonarCooldown: Math.round(this.sonarCooldown * 10) / 10,
        fogDensity: Math.round(this.fogDensity * 100) / 100,
        activeAlarms,
        player: {
          x: Math.round(this.playerX),
          y: Math.round(this.playerY),
          rappelling: this.rappelling,
          pierIndex: this.rappelPierIndex,
          stunned: this.stunTimer > 0,
        },
        nearestNode: near
          ? {
              id: near.id,
              corrosion: Math.round(near.corrosion),
              severity: near.severity,
              anode: near.anode,
              scanned: near.scanned,
              subSurface: near.subSurface,
              revealed: near.revealed,
            }
          : null,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(1 / 60);
        }
      },
      pause: () => {
        this.paused = true;
        this.scene.pause();
      },
      resume: () => {
        this.paused = false;
        this.scene.resume();
      },
    };
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}
