// App languages: English plus five Indian languages. Used for the app's menus and buttons, state and
// capital names, and the India quiz questions. Page bodies (facts, descriptions) stay in English.
// Pure data + helpers (no React), so scripts/validate.ts can check every string.

import statesJson from "@/data/states.json";

export type Lang = "en" | "ta" | "hi" | "te" | "kn" | "ml";
export const LANGS: Lang[] = ["en", "ta", "hi", "te", "kn", "ml"];

export const LANG_INFO: Record<Lang, { native: string; english: string; short: string; voice: string }> = {
  en: { native: "English", english: "English", short: "EN", voice: "en-IN" },
  ta: { native: "தமிழ்", english: "Tamil", short: "த", voice: "ta-IN" },
  hi: { native: "हिन्दी", english: "Hindi", short: "हि", voice: "hi-IN" },
  te: { native: "తెలుగు", english: "Telugu", short: "తె", voice: "te-IN" },
  kn: { native: "ಕನ್ನಡ", english: "Kannada", short: "ಕ", voice: "kn-IN" },
  ml: { native: "മലയാളം", english: "Malayalam", short: "മ", voice: "ml-IN" },
};

/** Unicode block of each language's script, used by validate to catch a string in the wrong script. */
export const SCRIPT: Record<Exclude<Lang, "en">, RegExp> = {
  ta: /[஀-௿]/,
  hi: /[ऀ-ॿ]/,
  te: /[ఀ-౿]/,
  kn: /[ಀ-೿]/,
  ml: /[ഀ-ൿ]/,
};

export const isLang = (x: unknown): x is Lang => typeof x === "string" && (LANGS as string[]).includes(x);

// ---------- Menus and buttons ----------

const UI_EN = {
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
};
export type UIKey = keyof typeof UI_EN;

