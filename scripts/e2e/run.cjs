/**
 * End-to-end smoke test (Playwright). Not part of the Vercel build.
 *   BASE_URL=http://localhost:3000 npm run test:e2e
 * Requires a running app (`npm run build && npm start`). Account tests run only
 * when the server has a database (GET /api/auth/me → accounts: true).
 * Screenshots go to e2e-shots/ (git-ignored).
 */
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = 'e2e-shots';
fs.mkdirSync(OUT, { recursive: true });
let failures = 0;
const ok = (name) => console.log(`  ✓ ${name}`);
const bad = (name, e) => {
  failures++;
  console.log(`  ✗ ${name}: ${e && e.message ? e.message.split('\n')[0] : e}`);
};
async function step(name, fn) {
  try {
    await fn();
    ok(name);
  } catch (e) {
    bad(name, e);
  }
}
function expect(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function newPage(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/favicon|Failed to load resource|_vercel\/speed-insights/.test(m.text()) && page.errors.push(m.text()));
  return { ctx, page };
}

async function rateThroughToday(page, n) {
  await page.goto(`${BASE}/today`);
  for (let i = 0; i < n; i++) {
    await page.getByRole('button', { name: 'Reveal answer' }).first().click({ timeout: 10000 });
    await page.locator('.rating[data-r="3"]').click();
    await page.waitForTimeout(400);
  }
}

