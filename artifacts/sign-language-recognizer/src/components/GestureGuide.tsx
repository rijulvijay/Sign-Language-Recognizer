import { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle, Search } from "lucide-react";

interface GestureEntry {
  gesture: string;
  icon: string;
  label: string;
  description: string;
  detected?: boolean;
}

const CATEGORIES: { title: string; gestures: GestureEntry[] }[] = [
  {
    title: "Communication",
    gestures: [
      { gesture: "hello", icon: "👋", label: "Hello", description: "All 5 fingers up and spread", detected: true },
      { gesture: "yes", icon: "👍", label: "Yes", description: "Thumb up, all other fingers curled", detected: true },
      { gesture: "no", icon: "✌️", label: "No", description: "Index + middle fingers up, others curled", detected: true },
      { gesture: "stop", icon: "🛑", label: "Stop", description: "All 5 fingers out flat (open palm)", detected: true },
      { gesture: "thank_you", icon: "🙏", label: "Thank You", description: "4 fingers up (index–pinky), thumb in", detected: true },
      { gesture: "please", icon: "🤲", label: "Please", description: "Flat hand on chest, circular motion", detected: false },
      { gesture: "sorry", icon: "😔", label: "Sorry", description: "Fist circles over chest", detected: false },
      { gesture: "ok", icon: "👌", label: "Okay", description: "Thumb + index form circle, 3 fingers up", detected: true },
      { gesture: "help", icon: "🆘", label: "Help", description: "Thumb + index + middle + ring extended", detected: true },
      { gesture: "emergency", icon: "🚨", label: "Emergency", description: "Ring + pinky only, others curled", detected: true },
      { gesture: "i_love_you", icon: "🤟", label: "I Love You", description: "Thumb + index + pinky (ILY sign)", detected: true },
      { gesture: "water", icon: "💧", label: "Water", description: "W shape: index + middle + ring up", detected: true },
      { gesture: "food", icon: "🍽️", label: "Food", description: "Closed fist — all fingers curled", detected: true },
      { gesture: "more", icon: "➕", label: "More", description: "Fingertips of both hands touch", detected: false },
      { gesture: "finished", icon: "✅", label: "Finished", description: "Both hands twist outward from chest", detected: false },
      { gesture: "good", icon: "👍", label: "Good", description: "Flat hand from chin moves forward", detected: false },
      { gesture: "bad", icon: "👎", label: "Bad", description: "Fingers at mouth, twist down", detected: false },
      { gesture: "understand", icon: "💡", label: "Understand", description: "Index taps forehead, flick up", detected: false },
      { gesture: "dont_understand", icon: "❓", label: "Don't Understand", description: "Hand waves side to side at head level", detected: false },
      { gesture: "repeat", icon: "🔄", label: "Repeat", description: "Dominant hand circles over non-dominant", detected: false },
    ],
  },
  {
    title: "People & Pronouns",
    gestures: [
      { gesture: "you", icon: "👉", label: "You", description: "Index finger pointing forward (at person)", detected: true },
      { gesture: "me", icon: "☝️", label: "Me", description: "Index finger points to self (chest)", detected: false },
      { gesture: "we", icon: "🤝", label: "We", description: "Index moves from self to others", detected: false },
      { gesture: "they", icon: "👥", label: "They / Them", description: "Index sweeps across to indicate others", detected: false },
      { gesture: "he_she", icon: "🧑", label: "He / She", description: "Index points sideways toward person", detected: false },
      { gesture: "who", icon: "🤔", label: "Who", description: "Index finger circles at chin/mouth", detected: false },
    ],
  },
  {
    title: "Actions",
    gestures: [
      { gesture: "come", icon: "🫵", label: "Come", description: "Index finger beckons inward", detected: false },
      { gesture: "go", icon: "➡️", label: "Go", description: "Index points and moves forward", detected: false },
      { gesture: "want", icon: "🫴", label: "Want", description: "Both hands claw, pull toward body", detected: false },
      { gesture: "like", icon: "😊", label: "Like", description: "Middle finger + thumb pinch from chest", detected: false },
      { gesture: "eat", icon: "🍴", label: "Eat", description: "Flat O hand moves to mouth", detected: false },
      { gesture: "drink", icon: "🥤", label: "Drink", description: "C-shaped hand tilts to mouth", detected: false },
      { gesture: "sleep", icon: "😴", label: "Sleep", description: "5 fingers close to flat hand near cheek", detected: false },
      { gesture: "sit", icon: "🪑", label: "Sit", description: "Two fingers sit on opposite two fingers", detected: false },
      { gesture: "stand", icon: "🧍", label: "Stand", description: "Two fingers stand upright on palm", detected: false },
      { gesture: "wait", icon: "⏳", label: "Wait", description: "Both open hands wiggle at chest", detected: false },
      { gesture: "work", icon: "💼", label: "Work", description: "S-hand taps wrist of other S-hand", detected: false },
      { gesture: "play", icon: "🎮", label: "Play", description: "Y-hands shake at wrists", detected: false },
    ],
  },
  {
    title: "Feelings",
    gestures: [
      { gesture: "happy", icon: "😄", label: "Happy", description: "Flat hand brushes chest upward twice", detected: false },
      { gesture: "sad", icon: "😢", label: "Sad", description: "Both open hands move down face", detected: false },
      { gesture: "angry", icon: "😠", label: "Angry", description: "Clawed hand moves from chest out", detected: false },
      { gesture: "tired", icon: "😴", label: "Tired", description: "Bent hands drop from chest level", detected: false },
      { gesture: "sick", icon: "🤢", label: "Sick", description: "Middle finger touches forehead + stomach", detected: false },
      { gesture: "fine", icon: "🙂", label: "Fine / OK", description: "5-hand touches chest", detected: false },
      { gesture: "hot", icon: "🥵", label: "Hot", description: "Claw hand twists from mouth", detected: false },
      { gesture: "cold", icon: "🥶", label: "Cold", description: "Both S-hands shiver at chest", detected: false },
      { gesture: "pain", icon: "🤕", label: "Pain / Hurt", description: "Index fingers point and twist toward each other", detected: false },
      { gesture: "love", icon: "❤️", label: "Love", description: "Crossed arms pressed to chest", detected: false },
      { gesture: "afraid", icon: "😱", label: "Afraid", description: "Both flat hands tremble toward chest", detected: false },
      { gesture: "surprised", icon: "😲", label: "Surprised", description: "Both index+thumb open from eyes", detected: false },
    ],
  },
  {
    title: "Descriptors",
    gestures: [
      { gesture: "big", icon: "🔴", label: "Big / Large", description: "Both L-hands move apart horizontally", detected: false },
      { gesture: "small", icon: "🔵", label: "Small", description: "Both flat hands move close together", detected: false },
      { gesture: "fast", icon: "⚡", label: "Fast", description: "Index finger flicks quickly forward", detected: false },
      { gesture: "slow", icon: "🐢", label: "Slow", description: "One hand slowly slides up back of other", detected: false },
      { gesture: "new", icon: "✨", label: "New", description: "Curved hand brushes across non-dom palm", detected: false },
      { gesture: "old", icon: "📅", label: "Old", description: "S-hand drops from chin downward", detected: false },
    ],
  },
  {
    title: "Time & Place",
    gestures: [
      { gesture: "now", icon: "⏱️", label: "Now", description: "Both Y-hands drop downward", detected: false },
      { gesture: "later", icon: "🕐", label: "Later", description: "L-hand rotates forward at temple", detected: false },
      { gesture: "today", icon: "📆", label: "Today", description: "Y-hands drop + both hands sweep forward", detected: false },
      { gesture: "home", icon: "🏠", label: "Home", description: "Flat O hand touches cheek then chin", detected: false },
      { gesture: "school", icon: "🏫", label: "School", description: "Clap twice with dominant on non-dom palm", detected: false },
      { gesture: "bathroom", icon: "🚻", label: "Bathroom", description: "T-hand shakes side to side", detected: false },
    ],
  },
  {
    title: "Numbers (0–9)",
    gestures: [
      { gesture: "num_0", icon: "0️⃣", label: "0", description: "O shape — all fingers curve to meet thumb", detected: true },
      { gesture: "num_1", icon: "1️⃣", label: "1", description: "Index finger only, pointing up", detected: true },
      { gesture: "num_2", icon: "2️⃣", label: "2", description: "Index + middle spread apart (V shape)", detected: true },
      { gesture: "num_3", icon: "3️⃣", label: "3", description: "Thumb + index + middle up", detected: true },
      { gesture: "num_4", icon: "4️⃣", label: "4", description: "4 fingers up, no thumb", detected: true },
      { gesture: "num_5", icon: "5️⃣", label: "5", description: "All 5 fingers up and spread wide", detected: true },
      { gesture: "num_6", icon: "6️⃣", label: "6", description: "Pinky + thumb touch, others up", detected: true },
      { gesture: "num_7", icon: "7️⃣", label: "7", description: "Ring + thumb touch, others up", detected: true },
      { gesture: "num_8", icon: "8️⃣", label: "8", description: "Middle + thumb touch, others up", detected: true },
      { gesture: "num_9", icon: "9️⃣", label: "9", description: "Index + thumb form circle, others curled", detected: true },
    ],
  },
  {
    title: "ASL Alphabet",
    gestures: [
      { gesture: "letter_a", icon: "🅰️", label: "A", description: "Fist with thumb to the side", detected: true },
      { gesture: "letter_b", icon: "🅱️", label: "B", description: "4 fingers up flat, thumb tucked across palm", detected: true },
      { gesture: "letter_c", icon: "🔡", label: "C", description: "Curved hand (like holding a ball)", detected: true },
      { gesture: "letter_d", icon: "🔡", label: "D", description: "Index up, others curl to touch thumb", detected: true },
      { gesture: "letter_e", icon: "🔡", label: "E", description: "All fingers bent at DIP, thumb across", detected: true },
      { gesture: "letter_f", icon: "🔡", label: "F", description: "Index+thumb pinch, middle+ring+pinky up", detected: true },
      { gesture: "letter_g", icon: "🔡", label: "G", description: "Index+thumb horizontal, pointing sideways", detected: true },
      { gesture: "letter_h", icon: "🔡", label: "H", description: "Index+middle horizontal together", detected: true },
      { gesture: "letter_i", icon: "ℹ️", label: "I", description: "Pinky only, pointing up", detected: true },
      { gesture: "letter_j", icon: "🔡", label: "J", description: "Pinky traces J in air (movement required)", detected: false },
      { gesture: "letter_k", icon: "🔡", label: "K", description: "Index+middle up, thumb between them", detected: true },
      { gesture: "letter_l", icon: "🔡", label: "L", description: "L-shape: index up, thumb horizontal", detected: true },
      { gesture: "letter_m", icon: "🔡", label: "M", description: "3 fingers fold over thumb", detected: true },
      { gesture: "letter_n", icon: "🔡", label: "N", description: "2 fingers fold over thumb", detected: true },
      { gesture: "letter_o", icon: "⭕", label: "O", description: "All fingers curve to form O shape", detected: true },
      { gesture: "letter_p", icon: "🔡", label: "P", description: "K handshape rotated downward", detected: false },
      { gesture: "letter_q", icon: "🔡", label: "Q", description: "G handshape rotated downward", detected: false },
      { gesture: "letter_r", icon: "🔡", label: "R", description: "Index+middle crossed", detected: true },
      { gesture: "letter_s", icon: "🔡", label: "S", description: "Fist with thumb across front of fingers", detected: true },
      { gesture: "letter_t", icon: "🔡", label: "T", description: "Thumb between index and middle", detected: true },
      { gesture: "letter_u", icon: "🔡", label: "U", description: "Index+middle up and held together", detected: true },
      { gesture: "letter_v", icon: "✌️", label: "V", description: "Index+middle spread (peace/victory)", detected: true },
      { gesture: "letter_w", icon: "🔡", label: "W", description: "Index+middle+ring up (W shape)", detected: true },
      { gesture: "letter_x", icon: "❌", label: "X", description: "Index finger bent/hooked", detected: true },
      { gesture: "letter_y", icon: "🔡", label: "Y", description: "Thumb+pinky out (hang loose)", detected: true },
      { gesture: "letter_z", icon: "💤", label: "Z", description: "Index traces Z in air (movement required)", detected: false },
    ],
  },
];