// Every language must have every key (TypeScript enforces it).
export const UI: Record<Lang, Record<UIKey, string>> = {
  en: UI_EN,
  ta: {
    home: "முகப்பு",
    exploreWorld: "உலகைச் சுற்றிப் பார்",
    exploreIndia: "இந்தியாவைச் சுற்றிப் பார்",
    landmarks: "புகழ்பெற்ற இடங்கள் 360",
    cultures: "பண்பாடும் உணவும்",
    games: "புவியியல் சவால்கள்",
    achievements: "என் சாதனைகள்",
    books: "கதைப் புத்தகங்கள்",
    placeOfDay: "இன்றைய இடம்",
    learnStates: "மாநிலங்களைக் கற்போம்",
    learnDistricts: "மாவட்டங்களைக் கற்போம்",
    puzzles: "வரைபடப் புதிர்கள்",
    quiz: "வினாடி வினா",
    parent: "பெற்றோர் பகுதி",
    shortWorld: "உலகம்",
    shortIndia: "இந்தியா",
    shortLandmarks: "இடங்கள்",
    shortCultures: "பண்பாடு",
    shortGames: "விளையாட்டு",
    shortMe: "நான்",
    shortBooks: "கதைகள்",
    more: "மேலும்",
    close: "மூடு",
    readOn: "சத்தமாகப் படி: ஆன்",
    readOff: "சத்தமாகப் படி: ஆஃப்",
    language: "மொழி",
    streak: "தொடர்ந்து {n} நாள்",
    points: "{n} புள்ளிகள்",
    tabIndiaMap: "இந்திய வரைபடம்",
    tabRivers: "ஆறுகளும் மேலும்",
    tabStates: "மாநிலங்கள்",
    tabDistricts: "மாவட்டங்கள்",
    tabPuzzles: "புதிர்கள்",
    tabQuiz: "வினாடி வினா",
    questionOf: "கேள்வி {i} / {n}",
    correct: "சரி!",
    answerIs: "சரியான விடை",
    nextQuestion: "அடுத்த கேள்வி",
    seeResults: "என் முடிவுகளைப் பார்",
    tapMap: "வரைபடத்தில் தட்டுங்கள். சிறிய இடங்களைப் பெரிதாக்க + அழுத்துங்கள்.",
    playAgain: "மீண்டும் விளையாடு",
    booksIntro: "இந்திய மாநிலங்களைப் பற்றிய சிறிய படக் கதைகள். படிக்க ஒரு புத்தகத்தைத் தட்டுங்கள்.",
    readToMe: "எனக்குப் படித்துக் காட்டு",
    pause: "நிறுத்து",
    nextPage: "அடுத்த பக்கம்",
    prevPage: "முந்தைய பக்கம்",
    pageOf: "பக்கம் {i} / {n}",
    theEnd: "முற்றும்",
    readAgain: "மீண்டும் படி",
    allBooks: "எல்லாப் புத்தகங்களும்",
    storyLang: "கதையின் மொழி",
    storiesEnTa: "கதைகள் ஆங்கிலத்திலும் தமிழிலும் உள்ளன.",
    pagesCount: "{n} பக்கங்கள்",
    todayIntro: "ஒவ்வொரு நாளும் இந்தியாவின் ஒரு புதிய இடம்.",
    capital: "தலைநகரம்",
    learnMore: "மேலும் அறிக",
    readStory: "அதன் கதையைப் படி",
  },
  hi: {
    home: "होम",
    exploreWorld: "दुनिया घूमें",
    exploreIndia: "भारत घूमें",
    landmarks: "प्रसिद्ध स्थल 360",
    cultures: "संस्कृति और खाना",
    games: "भूगोल चुनौतियाँ",
    achievements: "मेरी उपलब्धियाँ",
    books: "कहानी की किताबें",
    placeOfDay: "आज की जगह",
    learnStates: "राज्य सीखें",
    learnDistricts: "ज़िले सीखें",
    puzzles: "नक्शा पहेलियाँ",
    quiz: "प्रश्नोत्तरी",
    parent: "अभिभावक कोना",
    shortWorld: "दुनिया",
    shortIndia: "भारत",
    shortLandmarks: "स्थल",
    shortCultures: "संस्कृति",
    shortGames: "खेल",
    shortMe: "मैं",
    shortBooks: "कहानियाँ",
    more: "और",
    close: "बंद करें",
    readOn: "पढ़कर सुनाओ: चालू",
    readOff: "पढ़कर सुनाओ: बंद",
    language: "भाषा",
    streak: "लगातार {n} दिन",
    points: "{n} अंक",
    tabIndiaMap: "भारत का नक्शा",
    tabRivers: "नदियाँ और भी",
    tabStates: "राज्य",
    tabDistricts: "ज़िले",
    tabPuzzles: "पहेलियाँ",
    tabQuiz: "प्रश्नोत्तरी",
    questionOf: "प्रश्न {i} / {n}",
    correct: "सही!",
    answerIs: "सही उत्तर है",
    nextQuestion: "अगला प्रश्न",
    seeResults: "मेरे नतीजे देखें",
    tapMap: "नक्शे पर छुएँ। छोटी जगहों को बड़ा करने के लिए + दबाएँ।",
    playAgain: "फिर से खेलें",
    booksIntro: "भारत के राज्यों की छोटी चित्र-कहानियाँ। पढ़ने के लिए कोई किताब छुएँ।",
    readToMe: "मुझे पढ़कर सुनाओ",
    pause: "रोकें",
    nextPage: "अगला पन्ना",
    prevPage: "पिछला पन्ना",
    pageOf: "पन्ना {i} / {n}",
    theEnd: "समाप्त",
    readAgain: "फिर से पढ़ें",
    allBooks: "सभी किताबें",
    storyLang: "कहानी की भाषा",
    storiesEnTa: "कहानियाँ अंग्रेज़ी और तमिल में हैं।",
    pagesCount: "{n} पन्ने",
    todayIntro: "हर दिन भारत की एक नई जगह।",
    capital: "राजधानी",
    learnMore: "और जानें",
    readStory: "इसकी कहानी पढ़ें",
  },
  te: {
    home: "హోమ్",
    exploreWorld: "ప్రపంచాన్ని చూడండి",
    exploreIndia: "భారతదేశాన్ని చూడండి",
    landmarks: "ప్రసిద్ధ ప్రదేశాలు 360",
    cultures: "సంస్కృతి & ఆహారం",
    games: "భూగోళ సవాళ్లు",
    achievements: "నా విజయాలు",
    books: "కథల పుస్తకాలు",
    placeOfDay: "ఈ రోజు ప్రదేశం",
    learnStates: "రాష్ట్రాలు నేర్చుకోండి",
    learnDistricts: "జిల్లాలు నేర్చుకోండి",
    puzzles: "మ్యాప్ పజిల్స్",
    quiz: "క్విజ్",
    parent: "తల్లిదండ్రుల విభాగం",
    shortWorld: "ప్రపంచం",
    shortIndia: "భారత్",
    shortLandmarks: "ప్రదేశాలు",
    shortCultures: "సంస్కృతి",
    shortGames: "ఆటలు",
    shortMe: "నేను",
    shortBooks: "కథలు",
    more: "మరిన్ని",
    close: "మూసివేయండి",
    readOn: "గట్టిగా చదువు: ఆన్",
    readOff: "గట్టిగా చదువు: ఆఫ్",
    language: "భాష",
    streak: "వరుసగా {n} రోజులు",
    points: "{n} పాయింట్లు",
    tabIndiaMap: "భారత పటం",
    tabRivers: "నదులు & మరిన్ని",
    tabStates: "రాష్ట్రాలు",
    tabDistricts: "జిల్లాలు",
    tabPuzzles: "పజిల్స్",
    tabQuiz: "క్విజ్",
    questionOf: "ప్రశ్న {i} / {n}",
    correct: "సరైనది!",
    answerIs: "సరైన జవాబు",
    nextQuestion: "తదుపరి ప్రశ్న",
    seeResults: "నా ఫలితాలు చూడండి",
    tapMap: "మ్యాప్‌పై నొక్కండి. చిన్న ప్రదేశాలను పెద్దగా చూడటానికి + నొక్కండి.",
    playAgain: "మళ్ళీ ఆడండి",
    booksIntro: "భారత రాష్ట్రాల గురించి చిన్న బొమ్మల కథలు. చదవడానికి ఒక పుస్తకాన్ని నొక్కండి.",
    readToMe: "నాకు చదివి వినిపించు",
    pause: "ఆపు",
    nextPage: "తదుపరి పేజీ",
    prevPage: "మునుపటి పేజీ",
    pageOf: "పేజీ {i} / {n}",
    theEnd: "సమాప్తం",
    readAgain: "మళ్ళీ చదవండి",
    allBooks: "అన్ని పుస్తకాలు",
    storyLang: "కథ భాష",
    storiesEnTa: "కథలు ఇంగ్లీష్ మరియు తమిళంలో ఉన్నాయి.",
    pagesCount: "{n} పేజీలు",
    todayIntro: "ప్రతి రోజు భారతదేశంలో ఒక కొత్త ప్రదేశం.",
    capital: "రాజధాని",
    learnMore: "మరింత తెలుసుకోండి",
    readStory: "దాని కథ చదవండి",
  },
  kn: {
    home: "ಮುಖಪುಟ",
    exploreWorld: "ಜಗತ್ತನ್ನು ಅನ್ವೇಷಿಸಿ",
    exploreIndia: "ಭಾರತವನ್ನು ಅನ್ವೇಷಿಸಿ",
    landmarks: "ಪ್ರಸಿದ್ಧ ಸ್ಥಳಗಳು 360",
    cultures: "ಸಂಸ್ಕೃತಿ ಮತ್ತು ಆಹಾರ",
    games: "ಭೂಗೋಳ ಸವಾಲುಗಳು",
    achievements: "ನನ್ನ ಸಾಧನೆಗಳು",
    books: "ಕಥೆ ಪುಸ್ತಕಗಳು",
    placeOfDay: "ಇಂದಿನ ಸ್ಥಳ",
    learnStates: "ರಾಜ್ಯಗಳನ್ನು ಕಲಿಯಿರಿ",
    learnDistricts: "ಜಿಲ್ಲೆಗಳನ್ನು ಕಲಿಯಿರಿ",
    puzzles: "ನಕ್ಷೆ ಒಗಟುಗಳು",
    quiz: "ರಸಪ್ರಶ್ನೆ",
    parent: "ಪೋಷಕರ ವಿಭಾಗ",
    shortWorld: "ಜಗತ್ತು",
    shortIndia: "ಭಾರತ",
    shortLandmarks: "ಸ್ಥಳಗಳು",
    shortCultures: "ಸಂಸ್ಕೃತಿ",
    shortGames: "ಆಟಗಳು",
    shortMe: "ನಾನು",
    shortBooks: "ಕಥೆಗಳು",
    more: "ಇನ್ನಷ್ಟು",
    close: "ಮುಚ್ಚಿ",
    readOn: "ಓದಿ ಹೇಳು: ಆನ್",
    readOff: "ಓದಿ ಹೇಳು: ಆಫ್",
    language: "ಭಾಷೆ",
    streak: "ಸತತ {n} ದಿನ",
    points: "{n} ಅಂಕಗಳು",
    tabIndiaMap: "ಭಾರತದ ನಕ್ಷೆ",
    tabRivers: "ನದಿಗಳು ಮತ್ತು ಇನ್ನಷ್ಟು",
    tabStates: "ರಾಜ್ಯಗಳು",
    tabDistricts: "ಜಿಲ್ಲೆಗಳು",
    tabPuzzles: "ಒಗಟುಗಳು",
    tabQuiz: "ರಸಪ್ರಶ್ನೆ",
    questionOf: "ಪ್ರಶ್ನೆ {i} / {n}",
    correct: "ಸರಿ!",
    answerIs: "ಸರಿಯಾದ ಉತ್ತರ",
    nextQuestion: "ಮುಂದಿನ ಪ್ರಶ್ನೆ",
    seeResults: "ನನ್ನ ಫಲಿತಾಂಶ ನೋಡಿ",
    tapMap: "ನಕ್ಷೆಯನ್ನು ಒತ್ತಿ. ಚಿಕ್ಕ ಸ್ಥಳಗಳನ್ನು ದೊಡ್ಡದಾಗಿ ನೋಡಲು + ಒತ್ತಿ.",
    playAgain: "ಮತ್ತೆ ಆಡಿ",
    booksIntro: "ಭಾರತದ ರಾಜ್ಯಗಳ ಬಗ್ಗೆ ಪುಟ್ಟ ಚಿತ್ರಕಥೆಗಳು. ಓದಲು ಒಂದು ಪುಸ್ತಕವನ್ನು ಒತ್ತಿ.",
    readToMe: "ನನಗೆ ಓದಿ ಹೇಳು",
    pause: "ನಿಲ್ಲಿಸು",
    nextPage: "ಮುಂದಿನ ಪುಟ",
    prevPage: "ಹಿಂದಿನ ಪುಟ",
    pageOf: "ಪುಟ {i} / {n}",
    theEnd: "ಮುಗಿಯಿತು",
    readAgain: "ಮತ್ತೆ ಓದಿ",
    allBooks: "ಎಲ್ಲಾ ಪುಸ್ತಕಗಳು",
    storyLang: "ಕಥೆಯ ಭಾಷೆ",
    storiesEnTa: "ಕಥೆಗಳು ಇಂಗ್ಲಿಷ್ ಮತ್ತು ತಮಿಳಿನಲ್ಲಿವೆ.",
    pagesCount: "{n} ಪುಟಗಳು",
    todayIntro: "ಪ್ರತಿದಿನ ಭಾರತದ ಒಂದು ಹೊಸ ಸ್ಥಳ.",
    capital: "ರಾಜಧಾನಿ",
    learnMore: "ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ",
    readStory: "ಅದರ ಕಥೆ ಓದಿ",
  },
  ml: {
    home: "ഹോം",
    exploreWorld: "ലോകം കാണാം",
    exploreIndia: "ഇന്ത്യ കാണാം",
    landmarks: "പ്രശസ്ത സ്ഥലങ്ങൾ 360",
    cultures: "സംസ്കാരവും ഭക്ഷണവും",
    games: "ഭൂമിശാസ്ത്ര വെല്ലുവിളികൾ",
    achievements: "എന്റെ നേട്ടങ്ങൾ",
    books: "കഥാപുസ്തകങ്ങൾ",
    placeOfDay: "ഇന്നത്തെ സ്ഥലം",
    learnStates: "സംസ്ഥാനങ്ങൾ പഠിക്കാം",
    learnDistricts: "ജില്ലകൾ പഠിക്കാം",
    puzzles: "ഭൂപട പസിലുകൾ",
    quiz: "ക്വിസ്",
    parent: "രക്ഷിതാക്കളുടെ ഭാഗം",
    shortWorld: "ലോകം",
    shortIndia: "ഇന്ത്യ",
    shortLandmarks: "സ്ഥലങ്ങൾ",
    shortCultures: "സംസ്കാരം",
    shortGames: "കളികൾ",
    shortMe: "ഞാൻ",
    shortBooks: "കഥകൾ",
    more: "കൂടുതൽ",
    close: "അടയ്ക്കുക",
    readOn: "ഉറക്കെ വായിക്കുക: ഓൺ",
    readOff: "ഉറക്കെ വായിക്കുക: ഓഫ്",
    language: "ഭാഷ",
    streak: "തുടർച്ചയായി {n} ദിവസം",
    points: "{n} പോയിന്റ്",
    tabIndiaMap: "ഇന്ത്യയുടെ ഭൂപടം",
    tabRivers: "നദികളും മറ്റും",
    tabStates: "സംസ്ഥാനങ്ങൾ",
    tabDistricts: "ജില്ലകൾ",
    tabPuzzles: "പസിലുകൾ",
    tabQuiz: "ക്വിസ്",
    questionOf: "ചോദ്യം {i} / {n}",
    correct: "ശരി!",
    answerIs: "ശരിയുത്തരം",
    nextQuestion: "അടുത്ത ചോദ്യം",
    seeResults: "എന്റെ ഫലം കാണാം",
    tapMap: "ഭൂപടത്തിൽ തൊടൂ. ചെറിയ സ്ഥലങ്ങൾ വലുതാക്കാൻ + അമർത്തൂ.",
    playAgain: "വീണ്ടും കളിക്കാം",
    booksIntro: "ഇന്ത്യൻ സംസ്ഥാനങ്ങളെക്കുറിച്ചുള്ള ചെറിയ ചിത്രകഥകൾ. വായിക്കാൻ ഒരു പുസ്തകം തൊടൂ.",
    readToMe: "എനിക്ക് വായിച്ചു തരൂ",
    pause: "നിർത്തൂ",
    nextPage: "അടുത്ത പേജ്",
    prevPage: "മുമ്പത്തെ പേജ്",
    pageOf: "പേജ് {i} / {n}",
    theEnd: "ശുഭം",
    readAgain: "വീണ്ടും വായിക്കാം",
    allBooks: "എല്ലാ പുസ്തകങ്ങളും",
    storyLang: "കഥയുടെ ഭാഷ",
    storiesEnTa: "കഥകൾ ഇംഗ്ലീഷിലും തമിഴിലും ഉണ്ട്.",
    pagesCount: "{n} പേജുകൾ",
    todayIntro: "ഓരോ ദിവസവും ഇന്ത്യയിലെ ഒരു പുതിയ സ്ഥലം.",
    capital: "തലസ്ഥാനം",
    learnMore: "കൂടുതൽ അറിയാം",
    readStory: "അതിന്റെ കഥ വായിക്കാം",
  },
};

