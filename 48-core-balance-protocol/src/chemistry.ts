import type { NuclearEquation, NuclideTerm } from './types';

export const EQUATION_BANK: NuclearEquation[] = [
  // --- ALPHA DECAY ---
  {
    id: 'alpha_u238',
    category: 'ALPHA DECAY',
    reactants: [{ mass: 238, atomic: 92, symbol: 'U' }],
    products: [
      { mass: 234, atomic: 90, symbol: 'Th' },
      { mass: 4, atomic: 2, symbol: 'He', isMissing: true },
    ],
    answer: { mass: 4, atomic: 2, symbol: 'He' },
    distractors: [
      { mass: 0, atomic: -1, symbol: 'e' },
      { mass: 1, atomic: 0, symbol: 'n' },
    ],
    hint: 'Mass drops by 4, atomic number drops by 2 (α particle).',
  },
  {
    id: 'alpha_ra226',
    category: 'ALPHA DECAY',
    reactants: [{ mass: 226, atomic: 88, symbol: 'Ra' }],
    products: [
      { mass: 222, atomic: 86, symbol: 'Rn', isMissing: true },
      { mass: 4, atomic: 2, symbol: 'He' },
    ],
    answer: { mass: 222, atomic: 86, symbol: 'Rn' },
    distractors: [
      { mass: 222, atomic: 87, symbol: 'Fr' },
      { mass: 224, atomic: 86, symbol: 'Rn' },
    ],
    hint: '226 − 4 = 222 mass; 88 − 2 = 86 (Radon).',
  },
  {
    id: 'alpha_po210',
    category: 'ALPHA DECAY',
    reactants: [{ mass: 210, atomic: 84, symbol: 'Po' }],
    products: [
      { mass: 206, atomic: 82, symbol: 'Pb', isMissing: true },
      { mass: 4, atomic: 2, symbol: 'He' },
    ],
    answer: { mass: 206, atomic: 82, symbol: 'Pb' },
    distractors: [
      { mass: 206, atomic: 83, symbol: 'Bi' },
      { mass: 208, atomic: 82, symbol: 'Pb' },
    ],
    hint: '210 − 4 = 206 mass; 84 − 2 = 82 (Lead).',
  },
  {
    id: 'alpha_pu239',
    category: 'ALPHA DECAY',
    reactants: [{ mass: 239, atomic: 94, symbol: 'Pu' }],
    products: [
      { mass: 235, atomic: 92, symbol: 'U', isMissing: true },
      { mass: 4, atomic: 2, symbol: 'He' },
    ],
    answer: { mass: 235, atomic: 92, symbol: 'U' },
    distractors: [
      { mass: 235, atomic: 93, symbol: 'Np' },
      { mass: 237, atomic: 92, symbol: 'U' },
    ],
    hint: '239 − 4 = 235 mass; 94 − 2 = 92 (Uranium).',
  },
  {
    id: 'alpha_rn222',
    category: 'ALPHA DECAY',
    reactants: [{ mass: 222, atomic: 86, symbol: 'Rn' }],
    products: [
      { mass: 218, atomic: 84, symbol: 'Po' },
      { mass: 4, atomic: 2, symbol: 'He', isMissing: true },
    ],
    answer: { mass: 4, atomic: 2, symbol: 'He' },
    distractors: [
      { mass: 4, atomic: 1, symbol: 'H' },
      { mass: 2, atomic: 2, symbol: 'He' },
    ],
    hint: 'Missing ΔA = 4 and ΔZ = 2: an alpha nucleus.',
  },

  // --- BETA DECAY ---
  {
    id: 'beta_c14',
    category: 'BETA DECAY',
    reactants: [{ mass: 14, atomic: 6, symbol: 'C' }],
    products: [
      { mass: 14, atomic: 7, symbol: 'N' },
      { mass: 0, atomic: -1, symbol: 'e', isMissing: true },
    ],
    answer: { mass: 0, atomic: -1, symbol: 'e' },
    distractors: [
      { mass: 0, atomic: 1, symbol: 'e' },
      { mass: 1, atomic: 0, symbol: 'n' },
    ],
    hint: 'Mass stays 14; Z goes 6 → 7, so emit a β⁻ electron (Z = −1).',
  },
  {
    id: 'beta_i131',
    category: 'BETA DECAY',
    reactants: [{ mass: 131, atomic: 53, symbol: 'I' }],
    products: [
      { mass: 131, atomic: 54, symbol: 'Xe', isMissing: true },
      { mass: 0, atomic: -1, symbol: 'e' },
    ],
    answer: { mass: 131, atomic: 54, symbol: 'Xe' },
    distractors: [
      { mass: 131, atomic: 52, symbol: 'Te' },
      { mass: 130, atomic: 54, symbol: 'Xe' },
    ],
    hint: '53 = Z + (−1) → Z = 54 (Xenon), mass stays 131.',
  },
  {
    id: 'beta_sr90',
    category: 'BETA DECAY',
    reactants: [{ mass: 90, atomic: 38, symbol: 'Sr' }],
    products: [
      { mass: 90, atomic: 39, symbol: 'Y', isMissing: true },
      { mass: 0, atomic: -1, symbol: 'e' },
    ],
    answer: { mass: 90, atomic: 39, symbol: 'Y' },
    distractors: [
      { mass: 90, atomic: 37, symbol: 'Rb' },
      { mass: 89, atomic: 39, symbol: 'Y' },
    ],
    hint: '38 = Z − 1 → Z = 39 (Yttrium), mass unchanged at 90.',
  },
  {
    id: 'beta_th234',
    category: 'BETA DECAY',
    reactants: [{ mass: 234, atomic: 90, symbol: 'Th' }],
    products: [
      { mass: 234, atomic: 91, symbol: 'Pa' },
      { mass: 0, atomic: -1, symbol: 'e', isMissing: true },
    ],
    answer: { mass: 0, atomic: -1, symbol: 'e' },
    distractors: [
      { mass: 4, atomic: 2, symbol: 'He' },
      { mass: 0, atomic: 1, symbol: 'e' },
    ],
    hint: '90 = 91 + (−1); beta-minus decay emits ⁰₋₁e.',
  },
  {
    id: 'beta_co60',
    category: 'BETA DECAY',
    reactants: [{ mass: 60, atomic: 27, symbol: 'Co' }],
    products: [
      { mass: 60, atomic: 28, symbol: 'Ni', isMissing: true },
      { mass: 0, atomic: -1, symbol: 'e' },
    ],
    answer: { mass: 60, atomic: 28, symbol: 'Ni' },
    distractors: [
      { mass: 60, atomic: 26, symbol: 'Fe' },
      { mass: 59, atomic: 28, symbol: 'Ni' },
    ],
    hint: '27 − (−1) = 28 (Nickel), mass stays 60.',
  },

  // --- NEUTRON FISSION ---
  {
    id: 'fission_u235_ba_kr',
    category: 'NEUTRON FISSION',
    reactants: [
      { mass: 235, atomic: 92, symbol: 'U' },
      { mass: 1, atomic: 0, symbol: 'n' },
    ],
    products: [
      { mass: 141, atomic: 56, symbol: 'Ba' },
      { mass: 92, atomic: 36, symbol: 'Kr' },
      { mass: 1, atomic: 0, symbol: 'n', coeff: 3, isMissing: true },
    ],
    answer: { mass: 1, atomic: 0, symbol: 'n', coeff: 3 },
    distractors: [
      { mass: 1, atomic: 0, symbol: 'n', coeff: 2 },
      { mass: 4, atomic: 2, symbol: 'He' },
    ],
    hint: 'Total A = 236; 141 + 92 = 233 → 3 neutrons left.',
  },
  {
    id: 'fission_u235_xe_sr',
    category: 'NEUTRON FISSION',
    reactants: [
      { mass: 235, atomic: 92, symbol: 'U' },
      { mass: 1, atomic: 0, symbol: 'n' },
    ],
    products: [
      { mass: 140, atomic: 54, symbol: 'Xe' },
      { mass: 94, atomic: 38, symbol: 'Sr' },
      { mass: 1, atomic: 0, symbol: 'n', coeff: 2, isMissing: true },
    ],
    answer: { mass: 1, atomic: 0, symbol: 'n', coeff: 2 },
    distractors: [
      { mass: 1, atomic: 0, symbol: 'n', coeff: 3 },
      { mass: 1, atomic: 1, symbol: 'H', coeff: 2 },
    ],
    hint: 'Total A = 236; 140 + 94 = 234 → 2 neutrons released.',
  },
  {
    id: 'fission_u235_missing_kr',
    category: 'NEUTRON FISSION',
    reactants: [
      { mass: 235, atomic: 92, symbol: 'U' },
      { mass: 1, atomic: 0, symbol: 'n' },
    ],
    products: [
      { mass: 144, atomic: 56, symbol: 'Ba' },
      { mass: 89, atomic: 36, symbol: 'Kr', isMissing: true },
      { mass: 1, atomic: 0, symbol: 'n', coeff: 3 },
    ],
    answer: { mass: 89, atomic: 36, symbol: 'Kr' },
    distractors: [
      { mass: 92, atomic: 36, symbol: 'Kr' },
      { mass: 89, atomic: 38, symbol: 'Sr' },
    ],
    hint: 'A: 236 − 144 − 3 = 89; Z: 92 − 56 = 36 (Krypton).',
  },
  {
    id: 'fission_pu239_xe_zr',
    category: 'NEUTRON FISSION',
    reactants: [
      { mass: 239, atomic: 94, symbol: 'Pu' },
      { mass: 1, atomic: 0, symbol: 'n' },
    ],
    products: [
      { mass: 137, atomic: 54, symbol: 'Xe' },
      { mass: 100, atomic: 40, symbol: 'Zr' },
      { mass: 1, atomic: 0, symbol: 'n', coeff: 3, isMissing: true },
    ],
    answer: { mass: 1, atomic: 0, symbol: 'n', coeff: 3 },
    distractors: [
      { mass: 1, atomic: 0, symbol: 'n', coeff: 1 },
      { mass: 0, atomic: -1, symbol: 'e', coeff: 3 },
    ],
    hint: 'Total A = 240; 137 + 100 = 237 → 3 neutrons released.',
  },

  // --- FUSION & CAPTURE ---
  {
    id: 'fusion_dt',
    category: 'FUSION & CAPTURE',
    reactants: [
      { mass: 2, atomic: 1, symbol: 'H' },
      { mass: 3, atomic: 1, symbol: 'H' },
    ],
    products: [
      { mass: 4, atomic: 2, symbol: 'He' },
      { mass: 1, atomic: 0, symbol: 'n', isMissing: true },
    ],
    answer: { mass: 1, atomic: 0, symbol: 'n' },
    distractors: [
      { mass: 1, atomic: 1, symbol: 'H' },
      { mass: 0, atomic: -1, symbol: 'e' },
    ],
    hint: 'A: 2 + 3 − 4 = 1; Z: 1 + 1 − 2 = 0 (1 neutron).',
  },
  {
    id: 'fusion_dd',
    category: 'FUSION & CAPTURE',
    reactants: [
      { mass: 2, atomic: 1, symbol: 'H' },
      { mass: 2, atomic: 1, symbol: 'H' },
    ],
    products: [
      { mass: 3, atomic: 2, symbol: 'He', isMissing: true },
      { mass: 1, atomic: 0, symbol: 'n' },
    ],
    answer: { mass: 3, atomic: 2, symbol: 'He' },
    distractors: [
      { mass: 4, atomic: 2, symbol: 'He' },
      { mass: 3, atomic: 1, symbol: 'H' },
    ],
    hint: 'A: 4 − 1 = 3; Z: 1 + 1 = 2 (Helium-3).',
  },
  {
    id: 'capture_n14',
    category: 'FUSION & CAPTURE',
    reactants: [
      { mass: 14, atomic: 7, symbol: 'N' },
      { mass: 4, atomic: 2, symbol: 'He' },
    ],
    products: [
      { mass: 17, atomic: 8, symbol: 'O' },
      { mass: 1, atomic: 1, symbol: 'H', isMissing: true },
    ],
    answer: { mass: 1, atomic: 1, symbol: 'H' },
    distractors: [
      { mass: 1, atomic: 0, symbol: 'n' },
      { mass: 0, atomic: 1, symbol: 'e' },
    ],
    hint: 'A: 18 − 17 = 1; Z: 9 − 8 = 1 (proton / ¹₁H).',
  },
  {
    id: 'capture_u238',
    category: 'FUSION & CAPTURE',
    reactants: [
      { mass: 238, atomic: 92, symbol: 'U' },
      { mass: 1, atomic: 0, symbol: 'n' },
    ],
    products: [
      { mass: 239, atomic: 92, symbol: 'U', isMissing: true },
    ],
    answer: { mass: 239, atomic: 92, symbol: 'U' },
    distractors: [
      { mass: 239, atomic: 93, symbol: 'Np' },
      { mass: 237, atomic: 92, symbol: 'U' },
    ],
    hint: 'Neutron capture adds +1 to mass A, +0 to charge Z.',
  },
];

