import { type GesturePrediction } from "@/lib/gestureEngine";

interface GesturePanelProps {
  currentGesture: GesturePrediction | null;
  handState: "idle" | "detecting" | "confirmed";
  sentencePreview: string;
  tokenCount: number;
}

const GESTURE_ICONS: Record<string, string> = {
  hello: "👋", yes: "👍", no: "✌️", stop: "🛑", thank_you: "🙏",
  please: "🤲", sorry: "😔", ok: "👌", help: "🆘", emergency: "🚨",
  i_love_you: "🤟", water: "💧", food: "🍽️", more: "➕", good: "👍",
  bad: "👎", finished: "✅", understand: "💡", repeat: "🔄",
  you: "👉", me: "☝️", come: "🫵", go: "➡️",
  want: "🫴", eat: "🍴", drink: "🥤", sleep: "😴",
  happy: "😄", sad: "😢", angry: "😠", tired: "😴",
  sick: "🤢", fine: "🙂", hot: "🥵", cold: "🥶", pain: "🤕",
  big: "🔴", small: "🔵",
  now: "⏱️", later: "🕐", home: "🏠", school: "🏫", bathroom: "🚻",
  letter_a: "🅰️", letter_b: "🅱️", letter_i: "ℹ️", letter_o: "⭕",
  letter_v: "✌️", letter_x: "❌",
  num_0: "0️⃣", num_1: "1️⃣", num_2: "2️⃣", num_3: "3️⃣", num_4: "4️⃣",
  num_5: "5️⃣", num_6: "6️⃣", num_7: "7️⃣", num_8: "8️⃣", num_9: "9️⃣",
};

export function GesturePanel({ currentGesture, handState, sentencePreview, tokenCount }: GesturePanelProps) {
  const isEmergency = currentGesture?.isEmergency;
  const isCustom = currentGesture?.isCustom;
  const gestureLabel = currentGesture?.label ?? null;
  const gestureIcon = currentGesture
    ? (GESTURE_ICONS[currentGesture.gesture] ?? (isCustom ? "🖐️" : "🤚"))
    : null;

  const isLetter = currentGesture?.gesture.startsWith("letter_");
  const isNumber = currentGesture?.gesture.startsWith("num_");

  return (
    <div className="space-y-3">
      <div
        className={`rounded-2xl border p-5 transition-all duration-300 ${
          isEmergency
            ? "border-red-500/50 bg-red-950/30"
            : isCustom && handState === "confirmed"
            ? "border-violet-500/25 bg-violet-950/15"
            : handState === "confirmed"
            ? "border-blue-500/30 bg-blue-950/20"
            : handState === "detecting"
            ? "border-yellow-500/20 bg-yellow-950/10"
            : "border-white/8 bg-white/4"
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-white/40 text-xs font-medium uppercase tracking-widest">Detected Gesture</span>
            {isCustom && handState === "confirmed" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-violet-600/25 text-violet-300 font-medium border border-violet-500/20">
                CUSTOM
              </span>
            )}
            {isLetter && handState === "confirmed" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-600/25 text-emerald-300 font-medium border border-emerald-500/20">
                LETTER
              </span>
            )}
            {isNumber && handState === "confirmed" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-600/25 text-amber-300 font-medium border border-amber-500/20">
                NUMBER
              </span>
            )}
          </div>
          {handState === "confirmed" && currentGesture && (
            <span className="text-xs text-green-400 font-medium">
              {Math.round(currentGesture.confidence * 100)}%
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl transition-all ${
              isEmergency
                ? "bg-red-600/20 border border-red-500/30"
                : isCustom && handState === "confirmed"
                ? "bg-violet-600/15 border border-violet-500/25"
                : handState === "confirmed"
                ? "bg-blue-600/20 border border-blue-500/30"
                : "bg-white/5 border border-white/8"
            }`}
          >
            {gestureIcon ?? (handState === "detecting" ? "🤚" : "✋")}
          </div>

          <div className="flex-1 min-w-0">
            <p
              className={`text-xl font-bold truncate transition-all ${
                isEmergency
                  ? "text-red-400"
                  : isCustom && handState === "confirmed"
                  ? "text-violet-200"
                  : handState === "confirmed"
                  ? "text-white"
                  : "text-white/30"
              }`}
            >
              {gestureLabel ?? (handState === "detecting" ? "Analyzing..." : "Show a gesture")}
            </p>
            {currentGesture && (
              <p className="text-white/35 text-sm mt-0.5">
                {isCustom
                  ? "Unrecognized — described by landmark analysis"
                  : currentGesture.gesture.replace(/_/g, " ").replace(/^(letter|num) /, "")}
              </p>
            )}
          </div>
        </div>

        {handState === "confirmed" && currentGesture && (
          <div className="mt-3">
            <div className="h-1 rounded-full bg-white/5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isEmergency ? "bg-red-500" : isCustom ? "bg-violet-500" : "bg-blue-500"
                }`}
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
          <p className="text-white/30 text-xs mt-2">Auto-finalizes after a pause · or click Finalize</p>
        )}
      </div>
    </div>
  );
}