/** A menu/button string, with {n}-style placeholders filled in. */
export function t(lang: Lang, key: UIKey, vars: Record<string, string | number> = {}) {
  const s = UI[lang]?.[key] ?? UI.en[key];
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

/** Spoken when the child switches language (only if the device has a voice for it). */
export const HELLO: Record<Lang, string> = {
  en: "Okay! I will speak in English.",
  ta: "வணக்கம்! இனி பெயர்களைத் தமிழில் சொல்கிறேன்.",
  hi: "नमस्ते! अब नाम हिन्दी में सुनिए।",
  te: "నమస్కారం! ఇకపై పేర్లను తెలుగులో వినండి.",
  kn: "ನಮಸ್ಕಾರ! ಇನ್ನು ಮುಂದೆ ಹೆಸರುಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ.",
  ml: "നമസ്കാരം! ഇനി പേരുകൾ മലയാളത്തിൽ കേൾക്കാം.",
};

// ---------- State and capital names ----------
// Tamil comes from src/data/states.json (the `ta` field). Capitals with two seats are "summer, winter"
// in the same order as the English capital.

type Names = { name: string; capital: string };
const PLACES: Record<"hi" | "te" | "kn" | "ml", Record<string, Names>> = {
  hi: {
    "andhra-pradesh": { name: "आंध्र प्रदेश", capital: "अमरावती" },
    "arunachal-pradesh": { name: "अरुणाचल प्रदेश", capital: "ईटानगर" },
    assam: { name: "असम", capital: "दिसपुर" },
    bihar: { name: "बिहार", capital: "पटना" },
    chhattisgarh: { name: "छत्तीसगढ़", capital: "रायपुर" },
    goa: { name: "गोवा", capital: "पणजी" },
    gujarat: { name: "गुजरात", capital: "गांधीनगर" },
    haryana: { name: "हरियाणा", capital: "चंडीगढ़" },
    "himachal-pradesh": { name: "हिमाचल प्रदेश", capital: "शिमला, धर्मशाला" },
    jharkhand: { name: "झारखंड", capital: "रांची" },
    karnataka: { name: "कर्नाटक", capital: "बेंगलुरु" },
    kerala: { name: "केरल", capital: "तिरुवनंतपुरम" },
    "madhya-pradesh": { name: "मध्य प्रदेश", capital: "भोपाल" },
    maharashtra: { name: "महाराष्ट्र", capital: "मुंबई, नागपुर" },
    manipur: { name: "मणिपुर", capital: "इंफाल" },
    meghalaya: { name: "मेघालय", capital: "शिलांग" },
    mizoram: { name: "मिज़ोरम", capital: "आइज़ोल" },
    nagaland: { name: "नागालैंड", capital: "कोहिमा" },
    odisha: { name: "ओडिशा", capital: "भुवनेश्वर" },
    punjab: { name: "पंजाब", capital: "चंडीगढ़" },
    rajasthan: { name: "राजस्थान", capital: "जयपुर" },
    sikkim: { name: "सिक्किम", capital: "गंगटोक" },
    "tamil-nadu": { name: "तमिलनाडु", capital: "चेन्नई" },
    telangana: { name: "तेलंगाना", capital: "हैदराबाद" },
    tripura: { name: "त्रिपुरा", capital: "अगरतला" },
    "uttar-pradesh": { name: "उत्तर प्रदेश", capital: "लखनऊ" },
    uttarakhand: { name: "उत्तराखंड", capital: "देहरादून, गैरसैंण" },
    "west-bengal": { name: "पश्चिम बंगाल", capital: "कोलकाता" },
    "andaman-and-nicobar-islands": { name: "अंडमान और निकोबार द्वीपसमूह", capital: "श्री विजय पुरम" },
    chandigarh: { name: "चंडीगढ़", capital: "चंडीगढ़" },
    "dadra-and-nagar-haveli-and-daman-and-diu": { name: "दादरा और नगर हवेली और दमन और दीव", capital: "दमन" },
    delhi: { name: "दिल्ली", capital: "नई दिल्ली" },
    "jammu-and-kashmir": { name: "जम्मू और कश्मीर", capital: "श्रीनगर, जम्मू" },
    ladakh: { name: "लद्दाख", capital: "लेह" },
    lakshadweep: { name: "लक्षद्वीप", capital: "कवरत्ती" },
    puducherry: { name: "पुदुच्चेरी", capital: "पुदुच्चेरी" },
  },
  te: {
    "andhra-pradesh": { name: "ఆంధ్రప్రదేశ్", capital: "అమరావతి" },
    "arunachal-pradesh": { name: "అరుణాచల్ ప్రదేశ్", capital: "ఇటానగర్" },
    assam: { name: "అస్సాం", capital: "దిస్పూర్" },
    bihar: { name: "బీహార్", capital: "పాట్నా" },
    chhattisgarh: { name: "ఛత్తీస్‌గఢ్", capital: "రాయ్‌పూర్" },
    goa: { name: "గోవా", capital: "పణజి" },
    gujarat: { name: "గుజరాత్", capital: "గాంధీనగర్" },
    haryana: { name: "హర్యానా", capital: "చండీగఢ్" },
    "himachal-pradesh": { name: "హిమాచల్ ప్రదేశ్", capital: "సిమ్లా, ధర్మశాల" },
    jharkhand: { name: "జార్ఖండ్", capital: "రాంచీ" },
    karnataka: { name: "కర్ణాటక", capital: "బెంగళూరు" },
    kerala: { name: "కేరళ", capital: "తిరువనంతపురం" },
    "madhya-pradesh": { name: "మధ్యప్రదేశ్", capital: "భోపాల్" },
    maharashtra: { name: "మహారాష్ట్ర", capital: "ముంబై, నాగ్‌పూర్" },
    manipur: { name: "మణిపూర్", capital: "ఇంఫాల్" },
    meghalaya: { name: "మేఘాలయ", capital: "షిల్లాంగ్" },
    mizoram: { name: "మిజోరం", capital: "ఐజాల్" },
    nagaland: { name: "నాగాలాండ్", capital: "కోహిమా" },
    odisha: { name: "ఒడిశా", capital: "భువనేశ్వర్" },
    punjab: { name: "పంజాబ్", capital: "చండీగఢ్" },
    rajasthan: { name: "రాజస్థాన్", capital: "జైపూర్" },
    sikkim: { name: "సిక్కిం", capital: "గ్యాంగ్‌టక్" },
    "tamil-nadu": { name: "తమిళనాడు", capital: "చెన్నై" },
    telangana: { name: "తెలంగాణ", capital: "హైదరాబాద్" },
    tripura: { name: "త్రిపుర", capital: "అగర్తలా" },
    "uttar-pradesh": { name: "ఉత్తరప్రదేశ్", capital: "లక్నో" },
    uttarakhand: { name: "ఉత్తరాఖండ్", capital: "డెహ్రాడూన్, గైర్‌సైన్" },
    "west-bengal": { name: "పశ్చిమ బెంగాల్", capital: "కోల్‌కతా" },
    "andaman-and-nicobar-islands": { name: "అండమాన్ నికోబార్ దీవులు", capital: "శ్రీ విజయపురం" },
    chandigarh: { name: "చండీగఢ్", capital: "చండీగఢ్" },
    "dadra-and-nagar-haveli-and-daman-and-diu": { name: "దాద్రా నగర్ హవేలీ మరియు డామన్ డయ్యూ", capital: "డామన్" },
    delhi: { name: "ఢిల్లీ", capital: "న్యూఢిల్లీ" },
    "jammu-and-kashmir": { name: "జమ్మూ కాశ్మీర్", capital: "శ్రీనగర్, జమ్మూ" },
    ladakh: { name: "లడఖ్", capital: "లేహ్" },
    lakshadweep: { name: "లక్షద్వీప్", capital: "కవరత్తి" },
    puducherry: { name: "పుదుచ్చేరి", capital: "పుదుచ్చేరి" },
  },
  kn: {
    "andhra-pradesh": { name: "ಆಂಧ್ರಪ್ರದೇಶ", capital: "ಅಮರಾವತಿ" },
    "arunachal-pradesh": { name: "ಅರುಣಾಚಲ ಪ್ರದೇಶ", capital: "ಇಟಾನಗರ" },
    assam: { name: "ಅಸ್ಸಾಂ", capital: "ದಿಸ್ಪುರ್" },
    bihar: { name: "ಬಿಹಾರ", capital: "ಪಾಟ್ನಾ" },
    chhattisgarh: { name: "ಛತ್ತೀಸ್‌ಗಢ", capital: "ರಾಯ್‌ಪುರ" },
    goa: { name: "ಗೋವಾ", capital: "ಪಣಜಿ" },
    gujarat: { name: "ಗುಜರಾತ್", capital: "ಗಾಂಧಿನಗರ" },
    haryana: { name: "ಹರಿಯಾಣ", capital: "ಚಂಡೀಗಢ" },
    "himachal-pradesh": { name: "ಹಿಮಾಚಲ ಪ್ರದೇಶ", capital: "ಶಿಮ್ಲಾ, ಧರ್ಮಶಾಲಾ" },
    jharkhand: { name: "ಜಾರ್ಖಂಡ್", capital: "ರಾಂಚಿ" },
    karnataka: { name: "ಕರ್ನಾಟಕ", capital: "ಬೆಂಗಳೂರು" },
    kerala: { name: "ಕೇರಳ", capital: "ತಿರುವನಂತಪುರ" },
    "madhya-pradesh": { name: "ಮಧ್ಯಪ್ರದೇಶ", capital: "ಭೋಪಾಲ್" },
    maharashtra: { name: "ಮಹಾರಾಷ್ಟ್ರ", capital: "ಮುಂಬೈ, ನಾಗಪುರ" },
    manipur: { name: "ಮಣಿಪುರ", capital: "ಇಂಫಾಲ್" },
    meghalaya: { name: "ಮೇಘಾಲಯ", capital: "ಶಿಲ್ಲಾಂಗ್" },
    mizoram: { name: "ಮಿಜೋರಾಂ", capital: "ಐಜಾಲ್" },
    nagaland: { name: "ನಾಗಾಲ್ಯಾಂಡ್", capital: "ಕೊಹಿಮಾ" },
    odisha: { name: "ಒಡಿಶಾ", capital: "ಭುವನೇಶ್ವರ" },
    punjab: { name: "ಪಂಜಾಬ್", capital: "ಚಂಡೀಗಢ" },
    rajasthan: { name: "ರಾಜಸ್ಥಾನ", capital: "ಜೈಪುರ" },
    sikkim: { name: "ಸಿಕ್ಕಿಂ", capital: "ಗ್ಯಾಂಗ್ಟಕ್" },
    "tamil-nadu": { name: "ತಮಿಳುನಾಡು", capital: "ಚೆನ್ನೈ" },
    telangana: { name: "ತೆಲಂಗಾಣ", capital: "ಹೈದರಾಬಾದ್" },
    tripura: { name: "ತ್ರಿಪುರಾ", capital: "ಅಗರ್ತಲಾ" },
    "uttar-pradesh": { name: "ಉತ್ತರಪ್ರದೇಶ", capital: "ಲಖನೌ" },
    uttarakhand: { name: "ಉತ್ತರಾಖಂಡ", capital: "ಡೆಹ್ರಾಡೂನ್, ಗೈರ್‌ಸೈಣ್" },
    "west-bengal": { name: "ಪಶ್ಚಿಮ ಬಂಗಾಳ", capital: "ಕೋಲ್ಕತ್ತಾ" },
    "andaman-and-nicobar-islands": { name: "ಅಂಡಮಾನ್ ಮತ್ತು ನಿಕೋಬಾರ್ ದ್ವೀಪಗಳು", capital: "ಶ್ರೀ ವಿಜಯಪುರಂ" },
    chandigarh: { name: "ಚಂಡೀಗಢ", capital: "ಚಂಡೀಗಢ" },
    "dadra-and-nagar-haveli-and-daman-and-diu": { name: "ದಾದ್ರಾ ಮತ್ತು ನಗರ್ ಹವೇಲಿ ಮತ್ತು ದಮನ್ ಮತ್ತು ದಿಯು", capital: "ದಮನ್" },
    delhi: { name: "ದೆಹಲಿ", capital: "ನವದೆಹಲಿ" },
    "jammu-and-kashmir": { name: "ಜಮ್ಮು ಮತ್ತು ಕಾಶ್ಮೀರ", capital: "ಶ್ರೀನಗರ, ಜಮ್ಮು" },
    ladakh: { name: "ಲಡಾಖ್", capital: "ಲೇಹ್" },
    lakshadweep: { name: "ಲಕ್ಷದ್ವೀಪ", capital: "ಕವರತ್ತಿ" },
    puducherry: { name: "ಪುದುಚೇರಿ", capital: "ಪುದುಚೇರಿ" },
  },
  ml: {
    "andhra-pradesh": { name: "ആന്ധ്രാപ്രദേശ്", capital: "അമരാവതി" },
    "arunachal-pradesh": { name: "അരുണാചൽ പ്രദേശ്", capital: "ഇറ്റാനഗർ" },
    assam: { name: "അസം", capital: "ദിസ്പൂർ" },
    bihar: { name: "ബിഹാർ", capital: "പട്ന" },
    chhattisgarh: { name: "ഛത്തീസ്ഗഢ്", capital: "റായ്പൂർ" },
    goa: { name: "ഗോവ", capital: "പനാജി" },
    gujarat: { name: "ഗുജറാത്ത്", capital: "ഗാന്ധിനഗർ" },
    haryana: { name: "ഹരിയാന", capital: "ചണ്ഡീഗഢ്" },
    "himachal-pradesh": { name: "ഹിമാചൽ പ്രദേശ്", capital: "ഷിംല, ധർമ്മശാല" },
    jharkhand: { name: "ഝാർഖണ്ഡ്", capital: "റാഞ്ചി" },
    karnataka: { name: "കർണാടക", capital: "ബെംഗളൂരു" },
    kerala: { name: "കേരളം", capital: "തിരുവനന്തപുരം" },
    "madhya-pradesh": { name: "മധ്യപ്രദേശ്", capital: "ഭോപ്പാൽ" },
    maharashtra: { name: "മഹാരാഷ്ട്ര", capital: "മുംബൈ, നാഗ്പൂർ" },
    manipur: { name: "മണിപ്പൂർ", capital: "ഇംഫാൽ" },
    meghalaya: { name: "മേഘാലയ", capital: "ഷില്ലോങ്" },
    mizoram: { name: "മിസോറം", capital: "ഐസോൾ" },
    nagaland: { name: "നാഗാലാൻഡ്", capital: "കൊഹിമ" },
    odisha: { name: "ഒഡീഷ", capital: "ഭുവനേശ്വർ" },
    punjab: { name: "പഞ്ചാബ്", capital: "ചണ്ഡീഗഢ്" },
    rajasthan: { name: "രാജസ്ഥാൻ", capital: "ജയ്പൂർ" },
    sikkim: { name: "സിക്കിം", capital: "ഗാങ്ടോക്ക്" },
    "tamil-nadu": { name: "തമിഴ്നാട്", capital: "ചെന്നൈ" },
    telangana: { name: "തെലങ്കാന", capital: "ഹൈദരാബാദ്" },
    tripura: { name: "ത്രിപുര", capital: "അഗർത്തല" },
    "uttar-pradesh": { name: "ഉത്തർപ്രദേശ്", capital: "ലഖ്നൗ" },
    uttarakhand: { name: "ഉത്തരാഖണ്ഡ്", capital: "ഡെറാഡൂൺ, ഗൈർസൈൻ" },
    "west-bengal": { name: "പശ്ചിമ ബംഗാൾ", capital: "കൊൽക്കത്ത" },
    "andaman-and-nicobar-islands": { name: "ആൻഡമാൻ നിക്കോബാർ ദ്വീപുകൾ", capital: "ശ്രീ വിജയപുരം" },
    chandigarh: { name: "ചണ്ഡീഗഢ്", capital: "ചണ്ഡീഗഢ്" },
    "dadra-and-nagar-haveli-and-daman-and-diu": { name: "ദാദ്ര നഗർ ഹവേലി, ദാമൻ ദിയു", capital: "ദാമൻ" },
    delhi: { name: "ഡൽഹി", capital: "ന്യൂഡൽഹി" },
    "jammu-and-kashmir": { name: "ജമ്മു കശ്മീർ", capital: "ശ്രീനഗർ, ജമ്മു" },
    ladakh: { name: "ലഡാക്ക്", capital: "ലേ" },
    lakshadweep: { name: "ലക്ഷദ്വീപ്", capital: "കവരത്തി" },
    puducherry: { name: "പുതുച്ചേരി", capital: "പുതുച്ചേരി" },
  },
};

type RawState = { id: string; name: string; capital: string; ta?: Names };
const RAW = (statesJson as { states: RawState[] }).states;
const RAW_BY_ID = new Map(RAW.map((s) => [s.id, s]));

/** English capital with seasonal notes stripped, joined with " & " (same as shortCapital in content.ts). */
const shortEn = (c: string) => c.replace(/\s*\([^)]*\)/g, "").replace(", ", " & ");
/** Local capital in the same " & " form. */
const shortLocal = (c: string) => c.replace(", ", " & ");

