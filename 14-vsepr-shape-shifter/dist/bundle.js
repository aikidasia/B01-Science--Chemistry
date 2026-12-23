// src/main.ts
import * as THREE5 from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// src/levels.ts
var LEVELS = [
  {
    id: 1,
    name: "Linear",
    formula: "CO\u2082",
    geometryId: "linear",
    targetBonds: 2,
    targetLonePairs: 0,
    targetAngleDeg: 180,
    gateEulerDeg: [0, 0, 20],
    startBonds: 1,
    startLonePairs: 0,
    gateSpeed: 0.42,
    centralColor: 3886435,
    hint: "2 bonding atoms, 0 lone pairs repel to 180\xB0."
  },
  {
    id: 2,
    name: "Trigonal Planar",
    formula: "BF\u2083",
    geometryId: "trigonal_planar",
    targetBonds: 3,
    targetLonePairs: 0,
    targetAngleDeg: 120,
    gateEulerDeg: [12, 16, -15],
    startBonds: 2,
    startLonePairs: 0,
    gateSpeed: 0.44,
    centralColor: 2784136,
    hint: "3 bonding atoms spread flat at 120\xB0."
  },
  {
    id: 3,
    name: "Bent",
    formula: "H\u2082O",
    geometryId: "bent_2lp",
    targetBonds: 2,
    targetLonePairs: 2,
    targetAngleDeg: 104.5,
    gateEulerDeg: [0, 0, 12],
    startBonds: 2,
    startLonePairs: 0,
    gateSpeed: 0.44,
    centralColor: 2911947,
    hint: "Add 2 lone pairs to push the 2 bonds down to 104.5\xB0!"
  },
  {
    id: 4,
    name: "Tetrahedral",
    formula: "CH\u2084",
    geometryId: "tetrahedral",
    targetBonds: 4,
    targetLonePairs: 0,
    targetAngleDeg: 109.5,
    gateEulerDeg: [18, 28, 10],
    startBonds: 2,
    startLonePairs: 0,
    gateSpeed: 0.46,
    centralColor: 3689313,
    hint: "4 bonding atoms form a 3D tetrahedron at 109.5\xB0."
  },
  {
    id: 5,
    name: "Trigonal Pyramidal",
    formula: "NH\u2083",
    geometryId: "trigonal_pyramidal",
    targetBonds: 3,
    targetLonePairs: 1,
    targetAngleDeg: 107,
    gateEulerDeg: [16, -22, 8],
    startBonds: 3,
    startLonePairs: 0,
    gateSpeed: 0.46,
    centralColor: 3893444,
    hint: "Add 1 lone pair to push the 3 bonds into a 107\xB0 pyramid!"
  },
  {
    id: 6,
    name: "Linear (Tilted)",
    formula: "HCN",
    geometryId: "linear",
    targetBonds: 2,
    targetLonePairs: 0,
    targetAngleDeg: 180,
    gateEulerDeg: [24, -26, 52],
    startBonds: 2,
    startLonePairs: 1,
    gateSpeed: 0.5,
    centralColor: 3104634,
    hint: "Remove the lone pair so the bonds straighten to 180\xB0."
  },
  {
    id: 7,
    name: "Bent (Rotated)",
    formula: "H\u2082S",
    geometryId: "bent_2lp",
    targetBonds: 2,
    targetLonePairs: 2,
    targetAngleDeg: 104.5,
    gateEulerDeg: [-18, 22, -135],
    startBonds: 3,
    startLonePairs: 1,
    gateSpeed: 0.5,
    centralColor: 12749341,
    hint: "2 bonds + 2 lone pairs = 104.5\xB0, then rotate to match!"
  },
  {
    id: 8,
    name: "Tetrahedral Master",
    formula: "CCl\u2084",
    geometryId: "tetrahedral",
    targetBonds: 4,
    targetLonePairs: 0,
    targetAngleDeg: 109.5,
    gateEulerDeg: [-26, 42, -24],
    startBonds: 2,
    startLonePairs: 2,
    gateSpeed: 0.52,
    centralColor: 1866860,
    hint: "4 bonds, 0 lone pairs at 109.5\xB0 \u2014 align all 4 corners!"
  }
];

// src/vsepr.ts
import * as THREE from "three";
var DEG2RAD = Math.PI / 180;
var RAD2DEG = 180 / Math.PI;
function classifyGeometry(bonds, lonePairs) {
  if (bonds <= 0) return { id: "none", label: "Central Atom", idealAngleDeg: 0 };
  if (bonds === 1) return { id: "single", label: "Diatomic", idealAngleDeg: 0 };
  if (bonds === 2 && lonePairs === 0) return { id: "linear", label: "Linear", idealAngleDeg: 180 };
  if (bonds === 3 && lonePairs === 0) return { id: "trigonal_planar", label: "Trigonal Planar", idealAngleDeg: 120 };
  if (bonds === 4 && lonePairs === 0) return { id: "tetrahedral", label: "Tetrahedral", idealAngleDeg: 109.5 };
  if (bonds === 3 && lonePairs === 1) return { id: "trigonal_pyramidal", label: "Trigonal Pyramidal", idealAngleDeg: 107 };
  if (bonds === 2 && lonePairs === 1) return { id: "bent_1lp", label: "Bent (1 LP)", idealAngleDeg: 119 };
  if (bonds === 2 && lonePairs >= 2) return { id: "bent_2lp", label: "Bent", idealAngleDeg: 104.5 };
  return { id: "none", label: "Custom", idealAngleDeg: 109.5 };
}
function getIdealBondDirections(bonds, lonePairs) {
  if (bonds <= 0) return [];
  if (bonds === 1) return [new THREE.Vector3(1, 0, 0)];
  if (bonds === 2 && lonePairs === 0) {
    return [new THREE.Vector3(-1, 0, 0), new THREE.Vector3(1, 0, 0)];
  }
  if (bonds === 3 && lonePairs === 0) {
    return [0, 1, 2].map((i) => {
      const a = (i * 120 + 90) * DEG2RAD;
      return new THREE.Vector3(Math.cos(a), Math.sin(a), 0).normalize();
    });
  }
  if (bonds === 4 && lonePairs === 0) {
    const dirs = [
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(Math.sqrt(8 / 9), -1 / 3, 0),
      new THREE.Vector3(-Math.sqrt(2 / 9), -1 / 3, Math.sqrt(2 / 3)),
      new THREE.Vector3(-Math.sqrt(2 / 9), -1 / 3, -Math.sqrt(2 / 3))
    ];
    return dirs.map((v) => v.normalize());
  }
  if (bonds === 3 && lonePairs === 1) {
    const cosBond = Math.cos(107 * DEG2RAD);
    const cosAlpha = -Math.sqrt(Math.max(0, (cosBond + 0.5) / 1.5));
    const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));
    return [0, 1, 2].map((i) => {
      const phi = (i * 120 + 30) * DEG2RAD;
      return new THREE.Vector3(sinAlpha * Math.cos(phi), cosAlpha, sinAlpha * Math.sin(phi)).normalize();
    });
  }
  if (bonds === 2 && lonePairs === 1) {
    const half2 = 119 * 0.5 * DEG2RAD;
    return [
      new THREE.Vector3(-Math.sin(half2), -Math.cos(half2), 0).normalize(),
      new THREE.Vector3(Math.sin(half2), -Math.cos(half2), 0).normalize()
    ];
  }
  const half = 104.5 * 0.5 * DEG2RAD;
  return [
    new THREE.Vector3(-Math.sin(half), -Math.cos(half), 0).normalize(),
    new THREE.Vector3(Math.sin(half), -Math.cos(half), 0).normalize()
  ];
}
var VseprSolver = class {
  domains = [];
  nextId = 1;
  tmpForce = new THREE.Vector3();
  tmpDiff = new THREE.Vector3();
  tmpTang = new THREE.Vector3();
  get bondCount() {
    let c = 0;
    for (const d of this.domains) if (d.type === "bond") c++;
    return c;
  }
  get lonePairCount() {
    let c = 0;
    for (const d of this.domains) if (d.type === "lone") c++;
    return c;
  }
  get totalDomains() {
    return this.domains.length;
  }
  reset(bonds, lonePairs) {
    this.domains = [];
    const idealBonds = getIdealBondDirections(bonds, lonePairs);
    for (let i = 0; i < bonds; i++) {
      this.domains.push({
        id: this.nextId++,
        type: "bond",
        dir: idealBonds[i] ? idealBonds[i].clone() : this.pickSpawnDir(),
        vel: new THREE.Vector3(),
        scale: 1
      });
    }
    for (let i = 0; i < lonePairs; i++) {
      let dir = new THREE.Vector3(0, 1, 0);
      if (bonds === 2 && lonePairs === 2) {
        dir = i === 0 ? new THREE.Vector3(0, 0.58, 0.81).normalize() : new THREE.Vector3(0, 0.58, -0.81).normalize();
      } else if (bonds === 2 && lonePairs === 1) {
        dir = new THREE.Vector3(0, 1, 0);
      } else if (bonds === 3 && lonePairs === 1) {
        dir = new THREE.Vector3(0, 1, 0);
      } else {
        dir = this.pickSpawnDir();
      }
      this.domains.push({
        id: this.nextId++,
        type: "lone",
        dir,
        vel: new THREE.Vector3(),
        scale: 1
      });
    }
  }
  pickSpawnDir() {
    if (this.domains.length === 0) return new THREE.Vector3(1, 0, 0);
    let bestDir = new THREE.Vector3(0, 1, 0);
    let bestMinDot = 2;
    const samples = 24;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < samples; i++) {
      const y = 1 - i / (samples - 1) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i + this.nextId * 0.37;
      const cand = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize();
      let maxDot = -2;
      for (const d of this.domains) {
        const dot = cand.dot(d.dir);
        if (dot > maxDot) maxDot = dot;
      }
      if (maxDot < bestMinDot) {
        bestMinDot = maxDot;
        bestDir = cand;
      }
    }
    return bestDir;
  }
  addDomain(type) {
    if (this.domains.length >= 4) return false;
    if (type === "lone" && this.lonePairCount >= 2) return false;
    if (type === "bond" && this.bondCount >= 4) return false;
    const dir = this.pickSpawnDir();
    this.domains.push({
      id: this.nextId++,
      type,
      dir,
      vel: new THREE.Vector3(),
      scale: 0.05
    });
    return true;
  }
  removeDomain(type) {
    for (let i = this.domains.length - 1; i >= 0; i--) {
      if (this.domains[i].type === type) {
        this.domains.splice(i, 1);
        return true;
      }
    }
    return false;
  }
  /**
   * Real-time electrostatic repulsion step on the unit sphere with VSEPR weighting
   * (LP-LP > LP-BP > BP-BP) + smooth angle-lock spring so angles settle crisply to exact VSEPR values.
   */
  step(dt) {
    const n = this.domains.length;
    const info = classifyGeometry(this.bondCount, this.lonePairCount);
    const idealCos = Math.cos(info.idealAngleDeg * DEG2RAD);
    for (let i = 0; i < n; i++) {
      const d = this.domains[i];
      d.scale = Math.min(1, d.scale + dt * 7.5);
    }
    if (n <= 1) return;
    const forces = this.domains.map(() => new THREE.Vector3());
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = this.domains[i];
        const b = this.domains[j];
        this.tmpDiff.subVectors(a.dir, b.dir);
        const distSq = Math.max(0.06, this.tmpDiff.lengthSq());
        const dist = Math.sqrt(distSq);
        let weight = 1;
        if (a.type === "lone" && b.type === "lone") weight = 1.72;
        else if (a.type !== b.type) weight = 1.36;
        const mag = weight * 14 / (distSq * dist);
        this.tmpForce.copy(this.tmpDiff).multiplyScalar(mag);
        forces[i].add(this.tmpForce);
        forces[j].sub(this.tmpForce);
        if (a.type === "bond" && b.type === "bond" && info.idealAngleDeg > 0) {
          const curCos = THREE.MathUtils.clamp(a.dir.dot(b.dir), -1, 1);
          const err = curCos - idealCos;
          if (Math.abs(err) > 1e-4) {
            const springMag = err * 58;
            this.tmpForce.copy(this.tmpDiff).normalize().multiplyScalar(springMag);
            forces[i].add(this.tmpForce);
            forces[j].sub(this.tmpForce);
          }
        }
      }
    }
    const damping = Math.exp(-8.5 * dt);
    for (let i = 0; i < n; i++) {
      const d = this.domains[i];
      const radial = forces[i].dot(d.dir);
      this.tmpTang.copy(forces[i]).addScaledVector(d.dir, -radial);
      d.vel.addScaledVector(this.tmpTang, dt);
      d.vel.multiplyScalar(damping);
      d.vel.addScaledVector(d.dir, -d.vel.dot(d.dir));
      d.dir.addScaledVector(d.vel, dt).normalize();
    }
  }
  getBondDomains() {
    return this.domains.filter((d) => d.type === "bond");
  }
  getAverageBondAngleDeg() {
    const bonds = this.getBondDomains();
    if (bonds.length < 2) return 0;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < bonds.length; i++) {
      for (let j = i + 1; j < bonds.length; j++) {
        const dot = THREE.MathUtils.clamp(bonds[i].dir.dot(bonds[j].dir), -1, 1);
        sum += Math.acos(dot) * RAD2DEG;
        count++;
      }
    }
    return count > 0 ? sum / count : 0;
  }
};
function getPermutations(n) {
  if (n <= 1) return [[0]];
  const res = [];
  const used = new Array(n).fill(false);
  const cur = [];
  function backtrack() {
    if (cur.length === n) {
      res.push([...cur]);
      return;
    }
    for (let i = 0; i < n; i++) {
      if (!used[i]) {
        used[i] = true;
        cur.push(i);
        backtrack();
        cur.pop();
        used[i] = false;
      }
    }
  }
  backtrack();
  return res;
}
var PERM_CACHE = {
  1: getPermutations(1),
  2: getPermutations(2),
  3: getPermutations(3),
  4: getPermutations(4)
};
var ALIGN_TOLERANCE_DEG = 22;
function evaluateGateAlignment(playerBondCount, playerLoneCount, targetBondCount, targetLoneCount, playerWorldBondDirs, gateWorldTargetDirs) {
  const geometryMatches = playerBondCount === targetBondCount && playerLoneCount === targetLoneCount;
  if (!geometryMatches || playerWorldBondDirs.length === 0 || playerWorldBondDirs.length !== gateWorldTargetDirs.length) {
    return {
      maxErrorDeg: 180,
      avgErrorDeg: 180,
      alignment01: 0,
      geometryMatches,
      isAligned: false
    };
  }
  const n = playerWorldBondDirs.length;
  const perms = PERM_CACHE[n] ?? getPermutations(n);
  let bestMaxErr = 180;
  let bestAvgErr = 180;
  for (const perm of perms) {
    let maxErr = 0;
    let sumErr = 0;
    for (let i = 0; i < n; i++) {
      const dot = THREE.MathUtils.clamp(playerWorldBondDirs[i].dot(gateWorldTargetDirs[perm[i]]), -1, 1);
      const err = Math.acos(dot) * RAD2DEG;
      if (err > maxErr) maxErr = err;
      sumErr += err;
    }
    if (maxErr < bestMaxErr) {
      bestMaxErr = maxErr;
      bestAvgErr = sumErr / n;
    }
  }
  const alignment01 = THREE.MathUtils.clamp(1 - (bestMaxErr - 6) / 64, 0, 1);
  const isAligned = geometryMatches && bestMaxErr <= ALIGN_TOLERANCE_DEG;
  return {
    maxErrorDeg: bestMaxErr,
    avgErrorDeg: bestAvgErr,
    alignment01,
    geometryMatches,
    isAligned
  };
}

// src/moleculeView.ts
import * as THREE2 from "three";
var BOND_LENGTH = 1.48;
var MOLECULE_CENTER_Y = 2.05;
var ARC_SEGMENTS = 24;
var UP = new THREE2.Vector3(0, 1, 0);
var MoleculeView = class {
  root = new THREE2.Group();
  shatterGroup = new THREE2.Group();
  centralMesh;
  centralMat;
  bondSlots = [];
  loneSlots = [];
  arcSlots = [];
  shatterParticles = [];
  tmpQuat = new THREE2.Quaternion();
  tmpV1 = new THREE2.Vector3();
  tmpV2 = new THREE2.Vector3();
  tmpMid = new THREE2.Vector3();
  tmpAxis = new THREE2.Vector3();
  constructor(scene) {
    this.root.position.set(0, MOLECULE_CENTER_Y, 0);
    scene.add(this.root);
    scene.add(this.shatterGroup);
    this.centralMat = new THREE2.MeshPhysicalMaterial({
      color: 3689313,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.95,
      clearcoatRoughness: 0.12
    });
    const centralGeo = new THREE2.SphereGeometry(0.48, 36, 28);
    this.centralMesh = new THREE2.Mesh(centralGeo, this.centralMat);
    this.centralMesh.castShadow = true;
    this.centralMesh.receiveShadow = true;
    this.root.add(this.centralMesh);
    const bondAtomMat = new THREE2.MeshPhysicalMaterial({
      color: 15359816,
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.1
    });
    const stickMat = new THREE2.MeshPhysicalMaterial({
      color: 16054267,
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15
    });
    const collarMat = new THREE2.MeshPhysicalMaterial({
      color: 10137800,
      roughness: 0.25,
      metalness: 0.5,
      clearcoat: 0.5
    });
    const ligandGeo = new THREE2.SphereGeometry(0.35, 32, 24);
    const stickGeo = new THREE2.CylinderGeometry(0.11, 0.11, BOND_LENGTH, 20);
    const collarGeo = new THREE2.TorusGeometry(0.14, 0.03, 12, 24);
    for (let i = 0; i < 4; i++) {
      const group = new THREE2.Group();
      const stick = new THREE2.Mesh(stickGeo, stickMat);
      stick.position.y = BOND_LENGTH * 0.5;
      stick.castShadow = true;
      stick.receiveShadow = true;
      group.add(stick);
      const collar = new THREE2.Mesh(collarGeo, collarMat);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.y = 0.48;
      group.add(collar);
      const atom = new THREE2.Mesh(ligandGeo, bondAtomMat);
      atom.position.y = BOND_LENGTH;
      atom.castShadow = true;
      atom.receiveShadow = true;
      group.add(atom);
      group.visible = false;
      this.root.add(group);
      this.bondSlots.push({ group, stick, atom, collar });
    }
    const loneLobeMat = new THREE2.MeshPhysicalMaterial({
      color: 9137907,
      emissive: 4927160,
      emissiveIntensity: 0.34,
      roughness: 0.12,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    const electronMat = new THREE2.MeshPhysicalMaterial({
      color: 15393535,
      emissive: 10386431,
      emissiveIntensity: 1.2,
      roughness: 0.1,
      clearcoat: 1
    });
    const lobePoints = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const y = 0.22 + t * 1.12;
      const r = Math.sin(Math.pow(t, 0.65) * Math.PI) * (0.14 + 0.38 * t);
      lobePoints.push(new THREE2.Vector2(Math.max(4e-3, r), y));
    }
    const lobeGeo = new THREE2.LatheGeometry(lobePoints, 28);
    const electronGeo = new THREE2.SphereGeometry(0.095, 16, 12);
    for (let i = 0; i < 2; i++) {
      const group = new THREE2.Group();
      const lobe = new THREE2.Mesh(lobeGeo, loneLobeMat);
      group.add(lobe);
      const e1 = new THREE2.Mesh(electronGeo, electronMat);
      e1.position.set(0.14, 0.92, 0);
      group.add(e1);
      const e2 = new THREE2.Mesh(electronGeo, electronMat);
      e2.position.set(-0.14, 0.92, 0);
      group.add(e2);
      group.visible = false;
      this.root.add(group);
      this.loneSlots.push({ group, lobe, e1, e2 });
    }
    const arcMat = new THREE2.MeshBasicMaterial({
      color: 892072,
      transparent: true,
      opacity: 0.88,
      side: THREE2.DoubleSide,
      depthWrite: false
    });
    const arcIndices = [];
    for (let s = 0; s < ARC_SEGMENTS; s++) {
      const a = s * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      arcIndices.push(a, b, c, b, d, c);
    }
    for (let i = 0; i < 3; i++) {
      const positions = new Float32Array((ARC_SEGMENTS + 1) * 2 * 3);
      const geo = new THREE2.BufferGeometry();
      geo.setAttribute("position", new THREE2.BufferAttribute(positions, 3));
      geo.setIndex(arcIndices);
      const mesh = new THREE2.Mesh(geo, arcMat);
      mesh.visible = false;
      this.root.add(mesh);
      this.arcSlots.push({
        mesh,
        positions,
        midpointWorld: new THREE2.Vector3(),
        angleDeg: 0,
        active: false
      });
    }
    const shardGeo = new THREE2.OctahedronGeometry(0.14, 0);
    const clayShardGeo = new THREE2.SphereGeometry(0.13, 12, 10);
    const shardMats = [
      bondAtomMat,
      stickMat,
      this.centralMat,
      new THREE2.MeshPhysicalMaterial({
        color: 10190837,
        roughness: 0.14,
        clearcoat: 1,
        transparent: true,
        opacity: 0.72
      })
    ];
    for (let i = 0; i < 36; i++) {
      const mat = shardMats[i % shardMats.length];
      const geo = i % 2 === 0 ? clayShardGeo : shardGeo;
      const mesh = new THREE2.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.visible = false;
      this.shatterGroup.add(mesh);
      this.shatterParticles.push({
        mesh,
        vel: new THREE2.Vector3(),
        rotVel: new THREE2.Vector3(),
        life: 0,
        active: false
      });
    }
  }
  setCentralColor(hex) {
    this.centralMat.color.setHex(hex);
  }
  setVisible(visible) {
    this.root.visible = visible;
  }
  syncDomains(domains, elapsedTime) {
    let bIdx = 0;
    let lIdx = 0;
    const activeBondDirs = [];
    for (const d of domains) {
      if (d.type === "bond" && bIdx < this.bondSlots.length) {
        const slot = this.bondSlots[bIdx++];
        slot.group.visible = true;
        this.tmpQuat.setFromUnitVectors(UP, d.dir);
        slot.group.quaternion.copy(this.tmpQuat);
        const s = Math.max(0.05, d.scale);
        slot.group.scale.set(s, s, s);
        activeBondDirs.push(d.dir);
      } else if (d.type === "lone" && lIdx < this.loneSlots.length) {
        const slot = this.loneSlots[lIdx++];
        slot.group.visible = true;
        this.tmpQuat.setFromUnitVectors(UP, d.dir);
        slot.group.quaternion.copy(this.tmpQuat);
        const s = Math.max(0.05, d.scale);
        slot.group.scale.set(s, s, s);
        const orbitAng = elapsedTime * 2.8 + lIdx * 1.9;
        const rx = Math.cos(orbitAng) * 0.14;
        const rz = Math.sin(orbitAng) * 0.14;
        const bob = Math.sin(elapsedTime * 3.5 + lIdx) * 0.03;
        slot.e1.position.set(rx, 0.92 + bob, rz);
        slot.e2.position.set(-rx, 0.92 - bob, -rz);
      }
    }
    for (let i = bIdx; i < this.bondSlots.length; i++) {
      this.bondSlots[i].group.visible = false;
    }
    for (let i = lIdx; i < this.loneSlots.length; i++) {
      this.loneSlots[i].group.visible = false;
    }
    const pairs = [];
    if (activeBondDirs.length === 2) {
      pairs.push([0, 1]);
    } else if (activeBondDirs.length === 3) {
      pairs.push([0, 1], [1, 2]);
    } else if (activeBondDirs.length >= 4) {
      pairs.push([0, 1], [2, 3]);
    }
    this.root.updateMatrixWorld(true);
    for (let i = 0; i < this.arcSlots.length; i++) {
      const slot = this.arcSlots[i];
      if (i < pairs.length && this.root.visible) {
        const [aIdx, bIdxPair] = pairs[i];
        const a = activeBondDirs[aIdx];
        const b = activeBondDirs[bIdxPair];
        const dot = THREE2.MathUtils.clamp(a.dot(b), -1, 1);
        const theta = Math.acos(dot);
        const angleDeg = theta * 180 / Math.PI;
        this.tmpAxis.crossVectors(a, b);
        if (this.tmpAxis.lengthSq() < 1e-4) {
          this.tmpAxis.set(0, 0, 1);
          if (Math.abs(a.dot(this.tmpAxis)) > 0.95) this.tmpAxis.set(0, 1, 0);
          this.tmpAxis.crossVectors(a, this.tmpAxis);
        }
        this.tmpAxis.normalize();
        const rInner = 0.84;
        const rOuter = 0.92;
        const posArr = slot.positions;
        for (let s = 0; s <= ARC_SEGMENTS; s++) {
          const frac = s / ARC_SEGMENTS;
          const rotAng = frac * theta;
          this.tmpV1.copy(a).applyAxisAngle(this.tmpAxis, rotAng);
          const base = s * 6;
          posArr[base] = this.tmpV1.x * rInner;
          posArr[base + 1] = this.tmpV1.y * rInner;
          posArr[base + 2] = this.tmpV1.z * rInner;
          posArr[base + 3] = this.tmpV1.x * rOuter;
          posArr[base + 4] = this.tmpV1.y * rOuter;
          posArr[base + 5] = this.tmpV1.z * rOuter;
          if (s === Math.floor(ARC_SEGMENTS / 2)) {
            this.tmpMid.copy(this.tmpV1).multiplyScalar(1.08);
          }
        }
        slot.mesh.geometry.attributes.position.needsUpdate = true;
        slot.mesh.visible = true;
        slot.angleDeg = angleDeg;
        slot.midpointWorld.copy(this.tmpMid).applyMatrix4(this.root.matrixWorld);
        slot.active = true;
      } else {
        slot.mesh.visible = false;
        slot.active = false;
      }
    }
    return this.arcSlots;
  }
  getWorldBondDirections(domains) {
    this.root.updateMatrixWorld(true);
    const out = [];
    for (const d of domains) {
      if (d.type === "bond") {
        const w = d.dir.clone().applyQuaternion(this.root.quaternion).normalize();
        out.push(w);
      }
    }
    return out;
  }
  triggerShatter() {
    this.root.visible = false;
    const center = this.root.position;
    for (let i = 0; i < this.shatterParticles.length; i++) {
      const p = this.shatterParticles[i];
      p.active = true;
      p.life = 1.05;
      p.mesh.visible = true;
      p.mesh.scale.setScalar(0.85 + i % 5 * 0.14);
      const theta = i * 2.39996 % (Math.PI * 2);
      const phi = Math.acos(1 - 2 * (i + 0.5) / this.shatterParticles.length);
      const dirX = Math.sin(phi) * Math.cos(theta);
      const dirY = Math.cos(phi);
      const dirZ = Math.sin(phi) * Math.sin(theta);
      p.mesh.position.set(
        center.x + dirX * 0.45,
        center.y + dirY * 0.45,
        center.z + dirZ * 0.45
      );
      const speed = 3.2 + i % 7 * 0.65;
      p.vel.set(dirX * speed, dirY * speed + 2.1, dirZ * speed + 1.4);
      p.rotVel.set(i % 3 * 4 - 4, i % 5 * 3 - 6, i % 4 * 4 - 6);
    }
  }
  updateShatter(dt) {
    for (const p of this.shatterParticles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= 13.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      if (p.mesh.position.y < 0.14) {
        p.mesh.position.y = 0.14;
        p.vel.y = Math.abs(p.vel.y) * 0.48;
        p.vel.x *= 0.82;
        p.vel.z *= 0.82;
      }
      p.mesh.rotation.x += p.rotVel.x * dt;
      p.mesh.rotation.y += p.rotVel.y * dt;
      p.mesh.rotation.z += p.rotVel.z * dt;
      const shrink = THREE2.MathUtils.clamp(p.life / 0.35, 0, 1);
      p.mesh.scale.setScalar(shrink);
    }
  }
};

// src/gateView.ts
import * as THREE3 from "three";
var GATE_START_Z = -13.5;
var UP2 = new THREE3.Vector3(0, 1, 0);
var LockGateView = class {
  root = new THREE3.Group();
  targetGroup = new THREE3.Group();
  statusRingMat;
  glassDiscMat;
  socketMat;
  channelMat;
  armSlots = [];
  targetLocalDirs = [];
  gateQuat = new THREE3.Quaternion();
  tmpQuat = new THREE3.Quaternion();
  constructor(scene) {
    this.root.position.set(0, 0, GATE_START_Z);
    scene.add(this.root);
    const ceramicMat = new THREE3.MeshPhysicalMaterial({
      color: 14279663,
      roughness: 0.24,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14
    });
    const darkTrimMat = new THREE3.MeshPhysicalMaterial({
      color: 2833746,
      roughness: 0.3,
      metalness: 0.4,
      clearcoat: 0.45
    });
    this.statusRingMat = new THREE3.MeshPhysicalMaterial({
      color: 1736644,
      emissive: 1074342,
      emissiveIntensity: 0.72,
      roughness: 0.16,
      clearcoat: 1
    });
    this.glassDiscMat = new THREE3.MeshPhysicalMaterial({
      color: 13953784,
      roughness: 0.08,
      metalness: 0,
      clearcoat: 1,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      side: THREE3.DoubleSide
    });
    const outerRing = new THREE3.Mesh(
      new THREE3.TorusGeometry(2.55, 0.18, 20, 48),
      ceramicMat
    );
    outerRing.position.y = MOLECULE_CENTER_Y;
    outerRing.castShadow = true;
    outerRing.receiveShadow = true;
    this.root.add(outerRing);
    const statusRing = new THREE3.Mesh(
      new THREE3.TorusGeometry(2.34, 0.065, 16, 48),
      this.statusRingMat
    );
    statusRing.position.y = MOLECULE_CENTER_Y;
    this.root.add(statusRing);
    const glassPane = new THREE3.Mesh(
      new THREE3.RingGeometry(0.45, 2.32, 48),
      this.glassDiscMat
    );
    glassPane.position.y = MOLECULE_CENTER_Y;
    this.root.add(glassPane);
    const pillarGeo = new THREE3.BoxGeometry(0.38, 2.2, 0.44);
    const baseFootGeo = new THREE3.BoxGeometry(0.68, 0.18, 0.85);
    for (const side of [-1, 1]) {
      const pillar = new THREE3.Mesh(pillarGeo, ceramicMat);
      pillar.position.set(side * 2.58, 1.1, 0);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      this.root.add(pillar);
      const foot = new THREE3.Mesh(baseFootGeo, darkTrimMat);
      foot.position.set(side * 2.58, 0.09, 0);
      foot.castShadow = true;
      foot.receiveShadow = true;
      this.root.add(foot);
    }
    this.targetGroup.position.set(0, MOLECULE_CENTER_Y, 0);
    this.root.add(this.targetGroup);
    this.socketMat = new THREE3.MeshPhysicalMaterial({
      color: 1024945,
      emissive: 755348,
      emissiveIntensity: 0.75,
      roughness: 0.15,
      clearcoat: 1
    });
    this.channelMat = new THREE3.MeshPhysicalMaterial({
      color: 1553860,
      emissive: 953241,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    });
    const centerRing = new THREE3.Mesh(
      new THREE3.TorusGeometry(0.5, 0.045, 14, 32),
      this.socketMat
    );
    this.targetGroup.add(centerRing);
    const channelGeo = new THREE3.CylinderGeometry(0.085, 0.085, BOND_LENGTH, 14);
    const socketRingGeo = new THREE3.TorusGeometry(0.39, 0.045, 14, 28);
    const socketCoreGeo = new THREE3.SphereGeometry(0.33, 18, 14);
    const socketCoreMat = new THREE3.MeshPhysicalMaterial({
      color: 1954736,
      emissive: 1091722,
      emissiveIntensity: 0.35,
      roughness: 0.1,
      transparent: true,
      opacity: 0.24,
      depthWrite: false
    });
    for (let i = 0; i < 4; i++) {
      const group = new THREE3.Group();
      const channel = new THREE3.Mesh(channelGeo, this.channelMat);
      channel.position.y = BOND_LENGTH * 0.5;
      group.add(channel);
      const socketRing = new THREE3.Mesh(socketRingGeo, this.socketMat);
      socketRing.position.y = BOND_LENGTH;
      socketRing.rotation.x = Math.PI * 0.5;
      group.add(socketRing);
      const socketCore = new THREE3.Mesh(socketCoreGeo, socketCoreMat);
      socketCore.position.y = BOND_LENGTH;
      group.add(socketCore);
      group.visible = false;
      this.targetGroup.add(group);
      this.armSlots.push({ group, channel, socketRing, socketCore });
    }
  }
  configureForLevel(level) {
    this.root.position.z = GATE_START_Z;
    const [rx, ry, rz] = level.gateEulerDeg;
    const euler = new THREE3.Euler(
      THREE3.MathUtils.degToRad(rx),
      THREE3.MathUtils.degToRad(ry),
      THREE3.MathUtils.degToRad(rz),
      "XYZ"
    );
    this.gateQuat.setFromEuler(euler);
    this.targetGroup.quaternion.copy(this.gateQuat);
    this.targetLocalDirs = getIdealBondDirections(level.targetBonds, level.targetLonePairs);
    for (let i = 0; i < this.armSlots.length; i++) {
      const slot = this.armSlots[i];
      if (i < this.targetLocalDirs.length) {
        slot.group.visible = true;
        this.tmpQuat.setFromUnitVectors(UP2, this.targetLocalDirs[i]);
        slot.group.quaternion.copy(this.tmpQuat);
      } else {
        slot.group.visible = false;
      }
    }
  }
  getGateQuaternion() {
    return this.gateQuat;
  }
  getWorldTargetDirections() {
    return this.targetLocalDirs.map((d) => d.clone().applyQuaternion(this.gateQuat).normalize());
  }
  setVisualFeedback(alignment01, isAligned, geometryMatches) {
    if (isAligned) {
      this.statusRingMat.color.setHex(1234587);
      this.statusRingMat.emissive.setHex(833667);
      this.statusRingMat.emissiveIntensity = 1.25;
      this.socketMat.color.setHex(1499300);
      this.socketMat.emissive.setHex(1030276);
      this.socketMat.emissiveIntensity = 1.1;
      this.glassDiscMat.color.setHex(12909288);
    } else if (geometryMatches && alignment01 > 0.35) {
      this.statusRingMat.color.setHex(16097024);
      this.statusRingMat.emissive.setHex(14251782);
      this.statusRingMat.emissiveIntensity = 0.85;
      this.socketMat.color.setHex(16097024);
      this.socketMat.emissive.setHex(14251782);
      this.socketMat.emissiveIntensity = 0.7;
      this.glassDiscMat.color.setHex(16708566);
    } else {
      this.statusRingMat.color.setHex(2525639);
      this.statusRingMat.emissive.setHex(1471669);
      this.statusRingMat.emissiveIntensity = 0.6;
      this.socketMat.color.setHex(1024945);
      this.socketMat.emissive.setHex(755348);
      this.socketMat.emissiveIntensity = 0.65;
      this.glassDiscMat.color.setHex(14676218);
    }
  }
};

// src/audio.ts
var SFX_FILES = {
  attach: "assets/audio/sfx_attach.wav",
  detach: "assets/audio/sfx_detach.wav",
  lonepair: "assets/audio/sfx_lonepair.wav",
  pass: "assets/audio/sfx_pass.wav",
  flawless: "assets/audio/sfx_flawless.wav",
  shatter: "assets/audio/sfx_shatter.wav",
  click: "assets/audio/sfx_click.wav",
  launch: "assets/audio/sfx_launch.wav"
};
var SoundManager = class {
  ctx = null;
  buffers = /* @__PURE__ */ new Map();
  bgmEl = null;
  unlocked = false;
  muted = false;
  loadingStarted = false;
  unlock() {
    if (this.unlocked) {
      if (this.ctx?.state === "suspended") {
        void this.ctx.resume();
      }
      if (!this.muted && this.bgmEl && this.bgmEl.paused) {
        void this.bgmEl.play().catch(() => {
        });
      }
      return;
    }
    this.unlocked = true;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === "suspended") {
          void this.ctx.resume();
        }
      }
    } catch {
      this.ctx = null;
    }
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadAll();
    }
    try {
      this.bgmEl = new Audio("assets/audio/bgm_lab.mp3");
      this.bgmEl.loop = true;
      this.bgmEl.volume = this.muted ? 0 : 0.34;
      if (!this.muted) {
        void this.bgmEl.play().catch(() => {
        });
      }
    } catch {
      this.bgmEl = null;
    }
  }
  async preloadAll() {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_FILES);
    await Promise.all(
      entries.map(async ([name, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(name, decoded);
        } catch {
        }
      })
    );
  }
  play(name, volume = 0.72) {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
    }
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.bgmEl) {
      this.bgmEl.volume = this.muted ? 0 : 0.34;
      if (!this.muted && this.unlocked && this.bgmEl.paused) {
        void this.bgmEl.play().catch(() => {
        });
      }
    }
    return this.muted;
  }
};

