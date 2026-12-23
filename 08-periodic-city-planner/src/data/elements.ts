import { ElementData, FamilyId, LevelConfig, UpgradeId } from '../types';

export interface FamilyStyle {
  id: FamilyId;
  label: string;
  shortLabel: string;
  spriteKey: string;
  /** Width of the isometric sidewalk diamond in the 256x256 sprite PNG */
  spriteBaseWidth: number;
  /** Y coordinate of the bottom tip of the diamond base in the 256x256 PNG */
  spriteBaseBottom: number;
  tileFill: number;
  tileStroke: number;
  hexColor: string;
  buildingDesc: string;
}

export const FAMILY_META: Record<FamilyId, FamilyStyle> = {
  alkali: {
    id: 'alkali',
    label: 'Alkali Metals',
    shortLabel: 'Alkali',
    spriteKey: 'bldg_alkali',
    spriteBaseWidth: 162,
    spriteBaseBottom: 251,
    tileFill: 0xffd5cc,
    tileStroke: 0xe67e6e,
    hexColor: '#ff7e6b',
    buildingDesc: 'Neon-coral spark towers (Group 1, 1 valence e⁻)',
  },
  alkaline_earth: {
    id: 'alkaline_earth',
    label: 'Alkaline Earth Metals',
    shortLabel: 'Alk. Earth',
    spriteKey: 'bldg_alkaline_earth',
    spriteBaseWidth: 244,
    spriteBaseBottom: 251,
    tileFill: 0xffe5c2,
    tileStroke: 0xd98f45,
    hexColor: '#f4a259',
    buildingDesc: 'Amber terraced apartments (Group 2, 2 valence e⁻)',
  },
  transition: {
    id: 'transition',
    label: 'Transition Metals',
    shortLabel: 'Transition',
    spriteKey: 'bldg_transition',
    spriteBaseWidth: 246,
    spriteBaseBottom: 250,
    tileFill: 0xcbeae6,
    tileStroke: 0x4b9990,
    hexColor: '#4ea89e',
    buildingDesc: 'Mint-teal domed lofts (Groups 3–12, d-block)',
  },
  nonmetal: {
    id: 'nonmetal',
    label: 'Nonmetals & Metalloids',
    shortLabel: 'Main Block',
    spriteKey: 'bldg_nonmetal',
    spriteBaseWidth: 222,
    spriteBaseBottom: 252,
    tileFill: 0xe1daf5,
    tileStroke: 0x8574b5,
    hexColor: '#9b89c9',
    buildingDesc: 'Lavender & sage townhouses (Groups 13–16 & H)',
  },
  halogen: {
    id: 'halogen',
    label: 'Halogens',
    shortLabel: 'Halogens',
    spriteKey: 'bldg_halogen',
    spriteBaseWidth: 246,
    spriteBaseBottom: 250,
    tileFill: 0xdcd6ff,
    tileStroke: 0x6f5fd6,
    hexColor: '#7b6be0',
    buildingDesc: 'Violet reactive labs (Group 17, 7 valence e⁻)',
  },
  noble: {
    id: 'noble',
    label: 'Noble Gases',
    shortLabel: 'Noble Gas',
    spriteKey: 'bldg_noble',
    spriteBaseWidth: 230,
    spriteBaseBottom: 251,
    tileFill: 0xd9effc,
    tileStroke: 0x5ca4d6,
    hexColor: '#7cbbe8',
    buildingDesc: 'Serene ice-blue zen pagodas (Group 18, full shell)',
  },
};

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  cost: number;
  description: string;
  icon: string;
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'scanner',
    name: 'Valence Scanner',
    cost: 120,
    icon: '📡',
    description: 'Highlights the exact target Group neighborhood column for your selected resident.',
  },
  {
    id: 'stabilizer',
    name: 'Isotope Stabilizer',
    cost: 150,
    icon: '🛡️',
    description: 'Halves all zoning & Radioactive Inspector penalties and slows audit timers by 35%.',
  },
  {
    id: 'fast_zoning',
    name: 'Fast Zoning Permit',
    cost: 180,
    icon: '⚡',
    description: 'Earns +50% Chemical Energy Credits on every correct placement and clean audit.',
  },
];

