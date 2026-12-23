import { DishDef, DishId, IngredientId, StationKind, TriviaQuestion, UpgradeDef } from './types';

export const INGREDIENTS: Record<IngredientId, { id: IngredientId; label: string; shortLabel: string; icon: string; tint: number }> = {
  fruit: {
    id: 'fruit',
    label: 'Fresh Fruit',
    shortLabel: 'Fruit',
    icon: 'assets/sprites/dish_crate.png',
    tint: 0xef4444,
  },
  sugar: {
    id: 'sugar',
    label: 'Raw Sugar',
    shortLabel: 'Sugar',
    icon: 'assets/sprites/dish_sugarwater.png',
    tint: 0x38bdf8,
  },
  dough: {
    id: 'dough',
    label: 'Yeast Dough',
    shortLabel: 'Dough',
    icon: 'assets/sprites/dish_bread.png',
    tint: 0xf59e0b,
  },
  lemon_soda: {
    id: 'lemon_soda',
    label: 'Lemon + Soda',
    shortLabel: 'Lemon+Soda',
    icon: 'assets/sprites/dish_lemonade.png',
    tint: 0xeab308,
  },
};

export const DISHES: Record<Exclude<DishId, 'scrap'>, DishDef> = {
  sliced_fruit: {
    id: 'sliced_fruit',
    name: 'Sliced Fruit',
    changeType: 'physical',
    ingredient: 'fruit',
    station: 'prep_chop',
    stationShort: 'Chop',
    icon: 'assets/sprites/dish_fruit.png',
    clues: ['Shape Changed', 'Same Substance'],
    clueCallout: 'SHAPE ONLY! PHYSICAL!',
    baseScore: 100,
  },
  berry_icepop: {
    id: 'berry_icepop',
    name: 'Berry Ice Pop',
    changeType: 'physical',
    ingredient: 'fruit',
    station: 'prep_freeze',
    stationShort: 'Freeze',
    icon: 'assets/sprites/dish_icepop.png',
    clues: ['State Change', 'Reversible'],
    clueCallout: 'STATE CHANGE! PHYSICAL!',
    baseScore: 110,
  },
  sugar_water: {
    id: 'sugar_water',
    name: 'Sugar Water',
    changeType: 'physical',
    ingredient: 'sugar',
    station: 'prep_dissolve',
    stationShort: 'Dissolve',
    icon: 'assets/sprites/dish_sugarwater.png',
    clues: ['Dissolved Mix', 'Reversible'],
    clueCallout: 'DISSOLVED! PHYSICAL!',
    baseScore: 110,
  },
  caramel_sugar: {
    id: 'caramel_sugar',
    name: 'Caramelized Sugar',
    changeType: 'chemical',
    ingredient: 'sugar',
    station: 'prep_caramelize',
    stationShort: 'Caramelize',
    icon: 'assets/sprites/dish_caramel.png',
    clues: ['Color Shift', 'Sweet Odor', 'Heat'],
    clueCallout: 'COLOR SHIFT + ODOR! CHEMICAL!',
    baseScore: 140,
  },
  baked_bread: {
    id: 'baked_bread',
    name: 'Baked Bread',
    changeType: 'chemical',
    ingredient: 'dough',
    station: 'prep_bake',
    stationShort: 'Ferment/Bake',
    icon: 'assets/sprites/dish_bread.png',
    clues: ['Gas Bubbles', 'Golden Crust', 'Warm Aroma'],
    clueCallout: 'RISING GAS + AROMA! CHEMICAL!',
    baseScore: 140,
  },
  fizzy_lemonade: {
    id: 'fizzy_lemonade',
    name: 'Fizzy Lemonade',
    changeType: 'chemical',
    ingredient: 'lemon_soda',
    station: 'prep_react',
    stationShort: 'Acid-Base',
    icon: 'assets/sprites/dish_lemonade.png',
    clues: ['CO₂ Gas Bubbles', 'Fizzing Reaction'],
    clueCallout: 'CO₂ GAS BUBBLES! CHEMICAL!',
    baseScore: 150,
  },
};