// src/shaderWarmup.ts
import * as THREE4 from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE4.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE4.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE4.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE4.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    await renderer.compileAsync(scene, camera);
    renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/platform.ts
var memStore = /* @__PURE__ */ new Map();
async function loadBestScore() {
  try {
    if (window.pillowfort?.storage?.get) {
      const val = await Promise.race([
        window.pillowfort.storage.get("vsepr_best_score"),
        new Promise((r) => setTimeout(() => r(null), 400))
      ]);
      if (typeof val === "number" && Number.isFinite(val)) return val;
    }
  } catch {
  }
  try {
    const raw = window.localStorage.getItem("vsepr_best_score");
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) return parsed;
    }
  } catch {
    const fallback = memStore.get("vsepr_best_score");
    if (fallback) return Number(fallback) || 0;
  }
  return 0;
}
async function saveBestScore(score) {
  memStore.set("vsepr_best_score", String(score));
  try {
    if (window.pillowfort?.storage?.set) {
      await window.pillowfort.storage.set("vsepr_best_score", score);
      return;
    }
  } catch {
  }
  try {
    window.localStorage.setItem("vsepr_best_score", String(score));
  } catch {
  }
}
function isCoarsePointer() {
  return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
}
function pulseHaptic(ms = 14) {
  try {
    navigator.vibrate?.(ms);
  } catch {
  }
}

