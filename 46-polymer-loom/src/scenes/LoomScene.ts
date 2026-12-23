import Phaser from 'phaser';
import {
  buildPresetBlueprint,
  CATALYST_ORDER,
  CATALYSTS,
  CONTRACTS,
  LOOM_COLS,
  LOOM_ROWS,
  MONOMER_ORDER,
  MONOMERS,
  nodeId,
} from '../data/chemistry';
import { ChamberBounds, PolymerSim } from '../physics/PolymerSim';
import { SoundManager } from '../audio/SoundManager';
import { HudController } from '../ui/HudController';
import { getTotalStars, saveGameData } from '../platform';
import type {
  ContractSpec,
  CrossLinkType,
  LoomBlueprint,
  LoomBond,
  LoomNode,
  MonomerType,
  SaveData,
  TestMode,
  TestResult,
  ToolMode,
} from '../types';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

export class LoomScene extends Phaser.Scene {
  public phase: 'title' | 'weave' | 'test' | 'result' = 'title';
  public currentContract: ContractSpec = CONTRACTS[0];
  public activeTestMode: TestMode = 'pull';
  public sim!: PolymerSim;
  public saveData!: SaveData;
  public audio!: SoundManager;
  public hud!: HudController;

  private nodes = new Map<string, LoomNode>();
  private bonds: LoomBond[] = [];

  private selectedTool: ToolMode = 'weave';
  private selectedMonomer: MonomerType = 'flex';
  private selectedCatalyst: CrossLinkType = 'flexible';

  private isPointerDown = false;
  private dragStartNodeId: string | null = null;
  private lastDragNodeId: string | null = null;
  private pointerX = 0;
  private pointerY = 0;
  private hoverNodeId: string | null = null;

  // Phaser display objects (recreated in create())
  private bgImage!: Phaser.GameObjects.Image;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private bondGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private leftJawSprite!: Phaser.GameObjects.Image;
  private rightJawSprite!: Phaser.GameObjects.Image;
  private impactorSprite!: Phaser.GameObjects.Image;
  private beadSprites = new Map<string, Phaser.GameObjects.Image>();

