import { AtomAnalysis, AtomTarget, ElementInfo } from './types';

export const SHELL_CAPACITIES = [2, 8, 8] as const;
export const SHELL_NAMES = ['K', 'L', 'M'] as const;

export const ELEMENTS: Record<number, ElementInfo> = {
  1:  { z: 1,  symbol: 'H',  name: 'Hydrogen',   typicalN: 0,  minStableN: 0,  maxStableN: 1 },
  2:  { z: 2,  symbol: 'He', name: 'Helium',     typicalN: 2,  minStableN: 1,  maxStableN: 2 },
  3:  { z: 3,  symbol: 'Li', name: 'Lithium',    typicalN: 4,  minStableN: 3,  maxStableN: 4 },
  4:  { z: 4,  symbol: 'Be', name: 'Beryllium',  typicalN: 5,  minStableN: 5,  maxStableN: 5 },
  5:  { z: 5,  symbol: 'B',  name: 'Boron',      typicalN: 6,  minStableN: 5,  maxStableN: 6 },
  6:  { z: 6,  symbol: 'C',  name: 'Carbon',     typicalN: 6,  minStableN: 6,  maxStableN: 7 },
  7:  { z: 7,  symbol: 'N',  name: 'Nitrogen',   typicalN: 7,  minStableN: 7,  maxStableN: 8 },
  8:  { z: 8,  symbol: 'O',  name: 'Oxygen',     typicalN: 8,  minStableN: 8,  maxStableN: 10 },
  9:  { z: 9,  symbol: 'F',  name: 'Fluorine',   typicalN: 10, minStableN: 10, maxStableN: 10 },
  10: { z: 10, symbol: 'Ne', name: 'Neon',       typicalN: 10, minStableN: 10, maxStableN: 12 },
  11: { z: 11, symbol: 'Na', name: 'Sodium',     typicalN: 12, minStableN: 12, maxStableN: 12 },
  12: { z: 12, symbol: 'Mg', name: 'Magnesium',  typicalN: 12, minStableN: 12, maxStableN: 14 },
  13: { z: 13, symbol: 'Al', name: 'Aluminum',   typicalN: 14, minStableN: 14, maxStableN: 14 },
  14: { z: 14, symbol: 'Si', name: 'Silicon',    typicalN: 14, minStableN: 14, maxStableN: 16 },
  15: { z: 15, symbol: 'P',  name: 'Phosphorus', typicalN: 16, minStableN: 16, maxStableN: 16 },
  16: { z: 16, symbol: 'S',  name: 'Sulfur',     typicalN: 16, minStableN: 16, maxStableN: 18 },
  17: { z: 17, symbol: 'Cl', name: 'Chlorine',   typicalN: 18, minStableN: 18, maxStableN: 20 },
  18: { z: 18, symbol: 'Ar', name: 'Argon',      typicalN: 22, minStableN: 18, maxStableN: 22 },
};

export const TARGET_ATOMS: AtomTarget[] = [
  { id: 'H-1',   name: 'Hydrogen-1',   symbol: 'H',  z: 1,  n: 0,  e: 1,  mass: 1,  subtitle: 'Cosmic Fuel',        timeBudget: 48 },
  { id: 'He-4',  name: 'Helium-4',     symbol: 'He', z: 2,  n: 2,  e: 2,  mass: 4,  subtitle: 'Full K-Shell',       timeBudget: 50 },
  { id: 'Li-7',  name: 'Lithium-7',    symbol: 'Li', z: 3,  n: 4,  e: 3,  mass: 7,  subtitle: 'Opens L-Shell',      timeBudget: 52 },
  { id: 'Be-9',  name: 'Beryllium-9',  symbol: 'Be', z: 4,  n: 5,  e: 4,  mass: 9,  subtitle: 'Alkaline Earth',     timeBudget: 55 },
  { id: 'B-11',  name: 'Boron-11',     symbol: 'B',  z: 5,  n: 6,  e: 5,  mass: 11, subtitle: 'Metalloid Core',     timeBudget: 58 },
  { id: 'C-12',  name: 'Carbon-12',    symbol: 'C',  z: 6,  n: 6,  e: 6,  mass: 12, subtitle: 'Organic Standard',   timeBudget: 62 },
  { id: 'N-14',  name: 'Nitrogen-14',  symbol: 'N',  z: 7,  n: 7,  e: 7,  mass: 14, subtitle: 'Atmosphere Core',    timeBudget: 65 },
  { id: 'O-16',  name: 'Oxygen-16',    symbol: 'O',  z: 8,  n: 8,  e: 8,  mass: 16, subtitle: 'Vital Oxidizer',     timeBudget: 68 },
  { id: 'F-19',  name: 'Fluorine-19',  symbol: 'F',  z: 9,  n: 10, e: 9,  mass: 19, subtitle: 'Reactive Halogen',   timeBudget: 72 },
  { id: 'Ne-20', name: 'Neon-20',      symbol: 'Ne', z: 10, n: 10, e: 10, mass: 20, subtitle: 'Full L-Shell',       timeBudget: 75 },
  { id: 'Na-23', name: 'Sodium-23',    symbol: 'Na', z: 11, n: 12, e: 11, mass: 23, subtitle: 'Opens M-Shell',      timeBudget: 80 },
  { id: 'Mg-24', name: 'Magnesium-24', symbol: 'Mg', z: 12, n: 12, e: 12, mass: 24, subtitle: 'Stellar Forge',      timeBudget: 85 },
];

