// App languages: English, the 22 scheduled languages of India and 49 world languages (72 in all). Used for the
// app's menus and buttons, state and capital names, the India quiz questions, the state facts shown
// to children and the Android widget's text.
//
// English lives here. Every other language is a JSON "pack" in src/data/i18n/<code>.json, loaded only
// when a child picks that language (src/lib/i18n-load.ts), so the base app stays light. Scripts and
// tests load every pack at once with src/lib/i18n-all.ts.
//
// NEEDS NATIVE REVIEW: Tamil, Hindi, Telugu, Kannada and Malayalam were written first and checked by
// eye; all other packs (and the facts and widget text in every pack) are machine translations written
// by an AI model. Each pack says so in its "review" field and the picker shows LANG_INFO[l].reviewed.
// Pure data + helpers (no React), so scripts/validate.ts and the tests can check every string.

import statesJson from "@/data/states.json";
import { LIVE_EN, type LiveKey } from "./live/liveKeys";

export const INDIAN_LANGS = [
  "as", "bn", "brx", "doi", "gu", "hi", "kn", "ks", "kok", "mai", "ml", "mni", "mr", "ne", "or", "pa", "sa", "sat", "sd", "ta", "te", "ur",
] as const;
export const WORLD_LANGS = [
  "es", "fr", "ar", "pt", "id", "ja", "de", "ru", "zh",
  "it", "nl", "pl", "uk", "ro", "el", "cs", "sv", "nb", "da", "fi", "hu", "he", "fa", "ps", "tr", "th", "lo", "km", "my",
  "vi", "ms", "fil", "ko", "zh-Hant", "mn", "kk", "uz", "az", "ka", "hy", "am", "sw", "ha", "yo", "ig", "zu", "af", "so", "si",
] as const;
/** Every app language. English first, then the languages of India, then world languages. */
export const LANGS = ["en", ...INDIAN_LANGS, ...WORLD_LANGS] as const;
export type Lang = (typeof LANGS)[number];
export type LocalLang = Exclude<Lang, "en">;

/** Letters of each writing system (validate and the tests check that strings use the right one). */
export const SCRIPTS = {
  // Latin with its extensions and IPA letters (Azerbaijani ə, Hausa ɓ ɗ, Uzbek ʻ).
  latin: /[A-Za-zÀ-ʯʰ-˿Ḁ-ỿ]/,
  bengali: /[ঀ-৿]/,
  devanagari: /[ऀ-ॿ꣠-ꣿ]/,
  gujarati: /[઀-૿]/,
  gurmukhi: /[਀-੿]/,
  oriya: /[଀-୿]/,
  tamil: /[஀-௿]/,
  telugu: /[ఀ-౿]/,
  kannada: /[ಀ-೿]/,
  malayalam: /[ഀ-ൿ]/,
  olchiki: /[᱐-᱿]/,
  arabic: /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/,
  cyrillic: /[Ѐ-ӿ]/,
  // Japanese: kana and kanji; Chinese: Han only.
  japanese: /[぀-ゟ゠-ヿ一-鿿々ー]/,
  han: /[一-鿿]/,
  greek: /[Ͱ-Ͽἀ-῿]/,
  hebrew: /[֐-׿יִ-ﭏ]/,
  thai: /[฀-๿]/,
  lao: /[຀-໿]/,
  khmer: /[ក-៿᧠-᧿]/,
  myanmar: /[က-႟ꧠ-꧿ꩠ-ꩿ]/,
  hangul: /[가-힯ᄀ-ᇿ㄰-㆏]/,
  georgian: /[Ⴀ-ჿᲐ-Ჿⴀ-⴯]/,
  armenian: /[԰-֏ﬓ-ﬗ]/,
  ethiopic: /[ሀ-፿ⶀ-⷟ꬁ-꬯]/,
  sinhala: /[඀-෿]/,
} as const;
export type Script = keyof typeof SCRIPTS;

