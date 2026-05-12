export type Landmark = { x: number; y: number; z: number };

export interface GesturePrediction {
  gesture: string;
  label: string;
  confidence: number;
  isEmergency: boolean;
  isCustom: boolean;
}

// ─── Text mapping ────────────────────────────────────────────────────────────
export const GESTURE_TO_TEXT: Record<string, string> = {
  hello:       "Hello",
  help:        "Help me",
  stop:        "Stop",
  yes:         "Yes",
  bad:         "Bad",
  no:          "No",
  thank_you:   "Thank you",
  water:       "I need water",
  food:        "I need food",
  emergency:   "EMERGENCY! I need help!",
  i_love_you:  "I love you",
  ok:          "Okay",
  point:       "Point",
  call_me:     "Call me",
  rock_on:     "Rock on",
  got_it:      "Got it",
  promise:     "I promise",
  three:       "Three",
  inner_3:     "Inner three",
  spread_3:    "Spread three",
  mid_3:       "Mid three",
  outer_3:     "Outer three",
  four:        "Four",
  four_alt:    "Four alt",
  four_2:      "Four two",
  four_3:      "Four three",
  spider_man:  "Spider-Man",
  pinch:       "Pinch",
  middle:      "Middle",
  ring_f:      "Ring",
  pinky_f:     "Pinky",
  two_center:  "Two center",
  two_alt:     "Two alt",
  thumb_ring:  "Thumb ring",
  outer_2:     "Outer two",
  // Numbers (6–10 only — 1-5 map to word gestures above)
  num_6:  "6",
  num_7:  "7",
  num_8:  "8",
  num_9:  "9",
  num_10: "10",
};