export function formatCharge(charge: number): string {
  if (charge === 0) return 'NEUTRAL (0)';
  if (charge > 0) return `+${charge} CATION`;
  return `${charge} ANION`;
}

export function analyzeAtom(p: number, n: number, e: number, target: AtomTarget): AtomAnalysis {
  const massNumber = p + n;
  const netCharge = p - e;
  const chargeText = formatCharge(netCharge);
  const info = ELEMENTS[p];

  let symbol = '--';
  let elementName = 'Vacuum';
  if (p > 0 && info) {
    symbol = info.symbol;
    elementName = info.name;
  } else if (p > 18) {
    symbol = '??';
    elementName = 'Superheavy';
  }

  // Determine radioactive wobble:
  // - Neutrons alone without protons are unstable (free neutron decay)
  // - Protons > 18 are overloaded
  // - Protons in 1..18 are radioactive if neutron count is outside the natural stability band
  let isRadioactive = false;
  if (p === 0 && n > 0) {
    isRadioactive = true;
  } else if (p > 18) {
    isRadioactive = true;
  } else if (info) {
    if (n < info.minStableN || n > info.maxStableN) {
      isRadioactive = true;
    }
  }

  const isIon = p !== e;
  const isProtonMatch = p === target.z;
  const isNeutronMatch = n === target.n;
  const isElectronMatch = e === target.e;
  const isExactMatch = isProtonMatch && isNeutronMatch && isElectronMatch;

  let statusText = 'LOAD PARTICLES';
  let statusColor = 0x67e8f9;

  if (isExactMatch) {
    statusText = 'STABLE TARGET LOCKED';
    statusColor = 0x34d399;
  } else if (p === 0 && n === 0 && e === 0) {
    statusText = 'CHAMBER EMPTY';
    statusColor = 0x94a3b8;
  } else if (isRadioactive) {
    statusText = 'RADIOACTIVE WOBBLE!';
    statusColor = 0xf43f5e;
  } else if (!isProtonMatch) {
    statusText = p < target.z ? `NEED +${target.z - p} PROTON${target.z - p > 1 ? 'S' : ''}` : `EXCESS PROTONS (-${p - target.z})`;
    statusColor = 0xfbbf24;
  } else if (!isNeutronMatch) {
    statusText = n < target.n ? `ADD ${target.n - n} NEUTRON${target.n - n > 1 ? 'S' : ''}` : `EXCESS NEUTRONS (-${n - target.n})`;
    statusColor = 0xfbbf24;
  } else if (isIon) {
    statusText = `ION CHARGE: ${netCharge > 0 ? '+' : ''}${netCharge}`;
    statusColor = 0x38bdf8;
  }

  return {
    p,
    n,
    e,
    symbol,
    elementName,
    massNumber,
    netCharge,
    chargeText,
    isRadioactive,
    isIon,
    isProtonMatch,
    isNeutronMatch,
    isElectronMatch,
    isExactMatch,
    statusText,
    statusColor,
  };
}

/**
 * Returns the first shell index (0=K, 1=L, 2=M) that has an open slot,
 * or -1 if all shells (max 18 electrons) are full.
 */
export function getNextOpenShell(shellCounts: [number, number, number]): number {
  for (let i = 0; i < SHELL_CAPACITIES.length; i++) {
    if (shellCounts[i] < SHELL_CAPACITIES[i]) {
      return i;
    }
  }
  return -1;
}
