export type Landmark = { x: number; y: number; z: number };

export interface GesturePrediction {
  gesture: string;
  label: string;
  confidence: number;
  isEmergency: boolean;
  isCustom: boolean;
}

// ─── Text mapping for all gestures ─────────────────────────────────────────
export const GESTURE_TO_TEXT: Record<string, string> = {
  // Communication
  hello: "Hello",
  yes: "Yes",
  no: "No",
  stop: "Stop",
  thank_you: "Thank you",
  please: "Please",
  sorry: "Sorry",
  ok: "Okay",
  help: "Help me",
  emergency: "EMERGENCY! I need help!",
  i_love_you: "I love you",
  water: "I need water",
  food: "I need food",
  more: "More",
  good: "Good",
  bad: "Bad",
  finished: "Finished",
  understand: "I understand",
  dont_understand: "I don't understand",
  repeat: "Please repeat",
  // People
  you: "You",
  me: "Me",
  // Actions
  come: "Come",
  go: "Go",
  want: "I want",
  like: "I like",
  eat: "Eat",
  drink: "Drink",
  sleep: "Sleep",
  sit: "Sit",
  stand: "Stand",
  wait: "Wait",
  // Feelings
  happy: "Happy",
  sad: "Sad",
  angry: "Angry",
  tired: "Tired",
  sick: "Sick",
  fine: "I'm fine",
  hot: "Hot",
  cold: "Cold",
  pain: "Pain/Hurt",
  // Descriptors
  big: "Big",
  small: "Small",
  // Time
  now: "Now",
  later: "Later",
  // Misc
  bathroom: "Bathroom",
  home: "Home",
  school: "School",
  money: "Money",
  phone: "Phone",
  // ASL Letters
  letter_a: "A",
  letter_b: "B",
  letter_c: "C",
  letter_d: "D",
  letter_e: "E",
  letter_f: "F",
  letter_g: "G",
  letter_h: "H",
  letter_i: "I",
  letter_k: "K",
  letter_l: "L",
  letter_m: "M",
  letter_n: "N",
  letter_o: "O",
  letter_r: "R",
  letter_s: "S",
  letter_t: "T",
  letter_u: "U",
  letter_v: "V",
  letter_w: "W",
  letter_x: "X",
  letter_y: "Y",
  // Numbers
  num_0: "0",
  num_1: "1",
  num_2: "2",
  num_3: "3",
  num_4: "4",
  num_5: "5",
  num_6: "6",
  num_7: "7",
  num_8: "8",
  num_9: "9",
};

