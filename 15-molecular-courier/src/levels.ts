import { LevelDef } from './types';

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    title: 'Lab 1: The Warm Bench',
    subtitle: 'Dispersion Speed vs. Hydrogen-Bond Heat Shield',
    chemistryTip:
      'Hydrogen bonds between water/alcohol molecules require far more energy to break than weak London dispersion forces in alkanes—giving H-bonded droplets a much higher boiling point!',
    worldWidth: 2350,
    worldHeight: 920,
    spawn: { x: 110, y: 740 },
    goal: { x: 2170, y: 270 },
    startCoating: 'alkane',
    parSwaps3Star: 5,
    parSwaps2Star: 9,
    surge: {
      enabled: true,
      intervalSec: 16,
      warningSec: 2.6,
      activeSec: 3.6,
    },
    platforms: [
      // Starting lab bench
      { x: 0, y: 800, w: 420, h: 64, surface: 'bench' },
      // Waxy nonpolar speed runway (Alkane zooms across!)
      { x: 420, y: 800, w: 380, h: 48, surface: 'wax' },
      // Gap jump onto bench after wax boost
      { x: 950, y: 760, w: 320, h: 56, surface: 'bench' },
      // Step-up bench over Bunsen vent
      { x: 1160, y: 650, w: 180, h: 44, surface: 'bench' },
      // Landing bench before glass chimney
      { x: 1360, y: 740, w: 280, h: 56, surface: 'bench' },
      // Vertical Hydrophilic Glass Chimney (Left & Right walls, 165px gap)
      { x: 1470, y: 310, w: 40, h: 350, surface: 'glass' },
      { x: 1675, y: 340, w: 40, h: 420, surface: 'glass' },
      // Upper ledge after climbing glass chimney
      { x: 1715, y: 340, w: 220, h: 48, surface: 'bench' },
      // Final goal bench
      { x: 2010, y: 340, w: 310, h: 56, surface: 'bench' },
      // Lower safety bench under chimney/right side
      { x: 1640, y: 800, w: 420, h: 64, surface: 'bench' },
    ],
    heatZones: [
      // Bunsen heat column between wax runway and mid bench
      { x: 1025, y: 540, w: 96, h: 220, burnerY: 760 },
      // Bunsen heat column guarding the final bridge
      { x: 1850, y: 150, w: 100, h: 190, burnerY: 340 },
    ],
    cryoZones: [],
    enzymes: [
      { x: 640, y: 735 },
      { x: 1590, y: 470 },
    ],
    checkpoints: [{ x: 1410, y: 690 }],
    signposts: [
      { x: 470, y: 742, text: 'Nonpolar Wax: [1] Alkane slides fast!' },
      { x: 1020, y: 702, text: 'Boiling Vent! Swap to [3] H-Bond!' },
      { x: 1580, y: 682, text: 'Hydrophilic Glass: Cling & Wall-Jump with [3]!' },
    ],
  },
  {
    id: 2,
    title: 'Lab 2: Cryo Column',
    subtitle: 'Dipole Grip, Freezing Patches & Solvent Shields',
    chemistryTip:
      'In sub-zero cooling zones, water’s strong hydrogen bonds lock into a rigid ice crystal lattice. Polar ketones (dipole-dipole) and solvent shields disrupt that lattice so you keep moving!',
    worldWidth: 2550,
    worldHeight: 980,
    spawn: { x: 110, y: 790 },
    goal: { x: 2380, y: 260 },
    startCoating: 'water',
    parSwaps3Star: 7,
    parSwaps2Star: 12,
    surge: {
      enabled: true,
      intervalSec: 15,
      warningSec: 2.5,
      activeSec: 3.8,
    },
    platforms: [
      // Start bench
      { x: 0, y: 850, w: 380, h: 64, surface: 'bench' },
      // Mid bench with cryo zone
      { x: 460, y: 820, w: 360, h: 56, surface: 'bench' },
      // Polar ceramic vertical climb shaft (Ketone excels here!)
      { x: 840, y: 420, w: 46, h: 330, surface: 'polar' },
      { x: 1046, y: 460, w: 46, h: 380, surface: 'polar' },
      // Mid-upper bridge after polar shaft
      { x: 1092, y: 460, w: 320, h: 50, surface: 'bench' },
      // Wax speed bridge over heat gap
      { x: 1460, y: 460, w: 290, h: 44, surface: 'wax' },
      // Cryo + Glass climb staging bench
      { x: 1850, y: 520, w: 280, h: 52, surface: 'bench' },
      // Hydrophilic glass wall to goal tier
      { x: 2090, y: 240, w: 40, h: 280, surface: 'glass' },
      { x: 1910, y: 200, w: 40, h: 230, surface: 'glass' },
      // Goal platform
      { x: 2130, y: 330, w: 380, h: 56, surface: 'bench' },
      // Lower catch bench
      { x: 820, y: 860, w: 500, h: 64, surface: 'bench' },
    ],
    heatZones: [
      { x: 1210, y: 260, w: 96, h: 200, burnerY: 460 },
      { x: 1960, y: 330, w: 90, h: 190, burnerY: 520 },
    ],
    cryoZones: [
      { x: 560, y: 690, w: 145, h: 130, nozzleSide: 'top' },
      { x: 1290, y: 335, w: 120, h: 125, nozzleSide: 'top' },
      { x: 2190, y: 200, w: 125, h: 130, nozzleSide: 'top' },
    ],
    enzymes: [
      { x: 760, y: 760 },
      { x: 1590, y: 395 },
      { x: 2010, y: 300 },
    ],
    checkpoints: [{ x: 1140, y: 410 }],
    signposts: [
      { x: 510, y: 760, text: 'Cryo Patch freezes H-Bonds! Press [F] for Solvent Capsule!' },
      { x: 920, y: 795, text: 'Polar Ceramic Wall: [2] Ketone grips best!' },
    ],
  },
  {
    id: 3,
    title: 'Lab 3: Boiling Tower',
    subtitle: 'Master All Three Intermolecular Forces',
    chemistryTip:
      'Real chemical engineers tune solvent polarity and intermolecular forces continuously: dispersion for waxy glides, dipole-dipole for polar ceramics, and H-bonding to survive boiling surges!',
    worldWidth: 2700,
    worldHeight: 1120,
    spawn: { x: 100, y: 940 },
    goal: { x: 2510, y: 220 },
    startCoating: 'alkane',
    parSwaps3Star: 9,
    parSwaps2Star: 15,
    surge: {
      enabled: true,
      intervalSec: 13.5,
      warningSec: 2.4,
      activeSec: 4.0,
    },
    platforms: [
      // Start bench + wax launch
      { x: 0, y: 1000, w: 320, h: 64, surface: 'bench' },
      { x: 320, y: 1000, w: 340, h: 48, surface: 'wax' },
      // Island bench across wide gap
      { x: 820, y: 950, w: 280, h: 56, surface: 'bench' },
      // First vertical tower: Hydrophilic glass chimney
      { x: 1050, y: 510, w: 40, h: 370, surface: 'glass' },
      { x: 1255, y: 550, w: 40, h: 430, surface: 'glass' },
      // Mid-tower staging platform
      { x: 1295, y: 560, w: 330, h: 52, surface: 'bench' },
      // Second wax dash
      { x: 1625, y: 560, w: 270, h: 44, surface: 'wax' },
      // Upper-right staging bench
      { x: 1990, y: 600, w: 280, h: 52, surface: 'bench' },
      // Final mixed Polar + Glass vertical shaft to top flask
      { x: 2040, y: 220, w: 46, h: 310, surface: 'polar' },
      { x: 2245, y: 290, w: 40, h: 340, surface: 'glass' },
      // Summit goal bench
      { x: 2285, y: 290, w: 380, h: 56, surface: 'bench' },
      // Lower safety floor
      { x: 1020, y: 1020, w: 400, h: 64, surface: 'bench' },
    ],
    heatZones: [
      { x: 890, y: 740, w: 96, h: 210, burnerY: 950 },
      { x: 1410, y: 350, w: 100, h: 210, burnerY: 560 },
      { x: 2100, y: 400, w: 96, h: 200, burnerY: 600 },
    ],
    cryoZones: [
      { x: 1120, y: 730, w: 120, h: 120, nozzleSide: 'top' },
      { x: 1510, y: 435, w: 115, h: 125, nozzleSide: 'top' },
      { x: 2335, y: 160, w: 125, h: 130, nozzleSide: 'top' },
    ],
    enzymes: [
      { x: 520, y: 935 },
      { x: 1165, y: 620 },
      { x: 1750, y: 495 },
      { x: 2150, y: 340 },
    ],
    checkpoints: [
      { x: 1340, y: 510 },
      { x: 2020, y: 550 },
    ],
    signposts: [
      { x: 380, y: 940, text: 'Thermal Surges hit faster here—watch the warning!' },
      { x: 1345, y: 500, text: 'Grab Enzyme Flasks for instant coating swaps!' },
    ],
  },
];
