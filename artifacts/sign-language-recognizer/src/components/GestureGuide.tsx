import { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle, Search } from "lucide-react";

interface GestureEntry {
  gesture: string;
  icon: string;
  label: string;
  description: string;
  detected: boolean;
}

// ─── Common / word gestures ──────────────────────────────────────────────────
const COMMON: GestureEntry[] = [
  { gesture: "hello",      icon: "👋", label: "Hello",        description: "All 5 fingers up and spread wide",            detected: true  },
  { gesture: "stop",       icon: "🛑", label: "Stop",         description: "4 fingers up, thumb tucked, fingers apart",   detected: true  },
  { gesture: "yes",        icon: "👍", label: "Yes",          description: "Thumb up only, fist closed",                  detected: true  },
  { gesture: "bad",        icon: "👎", label: "Bad",          description: "Thumb pointing down, fist closed",            detected: true  },
  { gesture: "help",       icon: "🆘", label: "Help",         description: "All 5 fingers up flat, not spread (palm out)",detected: true  },
  { gesture: "no",         icon: "✌️", label: "No",           description: "Index + middle up and spread apart (V sign)", detected: true  },
  { gesture: "thank_you",  icon: "🙏", label: "Thank You",    description: "4 fingers up and close together, thumb in",   detected: true  },
  { gesture: "water",      icon: "💧", label: "Water",        description: "Index + middle + ring up (W shape)",          detected: true  },
  { gesture: "food",       icon: "🍽️", label: "Food",         description: "All fingertips bunched toward thumb (O)",     detected: true  },
  { gesture: "emergency",  icon: "🚨", label: "Emergency",    description: "Ring + pinky only, all others curled",        detected: true  },
  { gesture: "i_love_you", icon: "🤟", label: "I Love You",   description: "Thumb + index + pinky up (ILY sign)",         detected: true  },
  { gesture: "ok",         icon: "👌", label: "Okay",         description: "Thumb+index pinch circle, 3 fingers up",      detected: true  },
  { gesture: "point",      icon: "☝️", label: "Point",        description: "Index finger only, others curled",            detected: true  },
  { gesture: "call_me",    icon: "🤙", label: "Call Me",      description: "Thumb + pinky out (shaka/hang loose)",        detected: true  },
  { gesture: "rock_on",    icon: "🤘", label: "Rock On",      description: "Index + pinky up, thumb+middle+ring down",    detected: true  },
  { gesture: "got_it",     icon: "🤏", label: "Got It",       description: "Thumb + index pinch tight, others curled",    detected: true  },
  { gesture: "promise",    icon: "🤞", label: "Promise",      description: "Index up + thumb to side (L-shape)",          detected: true  },
  { gesture: "three",      icon: "3️⃣",  label: "Three",        description: "Thumb + index + middle up",                  detected: true  },
  { gesture: "inner_3",    icon: "🖐️", label: "Inner 3",      description: "Index + middle + ring together (W/inner)",    detected: true  },
  { gesture: "spider_man", icon: "🕷️", label: "Spider-Man",   description: "Thumb + index + middle out, ring+pinky curled",detected: true },
  { gesture: "pinch",      icon: "🤌", label: "Pinch",        description: "Thumb + index close pinch, others curled",    detected: true  },
  { gesture: "spread_3",   icon: "✋", label: "Spread 3",     description: "Index+middle+ring spread wide apart",         detected: true  },
  { gesture: "four",       icon: "4️⃣",  label: "Four",         description: "4 fingers up and apart (no thumb)",           detected: true  },
  { gesture: "four_alt",   icon: "🖖", label: "Four Alt",     description: "Thumb+middle+ring+pinky up, index down",      detected: true  },
  { gesture: "four_2",     icon: "🖖", label: "Four 2",       description: "Thumb+index+middle+ring up, pinky down",      detected: true  },
  { gesture: "four_3",     icon: "🖖", label: "Four 3",       description: "Thumb+index+middle+pinky up, ring down",      detected: true  },
  { gesture: "middle",     icon: "🖕", label: "Middle",       description: "Middle finger only extended",                 detected: true  },
  { gesture: "ring_f",     icon: "💍", label: "Ring",         description: "Ring finger only extended",                   detected: true  },
  { gesture: "pinky_f",    icon: "🤙", label: "Pinky",        description: "Pinky finger only extended",                  detected: true  },
  { gesture: "two_center", icon: "✌️", label: "Two Center",   description: "Middle + ring up, others curled",             detected: true  },
  { gesture: "two_alt",    icon: "🤙", label: "Two Alt",      description: "Thumb + middle up, others curled",            detected: true  },
  { gesture: "thumb_ring", icon: "🤙", label: "Thumb+Ring",   description: "Thumb + ring up, others curled",              detected: true  },
  { gesture: "mid_3",      icon: "🖖", label: "Mid 3",        description: "Middle + ring + pinky up",                   detected: true  },
  { gesture: "outer_3",    icon: "🖖", label: "Outer 3",      description: "Index + ring + pinky up (middle down)",      detected: true  },
];

