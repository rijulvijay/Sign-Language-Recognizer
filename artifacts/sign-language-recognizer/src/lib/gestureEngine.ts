export type Landmark = { x: number; y: number; z: number };

export interface GesturePrediction {
  gesture: string;
  confidence: number;
  isEmergency: boolean;
}

const GESTURE_TO_TEXT: Record<string, string> = {
  hello: "Hello",
  yes: "Yes",
  no: "No",
  stop: "Stop",
  thank_you: "Thank you",
  water: "I need water",
  food: "I need food",
  help: "Help me",
  emergency: "EMERGENCY! I need help!",
  i_love_you: "I love you",
  ok: "Okay",
};

export { GESTURE_TO_TEXT };

function dist2D(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function fingerExtended(lms: Landmark[], tip: number, pip: number): boolean {
  return lms[tip].y < lms[pip].y - 0.01;
}

function thumbExtended(lms: Landmark[]): boolean {
  const tipToIndexMcp = dist2D(lms[4], lms[5]);
  const handSize = dist2D(lms[0], lms[9]);
  return tipToIndexMcp > handSize * 0.42;
}

function validateLandmarks(lms: Landmark[]): boolean {
  if (lms.length !== 21) return false;
  const xs = lms.map((l) => l.x);
  const ys = lms.map((l) => l.y);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  if (w < 0.05 || h < 0.05) return false;
  return true;
}

export function recognizeGesture(lms: Landmark[]): GesturePrediction | null {
  if (!validateLandmarks(lms)) return null;

  const thumb = thumbExtended(lms);
  const idx = fingerExtended(lms, 8, 6);
  const mid = fingerExtended(lms, 12, 10);
  const ring = fingerExtended(lms, 16, 14);
  const pinky = fingerExtended(lms, 20, 18);

  const extCount = [thumb, idx, mid, ring, pinky].filter(Boolean).length;

  const handSize = dist2D(lms[0], lms[9]);
  const thumbIndexDist = dist2D(lms[4], lms[8]);
  const isOkSign = thumbIndexDist < handSize * 0.25;

  if (thumb && idx && mid && ring && pinky) {
    return { gesture: "hello", confidence: 0.92, isEmergency: false };
  }

  if (!thumb && !idx && !mid && ring && pinky) {
    return { gesture: "emergency", confidence: 0.90, isEmergency: true };
  }

  if (isOkSign && mid && ring && pinky) {
    return { gesture: "ok", confidence: 0.88, isEmergency: false };
  }

  if (thumb && idx && !mid && !ring && pinky) {
    return { gesture: "i_love_you", confidence: 0.90, isEmergency: false };
  }

  if (!thumb && idx && mid && ring && pinky) {
    return { gesture: "thank_you", confidence: 0.88, isEmergency: false };
  }

  if (thumb && idx && mid && ring && !pinky) {
    return { gesture: "help", confidence: 0.85, isEmergency: false };
  }

  if (!thumb && idx && mid && ring && !pinky) {
    return { gesture: "water", confidence: 0.87, isEmergency: false };
  }

  if (!thumb && idx && mid && !ring && !pinky) {
    return { gesture: "no", confidence: 0.88, isEmergency: false };
  }

  if (thumb && !idx && !mid && !ring && !pinky) {
    return { gesture: "yes", confidence: 0.90, isEmergency: false };
  }

  if (!thumb && !idx && !mid && !ring && !pinky) {
    return { gesture: "food", confidence: 0.87, isEmergency: false };
  }

  if (!thumb && idx && !mid && ring && pinky) {
    return { gesture: "stop", confidence: 0.82, isEmergency: false };
  }

  return null;
}

export class PredictionSmoother {
  private window: string[] = [];
  private readonly size: number;
  private readonly threshold: number;

  constructor(size = 10, threshold = 7) {
    this.size = size;
    this.threshold = threshold;
  }

  push(gesture: string | null): string | null {
    if (gesture === null) {
      this.window.push("_none");
    } else {
      this.window.push(gesture);
    }
    if (this.window.length > this.size) {
      this.window.shift();
    }
    if (this.window.length < this.threshold) return null;

    const counts: Record<string, number> = {};
    for (const g of this.window) {
      counts[g] = (counts[g] || 0) + 1;
    }
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (best && best[0] !== "_none" && best[1] >= this.threshold) {
      return best[0];
    }
    return null;
  }

  reset() {
    this.window = [];
  }
}
