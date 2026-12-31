"use client";

// Live rooms and weekly attempts in Firestore (layout and rules: firebase/imx.rules).

import {
  collection, deleteDoc, doc, getDoc, getDocs, increment, limit, onSnapshot, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch,
  type DocumentData, type DocumentSnapshot,
} from "firebase/firestore";
import { live } from "./firebase";
import { MAX_PLAYERS, newCode, ROOM_HOURS, type AnswerRow, type PlayerRow, type TopicId } from "./quiz";

export type RoomState = "lobby" | "question" | "reveal" | "done";
export interface Room {
  code: string;
  host: string;
  topic: TopicId;
  count: number;
  secs: number;
  max: number;
  seed: number;
  state: RoomState;
  q: number;
  /** When the current question opened (server time, ms). */
  qStart: number | null;
  /** The same, exactly as stored (answers copy it). */
  qStartTs: Timestamp | null;
  /** True while this device's own change to the room is still on its way to the server. */
  pending: boolean;
  n: number;
  expires: number;
}

export type JoinProblem = "none" | "full" | "started" | "expired" | "offline";
export class LiveError extends Error {
  constructor(public problem: JoinProblem) {
    super(problem);
  }
}

const ms = (t: unknown) => (t instanceof Timestamp ? t.toMillis() : null);

// ---------- Server clock ----------
// Question timers run on server time. Each time a question opens we see its server start time arrive
// and learn how far this device's clock is from the server's (to within the network delay).
let offset = 0;
/** The server's time now, as well as this device can tell. */
export const serverNow = () => Date.now() - offset;

function toRoom(s: DocumentSnapshot<DocumentData>): Room | null {
  if (!s.exists()) return null;
  const d = s.data({ serverTimestamps: "estimate" });
  return {
    code: s.id, host: d.host, topic: d.topic, count: d.count, secs: d.secs, max: d.max, seed: d.seed, state: d.state, q: d.q,
    qStart: ms(d.qStart), qStartTs: d.qStart instanceof Timestamp ? d.qStart : null, n: d.n, expires: ms(d.expires) ?? 0,
    pending: s.metadata.hasPendingWrites,
  };
}

export async function myUid() {
  return (await live()).user.uid;
}

// ---------- Host ----------

export interface RoomSetup {
  topic: TopicId;
  count: number;
  secs: number;
  max?: number;
}

/** Make a room with a fresh code (and, when the host plays too, their seat). */
export async function createRoom(setup: RoomSetup, hostSeat?: { a: number; b: number }): Promise<string> {
  const { db, user } = await live();
  for (let tries = 0; tries < 6; tries++) {
    const code = newCode();
    try {
      // Fails if the code is taken: the rules treat writing over someone's room as a refused update.
      await setDoc(doc(db, "imx_rooms", code), {
        host: user.uid, topic: setup.topic, count: setup.count, secs: setup.secs, max: Math.min(setup.max ?? MAX_PLAYERS, MAX_PLAYERS),
        seed: Math.floor(Math.random() * 2147483647), state: "lobby", q: -1, qStart: null, n: 0,
        created: serverTimestamp(), expires: Timestamp.fromMillis(Date.now() + ROOM_HOURS * 3600000), v: 1,
      });
      if (hostSeat) await joinRoom(code, hostSeat);
      return code;
    } catch (e) {
      if ((e as { code?: string }).code !== "permission-denied") throw e;
    }
  }
  throw new Error("Could not find a free room code");
}

export const openQuestion = async (code: string, q: number) =>
  updateDoc(doc((await live()).db, "imx_rooms", code), { state: "question", q, qStart: serverTimestamp() });
export const closeQuestion = async (code: string) => updateDoc(doc((await live()).db, "imx_rooms", code), { state: "reveal" });
export const finishRoom = async (code: string) => updateDoc(doc((await live()).db, "imx_rooms", code), { state: "done" });
export const removePlayer = async (code: string, uid: string) => deleteDoc(doc((await live()).db, "imx_rooms", code, "players", uid));

/** Delete a room with its answers and seats (children first, so nothing is left behind). */
export async function deleteRoom(code: string) {
  const { db } = await live();
  for (const sub of ["answers", "players"]) {
    const snap = await getDocs(collection(db, "imx_rooms", code, sub));
    for (let i = 0; i < snap.docs.length; i += 400) {
      const b = writeBatch(db);
      snap.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref));
      await b.commit();
    }
  }
  await deleteDoc(doc(db, "imx_rooms", code));
}

/** Tidy away a few rooms that expired (no server code: whoever hosts next does it). */
export async function cleanupExpired() {
  try {
    const { db } = await live();
    // A few minutes of slack so a fast device clock never asks for rooms that haven't expired yet.
    const snap = await getDocs(query(collection(db, "imx_rooms"), where("expires", "<", Timestamp.fromMillis(Date.now() - 10 * 60000)), limit(5)));
    for (const d of snap.docs) await deleteRoom(d.id).catch(() => {});
  } catch {}
}

// ---------- Players ----------