/** A state's name and capital in a language; English when missing. */
export function placeNames(id: string, lang: Lang): Names {
  const s = RAW_BY_ID.get(id);
  const en = { name: s?.name ?? id, capital: s ? shortEn(s.capital) : "" };
  if (lang === "en" || !s) return en;
  const loc = lang === "ta" ? s.ta : PLACES[lang][id];
  return loc ? { name: loc.name, capital: shortLocal(loc.capital) } : en;
}
export const stateNameIn = (id: string, lang: Lang) => placeNames(id, lang).name;
/** Every state's local names (for validate). */
export const placeTable = (lang: Exclude<Lang, "en">) => RAW.map((s) => ({ id: s.id, ...(lang === "ta" ? s.ta! : PLACES[lang][s.id]) }));

// English option label (a state name or a short capital) -> local label, per language.
const optionMaps = new Map<Lang, Map<string, string>>();
/** Translate a quiz answer option (a state name or capital in English) into the language, if known. */
export function localOption(english: string, lang: Lang): string | null {
  if (lang === "en") return null;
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

export type PromptKey = "identifyState" | "capitalOf" | "findCapital" | "neighbourOf" | "identifyDistrict" | "whereDistrict";

const PROMPTS: Record<Lang, Record<PromptKey, string>> = {
  en: {
    identifyState: "Which state or Union Territory is glowing?",
    capitalOf: "What is the capital of {state}?",
    findCapital: "{capital} is a capital city. Tap its place on the map!",
    neighbourOf: "Which of these is a neighbour of {state}?",
    identifyDistrict: "Which district is glowing?",
    whereDistrict: "Where is {district}? Tap it on the map!",
  },
  ta: {
    identifyState: "ஒளிரும் மாநிலம் அல்லது யூனியன் பிரதேசம் எது?",
    capitalOf: "{state} — இதன் தலைநகரம் எது?",
    findCapital: "{capital} ஒரு தலைநகரம். அதன் இடத்தை வரைபடத்தில் தட்டுங்கள்!",
    neighbourOf: "{state} — இவற்றில் எது இதன் அண்டைப் பகுதி?",
    identifyDistrict: "ஒளிரும் மாவட்டம் எது?",
    whereDistrict: "{district} எங்கே உள்ளது? வரைபடத்தில் தட்டுங்கள்!",
  },
  hi: {
    identifyState: "कौन-सा राज्य या केंद्र शासित प्रदेश चमक रहा है?",
    capitalOf: "{state} की राजधानी क्या है?",
    findCapital: "{capital} एक राजधानी है। नक्शे पर उसकी जगह छुएँ!",
    neighbourOf: "इनमें से कौन {state} का पड़ोसी है?",
    identifyDistrict: "कौन-सा ज़िला चमक रहा है?",
    whereDistrict: "{district} कहाँ है? नक्शे पर छुएँ!",
  },
  te: {
    identifyState: "మెరుస్తున్న రాష్ట్రం లేదా కేంద్రపాలిత ప్రాంతం ఏది?",
    capitalOf: "{state} రాజధాని ఏది?",
    findCapital: "{capital} ఒక రాజధాని నగరం. మ్యాప్‌లో దాని ప్రాంతాన్ని నొక్కండి!",
    neighbourOf: "{state} — వీటిలో దాని పొరుగు ప్రాంతం ఏది?",
    identifyDistrict: "మెరుస్తున్న జిల్లా ఏది?",
    whereDistrict: "{district} ఎక్కడ ఉంది? మ్యాప్‌లో నొక్కండి!",
  },
  kn: {
    identifyState: "ಹೊಳೆಯುತ್ತಿರುವ ರಾಜ್ಯ ಅಥವಾ ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ ಯಾವುದು?",
    capitalOf: "{state} — ಇದರ ರಾಜಧಾನಿ ಯಾವುದು?",
    findCapital: "{capital} ಒಂದು ರಾಜಧಾನಿ ನಗರ. ನಕ್ಷೆಯಲ್ಲಿ ಅದರ ಸ್ಥಳವನ್ನು ಒತ್ತಿ!",
    neighbourOf: "{state} — ಇವುಗಳಲ್ಲಿ ಇದರ ನೆರೆಯ ಪ್ರದೇಶ ಯಾವುದು?",
    identifyDistrict: "ಹೊಳೆಯುತ್ತಿರುವ ಜಿಲ್ಲೆ ಯಾವುದು?",
    whereDistrict: "{district} ಎಲ್ಲಿದೆ? ನಕ್ಷೆಯಲ್ಲಿ ಒತ್ತಿ!",
  },
  ml: {
    identifyState: "തിളങ്ങുന്ന സംസ്ഥാനം അല്ലെങ്കിൽ കേന്ദ്രഭരണ പ്രദേശം ഏതാണ്?",
    capitalOf: "{state} — ഇതിന്റെ തലസ്ഥാനം ഏതാണ്?",
    findCapital: "{capital} ഒരു തലസ്ഥാന നഗരമാണ്. ഭൂപടത്തിൽ അതിന്റെ സ്ഥലം തൊടൂ!",
    neighbourOf: "{state} — ഇവയിൽ ഏതാണ് ഇതിന്റെ അയൽപ്രദേശം?",
    identifyDistrict: "തിളങ്ങുന്ന ജില്ല ഏതാണ്?",
    whereDistrict: "{district} എവിടെയാണ്? ഭൂപടത്തിൽ തൊടൂ!",
  },
};
export const PROMPT_KEYS = Object.keys(PROMPTS.en) as PromptKey[];

/** Variables: state = state id, capital = state id (its capital), district = { en, ta? } names. */
export type PromptVars = { state?: string; capital?: string; district?: { en: string; ta?: string } };

export function promptIn(key: PromptKey, vars: PromptVars, lang: Lang) {
  return PROMPTS[lang][key]
    .replace("{state}", vars.state ? stateNameIn(vars.state, lang) : "")
    .replace("{capital}", vars.capital ? placeNames(vars.capital, lang).capital : "")
    .replace("{district}", vars.district ? (lang === "ta" && vars.district.ta) || vars.district.en : "");
}

/** The same prompt in every app language. */
export const promptAll = (key: PromptKey, vars: PromptVars) =>
  Object.fromEntries(LANGS.map((l) => [l, promptIn(key, vars, l)])) as Record<Lang, string>;

// ---------- Spoken lines about a state ----------

const CAPITAL_LINE: Record<Exclude<Lang, "en">, string> = {
  ta: "{name}. இதன் தலைநகரம் {capital}.",
  hi: "{name}। इसकी राजधानी {capital} है।",
  te: "{name}. దీని రాజధాని {capital}.",
  kn: "{name}. ಇದರ ರಾಜಧಾನಿ {capital}.",
  ml: "{name}. ഇതിന്റെ തലസ്ഥാനം {capital}.",
};
const DISTRICTS_WORD: Record<Exclude<Lang, "en">, [string, string]> = {
  ta: ["மாவட்டம்", "மாவட்டங்கள்"],
  hi: ["ज़िला", "ज़िले"],
  te: ["జిల్లా", "జిల్లాలు"],
  kn: ["ಜಿಲ್ಲೆ", "ಜಿಲ್ಲೆಗಳು"],
  ml: ["ജില്ല", "ജില്ലകൾ"],
};
const LOCAL_LANGS = LANGS.filter((l): l is Exclude<Lang, "en"> => l !== "en");

/** "<name>. Its capital is <capital>." in each Indian language (for speakLocal). */
export function stateCapitalLine(id: string) {
  return Object.fromEntries(
    LOCAL_LANGS.map((l) => {
      const n = placeNames(id, l);
      return [l, CAPITAL_LINE[l].replace("{name}", n.name).replace("{capital}", n.capital.replace(" & ", ", "))];
    }),
  ) as Partial<Record<Lang, string>>;
}
/** "<name>: <n> districts." in each Indian language. */
export function stateDistrictsLine(id: string, count: number) {
  return Object.fromEntries(
    LOCAL_LANGS.map((l) => [l, `${stateNameIn(id, l)}: ${count} ${DISTRICTS_WORD[l][count === 1 ? 0 : 1]}.`]),
  ) as Partial<Record<Lang, string>>;
}
/** Just the state's name in each language. */
export const stateNameAll = (id: string) => Object.fromEntries(LANGS.map((l) => [l, stateNameIn(id, l)])) as Record<Lang, string>;
