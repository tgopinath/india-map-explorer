// Firestore rules in gopinath-apps are shared by many apps. This fetches the LIVE rules, replaces
// only the KIDS MAP EXPLORER LIVE QUIZ block (firebase/imx.rules) and writes firebase/firestore.rules,
// keeping every other app's rules exactly as they are. Run it right before deploying:
//   node scripts/merge-rules.mjs && npx firebase-tools deploy --only firestore:rules --project gopinath-apps
import { readFileSync, writeFileSync } from 'node:fs';
import { withFirebaseMcp } from './firebase-mcp.mjs';

const BEGIN = '    // ── KIDS MAP EXPLORER LIVE QUIZ (begin)';
const END = '    // ── KIDS MAP EXPLORER LIVE QUIZ (end)';
const block = readFileSync(new URL('../firebase/imx.rules', import.meta.url), 'utf8').trimEnd();
if (!block.startsWith(BEGIN) || !block.endsWith(END)) throw new Error('firebase/imx.rules must start and end with the block markers');

const live = await withFirebaseMcp((call) => call('firebase_get_security_rules', { type: 'firestore' }));
if (!live.includes('service cloud.firestore')) throw new Error('Could not read live rules:\n' + live);

let merged;
if (live.includes(BEGIN)) {
  merged = live.slice(0, live.indexOf(BEGIN)) + block + live.slice(live.indexOf(END) + END.length);
} else {
  // First deploy: insert before the shared users block or the catch-all, like the other apps do.
  const shared = live.indexOf('    match /users/{uid}/{rest=**}');
  const anchor = shared >= 0 ? shared : live.indexOf('    match /{document=**}');
  if (anchor < 0) throw new Error('No anchor found in live rules');
  merged = live.slice(0, anchor) + block + '\n\n\n' + live.slice(anchor);
}
writeFileSync(new URL('../firebase/firestore.rules', import.meta.url), merged);
writeFileSync(new URL('../firebase/firestore.live-backup.rules', import.meta.url), live);
console.log('Wrote firebase/firestore.rules (live backup in firebase/firestore.live-backup.rules)');
