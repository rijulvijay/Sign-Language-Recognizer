import { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

const GESTURES = [
  { gesture: "hello", icon: "👋", label: "Hello", description: "All 5 fingers extended, open palm" },
  { gesture: "yes", icon: "👍", label: "Yes", description: "Thumb up, all other fingers curled" },
  { gesture: "no", icon: "✌️", label: "No", description: "Index + middle fingers up, others curled" },
  { gesture: "thank_you", icon: "🙏", label: "Thank You", description: "4 fingers up (index to pinky), thumb curled" },
  { gesture: "water", icon: "💧", label: "I Need Water", description: "Index + middle + ring up (W shape)" },
  { gesture: "food", icon: "🤲", label: "I Need Food", description: "Closed fist — all fingers curled" },
  { gesture: "help", icon: "🆘", label: "Help Me", description: "Thumb + index + middle + ring extended" },
  { gesture: "i_love_you", icon: "🤟", label: "I Love You", description: "Thumb + index + pinky extended (ILY sign)" },
  { gesture: "ok", icon: "👌", label: "Okay", description: "Thumb touches index tip, other 3 fingers up" },
  { gesture: "stop", icon: "🖐️", label: "Stop", description: "Ring + pinky only (index + middle + thumb curled)" },
  { gesture: "emergency", icon: "🚨", label: "Emergency", description: "Ring + pinky only extended, others curled" },
];

export function GestureGuide() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-white/8 bg-white/4 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/3 transition-colors"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-white/40" />
          <span className="text-white/60 text-sm font-medium">Gesture Guide</span>
          <span className="text-white/30 text-xs">({GESTURES.length} gestures)</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-white/30" />
        ) : (
          <ChevronDown className="w-4 h-4 text-white/30" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-white/6 p-4 grid grid-cols-1 gap-2 max-h-80 overflow-y-auto">
          {GESTURES.map((g) => (
            <div
              key={g.gesture}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/6 transition-colors"
            >
              <span className="text-2xl w-9 text-center flex-shrink-0">{g.icon}</span>
              <div className="min-w-0">
                <p className="text-white/80 text-sm font-medium">{g.label}</p>
                <p className="text-white/35 text-xs">{g.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
