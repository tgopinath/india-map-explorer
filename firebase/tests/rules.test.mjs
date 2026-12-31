// Firestore rules tests for the KIDS MAP EXPLORER LIVE QUIZ block (firebase/imx.rules).
// Run with `npm run test:rules`, which starts the emulator for the demo project "demo-imx".
import { after, before, beforeEach, describe, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, doc, getDoc, getDocs, increment, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';

let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-imx',
    firestore: { rules: readFileSync(new URL('../test.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8283 },
  });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const HOUR = 3600000;
const CODE = 'K7QPXM';
const db = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();
const roomRef = (uid, code = CODE) => doc(db(uid), 'imx_rooms', code);
const playerRef = (uid, owner = uid, code = CODE) => doc(db(uid), 'imx_rooms', code, 'players', owner);
const answerRef = (uid, id, code = CODE) => doc(db(uid), 'imx_rooms', code, 'answers', id);

/** A new room as the app writes it. */
const newRoom = (host, extra = {}) => ({
  host, topic: 'states', count: 10, secs: 20, max: 30, seed: 12345, state: 'lobby', q: -1, qStart: null, n: 0,
  created: serverTimestamp(), expires: Timestamp.fromMillis(Date.now() + 3 * HOUR), v: 1, ...extra,
});
/** Put a room (and players) in place without rules, as if written earlier. */
async function seedRoom(extra = {}, players = []) {
  await env.withSecurityRulesDisabled(async (c) => {
    const f = c.firestore();
    await setDoc(doc(f, 'imx_rooms', CODE), {
      host: 'host', topic: 'states', count: 3, secs: 20, max: 30, seed: 1, state: 'lobby', q: -1, qStart: null, n: players.length,
      created: Timestamp.now(), expires: Timestamp.fromMillis(Date.now() + 3 * HOUR), v: 1, ...extra,
    });
    for (const [i, p] of players.entries()) await setDoc(doc(f, 'imx_rooms', CODE, 'players', p), { a: i, b: i, joined: Timestamp.now() });
  });
}
/** A room with an open question q (opened `ago` ms ago) and players alice and bob. */
let QS = Timestamp.now();
const openQuestion = (q = 0, ago = 1000, extra = {}) => {
  QS = Timestamp.fromMillis(Date.now() - ago);
  return seedRoom({ state: 'question', q, qStart: QS, ...extra }, ['alice', 'bob']);
};
const seedAnswer = (uid, q, c = 1) =>
  env.withSecurityRulesDisabled((x) => setDoc(doc(x.firestore(), 'imx_rooms', CODE, 'answers', `${q}_${uid}`), { uid, q, c, at: Timestamp.now(), qs: QS }));
/** The join batch the app sends: create my seat and bump n by one. */
function joinBatch(uid, seat = { a: 1, b: 2, joined: serverTimestamp() }, bump = increment(1), owner = uid) {
  const f = db(uid);
  const b = writeBatch(f);
  if (seat) b.set(doc(f, 'imx_rooms', CODE, 'players', owner), seat);
  if (bump !== null) b.update(doc(f, 'imx_rooms', CODE), { n: bump });
  return b.commit();
}
const answer = (uid, q, c = 1, extra = {}, id = `${q}_${uid}`) => setDoc(answerRef(uid, id), { uid, q, c, at: serverTimestamp(), qs: QS, ...extra });

describe('creating a room', () => {
  test('a signed-in host creates a room', () => assertSucceeds(setDoc(roomRef('host'), newRoom('host'))));
  test('signed-out visitors cannot', () => assertFails(setDoc(roomRef(null), newRoom('host'))));
  test('the host field must be the creator', () => assertFails(setDoc(roomRef('mallory'), newRoom('host'))));
  for (const code of ['k7qpxm', 'K7QPX0', 'K7QPXI', 'K7QPX', 'K7QPXMM']) {
    test(`room code ${code} is refused`, () => assertFails(setDoc(roomRef('host', code), newRoom('host'))));
  }
  test('extra fields are refused (no free text)', () => assertFails(setDoc(roomRef('host'), newRoom('host', { title: 'hello' }))));
  test('missing fields are refused', async () => {
    const r = newRoom('host');
    delete r.seed;
    await assertFails(setDoc(roomRef('host'), r));
  });
  const bad = {
    'unknown topic': { topic: 'football' }, 'count 7': { count: 7 }, 'count 25': { count: 25 }, 'secs 12': { secs: 12 }, 'secs 5': { secs: 5 },
    'max 31 players': { max: 31 }, 'max 1 player': { max: 1 }, 'max not a number': { max: '30' }, 'negative seed': { seed: -1 },
    'starting past the lobby': { state: 'question' }, 'q not -1': { q: 0 }, 'qStart set': { qStart: serverTimestamp() }, 'n not 0': { n: 3 },
    'created not server time': { created: Timestamp.fromMillis(Date.now() - HOUR) },
    'expiry 10 hours away': { expires: Timestamp.fromMillis(Date.now() + 10 * HOUR) }, 'expiry 1 hour away': { expires: Timestamp.fromMillis(Date.now() + HOUR) },
    'wrong version': { v: 2 },
  };
  for (const [name, extra] of Object.entries(bad)) test(`${name} is refused`, () => assertFails(setDoc(roomRef('host'), newRoom('host', extra))));
  test("nobody can take over someone else's room code", async () => {
    await seedRoom();
    await assertFails(setDoc(roomRef('mallory'), newRoom('mallory')));
  });
});

describe('reading rooms', () => {
  test('signed-in players open a room by code', async () => {
    await seedRoom();
    await assertSucceeds(getDoc(roomRef('alice')));
  });
  test('signed-out visitors cannot', async () => {
    await seedRoom();
    await assertFails(getDoc(roomRef(null)));
  });
  test('nobody can list live rooms', () => assertFails(getDocs(collection(db('alice'), 'imx_rooms'))));
  test('anyone signed in can list expired rooms (to tidy them)', () =>
    assertSucceeds(getDocs(query(collection(db('alice'), 'imx_rooms'), where('expires', '<', Timestamp.fromMillis(Date.now() - 60000))))));
});

describe('joining', () => {
  test('a player joins: own seat + n + 1 in one batch', async () => {
    await seedRoom();
    await assertSucceeds(joinBatch('alice'));
  });
  test('the host may join their own room as a player too', async () => {
    await seedRoom();
    await assertSucceeds(joinBatch('host'));
  });
  test('a seat without bumping n is refused', async () => {
    await seedRoom();
    await assertFails(joinBatch('alice', undefined, null));
  });
  test('bumping n without a seat is refused', async () => {
    await seedRoom();
    await assertFails(joinBatch('alice', null));
  });
  test('bumping n by two is refused', async () => {
    await seedRoom();
    await assertFails(joinBatch('alice', undefined, increment(2)));
  });
  test('setting n to any other number is refused', async () => {
    await seedRoom();
    await assertFails(joinBatch('alice', undefined, 0));
  });
  test('taking a seat for someone else is refused', async () => {
    await seedRoom();
    await assertFails(joinBatch('alice', undefined, increment(1), 'bob'));
  });
  test('a full room is refused', async () => {
    await seedRoom({ max: 2 }, ['p1', 'p2']);
    await assertFails(joinBatch('alice'));
  });
  test('the last free seat can be taken', async () => {
    await seedRoom({ max: 3 }, ['p1', 'p2']);
    await assertSucceeds(joinBatch('alice'));
  });
  test('a room that has started is closed', async () => {
    await seedRoom({ state: 'question', q: 0, qStart: Timestamp.now() }, ['p1', 'p2']);
    await assertFails(joinBatch('alice'));
  });
  test('a finished room is closed', async () => {
    await seedRoom({ state: 'done', q: 2, qStart: Timestamp.now() }, ['p1', 'p2']);
    await assertFails(joinBatch('alice'));
  });
  test('an expired room is closed', async () => {
    await seedRoom({ expires: Timestamp.fromMillis(Date.now() - 1000) });
    await assertFails(joinBatch('alice'));
  });
  test('a room that does not exist cannot be joined', () => assertFails(joinBatch('alice')));
  test('joining twice is refused', async () => {
    await seedRoom({}, ['alice']);
    await assertFails(joinBatch('alice'));
  });
  const badSeats = {
    'adjective 24': { a: 24, b: 0 }, 'animal -1': { a: 0, b: -1 }, 'name as text': { a: 'Brave', b: 0 }, 'decimal': { a: 1.5, b: 0 },
    'a typed name': { a: 1, b: 2, name: 'Rahul' }, 'missing animal': { a: 1 },
  };
  for (const [name, seat] of Object.entries(badSeats)) {
    test(`a seat with ${name} is refused`, async () => {
      await seedRoom();
      await assertFails(joinBatch('alice', { ...seat, joined: serverTimestamp() }));
    });
  }
  test('a seat with a made-up join time is refused', async () => {
    await seedRoom();
    await assertFails(joinBatch('alice', { a: 1, b: 2, joined: Timestamp.fromMillis(0) }));
  });
  test('players see who is in the room', async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertSucceeds(getDocs(collection(db('alice'), 'imx_rooms', CODE, 'players')));
  });
  test('nobody can change a seat (or add a score to it)', async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertFails(updateDoc(playerRef('alice'), { a: 3 }));
    await assertFails(updateDoc(playerRef('alice', 'bob'), { score: 9999 }));
    await assertFails(updateDoc(playerRef('host', 'bob'), { score: 9999 }));
  });
  test('a player may leave', async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertSucceeds(deleteDoc(playerRef('alice')));
  });
  test("a player cannot remove someone else", async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertFails(deleteDoc(playerRef('alice', 'bob')));
  });
  test('the host may remove a player', async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertSucceeds(deleteDoc(playerRef('host', 'bob')));
  });
});

