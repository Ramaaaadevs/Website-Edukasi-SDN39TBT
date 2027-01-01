"use client";

import { Trophy, RotateCcw, Settings, FileText, ChevronDown, ChevronUp, Zap } from "lucide-react";

import { useState } from "react";

const CONFETTI_ITEMS = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 4.3 + (i % 3) * 1.4) % 98}%`,
  delay: `${(i % 8) * 0.14}s`,
  duration: `${2.3 + (i % 5) * 0.35}s`,
  color: ["#facc15", "#2563eb", "#dc2626", "#16a34a", "#f97316", "#8b5cf6"][i % 6],
  size: i % 3 === 0 ? 11 : 8,
  round: i % 4 === 0,
}));

function formatDetik(detik) {
  if (detik === null || detik === undefined) return "-";
  const m = Math.floor(detik / 60);
  const s = detik % 60;
  return m > 0 ? `${m}m ${s}d` : `${s}d`;
}

export default function BereguResultView({
  tim,
  soalList,
  isBalapan,
  onPlayAgain,
  onBackSetup,
}) {
  const [showPembahasan, setShowPembahasan] = useState(false);
  const [tapCount, setTapCount] = useState(0);

  const ranking = [...tim].sort((a, b) => {
    if (b.skor !== a.skor) return b.skor - a.skor;
    if (b.benar !== a.benar) return b.benar - a.benar;
    if (a.waktuSelesai !== null && b.waktuSelesai !== null) {
      return a.waktuSelesai - b.waktuSelesai;
    }
    return 0;
  });

  const top = ranking[0];
  const second = ranking[1];
  const isSeri =
    ranking.length > 1 &&
    top.skor === second.skor &&
    (!isBalapan || top.waktuSelesai === second.waktuSelesai);

  // Cari tim tercepat di mode Lomba Cepat
  const withTime = ranking.filter((t) => t.waktuSelesai !== null);
  const minTime = withTime.length > 0 ? Math.min(...withTime.map((t) => t.waktuSelesai)) : null;

  // Urutan visual podium: untuk 2 tim [2, 1], untuk 3 tim [2, 1, 3], untuk 4 tim [2, 1, 3] + baris 4
  const podiumOrder =
    ranking.length === 2
      ? [ranking[1], ranking[0]]
      : [ranking[1], ranking[0], ranking[2]].filter(Boolean);

  const totalSoal = soalList.length || 1;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans flex flex-col items-center justify-center relative overflow-hidden">
      {/* Konfeti CSS otomatis (tanpa library eksternal) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-screen overflow-hidden z-0"
      >
        {CONFETTI_ITEMS.map((c, idx) => (
          <span
            key={idx}
            className="anim-confetti absolute top-0 block"
            style={{
              left: c.left,
              width: `${c.size}px`,
              height: `${c.size * (c.round ? 1 : 0.6)}px`,
              borderRadius: c.round ? "9999px" : "2px",
              backgroundColor: c.color,
              animation: `confettiFall ${c.duration} ease-in ${c.delay} infinite`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-3xl w-full space-y-5">
        {/* KARTU UTAMA PODIUM */}
        <div className="bg-white rounded-3xl border-2 border-gray-200 shadow-lg p-6 md:p-9 text-center">
          {/* PIALA INTERAKTIF (BISA DI-TAP) */}
          <div className="relative w-32 h-32 mx-auto mb-3 flex items-center justify-center">
            {/* Sinar berputar lembut di belakang piala */}
            <div
              aria-hidden="true"
              className="anim-rays pointer-events-none absolute inset-0 rounded-full"
              style={{
                background:
                  "repeating-conic-gradient(from 0deg, rgba(250,204,21,0.32) 0deg 14deg, transparent 14deg 30deg)",
                maskImage: "radial-gradient(circle, black 40%, transparent 72%)",
                WebkitMaskImage: "radial-gradient(circle, black 40%, transparent 72%)",
                animation: "raysSpin 14s linear infinite",
              }}
            />

            {/* Bintang berkelip di sekitar piala */}
            <span
              aria-hidden="true"
              className="anim-sparkle pointer-events-none absolute top-1 left-2 text-lg"
              style={{ color: "#f59e0b", animation: "sparkleTwinkle 1.8s ease-in-out infinite" }}
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className="anim-sparkle pointer-events-none absolute top-3 right-1 text-base"
              style={{ color: "#2563eb", animation: "sparkleTwinkle 2.1s ease-in-out 0.5s infinite" }}
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className="anim-sparkle pointer-events-none absolute bottom-3 left-3 text-sm"
              style={{ color: "#ef4444", animation: "sparkleTwinkle 1.6s ease-in-out 0.9s infinite" }}
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className="anim-sparkle pointer-events-none absolute bottom-2 right-4 text-base"
              style={{ color: "#16a34a", animation: "sparkleTwinkle 2s ease-in-out 0.3s infinite" }}
            >
              ✦
            </span>

            <button
              key={tapCount}
              type="button"
              onClick={() => setTapCount((c) => c + 1)}
              aria-label="Sentuh piala untuk merayakan"
              title="Sentuh piala!"
              className="anim-trophy relative w-22 h-22 rounded-full flex items-center justify-center border-4 cursor-pointer active:scale-90 transition"
              style={{
                background: "linear-gradient(145deg, #fef08a 0%, #facc15 65%, #f59e0b 100%)",
                borderColor: "#ffffff",
                color: "#713f12",
                boxShadow: "0 10px 24px rgba(245, 158, 11, 0.4), inset 0 2px 4px rgba(255,255,255,0.7)",
                animation:
                  tapCount > 0
                    ? "trophyPop 0.45s ease-out both, trophyFloat 2.6s ease-in-out 0.45s infinite"
                    : "trophyPop 0.55s ease-out both, trophyFloat 2.6s ease-in-out 0.55s infinite",
              }}
            >
              <Trophy size={44} strokeWidth={2.4} />
            </button>
          </div>

          <div className="mb-2">
            <span
              style={
                isSeri
                  ? { backgroundColor: "#e0f2fe", color: "#0369a1", borderColor: "#7dd3fc" }
                  : { backgroundColor: top?.tema.hex, color: "#ffffff", borderColor: top?.tema.hex }
              }
              className="inline-block px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-sm"
            >
              {isSeri ? "Pertandingan Seri" : "Pemenang Utama"}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-black text-[#2E2856] mb-1">
            {isSeri ? "Hasil Seri!" : `Juara: ${top?.nama}!`}
          </h1>
          <p className="text-gray-500 font-medium mb-8">
            {isSeri
              ? `Skor sama kuat di ${top?.skor} poin.`
              : `Berhasil meraih ${top?.skor} poin${isBalapan && top?.waktuSelesai !== null ? ` dalam ${formatDetik(top.waktuSelesai)}` : ""}.`}
          </p>

          {/* PODIUM BERTINGKAT */}
          <div className="flex items-end justify-center gap-3 md:gap-5 mb-8 px-2">
            {podiumOrder.map((t) => {
              const rankIdx = ranking.findIndex((r) => r.id === t.id);
              const isFirst = rankIdx === 0;
              const isSecond = rankIdx === 1;
              const barHeight = isFirst ? 156 : isSecond ? 112 : 84;
              const podiumColor = isFirst ? "#facc15" : isSecond ? "#cbd5e1" : "#fdba74";
              const podiumBorder = isFirst ? "#ca8a04" : isSecond ? "#64748b" : "#c2410c";
              const podiumText = isFirst ? "#713f12" : isSecond ? "#334155" : "#7c2d12";

              return (
                <div
                  key={t.id}
                  className="flex flex-col items-center flex-1 max-w-[180px]"
                >
                  {/* Nama + badge di atas podium */}
                  <div className="mb-2 text-center w-full">
                    <span
                      style={{ backgroundColor: t.tema.hex, color: "#ffffff" }}
                      className="inline-block px-3 py-1 rounded-full text-xs md:text-sm font-black truncate max-w-full shadow-sm"
                    >
                      {t.nama}
                    </span>
                    <div className="text-2xl md:text-3xl font-black text-[#2E2856] mt-1 leading-none">
                      {t.skor}
                    </div>
                    <div className="text-[11px] font-bold text-gray-400">poin</div>
                  </div>

                  {/* Balok podium */}
                  <div
                    className="anim-podium w-full rounded-t-2xl border-2 border-b-0 flex flex-col items-center justify-center shadow-inner"
                    style={{
                      height: `${barHeight}px`,
                      backgroundColor: podiumColor,
                      borderColor: podiumBorder,
                      color: podiumText,
                      transformOrigin: "bottom",
                      animation: `podiumRise 0.55s ease-out ${rankIdx * 0.1}s both`,
                    }}
                  >
                    <span className="text-3xl md:text-4xl font-black leading-none">
                      #{rankIdx + 1}
                    </span>
                    {isFirst && (
                      <span className="text-[11px] font-black uppercase tracking-wider mt-1">
                        Juara
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* DETAIL STATISTIK SETIAP TIM */}
          <div className="space-y-2.5 mb-7 text-left">
            {ranking.map((t, i) => {
              const akurasi = Math.round((t.benar / totalSoal) * 100);
              const isTercepat = isBalapan && minTime !== null && t.waktuSelesai === minTime;
              return (
                <div
                  key={t.id}
                  style={{ backgroundColor: t.tema.bg, borderColor: t.tema.border }}
                  className="p-3.5 rounded-2xl border-2 flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: t.tema.hex, color: "#ffffff" }}
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shrink-0"
                      >
                        {i + 1}
                      </span>
                      <span className="font-black text-gray-900 truncate">{t.nama}</span>
                      {isTercepat && (
                        <span
                          style={{ backgroundColor: "#e0f2fe", color: "#0369a1", borderColor: "#7dd3fc" }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border shrink-0"
                        >
                          <Zap size={12} /> Tercepat
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-gray-700 shrink-0">
                      <span className="text-green-700">✓ {t.benar}</span>
                      {" • "}
                      <span className="text-red-600">✗ {t.salah}</span>
                      {isBalapan && t.waktuSelesai !== null ? ` • ${formatDetik(t.waktuSelesai)}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2.5 rounded-full bg-white border border-black/10 overflow-hidden">
                      <div
                        style={{
                          width: `${akurasi}%`,
                          backgroundColor: t.tema.hex,
                          transition: "width 0.6s ease",
                        }}
                        className="h-full rounded-full"
                      />
                    </div>
                    <span className="text-xs font-black text-gray-600 w-10 text-right">
                      {akurasi}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* TOMBOL AKSI 3D/TACTILE ALA 60KUIZ */}
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={onPlayAgain}
              style={{ backgroundColor: "#facc15", borderBottomColor: "#ca8a04", color: "#172554" }}
              className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 font-black py-3.5 px-6 rounded-2xl border-b-4 hover:brightness-95 active:border-b-0 active:translate-y-0.5 transition cursor-pointer"
            >
              <RotateCcw size={18} /> Main Lagi
            </button>

            <button
              type="button"
              onClick={() => setShowPembahasan((prev) => !prev)}
              style={{ backgroundColor: "#2563eb", borderBottomColor: "#1d4ed8", color: "#ffffff" }}
              className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 font-black py-3.5 px-6 rounded-2xl border-b-4 hover:brightness-95 active:border-b-0 active:translate-y-0.5 transition cursor-pointer"
            >
              <FileText size={18} />
              <span>Pembahasan</span>
              {showPembahasan ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            <button
              type="button"
              onClick={onBackSetup}
              style={{ backgroundColor: "#f1f5f9", borderBottomColor: "#cbd5e1", color: "#334155" }}
              className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 font-bold py-3.5 px-6 rounded-2xl border-b-4 hover:bg-gray-200 active:border-b-0 active:translate-y-0.5 transition cursor-pointer"
            >
              <Settings size={18} /> Pengaturan
            </button>
          </div>
        </div>

        {/* PANEL PEMBAHASAN INTERAKTIF */}
        {showPembahasan && (
          <div className="bg-white rounded-3xl border-2 border-gray-200 shadow-sm p-6 md:p-8 space-y-4">
            <h2 className="text-xl font-black text-[#2E2856]">
              Pembahasan {soalList.length} Soal
            </h2>
            <div className="space-y-3">
              {soalList.map((soal, idx) => {
                const kunci = soal["JAWABAN BENAR"];
                return (
                  <div
                    key={soal.id ?? idx}
                    className="p-4 rounded-2xl border border-gray-200 bg-gray-50"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        style={{ backgroundColor: "#2563eb", color: "#ffffff" }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0 mt-0.5"
                      >
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[#2E2856] whitespace-pre-line mb-2">
                          {soal.PERTANYAAN}
                        </p>
                        <p
                          style={{ backgroundColor: "#dcfce7", color: "#14532d", borderColor: "#86efac" }}
                          className="inline-block text-sm font-bold px-3 py-1 rounded-lg border mb-2"
                        >
                          Jawaban: {kunci}. {soal[kunci]}
                        </p>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {soal.PEMBAHASAN || "Jawaban benar sesuai kunci di atas."}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
