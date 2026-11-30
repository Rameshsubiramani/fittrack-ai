import { FOODS, MEAL_OPTIONS, SLOTS, allowedType, type Food, type MealOption, type SlotId } from '../data/foods'
import type { Allergen, DietPref } from './types'
import { round } from './calc'

export interface Macro { kcal: number; p: number; c: number; f: number; fi: number }
export interface PlannedItem { food: Food; qty: number; display: string; macro: Macro }
export interface PlannedMeal { slot: SlotId; label: string; time: string; name: string; items: PlannedItem[]; total: Macro; target: number }
export interface DayDiet { meals: PlannedMeal[]; total: Macro; boost?: string }

const zero = (): Macro => ({ kcal: 0, p: 0, c: 0, f: 0, fi: 0 })
const addM = (a: Macro, b: Macro): Macro => ({ kcal: a.kcal + b.kcal, p: a.p + b.p, c: a.c + b.c, f: a.f + b.f, fi: a.fi + b.fi })

export function macroOf(food: Food, qty: number): Macro {
  const k = qty / food.per
  return { kcal: food.kcal * k, p: food.p * k, c: food.c * k, f: food.f * k, fi: food.fi * k }
}

const unitText: Record<Food['unit'], (q: number) => string> = {
  pc: (q) => `${q} pc`, g: (q) => `${q} g`, ml: (q) => `${q} ml`, cup: (q) => `${q} cup${q > 1 ? 's' : ''}`, tbsp: (q) => `${q} tbsp`, slice: (q) => `${q} slice${q > 1 ? 's' : ''}`,
}

export function okFood(f: Food, diet: DietPref, allergies: Allergen[]) {
  return allowedType(f.type, diet) && !f.allergens.some((a) => allergies.includes(a))
}

function optionOk(o: MealOption, diet: DietPref, allergies: Allergen[]) {
  return o.items.every((i) => okFood(FOODS[i.food], diet, allergies))
}

function scaleOption(o: MealOption, targetKcal: number): PlannedItem[] {
  const base = o.items.reduce((t, i) => t + macroOf(FOODS[i.food], i.qty).kcal, 0)
  const s = Math.min(2.2, Math.max(0.5, targetKcal / base))
  return o.items.map((i) => {
    const food = FOODS[i.food]
    // salad / vegetables are "free" – don't shrink them
    const factor = food.id === 'salad' ? Math.max(1, s) : s
    let qty = Math.max(food.step, Math.round((i.qty * factor) / food.step) * food.step)
    qty = round(qty, 1)
    return { food, qty, display: unitText[food.unit](qty), macro: macroOf(food, qty) }
  })
}

const BOOSTERS: { food: string; qty: number }[] = [
  { food: 'grilledchicken', qty: 75 }, { food: 'eggwhite', qty: 3 }, { food: 'greekyog', qty: 150 }, { food: 'paneer', qty: 50 },
  { food: 'soya', qty: 25 }, { food: 'tofu', qty: 100 }, { food: 'sprouts', qty: 1 }, { food: 'chana', qty: 30 },
]

function buildMeals(dayIndex: number, calories: number, diet: DietPref, allergies: Allergen[], offsets: Partial<Record<SlotId, number>>): PlannedMeal[] {
  return SLOTS.map((slot, si) => {
    const opts = MEAL_OPTIONS[slot.id].filter((o) => optionOk(o, diet, allergies))
    const list = opts.length ? opts : [{ name: 'Seasonal fruit & salad', items: [{ food: 'apple', qty: 1 }, { food: 'salad', qty: 1 }] }]
    const pick = list[(dayIndex + si * 3 + (offsets[slot.id] ?? 0)) % list.length]
    const target = calories * slot.share
    const items = scaleOption(pick, target)
    const total = items.reduce((t, i) => addM(t, i.macro), zero())
    return { slot: slot.id, label: slot.label, time: slot.time, name: pick.name, items, total, target: Math.round(target) }
  })
}

function boosters(gap: number, diet: DietPref, allergies: Allergen[]): PlannedItem[] {
  const out: PlannedItem[] = []
  let left = gap
  for (const b of BOOSTERS) {
    if (left <= 8 || out.length >= 2) break
    const food = FOODS[b.food]
    if (!okFood(food, diet, allergies)) continue
    const perUnitP = food.p / food.per
    const qty = round(Math.min(Math.ceil(left / perUnitP / food.step) * food.step, b.qty * 2), 1)
    const item: PlannedItem = { food, qty, display: unitText[food.unit](qty), macro: macroOf(food, qty) }
    out.push(item)
    left -= item.macro.p
  }
  return out
}

export function planDay(dayIndex: number, calories: number, protein: number, diet: DietPref, allergies: Allergen[], offsets: Partial<Record<SlotId, number>> = {}): DayDiet {
  // pass 1: estimate protein gap and how many kcal protein boosters will need
  const sum = (ms: PlannedMeal[]) => ms.reduce((t, m) => addM(t, m.total), zero())
  const first = sum(buildMeals(dayIndex, calories, diet, allergies, offsets))
  const est = boosters(protein - first.p, diet, allergies).reduce((t, i) => t + i.macro.kcal, 0)
  // pass 2: build meals for the remaining calories, then add boosters to post-workout
  let meals = buildMeals(dayIndex, calories - est, diet, allergies, offsets)
  // correct rounding drift: rebuild once if more than 5% off
  const drift = sum(meals).kcal + est - calories
  if (Math.abs(drift) > calories * 0.05) meals = buildMeals(dayIndex, calories - est - drift, diet, allergies, offsets)
  const add = boosters(protein - sum(meals).p, diet, allergies)
  let boost: string | undefined
  if (add.length) {
    const post = meals.find((m) => m.slot === 'postworkout')!
    for (const it of add) { post.items.push(it); post.total = addM(post.total, it.macro) }
    boost = `Added ${add.map((i) => `${i.display} ${i.food.name}`).join(' + ')} to post-workout to reach your protein target.`
  }
  return { meals, total: sum(meals), boost }
}

export const fmt = (m: Macro) => ({ kcal: Math.round(m.kcal), p: Math.round(m.p), c: Math.round(m.c), f: Math.round(m.f), fi: Math.round(m.fi) })