describe('the host runs the quiz', () => {
  const start = (uid, extra = {}) => updateDoc(roomRef(uid), { state: 'question', q: 0, qStart: serverTimestamp(), ...extra });
  test('the host opens question 0 with two players', async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertSucceeds(start('host'));
  });
  test('not with fewer than two players', async () => {
    await seedRoom({}, ['alice']);
    await assertFails(start('host'));
  });
  test('a player cannot start the quiz', async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertFails(start('alice'));
  });
  test('the question must open at server time', async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertFails(start('host', { qStart: Timestamp.fromMillis(Date.now() + 60000) }));
  });
  test('questions cannot be skipped', async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertFails(start('host', { q: 1 }));
  });
  test('there is no question past the count', async () => {
    await seedRoom({ state: 'reveal', q: 2, qStart: Timestamp.now() }, ['alice', 'bob']);
    await assertFails(updateDoc(roomRef('host'), { state: 'question', q: 3, qStart: serverTimestamp() }));
  });
  test('the host closes an open question', async () => {
    await openQuestion();
    await assertSucceeds(updateDoc(roomRef('host'), { state: 'reveal' }));
  });
  test('a player cannot close a question', async () => {
    await openQuestion();
    await assertFails(updateDoc(roomRef('alice'), { state: 'reveal' }));
  });
  test('closing cannot move the question time', async () => {
    await openQuestion();
    await assertFails(updateDoc(roomRef('host'), { state: 'reveal', qStart: serverTimestamp() }));
  });
  test('the host opens the next question after a reveal', async () => {
    await seedRoom({ state: 'reveal', q: 0, qStart: Timestamp.now() }, ['alice', 'bob']);
    await assertSucceeds(updateDoc(roomRef('host'), { state: 'question', q: 1, qStart: serverTimestamp() }));
  });
  test('an open question cannot jump straight to the next one', async () => {
    await openQuestion();
    await assertFails(updateDoc(roomRef('host'), { state: 'question', q: 1, qStart: serverTimestamp() }));
  });
  test('the host finishes after a reveal', async () => {
    await seedRoom({ state: 'reveal', q: 2, qStart: Timestamp.now() }, ['alice', 'bob']);
    await assertSucceeds(updateDoc(roomRef('host'), { state: 'done' }));
  });
  test('not while a question is open', async () => {
    await openQuestion();
    await assertFails(updateDoc(roomRef('host'), { state: 'done' }));
  });
  test('a finished room stays finished', async () => {
    await seedRoom({ state: 'done', q: 2, qStart: Timestamp.now() }, ['alice', 'bob']);
    await assertFails(updateDoc(roomRef('host'), { state: 'question', q: 3, qStart: serverTimestamp() }));
    await assertFails(updateDoc(roomRef('host'), { state: 'lobby' }));
  });
  for (const [k, v] of Object.entries({ topic: 'world', seed: 7, secs: 10, count: 20, max: 2, n: 0, host: 'mallory', expires: Timestamp.fromMillis(Date.now() + 9 * HOUR) })) {
    test(`the host cannot change ${k}`, async () => {
      await seedRoom({}, ['alice', 'bob']);
      await assertFails(updateDoc(roomRef('host'), { [k]: v }));
    });
  }
  test('nothing can be written to an expired room', async () => {
    await seedRoom({ expires: Timestamp.fromMillis(Date.now() - 1000) }, ['alice', 'bob']);
    await assertFails(start('host'));
  });
});

