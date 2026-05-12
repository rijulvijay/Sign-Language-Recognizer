import { GESTURE_TO_TEXT } from "./gestureEngine";

export interface SentenceEntry {
  text: string;
  timestamp: number;
  gestureCount: number;
}

export class SentenceBuilder {
  private tokens: string[] = [];
  private gestureCount = 0;
  private lastGestureTime = 0;
  private history: SentenceEntry[] = [];
  private lastConfirmed: string | null = null;
  private lastConfirmedTime = 0;
  private readonly inactivityTimeout: number;
  private readonly sameGestureGap: number;

  constructor(inactivityTimeoutMs = 2500, sameGestureGapMs = 1200) {
    this.inactivityTimeout = inactivityTimeoutMs;
    this.sameGestureGap = sameGestureGapMs;
  }

  push(gesture: string): string | null {
    const now = Date.now();

    if (gesture === this.lastConfirmed && now - this.lastConfirmedTime < this.sameGestureGap) {
      return null;
    }

    this.lastConfirmed = gesture;
    this.lastConfirmedTime = now;
    this.lastGestureTime = now;
    this.gestureCount++;

    const token = GESTURE_TO_TEXT[gesture] ?? gesture.replace(/_/g, " ");
    this.tokens.push(token);

    const SENTENCE_ENDERS = new Set(["emergency", "stop"]);
    if (SENTENCE_ENDERS.has(gesture)) {
      return this.finalize();
    }

    return null;
  }

  checkInactivity(): string | null {
    if (this.tokens.length === 0) return null;
    const elapsed = Date.now() - this.lastGestureTime;
    if (elapsed > this.inactivityTimeout) {
      return this.finalize();
    }
    return null;
  }

  finalize(): string | null {
    if (this.tokens.length === 0) return null;
    const text = this.tokens.join(". ");
    this.history.unshift({
      text,
      timestamp: Date.now(),
      gestureCount: this.gestureCount,
    });
    if (this.history.length > 50) this.history.pop();
    this.clear();
    return text;
  }

  clear() {
    this.tokens = [];
    this.gestureCount = 0;
    this.lastGestureTime = 0;
    this.lastConfirmed = null;
  }

  undo(): void {
    this.tokens.pop();
  }

  getPreview(): string {
    return this.tokens.join(". ");
  }

  getHistory(): SentenceEntry[] {
    return [...this.history];
  }

  get tokenCount(): number {
    return this.tokens.length;
  }
}
