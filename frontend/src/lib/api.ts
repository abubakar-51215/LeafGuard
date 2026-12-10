// Typed client for the LeafGuard backend.

import type { PlantId } from "./plants";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// Same limits as the backend (config.py)
export const MAX_MB = 8;
export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type Status = "disease_detected" | "healthy" | "uncertain";

export interface Detection {
  label: string;
  probability: number;
}

export interface AdviceItem {
  label: string;
  title: string;
  what_it_is: string;
  what_to_do: string[];
}

export interface PredictResponse {
  plant: string;
  status: Status;
  detected: Detection[];
  top_guesses: Detection[];
  probabilities: Record<string, number>;
  threshold: number;
  message: string;
  advice: AdviceItem[];
  inference_ms: number;
  looks_like_leaf: boolean; // false = the photo has almost no plant colours (face, wall ...)
  plant_ratio: number;
  multi_label: boolean; // true = apple (sigmoid), false = mango/lemon (softmax, one class)
}

/** An error we can show to the user in plain words. */
export class ApiError extends Error {
  constructor(public kind: "offline" | "bad_file" | "too_large" | "server", message: string) {
    super(message);
  }
}

/** Checks the file in the browser before we send it. Returns an error text or null. */
export function validateFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "This file type is not supported. Please choose a JPG, PNG or WebP photo.";
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    return `This photo is bigger than ${MAX_MB} MB. Please choose a smaller one.`;
  }
  return null;
}

export async function predict(file: File, plant: PlantId): Promise<PredictResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("plant", plant); // which model to use

  let res: Response;
  try {
    res = await fetch(`${API_URL}/predict`, { method: "POST", body: form });
  } catch {
    throw new ApiError("offline", "Cannot reach the LeafGuard server. Please check that the backend is running.");
  }

  if (!res.ok) {
    let detail = "Something went wrong. Please try again.";
    try {
      detail = (await res.json()).detail ?? detail;
    } catch {
      /* keep default text */
    }
    const kind = res.status === 413 ? "too_large" : res.status === 400 || res.status === 415 ? "bad_file" : "server";
    throw new ApiError(kind, detail);
  }
  return res.json();
}

export function formatSize(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
