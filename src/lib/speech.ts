"use client";

// Read-aloud for children who can't read yet, using the browser's built-in voices.
// English uses an Indian English voice; Tamil, Hindi, Telugu, Kannada and Malayalam use a voice for that
// language (xx-IN first, then any xx voice) when the device has one, and fall back to English otherwise.

import { getProgress } from "./progress";
import { LANG_INFO, type Lang } from "./i18n";

export type VoiceLang = Lang;

const cache: Partial<Record<Lang, SpeechSynthesisVoice | null>> = {};
let watching = false;

function pickVoice(lang: Lang) {
  if (cache[lang] !== undefined) return cache[lang]!;
  if (!watching) {
    // Some browsers add voices later (e.g. network voices); look again when they do.
    watching = true;
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
      for (const k of Object.keys(cache)) delete cache[k as Lang];
    });
  }
  const all = window.speechSynthesis.getVoices();
  if (!all.length) return null; // voices load async; try again next time
  const tag = LANG_INFO[lang].voice.toLowerCase();
  const base = tag.split("-")[0];
  const norm = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace("_", "-");
  cache[lang] =
    lang === "en"
      ? all.find((v) => v.lang === "en-IN") ??
        all.find((v) => v.lang.startsWith("en-") && /india|rishi|veena|heera|ravi/i.test(v.name)) ??
        all.find((v) => v.lang.startsWith("en")) ??
        null
      : all.find((v) => norm(v) === tag) ??
        all.find((v) => norm(v).split("-")[0] === base) ??
        all.find((v) => new RegExp(LANG_INFO[lang].english.split(" (")[0], "i").test(v.name)) ??
        null;
  return cache[lang]!;
}

export const speechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;
/** True when the device can speak this language (English always counts if speech works at all). */
export const hasVoice = (lang: Lang) => speechSupported() && (lang === "en" || Boolean(pickVoice(lang)));
export const hasTamilVoice = () => hasVoice("ta");
/** False until the browser has listed its voices (they load asynchronously). */
export const voicesLoaded = () => speechSupported() && window.speechSynthesis.getVoices().length > 0;

const RATE: Partial<Record<Lang, number>> = { en: 0.78, ta: 0.75, hi: 0.8, te: 0.75, kn: 0.75, ml: 0.72 };
const rateOf = (l: Lang) => RATE[l] ?? 0.8;

let last = { text: "", at: 0 };

/** Speak text now, interrupting anything already being said. Speech is kept slow and clear for young children. */
export function speak(text: string, { force = false, lang = "en" as Lang, rate }: { force?: boolean; lang?: Lang; rate?: number } = {}) {
  if (!speechSupported() || !text) return;
  if (!force && !getProgress().readAloud) return;
  // The same words twice in a row (e.g. a tap announced, then the card saying its name) are said once.
  const now = Date.now();
  if (text === last.text && now - last.at < 1200) return;
  last = { text, at: now };
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[★⭐]/g, ""));
  const v = pickVoice(lang);
  if (v) u.voice = v;
  u.lang = v?.lang ?? LANG_INFO[lang].voice;
  u.rate = rate ?? rateOf(lang);
  u.pitch = 1.1;
  synth.speak(u);
}

/**
 * Speak a name or fact in the child's chosen language, falling back to English.
 * `local` is either Tamil text (older callers) or the text per language.
 */
export function speakLocal(en: string, local?: string | Partial<Record<Lang, string | null | undefined>> | null, opts: { force?: boolean } = {}) {
  const lang = getProgress().voiceLang;
  const text = typeof local === "string" ? (lang === "ta" ? local : null) : local?.[lang];
  if (lang !== "en" && text && hasVoice(lang)) speak(text, { ...opts, lang });
  else speak(en, opts);
}

let reading: SpeechSynthesisUtterance | null = null;

/**
 * Read a page of a story aloud and report each word as it is spoken (for highlighting).
 * Uses the voice's word-boundary events when it sends them; otherwise estimates timing from word length.
 * Returns a function that stops reading. `onEnd` is not called after a stop.
 */
