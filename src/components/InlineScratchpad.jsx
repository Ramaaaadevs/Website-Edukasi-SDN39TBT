"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, Trash2, X } from "lucide-react";

export default function InlineScratchpad({ accentColor = "#2563eb", onClose }) {
  const canvasRef = useRef(null);
  const strokesRef = useRef(new Map()); // dukung multi-touch per pointerId!
  const [modeHapus, setModeHapus] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, Math.floor(rect.width * dpr));
      const h = Math.max(140, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.scale(dpr, dpr);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const getPoint = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.stopPropagation();
    canvas.setPointerCapture(e.pointerId);
    strokesRef.current.set(e.pointerId, getPoint(e));
  };

  const handlePointerMove = (e) => {
    const prev = strokesRef.current.get(e.pointerId);
    if (!prev) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.stopPropagation();
    const ctx = canvas.getContext("2d");
    const next = getPoint(e);

    ctx.save();
    if (modeHapus) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 22;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 3.5;
    }
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    ctx.restore();

    strokesRef.current.set(e.pointerId, next);
  };

  const handlePointerUp = (e) => {
    strokesRef.current.delete(e.pointerId);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  };

  return (
    <div
      style={{ borderColor: accentColor }}
      className="flex flex-col rounded-xl border-2 bg-white overflow-hidden min-h-[180px] flex-1"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-gray-50 border-b border-gray-200">
        <span className="text-xs font-extrabold text-gray-500 uppercase tracking-wide">
          Coret-coret
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setModeHapus((prev) => !prev)}
            style={
              modeHapus
                ? { backgroundColor: "#facc15", color: "#172554", borderColor: "#ca8a04" }
                : { backgroundColor: "#ffffff", color: "#334155", borderColor: "#cbd5e1" }
            }
            className="px-2 py-1 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Eraser size={13} /> Hapus
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-2 py-1 rounded-lg border border-red-200 bg-white text-red-600 text-xs font-bold flex items-center gap-1 cursor-pointer hover:bg-red-50"
          >
            <Trash2 size={13} /> Bersih
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup corat-coret"
              className="p-1 rounded-lg border border-gray-200 bg-white text-gray-600 cursor-pointer hover:bg-gray-100"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div
        className="relative flex-1 min-h-[150px]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #eff6ff 1px, transparent 1px), linear-gradient(to bottom, #eff6ff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full touch-none cursor-crosshair block"
        />
      </div>
    </div>
  );
}
