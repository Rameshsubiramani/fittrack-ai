import type { Equipment, Experience, MuscleId } from '../lib/types'

export type Pattern = 'push' | 'press' | 'pull' | 'row' | 'squat' | 'hinge' | 'lunge' | 'curl' | 'extension' | 'raise' | 'plank' | 'crunch' | 'twist' | 'calf' | 'bridge' | 'grip'
export type Joint = 'knee' | 'back' | 'shoulder' | 'wrist'

export interface Exercise {
  id: string
  name: string
  muscle: MuscleId
  secondary: MuscleId[]
  equipment: Equipment[] // any one of these is enough
  difficulty: Experience
  pattern: Pattern
  compound: boolean
  steps: string[]
  mistakes: string[]
  alternatives: Record<Experience, string>
  stress?: Joint[]
}

export const MUSCLES: Record<MuscleId, { name: string; side: 'front' | 'back' | 'both'; desc: string }> = {
  chest: { name: 'Chest', side: 'front', desc: 'Pectoralis major & minor – pushing and hugging movements.' },
  shoulders: { name: 'Shoulders', side: 'both', desc: 'Deltoids (front, side, rear) – overhead and lateral movements.' },
  biceps: { name: 'Biceps', side: 'front', desc: 'Biceps brachii – elbow flexion and forearm rotation.' },
  triceps: { name: 'Triceps', side: 'back', desc: 'Triceps brachii – elbow extension; 2/3 of upper-arm size.' },
  forearms: { name: 'Forearms', side: 'both', desc: 'Wrist flexors/extensors – grip strength.' },
  abs: { name: 'Abs', side: 'front', desc: 'Rectus abdominis – trunk flexion and core bracing.' },
  obliques: { name: 'Obliques', side: 'front', desc: 'Internal & external obliques – rotation and side-bending.' },
  back: { name: 'Upper & Lower Back', side: 'back', desc: 'Trapezius, rhomboids and spinal erectors – posture and pulling.' },
  lats: { name: 'Lats', side: 'back', desc: 'Latissimus dorsi – pulling down and back; creates the V-taper.' },
  glutes: { name: 'Glutes', side: 'back', desc: 'Gluteus maximus/medius – hip extension, the strongest muscle group.' },
  quadriceps: { name: 'Quadriceps', side: 'front', desc: 'Front thigh – knee extension, squatting and climbing.' },
  hamstrings: { name: 'Hamstrings', side: 'back', desc: 'Back thigh – knee flexion and hip extension.' },
  calves: { name: 'Calves', side: 'back', desc: 'Gastrocnemius & soleus – ankle extension, walking and jumping.' },
}

export const MUSCLE_IDS = Object.keys(MUSCLES) as MuscleId[]

const E = (e: Exercise) => e

