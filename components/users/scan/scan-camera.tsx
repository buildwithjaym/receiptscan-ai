
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CameraOff, ShieldAlert } from "lucide-react";
import ScanViewfinder from "./scan-viewfinder";
import ScanControls from "./scan-controls";

type ScanCameraProps = {
  onCapture: (file: File) => void;
  autoStart?: boolean;
};

type FacingMode = "user" | "environment";

type CameraCapabilities = MediaTrackCapabilities & {
  torch?: boolean;
};

export default function ScanCamera({
  onCapture,
  autoStart = false,
}: ScanCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startingRef = useRef(false);
  const capturingRef = useRef(false);
  const autoStartAttemptedRef = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<FacingMode>("environment");
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [flashSupported, setFlashSupported] = useState(false);
  const [loading, setLoading] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState("");

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
    setFlashEnabled(false);
    setFlashSupported(false);
  }, []);

  const startCamera = useCallback(
    async (mode: FacingMode = facingMode) => {
      if (startingRef.current) return;

      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          "Camera access is unavailable. Use HTTPS or localhost, or upload a receipt instead."
        );
        return;
      }

      startingRef.current = true;
      setLoading(true);
      setError("");

      stopCamera();

      let newStream: MediaStream | null = null;

      try {
        newStream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        });

        const video = videoRef.current;

        if (!video) {
          throw new Error("Camera preview is unavailable.");
        }

        streamRef.current = newStream;
        video.srcObject = newStream;

        await video.play();

        const track = newStream.getVideoTracks()[0];
        const capabilities = track.getCapabilities?.() as
          | CameraCapabilities
          | undefined;

        setFlashSupported(Boolean(capabilities?.torch));
        setFacingMode(mode);
        setCameraActive(true);
      } catch (cameraError) {
        newStream?.getTracks().forEach((track) => track.stop());

        if (streamRef.current === newStream) {
          streamRef.current = null;
        }

        const errorName =
          cameraError instanceof DOMException
            ? cameraError.name
            : "";

        if (
          errorName === "NotAllowedError" ||
          errorName === "SecurityError"
        ) {
          setError(
            "Camera permission was denied. Allow camera access in your browser settings or upload a receipt."
          );
        } else if (errorName === "NotFoundError") {
          setError("No camera was found on this device.");
        } else if (errorName === "NotReadableError") {
          setError(
            "Your camera is being used by another application. Close other camera applications and try again."
          );
        } else if (errorName === "OverconstrainedError") {
          setError(
            "The requested camera is unavailable. Try switching cameras or uploading a receipt."
          );
        } else {
          setError(
            cameraError instanceof Error
              ? cameraError.message
              : "Unable to start your camera. Please try again."
          );
        }
      } finally {
        startingRef.current = false;
        setLoading(false);
      }
    },
    [facingMode, stopCamera]
  );

  useEffect(() => {
    if (!autoStart || autoStartAttemptedRef.current) {
      return;
    }

    autoStartAttemptedRef.current = true;
    void startCamera();
  }, [autoStart, startCamera]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  const switchCamera = useCallback(async () => {
    if (loading || !cameraActive) return;

    const nextMode: FacingMode =
      facingMode === "environment" ? "user" : "environment";

    await startCamera(nextMode);
  }, [cameraActive, facingMode, loading, startCamera]);

  const toggleFlash = useCallback(async () => {
    const track = streamRef.current?.getVideoTracks()[0];

    if (!track || !flashSupported || loading) return;

    const next = !flashEnabled;

    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });

      setFlashEnabled(next);
      setError("");
    } catch {
      setError("Unable to change the camera flash setting.");
    }
  }, [flashEnabled, flashSupported, loading]);

  const captureReceipt = useCallback(async () => {
    const video = videoRef.current;

    if (
      !video ||
      !cameraActive ||
      !video.videoWidth ||
      !video.videoHeight ||
      capturingRef.current
    ) {
      setError("Camera is not ready yet. Please try again.");
      return;
    }

    capturingRef.current = true;
    setCapturing(true);
    setError("");

    try {
      const canvas = document.createElement("canvas");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to capture this image.");
      }

      context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error("Unable to process the captured image."));
          },
          "image/jpeg",
          0.95
        );
      });

      const file = new File(
        [blob],
        `receipt-${Date.now()}.jpg`,
        {
          type: "image/jpeg",
          lastModified: Date.now(),
        }
      );

      stopCamera();
      onCapture(file);
    } catch (captureError) {
      setError(
        captureError instanceof Error
          ? captureError.message
          : "Unable to capture your receipt."
      );
    } finally {
      capturingRef.current = false;
      setCapturing(false);
    }
  }, [cameraActive, onCapture, stopCamera]);

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-sm font-bold text-neutral-950">
            In-app camera
          </h2>
          <p className="mt-1 text-[10px] text-neutral-500">
            Position your entire receipt inside the frame.
          </p>
        </div>

        <span
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold ${
            cameraActive
              ? "bg-emerald-50 text-emerald-700"
              : "bg-neutral-100 text-neutral-600"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              cameraActive ? "bg-emerald-500" : "bg-neutral-400"
            }`}
          />
          {cameraActive ? "Camera active" : "Camera offline"}
        </span>
      </div>

      <div className="relative min-h-[390px] overflow-hidden bg-neutral-950 sm:min-h-[480px]">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 size-full object-contain transition-opacity duration-300 ${
            cameraActive ? "opacity-100" : "opacity-0"
          }`}
        />

        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
            <span className="flex size-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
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
                ? "Connecting to your device camera."
                : "Enable your camera to capture a receipt directly."}
            </p>

            {!loading && (
              <button
                type="button"
                onClick={() => startCamera()}
                className="mt-5 rounded-xl bg-white px-5 py-3 text-xs font-bold text-neutral-950 transition hover:bg-neutral-200"
              >
                Enable camera
              </button>
            )}
          </div>
        )}

        {cameraActive && (
          <>
            <ScanViewfinder active={cameraActive} />

            <div className="absolute inset-x-0 top-0 flex justify-center p-4">
              <span className="rounded-full border border-white/20 bg-black/50 px-4 py-2 text-[10px] font-semibold text-white backdrop-blur-xl">
                Align receipt within the frame
              </span>
            </div>
          </>
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent">
          <ScanControls
            cameraActive={cameraActive}
            facingMode={facingMode}
            flashEnabled={flashEnabled}
            onCapture={captureReceipt}
            onSwitchCamera={switchCamera}
            onToggleFlash={toggleFlash}
            onStartCamera={() => startCamera()}
          />

          {capturing && (
            <p
              role="status"
              className="pb-3 text-center text-[10px] font-medium text-white"
            >
              Capturing receipt...
            </p>
          )}

          {!flashSupported && cameraActive && (
            <p className="pb-3 text-center text-[9px] text-white/50">
              Flash is not supported by this camera.
            </p>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 bg-red-50 p-4 text-xs text-red-700"
        >
          <ShieldAlert size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </section>
  );
}