// ─── Numbers ──────────────────────────────────────────────────────────────────
const NUMBERS: GestureEntry[] = [
  { gesture: "point",     icon: "1️⃣", label: "1",  description: "Index only → outputs Point",             detected: true  },
  { gesture: "no",        icon: "2️⃣", label: "2",  description: "Index+middle spread → outputs No/V",     detected: true  },
  { gesture: "water",     icon: "3️⃣", label: "3",  description: "Index+middle+ring → outputs Water (W)", detected: true  },
  { gesture: "thank_you", icon: "4️⃣", label: "4",  description: "4 fingers close → outputs Thank You",   detected: true  },
  { gesture: "hello",     icon: "5️⃣", label: "5",  description: "All 5 spread → outputs Hello",          detected: true  },
  { gesture: "num_6",     icon: "6️⃣", label: "6",  description: "Thumb touches pinky, I+M+R up",         detected: true  },
  { gesture: "num_7",     icon: "7️⃣", label: "7",  description: "Thumb touches ring, I+M+P up",          detected: true  },
  { gesture: "num_8",     icon: "8️⃣", label: "8",  description: "Thumb touches middle, I+R+P up",        detected: true  },
  { gesture: "num_9",     icon: "9️⃣", label: "9",  description: "Thumb+index curl together, M+R+P up",   detected: true  },
  { gesture: "yes",       icon: "🔟", label: "10", description: "Thumbs up / fist → outputs Yes",        detected: true  },
];

// ─── ASL Letters (reference only — engine outputs nearest word) ───────────────
const LETTERS: GestureEntry[] = [
  { gesture: "letter_a", icon: "🔡", label: "A", description: "Fist + thumb to side → nearest: Help",      detected: false },
  { gesture: "letter_b", icon: "🔡", label: "B", description: "4 fingers flat, thumb tucked → Stop",        detected: false },
  { gesture: "letter_c", icon: "🔡", label: "C", description: "Curved open hand → Food",                   detected: false },
  { gesture: "letter_d", icon: "🔡", label: "D", description: "Index up, others curl to thumb → Point",    detected: false },
  { gesture: "letter_e", icon: "🔡", label: "E", description: "All fingers bent at knuckles → Food",       detected: false },
  { gesture: "letter_f", icon: "🔡", label: "F", description: "Index+thumb pinch, 3 fingers up → OK",      detected: false },
  { gesture: "letter_g", icon: "🔡", label: "G", description: "Index+thumb point sideways → Point",        detected: false },
  { gesture: "letter_h", icon: "🔡", label: "H", description: "Index+middle horizontal → No",              detected: false },
  { gesture: "letter_i", icon: "🔡", label: "I", description: "Pinky only up → Pinky",                    detected: false },
  { gesture: "letter_j", icon: "🔡", label: "J", description: "J trace in air (motion) → Pinky",           detected: false },
  { gesture: "letter_k", icon: "🔡", label: "K", description: "Index+middle+thumb up → Three/Spider-Man",  detected: false },
  { gesture: "letter_l", icon: "🔡", label: "L", description: "Index up + thumb side → Promise",           detected: false },
  { gesture: "letter_m", icon: "🔡", label: "M", description: "3 fingers folded over thumb → Food",        detected: false },
  { gesture: "letter_n", icon: "🔡", label: "N", description: "2 fingers folded over thumb → Food",        detected: false },
  { gesture: "letter_o", icon: "🔡", label: "O", description: "All fingers curve to O → Food",             detected: false },
  { gesture: "letter_p", icon: "🔡", label: "P", description: "K-shape rotated down → Three",              detected: false },
  { gesture: "letter_q", icon: "🔡", label: "Q", description: "G-shape rotated down → Point",              detected: false },
  { gesture: "letter_r", icon: "🔡", label: "R", description: "Index+middle crossed → No",                 detected: false },
  { gesture: "letter_s", icon: "🔡", label: "S", description: "Fist, thumb over fingers → Yes/Fist",       detected: false },
  { gesture: "letter_t", icon: "🔡", label: "T", description: "Thumb between index+middle → Yes",          detected: false },
  { gesture: "letter_u", icon: "🔡", label: "U", description: "Index+middle together → No/Inner",          detected: false },
  { gesture: "letter_v", icon: "🔡", label: "V", description: "Index+middle spread (peace) → No",          detected: false },
  { gesture: "letter_w", icon: "🔡", label: "W", description: "Index+middle+ring up (W) → Water",          detected: false },
  { gesture: "letter_x", icon: "🔡", label: "X", description: "Index finger hooked → Point (bent)",        detected: false },
  { gesture: "letter_y", icon: "🔡", label: "Y", description: "Thumb+pinky out → Call Me",                 detected: false },
  { gesture: "letter_z", icon: "🔡", label: "Z", description: "Z trace in air (motion) → Point",           detected: false },
];