export interface ShuffledChoice {
  term: NuclideTerm;
  isCorrect: boolean;
}

export function buildChoices(eq: NuclearEquation, rng: () => number = Math.random): ShuffledChoice[] {
  const choices: ShuffledChoice[] = [
    { term: eq.answer, isCorrect: true },
    { term: eq.distractors[0], isCorrect: false },
    { term: eq.distractors[1], isCorrect: false },
  ];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
}

export function pickNextEquation(shift: number, lastId: string | null): NuclearEquation {
  // Shift 1 favors alpha/beta + intro fission; Shift 2+ unlocks full pool
  const pool =
    shift === 1
      ? EQUATION_BANK.filter(
          (e) =>
            e.category === 'ALPHA DECAY' ||
            e.category === 'BETA DECAY' ||
            e.id === 'fission_u235_ba_kr' ||
            e.id === 'fusion_dt',
        )
      : EQUATION_BANK;
  const filtered = pool.filter((e) => e.id !== lastId);
  const src = filtered.length > 0 ? filtered : pool;
  return src[Math.floor(Math.random() * src.length)];
}

export function getConservationSummary(eq: NuclearEquation): string {
  const totalA = eq.reactants.reduce((acc, r) => acc + r.mass * (r.coeff ?? 1), 0);
  const totalZ = eq.reactants.reduce((acc, r) => acc + r.atomic * (r.coeff ?? 1), 0);
  return `ΣA = ${totalA}   ΣZ = ${totalZ}`;
}
