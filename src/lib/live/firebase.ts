"use client";

// Firebase for live quizzes only: loaded the first time a child opens /live, so the rest of the app
// stays as light (and as offline-friendly) as before. Shared project gopinath-apps, anonymous sign-in,
// our own collections imx_rooms and imx_weekly (rules: firebase/imx.rules).
//
// Local testing: on localhost / 127.0.0.1 only, NEXT_PUBLIC_IMX_EMULATOR=127.0.0.1 points the app at
// the Auth (9399) and Firestore (8283) emulators of the demo project "demo-imx" (never real Firebase).

import type { FirebaseApp } from "firebase/app";
import type { Auth, User } from "firebase/auth";
import type { Firestore } from "firebase/firestore";

// The gopinath-apps web config (public by design; the Baniantree SDK ships the same values).
// NEXT_PUBLIC_IMX_FIREBASE_* override them, e.g. to use a separately registered web app.
const CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_IMX_FIREBASE_API_KEY || "AIzaSyAAfa2HyBS5G2Jduael4xCK-Dx2QNncWms",
  authDomain: process.env.NEXT_PUBLIC_IMX_FIREBASE_AUTH_DOMAIN || "gopinath-apps.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_IMX_FIREBASE_PROJECT_ID || "gopinath-apps",
  appId: process.env.NEXT_PUBLIC_IMX_FIREBASE_APP_ID || "1:649205795156:web:4c862128a89af5e98ae0c1",
};

function emulatorHost() {
  const e = process.env.NEXT_PUBLIC_IMX_EMULATOR;
  if (!e || typeof location === "undefined") return null;
  const h = location.hostname;
  return /^[a-z0-9.-]{1,64}$/i.test(e) && (h === "localhost" || h === "127.0.0.1") ? e : null;
}

export interface Live {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  user: User;
  emulator: boolean;
}

let pending: Promise<Live> | null = null;

/** Firebase, signed in (anonymously the first time). */
export function live(): Promise<Live> {
  if (pending) return pending;
  pending = (async () => {
    const [{ initializeApp, getApps }, authMod, fs] = await Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/firestore")]);
    const emu = emulatorHost();
    const cfg = emu ? { ...CONFIG, projectId: "demo-imx", apiKey: "demo-key" } : CONFIG;
    const app = getApps().find((a) => a.name === "imx-live") ?? initializeApp(cfg, "imx-live");
    const auth = authMod.getAuth(app);
    const db = fs.getFirestore(app);
    if (emu && !auth.emulatorConfig) {
      authMod.connectAuthEmulator(auth, `http://${emu}:9399`, { disableWarnings: true });
      fs.connectFirestoreEmulator(db, emu, 8283);
    }
    await auth.authStateReady();
    const user = auth.currentUser ?? (await authMod.signInAnonymously(auth)).user;
    return { app, auth, db, user, emulator: Boolean(emu) };
  })().catch((e) => {
    pending = null;
    throw e;
  });
  return pending;
}
