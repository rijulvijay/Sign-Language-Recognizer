import { useRef, useCallback, useEffect, useState } from "react";
import { recognizeGesture, PredictionSmoother, type Landmark, type GesturePrediction } from "@/lib/gestureEngine";

export interface HandTrackingState {
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  fps: number;
  handCount: number;
  currentGesture: GesturePrediction | null;
  handState: "idle" | "detecting" | "confirmed";
}

interface UseHandTrackingOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onGestureConfirmed: (gesture: GesturePrediction) => void;
  enabled: boolean;
}

interface MediaPipeHands {
  setOptions: (opts: object) => void;
  onResults: (cb: (results: HandsResults) => void) => void;
  send: (input: { image: HTMLVideoElement }) => Promise<void>;
  close: () => void;
}

interface MediaPipeCamera {
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    Hands: { new (config: { locateFile: (f: string) => string }): MediaPipeHands };
    Camera: { new (video: HTMLVideoElement, config: { onFrame: () => Promise<void>; width: number; height: number }): MediaPipeCamera };
  }
}

interface HandsResults {
  multiHandLandmarks?: Landmark[][];
  multiHandedness?: { label: string; score: number }[];
  image?: ImageBitmap;
}

const HAND_CONNECTIONS: [number, number][] = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [5,9],[9,10],[10,11],[11,12],
  [9,13],[13,14],[14,15],[15,16],
  [13,17],[17,18],[18,19],[19,20],
  [0,17],
];

const CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240";

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

export function useHandTracking({
  videoRef,
  canvasRef,
  onGestureConfirmed,
  enabled,
}: UseHandTrackingOptions) {
  const [state, setState] = useState<HandTrackingState>({
    isActive: false,
    isLoading: false,
    error: null,
    fps: 0,
    handCount: 0,
    currentGesture: null,
    handState: "idle",
  });

  const handsRef = useRef<MediaPipeHands | null>(null);
  const cameraRef = useRef<MediaPipeCamera | null>(null);
  const smootherRef = useRef(new PredictionSmoother(16, 11));
  const fpsRef = useRef({ count: 0, last: Date.now() });
  const mountedRef = useRef(true);
  const lastConfirmedRef = useRef<string | null>(null);
  const onGestureRef = useRef(onGestureConfirmed);
  onGestureRef.current = onGestureConfirmed;

  const drawLandmarks = useCallback((results: HandsResults) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!results.multiHandLandmarks?.length) return;

    for (const lms of results.multiHandLandmarks) {
      const scaledLms = lms.map((l) => ({
        x: l.x * canvas.width,
        y: l.y * canvas.height,
        z: l.z,
      }));

      ctx.strokeStyle = "rgba(51,133,255,0.8)";
      ctx.lineWidth = 2;
      for (const [a, b] of HAND_CONNECTIONS) {
        ctx.beginPath();
        ctx.moveTo(scaledLms[a].x, scaledLms[a].y);
        ctx.lineTo(scaledLms[b].x, scaledLms[b].y);
        ctx.stroke();
      }

      for (let i = 0; i < scaledLms.length; i++) {
        const isTip = [4, 8, 12, 16, 20].includes(i);
        ctx.beginPath();
        ctx.arc(scaledLms[i].x, scaledLms[i].y, isTip ? 5 : 3, 0, Math.PI * 2);
        ctx.fillStyle = isTip ? "rgba(120,200,255,1)" : "rgba(255,255,255,0.9)";
        ctx.fill();
      }
    }
  }, [canvasRef, videoRef]);

  const onResults = useCallback((results: HandsResults) => {
    if (!mountedRef.current) return;

    fpsRef.current.count++;
    const now = Date.now();
    if (now - fpsRef.current.last >= 1000) {
      const fps = Math.round((fpsRef.current.count * 1000) / (now - fpsRef.current.last));
      fpsRef.current = { count: 0, last: now };
      setState((s) => ({ ...s, fps }));
    }

    drawLandmarks(results);

    const handCount = results.multiHandLandmarks?.length ?? 0;

    if (!handCount) {
      smootherRef.current.push(null);
      setState((s) => ({ ...s, handCount: 0, handState: "idle", currentGesture: null }));
      return;
    }

    setState((s) => ({ ...s, handCount, handState: "detecting" }));

    let bestPrediction: ReturnType<typeof recognizeGesture> = null;
    for (const lms of results.multiHandLandmarks ?? []) {
      const pred = recognizeGesture(lms);
      if (pred && (!bestPrediction || pred.confidence > bestPrediction.confidence)) {
        bestPrediction = pred;
      }
    }

    const confirmed = smootherRef.current.push(bestPrediction?.gesture ?? null);

    if (confirmed) {
      const pred: GesturePrediction = {
        gesture: confirmed,
        label: bestPrediction?.label ?? confirmed,
        confidence: bestPrediction?.confidence ?? 0.85,
        isEmergency: bestPrediction?.isEmergency ?? false,
        isCustom: bestPrediction?.isCustom ?? false,
      };
      setState((s) => ({ ...s, currentGesture: pred, handState: "confirmed" }));
      if (confirmed !== lastConfirmedRef.current) {
        lastConfirmedRef.current = confirmed;
        onGestureRef.current(pred);
        setTimeout(() => { lastConfirmedRef.current = null; }, 1200);
      }
    } else {
      setState((s) => ({ ...s, currentGesture: bestPrediction, handState: bestPrediction ? "detecting" : "idle" }));
    }
  }, [drawLandmarks]);

  const start = useCallback(async () => {
    if (!videoRef.current) return;
    setState((s) => ({ ...s, isLoading: true, error: null }));

    try {
      await loadScript(`${CDN}/hands.js`);
      await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js");

      const hands = new window.Hands({
        locateFile: (file: string) => `${CDN}/${file}`,
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.75,
        minTrackingConfidence: 0.65,
      });

      hands.onResults(onResults);
      handsRef.current = hands;

      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          if (videoRef.current && handsRef.current) {
            await handsRef.current.send({ image: videoRef.current });
          }
        },
        width: 640,
        height: 480,
      });

      camera.start();
      cameraRef.current = camera;

      setState((s) => ({ ...s, isActive: true, isLoading: false }));
    } catch (err) {
      setState((s) => ({
        ...s,
        isLoading: false,
        error: err instanceof Error ? err.message : "Failed to start camera",
      }));
    }
  }, [videoRef, onResults]);

  const stop = useCallback(() => {
    cameraRef.current?.stop();
    handsRef.current?.close();
    cameraRef.current = null;
    handsRef.current = null;
    smootherRef.current.reset();
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setState({
      isActive: false,
      isLoading: false,
      error: null,
      fps: 0,
      handCount: 0,
      currentGesture: null,
      handState: "idle",
    });
    lastConfirmedRef.current = null;
  }, [canvasRef]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cameraRef.current?.stop();
      handsRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      stop();
    }
  }, [enabled, stop]);

  return { state, start, stop };
}