const TABS = [
  { key: "common",  label: "Common",  count: COMMON.length,  gestures: COMMON  },
  { key: "numbers", label: "Numbers", count: NUMBERS.length, gestures: NUMBERS },
  { key: "letters", label: "Letters", count: LETTERS.length, gestures: LETTERS },
];

export function GestureGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("common");

  const totalGestures = COMMON.length + NUMBERS.length + LETTERS.length;
  const autoDetected = COMMON.filter((g) => g.detected).length + NUMBERS.filter((g) => g.detected).length;

  const currentTab = TABS.find((t) => t.key === activeTab)!;

  const displayGestures = search
    ? [...COMMON, ...NUMBERS, ...LETTERS].filter(
        (g) =>
          g.label.toLowerCase().includes(search.toLowerCase()) ||
          g.description.toLowerCase().includes(search.toLowerCase())
      )
    : currentTab.gestures;

  return (
    <div className="rounded-2xl border border-white/8 bg-white/4 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/3 transition-colors"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-white/40" />
          <span className="text-white/60 text-sm font-medium">Hand Gesture Reference</span>
          <span className="text-white/30 text-xs">({totalGestures} gestures)</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-white/30" />
        ) : (
          <ChevronDown className="w-4 h-4 text-white/30" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-white/6">
          <div className="p-4 pb-2 flex flex-col gap-3">
            <p className="text-white/30 text-xs">
              Hold each gesture still for ~1 second. Any unrecognized hand shape will be described automatically.
            </p>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
              <input
                type="text"
                placeholder="Search gestures..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white/5 border border-white/8 rounded-xl text-white/80 placeholder:text-white/25 outline-none focus:border-blue-500/40"
              />
            </div>

            {!search && (
              <div className="flex gap-2">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      activeTab === tab.key
                        ? "bg-blue-600/30 border border-blue-500/40 text-blue-300"
                        : "bg-white/5 border border-white/8 text-white/45 hover:text-white/70"
                    }`}
                  >
                    {tab.label}
                    <span className="ml-1.5 opacity-60">{tab.count}</span>
                  </button>
                ))}
              </div>
            )}

            {!search && activeTab === "letters" && (
              <div className="rounded-lg bg-amber-900/20 border border-amber-500/20 px-3 py-2 text-xs text-amber-300/70">
                ASL letter shapes are shown as reference. The engine will output the closest matching named gesture shown after →
              </div>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto px-4 pb-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              {displayGestures.map((g) => (
                <div
                  key={`${g.gesture}-${g.label}`}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors text-center ${
                    g.detected
                      ? "bg-slate-800/60 border border-white/10 hover:bg-slate-700/60"
                      : "bg-white/3 border border-white/6 hover:bg-white/5"
                  }`}
                >
                  <span className="text-2xl">{g.icon}</span>
                  <p className="text-white/80 text-xs font-semibold leading-tight">{g.label}</p>
                  {activeTab === "numbers" && !search && (
                    <p className="text-white/35 text-[10px] leading-tight">→ {g.description.split("→")[1]?.trim() ?? g.description}</p>
                  )}
                  {activeTab === "letters" && !search && (
                    <p className="text-white/35 text-[10px] leading-tight">→ {g.description.split("→")[1]?.trim() ?? g.description}</p>
                  )}
                  {activeTab === "common" && !search && (
                    <p className="text-white/30 text-[10px] leading-tight line-clamp-2">{g.description}</p>
                  )}
                  {search && (
                    <p className="text-white/30 text-[10px] leading-tight line-clamp-2">{g.description}</p>
                  )}
                  {g.detected && activeTab === "common" && !search && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-600/20 text-blue-400 font-medium mt-auto">
                      AUTO
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {!search && (
            <div className="px-4 pb-3 text-white/20 text-xs text-center">
              {autoDetected} gestures auto-detected in real-time · {totalGestures - autoDetected} reference only
            </div>
          )}
        </div>
      )}
    </div>
  );
}