describe('answers', () => {
  test('a player answers the open question', async () => {
    await openQuestion();
    await assertSucceeds(answer('alice', 0, 2));
  });
  test('signed-out visitors cannot answer', async () => {
    await openQuestion();
    await assertFails(setDoc(answerRef(null, '0_alice'), { uid: 'alice', q: 0, c: 2, at: serverTimestamp(), qs: QS }));
  });
  test("a player cannot answer for someone else", async () => {
    await openQuestion();
    await assertFails(setDoc(answerRef('alice', '0_bob'), { uid: 'bob', q: 0, c: 2, at: serverTimestamp(), qs: QS }));
    await assertFails(setDoc(answerRef('alice', '0_bob'), { uid: 'alice', q: 0, c: 2, at: serverTimestamp(), qs: QS }));
  });
  test('the answer id must match its question', async () => {
    await openQuestion(1);
    await assertFails(answer('alice', 1, 2, {}, '0_alice'));
  });
  test('only one answer per question: no changing it', async () => {
    await openQuestion();
    await seedAnswer('alice', 0, 1);
    await assertFails(answer('alice', 0, 2));
    await assertFails(updateDoc(answerRef('alice', '0_alice'), { c: 2 }));
  });
  test("a player cannot change someone else's answer", async () => {
    await openQuestion();
    await seedAnswer('bob', 0, 1);
    await assertFails(setDoc(answerRef('alice', '0_bob'), { uid: 'bob', q: 0, c: 3, at: serverTimestamp(), qs: QS }));
    await assertFails(updateDoc(answerRef('alice', '0_bob'), { c: 3 }));
    await assertFails(deleteDoc(answerRef('alice', '0_bob')));
  });
  test('players cannot delete their own answer to try again', async () => {
    await openQuestion();
    await seedAnswer('alice', 0, 1);
    await assertFails(deleteDoc(answerRef('alice', '0_alice')));
  });
  test('only players in the room can answer', async () => {
    await openQuestion();
    await assertFails(answer('carol', 0, 2));
  });
  test('a removed player cannot answer', async () => {
    await openQuestion();
    await env.withSecurityRulesDisabled((c) => deleteDoc(doc(c.firestore(), 'imx_rooms', CODE, 'players', 'bob')));
    await assertFails(answer('bob', 0, 2));
  });
  test('answers to another question are refused', async () => {
    await openQuestion(1);
    await assertFails(answer('alice', 0, 2));
    await assertFails(answer('alice', 2, 2));
  });
  test('no answers before the quiz starts', async () => {
    await seedRoom({}, ['alice', 'bob']);
    await assertFails(answer('alice', -1, 2));
    await assertFails(answer('alice', 0, 2));
  });
  test('no answers once the host closed the question', async () => {
    await openQuestion(0, 1000, { state: 'reveal' });
    await assertFails(answer('alice', 0, 2));
  });
  test('no answers after the time is up (server time)', async () => {
    await openQuestion(0, 21000);
    await assertFails(answer('alice', 0, 2));
  });
  test('an answer just inside the time is accepted', async () => {
    await openQuestion(0, 17000);
    await assertSucceeds(answer('alice', 0, 2));
  });
  test('no answers to a question that opens in the future', async () => {
    await openQuestion(0, -30000);
    await assertFails(answer('alice', 0, 2));
  });
  test('no answers in a finished room', async () => {
    await openQuestion(2, 1000, { state: 'done' });
    await assertFails(answer('alice', 2, 2));
  });
  for (const [name, extra] of Object.entries({ 'choice 4': { c: 4 }, 'choice -1': { c: -1 }, 'choice as text': { c: 'Goa' }, 'a made-up time': { at: Timestamp.fromMillis(Date.now() - 15000) }, 'an extra field': { score: 1000 }, 'another start time': { qs: Timestamp.fromMillis(Date.now() - 60000) }, 'no start time': { qs: null } })) {
    test(`an answer with ${name} is refused`, async () => {
      await openQuestion();
      await assertFails(answer('alice', 0, 2, extra));
    });
  }
  test('while a question is open players cannot see what others answered', async () => {
    await openQuestion();
    await seedAnswer('bob', 0, 1);
    await assertFails(getDoc(answerRef('alice', '0_bob')));
    await assertFails(getDocs(collection(db('alice'), 'imx_rooms', CODE, 'answers')));
  });
  test('…but they can see their own', async () => {
    await openQuestion();
    await seedAnswer('alice', 0, 1);
    await assertSucceeds(getDoc(answerRef('alice', '0_alice')));
    await assertSucceeds(getDocs(query(collection(db('alice'), 'imx_rooms', CODE, 'answers'), where('uid', '==', 'alice'))));
  });
  test('the host sees answers come in', async () => {
    await openQuestion();
    await seedAnswer('bob', 0, 1);
    await assertSucceeds(getDocs(query(collection(db('host'), 'imx_rooms', CODE, 'answers'), where('q', '==', 0))));
  });
  test('after the reveal everyone sees the answers (to work out the scores)', async () => {
    await openQuestion(0, 1000, { state: 'reveal' });
    await seedAnswer('bob', 0, 1);
    await assertSucceeds(getDocs(query(collection(db('alice'), 'imx_rooms', CODE, 'answers'), where('q', '==', 0))));
  });
});

