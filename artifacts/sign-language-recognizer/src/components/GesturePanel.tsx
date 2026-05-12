import { GESTURE_TO_TEXT, type GesturePrediction } from "@/lib/gestureEngine";

interface GesturePanelProps {
  currentGesture: GesturePrediction | null;
  handState: "idle" | "detecting" | "confirmed";
  sentencePreview: string;
  tokenCount: number;
}

const GESTURE_ICONS: Record<string, string> = {
  hello: "👋",
  yes: "👍",
  no: "✌️",
  stop: "🖐️",
  thank_you: "🙏",
  water: "💧",
  food: "🤲",
  help: "🆘",
  emergency: "🚨",
  i_love_you: "🤟",
  ok: "👌",
};

export function GesturePanel({ currentGesture, handState, sentencePreview, tokenCount }: GesturePanelProps) {
  const isEmergency = currentGesture?.isEmergency;
  const gestureLabel = currentGesture ? (GESTURE_TO_TEXT[currentGesture.gesture] ?? currentGesture.gesture) : null;
  const gestureIcon = currentGesture ? (GESTURE_ICONS[currentGesture.gesture] ?? "🤚") : null;

  return (
    <div className="space-y-3">
      <div
        className={`rounded-2xl border p-5 transition-all duration-300 ${
          isEmergency
            ? "border-red-500/50 bg-red-950/30"
            : handState === "confirmed"
            ? "border-blue-500/30 bg-blue-950/20"
            : handState === "detecting"
            ? "border-yellow-500/20 bg-yellow-950/10"
            : "border-white/8 bg-white/4"
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-white/40 text-xs font-medium uppercase tracking-widest">Detected Gesture</span>
          {handState === "confirmed" && currentGesture && (
            <span className="text-xs text-green-400 font-medium">
              {Math.round(currentGesture.confidence * 100)}% confident
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl transition-all ${
              handState === "confirmed"
                ? "bg-blue-600/20 border border-blue-500/30"
                : "bg-white/5 border border-white/8"
            }`}
          >
            {gestureIcon ?? (handState === "detecting" ? "🤚" : "✋")}
          </div>

          <div className="flex-1 min-w-0">
            <p
              className={`text-xl font-bold truncate transition-all ${
                isEmergency ? "text-red-400" : handState === "confirmed" ? "text-white" : "text-white/30"
              }`}
            >
              {gestureLabel ?? (handState === "detecting" ? "Analyzing..." : "Show a gesture")}
            </p>
            {currentGesture && (
              <p className="text-white/40 text-sm mt-0.5 capitalize">
                {currentGesture.gesture.replace(/_/g, " ")}
              </p>
            )}
          </div>
        </div>

        {handState === "confirmed" && currentGesture && (
          <div className="mt-3">
            <div className="h-1 rounded-full bg-white/5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${isEmergency ? "bg-red-500" : "bg-blue-500"}`}
                style={{ width: `${Math.round(currentGesture.confidence * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-white/8 bg-white/4 p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-white/40 text-xs font-medium uppercase tracking-widest">Building Sentence</span>
          {tokenCount > 0 && (
            <span className="text-white/40 text-xs">{tokenCount} word{tokenCount !== 1 ? "s" : ""}</span>
          )}
        </div>
        <p className={`text-base leading-relaxed ${sentencePreview ? "text-white/90" : "text-white/20 italic"}`}>
          {sentencePreview || "Sentence will appear here as you sign..."}
        </p>
        {tokenCount > 0 && (
          <p className="text-white/30 text-xs mt-2">Hold still — auto-finalizes after pause</p>
        )}
      </div>
    </div>
  );
}