/** Take a seat: my player doc and n + 1, in one batch (the rules check both). */
export async function joinRoom(code: string, seat: { a: number; b: number }) {
  const { db, user } = await live();
  const b = writeBatch(db);
  b.set(doc(db, "imx_rooms", code, "players", user.uid), { a: seat.a, b: seat.b, joined: serverTimestamp() });
  b.update(doc(db, "imx_rooms", code), { n: increment(1) });
  try {
    await b.commit();
  } catch (e) {
    const room = await getRoom(code).catch(() => null);
    if (!room) throw new LiveError("none");
    if (roomExpired(room)) throw new LiveError("expired");
    if (room.state !== "lobby") throw new LiveError("started");
    if (room.n >= room.max) throw new LiveError("full");
    throw e;
  }
}

export const roomExpired = (r: Room) => r.expires < Date.now();

export async function getRoom(code: string) {
  return toRoom(await getDoc(doc((await live()).db, "imx_rooms", code)));
}

/** Who is in a room (to offer names nobody has yet). */
export async function listPlayers(code: string): Promise<PlayerRow[]> {
  const snap = await getDocs(collection((await live()).db, "imx_rooms", code, "players"));
  return snap.docs.map((d) => ({ uid: d.id, a: d.data().a, b: d.data().b, joined: ms(d.data().joined) ?? 0 }));
}

export const leaveRoom = async (code: string) => {
  const { db, user } = await live();
  await deleteDoc(doc(db, "imx_rooms", code, "players", user.uid));
};

export async function submitAnswer(code: string, q: number, c: number, qs: Timestamp) {
  const { db, user } = await live();
  await setDoc(doc(db, "imx_rooms", code, "answers", `${q}_${user.uid}`), { uid: user.uid, q, c, at: serverTimestamp(), qs });
}

/** All answers to the given questions (allowed once each question has closed). */
export async function fetchAnswers(code: string, qs: number[]): Promise<AnswerRow[]> {
  const { db } = await live();
  const out: AnswerRow[] = [];
  for (let i = 0; i < qs.length; i += 10) {
    const snap = await getDocs(query(collection(db, "imx_rooms", code, "answers"), where("q", "in", qs.slice(i, i + 10))));
    snap.forEach((d) => {
      const x = d.data();
      out.push({ uid: x.uid, q: x.q, c: x.c, at: ms(x.at) ?? 0, qs: ms(x.qs) ?? 0 });
    });
  }
  return out;
}

// ---------- Live updates ----------

export function watchRoom(code: string, cb: (r: Room | null) => void, onError: (e: Error) => void) {
  let stop = () => {};
  let off = false;
  let seen = false;
  let lastStart: number | null = null;
  void live().then(({ db }) => {
    if (off) return;
    stop = onSnapshot(
      doc(db, "imx_rooms", code),
      (s) => {
        const r = toRoom(s);
        if (!s.metadata.hasPendingWrites && !s.metadata.fromCache) {
          // A question opening that we saw happen live: its server start time is (almost) now.
          if (seen && r?.state === "question" && r.qStart && r.qStart !== lastStart) {
            const o = Date.now() - r.qStart;
            if (Math.abs(o) < 10 * 60000) offset = o;
          }
          seen = true;
          lastStart = r?.qStart ?? null;
        }
        cb(r);
      },
      onError,
    );
  }, onError);
  return () => {
    off = true;
    stop();
  };
}

export function watchPlayers(code: string, cb: (p: PlayerRow[]) => void, onError: (e: Error) => void) {
  let stop = () => {};
  let off = false;
  void live().then(({ db }) => {
    if (off) return;
    stop = onSnapshot(
      collection(db, "imx_rooms", code, "players"),
      (s) => cb(s.docs.map((d) => {
        const x = d.data({ serverTimestamps: "estimate" });
        return { uid: d.id, a: x.a, b: x.b, joined: ms(x.joined) ?? 0 };
      })),
      onError,
    );
  }, onError);
  return () => {
    off = true;
    stop();
  };
}

/** Host only: who has answered the open question. */
export function watchAnswered(code: string, q: number, cb: (uids: string[]) => void) {
  let stop = () => {};
  let off = false;
  void live().then(({ db }) => {
    if (off) return;
    stop = onSnapshot(query(collection(db, "imx_rooms", code, "answers"), where("q", "==", q)), (s) => cb(s.docs.map((d) => d.data().uid)), () => {});
  });
  return () => {
    off = true;
    stop();
  };
}

// ---------- Weekly world quiz ----------

export interface Attempt {
  started: number;
  done: boolean;
  score: number;
  correct: number;
}
const attemptRef = async (week: number) => {
  const { db, user } = await live();
  return doc(db, "imx_weekly", `w${week}`, "attempts", user.uid);
};
export async function getAttempt(week: number): Promise<Attempt | null> {
  const s = await getDoc(await attemptRef(week));
  if (!s.exists()) return null;
  const d = s.data();
  return { started: ms(d.started) ?? 0, done: d.done, score: d.score, correct: d.correct };
}
/** Use up this week's attempt (done before the first question shows). */
export async function startAttempt(week: number) {
  await setDoc(await attemptRef(week), { started: serverTimestamp(), done: false, score: 0, correct: 0 });
}
export async function finishAttempt(week: number, score: number, correct: number) {
  await updateDoc(await attemptRef(week), { done: true, score, correct });
}