export type LangInfo = {
  /** The language's name in itself (shown in the picker). */
  native: string;
  english: string;
  /** One or two letters for the small language button. */
  short: string;
  /** BCP 47 tag for speech voices. */
  voice: string;
  dir: "ltr" | "rtl";
  group: "indian" | "world";
  script: Script;
  /** Extra words the picker search matches (other spellings, script names). */
  also?: string;
  /** True once a native speaker has checked the pack. */
  reviewed: boolean;
};

export const LANG_INFO: Record<Lang, LangInfo> = {
  en: { native: "English", english: "English", short: "EN", voice: "en-IN", dir: "ltr", group: "world", script: "latin", reviewed: true },
  as: { native: "অসমীয়া", english: "Assamese", short: "অ", voice: "as-IN", dir: "ltr", group: "indian", script: "bengali", also: "asamiya axomiya", reviewed: false },
  bn: { native: "বাংলা", english: "Bengali", short: "বা", voice: "bn-IN", dir: "ltr", group: "indian", script: "bengali", also: "bangla", reviewed: false },
  brx: { native: "बड़ो", english: "Bodo", short: "बड़", voice: "brx-IN", dir: "ltr", group: "indian", script: "devanagari", also: "boro", reviewed: false },
  doi: { native: "डोगरी", english: "Dogri", short: "डो", voice: "doi-IN", dir: "ltr", group: "indian", script: "devanagari", reviewed: false },
  gu: { native: "ગુજરાતી", english: "Gujarati", short: "ગુ", voice: "gu-IN", dir: "ltr", group: "indian", script: "gujarati", reviewed: false },
  hi: { native: "हिन्दी", english: "Hindi", short: "हि", voice: "hi-IN", dir: "ltr", group: "indian", script: "devanagari", reviewed: true },
  kn: { native: "ಕನ್ನಡ", english: "Kannada", short: "ಕ", voice: "kn-IN", dir: "ltr", group: "indian", script: "kannada", reviewed: true },
  ks: { native: "کٲشُر", english: "Kashmiri", short: "کٲ", voice: "ks-IN", dir: "rtl", group: "indian", script: "arabic", also: "koshur", reviewed: false },
  kok: { native: "कोंकणी", english: "Konkani", short: "कों", voice: "kok-IN", dir: "ltr", group: "indian", script: "devanagari", reviewed: false },
  mai: { native: "मैथिली", english: "Maithili", short: "मै", voice: "mai-IN", dir: "ltr", group: "indian", script: "devanagari", reviewed: false },
  ml: { native: "മലയാളം", english: "Malayalam", short: "മ", voice: "ml-IN", dir: "ltr", group: "indian", script: "malayalam", reviewed: true },
  mni: { native: "মৈতৈলোন্", english: "Manipuri", short: "মৈ", voice: "mni-IN", dir: "ltr", group: "indian", script: "bengali", also: "meitei meetei meiteilon", reviewed: false },
  mr: { native: "मराठी", english: "Marathi", short: "म", voice: "mr-IN", dir: "ltr", group: "indian", script: "devanagari", reviewed: false },
  ne: { native: "नेपाली", english: "Nepali", short: "ने", voice: "ne-NP", dir: "ltr", group: "indian", script: "devanagari", reviewed: false },
  or: { native: "ଓଡ଼ିଆ", english: "Odia", short: "ଓ", voice: "or-IN", dir: "ltr", group: "indian", script: "oriya", also: "oriya", reviewed: false },
  pa: { native: "ਪੰਜਾਬੀ", english: "Punjabi", short: "ਪੰ", voice: "pa-IN", dir: "ltr", group: "indian", script: "gurmukhi", also: "panjabi gurmukhi", reviewed: false },
  sa: { native: "संस्कृतम्", english: "Sanskrit", short: "सं", voice: "sa-IN", dir: "ltr", group: "indian", script: "devanagari", reviewed: false },
  sat: { native: "ᱥᱟᱱᱛᱟᱲᱤ", english: "Santali", short: "ᱥᱟ", voice: "sat-IN", dir: "ltr", group: "indian", script: "olchiki", also: "ol chiki", reviewed: false },
  sd: { native: "سنڌي", english: "Sindhi", short: "سن", voice: "sd-IN", dir: "rtl", group: "indian", script: "arabic", reviewed: false },
  ta: { native: "தமிழ்", english: "Tamil", short: "த", voice: "ta-IN", dir: "ltr", group: "indian", script: "tamil", reviewed: true },
  te: { native: "తెలుగు", english: "Telugu", short: "తె", voice: "te-IN", dir: "ltr", group: "indian", script: "telugu", reviewed: true },
  ur: { native: "اردو", english: "Urdu", short: "ار", voice: "ur-IN", dir: "rtl", group: "indian", script: "arabic", reviewed: false },
  es: { native: "Español", english: "Spanish", short: "ES", voice: "es-ES", dir: "ltr", group: "world", script: "latin", also: "castellano", reviewed: false },
  fr: { native: "Français", english: "French", short: "FR", voice: "fr-FR", dir: "ltr", group: "world", script: "latin", reviewed: false },
  ar: { native: "العربية", english: "Arabic", short: "ع", voice: "ar-SA", dir: "rtl", group: "world", script: "arabic", reviewed: false },
  pt: { native: "Português", english: "Portuguese", short: "PT", voice: "pt-BR", dir: "ltr", group: "world", script: "latin", reviewed: false },
  id: { native: "Bahasa Indonesia", english: "Indonesian", short: "ID", voice: "id-ID", dir: "ltr", group: "world", script: "latin", reviewed: false },
  ja: { native: "日本語", english: "Japanese", short: "日", voice: "ja-JP", dir: "ltr", group: "world", script: "japanese", also: "nihongo", reviewed: false },
  de: { native: "Deutsch", english: "German", short: "DE", voice: "de-DE", dir: "ltr", group: "world", script: "latin", reviewed: false },
  ru: { native: "Русский", english: "Russian", short: "РУ", voice: "ru-RU", dir: "ltr", group: "world", script: "cyrillic", reviewed: false },
  zh: { native: "简体中文", english: "Chinese (Simplified)", short: "中", voice: "zh-CN", dir: "ltr", group: "world", script: "han", also: "mandarin putonghua", reviewed: false },
  it: { native: "Italiano", english: "Italian", short: "IT", voice: "it-IT", dir: "ltr", group: "world", script: "latin", reviewed: false },
  nl: { native: "Nederlands", english: "Dutch", short: "NL", voice: "nl-NL", dir: "ltr", group: "world", script: "latin", also: "flemish vlaams", reviewed: false },
  pl: { native: "Polski", english: "Polish", short: "PL", voice: "pl-PL", dir: "ltr", group: "world", script: "latin", reviewed: false },
  uk: { native: "Українська", english: "Ukrainian", short: "УК", voice: "uk-UA", dir: "ltr", group: "world", script: "cyrillic", reviewed: false },
  ro: { native: "Română", english: "Romanian", short: "RO", voice: "ro-RO", dir: "ltr", group: "world", script: "latin", also: "moldovan", reviewed: false },
  el: { native: "Ελληνικά", english: "Greek", short: "ΕΛ", voice: "el-GR", dir: "ltr", group: "world", script: "greek", also: "ellinika", reviewed: false },
  cs: { native: "Čeština", english: "Czech", short: "CS", voice: "cs-CZ", dir: "ltr", group: "world", script: "latin", reviewed: false },
  sv: { native: "Svenska", english: "Swedish", short: "SV", voice: "sv-SE", dir: "ltr", group: "world", script: "latin", reviewed: false },
  nb: { native: "Norsk bokmål", english: "Norwegian", short: "NO", voice: "nb-NO", dir: "ltr", group: "world", script: "latin", also: "bokmal no", reviewed: false },
  da: { native: "Dansk", english: "Danish", short: "DA", voice: "da-DK", dir: "ltr", group: "world", script: "latin", reviewed: false },
  fi: { native: "Suomi", english: "Finnish", short: "FI", voice: "fi-FI", dir: "ltr", group: "world", script: "latin", reviewed: false },
  hu: { native: "Magyar", english: "Hungarian", short: "HU", voice: "hu-HU", dir: "ltr", group: "world", script: "latin", reviewed: false },
  he: { native: "עברית", english: "Hebrew", short: "ע", voice: "he-IL", dir: "rtl", group: "world", script: "hebrew", also: "ivrit", reviewed: false },
  fa: { native: "فارسی", english: "Persian", short: "فا", voice: "fa-IR", dir: "rtl", group: "world", script: "arabic", also: "farsi dari", reviewed: false },
  ps: { native: "پښتو", english: "Pashto", short: "پښ", voice: "ps-AF", dir: "rtl", group: "world", script: "arabic", also: "pushto pakhto", reviewed: false },
  tr: { native: "Türkçe", english: "Turkish", short: "TR", voice: "tr-TR", dir: "ltr", group: "world", script: "latin", reviewed: false },
  th: { native: "ไทย", english: "Thai", short: "ไท", voice: "th-TH", dir: "ltr", group: "world", script: "thai", reviewed: false },
  lo: { native: "ລາວ", english: "Lao", short: "ລາ", voice: "lo-LA", dir: "ltr", group: "world", script: "lao", also: "laotian", reviewed: false },
  km: { native: "ខ្មែរ", english: "Khmer", short: "ខ្មែ", voice: "km-KH", dir: "ltr", group: "world", script: "khmer", also: "cambodian", reviewed: false },
  my: { native: "မြန်မာ", english: "Burmese", short: "မြ", voice: "my-MM", dir: "ltr", group: "world", script: "myanmar", also: "myanmar", reviewed: false },
  vi: { native: "Tiếng Việt", english: "Vietnamese", short: "VI", voice: "vi-VN", dir: "ltr", group: "world", script: "latin", also: "tieng viet", reviewed: false },
  ms: { native: "Bahasa Melayu", english: "Malay", short: "MS", voice: "ms-MY", dir: "ltr", group: "world", script: "latin", also: "malaysian melayu", reviewed: false },
  fil: { native: "Filipino", english: "Filipino", short: "FIL", voice: "fil-PH", dir: "ltr", group: "world", script: "latin", also: "tagalog pilipino", reviewed: false },
  ko: { native: "한국어", english: "Korean", short: "한", voice: "ko-KR", dir: "ltr", group: "world", script: "hangul", also: "hangul hangugeo", reviewed: false },
  "zh-Hant": { native: "繁體中文", english: "Chinese (Traditional)", short: "繁", voice: "zh-TW", dir: "ltr", group: "world", script: "han", also: "taiwan hong kong mandarin", reviewed: false },
  mn: { native: "Монгол", english: "Mongolian", short: "МН", voice: "mn-MN", dir: "ltr", group: "world", script: "cyrillic", reviewed: false },
  kk: { native: "Қазақ тілі", english: "Kazakh", short: "ҚА", voice: "kk-KZ", dir: "ltr", group: "world", script: "cyrillic", also: "qazaq", reviewed: false },
  uz: { native: "Oʻzbekcha", english: "Uzbek", short: "UZ", voice: "uz-UZ", dir: "ltr", group: "world", script: "latin", also: "ozbek ozbekcha", reviewed: false },
  az: { native: "Azərbaycanca", english: "Azerbaijani", short: "AZ", voice: "az-AZ", dir: "ltr", group: "world", script: "latin", also: "azeri", reviewed: false },
  ka: { native: "ქართული", english: "Georgian", short: "ქა", voice: "ka-GE", dir: "ltr", group: "world", script: "georgian", also: "kartuli", reviewed: false },
  hy: { native: "Հայերեն", english: "Armenian", short: "ՀԱ", voice: "hy-AM", dir: "ltr", group: "world", script: "armenian", also: "hayeren", reviewed: false },
  am: { native: "አማርኛ", english: "Amharic", short: "አማ", voice: "am-ET", dir: "ltr", group: "world", script: "ethiopic", also: "ethiopian", reviewed: false },
  sw: { native: "Kiswahili", english: "Swahili", short: "SW", voice: "sw-KE", dir: "ltr", group: "world", script: "latin", reviewed: false },
  ha: { native: "Hausa", english: "Hausa", short: "HA", voice: "ha-NG", dir: "ltr", group: "world", script: "latin", reviewed: false },
  yo: { native: "Yorùbá", english: "Yoruba", short: "YO", voice: "yo-NG", dir: "ltr", group: "world", script: "latin", reviewed: false },
  ig: { native: "Igbo", english: "Igbo", short: "IG", voice: "ig-NG", dir: "ltr", group: "world", script: "latin", reviewed: false },
  zu: { native: "isiZulu", english: "Zulu", short: "ZU", voice: "zu-ZA", dir: "ltr", group: "world", script: "latin", reviewed: false },
  af: { native: "Afrikaans", english: "Afrikaans", short: "AF", voice: "af-ZA", dir: "ltr", group: "world", script: "latin", reviewed: false },
  so: { native: "Soomaali", english: "Somali", short: "SO", voice: "so-SO", dir: "ltr", group: "world", script: "latin", reviewed: false },
  si: { native: "සිංහල", english: "Sinhala", short: "සි", voice: "si-LK", dir: "ltr", group: "world", script: "sinhala", also: "sinhalese", reviewed: false },
};