// ─── Helper math ─────────────────────────────────────────────────────────────
function dist(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function handSize(lms: Landmark[]): number {
  return dist(lms[0], lms[9]);
}

// ─── Finger states ────────────────────────────────────────────────────────────
// A finger is "up" when its tip is clearly above its PIP joint (in image coords: lower y = higher on screen)
function up(lms: Landmark[], tip: number, pip: number): boolean {
  return lms[tip].y < lms[pip].y - 0.02;
}

// A finger is "curled" when tip is at or below PIP
function curled(lms: Landmark[], tip: number, pip: number): boolean {
  return lms[tip].y >= lms[pip].y - 0.02;
}

// A finger is "bent" — tip is below DIP but DIP is above PIP (partially flexed)
function bent(lms: Landmark[], tip: number, dip: number, pip: number): boolean {
  return lms[tip].y > lms[dip].y && lms[dip].y < lms[pip].y;
}

// Thumb extended: tip is far from index MCP
function thumbUp(lms: Landmark[]): boolean {
  const hs = handSize(lms);
  return dist(lms[4], lms[5]) > hs * 0.42;
}

// Thumb pointing down (tip lower than wrist)
function thumbDown(lms: Landmark[]): boolean {
  return lms[4].y > lms[0].y + 0.03;
}

// Thumb is tucked across palm
function thumbTucked(lms: Landmark[]): boolean {
  const hs = handSize(lms);
  return dist(lms[4], lms[9]) < hs * 0.5;
}

// Thumb to side (horizontal, not pointing up)
function thumbSide(lms: Landmark[]): boolean {
  const hs = handSize(lms);
  const tipAbove = lms[4].y < lms[2].y - 0.04;
  return dist(lms[4], lms[5]) > hs * 0.36 && !tipAbove;
}

// Pinch: thumb tip close to a given fingertip
function pinch(lms: Landmark[], fingerTip: number, threshold = 0.22): boolean {
  return dist(lms[4], lms[fingerTip]) < handSize(lms) * threshold;
}

// Spread: how far apart the outermost extended fingertips are
function spreadWide(lms: Landmark[]): boolean {
  return dist(lms[8], lms[20]) > handSize(lms) * 0.88;
}

// Two tips are close to each other (fingers together)
function close(lms: Landmark[], a: number, b: number, factor = 0.28): boolean {
  return dist(lms[a], lms[b]) < handSize(lms) * factor;
}

// ─── Landmark validity ────────────────────────────────────────────────────────
export function validateLandmarks(lms: Landmark[]): boolean {
  if (lms.length !== 21) return false;
  const xs = lms.map((l) => l.x);
  const ys = lms.map((l) => l.y);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  return w >= 0.05 && h >= 0.05;
}

// ─── Main recognition ─────────────────────────────────────────────────────────
// Priority order: Emergency → Word gestures → Number gestures → Fallback
// Numbers 1-5 intentionally NOT listed — those shapes map to word gestures
export function recognizeGesture(lms: Landmark[]): GesturePrediction | null {
  if (!validateLandmarks(lms)) return null;

  const hs = handSize(lms);

  const T  = thumbUp(lms);
  const Ts = thumbSide(lms);
  const Tk = thumbTucked(lms);
  const Td = thumbDown(lms);

  const I  = up(lms, 8, 6);
  const M  = up(lms, 12, 10);
  const R  = up(lms, 16, 14);
  const P  = up(lms, 20, 18);

  const Ic = curled(lms, 8, 6);
  const Mc = curled(lms, 12, 10);
  const Rc = curled(lms, 16, 14);
  const Pc = curled(lms, 20, 18);

  const Ib = bent(lms, 8, 7, 6);

  const pIdx  = pinch(lms, 8);
  const pMid  = pinch(lms, 12);
  const pRing = pinch(lms, 16);
  const pPink = pinch(lms, 20);

  const spread = spreadWide(lms);
  const IMclose = close(lms, 8, 12);
  const MRclose = close(lms, 12, 16);
  const RPclose = close(lms, 16, 20);

  const mk = (g: string, conf: number, emerg = false): GesturePrediction => ({
    gesture: g,
    label: GESTURE_TO_TEXT[g] ?? g,
    confidence: conf,
    isEmergency: emerg,
    isCustom: false,
  });

  // ── PRIORITY 1: EMERGENCY ──────────────────────────────────────────────────
  // Ring + pinky only, index + middle + thumb all curled
  if (!T && Ic && Mc && R && P) {
    return mk("emergency", 0.92, true);
  }

  // ── PRIORITY 2: WORD / COMMUNICATION GESTURES ────────────────────────────
  // Checked BEFORE numbers — words always win when the shape matches

  // ── All-5-finger gestures ──────────────────────────────────────────────────
  // HELLO: all 5 fingers up AND spread wide
  if (T && I && M && R && P && spread) {
    return mk("hello", 0.92);
  }

  // HELP: all 5 fingers up, NOT spread (flat open palm)
  if (T && I && M && R && P && !spread) {
    return mk("help", 0.88);
  }

  // ── 4-finger gestures ─────────────────────────────────────────────────────
  // STOP / THANK YOU: index+middle+ring+pinky up, thumb tucked
  // STOP if fingers spread a bit, THANK YOU if fingers together
  if (!T && I && M && R && P) {
    if (IMclose && RPclose) {
      return mk("thank_you", 0.88);
    }
    return mk("stop", 0.86);
  }

  // FOUR 2: thumb+index+middle+ring up, pinky down
  if (T && I && M && R && Pc) {
    return mk("four_2", 0.84);
  }

  // FOUR ALT: thumb+middle+ring+pinky up, index down
  if (T && Ic && M && R && P) {
    return mk("four_alt", 0.84);
  }

  // FOUR 3: thumb+index+middle+pinky up, ring down
  if (T && I && M && Rc && P) {
    return mk("four_3", 0.84);
  }

  // ── 3-finger gestures ─────────────────────────────────────────────────────
  // I LOVE YOU: thumb + index + pinky (classic ILY sign)
  if (T && I && Mc && Rc && P) {
    return mk("i_love_you", 0.92);
  }

  // THREE: thumb + index + middle up, ring + pinky down
  if (T && I && M && Rc && Pc) {
    return mk("three", 0.87);
  }

  // SPREAD 3 / THREE SPREAD: index+middle+ring spread wide
  if (!T && I && M && R && Pc && !IMclose && !MRclose) {
    return mk("spread_3", 0.85);
  }

  // WATER / INNER 3: index+middle+ring up, together
  if (!T && I && M && R && Pc) {
    return mk("water", 0.87);
  }

  // MID 3: middle+ring+pinky up, thumb+index down
  if (Ic && M && R && P && Tk) {
    return mk("mid_3", 0.84);
  }

  // OUTER 3: index+ring+pinky up, middle down
  if (!T && I && Mc && R && P) {
    return mk("outer_3", 0.84);
  }

  // ── 2-finger gestures ─────────────────────────────────────────────────────
  // OK: thumb+index pinch AND middle+ring+pinky up
  if (pIdx && M && R && P) {
    return mk("ok", 0.88);
  }

  // NO / PEACE: index + middle up, spread apart
  if (!T && I && M && Rc && Pc && !IMclose) {
    return mk("no", 0.89);
  }

  // CALL ME: thumb + pinky out, index+middle+ring curled
  if (T && Ic && Mc && Rc && P) {
    return mk("call_me", 0.89);
  }

  // ROCK ON: index + pinky up, thumb+middle+ring down
  if (!T && I && Mc && Rc && P) {
    return mk("rock_on", 0.89);
  }

  // TWO CENTER: middle + ring up only
  if (Ic && M && R && Pc && Tk) {
    return mk("two_center", 0.84);
  }

  // TWO ALT: thumb + middle up, others down
  if (T && Ic && M && Rc && Pc) {
    return mk("two_alt", 0.83);
  }

  // THUMB+RING: thumb + ring up, others curled
  if (T && Ic && Mc && R && Pc) {
    return mk("thumb_ring", 0.83);
  }

  // OUTER 2: thumb + pinky — same as call_me but handled above, so this is a tighter version
  // (already covered by call_me — skip to avoid conflict)

  // SPIDER-MAN: index + middle + thumb all out, ring+pinky curled
  if (T && I && M && Rc && Pc && !spread) {
    return mk("spider_man", 0.85);
  }

  // ── 1-finger gestures ─────────────────────────────────────────────────────
  // POINT: index only up, others curled
  if (!T && I && Mc && Rc && Pc) {
    return mk("point", 0.90);
  }

  // MIDDLE: middle only up
  if (Ic && M && Rc && Pc && Tk) {
    return mk("middle", 0.88);
  }

  // RING: ring only up
  if (Ic && Mc && R && Pc && Tk) {
    return mk("ring_f", 0.88);
  }

  // PINKY: pinky only up
  if (Ic && Mc && Rc && P && Tk) {
    return mk("pinky_f", 0.88);
  }

  // ── Special shapes ────────────────────────────────────────────────────────
  // YES / THUMBS UP: thumb only up, fist
  if (T && Ic && Mc && Rc && Pc && !Td) {
    return mk("yes", 0.90);
  }

  // BAD / THUMBS DOWN: thumb pointing down
  if (Td && Ic && Mc && Rc && Pc) {
    return mk("bad", 0.88);
  }

  // GOT IT / PINCH: thumb+index pinch tight, all others curled
  if (pIdx && Mc && Rc && Pc) {
    if (dist(lms[4], lms[8]) < hs * 0.15) {
      return mk("got_it", 0.85);
    }
    return mk("pinch", 0.83);
  }

  // FOOD / O-SHAPE: all fingers curved toward thumb (bunched)
  const allTipsClose = [8, 12, 16, 20].every((tip) => dist(lms[4], lms[tip]) < hs * 0.55);
  if (allTipsClose) {
    return mk("food", 0.84);
  }

  // PROMISE: index + thumb L-shape (thumb horizontal, index up)
  if (T && I && Mc && Rc && Pc && Ts) {
    return mk("promise", 0.83);
  }

  // ── PRIORITY 3: NUMBERS (only 6–10; shapes 1–5 already handled by word gestures) ──
  // 6: thumb touches pinky, index+middle+ring up
  if (pPink && I && M && R && Pc) {
    return mk("num_6", 0.80);
  }

  // 7: thumb touches ring, index+middle+pinky up
  if (pRing && I && M && !R && P) {
    return mk("num_7", 0.80);
  }

  // 8: thumb touches middle, index+ring+pinky up (approximately)
  if (pMid && I && !M && R && P) {
    return mk("num_8", 0.80);
  }

  // 9: thumb+index curl/hook together, middle+ring+pinky up
  if (pIdx && !M && !R && !P) {
    return mk("num_9", 0.80);
  }

  // ── FALLBACK ──────────────────────────────────────────────────────────────
  return describeFallback(T, I, M, R, P, lms);
}

function describeFallback(
  T: boolean, I: boolean, M: boolean, R: boolean, P: boolean,
  lms: Landmark[]
): GesturePrediction {
  const hs = handSize(lms);
  const isPinch = dist(lms[4], lms[8]) < hs * 0.3;
  const extended: string[] = [];
  if (T) extended.push("Thumb");
  if (I) extended.push("Index");
  if (M) extended.push("Middle");
  if (R) extended.push("Ring");
  if (P) extended.push("Pinky");

  let label: string;
  if (isPinch && extended.length <= 2) {
    label = "Pinch";
  } else if (extended.length === 0) {
    label = "Fist";
  } else if (extended.length === 5) {
    label = "Open hand";
  } else if (extended.length === 1) {
    label = `${extended[0]} pointing`;
  } else {
    label = `${extended.join("+")} up`;
  }

  return {
    gesture: `custom_${extended.join("_").toLowerCase() || "none"}`,
    label,
    confidence: 0.70,
    isEmergency: false,
    isCustom: true,
  };
}

// ─── Prediction Smoother ──────────────────────────────────────────────────────
// Larger window + higher threshold = much less jitter
export class PredictionSmoother {
  private window: string[] = [];
  private readonly size: number;
  private readonly threshold: number;

  constructor(size = 16, threshold = 11) {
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
