import type { IsotopeId, IsotopeInfo, Specimen } from '../types';

export const TOTAL_ATOMS = 64;
export const MAX_HALF_LIFE_STEP = 6; // 64 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1; stepping past 6 triggers Quantum Reset

export const ISOTOPES: Record<IsotopeId, IsotopeInfo> = {
  'C-14': {
    id: 'C-14',
    parentSymbol: '¹⁴C',
    daughterSymbol: '¹⁴N',
    halfLifeYears: 5730,
    halfLifeLabel: '5,730 yrs',
    parentColorHex: 0x45f098,
    daughterColorHex: 0x6f8496,
    tagClass: 'isotope-tag',
    materialScope: 'Organic scrolls, wood & bone',
  },
  'K-40': {
    id: 'K-40',
    parentSymbol: '⁴⁰K',
    daughterSymbol: '⁴⁰Ar',
    halfLifeYears: 1_250_000_000,
    halfLifeLabel: '1.25 Gyr',
    parentColorHex: 0xf5b642,
    daughterColorHex: 0x7a8ca3,
    tagClass: 'isotope-tag k40',
    materialScope: 'Volcanic basalt & ancient strata',
  },
  'U-238': {
    id: 'U-238',
    parentSymbol: '²³⁸U',
    daughterSymbol: '²⁰⁶Pb',
    halfLifeYears: 4_470_000_000,
    halfLifeLabel: '4.47 Gyr',
    parentColorHex: 0x66ff7a,
    daughterColorHex: 0x70788a,
    tagClass: 'isotope-tag u238',
    materialScope: 'Meteorites & planetary crust',
  },
};