/** The script regex for each non-English language (validate uses it to catch a string in the wrong script). */
export const SCRIPT = Object.fromEntries(LANGS.filter((l) => l !== "en").map((l) => [l, SCRIPTS[LANG_INFO[l].script]])) as Record<LocalLang, RegExp>;

export const isLang = (x: unknown): x is Lang => typeof x === "string" && (LANGS as readonly string[]).includes(x);
export const isRtl = (l: Lang) => LANG_INFO[l].dir === "rtl";
/** `lang` and `dir` for <html> (or any element) showing text in this language. */
export const htmlAttrs = (l: Lang) => ({ lang: l === "zh" ? "zh-Hans" : l === "mni" ? "mni-Beng" : l, dir: LANG_INFO[l].dir });
export const RTL_LANGS = LANGS.filter(isRtl);

// ---------- Menus and buttons ----------

export const UI_EN = {
  home: "Home",
  exploreWorld: "Explore World",
  exploreIndia: "Explore India",
  landmarks: "Landmarks 360",
  cultures: "Cultures & Food",
  games: "Geography Challenges",
  achievements: "My Achievements",
  books: "Story Books",
  placeOfDay: "Place of the Day",
  learnStates: "Learn States",
  learnDistricts: "Learn Districts",
  puzzles: "Map Puzzles",
  quiz: "Quiz Challenge",
  parent: "Parent Corner",
  shortWorld: "World",
  shortIndia: "India",
  shortLandmarks: "Landmarks",
  shortCultures: "Cultures",
  shortGames: "Games",
  shortMe: "Me",
  shortBooks: "Books",
  more: "More",
  close: "Close",
  readOn: "Read aloud: on",
  readOff: "Read aloud: off",
  language: "Language",
  streak: "{n}-day streak",
  points: "{n} points",
  tabIndiaMap: "India map",
  tabRivers: "Rivers & more",
  tabStates: "States",
  tabDistricts: "Districts",
  tabPuzzles: "Puzzles",
  tabQuiz: "Quiz",
  questionOf: "Question {i} of {n}",
  correct: "Correct!",
  answerIs: "The answer is",
  nextQuestion: "Next question",
  seeResults: "See my results",
  tapMap: "Tap the map. Use + to zoom in on small places.",
  playAgain: "Play again",
  booksIntro: "Short picture stories about India's states. Tap a book to read.",
  readToMe: "Read to me",
  pause: "Pause",
  nextPage: "Next page",
  prevPage: "Previous page",
  pageOf: "Page {i} of {n}",
  theEnd: "The End",
  readAgain: "Read again",
  allBooks: "All books",
  storyLang: "Story language",
  storiesEnTa: "Stories are in English and Tamil.",
  pagesCount: "{n} pages",
  todayIntro: "A new place from India every day.",
  capital: "Capital",
  learnMore: "Learn more",
  readStory: "Read its story",
  chooseLanguage: "Choose a language",
  searchLanguages: "Search languages",
  indianLanguages: "Indian languages",
  worldLanguages: "World languages",
  noLanguage: "No language matches that.",
  machineNote: "Translated by computer. A native speaker has not checked it yet.",
  didYouKnow: "Did you know?",
  // State pages
  allStates: "All states",
  districtBorders: "White lines are district borders.",
  districts: "Districts",
  officialLanguages: "Official languages",
  exploreDistricts: "Explore Districts",
  puzzle: "Puzzle",
  neighbours: "Neighbours",
  noNeighbours: "No land neighbours in India — only the sea!",
  famousPlaces: "Famous places",
  mapOf: "Map of {name}",
  showLess: "Show less",
  showMoreN: "Show {n} more",
  // Home page
  heroHello: "Hi! I'm Gaju. Ready to explore India and the world?",
  heroBack: "Welcome back! Where shall we go today?",
  heroText: "Travel across India and the world — discover places, cultures and food, play games and fill your passport.",
  exploreTheWorld: "Explore the world",
  globeLabel: "Spinning globe. Tap a country to visit it",
  globeHelp: "Drag to spin, pinch or use plus and minus to zoom, arrow keys to turn, Enter to pick the country in the middle.",
  // Screen-reader labels
  goBack: "Go back",
  readTitle: "Read: {title}",
  readThisOut: "Read this out",
  starsOf: "{n} of {max} stars",
  mainNav: "Main menu",
  searchStates: "Search states",
  searchCountries: "Search countries",
  searchDistricts: "Search districts",
  listenAgain: "Listen again",
  prevDistrict: "Previous district",
  nextDistrict: "Next district",
  indiaMapLabel: "Map of India's states and Union Territories",
  worldGlobeLabel: "Globe of the world",
  worldMapLabel: "World map of countries",
  countryGlobe: "Globe showing where {name} is",
  readQuestion: "Read the question",
};