/** Authentic Periodic Table cell layout (Groups 1..18, Periods 1..7) */
export function isValidPeriodicCell(group: number, period: number): boolean {
  if (group < 1 || group > 18 || period < 1 || period > 7) return false;
  if (period === 1) return group === 1 || group === 18;
  if (period === 2 || period === 3) return group <= 2 || group >= 13;
  return true;
}

/** Determine the neighborhood family color/style for a given cell */
export function getCellFamily(group: number, period: number): FamilyId {
  if (group === 1 && period === 1) return 'nonmetal'; // Hydrogen
  if (group === 1) return 'alkali';
  if (group === 2) return 'alkaline_earth';
  if (group >= 3 && group <= 12) return 'transition';
  if (group === 17) return 'halogen';
  if (group === 18) return 'noble';
  return 'nonmetal';
}

export const ELEMENTS: ElementData[] = [
  // Period 1
  {
    atomicNumber: 1, symbol: 'H', name: 'Hydrogen', group: 1, period: 1, family: 'nonmetal',
    valence: '1 valence e⁻', waterReactivity: 'Flammable gas', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: 'Hydrogen sits atop Group 1 on Period 1 — lightest resident in town!',
  },
  {
    atomicNumber: 2, symbol: 'He', name: 'Helium', group: 18, period: 1, family: 'noble',
    valence: '2 e⁻ (full shell)', waterReactivity: 'Inert / none', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: 'Serene Helium loves the quiet far-right pagoda on Floor 1.',
  },
  // Period 2
  {
    atomicNumber: 3, symbol: 'Li', name: 'Lithium', group: 1, period: 2, family: 'alkali',
    valence: '1 valence e⁻', waterReactivity: 'Fizzes vigorously', conductivity: 'High', luster: 'Silvery metallic', state: 'Solid',
    architectNote: 'An energetic Alkali Metal on Floor 2 — keep it on the far left!',
  },
  {
    atomicNumber: 4, symbol: 'Be', name: 'Beryllium', group: 2, period: 2, family: 'alkaline_earth',
    valence: '2 valence e⁻', waterReactivity: 'Very low', conductivity: 'High', luster: 'Steel-gray metallic', state: 'Solid',
    architectNote: 'Alkaline Earth resident with 2 valence electrons on Period 2.',
  },
  {
    atomicNumber: 6, symbol: 'C', name: 'Carbon', group: 14, period: 2, family: 'nonmetal',
    valence: '4 valence e⁻', waterReactivity: 'Unreactive', conductivity: 'Graphite conducts', luster: 'Dull / crystalline', state: 'Solid',
    architectNote: 'Carbon anchors Group 14 with 4 valence electrons!',
  },
  {
    atomicNumber: 7, symbol: 'N', name: 'Nitrogen', group: 15, period: 2, family: 'nonmetal',
    valence: '5 valence e⁻', waterReactivity: 'Unreactive', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: '5 valence electrons on Period 2 — cozy Group 15 townhouse.',
  },
  {
    atomicNumber: 8, symbol: 'O', name: 'Oxygen', group: 16, period: 2, family: 'nonmetal',
    valence: '6 valence e⁻', waterReactivity: 'Dissolves slightly', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: '6 valence electrons, 2 electron shells — right in Group 16, Period 2!',
  },
  {
    atomicNumber: 9, symbol: 'F', name: 'Fluorine', group: 17, period: 2, family: 'halogen',
    valence: '7 valence e⁻', waterReactivity: 'Reacts violently', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: 'Most reactive Halogen! Needs a Group 17 lab on Period 2.',
  },
  {
    atomicNumber: 10, symbol: 'Ne', name: 'Neon', group: 18, period: 2, family: 'noble',
    valence: '8 e⁻ (full octet)', waterReactivity: 'Inert / none', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: 'Calm Noble Gas on Period 2 — glows peacefully in Group 18.',
  },
  // Period 3
  {
    atomicNumber: 11, symbol: 'Na', name: 'Sodium', group: 1, period: 3, family: 'alkali',
    valence: '1 valence e⁻', waterReactivity: 'Sparks & fizzes fast', conductivity: 'High', luster: 'Soft silvery', state: 'Solid',
    architectNote: 'Soft Alkali Metal with 3 shells! Pairs famously with Chlorine.',
  },
  {
    atomicNumber: 12, symbol: 'Mg', name: 'Magnesium', group: 2, period: 3, family: 'alkaline_earth',
    valence: '2 valence e⁻', waterReactivity: 'Reacts with hot water', conductivity: 'High', luster: 'Bright silvery', state: 'Solid',
    architectNote: '2 valence electrons on Period 3 — sunny Group 2 apartment!',
  },
  {
    atomicNumber: 13, symbol: 'Al', name: 'Aluminum', group: 13, period: 3, family: 'nonmetal',
    valence: '3 valence e⁻', waterReactivity: 'Oxide-protected', conductivity: 'Very high', luster: 'Silvery metallic', state: 'Solid',
    architectNote: '3 valence electrons on Period 3 — first house past the gap in Group 13!',
  },
  {
    atomicNumber: 14, symbol: 'Si', name: 'Silicon', group: 14, period: 3, family: 'nonmetal',
    valence: '4 valence e⁻', waterReactivity: 'Unreactive', conductivity: 'Semiconductor', luster: 'Blue-gray sheen', state: 'Solid',
    architectNote: 'Classic metalloid semiconductor right below Carbon in Group 14!',
  },
  {
    atomicNumber: 17, symbol: 'Cl', name: 'Chlorine', group: 17, period: 3, family: 'halogen',
    valence: '7 valence e⁻', waterReactivity: 'Forms acidic water', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: '7 valence electrons, 3 shells — Group 17 Halogen lab!',
  },
  {
    atomicNumber: 18, symbol: 'Ar', name: 'Argon', group: 18, period: 3, family: 'noble',
    valence: '8 e⁻ (full octet)', waterReactivity: 'Inert / none', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: 'Unreactive Noble Gas on Period 3 — peaceful Group 18 pagoda!',
  },
  // Period 4
  {
    atomicNumber: 19, symbol: 'K', name: 'Potassium', group: 1, period: 4, family: 'alkali',
    valence: '1 valence e⁻', waterReactivity: 'Ignites lilac flame!', conductivity: 'High', luster: 'Soft silvery', state: 'Solid',
    architectNote: '4 shells, 1 valence electron — fiery Alkali Metal on Period 4!',
  },
  {
    atomicNumber: 20, symbol: 'Ca', name: 'Calcium', group: 2, period: 4, family: 'alkaline_earth',
    valence: '2 valence e⁻', waterReactivity: 'Bubbles steadily', conductivity: 'High', luster: 'Dull silvery', state: 'Solid',
    architectNote: 'Alkaline Earth Metal on Period 4 — Group 2 terraced loft!',
  },
  {
    atomicNumber: 22, symbol: 'Ti', name: 'Titanium', group: 4, period: 4, family: 'transition',
    valence: 'd-block (2–4)', waterReactivity: 'Corrosion-resistant', conductivity: 'Moderate-High', luster: 'Bright metallic', state: 'Solid',
    architectNote: 'Strong early Transition Metal in Group 4, Period 4!',
  },
  {
    atomicNumber: 26, symbol: 'Fe', name: 'Iron', group: 8, period: 4, family: 'transition',
    valence: 'd-block (2, 3)', waterReactivity: 'Rusts slowly', conductivity: 'High', luster: 'Lustrous gray', state: 'Solid',
    architectNote: 'Magnetic industrial icon right in the heart of Transition Metals (Group 8)!',
  },
  {
    atomicNumber: 28, symbol: 'Ni', name: 'Nickel', group: 10, period: 4, family: 'transition',
    valence: 'd-block (2)', waterReactivity: 'Unreactive', conductivity: 'High', luster: 'Silvery-gold shine', state: 'Solid',
    architectNote: 'Sturdy Transition Metal in Group 10, Period 4!',
  },
  {
    atomicNumber: 29, symbol: 'Cu', name: 'Copper', group: 11, period: 4, family: 'transition',
    valence: 'd-block (1, 2)', waterReactivity: 'Unreactive', conductivity: 'Superb conductor', luster: 'Reddish-orange metal', state: 'Solid',
    architectNote: 'Top-tier electrical conductor in the Coinage Group (Group 11, Period 4)!',
  },
  {
    atomicNumber: 30, symbol: 'Zn', name: 'Zinc', group: 12, period: 4, family: 'transition',
    valence: 'd-block (2)', waterReactivity: 'Reacts with steam', conductivity: 'High', luster: 'Bluish-silver', state: 'Solid',
    architectNote: 'Final Transition Metal column on Period 4 — Group 12!',
  },
  {
    atomicNumber: 31, symbol: 'Ga', name: 'Gallium', group: 13, period: 4, family: 'nonmetal',
    valence: '3 valence e⁻', waterReactivity: 'Unreactive', conductivity: 'Good metal', luster: 'Silvery soft', state: 'Solid',
    architectNote: 'Melts in your hand! 3 valence electrons below Aluminum (Group 13, Period 4).',
  },
  {
    atomicNumber: 32, symbol: 'Ge', name: 'Germanium', group: 14, period: 4, family: 'nonmetal',
    valence: '4 valence e⁻', waterReactivity: 'Unreactive', conductivity: 'Semiconductor', luster: 'Gray-white metallic', state: 'Solid',
    architectNote: 'Semiconductor metalloid right below Silicon in Group 14, Period 4!',
  },
  {
    atomicNumber: 35, symbol: 'Br', name: 'Bromine', group: 17, period: 4, family: 'halogen',
    valence: '7 valence e⁻', waterReactivity: 'Dissolves / reactive', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Liquid',
    architectNote: 'The only liquid nonmetal at room temp! Group 17 Halogen on Period 4.',
  },
  {
    atomicNumber: 36, symbol: 'Kr', name: 'Krypton', group: 18, period: 4, family: 'noble',
    valence: '8 e⁻ (full octet)', waterReactivity: 'Inert / none', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: 'Calm Period 4 Noble Gas on the far right (Group 18)!',
  },
  // Period 5
  {
    atomicNumber: 37, symbol: 'Rb', name: 'Rubidium', group: 1, period: 5, family: 'alkali',
    valence: '1 valence e⁻', waterReactivity: 'Explosive in water!', conductivity: 'High', luster: 'Silvery-white', state: 'Solid',
    architectNote: 'Ultra-reactive 5-shell Alkali Metal in Group 1, Period 5!',
  },
  {
    atomicNumber: 38, symbol: 'Sr', name: 'Strontium', group: 2, period: 5, family: 'alkaline_earth',
    valence: '2 valence e⁻', waterReactivity: 'Reacts briskly', conductivity: 'High', luster: 'Silvery-yellow', state: 'Solid',
    architectNote: 'Makes crimson fireworks! Group 2 Alkaline Earth on Period 5.',
  },
  {
    atomicNumber: 47, symbol: 'Ag', name: 'Silver', group: 11, period: 5, family: 'transition',
    valence: 'd-block (1)', waterReactivity: 'Unreactive', conductivity: 'Highest of all!', luster: 'Mirror-bright white', state: 'Solid',
    architectNote: 'Best electrical conductor on Earth — Coinage Group 11, Period 5!',
  },
  {
    atomicNumber: 50, symbol: 'Sn', name: 'Tin', group: 14, period: 5, family: 'nonmetal',
    valence: '4 valence e⁻', waterReactivity: 'Unreactive', conductivity: 'Good metal', luster: 'Silvery-white', state: 'Solid',
    architectNote: 'Post-transition metal in Group 14, Period 5.',
  },
  {
    atomicNumber: 53, symbol: 'I', name: 'Iodine', group: 17, period: 5, family: 'halogen',
    valence: '7 valence e⁻', waterReactivity: 'Slightly soluble', conductivity: 'Poor', luster: 'Violet-black sheen', state: 'Solid',
    architectNote: 'Solid purple-sheen Halogen in Group 17, Period 5!',
  },
  {
    atomicNumber: 54, symbol: 'Xe', name: 'Xenon', group: 18, period: 5, family: 'noble',
    valence: '8 e⁻ (full octet)', waterReactivity: 'Inert / none', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: 'Heavy serene Noble Gas in Group 18, Period 5.',
  },
  // Period 6
  {
    atomicNumber: 55, symbol: 'Cs', name: 'Cesium', group: 1, period: 6, family: 'alkali',
    valence: '1 valence e⁻', waterReactivity: 'Violent explosion!', conductivity: 'High', luster: 'Pale gold metal', state: 'Solid',
    architectNote: '6 shells, 1 valence electron — famous atomic-clock Alkali Metal!',
  },
  {
    atomicNumber: 56, symbol: 'Ba', name: 'Barium', group: 2, period: 6, family: 'alkaline_earth',
    valence: '2 valence e⁻', waterReactivity: 'Reacts vigorously', conductivity: 'High', luster: 'Silvery-gray', state: 'Solid',
    architectNote: 'Period 6 Alkaline Earth Metal in Group 2!',
  },
  {
    atomicNumber: 79, symbol: 'Au', name: 'Gold', group: 11, period: 6, family: 'transition',
    valence: 'd-block (1, 3)', waterReactivity: 'Totally unreactive', conductivity: 'Very high', luster: 'Warm golden gleam', state: 'Solid',
    architectNote: 'Below Copper and Silver in Coinage Group 11, Period 6!',
  },
  {
    atomicNumber: 80, symbol: 'Hg', name: 'Mercury', group: 12, period: 6, family: 'transition',
    valence: 'd-block (2)', waterReactivity: 'Unreactive', conductivity: 'Good metal', luster: 'Liquid mirror', state: 'Liquid',
    architectNote: 'The only liquid metal at room temp! Group 12, Period 6.',
  },
  {
    atomicNumber: 82, symbol: 'Pb', name: 'Lead', group: 14, period: 6, family: 'nonmetal',
    valence: '4 valence e⁻', waterReactivity: 'Unreactive', conductivity: 'Moderate metal', luster: 'Bluish-gray', state: 'Solid',
    architectNote: 'Dense metal below Tin in Group 14, Period 6.',
  },
  {
    atomicNumber: 86, symbol: 'Rn', name: 'Radon', group: 18, period: 6, family: 'noble',
    valence: '8 e⁻ (full octet)', waterReactivity: 'Inert / radioactive', conductivity: 'Poor', luster: 'Nonmetallic', state: 'Gas',
    architectNote: 'Radioactive Noble Gas — keeps calm in Group 18, Period 6!',
  },
];

