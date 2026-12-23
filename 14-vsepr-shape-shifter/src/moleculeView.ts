import * as THREE from 'three';
import type { Domain } from './vsepr';

export const BOND_LENGTH = 1.48;
export const MOLECULE_CENTER_Y = 2.05;

interface BondSlot {
  group: THREE.Group;
  stick: THREE.Mesh;
  atom: THREE.Mesh;
  collar: THREE.Mesh;
}

interface LonePairSlot {
  group: THREE.Group;
  lobe: THREE.Mesh;
  e1: THREE.Mesh;
  e2: THREE.Mesh;
}

interface AngleArcSlot {
  mesh: THREE.Mesh;
  positions: Float32Array;
  midpointWorld: THREE.Vector3;
  angleDeg: number;
  active: boolean;
}

interface ShatterParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
  active: boolean;
}

const ARC_SEGMENTS = 24;
const UP = new THREE.Vector3(0, 1, 0);

export class MoleculeView {
  public readonly root = new THREE.Group();
  public readonly shatterGroup = new THREE.Group();

  private centralMesh: THREE.Mesh;
  private centralMat: THREE.MeshPhysicalMaterial;
  private bondSlots: BondSlot[] = [];
  private loneSlots: LonePairSlot[] = [];
  private arcSlots: AngleArcSlot[] = [];
  private shatterParticles: ShatterParticle[] = [];

  private tmpQuat = new THREE.Quaternion();
  private tmpV1 = new THREE.Vector3();
  private tmpV2 = new THREE.Vector3();
  private tmpMid = new THREE.Vector3();
  private tmpAxis = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    this.root.position.set(0, MOLECULE_CENTER_Y, 0);
    scene.add(this.root);
    scene.add(this.shatterGroup);

    // Glossy clay central atom
    this.centralMat = new THREE.MeshPhysicalMaterial({
      color: 0x384b61,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.95,
      clearcoatRoughness: 0.12,
    });
    const centralGeo = new THREE.SphereGeometry(0.48, 36, 28);
    this.centralMesh = new THREE.Mesh(centralGeo, this.centralMat);
    this.centralMesh.castShadow = true;
    this.centralMesh.receiveShadow = true;
    this.root.add(this.centralMesh);

    // Shared materials for bonding atoms & sticks
    const bondAtomMat = new THREE.MeshPhysicalMaterial({
      color: 0xea5f48,
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const stickMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f7fb,
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
    });
    const collarMat = new THREE.MeshPhysicalMaterial({
      color: 0x9ab0c8,
      roughness: 0.25,
      metalness: 0.5,
      clearcoat: 0.5,
    });

    const ligandGeo = new THREE.SphereGeometry(0.35, 32, 24);
    const stickGeo = new THREE.CylinderGeometry(0.11, 0.11, BOND_LENGTH, 20);
    const collarGeo = new THREE.TorusGeometry(0.14, 0.03, 12, 24);

    // Pre-allocate 4 bonding atom slots
    for (let i = 0; i < 4; i++) {
      const group = new THREE.Group();
      const stick = new THREE.Mesh(stickGeo, stickMat);
      stick.position.y = BOND_LENGTH * 0.5;
      stick.castShadow = true;
      stick.receiveShadow = true;
      group.add(stick);

      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.y = 0.48;
      group.add(collar);

      const atom = new THREE.Mesh(ligandGeo, bondAtomMat);
      atom.position.y = BOND_LENGTH;
      atom.castShadow = true;
      atom.receiveShadow = true;
      group.add(atom);

      group.visible = false;
      this.root.add(group);
      this.bondSlots.push({ group, stick, atom, collar });
    }