export type UIKey = keyof typeof UI_EN;

export type PromptKey = "identifyState" | "capitalOf" | "findCapital" | "neighbourOf" | "identifyDistrict" | "whereDistrict";
const PROMPTS_EN: Record<PromptKey, string> = {
  identifyState: "Which state or Union Territory is glowing?",
  capitalOf: "What is the capital of {state}?",
  findCapital: "{capital} is a capital city. Tap its place on the map!",
  neighbourOf: "Which of these is a neighbour of {state}?",
  identifyDistrict: "Which district is glowing?",
  whereDistrict: "Where is {district}? Tap it on the map!",
};
export const PROMPT_KEYS = Object.keys(PROMPTS_EN) as PromptKey[];

export const REGIONS = ["North", "South", "East", "West", "North-East", "Central", "Islands"] as const;
export type Region = (typeof REGIONS)[number];

type Names = { name: string; capital: string };

/** Everything the app says in one language. English is built below; the others are JSON files. */
export type Pack = {
  /** Who wrote the pack and whether a native speaker has checked it. */
  review: string;
  ui: Record<UIKey, string>;
  /** Spoken when the child switches to this language. */
  hello: string;
  prompts: Record<PromptKey, string>;
  /** "{name}. Its capital is {capital}." (spoken on state pages). */
  capitalLine: string;
  /** District, districts. */
  districtsWord: [string, string];
  /** State/UT id -> local name and capital. Two-seat capitals are "summer, winter" like the English. */
  places: Record<string, Names>;
  /** State/UT id -> its facts, in the same order as states.json. */
  facts: Record<string, string[]>;
  terms: { state: string; ut: string; regions: Record<Region, string> };
  /** Android home-screen widget text (the widget's name is ui.placeOfDay). */
  widget: { description: string; map: string };
  /** Live quiz and weekly quiz text, including the host's setup screens (src/lib/live/liveText.ts). */
  live: Record<LiveKey, string>;
  /** UI keys that are rightly the same word as the English (Latin-script languages only, e.g. German "Quiz"). */
  sameAsEnglish?: string[];
  /**
   * Country names (world-index id -> name) and the names of India's official languages (English name ->
   * name), CLDR data from Intl.DisplayNames written by `npm run build:names` to src/data/i18n-names/<code>.json
   * and loaded with the pack. Missing entries stay English.
   */
  names?: NamesPack;
};

