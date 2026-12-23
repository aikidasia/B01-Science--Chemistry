import { EfficiencyGrade, MissionConfig, StoichiometryEval } from './types';

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    codeName: 'MISSION 01',
    title: 'ORBITAL RELAY SAT',
    shortTitle: 'Relay Sat',
    rocketKey: 'rocket_relay',
    equationDisplay: '2 H₂ + O₂ → 2 H₂O',
    fuelName: 'LIQUID HYDROGEN',
    fuelFormula: 'H₂',
    fuelMolarMass: 2,
    fuelCoeff: 2,
    oxName: 'LIQUID OXYGEN',
    oxFormula: 'O₂',
    oxMolarMass: 32,
    oxCoeff: 1,
    targetBurnKg: 900,
    targetFuelKg: 100,
    targetOxKg: 800,
    maxFuelKg: 250,
    maxOxKg: 1400,
    fuelStep: 5,
    oxStep: 20,
    fuelBigStep: 25,
    oxBigStep: 100,
    targetAltitudeKm: 200,
    dryMassKg: 420,
    driftAccelX: 0,
    driftAccelY: 0,
    rcsAccel: 155,
    briefing:
      'Light orbital relay satellite. Balance liquid H₂ and O₂ (1:8 mass ratio) for 900 kg total propellant burn to reach 200 km orbit.',
  },
  {
    id: 2,
    codeName: 'MISSION 02',
    title: 'ASYMMETRIC CARGO POD',
    shortTitle: 'Cargo Pod',
    rocketKey: 'rocket_cargo',
    equationDisplay: '2 H₂ + O₂ → 2 H₂O',
    fuelName: 'LIQUID HYDROGEN',
    fuelFormula: 'H₂',
    fuelMolarMass: 2,
    fuelCoeff: 2,
    oxName: 'LIQUID OXYGEN',
    oxFormula: 'O₂',
    oxMolarMass: 32,
    oxCoeff: 1,
    targetBurnKg: 1350,
    targetFuelKg: 150,
    targetOxKg: 1200,
    maxFuelKg: 350,
    maxOxKg: 2000,
    fuelStep: 5,
    oxStep: 25,
    fuelBigStep: 25,
    oxBigStep: 100,
    targetAltitudeKm: 320,
    dryMassKg: 640,
    driftAccelX: -8,
    driftAccelY: 22,
    rcsAccel: 135,
    briefing:
      'Side-mounted cargo pod adds orbital drift! Calculate exact hydrolox mass for a 1,350 kg burn and counteract asymmetric drift during docking.',
  },
  {
    id: 3,
    codeName: 'MISSION 03',
    title: 'MULTI-STAGE HEAVY PAYLOAD',
    shortTitle: 'Heavy Lift',
    rocketKey: 'rocket_heavy',
    equationDisplay: 'N₂H₄ + 2 H₂O₂ → N₂ + 4 H₂O',
    fuelName: 'HYDRAZINE',
    fuelFormula: 'N₂H₄',
    fuelMolarMass: 32,
    fuelCoeff: 1,
    oxName: 'HYDROGEN PEROXIDE',
    oxFormula: 'H₂O₂',
    oxMolarMass: 34,
    oxCoeff: 2,
    targetBurnKg: 2500,
    targetFuelKg: 800,
    targetOxKg: 1700,
    maxFuelKg: 1400,
    maxOxKg: 2800,
    fuelStep: 20,
    oxStep: 25,
    fuelBigStep: 100,
    oxBigStep: 100,
    targetAltitudeKm: 450,
    dryMassKg: 1150,
    driftAccelX: -12,
    driftAccelY: -18,
    rcsAccel: 118,
    briefing:
      'Hypergolic heavy-lift booster! Balance 1 mol N₂H₄ (32 g/mol) with 2 mol H₂O₂ (34 g/mol) for 2,500 kg total burn to reach 450 km station orbit.',
  },
];

