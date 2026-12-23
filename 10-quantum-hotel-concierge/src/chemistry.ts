import { ElementShift, OrbitalBoxState, PlacementResult, SubshellDef } from './types';

export const SUBSHELLS: SubshellDef[] = [
  { id: '1s', order: 0, boxes: 1, capacity: 2, floorNumber: 1, label: '1s', energyTag: 'FL 1 · LOWEST' },
  { id: '2s', order: 1, boxes: 1, capacity: 2, floorNumber: 2, label: '2s', energyTag: 'FL 2' },
  { id: '2p', order: 2, boxes: 3, capacity: 6, floorNumber: 3, label: '2p', energyTag: 'FL 3 · 3 ORBITALS' },
  { id: '3s', order: 3, boxes: 1, capacity: 2, floorNumber: 4, label: '3s', energyTag: 'FL 4' },
  { id: '3p', order: 4, boxes: 3, capacity: 6, floorNumber: 5, label: '3p', energyTag: 'FL 5 · 3 ORBITALS' },
  { id: '4s', order: 5, boxes: 1, capacity: 2, floorNumber: 6, label: '4s', energyTag: 'FL 6 · BEFORE 3d!' },
  { id: '3d', order: 6, boxes: 5, capacity: 10, floorNumber: 7, label: '3d', energyTag: 'FL 7 · PENTHOUSE' },
];

export const ELEMENT_SHIFTS: ElementShift[] = [
  { atomicNumber: 2, symbol: 'He', name: 'Helium', isNobleGas: true, hint: 'Fill 1s with opposite spins (↑ then ↓)' },
  { atomicNumber: 6, symbol: 'C', name: 'Carbon', isNobleGas: false, hint: 'Hund\'s Rule: Put ↑ in separate 2p boxes!' },
  { atomicNumber: 8, symbol: 'O', name: 'Oxygen', isNobleGas: false, hint: 'Half-fill all three 2p boxes before pairing ↓' },
  { atomicNumber: 10, symbol: 'Ne', name: 'Neon', isNobleGas: true, hint: 'Noble Gas VIP! Fill 1s, 2s, and 2p completely' },
  { atomicNumber: 12, symbol: 'Mg', name: 'Magnesium', isNobleGas: false, hint: 'Build up through 3s after filling 2p' },
  { atomicNumber: 15, symbol: 'P', name: 'Phosphorus', isNobleGas: false, hint: 'Half-fill all three 3p boxes with ↑' },
  { atomicNumber: 18, symbol: 'Ar', name: 'Argon', isNobleGas: true, hint: 'Noble Gas VIP! Complete the 3p subshell' },
  { atomicNumber: 20, symbol: 'Ca', name: 'Calcium', isNobleGas: false, hint: 'Aufbau Rule: Fill 4s BEFORE 3d!' },
  { atomicNumber: 25, symbol: 'Mn', name: 'Manganese', isNobleGas: false, hint: 'Fill 4s, then half-fill all five 3d boxes ↑' },
  { atomicNumber: 26, symbol: 'Fe', name: 'Iron', isNobleGas: false, hint: 'Half-fill 3d completely before pairing 1st ↓' },
  { atomicNumber: 30, symbol: 'Zn', name: 'Zinc', isNobleGas: false, hint: 'Grand Master Shift: Fill all 30 orbital slots!' },
];

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

export function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('');
}

export function createEmptyHotel(): OrbitalBoxState[][] {
  return SUBSHELLS.map((sub, subIdx) =>
    Array.from({ length: sub.boxes }, (_, boxIdx) => ({
      subshellIndex: subIdx,
      boxIndex: boxIdx,
      up: false,
      down: false,
    }))
  );
}

export function countSubshellElectrons(hotel: OrbitalBoxState[][], subIdx: number): number {
  let total = 0;
  for (const box of hotel[subIdx]) {
    if (box.up) total++;
    if (box.down) total++;
  }
  return total;
}

export function countTotalElectrons(hotel: OrbitalBoxState[][]): number {
  let total = 0;
  for (let i = 0; i < hotel.length; i++) {
    total += countSubshellElectrons(hotel, i);
  }
  return total;
}

export function isSubshellFull(hotel: OrbitalBoxState[][], subIdx: number): boolean {
  return countSubshellElectrons(hotel, subIdx) >= SUBSHELLS[subIdx].capacity;
}

export function getLowestUnfilledSubshellIndex(hotel: OrbitalBoxState[][]): number {
  for (let i = 0; i < SUBSHELLS.length; i++) {
    if (!isSubshellFull(hotel, i)) return i;
  }
  return SUBSHELLS.length - 1;
}

export function formatConfiguration(hotel: OrbitalBoxState[][]): string {
  const parts: string[] = [];
  for (let i = 0; i < SUBSHELLS.length; i++) {
    const count = countSubshellElectrons(hotel, i);
    if (count > 0) {
      parts.push(`${SUBSHELLS[i].id}${toSuperscript(count)}`);
    }
  }
  return parts.length > 0 ? parts.join(' ') : 'Empty Hotel';
}

export function getShiftForIndex(shiftIndex: number): ElementShift {
  return ELEMENT_SHIFTS[shiftIndex % ELEMENT_SHIFTS.length];
}

/**
 * Validates placing the next electron into hotel[subIdx][boxIdx]
 * according to Aufbau Principle, Pauli Exclusion Principle, and Hund's Rule.
 */
export function validatePlacement(
  hotel: OrbitalBoxState[][],
  subIdx: number,
  boxIdx: number,
  targetElectrons: number
): PlacementResult {
  const placed = countTotalElectrons(hotel);
  if (placed >= targetElectrons) {
    return {
      valid: false,
      violation: 'COMPLETE',
      message: 'Shift already complete!',
    };
  }

  const lowestUnfilled = getLowestUnfilledSubshellIndex(hotel);
  const targetSub = SUBSHELLS[subIdx];
  const box = hotel[subIdx][boxIdx];

  // 1. Pauli Exclusion check if box is already full
  if (box.up && box.down) {
    return {
      valid: false,
      violation: 'PAULI',
      expectedSubshellIndex: lowestUnfilled,
      message: `PAULI EXCLUSION! ${targetSub.id} room is full (max 2 opposite spins).`,
    };
  }

  // 2. Aufbau Principle: cannot place in a higher-energy subshell while a lower one is unfilled
  if (subIdx > lowestUnfilled) {
    const expectedSub = SUBSHELLS[lowestUnfilled];
    return {
      valid: false,
      violation: 'AUFBAU',
      expectedSubshellIndex: lowestUnfilled,
      message: `AUFBAU VIOLATION! Fill lower-energy ${expectedSub.id} before ${targetSub.id}!`,
    };
  }

  // 3. Hund's Rule: if box already has ↑, all boxes in this subshell must have ↑ before pairing ↓
  if (box.up && !box.down) {
    const allHalfFilled = hotel[subIdx].every((b) => b.up);
    if (!allHalfFilled) {
      return {
        valid: false,
        violation: 'HUND',
        expectedSubshellIndex: subIdx,
        message: `HUND'S RULE VIOLATION! Half-fill all ${targetSub.id} rooms with ↑ before pairing!`,
      };
    }
    return {
      valid: true,
      spin: 'down',
      message: `Paired ↓ in ${targetSub.id}!`,
    };
  }

  // Empty box on the valid lowest unfilled subshell -> place ↑
  return {
    valid: true,
    spin: 'up',
    message: `Checked in ↑ to ${targetSub.id}!`,
  };
}