export type NamesPack = { countries: Record<string, string>; languages: Record<string, string> };

type RawState = { id: string; name: string; type: string; capital: string; region: Region; facts: string[]; ta?: Names };
const RAW = (statesJson as { states: RawState[] }).states;
const RAW_BY_ID = new Map(RAW.map((s) => [s.id, s]));
export const PLACE_IDS = RAW.map((s) => s.id);

export const EN_PACK: Pack = {
  review: "Source text.",
  ui: UI_EN,
  hello: "Okay! I will speak in English.",
  prompts: PROMPTS_EN,
  capitalLine: "{name}. Its capital is {capital}.",
  districtsWord: ["district", "districts"],
  places: Object.fromEntries(RAW.map((s) => [s.id, { name: s.name, capital: s.capital.replace(/\s*\([^)]*\)/g, "") }])),
  facts: Object.fromEntries(RAW.map((s) => [s.id, s.facts])),
  terms: {
    state: "State",
    ut: "Union Territory",
    regions: { North: "North", South: "South", East: "East", West: "West", "North-East": "North-East", Central: "Central", Islands: "Islands" },
  },
  widget: {
    description: "A new state or Union Territory of India every day, with its map and a fun fact. Works offline.",
    map: "Map of India with today's place coloured in",
  },
  live: LIVE_EN,
};

