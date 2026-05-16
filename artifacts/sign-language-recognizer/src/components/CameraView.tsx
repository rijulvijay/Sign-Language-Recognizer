import { Camera, CameraOff, Loader2 } from "lucide-react";

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  fps: number;
  handCount: number;
  handState: "idle" | "detecting" | "confirmed";
  onStart: () => void;
  onStop: () => void;
}

export function CameraView({
  videoRef, canvasRef, isActive, isLoading, error,
  fps, handCount, handState, onStart, onStop,
}: CameraViewProps) {
  const handStateColor = {
    idle: "text-gray-400 dark:text-gray-400",
    detecting: "text-yellow-500 dark:text-yellow-400",
    confirmed: "text-green-600 dark:text-green-400",
  }[handState];

  const handStateLabel = {
    idle: "No hand detected",
    detecting: "Detecting...",
    confirmed: "Gesture confirmed",
  }[handState];

  return (
    <div className="relative w-full aspect-video bg-gray-100 dark:bg-gray-950 rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10 shadow-lg dark:shadow-2xl">
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
        autoPlay
        playsInline
        muted
        style={{ display: isActive ? "block" : "none" }}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
        style={{ display: isActive ? "block" : "none" }}
      />

      {!isActive && !isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-white/5 border border-gray-300 dark:border-white/10 flex items-center justify-center">
            <Camera className="w-9 h-9 text-gray-400 dark:text-white/40" />
          </div>
          <div className="text-center">
            <p className="text-gray-500 dark:text-white/60 text-sm mb-1">Camera is off</p>
            <p className="text-gray-400 dark:text-white/30 text-xs">Click Start to begin recognition</p>
          </div>
          {error && (
            <p className="text-red-500 text-xs text-center max-w-xs px-4">{error}</p>
          )}
        </div>
      )}

      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gray-100 dark:bg-gray-950">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
          <p className="text-gray-500 dark:text-white/60 text-sm">Loading MediaPipe model...</p>
          <p className="text-gray-400 dark:text-white/30 text-xs">First load may take a moment</p>
        </div>
      )}

      {isActive && (
        <>
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1 border border-white/10">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-white text-xs font-medium">LIVE</span>
            </div>
            <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1 border border-white/10">
              <span className="text-white/70 text-xs">{fps} FPS</span>
            </div>
          </div>

          <div className="absolute top-3 right-3">
            <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1 border border-white/10">
              <div className={`w-2 h-2 rounded-full ${handCount > 0 ? "bg-green-400" : "bg-gray-500"}`} />
              <span className={`text-xs ${handStateColor}`}>{handStateLabel}</span>
              {handCount > 0 && (
                <span className="text-white/40 text-xs">
                  ({handCount} {handCount === 1 ? "hand" : "hands"})
                </span>
              )}
            </div>
          </div>
        </>
      )}

      <div className="absolute bottom-3 inset-x-3 flex justify-center">
        {!isActive ? (
          <button
            onClick={onStart}
            disabled={isLoading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold px-8 py-2.5 rounded-full transition-all duration-200 shadow-lg shadow-blue-600/30 text-sm"
          >
            <Camera className="w-4 h-4" />
            Start Camera
          </button>
        ) : (
          <button
            onClick={onStop}
            className="flex items-center gap-2 bg-black/50 backdrop-blur-sm hover:bg-red-900/40 text-white/80 hover:text-red-300 border border-white/10 hover:border-red-500/30 font-medium px-6 py-2 rounded-full transition-all duration-200 text-sm"
          >
            <CameraOff className="w-4 h-4" />
            Stop
          </button>
        )}
      </div>
    </div>
  );
}
