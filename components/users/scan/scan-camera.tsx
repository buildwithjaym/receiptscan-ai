
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CameraOff, ShieldAlert } from "lucide-react";
import ScanViewfinder from "./scan-viewfinder";
import ScanControls from "./scan-controls";

type ScanCameraProps = {
  onCapture: (file: File) => void;
};

export default function ScanCamera({
  onCapture,
}: ScanCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [flashSupported, setFlashSupported] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
    setFlashSupported(false);
    setFlashEnabled(false);
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Your browser does not support camera access. Please use a supported browser or upload a receipt.");
      return;
    }

    stopCamera();
    setError("");
    setLoading(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities();

      setFlashSupported(
        "torch" in capabilities &&
        Boolean((capabilities as MediaTrackCapabilities & { torch?: boolean }).torch)
      );

      setCameraActive(true);
    } catch (cameraError) {
      const errorName =
        cameraError instanceof DOMException
          ? cameraError.name
          : "";

      if (errorName === "NotAllowedError" || errorName === "SecurityError") {
        setError("Camera permission was denied. Allow camera access in your browser settings or upload a receipt instead.");
      } else if (errorName === "NotFoundError") {
        setError("No camera was found on this device.");
      } else if (errorName === "NotReadableError") {
        setError("Your camera is currently being used by another application.");
      } else {
        setError("Unable to start your camera. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [facingMode, stopCamera]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function switchCamera() {
    setFacingMode((current) =>
      current === "environment" ? "user" : "environment"
    );
  }

  useEffect(() => {
    if (cameraActive) {
      startCamera();
    }
    // Camera switching restarts the active stream.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  async function toggleFlash() {
    const track = streamRef.current?.getVideoTracks()[0];

    if (!track || !flashSupported) return;

    const next = !flashEnabled;

    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });

      setFlashEnabled(next);
    } catch {
      setError("Flash is unavailable on this camera.");
    }
  }

  function captureReceipt() {
    const video = videoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) {
      setError("Camera is not ready yet. Please try again.");
      return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setError("Unable to capture this image.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("Unable to process the captured image.");
          return;
        }

        const file = new File(
          [blob],
          `receipt-${Date.now()}.jpg`,
          { type: "image/jpeg" }
        );

        stopCamera();
        onCapture(file);
      },
      "image/jpeg",
      0.92
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <h2 className="text-sm font-bold text-neutral-950">
            In-app camera
          </h2>
          <p className="mt-1 text-[10px] text-neutral-500">
            Position your receipt inside the frame.
          </p>
        </div>

        <span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-semibold text-neutral-600">
          Live scanner
        </span>
      </div>

      <div className="relative min-h-[390px] overflow-hidden bg-neutral-950 sm:min-h-[480px]">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${
            cameraActive ? "opacity-100" : "opacity-0"
          }`}
        />

        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
            <span className="flex size-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-xl">
              {loading ? (
                <span className="size-7 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <CameraOff size={25} />
              )}
            </span>

            <h3 className="mt-5 text-sm font-bold">
              {loading ? "Starting camera..." : "Camera not active"}
            </h3>

            <p className="mt-2 max-w-xs text-xs leading-5 text-white/60">
              {loading
                ? "Please wait while we connect to your device camera."
                : "Enable your camera to scan a receipt directly inside the application."}
            </p>

            {!loading && (
              <button
                type="button"
                onClick={startCamera}
                className="mt-5 rounded-xl bg-white px-5 py-3 text-xs font-bold text-neutral-950 transition hover:bg-neutral-200"
              >
                Enable camera
              </button>
            )}
          </div>
        )}

        {cameraActive && (
          <>
            <div className="absolute inset-0 bg-black/15" />
            <ScanViewfinder active={cameraActive} />

            <div className="absolute inset-x-0 top-0 flex justify-center p-4">
              <span className="rounded-full border border-white/20 bg-black/40 px-4 py-2 text-[10px] font-semibold text-white backdrop-blur-xl">
                Align receipt within the frame
              </span>
            </div>
          </>
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent">
          <ScanControls
            cameraActive={cameraActive}
            facingMode={facingMode}
            flashEnabled={flashEnabled}
            onCapture={captureReceipt}
            onSwitchCamera={switchCamera}
            onToggleFlash={toggleFlash}
            onStartCamera={startCamera}
          />

          {!flashSupported && cameraActive && (
            <p className="pb-3 text-center text-[9px] text-white/50">
              Flash is not supported by this camera.
            </p>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 bg-red-50 p-4 text-xs text-red-700">
          <ShieldAlert size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </section>
  );
}
