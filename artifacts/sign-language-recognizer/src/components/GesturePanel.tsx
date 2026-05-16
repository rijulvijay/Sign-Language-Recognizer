import { type GesturePrediction } from "@/lib/gestureEngine";

interface GesturePanelProps {
  currentGesture: GesturePrediction | null;
  handState: "idle" | "detecting" | "confirmed";
  sentencePreview: string;
  tokenCount: number;
}

const GESTURE_ICONS: Record<string, string> = {
  hello: "👋", yes: "👍", no: "✌️", stop: "🛑", thank_you: "🙏",
  ok: "👌", help: "🆘", emergency: "🚨", i_love_you: "🤟",
  water: "💧", food: "🍽️", bad: "👎", point: "☝️", call_me: "🤙",
  rock_on: "🤘", got_it: "🤏", promise: "🤞", three: "3️⃣", four: "4️⃣",
  spider_man: "🕷️", pinch: "🤌", middle: "🖕", ring_f: "💍",
  num_6: "6️⃣", num_7: "7️⃣", num_8: "8️⃣", num_9: "9️⃣",
};

export function GesturePanel({ currentGesture, handState, sentencePreview, tokenCount }: GesturePanelProps) {
  const isEmergency = currentGesture?.isEmergency;
  const isCustom = currentGesture?.isCustom;
  const gestureLabel = currentGesture?.label ?? null;
  const gestureIcon = currentGesture
    ? (GESTURE_ICONS[currentGesture.gesture] ?? (isCustom ? "🖐️" : "🤚"))
    : null;

  const isNumber = currentGesture?.gesture.startsWith("num_");

  const panelBorder =
    isEmergency ? "border-red-500/50 bg-red-50 dark:bg-red-950/30" :
    isCustom && handState === "confirmed" ? "border-violet-400/40 dark:border-violet-500/25 bg-violet-50 dark:bg-violet-950/15" :
    handState === "confirmed" ? "border-blue-400/40 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-950/20" :
    handState === "detecting" ? "border-yellow-400/30 dark:border-yellow-500/20 bg-yellow-50/50 dark:bg-yellow-950/10" :
    "border-gray-200 dark:border-white/8 bg-white dark:bg-white/4";

  const iconBg =
    isEmergency ? "bg-red-100 dark:bg-red-600/20 border-red-300 dark:border-red-500/30" :
    isCustom && handState === "confirmed" ? "bg-violet-100 dark:bg-violet-600/15 border-violet-300 dark:border-violet-500/25" :
    handState === "confirmed" ? "bg-blue-100 dark:bg-blue-600/20 border-blue-300 dark:border-blue-500/30" :
    "bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/8";

  const labelColor =
    isEmergency ? "text-red-600 dark:text-red-400" :
    isCustom && handState === "confirmed" ? "text-violet-700 dark:text-violet-200" :
    handState === "confirmed" ? "text-gray-900 dark:text-white" :
    "text-gray-400 dark:text-white/30";

  const barColor = isEmergency ? "bg-red-500" : isCustom ? "bg-violet-500" : "bg-blue-500";

  return (
    <div className="space-y-3">
      <div className={`rounded-2xl border p-5 transition-all duration-300 shadow-sm dark:shadow-none ${panelBorder}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 dark:text-white/40 text-xs font-medium uppercase tracking-widest">
              Detected Gesture
            </span>
            {isCustom && handState === "confirmed" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-violet-100 dark:bg-violet-600/25 text-violet-600 dark:text-violet-300 font-medium border border-violet-200 dark:border-violet-500/20">
                CUSTOM
              </span>
            )}
            {isNumber && handState === "confirmed" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-600/25 text-amber-600 dark:text-amber-300 font-medium border border-amber-200 dark:border-amber-500/20">
                NUMBER
              </span>
            )}
          </div>
          {handState === "confirmed" && currentGesture && (
            <span className="text-xs text-green-600 dark:text-green-400 font-medium">
              {Math.round(currentGesture.confidence * 100)}%
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl transition-all border ${iconBg}`}>
            {gestureIcon ?? (handState === "detecting" ? "🤚" : "✋")}
          </div>

          <div className="flex-1 min-w-0">
            <p className={`text-xl font-bold truncate transition-all ${labelColor}`}>
              {gestureLabel ?? (handState === "detecting" ? "Analyzing..." : "Show a gesture")}
            </p>
            {currentGesture && (
              <p className="text-gray-400 dark:text-white/35 text-sm mt-0.5">
                {isCustom
                  ? "Unrecognized — described by landmarks"
                  : currentGesture.gesture.replace(/_/g, " ")}
              </p>
            )}
          </div>
        </div>

        {handState === "confirmed" && currentGesture && (
          <div className="mt-3">
            <div className="h-1 rounded-full bg-gray-200 dark:bg-white/5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${Math.round(currentGesture.confidence * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 dark:border-white/8 bg-white dark:bg-white/4 p-5 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-400 dark:text-white/40 text-xs font-medium uppercase tracking-widest">
            Building Sentence
          </span>
          {tokenCount > 0 && (
            <span className="text-gray-400 dark:text-white/40 text-xs">
              {tokenCount} word{tokenCount !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        <p className={`text-base leading-relaxed ${sentencePreview ? "text-gray-900 dark:text-white/90" : "text-gray-300 dark:text-white/20 italic"}`}>
          {sentencePreview || "Sentence will appear here as you sign..."}
        </p>
        {tokenCount > 0 && (
          <p className="text-gray-400 dark:text-white/30 text-xs mt-2">
            Auto-finalizes after a pause · or click Finalize
          </p>
        )}
      </div>
    </div>
  );
}