// ---------- Loaded packs ----------

const PACKS = new Map<Lang, Pack>([["en", EN_PACK]]);
let packsVersion = 0;
const packListeners = new Set<() => void>();

/** Add a language's pack (from i18n-load on the client, i18n-all in scripts). */
export function registerPack(lang: Lang, pack: Pack) {
  if (lang === "en" || PACKS.get(lang) === pack) return;
  PACKS.set(lang, pack);
  optionMaps.delete(lang);
  packsVersion++;
  packListeners.forEach((l) => l());
}
export const hasPack = (lang: Lang) => PACKS.has(lang);
/** Languages whose text is available right now (English always). */
export const loadedLangs = () => LANGS.filter((l) => PACKS.has(l));
export const getPacksVersion = () => packsVersion;
export function subscribePacks(l: () => void) {
  packListeners.add(l);
  return () => void packListeners.delete(l);
}
/** A language's pack, or English when it has not loaded (yet). */
export const packOf = (lang: Lang): Pack => PACKS.get(lang) ?? EN_PACK;

/** A menu/button string, with {n}-style placeholders filled in. English when missing. */
export function t(lang: Lang, key: UIKey, vars: Record<string, string | number> = {}) {
  const s = packOf(lang).ui[key] || UI_EN[key];
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

/** A country's name in a language (CLDR), or null when that language has none loaded. */
export const countryIn = (id: string, lang: Lang): string | null => (lang === "en" ? null : (packOf(lang).names?.countries[id] ?? null));
/** One of India's official languages (English name, e.g. "Telugu") in a language; English when unknown. */
export const languageNameIn = (english: string, lang: Lang) => (lang === "en" ? english : (packOf(lang).names?.languages[english] ?? english));

/** Spoken when the child switches language (only if the device has a voice for it). */
export const helloIn = (lang: Lang) => packOf(lang).hello;

// ---------- State and capital names ----------

/** English capital with seasonal notes stripped, joined with " & " (same as shortCapital in content.ts). */
const shortEn = (c: string) => c.replace(/\s*\([^)]*\)/g, "").replace(", ", " & ");
/** Local capital in the same " & " form. */
const shortLocal = (c: string) => c.replace(", ", " & ");