    // Shared materials for translucent frosted-glass lone pair lobes
    const loneLobeMat = new THREE.MeshPhysicalMaterial({
      color: 0x8b6ef3,
      emissive: 0x4b2eb8,
      emissiveIntensity: 0.34,
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const electronMat = new THREE.MeshPhysicalMaterial({
      color: 0xeae2ff,
      emissive: 0x9e7bff,
      emissiveIntensity: 1.2,
      roughness: 0.1,
      clearcoat: 1.0,
    });

    // Sculpted pear/orbital lobe geometry (lathe)
    const lobePoints: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const y = 0.22 + t * 1.12;
      const r = Math.sin(Math.pow(t, 0.65) * Math.PI) * (0.14 + 0.38 * t);
      lobePoints.push(new THREE.Vector2(Math.max(0.004, r), y));
    }
    const lobeGeo = new THREE.LatheGeometry(lobePoints, 28);
    const electronGeo = new THREE.SphereGeometry(0.095, 16, 12);

    // Pre-allocate 2 lone pair slots
    for (let i = 0; i < 2; i++) {
      const group = new THREE.Group();
      const lobe = new THREE.Mesh(lobeGeo, loneLobeMat);
      group.add(lobe);

      const e1 = new THREE.Mesh(electronGeo, electronMat);
      e1.position.set(0.14, 0.92, 0);
      group.add(e1);

      const e2 = new THREE.Mesh(electronGeo, electronMat);
      e2.position.set(-0.14, 0.92, 0);
      group.add(e2);

      group.visible = false;
      this.root.add(group);
      this.loneSlots.push({ group, lobe, e1, e2 });
    }

    // Pre-allocate 3 crisp 3D ribbon angle arcs
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0x0d9ca8,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const arcIndices: number[] = [];
    for (let s = 0; s < ARC_SEGMENTS; s++) {
      const a = s * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      arcIndices.push(a, b, c, b, d, c);
    }
    for (let i = 0; i < 3; i++) {
      const positions = new Float32Array((ARC_SEGMENTS + 1) * 2 * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setIndex(arcIndices);
      const mesh = new THREE.Mesh(geo, arcMat);
      mesh.visible = false;
      this.root.add(mesh);
      this.arcSlots.push({
        mesh,
        positions,
        midpointWorld: new THREE.Vector3(),
        angleDeg: 0,
        active: false,
      });
    }

    // Pre-allocate shatter particle pool (clay spheres + glass shards)
    const shardGeo = new THREE.OctahedronGeometry(0.14, 0);
    const clayShardGeo = new THREE.SphereGeometry(0.13, 12, 10);
    const shardMats = [
      bondAtomMat,
      stickMat,
      this.centralMat,
      new THREE.MeshPhysicalMaterial({
        color: 0x9b7ff5,
        roughness: 0.14,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.72,
      }),
    ];

    for (let i = 0; i < 36; i++) {
      const mat = shardMats[i % shardMats.length];
      const geo = i % 2 === 0 ? clayShardGeo : shardGeo;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.visible = false;
      this.shatterGroup.add(mesh);
      this.shatterParticles.push({
        mesh,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        life: 0,
        active: false,
      });
    }
  }

  public setCentralColor(hex: number): void {
    this.centralMat.color.setHex(hex);
  }

  public setVisible(visible: boolean): void {
    this.root.visible = visible;
  }

  public syncDomains(domains: Domain[], elapsedTime: number): AngleArcSlot[] {
    let bIdx = 0;
    let lIdx = 0;
    const activeBondDirs: THREE.Vector3[] = [];

    for (const d of domains) {
      if (d.type === 'bond' && bIdx < this.bondSlots.length) {
        const slot = this.bondSlots[bIdx++];
        slot.group.visible = true;
        this.tmpQuat.setFromUnitVectors(UP, d.dir);
        slot.group.quaternion.copy(this.tmpQuat);
        const s = Math.max(0.05, d.scale);
        slot.group.scale.set(s, s, s);
        activeBondDirs.push(d.dir);
      } else if (d.type === 'lone' && lIdx < this.loneSlots.length) {
        const slot = this.loneSlots[lIdx++];
        slot.group.visible = true;
        this.tmpQuat.setFromUnitVectors(UP, d.dir);
        slot.group.quaternion.copy(this.tmpQuat);
        const s = Math.max(0.05, d.scale);
        slot.group.scale.set(s, s, s);

        // Orbit the two electron pearls softly inside the glass lobe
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

    // Update 3D angle arcs between representative bond pairs
    const pairs: Array<[number, number]> = [];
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
        const dot = THREE.MathUtils.clamp(a.dot(b), -1, 1);
        const theta = Math.acos(dot);
        const angleDeg = (theta * 180) / Math.PI;

        // Build clean arc plane even at 180°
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

  public getWorldBondDirections(domains: Domain[]): THREE.Vector3[] {
    this.root.updateMatrixWorld(true);
    const out: THREE.Vector3[] = [];
    for (const d of domains) {
      if (d.type === 'bond') {
        const w = d.dir.clone().applyQuaternion(this.root.quaternion).normalize();
        out.push(w);
      }
    }
    return out;
  }

  public triggerShatter(): void {
    this.root.visible = false;
    const center = this.root.position;
    for (let i = 0; i < this.shatterParticles.length; i++) {
      const p = this.shatterParticles[i];
      p.active = true;
      p.life = 1.05;
      p.mesh.visible = true;
      p.mesh.scale.setScalar(0.85 + (i % 5) * 0.14);

      const theta = (i * 2.39996) % (Math.PI * 2);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / this.shatterParticles.length);
      const dirX = Math.sin(phi) * Math.cos(theta);
      const dirY = Math.cos(phi);
      const dirZ = Math.sin(phi) * Math.sin(theta);

      p.mesh.position.set(
        center.x + dirX * 0.45,
        center.y + dirY * 0.45,
        center.z + dirZ * 0.45
      );
      const speed = 3.2 + (i % 7) * 0.65;
      p.vel.set(dirX * speed, dirY * speed + 2.1, dirZ * speed + 1.4);
      p.rotVel.set((i % 3) * 4 - 4, (i % 5) * 3 - 6, (i % 4) * 4 - 6);
    }
  }

  public updateShatter(dt: number): void {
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
      const shrink = THREE.MathUtils.clamp(p.life / 0.35, 0, 1);
      p.mesh.scale.setScalar(shrink);
    }
  }
}