// ─── Helper math ────────────────────────────────────────────────────────────
function dist2D(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function handSize(lms: Landmark[]): number {
  return dist2D(lms[0], lms[9]);
}

// ─── Finger state checks ─────────────────────────────────────────────────────
function fingerExtended(lms: Landmark[], tip: number, pip: number): boolean {
  return lms[tip].y < lms[pip].y - 0.01;
}

function fingerBent(lms: Landmark[], tip: number, dip: number, pip: number): boolean {
  // tip is between dip and pip level — partially bent
  return lms[tip].y > lms[dip].y && lms[dip].y < lms[pip].y;
}

function fingerCurled(lms: Landmark[], tip: number, pip: number): boolean {
  return lms[tip].y >= lms[pip].y - 0.01;
}

function thumbExtended(lms: Landmark[]): boolean {
  const tipToIndexMcp = dist2D(lms[4], lms[5]);
  return tipToIndexMcp > handSize(lms) * 0.42;
}

function thumbToSide(lms: Landmark[]): boolean {
  // Thumb extends horizontally (not up) — tip further left/right than wrist
  const tipToIndexMcp = dist2D(lms[4], lms[5]);
  const tipAbove = lms[4].y < lms[2].y - 0.03;
  return tipToIndexMcp > handSize(lms) * 0.35 && !tipAbove;
}

function thumbCurledAcross(lms: Landmark[]): boolean {
  // Thumb tip is near the palm center (across the fingers)
  return dist2D(lms[4], lms[9]) < handSize(lms) * 0.5;
}

function pinchDetect(lms: Landmark[], finger: number): boolean {
  return dist2D(lms[4], lms[finger]) < handSize(lms) * 0.22;
}

function fingersTogether(lms: Landmark[], a: number, b: number): boolean {
  return dist2D(lms[a], lms[b]) < handSize(lms) * 0.25;
}

function fingersSpread(lms: Landmark[]): boolean {
  return dist2D(lms[8], lms[20]) > handSize(lms) * 0.85;
}

function allFingersCurved(lms: Landmark[]): boolean {
  // All fingertips roughly at same height, bent (like C or O shape)
  const tips = [4, 8, 12, 16, 20];
  const ys = tips.map((i) => lms[i].y);
  const range = Math.max(...ys) - Math.min(...ys);
  return range < 0.18;
}

// ─── Landmark validity ───────────────────────────────────────────────────────
export function validateLandmarks(lms: Landmark[]): boolean {
  if (lms.length !== 21) return false;
  const xs = lms.map((l) => l.x);
  const ys = lms.map((l) => l.y);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  return w >= 0.05 && h >= 0.05;
}

// ─── Main recognition function ───────────────────────────────────────────────
export function recognizeGesture(lms: Landmark[]): GesturePrediction | null {
  if (!validateLandmarks(lms)) return null;

  const hs = handSize(lms);

  const thumb = thumbExtended(lms);
  const thumbSide = thumbToSide(lms);
  const thumbCrossed = thumbCurledAcross(lms);

  const idx = fingerExtended(lms, 8, 6);
  const mid = fingerExtended(lms, 12, 10);
  const ring = fingerExtended(lms, 16, 14);
  const pinky = fingerExtended(lms, 20, 18);

  const idxBent = fingerBent(lms, 8, 7, 6);
  const midBent = fingerBent(lms, 12, 11, 10);
  const ringBent = fingerBent(lms, 16, 15, 14);
  const pinkyBent = fingerBent(lms, 20, 19, 18);

  const idxCurled = fingerCurled(lms, 8, 6);
  const midCurled = fingerCurled(lms, 12, 10);
  const ringCurled = fingerCurled(lms, 16, 14);
  const pinkyCurled = fingerCurled(lms, 20, 18);

  const pinchIdx = pinchDetect(lms, 8);
  const pinchMid = pinchDetect(lms, 12);
  const pinchRing = pinchDetect(lms, 16);
  const pinchPinky = pinchDetect(lms, 20);

  const spread = fingersSpread(lms);
  const idxMidTogether = fingersTogether(lms, 8, 12);
  const midRingTogether = fingersTogether(lms, 12, 16);
  const ringPinkyTogether = fingersTogether(lms, 16, 20);

  const extCount = [thumb, idx, mid, ring, pinky].filter(Boolean).length;

  // ── EMERGENCY ───────────────────────────────────────────────────────────
  if (!thumb && !idx && !mid && ring && pinky && !spread) {
    return { gesture: "emergency", label: "Emergency", confidence: 0.90, isEmergency: true, isCustom: false };
  }

  // ── ASL NUMBERS ─────────────────────────────────────────────────────────
  // 5: all 5 fingers up AND spread
  if (thumb && idx && mid && ring && pinky && spread) {
    return { gesture: "num_5", label: "5", confidence: 0.88, isEmergency: false, isCustom: false };
  }

  // 0 / O: all curved into O (thumb meets index)
  if (pinchIdx && !mid && !ring && !pinky && !thumbSide) {
    if (allFingersCurved(lms)) {
      return { gesture: "num_0", label: "0", confidence: 0.83, isEmergency: false, isCustom: false };
    }
  }

  // 1: index only
  if (!thumb && idx && !mid && !ring && !pinky) {
    return { gesture: "num_1", label: "1", confidence: 0.88, isEmergency: false, isCustom: false };
  }

  // 2: index + middle spread (same region as V/peace)
  // Distinguished below as V vs 2 by context; here we just tag it
  if (!thumb && idx && mid && !ring && !pinky) {
    const spread2 = !idxMidTogether;
    if (spread2) {
      return { gesture: "num_2", label: "2", confidence: 0.82, isEmergency: false, isCustom: false };
    }
  }

  // 3: thumb + index + middle
  if (thumb && idx && mid && !ring && !pinky) {
    return { gesture: "num_3", label: "3", confidence: 0.85, isEmergency: false, isCustom: false };
  }

  // 4: index + middle + ring + pinky (no thumb)
  if (!thumb && idx && mid && ring && pinky && !spread) {
    return { gesture: "num_4", label: "4", confidence: 0.86, isEmergency: false, isCustom: false };
  }

  // 6: pinky + thumb touch, others up
  if (pinchPinky && idx && mid && ring) {
    return { gesture: "num_6", label: "6", confidence: 0.82, isEmergency: false, isCustom: false };
  }

  // 7: ring + thumb touch, others up
  if (pinchRing && idx && mid && !pinky) {
    return { gesture: "num_7", label: "7", confidence: 0.82, isEmergency: false, isCustom: false };
  }

  // 8: middle + thumb touch, others up
  if (pinchMid && idx && !ring && !pinky) {
    return { gesture: "num_8", label: "8", confidence: 0.82, isEmergency: false, isCustom: false };
  }

  // 9: index + thumb circle (like OK), others curled
  if (pinchIdx && !mid && !ring && !pinky) {
    return { gesture: "num_9", label: "9", confidence: 0.82, isEmergency: false, isCustom: false };
  }

  // ── ASL LETTERS ─────────────────────────────────────────────────────────

  // A: fist with thumb to side
  if (thumbSide && !idx && !mid && !ring && !pinky) {
    return { gesture: "letter_a", label: "A", confidence: 0.82, isEmergency: false, isCustom: false };
  }

  // B: 4 fingers up together, thumb tucked across
  if (thumbCrossed && idx && mid && ring && pinky && idxMidTogether && ringPinkyTogether) {
    return { gesture: "letter_b", label: "B", confidence: 0.82, isEmergency: false, isCustom: false };
  }

  // C: curved fingers (all bent similarly)
  if (!thumb && !idx && !mid && !ring && !pinky && allFingersCurved(lms)) {
    const curveCheck = [4, 8, 12, 16, 20].every((i) => lms[i].x > lms[0].x - 0.1);
    if (curveCheck) {
      return { gesture: "letter_c", label: "C", confidence: 0.76, isEmergency: false, isCustom: false };
    }
  }

  // D: index up, middle+ring+pinky curl down to thumb
  if (!thumb && idx && !mid && !ring && !pinky && midCurled && ringCurled && pinkyCurled) {
    const thumbNearMid = dist2D(lms[4], lms[12]) < hs * 0.4;
    if (thumbNearMid) {
      return { gesture: "letter_d", label: "D", confidence: 0.80, isEmergency: false, isCustom: false };
    }
  }

  // E: all 4 fingers bent at DIP, thumb across
  if (thumbCrossed && idxBent && midBent && ringBent && pinkyBent) {
    return { gesture: "letter_e", label: "E", confidence: 0.78, isEmergency: false, isCustom: false };
  }

  // F: index+thumb pinch, middle+ring+pinky up
  if (pinchIdx && mid && ring && pinky) {
    return { gesture: "letter_f", label: "F", confidence: 0.82, isEmergency: false, isCustom: false };
  }

  // G: index pointing sideways with thumb out (roughly horizontal)
  if (thumb && idx && !mid && !ring && !pinky) {
    const indexHoriz = Math.abs(lms[8].x - lms[5].x) > Math.abs(lms[8].y - lms[5].y);
    if (indexHoriz) {
      return { gesture: "letter_g", label: "G", confidence: 0.78, isEmergency: false, isCustom: false };
    }
  }

  // H: index + middle horizontal together
  if (!thumb && idx && mid && !ring && !pinky && idxMidTogether) {
    const bothHoriz =
      Math.abs(lms[8].x - lms[5].x) > Math.abs(lms[8].y - lms[5].y);
    if (bothHoriz) {
      return { gesture: "letter_h", label: "H", confidence: 0.78, isEmergency: false, isCustom: false };
    }
  }

  // I: pinky only
  if (!thumb && !idx && !mid && !ring && pinky) {
    return { gesture: "letter_i", label: "I", confidence: 0.88, isEmergency: false, isCustom: false };
  }

  // K: index + middle up with thumb between (like peace but thumb up)
  if (thumb && idx && mid && !ring && !pinky && !idxMidTogether) {
    const thumbBetween = lms[4].x > Math.min(lms[8].x, lms[12].x) &&
      lms[4].x < Math.max(lms[8].x, lms[12].x);
    if (thumbBetween) {
      return { gesture: "letter_k", label: "K", confidence: 0.79, isEmergency: false, isCustom: false };
    }
  }

  // L: index up + thumb horizontal (L shape)
  if (thumb && idx && !mid && !ring && !pinky) {
    const thumbHoriz = Math.abs(lms[4].x - lms[2].x) > Math.abs(lms[4].y - lms[2].y) * 0.7;
    if (thumbHoriz) {
      return { gesture: "letter_l", label: "L", confidence: 0.84, isEmergency: false, isCustom: false };
    }
    // Default: thumbs up (yes)
    return { gesture: "yes", label: "Yes", confidence: 0.88, isEmergency: false, isCustom: false };
  }

  // M: ring+middle+index fold down over thumb
  if (!thumb && !idx && !mid && !ring && !pinky && thumbCrossed) {
    const threeFingersDown =
      lms[8].y > lms[5].y && lms[12].y > lms[9].y && lms[16].y > lms[13].y;
    if (threeFingersDown) {
      return { gesture: "letter_m", label: "M", confidence: 0.76, isEmergency: false, isCustom: false };
    }
  }

  // N: index+middle fold over thumb
  if (!thumb && idxCurled && midCurled && !ring && !pinky && thumbCrossed) {
    const twoFingersDown =
      lms[8].y > lms[5].y && lms[12].y > lms[9].y;
    if (twoFingersDown) {
      return { gesture: "letter_n", label: "N", confidence: 0.76, isEmergency: false, isCustom: false };
    }
  }

  // O: all curve into O (but not tight pinch, more open)
  if (allFingersCurved(lms) && dist2D(lms[4], lms[8]) < hs * 0.35) {
    return { gesture: "letter_o", label: "O", confidence: 0.78, isEmergency: false, isCustom: false };
  }

  // R: index + middle up, crossed (index over middle)
  if (!thumb && idx && mid && !ring && !pinky) {
    const crossed = Math.abs(lms[8].x - lms[12].x) < hs * 0.1 && idxMidTogether;
    if (crossed) {
      return { gesture: "letter_r", label: "R", confidence: 0.76, isEmergency: false, isCustom: false };
    }
  }

  // S: fist with thumb across front
  if (!idx && !mid && !ring && !pinky && thumbCrossed && !thumbSide) {
    return { gesture: "letter_s", label: "S", confidence: 0.78, isEmergency: false, isCustom: false };
  }

  // T: thumb between index and middle (thumb up, index curled over thumb)
  if (!idx && !mid && !ring && !pinky && thumb) {
    const thumbBetIdxMid = dist2D(lms[4], lms[5]) < hs * 0.5 &&
      dist2D(lms[4], lms[9]) < hs * 0.5;
    if (thumbBetIdxMid) {
      return { gesture: "letter_t", label: "T", confidence: 0.76, isEmergency: false, isCustom: false };
    }
  }

  // U: index + middle up, TOGETHER (close)
  if (!thumb && idx && mid && !ring && !pinky && idxMidTogether) {
    return { gesture: "letter_u", label: "U", confidence: 0.83, isEmergency: false, isCustom: false };
  }

  // V (peace / 2): index + middle up, SPREAD
  if (!thumb && idx && mid && !ring && !pinky && !idxMidTogether) {
    return { gesture: "num_2", label: "2 / V", confidence: 0.84, isEmergency: false, isCustom: false };
  }

  // W: index + middle + ring up
  if (!thumb && idx && mid && ring && !pinky) {
    return { gesture: "letter_w", label: "W", confidence: 0.86, isEmergency: false, isCustom: false };
  }

  // X: index hooked/bent only
  if (!thumb && idxBent && !mid && !ring && !pinky) {
    return { gesture: "letter_x", label: "X", confidence: 0.79, isEmergency: false, isCustom: false };
  }

  // Y: thumb + pinky out
  if (thumb && !idx && !mid && !ring && pinky) {
    return { gesture: "letter_y", label: "Y", confidence: 0.88, isEmergency: false, isCustom: false };
  }

  // ── COMMUNICATION GESTURES ───────────────────────────────────────────────

  // Hello / Stop: all 5 up
  if (thumb && idx && mid && ring && pinky) {
    return { gesture: "hello", label: "Hello", confidence: 0.90, isEmergency: false, isCustom: false };
  }

  // Thank you: 4 fingers up (no thumb)
  if (!thumb && idx && mid && ring && pinky && !spread) {
    return { gesture: "thank_you", label: "Thank You", confidence: 0.86, isEmergency: false, isCustom: false };
  }

  // I Love You: thumb + index + pinky
  if (thumb && idx && !mid && !ring && pinky) {
    return { gesture: "i_love_you", label: "I Love You", confidence: 0.90, isEmergency: false, isCustom: false };
  }

  // OK: thumb+index pinch, others up
  if (pinchIdx && mid && ring && pinky) {
    return { gesture: "ok", label: "Okay", confidence: 0.86, isEmergency: false, isCustom: false };
  }

  // Food: fist (all curled) — fallback after letter checks
  if (!thumb && !idx && !mid && !ring && !pinky) {
    return { gesture: "food", label: "I Need Food", confidence: 0.82, isEmergency: false, isCustom: false };
  }

  // Help: thumb + index + middle + ring (4, no pinky)
  if (thumb && idx && mid && ring && !pinky) {
    return { gesture: "help", label: "Help Me", confidence: 0.83, isEmergency: false, isCustom: false };
  }

  // ── FALLBACK: describe any unrecognized gesture ──────────────────────────
  return describeHand(thumb, idx, mid, ring, pinky, lms);
}

function describeHand(
  thumb: boolean,
  idx: boolean,
  mid: boolean,
  ring: boolean,
  pinky: boolean,
  lms: Landmark[]
): GesturePrediction {
  const hs = handSize(lms);
  const isPinch = dist2D(lms[4], lms[8]) < hs * 0.28;
  const extended: string[] = [];
  if (thumb) extended.push("thumb");
  if (idx) extended.push("index");
  if (mid) extended.push("middle");
  if (ring) extended.push("ring");
  if (pinky) extended.push("pinky");

  let label: string;
  if (isPinch && extended.length <= 2) {
    label = "Pinch";
  } else if (extended.length === 0) {
    label = "Fist";
  } else if (extended.length === 5) {
    label = "Open hand";
  } else if (extended.length === 1) {
    label = `${extended[0].charAt(0).toUpperCase() + extended[0].slice(1)} pointing`;
  } else {
    label = `${extended.join("+").replace(/\b\w/g, (c) => c.toUpperCase())} up`;
  }

  return {
    gesture: `custom_${extended.join("_") || "none"}`,
    label,
    confidence: 0.72,
    isEmergency: false,
    isCustom: true,
  };
}

// ─── Prediction Smoother ─────────────────────────────────────────────────────
export class PredictionSmoother {
  private window: string[] = [];
  private readonly size: number;
  private readonly threshold: number;

  constructor(size = 10, threshold = 7) {
    this.size = size;
    this.threshold = threshold;
  }

  push(gesture: string | null): string | null {
    this.window.push(gesture ?? "_none");
    if (this.window.length > this.size) this.window.shift();
    if (this.window.length < this.threshold) return null;

    const counts: Record<string, number> = {};
    for (const g of this.window) counts[g] = (counts[g] || 0) + 1;
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (best && best[0] !== "_none" && best[1] >= this.threshold) return best[0];
    return null;
  }

  reset() {
    this.window = [];
  }
}
