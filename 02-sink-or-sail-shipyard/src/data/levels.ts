import { LevelDef } from '../types';

export const GRID_COLS = 10;
export const GRID_ROWS = 5;

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: '1. Freshwater Harbor',
    liquid: 'freshwater',
    harborLength: 1050,
    crates: [{ col: 4, row: 2 }],
    goldBudget: 110,
    silverBudget: 160,
    goldTimeSec: 18,
    tip: 'Place <b>Wood</b> or <b>Cork</b> under the crate so Average Density stays below <b>1.00 g/cm³</b>!',
    starterBlocks: [
      { col: 3, row: 3, material: 'wood' },
      { col: 4, row: 3, material: 'wood' },
      { col: 5, row: 3, material: 'wood' },
    ],
  },
  {
    id: 2,
    name: '2. Heavy Cargo Run',
    liquid: 'freshwater',
    harborLength: 1200,
    crates: [
      { col: 3, row: 2, heavy: true },
      { col: 6, row: 2, heavy: true },
    ],
    goldBudget: 240,
    silverBudget: 340,
    goldTimeSec: 20,
    tip: 'Heavy crates snap weak decks! Bridge them with <b>Aluminum</b> or <b>Steel</b>, then add <b>Cork/Wood</b> floats.',
  },
  {
    id: 3,
    name: '3. Oil Slick Bay',
    liquid: 'oil',
    harborLength: 1250,
    crates: [
      { col: 4, row: 2, heavy: true },
      { col: 5, row: 2 },
    ],
    goldBudget: 230,
    silverBudget: 330,
    goldTimeSec: 21,
    tip: 'Oil density is only <b>0.85 g/cm³</b>! Expand your hull volume with lots of light <b>Cork</b>.',
  },
  {
    id: 4,
    name: '4. Saltwater Strait',
    liquid: 'saltwater',
    harborLength: 1350,
    crates: [
      { col: 2, row: 1, heavy: true },
      { col: 7, row: 2, heavy: true },
    ],
    goldBudget: 290,
    silverBudget: 410,
    goldTimeSec: 22,
    tip: 'Saltwater (<b>1.03 g/cm³</b>) lifts more! Use <b>Ballast</b> or wide pontoons to balance uneven cargo.',
  },
  {
    id: 5,
    name: '5. Master Shipwright',
    liquid: 'freshwater',
    harborLength: 1450,
    crates: [
      { col: 2, row: 2, heavy: true },
      { col: 5, row: 1, heavy: true },
      { col: 7, row: 2, heavy: true },
    ],
    goldBudget: 350,
    silverBudget: 480,
    goldTimeSec: 24,
    tip: 'Three heavy crates! Reinforce the spine against <b>hull buckling</b> while keeping density under <b>1.00</b>.',
  },
];
