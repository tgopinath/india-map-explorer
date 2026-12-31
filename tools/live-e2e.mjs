// End-to-end check of a live quiz: a host who plays too and two players, each in their own browser
// (Playwright, installed Chrome), at 360 px, against the Firebase emulators. Never touches real Firebase.
//
//   1. npm run e2e:emulators            (Auth 9399 + Firestore 8283, demo project "demo-imx")
//   2. NEXT_PUBLIC_IMX_EMULATOR=127.0.0.1 npm run build && npx next start -p 3123
//   3. BASE=http://localhost:3123 OUT=/some/folder node tools/live-e2e.mjs
//
// Saves join / question / scoreboard / podium screenshots in OUT (default prototype/live-e2e).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = (process.env.BASE || 'http://localhost:3123').replace(/\/$/, '');
const OUT = process.env.OUT || path.resolve(import.meta.dirname, '..', 'prototype', 'live-e2e');
const QUESTIONS = 5;
fs.mkdirSync(OUT, { recursive: true });

const log = (...a) => console.log('•', ...a);
const fail = (m) => { throw new Error(m); };

const browser = await chromium.launch({ channel: 'chrome', headless: process.env.HEADED !== '1' });
// The Baniantree SDK is blocked so nothing here can reach real Firebase through it.
const phone = async (lang) => {
  const ctx = await browser.newContext({
  viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  // Each player keeps their own app language (the quiz shows in it).
  storageState: { cookies: [], origins: [{ origin: BASE, localStorage: [{ name: 'imx-progress-v1', value: JSON.stringify({ voiceLang: lang, readAloud: false }) }] }] },
  });
  await ctx.route(/^https:\/\/(games\.baniantreee\.com|www\.gstatic\.com\/firebasejs|[a-z0-9-]+\.googleapis\.com)\//, (r) => r.abort());
  return ctx;
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });

try {
  const [hostCtx, bCtx, cCtx] = await Promise.all([phone('en'), phone('hi'), phone('ta')]);
  const host = await hostCtx.newPage();
  const b = await bCtx.newPage();
  const c = await cCtx.newPage();
  for (const [n, p] of [['host', host], ['hindi', b], ['tamil', c]]) p.on('pageerror', (e) => console.error(`[${n}] page error:`, e.message));

  // Host makes a room: States of India, 5 questions, 15 seconds, playing too.
  await host.goto(`${BASE}/live/host`);
  await host.getByRole('radio', { name: /States of India/ }).click();
  await host.getByTestId('counts').getByRole('radio', { name: String(QUESTIONS), exact: true }).click();
  await host.getByTestId('seconds').getByRole('radio', { name: '15', exact: true }).click();
  await host.getByTestId('host-plays').check();
  await host.getByTestId('create-room').click();
  const code = (await host.getByTestId('room-code').innerText({ timeout: 20000 })).trim();
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) fail(`bad room code ${code}`);
  log('room', code);

  // Player B types the code; player C follows the QR link.
  await b.goto(`${BASE}/live`);
  await b.getByTestId('code-input').fill(code.toLowerCase());
  await b.getByTestId('code-go').click();
  await b.getByTestId('nick-option').first().waitFor({ timeout: 20000 });
  await shot(b, '1-join-pick-name');
  await b.getByTestId('nick-option').first().click();
  await c.goto(`${BASE}/live?join=${code}`);
  await c.getByTestId('nick-option').first().waitFor({ timeout: 20000 });
  await c.getByTestId('nick-option').nth(2).click();
  for (const p of [b, c]) await p.getByTestId('lobby').waitFor({ timeout: 20000 });
  await host.getByTestId('player-count').filter({ hasText: '3' }).waitFor({ timeout: 20000 });
  await shot(host, '2-host-lobby');
  await shot(c, '3-player-lobby');
  log('3 players in the lobby');

  // A fourth child can't join once the quiz has started (checked below).
  await host.getByTestId('start-quiz').click();

  const pickers = [host, b, c];
  const finalScores = [];
  for (let qi = 0; qi < QUESTIONS; qi++) {
    for (const p of pickers) await p.getByTestId('question').waitFor({ timeout: 30000 });
    const idx = await Promise.all(pickers.map((p) => p.getByTestId('q-index').innerText()));
    if (new Set(idx).size !== 1 || !idx[0].startsWith(`${qi + 1} /`)) fail(`players are on different questions: ${idx}`);
    // Same question and same options on every device, whatever the language (English is shown under the translation).
    const opts = await Promise.all(pickers.map((p) => Promise.all([0, 1, 2, 3].map((i) => p.getByTestId(`option-${i}`).innerText()))));
    const last = (t) => t.trim().split('\n').at(-1).trim();
    const english = opts[0].map(last);
    for (const o of opts.slice(1)) english.forEach((e, i) => { if (last(o[i]) !== e) fail(`option ${i} differs: "${e}" vs "${o[i]}"`); });
    if (qi === 0) {
      await shot(b, '4-question-hindi');
      await shot(c, '5-question-tamil');
    }
    // Everyone answers (different choices, a short wait between them so speed matters).
    for (const [k, p] of pickers.entries()) {
      await p.getByTestId(`option-${(qi + k) % 4}`).click();
      await p.getByTestId('locked').waitFor({ timeout: 10000 });
      await p.waitForTimeout(300);
    }
    // All three answered: the host's device closes the question at once.
    for (const p of pickers) await p.getByTestId('reveal').waitFor({ timeout: 20000 });
    for (const p of pickers) await p.getByTestId('scoreboard').waitFor({ timeout: 20000 });
    if (qi === 0) {
      await b.getByTestId('result').scrollIntoViewIfNeeded();
      await shot(b, '6-reveal-result');
      await b.getByTestId('scoreboard').scrollIntoViewIfNeeded();
      await shot(b, '7-scoreboard');
      await host.getByTestId('scoreboard').scrollIntoViewIfNeeded();
      await shot(host, '8-host-scoreboard');
    }
    const boards = await Promise.all(pickers.map((p) => p.getByTestId('scoreboard').locator('li').allInnerTexts()));
    const norm = (rows) => rows.map((r) => r.replace(/\s+/g, ' ').trim());
    if (JSON.stringify(norm(boards[0])) !== JSON.stringify(norm(boards[1])) || JSON.stringify(norm(boards[0])) !== JSON.stringify(norm(boards[2])))
      fail(`scoreboards differ after question ${qi + 1}:\n${boards.map((x) => norm(x).join(' | ')).join('\n')}`);
    log(`question ${qi + 1}: ${norm(boards[0]).join(' | ')}`);
    finalScores.splice(0, finalScores.length, ...norm(boards[0]));
    await host.getByTestId('host-next').click();
  }

  for (const p of pickers) await p.getByTestId('podium').waitFor({ timeout: 20000 });
  for (const p of pickers) await p.getByTestId('my-place').waitFor({ timeout: 20000 });
  await b.waitForTimeout(1200);
  await shot(b, '9-podium');
  await shot(host, '10-host-podium');
  const places = await Promise.all(pickers.map((p) => p.getByTestId('my-place').innerText()));
  log('final places', places.join(' / '));

  // Late joiner: the room is closed now.
  const dCtx = await phone('en');
  const d = await dCtx.newPage();
  await d.goto(`${BASE}/live?join=${code}`);
  const problem = await d.getByTestId('join-problem').innerText({ timeout: 20000 });
  if (!/already started/i.test(problem)) fail(`late joiner saw: ${problem}`);
  await shot(d, '11-late-joiner-refused');
  log('late joiner refused:', problem);

  // The host ends the room: it is deleted for everyone.
  await host.getByTestId('end-room').click();
  await b.getByText(/No room has that code|कोई रूम नहीं/).waitFor({ timeout: 20000 });
  log('room deleted');
  // Weekly world quiz: one try, then the score stays and the start button is gone.
  const wCtx = await phone('en');
  const w = await wCtx.newPage();
  await w.goto(`${BASE}/live/weekly`);
  await w.getByTestId('weekly-start').click();
  for (let i = 0; i < 10; i++) {
    await w.getByTestId('q-index').filter({ hasText: `${i + 1} / 10` }).waitFor({ timeout: 60000 });
    if (i === 0) await shot(w, '12-weekly-question');
    const n = await w.locator('[data-testid^="option-"]').count(); // world capitals have 3 choices
    await w.getByTestId(`option-${i % n}`).click();
  }
  const weekly = await w.getByTestId('weekly-score').innerText({ timeout: 20000 });
  await shot(w, '13-weekly-result');
  await w.reload();
  await w.getByTestId('weekly-score').waitFor({ timeout: 20000 });
  if (await w.getByTestId('weekly-start').count()) fail('weekly quiz offered a second try');
  log('weekly quiz:', weekly, '(second try refused)');

  console.log(`\nE2E PASSED: 3 players, ${QUESTIONS} questions, final board: ${finalScores.join(' | ')}\nScreenshots: ${OUT}`);
} catch (e) {
  console.error('\nE2E FAILED:', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
}