export const EXERCISES: Exercise[] = [
  // CHEST
  E({ id: 'pushup', name: 'Push-up', muscle: 'chest', secondary: ['triceps', 'shoulders', 'abs'], equipment: ['bodyweight'], difficulty: 'beginner', pattern: 'push', compound: true, stress: ['wrist'],
    steps: ['Hands slightly wider than shoulders, body in a straight line from head to heels.', 'Brace your core and squeeze glutes.', 'Lower chest to about a fist above the floor, elbows ~45° from your body.', 'Press the floor away until arms are straight. Exhale on the way up.'],
    mistakes: ['Hips sagging or piking up', 'Elbows flared to 90°', 'Half reps – not lowering fully'],
    alternatives: { beginner: 'Incline / knee push-up', intermediate: 'Standard push-up', advanced: 'Decline or archer push-up' } }),
  E({ id: 'db-bench', name: 'Dumbbell Bench Press', muscle: 'chest', secondary: ['triceps', 'shoulders'], equipment: ['dumbbells'], difficulty: 'intermediate', pattern: 'press', compound: true, stress: ['shoulder'],
    steps: ['Lie on a bench (or floor) with a dumbbell in each hand above your chest.', 'Shoulder blades pulled back and down, feet flat.', 'Lower dumbbells to the sides of your chest under control (2–3 s).', 'Press up and slightly together without clanging the weights.'],
    mistakes: ['Bouncing weights off the chest', 'Lifting hips off the bench', 'Shoulders rolling forward at the top'],
    alternatives: { beginner: 'Dumbbell floor press', intermediate: 'Dumbbell bench press', advanced: 'Incline dumbbell press with pause' } }),
  E({ id: 'bb-bench', name: 'Barbell Bench Press', muscle: 'chest', secondary: ['triceps', 'shoulders'], equipment: ['barbell'], difficulty: 'intermediate', pattern: 'press', compound: true, stress: ['shoulder'],
    steps: ['Eyes under the bar, grip slightly wider than shoulders.', 'Retract shoulder blades, slight natural arch, feet planted.', 'Unrack and lower the bar to mid-chest with forearms vertical.', 'Drive the bar up and slightly back over the shoulders. Always use a spotter or safety pins.'],
    mistakes: ['Flaring elbows to 90°', 'Bar bouncing off chest', 'Training heavy without a spotter'],
    alternatives: { beginner: 'Machine chest press', intermediate: 'Barbell bench press', advanced: 'Paused bench / close-grip bench' } }),
  E({ id: 'chest-fly', name: 'Dumbbell / Cable Chest Fly', muscle: 'chest', secondary: ['shoulders'], equipment: ['dumbbells', 'machines', 'bands'], difficulty: 'beginner', pattern: 'push', compound: false, stress: ['shoulder'],
    steps: ['Hold weights above chest with a soft bend in the elbows.', 'Open arms in a wide arc until you feel a stretch across the chest.', 'Squeeze the chest to bring the weights back together.', 'Keep the elbow angle fixed throughout.'],
    mistakes: ['Going too heavy and turning it into a press', 'Over-stretching the shoulder at the bottom'],
    alternatives: { beginner: 'Band chest fly', intermediate: 'Dumbbell fly', advanced: 'Cable crossover (low-to-high)' } }),

  // SHOULDERS
  E({ id: 'ohp-db', name: 'Seated Dumbbell Shoulder Press', muscle: 'shoulders', secondary: ['triceps'], equipment: ['dumbbells'], difficulty: 'beginner', pattern: 'press', compound: true, stress: ['shoulder'],
    steps: ['Sit tall with back support, dumbbells at shoulder height, palms forward.', 'Brace your core and keep ribs down.', 'Press overhead until arms are nearly straight.', 'Lower slowly to ear level.'],
    mistakes: ['Excessive lower-back arch', 'Locking elbows forcefully', 'Lowering only halfway'],
    alternatives: { beginner: 'Band overhead press', intermediate: 'Seated dumbbell press', advanced: 'Standing barbell overhead press' } }),
  E({ id: 'lat-raise', name: 'Lateral Raise', muscle: 'shoulders', secondary: [], equipment: ['dumbbells', 'bands', 'machines'], difficulty: 'beginner', pattern: 'raise', compound: false,
    steps: ['Stand tall with light dumbbells at your sides.', 'With a slight elbow bend, raise arms out to the sides.', 'Stop at shoulder height, pinkies slightly up.', 'Lower slowly over 2–3 seconds.'],
    mistakes: ['Swinging with momentum', 'Shrugging the traps', 'Using weights that are too heavy'],
    alternatives: { beginner: 'Band lateral raise', intermediate: 'Dumbbell lateral raise', advanced: 'Cable lateral raise / lean-away raise' } }),
  E({ id: 'pike-pushup', name: 'Pike Push-up', muscle: 'shoulders', secondary: ['triceps'], equipment: ['bodyweight'], difficulty: 'intermediate', pattern: 'push', compound: true, stress: ['wrist', 'shoulder'],
    steps: ['Start in a push-up then walk feet in so hips are high (inverted V).', 'Bend elbows to lower the top of your head toward the floor.', 'Press back up, keeping hips high.', 'Elevate feet to make it harder.'],
    mistakes: ['Hips dropping into a normal push-up', 'Elbows flaring wide'],
    alternatives: { beginner: 'Wall shoulder taps', intermediate: 'Pike push-up', advanced: 'Elevated pike / wall handstand push-up' } }),
  E({ id: 'face-pull', name: 'Face Pull / Rear Delt Fly', muscle: 'shoulders', secondary: ['back'], equipment: ['bands', 'machines', 'dumbbells'], difficulty: 'beginner', pattern: 'row', compound: false,
    steps: ['Anchor a band/cable at face height (or bend over with dumbbells).', 'Pull toward your face, elbows high, hands apart.', 'Squeeze rear delts and upper back for 1 second.', 'Return slowly.'],
    mistakes: ['Pulling with the lower back', 'Elbows dropping low'],
    alternatives: { beginner: 'Band pull-apart', intermediate: 'Face pull', advanced: 'Reverse pec-deck / heavy rear delt fly' } }),

  // BICEPS
  E({ id: 'db-curl', name: 'Dumbbell Biceps Curl', muscle: 'biceps', secondary: ['forearms'], equipment: ['dumbbells'], difficulty: 'beginner', pattern: 'curl', compound: false,
    steps: ['Stand tall, dumbbells at sides, palms forward.', 'Keep elbows pinned to your sides.', 'Curl the weights up while squeezing the biceps.', 'Lower fully over 2–3 seconds.'],
    mistakes: ['Swinging the torso', 'Elbows drifting forward', 'Cutting the bottom half of the rep'],
    alternatives: { beginner: 'Band curl', intermediate: 'Dumbbell curl', advanced: 'Incline dumbbell curl' } }),
  E({ id: 'hammer-curl', name: 'Hammer Curl', muscle: 'biceps', secondary: ['forearms'], equipment: ['dumbbells', 'bands'], difficulty: 'beginner', pattern: 'curl', compound: false,
    steps: ['Hold dumbbells with palms facing each other (neutral grip).', 'Curl up keeping wrists neutral.', 'Pause at the top, lower slowly.'],
    mistakes: ['Rotating the wrist', 'Using momentum'],
    alternatives: { beginner: 'Band hammer curl', intermediate: 'Dumbbell hammer curl', advanced: 'Cross-body hammer curl' } }),
  E({ id: 'chinup', name: 'Chin-up (underhand)', muscle: 'biceps', secondary: ['lats', 'back'], equipment: ['pullupbar'], difficulty: 'intermediate', pattern: 'pull', compound: true, stress: ['shoulder'],
    steps: ['Hang from a bar with palms facing you, shoulder-width.', 'Pull your chest toward the bar, leading with the chest.', 'Chin clears the bar, then lower under control to a full hang.'],
    mistakes: ['Kipping / swinging', 'Partial range of motion'],
    alternatives: { beginner: 'Negative chin-ups / band assisted', intermediate: 'Chin-up', advanced: 'Weighted chin-up' } }),
  E({ id: 'towel-curl', name: 'Towel / Backpack Curl (home)', muscle: 'biceps', secondary: ['forearms'], equipment: ['bodyweight'], difficulty: 'beginner', pattern: 'curl', compound: false,
    steps: ['Fill a backpack with books or hold a towel under one foot.', 'Curl against the resistance, elbows at your sides.', 'Squeeze 1 s at the top, lower slowly.'],
    mistakes: ['Swinging the back', 'No control on the way down'],
    alternatives: { beginner: 'Towel isometric curl', intermediate: 'Backpack curl', advanced: 'Single-arm heavy backpack curl' } }),

  // TRICEPS
  E({ id: 'bench-dip', name: 'Bench Dip', muscle: 'triceps', secondary: ['chest', 'shoulders'], equipment: ['bodyweight', 'bench'], difficulty: 'beginner', pattern: 'push', compound: true, stress: ['shoulder', 'wrist'],
    steps: ['Hands on the edge of a bench or sturdy chair behind you.', 'Legs bent (easier) or straight (harder).', 'Lower until elbows reach ~90°, keeping back close to the bench.', 'Press up to straight arms.'],
    mistakes: ['Dropping too low (shoulder strain)', 'Elbows flaring outward'],
    alternatives: { beginner: 'Bent-knee bench dip', intermediate: 'Straight-leg bench dip', advanced: 'Parallel bar dip' } }),
  E({ id: 'oh-ext', name: 'Overhead Triceps Extension', muscle: 'triceps', secondary: [], equipment: ['dumbbells', 'bands'], difficulty: 'beginner', pattern: 'extension', compound: false, stress: ['shoulder'],
    steps: ['Hold one dumbbell with both hands overhead.', 'Keep elbows pointing forward and close to your head.', 'Lower the weight behind your head.', 'Extend arms fully, squeezing the triceps.'],
    mistakes: ['Elbows flaring wide', 'Arching the lower back'],
    alternatives: { beginner: 'Band overhead extension', intermediate: 'Dumbbell overhead extension', advanced: 'EZ-bar skull crusher' } }),
  E({ id: 'diamond', name: 'Diamond / Close-grip Push-up', muscle: 'triceps', secondary: ['chest'], equipment: ['bodyweight'], difficulty: 'intermediate', pattern: 'push', compound: true, stress: ['wrist'],
    steps: ['Push-up position with hands close (index fingers and thumbs forming a diamond).', 'Keep elbows tucked to your ribs.', 'Lower chest to your hands and press back up.'],
    mistakes: ['Elbows flaring', 'Sagging hips'],
    alternatives: { beginner: 'Close-grip incline push-up', intermediate: 'Diamond push-up', advanced: 'Decline diamond push-up' } }),
  E({ id: 'pushdown', name: 'Cable / Band Pushdown', muscle: 'triceps', secondary: [], equipment: ['machines', 'bands'], difficulty: 'beginner', pattern: 'extension', compound: false,
    steps: ['Anchor a band/cable high. Elbows at your sides.', 'Push down until arms are straight.', 'Squeeze, then return to 90° slowly.'],
    mistakes: ['Elbows moving forward', 'Leaning over the weight'],
    alternatives: { beginner: 'Band pushdown', intermediate: 'Cable rope pushdown', advanced: 'Single-arm cable pushdown' } }),

  // FOREARMS
  E({ id: 'farmer', name: "Farmer's Carry", muscle: 'forearms', secondary: ['back', 'abs'], equipment: ['dumbbells', 'bodyweight'], difficulty: 'beginner', pattern: 'grip', compound: true,
    steps: ['Pick up heavy dumbbells (or full water buckets) with a neutral grip.', 'Stand tall, shoulders back, core braced.', 'Walk 20–40 m with short, controlled steps.', 'Set down with a flat back.'],
    mistakes: ['Leaning to one side', 'Rounding the shoulders'],
    alternatives: { beginner: 'Water-bucket carry', intermediate: 'Dumbbell farmer’s carry', advanced: 'Heavy trap-bar / single-arm suitcase carry' } }),
  E({ id: 'wrist-curl', name: 'Wrist Curl & Reverse Wrist Curl', muscle: 'forearms', secondary: [], equipment: ['dumbbells', 'barbell', 'bands'], difficulty: 'beginner', pattern: 'curl', compound: false, stress: ['wrist'],
    steps: ['Rest forearms on your thighs, wrists just past the knees.', 'Palms up: curl the wrist up, lower slowly (flexors).', 'Palms down: lift the back of the hand (extensors).'],
    mistakes: ['Moving the forearm', 'Using too much weight'],
    alternatives: { beginner: 'Towel wring / grip squeeze', intermediate: 'Dumbbell wrist curl', advanced: 'Barbell wrist roller' } }),
  E({ id: 'dead-hang', name: 'Dead Hang', muscle: 'forearms', secondary: ['lats', 'shoulders'], equipment: ['pullupbar'], difficulty: 'beginner', pattern: 'grip', compound: false, stress: ['shoulder'],
    steps: ['Grip the bar shoulder-width, arms straight.', 'Hang with shoulders slightly engaged (not fully relaxed).', 'Hold for time, breathing steadily.'],
    mistakes: ['Holding breath', 'Swinging'],
    alternatives: { beginner: 'Feet-assisted hang', intermediate: 'Dead hang 30–60 s', advanced: 'Single-arm / towel hang' } }),

  // ABS
  E({ id: 'plank', name: 'Front Plank', muscle: 'abs', secondary: ['obliques', 'shoulders'], equipment: ['bodyweight'], difficulty: 'beginner', pattern: 'plank', compound: false,
    steps: ['Forearms on the floor, elbows under shoulders.', 'Body straight from head to heels; squeeze glutes.', 'Pull belly button in and breathe normally.', 'Hold for the target time.'],
    mistakes: ['Hips too high or sagging', 'Holding breath', 'Looking up and straining the neck'],
    alternatives: { beginner: 'Knee plank', intermediate: 'Front plank', advanced: 'RKC plank / plank with reach' } }),
  E({ id: 'crunch', name: 'Crunch / Reverse Crunch', muscle: 'abs', secondary: [], equipment: ['bodyweight'], difficulty: 'beginner', pattern: 'crunch', compound: false, stress: ['back'],
    steps: ['Lie on your back, knees bent, feet flat.', 'Curl your shoulders off the floor by shortening your ribs to hips.', 'Pause, then lower slowly. For reverse crunch, curl hips toward ribs.'],
    mistakes: ['Pulling the neck with hands', 'Using momentum'],
    alternatives: { beginner: 'Dead bug', intermediate: 'Crunch / reverse crunch', advanced: 'Hanging knee / leg raise' } }),
  E({ id: 'leg-raise', name: 'Hanging Knee / Leg Raise', muscle: 'abs', secondary: ['forearms'], equipment: ['pullupbar'], difficulty: 'advanced', pattern: 'crunch', compound: false, stress: ['back'],
    steps: ['Hang from a bar with straight arms.', 'Tilt the pelvis and raise knees (or straight legs) toward the chest.', 'Lower slowly without swinging.'],
    mistakes: ['Swinging', 'Just lifting legs without curling the pelvis'],
    alternatives: { beginner: 'Lying leg raise', intermediate: 'Hanging knee raise', advanced: 'Toes-to-bar' } }),

  // OBLIQUES
  E({ id: 'side-plank', name: 'Side Plank', muscle: 'obliques', secondary: ['abs', 'glutes'], equipment: ['bodyweight'], difficulty: 'beginner', pattern: 'plank', compound: false,
    steps: ['Lie on your side, elbow under shoulder.', 'Lift hips so the body forms a straight line.', 'Hold, then switch sides.'],
    mistakes: ['Hips sagging', 'Rolling forward'],
    alternatives: { beginner: 'Knee side plank', intermediate: 'Side plank', advanced: 'Side plank with leg lift / Copenhagen plank' } }),
  E({ id: 'russian-twist', name: 'Russian Twist', muscle: 'obliques', secondary: ['abs'], equipment: ['bodyweight', 'dumbbells'], difficulty: 'intermediate', pattern: 'twist', compound: false, stress: ['back'],
    steps: ['Sit with knees bent, lean back slightly with a long spine.', 'Rotate the torso side to side, hands (or weight) following.', 'Move slowly and control the rotation.'],
    mistakes: ['Rounding the lower back', 'Only moving the arms'],
    alternatives: { beginner: 'Seated twist feet down', intermediate: 'Russian twist', advanced: 'Weighted twist, feet up' } }),
  E({ id: 'woodchop', name: 'Band / Cable Woodchop', muscle: 'obliques', secondary: ['abs', 'shoulders'], equipment: ['bands', 'machines'], difficulty: 'intermediate', pattern: 'twist', compound: false,
    steps: ['Anchor band high to one side.', 'Pull diagonally across your body to the opposite hip.', 'Pivot the back foot and rotate through the torso.', 'Return slowly.'],
    mistakes: ['Bending the arms too much', 'Twisting from the lower back only'],
    alternatives: { beginner: 'Pallof press', intermediate: 'Woodchop', advanced: 'Heavy half-kneeling chop' } }),

  // BACK (traps, rhomboids, erectors)
  E({ id: 'db-row', name: 'One-arm Dumbbell Row', muscle: 'back', secondary: ['lats', 'biceps'], equipment: ['dumbbells'], difficulty: 'beginner', pattern: 'row', compound: true,
    steps: ['One knee and hand on a bench, back flat.', 'Pull the dumbbell toward your hip, elbow close.', 'Squeeze your shoulder blade, lower fully.'],
    mistakes: ['Rotating the torso', 'Shrugging the shoulder'],
    alternatives: { beginner: 'Band row', intermediate: 'One-arm dumbbell row', advanced: 'Barbell bent-over row' } }),
  E({ id: 'inverted-row', name: 'Inverted Row (table/bar)', muscle: 'back', secondary: ['lats', 'biceps'], equipment: ['bodyweight', 'pullupbar'], difficulty: 'beginner', pattern: 'row', compound: true,
    steps: ['Lie under a sturdy table or low bar, hold the edge.', 'Body straight, heels on the floor.', 'Pull chest to the edge, squeezing shoulder blades.', 'Lower under control.'],
    mistakes: ['Hips sagging', 'Partial reps'],
    alternatives: { beginner: 'Bent-knee inverted row', intermediate: 'Inverted row', advanced: 'Feet-elevated inverted row' } }),
  E({ id: 'deadlift', name: 'Romanian / Conventional Deadlift', muscle: 'back', secondary: ['hamstrings', 'glutes', 'forearms'], equipment: ['barbell', 'dumbbells'], difficulty: 'intermediate', pattern: 'hinge', compound: true, stress: ['back'],
    steps: ['Feet hip-width, bar over mid-foot.', 'Hinge at hips with a neutral spine, grip the bar.', 'Brace hard and stand up by driving the floor away.', 'Lower by pushing hips back, bar close to legs.'],
    mistakes: ['Rounding the lower back', 'Bar drifting forward', 'Hyper-extending at the top'],
    alternatives: { beginner: 'Dumbbell Romanian deadlift', intermediate: 'Barbell RDL', advanced: 'Conventional deadlift' } }),
  E({ id: 'superman', name: 'Superman / Back Extension', muscle: 'back', secondary: ['glutes', 'hamstrings'], equipment: ['bodyweight', 'machines'], difficulty: 'beginner', pattern: 'hinge', compound: false,
    steps: ['Lie face down, arms overhead.', 'Lift chest, arms and legs a few inches off the floor.', 'Hold 2 seconds, lower slowly.'],
    mistakes: ['Cranking the neck up', 'Lifting too high fast'],
    alternatives: { beginner: 'Bird dog', intermediate: 'Superman', advanced: '45° back extension with weight' } }),

  // LATS
  E({ id: 'pullup', name: 'Pull-up', muscle: 'lats', secondary: ['biceps', 'back'], equipment: ['pullupbar'], difficulty: 'intermediate', pattern: 'pull', compound: true, stress: ['shoulder'],
    steps: ['Hang with an overhand grip slightly wider than shoulders.', 'Pull elbows down toward your ribs.', 'Bring chin over the bar, lower to a full hang.'],
    mistakes: ['Kipping', 'Not reaching full hang', 'Shrugging'],
    alternatives: { beginner: 'Band-assisted / negative pull-up', intermediate: 'Pull-up', advanced: 'Weighted pull-up' } }),
  E({ id: 'lat-pulldown', name: 'Lat Pulldown', muscle: 'lats', secondary: ['biceps', 'back'], equipment: ['machines', 'bands'], difficulty: 'beginner', pattern: 'pull', compound: true,
    steps: ['Grip the bar slightly wider than shoulders, thighs locked in.', 'Lean back slightly, pull the bar to your upper chest.', 'Control the bar back up to straight arms.'],
    mistakes: ['Pulling behind the neck', 'Leaning far back and rowing'],
    alternatives: { beginner: 'Band lat pulldown', intermediate: 'Cable lat pulldown', advanced: 'Single-arm pulldown' } }),
  E({ id: 'db-pullover', name: 'Dumbbell Pullover', muscle: 'lats', secondary: ['chest', 'triceps'], equipment: ['dumbbells'], difficulty: 'intermediate', pattern: 'extension', compound: false, stress: ['shoulder'],
    steps: ['Lie across a bench, one dumbbell over your chest.', 'Lower it behind your head in an arc with slightly bent elbows.', 'Pull it back over the chest using the lats.'],
    mistakes: ['Bending elbows too much', 'Going past comfortable shoulder range'],
    alternatives: { beginner: 'Band straight-arm pulldown', intermediate: 'Dumbbell pullover', advanced: 'Cable straight-arm pulldown' } }),

  // GLUTES
  E({ id: 'glute-bridge', name: 'Glute Bridge / Hip Thrust', muscle: 'glutes', secondary: ['hamstrings'], equipment: ['bodyweight', 'dumbbells', 'barbell', 'bench'], difficulty: 'beginner', pattern: 'bridge', compound: true,
    steps: ['Lie on your back, knees bent, feet flat hip-width.', 'Drive through heels and lift hips until body is straight from knees to shoulders.', 'Squeeze glutes 1–2 s at the top, lower slowly.'],
    mistakes: ['Arching the lower back at the top', 'Pushing through toes'],
    alternatives: { beginner: 'Glute bridge', intermediate: 'Single-leg bridge / dumbbell hip thrust', advanced: 'Barbell hip thrust' } }),
  E({ id: 'bss', name: 'Bulgarian Split Squat', muscle: 'glutes', secondary: ['quadriceps', 'hamstrings'], equipment: ['bodyweight', 'dumbbells'], difficulty: 'intermediate', pattern: 'lunge', compound: true, stress: ['knee'],
    steps: ['Rear foot on a bench, front foot a stride ahead.', 'Lower straight down until the front thigh is near parallel.', 'Lean slightly forward for more glutes; push through the front heel.'],
    mistakes: ['Front knee caving in', 'Stance too short'],
    alternatives: { beginner: 'Split squat (both feet down)', intermediate: 'Bulgarian split squat', advanced: 'Weighted / deficit Bulgarian split squat' } }),
  E({ id: 'kickback', name: 'Donkey Kick / Cable Kickback', muscle: 'glutes', secondary: ['hamstrings'], equipment: ['bodyweight', 'bands', 'machines'], difficulty: 'beginner', pattern: 'bridge', compound: false,
    steps: ['On hands and knees (or standing at a cable).', 'Kick one leg back and up, knee bent 90°.', 'Squeeze the glute, avoid arching the back.'],
    mistakes: ['Arching the lower back', 'Swinging the leg'],
    alternatives: { beginner: 'Donkey kick', intermediate: 'Band kickback', advanced: 'Cable kickback' } }),

  // QUADS
  E({ id: 'squat-bw', name: 'Bodyweight / Goblet Squat', muscle: 'quadriceps', secondary: ['glutes', 'abs'], equipment: ['bodyweight', 'dumbbells'], difficulty: 'beginner', pattern: 'squat', compound: true, stress: ['knee'],
    steps: ['Feet shoulder-width, toes slightly out. Hold a dumbbell at chest (goblet) if available.', 'Sit down and back, knees tracking over toes.', 'Go as low as you can with a flat back (thighs ~parallel).', 'Drive up through the whole foot.'],
    mistakes: ['Knees caving inward', 'Heels lifting', 'Rounding the back'],
    alternatives: { beginner: 'Box / chair squat', intermediate: 'Goblet squat', advanced: 'Barbell back squat' } }),
  E({ id: 'bb-squat', name: 'Barbell Back Squat', muscle: 'quadriceps', secondary: ['glutes', 'hamstrings', 'back'], equipment: ['barbell'], difficulty: 'advanced', pattern: 'squat', compound: true, stress: ['knee', 'back'],
    steps: ['Bar on upper traps, hands just outside shoulders.', 'Brace (big breath into belly), unrack and step back.', 'Squat to at least parallel with a neutral spine.', 'Drive up, keeping chest proud. Use safety pins.'],
    mistakes: ['Good-morning the weight (hips rise first)', 'Knees caving', 'No safety setup'],
    alternatives: { beginner: 'Goblet squat', intermediate: 'Front / back squat', advanced: 'Paused back squat' } }),
  E({ id: 'lunge', name: 'Walking / Reverse Lunge', muscle: 'quadriceps', secondary: ['glutes', 'hamstrings'], equipment: ['bodyweight', 'dumbbells'], difficulty: 'beginner', pattern: 'lunge', compound: true, stress: ['knee'],
    steps: ['Stand tall. Step back (reverse) or forward (walking).', 'Lower until both knees are near 90°.', 'Push through the front heel to return.'],
    mistakes: ['Front knee collapsing inward', 'Short steps causing heel lift'],
    alternatives: { beginner: 'Reverse lunge holding support', intermediate: 'Walking lunge', advanced: 'Dumbbell walking lunge' } }),
  E({ id: 'leg-press', name: 'Leg Press', muscle: 'quadriceps', secondary: ['glutes'], equipment: ['machines'], difficulty: 'beginner', pattern: 'squat', compound: true, stress: ['knee'],
    steps: ['Feet shoulder-width on the platform.', 'Lower until knees reach ~90° without lower back lifting.', 'Press up without locking knees.'],
    mistakes: ['Lower back peeling off the pad', 'Locking knees hard'],
    alternatives: { beginner: 'Light leg press', intermediate: 'Leg press', advanced: 'Single-leg press' } }),

  // HAMSTRINGS
  E({ id: 'db-rdl', name: 'Dumbbell Romanian Deadlift', muscle: 'hamstrings', secondary: ['glutes', 'back'], equipment: ['dumbbells', 'barbell'], difficulty: 'beginner', pattern: 'hinge', compound: true, stress: ['back'],
    steps: ['Hold dumbbells in front of thighs, soft knees.', 'Push hips back, sliding weights down the legs.', 'Stop when you feel a strong hamstring stretch (back stays flat).', 'Squeeze glutes to stand.'],
    mistakes: ['Rounding the back', 'Bending knees too much (turns into a squat)'],
    alternatives: { beginner: 'Hip hinge with dowel', intermediate: 'Dumbbell RDL', advanced: 'Single-leg RDL / barbell RDL' } }),
  E({ id: 'nordic', name: 'Hamstring Curl / Slider Curl', muscle: 'hamstrings', secondary: ['glutes'], equipment: ['bodyweight', 'machines', 'bands'], difficulty: 'intermediate', pattern: 'bridge', compound: false, stress: ['knee'],
    steps: ['Lie on your back, heels on a towel (smooth floor) or use a machine.', 'Lift hips, then curl heels toward glutes.', 'Extend slowly while keeping hips up.'],
    mistakes: ['Hips dropping', 'Rushing the lowering phase'],
    alternatives: { beginner: 'Band leg curl', intermediate: 'Slider / machine leg curl', advanced: 'Nordic hamstring curl' } }),
  E({ id: 'good-morning', name: 'Good Morning', muscle: 'hamstrings', secondary: ['back', 'glutes'], equipment: ['bodyweight', 'barbell', 'bands'], difficulty: 'intermediate', pattern: 'hinge', compound: true, stress: ['back'],
    steps: ['Hands behind head (or light bar on back).', 'Hinge forward with soft knees and flat back.', 'Return by driving hips forward.'],
    mistakes: ['Rounding the spine', 'Going too heavy'],
    alternatives: { beginner: 'Bodyweight good morning', intermediate: 'Band good morning', advanced: 'Barbell good morning' } }),

  // CALVES
  E({ id: 'calf-raise', name: 'Standing Calf Raise', muscle: 'calves', secondary: [], equipment: ['bodyweight', 'dumbbells', 'machines'], difficulty: 'beginner', pattern: 'calf', compound: false,
    steps: ['Stand on a step edge with heels hanging.', 'Rise onto your toes as high as possible, pause 1 s.', 'Lower heels below the step for a full stretch.'],
    mistakes: ['Bouncing', 'Partial range'],
    alternatives: { beginner: 'Two-leg floor calf raise', intermediate: 'Step calf raise', advanced: 'Single-leg weighted calf raise' } }),
  E({ id: 'seated-calf', name: 'Seated Calf Raise', muscle: 'calves', secondary: [], equipment: ['dumbbells', 'machines', 'bodyweight'], difficulty: 'beginner', pattern: 'calf', compound: false,
    steps: ['Sit with feet flat, weight (or backpack) on knees.', 'Raise heels as high as possible.', 'Lower slowly. Targets the soleus.'],
    mistakes: ['Rushing reps', 'Too light to be challenging'],
    alternatives: { beginner: 'Seated raise no weight', intermediate: 'Dumbbell seated raise', advanced: 'Machine seated raise with pauses' } }),
  E({ id: 'jump-rope', name: 'Jump Rope / Pogo Hops', muscle: 'calves', secondary: ['quadriceps'], equipment: ['bodyweight'], difficulty: 'intermediate', pattern: 'calf', compound: false, stress: ['knee'],
    steps: ['Stay on the balls of your feet, small quick hops.', 'Keep knees soft and core tight.', 'Work in intervals (e.g. 30 s on / 30 s off).'],
    mistakes: ['Landing on heels', 'Jumping too high'],
    alternatives: { beginner: 'Marching / low hops', intermediate: 'Jump rope intervals', advanced: 'Double-unders' } }),
]

export const byMuscle = (m: MuscleId) => EXERCISES.filter((e) => e.muscle === m)

export function hasEquipment(e: Exercise, eq: Equipment[]) {
  return e.equipment.some((x) => x === 'bodyweight' || eq.includes(x))
}

export const LEVEL_ORDER: Experience[] = ['beginner', 'intermediate', 'advanced']