export const ELEMENT_BY_NUMBER: Map<number, ElementData> = new Map(
  ELEMENTS.map((e) => [e.atomicNumber, e])
);

export const ELEMENT_BY_COORD: Map<string, ElementData> = new Map(
  ELEMENTS.map((e) => [`${e.group},${e.period}`, e])
);

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'District 1: Main Street',
    subtitle: 'Periods 1–3 • Main Groups & Families',
    maxPeriod: 3,
    anchors: [1, 2, 6, 10], // H, He, C, Ne
    residents: [3, 4, 8, 9, 11, 12, 13, 14, 17, 18], // Li, Be, O, F, Na, Mg, Al, Si, Cl, Ar
    hideAtomicNumber: false,
    auditInterval: 38,
  },
  {
    id: 2,
    name: 'District 2: Industrial Belt',
    subtitle: 'Period 4 • Transition Metals & Liquid Halogen',
    maxPeriod: 4,
    anchors: [1, 2, 11, 17, 18, 26], // H, He, Na, Cl, Ar, Fe
    residents: [19, 20, 22, 28, 29, 30, 31, 32, 35, 36], // K, Ca, Ti, Ni, Cu, Zn, Ga, Ge, Br, Kr
    hideAtomicNumber: false,
    auditInterval: 34,
  },
  {
    id: 3,
    name: 'District 3: Grand Metropolis',
    subtitle: 'Periods 1–6 • Full Periodic City Scramble',
    maxPeriod: 6,
    anchors: [1, 2, 11, 17, 18, 29, 36], // H, He, Na, Cl, Ar, Cu, Kr
    residents: [37, 38, 47, 50, 53, 54, 55, 56, 79, 80, 82, 86], // Rb, Sr, Ag, Sn, I, Xe, Cs, Ba, Au, Hg, Pb, Rn
    hideAtomicNumber: true,
    auditInterval: 30,
  },
];
