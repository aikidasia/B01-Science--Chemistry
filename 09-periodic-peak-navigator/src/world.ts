import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  ELEMENTS,
  GROUP_LABELS,
  evaluateMove,
  getNormalizedElevation,
  getTrendShortValue,
} from './periodicData.js';
import type { ElementData, TileRuntime, TrendDirection, TrendType } from './types.js';

const TILE_SPACING = 1.62;
const BLOCK_GAP = 0.44; // Visual s-block / p-block Periodic Table separation
const BASE_Y = 0.0;
const MIN_HEIGHT = 0.45;
const MAX_HEIGHT = 3.15;

interface TileVisual {
  runtime: TileRuntime;
  group: THREE.Group;
  pillarMesh: THREE.Mesh;
  pillarMat: THREE.MeshStandardMaterial;
  capMesh: THREE.Mesh;
  isotopeRing: THREE.Mesh;
  isotopeRingMat: THREE.MeshBasicMaterial;
  beaconSprite: THREE.Sprite;
  beaconCanvas: HTMLCanvasElement;
  beaconTex: THREE.CanvasTexture;
  crystalMesh: THREE.Object3D | null;
  crystalBeam: THREE.Mesh | null;
  upgradeMesh: THREE.Object3D | null;
  baseColor: THREE.Color;
  targetColor: THREE.Color;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  active: boolean;
}

export class PeriodicWorld {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly controls: OrbitControls;

  private tiles = new Map<string, TileVisual>();
  private tilePickMeshes: THREE.Mesh[] = [];
  private roverRoot = new THREE.Group();
  private spectrometerDish: THREE.Object3D | null = null;
  private shieldDome: THREE.Mesh;
  private shieldDomeMat: THREE.MeshBasicMaterial;
  private hoverRing: THREE.Mesh;
  private ambientMotes: THREE.Points;

  private crystalTemplate: THREE.Object3D | null = null;
  private upgradeTemplate: THREE.Object3D | null = null;
  private tileSurfaceTex: THREE.Texture;

  private particles: BurstParticle[] = [];
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();

  // Rover hop animation state
  private roverFrom = new THREE.Vector3();
  private roverTo = new THREE.Vector3();
  private roverHopT = 1.0;
  private roverHopDur = 0.22;
  private roverFacing = 0;
  private roverTargetFacing = 0;

  private currentTrend: TrendType = 'ionization';
  private currentDirection: TrendDirection = 'ascend';
  private hoveredSymbol: string | null = null;
  private elapsed = 0;
  private titleOrbitMode = true;

  // Center of the Periodic Table platform
  private readonly boardCenter = new THREE.Vector3(0, 0.9, 0);

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#13223c');
    this.scene.fog = new THREE.FogExp2('#13223c', 0.017);

    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(38, w / Math.max(1, h), 0.5, 160);
    this.camera.position.set(4.0, 14.8, 16.4);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 28;
    this.controls.minPolarAngle = Math.PI * 0.16;
    this.controls.maxPolarAngle = Math.PI * 0.42;
    this.controls.target.copy(this.boardCenter);

    const texLoader = new THREE.TextureLoader();
    this.tileSurfaceTex = texLoader.load('assets/textures/tile_surface.jpg');
    this.tileSurfaceTex.colorSpace = THREE.SRGBColorSpace;
    this.tileSurfaceTex.wrapS = THREE.RepeatWrapping;
    this.tileSurfaceTex.wrapT = THREE.RepeatWrapping;
    this.tileSurfaceTex.repeat.set(1, 1);

    this.setupLightingAndBackdrop();
    this.buildPlatformFrame();

