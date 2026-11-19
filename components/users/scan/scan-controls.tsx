
"use client";

import {
  Camera,
  CameraOff,
  RotateCcw,
  Zap,
  ZapOff,
  LoaderCircle,
} from "lucide-react";

type ScanControlsProps = {
  cameraActive: boolean;
  facingMode: "user" | "environment";
  flashEnabled: boolean;
  onCapture: () => void;
  onSwitchCamera: () => void;
  onToggleFlash: () => void;
  onStartCamera: () => void;
};

export default function ScanControls({
  cameraActive,
  facingMode,
  flashEnabled,
  onCapture,
  onSwitchCamera,
  onToggleFlash,
  onStartCamera,
}: ScanControlsProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-6 sm:px-8">
      <button
        type="button"
        onClick={onToggleFlash}
        disabled={!cameraActive}
        aria-label={flashEnabled ? "Turn flash off" : "Turn flash on"}
        className={`flex size-12 shrink-0 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-200 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 ${
          flashEnabled
            ? "border-white bg-white text-neutral-950"
            : "border-white/25 bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        {flashEnabled ? <Zap size={19} /> : <ZapOff size={19} />}
      </button>

      <button
        type="button"
        onClick={cameraActive ? onCapture : onStartCamera}
        aria-label={cameraActive ? "Capture receipt" : "Start camera"}
        className="group relative flex size-[82px] shrink-0 items-center justify-center rounded-full border-[5px] border-white bg-white/20 shadow-[0_0_0_5px_rgba(255,255,255,0.12)] backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-90"
      >
        {cameraActive ? (
          <span className="size-[62px] rounded-full bg-neutral-950 transition-all duration-200 group-hover:scale-95" />
        ) : (
          <Camera size={29} className="text-white" />
        )}
      </button>

      <button
        type="button"
        onClick={onSwitchCamera}
        disabled={!cameraActive}
        aria-label={`Switch camera. Current camera: ${
          facingMode === "environment" ? "rear" : "front"
        }`}
        className="flex size-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-xl transition-all duration-200 hover:bg-white/20 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <RotateCcw size={19} />
      </button>
    </div>
  );
}