export const DISH_LIST: DishDef[] = Object.values(DISHES);

/** Resolves what dish is produced when combining an ingredient at a prep station. */
export function resolveRecipe(ingredient: IngredientId, station: StationKind): DishId {
  for (const dish of DISH_LIST) {
    if (dish.ingredient === ingredient && dish.station === station) {
      return dish.id;
    }
  }
  return 'scrap';
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'auto_stirrer',
    name: 'Auto-Stirrer',
    icon: '🌀',
    description: 'Prep stations finish 35% faster per level!',
    maxLevel: 3,
    baseCost: 2,
    costStep: 1,
  },
  {
    id: 'speed_boots',
    name: 'Lab Speed Boots',
    icon: '👟',
    description: 'Chef zips across the café 18% faster per level!',
    maxLevel: 3,
    baseCost: 2,
    costStep: 1,
  },
  {
    id: 'warming_lamps',
    name: 'Warming Lamps',
    icon: '💡',
    description: 'Diners wait 25% longer before losing patience!',
    maxLevel: 2,
    baseCost: 3,
    costStep: 2,
  },
  {
    id: 'catalyst_flask',
    name: 'Catalyst Flask',
    icon: '⚗️',
    description: '+50 bonus points on every dish served!',
    maxLevel: 2,
    baseCost: 3,
    costStep: 2,
  },
];

export const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    prompt: 'Melting butter in a warm pan turns it from solid to liquid. What kind of change is this?',
    answer: 'physical',
    explanation: 'Melting only changes the state of matter — cooling it turns it right back into solid butter!',
  },
  {
    prompt: 'Mixing baking soda into lemon juice produces rapid fizzing CO₂ gas bubbles!',
    answer: 'chemical',
    explanation: 'New gas bubbles forming from an acid-base reaction prove a brand-new substance was created.',
  },
  {
    prompt: 'Chopping fresh apples and kiwi into bite-sized fruit salad slices.',
    answer: 'physical',
    explanation: 'Cutting only changes the size and shape — the fruit is still the exact same substance.',
  },
  {
    prompt: 'Heating white sugar until it turns glossy amber brown and smells like sweet caramel.',
    answer: 'chemical',
    explanation: 'Caramelization causes a permanent color shift and new odor — heat broke sugar into new compounds!',
  },
  {
    prompt: 'Dissolving a spoonful of sugar into a glass of clear water.',
    answer: 'physical',
    explanation: 'Dissolving forms a mixture. If you evaporate the water, the sugar crystals stay behind!',
  },
  {
    prompt: 'Yeast dough rising and baking into a golden-brown crusty loaf of bread.',
    answer: 'chemical',
    explanation: 'Fermentation produces CO₂ gas bubbles and baking creates a new golden crust and aroma.',
  },
  {
    prompt: 'Freezing berry juice in a mold to make a solid ice pop.',
    answer: 'physical',
    explanation: 'Freezing is a reversible state change from liquid to solid — no new substance forms.',
  },
  {
    prompt: 'Toasting a marshmallow over heat until its surface turns crisp brown and toasty.',
    answer: 'chemical',
    explanation: 'Browning and roasting aroma signal an irreversible chemical reaction!',
  },
  {
    prompt: 'Tossing lettuce, tomatoes, and cucumbers together in a salad bowl.',
    answer: 'physical',
    explanation: 'A tossed salad is a physical mixture — each ingredient keeps its own properties.',
  },
  {
    prompt: 'An iron skillet left wet overnight develops reddish-brown rust spots.',
    answer: 'chemical',
    explanation: 'Iron reacts with oxygen and water to form iron oxide (rust), a completely new substance.',
  },
  {
    prompt: 'Boiling a kettle of water so steam rises into the air.',
    answer: 'physical',
    explanation: 'Boiling changes liquid water into water vapor (gas), which is still H₂O!',
  },
  {
    prompt: 'Milk left out of the fridge turns sour, smells tangy, and forms curds.',
    answer: 'chemical',
    explanation: 'Bacteria convert milk sugars into acid — new odor and solid curds prove a chemical change!',
  },
];