describe('tidying up', () => {
  test('the host deletes the room, its players and answers', async () => {
    await openQuestion(0, 1000, { state: 'reveal' });
    await seedAnswer('bob', 0, 1);
    await assertSucceeds(deleteDoc(answerRef('host', '0_bob')));
    await assertSucceeds(deleteDoc(playerRef('host', 'bob')));
    await assertSucceeds(deleteDoc(roomRef('host')));
  });
  test('a player cannot delete a live room', async () => {
    await seedRoom({}, ['alice']);
    await assertFails(deleteDoc(roomRef('alice')));
  });
  test('a player cannot delete answers in a live room', async () => {
    await openQuestion(0, 1000, { state: 'reveal' });
    await seedAnswer('bob', 0, 1);
    await assertFails(deleteDoc(answerRef('alice', '0_bob')));
  });
  test('anyone signed in may tidy away an expired room', async () => {
    await seedRoom({ state: 'reveal', q: 0, qStart: Timestamp.now(), expires: Timestamp.fromMillis(Date.now() - 1000) }, ['bob']);
    await seedAnswer('bob', 0, 1);
    await assertSucceeds(getDocs(collection(db('carol'), 'imx_rooms', CODE, 'answers')));
    await assertSucceeds(deleteDoc(answerRef('carol', '0_bob')));
    await assertSucceeds(deleteDoc(playerRef('carol', 'bob')));
    await assertSucceeds(deleteDoc(roomRef('carol')));
  });
  test('leftovers of a deleted room can be tidied too', async () => {
    await seedRoom({}, ['bob']);
    await seedAnswer('bob', 0, 1);
    await env.withSecurityRulesDisabled((c) => deleteDoc(doc(c.firestore(), 'imx_rooms', CODE)));
    await assertSucceeds(deleteDoc(answerRef('carol', '0_bob')));
    await assertSucceeds(deleteDoc(playerRef('carol', 'bob')));
  });
});