export function evaluateStoichiometry(
  mission: MissionConfig,
  fuelKg: number,
  oxKg: number
): StoichiometryEval {
  const fKg = Math.max(0, fuelKg);
  const oKg = Math.max(0, oxKg);

  // Convert kg to moles (1 kg = 1000 g)
  const fuelMoles = (fKg * 1000) / mission.fuelMolarMass;
  const oxMoles = (oKg * 1000) / mission.oxMolarMass;

  // Reaction extent (moles of reaction possible from each reactant)
  const xiFuel = fuelMoles / mission.fuelCoeff;
  const xiOx = oxMoles / mission.oxCoeff;
  const xi = Math.min(xiFuel, xiOx);

  const burnedFuelKg = (xi * mission.fuelCoeff * mission.fuelMolarMass) / 1000;
  const burnedOxKg = (xi * mission.oxCoeff * mission.oxMolarMass) / 1000;
  const totalBurnedKg = burnedFuelKg + burnedOxKg;

  const excessFuelKg = Math.max(0, fKg - burnedFuelKg);
  const excessOxKg = Math.max(0, oKg - burnedOxKg);
  const excessTotalKg = excessFuelKg + excessOxKg;

  const idealOxPerFuel =
    (mission.oxCoeff * mission.oxMolarMass) /
    (mission.fuelCoeff * mission.fuelMolarMass);
  const actualOxPerFuel = fKg > 0 ? oKg / fKg : 0;

  let ratioErrorPct = 100;
  if (fKg > 0 && oKg > 0) {
    ratioErrorPct =
      (Math.abs(actualOxPerFuel - idealOxPerFuel) / idealOxPerFuel) * 100;
  }

  const isBalanced = fKg > 0 && oKg > 0 && ratioErrorPct <= 2.2;

  let limitingReactant: StoichiometryEval['limitingReactant'] = 'none';
  if (fKg > 0 || oKg > 0) {
    if (isBalanced) {
      limitingReactant = 'balanced';
    } else if (xiFuel < xiOx) {
      limitingReactant = 'fuel';
    } else {
      limitingReactant = 'oxidizer';
    }
  }

  // Physics-inspired apoapsis model:
  // Exact targetBurnKg with 0 excess reaches targetAltitudeKm * 1.03 cleanly.
  // Excess unburned propellant adds dead-weight mass penalty that drags down apoapsis.
  let predictedApoapsisKm = 0;
  if (totalBurnedKg > 0) {
    const nominalWet = mission.dryMassKg + mission.targetBurnKg;
    const nominalRatio = Math.log(nominalWet / mission.dryMassKg);

    const effectiveDry = mission.dryMassKg + excessTotalKg * 1.35;
    const actualWet = effectiveDry + totalBurnedKg;
    const actualRatio = Math.log(actualWet / effectiveDry);

    const deltaVFraction = actualRatio / nominalRatio;
    predictedApoapsisKm = Math.max(
      0,
      Math.round(mission.targetAltitudeKm * Math.pow(deltaVFraction, 1.35))
    );
  }

  // Efficiency score (0..100)
  const excessPenalty =
    totalBurnedKg > 0
      ? Math.min(55, (excessTotalKg / mission.targetBurnKg) * 95)
      : 55;
  const burnDeviationPenalty = Math.min(
    40,
    (Math.abs(totalBurnedKg - mission.targetBurnKg) / mission.targetBurnKg) * 55
  );
  const efficiencyScore = Math.max(
    0,
    Math.min(100, Math.round(100 - excessPenalty - burnDeviationPenalty))
  );

  let grade: EfficiencyGrade = 'D';
  if (efficiencyScore >= 95) grade = 'S';
  else if (efficiencyScore >= 85) grade = 'A';
  else if (efficiencyScore >= 72) grade = 'B';
  else if (efficiencyScore >= 55) grade = 'C';
  else grade = 'D';

  return {
    fuelKg: fKg,
    oxKg: oKg,
    fuelMoles,
    oxMoles,
    burnedFuelKg,
    burnedOxKg,
    totalBurnedKg,
    excessFuelKg,
    excessOxKg,
    excessTotalKg,
    limitingReactant,
    idealOxPerFuel,
    actualOxPerFuel,
    ratioErrorPct,
    isBalanced,
    predictedApoapsisKm,
    efficiencyScore,
    grade,
  };
}