export function readWithWords(
  text: string,
  lang: Lang,
  { onWord, onEnd, rate }: { onWord: (wordIndex: number) => void; onEnd: () => void; rate?: number },
) {
  if (!speechSupported()) {
    onEnd();
    return () => {};
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  last = { text: "", at: 0 };
  const starts = wordStarts(text);
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice(lang);
  if (v) u.voice = v;
  u.lang = v?.lang ?? LANG_INFO[lang].voice;
  u.rate = rate ?? rateOf(lang) - 0.05;
  u.pitch = 1.08;
  let stopped = false;
  let gotBoundary = false;
  let timer = 0;
  const wordAt = (charIndex: number) => {
    let w = 0;
    for (let i = 0; i < starts.length && starts[i] <= charIndex; i++) w = i;
    return w;
  };
  // Estimated timing, used until (unless) the voice sends real word boundaries.
  const estimate = (i: number) => {
    if (stopped || gotBoundary || i >= starts.length) return;
    onWord(i);
    const len = (starts[i + 1] ?? text.length) - starts[i];
    const perChar = lang === "en" ? 62 : 85;
    timer = window.setTimeout(() => estimate(i + 1), (len * perChar + 120) / u.rate);
  };
  let started = false;
  const begin = () => {
    if (started || stopped) return;
    started = true;
    estimate(0);
  };
  u.onstart = begin;
  // Some browsers never send "start" for queued speech; begin the estimate anyway once it is talking.
  const kick = window.setTimeout(() => {
    if (synth.speaking) begin();
  }, 700);
  u.onboundary = (e) => {
    if (stopped || (e.name && e.name !== "word")) return;
    gotBoundary = true;
    window.clearTimeout(timer);
    onWord(wordAt(e.charIndex));
  };
  u.onend = () => {
    window.clearTimeout(timer);
    window.clearTimeout(kick);
    if (!stopped) onEnd();
  };
  u.onerror = () => {
    window.clearTimeout(timer);
    window.clearTimeout(kick);
    if (!stopped) onEnd();
  };
  // Keep a reference: Chrome can garbage-collect a playing utterance and then never fire its events.
  reading = u;
  synth.speak(u);
  return () => {
    stopped = true;
    window.clearTimeout(timer);
    window.clearTimeout(kick);
    if (reading === u) reading = null;
    synth.cancel();
  };
}

/** Character offset where each word of the text starts (words are split on spaces). */
export function wordStarts(text: string) {
  const out: number[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push(m.index);
  return out;
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}

const clean = (t: string) =>
  t
    .replace(/[\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/[→←↗·•|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);

/**
 * Say what a child just tapped, slowly. Runs before the tapped control's own handler, so a
 * control that speaks something richer (a district's fact, a quiz answer) simply takes over.
 */
export function announceTap(target: EventTarget | null) {
  const el = target instanceof Element ? target.closest("button, a[href], [role=button], [role=tab], summary") : null;
  const region = target instanceof Element ? target.closest("[data-fid]") : null;
  let label = "";
  if (el && !el.closest("[data-no-announce]")) {
    label = el.getAttribute("aria-label") || el.getAttribute("title") || (el as HTMLElement).innerText || "";
  } else if (region) {
    // map regions: only tappable ones, named by their path's label (tap dots share the path's id)
    const id = region.getAttribute("data-fid");
    const path = region.closest("svg")?.querySelector(`path[data-fid="${CSS.escape(id ?? "")}"][role=button]`);
    label = path?.getAttribute("aria-label") ?? "";
  }
  label = clean(label);
  if (label) speak(label, { rate: 0.7 });
}

/** Read several lines in order with a short pause between them (e.g. a title, then its description). */
export function speakLines(lines: string[], { force = false } = {}) {
  if (!speechSupported() || !lines.length) return;
  if (!force && !getProgress().readAloud) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  last = { text: "", at: 0 };
  const v = pickVoice("en");
  lines.filter(Boolean).forEach((text, i) => {
    const u = new SpeechSynthesisUtterance(clean(text));
    if (v) u.voice = v;
    u.lang = v?.lang ?? "en-IN";
    u.rate = 0.75;
    u.pitch = 1.1;
    if (i > 0) {
      // a short silent beat between lines
      const gap = new SpeechSynthesisUtterance(" ");
      gap.volume = 0;
      gap.rate = 0.5;
      synth.speak(gap);
    }
    synth.speak(u);
  });
}

/** Find a device voice for a language tag such as "ja-JP" (exact, then same language). */
export function voiceFor(tag: string) {
  if (!speechSupported()) return null;
  const all = window.speechSynthesis.getVoices();
  const base = tag.split("-")[0].toLowerCase();
  return all.find((v) => v.lang.toLowerCase() === tag.toLowerCase()) ?? all.find((v) => v.lang.toLowerCase().startsWith(base)) ?? null;
}

/**
 * Say a word in its own language (e.g. こんにちは with a Japanese voice). If the device has no
 * voice for that language, the English voice says the romanised word instead.
 */
export function speakNative(native: string, romanised: string, tag: string) {
  if (!speechSupported()) return false;
  const v = voiceFor(tag);
  const synth = window.speechSynthesis;
  synth.cancel();
  last = { text: "", at: 0 };
  const u = new SpeechSynthesisUtterance(v ? native : romanised);
  if (v) {
    u.voice = v;
    u.lang = v.lang;
  } else {
    const en = pickVoice("en");
    if (en) u.voice = en;
    u.lang = en?.lang ?? "en-IN";
  }
  u.rate = 0.7;
  synth.speak(u);
  return Boolean(v);
}