export const SPECIMENS: Specimen[] = [
  {
    id: 'scroll_bronze',
    index: 0,
    name: 'Alexandrian Star Scroll',
    spriteKey: 'artifact_scroll',
    isotope: 'C-14',
    wing: 'standard',
    dossierNote:
      'Ancient astronomical parchment sealed in wax. Measure remaining ¹⁴C to determine when the reeds were harvested.',
    targetHalfLives: 1,
    isForgery: false,
    eraName: 'Early Bronze Age (~3,700 BCE)',
    museumFact:
      'After exactly 1 half-life (5,730 years), half of the unstable Carbon-14 nuclei beta-decay into stable Nitrogen-14, leaving a crisp 50% (1:1) parent-to-daughter ratio.',
  },
  {
    id: 'cedar_bust',
    index: 1,
    name: 'Carved Cedar Ceremonial Bust',
    spriteKey: 'artifact_wood_mask',
    isotope: 'C-14',
    wing: 'standard',
    dossierNote:
      'Weathered ceremonial cedar timber with turquoise inlay. Step the ¹⁴C clock until the simulated ratio matches the mass-spec.',
    targetHalfLives: 2,
    isForgery: false,
    eraName: 'Dawn of the Holocene (~9,400 BCE)',
    museumFact:
      'Two half-lives reduce parent Carbon-14 to (1/2)² = 25% (16 of 64 atoms), with a 1:3 parent-to-daughter ratio—placing this carved cedar at the close of the last Ice Age.',
  },
  {
    id: 'volcanic_fern_rock',
    index: 2,
    name: 'Prehistoric Fern Basalt',
    spriteKey: 'artifact_volcanic_rock',
    isotope: 'K-40',
    wing: 'standard',
    dossierNote:
      'Volcanic basalt with potassium feldspar crystals. Radiocarbon is too short-lived for ancient rock—use Potassium-40!',
    targetHalfLives: 2,
    isForgery: false,
    eraName: 'Deep Crustal Basalt (2.50 Billion Years)',
    museumFact:
      'Potassium-40 decays into trapped Argon-40 gas with a 1.25-billion-year half-life. Geologists use K-Ar dating on volcanic ash layers to bracket dinosaur fossils and ancient Earth crust alike.',
  },
  {
    id: 'space_meteorite',
    index: 3,
    name: 'Chondrule Iron Meteorite',
    spriteKey: 'artifact_meteorite',
    isotope: 'U-238',
    wing: 'standard',
    dossierNote:
      'Sculpted space meteorite with gleaming mineral veins. Use Uranium-238 to measure its cosmic age.',
    targetHalfLives: 1,
    isForgery: false,
    eraName: 'Birth of the Solar System (4.47 Billion Years)',
    museumFact:
      'One full Uranium-238 half-life is 4.47 billion years—almost the exact age of our Solar System! Measuring ²³⁸U to ²⁰⁶Pb ratios in meteorites revealed Earth’s true 4.5-billion-year history.',
  },
  {
    id: 'paleolithic_scroll',
    index: 4,
    name: 'Ice-Age Archive Scroll',
    spriteKey: 'artifact_scroll',
    isotope: 'C-14',
    wing: 'standard',
    dossierNote:
      'Frail organic scroll preserved in a dry limestone cavern. Notice how each half-life halves only the remaining unstable atoms.',
    targetHalfLives: 4,
    isForgery: false,
    eraName: 'Upper Paleolithic (~20,900 BCE)',
    museumFact:
      'After 4 half-lives, only (1/2)⁴ = 6.25% (4 of 64 atoms) remain as Carbon-14—a 1:15 ratio. Exponential decay never drops linearly; it slows dramatically as fewer unstable nuclei remain.',
  },
  {
    id: 'forgery_scroll',
    index: 5,
    name: '“Medieval” Illuminated Scroll',
    spriteKey: 'artifact_forgery_scroll',
    isotope: 'C-14',
    wing: 'forgery',
    dossierNote:
      'SPECIAL EXHIBIT — Dealer claims ~11,500 yrs old (2 HL). Check the ¹⁴C mass-spec reading carefully for signs of a modern forgery!',
    targetHalfLives: 0,
    isForgery: true,
    claimedAgeText: 'Dealer claims: 11,500 yrs (25% ¹⁴C)',
    eraName: 'MODERN FORGERY EXPOSED (0 Years)',
    museumFact:
      'Busted! The mass spectrometer reads 100% parent ¹⁴C and 0% decay (0 half-lives), meaning the parchment was made from modern materials and artificially tea-stained to fake age!',
  },
  {
    id: 'forgery_scarab',
    index: 6,
    name: '“Primordial” Winged Scarab',
    spriteKey: 'artifact_forgery_idol',
    isotope: 'U-238',
    wing: 'forgery',
    dossierNote:
      'SPECIAL EXHIBIT — Dealer claims this gilded idol was carved from a 4.5-billion-year meteorite. Inspect its ²³⁸U → ²⁰⁶Pb ratio!',
    targetHalfLives: 0,
    isForgery: true,
    claimedAgeText: 'Dealer claims: 4.5 Billion Years (50% ²³⁸U)',
    eraName: 'MODERN FORGERY EXPOSED (Synthetic Glaze)',
    museumFact:
      'Case closed! The counterfeiter brushed fresh uranium paint onto a modern bronze casting—producing a glowing Geiger reading with 100% ²³⁸U and 0% radiogenic Lead-206 daughter atoms!',
  },
];

export const STANDARD_CASE_COUNT = SPECIMENS.filter((s) => s.wing === 'standard').length;

export function parentAtomsAtStep(step: number): number {
  const clamped = Math.max(0, Math.min(MAX_HALF_LIFE_STEP, Math.round(step)));
  return TOTAL_ATOMS / Math.pow(2, clamped);
}

export function parentPercentAtStep(step: number): number {
  return (parentAtomsAtStep(step) / TOTAL_ATOMS) * 100;
}

export function formatRatio(step: number): string {
  const parent = parentAtomsAtStep(step);
  const daughter = TOTAL_ATOMS - parent;
  if (daughter === 0) return '1:0';
  const denom = Math.round(daughter / parent);
  return `1:${denom}`;
}

export function formatPercent(pct: number): string {
  if (pct >= 100) return '100%';
  if (Number.isInteger(pct)) return `${pct}.0%`;
  if (pct >= 10) return `${pct.toFixed(1)}%`;
  return `${pct.toFixed(2)}%`;
}

export function formatAge(isotopeId: IsotopeId, step: number): string {
  if (step <= 0) return '0 years (Modern)';
  const yrs = ISOTOPES[isotopeId].halfLifeYears * step;
  if (yrs >= 1_000_000_000) {
    return `${(yrs / 1_000_000_000).toFixed(2)} Billion yrs`;
  }
  if (yrs >= 1_000_000) {
    return `${(yrs / 1_000_000).toFixed(1)} Million yrs`;
  }
  return `${yrs.toLocaleString('en-US')} yrs`;
}
