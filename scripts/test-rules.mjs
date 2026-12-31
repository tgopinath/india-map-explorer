// Runs firebase/tests/rules.test.mjs against the Firestore emulator with the KIDS MAP EXPLORER LIVE
// QUIZ block wrapped in a minimal rules file. Only ever uses the demo project "demo-imx" (demo-
// projects never reach real Firebase). Needs Java 21+ on PATH or in JAVA_HOME.
//   npm run test:rules        run the rules tests
//   npm run e2e:emulators     just start Auth + Firestore emulators with these rules (for tools/live-e2e.mjs)
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const block = readFileSync(new URL('../firebase/imx.rules', import.meta.url), 'utf8').trimEnd();
writeFileSync(
  new URL('../firebase/test.rules', import.meta.url),
  `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n${block}\n  }\n}\n`
);

const env = { ...process.env };
if (env.JAVA_HOME) env.PATH = `${env.JAVA_HOME}/bin:${env.PATH}`;
const tools = env.FIREBASE_TOOLS || 'firebase-tools@13.29.1';
const serve = process.argv.includes('--serve');
const args = serve
  ? ['-y', tools, 'emulators:start', '--only', 'firestore,auth', '--project', 'demo-imx', '--config', 'firebase/emulator.json']
  : ['-y', tools, 'emulators:exec', '--only', 'firestore', '--project', 'demo-imx', '--config', 'firebase/emulator.json', 'node --test firebase/tests/rules.test.mjs'];
const r = spawnSync('npx', args, { stdio: 'inherit', env, cwd: new URL('..', import.meta.url) });
process.exit(r.status ?? 1);