  private sparks: SparkParticle[] = [];
  private rings: ShockRing[] = [];
  private titleWaveTime = 0;
  private isPaused = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LoomScene' });
  }

  public attachServices(save: SaveData, sound: SoundManager, hud: HudController): void {
    this.saveData = save;
    this.audio = sound;
    this.hud = hud;
  }

  public preload(): void {
    this.load.image('lab_stage', 'assets/backgrounds/lab_stage.png');
    this.load.image('bead_flex', 'assets/sprites/bead_flex.png');
    this.load.image('bead_elasto', 'assets/sprites/bead_elasto.png');
    this.load.image('bead_aramid', 'assets/sprites/bead_aramid.png');
    this.load.image('bead_thermo', 'assets/sprites/bead_thermo.png');
    this.load.image('bead_bio', 'assets/sprites/bead_bio.png');
    this.load.image('impactor', 'assets/sprites/impactor.png');
    this.load.image('clamp_jaw', 'assets/sprites/clamp_jaw.png');
  }

  public create(): void {
    this.phase = 'title';
    this.isPointerDown = false;
    this.dragStartNodeId = null;
    this.lastDragNodeId = null;
    this.hoverNodeId = null;
    this.sparks = [];
    this.rings = [];
    this.beadSprites.clear();

    const bounds = this.computeBounds(this.scale.width, this.scale.height);
    this.sim = new PolymerSim(bounds);

    this.bgImage = this.add.image(this.scale.width * 0.5, this.scale.height * 0.5, 'lab_stage');
    this.bgImage.setDepth(0);

    this.gridGfx = this.add.graphics().setDepth(2);
    this.bondGfx = this.add.graphics().setDepth(5);
    this.fxGfx = this.add.graphics().setDepth(12);

    this.leftJawSprite = this.add.image(bounds.loomLeftX, (bounds.loomTopY + bounds.loomBottomY) * 0.5, 'clamp_jaw');
    this.leftJawSprite.setOrigin(0.76, 0.5).setDepth(6);

    this.rightJawSprite = this.add.image(bounds.loomRightX, (bounds.loomTopY + bounds.loomBottomY) * 0.5, 'clamp_jaw');
    this.rightJawSprite.setFlipX(true).setOrigin(0.24, 0.5).setDepth(6);

    this.impactorSprite = this.add.image(-500, -500, 'impactor');
    this.impactorSprite.setDepth(11).setVisible(false);

    // Load saved contract & starter weave for live title preview
    const savedContract =
      CONTRACTS.find((c) => c.id === this.saveData?.currentContractId) ?? CONTRACTS[0];
    this.currentContract = savedContract;
    this.activeTestMode = savedContract.mode;
    this.loadBlueprint(buildPresetBlueprint('film'));

    this.applyLayout(this.scale.width, this.scale.height);

    // Bind pointer events
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.audio?.updateTensionHum(0, false);
    });

    if (this.hud && this.saveData) {
      this.hud.setMuted(this.saveData.muted);
      this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
      this.hud.showTitle();
    }
  }

  private computeBounds(w: number, h: number): ChamberBounds {
    const compact = h < 480 || w < 860;
    const topReserve = compact ? 104 : 132;
    const bottomReserve = compact ? 66 : 86;
    const sidePad = Math.max(24, w * 0.045);

    const leftX = sidePad;
    const rightX = Math.max(leftX + 260, w - sidePad);
    const topY = topReserve;
    const bottomY = Math.max(topY + 150, h - bottomReserve);

    const chamberW = rightX - leftX;
    const chamberH = bottomY - topY;

    // Leave extra room on the right for the right clamp jaw to pull outward during Pull/Tear tests!
    const loomW = Math.min(chamberW * 0.56, 620);
    const loomH = Math.min(chamberH * 0.72, 310);

    const loomLeftX = leftX + Math.max(46, chamberW * 0.13);
    const loomRightX = loomLeftX + loomW;
    const centerY = topY + chamberH * 0.5;
    const loomTopY = centerY - loomH * 0.5;
    const loomBottomY = centerY + loomH * 0.5;

    return {
      leftX,
      rightX,
      topY,
      bottomY,
      loomLeftX,
      loomRightX,
      loomTopY,
      loomBottomY,
      cellW: loomW / (LOOM_COLS - 1),
      cellH: loomH / (LOOM_ROWS - 1),
    };
  }

  private applyLayout(w: number, h: number): void {
    const bounds = this.computeBounds(w, h);
    this.sim.updateBounds(bounds);

    // Cover viewport with lab_stage background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Scale jaws to match the 5 loom rows
    const loomH = bounds.loomBottomY - bounds.loomTopY;
    const jawScale = Math.max(0.32, (loomH * 1.24) / 512);
    const centerY = (bounds.loomTopY + bounds.loomBottomY) * 0.5;
    this.leftJawSprite.setPosition(this.sim.leftJawX, centerY).setScale(jawScale);
    this.rightJawSprite.setPosition(this.sim.rightJawX, centerY).setScale(jawScale);

    this.syncBeadSprites();
  }

  public startGame(): void {
    this.audio?.unlock();
    this.phase = 'weave';
    this.sim.stopTest();
    this.hud.showGameplay();
    this.hud.setPhase('weave', this.activeTestMode);
    this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
    this.hud.setStatus(this.currentContract.hint);
    this.syncBeadSprites();
  }

  public setTool(tool: ToolMode): void {
    this.audio?.unlock();
    this.selectedTool = tool;
    if (tool === 'weave') {
      this.hud.setStatus('Drag across grid nodes to weave monomer chains between the left & right clamps.');
    } else if (tool === 'crosslink') {
      this.hud.setStatus('Drag between adjacent monomer beads to add cross-link catalyst bridges.');
    } else {
      this.hud.setStatus('Click or drag over monomer beads to erase them.');
    }
  }

  public setMonomer(monomer: MonomerType): void {
    this.audio?.unlock();
    this.selectedMonomer = monomer;
    const spec = MONOMERS[monomer];
    this.hud.setStatus(`${spec.name} (${spec.chemistryLabel}): ${spec.shortTag}`);
  }

  public setCatalyst(catalyst: CrossLinkType): void {
    this.audio?.unlock();
    this.selectedCatalyst = catalyst;
    const spec = CATALYSTS[catalyst];
    this.hud.setStatus(`${spec.name} catalyst: ${spec.shortTag}`);
  }

  public setSandboxMode(mode: TestMode): void {
    this.activeTestMode = mode;
    if (this.phase === 'weave') {
      this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
    }
  }

  public selectContract(contractId: string): void {
    const found = CONTRACTS.find((c) => c.id === contractId);
    if (!found) return;
    this.currentContract = found;
    this.activeTestMode = found.mode;
    this.saveData.currentContractId = found.id;
    saveGameData(this.saveData);

    this.sim.stopTest();
    this.phase = 'weave';
    this.hud.setPhase('weave', this.activeTestMode);
    this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
    this.hud.setStatus(found.hint);

    // Give a helpful starter weave if the loom is empty
    if (this.nodes.size === 0) {
      const defaultPreset =
        found.mode === 'impact' ? 'rubber' : found.index >= 3 ? 'armor' : 'film';
      this.loadBlueprint(buildPresetBlueprint(defaultPreset));
    }
    this.syncBeadSprites();
  }

  public nextContract(): void {
    const idx = CONTRACTS.findIndex((c) => c.id === this.currentContract.id);
    const next = CONTRACTS[Math.min(CONTRACTS.length - 1, idx + 1)];
    if (next) {
      this.selectContract(next.id);
    }
  }

  public loadPreset(preset: 'film' | 'rubber' | 'armor' | 'clear'): void {
    this.audio?.unlock();
    if (this.phase === 'test') {
      this.stopTest();
    }
    this.loadBlueprint(buildPresetBlueprint(preset));
    if (preset === 'clear') {
      this.audio?.playErase();
      this.hud.setStatus('Loom cleared. Drag across nodes to weave a new polymer.');
    } else {
      this.audio?.playLinkConnect(true);
      this.hud.setStatus(`Loaded ${preset} starter weave. Tweak monomers/cross-links or Run Test!`);
    }
  }

  private loadBlueprint(bp: LoomBlueprint): void {
    this.nodes.clear();
    for (const n of bp.nodes) {
      this.nodes.set(n.id, { ...n });
    }
    this.bonds = bp.bonds.map((b) => ({ ...b }));
    this.syncBeadSprites();
  }

  public getBlueprint(): LoomBlueprint {
    return {
      nodes: Array.from(this.nodes.values()),
      bonds: this.bonds.map((b) => ({ ...b })),
    };
  }

  public runTest(): void {
    this.audio?.unlock();
    if (this.nodes.size < 2 || this.bonds.length < 1) {
      this.hud.setStatus('Weave at least one chain connecting the left and right clamps first!');
      return;
    }

    const hasLeft = Array.from(this.nodes.values()).some((n) => n.col === 0);
    const hasRight = Array.from(this.nodes.values()).some((n) => n.col === LOOM_COLS - 1);
    if (!hasLeft || !hasRight) {
      this.hud.setStatus('Connect your polymer to BOTH the left and right clamp jaws before testing!');
      return;
    }

    this.phase = 'test';
    this.sparks = [];
    this.rings = [];
    this.sim.startTest(this.getBlueprint(), this.currentContract, this.activeTestMode);
    this.hud.setPhase('test', this.activeTestMode);
    this.hud.setStatus(
      this.activeTestMode === 'impact'
        ? 'Dropping tungsten impactors onto polymer membrane...'
        : 'Ramping tensile load — watch chains stretch and thin under strain!'
    );
    this.syncBeadSprites();
  }

  public stopTest(): void {
    this.sim.stopTest();
    this.audio?.updateTensionHum(0, false);
    this.impactorSprite.setVisible(false);
    this.phase = 'weave';
    this.hud.setPhase('weave', this.activeTestMode);
    this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);
    this.hud.setStatus(this.currentContract.hint);
    this.syncBeadSprites();
  }

  public setOverdrive(active: boolean): void {
    if (this.sim && this.phase === 'test') {
      this.sim.overdrive = active;
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
    if (paused) {
      this.audio?.updateTensionHum(0, false);
    }
  }

  public stepSimulation(dt: number): void {
    if (this.isPaused) return;
    if (this.phase === 'title') {
      this.titleWaveTime += dt;
      return;
    }

    if (this.phase === 'test') {
      this.sim.step(dt);

      // Process snap events
      while (this.sim.pendingSnaps.length > 0) {
        const snap = this.sim.pendingSnaps.shift()!;
        this.audio?.playBondSnap(snap.brittle);
        this.spawnSnapSparks(snap.x, snap.y, snap.colorHex, snap.brittle);
      }

      // Process bounce events
      while (this.sim.pendingBounces.length > 0) {
        const bounce = this.sim.pendingBounces.shift()!;
        this.audio?.playImpactBounce(bounce.intensity);
        this.rings.push({
          x: bounce.x,
          y: bounce.y,
          radius: 14,
          maxRadius: 72 + bounce.intensity * 48,
          alpha: 0.9,
          color: 0xff9f43,
        });
      }

      this.audio?.updateTensionHum(this.sim.metrics.peakStrain, !this.sim.finished);
      this.hud?.updateGauges(this.sim.metrics, this.currentContract);

      // Live chemistry feedback banner
      if (this.sim.metrics.peakStrain > 0.82) {
        this.hud?.setStatus('WARNING: Chains necking into thin threads near breaking point!');
      } else if (this.sim.metrics.peakStrain > 0.5) {
        this.hud?.setStatus('High tensile stress — laboratory grid warping toward peak strain zone.');
      }

      if (this.sim.finished) {
        this.finishTest();
      }
    } else {
      this.sim.step(dt);
    }

    this.updateEffects(dt);
  }

  private finishTest(): void {
    this.audio?.updateTensionHum(0, false);
    this.phase = 'result';

    const m = this.sim.metrics;
    const c = this.currentContract;
    const t = c.targets;

    let passed = true;
    if (!c.isSandbox) {
      if (t.minStressN !== undefined && m.peakStressN < t.minStressN) passed = false;
      if (t.minStretchPct !== undefined && m.peakStretchPct < t.minStretchPct) passed = false;
      if (t.maxStretchPct !== undefined && m.peakStretchPct > t.maxStretchPct) passed = false;
      if (t.requiredImpacts !== undefined && m.impactsCaught < t.requiredImpacts) passed = false;
      if (t.minBioRatio !== undefined && m.bioRatio < t.minBioRatio) passed = false;
      if (m.integrityPct < t.minIntegrityPct) passed = false;
    }

    let stars = 0;
    if (passed && !c.isSandbox) {
      stars = 1;
      if (m.integrityPct >= Math.min(95, t.minIntegrityPct + 12)) {
        stars = 2;
      }
      const efficient = this.nodes.size <= c.parBeadCount + 4;
      const ecoBoost = m.bioRatio >= 0.3;
      if (stars === 2 && (efficient || ecoBoost || m.integrityPct >= 95)) {
        stars = 3;
      }
    }

    const prevStars = getTotalStars(this.saveData);
    const oldBest = this.saveData.starsByContract[c.id] ?? 0;
    const newStarsEarned = Math.max(0, stars - oldBest);
    if (!c.isSandbox && stars > oldBest) {
      this.saveData.starsByContract[c.id] = stars;
      saveGameData(this.saveData);
    }
    const afterStars = getTotalStars(this.saveData);

    // Check newly unlocked monomers & catalysts
    const newlyUnlocked: string[] = [];
    for (const id of MONOMER_ORDER) {
      const spec = MONOMERS[id];
      if (spec.unlockStars > prevStars && spec.unlockStars <= afterStars) {
        newlyUnlocked.push(`${spec.name} Monomer`);
      }
    }
    for (const id of CATALYST_ORDER) {
      const spec = CATALYSTS[id];
      if (spec.unlockStars > prevStars && spec.unlockStars <= afterStars) {
        newlyUnlocked.push(`${spec.name} Catalyst`);
      }
    }

    const insight = this.buildChemistryInsight(passed, c, m);
    const result: TestResult = {
      passed,
      stars,
      newStarsEarned,
      newlyUnlocked,
      metrics: { ...m },
      insight,
    };

    this.audio?.playContractResult(passed, stars);
    this.hud.refreshProgress(this.saveData, this.currentContract, this.activeTestMode);

    const idx = CONTRACTS.findIndex((item) => item.id === c.id);
    const hasNext = idx >= 0 && idx < CONTRACTS.length - 1;
    this.hud.showResult(result, c, hasNext);
  }

  private buildChemistryInsight(passed: boolean, c: ContractSpec, m: PolymerSim['metrics']): string {
    if (c.isSandbox) {
      return `Sandbox run recorded ${m.peakStressN} N peak load and ${m.peakStretchPct}% elongation with ${m.integrityPct}% intact bonds.`;
    }
    if (passed) {
      if (c.id === 'cling_film') {
        return 'Linear thermoplastic chains slide and uncoil smoothly when lightly cross-linked, giving high stretch before yield.';
      }
      if (c.mode === 'impact') {
        return 'Coiled elastomer chains store kinetic impact energy and snap back cleanly when cross-links prevent permanent slip.';
      }
      if (c.tearNotch) {
        return 'Cross-linked crystalline chains redistribute stress around the laser notch, arresting tear propagation.';
      }
      return 'Dense covalent cross-linking locks polymer chains into a rigid thermoset network capable of resisting extreme tensile loads.';
    }

    if (c.targets.minStretchPct && m.peakStretchPct < c.targets.minStretchPct) {
      return 'Too rigid! Reduce cross-links or swap to flexible Flex-Ene linear chains so the polymer can elongate further.';
    }
    if (c.targets.maxStretchPct && m.peakStretchPct > c.targets.maxStretchPct) {
      return 'Too stretchy! Add Covalent/Lattice cross-links and rigid Aramid-Link or Thermo-Resin monomers to limit deformation.';
    }
    if (c.targets.minBioRatio && m.bioRatio < c.targets.minBioRatio) {
      return `Bio-Cellulose content was ${Math.round(m.bioRatio * 100)}%. Weave at least ${Math.round(c.targets.minBioRatio * 100)}% natural Bio-Cellulose beads.`;
    }
    if (c.mode === 'impact') {
      return 'Impactor punched through! Add more horizontal Elasto-Mer chains and connect adjacent rows with Flex Bridge cross-links.';
    }
    return 'Chains snapped before meeting target tension. Add more parallel chains or reinforce high-stress zones with cross-links.';
  }

  private spawnSnapSparks(x: number, y: number, color: number, brittle: boolean): void {
    const count = brittle ? 14 : 8;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (brittle ? 140 : 95) + Math.random() * 110;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.55,
        color: brittle ? 0xff7be9 : color,
        size: brittle ? 3.5 : 2.6,
      });
    }
    this.rings.push({
      x,
      y,
      radius: 6,
      maxRadius: brittle ? 52 : 34,
      alpha: 0.85,
      color: 0xff3b5c,
    });
  }

  private updateEffects(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 10);
      r.alpha -= dt * 2.1;
      if (r.alpha <= 0) this.rings.splice(i, 1);
    }
  }

  // --- Pointer Weaving Interaction ---

  private findNearestGridNode(px: number, py: number): { col: number; row: number; id: string } | null {
    const b = this.sim.bounds;
    const hitRadius = Math.max(24, Math.min(b.cellW, b.cellH) * 0.46);
    let best: { col: number; row: number; id: string; dist: number } | null = null;

    for (let r = 0; r < LOOM_ROWS; r++) {
      for (let c = 0; c < LOOM_COLS; c++) {
        const pos = this.sim.getNodePosition(c, r);
        const dist = Math.hypot(px - pos.x, py - pos.y);
        if (dist <= hitRadius && (!best || dist < best.dist)) {
          best = { col: c, row: r, id: nodeId(c, r), dist };
        }
      }
    }
    return best ? { col: best.col, row: best.row, id: best.id } : null;
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    this.audio?.unlock();
    if (this.phase !== 'weave') return;

    this.isPointerDown = true;
    this.pointerX = pointer.x;
    this.pointerY = pointer.y;

    const hit = this.findNearestGridNode(pointer.x, pointer.y);
    if (!hit) return;

    if (this.selectedTool === 'erase') {
      this.eraseNode(hit.id);
      return;
    }

    if (this.selectedTool === 'weave') {
      this.placeOrUpdateNode(hit.col, hit.row, this.selectedMonomer);
      this.dragStartNodeId = hit.id;
      this.lastDragNodeId = hit.id;
      return;
    }

    if (this.selectedTool === 'crosslink') {
      if (this.nodes.has(hit.id)) {
        this.dragStartNodeId = hit.id;
        this.lastDragNodeId = hit.id;
      }
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    this.pointerX = pointer.x;
    this.pointerY = pointer.y;
    if (this.phase !== 'weave') {
      this.hoverNodeId = null;
      return;
    }

    const hit = this.findNearestGridNode(pointer.x, pointer.y);
    this.hoverNodeId = hit ? hit.id : null;

    if (!this.isPointerDown || !hit) return;

    if (this.selectedTool === 'erase') {
      this.eraseNode(hit.id);
      return;
    }

    if (this.selectedTool === 'weave') {
      if (hit.id !== this.lastDragNodeId) {
        this.placeOrUpdateNode(hit.col, hit.row, this.selectedMonomer);
        if (this.lastDragNodeId) {
          this.tryConnectNodes(this.lastDragNodeId, hit.id, false);
        }
        this.lastDragNodeId = hit.id;
      }
      return;
    }

    if (this.selectedTool === 'crosslink') {
      if (this.lastDragNodeId && hit.id !== this.lastDragNodeId && this.nodes.has(hit.id)) {
        const connected = this.tryConnectNodes(this.lastDragNodeId, hit.id, true);
        if (connected) {
          this.lastDragNodeId = hit.id;
        }
      }
    }
  }

  private handlePointerUp(): void {
    this.isPointerDown = false;
    this.dragStartNodeId = null;
    this.lastDragNodeId = null;
  }

  private placeOrUpdateNode(col: number, row: number, type: MonomerType): void {
    const id = nodeId(col, row);
    const existing = this.nodes.get(id);
    if (!existing || existing.type !== type) {
      this.nodes.set(id, { id, col, row, type });
      this.audio?.playBeadPlace(type);
      this.syncBeadSprites();
    }
  }

  private eraseNode(id: string): void {
    if (!this.nodes.has(id)) return;
    this.nodes.delete(id);
    this.bonds = this.bonds.filter((b) => b.a !== id && b.b !== id);
    this.audio?.playErase();
    this.syncBeadSprites();
  }

  private tryConnectNodes(aId: string, bId: string, isCrossLink: boolean): boolean {
    if (aId === bId) return false;
    const na = this.nodes.get(aId);
    const nb = this.nodes.get(bId);
    if (!na || !nb) return false;

    const dc = Math.abs(na.col - nb.col);
    const dr = Math.abs(na.row - nb.row);
    // Allow immediate neighbors (horizontal, vertical, or 1-step diagonal)
    if (dc > 1 || dr > 1) return false;

    const existing = this.bonds.find(
      (b) => (b.a === aId && b.b === bId) || (b.a === bId && b.b === aId)
    );
    if (existing) {
      if (isCrossLink && (!existing.isCrossLink || existing.catalyst !== this.selectedCatalyst)) {
        existing.isCrossLink = true;
        existing.catalyst = this.selectedCatalyst;
        this.audio?.playLinkConnect(true);
        return true;
      }
      return false;
    }

    // Vertical/diagonal links in weave tool default to cross-links if rows differ and tool is crosslink
    this.bonds.push({
      a: aId,
      b: bId,
      isCrossLink,
      catalyst: isCrossLink ? this.selectedCatalyst : undefined,
    });
    this.audio?.playLinkConnect(isCrossLink);
    return true;
  }

  private syncBeadSprites(): void {
    const activeIds = new Set<string>();
    const beadSize = Math.max(22, Math.min(36, Math.min(this.sim.bounds.cellW, this.sim.bounds.cellH) * 0.56));
    const scale = beadSize / 256;

    for (const node of this.nodes.values()) {
      activeIds.add(node.id);
      const spec = MONOMERS[node.type];
      let sprite = this.beadSprites.get(node.id);
      if (!sprite) {
        sprite = this.add.image(0, 0, spec.spriteKey).setDepth(8);
        this.beadSprites.set(node.id, sprite);
      } else if (sprite.texture.key !== spec.spriteKey) {
        sprite.setTexture(spec.spriteKey);
      }
      const pos = this.sim.getNodePosition(node.col, node.row);
      sprite.setPosition(pos.x, pos.y).setScale(scale).setVisible(true).clearTint();
    }

    for (const [id, sprite] of this.beadSprites.entries()) {
      if (!activeIds.has(id)) {
        sprite.destroy();
        this.beadSprites.delete(id);
      }
    }
  }

  // --- Frame Update & Rendering ---

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
    this.renderFrame();
  }

  private renderFrame(): void {
    this.drawWarpingGrid();
    this.drawChamberAndPolymer();
    this.drawEffects();
  }

  private drawWarpingGrid(): void {
    const g = this.gridGfx;
    g.clear();

    const grid = this.sim.grid;
    if (grid.length === 0) return;

    const rows = grid.length;
    const cols = grid[0].length;

    // Horizontal warped grid lines
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const v0 = grid[r][c];
        const v1 = grid[r][c + 1];
        const stress = Math.max(v0.stress, v1.stress);
        const color = stress > 0.08 ? lerpColor(0x2a5f8a, 0xff5a5f, Math.min(1, stress * 1.4)) : 0x22496b;
        const alpha = 0.34 + Math.min(0.6, stress * 0.72);
        g.lineStyle(stress > 0.15 ? 2.0 : 1.0, color, alpha);
        g.lineBetween(v0.x, v0.y, v1.x, v1.y);
      }
    }

    // Vertical warped grid lines
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows - 1; r++) {
        const v0 = grid[r][c];
        const v1 = grid[r + 1][c];
        const stress = Math.max(v0.stress, v1.stress);
        const color = stress > 0.08 ? lerpColor(0x2a5f8a, 0xffbe3b, Math.min(1, stress * 1.4)) : 0x22496b;
        const alpha = 0.34 + Math.min(0.6, stress * 0.72);
        g.lineStyle(stress > 0.15 ? 2.0 : 1.0, color, alpha);
        g.lineBetween(v0.x, v0.y, v1.x, v1.y);
      }
    }

    // Subtle glowing radial aura in the tearing zone under high tension
    if (this.phase === 'test' && this.sim.tearZoneStrength > 0.25) {
      g.fillStyle(0xff4757, this.sim.tearZoneStrength * 0.12);
      g.fillCircle(this.sim.tearZoneX, this.sim.tearZoneY, 72 + this.sim.tearZoneStrength * 48);
    }
  }

  private drawChamberAndPolymer(): void {
    const g = this.bondGfx;
    g.clear();

    const b = this.sim.bounds;
    const centerY = (b.loomTopY + b.loomBottomY) * 0.5;

    // Update clamp jaw positions
    this.leftJawSprite.setPosition(this.sim.leftJawX, centerY);
    this.rightJawSprite.setPosition(this.sim.rightJawX, centerY);

    // Draw loom socket pads during Weaving (and subtle rails during Title)
    if (this.phase === 'weave' || this.phase === 'title') {
      for (let r = 0; r < LOOM_ROWS; r++) {
        const rowY = b.loomTopY + r * b.cellH;
        g.lineStyle(1, 0x38e4ff, 0.12);
        g.lineBetween(b.loomLeftX, rowY, b.loomRightX, rowY);

        for (let c = 0; c < LOOM_COLS; c++) {
          const pos = this.sim.getNodePosition(c, r);
          const id = nodeId(c, r);
          const isAnchor = c === 0 || c === LOOM_COLS - 1;
          const isHover = this.hoverNodeId === id && this.phase === 'weave';

          g.fillStyle(isAnchor ? 0x38e4ff : 0x6ea4c9, isHover ? 0.55 : isAnchor ? 0.28 : 0.16);
          g.fillCircle(pos.x, pos.y, isHover ? 13 : isAnchor ? 8 : 5);
          if (isHover) {
            g.lineStyle(2, 0x5bf0ff, 0.9);
            g.strokeCircle(pos.x, pos.y, 16);
          }
        }
      }
    }

    // Draw tear-notch indicator if contract has a center laser notch
    if (this.currentContract.tearNotch || this.activeTestMode === 'tear') {
      const notchX = (b.loomLeftX + b.loomRightX) * 0.5;
      const notchY = b.loomTopY + Math.floor(LOOM_ROWS / 2) * b.cellH;
      g.lineStyle(2, 0xff5a5f, 0.55);
      g.lineBetween(notchX, b.loomTopY - 18, notchX, notchY - 12);
      g.fillStyle(0xff3b5c, 0.85);
      g.fillTriangle(notchX - 6, b.loomTopY - 22, notchX + 6, b.loomTopY - 22, notchX, b.loomTopY - 10);
    }

    // Draw bonds & update bead positions
    if (this.phase === 'test' || this.phase === 'result') {
      // Live physics rendering
      for (const bond of this.sim.bonds) {
        if (bond.broken) continue;
        const pa = this.sim.particles[bond.aIdx];
        const pb = this.sim.particles[bond.bIdx];
        const strain = Math.min(1, bond.strain);

        // Color shifts from base monomer/catalyst color -> amber -> crimson as strain climbs
        const color =
          strain < 0.45
            ? lerpColor(bond.colorHex, 0xffbe3b, strain / 0.45)
            : lerpColor(0xffbe3b, 0xff3055, (strain - 0.45) / 0.55);

        // Necking / thinning effect: fibers visibly narrow into weakened threads before parting!
        const width = bond.isCrossLink
          ? Math.max(1.5, 4.5 - strain * 2.6)
          : Math.max(1.8, 7.2 - strain * 5.0);

        // Micro-fibril vibration jitter near breaking point
        let jx = 0;
        let jy = 0;
        if (strain > 0.72) {
          const amp = (strain - 0.72) * 10;
          jx = (Math.random() - 0.5) * amp;
          jy = (Math.random() - 0.5) * amp;
        }

        // Soft outer glow
        g.lineStyle(width + 4, color, 0.22 + strain * 0.25);
        g.lineBetween(pa.x, pa.y, pb.x, pb.y);

        // Core taut fiber
        g.lineStyle(width, color, 0.96);
        const mx = (pa.x + pb.x) * 0.5 + jx;
        const my = (pa.y + pb.y) * 0.5 + jy;
        g.beginPath();
        g.moveTo(pa.x, pa.y);
        g.lineTo(mx, my);
        g.lineTo(pb.x, pb.y);
        g.strokePath();
      }

      // Sync bead sprites to live Verlet particles
      for (const p of this.sim.particles) {
        const sprite = this.beadSprites.get(p.id);
        if (!sprite) continue;
        sprite.setPosition(p.x, p.y);
        if (p.strain > 0.75) {
          sprite.setTint(0xff99a8);
        } else {
          sprite.clearTint();
        }
      }

      // Impactor sphere rendering
      if (this.sim.impactor && this.sim.impactor.active) {
        const imp = this.sim.impactor;
        this.impactorSprite
          .setVisible(true)
          .setPosition(imp.x, imp.y)
          .setScale((imp.radius * 2) / 256);

        // Motion trail
        for (let i = 1; i < imp.trail.length; i++) {
          const prev = imp.trail[i - 1];
          const curr = imp.trail[i];
          const a = (i / imp.trail.length) * 0.45;
          g.lineStyle(imp.radius * 0.7 * (i / imp.trail.length), 0xffbe3b, a);
          g.lineBetween(prev.x, prev.y, curr.x, curr.y);
        }
      } else {
        this.impactorSprite.setVisible(false);
      }
    } else {
      // Static Weaving or gentle Title Wave preview
      this.impactorSprite.setVisible(false);
      const getPos = (n: LoomNode) => {
        const base = this.sim.getNodePosition(n.col, n.row);
        if (this.phase === 'title' && n.col > 0 && n.col < LOOM_COLS - 1) {
          const wave = Math.sin(this.titleWaveTime * 2.1 + n.col * 0.65 + n.row * 0.5) * 9;
          return { x: base.x, y: base.y + wave };
        }
        return base;
      };

      for (const bond of this.bonds) {
        const na = this.nodes.get(bond.a);
        const nb = this.nodes.get(bond.b);
        if (!na || !nb) continue;
        const pa = getPos(na);
        const pb = getPos(nb);

        if (bond.isCrossLink) {
          const cat = CATALYSTS[bond.catalyst ?? 'flexible'];
          g.lineStyle(6, cat.colorHex, 0.22);
          g.lineBetween(pa.x, pa.y, pb.x, pb.y);
          g.lineStyle(bond.catalyst === 'lattice' ? 3.5 : 2.5, cat.colorHex, 0.92);
          g.lineBetween(pa.x, pa.y, pb.x, pb.y);
          // Center catalyst diamond node
          const mx = (pa.x + pb.x) * 0.5;
          const my = (pa.y + pb.y) * 0.5;
          g.fillStyle(cat.colorHex, 0.95);
          g.fillCircle(mx, my, bond.catalyst === 'lattice' ? 4.5 : 3.2);
        } else {
          const col = MONOMERS[na.type].colorHex;
          g.lineStyle(9, col, 0.22);
          g.lineBetween(pa.x, pa.y, pb.x, pb.y);
          g.lineStyle(5.2, col, 0.95);
          g.lineBetween(pa.x, pa.y, pb.x, pb.y);
        }
      }

      // Update bead sprites (for live title wave)
      for (const node of this.nodes.values()) {
        const sprite = this.beadSprites.get(node.id);
        if (!sprite) continue;
        const pos = getPos(node);
        sprite.setPosition(pos.x, pos.y);
      }

      // Drag rubber-band preview while weaving/cross-linking
      if (this.phase === 'weave' && this.isPointerDown && this.lastDragNodeId) {
        const startNode = this.nodes.get(this.lastDragNodeId);
        if (startNode) {
          const sp = this.sim.getNodePosition(startNode.col, startNode.row);
          const previewCol =
            this.selectedTool === 'crosslink'
              ? CATALYSTS[this.selectedCatalyst].colorHex
              : MONOMERS[this.selectedMonomer].colorHex;
          g.lineStyle(3, previewCol, 0.65);
          g.lineBetween(sp.x, sp.y, this.pointerX, this.pointerY);
        }
      }
    }
  }

  private drawEffects(): void {
    const g = this.fxGfx;
    g.clear();

    for (const r of this.rings) {
      g.lineStyle(3, r.color, Math.max(0, r.alpha));
      g.strokeCircle(r.x, r.y, r.radius);
    }

    for (const s of this.sparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      g.fillStyle(s.color, alpha);
      g.fillCircle(s.x, s.y, s.size);
    }
  }
}

function lerpColor(c1: number, c2: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return (r << 16) | (g << 8) | b;
}