describe('weekly world quiz', () => {
  const WEEK = Math.floor((Math.floor(Date.now() / 86400000) + 3) / 7);
  const att = (uid, week = WEEK, owner = uid) => doc(db(uid), 'imx_weekly', `w${week}`, 'attempts', owner);
  const fresh = (extra = {}) => ({ started: serverTimestamp(), done: false, score: 0, correct: 0, ...extra });
  const seedAttempt = (uid, extra = {}) =>
    env.withSecurityRulesDisabled((c) =>
      setDoc(doc(c.firestore(), 'imx_weekly', `w${WEEK}`, 'attempts', uid), { started: Timestamp.now(), done: false, score: 0, correct: 0, ...extra }));

  test('a player starts this week\'s attempt', () => assertSucceeds(setDoc(att('alice'), fresh())));
  test('last week is still allowed (around midnight on Monday)', () => assertSucceeds(setDoc(att('alice', WEEK - 1), fresh())));
  test('older or future weeks are refused', async () => {
    await assertFails(setDoc(att('alice', WEEK - 2), fresh()));
    await assertFails(setDoc(att('alice', WEEK + 1), fresh()));
    await assertFails(setDoc(doc(db('alice'), 'imx_weekly', 'any', 'attempts', 'alice'), fresh()));
  });
  test('signed-out visitors cannot play', () => assertFails(setDoc(att(null, WEEK, 'alice'), fresh())));
  test("nobody starts someone else's attempt", () => assertFails(setDoc(att('alice', WEEK, 'bob'), fresh())));
  for (const [name, extra] of Object.entries({ 'already done': { done: true }, 'a score': { score: 5000 }, 'correct answers': { correct: 3 }, 'an old start time': { started: Timestamp.fromMillis(Date.now() - HOUR) }, 'a name': { name: 'Rahul' } })) {
    test(`starting with ${name} is refused`, () => assertFails(setDoc(att('alice'), fresh(extra))));
  }
  test('one attempt a week: no second start', async () => {
    await seedAttempt('alice');
    await assertFails(setDoc(att('alice'), fresh()));
  });
  test('a player finishes their attempt once', async () => {
    await seedAttempt('alice');
    await assertSucceeds(updateDoc(att('alice'), { done: true, score: 6200, correct: 7 }));
  });
  test('a finished attempt cannot be played again or changed', async () => {
    await seedAttempt('alice', { done: true, score: 3000, correct: 4 });
    await assertFails(updateDoc(att('alice'), { done: true, score: 9000, correct: 9 }));
    await assertFails(updateDoc(att('alice'), { done: false }));
    await assertFails(deleteDoc(att('alice')));
  });
  test("nobody finishes someone else's attempt", async () => {
    await seedAttempt('bob');
    await assertFails(updateDoc(att('alice', WEEK, 'bob'), { done: true, score: 100, correct: 1 }));
  });
  for (const [name, upd] of Object.entries({ 'more points than right answers allow': { score: 5001, correct: 5 }, '11 right answers': { score: 100, correct: 11 }, 'a negative score': { score: -1, correct: 0 }, 'a new start time': { started: serverTimestamp() } })) {
    test(`finishing with ${name} is refused`, async () => {
      await seedAttempt('alice');
      await assertFails(updateDoc(att('alice'), { done: true, score: 0, correct: 0, ...upd }));
    });
  }
  test('finishing more than 20 minutes after starting is refused', async () => {
    await seedAttempt('alice', { started: Timestamp.fromMillis(Date.now() - 21 * 60000) });
    await assertFails(updateDoc(att('alice'), { done: true, score: 1000, correct: 1 }));
  });
  test('players read only their own attempt', async () => {
    await seedAttempt('alice');
    await seedAttempt('bob');
    await assertSucceeds(getDoc(att('alice')));
    await assertFails(getDoc(att('alice', WEEK, 'bob')));
    await assertFails(getDocs(collection(db('alice'), 'imx_weekly', `w${WEEK}`, 'attempts')));
  });
});

describe('nothing else', () => {
  test('other collections are untouched by this block', () => assertFails(setDoc(doc(db('alice'), 'imx_other', 'x'), { a: 1 })));
});
