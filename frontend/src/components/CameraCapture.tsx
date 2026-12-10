"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  onCapture: (file: File) => void;
  onClose: () => void;
}

/** Live camera preview for laptops/desktops. Phones use the native camera instead. */
export default function CameraCapture({ onCapture, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Start the camera when the window opens, stop it when it closes.
  useEffect(() => {
    let cancelled = false;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false })
      .then((stream) => {
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().then(() => setReady(true)).catch(() => setReady(true));
        }
      })
      .catch((e: DOMException) => {
        if (cancelled) return;
        setError(
          e.name === "NotAllowedError"
            ? "Camera access is blocked. Click the camera icon in the address bar, allow it, then try again."
            : e.name === "NotFoundError"
              ? "No camera was found on this device. Please choose a photo instead."
              : "The camera could not be started. It may be used by another app.",
        );
      });
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Esc closes the window
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function takePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      onCapture(new File([blob], `camera-${Date.now()}.jpg`, { type: "image/jpeg" }));
    }, "image/jpeg", 0.92);
  }

  // Rendered into <body> (a portal) so no parent layout/sticky/transform can cover it.
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Take a photo of a leaf"
      className="fixed inset-0 z-[100] grid place-items-center bg-ink/85 p-4 backdrop-blur-sm">
      <div className="anim-rise w-full max-w-xl overflow-hidden rounded-3xl bg-base">
        {error ? (
          <div className="p-6 text-center">
            <h2 className="text-xl font-semibold text-bad">Camera not available</h2>
            <p className="mt-2 text-ink/80">{error}</p>
          </div>
        ) : (
          <div className="relative bg-ink">
            <video ref={videoRef} muted playsInline className="aspect-[4/3] w-full object-cover" aria-label="Live camera view" />
            {!ready && <p className="absolute inset-0 grid place-items-center text-base/80">Starting camera…</p>}
          </div>
        )}
        <div className="flex gap-3 p-4">
          {!error && (
            <button type="button" onClick={takePhoto} disabled={!ready}
              className="min-h-12 flex-1 rounded-xl bg-accent px-5 font-bold text-ink transition hover:brightness-95 active:scale-[.98] disabled:opacity-50">
              Take photo
            </button>
          )}
          <button type="button" onClick={onClose}
            className="min-h-12 flex-1 rounded-xl border border-ink/30 px-5 font-semibold hover:bg-ink/5">
            {error ? "Close" : "Cancel"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
