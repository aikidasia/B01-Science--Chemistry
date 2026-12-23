import { LevelSpec } from './types';

export const LEVELS: LevelSpec[] = [
  {
    id: 0,
    title: 'Level 1: First Bonds',
    subtitle: 'Nonpolar vs. Polar Covalent',
    hint: 'Drag from atom to atom (or press SPACE near a pair) to share electrons. Stabilize H₂ and HCl!',
    worldWidth: 1320,
    worldHeight: 720,
    dampenerCharges: 2,
    atoms: [
      // H2 pair on left
      { element: 'H', x: 310, y: 310 },
      { element: 'H', x: 465, y: 380 },
      // HCl pair on right
      { element: 'H', x: 820, y: 390 },
      { element: 'Cl', x: 985, y: 315 },
    ],
    targets: [
      { formula: 'H₂', name: 'Hydrogen Gas', composition: { H: 2 } },
      { formula: 'HCl', name: 'Hydrogen Chloride', composition: { H: 1, Cl: 1 } },
    ],
  },
  {
    id: 1,
    title: 'Level 2: Polar & Double',
    subtitle: 'Satisfying the Octet Rule',
    hint: 'Drag twice between C and O to form a DOUBLE bond (O=C=O). Glide right to reach all atoms!',
    worldWidth: 1620,
    worldHeight: 720,
    dampenerCharges: 2,
    atoms: [
      // H2O cluster on left
      { element: 'H', x: 260, y: 265 },
      { element: 'O', x: 420, y: 365 },
      { element: 'H', x: 560, y: 270 },
      // CO2 cluster on right
      { element: 'O', x: 960, y: 350 },
      { element: 'C', x: 1140, y: 360 },
      { element: 'O', x: 1320, y: 350 },
    ],
    targets: [
      { formula: 'H₂O', name: 'Water', composition: { H: 2, O: 1 } },
      { formula: 'CO₂', name: 'Carbon Dioxide', composition: { C: 1, O: 2 } },
    ],
  },
  {
    id: 2,
    title: 'Level 3: Multi-Bond Lab',
    subtitle: 'Ammonia & Methane Octets',
    hint: 'Nitrogen needs 3 shared pairs (NH₃); Carbon needs 4 shared pairs (CH₄). Watch out for over-bonding!',
    worldWidth: 1760,
    worldHeight: 720,
    dampenerCharges: 3,
    atoms: [
      // NH3 cluster
      { element: 'N', x: 420, y: 355 },
      { element: 'H', x: 280, y: 255 },
      { element: 'H', x: 560, y: 260 },
      { element: 'H', x: 420, y: 505 },
      // CH4 cluster
      { element: 'C', x: 1220, y: 360 },
      { element: 'H', x: 1070, y: 250 },
      { element: 'H', x: 1370, y: 255 },
      { element: 'H', x: 1085, y: 485 },
      { element: 'H', x: 1365, y: 485 },
    ],
    targets: [
      { formula: 'NH₃', name: 'Ammonia', composition: { N: 1, H: 3 } },
      { formula: 'CH₄', name: 'Methane', composition: { C: 1, H: 4 } },
    ],
  },
  {
    id: 3,
    title: 'Level 4: Triple & Extreme Pull',
    subtitle: 'Triple Bonds & Polarity Dampeners',
    hint: 'Pair N≡N (triple bond). HF has ΔEN = 1.9 (Ionic Pull)! Press F / Shift to place a Polarity Dampener to calm its wobble!',
    worldWidth: 1620,
    worldHeight: 720,
    dampenerCharges: 3,
    atoms: [
      // N2 pair
      { element: 'N', x: 350, y: 355 },
      { element: 'N', x: 540, y: 355 },
      // HF extreme polarity pair
      { element: 'H', x: 960, y: 355 },
      { element: 'F', x: 1140, y: 355 },
      // O2 pair for extra challenge
      { element: 'O', x: 1360, y: 250 },
      { element: 'O', x: 1360, y: 470 },
    ],
    targets: [
      { formula: 'N₂', name: 'Nitrogen Gas', composition: { N: 2 } },
      { formula: 'HF', name: 'Hydrogen Fluoride', composition: { H: 1, F: 1 } },
      { formula: 'O₂', name: 'Oxygen Gas', composition: { O: 2 } },
    ],
  },
  {
    id: 4,
    title: 'Level 5: Complex Synthesis',
    subtitle: 'HCN, H₂S & Stabilized HF',
    hint: 'Build H–C≡N (single + triple bond), H₂S, and dampen the wobbling HF bond to prevent chain reactions!',
    worldWidth: 1920,
    worldHeight: 720,
    dampenerCharges: 3,
    atoms: [
      // HCN cluster
      { element: 'H', x: 250, y: 360 },
      { element: 'C', x: 430, y: 360 },
      { element: 'N', x: 620, y: 360 },
      // H2S cluster
      { element: 'H', x: 910, y: 250 },
      { element: 'S', x: 1060, y: 365 },
      { element: 'H', x: 1210, y: 255 },
      // HF volatile cluster nearby
      { element: 'H', x: 1490, y: 355 },
      { element: 'F', x: 1670, y: 355 },
    ],
    targets: [
      { formula: 'HCN', name: 'Hydrogen Cyanide', composition: { H: 1, C: 1, N: 1 } },
      { formula: 'H₂S', name: 'Hydrogen Sulfide', composition: { H: 2, S: 1 } },
      { formula: 'HF', name: 'Hydrogen Fluoride', composition: { H: 1, F: 1 } },
    ],
  },
  {
    id: 5,
    title: 'Free-Play Sandbox',
    subtitle: 'Open Molecular Playground',
    hint: 'Spawn atoms from the bottom bar, drag to form single/double/triple bonds, and test ΔEN polarity thresholds!',
    worldWidth: 1680,
    worldHeight: 720,
    dampenerCharges: 99,
    isSandbox: true,
    atoms: [
      { element: 'C', x: 560, y: 350 },
      { element: 'O', x: 740, y: 350 },
      { element: 'H', x: 410, y: 270 },
      { element: 'H', x: 410, y: 430 },
      { element: 'N', x: 1020, y: 350 },
      { element: 'F', x: 1200, y: 350 },
    ],
    targets: [],
  },
];
