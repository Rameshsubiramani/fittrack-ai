import type { AppState, ChatMsg, CoachAction, MuscleId } from './types'
import { bmi, bmiCategory, challengeDay, nutritionTargets, healthyRange } from './calc'
import { MUSCLES, byMuscle, hasEquipment } from '../data/exercises'
import { buildChallenge } from './challenge'
import { fmt } from './diet'

/** Compact context string sent to the AI proxy (no personal identifiers beyond first name). */
export function buildContext(s: AppState): string {
  const p = s.profile
  if (!p) return 'User has not created a profile yet.'
  const g = s.goal
  const t = nutritionTargets(p, g?.type ?? 'maintain', s.kcalOffset)
  const logs = Object.values(s.logs).sort((a, b) => a.day - b.day)
  const last = logs.slice(-7)
  const done = logs.filter((l) => l.checks.workout).length
  const day = challengeDay(s.challengeStart)
  let today = ''
  if (g) {
    const c = buildChallenge(p, g, s.selectedMuscles, s.challengeStart, s.kcalOffset)[day - 1]
    today = `Today is challenge day ${day}: ${c.session.title} (${c.session.exercises.map((e) => `${e.name} ${e.sets}x${e.reps}`).join('; ') || c.session.cardio || 'rest'}). Meals: ${c.diet.meals.map((m) => `${m.label}: ${m.name}`).join('; ')}.`
  }
  return [
    `Name: ${p.name}. Age ${p.age}, ${p.gender}, ${p.heightCm} cm, ${p.weightKg} kg (BMI ${bmi(p.weightKg, p.heightCm)}), target ${g?.targetWeightKg ?? p.targetWeightKg} kg.`,
    `Goal: ${g?.type ?? 'not set'} over ${g?.timelineWeeks ?? '?'} weeks. Experience: ${p.experience}. Activity: ${p.activity}. Diet: ${p.diet} (Indian). Allergies: ${p.allergies.join(', ') || 'none'}.`,
    `Equipment: ${p.equipment.join(', ')}. Workout time: ${p.workoutMinutes} min/day. Injuries/limitations: ${p.injuries || 'none'}.`,
    `Targets: ${t.calories} kcal, protein ${t.protein} g, carbs ${t.carbs} g, fat ${t.fat} g, water ${t.waterL} L. BMR ${t.bmr}, TDEE ${t.tdee}.`,
    `Focus muscles: ${s.selectedMuscles.map((m) => MUSCLES[m].name).join(', ') || 'none'}. Workouts completed: ${done}/${logs.length} logged days.`,
    last.length ? `Last logs: ${last.map((l) => `D${l.day} ${l.weightKg ?? '-'}kg ${l.calories ?? '-'}kcal P${l.protein ?? '-'} sleep ${l.sleepH ?? '-'}h`).join(' | ')}` : 'No daily logs yet.',
    today,
  ].join('\n')
}

const has = (t: string, ...w: string[]) => w.some((x) => t.includes(x))
/** whole-word match */
const hw = (t: string, ...w: string[]) => w.some((x) => new RegExp(`\\b${x}s?\\b`).test(t))

