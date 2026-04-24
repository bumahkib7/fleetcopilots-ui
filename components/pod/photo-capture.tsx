"use client";

// ============================================================================
// Photo Capture Component - Camera and File Upload for POD
// ============================================================================

import { useRef, useState, useCallback } from "react";
import { Camera, Upload, RotateCw, X, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PhotoCaptureOptions } from "@/types/pod";

interface PhotoCaptureProps {
  onCapture: (photoBase64: string) => void;
  onCancel?: () => void;
  value?: string | null;
  options?: PhotoCaptureOptions;
}

const DEFAULT_OPTIONS: Required<PhotoCaptureOptions> = {
  maxWidth: 1920,
  maxHeight: 1080,
  quality: 0.85,
  format: "image/jpeg",
};

export function PhotoCapture({ onCapture, onCancel, value, options }: PhotoCaptureProps) {
  const t = useTranslations("pod.photo");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"idle" | "camera" | "preview">(value ? "preview" : "idle");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(value ?? null);
  const [error, setError] = useState<string | null>(null);

  const config = { ...DEFAULT_OPTIONS, ...options };

  // Start camera stream
  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment", // Prefer back camera on mobile
          width: { ideal: config.maxWidth },
          height: { ideal: config.maxHeight },
        },
      });

      setStream(mediaStream);
      setMode("camera");

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError(t("cameraError"));
      console.error("Camera access error:", err);
    }
  }, [config.maxHeight, config.maxWidth, t]);

  // Stop camera stream
  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setMode(capturedPhoto ? "preview" : "idle");
  }, [stream, capturedPhoto]);

  // Compress and convert image to base64
  const compressImage = useCallback(
    (
      canvas: HTMLCanvasElement,
      sourceWidth: number,
      sourceHeight: number
    ): Promise<string> => {
      return new Promise((resolve) => {
        // Calculate scaled dimensions
        let targetWidth = sourceWidth;
        let targetHeight = sourceHeight;

        if (sourceWidth > config.maxWidth || sourceHeight > config.maxHeight) {
          const ratio = Math.min(config.maxWidth / sourceWidth, config.maxHeight / sourceHeight);
          targetWidth = Math.floor(sourceWidth * ratio);
          targetHeight = Math.floor(sourceHeight * ratio);
        }

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const base64 = canvas.toDataURL(config.format, config.quality);
        resolve(base64);
      });
    },
    [config.format, config.maxHeight, config.maxWidth, config.quality]
  );

  // Capture photo from camera
  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    // Draw video frame to canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    // Compress and get base64
    const base64 = await compressImage(canvas, video.videoWidth, video.videoHeight);

    setCapturedPhoto(base64);
    stopCamera();
    setMode("preview");
  }, [compressImage, stopCamera]);

  // Handle file upload
  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Validate file type
      if (!file.type.startsWith("image/")) {
        setError(t("invalidFileType"));
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError(t("fileTooLarge"));
        return;
      }

      setError(null);

      const reader = new FileReader();
      reader.onload = async (event) => {
        const img = new Image();
        img.onload = async () => {
          const canvas = canvasRef.current;
          if (!canvas) return;

          const ctx = canvas.getContext("2d");
          if (!ctx) return;

          // Draw and compress
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);

          const base64 = await compressImage(canvas, img.width, img.height);
          setCapturedPhoto(base64);
          setMode("preview");
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    },
    [compressImage, t]
  );

  // Confirm and submit photo
  const confirmPhoto = useCallback(() => {
    if (capturedPhoto) {
      onCapture(capturedPhoto);
    }
  }, [capturedPhoto, onCapture]);

  // Retake photo
  const retake = useCallback(() => {
    setCapturedPhoto(null);
    setMode("idle");
    setError(null);
  }, []);

  // Cleanup on unmount
  useCallback(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className="space-y-4">
      {/* Hidden canvas for image processing */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Camera View */}
      {mode === "camera" && (
        <div className="relative aspect-video overflow-hidden rounded-lg bg-gray-900">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-4 bg-gradient-to-t from-black/60 to-transparent p-6">
            <button
              onClick={stopCamera}
              className="rounded-full bg-white/20 p-3 text-white backdrop-blur-sm hover:bg-white/30"
            >
              <X className="h-6 w-6" />
            </button>
            <button
              onClick={capturePhoto}
              className="rounded-full bg-white p-4 text-gray-900 shadow-lg hover:bg-gray-100"
            >
              <Camera className="h-8 w-8" />
            </button>
          </div>
        </div>
      )}

      {/* Preview Mode */}
      {mode === "preview" && capturedPhoto && (
        <div className="space-y-4">
          <div className="relative aspect-video overflow-hidden rounded-lg bg-gray-100">
            <img
              src={capturedPhoto}
              alt={t("preview")}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={retake}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-700 hover:bg-gray-50"
            >
              <RotateCw className="h-5 w-5" />
              {t("retake")}
            </button>
            <button
              onClick={confirmPhoto}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-white hover:bg-blue-700"
            >
              <Check className="h-5 w-5" />
              {t("confirm")}
            </button>
          </div>
        </div>
      )}

      {/* Idle Mode - Initial Options */}
      {mode === "idle" && (
        <div className="space-y-3">
          <button
            onClick={startCamera}
            className="flex w-full items-center justify-center gap-3 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-gray-700 hover:border-blue-500 hover:bg-blue-50"
          >
            <Camera className="h-8 w-8" />
            <span className="text-lg font-medium">{t("takePhoto")}</span>
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-gray-500">{t("or")}</span>
            </div>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-3 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-gray-700 hover:border-blue-500 hover:bg-blue-50"
          >
            <Upload className="h-8 w-8" />
            <span className="text-lg font-medium">{t("uploadPhoto")}</span>
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Cancel Button */}
      {onCancel && mode !== "camera" && (
        <button
          onClick={onCancel}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-700 hover:bg-gray-50"
        >
          {t("cancel")}
        </button>
      )}
    </div>
  );
}
