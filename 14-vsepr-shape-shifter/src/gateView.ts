import * as THREE from 'three';
import { BOND_LENGTH, MOLECULE_CENTER_Y } from './moleculeView';
import { getIdealBondDirections } from './vsepr';
import type { LevelConfig } from './types';

export const GATE_START_Z = -13.5;
export const GATE_PASS_Z = 4.2;

const UP = new THREE.Vector3(0, 1, 0);

interface TargetArmSlot {
  group: THREE.Group;
  channel: THREE.Mesh;
  socketRing: THREE.Mesh;
  socketCore: THREE.Mesh;
}

export class LockGateView {
  public readonly root = new THREE.Group();
  private readonly targetGroup = new THREE.Group();

  private statusRingMat: THREE.MeshPhysicalMaterial;
  private glassDiscMat: THREE.MeshPhysicalMaterial;
  private socketMat: THREE.MeshPhysicalMaterial;
  private channelMat: THREE.MeshPhysicalMaterial;

  private armSlots: TargetArmSlot[] = [];
  private targetLocalDirs: THREE.Vector3[] = [];
  private gateQuat = new THREE.Quaternion();
  private tmpQuat = new THREE.Quaternion();

  constructor(scene: THREE.Scene) {
    this.root.position.set(0, 0, GATE_START_Z);
    scene.add(this.root);

    // Ceramic architectural outer gate frame
    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9e3ef,
      roughness: 0.24,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });
    const darkTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0x2b3d52,
      roughness: 0.3,
      metalness: 0.4,
      clearcoat: 0.45,
    });

    this.statusRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a7fc4,
      emissive: 0x1064a6,
      emissiveIntensity: 0.72,
      roughness: 0.16,
      clearcoat: 1.0,
    });

    this.glassDiscMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4eaf8,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Outer ceramic ring around the molecule zone
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.18, 20, 48),
      ceramicMat
    );
    outerRing.position.y = MOLECULE_CENTER_Y;
    outerRing.castShadow = true;
    outerRing.receiveShadow = true;
    this.root.add(outerRing);

    // Glowing inner status ring
    const statusRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.34, 0.065, 16, 48),
      this.statusRingMat
    );
    statusRing.position.y = MOLECULE_CENTER_Y;
    this.root.add(statusRing);

    // Frosted glass gate pane
    const glassPane = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 2.32, 48),
      this.glassDiscMat
    );
    glassPane.position.y = MOLECULE_CENTER_Y;
    this.root.add(glassPane);

    // Left & Right floor-grounded ceramic gate pillars
    const pillarGeo = new THREE.BoxGeometry(0.38, 2.2, 0.44);
    const baseFootGeo = new THREE.BoxGeometry(0.68, 0.18, 0.85);
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(pillarGeo, ceramicMat);
      pillar.position.set(side * 2.58, 1.1, 0);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      this.root.add(pillar);

      const foot = new THREE.Mesh(baseFootGeo, darkTrimMat);
      foot.position.set(side * 2.58, 0.09, 0);
      foot.castShadow = true;
      foot.receiveShadow = true;
      this.root.add(foot);
    }

    // 3D Target Cutout Silhouette Group (oriented to the level's 3D target quaternion)
    this.targetGroup.position.set(0, MOLECULE_CENTER_Y, 0);
    this.root.add(this.targetGroup);

    this.socketMat = new THREE.MeshPhysicalMaterial({
      color: 0x0fa3b1,
      emissive: 0x0b8694,
      emissiveIntensity: 0.75,
      roughness: 0.15,
      clearcoat: 1.0,
    });
    this.channelMat = new THREE.MeshPhysicalMaterial({
      color: 0x17b5c4,
      emissive: 0x0e8b99,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });

    // Center hub ring in the cutout
    const centerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.50, 0.045, 14, 32),
      this.socketMat
    );
    this.targetGroup.add(centerRing);

    const channelGeo = new THREE.CylinderGeometry(0.085, 0.085, BOND_LENGTH, 14);
    const socketRingGeo = new THREE.TorusGeometry(0.39, 0.045, 14, 28);
    const socketCoreGeo = new THREE.SphereGeometry(0.33, 18, 14);
    const socketCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x1dd3b0,
      emissive: 0x10a88a,
      emissiveIntensity: 0.35,
      roughness: 0.1,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });

    for (let i = 0; i < 4; i++) {
      const group = new THREE.Group();
      const channel = new THREE.Mesh(channelGeo, this.channelMat);
      channel.position.y = BOND_LENGTH * 0.5;
      group.add(channel);

      const socketRing = new THREE.Mesh(socketRingGeo, this.socketMat);
      socketRing.position.y = BOND_LENGTH;
      // Face the ring perpendicular to the bond axis
      socketRing.rotation.x = Math.PI * 0.5;
      group.add(socketRing);

      const socketCore = new THREE.Mesh(socketCoreGeo, socketCoreMat);
      socketCore.position.y = BOND_LENGTH;
      group.add(socketCore);

      group.visible = false;
      this.targetGroup.add(group);
      this.armSlots.push({ group, channel, socketRing, socketCore });
    }
  }

  public configureForLevel(level: LevelConfig): void {
    this.root.position.z = GATE_START_Z;
    const [rx, ry, rz] = level.gateEulerDeg;
    const euler = new THREE.Euler(
      THREE.MathUtils.degToRad(rx),
      THREE.MathUtils.degToRad(ry),
      THREE.MathUtils.degToRad(rz),
      'XYZ'
    );
    this.gateQuat.setFromEuler(euler);
    this.targetGroup.quaternion.copy(this.gateQuat);

    this.targetLocalDirs = getIdealBondDirections(level.targetBonds, level.targetLonePairs);
    for (let i = 0; i < this.armSlots.length; i++) {
      const slot = this.armSlots[i];
      if (i < this.targetLocalDirs.length) {
        slot.group.visible = true;
        this.tmpQuat.setFromUnitVectors(UP, this.targetLocalDirs[i]);
        slot.group.quaternion.copy(this.tmpQuat);
      } else {
        slot.group.visible = false;
      }
    }
  }

  public getGateQuaternion(): THREE.Quaternion {
    return this.gateQuat;
  }

  public getWorldTargetDirections(): THREE.Vector3[] {
    return this.targetLocalDirs.map((d) => d.clone().applyQuaternion(this.gateQuat).normalize());
  }

  public setVisualFeedback(alignment01: number, isAligned: boolean, geometryMatches: boolean): void {
    if (isAligned) {
      this.statusRingMat.color.setHex(0x12d69b);
      this.statusRingMat.emissive.setHex(0x0cb883);
      this.statusRingMat.emissiveIntensity = 1.25;
      this.socketMat.color.setHex(0x16e0a4);
      this.socketMat.emissive.setHex(0x0fb884);
      this.socketMat.emissiveIntensity = 1.1;
      this.glassDiscMat.color.setHex(0xc4fae8);
    } else if (geometryMatches && alignment01 > 0.35) {
      this.statusRingMat.color.setHex(0xf59f00);
      this.statusRingMat.emissive.setHex(0xd97706);
      this.statusRingMat.emissiveIntensity = 0.85;
      this.socketMat.color.setHex(0xf59f00);
      this.socketMat.emissive.setHex(0xd97706);
      this.socketMat.emissiveIntensity = 0.7;
      this.glassDiscMat.color.setHex(0xfef3d6);
    } else {
      this.statusRingMat.color.setHex(0x2689c7);
      this.statusRingMat.emissive.setHex(0x1674b5);
      this.statusRingMat.emissiveIntensity = 0.6;
      this.socketMat.color.setHex(0x0fa3b1);
      this.socketMat.emissive.setHex(0x0b8694);
      this.socketMat.emissiveIntensity = 0.65;
      this.glassDiscMat.color.setHex(0xdff0fa);
    }
  }
}