(async () => {
  const browser = await chromium.launch();
  console.log(`E2E against ${BASE}`);

  // ───────── Guest mode ─────────
  const { ctx, page } = await newPage(browser);
  await step('home renders with stats and domains', async () => {
    await page.goto(BASE);
    await page.getByText('Repetition is all you need.').waitFor();
    await page.locator('.monogram').nth(9).waitFor(); // tiles render after hydration
    expect((await page.locator('.monogram').count()) >= 10, 'expected 10 domain tiles');
  });
  await step('theme toggle switches to light and persists', async () => {
    await page.getByRole('button', { name: /Switch to light theme/ }).click();
    expect((await page.locator('html').getAttribute('data-theme')) === 'light', 'not light');
    await page.reload();
    expect((await page.locator('html').getAttribute('data-theme')) === 'light', 'did not persist');
    await page.screenshot({ path: `${OUT}/home-light.png`, fullPage: false });
    await page.getByRole('button', { name: /Switch to dark theme/ }).click();
  });
  await step('lesson player loads, plays and steps', async () => {
    await page.goto(`${BASE}/concepts/python/py.gil`);
    await page.locator('.stage text').first().waitFor();
    const caption0 = await page.locator('.caption').innerText();
    await page.locator('.player').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /Next step/ }).click();
    await page.waitForTimeout(300);
    const caption1 = await page.locator('.caption').innerText();
    expect(caption0 !== caption1, 'caption did not change on next step');
    await page.getByRole('button', { name: /^Play \(/ }).click();
    await page.waitForTimeout(1500);
    const t = await page.locator('.time').innerText();
    expect(!t.startsWith('0:00 /'), `time did not advance: ${t}`);
    await page.keyboard.press('Space');
    await page.screenshot({ path: `${OUT}/player-dark.png` });
  });
  await step('checkpoint pauses and reveals', async () => {
    await page.keyboard.press('r');
    for (let i = 0; i < 8 && !(await page.locator('.checkpoint').count()); i++) await page.keyboard.press('ArrowRight');
    expect(await page.locator('.checkpoint').count(), 'no checkpoint appeared');
    await page.locator('.checkpoint .opt').nth(1).click();
    await page.getByRole('button', { name: /Reveal & continue/ }).click();
    expect(!(await page.locator('.checkpoint').count()), 'checkpoint did not close');
  });
  // One-idea lessons have a single chapter and no chapter menu; only multi-chapter lessons are checked.
  const multiChapter = (await page.getByRole('button', { name: /Chapters/ }).count()) > 0;
  await step('chapter list jumps chapters', async () => {
    if (!multiChapter) return;
    await page.getByRole('button', { name: /Chapters/ }).click();
    await page.getByRole('menuitem').nth(2).click();
    expect((await page.locator('.player-chapter-title').innerText()).startsWith('3/'), 'not on chapter 3');
  });
  await step('lesson position resumes after reload', async () => {
    if (!multiChapter) return;
    await page.waitForTimeout(900);
    await page.reload();
    await page.locator('.stage text').first().waitFor();
    expect((await page.locator('.player-chapter-title').innerText()).startsWith('3/'), 'did not resume chapter 3');
  });
  await step('recall: reveal + rate a concept', async () => {
    await page.locator('#recall').scrollIntoViewIfNeeded();
    await page.locator('#recall').getByRole('button', { name: 'Reveal answer' }).first().click();
    await page.locator('#recall .rating[data-r="3"]').click();
    await page.getByText(/see this again in/).waitFor();
  });
  await step('Today: review 3 items as guest, progress persists', async () => {
    await rateThroughToday(page, 3);
    await page.goto(BASE);
    await page.waitForTimeout(800);
    const reviewed = await page.locator('.stat-value').nth(3).innerText();
    expect(Number(reviewed) >= 4, `reviewed today = ${reviewed}`);
  });
  await step('question page: attempt → reveal → rate', async () => {
    await page.goto(`${BASE}/questions/python/py.q.is-vs-equals`);
    await page.getByRole('button', { name: 'Reveal answer' }).click();
    await page.getByText('Common wrong answers').waitFor();
    await page.locator('.rating[data-r="2"]').click();
    await page.getByText(/see this again in/).waitFor();
  });
  await step('think page renders all sections', async () => {
    await page.goto(`${BASE}/think/think.train-without-loss`);
    await page.getByRole('button', { name: 'Reveal answer' }).click();
    await page.getByText('What the interviewer is really testing').waitFor();
    await page.getByText('Follow-up questions').waitFor();
  });
  await step('export guest progress', async () => {
    await page.goto(`${BASE}/settings`);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Export progress/ }).click()]);
    const data = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
    expect(data.format === 'explainimate-progress' && data.cards.length >= 5, `export has ${data.cards?.length} cards`);
    fs.writeFileSync(`${OUT}/guest-export.json`, JSON.stringify(data));
  });
  await step('gallery renders both themes', async () => {
    await page.goto(`${BASE}/dev/gallery`);
    await page.locator('.theme-pane').first().waitFor();
    expect((await page.locator('.theme-pane[data-theme="light"]').count()) >= 10, 'light panes missing');
  });
  if (page.errors.length) bad('no console/page errors (guest)', page.errors.slice(0, 3).join(' | '));
  else ok('no console/page errors (guest)');

  // ───────── Accounts ─────────
  const me = await (await fetch(`${BASE}/api/auth/me`)).json();
  if (!me.accounts) console.log('  • accounts disabled on this server — skipping account tests');
  else {
    const user = `e2e${Date.now().toString(36)}`;
    const pass = 'correct horse battery staple';
    let code = '';
    await step('signup requires acknowledgement and shows recovery code', async () => {
      await page.goto(`${BASE}/account`);
      await page.getByLabel('Username').fill(user);
      await page.getByLabel('Password', { exact: true }).fill(pass);
      expect(await page.getByRole('button', { name: 'Create account' }).last().isDisabled(), 'submit enabled before ack');
      await page.getByText('I understand there is no password reset').click();
      await page.getByRole('button', { name: 'Create account' }).last().click();
      code = (await page.getByTestId('recovery-code').innerText()).trim();
      expect(/^[A-Z0-9]{5}(-[A-Z0-9]{5}){4}$/.test(code), `bad code ${code}`);
      await page.getByText('I saved my recovery code').click();
      await page.getByRole('button', { name: 'Continue' }).click();
    });
    await step('offers to upload guest progress, and uploads it', async () => {
      await page.getByText('Bring your guest progress?').waitFor();
      await page.getByRole('button', { name: 'Upload progress' }).click();
      await page.getByText(/Uploaded \d+ card/).waitFor();
      await page.getByRole('button', { name: /Keep both/ }).click();
    });
    await step('account progress comes from the server', async () => {
      const r = await page.evaluate(async () => (await fetch('/api/progress/cards')).json());
      expect(r.cards.length >= 5, `server has ${r.cards.length} cards`);
    });
    await step('review as account updates server', async () => {
      await rateThroughToday(page, 1);
      const r = await page.evaluate(async () => (await fetch('/api/progress/stats?tz=UTC')).json());
      expect(r.days.length >= 1, 'no review days');
    });
    await step('session cookie is httpOnly + SameSite=Lax', async () => {
      const c = (await ctx.cookies()).find((x) => x.name.includes('xm_session'));
      expect(c && c.httpOnly && c.sameSite === 'Lax', JSON.stringify(c));
    });
    await step('cross-site POST is rejected', async () => {
      const res = await fetch(`${BASE}/api/progress/review`, { method: 'POST', headers: { origin: 'https://evil.example', 'content-type': 'application/json' }, body: '{}' });
      expect(res.status === 403 || res.status === 401, `status ${res.status}`);
    });
    await step('sign out, wrong password rejected, sign in works', async () => {
      await page.goto(`${BASE}/account`);
      await page.getByRole('button', { name: 'Sign out' }).click();
      await page.getByRole('tab', { name: 'Sign in' }).click();
      await page.getByLabel('Username').fill(user);
      await page.getByLabel('Password', { exact: true }).fill('wrong password!!');
      await page.getByRole('button', { name: 'Sign in' }).last().click();
      await page.getByText('Wrong username or password.').waitFor();
      await page.getByLabel('Password', { exact: true }).fill(pass);
      await page.getByRole('button', { name: 'Sign in' }).last().click();
      await page.getByRole('heading', { name: user }).waitFor();
    });
    await step('recovery code resets password and is single-use', async () => {
      const { page: p2 } = await newPage(browser);
      await p2.goto(`${BASE}/account`);
      await p2.getByRole('tab', { name: 'Use recovery code' }).click();
      await p2.getByLabel('Username').fill(user);
      await p2.getByLabel('Recovery code').fill(code);
      await p2.getByLabel('New password').fill('a brand new passphrase');
      await p2.getByRole('button', { name: 'Reset password' }).click();
      const newCode = (await p2.getByTestId('recovery-code').innerText()).trim();
      expect(newCode !== code, 'code not rotated');
      const reuse = await p2.evaluate(async ([u, c]) => (await fetch('/api/auth/recover', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username: u, recoveryCode: c, newPassword: 'another passphrase 123' }) })).status, [user, code]);
      expect(reuse === 401, `old code reuse status ${reuse}`);
    });
    await step('login rate limit kicks in', async () => {
      let last = 0;
      for (let i = 0; i < 10; i++) last = (await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json', origin: BASE }, body: JSON.stringify({ username: user, password: 'nope-nope-nope' }) })).status;
      expect(last === 429, `last status ${last}`);
    });
  }

  // ───────── Phone width, both themes ─────────
  for (const theme of ['dark', 'light']) {
    const { page: m } = await newPage(browser, { ...devices['iPhone 13'] });
    await m.addInitScript((t) => localStorage.setItem('xm-theme', t), theme);
    await step(`phone (${theme}): home, today, lesson have no horizontal overflow`, async () => {
      for (const path of ['/', '/today', '/concepts/python/py.mutable-default-args', '/think/think.train-delhi-kanyakumari']) {
        await m.goto(`${BASE}${path}`);
        await m.waitForTimeout(900);
        const t = await m.locator('html').getAttribute('data-theme');
        expect(t === theme, `${path} theme is ${t}, expected ${theme}`);
        const over = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(over <= 1, `${path} overflows by ${over}px`);
        await m.screenshot({ path: `${OUT}/phone-${theme}${path.replace(/\//g, '_') || '_home'}.png` });
      }
    });
    await step(`phone (${theme}): focus mode fills the screen`, async () => {
      await m.goto(`${BASE}/concepts/python/py.gil`);
      await m.locator('.stage text').first().waitFor();
      await m.getByRole('button', { name: /Focus mode/ }).click();
      const box = await m.locator('.player').boundingBox();
      expect(box && box.width >= 380 && box.height >= 600, JSON.stringify(box));
      await m.screenshot({ path: `${OUT}/phone-${theme}-focus.png` });
    });
  }

  await browser.close();
  console.log(failures ? `\n✗ ${failures} failure(s)` : '\n✓ all E2E checks passed');
  process.exit(failures ? 1 : 0);
})();