    // Shield Burst Dome
    const domeGeo = new THREE.IcosahedronGeometry(0.86, 1);
    this.shieldDomeMat = new THREE.MeshBasicMaterial({
      color: '#4cf0ff',
      transparent: true,
      opacity: 0.0,
      wireframe: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.shieldDome = new THREE.Mesh(domeGeo, this.shieldDomeMat);
    this.shieldDome.position.y = 0.45;
    this.shieldDome.visible = true;
    this.roverRoot.add(this.shieldDome);
    this.scene.add(this.roverRoot);

    // Hover highlight ring
    const ringGeo = new THREE.RingGeometry(0.56, 0.72, 6);
    ringGeo.rotateX(-Math.PI / 2);
    ringGeo.rotateY(Math.PI / 6);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#3ee6ff',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    this.hoverRing = new THREE.Mesh(ringGeo, ringMat);
    this.hoverRing.visible = false;
    this.scene.add(this.hoverRing);

    this.ambientMotes = this.createAmbientParticles();
    this.scene.add(this.ambientMotes);
    this.initBurstParticlePool();

    this.resize(w, h);
  }

  private setupLightingAndBackdrop(): void {
    // Sky hemisphere fill — bright, clean scientific daylight-twilight contrast
    const hemi = new THREE.HemisphereLight('#9ad8ff', '#2c3d5e', 1.65);
    this.scene.add(hemi);

    // Main sunlit directional key light
    const dir = new THREE.DirectionalLight('#fff4de', 2.8);
    dir.position.set(12, 22, 14);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 55;
    dir.shadow.camera.left = -14;
    dir.shadow.camera.right = 14;
    dir.shadow.camera.top = 12;
    dir.shadow.camera.bottom = -12;
    dir.shadow.bias = -0.0005;
    this.scene.add(dir);

    // Cool rim fill from back-left to make faceted bevels pop
    const rim = new THREE.DirectionalLight('#55c2ff', 1.05);
    rim.position.set(-14, 10, -12);
    this.scene.add(rim);

    // Atmospheric gradient sky dome
    const skyGeo = new THREE.SphereGeometry(75, 24, 16);
    const pos = skyGeo.attributes.position;
    const colors: number[] = [];
    const topCol = new THREE.Color('#0c1830');
    const midCol = new THREE.Color('#1c3357');
    const botCol = new THREE.Color('#112038');
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 75;
      if (y >= 0) {
        tmp.copy(midCol).lerp(topCol, Math.min(1, y * 1.4));
      } else {
        tmp.copy(midCol).lerp(botCol, Math.min(1, -y * 2.0));
      }
      colors.push(tmp.r, tmp.g, tmp.b);
    }
    skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const skyMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      fog: false,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));
  }

  private buildPlatformFrame(): void {
    // Stylized floating observation deck beneath the Periodic Table
    const deckW = 8 * TILE_SPACING + BLOCK_GAP + 1.4;
    const deckD = 5 * TILE_SPACING + 1.4;
    const deckGeo = new THREE.BoxGeometry(deckW, 0.42, deckD);
    const deckMat = new THREE.MeshStandardMaterial({
      color: '#1b2c47',
      map: this.tileSurfaceTex,
      roughness: 0.72,
      metalness: 0.28,
    });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.set(0, -0.24, 0);
    deck.receiveShadow = true;
    this.scene.add(deck);

    // Glowing perimeter trim rail
    const trimGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(deckW + 0.06, 0.44, deckD + 0.06));
    const trimMat = new THREE.LineBasicMaterial({ color: '#3ee6ff', transparent: true, opacity: 0.55 });
    const trim = new THREE.LineSegments(trimGeo, trimMat);
    trim.position.copy(deck.position);
    this.scene.add(trim);

    // Subtle energy bridge rails connecting s-block (col 1) and p-block (col 2) on Periods 2–5
    const bridgeMat = new THREE.MeshBasicMaterial({
      color: '#3ee6ff',
      transparent: true,
      opacity: 0.35,
    });
    const x1 = this.gridToWorldX(1);
    const x2 = this.gridToWorldX(2);
    const bridgeX = (x1 + x2) * 0.5;
    for (let row = 1; row <= 4; row++) {
      const z = this.gridToWorldZ(row);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1 - 0.8, 0.06, 0.16), bridgeMat);
      bar.position.set(bridgeX, 0.04, z);
      this.scene.add(bar);
    }

    // Group number axis markers along the back edge (Period 0 side)
    for (let col = 0; col < 8; col++) {
      const sprite = this.createAxisLabel(`G${GROUP_LABELS[col]}`, '#7bd8ff');
      sprite.position.set(this.gridToWorldX(col), 0.35, this.gridToWorldZ(0) - 1.25);
      sprite.scale.set(1.05, 0.52, 1);
      this.scene.add(sprite);
    }

    // Period number axis markers along the left edge
    for (let row = 0; row < 5; row++) {
      const sprite = this.createAxisLabel(`P${row + 1}`, '#ffbe5c');
      sprite.position.set(this.gridToWorldX(0) - 1.32, 0.35, this.gridToWorldZ(row));
      sprite.scale.set(0.95, 0.52, 1);
      this.scene.add(sprite);
    }
  }

  private createAxisLabel(text: string, color: string): THREE.Sprite {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 64);
    ctx.fillStyle = 'rgba(11, 20, 38, 0.78)';
    ctx.fillRect(10, 10, 108, 44);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 108, 44);
    ctx.fillStyle = color;
    ctx.font = '700 28px ChakraPetch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 34);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    return new THREE.Sprite(mat);
  }

  private createAmbientParticles(): THREE.Points {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = 0.8 + Math.random() * 8.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#7eeeff',
      size: 0.14,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    return new THREE.Points(geo, mat);
  }

  private initBurstParticlePool(): void {
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    for (let i = 0; i < 42; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: '#38e89e', transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.6,
        active: false,
      });
    }
  }

  public spawnBurst(pos: THREE.Vector3, colorHex: string, count = 12): void {
    let spawned = 0;
    for (const p of this.particles) {
      if (p.active) continue;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.45 + Math.random() * 0.35;
      p.mesh.position.copy(pos);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 2.4;
      p.vel.set(Math.cos(ang) * spd, 2.2 + Math.random() * 2.6, Math.sin(ang) * spd);
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.color.set(colorHex);
      mat.opacity = 1;
      p.mesh.scale.setScalar(1);
      p.mesh.visible = true;
      spawned++;
      if (spawned >= count) break;
    }
  }

  public gridToWorldX(col: number): number {
    const raw = (col - 3.5) * TILE_SPACING;
    const gapShift = col >= 2 ? BLOCK_GAP * 0.5 : -BLOCK_GAP * 0.5;
    return raw + gapShift;
  }

  public gridToWorldZ(row: number): number {
    return (row - 2.0) * TILE_SPACING;
  }

  public async loadAssets(): Promise<void> {
    const loader = new GLTFLoader();
    const [roverGltf, crystalGltf, upgradeGltf] = await Promise.all([
      loader.loadAsync('assets/models/rover.glb'),
      loader.loadAsync('assets/models/crystal.glb'),
      loader.loadAsync('assets/models/upgrade_pod.glb'),
    ]);

    // Configure Rover
    const roverScene = roverGltf.scene;
    roverScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
      if (obj.name === 'SpectrometerDish') {
        this.spectrometerDish = obj;
      }
    });
    const box = new THREE.Box3().setFromObject(roverScene);
    roverScene.position.y -= box.min.y;
    roverScene.scale.setScalar(0.86);
    this.roverRoot.add(roverScene);

    // Prepare Crystal template
    const crystalScene = crystalGltf.scene;
    crystalScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = false;
        const mat = obj.material as THREE.MeshStandardMaterial;
        if (mat && mat.name === 'EnergyCrystalMat') {
          mat.color.set('#1de8c8');
          mat.emissive.set('#0fd8b8');
          mat.emissiveIntensity = 0.85;
          mat.roughness = 0.18;
        }
      }
    });
    const cBox = new THREE.Box3().setFromObject(crystalScene);
    crystalScene.position.y -= cBox.min.y;
    crystalScene.scale.setScalar(0.76);
    this.crystalTemplate = crystalScene;

    // Prepare Upgrade Pod template
    const upgradeScene = upgradeGltf.scene;
    upgradeScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
      }
    });
    const uBox = new THREE.Box3().setFromObject(upgradeScene);
    upgradeScene.position.y -= uBox.min.y;
    upgradeScene.scale.setScalar(0.84);
    this.upgradeTemplate = upgradeScene;

    this.buildPeriodicTiles();
  }

  private buildPeriodicTiles(): void {
    // Low-poly beveled octagonal/chamfered pillar geometry (unit height 1.0, bottom at y=0)
    const pillarGeo = new THREE.CylinderGeometry(0.66, 0.72, 1.0, 8, 1);
    pillarGeo.translate(0, 0.5, 0);
    pillarGeo.rotateY(Math.PI / 8);

    const capGeo = new THREE.PlaneGeometry(0.96, 0.96);
    capGeo.rotateX(-Math.PI / 2);

    const isoRingGeo = new THREE.RingGeometry(0.51, 0.63, 8);
    isoRingGeo.rotateX(-Math.PI / 2);
    isoRingGeo.rotateY(Math.PI / 8);

    for (const el of ELEMENTS) {
      const worldX = this.gridToWorldX(el.col);
      const worldZ = this.gridToWorldZ(el.row);

      const group = new THREE.Group();
      group.position.set(worldX, BASE_Y, worldZ);

      const pillarMat = new THREE.MeshStandardMaterial({
        color: '#3488a8',
        map: this.tileSurfaceTex,
        roughness: 0.52,
        metalness: 0.16,
      });
      const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
      pillarMesh.castShadow = true;
      pillarMesh.receiveShadow = true;
      pillarMesh.userData.symbol = el.symbol;
      group.add(pillarMesh);
      this.tilePickMeshes.push(pillarMesh);

      // Etched top-cap element symbol plate
      const capTex = this.createTopCapTexture(el);
      const capMat = new THREE.MeshBasicMaterial({
        map: capTex,
        transparent: true,
        depthWrite: false,
      });
      const capMesh = new THREE.Mesh(capGeo, capMat);
      capMesh.position.y = 1.015;
      capMesh.userData.symbol = el.symbol;
      group.add(capMesh);

      // Unstable Isotope warning ring
      const isotopeRingMat = new THREE.MeshBasicMaterial({
        color: '#ff962e',
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
      });
      const isotopeRing = new THREE.Mesh(isoRingGeo, isotopeRingMat);
      isotopeRing.position.y = 1.025;
      isotopeRing.visible = false;
      group.add(isotopeRing);

      // Floating Spectrometer Beacon sprite
      const beaconCanvas = document.createElement('canvas');
      beaconCanvas.width = 192;
      beaconCanvas.height = 96;
      const beaconTex = new THREE.CanvasTexture(beaconCanvas);
      beaconTex.colorSpace = THREE.SRGBColorSpace;
      const beaconMat = new THREE.SpriteMaterial({
        map: beaconTex,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      });
      const beaconSprite = new THREE.Sprite(beaconMat);
      beaconSprite.scale.set(1.38, 0.69, 1);
      beaconSprite.visible = false;
      beaconSprite.renderOrder = 10;
      group.add(beaconSprite);

      this.scene.add(group);

      const runtime: TileRuntime = {
        element: el,
        key: el.symbol,
        worldX,
        worldZ,
        currentHeight: 1.0,
        targetHeight: 1.0,
        hasCrystal: false,
        crystalCollected: false,
        hasUpgrade: false,
        upgradeCollected: false,
        isIsotope: false,
        isotopeState: 'intact',
        isotopeTimer: 0,
      };

      this.tiles.set(el.symbol, {
        runtime,
        group,
        pillarMesh,
        pillarMat,
        capMesh,
        isotopeRing,
        isotopeRingMat,
        beaconSprite,
        beaconCanvas,
        beaconTex,
        crystalMesh: null,
        crystalBeam: null,
        upgradeMesh: null,
        baseColor: new THREE.Color('#3488a8'),
        targetColor: new THREE.Color('#3488a8'),
      });
    }
  }

  private createTopCapTexture(el: ElementData): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 256);

    // Subtle dark recessed plate so white symbol always has crisp contrast on any plateau color
    ctx.fillStyle = 'rgba(10, 18, 34, 0.54)';
    ctx.beginPath();
    ctx.roundRect(26, 26, 204, 204, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Atomic number
    ctx.fillStyle = '#9be8ff';
    ctx.font = '700 38px ChakraPetch, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`${el.z}`, 44, 38);

    // Symbol
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 94px ChakraPetch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(el.symbol, 128, 146);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  private elevationColor(norm: number, isInertNoble: boolean): THREE.Color {
    if (isInertNoble) {
      return new THREE.Color('#5a4e7c');
    }
    // Stylized topographic plateau ramp:
    // 0.00 deep teal -> 0.35 vibrant turquoise-emerald -> 0.70 warm amber -> 1.00 sunlit coral-gold peak
    const c0 = new THREE.Color('#1f6e8c');
    const c1 = new THREE.Color('#2ca88e');
    const c2 = new THREE.Color('#e59d34');
    const c3 = new THREE.Color('#f06449');

    if (norm < 0.35) {
      return c0.clone().lerp(c1, norm / 0.35);
    }
    if (norm < 0.72) {
      return c1.clone().lerp(c2, (norm - 0.35) / 0.37);
    }
    return c2.clone().lerp(c3, Math.min(1, (norm - 0.72) / 0.28));
  }

  public configureSector(
    trend: TrendType,
    direction: TrendDirection,
    crystals: string[],
    isotopes: string[],
    upgradeTile?: string,
    snapHeights = false
  ): void {
    this.currentTrend = trend;
    this.currentDirection = direction;
    const crystalSet = new Set(crystals);
    const isoSet = new Set(isotopes);

    for (const tv of this.tiles.values()) {
      const el = tv.runtime.element;
      const norm = getNormalizedElevation(el, trend);
      const targetH = MIN_HEIGHT + norm * (MAX_HEIGHT - MIN_HEIGHT);
      tv.runtime.targetHeight = targetH;
      if (snapHeights) {
        tv.runtime.currentHeight = targetH;
      }

      const isInert = trend === 'electronegativity' && el.electronegativity === null;
      tv.targetColor.copy(this.elevationColor(norm, isInert));
      if (snapHeights) {
        tv.baseColor.copy(tv.targetColor);
        tv.pillarMat.color.copy(tv.baseColor);
      }

      // Reset isotope state
      tv.runtime.isIsotope = isoSet.has(el.symbol);
      tv.runtime.isotopeState = 'intact';
      tv.runtime.isotopeTimer = 0;
      tv.isotopeRing.visible = tv.runtime.isIsotope;
      tv.isotopeRingMat.color.set('#ff962e');

      // Remove old crystal / upgrade meshes
      if (tv.crystalMesh) {
        tv.group.remove(tv.crystalMesh);
        tv.crystalMesh = null;
      }
      if (tv.crystalBeam) {
        tv.group.remove(tv.crystalBeam);
        tv.crystalBeam = null;
      }
      if (tv.upgradeMesh) {
        tv.group.remove(tv.upgradeMesh);
        tv.upgradeMesh = null;
      }

      // Spawn Crystal
      tv.runtime.hasCrystal = crystalSet.has(el.symbol);
      tv.runtime.crystalCollected = false;
      if (tv.runtime.hasCrystal && this.crystalTemplate) {
        const clone = this.crystalTemplate.clone();
        clone.position.y = tv.runtime.currentHeight + 0.14;
        tv.group.add(clone);
        tv.crystalMesh = clone;

        const beamGeo = new THREE.CylinderGeometry(0.16, 0.34, 2.2, 8, 1, true);
        beamGeo.translate(0, 1.1, 0);
        const beamMat = new THREE.MeshBasicMaterial({
          color: '#38f2c4',
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = tv.runtime.currentHeight;
        tv.group.add(beam);
        tv.crystalBeam = beam;
      }

      // Spawn Spectrometer Upgrade Pod
      tv.runtime.hasUpgrade = upgradeTile === el.symbol;
      tv.runtime.upgradeCollected = false;
      if (tv.runtime.hasUpgrade && this.upgradeTemplate) {
        const uClone = this.upgradeTemplate.clone();
        uClone.position.y = tv.runtime.currentHeight + 0.12;
        tv.group.add(uClone);
        tv.upgradeMesh = uClone;
      }

      this.applyTileHeight(tv, tv.runtime.currentHeight);
    }
  }

  public getTileRuntime(symbol: string): TileRuntime | undefined {
    return this.tiles.get(symbol)?.runtime;
  }

  public getAllTileRuntimes(): TileRuntime[] {
    return Array.from(this.tiles.values()).map((t) => t.runtime);
  }

  public collectCrystalVisual(symbol: string): void {
    const tv = this.tiles.get(symbol);
    if (!tv) return;
    tv.runtime.crystalCollected = true;
    if (tv.crystalMesh) {
      tv.group.remove(tv.crystalMesh);
      tv.crystalMesh = null;
    }
    if (tv.crystalBeam) {
      tv.group.remove(tv.crystalBeam);
      tv.crystalBeam = null;
    }
    this.spawnBurst(
      new THREE.Vector3(tv.runtime.worldX, tv.runtime.currentHeight + 0.5, tv.runtime.worldZ),
      '#38f2c4',
      16
    );
  }

  public collectUpgradeVisual(symbol: string): void {
    const tv = this.tiles.get(symbol);
    if (!tv) return;
    tv.runtime.upgradeCollected = true;
    if (tv.upgradeMesh) {
      tv.group.remove(tv.upgradeMesh);
      tv.upgradeMesh = null;
    }
    this.spawnBurst(
      new THREE.Vector3(tv.runtime.worldX, tv.runtime.currentHeight + 0.5, tv.runtime.worldZ),
      '#ffca42',
      16
    );
  }

  public placeRoverInstant(symbol: string): void {
    const tv = this.tiles.get(symbol);
    if (!tv) return;
    this.roverFrom.set(tv.runtime.worldX, tv.runtime.currentHeight, tv.runtime.worldZ);
    this.roverTo.copy(this.roverFrom);
    this.roverHopT = 1.0;
    this.roverRoot.position.copy(this.roverTo);
  }

  public hopRoverTo(symbol: string): void {
    const tv = this.tiles.get(symbol);
    if (!tv) return;
    this.roverFrom.copy(this.roverRoot.position);
    this.roverTo.set(tv.runtime.worldX, tv.runtime.targetHeight, tv.runtime.worldZ);
    const dx = this.roverTo.x - this.roverFrom.x;
    const dz = this.roverTo.z - this.roverFrom.z;
    if (Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01) {
      this.roverTargetFacing = Math.atan2(dx, dz);
    }
    this.roverHopT = 0.0;
  }

  public getRoverWorldPos(): THREE.Vector3 {
    return this.roverRoot.position;
  }

  public refreshSpectrometerBeacons(
    currentSymbol: string,
    spectrometerLevel: number,
    shieldBurstActive: boolean
  ): void {
    const curTv = this.tiles.get(currentSymbol);
    if (!curTv) return;
    const curEl = curTv.runtime.element;

    for (const tv of this.tiles.values()) {
      const el = tv.runtime.element;
      const dist = Math.abs(el.col - curEl.col) + Math.abs(el.row - curEl.row);
      const isAdj = dist === 1 && tv.runtime.isotopeState !== 'collapsed';
      const isHovered = this.hoveredSymbol === el.symbol;
      const hasActiveCrystal = tv.runtime.hasCrystal && !tv.runtime.crystalCollected;

      // Show beacon if adjacent with spectrometer >= 1, OR hovered, OR has an uncollected crystal
      const shouldShow =
        (isAdj && spectrometerLevel >= 1) ||
        (isHovered && isAdj) ||
        hasActiveCrystal;

      tv.beaconSprite.visible = shouldShow;
      if (!shouldShow) continue;

      const ctx = tv.beaconCanvas.getContext('2d')!;
      ctx.clearRect(0, 0, 192, 96);

      let borderColor = '#3ee6ff';
      let line1 = `${el.symbol}`;
      let line2 = '';

      if (isAdj) {
        const evalRes = evaluateMove(curEl, el, this.currentTrend, this.currentDirection);
        if (evalRes.legal) {
          borderColor = '#38e89e';
          line1 = spectrometerLevel >= 1 ? `▲ ${el.symbol}` : `${el.symbol}`;
        } else if (shieldBurstActive) {
          borderColor = '#ffca42';
          line1 = `◈ ${el.symbol}`;
        } else {
          borderColor = '#ff5b69';
          line1 = spectrometerLevel >= 1 ? `▼ ${el.symbol}` : `${el.symbol}`;
        }
        if (spectrometerLevel >= 2) {
          line2 = getTrendShortValue(el, this.currentTrend);
        } else if (spectrometerLevel >= 1) {
          line2 = evalRes.legal ? 'SAFE' : shieldBurstActive ? 'SHIELDED' : 'DRAIN';
        }
      } else if (hasActiveCrystal) {
        borderColor = '#38f2c4';
        line1 = `◆ ${el.symbol}`;
        if (spectrometerLevel >= 2) {
          line2 = getTrendShortValue(el, this.currentTrend);
        }
      }

      // Draw crisp pill
      ctx.fillStyle = 'rgba(9, 18, 34, 0.88)';
      ctx.beginPath();
      ctx.roundRect(14, 12, 164, 72, 14);
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 28px ChakraPetch, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(line1, 96, line2 ? 36 : 49);

      if (line2) {
        ctx.fillStyle = borderColor;
        ctx.font = '700 21px ChakraPetch, sans-serif';
        ctx.fillText(line2, 96, 65);
      }

      tv.beaconTex.needsUpdate = true;
    }
  }

  public setTitleOrbitMode(enabled: boolean): void {
    this.titleOrbitMode = enabled;
  }

  public pickTileAtClientPos(clientX: number, clientY: number): string | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.tilePickMeshes, false);
    if (hits.length > 0) {
      const sym = hits[0].object.userData.symbol as string | undefined;
      return sym ?? null;
    }
    return null;
  }

  public setHoveredTile(symbol: string | null, currentSymbol: string): void {
    this.hoveredSymbol = symbol;
    if (!symbol) {
      this.hoverRing.visible = false;
      return;
    }
    const tv = this.tiles.get(symbol);
    const curTv = this.tiles.get(currentSymbol);
    if (!tv || !curTv) {
      this.hoverRing.visible = false;
      return;
    }
    const dist =
      Math.abs(tv.runtime.element.col - curTv.runtime.element.col) +
      Math.abs(tv.runtime.element.row - curTv.runtime.element.row);
    if (dist === 1 && tv.runtime.isotopeState !== 'collapsed') {
      this.hoverRing.visible = true;
      this.hoverRing.position.set(tv.runtime.worldX, tv.runtime.currentHeight + 0.04, tv.runtime.worldZ);
    } else {
      this.hoverRing.visible = false;
    }
  }

  private applyTileHeight(tv: TileVisual, h: number): void {
    const clampedH = Math.max(0.08, h);
    tv.pillarMesh.scale.y = clampedH;
    tv.capMesh.position.y = clampedH + 0.015;
    tv.isotopeRing.position.y = clampedH + 0.025;
    tv.beaconSprite.position.y = clampedH + (tv.crystalMesh ? 1.65 : 1.08);
    if (tv.crystalMesh) {
      tv.crystalMesh.position.y = clampedH + 0.14 + Math.sin(this.elapsed * 2.8 + tv.runtime.element.z) * 0.09;
    }
    if (tv.crystalBeam) {
      tv.crystalBeam.position.y = clampedH;
    }
    if (tv.upgradeMesh) {
      tv.upgradeMesh.position.y = clampedH + 0.12 + Math.sin(this.elapsed * 3.2) * 0.08;
    }
  }

  public update(dt: number, currentSymbol: string, shieldBurstActive: boolean): void {
    this.elapsed += dt;

    // Gentle camera orbit on title screen
    if (this.titleOrbitMode) {
      const angle = 0.62 + Math.sin(this.elapsed * 0.22) * 0.28;
      const radius = 19.2;
      this.camera.position.x = Math.sin(angle) * radius;
      this.camera.position.z = Math.cos(angle) * radius;
      this.camera.position.y = 13.4;
      this.camera.lookAt(this.boardCenter);
    } else {
      this.controls.update();
    }

    // Smoothly morph tile heights, plateau colors, and isotope shake/collapse
    for (const tv of this.tiles.values()) {
      const r = tv.runtime;
      let desiredH = r.targetHeight;

      if (r.isotopeState === 'collapsed') {
        desiredH = 0.08;
        tv.pillarMesh.visible = false;
        tv.capMesh.visible = false;
        tv.isotopeRing.visible = false;
      } else {
        tv.pillarMesh.visible = true;
        tv.capMesh.visible = true;
        tv.isotopeRing.visible = r.isIsotope;
      }

      r.currentHeight += (desiredH - r.currentHeight) * Math.min(1, dt * 8.5);
      tv.baseColor.lerp(tv.targetColor, Math.min(1, dt * 6.0));
      tv.pillarMat.color.copy(tv.baseColor);

      // Isotope cracking shake + pulsing warning color
      if (r.isotopeState === 'cracking') {
        const shake = Math.sin(this.elapsed * 48) * 0.05;
        tv.group.position.x = r.worldX + shake;
        tv.group.position.z = r.worldZ + Math.cos(this.elapsed * 42) * 0.04;
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 22);
        tv.isotopeRingMat.color.set(pulse > 0.5 ? '#ff3b5c' : '#ffbf3c');
        tv.pillarMat.emissive.set('#66111c');
        tv.pillarMat.emissiveIntensity = 0.4 + pulse * 0.5;
      } else {
        tv.group.position.x = r.worldX;
        tv.group.position.z = r.worldZ;
        tv.pillarMat.emissive.set('#000000');
        tv.pillarMat.emissiveIntensity = 0;
      }

      this.applyTileHeight(tv, r.currentHeight);

      if (tv.crystalMesh) {
        tv.crystalMesh.rotation.y += dt * 1.4;
      }
      if (tv.upgradeMesh) {
        tv.upgradeMesh.rotation.y += dt * 1.9;
      }
    }

    // Rover parabolic hop + smooth turn + dish spin
    const curTv = this.tiles.get(currentSymbol);
    if (this.roverHopT < 1.0) {
      this.roverHopT = Math.min(1.0, this.roverHopT + dt / this.roverHopDur);
      const t = this.roverHopT;
      const smooth = t * t * (3 - 2 * t);
      const x = THREE.MathUtils.lerp(this.roverFrom.x, this.roverTo.x, smooth);
      const z = THREE.MathUtils.lerp(this.roverFrom.z, this.roverTo.z, smooth);
      const baseY = THREE.MathUtils.lerp(this.roverFrom.y, this.roverTo.y, smooth);
      const arc = Math.sin(t * Math.PI) * 0.72;
      this.roverRoot.position.set(x, baseY + arc, z);
    } else if (curTv) {
      this.roverRoot.position.set(curTv.runtime.worldX, curTv.runtime.currentHeight, curTv.runtime.worldZ);
    }

    // Shortest-angle turn for rover
    let diff = this.roverTargetFacing - this.roverFacing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.roverFacing += diff * Math.min(1, dt * 14);
    this.roverRoot.rotation.y = this.roverFacing;

    // Spin spectrometer dish cleanly on its pivot
    if (this.spectrometerDish) {
      this.spectrometerDish.rotation.y += dt * 1.65;
    }

    // Shield Burst Dome pulse
    const targetDomeOpacity = shieldBurstActive ? 0.34 + Math.sin(this.elapsed * 10) * 0.08 : 0.0;
    this.shieldDomeMat.opacity += (targetDomeOpacity - this.shieldDomeMat.opacity) * Math.min(1, dt * 10);
    this.shieldDome.rotation.y += dt * 1.2;

    // Ambient floating ion motes
    const posAttr = this.ambientMotes.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) + dt * 0.25;
      if (y > 9.5) y = 0.8;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    // Update burst particles
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= 7.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 5;
      const remain = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(remain);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = remain;
    }
  }

  public render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public resize(width: number, height: number): void {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // Widen FOV slightly on narrower viewports (editor pane / mobile) so the full 8x5 Periodic Table stays framed
    this.camera.fov = aspect < 1.1 ? 48 : aspect < 1.5 ? 43 : 38;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  public getWarmupTextures(): THREE.Texture[] {
    return [this.tileSurfaceTex];
  }
}
