import type { Allergen, DietPref } from '../lib/types'

export type FoodType = 'veg' | 'egg' | 'nonveg'
export interface Food {
  id: string; name: string
  unit: 'pc' | 'g' | 'ml' | 'cup' | 'tbsp' | 'slice'
  per: number // macros are given per this many units
  kcal: number; p: number; c: number; f: number; fi: number
  step: number; type: FoodType; allergens: Allergen[]; label?: string
}

// Approximate values from IFCT 2017 (NIN, India) / USDA for home-style preparation
export const FOODS: Record<string, Food> = {
  idli: { id: 'idli', name: 'Idli', unit: 'pc', per: 1, kcal: 58, p: 2, c: 12, f: 0.4, fi: 0.8, step: 1, type: 'veg', allergens: [] },
  dosa: { id: 'dosa', name: 'Plain dosa (less oil)', unit: 'pc', per: 1, kcal: 135, p: 3, c: 22, f: 4, fi: 1, step: 1, type: 'veg', allergens: [] },
  ragidosa: { id: 'ragidosa', name: 'Ragi dosa', unit: 'pc', per: 1, kcal: 120, p: 3, c: 21, f: 3, fi: 2.5, step: 1, type: 'veg', allergens: [] },
  sambar: { id: 'sambar', name: 'Sambar', unit: 'cup', per: 1, kcal: 90, p: 4.5, c: 13, f: 2.5, fi: 3.5, step: 0.5, type: 'veg', allergens: [] },
  chutney: { id: 'chutney', name: 'Coconut / tomato chutney', unit: 'tbsp', per: 2, kcal: 60, p: 1, c: 3, f: 5, fi: 1.2, step: 1, type: 'veg', allergens: [] },
  oats: { id: 'oats', name: 'Rolled oats (dry)', unit: 'g', per: 40, kcal: 150, p: 5, c: 27, f: 2.6, fi: 4, step: 10, type: 'veg', allergens: [] },
  milk: { id: 'milk', name: 'Toned milk', unit: 'ml', per: 200, kcal: 120, p: 6.4, c: 9.6, f: 6, fi: 0, step: 50, type: 'veg', allergens: ['dairy'] },
  soymilk: { id: 'soymilk', name: 'Soy milk (unsweetened)', unit: 'ml', per: 200, kcal: 80, p: 7, c: 4, f: 4, fi: 1, step: 50, type: 'veg', allergens: ['soy'] },
  banana: { id: 'banana', name: 'Banana (medium)', unit: 'pc', per: 1, kcal: 105, p: 1.3, c: 27, f: 0.4, fi: 3, step: 0.5, type: 'veg', allergens: [] },
  apple: { id: 'apple', name: 'Apple', unit: 'pc', per: 1, kcal: 95, p: 0.5, c: 25, f: 0.3, fi: 4.4, step: 0.5, type: 'veg', allergens: [] },
  guava: { id: 'guava', name: 'Guava', unit: 'pc', per: 1, kcal: 68, p: 2.6, c: 14, f: 1, fi: 5.4, step: 0.5, type: 'veg', allergens: [] },
  papaya: { id: 'papaya', name: 'Papaya', unit: 'cup', per: 1, kcal: 62, p: 0.7, c: 16, f: 0.4, fi: 2.5, step: 0.5, type: 'veg', allergens: [] },
  dates: { id: 'dates', name: 'Dates', unit: 'pc', per: 2, kcal: 40, p: 0.3, c: 10.6, f: 0, fi: 1.1, step: 1, type: 'veg', allergens: [] },
  egg: { id: 'egg', name: 'Boiled egg (whole)', unit: 'pc', per: 1, kcal: 72, p: 6.3, c: 0.4, f: 4.8, fi: 0, step: 1, type: 'egg', allergens: ['egg'] },
  eggwhite: { id: 'eggwhite', name: 'Egg white', unit: 'pc', per: 1, kcal: 17, p: 3.6, c: 0.2, f: 0, fi: 0, step: 1, type: 'egg', allergens: ['egg'] },
  eggbhurji: { id: 'eggbhurji', name: 'Egg bhurji (2 eggs)', unit: 'cup', per: 1, kcal: 180, p: 13, c: 3, f: 13, fi: 0.5, step: 0.5, type: 'egg', allergens: ['egg'] },
  chapati: { id: 'chapati', name: 'Chapati (no ghee)', unit: 'pc', per: 1, kcal: 100, p: 3, c: 18, f: 2, fi: 2.5, step: 1, type: 'veg', allergens: ['gluten'] },
  rice: { id: 'rice', name: 'Cooked rice', unit: 'g', per: 150, kcal: 195, p: 4, c: 43, f: 0.4, fi: 0.6, step: 25, type: 'veg', allergens: [] },
  millet: { id: 'millet', name: 'Cooked millet (ragi/foxtail)', unit: 'g', per: 150, kcal: 180, p: 5, c: 36, f: 1.5, fi: 3.5, step: 25, type: 'veg', allergens: [] },
  dal: { id: 'dal', name: 'Dal (toor/moong) tadka', unit: 'cup', per: 1, kcal: 170, p: 9, c: 25, f: 3.5, fi: 6, step: 0.5, type: 'veg', allergens: [] },
  rajma: { id: 'rajma', name: 'Rajma / chole curry', unit: 'cup', per: 1, kcal: 210, p: 10, c: 30, f: 5, fi: 8, step: 0.5, type: 'veg', allergens: [] },
  chicken: { id: 'chicken', name: 'Chicken curry (breast, less oil)', unit: 'g', per: 100, kcal: 190, p: 27, c: 3, f: 7, fi: 0.5, step: 25, type: 'nonveg', allergens: [] },
  grilledchicken: { id: 'grilledchicken', name: 'Grilled / tandoori chicken', unit: 'g', per: 100, kcal: 165, p: 31, c: 0, f: 3.6, fi: 0, step: 25, type: 'nonveg', allergens: [] },
  fish: { id: 'fish', name: 'Fish curry (rohu/seer)', unit: 'g', per: 100, kcal: 170, p: 22, c: 4, f: 7, fi: 0.3, step: 25, type: 'nonveg', allergens: ['fish'] },
  paneer: { id: 'paneer', name: 'Paneer (low-fat) bhurji/tikka', unit: 'g', per: 100, kcal: 210, p: 20, c: 4, f: 13, fi: 0, step: 25, type: 'veg', allergens: ['dairy'] },
  tofu: { id: 'tofu', name: 'Tofu stir-fry', unit: 'g', per: 100, kcal: 145, p: 15, c: 4, f: 8, fi: 1, step: 25, type: 'veg', allergens: ['soy'] },
  soya: { id: 'soya', name: 'Soya chunks curry (dry wt)', unit: 'g', per: 30, kcal: 105, p: 15.6, c: 10, f: 0.2, fi: 4, step: 10, type: 'veg', allergens: ['soy'] },
  curd: { id: 'curd', name: 'Curd / dahi', unit: 'g', per: 150, kcal: 90, p: 5, c: 7, f: 4.5, fi: 0, step: 50, type: 'veg', allergens: ['dairy'] },
  greekyog: { id: 'greekyog', name: 'Hung curd / Greek yoghurt', unit: 'g', per: 100, kcal: 75, p: 9, c: 4, f: 2.5, fi: 0, step: 50, type: 'veg', allergens: ['dairy'] },
  buttermilk: { id: 'buttermilk', name: 'Buttermilk (chaas)', unit: 'ml', per: 250, kcal: 40, p: 2, c: 4.8, f: 1, fi: 0, step: 50, type: 'veg', allergens: ['dairy'] },
  sabzi: { id: 'sabzi', name: 'Mixed vegetable sabzi / poriyal', unit: 'cup', per: 1, kcal: 110, p: 3, c: 12, f: 6, fi: 4, step: 0.5, type: 'veg', allergens: [] },
  salad: { id: 'salad', name: 'Salad (cucumber, carrot, tomato)', unit: 'cup', per: 1, kcal: 35, p: 1.5, c: 7, f: 0.2, fi: 2.5, step: 0.5, type: 'veg', allergens: [] },
  chana: { id: 'chana', name: 'Roasted chana', unit: 'g', per: 30, kcal: 110, p: 6.5, c: 17, f: 1.8, fi: 5, step: 10, type: 'veg', allergens: [] },
  sprouts: { id: 'sprouts', name: 'Moong sprouts chaat', unit: 'cup', per: 1, kcal: 100, p: 7, c: 15, f: 0.5, fi: 4, step: 0.5, type: 'veg', allergens: [] },
  sundal: { id: 'sundal', name: 'Chickpea sundal', unit: 'cup', per: 1, kcal: 160, p: 8, c: 24, f: 4, fi: 7, step: 0.5, type: 'veg', allergens: [] },
  peanuts: { id: 'peanuts', name: 'Roasted peanuts', unit: 'g', per: 20, kcal: 115, p: 5, c: 3, f: 10, fi: 1.7, step: 10, type: 'veg', allergens: ['peanut'] },
  almonds: { id: 'almonds', name: 'Almonds', unit: 'pc', per: 10, kcal: 70, p: 2.5, c: 2.5, f: 6, fi: 1.5, step: 5, type: 'veg', allergens: ['nuts'] },
  poha: { id: 'poha', name: 'Vegetable poha', unit: 'cup', per: 1, kcal: 180, p: 3.5, c: 32, f: 4.5, fi: 1.5, step: 0.5, type: 'veg', allergens: [] },
  upma: { id: 'upma', name: 'Rava upma with veggies', unit: 'cup', per: 1, kcal: 190, p: 5, c: 29, f: 6, fi: 2.5, step: 0.5, type: 'veg', allergens: ['gluten'] },
  sweetpotato: { id: 'sweetpotato', name: 'Boiled sweet potato', unit: 'g', per: 150, kcal: 130, p: 2.4, c: 30, f: 0.2, fi: 4.5, step: 25, type: 'veg', allergens: [] },
  bread: { id: 'bread', name: 'Whole-wheat bread', unit: 'slice', per: 2, kcal: 140, p: 6, c: 24, f: 2, fi: 3, step: 1, type: 'veg', allergens: ['gluten'] },
  pb: { id: 'pb', name: 'Peanut butter', unit: 'tbsp', per: 1, kcal: 95, p: 4, c: 3, f: 8, fi: 1, step: 0.5, type: 'veg', allergens: ['peanut'] },
  ragimalt: { id: 'ragimalt', name: 'Ragi malt (water, jaggery)', unit: 'ml', per: 250, kcal: 130, p: 3, c: 27, f: 1, fi: 3, step: 50, type: 'veg', allergens: [] },
  coconutwater: { id: 'coconutwater', name: 'Tender coconut water', unit: 'ml', per: 250, kcal: 48, p: 1.8, c: 9, f: 0.5, fi: 2.5, step: 50, type: 'veg', allergens: [] },
}

