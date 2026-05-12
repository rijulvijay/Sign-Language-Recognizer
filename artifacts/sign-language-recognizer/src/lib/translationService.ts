export interface Language {
  code: string;
  name: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  { code: "en", name: "English",    flag: "🇺🇸" },
  { code: "hi", name: "Hindi",      flag: "🇮🇳" },
  { code: "es", name: "Spanish",    flag: "🇪🇸" },
  { code: "fr", name: "French",     flag: "🇫🇷" },
  { code: "de", name: "German",     flag: "🇩🇪" },
  { code: "it", name: "Italian",    flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇧🇷" },
  { code: "ja", name: "Japanese",   flag: "🇯🇵" },
  { code: "zh", name: "Chinese",    flag: "🇨🇳" },
  { code: "ar", name: "Arabic",     flag: "🇸🇦" },
  { code: "ko", name: "Korean",     flag: "🇰🇷" },
  { code: "ru", name: "Russian",    flag: "🇷🇺" },
];

// ─── Built-in dictionary for all gesture phrases across all supported languages ──
// Keyed by English text (lowercase) → target language code → translation
// This is the primary translation source — no API call needed for these phrases.
const DICT: Record<string, Record<string, string>> = {
  "hello": {
    hi: "नमस्ते",
    es: "Hola",
    fr: "Bonjour",
    de: "Hallo",
    it: "Ciao",
    pt: "Olá",
    ja: "こんにちは",
    zh: "你好",
    ar: "مرحباً",
    ko: "안녕하세요",
    ru: "Привет",
  },
  "help me": {
    hi: "मेरी मदद करो",
    es: "Ayúdame",
    fr: "Aidez-moi",
    de: "Hilf mir",
    it: "Aiutami",
    pt: "Ajude-me",
    ja: "助けてください",
    zh: "帮帮我",
    ar: "ساعدني",
    ko: "도와주세요",
    ru: "Помогите мне",
  },
  "stop": {
    hi: "रुको",
    es: "Para",
    fr: "Arrêtez",
    de: "Halt",
    it: "Fermati",
    pt: "Pare",
    ja: "止まれ",
    zh: "停止",
    ar: "قف",
    ko: "멈춰",
    ru: "Стоп",
  },
  "yes": {
    hi: "हाँ",
    es: "Sí",
    fr: "Oui",
    de: "Ja",
    it: "Sì",
    pt: "Sim",
    ja: "はい",
    zh: "是的",
    ar: "نعم",
    ko: "네",
    ru: "Да",
  },
  "bad": {
    hi: "बुरा",
    es: "Malo",
    fr: "Mauvais",
    de: "Schlecht",
    it: "Cattivo",
    pt: "Ruim",
    ja: "悪い",
    zh: "坏",
    ar: "سيء",
    ko: "나쁘다",
    ru: "Плохой",
  },
  "no": {
    hi: "नहीं",
    es: "No",
    fr: "Non",
    de: "Nein",
    it: "No",
    pt: "Não",
    ja: "いいえ",
    zh: "不",
    ar: "لا",
    ko: "아니요",
    ru: "Нет",
  },
  "thank you": {
    hi: "धन्यवाद",
    es: "Gracias",
    fr: "Merci",
    de: "Danke",
    it: "Grazie",
    pt: "Obrigado",
    ja: "ありがとう",
    zh: "谢谢",
    ar: "شكراً",
    ko: "감사합니다",
    ru: "Спасибо",
  },
  "i need water": {
    hi: "मुझे पानी चाहिए",
    es: "Necesito agua",
    fr: "J'ai besoin d'eau",
    de: "Ich brauche Wasser",
    it: "Ho bisogno di acqua",
    pt: "Preciso de água",
    ja: "水が必要です",
    zh: "我需要水",
    ar: "أحتاج إلى ماء",
    ko: "물이 필요해요",
    ru: "Мне нужна вода",
  },
  "i need food": {
    hi: "मुझे खाना चाहिए",
    es: "Necesito comida",
    fr: "J'ai besoin de nourriture",
    de: "Ich brauche Essen",
    it: "Ho bisogno di cibo",
    pt: "Preciso de comida",
    ja: "食べ物が必要です",
    zh: "我需要食物",
    ar: "أحتاج إلى طعام",
    ko: "음식이 필요해요",
    ru: "Мне нужна еда",
  },
  "emergency! i need help!": {
    hi: "आपातकाल! मुझे मदद चाहिए!",
    es: "¡Emergencia! ¡Necesito ayuda!",
    fr: "Urgence ! J'ai besoin d'aide !",
    de: "Notfall! Ich brauche Hilfe!",
    it: "Emergenza! Ho bisogno di aiuto!",
    pt: "Emergência! Preciso de ajuda!",
    ja: "緊急事態！助けてください！",
    zh: "紧急情况！我需要帮助！",
    ar: "طوارئ! أحتاج إلى مساعدة!",
    ko: "응급상황! 도움이 필요해요!",
    ru: "Чрезвычайная ситуация! Мне нужна помощь!",
  },
  "i love you": {
    hi: "मैं तुमसे प्यार करता हूँ",
    es: "Te quiero",
    fr: "Je t'aime",
    de: "Ich liebe dich",
    it: "Ti amo",
    pt: "Eu te amo",
    ja: "愛してる",
    zh: "我爱你",
    ar: "أنا أحبك",
    ko: "사랑해요",
    ru: "Я тебя люблю",
  },
  "okay": {
    hi: "ठीक है",
    es: "Está bien",
    fr: "D'accord",
    de: "Okay",
    it: "Va bene",
    pt: "Tudo bem",
    ja: "わかりました",
    zh: "好的",
    ar: "حسناً",
    ko: "알겠어요",
    ru: "Хорошо",
  },
  "point": {
    hi: "इशारा",
    es: "Señalar",
    fr: "Pointer",
    de: "Zeigen",
    it: "Puntare",
    pt: "Apontar",
    ja: "指さす",
    zh: "指向",
    ar: "أشير",
    ko: "가리키다",
    ru: "Указать",
  },
  "call me": {
    hi: "मुझे फ़ोन करो",
    es: "Llámame",
    fr: "Appelle-moi",
    de: "Ruf mich an",
    it: "Chiamami",
    pt: "Me ligue",
    ja: "電話して",
    zh: "给我打电话",
    ar: "اتصل بي",
    ko: "전화해요",
    ru: "Позвони мне",
  },
  "rock on": {
    hi: "शानदार!",
    es: "¡Genial!",
    fr: "Super !",
    de: "Genial!",
    it: "Fantastico!",
    pt: "Incrível!",
    ja: "最高！",
    zh: "太棒了！",
    ar: "رائع!",
    ko: "최고예요!",
    ru: "Круто!",
  },
  "got it": {
    hi: "समझ गया",
    es: "Entendido",
    fr: "Compris",
    de: "Verstanden",
    it: "Capito",
    pt: "Entendido",
    ja: "了解",
    zh: "明白了",
    ar: "فهمت",
    ko: "알겠어요",
    ru: "Понял",
  },
  "i promise": {
    hi: "मैं वादा करता हूँ",
    es: "Te lo prometo",
    fr: "Je te le promets",
    de: "Ich verspreche es",
    it: "Lo prometto",
    pt: "Eu prometo",
    ja: "約束します",
    zh: "我保证",
    ar: "أعدك",
    ko: "약속해요",
    ru: "Обещаю",
  },
  "three": {
    hi: "तीन",
    es: "Tres",
    fr: "Trois",
    de: "Drei",
    it: "Tre",
    pt: "Três",
    ja: "三",
    zh: "三",
    ar: "ثلاثة",
    ko: "셋",
    ru: "Три",
  },
  "four": {
    hi: "चार",
    es: "Cuatro",
    fr: "Quatre",
    de: "Vier",
    it: "Quattro",
    pt: "Quatro",
    ja: "四",
    zh: "四",
    ar: "أربعة",
    ko: "넷",
    ru: "Четыре",
  },
  "6": { hi: "छह", es: "Seis", fr: "Six", de: "Sechs", it: "Sei", pt: "Seis", ja: "六", zh: "六", ar: "ستة", ko: "여섯", ru: "Шесть" },
  "7": { hi: "सात", es: "Siete", fr: "Sept", de: "Sieben", it: "Sette", pt: "Sete", ja: "七", zh: "七", ar: "سبعة", ko: "일곱", ru: "Семь" },
  "8": { hi: "आठ", es: "Ocho", fr: "Huit", de: "Acht", it: "Otto", pt: "Oito", ja: "八", zh: "八", ar: "ثمانية", ko: "여덟", ru: "Восемь" },
  "9": { hi: "नौ", es: "Nueve", fr: "Neuf", de: "Neun", it: "Nove", pt: "Nove", ja: "九", zh: "九", ar: "تسعة", ko: "아홉", ru: "Девять" },
  "10": { hi: "दस", es: "Diez", fr: "Dix", de: "Zehn", it: "Dieci", pt: "Dez", ja: "十", zh: "十", ar: "عشرة", ko: "열", ru: "Десять" },
};

// ─── Main translate function ───────────────────────────────────────────────────
export async function translateText(
  text: string,
  targetLang: string,
  sourceLang = "en"
): Promise<string> {
  if (targetLang === sourceLang || targetLang === "en") return text;
  if (!text.trim()) return "";

  // 1. Check built-in dictionary first (case-insensitive)
  const key = text.trim().toLowerCase();
  const dictEntry = DICT[key];
  if (dictEntry?.[targetLang]) {
    return dictEntry[targetLang];
  }

  // 2. For multi-sentence output (joined by ". "), translate sentence by sentence
  //    using the dictionary, and fall back to API only for unknown sentences
  if (text.includes(". ")) {
    const parts = text.split(". ").map((s) => s.trim()).filter(Boolean);
    const translated = await Promise.all(
      parts.map((part) => translateText(part, targetLang, sourceLang))
    );
    return translated.join("۔ ");
  }

  // 3. API fallback for unknown phrases
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}&de=gesture-recognizer`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      const t: string = data.responseData.translatedText;
      // MyMemory sometimes returns the original text untranslated — detect and skip
      if (t.toLowerCase() !== text.toLowerCase()) return t;
    }
  } catch {
    // ignore
  }

  return text; // final fallback: return original
}
