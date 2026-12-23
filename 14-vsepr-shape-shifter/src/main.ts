import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LEVELS } from './levels';
import { VseprSolver, classifyGeometry, evaluateGateAlignment } from './vsepr';
import { MoleculeView, MOLECULE_CENTER_Y } from './moleculeView';
import { LockGateView, GATE_START_Z, GATE_PASS_Z } from './gateView';
import { SoundManager } from './audio';
import { warmupShaders } from './shaderWarmup';
import { isCoarsePointer, loadBestScore, pulseHaptic, saveBestScore } from './platform';
import type { GameScreen, GameStateSnapshot } from './types';

class VseprGame {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private timer = new THREE.Timer();
  private sound = new SoundManager();

  private solver = new VseprSolver();
  private moleculeView: MoleculeView;
  private gateView: LockGateView;

  private dronePivot = new THREE.Group();
  private droneGyroRing: THREE.Object3D | null = null;
  private beamLine: THREE.Line;
  private beamMat: THREE.LineBasicMaterial;
  private beamPulse = 0;

  // Game state
  private screen: GameScreen = 'title';
  private paused = false;
  private stageIndex = 0;
  private score = 0;
  private bestScore = 0;
  private flawlessCount = 0;
  private flawlessEligible = true;
  private gateLaunched = false;
  private gatePassedThisStage = false;
  private passAdvanceTimer = 0;
  private shatterTimer = 0;
  private cameraShake = 0;
  private elapsedTime = 0;
  private simAccum = 0;

  // Input state
  private keys = new Set<string>();
  private dragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private angularVel = new THREE.Vector3();
  private gamepadPrevButtons: boolean[] = [];

  // Cached DOM elements
  private elHud = document.getElementById('hud')!;
  private elTitle = document.getElementById('title-overlay')!;
  private elVictory = document.getElementById('victory-overlay')!;
  private elBtnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private elBtnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private elAngleLabels = document.getElementById('angle-labels')!;
  private elToast = document.getElementById('toast-banner')!;
  private elStage = document.getElementById('hud-stage')!;
  private elFormula = document.getElementById('hud-formula')!;
  private elFlawless = document.getElementById('hud-flawless')!;
  private elTargetName = document.getElementById('hud-target-name')!;
  private elTargetBonds = document.getElementById('hud-target-bonds')!;
  private elTargetLones = document.getElementById('hud-target-lones')!;
  private elTargetAngle = document.getElementById('hud-target-angle')!;
  private elScore = document.getElementById('hud-score')!;
  private elCurrentShape = document.getElementById('hud-current-shape')!;
  private elCurrentAngle = document.getElementById('hud-current-angle')!;
  private elAlignFill = document.getElementById('hud-align-fill')!;
  private elAlignText = document.getElementById('hud-align-text')!;
  private elBondCount = document.getElementById('hud-bond-count')!;
  private elLoneCount = document.getElementById('hud-lone-count')!;
  private elBtnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;
  private elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private elControlTip = document.getElementById('control-tip')!;
  private elVicScore = document.getElementById('vic-score')!;
  private elVicFlawless = document.getElementById('vic-flawless')!;

  private angleBadgeEls: HTMLDivElement[] = [];
  private toastTimer = 0;
  private lastAlignment = {
    maxErrorDeg: 180,
    avgErrorDeg: 180,
    alignment01: 0,
    geometryMatches: false,
    isAligned: false,
  };

