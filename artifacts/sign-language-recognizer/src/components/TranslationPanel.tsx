import { useState, useEffect } from "react";
import { Globe, Volume2, Loader2, Copy, Check } from "lucide-react";
import { translateText, LANGUAGES, type Language } from "@/lib/translationService";
import { useSpeech } from "@/hooks/useSpeech";

interface TranslationPanelProps {
  sourceText: string;
}

const LANG_TO_BCP47: Record<string, string> = {
  en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE", it: "it-IT",
  pt: "pt-BR", hi: "hi-IN", ja: "ja-JP", zh: "zh-CN", ar: "ar-SA",
  ko: "ko-KR", ru: "ru-RU",
};

export function TranslationPanel({ sourceText }: TranslationPanelProps) {
  const [targetLang, setTargetLang] = useState("hi");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [copied, setCopied] = useState(false);
  const { speak } = useSpeech();

  useEffect(() => {
    if (!sourceText.trim()) { setTranslatedText(""); return; }
    const timer = setTimeout(async () => {
      setIsTranslating(true);
      try {
        const result = await translateText(sourceText, targetLang);
        setTranslatedText(result);
      } finally {
        setIsTranslating(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [sourceText, targetLang]);

  const handleCopy = async () => {
    if (!translatedText) return;
    await navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (!translatedText) return;
    speak(translatedText, LANG_TO_BCP47[targetLang] ?? targetLang);
  };

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-white/8 bg-white dark:bg-white/4 p-5 shadow-sm dark:shadow-none">
      <div className="flex items-center gap-2 mb-4">
        <Globe className="w-4 h-4 text-purple-500 dark:text-purple-400" />
        <span className="text-gray-600 dark:text-white/60 text-sm font-medium">Translation</span>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 flex items-center gap-2 bg-gray-50 dark:bg-white/5 rounded-xl px-3 py-2 border border-gray-200 dark:border-white/8">
          <span className="text-gray-400 dark:text-white/40 text-xs">From:</span>
          <span className="text-gray-700 dark:text-white/70 text-sm">English</span>
        </div>
        <span className="text-gray-400 dark:text-white/30">→</span>
        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          className="flex-1 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/8 rounded-xl px-3 py-2 text-sm text-gray-700 dark:text-white/80 outline-none focus:border-purple-400 dark:focus:border-purple-500/40 cursor-pointer appearance-none"
          style={{ colorScheme: "dark" }}
        >
          {LANGUAGES.filter((l) => l.code !== "en").map((lang: Language) => (
            <option key={lang.code} value={lang.code} className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
              {lang.flag} {lang.name}
            </option>
          ))}
        </select>
      </div>

      <div className="relative min-h-[80px] bg-gray-50 dark:bg-white/3 rounded-xl border border-gray-200 dark:border-white/6 p-4">
        {isTranslating ? (
          <div className="flex items-center gap-2 text-gray-400 dark:text-white/40">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Translating...</span>
          </div>
        ) : translatedText ? (
          <>
            <p className="text-gray-800 dark:text-white/85 text-sm leading-relaxed pr-16">{translatedText}</p>
            <div className="absolute top-2 right-2 flex gap-1">
              <button
                onClick={handleSpeak}
                className="p-1.5 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-purple-100 dark:hover:bg-purple-500/20 text-gray-400 dark:text-white/40 hover:text-purple-600 dark:hover:text-purple-300 transition-all"
                title="Speak translation"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-purple-100 dark:hover:bg-purple-500/20 text-gray-400 dark:text-white/40 hover:text-purple-600 dark:hover:text-purple-300 transition-all"
                title="Copy"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </>
        ) : (
          <p className="text-gray-300 dark:text-white/20 text-sm italic">Translation will appear here...</p>
        )}
      </div>
    </div>
  );
}
