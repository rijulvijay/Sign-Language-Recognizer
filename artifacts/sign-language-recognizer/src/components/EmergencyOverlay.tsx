import { useEffect } from "react";
import { AlertTriangle, X, Phone } from "lucide-react";
import { useSpeech } from "@/hooks/useSpeech";

interface EmergencyOverlayProps {
  isVisible: boolean;
  onDismiss: () => void;
}

export function EmergencyOverlay({ isVisible, onDismiss }: EmergencyOverlayProps) {
  const { speak } = useSpeech();

  useEffect(() => {
    if (isVisible) {
      speak("EMERGENCY! I need immediate help. Please call for assistance.", "en-US");
    }
  }, [isVisible, speak]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-red-950/80 backdrop-blur-sm animate-pulse" onClick={onDismiss} />
      <div className="relative bg-gray-950 border-2 border-red-500 rounded-3xl p-8 max-w-md w-full shadow-2xl shadow-red-900/50">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-500/50 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <h2 className="text-red-400 text-xl font-bold">EMERGENCY ALERT</h2>
            <p className="text-red-300/60 text-sm">Emergency gesture detected</p>
          </div>
        </div>

        <p className="text-white text-lg font-medium leading-relaxed mb-6">
          EMERGENCY! I need immediate help. Please call for assistance.
        </p>

        <div className="flex items-center gap-3 p-4 bg-red-950/40 rounded-2xl border border-red-500/20 mb-6">
          <Phone className="w-5 h-5 text-red-400 flex-shrink-0" />
          <div>
            <p className="text-red-300 text-sm font-medium">Emergency Services</p>
            <p className="text-red-400/60 text-xs">Call 911 or local emergency number</p>
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-semibold py-3 rounded-xl transition-all"
        >
          <X className="w-4 h-4" />
          Dismiss Alert
        </button>
      </div>
    </div>
  );
}
