"use client";

// ============================================================================
// Signature Pad Component - Canvas-based signature capture
// ============================================================================

import { useRef, useState, useCallback, useEffect } from "react";
import { RotateCw, Check, PenTool } from "lucide-react";
import { useTranslations } from "next-intl";
import type { SignatureOptions } from "@/types/pod";

interface SignaturePadProps {
  onCapture: (signatureBase64: string) => void;
  onCancel?: () => void;
  value?: string | null;
  options?: SignatureOptions;
}

const DEFAULT_OPTIONS: Required<SignatureOptions> = {
  penColor: "#000000",
  backgroundColor: "#ffffff",
  minWidth: 1,
  maxWidth: 3,
  throttle: 16, // ~60fps
};

interface Point {
  x: number;
  y: number;
  pressure?: number;
}

export function SignaturePad({ onCapture, onCancel, value, options }: SignaturePadProps) {
  const t = useTranslations("pod.signature");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(!!value);
  const [preview, setPreview] = useState<string | null>(value ?? null);
  const lastPointRef = useRef<Point | null>(null);
  const lastTimeRef = useRef<number>(0);

  const config = { ...DEFAULT_OPTIONS, ...options };

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.fillStyle = config.backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Restore signature if exists
        if (preview) {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0, rect.width, rect.height);
          };
          img.src = preview;
        }
      }
    };

    updateCanvasSize();

    // Handle resize
    const resizeObserver = new ResizeObserver(updateCanvasSize);
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
    };
  }, [config.backgroundColor, preview]);

  // Get point from event
  const getPointFromEvent = useCallback(
    (e: React.MouseEvent | React.TouchEvent): Point => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };

      const rect = canvas.getBoundingClientRect();
      const clientX = "touches" in e ? e.touches[0]?.clientX ?? 0 : e.clientX;
      const clientY = "touches" in e ? e.touches[0]?.clientY ?? 0 : e.clientY;

      // Touch pressure is not reliably available, default to 1
      const pressure = "touches" in e ? 1 : 1;

      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
        pressure,
      };
    },
    []
  );

  // Draw line between points
  const drawLine = useCallback(
    (from: Point, to: Point) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!ctx) return;

      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);

      // Variable line width based on pressure
      const pressure = to.pressure ?? 1;
      const width = config.minWidth + (config.maxWidth - config.minWidth) * pressure;
      ctx.lineWidth = width;

      ctx.strokeStyle = config.penColor;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    },
    [config.maxWidth, config.minWidth, config.penColor]
  );

  // Start drawing
  const startDrawing = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      setIsDrawing(true);
      const point = getPointFromEvent(e);
      lastPointRef.current = point;
      lastTimeRef.current = Date.now();
    },
    [getPointFromEvent]
  );

  // Continue drawing
  const draw = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawing) return;

      e.preventDefault();

      // Throttle for performance
      const now = Date.now();
      if (now - lastTimeRef.current < config.throttle) return;
      lastTimeRef.current = now;

      const point = getPointFromEvent(e);
      if (lastPointRef.current) {
        drawLine(lastPointRef.current, point);
      }
      lastPointRef.current = point;
      setHasSignature(true);
    },
    [isDrawing, config.throttle, getPointFromEvent, drawLine]
  );

  // Stop drawing
  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
    lastPointRef.current = null;
  }, []);

  // Clear signature
  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;

    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    setPreview(null);
  }, [config.backgroundColor]);

  // Confirm signature
  const confirm = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !hasSignature) return;

    // Convert to base64
    const base64 = canvas.toDataURL("image/png");
    setPreview(base64);
    onCapture(base64);
  }, [hasSignature, onCapture]);

  // Touch event handlers (prevent scrolling)
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      startDrawing(e);
    },
    [startDrawing]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      draw(e);
    },
    [draw]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      stopDrawing();
    },
    [stopDrawing]
  );

  return (
    <div className="space-y-4">
      {/* Signature Canvas Container */}
      <div
        ref={containerRef}
        className="relative h-64 overflow-hidden rounded-lg border-2 border-gray-300 bg-white"
      >
        <canvas
          ref={canvasRef}
          className="touch-none cursor-crosshair"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />

        {/* Placeholder text */}
        {!hasSignature && !preview && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <PenTool className="h-12 w-12" />
              <p className="text-sm">{t("placeholder")}</p>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={clear}
          disabled={!hasSignature && !preview}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCw className="h-5 w-5" />
          {t("clear")}
        </button>
        <button
          onClick={confirm}
          disabled={!hasSignature}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check className="h-5 w-5" />
          {t("confirm")}
        </button>
      </div>

      {/* Cancel Button */}
      {onCancel && (
        <button
          onClick={onCancel}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-700 hover:bg-gray-50"
        >
          {t("cancel")}
        </button>
      )}

      {/* Instructions */}
      <p className="text-center text-sm text-gray-500">{t("instructions")}</p>
    </div>
  );
}