/** Built-in rule-based coach used when no OpenAI key is configured (or offline). */
export function ruleCoach(input: string, s: AppState): ChatMsg {
  const t = input.toLowerCase()
  const p = s.profile
  const actions: CoachAction[] = []
  const reply = (content: string): ChatMsg => ({ role: 'assistant', content, actions: actions.length ? actions : undefined, source: 'coach' })

  if (!p) {
    actions.push({ label: 'Create my profile', type: 'nav', to: '/profile' })
    return reply("Hi! I'm your FitTrack coach. Create your profile first (age, height, weight, goal) so I can personalise workouts and Indian meal plans for you.")
  }
  const goal = s.goal?.type ?? 'maintain'
  const tg = nutritionTargets(p, goal, s.kcalOffset)
  const b = bmi(p.weightKg, p.heightCm)
  const logs = Object.values(s.logs).sort((a, b) => a.day - b.day)
  const day = challengeDay(s.challengeStart)
  const ch = s.goal ? buildChallenge(p, s.goal, s.selectedMuscles, s.challengeStart, s.kcalOffset)[day - 1] : null

  // muscle-specific question
  const muscleHit = (Object.keys(MUSCLES) as MuscleId[]).find((m) => hw(t, m) || t.includes(MUSCLES[m].name.toLowerCase()) ||
    (m === 'quadriceps' && hw(t, 'quad', 'thigh', 'leg')) || (m === 'abs' && hw(t, 'belly', 'stomach', 'six pack', 'core')) ||
    (m === 'lats' && has(t, 'v-taper', 'wings')) || (m === 'biceps' && hw(t, 'arm')) || (m === 'glutes' && hw(t, 'butt', 'hip')))

  if (has(t, 'pain', 'injur', 'hurt', 'sprain')) {
    const joint = ['knee', 'back', 'shoulder', 'wrist'].find((j) => t.includes(j))
    if (joint) actions.push({ label: `Avoid ${joint}-stressing exercises`, type: 'injury', value: joint })
    return reply(`Sorry to hear that. Sharp or worsening pain means **stop that exercise** – don't train through it. ${joint ? `I can de-prioritise exercises that load your ${joint} in your plan. ` : ''}Use pain-free ranges, apply ice for acute pain (first 48 h) and see a doctor or physiotherapist if it lasts more than a few days, swells, or you feel numbness. Mild muscle soreness (DOMS) 24–48 h after training is normal; joint pain is not.`)
  }
  if (has(t, 'sore', 'doms')) return reply('Muscle soreness 1–2 days after training is normal, especially in the first two weeks. Keep moving: a 20–30 min walk, light stretching, 7–9 h sleep and enough protein (' + tg.protein + ' g/day) speed recovery. Train a different muscle group today and avoid hard work on the sore muscle until it eases.')
  if (has(t, 'hungry', 'starving', 'craving')) {
    if (goal === 'lose') actions.push({ label: 'Add 100 kcal to my target', type: 'kcal', delta: 100 })
    return reply(`Hunger is common in a deficit. Try: (1) fill half your plate with vegetables/salad, (2) include protein at every meal (eggs, dal, paneer, chicken, curd), (3) drink a glass of water or buttermilk before meals, (4) sleep 7–9 h – poor sleep raises hunger. Your target is ${tg.calories} kcal. ${goal === 'lose' ? 'If you are constantly hungry and tired, a small +100 kcal adjustment is reasonable.' : ''}`)
  }
  if (has(t, 'not losing', 'plateau', 'stuck', 'no progress', 'not reducing', "isn't changing", 'not changing', 'not going down', 'same weight', 'not gaining', 'no change')) {
    const w = logs.filter((l) => l.weightKg)
    const trend = w.length >= 2 ? (w[w.length - 1].weightKg! - w[0].weightKg!).toFixed(1) : null
    if (goal === 'lose') actions.push({ label: 'Reduce target by 100 kcal', type: 'kcal', delta: -100 })
    if (goal === 'gain') actions.push({ label: 'Increase target by 100 kcal', type: 'kcal', delta: 100 })
    return reply(`${trend ? `Your logged weight has changed by ${trend} kg so far. ` : ''}Weight fluctuates 0.5–1.5 kg daily from water and salt, so judge by the weekly average over 2–3 weeks. Check: are you hitting ${tg.calories} kcal consistently (cooking oil and snacks count), sleeping 7+ h and reaching your step target? If the weekly average hasn't moved for 2–3 weeks, a 100 kcal adjustment is the safe next step – not a crash diet.`)
  }
  if (has(t, 'gain weight', 'skinny', 'underweight', 'bulk')) {
    actions.push({ label: 'Open Diet Planner', type: 'nav', to: '/diet' })
    return reply(`For healthy weight gain, eat about 10% above maintenance (your target: ${tg.calories} kcal) with ${tg.protein} g protein, and train with progressive overload 3–4 days a week. Easy calorie-dense Indian foods: banana + peanut butter, milk/ragi malt, curd rice, paneer, eggs, extra chapati and dal. Aim for 0.25–0.5 kg gain per week.`)
  }
  if (has(t, 'protein')) return reply(`Your protein target is **${tg.protein} g/day** (${tg.proteinPerKg} g/kg). Spread it over 4–5 meals of 25–35 g. Good ${p.diet === 'veg' ? 'vegetarian' : 'Indian'} sources: ${p.diet === 'veg' ? 'paneer (20 g/100 g), soya chunks (15 g/30 g), Greek yoghurt/hung curd, dal + rice, sprouts, chana, milk, tofu' : 'chicken breast (31 g/100 g), eggs (6 g each), fish, paneer, curd, dal, soya chunks'}. Protein powder is optional – food first.`)
  if (has(t, 'calorie', 'kcal', 'tdee', 'bmr', 'macro')) return reply(`Using the Mifflin–St Jeor equation: BMR ${tg.bmr} kcal × activity factor = TDEE ${tg.tdee} kcal. For your goal (${goal}) your target is **${tg.calories} kcal/day** (${tg.adjustmentPct}% adjustment${s.kcalOffset ? `, ${s.kcalOffset > 0 ? '+' : ''}${s.kcalOffset} manual` : ''}): protein ${tg.protein} g, carbs ${tg.carbs} g, fat ${tg.fat} g, fibre ~${tg.fibre} g, water ${tg.waterL} L+.`)
  if (has(t, 'bmi', 'overweight', 'obese', 'healthy weight')) {
    const [lo, hi] = healthyRange(p.heightCm)
    return reply(`Your BMI is **${b.toFixed(2)}** – ${bmiCategory(b).label}. The healthy BMI range for your height is ${lo}–${hi} kg. Remember BMI is a screening tool: it doesn't measure body fat directly, so muscular people can show a high BMI. Waist measurement and how your clothes fit are useful extra checks. (For South Asian adults, health risk can start at a lower BMI, around 23.)`)
  }
  if (has(t, 'creatine', 'supplement', 'whey', 'steroid', 'fat burner')) return reply('Supplements are optional. Whey protein is just convenient food protein. Creatine monohydrate (3–5 g/day) is the best-researched supplement for strength and is safe for healthy adults. Avoid "fat burners", steroids and anything promising rapid results – they are unnecessary and can be dangerous. Check with your doctor if you have kidney, liver or heart conditions.')
  if (has(t, 'warm up', 'warm-up', 'warmup', 'stretch', 'cool down', 'cooldown')) return reply('Warm-up (8 min): 3–5 min light cardio (brisk walk, spot jog, skipping), then dynamic moves – arm circles, hip circles, leg swings, bodyweight squats, cat–cow – and 1–2 light ramp-up sets of your first exercise. Cool-down (5 min): easy walk and 20–30 s static stretches for the muscles you trained. Save long static stretching for after training.')
  if (has(t, 'sleep', 'tired', 'fatigue')) return reply('Aim for 7–9 hours. Tips: fixed sleep/wake time, no screens 30–60 min before bed, dinner 2–3 h before sleep, dark cool room, limit tea/coffee after 3 PM. If you are always tired, check you are not under-eating, and take an extra rest day this week.')
  if (has(t, 'water', 'hydrat')) return reply(`Your water target is about **${tg.waterL} L/day**, plus ~0.5 L on training days and more in hot weather. Buttermilk, coconut water and dal count too. Pale-yellow urine is a good sign you are hydrated.`)
  if (hw(t, 'eat', 'diet', 'meal', 'food', 'breakfast', 'lunch', 'dinner')) {
    actions.push({ label: 'Open Diet Planner', type: 'nav', to: '/diet' })
    if (ch) return reply(`Today's ${p.diet === 'veg' ? 'vegetarian' : p.diet === 'eggetarian' ? 'eggetarian' : 'non-veg'} plan (~${fmt(ch.diet.total).kcal} kcal, ${fmt(ch.diet.total).p} g protein):\n${ch.diet.meals.map((m) => `• ${m.time} ${m.label}: ${m.name} – ${m.items.map((i) => `${i.display} ${i.food.name}`).join(', ')}`).join('\n')}`)
    return reply('Set your fitness goal first and I will build a full Indian meal plan for you.')
  }
  if (muscleHit) {
    const ex = byMuscle(muscleHit).filter((e) => hasEquipment(e, p.equipment)).slice(0, 3)
    actions.push({ label: `Show ${MUSCLES[muscleHit].name} on 3D model`, type: 'muscle', value: muscleHit })
    return reply(`Best ${MUSCLES[muscleHit].name.toLowerCase()} exercises with your equipment:\n${ex.map((e) => `• **${e.name}** (${e.difficulty}) – ${e.steps[0]} Common mistake: ${e.mistakes[0].toLowerCase()}.`).join('\n')}\nTrain it 2× per week with at least 48 h between hard sessions. ${muscleHit === 'abs' ? 'Note: visible abs depend mostly on body-fat level – you cannot spot-reduce belly fat with crunches.' : ''}`)
  }
  if (has(t, 'workout', 'exercise', 'today', 'train', 'gym')) {
    actions.push({ label: "Open today's challenge", type: 'nav', to: '/challenge' })
    if (ch) {
      const sx = ch.session
      return reply(`Day ${day} – **${sx.title}** (${ch.phase}).\n${sx.exercises.length ? sx.exercises.map((e) => `• ${e.name}: ${e.sets} × ${e.reps}, rest ${e.restSec}s`).join('\n') : sx.cardio ?? 'Rest and recover.'}${sx.cardio && sx.exercises.length ? `\n• Finisher: ${sx.cardio}` : ''}\nWarm up first and stop 1–2 reps before failure on most sets.`)
    }
    return reply('Choose your goal on the Fitness Goals page and I will generate your weekly plan.')
  }
  if (has(t, 'motivat', 'lazy', 'give up', 'skip')) {
    const done = logs.filter((l) => l.checks.workout).length
    return reply(`You've completed ${done} workout day${done === 1 ? '' : 's'} so far – that's real progress. On low-motivation days, commit to just the warm-up and first exercise; most of the time you will finish. Consistency beats intensity: 80% adherence for 12 weeks beats a perfect week followed by quitting.`)
  }
  if (hw(t, 'hi', 'hello', 'hey', 'vanakkam', 'namaste')) return reply(`Hi ${p.name.split(' ')[0]}! Ask me about today's workout, what to eat, protein, a specific muscle (e.g. "chest exercises"), soreness, or why your weight isn't changing.`)

  return reply(`Here's your snapshot: BMI ${b.toFixed(2)} (${bmiCategory(b).label}), goal **${goal}**, target ${tg.calories} kcal and ${tg.protein} g protein/day.${ch ? ` Today is Day ${day}: ${ch.session.title}.` : ''} You can ask me things like "what should I eat today?", "best exercises for back", "I'm always hungry", or "knee pain during squats".`)
}

export async function askCoach(history: ChatMsg[], s: AppState): Promise<ChatMsg> {
  const last = history[history.length - 1]?.content ?? ''
  const local = ruleCoach(last, s)
  try {
    const ctrl = new AbortController()
    const to = setTimeout(() => ctrl.abort(), 25000)
    const r = await fetch('./api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ messages: history.slice(-12).map(({ role, content }) => ({ role, content })), context: buildContext(s) }),
    })
    clearTimeout(to)
    if (!r.ok) return local
    const ct = r.headers.get('content-type') || ''
    if (!ct.includes('application/json')) return local
    const j = await r.json()
    if (!j.reply) return local
    return { role: 'assistant', content: j.reply, actions: local.actions, source: 'openai' }
  } catch {
    return local
  }
}
