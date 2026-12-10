"use client";

import { useRef, useState } from "react";
import CameraCapture from "./CameraCapture";

interface Props {
  onFile: (file: File) => void;
  disabled?: boolean;
}

/** Empty-state of the left panel: drag & drop, click to choose, or use the camera. */
export default function UploadZone({ onFile, disabled }: Props) {
  const pickRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  function handleFiles(files: FileList | null) {
    if (files && files[0]) onFile(files[0]);
  }

  // Phones/tablets: the native camera app (input "capture").
  // Laptops/desktops: "capture" is ignored by the browser, so open our own live camera window.
  function openCamera() {
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    if (isTouchDevice || !navigator.mediaDevices?.getUserMedia) {
      cameraRef.current?.click();
    } else {
      setCameraOpen(true);
    }
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); if (!disabled) handleFiles(e.dataTransfer.files); }}
      className={`flex aspect-[4/3] w-full flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed p-6 text-center transition-all duration-300
        ${dragging ? "scale-[1.01] border-accent bg-accent/10" : "border-ink/25 bg-surface hover:border-ink/50"}`}
    >
      <div className={`grid h-14 w-14 place-items-center rounded-2xl bg-ink text-base transition-transform duration-300 ${dragging ? "-translate-y-1" : ""}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4m0 0L7 9m5-5 5 5M4 20h16" />
        </svg>
      </div>
      <div>
        <p className="text-lg font-semibold">Drop a leaf photo here</p>
        <p className="mt-1 text-sm text-ink/70">JPG, PNG or WebP, up to 8 MB</p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={disabled}
          onClick={() => pickRef.current?.click()}
          className="min-h-12 flex-1 rounded-xl bg-accent px-5 font-semibold text-ink transition hover:brightness-95 active:scale-[.98]"
        >
          Choose photo
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={openCamera}
          className="min-h-12 flex-1 rounded-xl border border-ink/30 px-5 font-semibold transition hover:bg-ink/5 active:scale-[.98]"
        >
          Use camera
        </button>
      </div>

      {cameraOpen && (
        <CameraCapture
          onClose={() => setCameraOpen(false)}
          onCapture={(file) => { setCameraOpen(false); onFile(file); }}
        />
      )}

      {/* hidden inputs; "capture" opens the camera on phones */}
      <input ref={pickRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Choose a leaf photo"
        onChange={(e) => { handleFiles(e.target.files); e.target.value = ""; }} />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-label="Take a leaf photo with the camera"
        onChange={(e) => { handleFiles(e.target.files); e.target.value = ""; }} />
    </div>
  );
}