export function GestureGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const totalGestures = CATEGORIES.reduce((sum, c) => sum + c.gestures.length, 0);
  const detectedCount = CATEGORIES.reduce(
    (sum, c) => sum + c.gestures.filter((g) => g.detected).length,
    0
  );

  const filtered = CATEGORIES.map((cat) => ({
    ...cat,
    gestures: cat.gestures.filter(
      (g) =>
        g.label.toLowerCase().includes(search.toLowerCase()) ||
        g.description.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.gestures.length > 0);

  const displayCats = search
    ? filtered
    : activeCategory
    ? CATEGORIES.filter((c) => c.title === activeCategory)
    : CATEGORIES;

  return (
    <div className="rounded-2xl border border-white/8 bg-white/4 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/3 transition-colors"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-white/40" />
          <span className="text-white/60 text-sm font-medium">Gesture Reference Guide</span>
          <span className="text-white/30 text-xs">({totalGestures} gestures · {detectedCount} auto-detected)</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-white/30" />
        ) : (
          <ChevronDown className="w-4 h-4 text-white/30" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-white/6">
          <div className="p-4 flex flex-col gap-3">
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
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setActiveCategory(null)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    activeCategory === null
                      ? "bg-blue-600/30 border border-blue-500/40 text-blue-300"
                      : "bg-white/5 border border-white/8 text-white/45 hover:text-white/70"
                  }`}
                >
                  All
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.title}
                    onClick={() => setActiveCategory(cat.title === activeCategory ? null : cat.title)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      activeCategory === cat.title
                        ? "bg-blue-600/30 border border-blue-500/40 text-blue-300"
                        : "bg-white/5 border border-white/8 text-white/45 hover:text-white/70"
                    }`}
                  >
                    {cat.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent px-4 pb-4 space-y-5">
            {displayCats.map((cat) => (
              <div key={cat.title}>
                <p className="text-white/30 text-xs font-medium uppercase tracking-widest mb-2">
                  {cat.title}
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {cat.gestures.map((g) => (
                    <div
                      key={g.gesture}
                      className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors ${
                        g.detected
                          ? "bg-blue-950/20 border border-blue-500/15 hover:bg-blue-950/30"
                          : "bg-white/3 border border-white/6 hover:bg-white/5"
                      }`}
                    >
                      <span className="text-xl w-8 text-center flex-shrink-0">{g.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white/80 text-sm font-medium">{g.label}</p>
                        <p className="text-white/30 text-xs truncate">{g.description}</p>
                      </div>
                      {g.detected && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-blue-600/20 text-blue-400 font-medium flex-shrink-0">
                          AUTO
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