  private tmpProj = new THREE.Vector3();
  private tmpQuatX = new THREE.Quaternion();
  private tmpQuatY = new THREE.Quaternion();
  private tmpQuatZ = new THREE.Quaternion();
  private readonly axisX = new THREE.Vector3(1, 0, 0);
  private readonly axisY = new THREE.Vector3(0, 1, 0);
  private readonly axisZ = new THREE.Vector3(0, 0, 1);

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdbe5f1);
    this.scene.fog = new THREE.Fog(0xdbe5f1, 15, 34);

    // Soft studio PMREM environment for glossy clay-and-glass reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 80);
    this.updateCameraForViewport(window.innerWidth, window.innerHeight);

    this.setupStudioEnvironment();
    this.moleculeView = new MoleculeView(this.scene);
    this.gateView = new LockGateView(this.scene);

    // Drone magnetic beam
    this.beamMat = new THREE.LineBasicMaterial({
      color: 0x12aeb8,
      transparent: true,
      opacity: 0.52,
    });
    const beamGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(2.2, 3.2, 1.0),
      new THREE.Vector3(0, MOLECULE_CENTER_Y, 0),
    ]);
    this.beamLine = new THREE.Line(beamGeo, this.beamMat);
    this.scene.add(this.beamLine);

    this.dronePivot.position.set(2.35, 3.15, 0.85);
    this.scene.add(this.dronePivot);

    // Create 3 reusable angle badge DOM nodes
    for (let i = 0; i < 3; i++) {
      const div = document.createElement('div');
      div.className = 'angle-badge';
      div.style.display = 'none';
      this.elAngleLabels.appendChild(div);
      this.angleBadgeEls.push(div);
    }

    if (isCoarsePointer()) {
      this.elControlTip.textContent = 'Drag to rotate 3D molecule · Tap buttons to add Bonds & Lone Pairs';
    }

    this.setupDemoMolecule();
    this.bindEvents();
    this.registerWindowGame();
    void this.initAsync();
  }

  private setupStudioEnvironment(): void {
    // Soft studio lighting rig with crisp soft floor shadows
    const hemi = new THREE.HemisphereLight(0xf6faff, 0xb2c4da, 1.15);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff9f0, 2.65);
    keyLight.position.set(6.5, 11.5, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xaad8ff, 1.05);
    rimLight.position.set(-7, 5, -8);
    this.scene.add(rimLight);

    // Ceramic-glass studio floor with tileable texture
    const texLoader = new THREE.TextureLoader();
    const floorTex = texLoader.load('assets/textures/lab_floor.jpg');
    floorTex.colorSpace = THREE.SRGBColorSpace;
    floorTex.wrapS = THREE.RepeatWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(14, 14);

    const floorMat = new THREE.MeshPhysicalMaterial({
      map: floorTex,
      color: 0xeaf0f7,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.4,
      clearcoatRoughness: 0.25,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), floorMat);
    floor.rotation.x = -Math.PI * 0.5;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Sleek lab track rails along Z axis
    const railMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0dce8,
      roughness: 0.25,
      metalness: 0.25,
      clearcoat: 0.6,
    });
    const railGeo = new THREE.BoxGeometry(0.14, 0.05, 22);
    for (const sx of [-2.58, 2.58]) {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(sx, 0.025, -5.5);
      rail.receiveShadow = true;
      this.scene.add(rail);
    }

    // Glowing threshold alignment strip at Z = 0
    const threshMat = new THREE.MeshPhysicalMaterial({
      color: 0x119da4,
      emissive: 0x0d8890,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });
    const thresh = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.025, 0.09), threshMat);
    thresh.position.set(0, 0.015, 0);
    this.scene.add(thresh);

    // Subtle glowing pedestal ring beneath the floating molecule
    const pedRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.032, 12, 48),
      threshMat
    );
    pedRing.rotation.x = Math.PI * 0.5;
    pedRing.position.set(0, 0.03, 0);
    this.scene.add(pedRing);
  }

  private async initAsync(): Promise<void> {
    this.bestScore = await loadBestScore();

    // Load Blender-generated hovering geometric drone GLB
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync('assets/models/drone.glb');
      const model = gltf.scene;
      model.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
        if (obj.name === 'GyroRing') {
          this.droneGyroRing = obj;
        }
      });
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 1.12 / maxDim;
      model.scale.setScalar(scale);
      model.position.y = -box.min.y * scale;
      this.dronePivot.add(model);
    } catch (err) {
      console.warn('Drone GLB failed to load, using fallback', err);
    }

    await document.fonts.ready;
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
    });

    // Enable Start button once shader warm-up completes
    this.elBtnStart.dataset.gate = 'ready';
    this.elBtnStart.disabled = false;
    this.elBtnStart.textContent = 'START LAB';

    this.timer.reset();
    requestAnimationFrame(this.loop);
  }

  private setupDemoMolecule(): void {
    // Show a lively tetrahedral molecule on the title screen
    this.solver.reset(3, 1);
    this.moleculeView.setCentralColor(0x3b68c4);
    this.gateView.configureForLevel(LEVELS[0]);
    this.gateView.root.position.z = -9.5;
  }

  private updateCameraForViewport(w: number, h: number): void {
    const aspect = Math.max(0.4, w / Math.max(1, h));
    this.camera.aspect = aspect;
    // Pull camera back gently on narrow portrait screens so molecule + gate stay framed
    const portraitBoost = aspect < 1 ? (1 - aspect) * 3.8 : 0;
    this.camera.position.set(0.35, 3.35 + portraitBoost * 0.22, 6.2 + portraitBoost);
    this.camera.lookAt(0, 1.95, -2.0);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  private bindEvents(): void {
    const onResize = () => this.updateCameraForViewport(window.innerWidth, window.innerHeight);
    window.addEventListener('resize', onResize);

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.paused = false;
    });

    // Start & Replay buttons
    this.elBtnStart.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.play('click');
      this.startGame();
    });
    this.elBtnReplay.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.play('click');
      this.startGame();
    });

    // Pointer drag to rotate 3D molecule
    this.canvas.addEventListener('pointerdown', (e) => {
      this.sound.unlock();
      if (this.screen !== 'playing' || this.shatterTimer > 0) return;
      this.dragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging || this.screen !== 'playing') return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.rotateMolecule(dy * 0.0085, dx * 0.0085, 0);
      this.beamPulse = 0.35;
    });
    const endDrag = () => {
      this.dragging = false;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter') && !this.elBtnStart.disabled) {
        e.preventDefault();
        this.sound.unlock();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;
      this.keys.add(e.code);

      if (e.code === 'Digit1') this.addBond();
      else if (e.code === 'Digit2') this.removeBond();
      else if (e.code === 'Digit3') this.addLonePair();
      else if (e.code === 'Digit4') this.removeLonePair();
      else if (e.code === 'Space') {
        e.preventDefault();
        this.launchGate();
      } else if (e.code === 'KeyR') {
        this.resetMoleculeRotation();
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // HUD buttons
    document.getElementById('btn-bond-plus')!.addEventListener('click', () => {
      this.sound.unlock();
      this.addBond();
    });
    document.getElementById('btn-bond-minus')!.addEventListener('click', () => {
      this.sound.unlock();
      this.removeBond();
    });
    document.getElementById('btn-lone-plus')!.addEventListener('click', () => {
      this.sound.unlock();
      this.addLonePair();
    });
    document.getElementById('btn-lone-minus')!.addEventListener('click', () => {
      this.sound.unlock();
      this.removeLonePair();
    });
    this.elBtnLaunch.addEventListener('click', () => {
      this.sound.unlock();
      this.launchGate();
    });
    document.getElementById('btn-reset-rot')!.addEventListener('click', () => {
      this.sound.unlock();
      this.sound.play('click');
      this.resetMoleculeRotation();
    });
    this.elBtnMute.addEventListener('click', () => {
      this.sound.unlock();
      const muted = this.sound.toggleMute();
      this.elBtnMute.textContent = muted ? '🔇' : '🔊';
    });
  }

  public startGame(): void {
    this.screen = 'playing';
    this.stageIndex = 0;
    this.score = 0;
    this.flawlessCount = 0;
    this.elTitle.classList.add('hidden');
    this.elVictory.classList.add('hidden');
    this.elHud.classList.remove('hidden');
    this.loadStage(0, true);
  }

  private loadStage(index: number, resetFlawless: boolean): void {
    this.stageIndex = index;
    const level = LEVELS[index];
    if (resetFlawless) {
      this.flawlessEligible = true;
    }
    this.gateLaunched = false;
    this.gatePassedThisStage = false;
    this.passAdvanceTimer = 0;
    this.shatterTimer = 0;
    this.angularVel.set(0, 0, 0);

    this.moleculeView.setVisible(true);
    this.moleculeView.setCentralColor(level.centralColor);
    this.moleculeView.root.quaternion.identity();
    this.solver.reset(level.startBonds, level.startLonePairs);
    this.gateView.configureForLevel(level);

    this.updateStageHud();
    this.showToast(`Stage ${level.id}: ${level.name} (${level.formula}) — ${level.hint}`, '');
  }

  private addBond(): void {
    if (this.screen !== 'playing' || this.shatterTimer > 0 || this.gatePassedThisStage) return;
    if (this.solver.addDomain('bond')) {
      this.sound.play('attach');
      pulseHaptic(12);
      this.beamPulse = 0.9;
      this.updateDomainHud();
    } else {
      this.showToast('Max 4 electron domains around central atom!', '');
    }
  }

  private removeBond(): void {
    if (this.screen !== 'playing' || this.shatterTimer > 0 || this.gatePassedThisStage) return;
    if (this.solver.removeDomain('bond')) {
      this.sound.play('detach');
      pulseHaptic(10);
      this.beamPulse = 0.6;
      this.updateDomainHud();
    }
  }

  private addLonePair(): void {
    if (this.screen !== 'playing' || this.shatterTimer > 0 || this.gatePassedThisStage) return;
    if (this.solver.addDomain('lone')) {
      this.sound.play('lonepair');
      pulseHaptic(14);
      this.beamPulse = 1.0;
      this.updateDomainHud();
    } else {
      this.showToast('Max 4 total domains (up to 2 lone pairs)!', '');
    }
  }

  private removeLonePair(): void {
    if (this.screen !== 'playing' || this.shatterTimer > 0 || this.gatePassedThisStage) return;
    if (this.solver.removeDomain('lone')) {
      this.sound.play('detach');
      pulseHaptic(10);
      this.beamPulse = 0.6;
      this.updateDomainHud();
    }
  }

  private resetMoleculeRotation(): void {
    this.moleculeView.root.quaternion.identity();
    this.angularVel.set(0, 0, 0);
  }

  public launchGate(): void {
    if (this.screen !== 'playing' || this.shatterTimer > 0 || this.gatePassedThisStage || this.gateLaunched) return;
    this.gateLaunched = true;
    this.sound.play('launch');
    pulseHaptic(16);
  }

  public alignCurrentToGate(): void {
    const level = LEVELS[this.stageIndex];
    if (!level) return;
    this.solver.reset(level.targetBonds, level.targetLonePairs);
    this.moleculeView.root.quaternion.copy(this.gateView.getGateQuaternion());
    this.updateDomainHud();
  }

  private rotateMolecule(pitch: number, yaw: number, roll: number): void {
    if (Math.abs(pitch) > 1e-6) {
      this.tmpQuatX.setFromAxisAngle(this.axisX, pitch);
      this.moleculeView.root.quaternion.premultiply(this.tmpQuatX);
    }
    if (Math.abs(yaw) > 1e-6) {
      this.tmpQuatY.setFromAxisAngle(this.axisY, yaw);
      this.moleculeView.root.quaternion.premultiply(this.tmpQuatY);
    }
    if (Math.abs(roll) > 1e-6) {
      this.tmpQuatZ.setFromAxisAngle(this.axisZ, roll);
      this.moleculeView.root.quaternion.premultiply(this.tmpQuatZ);
    }
    this.moleculeView.root.quaternion.normalize();
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const dead = 0.18;
    const axX = Math.abs(pad.axes[0] || 0) > dead ? pad.axes[0] : 0;
    const axY = Math.abs(pad.axes[1] || 0) > dead ? pad.axes[1] : 0;
    if (axX !== 0 || axY !== 0) {
      this.rotateMolecule(axY * 2.1 * dt, axX * 2.1 * dt, 0);
      this.beamPulse = 0.35;
    }

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.gamepadPrevButtons[idx];

    if (justPressed(0)) this.addBond();
    if (justPressed(1)) this.removeBond();
    if (justPressed(2)) this.addLonePair();
    if (justPressed(3)) this.removeLonePair();
    if (justPressed(5) || justPressed(9)) this.launchGate();

    this.gamepadPrevButtons = pad.buttons.map((b) => b.pressed);
  }

  private stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.elToast.classList.remove('visible');
      }
    }

    if (this.beamPulse > 0) {
      this.beamPulse = Math.max(0, this.beamPulse - dt * 2.4);
    }
    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - dt * 3.8);
    }

    // Hovering drone gentle idle animation
    const bob = Math.sin(this.elapsedTime * 2.1) * 0.14;
    const sway = Math.cos(this.elapsedTime * 1.4) * 0.12;
    this.dronePivot.position.set(2.35 + sway, 3.05 + bob, 0.75);
    this.dronePivot.rotation.y = Math.sin(this.elapsedTime * 0.8) * 0.18 - 0.55;
    if (this.droneGyroRing) {
      this.droneGyroRing.rotation.y += dt * (1.8 + this.beamPulse * 4.5);
    }

    // Update magnetic beam from drone to central atom
    const beamPos = this.beamLine.geometry.attributes.position as THREE.BufferAttribute;
    beamPos.setXYZ(0, this.dronePivot.position.x - 0.15, this.dronePivot.position.y + 0.12, this.dronePivot.position.z);
    beamPos.setXYZ(1, 0, MOLECULE_CENTER_Y, 0);
    beamPos.needsUpdate = true;
    this.beamMat.opacity = this.moleculeView.root.visible ? 0.22 + this.beamPulse * 0.68 : 0.0;

    // Step real-time VSEPR electrostatic repulsion
    this.solver.step(dt);
    this.moleculeView.updateShatter(dt);

    if (this.screen === 'title' || this.screen === 'gameover') {
      this.rotateMolecule(dt * 0.28, dt * 0.52, 0);
      return;
    }

    // Keyboard & Gamepad 3D rotation
    if (this.shatterTimer <= 0 && !this.gatePassedThisStage) {
      const rotSpeed = 2.05;
      let pitch = 0;
      let yaw = 0;
      let roll = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) pitch -= rotSpeed * dt;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) pitch += rotSpeed * dt;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) yaw -= rotSpeed * dt;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) yaw += rotSpeed * dt;
      if (this.keys.has('KeyQ')) roll += rotSpeed * dt;
      if (this.keys.has('KeyE')) roll -= rotSpeed * dt;
      if (pitch !== 0 || yaw !== 0 || roll !== 0) {
        this.rotateMolecule(pitch, yaw, roll);
        this.beamPulse = Math.max(this.beamPulse, 0.35);
      }
      this.pollGamepad(dt);
    }

    const level = LEVELS[this.stageIndex];

    // Evaluate live alignment against gate cutout
    const playerDirs = this.moleculeView.getWorldBondDirections(this.solver.domains);
    const gateDirs = this.gateView.getWorldTargetDirections();
    this.lastAlignment = evaluateGateAlignment(
      this.solver.bondCount,
      this.solver.lonePairCount,
      level.targetBonds,
      level.targetLonePairs,
      playerDirs,
      gateDirs
    );
    this.gateView.setVisualFeedback(
      this.lastAlignment.alignment01,
      this.lastAlignment.isAligned,
      this.lastAlignment.geometryMatches
    );

    // Handle shatter recovery countdown
    if (this.shatterTimer > 0) {
      this.shatterTimer -= dt;
      if (this.shatterTimer <= 0) {
        // Quick instant retry: restore molecule (keep player's current atom/LP setup if they only misaligned)
        this.moleculeView.setVisible(true);
        this.gateView.root.position.z = GATE_START_Z;
        this.gateLaunched = false;
        this.updateStageHud();
      }
      return;
    }

    // Handle post-pass glide & level progression
    if (this.gatePassedThisStage) {
      this.gateView.root.position.z += 12.5 * dt;
      this.passAdvanceTimer -= dt;
      if (this.passAdvanceTimer <= 0) {
        if (this.stageIndex + 1 < LEVELS.length) {
          this.loadStage(this.stageIndex + 1, true);
        } else {
          this.finishLab();
        }
      }
      return;
    }

    // Advance lock gate toward the molecule at Z = 0
    const speed = this.gateLaunched ? 18.0 : level.gateSpeed;
    const prevZ = this.gateView.root.position.z;
    this.gateView.root.position.z += speed * dt;

    // Check gate collision/pass plane at Z = 0
    if (prevZ < 0 && this.gateView.root.position.z >= 0) {
      if (this.lastAlignment.isAligned) {
        this.handleGatePass();
      } else {
        this.handleGateShatter();
      }
    }
  }

  private handleGatePass(): void {
    this.gatePassedThisStage = true;
    this.passAdvanceTimer = 0.85;
    const basePts = 250;
    const flawlessBonus = this.flawlessEligible ? 500 : 0;
    this.score += basePts + flawlessBonus;

    if (this.flawlessEligible) {
      this.flawlessCount++;
      this.sound.play('flawless', 0.8);
      this.showToast(`★ FLAWLESS FIT! +${basePts + flawlessBonus} pts`, 'flawless');
    } else {
      this.sound.play('pass', 0.78);
      this.showToast(`GATE CLEARED! +${basePts} pts`, 'success');
    }

    pulseHaptic(24);
    this.elScore.textContent = String(this.score);
  }

  private handleGateShatter(): void {
    const level = LEVELS[this.stageIndex];
    this.flawlessEligible = false;
    this.shatterTimer = 1.05;
    this.cameraShake = 0.55;
    this.moleculeView.triggerShatter();
    this.sound.play('shatter', 0.85);
    pulseHaptic(40);

    if (!this.lastAlignment.geometryMatches) {
      this.showToast(
        `Shattered! Needs ${level.targetBonds} Bonds + ${level.targetLonePairs} Lone Pairs (${level.targetAngleDeg}°)`,
        'error'
      );
    } else {
      this.showToast('Shattered! Rotate 3D bonds to match the glowing gate sockets.', 'error');
    }
    this.updateStageHud();
  }

  private finishLab(): void {
    this.screen = 'gameover';
    this.elHud.classList.add('hidden');
    this.elVictory.classList.remove('hidden');
    this.elVicScore.textContent = String(this.score);
    this.elVicFlawless.textContent = `${this.flawlessCount} / ${LEVELS.length}`;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveBestScore(this.bestScore);
    }
    this.sound.play('flawless', 0.85);
  }

  private updateStageHud(): void {
    const level = LEVELS[this.stageIndex];
    this.elStage.textContent = `STAGE ${level.id} / ${LEVELS.length}`;
    this.elFormula.textContent = level.formula;
    this.elTargetName.textContent = level.name;
    this.elTargetBonds.textContent = `${level.targetBonds} Bond${level.targetBonds === 1 ? '' : 's'}`;
    this.elTargetLones.textContent = `${level.targetLonePairs} Lone Pair${level.targetLonePairs === 1 ? '' : 's'}`;
    this.elTargetAngle.textContent = `${level.targetAngleDeg}°`;
    this.elScore.textContent = String(this.score);

    if (this.flawlessEligible) {
      this.elFlawless.textContent = '★ FLAWLESS';
      this.elFlawless.classList.remove('lost');
    } else {
      this.elFlawless.textContent = 'RETRY';
      this.elFlawless.classList.add('lost');
    }
    this.updateDomainHud();
  }

  private updateDomainHud(): void {
    const b = this.solver.bondCount;
    const l = this.solver.lonePairCount;
    const info = classifyGeometry(b, l);
    this.elBondCount.textContent = String(b);
    this.elLoneCount.textContent = String(l);
    this.elCurrentShape.textContent = info.label;
  }

  private updateLiveReadouts(arcSlots: ReturnType<MoleculeView['syncDomains']>): void {
    if (this.screen === 'playing') {
      const avgAng = this.solver.getAverageBondAngleDeg();
      this.elCurrentAngle.textContent = avgAng > 0 ? `${avgAng.toFixed(1)}°` : '—';

      const pct = Math.round(this.lastAlignment.alignment01 * 100);
      this.elAlignFill.style.width = `${pct}%`;
      if (this.lastAlignment.isAligned) {
        this.elAlignFill.classList.add('matched');
        this.elAlignText.classList.add('matched');
        this.elAlignText.textContent = 'MATCHED!';
        this.elBtnLaunch.classList.add('ready-glow');
      } else {
        this.elAlignFill.classList.remove('matched');
        this.elAlignText.classList.remove('matched');
        this.elAlignText.textContent = this.lastAlignment.geometryMatches
          ? `ALIGN ${pct}%`
          : 'SHAPE ≠';
        this.elBtnLaunch.classList.remove('ready-glow');
      }
    }

    // Project 3D bond angle arc midpoints to crisp screen-space pills
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < this.angleBadgeEls.length; i++) {
      const el = this.angleBadgeEls[i];
      const slot = arcSlots[i];
      if (this.screen === 'playing' && slot && slot.active) {
        this.tmpProj.copy(slot.midpointWorld).project(this.camera);
        if (this.tmpProj.z < 1) {
          const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
          const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
          el.style.display = 'block';
          el.style.left = `${sx.toFixed(1)}px`;
          el.style.top = `${sy.toFixed(1)}px`;
          el.textContent = `${slot.angleDeg.toFixed(1)}°`;
          continue;
        }
      }
      el.style.display = 'none';
    }
  }

  private showToast(msg: string, variant: '' | 'success' | 'flawless' | 'error'): void {
    this.elToast.textContent = msg;
    this.elToast.className = 'visible' + (variant ? ` ${variant}` : '');
    this.toastTimer = 2.6;
  }

  private getSnapshot(): GameStateSnapshot {
    const level = LEVELS[this.stageIndex] ?? LEVELS[0];
    const info = classifyGeometry(this.solver.bondCount, this.solver.lonePairCount);
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      stageIndex: this.stageIndex,
      totalStages: LEVELS.length,
      flawlessCount: this.flawlessCount,
      flawlessEligible: this.flawlessEligible,
      bonds: this.solver.bondCount,
      lonePairs: this.solver.lonePairCount,
      currentGeometry: info.label,
      currentAngleDeg: Number(this.solver.getAverageBondAngleDeg().toFixed(1)),
      targetGeometry: level.name,
      targetAngleDeg: level.targetAngleDeg,
      gateZ: Number(this.gateView.root.position.z.toFixed(2)),
      alignment01: Number(this.lastAlignment.alignment01.toFixed(2)),
      isAligned: this.lastAlignment.isAligned,
      shattering: this.shatterTimer > 0,
      player: {
        x: Number(this.dronePivot.position.x.toFixed(2)),
        y: Number(this.dronePivot.position.y.toFixed(2)),
        z: Number(this.dronePivot.position.z.toFixed(2)),
      },
    };
  }

  private registerWindowGame(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = 1 / 60;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        const arcs = self.moleculeView.syncDomains(self.solver.domains, self.elapsedTime);
        self.updateLiveReadouts(arcs);
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startGame();
      },
      alignCurrentToGate() {
        self.alignCurrentToGate();
      },
      launchGate() {
        self.launchGate();
      },
    };
  }

  private loop = (time: number): void => {
    requestAnimationFrame(this.loop);
    this.timer.update(time);
    const dt = Math.min(this.timer.getDelta(), 0.05);

    if (!this.paused) {
      this.simAccum += dt;
      const fixedDt = 1 / 60;
      while (this.simAccum >= fixedDt) {
        this.stepSimulation(fixedDt);
        this.simAccum -= fixedDt;
      }
    }

    // Apply subtle camera shake on shatter
    const baseCamX = 0.35;
    const aspect = Math.max(0.4, window.innerWidth / Math.max(1, window.innerHeight));
    const portraitBoost = aspect < 1 ? (1 - aspect) * 3.8 : 0;
    const baseCamY = 3.35 + portraitBoost * 0.22;
    const shakeAmt = this.cameraShake * 0.18;
    this.camera.position.x = baseCamX + Math.sin(this.elapsedTime * 55) * shakeAmt;
    this.camera.position.y = baseCamY + Math.cos(this.elapsedTime * 48) * shakeAmt;
    this.camera.lookAt(0, 1.95, -2.0);

    const arcs = this.moleculeView.syncDomains(this.solver.domains, this.elapsedTime);
    this.updateLiveReadouts(arcs);
    this.renderer.render(this.scene, this.camera);
  };
}

new VseprGame();