// src/main.ts
var VseprGame = class {
  canvas;
  renderer;
  scene;
  camera;
  timer = new THREE5.Timer();
  sound = new SoundManager();
  solver = new VseprSolver();
  moleculeView;
  gateView;
  dronePivot = new THREE5.Group();
  droneGyroRing = null;
  beamLine;
  beamMat;
  beamPulse = 0;
  // Game state
  screen = "title";
  paused = false;
  stageIndex = 0;
  score = 0;
  bestScore = 0;
  flawlessCount = 0;
  flawlessEligible = true;
  gateLaunched = false;
  gatePassedThisStage = false;
  passAdvanceTimer = 0;
  shatterTimer = 0;
  cameraShake = 0;
  elapsedTime = 0;
  simAccum = 0;
  // Input state
  keys = /* @__PURE__ */ new Set();
  dragging = false;
  lastPointerX = 0;
  lastPointerY = 0;
  angularVel = new THREE5.Vector3();
  gamepadPrevButtons = [];
  // Cached DOM elements
  elHud = document.getElementById("hud");
  elTitle = document.getElementById("title-overlay");
  elVictory = document.getElementById("victory-overlay");
  elBtnStart = document.getElementById("btn-start");
  elBtnReplay = document.getElementById("btn-replay");
  elAngleLabels = document.getElementById("angle-labels");
  elToast = document.getElementById("toast-banner");
  elStage = document.getElementById("hud-stage");
  elFormula = document.getElementById("hud-formula");
  elFlawless = document.getElementById("hud-flawless");
  elTargetName = document.getElementById("hud-target-name");
  elTargetBonds = document.getElementById("hud-target-bonds");
  elTargetLones = document.getElementById("hud-target-lones");
  elTargetAngle = document.getElementById("hud-target-angle");
  elScore = document.getElementById("hud-score");
  elCurrentShape = document.getElementById("hud-current-shape");
  elCurrentAngle = document.getElementById("hud-current-angle");
  elAlignFill = document.getElementById("hud-align-fill");
  elAlignText = document.getElementById("hud-align-text");
  elBondCount = document.getElementById("hud-bond-count");
  elLoneCount = document.getElementById("hud-lone-count");
  elBtnLaunch = document.getElementById("btn-launch");
  elBtnMute = document.getElementById("btn-mute");
  elControlTip = document.getElementById("control-tip");
  elVicScore = document.getElementById("vic-score");
  elVicFlawless = document.getElementById("vic-flawless");
  angleBadgeEls = [];
  toastTimer = 0;
  lastAlignment = {
    maxErrorDeg: 180,
    avgErrorDeg: 180,
    alignment01: 0,
    geometryMatches: false,
    isAligned: false
  };
  tmpProj = new THREE5.Vector3();
  tmpQuatX = new THREE5.Quaternion();
  tmpQuatY = new THREE5.Quaternion();
  tmpQuatZ = new THREE5.Quaternion();
  axisX = new THREE5.Vector3(1, 0, 0);
  axisY = new THREE5.Vector3(0, 1, 0);
  axisZ = new THREE5.Vector3(0, 0, 1);
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.renderer = new THREE5.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE5.SRGBColorSpace;
    this.renderer.toneMapping = THREE5.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE5.PCFShadowMap;
    this.scene = new THREE5.Scene();
    this.scene.background = new THREE5.Color(14411249);
    this.scene.fog = new THREE5.Fog(14411249, 15, 34);
    const pmrem = new THREE5.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.camera = new THREE5.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 80);
    this.updateCameraForViewport(window.innerWidth, window.innerHeight);
    this.setupStudioEnvironment();
    this.moleculeView = new MoleculeView(this.scene);
    this.gateView = new LockGateView(this.scene);
    this.beamMat = new THREE5.LineBasicMaterial({
      color: 1224376,
      transparent: true,
      opacity: 0.52
    });
    const beamGeo = new THREE5.BufferGeometry().setFromPoints([
      new THREE5.Vector3(2.2, 3.2, 1),
      new THREE5.Vector3(0, MOLECULE_CENTER_Y, 0)
    ]);
    this.beamLine = new THREE5.Line(beamGeo, this.beamMat);
    this.scene.add(this.beamLine);
    this.dronePivot.position.set(2.35, 3.15, 0.85);
    this.scene.add(this.dronePivot);
    for (let i = 0; i < 3; i++) {
      const div = document.createElement("div");
      div.className = "angle-badge";
      div.style.display = "none";
      this.elAngleLabels.appendChild(div);
      this.angleBadgeEls.push(div);
    }
    if (isCoarsePointer()) {
      this.elControlTip.textContent = "Drag to rotate 3D molecule \xB7 Tap buttons to add Bonds & Lone Pairs";
    }
    this.setupDemoMolecule();
    this.bindEvents();
    this.registerWindowGame();
    void this.initAsync();
  }
  setupStudioEnvironment() {
    const hemi = new THREE5.HemisphereLight(16186111, 11715802, 1.15);
    this.scene.add(hemi);
    const keyLight = new THREE5.DirectionalLight(16775664, 2.65);
    keyLight.position.set(6.5, 11.5, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -5e-4;
    this.scene.add(keyLight);
    const rimLight = new THREE5.DirectionalLight(11196671, 1.05);
    rimLight.position.set(-7, 5, -8);
    this.scene.add(rimLight);
    const texLoader = new THREE5.TextureLoader();
    const floorTex = texLoader.load("assets/textures/lab_floor.jpg");
    floorTex.colorSpace = THREE5.SRGBColorSpace;
    floorTex.wrapS = THREE5.RepeatWrapping;
    floorTex.wrapT = THREE5.RepeatWrapping;
    floorTex.repeat.set(14, 14);
    const floorMat = new THREE5.MeshPhysicalMaterial({
      map: floorTex,
      color: 15397111,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.4,
      clearcoatRoughness: 0.25
    });
    const floor = new THREE5.Mesh(new THREE5.PlaneGeometry(56, 56), floorMat);
    floor.rotation.x = -Math.PI * 0.5;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const railMat = new THREE5.MeshPhysicalMaterial({
      color: 13688040,
      roughness: 0.25,
      metalness: 0.25,
      clearcoat: 0.6
    });
    const railGeo = new THREE5.BoxGeometry(0.14, 0.05, 22);
    for (const sx of [-2.58, 2.58]) {
      const rail = new THREE5.Mesh(railGeo, railMat);
      rail.position.set(sx, 0.025, -5.5);
      rail.receiveShadow = true;
      this.scene.add(rail);
    }
    const threshMat = new THREE5.MeshPhysicalMaterial({
      color: 1154468,
      emissive: 886928,
      emissiveIntensity: 0.5,
      roughness: 0.2
    });
    const thresh = new THREE5.Mesh(new THREE5.BoxGeometry(5.3, 0.025, 0.09), threshMat);
    thresh.position.set(0, 0.015, 0);
    this.scene.add(thresh);
    const pedRing = new THREE5.Mesh(
      new THREE5.TorusGeometry(1.15, 0.032, 12, 48),
      threshMat
    );
    pedRing.rotation.x = Math.PI * 0.5;
    pedRing.position.set(0, 0.03, 0);
    this.scene.add(pedRing);
  }
  async initAsync() {
    this.bestScore = await loadBestScore();
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync("assets/models/drone.glb");
      const model = gltf.scene;
      model.traverse((obj) => {
        if (obj instanceof THREE5.Mesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
        if (obj.name === "GyroRing") {
          this.droneGyroRing = obj;
        }
      });
      const box = new THREE5.Box3().setFromObject(model);
      const size = box.getSize(new THREE5.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 1.12 / maxDim;
      model.scale.setScalar(scale);
      model.position.y = -box.min.y * scale;
      this.dronePivot.add(model);
    } catch (err) {
      console.warn("Drone GLB failed to load, using fallback", err);
    }
    await document.fonts.ready;
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera
    });
    this.elBtnStart.dataset.gate = "ready";
    this.elBtnStart.disabled = false;
    this.elBtnStart.textContent = "START LAB";
    this.timer.reset();
    requestAnimationFrame(this.loop);
  }
  setupDemoMolecule() {
    this.solver.reset(3, 1);
    this.moleculeView.setCentralColor(3893444);
    this.gateView.configureForLevel(LEVELS[0]);
    this.gateView.root.position.z = -9.5;
  }
  updateCameraForViewport(w, h) {
    const aspect = Math.max(0.4, w / Math.max(1, h));
    this.camera.aspect = aspect;
    const portraitBoost = aspect < 1 ? (1 - aspect) * 3.8 : 0;
    this.camera.position.set(0.35, 3.35 + portraitBoost * 0.22, 6.2 + portraitBoost);
    this.camera.lookAt(0, 1.95, -2);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
  bindEvents() {
    const onResize = () => this.updateCameraForViewport(window.innerWidth, window.innerHeight);
    window.addEventListener("resize", onResize);
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.paused = false;
    });
    this.elBtnStart.addEventListener("click", () => {
      this.sound.unlock();
      this.sound.play("click");
      this.startGame();
    });
    this.elBtnReplay.addEventListener("click", () => {
      this.sound.unlock();
      this.sound.play("click");
      this.startGame();
    });
    this.canvas.addEventListener("pointerdown", (e) => {
      this.sound.unlock();
      if (this.screen !== "playing" || this.shatterTimer > 0) return;
      this.dragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener("pointermove", (e) => {
      if (!this.dragging || this.screen !== "playing") return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.rotateMolecule(dy * 85e-4, dx * 85e-4, 0);
      this.beamPulse = 0.35;
    });
    const endDrag = () => {
      this.dragging = false;
    };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);
    window.addEventListener("keydown", (e) => {
      if (this.screen === "title" && (e.code === "Space" || e.code === "Enter") && !this.elBtnStart.disabled) {
        e.preventDefault();
        this.sound.unlock();
        this.startGame();
        return;
      }
      if (this.screen !== "playing") return;
      this.keys.add(e.code);
      if (e.code === "Digit1") this.addBond();
      else if (e.code === "Digit2") this.removeBond();
      else if (e.code === "Digit3") this.addLonePair();
      else if (e.code === "Digit4") this.removeLonePair();
      else if (e.code === "Space") {
        e.preventDefault();
        this.launchGate();
      } else if (e.code === "KeyR") {
        this.resetMoleculeRotation();
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
    document.getElementById("btn-bond-plus").addEventListener("click", () => {
      this.sound.unlock();
      this.addBond();
    });
    document.getElementById("btn-bond-minus").addEventListener("click", () => {
      this.sound.unlock();
      this.removeBond();
    });
    document.getElementById("btn-lone-plus").addEventListener("click", () => {
      this.sound.unlock();
      this.addLonePair();
    });
    document.getElementById("btn-lone-minus").addEventListener("click", () => {
      this.sound.unlock();
      this.removeLonePair();
    });
    this.elBtnLaunch.addEventListener("click", () => {
      this.sound.unlock();
      this.launchGate();
    });
    document.getElementById("btn-reset-rot").addEventListener("click", () => {
      this.sound.unlock();
      this.sound.play("click");
      this.resetMoleculeRotation();
    });
    this.elBtnMute.addEventListener("click", () => {
      this.sound.unlock();
      const muted = this.sound.toggleMute();
      this.elBtnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    });
  }
  startGame() {
    this.screen = "playing";
    this.stageIndex = 0;
    this.score = 0;
    this.flawlessCount = 0;
    this.elTitle.classList.add("hidden");
    this.elVictory.classList.add("hidden");
    this.elHud.classList.remove("hidden");
    this.loadStage(0, true);
  }
  loadStage(index, resetFlawless) {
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
    this.showToast(`Stage ${level.id}: ${level.name} (${level.formula}) \u2014 ${level.hint}`, "");
  }
  addBond() {
    if (this.screen !== "playing" || this.shatterTimer > 0 || this.gatePassedThisStage) return;
    if (this.solver.addDomain("bond")) {
      this.sound.play("attach");
      pulseHaptic(12);
      this.beamPulse = 0.9;
      this.updateDomainHud();
    } else {
      this.showToast("Max 4 electron domains around central atom!", "");
    }
  }
  removeBond() {
    if (this.screen !== "playing" || this.shatterTimer > 0 || this.gatePassedThisStage) return;
    if (this.solver.removeDomain("bond")) {
      this.sound.play("detach");
      pulseHaptic(10);
      this.beamPulse = 0.6;
      this.updateDomainHud();
    }
  }
  addLonePair() {
    if (this.screen !== "playing" || this.shatterTimer > 0 || this.gatePassedThisStage) return;
    if (this.solver.addDomain("lone")) {
      this.sound.play("lonepair");
      pulseHaptic(14);
      this.beamPulse = 1;
      this.updateDomainHud();
    } else {
      this.showToast("Max 4 total domains (up to 2 lone pairs)!", "");
    }
  }
  removeLonePair() {
    if (this.screen !== "playing" || this.shatterTimer > 0 || this.gatePassedThisStage) return;
    if (this.solver.removeDomain("lone")) {
      this.sound.play("detach");
      pulseHaptic(10);
      this.beamPulse = 0.6;
      this.updateDomainHud();
    }
  }
  resetMoleculeRotation() {
    this.moleculeView.root.quaternion.identity();
    this.angularVel.set(0, 0, 0);
  }
  launchGate() {
    if (this.screen !== "playing" || this.shatterTimer > 0 || this.gatePassedThisStage || this.gateLaunched) return;
    this.gateLaunched = true;
    this.sound.play("launch");
    pulseHaptic(16);
  }
  alignCurrentToGate() {
    const level = LEVELS[this.stageIndex];
    if (!level) return;
    this.solver.reset(level.targetBonds, level.targetLonePairs);
    this.moleculeView.root.quaternion.copy(this.gateView.getGateQuaternion());
    this.updateDomainHud();
  }
  rotateMolecule(pitch, yaw, roll) {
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
  pollGamepad(dt) {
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
    const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx) => pressed(idx) && !this.gamepadPrevButtons[idx];
    if (justPressed(0)) this.addBond();
    if (justPressed(1)) this.removeBond();
    if (justPressed(2)) this.addLonePair();
    if (justPressed(3)) this.removeLonePair();
    if (justPressed(5) || justPressed(9)) this.launchGate();
    this.gamepadPrevButtons = pad.buttons.map((b) => b.pressed);
  }
  stepSimulation(dt) {
    this.elapsedTime += dt;
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.elToast.classList.remove("visible");
      }
    }
    if (this.beamPulse > 0) {
      this.beamPulse = Math.max(0, this.beamPulse - dt * 2.4);
    }
    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - dt * 3.8);
    }
    const bob = Math.sin(this.elapsedTime * 2.1) * 0.14;
    const sway = Math.cos(this.elapsedTime * 1.4) * 0.12;
    this.dronePivot.position.set(2.35 + sway, 3.05 + bob, 0.75);
    this.dronePivot.rotation.y = Math.sin(this.elapsedTime * 0.8) * 0.18 - 0.55;
    if (this.droneGyroRing) {
      this.droneGyroRing.rotation.y += dt * (1.8 + this.beamPulse * 4.5);
    }
    const beamPos = this.beamLine.geometry.attributes.position;
    beamPos.setXYZ(0, this.dronePivot.position.x - 0.15, this.dronePivot.position.y + 0.12, this.dronePivot.position.z);
    beamPos.setXYZ(1, 0, MOLECULE_CENTER_Y, 0);
    beamPos.needsUpdate = true;
    this.beamMat.opacity = this.moleculeView.root.visible ? 0.22 + this.beamPulse * 0.68 : 0;
    this.solver.step(dt);
    this.moleculeView.updateShatter(dt);
    if (this.screen === "title" || this.screen === "gameover") {
      this.rotateMolecule(dt * 0.28, dt * 0.52, 0);
      return;
    }
    if (this.shatterTimer <= 0 && !this.gatePassedThisStage) {
      const rotSpeed = 2.05;
      let pitch = 0;
      let yaw = 0;
      let roll = 0;
      if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) pitch -= rotSpeed * dt;
      if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) pitch += rotSpeed * dt;
      if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) yaw -= rotSpeed * dt;
      if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) yaw += rotSpeed * dt;
      if (this.keys.has("KeyQ")) roll += rotSpeed * dt;
      if (this.keys.has("KeyE")) roll -= rotSpeed * dt;
      if (pitch !== 0 || yaw !== 0 || roll !== 0) {
        this.rotateMolecule(pitch, yaw, roll);
        this.beamPulse = Math.max(this.beamPulse, 0.35);
      }
      this.pollGamepad(dt);
    }
    const level = LEVELS[this.stageIndex];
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
    if (this.shatterTimer > 0) {
      this.shatterTimer -= dt;
      if (this.shatterTimer <= 0) {
        this.moleculeView.setVisible(true);
        this.gateView.root.position.z = GATE_START_Z;
        this.gateLaunched = false;
        this.updateStageHud();
      }
      return;
    }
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
    const speed = this.gateLaunched ? 18 : level.gateSpeed;
    const prevZ = this.gateView.root.position.z;
    this.gateView.root.position.z += speed * dt;
    if (prevZ < 0 && this.gateView.root.position.z >= 0) {
      if (this.lastAlignment.isAligned) {
        this.handleGatePass();
      } else {
        this.handleGateShatter();
      }
    }
  }
  handleGatePass() {
    this.gatePassedThisStage = true;
    this.passAdvanceTimer = 0.85;
    const basePts = 250;
    const flawlessBonus = this.flawlessEligible ? 500 : 0;
    this.score += basePts + flawlessBonus;
    if (this.flawlessEligible) {
      this.flawlessCount++;
      this.sound.play("flawless", 0.8);
      this.showToast(`\u2605 FLAWLESS FIT! +${basePts + flawlessBonus} pts`, "flawless");
    } else {
      this.sound.play("pass", 0.78);
      this.showToast(`GATE CLEARED! +${basePts} pts`, "success");
    }
    pulseHaptic(24);
    this.elScore.textContent = String(this.score);
  }
  handleGateShatter() {
    const level = LEVELS[this.stageIndex];
    this.flawlessEligible = false;
    this.shatterTimer = 1.05;
    this.cameraShake = 0.55;
    this.moleculeView.triggerShatter();
    this.sound.play("shatter", 0.85);
    pulseHaptic(40);
    if (!this.lastAlignment.geometryMatches) {
      this.showToast(
        `Shattered! Needs ${level.targetBonds} Bonds + ${level.targetLonePairs} Lone Pairs (${level.targetAngleDeg}\xB0)`,
        "error"
      );
    } else {
      this.showToast("Shattered! Rotate 3D bonds to match the glowing gate sockets.", "error");
    }
    this.updateStageHud();
  }
  finishLab() {
    this.screen = "gameover";
    this.elHud.classList.add("hidden");
    this.elVictory.classList.remove("hidden");
    this.elVicScore.textContent = String(this.score);
    this.elVicFlawless.textContent = `${this.flawlessCount} / ${LEVELS.length}`;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveBestScore(this.bestScore);
    }
    this.sound.play("flawless", 0.85);
  }
  updateStageHud() {
    const level = LEVELS[this.stageIndex];
    this.elStage.textContent = `STAGE ${level.id} / ${LEVELS.length}`;
    this.elFormula.textContent = level.formula;
    this.elTargetName.textContent = level.name;
    this.elTargetBonds.textContent = `${level.targetBonds} Bond${level.targetBonds === 1 ? "" : "s"}`;
    this.elTargetLones.textContent = `${level.targetLonePairs} Lone Pair${level.targetLonePairs === 1 ? "" : "s"}`;
    this.elTargetAngle.textContent = `${level.targetAngleDeg}\xB0`;
    this.elScore.textContent = String(this.score);
    if (this.flawlessEligible) {
      this.elFlawless.textContent = "\u2605 FLAWLESS";
      this.elFlawless.classList.remove("lost");
    } else {
      this.elFlawless.textContent = "RETRY";
      this.elFlawless.classList.add("lost");
    }
    this.updateDomainHud();
  }
  updateDomainHud() {
    const b = this.solver.bondCount;
    const l = this.solver.lonePairCount;
    const info = classifyGeometry(b, l);
    this.elBondCount.textContent = String(b);
    this.elLoneCount.textContent = String(l);
    this.elCurrentShape.textContent = info.label;
  }
  updateLiveReadouts(arcSlots) {
    if (this.screen === "playing") {
      const avgAng = this.solver.getAverageBondAngleDeg();
      this.elCurrentAngle.textContent = avgAng > 0 ? `${avgAng.toFixed(1)}\xB0` : "\u2014";
      const pct = Math.round(this.lastAlignment.alignment01 * 100);
      this.elAlignFill.style.width = `${pct}%`;
      if (this.lastAlignment.isAligned) {
        this.elAlignFill.classList.add("matched");
        this.elAlignText.classList.add("matched");
        this.elAlignText.textContent = "MATCHED!";
        this.elBtnLaunch.classList.add("ready-glow");
      } else {
        this.elAlignFill.classList.remove("matched");
        this.elAlignText.classList.remove("matched");
        this.elAlignText.textContent = this.lastAlignment.geometryMatches ? `ALIGN ${pct}%` : "SHAPE \u2260";
        this.elBtnLaunch.classList.remove("ready-glow");
      }
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < this.angleBadgeEls.length; i++) {
      const el = this.angleBadgeEls[i];
      const slot = arcSlots[i];
      if (this.screen === "playing" && slot && slot.active) {
        this.tmpProj.copy(slot.midpointWorld).project(this.camera);
        if (this.tmpProj.z < 1) {
          const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
          const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
          el.style.display = "block";
          el.style.left = `${sx.toFixed(1)}px`;
          el.style.top = `${sy.toFixed(1)}px`;
          el.textContent = `${slot.angleDeg.toFixed(1)}\xB0`;
          continue;
        }
      }
      el.style.display = "none";
    }
  }
  showToast(msg, variant) {
    this.elToast.textContent = msg;
    this.elToast.className = "visible" + (variant ? ` ${variant}` : "");
    this.toastTimer = 2.6;
  }
  getSnapshot() {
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
        z: Number(this.dronePivot.position.z.toFixed(2))
      }
    };
  }
  registerWindowGame() {
    const self = this;
    window.game = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds) {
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
      }
    };
  }
  loop = (time) => {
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
    const baseCamX = 0.35;
    const aspect = Math.max(0.4, window.innerWidth / Math.max(1, window.innerHeight));
    const portraitBoost = aspect < 1 ? (1 - aspect) * 3.8 : 0;
    const baseCamY = 3.35 + portraitBoost * 0.22;
    const shakeAmt = this.cameraShake * 0.18;
    this.camera.position.x = baseCamX + Math.sin(this.elapsedTime * 55) * shakeAmt;
    this.camera.position.y = baseCamY + Math.cos(this.elapsedTime * 48) * shakeAmt;
    this.camera.lookAt(0, 1.95, -2);
    const arcs = this.moleculeView.syncDomains(this.solver.domains, this.elapsedTime);
    this.updateLiveReadouts(arcs);
    this.renderer.render(this.scene, this.camera);
  };
};
new VseprGame();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvdnNlcHIudHMiLCAiLi4vc3JjL21vbGVjdWxlVmlldy50cyIsICIuLi9zcmMvZ2F0ZVZpZXcudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zaGFkZXJXYXJtdXAudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBSb29tRW52aXJvbm1lbnQgfSBmcm9tICd0aHJlZS9hZGRvbnMvZW52aXJvbm1lbnRzL1Jvb21FbnZpcm9ubWVudC5qcyc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBWc2VwclNvbHZlciwgY2xhc3NpZnlHZW9tZXRyeSwgZXZhbHVhdGVHYXRlQWxpZ25tZW50IH0gZnJvbSAnLi92c2Vwcic7XG5pbXBvcnQgeyBNb2xlY3VsZVZpZXcsIE1PTEVDVUxFX0NFTlRFUl9ZIH0gZnJvbSAnLi9tb2xlY3VsZVZpZXcnO1xuaW1wb3J0IHsgTG9ja0dhdGVWaWV3LCBHQVRFX1NUQVJUX1osIEdBVEVfUEFTU19aIH0gZnJvbSAnLi9nYXRlVmlldyc7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IHdhcm11cFNoYWRlcnMgfSBmcm9tICcuL3NoYWRlcldhcm11cCc7XG5pbXBvcnQgeyBpc0NvYXJzZVBvaW50ZXIsIGxvYWRCZXN0U2NvcmUsIHB1bHNlSGFwdGljLCBzYXZlQmVzdFNjb3JlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmNsYXNzIFZzZXByR2FtZSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSByZW5kZXJlcjogVEhSRUUuV2ViR0xSZW5kZXJlcjtcbiAgcHJpdmF0ZSBzY2VuZTogVEhSRUUuU2NlbmU7XG4gIHByaXZhdGUgY2FtZXJhOiBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYTtcbiAgcHJpdmF0ZSB0aW1lciA9IG5ldyBUSFJFRS5UaW1lcigpO1xuICBwcml2YXRlIHNvdW5kID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuXG4gIHByaXZhdGUgc29sdmVyID0gbmV3IFZzZXByU29sdmVyKCk7XG4gIHByaXZhdGUgbW9sZWN1bGVWaWV3OiBNb2xlY3VsZVZpZXc7XG4gIHByaXZhdGUgZ2F0ZVZpZXc6IExvY2tHYXRlVmlldztcblxuICBwcml2YXRlIGRyb25lUGl2b3QgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBkcm9uZUd5cm9SaW5nOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJlYW1MaW5lOiBUSFJFRS5MaW5lO1xuICBwcml2YXRlIGJlYW1NYXQ6IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsO1xuICBwcml2YXRlIGJlYW1QdWxzZSA9IDA7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhZ2VJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RTY29yZSA9IDA7XG4gIHByaXZhdGUgZmxhd2xlc3NDb3VudCA9IDA7XG4gIHByaXZhdGUgZmxhd2xlc3NFbGlnaWJsZSA9IHRydWU7XG4gIHByaXZhdGUgZ2F0ZUxhdW5jaGVkID0gZmFsc2U7XG4gIHByaXZhdGUgZ2F0ZVBhc3NlZFRoaXNTdGFnZSA9IGZhbHNlO1xuICBwcml2YXRlIHBhc3NBZHZhbmNlVGltZXIgPSAwO1xuICBwcml2YXRlIHNoYXR0ZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgY2FtZXJhU2hha2UgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcbiAgcHJpdmF0ZSBzaW1BY2N1bSA9IDA7XG5cbiAgLy8gSW5wdXQgc3RhdGVcbiAgcHJpdmF0ZSBrZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgZHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UG9pbnRlclggPSAwO1xuICBwcml2YXRlIGxhc3RQb2ludGVyWSA9IDA7XG4gIHByaXZhdGUgYW5ndWxhclZlbCA9IG5ldyBUSFJFRS5WZWN0b3IzKCk7XG4gIHByaXZhdGUgZ2FtZXBhZFByZXZCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBDYWNoZWQgRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgZWxIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkJykhO1xuICBwcml2YXRlIGVsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBlbFZpY3RvcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykhO1xuICBwcml2YXRlIGVsQnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQW5nbGVMYWJlbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5nbGUtbGFiZWxzJykhO1xuICBwcml2YXRlIGVsVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuICBwcml2YXRlIGVsU3RhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWdlJykhO1xuICBwcml2YXRlIGVsRm9ybXVsYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZm9ybXVsYScpITtcbiAgcHJpdmF0ZSBlbEZsYXdsZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mbGF3bGVzcycpITtcbiAgcHJpdmF0ZSBlbFRhcmdldE5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRhcmdldC1uYW1lJykhO1xuICBwcml2YXRlIGVsVGFyZ2V0Qm9uZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRhcmdldC1ib25kcycpITtcbiAgcHJpdmF0ZSBlbFRhcmdldExvbmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10YXJnZXQtbG9uZXMnKSE7XG4gIHByaXZhdGUgZWxUYXJnZXRBbmdsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGFyZ2V0LWFuZ2xlJykhO1xuICBwcml2YXRlIGVsU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGVsQ3VycmVudFNoYXBlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jdXJyZW50LXNoYXBlJykhO1xuICBwcml2YXRlIGVsQ3VycmVudEFuZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jdXJyZW50LWFuZ2xlJykhO1xuICBwcml2YXRlIGVsQWxpZ25GaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hbGlnbi1maWxsJykhO1xuICBwcml2YXRlIGVsQWxpZ25UZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hbGlnbi10ZXh0JykhO1xuICBwcml2YXRlIGVsQm9uZENvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib25kLWNvdW50JykhO1xuICBwcml2YXRlIGVsTG9uZUNvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sb25lLWNvdW50JykhO1xuICBwcml2YXRlIGVsQnRuTGF1bmNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbnRyb2xUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC10aXAnKSE7XG4gIHByaXZhdGUgZWxWaWNTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWMtc2NvcmUnKSE7XG4gIHByaXZhdGUgZWxWaWNGbGF3bGVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWMtZmxhd2xlc3MnKSE7XG5cbiAgcHJpdmF0ZSBhbmdsZUJhZGdlRWxzOiBIVE1MRGl2RWxlbWVudFtdID0gW107XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG4gIHByaXZhdGUgbGFzdEFsaWdubWVudCA9IHtcbiAgICBtYXhFcnJvckRlZzogMTgwLFxuICAgIGF2Z0Vycm9yRGVnOiAxODAsXG4gICAgYWxpZ25tZW50MDE6IDAsXG4gICAgZ2VvbWV0cnlNYXRjaGVzOiBmYWxzZSxcbiAgICBpc0FsaWduZWQ6IGZhbHNlLFxuICB9O1xuXG4gIHByaXZhdGUgdG1wUHJvaiA9IG5ldyBUSFJFRS5WZWN0b3IzKCk7XG4gIHByaXZhdGUgdG1wUXVhdFggPSBuZXcgVEhSRUUuUXVhdGVybmlvbigpO1xuICBwcml2YXRlIHRtcFF1YXRZID0gbmV3IFRIUkVFLlF1YXRlcm5pb24oKTtcbiAgcHJpdmF0ZSB0bXBRdWF0WiA9IG5ldyBUSFJFRS5RdWF0ZXJuaW9uKCk7XG4gIHByaXZhdGUgcmVhZG9ubHkgYXhpc1ggPSBuZXcgVEhSRUUuVmVjdG9yMygxLCAwLCAwKTtcbiAgcHJpdmF0ZSByZWFkb25seSBheGlzWSA9IG5ldyBUSFJFRS5WZWN0b3IzKDAsIDEsIDApO1xuICBwcml2YXRlIHJlYWRvbmx5IGF4aXNaID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMCwgMSk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcblxuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgVEhSRUUuV2ViR0xSZW5kZXJlcih7XG4gICAgICBjYW52YXM6IHRoaXMuY2FudmFzLFxuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRQaXhlbFJhdGlvKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpKTtcbiAgICB0aGlzLnJlbmRlcmVyLm91dHB1dENvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nID0gVEhSRUUuQUNFU0ZpbG1pY1RvbmVNYXBwaW5nO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmdFeHBvc3VyZSA9IDAuOTY7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAuZW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAudHlwZSA9IFRIUkVFLlBDRlNoYWRvd01hcDtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmJhY2tncm91bmQgPSBuZXcgVEhSRUUuQ29sb3IoMHhkYmU1ZjEpO1xuICAgIHRoaXMuc2NlbmUuZm9nID0gbmV3IFRIUkVFLkZvZygweGRiZTVmMSwgMTUsIDM0KTtcblxuICAgIC8vIFNvZnQgc3R1ZGlvIFBNUkVNIGVudmlyb25tZW50IGZvciBnbG9zc3kgY2xheS1hbmQtZ2xhc3MgcmVmbGVjdGlvbnNcbiAgICBjb25zdCBwbXJlbSA9IG5ldyBUSFJFRS5QTVJFTUdlbmVyYXRvcih0aGlzLnJlbmRlcmVyKTtcbiAgICB0aGlzLnNjZW5lLmVudmlyb25tZW50ID0gcG1yZW0uZnJvbVNjZW5lKG5ldyBSb29tRW52aXJvbm1lbnQoKSwgMC4wNCkudGV4dHVyZTtcbiAgICBwbXJlbS5kaXNwb3NlKCk7XG5cbiAgICB0aGlzLmNhbWVyYSA9IG5ldyBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYSg0NCwgd2luZG93LmlubmVyV2lkdGggLyB3aW5kb3cuaW5uZXJIZWlnaHQsIDAuMSwgODApO1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhRm9yVmlld3BvcnQod2luZG93LmlubmVyV2lkdGgsIHdpbmRvdy5pbm5lckhlaWdodCk7XG5cbiAgICB0aGlzLnNldHVwU3R1ZGlvRW52aXJvbm1lbnQoKTtcbiAgICB0aGlzLm1vbGVjdWxlVmlldyA9IG5ldyBNb2xlY3VsZVZpZXcodGhpcy5zY2VuZSk7XG4gICAgdGhpcy5nYXRlVmlldyA9IG5ldyBMb2NrR2F0ZVZpZXcodGhpcy5zY2VuZSk7XG5cbiAgICAvLyBEcm9uZSBtYWduZXRpYyBiZWFtXG4gICAgdGhpcy5iZWFtTWF0ID0gbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDEyYWViOCxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC41MixcbiAgICB9KTtcbiAgICBjb25zdCBiZWFtR2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCkuc2V0RnJvbVBvaW50cyhbXG4gICAgICBuZXcgVEhSRUUuVmVjdG9yMygyLjIsIDMuMiwgMS4wKSxcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKDAsIE1PTEVDVUxFX0NFTlRFUl9ZLCAwKSxcbiAgICBdKTtcbiAgICB0aGlzLmJlYW1MaW5lID0gbmV3IFRIUkVFLkxpbmUoYmVhbUdlbywgdGhpcy5iZWFtTWF0KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmJlYW1MaW5lKTtcblxuICAgIHRoaXMuZHJvbmVQaXZvdC5wb3NpdGlvbi5zZXQoMi4zNSwgMy4xNSwgMC44NSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5kcm9uZVBpdm90KTtcblxuICAgIC8vIENyZWF0ZSAzIHJldXNhYmxlIGFuZ2xlIGJhZGdlIERPTSBub2Rlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAnYW5nbGUtYmFkZ2UnO1xuICAgICAgZGl2LnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB0aGlzLmVsQW5nbGVMYWJlbHMuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICAgIHRoaXMuYW5nbGVCYWRnZUVscy5wdXNoKGRpdik7XG4gICAgfVxuXG4gICAgaWYgKGlzQ29hcnNlUG9pbnRlcigpKSB7XG4gICAgICB0aGlzLmVsQ29udHJvbFRpcC50ZXh0Q29udGVudCA9ICdEcmFnIHRvIHJvdGF0ZSAzRCBtb2xlY3VsZSBcdTAwQjcgVGFwIGJ1dHRvbnMgdG8gYWRkIEJvbmRzICYgTG9uZSBQYWlycyc7XG4gICAgfVxuXG4gICAgdGhpcy5zZXR1cERlbW9Nb2xlY3VsZSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dHYW1lKCk7XG4gICAgdm9pZCB0aGlzLmluaXRBc3luYygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFN0dWRpb0Vudmlyb25tZW50KCk6IHZvaWQge1xuICAgIC8vIFNvZnQgc3R1ZGlvIGxpZ2h0aW5nIHJpZyB3aXRoIGNyaXNwIHNvZnQgZmxvb3Igc2hhZG93c1xuICAgIGNvbnN0IGhlbWkgPSBuZXcgVEhSRUUuSGVtaXNwaGVyZUxpZ2h0KDB4ZjZmYWZmLCAweGIyYzRkYSwgMS4xNSk7XG4gICAgdGhpcy5zY2VuZS5hZGQoaGVtaSk7XG5cbiAgICBjb25zdCBrZXlMaWdodCA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KDB4ZmZmOWYwLCAyLjY1KTtcbiAgICBrZXlMaWdodC5wb3NpdGlvbi5zZXQoNi41LCAxMS41LCA3LjUpO1xuICAgIGtleUxpZ2h0LmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIGtleUxpZ2h0LnNoYWRvdy5tYXBTaXplLnNldCgyMDQ4LCAyMDQ4KTtcbiAgICBrZXlMaWdodC5zaGFkb3cuY2FtZXJhLm5lYXIgPSAxO1xuICAgIGtleUxpZ2h0LnNoYWRvdy5jYW1lcmEuZmFyID0gMzU7XG4gICAga2V5TGlnaHQuc2hhZG93LmNhbWVyYS5sZWZ0ID0gLTEwO1xuICAgIGtleUxpZ2h0LnNoYWRvdy5jYW1lcmEucmlnaHQgPSAxMDtcbiAgICBrZXlMaWdodC5zaGFkb3cuY2FtZXJhLnRvcCA9IDEwO1xuICAgIGtleUxpZ2h0LnNoYWRvdy5jYW1lcmEuYm90dG9tID0gLTEwO1xuICAgIGtleUxpZ2h0LnNoYWRvdy5iaWFzID0gLTAuMDAwNTtcbiAgICB0aGlzLnNjZW5lLmFkZChrZXlMaWdodCk7XG5cbiAgICBjb25zdCByaW1MaWdodCA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KDB4YWFkOGZmLCAxLjA1KTtcbiAgICByaW1MaWdodC5wb3NpdGlvbi5zZXQoLTcsIDUsIC04KTtcbiAgICB0aGlzLnNjZW5lLmFkZChyaW1MaWdodCk7XG5cbiAgICAvLyBDZXJhbWljLWdsYXNzIHN0dWRpbyBmbG9vciB3aXRoIHRpbGVhYmxlIHRleHR1cmVcbiAgICBjb25zdCB0ZXhMb2FkZXIgPSBuZXcgVEhSRUUuVGV4dHVyZUxvYWRlcigpO1xuICAgIGNvbnN0IGZsb29yVGV4ID0gdGV4TG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy9sYWJfZmxvb3IuanBnJyk7XG4gICAgZmxvb3JUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIGZsb29yVGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgZmxvb3JUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICBmbG9vclRleC5yZXBlYXQuc2V0KDE0LCAxNCk7XG5cbiAgICBjb25zdCBmbG9vck1hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICBtYXA6IGZsb29yVGV4LFxuICAgICAgY29sb3I6IDB4ZWFmMGY3LFxuICAgICAgcm91Z2huZXNzOiAwLjM2LFxuICAgICAgbWV0YWxuZXNzOiAwLjAyLFxuICAgICAgY2xlYXJjb2F0OiAwLjQsXG4gICAgICBjbGVhcmNvYXRSb3VnaG5lc3M6IDAuMjUsXG4gICAgfSk7XG4gICAgY29uc3QgZmxvb3IgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSg1NiwgNTYpLCBmbG9vck1hdCk7XG4gICAgZmxvb3Iucm90YXRpb24ueCA9IC1NYXRoLlBJICogMC41O1xuICAgIGZsb29yLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKGZsb29yKTtcblxuICAgIC8vIFNsZWVrIGxhYiB0cmFjayByYWlscyBhbG9uZyBaIGF4aXNcbiAgICBjb25zdCByYWlsTWF0ID0gbmV3IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweGQwZGNlOCxcbiAgICAgIHJvdWdobmVzczogMC4yNSxcbiAgICAgIG1ldGFsbmVzczogMC4yNSxcbiAgICAgIGNsZWFyY29hdDogMC42LFxuICAgIH0pO1xuICAgIGNvbnN0IHJhaWxHZW8gPSBuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC4xNCwgMC4wNSwgMjIpO1xuICAgIGZvciAoY29uc3Qgc3ggb2YgWy0yLjU4LCAyLjU4XSkge1xuICAgICAgY29uc3QgcmFpbCA9IG5ldyBUSFJFRS5NZXNoKHJhaWxHZW8sIHJhaWxNYXQpO1xuICAgICAgcmFpbC5wb3NpdGlvbi5zZXQoc3gsIDAuMDI1LCAtNS41KTtcbiAgICAgIHJhaWwucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICB0aGlzLnNjZW5lLmFkZChyYWlsKTtcbiAgICB9XG5cbiAgICAvLyBHbG93aW5nIHRocmVzaG9sZCBhbGlnbm1lbnQgc3RyaXAgYXQgWiA9IDBcbiAgICBjb25zdCB0aHJlc2hNYXQgPSBuZXcgVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4MTE5ZGE0LFxuICAgICAgZW1pc3NpdmU6IDB4MGQ4ODkwLFxuICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuNSxcbiAgICAgIHJvdWdobmVzczogMC4yLFxuICAgIH0pO1xuICAgIGNvbnN0IHRocmVzaCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSg1LjMsIDAuMDI1LCAwLjA5KSwgdGhyZXNoTWF0KTtcbiAgICB0aHJlc2gucG9zaXRpb24uc2V0KDAsIDAuMDE1LCAwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aHJlc2gpO1xuXG4gICAgLy8gU3VidGxlIGdsb3dpbmcgcGVkZXN0YWwgcmluZyBiZW5lYXRoIHRoZSBmbG9hdGluZyBtb2xlY3VsZVxuICAgIGNvbnN0IHBlZFJpbmcgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgIG5ldyBUSFJFRS5Ub3J1c0dlb21ldHJ5KDEuMTUsIDAuMDMyLCAxMiwgNDgpLFxuICAgICAgdGhyZXNoTWF0XG4gICAgKTtcbiAgICBwZWRSaW5nLnJvdGF0aW9uLnggPSBNYXRoLlBJICogMC41O1xuICAgIHBlZFJpbmcucG9zaXRpb24uc2V0KDAsIDAuMDMsIDApO1xuICAgIHRoaXMuc2NlbmUuYWRkKHBlZFJpbmcpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBpbml0QXN5bmMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBhd2FpdCBsb2FkQmVzdFNjb3JlKCk7XG5cbiAgICAvLyBMb2FkIEJsZW5kZXItZ2VuZXJhdGVkIGhvdmVyaW5nIGdlb21ldHJpYyBkcm9uZSBHTEJcbiAgICB0cnkge1xuICAgICAgY29uc3QgbG9hZGVyID0gbmV3IEdMVEZMb2FkZXIoKTtcbiAgICAgIGNvbnN0IGdsdGYgPSBhd2FpdCBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2Ryb25lLmdsYicpO1xuICAgICAgY29uc3QgbW9kZWwgPSBnbHRmLnNjZW5lO1xuICAgICAgbW9kZWwudHJhdmVyc2UoKG9iaikgPT4ge1xuICAgICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTWVzaCkge1xuICAgICAgICAgIG9iai5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgICBvYmoucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG9iai5uYW1lID09PSAnR3lyb1JpbmcnKSB7XG4gICAgICAgICAgdGhpcy5kcm9uZUd5cm9SaW5nID0gb2JqO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGJveCA9IG5ldyBUSFJFRS5Cb3gzKCkuc2V0RnJvbU9iamVjdChtb2RlbCk7XG4gICAgICBjb25zdCBzaXplID0gYm94LmdldFNpemUobmV3IFRIUkVFLlZlY3RvcjMoKSk7XG4gICAgICBjb25zdCBtYXhEaW0gPSBNYXRoLm1heChzaXplLngsIHNpemUueSwgc2l6ZS56KSB8fCAxO1xuICAgICAgY29uc3Qgc2NhbGUgPSAxLjEyIC8gbWF4RGltO1xuICAgICAgbW9kZWwuc2NhbGUuc2V0U2NhbGFyKHNjYWxlKTtcbiAgICAgIG1vZGVsLnBvc2l0aW9uLnkgPSAtYm94Lm1pbi55ICogc2NhbGU7XG4gICAgICB0aGlzLmRyb25lUGl2b3QuYWRkKG1vZGVsKTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIGNvbnNvbGUud2FybignRHJvbmUgR0xCIGZhaWxlZCB0byBsb2FkLCB1c2luZyBmYWxsYmFjaycsIGVycik7XG4gICAgfVxuXG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgYXdhaXQgd2FybXVwU2hhZGVycyh7XG4gICAgICByZW5kZXJlcjogdGhpcy5yZW5kZXJlcixcbiAgICAgIHNjZW5lOiB0aGlzLnNjZW5lLFxuICAgICAgY2FtZXJhOiB0aGlzLmNhbWVyYSxcbiAgICB9KTtcblxuICAgIC8vIEVuYWJsZSBTdGFydCBidXR0b24gb25jZSBzaGFkZXIgd2FybS11cCBjb21wbGV0ZXNcbiAgICB0aGlzLmVsQnRuU3RhcnQuZGF0YXNldC5nYXRlID0gJ3JlYWR5JztcbiAgICB0aGlzLmVsQnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVsQnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU1RBUlQgTEFCJztcblxuICAgIHRoaXMudGltZXIucmVzZXQoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBEZW1vTW9sZWN1bGUoKTogdm9pZCB7XG4gICAgLy8gU2hvdyBhIGxpdmVseSB0ZXRyYWhlZHJhbCBtb2xlY3VsZSBvbiB0aGUgdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5zb2x2ZXIucmVzZXQoMywgMSk7XG4gICAgdGhpcy5tb2xlY3VsZVZpZXcuc2V0Q2VudHJhbENvbG9yKDB4M2I2OGM0KTtcbiAgICB0aGlzLmdhdGVWaWV3LmNvbmZpZ3VyZUZvckxldmVsKExFVkVMU1swXSk7XG4gICAgdGhpcy5nYXRlVmlldy5yb290LnBvc2l0aW9uLnogPSAtOS41O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFGb3JWaWV3cG9ydCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGFzcGVjdCA9IE1hdGgubWF4KDAuNCwgdyAvIE1hdGgubWF4KDEsIGgpKTtcbiAgICB0aGlzLmNhbWVyYS5hc3BlY3QgPSBhc3BlY3Q7XG4gICAgLy8gUHVsbCBjYW1lcmEgYmFjayBnZW50bHkgb24gbmFycm93IHBvcnRyYWl0IHNjcmVlbnMgc28gbW9sZWN1bGUgKyBnYXRlIHN0YXkgZnJhbWVkXG4gICAgY29uc3QgcG9ydHJhaXRCb29zdCA9IGFzcGVjdCA8IDEgPyAoMSAtIGFzcGVjdCkgKiAzLjggOiAwO1xuICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldCgwLjM1LCAzLjM1ICsgcG9ydHJhaXRCb29zdCAqIDAuMjIsIDYuMiArIHBvcnRyYWl0Qm9vc3QpO1xuICAgIHRoaXMuY2FtZXJhLmxvb2tBdCgwLCAxLjk1LCAtMi4wKTtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTaXplKHcsIGgsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHRoaXMudXBkYXRlQ2FtZXJhRm9yVmlld3BvcnQod2luZG93LmlubmVyV2lkdGgsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIH0pO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIFN0YXJ0ICYgUmVwbGF5IGJ1dHRvbnNcbiAgICB0aGlzLmVsQnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsQnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICAvLyBQb2ludGVyIGRyYWcgdG8gcm90YXRlIDNEIG1vbGVjdWxlXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2hhdHRlclRpbWVyID4gMCkgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmxhc3RQb2ludGVyWCA9IGUuY2xpZW50WDtcbiAgICAgIHRoaXMubGFzdFBvaW50ZXJZID0gZS5jbGllbnRZO1xuICAgICAgdGhpcy5jYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgIH0pO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZyB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMubGFzdFBvaW50ZXJYO1xuICAgICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmxhc3RQb2ludGVyWTtcbiAgICAgIHRoaXMubGFzdFBvaW50ZXJYID0gZS5jbGllbnRYO1xuICAgICAgdGhpcy5sYXN0UG9pbnRlclkgPSBlLmNsaWVudFk7XG4gICAgICB0aGlzLnJvdGF0ZU1vbGVjdWxlKGR5ICogMC4wMDg1LCBkeCAqIDAuMDA4NSwgMCk7XG4gICAgICB0aGlzLmJlYW1QdWxzZSA9IDAuMzU7XG4gICAgfSk7XG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9O1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSAmJiAhdGhpcy5lbEJ0blN0YXJ0LmRpc2FibGVkKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMua2V5cy5hZGQoZS5jb2RlKTtcblxuICAgICAgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MScpIHRoaXMuYWRkQm9uZCgpO1xuICAgICAgZWxzZSBpZiAoZS5jb2RlID09PSAnRGlnaXQyJykgdGhpcy5yZW1vdmVCb25kKCk7XG4gICAgICBlbHNlIGlmIChlLmNvZGUgPT09ICdEaWdpdDMnKSB0aGlzLmFkZExvbmVQYWlyKCk7XG4gICAgICBlbHNlIGlmIChlLmNvZGUgPT09ICdEaWdpdDQnKSB0aGlzLnJlbW92ZUxvbmVQYWlyKCk7XG4gICAgICBlbHNlIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmxhdW5jaEdhdGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UicpIHtcbiAgICAgICAgdGhpcy5yZXNldE1vbGVjdWxlUm90YXRpb24oKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCAoZSkgPT4ge1xuICAgICAgdGhpcy5rZXlzLmRlbGV0ZShlLmNvZGUpO1xuICAgIH0pO1xuXG4gICAgLy8gSFVEIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJvbmQtcGx1cycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICB0aGlzLmFkZEJvbmQoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJvbmQtbWludXMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5yZW1vdmVCb25kKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sb25lLXBsdXMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5hZGRMb25lUGFpcigpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9uZS1taW51cycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICB0aGlzLnJlbW92ZUxvbmVQYWlyKCk7XG4gICAgfSk7XG4gICAgdGhpcy5lbEJ0bkxhdW5jaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICB0aGlzLmxhdW5jaEdhdGUoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0LXJvdCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnJlc2V0TW9sZWN1bGVSb3RhdGlvbigpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmVsQnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmZsYXdsZXNzQ291bnQgPSAwO1xuICAgIHRoaXMuZWxUaXRsZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsVmljdG9yeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMubG9hZFN0YWdlKDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkU3RhZ2UoaW5kZXg6IG51bWJlciwgcmVzZXRGbGF3bGVzczogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW2luZGV4XTtcbiAgICBpZiAocmVzZXRGbGF3bGVzcykge1xuICAgICAgdGhpcy5mbGF3bGVzc0VsaWdpYmxlID0gdHJ1ZTtcbiAgICB9XG4gICAgdGhpcy5nYXRlTGF1bmNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLmdhdGVQYXNzZWRUaGlzU3RhZ2UgPSBmYWxzZTtcbiAgICB0aGlzLnBhc3NBZHZhbmNlVGltZXIgPSAwO1xuICAgIHRoaXMuc2hhdHRlclRpbWVyID0gMDtcbiAgICB0aGlzLmFuZ3VsYXJWZWwuc2V0KDAsIDAsIDApO1xuXG4gICAgdGhpcy5tb2xlY3VsZVZpZXcuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLm1vbGVjdWxlVmlldy5zZXRDZW50cmFsQ29sb3IobGV2ZWwuY2VudHJhbENvbG9yKTtcbiAgICB0aGlzLm1vbGVjdWxlVmlldy5yb290LnF1YXRlcm5pb24uaWRlbnRpdHkoKTtcbiAgICB0aGlzLnNvbHZlci5yZXNldChsZXZlbC5zdGFydEJvbmRzLCBsZXZlbC5zdGFydExvbmVQYWlycyk7XG4gICAgdGhpcy5nYXRlVmlldy5jb25maWd1cmVGb3JMZXZlbChsZXZlbCk7XG5cbiAgICB0aGlzLnVwZGF0ZVN0YWdlSHVkKCk7XG4gICAgdGhpcy5zaG93VG9hc3QoYFN0YWdlICR7bGV2ZWwuaWR9OiAke2xldmVsLm5hbWV9ICgke2xldmVsLmZvcm11bGF9KSBcdTIwMTQgJHtsZXZlbC5oaW50fWAsICcnKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkQm9uZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnNoYXR0ZXJUaW1lciA+IDAgfHwgdGhpcy5nYXRlUGFzc2VkVGhpc1N0YWdlKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc29sdmVyLmFkZERvbWFpbignYm9uZCcpKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2F0dGFjaCcpO1xuICAgICAgcHVsc2VIYXB0aWMoMTIpO1xuICAgICAgdGhpcy5iZWFtUHVsc2UgPSAwLjk7XG4gICAgICB0aGlzLnVwZGF0ZURvbWFpbkh1ZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnTWF4IDQgZWxlY3Ryb24gZG9tYWlucyBhcm91bmQgY2VudHJhbCBhdG9tIScsICcnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZUJvbmQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaGF0dGVyVGltZXIgPiAwIHx8IHRoaXMuZ2F0ZVBhc3NlZFRoaXNTdGFnZSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNvbHZlci5yZW1vdmVEb21haW4oJ2JvbmQnKSkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdkZXRhY2gnKTtcbiAgICAgIHB1bHNlSGFwdGljKDEwKTtcbiAgICAgIHRoaXMuYmVhbVB1bHNlID0gMC42O1xuICAgICAgdGhpcy51cGRhdGVEb21haW5IdWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZExvbmVQYWlyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2hhdHRlclRpbWVyID4gMCB8fCB0aGlzLmdhdGVQYXNzZWRUaGlzU3RhZ2UpIHJldHVybjtcbiAgICBpZiAodGhpcy5zb2x2ZXIuYWRkRG9tYWluKCdsb25lJykpIHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnbG9uZXBhaXInKTtcbiAgICAgIHB1bHNlSGFwdGljKDE0KTtcbiAgICAgIHRoaXMuYmVhbVB1bHNlID0gMS4wO1xuICAgICAgdGhpcy51cGRhdGVEb21haW5IdWQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ01heCA0IHRvdGFsIGRvbWFpbnMgKHVwIHRvIDIgbG9uZSBwYWlycykhJywgJycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlTG9uZVBhaXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaGF0dGVyVGltZXIgPiAwIHx8IHRoaXMuZ2F0ZVBhc3NlZFRoaXNTdGFnZSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNvbHZlci5yZW1vdmVEb21haW4oJ2xvbmUnKSkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdkZXRhY2gnKTtcbiAgICAgIHB1bHNlSGFwdGljKDEwKTtcbiAgICAgIHRoaXMuYmVhbVB1bHNlID0gMC42O1xuICAgICAgdGhpcy51cGRhdGVEb21haW5IdWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc2V0TW9sZWN1bGVSb3RhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLm1vbGVjdWxlVmlldy5yb290LnF1YXRlcm5pb24uaWRlbnRpdHkoKTtcbiAgICB0aGlzLmFuZ3VsYXJWZWwuc2V0KDAsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaEdhdGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaGF0dGVyVGltZXIgPiAwIHx8IHRoaXMuZ2F0ZVBhc3NlZFRoaXNTdGFnZSB8fCB0aGlzLmdhdGVMYXVuY2hlZCkgcmV0dXJuO1xuICAgIHRoaXMuZ2F0ZUxhdW5jaGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNvdW5kLnBsYXkoJ2xhdW5jaCcpO1xuICAgIHB1bHNlSGFwdGljKDE2KTtcbiAgfVxuXG4gIHB1YmxpYyBhbGlnbkN1cnJlbnRUb0dhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbdGhpcy5zdGFnZUluZGV4XTtcbiAgICBpZiAoIWxldmVsKSByZXR1cm47XG4gICAgdGhpcy5zb2x2ZXIucmVzZXQobGV2ZWwudGFyZ2V0Qm9uZHMsIGxldmVsLnRhcmdldExvbmVQYWlycyk7XG4gICAgdGhpcy5tb2xlY3VsZVZpZXcucm9vdC5xdWF0ZXJuaW9uLmNvcHkodGhpcy5nYXRlVmlldy5nZXRHYXRlUXVhdGVybmlvbigpKTtcbiAgICB0aGlzLnVwZGF0ZURvbWFpbkh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3RhdGVNb2xlY3VsZShwaXRjaDogbnVtYmVyLCB5YXc6IG51bWJlciwgcm9sbDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKE1hdGguYWJzKHBpdGNoKSA+IDFlLTYpIHtcbiAgICAgIHRoaXMudG1wUXVhdFguc2V0RnJvbUF4aXNBbmdsZSh0aGlzLmF4aXNYLCBwaXRjaCk7XG4gICAgICB0aGlzLm1vbGVjdWxlVmlldy5yb290LnF1YXRlcm5pb24ucHJlbXVsdGlwbHkodGhpcy50bXBRdWF0WCk7XG4gICAgfVxuICAgIGlmIChNYXRoLmFicyh5YXcpID4gMWUtNikge1xuICAgICAgdGhpcy50bXBRdWF0WS5zZXRGcm9tQXhpc0FuZ2xlKHRoaXMuYXhpc1ksIHlhdyk7XG4gICAgICB0aGlzLm1vbGVjdWxlVmlldy5yb290LnF1YXRlcm5pb24ucHJlbXVsdGlwbHkodGhpcy50bXBRdWF0WSk7XG4gICAgfVxuICAgIGlmIChNYXRoLmFicyhyb2xsKSA+IDFlLTYpIHtcbiAgICAgIHRoaXMudG1wUXVhdFouc2V0RnJvbUF4aXNBbmdsZSh0aGlzLmF4aXNaLCByb2xsKTtcbiAgICAgIHRoaXMubW9sZWN1bGVWaWV3LnJvb3QucXVhdGVybmlvbi5wcmVtdWx0aXBseSh0aGlzLnRtcFF1YXRaKTtcbiAgICB9XG4gICAgdGhpcy5tb2xlY3VsZVZpZXcucm9vdC5xdWF0ZXJuaW9uLm5vcm1hbGl6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZGVhZCA9IDAuMTg7XG4gICAgY29uc3QgYXhYID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gfHwgMCkgPiBkZWFkID8gcGFkLmF4ZXNbMF0gOiAwO1xuICAgIGNvbnN0IGF4WSA9IE1hdGguYWJzKHBhZC5heGVzWzFdIHx8IDApID4gZGVhZCA/IHBhZC5heGVzWzFdIDogMDtcbiAgICBpZiAoYXhYICE9PSAwIHx8IGF4WSAhPT0gMCkge1xuICAgICAgdGhpcy5yb3RhdGVNb2xlY3VsZShheFkgKiAyLjEgKiBkdCwgYXhYICogMi4xICogZHQsIDApO1xuICAgICAgdGhpcy5iZWFtUHVsc2UgPSAwLjM1O1xuICAgIH1cblxuICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IEJvb2xlYW4ocGFkLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCk7XG4gICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IHByZXNzZWQoaWR4KSAmJiAhdGhpcy5nYW1lcGFkUHJldkJ1dHRvbnNbaWR4XTtcblxuICAgIGlmIChqdXN0UHJlc3NlZCgwKSkgdGhpcy5hZGRCb25kKCk7XG4gICAgaWYgKGp1c3RQcmVzc2VkKDEpKSB0aGlzLnJlbW92ZUJvbmQoKTtcbiAgICBpZiAoanVzdFByZXNzZWQoMikpIHRoaXMuYWRkTG9uZVBhaXIoKTtcbiAgICBpZiAoanVzdFByZXNzZWQoMykpIHRoaXMucmVtb3ZlTG9uZVBhaXIoKTtcbiAgICBpZiAoanVzdFByZXNzZWQoNSkgfHwganVzdFByZXNzZWQoOSkpIHRoaXMubGF1bmNoR2F0ZSgpO1xuXG4gICAgdGhpcy5nYW1lcGFkUHJldkJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmVsVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmJlYW1QdWxzZSA+IDApIHtcbiAgICAgIHRoaXMuYmVhbVB1bHNlID0gTWF0aC5tYXgoMCwgdGhpcy5iZWFtUHVsc2UgLSBkdCAqIDIuNCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmNhbWVyYVNoYWtlID4gMCkge1xuICAgICAgdGhpcy5jYW1lcmFTaGFrZSA9IE1hdGgubWF4KDAsIHRoaXMuY2FtZXJhU2hha2UgLSBkdCAqIDMuOCk7XG4gICAgfVxuXG4gICAgLy8gSG92ZXJpbmcgZHJvbmUgZ2VudGxlIGlkbGUgYW5pbWF0aW9uXG4gICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDIuMSkgKiAwLjE0O1xuICAgIGNvbnN0IHN3YXkgPSBNYXRoLmNvcyh0aGlzLmVsYXBzZWRUaW1lICogMS40KSAqIDAuMTI7XG4gICAgdGhpcy5kcm9uZVBpdm90LnBvc2l0aW9uLnNldCgyLjM1ICsgc3dheSwgMy4wNSArIGJvYiwgMC43NSk7XG4gICAgdGhpcy5kcm9uZVBpdm90LnJvdGF0aW9uLnkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMC44KSAqIDAuMTggLSAwLjU1O1xuICAgIGlmICh0aGlzLmRyb25lR3lyb1JpbmcpIHtcbiAgICAgIHRoaXMuZHJvbmVHeXJvUmluZy5yb3RhdGlvbi55ICs9IGR0ICogKDEuOCArIHRoaXMuYmVhbVB1bHNlICogNC41KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgbWFnbmV0aWMgYmVhbSBmcm9tIGRyb25lIHRvIGNlbnRyYWwgYXRvbVxuICAgIGNvbnN0IGJlYW1Qb3MgPSB0aGlzLmJlYW1MaW5lLmdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb24gYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlO1xuICAgIGJlYW1Qb3Muc2V0WFlaKDAsIHRoaXMuZHJvbmVQaXZvdC5wb3NpdGlvbi54IC0gMC4xNSwgdGhpcy5kcm9uZVBpdm90LnBvc2l0aW9uLnkgKyAwLjEyLCB0aGlzLmRyb25lUGl2b3QucG9zaXRpb24ueik7XG4gICAgYmVhbVBvcy5zZXRYWVooMSwgMCwgTU9MRUNVTEVfQ0VOVEVSX1ksIDApO1xuICAgIGJlYW1Qb3MubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgIHRoaXMuYmVhbU1hdC5vcGFjaXR5ID0gdGhpcy5tb2xlY3VsZVZpZXcucm9vdC52aXNpYmxlID8gMC4yMiArIHRoaXMuYmVhbVB1bHNlICogMC42OCA6IDAuMDtcblxuICAgIC8vIFN0ZXAgcmVhbC10aW1lIFZTRVBSIGVsZWN0cm9zdGF0aWMgcmVwdWxzaW9uXG4gICAgdGhpcy5zb2x2ZXIuc3RlcChkdCk7XG4gICAgdGhpcy5tb2xlY3VsZVZpZXcudXBkYXRlU2hhdHRlcihkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucm90YXRlTW9sZWN1bGUoZHQgKiAwLjI4LCBkdCAqIDAuNTIsIDApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEtleWJvYXJkICYgR2FtZXBhZCAzRCByb3RhdGlvblxuICAgIGlmICh0aGlzLnNoYXR0ZXJUaW1lciA8PSAwICYmICF0aGlzLmdhdGVQYXNzZWRUaGlzU3RhZ2UpIHtcbiAgICAgIGNvbnN0IHJvdFNwZWVkID0gMi4wNTtcbiAgICAgIGxldCBwaXRjaCA9IDA7XG4gICAgICBsZXQgeWF3ID0gMDtcbiAgICAgIGxldCByb2xsID0gMDtcbiAgICAgIGlmICh0aGlzLmtleXMuaGFzKCdLZXlXJykgfHwgdGhpcy5rZXlzLmhhcygnQXJyb3dVcCcpKSBwaXRjaCAtPSByb3RTcGVlZCAqIGR0O1xuICAgICAgaWYgKHRoaXMua2V5cy5oYXMoJ0tleVMnKSB8fCB0aGlzLmtleXMuaGFzKCdBcnJvd0Rvd24nKSkgcGl0Y2ggKz0gcm90U3BlZWQgKiBkdDtcbiAgICAgIGlmICh0aGlzLmtleXMuaGFzKCdLZXlBJykgfHwgdGhpcy5rZXlzLmhhcygnQXJyb3dMZWZ0JykpIHlhdyAtPSByb3RTcGVlZCAqIGR0O1xuICAgICAgaWYgKHRoaXMua2V5cy5oYXMoJ0tleUQnKSB8fCB0aGlzLmtleXMuaGFzKCdBcnJvd1JpZ2h0JykpIHlhdyArPSByb3RTcGVlZCAqIGR0O1xuICAgICAgaWYgKHRoaXMua2V5cy5oYXMoJ0tleVEnKSkgcm9sbCArPSByb3RTcGVlZCAqIGR0O1xuICAgICAgaWYgKHRoaXMua2V5cy5oYXMoJ0tleUUnKSkgcm9sbCAtPSByb3RTcGVlZCAqIGR0O1xuICAgICAgaWYgKHBpdGNoICE9PSAwIHx8IHlhdyAhPT0gMCB8fCByb2xsICE9PSAwKSB7XG4gICAgICAgIHRoaXMucm90YXRlTW9sZWN1bGUocGl0Y2gsIHlhdywgcm9sbCk7XG4gICAgICAgIHRoaXMuYmVhbVB1bHNlID0gTWF0aC5tYXgodGhpcy5iZWFtUHVsc2UsIDAuMzUpO1xuICAgICAgfVxuICAgICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gICAgfVxuXG4gICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbdGhpcy5zdGFnZUluZGV4XTtcblxuICAgIC8vIEV2YWx1YXRlIGxpdmUgYWxpZ25tZW50IGFnYWluc3QgZ2F0ZSBjdXRvdXRcbiAgICBjb25zdCBwbGF5ZXJEaXJzID0gdGhpcy5tb2xlY3VsZVZpZXcuZ2V0V29ybGRCb25kRGlyZWN0aW9ucyh0aGlzLnNvbHZlci5kb21haW5zKTtcbiAgICBjb25zdCBnYXRlRGlycyA9IHRoaXMuZ2F0ZVZpZXcuZ2V0V29ybGRUYXJnZXREaXJlY3Rpb25zKCk7XG4gICAgdGhpcy5sYXN0QWxpZ25tZW50ID0gZXZhbHVhdGVHYXRlQWxpZ25tZW50KFxuICAgICAgdGhpcy5zb2x2ZXIuYm9uZENvdW50LFxuICAgICAgdGhpcy5zb2x2ZXIubG9uZVBhaXJDb3VudCxcbiAgICAgIGxldmVsLnRhcmdldEJvbmRzLFxuICAgICAgbGV2ZWwudGFyZ2V0TG9uZVBhaXJzLFxuICAgICAgcGxheWVyRGlycyxcbiAgICAgIGdhdGVEaXJzXG4gICAgKTtcbiAgICB0aGlzLmdhdGVWaWV3LnNldFZpc3VhbEZlZWRiYWNrKFxuICAgICAgdGhpcy5sYXN0QWxpZ25tZW50LmFsaWdubWVudDAxLFxuICAgICAgdGhpcy5sYXN0QWxpZ25tZW50LmlzQWxpZ25lZCxcbiAgICAgIHRoaXMubGFzdEFsaWdubWVudC5nZW9tZXRyeU1hdGNoZXNcbiAgICApO1xuXG4gICAgLy8gSGFuZGxlIHNoYXR0ZXIgcmVjb3ZlcnkgY291bnRkb3duXG4gICAgaWYgKHRoaXMuc2hhdHRlclRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGF0dGVyVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5zaGF0dGVyVGltZXIgPD0gMCkge1xuICAgICAgICAvLyBRdWljayBpbnN0YW50IHJldHJ5OiByZXN0b3JlIG1vbGVjdWxlIChrZWVwIHBsYXllcidzIGN1cnJlbnQgYXRvbS9MUCBzZXR1cCBpZiB0aGV5IG9ubHkgbWlzYWxpZ25lZClcbiAgICAgICAgdGhpcy5tb2xlY3VsZVZpZXcuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdGhpcy5nYXRlVmlldy5yb290LnBvc2l0aW9uLnogPSBHQVRFX1NUQVJUX1o7XG4gICAgICAgIHRoaXMuZ2F0ZUxhdW5jaGVkID0gZmFsc2U7XG4gICAgICAgIHRoaXMudXBkYXRlU3RhZ2VIdWQoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBIYW5kbGUgcG9zdC1wYXNzIGdsaWRlICYgbGV2ZWwgcHJvZ3Jlc3Npb25cbiAgICBpZiAodGhpcy5nYXRlUGFzc2VkVGhpc1N0YWdlKSB7XG4gICAgICB0aGlzLmdhdGVWaWV3LnJvb3QucG9zaXRpb24ueiArPSAxMi41ICogZHQ7XG4gICAgICB0aGlzLnBhc3NBZHZhbmNlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5wYXNzQWR2YW5jZVRpbWVyIDw9IDApIHtcbiAgICAgICAgaWYgKHRoaXMuc3RhZ2VJbmRleCArIDEgPCBMRVZFTFMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5sb2FkU3RhZ2UodGhpcy5zdGFnZUluZGV4ICsgMSwgdHJ1ZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5maW5pc2hMYWIoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgbG9jayBnYXRlIHRvd2FyZCB0aGUgbW9sZWN1bGUgYXQgWiA9IDBcbiAgICBjb25zdCBzcGVlZCA9IHRoaXMuZ2F0ZUxhdW5jaGVkID8gMTguMCA6IGxldmVsLmdhdGVTcGVlZDtcbiAgICBjb25zdCBwcmV2WiA9IHRoaXMuZ2F0ZVZpZXcucm9vdC5wb3NpdGlvbi56O1xuICAgIHRoaXMuZ2F0ZVZpZXcucm9vdC5wb3NpdGlvbi56ICs9IHNwZWVkICogZHQ7XG5cbiAgICAvLyBDaGVjayBnYXRlIGNvbGxpc2lvbi9wYXNzIHBsYW5lIGF0IFogPSAwXG4gICAgaWYgKHByZXZaIDwgMCAmJiB0aGlzLmdhdGVWaWV3LnJvb3QucG9zaXRpb24ueiA+PSAwKSB7XG4gICAgICBpZiAodGhpcy5sYXN0QWxpZ25tZW50LmlzQWxpZ25lZCkge1xuICAgICAgICB0aGlzLmhhbmRsZUdhdGVQYXNzKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhhbmRsZUdhdGVTaGF0dGVyKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVHYXRlUGFzcygpOiB2b2lkIHtcbiAgICB0aGlzLmdhdGVQYXNzZWRUaGlzU3RhZ2UgPSB0cnVlO1xuICAgIHRoaXMucGFzc0FkdmFuY2VUaW1lciA9IDAuODU7XG4gICAgY29uc3QgYmFzZVB0cyA9IDI1MDtcbiAgICBjb25zdCBmbGF3bGVzc0JvbnVzID0gdGhpcy5mbGF3bGVzc0VsaWdpYmxlID8gNTAwIDogMDtcbiAgICB0aGlzLnNjb3JlICs9IGJhc2VQdHMgKyBmbGF3bGVzc0JvbnVzO1xuXG4gICAgaWYgKHRoaXMuZmxhd2xlc3NFbGlnaWJsZSkge1xuICAgICAgdGhpcy5mbGF3bGVzc0NvdW50Kys7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2ZsYXdsZXNzJywgMC44KTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBcdTI2MDUgRkxBV0xFU1MgRklUISArJHtiYXNlUHRzICsgZmxhd2xlc3NCb251c30gcHRzYCwgJ2ZsYXdsZXNzJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc291bmQucGxheSgncGFzcycsIDAuNzgpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYEdBVEUgQ0xFQVJFRCEgKyR7YmFzZVB0c30gcHRzYCwgJ3N1Y2Nlc3MnKTtcbiAgICB9XG5cbiAgICBwdWxzZUhhcHRpYygyNCk7XG4gICAgdGhpcy5lbFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVHYXRlU2hhdHRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIHRoaXMuZmxhd2xlc3NFbGlnaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuc2hhdHRlclRpbWVyID0gMS4wNTtcbiAgICB0aGlzLmNhbWVyYVNoYWtlID0gMC41NTtcbiAgICB0aGlzLm1vbGVjdWxlVmlldy50cmlnZ2VyU2hhdHRlcigpO1xuICAgIHRoaXMuc291bmQucGxheSgnc2hhdHRlcicsIDAuODUpO1xuICAgIHB1bHNlSGFwdGljKDQwKTtcblxuICAgIGlmICghdGhpcy5sYXN0QWxpZ25tZW50Lmdlb21ldHJ5TWF0Y2hlcykge1xuICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgIGBTaGF0dGVyZWQhIE5lZWRzICR7bGV2ZWwudGFyZ2V0Qm9uZHN9IEJvbmRzICsgJHtsZXZlbC50YXJnZXRMb25lUGFpcnN9IExvbmUgUGFpcnMgKCR7bGV2ZWwudGFyZ2V0QW5nbGVEZWd9XHUwMEIwKWAsXG4gICAgICAgICdlcnJvcidcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdTaGF0dGVyZWQhIFJvdGF0ZSAzRCBib25kcyB0byBtYXRjaCB0aGUgZ2xvd2luZyBnYXRlIHNvY2tldHMuJywgJ2Vycm9yJyk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlU3RhZ2VIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoTGFiKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmVsSHVkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxWaWN0b3J5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxWaWNTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmVsVmljRmxhd2xlc3MudGV4dENvbnRlbnQgPSBgJHt0aGlzLmZsYXdsZXNzQ291bnR9IC8gJHtMRVZFTFMubGVuZ3RofWA7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdm9pZCBzYXZlQmVzdFNjb3JlKHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG4gICAgdGhpcy5zb3VuZC5wbGF5KCdmbGF3bGVzcycsIDAuODUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTdGFnZUh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIHRoaXMuZWxTdGFnZS50ZXh0Q29udGVudCA9IGBTVEFHRSAke2xldmVsLmlkfSAvICR7TEVWRUxTLmxlbmd0aH1gO1xuICAgIHRoaXMuZWxGb3JtdWxhLnRleHRDb250ZW50ID0gbGV2ZWwuZm9ybXVsYTtcbiAgICB0aGlzLmVsVGFyZ2V0TmFtZS50ZXh0Q29udGVudCA9IGxldmVsLm5hbWU7XG4gICAgdGhpcy5lbFRhcmdldEJvbmRzLnRleHRDb250ZW50ID0gYCR7bGV2ZWwudGFyZ2V0Qm9uZHN9IEJvbmQke2xldmVsLnRhcmdldEJvbmRzID09PSAxID8gJycgOiAncyd9YDtcbiAgICB0aGlzLmVsVGFyZ2V0TG9uZXMudGV4dENvbnRlbnQgPSBgJHtsZXZlbC50YXJnZXRMb25lUGFpcnN9IExvbmUgUGFpciR7bGV2ZWwudGFyZ2V0TG9uZVBhaXJzID09PSAxID8gJycgOiAncyd9YDtcbiAgICB0aGlzLmVsVGFyZ2V0QW5nbGUudGV4dENvbnRlbnQgPSBgJHtsZXZlbC50YXJnZXRBbmdsZURlZ31cdTAwQjBgO1xuICAgIHRoaXMuZWxTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcblxuICAgIGlmICh0aGlzLmZsYXdsZXNzRWxpZ2libGUpIHtcbiAgICAgIHRoaXMuZWxGbGF3bGVzcy50ZXh0Q29udGVudCA9ICdcdTI2MDUgRkxBV0xFU1MnO1xuICAgICAgdGhpcy5lbEZsYXdsZXNzLmNsYXNzTGlzdC5yZW1vdmUoJ2xvc3QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEZsYXdsZXNzLnRleHRDb250ZW50ID0gJ1JFVFJZJztcbiAgICAgIHRoaXMuZWxGbGF3bGVzcy5jbGFzc0xpc3QuYWRkKCdsb3N0Jyk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlRG9tYWluSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURvbWFpbkh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBiID0gdGhpcy5zb2x2ZXIuYm9uZENvdW50O1xuICAgIGNvbnN0IGwgPSB0aGlzLnNvbHZlci5sb25lUGFpckNvdW50O1xuICAgIGNvbnN0IGluZm8gPSBjbGFzc2lmeUdlb21ldHJ5KGIsIGwpO1xuICAgIHRoaXMuZWxCb25kQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcoYik7XG4gICAgdGhpcy5lbExvbmVDb3VudC50ZXh0Q29udGVudCA9IFN0cmluZyhsKTtcbiAgICB0aGlzLmVsQ3VycmVudFNoYXBlLnRleHRDb250ZW50ID0gaW5mby5sYWJlbDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGl2ZVJlYWRvdXRzKGFyY1Nsb3RzOiBSZXR1cm5UeXBlPE1vbGVjdWxlVmlld1snc3luY0RvbWFpbnMnXT4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgYXZnQW5nID0gdGhpcy5zb2x2ZXIuZ2V0QXZlcmFnZUJvbmRBbmdsZURlZygpO1xuICAgICAgdGhpcy5lbEN1cnJlbnRBbmdsZS50ZXh0Q29udGVudCA9IGF2Z0FuZyA+IDAgPyBgJHthdmdBbmcudG9GaXhlZCgxKX1cdTAwQjBgIDogJ1x1MjAxNCc7XG5cbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQodGhpcy5sYXN0QWxpZ25tZW50LmFsaWdubWVudDAxICogMTAwKTtcbiAgICAgIHRoaXMuZWxBbGlnbkZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgICBpZiAodGhpcy5sYXN0QWxpZ25tZW50LmlzQWxpZ25lZCkge1xuICAgICAgICB0aGlzLmVsQWxpZ25GaWxsLmNsYXNzTGlzdC5hZGQoJ21hdGNoZWQnKTtcbiAgICAgICAgdGhpcy5lbEFsaWduVGV4dC5jbGFzc0xpc3QuYWRkKCdtYXRjaGVkJyk7XG4gICAgICAgIHRoaXMuZWxBbGlnblRleHQudGV4dENvbnRlbnQgPSAnTUFUQ0hFRCEnO1xuICAgICAgICB0aGlzLmVsQnRuTGF1bmNoLmNsYXNzTGlzdC5hZGQoJ3JlYWR5LWdsb3cnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZWxBbGlnbkZpbGwuY2xhc3NMaXN0LnJlbW92ZSgnbWF0Y2hlZCcpO1xuICAgICAgICB0aGlzLmVsQWxpZ25UZXh0LmNsYXNzTGlzdC5yZW1vdmUoJ21hdGNoZWQnKTtcbiAgICAgICAgdGhpcy5lbEFsaWduVGV4dC50ZXh0Q29udGVudCA9IHRoaXMubGFzdEFsaWdubWVudC5nZW9tZXRyeU1hdGNoZXNcbiAgICAgICAgICA/IGBBTElHTiAke3BjdH0lYFxuICAgICAgICAgIDogJ1NIQVBFIFx1MjI2MCc7XG4gICAgICAgIHRoaXMuZWxCdG5MYXVuY2guY2xhc3NMaXN0LnJlbW92ZSgncmVhZHktZ2xvdycpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFByb2plY3QgM0QgYm9uZCBhbmdsZSBhcmMgbWlkcG9pbnRzIHRvIGNyaXNwIHNjcmVlbi1zcGFjZSBwaWxsc1xuICAgIGNvbnN0IHcgPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5hbmdsZUJhZGdlRWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBlbCA9IHRoaXMuYW5nbGVCYWRnZUVsc1tpXTtcbiAgICAgIGNvbnN0IHNsb3QgPSBhcmNTbG90c1tpXTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHNsb3QgJiYgc2xvdC5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy50bXBQcm9qLmNvcHkoc2xvdC5taWRwb2ludFdvcmxkKS5wcm9qZWN0KHRoaXMuY2FtZXJhKTtcbiAgICAgICAgaWYgKHRoaXMudG1wUHJvai56IDwgMSkge1xuICAgICAgICAgIGNvbnN0IHN4ID0gKHRoaXMudG1wUHJvai54ICogMC41ICsgMC41KSAqIHc7XG4gICAgICAgICAgY29uc3Qgc3kgPSAoLXRoaXMudG1wUHJvai55ICogMC41ICsgMC41KSAqIGg7XG4gICAgICAgICAgZWwuc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgICAgICAgZWwuc3R5bGUubGVmdCA9IGAke3N4LnRvRml4ZWQoMSl9cHhgO1xuICAgICAgICAgIGVsLnN0eWxlLnRvcCA9IGAke3N5LnRvRml4ZWQoMSl9cHhgO1xuICAgICAgICAgIGVsLnRleHRDb250ZW50ID0gYCR7c2xvdC5hbmdsZURlZy50b0ZpeGVkKDEpfVx1MDBCMGA7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGVsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcsIHZhcmlhbnQ6ICcnIHwgJ3N1Y2Nlc3MnIHwgJ2ZsYXdsZXNzJyB8ICdlcnJvcicpOiB2b2lkIHtcbiAgICB0aGlzLmVsVG9hc3QudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy5lbFRvYXN0LmNsYXNzTmFtZSA9ICd2aXNpYmxlJyArICh2YXJpYW50ID8gYCAke3ZhcmlhbnR9YCA6ICcnKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAyLjY7XG4gIH1cblxuICBwcml2YXRlIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLnN0YWdlSW5kZXhdID8/IExFVkVMU1swXTtcbiAgICBjb25zdCBpbmZvID0gY2xhc3NpZnlHZW9tZXRyeSh0aGlzLnNvbHZlci5ib25kQ291bnQsIHRoaXMuc29sdmVyLmxvbmVQYWlyQ291bnQpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHN0YWdlSW5kZXg6IHRoaXMuc3RhZ2VJbmRleCxcbiAgICAgIHRvdGFsU3RhZ2VzOiBMRVZFTFMubGVuZ3RoLFxuICAgICAgZmxhd2xlc3NDb3VudDogdGhpcy5mbGF3bGVzc0NvdW50LFxuICAgICAgZmxhd2xlc3NFbGlnaWJsZTogdGhpcy5mbGF3bGVzc0VsaWdpYmxlLFxuICAgICAgYm9uZHM6IHRoaXMuc29sdmVyLmJvbmRDb3VudCxcbiAgICAgIGxvbmVQYWlyczogdGhpcy5zb2x2ZXIubG9uZVBhaXJDb3VudCxcbiAgICAgIGN1cnJlbnRHZW9tZXRyeTogaW5mby5sYWJlbCxcbiAgICAgIGN1cnJlbnRBbmdsZURlZzogTnVtYmVyKHRoaXMuc29sdmVyLmdldEF2ZXJhZ2VCb25kQW5nbGVEZWcoKS50b0ZpeGVkKDEpKSxcbiAgICAgIHRhcmdldEdlb21ldHJ5OiBsZXZlbC5uYW1lLFxuICAgICAgdGFyZ2V0QW5nbGVEZWc6IGxldmVsLnRhcmdldEFuZ2xlRGVnLFxuICAgICAgZ2F0ZVo6IE51bWJlcih0aGlzLmdhdGVWaWV3LnJvb3QucG9zaXRpb24uei50b0ZpeGVkKDIpKSxcbiAgICAgIGFsaWdubWVudDAxOiBOdW1iZXIodGhpcy5sYXN0QWxpZ25tZW50LmFsaWdubWVudDAxLnRvRml4ZWQoMikpLFxuICAgICAgaXNBbGlnbmVkOiB0aGlzLmxhc3RBbGlnbm1lbnQuaXNBbGlnbmVkLFxuICAgICAgc2hhdHRlcmluZzogdGhpcy5zaGF0dGVyVGltZXIgPiAwLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE51bWJlcih0aGlzLmRyb25lUGl2b3QucG9zaXRpb24ueC50b0ZpeGVkKDIpKSxcbiAgICAgICAgeTogTnVtYmVyKHRoaXMuZHJvbmVQaXZvdC5wb3NpdGlvbi55LnRvRml4ZWQoMikpLFxuICAgICAgICB6OiBOdW1iZXIodGhpcy5kcm9uZVBpdm90LnBvc2l0aW9uLnoudG9GaXhlZCgyKSksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93R2FtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gMSAvIDYwO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXJjcyA9IHNlbGYubW9sZWN1bGVWaWV3LnN5bmNEb21haW5zKHNlbGYuc29sdmVyLmRvbWFpbnMsIHNlbGYuZWxhcHNlZFRpbWUpO1xuICAgICAgICBzZWxmLnVwZGF0ZUxpdmVSZWFkb3V0cyhhcmNzKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgYWxpZ25DdXJyZW50VG9HYXRlKCkge1xuICAgICAgICBzZWxmLmFsaWduQ3VycmVudFRvR2F0ZSgpO1xuICAgICAgfSxcbiAgICAgIGxhdW5jaEdhdGUoKSB7XG4gICAgICAgIHNlbGYubGF1bmNoR2F0ZSgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKHRpbWU6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICAgIHRoaXMudGltZXIudXBkYXRlKHRpbWUpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4odGhpcy50aW1lci5nZXREZWx0YSgpLCAwLjA1KTtcblxuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc2ltQWNjdW0gKz0gZHQ7XG4gICAgICBjb25zdCBmaXhlZER0ID0gMSAvIDYwO1xuICAgICAgd2hpbGUgKHRoaXMuc2ltQWNjdW0gPj0gZml4ZWREdCkge1xuICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGZpeGVkRHQpO1xuICAgICAgICB0aGlzLnNpbUFjY3VtIC09IGZpeGVkRHQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQXBwbHkgc3VidGxlIGNhbWVyYSBzaGFrZSBvbiBzaGF0dGVyXG4gICAgY29uc3QgYmFzZUNhbVggPSAwLjM1O1xuICAgIGNvbnN0IGFzcGVjdCA9IE1hdGgubWF4KDAuNCwgd2luZG93LmlubmVyV2lkdGggLyBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJIZWlnaHQpKTtcbiAgICBjb25zdCBwb3J0cmFpdEJvb3N0ID0gYXNwZWN0IDwgMSA/ICgxIC0gYXNwZWN0KSAqIDMuOCA6IDA7XG4gICAgY29uc3QgYmFzZUNhbVkgPSAzLjM1ICsgcG9ydHJhaXRCb29zdCAqIDAuMjI7XG4gICAgY29uc3Qgc2hha2VBbXQgPSB0aGlzLmNhbWVyYVNoYWtlICogMC4xODtcbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi54ID0gYmFzZUNhbVggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNTUpICogc2hha2VBbXQ7XG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24ueSA9IGJhc2VDYW1ZICsgTWF0aC5jb3ModGhpcy5lbGFwc2VkVGltZSAqIDQ4KSAqIHNoYWtlQW10O1xuICAgIHRoaXMuY2FtZXJhLmxvb2tBdCgwLCAxLjk1LCAtMi4wKTtcblxuICAgIGNvbnN0IGFyY3MgPSB0aGlzLm1vbGVjdWxlVmlldy5zeW5jRG9tYWlucyh0aGlzLnNvbHZlci5kb21haW5zLCB0aGlzLmVsYXBzZWRUaW1lKTtcbiAgICB0aGlzLnVwZGF0ZUxpdmVSZWFkb3V0cyhhcmNzKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnNjZW5lLCB0aGlzLmNhbWVyYSk7XG4gIH07XG59XG5cbm5ldyBWc2VwckdhbWUoKTtcbiIsICJpbXBvcnQgdHlwZSB7IExldmVsQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnTGluZWFyJyxcbiAgICBmb3JtdWxhOiAnQ09cdTIwODInLFxuICAgIGdlb21ldHJ5SWQ6ICdsaW5lYXInLFxuICAgIHRhcmdldEJvbmRzOiAyLFxuICAgIHRhcmdldExvbmVQYWlyczogMCxcbiAgICB0YXJnZXRBbmdsZURlZzogMTgwLjAsXG4gICAgZ2F0ZUV1bGVyRGVnOiBbMCwgMCwgMjBdLFxuICAgIHN0YXJ0Qm9uZHM6IDEsXG4gICAgc3RhcnRMb25lUGFpcnM6IDAsXG4gICAgZ2F0ZVNwZWVkOiAwLjQyLFxuICAgIGNlbnRyYWxDb2xvcjogMHgzYjRkNjMsXG4gICAgaGludDogJzIgYm9uZGluZyBhdG9tcywgMCBsb25lIHBhaXJzIHJlcGVsIHRvIDE4MFx1MDBCMC4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1RyaWdvbmFsIFBsYW5hcicsXG4gICAgZm9ybXVsYTogJ0JGXHUyMDgzJyxcbiAgICBnZW9tZXRyeUlkOiAndHJpZ29uYWxfcGxhbmFyJyxcbiAgICB0YXJnZXRCb25kczogMyxcbiAgICB0YXJnZXRMb25lUGFpcnM6IDAsXG4gICAgdGFyZ2V0QW5nbGVEZWc6IDEyMC4wLFxuICAgIGdhdGVFdWxlckRlZzogWzEyLCAxNiwgLTE1XSxcbiAgICBzdGFydEJvbmRzOiAyLFxuICAgIHN0YXJ0TG9uZVBhaXJzOiAwLFxuICAgIGdhdGVTcGVlZDogMC40NCxcbiAgICBjZW50cmFsQ29sb3I6IDB4MmE3Yjg4LFxuICAgIGhpbnQ6ICczIGJvbmRpbmcgYXRvbXMgc3ByZWFkIGZsYXQgYXQgMTIwXHUwMEIwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnQmVudCcsXG4gICAgZm9ybXVsYTogJ0hcdTIwODJPJyxcbiAgICBnZW9tZXRyeUlkOiAnYmVudF8ybHAnLFxuICAgIHRhcmdldEJvbmRzOiAyLFxuICAgIHRhcmdldExvbmVQYWlyczogMixcbiAgICB0YXJnZXRBbmdsZURlZzogMTA0LjUsXG4gICAgZ2F0ZUV1bGVyRGVnOiBbMCwgMCwgMTJdLFxuICAgIHN0YXJ0Qm9uZHM6IDIsXG4gICAgc3RhcnRMb25lUGFpcnM6IDAsXG4gICAgZ2F0ZVNwZWVkOiAwLjQ0LFxuICAgIGNlbnRyYWxDb2xvcjogMHgyYzZlY2IsXG4gICAgaGludDogJ0FkZCAyIGxvbmUgcGFpcnMgdG8gcHVzaCB0aGUgMiBib25kcyBkb3duIHRvIDEwNC41XHUwMEIwIScsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnVGV0cmFoZWRyYWwnLFxuICAgIGZvcm11bGE6ICdDSFx1MjA4NCcsXG4gICAgZ2VvbWV0cnlJZDogJ3RldHJhaGVkcmFsJyxcbiAgICB0YXJnZXRCb25kczogNCxcbiAgICB0YXJnZXRMb25lUGFpcnM6IDAsXG4gICAgdGFyZ2V0QW5nbGVEZWc6IDEwOS41LFxuICAgIGdhdGVFdWxlckRlZzogWzE4LCAyOCwgMTBdLFxuICAgIHN0YXJ0Qm9uZHM6IDIsXG4gICAgc3RhcnRMb25lUGFpcnM6IDAsXG4gICAgZ2F0ZVNwZWVkOiAwLjQ2LFxuICAgIGNlbnRyYWxDb2xvcjogMHgzODRiNjEsXG4gICAgaGludDogJzQgYm9uZGluZyBhdG9tcyBmb3JtIGEgM0QgdGV0cmFoZWRyb24gYXQgMTA5LjVcdTAwQjAuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdUcmlnb25hbCBQeXJhbWlkYWwnLFxuICAgIGZvcm11bGE6ICdOSFx1MjA4MycsXG4gICAgZ2VvbWV0cnlJZDogJ3RyaWdvbmFsX3B5cmFtaWRhbCcsXG4gICAgdGFyZ2V0Qm9uZHM6IDMsXG4gICAgdGFyZ2V0TG9uZVBhaXJzOiAxLFxuICAgIHRhcmdldEFuZ2xlRGVnOiAxMDcuMCxcbiAgICBnYXRlRXVsZXJEZWc6IFsxNiwgLTIyLCA4XSxcbiAgICBzdGFydEJvbmRzOiAzLFxuICAgIHN0YXJ0TG9uZVBhaXJzOiAwLFxuICAgIGdhdGVTcGVlZDogMC40NixcbiAgICBjZW50cmFsQ29sb3I6IDB4M2I2OGM0LFxuICAgIGhpbnQ6ICdBZGQgMSBsb25lIHBhaXIgdG8gcHVzaCB0aGUgMyBib25kcyBpbnRvIGEgMTA3XHUwMEIwIHB5cmFtaWQhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIG5hbWU6ICdMaW5lYXIgKFRpbHRlZCknLFxuICAgIGZvcm11bGE6ICdIQ04nLFxuICAgIGdlb21ldHJ5SWQ6ICdsaW5lYXInLFxuICAgIHRhcmdldEJvbmRzOiAyLFxuICAgIHRhcmdldExvbmVQYWlyczogMCxcbiAgICB0YXJnZXRBbmdsZURlZzogMTgwLjAsXG4gICAgZ2F0ZUV1bGVyRGVnOiBbMjQsIC0yNiwgNTJdLFxuICAgIHN0YXJ0Qm9uZHM6IDIsXG4gICAgc3RhcnRMb25lUGFpcnM6IDEsXG4gICAgZ2F0ZVNwZWVkOiAwLjUsXG4gICAgY2VudHJhbENvbG9yOiAweDJmNWY3YSxcbiAgICBoaW50OiAnUmVtb3ZlIHRoZSBsb25lIHBhaXIgc28gdGhlIGJvbmRzIHN0cmFpZ2h0ZW4gdG8gMTgwXHUwMEIwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICBuYW1lOiAnQmVudCAoUm90YXRlZCknLFxuICAgIGZvcm11bGE6ICdIXHUyMDgyUycsXG4gICAgZ2VvbWV0cnlJZDogJ2JlbnRfMmxwJyxcbiAgICB0YXJnZXRCb25kczogMixcbiAgICB0YXJnZXRMb25lUGFpcnM6IDIsXG4gICAgdGFyZ2V0QW5nbGVEZWc6IDEwNC41LFxuICAgIGdhdGVFdWxlckRlZzogWy0xOCwgMjIsIC0xMzVdLFxuICAgIHN0YXJ0Qm9uZHM6IDMsXG4gICAgc3RhcnRMb25lUGFpcnM6IDEsXG4gICAgZ2F0ZVNwZWVkOiAwLjUsXG4gICAgY2VudHJhbENvbG9yOiAweGMyOGExZCxcbiAgICBoaW50OiAnMiBib25kcyArIDIgbG9uZSBwYWlycyA9IDEwNC41XHUwMEIwLCB0aGVuIHJvdGF0ZSB0byBtYXRjaCEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgbmFtZTogJ1RldHJhaGVkcmFsIE1hc3RlcicsXG4gICAgZm9ybXVsYTogJ0NDbFx1MjA4NCcsXG4gICAgZ2VvbWV0cnlJZDogJ3RldHJhaGVkcmFsJyxcbiAgICB0YXJnZXRCb25kczogNCxcbiAgICB0YXJnZXRMb25lUGFpcnM6IDAsXG4gICAgdGFyZ2V0QW5nbGVEZWc6IDEwOS41LFxuICAgIGdhdGVFdWxlckRlZzogWy0yNiwgNDIsIC0yNF0sXG4gICAgc3RhcnRCb25kczogMixcbiAgICBzdGFydExvbmVQYWlyczogMixcbiAgICBnYXRlU3BlZWQ6IDAuNTIsXG4gICAgY2VudHJhbENvbG9yOiAweDFjN2M2YyxcbiAgICBoaW50OiAnNCBib25kcywgMCBsb25lIHBhaXJzIGF0IDEwOS41XHUwMEIwIFx1MjAxNCBhbGlnbiBhbGwgNCBjb3JuZXJzIScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB0eXBlIHsgQWxpZ25tZW50UmVzdWx0LCBHZW9tZXRyeUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRG9tYWluIHtcbiAgaWQ6IG51bWJlcjtcbiAgdHlwZTogJ2JvbmQnIHwgJ2xvbmUnO1xuICBkaXI6IFRIUkVFLlZlY3RvcjM7XG4gIHZlbDogVEhSRUUuVmVjdG9yMztcbiAgc2NhbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHZW9tZXRyeUluZm8ge1xuICBpZDogR2VvbWV0cnlJZDtcbiAgbGFiZWw6IHN0cmluZztcbiAgaWRlYWxBbmdsZURlZzogbnVtYmVyO1xufVxuXG5jb25zdCBERUcyUkFEID0gTWF0aC5QSSAvIDE4MDtcbmNvbnN0IFJBRDJERUcgPSAxODAgLyBNYXRoLlBJO1xuXG5leHBvcnQgZnVuY3Rpb24gY2xhc3NpZnlHZW9tZXRyeShib25kczogbnVtYmVyLCBsb25lUGFpcnM6IG51bWJlcik6IEdlb21ldHJ5SW5mbyB7XG4gIGlmIChib25kcyA8PSAwKSByZXR1cm4geyBpZDogJ25vbmUnLCBsYWJlbDogJ0NlbnRyYWwgQXRvbScsIGlkZWFsQW5nbGVEZWc6IDAgfTtcbiAgaWYgKGJvbmRzID09PSAxKSByZXR1cm4geyBpZDogJ3NpbmdsZScsIGxhYmVsOiAnRGlhdG9taWMnLCBpZGVhbEFuZ2xlRGVnOiAwIH07XG4gIGlmIChib25kcyA9PT0gMiAmJiBsb25lUGFpcnMgPT09IDApIHJldHVybiB7IGlkOiAnbGluZWFyJywgbGFiZWw6ICdMaW5lYXInLCBpZGVhbEFuZ2xlRGVnOiAxODAuMCB9O1xuICBpZiAoYm9uZHMgPT09IDMgJiYgbG9uZVBhaXJzID09PSAwKSByZXR1cm4geyBpZDogJ3RyaWdvbmFsX3BsYW5hcicsIGxhYmVsOiAnVHJpZ29uYWwgUGxhbmFyJywgaWRlYWxBbmdsZURlZzogMTIwLjAgfTtcbiAgaWYgKGJvbmRzID09PSA0ICYmIGxvbmVQYWlycyA9PT0gMCkgcmV0dXJuIHsgaWQ6ICd0ZXRyYWhlZHJhbCcsIGxhYmVsOiAnVGV0cmFoZWRyYWwnLCBpZGVhbEFuZ2xlRGVnOiAxMDkuNSB9O1xuICBpZiAoYm9uZHMgPT09IDMgJiYgbG9uZVBhaXJzID09PSAxKSByZXR1cm4geyBpZDogJ3RyaWdvbmFsX3B5cmFtaWRhbCcsIGxhYmVsOiAnVHJpZ29uYWwgUHlyYW1pZGFsJywgaWRlYWxBbmdsZURlZzogMTA3LjAgfTtcbiAgaWYgKGJvbmRzID09PSAyICYmIGxvbmVQYWlycyA9PT0gMSkgcmV0dXJuIHsgaWQ6ICdiZW50XzFscCcsIGxhYmVsOiAnQmVudCAoMSBMUCknLCBpZGVhbEFuZ2xlRGVnOiAxMTkuMCB9O1xuICBpZiAoYm9uZHMgPT09IDIgJiYgbG9uZVBhaXJzID49IDIpIHJldHVybiB7IGlkOiAnYmVudF8ybHAnLCBsYWJlbDogJ0JlbnQnLCBpZGVhbEFuZ2xlRGVnOiAxMDQuNSB9O1xuICByZXR1cm4geyBpZDogJ25vbmUnLCBsYWJlbDogJ0N1c3RvbScsIGlkZWFsQW5nbGVEZWc6IDEwOS41IH07XG59XG5cbi8qKlxuICogUmV0dXJucyBjYW5vbmljYWwgbG9jYWwtc3BhY2UgdW5pdCB2ZWN0b3JzIGZvciB0aGUgYm9uZGluZyBhdG9tcyAoYW5kIG9wdGlvbmFsbHkgbG9uZSBwYWlycylcbiAqIG1hdGNoaW5nIGV4YWN0IEhTIENoZW1pc3RyeSBWU0VQUiBhbmdsZXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRJZGVhbEJvbmREaXJlY3Rpb25zKGJvbmRzOiBudW1iZXIsIGxvbmVQYWlyczogbnVtYmVyKTogVEhSRUUuVmVjdG9yM1tdIHtcbiAgaWYgKGJvbmRzIDw9IDApIHJldHVybiBbXTtcbiAgaWYgKGJvbmRzID09PSAxKSByZXR1cm4gW25ldyBUSFJFRS5WZWN0b3IzKDEsIDAsIDApXTtcblxuICBpZiAoYm9uZHMgPT09IDIgJiYgbG9uZVBhaXJzID09PSAwKSB7XG4gICAgLy8gTGluZWFyOiAxODBcdTAwQjAgYWxvbmcgWFxuICAgIHJldHVybiBbbmV3IFRIUkVFLlZlY3RvcjMoLTEsIDAsIDApLCBuZXcgVEhSRUUuVmVjdG9yMygxLCAwLCAwKV07XG4gIH1cblxuICBpZiAoYm9uZHMgPT09IDMgJiYgbG9uZVBhaXJzID09PSAwKSB7XG4gICAgLy8gVHJpZ29uYWwgUGxhbmFyOiAxMjBcdTAwQjAgaW4gWFkgcGxhbmVcbiAgICByZXR1cm4gWzAsIDEsIDJdLm1hcCgoaSkgPT4ge1xuICAgICAgY29uc3QgYSA9IChpICogMTIwICsgOTApICogREVHMlJBRDtcbiAgICAgIHJldHVybiBuZXcgVEhSRUUuVmVjdG9yMyhNYXRoLmNvcyhhKSwgTWF0aC5zaW4oYSksIDApLm5vcm1hbGl6ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgaWYgKGJvbmRzID09PSA0ICYmIGxvbmVQYWlycyA9PT0gMCkge1xuICAgIC8vIFRldHJhaGVkcmFsOiAxMDkuNDdcdTAwQjAgKDEwOS41XHUwMEIwKVxuICAgIGNvbnN0IGRpcnMgPSBbXG4gICAgICBuZXcgVEhSRUUuVmVjdG9yMygwLCAxLCAwKSxcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKE1hdGguc3FydCg4IC8gOSksIC0xIC8gMywgMCksXG4gICAgICBuZXcgVEhSRUUuVmVjdG9yMygtTWF0aC5zcXJ0KDIgLyA5KSwgLTEgLyAzLCBNYXRoLnNxcnQoMiAvIDMpKSxcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKC1NYXRoLnNxcnQoMiAvIDkpLCAtMSAvIDMsIC1NYXRoLnNxcnQoMiAvIDMpKSxcbiAgICBdO1xuICAgIHJldHVybiBkaXJzLm1hcCgodikgPT4gdi5ub3JtYWxpemUoKSk7XG4gIH1cblxuICBpZiAoYm9uZHMgPT09IDMgJiYgbG9uZVBhaXJzID09PSAxKSB7XG4gICAgLy8gVHJpZ29uYWwgUHlyYW1pZGFsOiAxMDcuMFx1MDBCMCBiZXR3ZWVuIGFueSB0d28gYm9uZHMsIGxvbmUgcGFpciBhbG9uZyArWVxuICAgIC8vIEZvciAzLWZvbGQgc3ltbWV0cnkgYXJvdW5kIFkgd2l0aCBwb2xhciBhbmdsZSB0aGV0YSBmcm9tIC1ZIChvciBhbHBoYSBmcm9tICtZKTpcbiAgICAvLyBjb3MoYm9uZEFuZ2xlKSA9IGNvc14yKGFscGhhKSArIHNpbl4yKGFscGhhKSAqIGNvcygxMjBcdTAwQjApID0gY29zXjIoYWxwaGEpIC0gMC41KnNpbl4yKGFscGhhKVxuICAgIC8vID0gMS41KmNvc14yKGFscGhhKSAtIDAuNSAgPT4gIGNvcyhhbHBoYSkgPSAtc3FydCgoY29zKDEwN1x1MDBCMCkgKyAwLjUpIC8gMS41KVxuICAgIGNvbnN0IGNvc0JvbmQgPSBNYXRoLmNvcygxMDcuMCAqIERFRzJSQUQpO1xuICAgIGNvbnN0IGNvc0FscGhhID0gLU1hdGguc3FydChNYXRoLm1heCgwLCAoY29zQm9uZCArIDAuNSkgLyAxLjUpKTtcbiAgICBjb25zdCBzaW5BbHBoYSA9IE1hdGguc3FydChNYXRoLm1heCgwLCAxIC0gY29zQWxwaGEgKiBjb3NBbHBoYSkpO1xuICAgIHJldHVybiBbMCwgMSwgMl0ubWFwKChpKSA9PiB7XG4gICAgICBjb25zdCBwaGkgPSAoaSAqIDEyMCArIDMwKSAqIERFRzJSQUQ7XG4gICAgICByZXR1cm4gbmV3IFRIUkVFLlZlY3RvcjMoc2luQWxwaGEgKiBNYXRoLmNvcyhwaGkpLCBjb3NBbHBoYSwgc2luQWxwaGEgKiBNYXRoLnNpbihwaGkpKS5ub3JtYWxpemUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIGlmIChib25kcyA9PT0gMiAmJiBsb25lUGFpcnMgPT09IDEpIHtcbiAgICAvLyBCZW50ICgxIExQKTogMTE5LjBcdTAwQjAgaW4gWFkgcGxhbmUsIGRvd253YXJkIFZcbiAgICBjb25zdCBoYWxmID0gKDExOS4wICogMC41KSAqIERFRzJSQUQ7XG4gICAgcmV0dXJuIFtcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKC1NYXRoLnNpbihoYWxmKSwgLU1hdGguY29zKGhhbGYpLCAwKS5ub3JtYWxpemUoKSxcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKE1hdGguc2luKGhhbGYpLCAtTWF0aC5jb3MoaGFsZiksIDApLm5vcm1hbGl6ZSgpLFxuICAgIF07XG4gIH1cblxuICAvLyBCZW50ICgyIExQKTogMTA0LjVcdTAwQjAgaW4gWFkgcGxhbmUsIGRvd253YXJkIFYgKHdhdGVyLXN0eWxlKVxuICBjb25zdCBoYWxmID0gKDEwNC41ICogMC41KSAqIERFRzJSQUQ7XG4gIHJldHVybiBbXG4gICAgbmV3IFRIUkVFLlZlY3RvcjMoLU1hdGguc2luKGhhbGYpLCAtTWF0aC5jb3MoaGFsZiksIDApLm5vcm1hbGl6ZSgpLFxuICAgIG5ldyBUSFJFRS5WZWN0b3IzKE1hdGguc2luKGhhbGYpLCAtTWF0aC5jb3MoaGFsZiksIDApLm5vcm1hbGl6ZSgpLFxuICBdO1xufVxuXG5leHBvcnQgY2xhc3MgVnNlcHJTb2x2ZXIge1xuICBwdWJsaWMgZG9tYWluczogRG9tYWluW10gPSBbXTtcbiAgcHJpdmF0ZSBuZXh0SWQgPSAxO1xuICBwcml2YXRlIHRtcEZvcmNlID0gbmV3IFRIUkVFLlZlY3RvcjMoKTtcbiAgcHJpdmF0ZSB0bXBEaWZmID0gbmV3IFRIUkVFLlZlY3RvcjMoKTtcbiAgcHJpdmF0ZSB0bXBUYW5nID0gbmV3IFRIUkVFLlZlY3RvcjMoKTtcblxuICBwdWJsaWMgZ2V0IGJvbmRDb3VudCgpOiBudW1iZXIge1xuICAgIGxldCBjID0gMDtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kb21haW5zKSBpZiAoZC50eXBlID09PSAnYm9uZCcpIGMrKztcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHB1YmxpYyBnZXQgbG9uZVBhaXJDb3VudCgpOiBudW1iZXIge1xuICAgIGxldCBjID0gMDtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kb21haW5zKSBpZiAoZC50eXBlID09PSAnbG9uZScpIGMrKztcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHB1YmxpYyBnZXQgdG90YWxEb21haW5zKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuZG9tYWlucy5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgcmVzZXQoYm9uZHM6IG51bWJlciwgbG9uZVBhaXJzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmRvbWFpbnMgPSBbXTtcbiAgICBjb25zdCBpZGVhbEJvbmRzID0gZ2V0SWRlYWxCb25kRGlyZWN0aW9ucyhib25kcywgbG9uZVBhaXJzKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJvbmRzOyBpKyspIHtcbiAgICAgIHRoaXMuZG9tYWlucy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgIHR5cGU6ICdib25kJyxcbiAgICAgICAgZGlyOiBpZGVhbEJvbmRzW2ldID8gaWRlYWxCb25kc1tpXS5jbG9uZSgpIDogdGhpcy5waWNrU3Bhd25EaXIoKSxcbiAgICAgICAgdmVsOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgICAgICBzY2FsZTogMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICAvLyBBZGQgbG9uZSBwYWlycyBpbiBjb21wbGVtZW50YXJ5IHBvc2l0aW9uc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbG9uZVBhaXJzOyBpKyspIHtcbiAgICAgIGxldCBkaXIgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCAxLCAwKTtcbiAgICAgIGlmIChib25kcyA9PT0gMiAmJiBsb25lUGFpcnMgPT09IDIpIHtcbiAgICAgICAgZGlyID0gaSA9PT0gMFxuICAgICAgICAgID8gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMC41OCwgMC44MSkubm9ybWFsaXplKClcbiAgICAgICAgICA6IG5ldyBUSFJFRS5WZWN0b3IzKDAsIDAuNTgsIC0wLjgxKS5ub3JtYWxpemUoKTtcbiAgICAgIH0gZWxzZSBpZiAoYm9uZHMgPT09IDIgJiYgbG9uZVBhaXJzID09PSAxKSB7XG4gICAgICAgIGRpciA9IG5ldyBUSFJFRS5WZWN0b3IzKDAsIDEsIDApO1xuICAgICAgfSBlbHNlIGlmIChib25kcyA9PT0gMyAmJiBsb25lUGFpcnMgPT09IDEpIHtcbiAgICAgICAgZGlyID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMSwgMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkaXIgPSB0aGlzLnBpY2tTcGF3bkRpcigpO1xuICAgICAgfVxuICAgICAgdGhpcy5kb21haW5zLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgICAgdHlwZTogJ2xvbmUnLFxuICAgICAgICBkaXIsXG4gICAgICAgIHZlbDogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICAgICAgc2NhbGU6IDEsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBpY2tTcGF3bkRpcigpOiBUSFJFRS5WZWN0b3IzIHtcbiAgICBpZiAodGhpcy5kb21haW5zLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG5ldyBUSFJFRS5WZWN0b3IzKDEsIDAsIDApO1xuICAgIC8vIFBpY2sgZGlyZWN0aW9uIG1heGltaXppbmcgbWluaW11bSBkaXN0YW5jZSBmcm9tIGV4aXN0aW5nIGRvbWFpbnMgKGRldGVybWluaXN0aWMgRmlib25hY2NpIGNhbmRpZGF0ZXMpXG4gICAgbGV0IGJlc3REaXIgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCAxLCAwKTtcbiAgICBsZXQgYmVzdE1pbkRvdCA9IDI7XG4gICAgY29uc3Qgc2FtcGxlcyA9IDI0O1xuICAgIGNvbnN0IGdvbGRlbiA9IE1hdGguUEkgKiAoMyAtIE1hdGguc3FydCg1KSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSAxIC0gKGkgLyAoc2FtcGxlcyAtIDEpKSAqIDI7XG4gICAgICBjb25zdCByID0gTWF0aC5zcXJ0KE1hdGgubWF4KDAsIDEgLSB5ICogeSkpO1xuICAgICAgY29uc3QgdGhldGEgPSBnb2xkZW4gKiBpICsgdGhpcy5uZXh0SWQgKiAwLjM3O1xuICAgICAgY29uc3QgY2FuZCA9IG5ldyBUSFJFRS5WZWN0b3IzKE1hdGguY29zKHRoZXRhKSAqIHIsIHksIE1hdGguc2luKHRoZXRhKSAqIHIpLm5vcm1hbGl6ZSgpO1xuICAgICAgbGV0IG1heERvdCA9IC0yO1xuICAgICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZG9tYWlucykge1xuICAgICAgICBjb25zdCBkb3QgPSBjYW5kLmRvdChkLmRpcik7XG4gICAgICAgIGlmIChkb3QgPiBtYXhEb3QpIG1heERvdCA9IGRvdDtcbiAgICAgIH1cbiAgICAgIGlmIChtYXhEb3QgPCBiZXN0TWluRG90KSB7XG4gICAgICAgIGJlc3RNaW5Eb3QgPSBtYXhEb3Q7XG4gICAgICAgIGJlc3REaXIgPSBjYW5kO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdERpcjtcbiAgfVxuXG4gIHB1YmxpYyBhZGREb21haW4odHlwZTogJ2JvbmQnIHwgJ2xvbmUnKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuZG9tYWlucy5sZW5ndGggPj0gNCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0eXBlID09PSAnbG9uZScgJiYgdGhpcy5sb25lUGFpckNvdW50ID49IDIpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodHlwZSA9PT0gJ2JvbmQnICYmIHRoaXMuYm9uZENvdW50ID49IDQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBkaXIgPSB0aGlzLnBpY2tTcGF3bkRpcigpO1xuICAgIHRoaXMuZG9tYWlucy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgdHlwZSxcbiAgICAgIGRpcixcbiAgICAgIHZlbDogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICAgIHNjYWxlOiAwLjA1LFxuICAgIH0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlbW92ZURvbWFpbih0eXBlOiAnYm9uZCcgfCAnbG9uZScpOiBib29sZWFuIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5kb21haW5zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBpZiAodGhpcy5kb21haW5zW2ldLnR5cGUgPT09IHR5cGUpIHtcbiAgICAgICAgdGhpcy5kb21haW5zLnNwbGljZShpLCAxKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBSZWFsLXRpbWUgZWxlY3Ryb3N0YXRpYyByZXB1bHNpb24gc3RlcCBvbiB0aGUgdW5pdCBzcGhlcmUgd2l0aCBWU0VQUiB3ZWlnaHRpbmdcbiAgICogKExQLUxQID4gTFAtQlAgPiBCUC1CUCkgKyBzbW9vdGggYW5nbGUtbG9jayBzcHJpbmcgc28gYW5nbGVzIHNldHRsZSBjcmlzcGx5IHRvIGV4YWN0IFZTRVBSIHZhbHVlcy5cbiAgICovXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuID0gdGhpcy5kb21haW5zLmxlbmd0aDtcbiAgICBjb25zdCBpbmZvID0gY2xhc3NpZnlHZW9tZXRyeSh0aGlzLmJvbmRDb3VudCwgdGhpcy5sb25lUGFpckNvdW50KTtcbiAgICBjb25zdCBpZGVhbENvcyA9IE1hdGguY29zKGluZm8uaWRlYWxBbmdsZURlZyAqIERFRzJSQUQpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLmRvbWFpbnNbaV07XG4gICAgICBkLnNjYWxlID0gTWF0aC5taW4oMSwgZC5zY2FsZSArIGR0ICogNy41KTtcbiAgICB9XG5cbiAgICBpZiAobiA8PSAxKSByZXR1cm47XG5cbiAgICBjb25zdCBmb3JjZXMgPSB0aGlzLmRvbWFpbnMubWFwKCgpID0+IG5ldyBUSFJFRS5WZWN0b3IzKCkpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IG47IGorKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5kb21haW5zW2ldO1xuICAgICAgICBjb25zdCBiID0gdGhpcy5kb21haW5zW2pdO1xuICAgICAgICB0aGlzLnRtcERpZmYuc3ViVmVjdG9ycyhhLmRpciwgYi5kaXIpO1xuICAgICAgICBjb25zdCBkaXN0U3EgPSBNYXRoLm1heCgwLjA2LCB0aGlzLnRtcERpZmYubGVuZ3RoU3EoKSk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLnNxcnQoZGlzdFNxKTtcblxuICAgICAgICAvLyBWU0VQUiBlbGVjdHJvc3RhdGljIHdlaWdodDogTFAtTFAgPiBMUC1CUCA+IEJQLUJQXG4gICAgICAgIGxldCB3ZWlnaHQgPSAxLjA7XG4gICAgICAgIGlmIChhLnR5cGUgPT09ICdsb25lJyAmJiBiLnR5cGUgPT09ICdsb25lJykgd2VpZ2h0ID0gMS43MjtcbiAgICAgICAgZWxzZSBpZiAoYS50eXBlICE9PSBiLnR5cGUpIHdlaWdodCA9IDEuMzY7XG5cbiAgICAgICAgY29uc3QgbWFnID0gKHdlaWdodCAqIDE0LjApIC8gKGRpc3RTcSAqIGRpc3QpO1xuICAgICAgICB0aGlzLnRtcEZvcmNlLmNvcHkodGhpcy50bXBEaWZmKS5tdWx0aXBseVNjYWxhcihtYWcpO1xuICAgICAgICBmb3JjZXNbaV0uYWRkKHRoaXMudG1wRm9yY2UpO1xuICAgICAgICBmb3JjZXNbal0uc3ViKHRoaXMudG1wRm9yY2UpO1xuXG4gICAgICAgIC8vIEV4YWN0IFZTRVBSIGJvbmQtYm9uZCBhbmdsZSBzcHJpbmcgc28gYW5nbGVzIGNvbnZlcmdlIGNyaXNwbHkgdG8gMTgwLCAxMjAsIDEwOS41LCAxMDcsIDEwNC41XG4gICAgICAgIGlmIChhLnR5cGUgPT09ICdib25kJyAmJiBiLnR5cGUgPT09ICdib25kJyAmJiBpbmZvLmlkZWFsQW5nbGVEZWcgPiAwKSB7XG4gICAgICAgICAgY29uc3QgY3VyQ29zID0gVEhSRUUuTWF0aFV0aWxzLmNsYW1wKGEuZGlyLmRvdChiLmRpciksIC0xLCAxKTtcbiAgICAgICAgICAvLyBQb3NpdGl2ZSBlcnJvciBtZWFucyBib25kcyBhcmUgdG9vIGNsb3NlIHRvZ2V0aGVyIC0+IHB1c2ggYXBhcnRcbiAgICAgICAgICBjb25zdCBlcnIgPSBjdXJDb3MgLSBpZGVhbENvcztcbiAgICAgICAgICBpZiAoTWF0aC5hYnMoZXJyKSA+IDFlLTQpIHtcbiAgICAgICAgICAgIGNvbnN0IHNwcmluZ01hZyA9IGVyciAqIDU4LjA7XG4gICAgICAgICAgICB0aGlzLnRtcEZvcmNlLmNvcHkodGhpcy50bXBEaWZmKS5ub3JtYWxpemUoKS5tdWx0aXBseVNjYWxhcihzcHJpbmdNYWcpO1xuICAgICAgICAgICAgZm9yY2VzW2ldLmFkZCh0aGlzLnRtcEZvcmNlKTtcbiAgICAgICAgICAgIGZvcmNlc1tqXS5zdWIodGhpcy50bXBGb3JjZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSW50ZWdyYXRlIG9uIHRoZSB1bml0IHNwaGVyZSB3aXRoIHNtb290aCBkYW1waW5nXG4gICAgY29uc3QgZGFtcGluZyA9IE1hdGguZXhwKC04LjUgKiBkdCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLmRvbWFpbnNbaV07XG4gICAgICAvLyBQcm9qZWN0IGZvcmNlIG9udG8gdGFuZ2VudCBwbGFuZSBvZiB1bml0IHNwaGVyZVxuICAgICAgY29uc3QgcmFkaWFsID0gZm9yY2VzW2ldLmRvdChkLmRpcik7XG4gICAgICB0aGlzLnRtcFRhbmcuY29weShmb3JjZXNbaV0pLmFkZFNjYWxlZFZlY3RvcihkLmRpciwgLXJhZGlhbCk7XG4gICAgICBkLnZlbC5hZGRTY2FsZWRWZWN0b3IodGhpcy50bXBUYW5nLCBkdCk7XG4gICAgICBkLnZlbC5tdWx0aXBseVNjYWxhcihkYW1waW5nKTtcbiAgICAgIC8vIFJlbW92ZSBhbnkgcmFkaWFsIGRyaWZ0IGluIHZlbG9jaXR5XG4gICAgICBkLnZlbC5hZGRTY2FsZWRWZWN0b3IoZC5kaXIsIC1kLnZlbC5kb3QoZC5kaXIpKTtcbiAgICAgIGQuZGlyLmFkZFNjYWxlZFZlY3RvcihkLnZlbCwgZHQpLm5vcm1hbGl6ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRCb25kRG9tYWlucygpOiBEb21haW5bXSB7XG4gICAgcmV0dXJuIHRoaXMuZG9tYWlucy5maWx0ZXIoKGQpID0+IGQudHlwZSA9PT0gJ2JvbmQnKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBdmVyYWdlQm9uZEFuZ2xlRGVnKCk6IG51bWJlciB7XG4gICAgY29uc3QgYm9uZHMgPSB0aGlzLmdldEJvbmREb21haW5zKCk7XG4gICAgaWYgKGJvbmRzLmxlbmd0aCA8IDIpIHJldHVybiAwO1xuICAgIGxldCBzdW0gPSAwO1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBib25kcy5sZW5ndGg7IGkrKykge1xuICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgYm9uZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY29uc3QgZG90ID0gVEhSRUUuTWF0aFV0aWxzLmNsYW1wKGJvbmRzW2ldLmRpci5kb3QoYm9uZHNbal0uZGlyKSwgLTEsIDEpO1xuICAgICAgICBzdW0gKz0gTWF0aC5hY29zKGRvdCkgKiBSQUQyREVHO1xuICAgICAgICBjb3VudCsrO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY291bnQgPiAwID8gc3VtIC8gY291bnQgOiAwO1xuICB9XG59XG5cbmZ1bmN0aW9uIGdldFBlcm11dGF0aW9ucyhuOiBudW1iZXIpOiBudW1iZXJbXVtdIHtcbiAgaWYgKG4gPD0gMSkgcmV0dXJuIFtbMF1dO1xuICBjb25zdCByZXM6IG51bWJlcltdW10gPSBbXTtcbiAgY29uc3QgdXNlZCA9IG5ldyBBcnJheTxib29sZWFuPihuKS5maWxsKGZhbHNlKTtcbiAgY29uc3QgY3VyOiBudW1iZXJbXSA9IFtdO1xuICBmdW5jdGlvbiBiYWNrdHJhY2soKSB7XG4gICAgaWYgKGN1ci5sZW5ndGggPT09IG4pIHtcbiAgICAgIHJlcy5wdXNoKFsuLi5jdXJdKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGlmICghdXNlZFtpXSkge1xuICAgICAgICB1c2VkW2ldID0gdHJ1ZTtcbiAgICAgICAgY3VyLnB1c2goaSk7XG4gICAgICAgIGJhY2t0cmFjaygpO1xuICAgICAgICBjdXIucG9wKCk7XG4gICAgICAgIHVzZWRbaV0gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgYmFja3RyYWNrKCk7XG4gIHJldHVybiByZXM7XG59XG5cbmNvbnN0IFBFUk1fQ0FDSEU6IFJlY29yZDxudW1iZXIsIG51bWJlcltdW10+ID0ge1xuICAxOiBnZXRQZXJtdXRhdGlvbnMoMSksXG4gIDI6IGdldFBlcm11dGF0aW9ucygyKSxcbiAgMzogZ2V0UGVybXV0YXRpb25zKDMpLFxuICA0OiBnZXRQZXJtdXRhdGlvbnMoNCksXG59O1xuXG5leHBvcnQgY29uc3QgQUxJR05fVE9MRVJBTkNFX0RFRyA9IDIyLjA7XG5cbi8qKlxuICogRXZhbHVhdGVzIHdoZXRoZXIgdGhlIHBsYXllcidzIGN1cnJlbnQgbW9sZWN1bGUgZ2VvbWV0cnkgYW5kIDNEIHdvcmxkIG9yaWVudGF0aW9uXG4gKiBtYXRjaCB0aGUgbG9jayBnYXRlJ3MgdGFyZ2V0IGN1dG91dCBkaXJlY3Rpb25zLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVHYXRlQWxpZ25tZW50KFxuICBwbGF5ZXJCb25kQ291bnQ6IG51bWJlcixcbiAgcGxheWVyTG9uZUNvdW50OiBudW1iZXIsXG4gIHRhcmdldEJvbmRDb3VudDogbnVtYmVyLFxuICB0YXJnZXRMb25lQ291bnQ6IG51bWJlcixcbiAgcGxheWVyV29ybGRCb25kRGlyczogVEhSRUUuVmVjdG9yM1tdLFxuICBnYXRlV29ybGRUYXJnZXREaXJzOiBUSFJFRS5WZWN0b3IzW11cbik6IEFsaWdubWVudFJlc3VsdCB7XG4gIGNvbnN0IGdlb21ldHJ5TWF0Y2hlcyA9XG4gICAgcGxheWVyQm9uZENvdW50ID09PSB0YXJnZXRCb25kQ291bnQgJiYgcGxheWVyTG9uZUNvdW50ID09PSB0YXJnZXRMb25lQ291bnQ7XG5cbiAgaWYgKCFnZW9tZXRyeU1hdGNoZXMgfHwgcGxheWVyV29ybGRCb25kRGlycy5sZW5ndGggPT09IDAgfHwgcGxheWVyV29ybGRCb25kRGlycy5sZW5ndGggIT09IGdhdGVXb3JsZFRhcmdldERpcnMubGVuZ3RoKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG1heEVycm9yRGVnOiAxODAsXG4gICAgICBhdmdFcnJvckRlZzogMTgwLFxuICAgICAgYWxpZ25tZW50MDE6IDAsXG4gICAgICBnZW9tZXRyeU1hdGNoZXMsXG4gICAgICBpc0FsaWduZWQ6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBjb25zdCBuID0gcGxheWVyV29ybGRCb25kRGlycy5sZW5ndGg7XG4gIGNvbnN0IHBlcm1zID0gUEVSTV9DQUNIRVtuXSA/PyBnZXRQZXJtdXRhdGlvbnMobik7XG4gIGxldCBiZXN0TWF4RXJyID0gMTgwO1xuICBsZXQgYmVzdEF2Z0VyciA9IDE4MDtcblxuICBmb3IgKGNvbnN0IHBlcm0gb2YgcGVybXMpIHtcbiAgICBsZXQgbWF4RXJyID0gMDtcbiAgICBsZXQgc3VtRXJyID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgZG90ID0gVEhSRUUuTWF0aFV0aWxzLmNsYW1wKHBsYXllcldvcmxkQm9uZERpcnNbaV0uZG90KGdhdGVXb3JsZFRhcmdldERpcnNbcGVybVtpXV0pLCAtMSwgMSk7XG4gICAgICBjb25zdCBlcnIgPSBNYXRoLmFjb3MoZG90KSAqIFJBRDJERUc7XG4gICAgICBpZiAoZXJyID4gbWF4RXJyKSBtYXhFcnIgPSBlcnI7XG4gICAgICBzdW1FcnIgKz0gZXJyO1xuICAgIH1cbiAgICBpZiAobWF4RXJyIDwgYmVzdE1heEVycikge1xuICAgICAgYmVzdE1heEVyciA9IG1heEVycjtcbiAgICAgIGJlc3RBdmdFcnIgPSBzdW1FcnIgLyBuO1xuICAgIH1cbiAgfVxuXG4gIC8vIFNtb290aCAwLi4xIGFsaWdubWVudCBzY29yZSAoMS4wIHdoZW4gPD0gNiBkZWcsIDAuMCB3aGVuID49IDcwIGRlZylcbiAgY29uc3QgYWxpZ25tZW50MDEgPSBUSFJFRS5NYXRoVXRpbHMuY2xhbXAoMSAtIChiZXN0TWF4RXJyIC0gNikgLyA2NCwgMCwgMSk7XG4gIGNvbnN0IGlzQWxpZ25lZCA9IGdlb21ldHJ5TWF0Y2hlcyAmJiBiZXN0TWF4RXJyIDw9IEFMSUdOX1RPTEVSQU5DRV9ERUc7XG5cbiAgcmV0dXJuIHtcbiAgICBtYXhFcnJvckRlZzogYmVzdE1heEVycixcbiAgICBhdmdFcnJvckRlZzogYmVzdEF2Z0VycixcbiAgICBhbGlnbm1lbnQwMSxcbiAgICBnZW9tZXRyeU1hdGNoZXMsXG4gICAgaXNBbGlnbmVkLFxuICB9O1xufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB0eXBlIHsgRG9tYWluIH0gZnJvbSAnLi92c2Vwcic7XG5cbmV4cG9ydCBjb25zdCBCT05EX0xFTkdUSCA9IDEuNDg7XG5leHBvcnQgY29uc3QgTU9MRUNVTEVfQ0VOVEVSX1kgPSAyLjA1O1xuXG5pbnRlcmZhY2UgQm9uZFNsb3Qge1xuICBncm91cDogVEhSRUUuR3JvdXA7XG4gIHN0aWNrOiBUSFJFRS5NZXNoO1xuICBhdG9tOiBUSFJFRS5NZXNoO1xuICBjb2xsYXI6IFRIUkVFLk1lc2g7XG59XG5cbmludGVyZmFjZSBMb25lUGFpclNsb3Qge1xuICBncm91cDogVEhSRUUuR3JvdXA7XG4gIGxvYmU6IFRIUkVFLk1lc2g7XG4gIGUxOiBUSFJFRS5NZXNoO1xuICBlMjogVEhSRUUuTWVzaDtcbn1cblxuaW50ZXJmYWNlIEFuZ2xlQXJjU2xvdCB7XG4gIG1lc2g6IFRIUkVFLk1lc2g7XG4gIHBvc2l0aW9uczogRmxvYXQzMkFycmF5O1xuICBtaWRwb2ludFdvcmxkOiBUSFJFRS5WZWN0b3IzO1xuICBhbmdsZURlZzogbnVtYmVyO1xuICBhY3RpdmU6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTaGF0dGVyUGFydGljbGUge1xuICBtZXNoOiBUSFJFRS5NZXNoO1xuICB2ZWw6IFRIUkVFLlZlY3RvcjM7XG4gIHJvdFZlbDogVEhSRUUuVmVjdG9yMztcbiAgbGlmZTogbnVtYmVyO1xuICBhY3RpdmU6IGJvb2xlYW47XG59XG5cbmNvbnN0IEFSQ19TRUdNRU5UUyA9IDI0O1xuY29uc3QgVVAgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCAxLCAwKTtcblxuZXhwb3J0IGNsYXNzIE1vbGVjdWxlVmlldyB7XG4gIHB1YmxpYyByZWFkb25seSByb290ID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHB1YmxpYyByZWFkb25seSBzaGF0dGVyR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcblxuICBwcml2YXRlIGNlbnRyYWxNZXNoOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGNlbnRyYWxNYXQ6IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsO1xuICBwcml2YXRlIGJvbmRTbG90czogQm9uZFNsb3RbXSA9IFtdO1xuICBwcml2YXRlIGxvbmVTbG90czogTG9uZVBhaXJTbG90W10gPSBbXTtcbiAgcHJpdmF0ZSBhcmNTbG90czogQW5nbGVBcmNTbG90W10gPSBbXTtcbiAgcHJpdmF0ZSBzaGF0dGVyUGFydGljbGVzOiBTaGF0dGVyUGFydGljbGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgdG1wUXVhdCA9IG5ldyBUSFJFRS5RdWF0ZXJuaW9uKCk7XG4gIHByaXZhdGUgdG1wVjEgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICBwcml2YXRlIHRtcFYyID0gbmV3IFRIUkVFLlZlY3RvcjMoKTtcbiAgcHJpdmF0ZSB0bXBNaWQgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICBwcml2YXRlIHRtcEF4aXMgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBUSFJFRS5TY2VuZSkge1xuICAgIHRoaXMucm9vdC5wb3NpdGlvbi5zZXQoMCwgTU9MRUNVTEVfQ0VOVEVSX1ksIDApO1xuICAgIHNjZW5lLmFkZCh0aGlzLnJvb3QpO1xuICAgIHNjZW5lLmFkZCh0aGlzLnNoYXR0ZXJHcm91cCk7XG5cbiAgICAvLyBHbG9zc3kgY2xheSBjZW50cmFsIGF0b21cbiAgICB0aGlzLmNlbnRyYWxNYXQgPSBuZXcgVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4Mzg0YjYxLFxuICAgICAgcm91Z2huZXNzOiAwLjIyLFxuICAgICAgbWV0YWxuZXNzOiAwLjA1LFxuICAgICAgY2xlYXJjb2F0OiAwLjk1LFxuICAgICAgY2xlYXJjb2F0Um91Z2huZXNzOiAwLjEyLFxuICAgIH0pO1xuICAgIGNvbnN0IGNlbnRyYWxHZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMC40OCwgMzYsIDI4KTtcbiAgICB0aGlzLmNlbnRyYWxNZXNoID0gbmV3IFRIUkVFLk1lc2goY2VudHJhbEdlbywgdGhpcy5jZW50cmFsTWF0KTtcbiAgICB0aGlzLmNlbnRyYWxNZXNoLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuY2VudHJhbE1lc2gucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5yb290LmFkZCh0aGlzLmNlbnRyYWxNZXNoKTtcblxuICAgIC8vIFNoYXJlZCBtYXRlcmlhbHMgZm9yIGJvbmRpbmcgYXRvbXMgJiBzdGlja3NcbiAgICBjb25zdCBib25kQXRvbU1hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhlYTVmNDgsXG4gICAgICByb3VnaG5lc3M6IDAuMixcbiAgICAgIG1ldGFsbmVzczogMC4wNCxcbiAgICAgIGNsZWFyY29hdDogMS4wLFxuICAgICAgY2xlYXJjb2F0Um91Z2huZXNzOiAwLjEsXG4gICAgfSk7XG4gICAgY29uc3Qgc3RpY2tNYXQgPSBuZXcgVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4ZjRmN2ZiLFxuICAgICAgcm91Z2huZXNzOiAwLjE4LFxuICAgICAgbWV0YWxuZXNzOiAwLjEyLFxuICAgICAgY2xlYXJjb2F0OiAwLjg1LFxuICAgICAgY2xlYXJjb2F0Um91Z2huZXNzOiAwLjE1LFxuICAgIH0pO1xuICAgIGNvbnN0IGNvbGxhck1hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHg5YWIwYzgsXG4gICAgICByb3VnaG5lc3M6IDAuMjUsXG4gICAgICBtZXRhbG5lc3M6IDAuNSxcbiAgICAgIGNsZWFyY29hdDogMC41LFxuICAgIH0pO1xuXG4gICAgY29uc3QgbGlnYW5kR2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDAuMzUsIDMyLCAyNCk7XG4gICAgY29uc3Qgc3RpY2tHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjExLCAwLjExLCBCT05EX0xFTkdUSCwgMjApO1xuICAgIGNvbnN0IGNvbGxhckdlbyA9IG5ldyBUSFJFRS5Ub3J1c0dlb21ldHJ5KDAuMTQsIDAuMDMsIDEyLCAyNCk7XG5cbiAgICAvLyBQcmUtYWxsb2NhdGUgNCBib25kaW5nIGF0b20gc2xvdHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgZ3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICAgIGNvbnN0IHN0aWNrID0gbmV3IFRIUkVFLk1lc2goc3RpY2tHZW8sIHN0aWNrTWF0KTtcbiAgICAgIHN0aWNrLnBvc2l0aW9uLnkgPSBCT05EX0xFTkdUSCAqIDAuNTtcbiAgICAgIHN0aWNrLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgc3RpY2sucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICBncm91cC5hZGQoc3RpY2spO1xuXG4gICAgICBjb25zdCBjb2xsYXIgPSBuZXcgVEhSRUUuTWVzaChjb2xsYXJHZW8sIGNvbGxhck1hdCk7XG4gICAgICBjb2xsYXIucm90YXRpb24ueCA9IE1hdGguUEkgKiAwLjU7XG4gICAgICBjb2xsYXIucG9zaXRpb24ueSA9IDAuNDg7XG4gICAgICBncm91cC5hZGQoY29sbGFyKTtcblxuICAgICAgY29uc3QgYXRvbSA9IG5ldyBUSFJFRS5NZXNoKGxpZ2FuZEdlbywgYm9uZEF0b21NYXQpO1xuICAgICAgYXRvbS5wb3NpdGlvbi55ID0gQk9ORF9MRU5HVEg7XG4gICAgICBhdG9tLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgYXRvbS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIGdyb3VwLmFkZChhdG9tKTtcblxuICAgICAgZ3JvdXAudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5yb290LmFkZChncm91cCk7XG4gICAgICB0aGlzLmJvbmRTbG90cy5wdXNoKHsgZ3JvdXAsIHN0aWNrLCBhdG9tLCBjb2xsYXIgfSk7XG4gICAgfVxuXG4gICAgLy8gU2hhcmVkIG1hdGVyaWFscyBmb3IgdHJhbnNsdWNlbnQgZnJvc3RlZC1nbGFzcyBsb25lIHBhaXIgbG9iZXNcbiAgICBjb25zdCBsb25lTG9iZU1hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHg4YjZlZjMsXG4gICAgICBlbWlzc2l2ZTogMHg0YjJlYjgsXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC4zNCxcbiAgICAgIHJvdWdobmVzczogMC4xMixcbiAgICAgIG1ldGFsbmVzczogMC4wLFxuICAgICAgY2xlYXJjb2F0OiAxLjAsXG4gICAgICBjbGVhcmNvYXRSb3VnaG5lc3M6IDAuMDgsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuNDIsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICBjb25zdCBlbGVjdHJvbk1hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhlYWUyZmYsXG4gICAgICBlbWlzc2l2ZTogMHg5ZTdiZmYsXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMS4yLFxuICAgICAgcm91Z2huZXNzOiAwLjEsXG4gICAgICBjbGVhcmNvYXQ6IDEuMCxcbiAgICB9KTtcblxuICAgIC8vIFNjdWxwdGVkIHBlYXIvb3JiaXRhbCBsb2JlIGdlb21ldHJ5IChsYXRoZSlcbiAgICBjb25zdCBsb2JlUG9pbnRzOiBUSFJFRS5WZWN0b3IyW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAxNjsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIDE2O1xuICAgICAgY29uc3QgeSA9IDAuMjIgKyB0ICogMS4xMjtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLnNpbihNYXRoLnBvdyh0LCAwLjY1KSAqIE1hdGguUEkpICogKDAuMTQgKyAwLjM4ICogdCk7XG4gICAgICBsb2JlUG9pbnRzLnB1c2gobmV3IFRIUkVFLlZlY3RvcjIoTWF0aC5tYXgoMC4wMDQsIHIpLCB5KSk7XG4gICAgfVxuICAgIGNvbnN0IGxvYmVHZW8gPSBuZXcgVEhSRUUuTGF0aGVHZW9tZXRyeShsb2JlUG9pbnRzLCAyOCk7XG4gICAgY29uc3QgZWxlY3Ryb25HZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMC4wOTUsIDE2LCAxMik7XG5cbiAgICAvLyBQcmUtYWxsb2NhdGUgMiBsb25lIHBhaXIgc2xvdHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgZ3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICAgIGNvbnN0IGxvYmUgPSBuZXcgVEhSRUUuTWVzaChsb2JlR2VvLCBsb25lTG9iZU1hdCk7XG4gICAgICBncm91cC5hZGQobG9iZSk7XG5cbiAgICAgIGNvbnN0IGUxID0gbmV3IFRIUkVFLk1lc2goZWxlY3Ryb25HZW8sIGVsZWN0cm9uTWF0KTtcbiAgICAgIGUxLnBvc2l0aW9uLnNldCgwLjE0LCAwLjkyLCAwKTtcbiAgICAgIGdyb3VwLmFkZChlMSk7XG5cbiAgICAgIGNvbnN0IGUyID0gbmV3IFRIUkVFLk1lc2goZWxlY3Ryb25HZW8sIGVsZWN0cm9uTWF0KTtcbiAgICAgIGUyLnBvc2l0aW9uLnNldCgtMC4xNCwgMC45MiwgMCk7XG4gICAgICBncm91cC5hZGQoZTIpO1xuXG4gICAgICBncm91cC52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLnJvb3QuYWRkKGdyb3VwKTtcbiAgICAgIHRoaXMubG9uZVNsb3RzLnB1c2goeyBncm91cCwgbG9iZSwgZTEsIGUyIH0pO1xuICAgIH1cblxuICAgIC8vIFByZS1hbGxvY2F0ZSAzIGNyaXNwIDNEIHJpYmJvbiBhbmdsZSBhcmNzXG4gICAgY29uc3QgYXJjTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDBkOWNhOCxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC44OCxcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICBjb25zdCBhcmNJbmRpY2VzOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IHMgPSAwOyBzIDwgQVJDX1NFR01FTlRTOyBzKyspIHtcbiAgICAgIGNvbnN0IGEgPSBzICogMjtcbiAgICAgIGNvbnN0IGIgPSBhICsgMTtcbiAgICAgIGNvbnN0IGMgPSBhICsgMjtcbiAgICAgIGNvbnN0IGQgPSBhICsgMztcbiAgICAgIGFyY0luZGljZXMucHVzaChhLCBiLCBjLCBiLCBkLCBjKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHBvc2l0aW9ucyA9IG5ldyBGbG9hdDMyQXJyYXkoKEFSQ19TRUdNRU5UUyArIDEpICogMiAqIDMpO1xuICAgICAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgICBnZW8uc2V0QXR0cmlidXRlKCdwb3NpdGlvbicsIG5ldyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGUocG9zaXRpb25zLCAzKSk7XG4gICAgICBnZW8uc2V0SW5kZXgoYXJjSW5kaWNlcyk7XG4gICAgICBjb25zdCBtZXNoID0gbmV3IFRIUkVFLk1lc2goZ2VvLCBhcmNNYXQpO1xuICAgICAgbWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLnJvb3QuYWRkKG1lc2gpO1xuICAgICAgdGhpcy5hcmNTbG90cy5wdXNoKHtcbiAgICAgICAgbWVzaCxcbiAgICAgICAgcG9zaXRpb25zLFxuICAgICAgICBtaWRwb2ludFdvcmxkOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgICAgICBhbmdsZURlZzogMCxcbiAgICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFByZS1hbGxvY2F0ZSBzaGF0dGVyIHBhcnRpY2xlIHBvb2wgKGNsYXkgc3BoZXJlcyArIGdsYXNzIHNoYXJkcylcbiAgICBjb25zdCBzaGFyZEdlbyA9IG5ldyBUSFJFRS5PY3RhaGVkcm9uR2VvbWV0cnkoMC4xNCwgMCk7XG4gICAgY29uc3QgY2xheVNoYXJkR2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDAuMTMsIDEyLCAxMCk7XG4gICAgY29uc3Qgc2hhcmRNYXRzID0gW1xuICAgICAgYm9uZEF0b21NYXQsXG4gICAgICBzdGlja01hdCxcbiAgICAgIHRoaXMuY2VudHJhbE1hdCxcbiAgICAgIG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweDliN2ZmNSxcbiAgICAgICAgcm91Z2huZXNzOiAwLjE0LFxuICAgICAgICBjbGVhcmNvYXQ6IDEuMCxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IDAuNzIsXG4gICAgICB9KSxcbiAgICBdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICBjb25zdCBtYXQgPSBzaGFyZE1hdHNbaSAlIHNoYXJkTWF0cy5sZW5ndGhdO1xuICAgICAgY29uc3QgZ2VvID0gaSAlIDIgPT09IDAgPyBjbGF5U2hhcmRHZW8gOiBzaGFyZEdlbztcbiAgICAgIGNvbnN0IG1lc2ggPSBuZXcgVEhSRUUuTWVzaChnZW8sIG1hdCk7XG4gICAgICBtZXNoLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgbWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLnNoYXR0ZXJHcm91cC5hZGQobWVzaCk7XG4gICAgICB0aGlzLnNoYXR0ZXJQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIG1lc2gsXG4gICAgICAgIHZlbDogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICAgICAgcm90VmVsOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldENlbnRyYWxDb2xvcihoZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2VudHJhbE1hdC5jb2xvci5zZXRIZXgoaGV4KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRWaXNpYmxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QudmlzaWJsZSA9IHZpc2libGU7XG4gIH1cblxuICBwdWJsaWMgc3luY0RvbWFpbnMoZG9tYWluczogRG9tYWluW10sIGVsYXBzZWRUaW1lOiBudW1iZXIpOiBBbmdsZUFyY1Nsb3RbXSB7XG4gICAgbGV0IGJJZHggPSAwO1xuICAgIGxldCBsSWR4ID0gMDtcbiAgICBjb25zdCBhY3RpdmVCb25kRGlyczogVEhSRUUuVmVjdG9yM1tdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGQgb2YgZG9tYWlucykge1xuICAgICAgaWYgKGQudHlwZSA9PT0gJ2JvbmQnICYmIGJJZHggPCB0aGlzLmJvbmRTbG90cy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuYm9uZFNsb3RzW2JJZHgrK107XG4gICAgICAgIHNsb3QuZ3JvdXAudmlzaWJsZSA9IHRydWU7XG4gICAgICAgIHRoaXMudG1wUXVhdC5zZXRGcm9tVW5pdFZlY3RvcnMoVVAsIGQuZGlyKTtcbiAgICAgICAgc2xvdC5ncm91cC5xdWF0ZXJuaW9uLmNvcHkodGhpcy50bXBRdWF0KTtcbiAgICAgICAgY29uc3QgcyA9IE1hdGgubWF4KDAuMDUsIGQuc2NhbGUpO1xuICAgICAgICBzbG90Lmdyb3VwLnNjYWxlLnNldChzLCBzLCBzKTtcbiAgICAgICAgYWN0aXZlQm9uZERpcnMucHVzaChkLmRpcik7XG4gICAgICB9IGVsc2UgaWYgKGQudHlwZSA9PT0gJ2xvbmUnICYmIGxJZHggPCB0aGlzLmxvbmVTbG90cy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMubG9uZVNsb3RzW2xJZHgrK107XG4gICAgICAgIHNsb3QuZ3JvdXAudmlzaWJsZSA9IHRydWU7XG4gICAgICAgIHRoaXMudG1wUXVhdC5zZXRGcm9tVW5pdFZlY3RvcnMoVVAsIGQuZGlyKTtcbiAgICAgICAgc2xvdC5ncm91cC5xdWF0ZXJuaW9uLmNvcHkodGhpcy50bXBRdWF0KTtcbiAgICAgICAgY29uc3QgcyA9IE1hdGgubWF4KDAuMDUsIGQuc2NhbGUpO1xuICAgICAgICBzbG90Lmdyb3VwLnNjYWxlLnNldChzLCBzLCBzKTtcblxuICAgICAgICAvLyBPcmJpdCB0aGUgdHdvIGVsZWN0cm9uIHBlYXJscyBzb2Z0bHkgaW5zaWRlIHRoZSBnbGFzcyBsb2JlXG4gICAgICAgIGNvbnN0IG9yYml0QW5nID0gZWxhcHNlZFRpbWUgKiAyLjggKyBsSWR4ICogMS45O1xuICAgICAgICBjb25zdCByeCA9IE1hdGguY29zKG9yYml0QW5nKSAqIDAuMTQ7XG4gICAgICAgIGNvbnN0IHJ6ID0gTWF0aC5zaW4ob3JiaXRBbmcpICogMC4xNDtcbiAgICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4oZWxhcHNlZFRpbWUgKiAzLjUgKyBsSWR4KSAqIDAuMDM7XG4gICAgICAgIHNsb3QuZTEucG9zaXRpb24uc2V0KHJ4LCAwLjkyICsgYm9iLCByeik7XG4gICAgICAgIHNsb3QuZTIucG9zaXRpb24uc2V0KC1yeCwgMC45MiAtIGJvYiwgLXJ6KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gYklkeDsgaSA8IHRoaXMuYm9uZFNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLmJvbmRTbG90c1tpXS5ncm91cC52aXNpYmxlID0gZmFsc2U7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSBsSWR4OyBpIDwgdGhpcy5sb25lU2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMubG9uZVNsb3RzW2ldLmdyb3VwLnZpc2libGUgPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgM0QgYW5nbGUgYXJjcyBiZXR3ZWVuIHJlcHJlc2VudGF0aXZlIGJvbmQgcGFpcnNcbiAgICBjb25zdCBwYWlyczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXTtcbiAgICBpZiAoYWN0aXZlQm9uZERpcnMubGVuZ3RoID09PSAyKSB7XG4gICAgICBwYWlycy5wdXNoKFswLCAxXSk7XG4gICAgfSBlbHNlIGlmIChhY3RpdmVCb25kRGlycy5sZW5ndGggPT09IDMpIHtcbiAgICAgIHBhaXJzLnB1c2goWzAsIDFdLCBbMSwgMl0pO1xuICAgIH0gZWxzZSBpZiAoYWN0aXZlQm9uZERpcnMubGVuZ3RoID49IDQpIHtcbiAgICAgIHBhaXJzLnB1c2goWzAsIDFdLCBbMiwgM10pO1xuICAgIH1cblxuICAgIHRoaXMucm9vdC51cGRhdGVNYXRyaXhXb3JsZCh0cnVlKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5hcmNTbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuYXJjU2xvdHNbaV07XG4gICAgICBpZiAoaSA8IHBhaXJzLmxlbmd0aCAmJiB0aGlzLnJvb3QudmlzaWJsZSkge1xuICAgICAgICBjb25zdCBbYUlkeCwgYklkeFBhaXJdID0gcGFpcnNbaV07XG4gICAgICAgIGNvbnN0IGEgPSBhY3RpdmVCb25kRGlyc1thSWR4XTtcbiAgICAgICAgY29uc3QgYiA9IGFjdGl2ZUJvbmREaXJzW2JJZHhQYWlyXTtcbiAgICAgICAgY29uc3QgZG90ID0gVEhSRUUuTWF0aFV0aWxzLmNsYW1wKGEuZG90KGIpLCAtMSwgMSk7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gTWF0aC5hY29zKGRvdCk7XG4gICAgICAgIGNvbnN0IGFuZ2xlRGVnID0gKHRoZXRhICogMTgwKSAvIE1hdGguUEk7XG5cbiAgICAgICAgLy8gQnVpbGQgY2xlYW4gYXJjIHBsYW5lIGV2ZW4gYXQgMTgwXHUwMEIwXG4gICAgICAgIHRoaXMudG1wQXhpcy5jcm9zc1ZlY3RvcnMoYSwgYik7XG4gICAgICAgIGlmICh0aGlzLnRtcEF4aXMubGVuZ3RoU3EoKSA8IDFlLTQpIHtcbiAgICAgICAgICB0aGlzLnRtcEF4aXMuc2V0KDAsIDAsIDEpO1xuICAgICAgICAgIGlmIChNYXRoLmFicyhhLmRvdCh0aGlzLnRtcEF4aXMpKSA+IDAuOTUpIHRoaXMudG1wQXhpcy5zZXQoMCwgMSwgMCk7XG4gICAgICAgICAgdGhpcy50bXBBeGlzLmNyb3NzVmVjdG9ycyhhLCB0aGlzLnRtcEF4aXMpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudG1wQXhpcy5ub3JtYWxpemUoKTtcblxuICAgICAgICBjb25zdCBySW5uZXIgPSAwLjg0O1xuICAgICAgICBjb25zdCByT3V0ZXIgPSAwLjkyO1xuICAgICAgICBjb25zdCBwb3NBcnIgPSBzbG90LnBvc2l0aW9ucztcbiAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPD0gQVJDX1NFR01FTlRTOyBzKyspIHtcbiAgICAgICAgICBjb25zdCBmcmFjID0gcyAvIEFSQ19TRUdNRU5UUztcbiAgICAgICAgICBjb25zdCByb3RBbmcgPSBmcmFjICogdGhldGE7XG4gICAgICAgICAgdGhpcy50bXBWMS5jb3B5KGEpLmFwcGx5QXhpc0FuZ2xlKHRoaXMudG1wQXhpcywgcm90QW5nKTtcbiAgICAgICAgICBjb25zdCBiYXNlID0gcyAqIDY7XG4gICAgICAgICAgcG9zQXJyW2Jhc2VdID0gdGhpcy50bXBWMS54ICogcklubmVyO1xuICAgICAgICAgIHBvc0FycltiYXNlICsgMV0gPSB0aGlzLnRtcFYxLnkgKiBySW5uZXI7XG4gICAgICAgICAgcG9zQXJyW2Jhc2UgKyAyXSA9IHRoaXMudG1wVjEueiAqIHJJbm5lcjtcbiAgICAgICAgICBwb3NBcnJbYmFzZSArIDNdID0gdGhpcy50bXBWMS54ICogck91dGVyO1xuICAgICAgICAgIHBvc0FycltiYXNlICsgNF0gPSB0aGlzLnRtcFYxLnkgKiByT3V0ZXI7XG4gICAgICAgICAgcG9zQXJyW2Jhc2UgKyA1XSA9IHRoaXMudG1wVjEueiAqIHJPdXRlcjtcbiAgICAgICAgICBpZiAocyA9PT0gTWF0aC5mbG9vcihBUkNfU0VHTUVOVFMgLyAyKSkge1xuICAgICAgICAgICAgdGhpcy50bXBNaWQuY29weSh0aGlzLnRtcFYxKS5tdWx0aXBseVNjYWxhcigxLjA4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgc2xvdC5tZXNoLmdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb24ubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgICAgICBzbG90Lm1lc2gudmlzaWJsZSA9IHRydWU7XG4gICAgICAgIHNsb3QuYW5nbGVEZWcgPSBhbmdsZURlZztcbiAgICAgICAgc2xvdC5taWRwb2ludFdvcmxkLmNvcHkodGhpcy50bXBNaWQpLmFwcGx5TWF0cml4NCh0aGlzLnJvb3QubWF0cml4V29ybGQpO1xuICAgICAgICBzbG90LmFjdGl2ZSA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzbG90Lm1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICBzbG90LmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB0aGlzLmFyY1Nsb3RzO1xuICB9XG5cbiAgcHVibGljIGdldFdvcmxkQm9uZERpcmVjdGlvbnMoZG9tYWluczogRG9tYWluW10pOiBUSFJFRS5WZWN0b3IzW10ge1xuICAgIHRoaXMucm9vdC51cGRhdGVNYXRyaXhXb3JsZCh0cnVlKTtcbiAgICBjb25zdCBvdXQ6IFRIUkVFLlZlY3RvcjNbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgZCBvZiBkb21haW5zKSB7XG4gICAgICBpZiAoZC50eXBlID09PSAnYm9uZCcpIHtcbiAgICAgICAgY29uc3QgdyA9IGQuZGlyLmNsb25lKCkuYXBwbHlRdWF0ZXJuaW9uKHRoaXMucm9vdC5xdWF0ZXJuaW9uKS5ub3JtYWxpemUoKTtcbiAgICAgICAgb3V0LnB1c2godyk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNoYXR0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yb290LnZpc2libGUgPSBmYWxzZTtcbiAgICBjb25zdCBjZW50ZXIgPSB0aGlzLnJvb3QucG9zaXRpb247XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNoYXR0ZXJQYXJ0aWNsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNoYXR0ZXJQYXJ0aWNsZXNbaV07XG4gICAgICBwLmFjdGl2ZSA9IHRydWU7XG4gICAgICBwLmxpZmUgPSAxLjA1O1xuICAgICAgcC5tZXNoLnZpc2libGUgPSB0cnVlO1xuICAgICAgcC5tZXNoLnNjYWxlLnNldFNjYWxhcigwLjg1ICsgKGkgJSA1KSAqIDAuMTQpO1xuXG4gICAgICBjb25zdCB0aGV0YSA9IChpICogMi4zOTk5NikgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3QgcGhpID0gTWF0aC5hY29zKDEgLSAoMiAqIChpICsgMC41KSkgLyB0aGlzLnNoYXR0ZXJQYXJ0aWNsZXMubGVuZ3RoKTtcbiAgICAgIGNvbnN0IGRpclggPSBNYXRoLnNpbihwaGkpICogTWF0aC5jb3ModGhldGEpO1xuICAgICAgY29uc3QgZGlyWSA9IE1hdGguY29zKHBoaSk7XG4gICAgICBjb25zdCBkaXJaID0gTWF0aC5zaW4ocGhpKSAqIE1hdGguc2luKHRoZXRhKTtcblxuICAgICAgcC5tZXNoLnBvc2l0aW9uLnNldChcbiAgICAgICAgY2VudGVyLnggKyBkaXJYICogMC40NSxcbiAgICAgICAgY2VudGVyLnkgKyBkaXJZICogMC40NSxcbiAgICAgICAgY2VudGVyLnogKyBkaXJaICogMC40NVxuICAgICAgKTtcbiAgICAgIGNvbnN0IHNwZWVkID0gMy4yICsgKGkgJSA3KSAqIDAuNjU7XG4gICAgICBwLnZlbC5zZXQoZGlyWCAqIHNwZWVkLCBkaXJZICogc3BlZWQgKyAyLjEsIGRpclogKiBzcGVlZCArIDEuNCk7XG4gICAgICBwLnJvdFZlbC5zZXQoKGkgJSAzKSAqIDQgLSA0LCAoaSAlIDUpICogMyAtIDYsIChpICUgNCkgKiA0IC0gNik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZVNoYXR0ZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNoYXR0ZXJQYXJ0aWNsZXMpIHtcbiAgICAgIGlmICghcC5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHAuYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHAubWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52ZWwueSAtPSAxMy41ICogZHQ7XG4gICAgICBwLm1lc2gucG9zaXRpb24uYWRkU2NhbGVkVmVjdG9yKHAudmVsLCBkdCk7XG4gICAgICBpZiAocC5tZXNoLnBvc2l0aW9uLnkgPCAwLjE0KSB7XG4gICAgICAgIHAubWVzaC5wb3NpdGlvbi55ID0gMC4xNDtcbiAgICAgICAgcC52ZWwueSA9IE1hdGguYWJzKHAudmVsLnkpICogMC40ODtcbiAgICAgICAgcC52ZWwueCAqPSAwLjgyO1xuICAgICAgICBwLnZlbC56ICo9IDAuODI7XG4gICAgICB9XG4gICAgICBwLm1lc2gucm90YXRpb24ueCArPSBwLnJvdFZlbC54ICogZHQ7XG4gICAgICBwLm1lc2gucm90YXRpb24ueSArPSBwLnJvdFZlbC55ICogZHQ7XG4gICAgICBwLm1lc2gucm90YXRpb24ueiArPSBwLnJvdFZlbC56ICogZHQ7XG4gICAgICBjb25zdCBzaHJpbmsgPSBUSFJFRS5NYXRoVXRpbHMuY2xhbXAocC5saWZlIC8gMC4zNSwgMCwgMSk7XG4gICAgICBwLm1lc2guc2NhbGUuc2V0U2NhbGFyKHNocmluayk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgQk9ORF9MRU5HVEgsIE1PTEVDVUxFX0NFTlRFUl9ZIH0gZnJvbSAnLi9tb2xlY3VsZVZpZXcnO1xuaW1wb3J0IHsgZ2V0SWRlYWxCb25kRGlyZWN0aW9ucyB9IGZyb20gJy4vdnNlcHInO1xuaW1wb3J0IHR5cGUgeyBMZXZlbENvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR0FURV9TVEFSVF9aID0gLTEzLjU7XG5leHBvcnQgY29uc3QgR0FURV9QQVNTX1ogPSA0LjI7XG5cbmNvbnN0IFVQID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMSwgMCk7XG5cbmludGVyZmFjZSBUYXJnZXRBcm1TbG90IHtcbiAgZ3JvdXA6IFRIUkVFLkdyb3VwO1xuICBjaGFubmVsOiBUSFJFRS5NZXNoO1xuICBzb2NrZXRSaW5nOiBUSFJFRS5NZXNoO1xuICBzb2NrZXRDb3JlOiBUSFJFRS5NZXNoO1xufVxuXG5leHBvcnQgY2xhc3MgTG9ja0dhdGVWaWV3IHtcbiAgcHVibGljIHJlYWRvbmx5IHJvb3QgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSByZWFkb25seSB0YXJnZXRHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuXG4gIHByaXZhdGUgc3RhdHVzUmluZ01hdDogVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWw7XG4gIHByaXZhdGUgZ2xhc3NEaXNjTWF0OiBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbDtcbiAgcHJpdmF0ZSBzb2NrZXRNYXQ6IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsO1xuICBwcml2YXRlIGNoYW5uZWxNYXQ6IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsO1xuXG4gIHByaXZhdGUgYXJtU2xvdHM6IFRhcmdldEFybVNsb3RbXSA9IFtdO1xuICBwcml2YXRlIHRhcmdldExvY2FsRGlyczogVEhSRUUuVmVjdG9yM1tdID0gW107XG4gIHByaXZhdGUgZ2F0ZVF1YXQgPSBuZXcgVEhSRUUuUXVhdGVybmlvbigpO1xuICBwcml2YXRlIHRtcFF1YXQgPSBuZXcgVEhSRUUuUXVhdGVybmlvbigpO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBUSFJFRS5TY2VuZSkge1xuICAgIHRoaXMucm9vdC5wb3NpdGlvbi5zZXQoMCwgMCwgR0FURV9TVEFSVF9aKTtcbiAgICBzY2VuZS5hZGQodGhpcy5yb290KTtcblxuICAgIC8vIENlcmFtaWMgYXJjaGl0ZWN0dXJhbCBvdXRlciBnYXRlIGZyYW1lXG4gICAgY29uc3QgY2VyYW1pY01hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhkOWUzZWYsXG4gICAgICByb3VnaG5lc3M6IDAuMjQsXG4gICAgICBtZXRhbG5lc3M6IDAuMDgsXG4gICAgICBjbGVhcmNvYXQ6IDAuODUsXG4gICAgICBjbGVhcmNvYXRSb3VnaG5lc3M6IDAuMTQsXG4gICAgfSk7XG4gICAgY29uc3QgZGFya1RyaW1NYXQgPSBuZXcgVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4MmIzZDUyLFxuICAgICAgcm91Z2huZXNzOiAwLjMsXG4gICAgICBtZXRhbG5lc3M6IDAuNCxcbiAgICAgIGNsZWFyY29hdDogMC40NSxcbiAgICB9KTtcblxuICAgIHRoaXMuc3RhdHVzUmluZ01hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHgxYTdmYzQsXG4gICAgICBlbWlzc2l2ZTogMHgxMDY0YTYsXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC43MixcbiAgICAgIHJvdWdobmVzczogMC4xNixcbiAgICAgIGNsZWFyY29hdDogMS4wLFxuICAgIH0pO1xuXG4gICAgdGhpcy5nbGFzc0Rpc2NNYXQgPSBuZXcgVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4ZDRlYWY4LFxuICAgICAgcm91Z2huZXNzOiAwLjA4LFxuICAgICAgbWV0YWxuZXNzOiAwLjAsXG4gICAgICBjbGVhcmNvYXQ6IDEuMCxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4zLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgIH0pO1xuXG4gICAgLy8gT3V0ZXIgY2VyYW1pYyByaW5nIGFyb3VuZCB0aGUgbW9sZWN1bGUgem9uZVxuICAgIGNvbnN0IG91dGVyUmluZyA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlRvcnVzR2VvbWV0cnkoMi41NSwgMC4xOCwgMjAsIDQ4KSxcbiAgICAgIGNlcmFtaWNNYXRcbiAgICApO1xuICAgIG91dGVyUmluZy5wb3NpdGlvbi55ID0gTU9MRUNVTEVfQ0VOVEVSX1k7XG4gICAgb3V0ZXJSaW5nLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIG91dGVyUmluZy5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLnJvb3QuYWRkKG91dGVyUmluZyk7XG5cbiAgICAvLyBHbG93aW5nIGlubmVyIHN0YXR1cyByaW5nXG4gICAgY29uc3Qgc3RhdHVzUmluZyA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlRvcnVzR2VvbWV0cnkoMi4zNCwgMC4wNjUsIDE2LCA0OCksXG4gICAgICB0aGlzLnN0YXR1c1JpbmdNYXRcbiAgICApO1xuICAgIHN0YXR1c1JpbmcucG9zaXRpb24ueSA9IE1PTEVDVUxFX0NFTlRFUl9ZO1xuICAgIHRoaXMucm9vdC5hZGQoc3RhdHVzUmluZyk7XG5cbiAgICAvLyBGcm9zdGVkIGdsYXNzIGdhdGUgcGFuZVxuICAgIGNvbnN0IGdsYXNzUGFuZSA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjQ1LCAyLjMyLCA0OCksXG4gICAgICB0aGlzLmdsYXNzRGlzY01hdFxuICAgICk7XG4gICAgZ2xhc3NQYW5lLnBvc2l0aW9uLnkgPSBNT0xFQ1VMRV9DRU5URVJfWTtcbiAgICB0aGlzLnJvb3QuYWRkKGdsYXNzUGFuZSk7XG5cbiAgICAvLyBMZWZ0ICYgUmlnaHQgZmxvb3ItZ3JvdW5kZWQgY2VyYW1pYyBnYXRlIHBpbGxhcnNcbiAgICBjb25zdCBwaWxsYXJHZW8gPSBuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC4zOCwgMi4yLCAwLjQ0KTtcbiAgICBjb25zdCBiYXNlRm9vdEdlbyA9IG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjY4LCAwLjE4LCAwLjg1KTtcbiAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgICAgY29uc3QgcGlsbGFyID0gbmV3IFRIUkVFLk1lc2gocGlsbGFyR2VvLCBjZXJhbWljTWF0KTtcbiAgICAgIHBpbGxhci5wb3NpdGlvbi5zZXQoc2lkZSAqIDIuNTgsIDEuMSwgMCk7XG4gICAgICBwaWxsYXIuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICBwaWxsYXIucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICB0aGlzLnJvb3QuYWRkKHBpbGxhcik7XG5cbiAgICAgIGNvbnN0IGZvb3QgPSBuZXcgVEhSRUUuTWVzaChiYXNlRm9vdEdlbywgZGFya1RyaW1NYXQpO1xuICAgICAgZm9vdC5wb3NpdGlvbi5zZXQoc2lkZSAqIDIuNTgsIDAuMDksIDApO1xuICAgICAgZm9vdC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgIGZvb3QucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICB0aGlzLnJvb3QuYWRkKGZvb3QpO1xuICAgIH1cblxuICAgIC8vIDNEIFRhcmdldCBDdXRvdXQgU2lsaG91ZXR0ZSBHcm91cCAob3JpZW50ZWQgdG8gdGhlIGxldmVsJ3MgM0QgdGFyZ2V0IHF1YXRlcm5pb24pXG4gICAgdGhpcy50YXJnZXRHcm91cC5wb3NpdGlvbi5zZXQoMCwgTU9MRUNVTEVfQ0VOVEVSX1ksIDApO1xuICAgIHRoaXMucm9vdC5hZGQodGhpcy50YXJnZXRHcm91cCk7XG5cbiAgICB0aGlzLnNvY2tldE1hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHgwZmEzYjEsXG4gICAgICBlbWlzc2l2ZTogMHgwYjg2OTQsXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC43NSxcbiAgICAgIHJvdWdobmVzczogMC4xNSxcbiAgICAgIGNsZWFyY29hdDogMS4wLFxuICAgIH0pO1xuICAgIHRoaXMuY2hhbm5lbE1hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHgxN2I1YzQsXG4gICAgICBlbWlzc2l2ZTogMHgwZThiOTksXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC40NSxcbiAgICAgIHJvdWdobmVzczogMC4xNSxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC40OCxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIH0pO1xuXG4gICAgLy8gQ2VudGVyIGh1YiByaW5nIGluIHRoZSBjdXRvdXRcbiAgICBjb25zdCBjZW50ZXJSaW5nID0gbmV3IFRIUkVFLk1lc2goXG4gICAgICBuZXcgVEhSRUUuVG9ydXNHZW9tZXRyeSgwLjUwLCAwLjA0NSwgMTQsIDMyKSxcbiAgICAgIHRoaXMuc29ja2V0TWF0XG4gICAgKTtcbiAgICB0aGlzLnRhcmdldEdyb3VwLmFkZChjZW50ZXJSaW5nKTtcblxuICAgIGNvbnN0IGNoYW5uZWxHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjA4NSwgMC4wODUsIEJPTkRfTEVOR1RILCAxNCk7XG4gICAgY29uc3Qgc29ja2V0UmluZ0dlbyA9IG5ldyBUSFJFRS5Ub3J1c0dlb21ldHJ5KDAuMzksIDAuMDQ1LCAxNCwgMjgpO1xuICAgIGNvbnN0IHNvY2tldENvcmVHZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMC4zMywgMTgsIDE0KTtcbiAgICBjb25zdCBzb2NrZXRDb3JlTWF0ID0gbmV3IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDFkZDNiMCxcbiAgICAgIGVtaXNzaXZlOiAweDEwYTg4YSxcbiAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjM1LFxuICAgICAgcm91Z2huZXNzOiAwLjEsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuMjQsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBncm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgICAgY29uc3QgY2hhbm5lbCA9IG5ldyBUSFJFRS5NZXNoKGNoYW5uZWxHZW8sIHRoaXMuY2hhbm5lbE1hdCk7XG4gICAgICBjaGFubmVsLnBvc2l0aW9uLnkgPSBCT05EX0xFTkdUSCAqIDAuNTtcbiAgICAgIGdyb3VwLmFkZChjaGFubmVsKTtcblxuICAgICAgY29uc3Qgc29ja2V0UmluZyA9IG5ldyBUSFJFRS5NZXNoKHNvY2tldFJpbmdHZW8sIHRoaXMuc29ja2V0TWF0KTtcbiAgICAgIHNvY2tldFJpbmcucG9zaXRpb24ueSA9IEJPTkRfTEVOR1RIO1xuICAgICAgLy8gRmFjZSB0aGUgcmluZyBwZXJwZW5kaWN1bGFyIHRvIHRoZSBib25kIGF4aXNcbiAgICAgIHNvY2tldFJpbmcucm90YXRpb24ueCA9IE1hdGguUEkgKiAwLjU7XG4gICAgICBncm91cC5hZGQoc29ja2V0UmluZyk7XG5cbiAgICAgIGNvbnN0IHNvY2tldENvcmUgPSBuZXcgVEhSRUUuTWVzaChzb2NrZXRDb3JlR2VvLCBzb2NrZXRDb3JlTWF0KTtcbiAgICAgIHNvY2tldENvcmUucG9zaXRpb24ueSA9IEJPTkRfTEVOR1RIO1xuICAgICAgZ3JvdXAuYWRkKHNvY2tldENvcmUpO1xuXG4gICAgICBncm91cC52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLnRhcmdldEdyb3VwLmFkZChncm91cCk7XG4gICAgICB0aGlzLmFybVNsb3RzLnB1c2goeyBncm91cCwgY2hhbm5lbCwgc29ja2V0UmluZywgc29ja2V0Q29yZSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlRm9yTGV2ZWwobGV2ZWw6IExldmVsQ29uZmlnKTogdm9pZCB7XG4gICAgdGhpcy5yb290LnBvc2l0aW9uLnogPSBHQVRFX1NUQVJUX1o7XG4gICAgY29uc3QgW3J4LCByeSwgcnpdID0gbGV2ZWwuZ2F0ZUV1bGVyRGVnO1xuICAgIGNvbnN0IGV1bGVyID0gbmV3IFRIUkVFLkV1bGVyKFxuICAgICAgVEhSRUUuTWF0aFV0aWxzLmRlZ1RvUmFkKHJ4KSxcbiAgICAgIFRIUkVFLk1hdGhVdGlscy5kZWdUb1JhZChyeSksXG4gICAgICBUSFJFRS5NYXRoVXRpbHMuZGVnVG9SYWQocnopLFxuICAgICAgJ1hZWidcbiAgICApO1xuICAgIHRoaXMuZ2F0ZVF1YXQuc2V0RnJvbUV1bGVyKGV1bGVyKTtcbiAgICB0aGlzLnRhcmdldEdyb3VwLnF1YXRlcm5pb24uY29weSh0aGlzLmdhdGVRdWF0KTtcblxuICAgIHRoaXMudGFyZ2V0TG9jYWxEaXJzID0gZ2V0SWRlYWxCb25kRGlyZWN0aW9ucyhsZXZlbC50YXJnZXRCb25kcywgbGV2ZWwudGFyZ2V0TG9uZVBhaXJzKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYXJtU2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLmFybVNsb3RzW2ldO1xuICAgICAgaWYgKGkgPCB0aGlzLnRhcmdldExvY2FsRGlycy5sZW5ndGgpIHtcbiAgICAgICAgc2xvdC5ncm91cC52aXNpYmxlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy50bXBRdWF0LnNldEZyb21Vbml0VmVjdG9ycyhVUCwgdGhpcy50YXJnZXRMb2NhbERpcnNbaV0pO1xuICAgICAgICBzbG90Lmdyb3VwLnF1YXRlcm5pb24uY29weSh0aGlzLnRtcFF1YXQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2xvdC5ncm91cC52aXNpYmxlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldEdhdGVRdWF0ZXJuaW9uKCk6IFRIUkVFLlF1YXRlcm5pb24ge1xuICAgIHJldHVybiB0aGlzLmdhdGVRdWF0O1xuICB9XG5cbiAgcHVibGljIGdldFdvcmxkVGFyZ2V0RGlyZWN0aW9ucygpOiBUSFJFRS5WZWN0b3IzW10ge1xuICAgIHJldHVybiB0aGlzLnRhcmdldExvY2FsRGlycy5tYXAoKGQpID0+IGQuY2xvbmUoKS5hcHBseVF1YXRlcm5pb24odGhpcy5nYXRlUXVhdCkubm9ybWFsaXplKCkpO1xuICB9XG5cbiAgcHVibGljIHNldFZpc3VhbEZlZWRiYWNrKGFsaWdubWVudDAxOiBudW1iZXIsIGlzQWxpZ25lZDogYm9vbGVhbiwgZ2VvbWV0cnlNYXRjaGVzOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKGlzQWxpZ25lZCkge1xuICAgICAgdGhpcy5zdGF0dXNSaW5nTWF0LmNvbG9yLnNldEhleCgweDEyZDY5Yik7XG4gICAgICB0aGlzLnN0YXR1c1JpbmdNYXQuZW1pc3NpdmUuc2V0SGV4KDB4MGNiODgzKTtcbiAgICAgIHRoaXMuc3RhdHVzUmluZ01hdC5lbWlzc2l2ZUludGVuc2l0eSA9IDEuMjU7XG4gICAgICB0aGlzLnNvY2tldE1hdC5jb2xvci5zZXRIZXgoMHgxNmUwYTQpO1xuICAgICAgdGhpcy5zb2NrZXRNYXQuZW1pc3NpdmUuc2V0SGV4KDB4MGZiODg0KTtcbiAgICAgIHRoaXMuc29ja2V0TWF0LmVtaXNzaXZlSW50ZW5zaXR5ID0gMS4xO1xuICAgICAgdGhpcy5nbGFzc0Rpc2NNYXQuY29sb3Iuc2V0SGV4KDB4YzRmYWU4KTtcbiAgICB9IGVsc2UgaWYgKGdlb21ldHJ5TWF0Y2hlcyAmJiBhbGlnbm1lbnQwMSA+IDAuMzUpIHtcbiAgICAgIHRoaXMuc3RhdHVzUmluZ01hdC5jb2xvci5zZXRIZXgoMHhmNTlmMDApO1xuICAgICAgdGhpcy5zdGF0dXNSaW5nTWF0LmVtaXNzaXZlLnNldEhleCgweGQ5NzcwNik7XG4gICAgICB0aGlzLnN0YXR1c1JpbmdNYXQuZW1pc3NpdmVJbnRlbnNpdHkgPSAwLjg1O1xuICAgICAgdGhpcy5zb2NrZXRNYXQuY29sb3Iuc2V0SGV4KDB4ZjU5ZjAwKTtcbiAgICAgIHRoaXMuc29ja2V0TWF0LmVtaXNzaXZlLnNldEhleCgweGQ5NzcwNik7XG4gICAgICB0aGlzLnNvY2tldE1hdC5lbWlzc2l2ZUludGVuc2l0eSA9IDAuNztcbiAgICAgIHRoaXMuZ2xhc3NEaXNjTWF0LmNvbG9yLnNldEhleCgweGZlZjNkNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzUmluZ01hdC5jb2xvci5zZXRIZXgoMHgyNjg5YzcpO1xuICAgICAgdGhpcy5zdGF0dXNSaW5nTWF0LmVtaXNzaXZlLnNldEhleCgweDE2NzRiNSk7XG4gICAgICB0aGlzLnN0YXR1c1JpbmdNYXQuZW1pc3NpdmVJbnRlbnNpdHkgPSAwLjY7XG4gICAgICB0aGlzLnNvY2tldE1hdC5jb2xvci5zZXRIZXgoMHgwZmEzYjEpO1xuICAgICAgdGhpcy5zb2NrZXRNYXQuZW1pc3NpdmUuc2V0SGV4KDB4MGI4Njk0KTtcbiAgICAgIHRoaXMuc29ja2V0TWF0LmVtaXNzaXZlSW50ZW5zaXR5ID0gMC42NTtcbiAgICAgIHRoaXMuZ2xhc3NEaXNjTWF0LmNvbG9yLnNldEhleCgweGRmZjBmYSk7XG4gICAgfVxuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2F0dGFjaCdcbiAgfCAnZGV0YWNoJ1xuICB8ICdsb25lcGFpcidcbiAgfCAncGFzcydcbiAgfCAnZmxhd2xlc3MnXG4gIHwgJ3NoYXR0ZXInXG4gIHwgJ2NsaWNrJ1xuICB8ICdsYXVuY2gnO1xuXG5jb25zdCBTRlhfRklMRVM6IFJlY29yZDxTZnhOYW1lLCBzdHJpbmc+ID0ge1xuICBhdHRhY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2F0dGFjaC53YXYnLFxuICBkZXRhY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2RldGFjaC53YXYnLFxuICBsb25lcGFpcjogJ2Fzc2V0cy9hdWRpby9zZnhfbG9uZXBhaXIud2F2JyxcbiAgcGFzczogJ2Fzc2V0cy9hdWRpby9zZnhfcGFzcy53YXYnLFxuICBmbGF3bGVzczogJ2Fzc2V0cy9hdWRpby9zZnhfZmxhd2xlc3Mud2F2JyxcbiAgc2hhdHRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfc2hhdHRlci53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9sYXVuY2gud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4TmFtZSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwdWJsaWMgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nU3RhcnRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eD8uc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ21FbCAmJiB0aGlzLmJnbUVsLnBhdXNlZCkge1xuICAgICAgICB2b2lkIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMubG9hZGluZ1N0YXJ0ZWQpIHtcbiAgICAgIHRoaXMubG9hZGluZ1N0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdm9pZCB0aGlzLnByZWxvYWRBbGwoKTtcbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ21FbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9sYWIubXAzJyk7XG4gICAgICB0aGlzLmJnbUVsLmxvb3AgPSB0cnVlO1xuICAgICAgdGhpcy5iZ21FbC52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMzQ7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdm9pZCB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUVsID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHByZWxvYWRBbGwoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGVudHJpZXMgPSBPYmplY3QuZW50cmllcyhTRlhfRklMRVMpIGFzIEFycmF5PFtTZnhOYW1lLCBzdHJpbmddPjtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIGVudHJpZXMubWFwKGFzeW5jIChbbmFtZSwgdXJsXSkgPT4ge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKHVybCk7XG4gICAgICAgICAgaWYgKCFyZXMub2spIHJldHVybjtcbiAgICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgICAgICAgY29uc3QgZGVjb2RlZCA9IGF3YWl0IHRoaXMuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgICAgIHRoaXMuYnVmZmVycy5zZXQobmFtZSwgZGVjb2RlZCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIGlnbm9yZSBkZWNvZGUgZXJyb3JcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICApO1xuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSwgdm9sdW1lID0gMC43Mik6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQobmFtZSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIHRoaXMuY3R4LnJlc3VtZSgpO1xuICAgICAgfVxuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIHBsYXliYWNrIGVycm9yXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IHRoaXMubXV0ZWQgPyAwIDogMC4zNDtcbiAgICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICAgIHZvaWQgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcblxuZXhwb3J0IGludGVyZmFjZSBXYXJtdXBPcHRpb25zIHtcbiAgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgY2FtZXJhOiBUSFJFRS5DYW1lcmE7XG4gIGRlZmVycmVkT2JqZWN0cz86IFRIUkVFLk9iamVjdDNEW107XG4gIHRleHR1cmVzPzogVEhSRUUuVGV4dHVyZVtdO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gd2FybXVwU2hhZGVycyh7XG4gIHJlbmRlcmVyLFxuICBzY2VuZSxcbiAgY2FtZXJhLFxuICBkZWZlcnJlZE9iamVjdHMgPSBbXSxcbiAgdGV4dHVyZXMgPSBbXSxcbn06IFdhcm11cE9wdGlvbnMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2F2ZWRTdGF0ZTogQXJyYXk8e1xuICAgIG9iajogVEhSRUUuT2JqZWN0M0Q7XG4gICAgdmlzaWJsZTogYm9vbGVhbjtcbiAgICBmcnVzdHVtQ3VsbGVkOiBib29sZWFuO1xuICB9PiA9IFtdO1xuXG4gIGNvbnN0IGxpdmVWaXNpYmxlTGlnaHRzID0gbmV3IFNldDxUSFJFRS5MaWdodD4oKTtcbiAgc2NlbmUudHJhdmVyc2VWaXNpYmxlKChvYmopID0+IHtcbiAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIGxpdmVWaXNpYmxlTGlnaHRzLmFkZChvYmopO1xuICB9KTtcblxuICBjb25zdCBzdGFnaW5nR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgc3RhZ2luZ0dyb3VwLm5hbWUgPSAnX1NoYWRlcldhcm11cFN0YWdpbmcnO1xuICBmb3IgKGNvbnN0IG9iaiBvZiBkZWZlcnJlZE9iamVjdHMpIHtcbiAgICBpZiAoIW9iai5wYXJlbnQpIHN0YWdpbmdHcm91cC5hZGQob2JqKTtcbiAgfVxuICBpZiAoc3RhZ2luZ0dyb3VwLmNoaWxkcmVuLmxlbmd0aCA+IDApIHNjZW5lLmFkZChzdGFnaW5nR3JvdXApO1xuXG4gIHRyeSB7XG4gICAgc2NlbmUudHJhdmVyc2UoKG9iaikgPT4ge1xuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkxpZ2h0KSB7XG4gICAgICAgIGlmIChvYmoudmlzaWJsZSAmJiAhbGl2ZVZpc2libGVMaWdodHMuaGFzKG9iaikpIHtcbiAgICAgICAgICBzYXZlZFN0YXRlLnB1c2goe1xuICAgICAgICAgICAgb2JqLFxuICAgICAgICAgICAgdmlzaWJsZTogb2JqLnZpc2libGUsXG4gICAgICAgICAgICBmcnVzdHVtQ3VsbGVkOiBvYmouZnJ1c3R1bUN1bGxlZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBvYmoudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5DYW1lcmEpIHJldHVybjtcbiAgICAgIGlmICghb2JqLnZpc2libGUgfHwgb2JqLmZydXN0dW1DdWxsZWQpIHtcbiAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICBvYmosXG4gICAgICAgICAgdmlzaWJsZTogb2JqLnZpc2libGUsXG4gICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgIH0pO1xuICAgICAgICBvYmoudmlzaWJsZSA9IHRydWU7XG4gICAgICAgIG9iai5mcnVzdHVtQ3VsbGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IHRleCBvZiB0ZXh0dXJlcykgcmVuZGVyZXIuaW5pdFRleHR1cmUodGV4KTtcbiAgICBhd2FpdCByZW5kZXJlci5jb21waWxlQXN5bmMoc2NlbmUsIGNhbWVyYSk7XG4gICAgcmVuZGVyZXIucmVuZGVyKHNjZW5lLCBjYW1lcmEpO1xuICAgIGF3YWl0IG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gcmVzb2x2ZSgpKSk7XG4gIH0gZmluYWxseSB7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBzYXZlZFN0YXRlKSB7XG4gICAgICBlbnRyeS5vYmoudmlzaWJsZSA9IGVudHJ5LnZpc2libGU7XG4gICAgICBlbnRyeS5vYmouZnJ1c3R1bUN1bGxlZCA9IGVudHJ5LmZydXN0dW1DdWxsZWQ7XG4gICAgfVxuICAgIGlmIChzdGFnaW5nR3JvdXAucGFyZW50KSB7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIFsuLi5zdGFnaW5nR3JvdXAuY2hpbGRyZW5dKSBzdGFnaW5nR3JvdXAucmVtb3ZlKGNoaWxkKTtcbiAgICAgIHNjZW5lLnJlbW92ZShzdGFnaW5nR3JvdXApO1xuICAgIH1cbiAgfVxufVxuIiwgImNvbnN0IG1lbVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRCZXN0U2NvcmUoKTogUHJvbWlzZTxudW1iZXI+IHtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LmdldCkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXQoJ3ZzZXByX2Jlc3Rfc2NvcmUnKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHIpID0+IHNldFRpbWVvdXQoKCkgPT4gcihudWxsKSwgNDAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmICh0eXBlb2YgdmFsID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodmFsKSkgcmV0dXJuIHZhbDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSBwbGF0Zm9ybSBlcnJvcnNcbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbSgndnNlcHJfYmVzdF9zY29yZScpO1xuICAgIGlmIChyYXcpIHtcbiAgICAgIGNvbnN0IHBhcnNlZCA9IE51bWJlcihyYXcpO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShwYXJzZWQpKSByZXR1cm4gcGFyc2VkO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgZmFsbGJhY2sgPSBtZW1TdG9yZS5nZXQoJ3ZzZXByX2Jlc3Rfc2NvcmUnKTtcbiAgICBpZiAoZmFsbGJhY2spIHJldHVybiBOdW1iZXIoZmFsbGJhY2spIHx8IDA7XG4gIH1cbiAgcmV0dXJuIDA7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlQmVzdFNjb3JlKHNjb3JlOiBudW1iZXIpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbWVtU3RvcmUuc2V0KCd2c2Vwcl9iZXN0X3Njb3JlJywgU3RyaW5nKHNjb3JlKSk7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXQpIHtcbiAgICAgIGF3YWl0IHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0KCd2c2Vwcl9iZXN0X3Njb3JlJywgc2NvcmUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gaWdub3JlXG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oJ3ZzZXByX2Jlc3Rfc2NvcmUnLCBTdHJpbmcoc2NvcmUpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayBhbHJlYWR5IHN0b3JlZCBpbiBtZW1TdG9yZVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0NvYXJzZVBvaW50ZXIoKTogYm9vbGVhbiB7XG4gIHJldHVybiB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwdWxzZUhhcHRpYyhtcyA9IDE0KTogdm9pZCB7XG4gIHRyeSB7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/Lihtcyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIHVuc3VwcG9ydGVkXG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBQSxZQUFZQSxZQUFXO0FBQ3ZCLFNBQVMsa0JBQWtCO0FBQzNCLFNBQVMsdUJBQXVCOzs7QUNBekIsSUFBTSxTQUF3QjtBQUFBLEVBQ25DO0FBQUEsSUFDRSxJQUFJO0FBQUEsSUFDSixNQUFNO0FBQUEsSUFDTixTQUFTO0FBQUEsSUFDVCxZQUFZO0FBQUEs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QUFJLENBQUMsS0FBSyxRQUFRO0FBQ2hCLFdBQUssWUFBWTtBQUNqQixZQUFNLFVBQVUsSUFBSTtBQUNwQixhQUFPLEtBQUssWUFBWSxTQUFTO0FBQy9CLGFBQUssZUFBZSxPQUFPO0FBQzNCLGFBQUssWUFBWTtBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUdBLFVBQU0sV0FBVztBQUNqQixVQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssT0FBTyxhQUFhLEtBQUssSUFBSSxHQUFHLE9BQU8sV0FBVyxDQUFDO0FBQ2hGLFVBQU0sZ0JBQWdCLFNBQVMsS0FBSyxJQUFJLFVBQVUsTUFBTTtBQUN4RCxVQUFNLFdBQVcsT0FBTyxnQkFBZ0I7QUFDeEMsVUFBTSxXQUFXLEtBQUssY0FBYztBQUNwQyxTQUFLLE9BQU8sU0FBUyxJQUFJLFdBQVcsS0FBSyxJQUFJLEtBQUssY0FBYyxFQUFFLElBQUk7QUFDdEUsU0FBSyxPQUFPLFNBQVMsSUFBSSxXQUFXLEtBQUssSUFBSSxLQUFLLGNBQWMsRUFBRSxJQUFJO0FBQ3RFLFNBQUssT0FBTyxPQUFPLEdBQUcsTUFBTSxFQUFJO0FBRWhDLFVBQU0sT0FBTyxLQUFLLGFBQWEsWUFBWSxLQUFLLE9BQU8sU0FBUyxLQUFLLFdBQVc7QUFDaEYsU0FBSyxtQkFBbUIsSUFBSTtBQUM1QixTQUFLLFNBQVMsT0FBTyxLQUFLLE9BQU8sS0FBSyxNQUFNO0FBQUEsRUFDOUM7QUFDRjtBQUVBLElBQUksVUFBVTsiLAogICJuYW1lcyI6IFsiVEhSRUUiLCAiaGFsZiIsICJUSFJFRSIsICJUSFJFRSIsICJVUCIsICJUSFJFRSJdCn0K
