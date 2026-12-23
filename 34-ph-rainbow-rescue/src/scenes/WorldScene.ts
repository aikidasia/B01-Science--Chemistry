import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { AudioManager } from '../audio';
import {
  AMENDMENTS,
  clampPh,
  didOvercorrect,
  getPhColorHex,
  getPhColorNum,
  isWithinBand,
} from '../chemistry';
import { isTileWalkable, REGIONS } from '../levels';
import {
  AmendmentId,
  HudSnapshot,
  RegionConfig,
  SaveData,
  SpotRuntimeState,
} from '../types';

const TILE_SIZE = 72;
const INTERACT_RANGE = TILE_SIZE * 1.65;
const PLAYER_SPEED = 235;
const BIO_SCALE = 0.285;
const OTTER_SCALE = 0.23;

interface SpotVisual {
  state: SpotRuntimeState;
  x: number;
  y: number;
  beaker: Phaser.GameObjects.Image;
  murkGlow: Phaser.GameObjects.Arc;
  bloomRing: Phaser.GameObjects.Arc;
  stripBg: Phaser.GameObjects.Rectangle;
  stripColor: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
  cooldownArc: Phaser.GameObjects.Graphics;
}

interface WildlifeActor {
  sprite: Phaser.GameObjects.Image;
  type: 'frog' | 'fish' | 'dragonfly';
  baseX: number;
  baseY: number;
  spotId?: string;
  phase: number;
  happy: boolean;
}

export class WorldScene extends Phaser.Scene {
  private bus!: EventEmitter;
  private audio!: AudioManager;
  private saveData!: SaveData;
  private onSaveChanged!: () => void;

  public screen: 'title' | 'playing' | 'gameover' = 'title';
  private region!: RegionConfig;
  private regionIndex = 0;

  private worldContainer!: Phaser.GameObjects.Container;
  private player!: Phaser.GameObjects.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private playerCol = 0;
  private playerRow = 0;
  private movePath: Array<{ x: number; y: number }> = [];
  private isWalking = false;

  private spots: SpotVisual[] = [];
  private wildlifeActors: WildlifeActor[] = [];
  private otterSprite: Phaser.GameObjects.Sprite | null = null;
  private otterWaypointIdx = 0;
  private otterBumpTimer = 0;
  private springThawTimer = 0;
  private frostOverlay: Phaser.GameObjects.Rectangle | null = null;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private amendKeys!: Record<AmendmentId, Phaser.Input.Keyboard.Key>;

  private elapsedSec = 0;
  private regionCompleteShown = false;
  private resizeHandler?: () => void;

  constructor() {
    super('WorldScene');
  }

  public configure(
    bus: EventEmitter,
    audio: AudioManager,
    saveData: SaveData,
    onSaveChanged: () => void
  ): void {
    this.bus = bus;
    this.audio = audio;
    this.saveData = saveData;
    this.onSaveChanged = onSaveChanged;
  }