export interface MealItem { food: string; qty: number }
export interface MealOption { name: string; items: MealItem[] }
export type SlotId = 'breakfast' | 'midmorning' | 'lunch' | 'evening' | 'preworkout' | 'postworkout' | 'dinner'

export const SLOTS: { id: SlotId; label: string; time: string; share: number }[] = [
  { id: 'breakfast', label: 'Breakfast', time: '7:30 AM', share: 0.22 },
  { id: 'midmorning', label: 'Mid-morning snack', time: '10:30 AM', share: 0.08 },
  { id: 'lunch', label: 'Lunch', time: '1:00 PM', share: 0.26 },
  { id: 'evening', label: 'Evening snack', time: '4:30 PM', share: 0.07 },
  { id: 'preworkout', label: 'Pre-workout', time: '5:45 PM', share: 0.07 },
  { id: 'postworkout', label: 'Post-workout', time: '7:30 PM', share: 0.12 },
  { id: 'dinner', label: 'Dinner', time: '8:45 PM', share: 0.18 },
]

const o = (name: string, ...items: [string, number][]): MealOption => ({ name, items: items.map(([food, qty]) => ({ food, qty })) })

// Options are tried in rotation; any option violating diet/allergy rules is skipped.
export const MEAL_OPTIONS: Record<SlotId, MealOption[]> = {
  breakfast: [
    o('Idli, sambar & chutney', ['idli', 3], ['sambar', 1], ['chutney', 2]),
    o('Masala oats with milk', ['oats', 40], ['milk', 200], ['banana', 0.5]),
    o('Egg bhurji with chapati', ['eggbhurji', 1], ['chapati', 2], ['salad', 0.5]),
    o('Dosa with sambar', ['dosa', 2], ['sambar', 1], ['chutney', 2]),
    o('Vegetable poha with sprouts', ['poha', 1.5], ['sprouts', 0.5]),
    o('Boiled eggs, toast & fruit', ['egg', 2], ['bread', 2], ['banana', 1]),
    o('Ragi dosa with sambar', ['ragidosa', 2], ['sambar', 1], ['chutney', 2]),
    o('Upma with curd', ['upma', 1.5], ['curd', 100]),
    o('Oats with soy milk', ['oats', 40], ['soymilk', 200], ['apple', 0.5]),
  ],
  midmorning: [
    o('Fruit & buttermilk', ['guava', 1], ['buttermilk', 250]),
    o('Apple & almonds', ['apple', 1], ['almonds', 10]),
    o('Papaya & roasted chana', ['papaya', 1], ['chana', 20]),
    o('Coconut water & fruit', ['coconutwater', 250], ['banana', 0.5]),
  ],
  lunch: [
    o('Rice, dal, sabzi, curd & salad', ['rice', 150], ['dal', 1], ['sabzi', 1], ['curd', 100], ['salad', 1]),
    o('Chapati, chicken curry & salad', ['chapati', 2], ['chicken', 125], ['sabzi', 0.5], ['salad', 1]),
    o('Rice, fish curry & poriyal', ['rice', 150], ['fish', 125], ['sabzi', 1], ['salad', 0.5]),
    o('Chapati, rajma/chole & salad', ['chapati', 2], ['rajma', 1], ['salad', 1], ['buttermilk', 250]),
    o('Millet, sambar, paneer & salad', ['millet', 150], ['sambar', 1], ['paneer', 75], ['salad', 1]),
    o('Rice, egg curry, dal & salad', ['rice', 150], ['egg', 2], ['dal', 0.5], ['salad', 1]),
    o('Rice, soya chunks curry & sabzi', ['rice', 150], ['soya', 30], ['sabzi', 1], ['salad', 1]),
    o('Millet, dal & tofu stir-fry', ['millet', 150], ['dal', 1], ['tofu', 75], ['salad', 1]),
  ],
  evening: [
    o('Sprouts chaat', ['sprouts', 1]),
    o('Roasted chana & green tea', ['chana', 30]),
    o('Chickpea sundal', ['sundal', 0.5]),
    o('Peanuts & fruit', ['peanuts', 20], ['guava', 0.5]),
    o('Buttermilk & chana', ['buttermilk', 250], ['chana', 20]),
  ],
  preworkout: [
    o('Banana & black coffee', ['banana', 1]),
    o('Dates & coconut water', ['dates', 4], ['coconutwater', 200]),
    o('Toast with peanut butter', ['bread', 1], ['pb', 1]),
    o('Boiled sweet potato', ['sweetpotato', 100]),
  ],
  postworkout: [
    o('Egg whites & banana', ['eggwhite', 4], ['banana', 1]),
    o('Paneer bhurji & fruit', ['paneer', 75], ['apple', 0.5]),
    o('Grilled chicken & fruit', ['grilledchicken', 100], ['banana', 0.5]),
    o('Greek yoghurt & dates', ['greekyog', 150], ['dates', 2]),
    o('Soya chunks chaat', ['soya', 30], ['salad', 0.5]),
    o('Tofu & sweet potato', ['tofu', 100], ['sweetpotato', 75]),
    o('Roasted chana & coconut water', ['chana', 40], ['coconutwater', 250]),
  ],
  dinner: [
    o('Chapati, paneer sabzi & salad', ['chapati', 2], ['paneer', 75], ['sabzi', 0.5], ['salad', 1]),
    o('Chapati, grilled chicken & salad', ['chapati', 2], ['grilledchicken', 100], ['salad', 1]),
    o('Dosa, sambar & egg', ['dosa', 2], ['sambar', 1], ['egg', 1]),
    o('Millet, dal & sabzi', ['millet', 125], ['dal', 1], ['sabzi', 1]),
    o('Chapati, fish curry & salad', ['chapati', 2], ['fish', 100], ['salad', 1]),
    o('Idli, sambar & sprouts', ['idli', 3], ['sambar', 1], ['sprouts', 0.5]),
    o('Rice, rajma & salad', ['rice', 125], ['rajma', 1], ['salad', 1]),
  ],
}

export function allowedType(t: FoodType, d: DietPref) {
  if (d === 'nonveg') return true
  if (d === 'eggetarian') return t !== 'nonveg'
  return t === 'veg'
}
