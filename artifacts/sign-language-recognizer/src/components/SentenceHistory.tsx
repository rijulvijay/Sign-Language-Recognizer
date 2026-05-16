import { Volume2, Clock } from "lucide-react";
import type { SentenceEntry } from "@/lib/sentenceBuilder";

interface SentenceHistoryProps {
  history: SentenceEntry[];
  onSpeak: (text: string) => void;
  onTranslate: (text: string) => void;
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function SentenceHistory({ history, onSpeak, onTranslate }: SentenceHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 dark:border-white/8 bg-white dark:bg-white/4 p-6 flex flex-col items-center justify-center text-center gap-2 min-h-[120px] shadow-sm dark:shadow-none">
        <Clock className="w-6 h-6 text-gray-300 dark:text-white/20" />
        <p className="text-gray-400 dark:text-white/30 text-sm">Completed sentences will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent pr-1">
      {history.map((entry, i) => (
        <div
          key={entry.timestamp}
          className={`rounded-xl border p-4 transition-all group shadow-sm dark:shadow-none ${
            i === 0
              ? "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-500/20"
              : "bg-white dark:bg-white/4 border-gray-200 dark:border-white/8"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <p className={`text-sm leading-relaxed flex-1 ${
              i === 0 ? "text-gray-900 dark:text-white/90" : "text-gray-700 dark:text-white/70"
            }`}>
              {entry.text}
            </p>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
              <button
                onClick={() => onSpeak(entry.text)}
                className="p-1.5 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-blue-100 dark:hover:bg-blue-500/20 text-gray-400 dark:text-white/40 hover:text-blue-600 dark:hover:text-blue-300 transition-all"
                title="Speak"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onTranslate(entry.text)}
                className="p-1.5 rounded-lg bg-gray-100 dark:bg-white/5 hover:bg-purple-100 dark:hover:bg-purple-500/20 text-gray-400 dark:text-white/40 hover:text-purple-600 dark:hover:text-purple-300 transition-all text-xs font-medium px-2"
                title="Translate"
              >
                TR
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-gray-300 dark:text-white/25 text-xs">{formatTime(entry.timestamp)}</span>
            <span className="text-gray-300 dark:text-white/20 text-xs">
              {entry.gestureCount} gesture{entry.gestureCount !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