/** A state's name and capital in a language; English when missing. */
export function placeNames(id: string, lang: Lang): Names {
  const s = RAW_BY_ID.get(id);
  const en = { name: s?.name ?? id, capital: s ? shortEn(s.capital) : "" };
  if (lang === "en" || !s) return en;
  const loc = packOf(lang).places[id];
  return loc ? { name: loc.name, capital: shortLocal(loc.capital) } : en;
}
export const stateNameIn = (id: string, lang: Lang) => placeNames(id, lang).name;
/** Every state's local names, as written in the pack (for validate and tests). */
export const placeTable = (lang: LocalLang) => RAW.map((s) => ({ id: s.id, ...packOf(lang).places[s.id] }));
/** A state's facts in a language (English for any the pack lacks). */
export const factsIn = (id: string, lang: Lang): string[] => {
  const en = RAW_BY_ID.get(id)?.facts ?? [];
  const loc = packOf(lang).facts[id];
  return en.map((f, i) => loc?.[i]?.trim() || f);
};
/** "State" / "Union Territory" and the region, e.g. "State · South", in a language. */
export function regionLine(id: string, lang: Lang) {
  const s = RAW_BY_ID.get(id);
  if (!s) return "";
  const terms = packOf(lang).terms;
  return `${s.type === "ut" ? terms.ut : terms.state} · ${terms.regions[s.region] ?? s.region}`;
}

