
"use client";

import {
  Camera,
  CameraOff,
  RotateCcw,
  Zap,
  ZapOff,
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
    <div className="flex items-center justify-between gap-5 px-5 py-5 sm:px-8">
      <button
        type="button"
        onClick={onToggleFlash}
        disabled={!cameraActive}
        aria-label={flashEnabled ? "Turn flash off" : "Turn flash on"}
        className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-lg transition hover:bg-white/20 disabled:opacity-40"
      >
        {flashEnabled ? <Zap size={19} /> : <ZapOff size={19} />}
      </button>

      <button
        type="button"
        onClick={cameraActive ? onCapture : onStartCamera}
        aria-label={cameraActive ? "Capture receipt" : "Start camera"}
        className="flex size-[76px] items-center justify-center rounded-full border-[5px] border-white/80 bg-white shadow-[0_0_0_5px_rgba(255,255,255,0.15)] transition duration-200 hover:scale-105 active:scale-95"
      >
        {cameraActive ? (
          <span className="size-[55px] rounded-full bg-neutral-950" />
        ) : (
          <Camera className="text-neutral-950" size={28} />
        )}
      </button>

      <button
        type="button"
        onClick={onSwitchCamera}
        disabled={!cameraActive}
        aria-label="Switch camera"
        className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-lg transition hover:bg-white/20 disabled:opacity-40"
      >
        <RotateCcw size={19} />
      </button>
    </div>
  );
}
