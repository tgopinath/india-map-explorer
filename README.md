# Map Explorer — India & World 360

An interactive geography game for kids. Spin a 3D globe and visit every country, tour famous landmarks in photos and 360° Street View, discover food, clothes, festivals and greetings from around the world — then zoom into India's 28 states, 8 Union Territories and every district. Drag-and-drop puzzles, games, quizzes, missions and a digital passport keep it playful. Tamil Nadu is the pilot state, with all 38 districts checked by hand and given fun facts.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run validate   # data + game-logic checks
npm test           # language pack tests (scripts/i18n.test.ts)
npm run build      # production build
```

## What's inside

| Section | Route | What it does |
| --- | --- | --- |
| Home | `/` | Spinning globe, continue exploring, daily challenge, rank, passport preview, games |
| Explore World | `/world` | 3D globe (drag to rotate, pinch or ⌘/Ctrl-scroll to zoom, keyboard arrows), flat map or Google satellite; tap a country for its flag, capital, continent, population, languages, currency and facts; landmark markers; continent shortcuts |
| Country page | `/world/[id]` | Languages, currency, big cities, national animal, landmarks, food, clothing, festivals, greetings, neighbours — every visit adds a passport stamp |
| Continents | `/world/continent/[slug]` | All seven continents: countries, wildlife, people, landmarks, puzzle |
| Landmarks 360 | `/landmarks`, `/landmarks/[id]` | 32 landmarks by category (historical, modern, natural, religious, ancient, famous buildings) with photo, location, period, style, facts, globe, satellite view and 360° Street View; three secret destinations unlock with progress |
| Cultures & Food | `/cultures` | Flip cards for traditional food (ingredients, facts), clothing and festivals; greetings spoken in their own language |
| Story Books | `/books`, `/books/[id]` | 13 short original picture books about Indian states (animals, festivals, food, land and water), 8–9 illustrated pages each, in English and Tamil. **Read to me** reads each page aloud, highlights each word as it is spoken and turns the page by itself; tap any word to hear it alone. Finishing a book gives 50 points |
| Place of the Day | `/today` | One state or Union Territory a day, the same for everyone, with its map, capital, a fact and its story book if it has one. Also a shortcut on the installed app's icon and an Android home-screen widget |
| Explore India | `/explore` | Zoomable state map, search, capital / neighbours / district count panel, colour by region |
| Maps of India | `/maps` | Theme maps: 10 great rivers (simplified courses through real towns), mountain ranges with 10 peaks, and 17 history sites from Dholavira to Dandi; tap one to hear about it |
| Learn States | `/states`, `/states/[id]` | Filterable list; state page with map, capital, languages, districts, places, facts |
| Learn Districts | `/districts`, `/districts/[id]` | District map, tap to reveal name + fact, search, guided tour, next-door districts |
| Map Puzzle | `/puzzle`, `/puzzle/[id]` | Drag (or tap) name cards onto the map. Easy / Medium / Hard, hints, timer, score, stars, retry. `india` = arrange the states |
| Geography Challenges | `/games`, `/games/*` | World: Find the Country (tap it on the globe), Match the Flags (drag), Guess the Capital, Landmark Detective, Food Explorer, Continent Challenge (drag), Identify the Country, World Map Jigsaw. India: Identify the State, Find the Capital, District Explorer, Arrange the States, Neighbour Challenge. Plus a Daily Challenge that is the same for everyone each day. Beginner / Intermediate / Advanced |
| Quiz Challenge | `/quiz` | Beginner → Intermediate → Advanced (unlock with 2★), full results screen |
| My Achievements | `/progress` | Explorer rank (Junior Explorer → Master Explorer), passport stamps, missions and trophies, country cards, badges, puzzle and quiz history |
| Parent Corner | `/parent` | Behind a grown-up check: learning level, completion, countries and landmarks explored, quiz scores, learning time, topics to practise, data notes, reset |

Every state and UT has a district map, puzzle and quizzes; adding curated facts is the only per-state work.

## Map data

Boundaries come from the Government of India's **Local Government Directory (LGD)** via [ramSeraph/indian_admin_boundaries](https://github.com/ramSeraph/indian_admin_boundaries) (CC0; attribute datameet and the original government source). It is the December 2023 release: 36 states/UTs, 785 district shapes.

`npm run build:maps` turns the raw files in `data-raw/` into:

- `public/data/india.topo.json` — states and UTs
- `public/data/districts/<state-id>.topo.json` — one file per state
- `src/data/generated/geo-index.json` — district counts, neighbours (computed from shared borders), data status

Geometry is only simplified, never edited. To refresh, download `LGD_States.geojsonl.7z` and `LGD_Districts.geojsonl.7z` from the release pages, extract them into `data-raw/`, and run `npm run build:maps && npm run validate`.

### World map

`npm run build:world` builds `public/data/world.topo.json` from [Natural Earth](https://www.naturalearthdata.com/) 1:10m countries, **India point-of-view edition** (public domain), with India drawn from the same official LGD outline as the rest of the app and neighbouring shapes trimmed around it. Capitals come from Natural Earth populated places, with a few documented corrections in `scripts/build-world.mjs` (Astana, Dodoma, Sri Jayawardenepura Kotte, Yamoussoukro). Capitals whose status is disputed internationally are left blank. Raw files go in `data-raw/world/`.

### World Explorer content

Country languages, currencies and centre points come from [mledoze/countries](https://github.com/mledoze/countries) (ODbL); big cities from Natural Earth populated places. Landmarks, foods, clothing, festivals, greetings and country profiles are written by hand in `src/data/explorer.json`. `npm run build:explorer` looks up each item's photo and coordinates on Wikipedia and the photo's author and licence on Wikimedia Commons; the app shows that credit under every photo. `npm run validate` checks every item points at a real country and every landmark has coordinates and a credited photo.

### Verified vs. snapshot

Each state carries a `dataStatus`, shown as a badge in the app:

- **verified** — district list checked against the state's current list, curated names, headquarters and facts. Currently: Tamil Nadu.
- **snapshot** — official LGD boundaries as of Dec 2023; names as written in LGD; no facts yet. Districts created or merged after that date are missing.
- **issues** — the build found a problem or a known later change. Currently Rajasthan: one shape overlapped another and was dropped, and 9 districts were abolished in Dec 2024.

Other states have likely changed too (the snapshot has 52 districts for Madhya Pradesh, which created new ones in 2023). Check each state against its official list before marking it verified.

### Adding a state's content

1. Create `src/data/districts/<state-id>.json` in the same shape as `tamil-nadu.json` (keys are LGD district codes, listed in `geo-index.json`).
2. Register it in `CURATED` in `src/lib/content.ts`.
3. Add the state id to `VERIFIED` in `scripts/build-maps.mjs` once the list is checked, then run `npm run build:maps && npm run validate`.

State-level content (capitals, languages, places, facts) lives in `src/data/states.json`.

## For children who can't read yet

Every tap is read aloud slowly (button, card or map region), names and facts are spoken in the child's language (see below), and long lists show a few items with a **More** button.

## Languages

The app speaks **72 languages**: English; all 22 scheduled languages of India: Assamese, Bengali, Bodo, Dogri, Gujarati, Hindi, Kannada, Kashmiri, Konkani, Maithili, Malayalam, Manipuri (Meitei, Bengali script), Marathi, Nepali, Odia, Punjabi (Gurmukhi), Sanskrit, Santali (Ol Chiki), Sindhi (Perso-Arabic), Tamil, Telugu and Urdu; and 49 world languages: Afrikaans, Amharic, Arabic, Armenian, Azerbaijani, Burmese, Chinese (Simplified), Chinese (Traditional), Czech, Danish, Dutch, Filipino, Finnish, French, Georgian, German, Greek, Hausa, Hebrew, Hungarian, Igbo, Indonesian, Italian, Japanese, Kazakh, Khmer, Korean, Lao, Malay, Mongolian, Norwegian (Bokmål), Pashto, Persian, Polish, Portuguese (Brazil), Romanian, Russian, Sinhala, Somali, Spanish, Swahili, Swedish, Thai, Turkish, Ukrainian, Uzbek (Latin), Vietnamese, Yoruba and Zulu.

> **Needs native review.** Only the Tamil, Hindi, Telugu, Kannada and Malayalam menus, place names and quiz prompts were checked (by eye). Every other string, and the facts, region names and widget text in all languages, is a **machine translation written by an AI model (Claude) in December 2026**. Each pack says so in its `review` field, `LANG_INFO[lang].reviewed` is `false` for those languages, the picker marks them "beta" and shows a note while one is in use. Please have a native speaker check a pack before promoting it; thinnest so far: Bodo, Kashmiri, Santali, Manipuri, Dogri, Konkani, Pashto, Lao, Khmer, Burmese, Amharic, Igbo and Zulu (many state names there are transliterations).

The language picker (the pill in the phone header, the Language button in the sidebar, or the language button in the Android and iOS app bars) has a search box (English or native name, code, other spellings such as "Bangla" or "Ol Chiki") and two groups, **Indian languages** and **World languages**. Choosing one switches:

- the app's menus, tabs, read-aloud switch, streak and points, quiz buttons, the language picker and the story and Place of the Day pages;
- every state and UT name and capital (native endonyms where there is one, e.g. পশ্চিমবঙ্গ, ଓଡ଼ିଶା), shown with the English name and read aloud;
- the India quiz questions (identify the state, capitals, find the capital, neighbours, districts) and their answer choices;
- the "Did you know?" facts about each state and UT (state pages and Place of the Day, with the English underneath), and the "State · Region" line;
- the state page labels (capital, districts, official languages — language names from CLDR —, neighbours, famous places), the home page hero, screen-reader labels (back, read aloud, map and globe labels, search boxes, show more/less), and the live quiz and weekly quiz, including the host's setup, lobby and controls;
- country names everywhere a country is named (globe and map labels, world and country pages, landmarks, flag game, world quiz questions and answers): CLDR names from `Intl.DisplayNames`, written at build time by `npm run build:names` to `src/data/i18n-names/<code>.json` and loaded with the pack. CLDR has only a handful for Sanskrit, Dogri, Manipuri and Santali, and Igbo, Filipino and Malay keep many English names, so those stay English;
- the Android home-screen widget (name, capital, region, the day's fact, its name and description in the widget picker).

Other page bodies (country facts, world capitals, landmarks, cultures, district facts, the parent corner, explorer nicknames in live quizzes) stay in English. Landmark and district names stay English. District names are translated for Tamil Nadu (Tamil) only. Story books are in English and Tamil.

**Where things live.** English is in `src/lib/i18n.ts`; every other language is a JSON pack in `src/data/i18n/<code>.json` (menus, hello line, quiz prompts, place names, facts, region terms, widget text). Packs load only when a child picks the language (`src/lib/i18n-load.ts`, one small script chunk each), so the base app carries English only; the service worker keeps a pack once fetched, and **Save for offline** also stores the current language's pack and font. Scripts and tests load every pack with `src/lib/i18n-all.ts`.

**Right to left.** Urdu, Kashmiri, Sindhi, Arabic, Persian, Pashto and Hebrew set `<html dir="rtl">` (an inline script in `layout.tsx` does it before the first paint, `AppShell` keeps it in step). Layout uses logical Tailwind classes (`ps-`, `me-`, `start-`, `border-s`, `text-start`), so the sidebar, cards and badges mirror; arrows flip; maps stay as they are.

**Fonts.** `globals.css` declares a "Map Script" family of Noto fonts (Bengali, Devanagari, Gujarati, Gurmukhi, Oriya, Tamil, Telugu, Kannada, Malayalam, Naskh Arabic, Ol Chiki, Hebrew, Thai, Lao, Khmer, Myanmar, Sinhala, Ethiopic, Georgian, Armenian) from `public/fonts/` (SIL OFL, `OFL.txt`; files from the @fontsource packages), each limited by `unicode-range` to its own script. A browser downloads a font only when text in that script is on screen, so English pages load none, and uses the device's own copy first. Japanese, Chinese, Korean, Greek and Cyrillic use the device's fonts (CJK fonts would be megabytes).

**Checks.** `npm run validate` checks that every menu string, state name, capital and quiz prompt exists in every language, in the right script (no letters from another script) with its `{placeholders}`. `npm test` (`scripts/i18n.test.ts`) checks every pack has every key, nothing is empty, nothing is left in English (non-Latin packs: no Latin letters at all; Latin packs: only proper nouns and the words listed in a pack's `sameAsEnglish`, e.g. German "Quiz"), numbers in facts survive, RTL languages get `dir="rtl"` (including the boot script), the picker search and groups, and that no app file imports all packs. To add a language: add it to `LANG_INFO` in `i18n.ts`, write `src/data/i18n/<code>.json` (`tsx scripts/i18n-format.ts` tidies packs), run `npm run build:names`, add its loader lines in `i18n-load.ts` and `i18n-all.ts`, add a font face if its script needs one, and run both. Live quiz text is in each pack's `live` block (English in `src/lib/live/liveKeys.ts`).

**Voices.** Speech uses the device's own voices (`src/lib/speech.ts`): `xx-IN` first, then any voice for that language, then a voice whose name mentions it. If the device has none, it says so once and keeps speaking English. On a Mac, Indian-language voices are under System Settings → Accessibility → Spoken Content (the test Mac had Tamil, Hindi, Telugu and Kannada but no Malayalam voice). Android and Windows can add voices in their text-to-speech settings.

**Word highlighting.** `readWithWords()` follows the voice's word-boundary events. Voices that don't send them (many Indian-language voices) get an estimate from word length instead, so the highlight still moves along.

### Story books

Stories are in `src/data/books.ts`: per page an English line, a Tamil line and a scene (sky, land and up to three things) that `src/components/BookArt.tsx` paints as an SVG picture. Each book lists where its facts were checked. `npm run validate` checks there are at least 12 books of 6–10 pages, that every page has English and Tamil-script text of at most 30 words, that numbers in the English (dates, heights) also appear in the Tamil, and that each book belongs to a real state.

## Home-screen widget and shortcuts

**Android widget.** The Android app has a **Place of the Day** home-screen widget: the same state or Union Territory as `/today`, with a map of India with the place coloured in, its name and capital in the child's app language (English name underneath), its region and the day's fact. 2×2 and 4×2, light and dark, offline, and it changes just after midnight. Tapping it opens `/today?day=YYYY-MM-DD`, which shows that day's place. The widget's code lives with the Android shell in the private repo `tgopinath/android-wrappers` (`map-explorer/`), where releases are built.

The widget doesn't run this app's code, so `scripts/widget-data.ts` exports what it needs from the same sources: the Place of the Day order and step from `src/lib/today.ts`, names, capitals, facts and labels in all 72 languages, the facts, and each place's map shape in the same frame as the app's small locator map. It also writes a table of this app's picks for every date from June 2025 to December 2028, which the Android unit tests compare against. After changing states, names, facts or the daily pick, regenerate both files into the Android shell and commit them there:

```bash
npm run build:widget -- --out ../android-wrappers/map-explorer/android/app
```

Without `--out` it writes to `build/widget-data/` (gitignored). `npm run validate` checks the export is reproducible, complete in every language, and that its order and step give the same place and fact as `/today` on every date in the table.

**Shortcuts.** `src/app/manifest.ts` adds two app shortcuts, **Place of the Day** and **Story Books**: long-press the installed web app's icon on Android (or right-click it on Windows/macOS Chrome and Edge).

## Offline play

A hand-written service worker (`public/sw.js`, registered in `AppShell` via `src/lib/offline.ts`) keeps every page the child opens, the Next.js script files, the map data and any Wikimedia photo already seen. Pages are network first, so online users always get the latest version. In **Parent Corner → Play offline**, **Save for offline** stores every page in one go (all states, district maps, puzzles, games, continents, landmarks, countries and story books, about 500 files). Street View and satellite maps still need internet. `src/app/manifest.ts` makes the web app installable.

## Progress and privacy

Progress is stored in the browser (`localStorage`). No names, emails, photos or locations are collected. Optional cloud backup: create a Supabase project, run `supabase/schema.sql` and `supabase/seed.sql` (`npm run seed:sql` regenerates it), and set the variables from `.env.example`. Progress is then upserted under a random device id. Tighten the RLS policies (e.g. anonymous auth) before using it beyond a pilot.

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS 4, d3-geo + d3-zoom (SVG maps), topojson, canvas-confetti, optional Supabase.
