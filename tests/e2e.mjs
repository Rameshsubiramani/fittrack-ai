// End-to-end smoke test of the main flows. Usage: npm run build && node tests/e2e.mjs [baseUrl]
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import fs from 'node:fs'

const SHOTS = process.env.SHOTS || '/workspace/fittrack-ai-release/screens'
fs.mkdirSync(SHOTS, { recursive: true })
let base = process.argv[2]
let server
if (!base) {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4180', '--strictPort'], { stdio: 'ignore' })
  base = 'http://localhost:4180/'
  await new Promise((r) => setTimeout(r, 2500))
}
const exe = ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p))
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const results = []
const ok = (name, cond, extra = '') => { results.push([cond ? 'PASS' : 'FAIL', name, extra]); console.log(cond ? '✔' : '✘', name, extra) }
const errors = []

try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()) })

  // 1. Landing
  await page.goto(base)
  await page.getByTestId('cta-start').waitFor()
  ok('Landing page renders', await page.getByText('Train smarter with').isVisible())

  // 2. Profile
  await page.getByTestId('cta-start').click()
  await page.getByTestId('p-name').fill('Ramesh')
  await page.getByTestId('p-age').fill('32')
  await page.getByTestId('p-height').fill('172')
  await page.getByTestId('p-weight').fill('78')
  await page.getByTestId('p-target').fill('72')
  await page.getByRole('button', { name: 'Dumbbells' }).click()
  await page.getByTestId('save-profile').click()
  ok('Profile saves', await page.getByText('Saved').first().isVisible())

  // 3. BMI
  await page.getByTestId('nav-bmi').click()
  const bmiVal = await page.getByTestId('bmi-value').textContent()
  ok('BMI = 26.37 for 78 kg / 172 cm', bmiVal === '26.37', bmiVal)
  ok('WHO category Overweight', (await page.getByTestId('bmi-category').textContent()).includes('Overweight'))
  ok('Healthy range shown', (await page.getByTestId('healthy-range').textContent()).includes('54.7'))
  await page.getByTestId('bmi-save').click()

  // 4. Goal
  await page.getByTestId('nav-goals').click()
  await page.getByTestId('goal-lose').click()
  await page.getByTestId('save-goal').click()
  const kcal = Number(await page.getByTestId('kcal-target').textContent())
  ok('Calorie target is a moderate deficit', kcal > 1500 && kcal < 2300, String(kcal))

  // 5. Workout planner
  await page.getByTestId('nav-workout').click()
  await page.getByTestId('session-0').waitFor()
  ok('Workout plan has 7 days', (await page.locator('[data-testid^="session-"]').count()) === 7)
  ok('Session lists exercises', (await page.getByTestId('session-0').locator('tbody tr').count()) >= 3)

  // 6. Diet planner
  await page.getByTestId('nav-diet').click()
  await page.getByTestId('meal-dinner').waitFor()
  ok('Diet plan has 7 meal slots', (await page.locator('[data-testid^="meal-"]').count()) === 7)
  ok('Diet includes Indian foods', /Idli|Dosa|Chapati|Rice|Dal|Oats|Poha|Upma/.test(await page.locator('main').textContent()))

  // 7. 3D body
  await page.getByTestId('nav-body').click()
  await page.locator('canvas').waitFor({ timeout: 15000 })
  await page.waitForTimeout(1500)
  await page.getByTestId('chip-biceps').click()
  ok('Selecting a muscle shows its exercises', (await page.getByTestId('muscle-title').textContent()) === 'Biceps' && (await page.locator('[data-testid^="ex-"]').count()) >= 2)
  // click the 3D model itself (chest area, front view) – verifies raycast selection
  await page.getByTestId('view-front').click(); await page.waitForTimeout(900)
  const box = await page.locator('canvas').boundingBox()
  let clicked = null
  for (const [fx, fy] of [[0.42, 0.33], [0.58, 0.33], [0.5, 0.42], [0.46, 0.47], [0.43, 0.62]]) {
    await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy)
    await page.waitForTimeout(250)
    const t = await page.getByTestId('muscle-title').textContent()
    if (t !== 'Biceps') { clicked = t; break }
  }
  ok('Clicking the 3D model selects a front muscle', !!clicked && !['Lats', 'Upper & Lower Back', 'Triceps', 'Glutes', 'Hamstrings', 'Calves'].includes(clicked), clicked ?? 'no hit')
  await page.getByTestId('chip-chest').click(); await page.waitForTimeout(800)
  await page.screenshot({ path: `${SHOTS}/02-desktop-3d-body.png` })
  await page.getByTestId('view-back').click(); await page.waitForTimeout(1200)
  await page.getByTestId('chip-lats').click(); await page.waitForTimeout(600)
  await page.screenshot({ path: `${SHOTS}/03-desktop-3d-back-lats.png` })

  // 8. Challenge
  await page.getByTestId('nav-challenge').click()
  await page.getByTestId('cday-1').click()
  await page.getByTestId('mark-done').click()
  ok('30 day tiles', (await page.locator('[data-testid^="cday-"]').count()) === 30)
  ok('Day detail shows targets', /Calories/.test(await page.locator('main').textContent()))

  // 9. Tracker + autosave persistence
  await page.getByTestId('nav-tracker').click()
  await page.getByTestId('check-water').click()
  await page.getByTestId('field-weightKg').fill('77.6')
  await page.getByTestId('field-steps').fill('8200')
  await page.reload()
  await page.getByTestId('field-weightKg').waitFor()
  ok('Tracker autosaves (survives reload)', (await page.getByTestId('field-weightKg').inputValue()) === '77.6' && (await page.getByTestId('field-steps').inputValue()) === '8200')

  // 10. Assistant (no key -> built-in coach)
  await page.getByTestId('nav-assistant').click()
  await page.getByTestId('chat-input').fill('How much protein do I need?')
  await page.getByTestId('chat-send').click()
  await page.getByTestId('bot-msg').first().waitFor({ timeout: 30000 })
  ok('AI assistant replies with personalised protein', /\d+ g\/day/.test(await page.getByTestId('bot-msg').first().textContent()))

  // 11. Demo data + progress charts
  await page.getByTestId('nav-profile').click()
  page.once('dialog', (d) => d.accept())
  await page.getByTestId('load-demo').click()
  await page.getByTestId('greeting').waitFor()
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${SHOTS}/01-desktop-home-dashboard.png` })
  await page.getByTestId('nav-progress').click()
  await page.getByTestId('chart-weight').locator('svg.recharts-surface').waitFor()
  ok('Progress charts render', (await page.locator('svg.recharts-surface').count()) >= 8)
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${SHOTS}/04-desktop-progress-reports.png` })
  await page.getByTestId('tab-body').click()
  await page.getByTestId('mday-21').click()
  await page.getByTestId('m-waist').fill('89')
  ok('Measurement comparison table', (await page.getByTestId('measure-table').textContent()).includes('89'))

  // 12. Theme toggle
  await page.getByTestId('theme-toggle').click()
  ok('Light mode toggles', !(await page.evaluate(() => document.documentElement.classList.contains('dark'))))
  await page.getByTestId('nav-diet').click(); await page.waitForTimeout(1600)
  await page.screenshot({ path: `${SHOTS}/05-desktop-diet-light.png` })
  await page.getByTestId('theme-toggle').click()

  // 13. Mobile
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const mp = await m.newPage()
  await mp.goto(base)
  await mp.evaluate((s) => localStorage.setItem('fittrack-ai-v1', s), await page.evaluate(() => localStorage.getItem('fittrack-ai-v1')))
  await mp.goto(base + '#/'); await mp.reload()
  await mp.getByTestId('greeting').waitFor()
  await mp.screenshot({ path: `${SHOTS}/06-mobile-home.png` })
  await mp.goto(base + '#/body?m=abs'); await mp.locator('canvas').waitFor(); await mp.waitForTimeout(1500)
  await mp.screenshot({ path: `${SHOTS}/07-mobile-3d-body.png` })
  await mp.goto(base + '#/challenge'); await mp.waitForTimeout(800)
  await mp.screenshot({ path: `${SHOTS}/08-mobile-challenge.png` })
  await mp.getByTestId('menu-btn').click()
  ok('Mobile menu lists all 11 sections', (await mp.locator('[data-testid^="nav-"]:visible').count()) === 11)
  await m.close()
  await ctx.close()
} catch (e) {
  ok('Unexpected error', false, String(e))
} finally {
  ok('No runtime errors in console', errors.length === 0, errors.slice(0, 3).join(' | '))
  await browser.close()
  server?.kill()
  const fails = results.filter((r) => r[0] === 'FAIL').length
  console.log(`\n${results.length - fails}/${results.length} checks passed`)
  process.exit(fails ? 1 : 0)
}