  create(): void {
    // Re-bind inputs cleanly on every create/restart
    this.regionCompleteShown = false;
    this.movePath = [];
    this.spots = [];
    this.wildlifeActors = [];
    this.otterSprite = null;

    this.cameras.main.setBackgroundColor('#24473d');

    this.worldContainer = this.add.container(0, 0);

    // Keyboard controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.amendKeys = {
        vinegar: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        lemon: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        baking_soda: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        lime: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
      };
    }

    // Click / Tap to move or interact
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.handleWorldTap(worldPt.x, worldPt.y);
    });

    // Load initial region (stays alive behind title screen too!)
    this.loadRegion(this.saveData?.currentRegionIndex ?? 0, false);

    // Responsive camera framing
    this.updateCameraLayout();
    this.resizeHandler = () => this.updateCameraLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.emitHud();
  }

  public startGame(regionIndex?: number): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.screen = 'playing';
    const targetIdx =
      typeof regionIndex === 'number'
        ? regionIndex
        : this.saveData?.currentRegionIndex ?? 0;
    this.loadRegion(targetIdx, true);
    this.emitHud();
  }

  public selectRegion(regionIndex: number): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.screen = 'playing';
    const clamped = Math.max(0, Math.min(REGIONS.length - 1, regionIndex));
    this.saveData.currentRegionIndex = clamped;
    this.onSaveChanged();
    this.loadRegion(clamped, true);
    this.emitHud();
  }

  public loadRegion(regionIndex: number, showIntroBanner: boolean): void {
    const idx = Math.max(0, Math.min(REGIONS.length - 1, regionIndex));
    this.regionIndex = idx;
    this.region = REGIONS[idx];
    this.regionCompleteShown = false;
    this.movePath = [];
    this.spots = [];
    this.wildlifeActors = [];
    this.otterSprite = null;
    this.otterWaypointIdx = 0;
    this.otterBumpTimer = this.region.otter?.bumpIntervalSec ?? 0;
    this.springThawTimer = this.region.springThawIntervalSec ?? 0;

    this.worldContainer.removeAll(true);

    const mapW = this.region.cols * TILE_SIZE;
    const mapH = this.region.rows * TILE_SIZE;

    // 1. Base seamless backdrop
    const tileScale = 0.25;
    const baseKey = this.region.id === 'conservatory_aquarium' ? 'tile_wood' : 'tile_water';
    const baseBg = this.add.tileSprite(mapW / 2, mapH / 2, mapW, mapH, baseKey);
    baseBg.setTileScale(tileScale, tileScale);
    this.worldContainer.add(baseBg);

    // 2. Render each tile with exact continuous world-aligned UVs (zero grid seams!)
    const shoreGfx = this.add.graphics();
    for (let r = 0; r < this.region.rows; r++) {
      const rowStr = this.region.grid[r];
      for (let c = 0; c < this.region.cols; c++) {
        const ch = rowStr[c];
        const cx = c * TILE_SIZE + TILE_SIZE / 2;
        const cy = r * TILE_SIZE + TILE_SIZE / 2;
        const uOffset = (c * TILE_SIZE) / tileScale;
        const vOffset = (r * TILE_SIZE) / tileScale;

        if (ch === 'G' || ch === 'D' || ch === 'B') {
          const key = ch === 'G' ? 'tile_grass' : ch === 'D' ? 'tile_soil' : 'tile_wood';
          const tile = this.add.tileSprite(cx, cy, TILE_SIZE + 2, TILE_SIZE + 2, key);
          tile.setTileScale(tileScale, tileScale);
          tile.setTilePosition(uOffset, vOffset);
          this.worldContainer.add(tile);

          // Soft painterly bank edge wherever land borders water
          const x0 = c * TILE_SIZE;
          const y0 = r * TILE_SIZE;
          const isWater = (rr: number, cc: number) => {
            if (rr < 0 || rr >= this.region.rows || cc < 0 || cc >= this.region.cols) return false;
            const n = this.region.grid[rr][cc];
            return n === 'W' || n === 'S';
          };
          shoreGfx.fillStyle(0x3a5f3b, 0.32);
          if (isWater(r, c - 1)) shoreGfx.fillRect(x0, y0, 6, TILE_SIZE);
          if (isWater(r, c + 1)) shoreGfx.fillRect(x0 + TILE_SIZE - 6, y0, 6, TILE_SIZE);
          if (isWater(r - 1, c)) shoreGfx.fillRect(x0, y0, TILE_SIZE, 6);
          if (isWater(r + 1, c)) shoreGfx.fillRect(x0, y0 + TILE_SIZE - 6, TILE_SIZE, 6);
        } else if (ch === 'W') {
          if (baseKey !== 'tile_water') {
            const water = this.add.tileSprite(cx, cy, TILE_SIZE + 2, TILE_SIZE + 2, 'tile_water');
            water.setTileScale(tileScale, tileScale);
            water.setTilePosition(uOffset, vOffset);
            this.worldContainer.add(water);
          }
        } else if (ch === 'S') {
          if (baseKey !== 'tile_water') {
            const water = this.add.tileSprite(cx, cy, TILE_SIZE + 2, TILE_SIZE + 2, 'tile_water');
            water.setTileScale(tileScale, tileScale);
            water.setTilePosition(uOffset, vOffset);
            this.worldContainer.add(water);
          }
          const stone = this.add.image(cx, cy, 'stepping_stone');
          stone.setDisplaySize(TILE_SIZE * 0.88, TILE_SIZE * 0.82);
          this.worldContainer.add(stone);
        } else if (ch === 'T') {
          const water = this.add.tileSprite(cx, cy, TILE_SIZE + 2, TILE_SIZE + 2, 'tile_water');
          water.setTileScale(tileScale, tileScale);
          water.setTilePosition(uOffset, vOffset);
          water.setTint(0xb5f0f2);
          this.worldContainer.add(water);
        }
      }
    }
    this.worldContainer.add(shoreGfx);

    // 3. Decorative cattails & conservatory tanks
    for (const dec of this.region.decorations) {
      if (dec.type === 'tank') {
        const tx = (dec.col + 1) * TILE_SIZE;
        const ty = (dec.row + 1) * TILE_SIZE;
        const tank = this.add.image(tx, ty, 'aquarium_tank');
        tank.setDisplaySize(TILE_SIZE * 2.05, TILE_SIZE * 2.05);
        this.worldContainer.add(tank);
      } else {
        const dx = dec.col * TILE_SIZE + TILE_SIZE / 2;
        const dy = dec.row * TILE_SIZE + TILE_SIZE / 2;
        const bush = this.add.image(dx, dy - 6, 'cattails_bush');
        bush.setDisplaySize(TILE_SIZE * 1.15, TILE_SIZE * 1.15);
        this.worldContainer.add(bush);
      }
    }

    // 4. Sampling spots
    for (const spotCfg of this.region.spots) {
      const sx = spotCfg.col * TILE_SIZE + TILE_SIZE / 2;
      const sy = spotCfg.row * TILE_SIZE + TILE_SIZE / 2;

      const murkGlow = this.add.circle(sx, sy + 6, 30, 0x6f5a38, 0.45);
      const bloomRing = this.add.circle(sx, sy + 6, 12, getPhColorNum(spotCfg.initialPh), 0);
      bloomRing.setStrokeStyle(3, 0xffffff, 0);

      const beaker = this.add.image(sx, sy - 4, 'sampling_beaker');
      beaker.setDisplaySize(54, 54);

      const stripBg = this.add.rectangle(sx + 22, sy - 16, 12, 34, 0xfaf3e0, 0.95);
      stripBg.setStrokeStyle(1.5, 0x4b3624, 0.85);
      stripBg.setVisible(false);

      const stripColor = this.add.rectangle(sx + 22, sy - 8, 8, 16, getPhColorNum(spotCfg.initialPh), 1);
      stripColor.setVisible(false);

      const labelText = this.add.text(sx, sy + 28, spotCfg.name, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#fffaf0',
        backgroundColor: 'rgba(38, 54, 42, 0.84)',
        padding: { x: 6, y: 2 },
      });
      labelText.setOrigin(0.5, 0);

      const cooldownArc = this.add.graphics();

      this.worldContainer.add([
        murkGlow,
        bloomRing,
        beaker,
        stripBg,
        stripColor,
        cooldownArc,
        labelText,
      ]);

      this.spots.push({
        state: {
          config: spotCfg,
          ph: spotCfg.initialPh,
          tested: false,
          restored: false,
          cooldownSec: 0,
          overcorrectCount: 0,
        },
        x: sx,
        y: sy,
        beaker,
        murkGlow,
        bloomRing,
        stripBg,
        stripColor,
        labelText,
        cooldownArc,
      });
    }

    // 5. Wildlife actors
    for (let i = 0; i < this.region.wildlife.length; i++) {
      const w = this.region.wildlife[i];
      const wx = w.col * TILE_SIZE + TILE_SIZE / 2;
      const wy = w.row * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.image(wx, wy, w.type);
      const size = w.type === 'dragonfly' ? 46 : w.type === 'fish' ? 50 : 52;
      sprite.setDisplaySize(size, size);
      this.worldContainer.add(sprite);
      this.wildlifeActors.push({
        sprite,
        type: w.type,
        baseX: wx,
        baseY: wy,
        spotId: w.spotId,
        phase: i * 1.4,
        happy: false,
      });
    }

    // 6. Playful Otter (Marsh & Conservatory)
    if (this.region.otter && this.region.otter.waypoints.length > 0) {
      const startWp = this.region.otter.waypoints[0];
      const ox = startWp.col * TILE_SIZE + TILE_SIZE / 2;
      const oy = startWp.row * TILE_SIZE + TILE_SIZE / 2;
      this.otterSprite = this.add.sprite(ox, oy, 'otter_swim');
      this.otterSprite.setScale(OTTER_SCALE);
      this.otterSprite.play('otter_swim_loop');
      this.worldContainer.add(this.otterSprite);
    }

    // 7. Player Field Biologist
    const px = this.region.playerStart.col * TILE_SIZE + TILE_SIZE / 2;
    const py = this.region.playerStart.row * TILE_SIZE + TILE_SIZE / 2;
    this.playerCol = this.region.playerStart.col;
    this.playerRow = this.region.playerStart.row;

    this.playerShadow = this.add.ellipse(px, py + 24, 34, 14, 0x1b2b20, 0.35);
    this.player = this.add.sprite(px, py - 8, 'biologist');
    this.player.setScale(BIO_SCALE);
    this.worldContainer.add([this.playerShadow, this.player]);

    // 8. Spring Thaw frost shimmer overlay
    this.frostOverlay = this.add.rectangle(mapW / 2, mapH / 2, mapW, mapH, 0xc8f0ff, 0);
    this.worldContainer.add(this.frostOverlay);

    this.updateCameraLayout();

    if (showIntroBanner) {
      this.bus.emit('world:banner', this.region.introBanner);
    }
  }

  private updateCameraLayout(): void {
    if (!this.region || !this.cameras?.main) return;
    const vw = this.scale.width;
    const vh = this.scale.height;
    const mapW = this.region.cols * TILE_SIZE;
    const mapH = this.region.rows * TILE_SIZE;

    // Reserve breathing room for top HUD and bottom satchel
    const padX = vw < 700 ? 16 : 36;
    const padTop = vw < 700 ? 64 : 78;
    const padBottom = vw < 700 ? 74 : 88;
    const availW = Math.max(200, vw - padX * 2);
    const availH = Math.max(200, vh - padTop - padBottom);

    const zoom = Math.min(availW / mapW, availH / mapH, 1.25);
    const cam = this.cameras.main;
    cam.setZoom(zoom);
    // Center map slightly upward to clear the bottom satchel bar
    const offsetY = (padBottom - padTop) / (2 * zoom);
    cam.centerOn(mapW / 2, mapH / 2 + offsetY);
  }

  private handleWorldTap(wx: number, wy: number): void {
    // Did player tap near a sampling spot?
    for (const s of this.spots) {
      const distToTap = Phaser.Math.Distance.Between(wx, wy, s.x, s.y);
      if (distToTap <= TILE_SIZE * 0.75) {
        const distPlayer = Phaser.Math.Distance.Between(this.player.x, this.player.y, s.x, s.y);
        if (distPlayer <= INTERACT_RANGE) {
          this.dipSpot(s);
          return;
        }
        // Walk to nearest walkable neighbor of the spot
        const adj = this.findNearestWalkableTo(s.state.config.col, s.state.config.row);
        if (adj) {
          this.computePathTo(adj.col, adj.row);
        }
        return;
      }
    }

    const targetCol = Math.floor(wx / TILE_SIZE);
    const targetRow = Math.floor(wy / TILE_SIZE);
    if (
      targetCol >= 0 &&
      targetCol < this.region.cols &&
      targetRow >= 0 &&
      targetRow < this.region.rows &&
      isTileWalkable(this.region.grid[targetRow][targetCol])
    ) {
      this.computePathTo(targetCol, targetRow);
    }
  }

  private findNearestWalkableTo(col: number, row: number): { col: number; row: number } | null {
    const dirs = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ];
    let best: { col: number; row: number; dist: number } | null = null;
    for (const [dc, dr] of dirs) {
      const nc = col + dc;
      const nr = row + dr;
      if (
        nc >= 0 &&
        nc < this.region.cols &&
        nr >= 0 &&
        nr < this.region.rows &&
        isTileWalkable(this.region.grid[nr][nc])
      ) {
        const d = Math.abs(nc - this.playerCol) + Math.abs(nr - this.playerRow);
        if (!best || d < best.dist) {
          best = { col: nc, row: nr, dist: d };
        }
      }
    }
    return best ? { col: best.col, row: best.row } : null;
  }

  private computePathTo(goalCol: number, goalRow: number): void {
    const startCol = Math.max(0, Math.min(this.region.cols - 1, Math.floor(this.player.x / TILE_SIZE)));
    const startRow = Math.max(0, Math.min(this.region.rows - 1, Math.floor((this.player.y + 12) / TILE_SIZE)));
    if (startCol === goalCol && startRow === goalRow) {
      this.movePath = [];
      return;
    }

    const queue: Array<[number, number]> = [[startCol, startRow]];
    const parent = new Map<string, string | null>();
    const startKey = `${startCol},${startRow}`;
    parent.set(startKey, null);

    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    let found = false;

    while (queue.length > 0) {
      const [c, r] = queue.shift()!;
      if (c === goalCol && r === goalRow) {
        found = true;
        break;
      }
      for (const [dc, dr] of dirs) {
        const nc = c + dc;
        const nr = r + dr;
        const key = `${nc},${nr}`;
        if (
          nc >= 0 &&
          nc < this.region.cols &&
          nr >= 0 &&
          nr < this.region.rows &&
          !parent.has(key) &&
          isTileWalkable(this.region.grid[nr][nc])
        ) {
          parent.set(key, `${c},${r}`);
          queue.push([nc, nr]);
        }
      }
    }

    if (!found) return;
    const rev: Array<{ x: number; y: number }> = [];
    let cur: string | null = `${goalCol},${goalRow}`;
    while (cur && cur !== startKey) {
      const [cc, rr] = cur.split(',').map(Number);
      rev.push({ x: cc * TILE_SIZE + TILE_SIZE / 2, y: rr * TILE_SIZE + TILE_SIZE / 2 - 8 });
      cur = parent.get(cur) ?? null;
    }
    this.movePath = rev.reverse();
  }

  private getNearestSpot(): { spot: SpotVisual | null; dist: number } {
    let best: SpotVisual | null = null;
    let bestDist = Infinity;
    for (const s of this.spots) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y + 8, s.x, s.y);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return { spot: best, dist: bestDist };
  }

  public dipNearest(): boolean {
    if (this.screen !== 'playing') return false;
    const { spot, dist } = this.getNearestSpot();
    if (!spot || dist > INTERACT_RANGE || spot.state.restored) return false;
    return this.dipSpot(spot);
  }

  private dipSpot(sv: SpotVisual): boolean {
    this.audio.unlockAndStartBgm();
    this.audio.play('dip');
    sv.state.tested = true;

    const colorNum = getPhColorNum(sv.state.ph);
    sv.stripBg.setVisible(true);
    sv.stripColor.setVisible(true);
    sv.stripColor.setFillStyle(colorNum, 1);

    // Watercolor indicator bloom expanding around the beaker!
    sv.bloomRing.setFillStyle(colorNum, 0.58);
    sv.bloomRing.setStrokeStyle(3, 0xffffff, 0.85);
    sv.bloomRing.setScale(0.4);
    sv.bloomRing.setAlpha(0.9);
    this.tweens.add({
      targets: sv.bloomRing,
      scale: 3.1,
      alpha: 0,
      duration: 850,
      ease: 'Cubic.easeOut',
    });

    // Subtle bounce on beaker
    this.tweens.add({
      targets: sv.beaker,
      scaleY: sv.beaker.scaleY * 1.12,
      duration: 130,
      yoyo: true,
    });

    // Floating pH watercolor toast
    const label = this.saveData.hasDigitalMeter
      ? `pH ${sv.state.ph.toFixed(1)}`
      : 'Strip Dipped!';
    this.spawnFloatingText(sv.x, sv.y - 34, label, getPhColorHex(sv.state.ph));

    // Check if already in target survival band
    if (isWithinBand(sv.state.ph, sv.state.config.targetMin, sv.state.config.targetMax)) {
      this.markSpotRestored(sv);
    }

    this.emitHud();
    return true;
  }

  public applyAmendment(id: AmendmentId): boolean {
    if (this.screen !== 'playing') return false;
    const { spot, dist } = this.getNearestSpot();
    if (!spot || dist > INTERACT_RANGE) return false;
    if (!spot.state.tested || spot.state.restored || spot.state.cooldownSec > 0) return false;

    const amend = AMENDMENTS[id];
    const oldPh = spot.state.ph;
    const newPh = clampPh(oldPh + amend.delta);
    spot.state.ph = newPh;

    const colorNum = getPhColorNum(newPh);
    spot.stripColor.setFillStyle(colorNum, 1);
    spot.murkGlow.setFillStyle(colorNum, 0.42);

    // Animated watercolor bloom in new pH color
    spot.bloomRing.setFillStyle(colorNum, 0.55);
    spot.bloomRing.setStrokeStyle(2.5, amend.colorNum, 0.9);
    spot.bloomRing.setScale(0.5);
    spot.bloomRing.setAlpha(0.88);
    this.tweens.add({
      targets: spot.bloomRing,
      scale: this.saveData.hasDroppers ? 2.6 : 3.0,
      alpha: 0,
      duration: this.saveData.hasDroppers ? 550 : 750,
      ease: 'Quad.easeOut',
    });

    // Check overcorrection!
    if (didOvercorrect(oldPh, newPh, spot.state.config.targetMin, spot.state.config.targetMax)) {
      spot.state.overcorrectCount++;
      spot.state.cooldownSec = this.saveData.hasDroppers ? 1.4 : 2.5;
      this.audio.play('fizz');
      this.spawnFizzBubbles(spot.x, spot.y - 8, colorNum);
      this.spawnFloatingText(spot.x, svY(spot), 'Overcorrected! Fizzing...', '#e05a38');
      this.cameras.main.shake(160, 0.004);
    } else {
      this.audio.play('dose');
      const deltaStr = amend.delta > 0 ? `+${amend.delta}` : `${amend.delta}`;
      const text = this.saveData.hasDigitalMeter
        ? `${amend.name} → pH ${newPh.toFixed(1)}`
        : `${amend.name} (${deltaStr})`;
      this.spawnFloatingText(spot.x, svY(spot), text, getPhColorHex(newPh));
    }

    // Check if restored!
    if (isWithinBand(newPh, spot.state.config.targetMin, spot.state.config.targetMax)) {
      this.markSpotRestored(spot);
    }

    this.emitHud();
    return true;
  }

  private markSpotRestored(sv: SpotVisual): void {
    if (sv.state.restored) return;
    sv.state.restored = true;
    sv.state.cooldownSec = 0;
    sv.murkGlow.setFillStyle(0x4be3a8, 0.34);

    this.saveData.score += 150;
    this.onSaveChanged();

    this.audio.play('restore');
    this.spawnSparkles(sv.x, sv.y - 8, 0x8ef5c2);
    this.spawnFloatingText(sv.x, sv.y - 46, 'Habitat Thriving!', '#2cb67d');

    // Perk up associated wildlife!
    for (const w of this.wildlifeActors) {
      if (!w.spotId || w.spotId === sv.state.config.id) {
        w.happy = true;
        this.spawnSparkles(w.sprite.x, w.sprite.y, 0xffe47a);
      }
    }

    // Check if whole region is complete
    const allRestored = this.spots.every((s) => s.state.restored);
    if (allRestored && !this.regionCompleteShown) {
      this.regionCompleteShown = true;
      this.completeRegion();
    }
  }

  private completeRegion(): void {
    if (!this.saveData.completedRegions.includes(this.region.id)) {
      this.saveData.completedRegions.push(this.region.id);
    }
    if (!this.saveData.badges.includes(this.region.badgeName)) {
      this.saveData.badges.push(this.region.badgeName);
    }
    if (this.region.unlockReward === 'droppers') {
      this.saveData.hasDroppers = true;
    }
    if (this.region.unlockReward === 'meter') {
      this.saveData.hasDigitalMeter = true;
    }
    this.saveData.score += 300;
    this.onSaveChanged();

    this.audio.play('badge');
    this.time.delayedCall(650, () => {
      this.bus.emit('world:regionComplete', {
        region: this.region,
        hasNext: this.regionIndex < REGIONS.length - 1,
      });
    });
  }

  private spawnFizzBubbles(x: number, y: number, colorNum: number): void {
    const emitter = this.add.particles(x, y, 'soft_dot', {
      speed: { min: 35, max: 95 },
      angle: { min: 230, max: 310 },
      scale: { start: 0.45, end: 0.05 },
      alpha: { start: 0.9, end: 0 },
      lifespan: 650,
      tint: [0xffffff, colorNum, 0xffe7a8],
      quantity: 14,
      emitting: false,
    });
    this.worldContainer.add(emitter);
    emitter.explode(16);
    this.time.delayedCall(750, () => emitter.destroy());
  }

  private spawnSparkles(x: number, y: number, tintColor: number): void {
    const emitter = this.add.particles(x, y, 'soft_dot', {
      speed: { min: 40, max: 130 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.42, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 900,
      tint: [0xffffff, tintColor, 0xfff08a],
      quantity: 18,
      emitting: false,
    });
    this.worldContainer.add(emitter);
    emitter.explode(20);
    this.time.delayedCall(1000, () => emitter.destroy());
  }

  private spawnFloatingText(x: number, y: number, msg: string, colorHex: string): void {
    const txt = this.add.text(x, y, msg, {
      fontFamily: 'SpectralBold, Georgia, serif',
      fontSize: '16px',
      color: '#fffef8',
      stroke: '#2a2016',
      strokeThickness: 4,
      backgroundColor: colorHex,
      padding: { x: 8, y: 3 },
    });
    txt.setOrigin(0.5, 0.5);
    this.worldContainer.add(txt);
    this.tweens.add({
      targets: txt,
      y: y - 36,
      alpha: 0,
      duration: 1250,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  public stepSimulation(dtSec: number): void {
    const dt = Math.min(dtSec, 0.05);
    this.elapsedSec += dt;

    // Animate wildlife (perks up with joyful hops/glides when restored!)
    for (const w of this.wildlifeActors) {
      const speed = w.happy ? 4.4 : 1.7;
      const amp = w.happy ? 9 : 3.5;
      if (w.type === 'dragonfly') {
        w.sprite.x = w.baseX + Math.cos(this.elapsedSec * speed * 0.7 + w.phase) * (w.happy ? 24 : 10);
        w.sprite.y = w.baseY + Math.sin(this.elapsedSec * speed + w.phase) * amp;
      } else if (w.type === 'fish') {
        const dx = Math.sin(this.elapsedSec * speed * 0.55 + w.phase) * (w.happy ? 22 : 9);
        w.sprite.x = w.baseX + dx;
        w.sprite.setFlipX(Math.cos(this.elapsedSec * speed * 0.55 + w.phase) < 0);
      } else {
        // Frog gentle hop when happy
        const hop = w.happy ? Math.abs(Math.sin(this.elapsedSec * 4.5 + w.phase)) * 12 : Math.sin(this.elapsedSec * 2 + w.phase) * 2;
        w.sprite.y = w.baseY - hop;
      }
    }

    // Update spot cooldowns & visuals
    let hudDirty = false;
    for (const sv of this.spots) {
      if (sv.state.cooldownSec > 0) {
        sv.state.cooldownSec = Math.max(0, sv.state.cooldownSec - dt);
        hudDirty = true;
        sv.cooldownArc.clear();
        if (sv.state.cooldownSec > 0) {
          const maxCd = this.saveData.hasDroppers ? 1.4 : 2.5;
          const pct = sv.state.cooldownSec / maxCd;
          sv.cooldownArc.lineStyle(4, 0xf27d42, 0.92);
          sv.cooldownArc.beginPath();
          sv.cooldownArc.arc(sv.x, sv.y - 4, 29, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
          sv.cooldownArc.strokePath();
        }
      }
    }

    if (this.screen !== 'playing') {
      return;
    }

    // Handle keyboard one-shot actions
    if (Phaser.Input.Keyboard.JustDown(this.keySpace) || Phaser.Input.Keyboard.JustDown(this.keyE)) {
      this.dipNearest();
    }
    if (Phaser.Input.Keyboard.JustDown(this.amendKeys.vinegar)) this.applyAmendment('vinegar');
    if (Phaser.Input.Keyboard.JustDown(this.amendKeys.lemon)) this.applyAmendment('lemon');
    if (Phaser.Input.Keyboard.JustDown(this.amendKeys.baking_soda)) this.applyAmendment('baking_soda');
    if (Phaser.Input.Keyboard.JustDown(this.amendKeys.lime)) this.applyAmendment('lime');

    // Movement input (WASD + Arrows + Hardware Gamepad)
    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      if (Math.abs(pad.axes[0] ?? 0) > 0.25) vx += pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.25) vy += pad.axes[1];
    }

    if (vx !== 0 || vy !== 0) {
      this.movePath = [];
      const len = Math.hypot(vx, vy);
      this.tryMovePlayer((vx / len) * PLAYER_SPEED * dt, (vy / len) * PLAYER_SPEED * dt);
    } else if (this.movePath.length > 0) {
      const next = this.movePath[0];
      const dx = next.x - this.player.x;
      const dy = next.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) {
        this.movePath.shift();
      } else {
        this.tryMovePlayer((dx / dist) * PLAYER_SPEED * dt, (dy / dist) * PLAYER_SPEED * dt);
      }
    } else {
      this.setWalking(false);
    }

    // Playful otter patrol & occasional beaker bump
    this.updateOtter(dt);

    // Spring Thaw event
    this.updateSpringThaw(dt);

    if (hudDirty) {
      this.emitHud();
    }
  }

  private tryMovePlayer(dx: number, dy: number): void {
    const prevCol = this.playerCol;
    const prevRow = this.playerRow;
    let moved = false;

    const tryAxis = (nx: number, ny: number): boolean => {
      const footY = ny + 18;
      const c = Math.floor(nx / TILE_SIZE);
      const r = Math.floor(footY / TILE_SIZE);
      if (c < 0 || c >= this.region.cols || r < 0 || r >= this.region.rows) return false;
      return isTileWalkable(this.region.grid[r][c]);
    };

    if (dx !== 0 && tryAxis(this.player.x + dx, this.player.y)) {
      this.player.x += dx;
      moved = true;
    }
    if (dy !== 0 && tryAxis(this.player.x, this.player.y + dy)) {
      this.player.y += dy;
      moved = true;
    }

    this.playerShadow.setPosition(this.player.x, this.player.y + 30);
    if (dx < -0.5) this.player.setFlipX(true);
    else if (dx > 0.5) this.player.setFlipX(false);

    this.setWalking(moved);

    this.playerCol = Math.floor(this.player.x / TILE_SIZE);
    this.playerRow = Math.floor((this.player.y + 18) / TILE_SIZE);
    if (this.playerCol !== prevCol || this.playerRow !== prevRow || moved) {
      this.emitHud();
    }
  }

  private setWalking(walking: boolean): void {
    if (walking === this.isWalking) return;
    this.isWalking = walking;
    if (walking) {
      this.player.play('bio_walk', true);
    } else {
      this.player.stop();
      this.player.setTexture('biologist');
    }
  }

  private updateOtter(dt: number): void {
    if (!this.otterSprite || !this.region.otter) return;
    const wps = this.region.otter.waypoints;
    const targetWp = wps[this.otterWaypointIdx % wps.length];
    const tx = targetWp.col * TILE_SIZE + TILE_SIZE / 2;
    const ty = targetWp.row * TILE_SIZE + TILE_SIZE / 2;

    const dx = tx - this.otterSprite.x;
    const dy = ty - this.otterSprite.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 10) {
      this.otterWaypointIdx = (this.otterWaypointIdx + 1) % wps.length;
    } else {
      const speed = 78;
      this.otterSprite.x += (dx / dist) * speed * dt;
      this.otterSprite.y += (dy / dist) * speed * dt;
      this.otterSprite.setFlipX(dx < 0);
    }

    this.otterBumpTimer -= dt;
    if (this.otterBumpTimer <= 0) {
      this.otterBumpTimer = this.region.otter.bumpIntervalSec;
      const unrestored = this.spots.filter((s) => !s.state.restored && s.state.tested);
      if (unrestored.length > 0) {
        const victim = unrestored[Math.floor(Math.random() * unrestored.length)];
        const nudge = Math.random() < 0.5 ? -0.75 : 0.75;
        victim.state.ph = clampPh(victim.state.ph + nudge);
        victim.stripColor.setFillStyle(getPhColorNum(victim.state.ph), 1);
        this.audio.play('otter');
        this.spawnSparkles(victim.x, victim.y, 0x8ad8eb);
        this.spawnFloatingText(victim.x, victim.y - 36, 'Otter Splash!', '#2a8a8e');
        this.bus.emit(
          'world:banner',
          `Playful otter bumped ${victim.state.config.name}! Check its indicator strip.`
        );
        this.emitHud();
      }
    }
  }

  private updateSpringThaw(dt: number): void {
    if (!this.region.springThawIntervalSec) return;
    this.springThawTimer -= dt;
    if (this.springThawTimer <= 0) {
      this.springThawTimer = this.region.springThawIntervalSec;
      const unrestored = this.spots.filter((s) => !s.state.restored);
      if (unrestored.length === 0) return;

      this.audio.play('thaw');
      if (this.frostOverlay) {
        this.frostOverlay.setAlpha(0.28);
        this.tweens.add({
          targets: this.frostOverlay,
          alpha: 0,
          duration: 1300,
          ease: 'Sine.easeOut',
        });
      }

      for (const s of unrestored) {
        // Snowmelt dilutes water/soil samples toward neutral pH 7.0
        const diff = 7.0 - s.state.ph;
        if (Math.abs(diff) > 0.25) {
          const shift = Math.sign(diff) * Math.min(0.75, Math.abs(diff));
          s.state.ph = clampPh(s.state.ph + shift);
          if (s.state.tested) {
            s.stripColor.setFillStyle(getPhColorNum(s.state.ph), 1);
          }
          this.spawnSparkles(s.x, s.y, 0xd4f4ff);
        }
      }

      this.bus.emit(
        'world:banner',
        'Spring Thaw snowmelt! Unrestored samples diluted slightly toward neutral pH 7.'
      );
      this.emitHud();
    }
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  public getHudSnapshot(): HudSnapshot {
    const { spot, dist } = this.getNearestSpot();
    const restoredCount = this.spots.filter((s) => s.state.restored).length;
    return {
      screen: this.screen,
      regionIndex: this.regionIndex,
      regionName: this.region?.name ?? 'Backyard Creek',
      restoredCount,
      totalSpots: this.spots.length,
      score: this.saveData?.score ?? 0,
      hasDroppers: Boolean(this.saveData?.hasDroppers),
      hasDigitalMeter: Boolean(this.saveData?.hasDigitalMeter),
      badges: [...(this.saveData?.badges ?? [])],
      completedRegions: [...(this.saveData?.completedRegions ?? [])],
      activeSpot: spot ? { ...spot.state } : null,
      inRange: Boolean(spot && dist <= INTERACT_RANGE),
      muted: this.audio?.isMuted() ?? false,
    };
  }

  public emitHud(): void {
    this.bus?.emit('world:hud', this.getHudSnapshot());
  }

  public getPlayerDebug(): { x: number; y: number; col: number; row: number } {
    return {
      x: Math.round(this.player?.x ?? 0),
      y: Math.round(this.player?.y ?? 0),
      col: this.playerCol,
      row: this.playerRow,
    };
  }
}

function svY(spot: SpotVisual): number {
  return spot.y - 38;
}
