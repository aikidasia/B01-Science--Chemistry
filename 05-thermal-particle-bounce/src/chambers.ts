import { ChamberConfig } from './types';

// Logical world coordinate space for the glass reaction chamber
export const WORLD_W = 1200;
export const WORLD_H = 680;

// Interior reaction chamber bounds inside the glass frame
export const CHAMBER_BOUNDS = {
  left: 114,
  right: 1086,
  top: 90,
  bottom: 586,
};

export const CHAMBERS: ChamberConfig[] = [
  {
    index: 0,
    name: 'CHAMBER 01: KINETIC BARRIER',
    subtitle: 'THERMAL EXPANSION & PRESSURE',
    hint: 'HEAT TO GAS + COMPRESS PISTON TO SHATTER THE PRESSURE GATE',
    atomCount: 34,
    targetCapture: 18,
    initialTemp: 42,
    initialPiston: 0,
    pistonMaxX: 520,
    spawnCenter: { x: 280, y: 338 },
    droneStart: { x: 380, y: 338 },
    walls: [
      { x: 640, y: 90, w: 28, h: 142 },
      { x: 640, y: 444, w: 28, h: 142 },
    ],
    gates: [
      { id: 'g1', x: 642, y: 232, w: 24, h: 212, maxEnergy: 100 },
    ],
    chasms: [],
    switches: [],
    lasers: [],
    vents: [],
    exit: { x: 952, y: 338, radius: 56 },
  },
  {
    index: 1,
    name: 'CHAMBER 02: CRYSTALLINE SPAN',
    subtitle: 'PHASE TRANSITION TO SOLID LATTICE',
    hint: 'COOL TO SOLID TO FORM A RIGID LATTICE BRIDGE OVER THE CHASM',
    atomCount: 34,
    targetCapture: 18,
    initialTemp: 52,
    initialPiston: 0,
    pistonMaxX: 390,
    spawnCenter: { x: 255, y: 338 },
    droneStart: { x: 355, y: 338 },
    walls: [
      { x: 495, y: 90, w: 24, h: 92 },
      { x: 495, y: 494, w: 24, h: 92 },
      { x: 755, y: 90, w: 24, h: 92 },
      { x: 755, y: 494, w: 24, h: 92 },
    ],
    gates: [],
    chasms: [
      { id: 'c1', x: 519, y: 182, w: 236, h: 312 },
    ],
    switches: [],
    lasers: [],
    vents: [
      { id: 'v1', x: 636, y: 228, radius: 34, blastRadius: 135, period: 5.4, phaseOffset: 1.5 },
    ],
    exit: { x: 956, y: 338, radius: 56 },
  },
  {
    index: 2,
    name: 'CHAMBER 03: PHASE CONDUIT',
    subtitle: 'HEAT TO BREACH, COOL TO STABILIZE',
    hint: 'SHATTER GATE WITH GAS, THEN COOL TO SOLID FOR SWITCH & CHASM',
    atomCount: 36,
    targetCapture: 19,
    initialTemp: 46,
    initialPiston: 0,
    pistonMaxX: 390,
    spawnCenter: { x: 238, y: 338 },
    droneStart: { x: 338, y: 338 },
    walls: [
      { x: 460, y: 90, w: 26, h: 144 },
      { x: 460, y: 442, w: 26, h: 144 },
      { x: 720, y: 90, w: 24, h: 158 },
      { x: 720, y: 428, w: 24, h: 158 },
    ],
    gates: [
      { id: 'g3', x: 462, y: 234, w: 22, h: 208, maxEnergy: 110 },
    ],
    chasms: [
      { id: 'c3', x: 744, y: 248, w: 135, h: 180 },
    ],
    switches: [
      { id: 's3', x: 605, y: 464, radius: 44, unlocksLaserId: 'l3' },
    ],
    lasers: [
      { id: 'l3', x: 882, y: 236, w: 18, h: 204 },
    ],
    vents: [
      { id: 'v3', x: 605, y: 215, radius: 32, blastRadius: 130, period: 5.0, phaseOffset: 0.8 },
    ],
    exit: { x: 978, y: 338, radius: 56 },
  },
  {
    index: 3,
    name: 'CHAMBER 04: SUPERCRITICAL CORE',
    subtitle: 'FULL THERMODYNAMIC MASTERY',
    hint: 'COMPRESS GAS TO BREAK BARRIER, DODGE VENTS & LOCK SOLID SWITCH',
    atomCount: 38,
    targetCapture: 20,
    initialTemp: 48,
    initialPiston: 0,
    pistonMaxX: 385,
    spawnCenter: { x: 235, y: 338 },
    droneStart: { x: 335, y: 338 },
    walls: [
      { x: 445, y: 90, w: 26, h: 146 },
      { x: 445, y: 440, w: 26, h: 146 },
      { x: 725, y: 90, w: 24, h: 115 },
      { x: 725, y: 471, w: 24, h: 115 },
    ],
    gates: [
      { id: 'g4', x: 447, y: 236, w: 22, h: 204, maxEnergy: 135 },
    ],
    chasms: [
      { id: 'c4', x: 545, y: 252, w: 180, h: 174 },
    ],
    switches: [
      { id: 's4', x: 822, y: 196, radius: 44, unlocksLaserId: 'l4' },
    ],
    lasers: [
      { id: 'l4', x: 896, y: 226, w: 18, h: 224 },
    ],
    vents: [
      { id: 'v4a', x: 635, y: 175, radius: 32, blastRadius: 132, period: 4.8, phaseOffset: 0.0 },
      { id: 'v4b', x: 635, y: 498, radius: 32, blastRadius: 132, period: 4.8, phaseOffset: 2.4 },
    ],
    exit: { x: 984, y: 338, radius: 56 },
  },
];
