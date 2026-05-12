import { useRef, useState, useEffect, useCallback } from "react";
import { Volume2, Trash2, RotateCcw, Hand, Zap } from "lucide-react";
import { CameraView } from "@/components/CameraView";
import { GesturePanel } from "@/components/GesturePanel";
import { SentenceHistory } from "@/components/SentenceHistory";
import { TranslationPanel } from "@/components/TranslationPanel";
import { EmergencyOverlay } from "@/components/EmergencyOverlay";
import { GestureGuide } from "@/components/GestureGuide";
import { useHandTracking } from "@/hooks/useHandTracking";
import { useSpeech } from "@/hooks/useSpeech";
import { SentenceBuilder } from "@/lib/sentenceBuilder";
import type { GesturePrediction } from "@/lib/gestureEngine";
import type { SentenceEntry } from "@/lib/sentenceBuilder";

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const builderRef = useRef(new SentenceBuilder());

  const [sentencePreview, setSentencePreview] = useState("");
  const [tokenCount, setTokenCount] = useState(0);
  const [history, setHistory] = useState<SentenceEntry[]>([]);
  const [emergencyVisible, setEmergencyVisible] = useState(false);
  const [translateText, setTranslateText] = useState("");
  const [lastSpokenText, setLastSpokenText] = useState("");

  const { speak, isSupported: ttsSupported } = useSpeech();

  const refreshPreview = useCallback(() => {
    setSentencePreview(builderRef.current.getPreview());
    setTokenCount(builderRef.current.tokenCount);
    setHistory(builderRef.current.getHistory());
  }, []);

  const onGestureConfirmed = useCallback((pred: GesturePrediction) => {
    const completed = builderRef.current.push(pred.gesture);
    if (completed) {
      if (pred.isEmergency) {
        setEmergencyVisible(true);
      }
      setLastSpokenText(completed);
      setTranslateText(completed);
    }
    refreshPreview();
  }, [refreshPreview]);

  const { state, start, stop } = useHandTracking({
    videoRef,
    canvasRef,
    onGestureConfirmed,
    enabled: true,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const completed = builderRef.current.checkInactivity();
      if (completed) {
        setLastSpokenText(completed);
        setTranslateText(completed);
        refreshPreview();
      }
    }, 500);
    return () => clearInterval(timer);
  }, [refreshPreview]);

  const handleSpeak = useCallback((text?: string) => {
    const toSpeak = text ?? sentencePreview;
    if (!toSpeak) return;
    speak(toSpeak);
  }, [sentencePreview, speak]);

  const handleFinalize = useCallback(() => {
    const completed = builderRef.current.finalize();
    if (completed) {
      setLastSpokenText(completed);
      setTranslateText(completed);
    }
    refreshPreview();
  }, [refreshPreview]);

  const handleUndo = useCallback(() => {
    builderRef.current.undo();
    refreshPreview();
  }, [refreshPreview]);

  const handleClear = useCallback(() => {
    builderRef.current.clear();
    refreshPreview();
  }, [refreshPreview]);

  return (
    <div className="min-h-screen bg-gray-950 text-white" style={{ background: "linear-gradient(180deg, #0c0e1a 0%, #0a0c15 100%)" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at top, rgba(51,85,255,0.06) 0%, transparent 60%)" }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-700 flex items-center justify-center shadow-lg shadow-blue-900/40">
              <Hand className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white leading-tight">Sign Language Recognizer</h1>
              <p className="text-white/35 text-xs">Real-time gesture to text</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {state.isActive && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-950/40 border border-green-500/20">
                <Zap className="w-3.5 h-3.5 text-green-400" />
                <span className="text-green-300 text-xs font-medium">Active</span>
              </div>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3 space-y-4">
            <CameraView
              videoRef={videoRef}
              canvasRef={canvasRef}
              isActive={state.isActive}
              isLoading={state.isLoading}
              error={state.error}
              fps={state.fps}
              handCount={state.handCount}
              handState={state.handState}
              onStart={start}
              onStop={stop}
            />

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-white/8 bg-white/4 p-3 text-center">
                <p className="text-2xl font-bold text-white">{state.handCount}</p>
                <p className="text-white/35 text-xs mt-0.5">Hands</p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/4 p-3 text-center">
                <p className="text-2xl font-bold text-blue-400">{history.length}</p>
                <p className="text-white/35 text-xs mt-0.5">Sentences</p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/4 p-3 text-center">
                <p className="text-2xl font-bold text-white">{state.fps}</p>
                <p className="text-white/35 text-xs mt-0.5">FPS</p>
              </div>
            </div>

            <GestureGuide />
          </div>

          <div className="lg:col-span-2 space-y-4">
            <GesturePanel
              currentGesture={state.currentGesture}
              handState={state.handState}
              sentencePreview={sentencePreview}
              tokenCount={tokenCount}
            />

            <div className="flex gap-2">
              {ttsSupported && (
                <button
                  onClick={() => handleSpeak()}
                  disabled={!sentencePreview}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-medium py-2.5 px-4 rounded-xl transition-all text-sm"
                >
                  <Volume2 className="w-4 h-4" />
                  Speak
                </button>
              )}
              <button
                onClick={handleFinalize}
                disabled={!sentencePreview}
                className="flex-1 flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-medium py-2.5 px-4 rounded-xl transition-all text-sm"
              >
                Finalize
              </button>
              <button
                onClick={handleUndo}
                disabled={tokenCount === 0}
                className="p-2.5 rounded-xl border border-white/10 bg-white/4 hover:bg-white/8 disabled:opacity-30 disabled:cursor-not-allowed text-white/60 transition-all"
                title="Undo last word"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={handleClear}
                disabled={tokenCount === 0}
                className="p-2.5 rounded-xl border border-white/10 bg-white/4 hover:bg-red-900/30 hover:border-red-500/30 disabled:opacity-30 disabled:cursor-not-allowed text-white/60 hover:text-red-400 transition-all"
                title="Clear sentence"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <TranslationPanel sourceText={translateText} />

            <div>
              <h3 className="text-white/40 text-xs font-medium uppercase tracking-widest mb-3">History</h3>
              <SentenceHistory
                history={history}
                onSpeak={handleSpeak}
                onTranslate={(text) => setTranslateText(text)}
              />
            </div>
          </div>
        </div>
      </div>

      <EmergencyOverlay
        isVisible={emergencyVisible}
        onDismiss={() => setEmergencyVisible(false)}
      />
    </div>
  );
}
