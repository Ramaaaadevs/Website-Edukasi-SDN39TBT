"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, Trash2, X, PenTool } from "lucide-react";

const WARNA = [
  { label: "Biru", value: "#1d4ed8" },
  { label: "Merah", value: "#dc2626" },
  { label: "Hitam", value: "#1f2937" },
];

export default function ScratchpadModal({ isOpen, onClose, title = "Papan Corat-Coret" }) {
  const dialogRef = useRef(null);
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);

  const [warna, setWarna] = useState("#1d4ed8");
  const [modeHapus, setModeHapus] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
      // Siapkan ukuran canvas mengikuti area tampil
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(300, Math.floor(rect.width * dpr));
        const h = Math.max(220, Math.floor(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.scale(dpr, dpr);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastPointRef.current = getPoint(e);
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const next = getPoint(e);
    const prev = lastPointRef.current || next;

    ctx.save();
    if (modeHapus) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 24;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = warna;
      ctx.lineWidth = 4;
    }
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = next;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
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
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto w-[95vw] max-w-4xl rounded-3xl bg-white p-0 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm border-4 border-blue-100"
    >
      <div className="flex flex-col h-[75vh] max-h-[680px]">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-blue-50 border-b border-blue-100 rounded-t-3xl">
          <div className="flex items-center gap-2 font-black text-blue-900 text-base">
            <PenTool size={18} />
            <span>{title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {WARNA.map((w) => (
              <button
                key={w.value}
                type="button"
                aria-label={`Pilih warna ${w.label}`}
                onClick={() => {
                  setWarna(w.value);
                  setModeHapus(false);
                }}
                className={`w-9 h-9 rounded-full border-2 transition cursor-pointer ${
                  !modeHapus && warna === w.value
                    ? "border-yellow-400 scale-110 ring-2 ring-yellow-200"
                    : "border-white shadow-sm"
                }`}
                style={{ backgroundColor: w.value }}
              />
            ))}

            <button
              type="button"
              onClick={() => setModeHapus((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-sm cursor-pointer transition border ${
                modeHapus
                  ? "bg-yellow-400 text-blue-950 border-yellow-500"
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"
              }`}
            >
              <Eraser size={16} /> Hapus
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-sm bg-white text-red-600 border border-red-200 hover:bg-red-50 cursor-pointer transition"
            >
              <Trash2 size={16} /> Bersihkan
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup papan corat-coret"
              className="flex items-center gap-1 px-3 py-2 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 cursor-pointer transition"
            >
              <X size={18} /> Tutup
            </button>
          </div>
        </div>

        {/* Kanvas Kotak-Kotak Ringan */}
        <div
          className="relative flex-1 bg-white rounded-b-3xl overflow-hidden"
          style={{
            backgroundImage:
              "linear-gradient(to right, #eff6ff 1px, transparent 1px), linear-gradient(to bottom, #eff6ff 1px, transparent 1px)",
            backgroundSize: "28px 28px",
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
          <p className="pointer-events-none select-none absolute bottom-2 right-3 text-xs font-bold text-gray-300">
            Tulis langsung dengan jari, stylus, atau mouse
          </p>
        </div>
      </div>
    </dialog>
  );
}