// English option label (a state name or a short capital) -> local label, per language.
const optionMaps = new Map<Lang, Map<string, string>>();
/** Translate a quiz answer option (a state name or capital in English) into the language, if known. */
export function localOption(english: string, lang: Lang): string | null {
  if (lang === "en" || !PACKS.has(lang)) return null;
  let m = optionMaps.get(lang);
  if (!m) {
    m = new Map();
    for (const s of RAW) {
      const loc = placeNames(s.id, lang);
      m.set(s.name, loc.name);
      m.set(shortEn(s.capital), loc.capital);
    }
    optionMaps.set(lang, m);
  }
  return m.get(english) ?? null;
}

// ---------- India quiz questions ----------

/** Variables: state = state id, capital = state id (its capital), district = { en, ta? } names. */
export type PromptVars = { state?: string; capital?: string; district?: { en: string; ta?: string } };

export function promptIn(key: PromptKey, vars: PromptVars, lang: Lang) {
  return (packOf(lang).prompts[key] || PROMPTS_EN[key])
    .replace("{state}", vars.state ? stateNameIn(vars.state, lang) : "")
    .replace("{capital}", vars.capital ? placeNames(vars.capital, lang).capital : "")
    .replace("{district}", vars.district ? (lang === "ta" && vars.district.ta) || vars.district.en : "");
}

/** The same prompt in every loaded app language (the child's own language is always loaded). */
export const promptAll = (key: PromptKey, vars: PromptVars) =>
  Object.fromEntries(loadedLangs().map((l) => [l, promptIn(key, vars, l)])) as Partial<Record<Lang, string>>;

// ---------- Spoken lines about a state ----------

const localLoaded = () => loadedLangs().filter((l): l is LocalLang => l !== "en");

/** "<name>. Its capital is <capital>." in each loaded language other than English (for speakLocal). */
export function stateCapitalLine(id: string) {
  return Object.fromEntries(
    localLoaded().map((l) => {
      const n = placeNames(id, l);
      return [l, packOf(l).capitalLine.replace("{name}", n.name).replace("{capital}", n.capital.replace(" & ", ", "))];
    }),
  ) as Partial<Record<Lang, string>>;
}
/** "<name>: <n> districts." in each loaded language other than English. */
export function stateDistrictsLine(id: string, count: number) {
  return Object.fromEntries(
    localLoaded().map((l) => [l, `${stateNameIn(id, l)}: ${count} ${packOf(l).districtsWord[count === 1 ? 0 : 1]}.`]),
  ) as Partial<Record<Lang, string>>;
}
/** Just the state's name in each loaded language. */
export const stateNameAll = (id: string) => Object.fromEntries(loadedLangs().map((l) => [l, stateNameIn(id, l)])) as Partial<Record<Lang, string>>;

/**
 * Inline script for <head>: sets <html lang dir> from the saved app language before the first paint,
 * so right-to-left languages don't flash left-to-right. Same result as htmlAttrs(); tested in
 * scripts/i18n.test.ts.
 */
export const langBootScript = () =>
  `(function(){try{var l=JSON.parse(localStorage.getItem("imx-progress-v1")||"{}").voiceLang;var r=${JSON.stringify(RTL_LANGS)};` +
  `var t=${JSON.stringify({ zh: "zh-Hans", mni: "mni-Beng" })};var ok=${JSON.stringify(LANGS)};if(ok.indexOf(l)<0)return;` +
  `var h=document.documentElement;h.lang=t[l]||l;h.dir=r.indexOf(l)<0?"ltr":"rtl"}catch(e){}})()`;
