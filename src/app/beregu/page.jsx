"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  PenTool,
  Volume2,
  VolumeX,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  Minus,
} from "lucide-react";

import ScratchpadModal from "@/components/ScratchpadModal";
import InlineScratchpad from "@/components/InlineScratchpad";
import BereguResultView from "@/components/BereguResultView";
import { speakEnglish, stopSpeaking } from "@/utils/englishSpeech";

import soalMtk from "@/data/mtk-kelas5-pecahan.json";
import soalIpa from "@/data/soalIpa.json";
import soalBing from "@/data/bing-kelas5-greeting.json";
import soalKomputer from "@/data/komputer.json";
import soalRandom from "@/data/random.json";

const MAPEL_LIST = [
  { slug: "random", label: "Campuran", data: soalRandom },
  { slug: "matematika", label: "Matematika", data: soalMtk },
  { slug: "ipa", label: "IPA", data: soalIpa },
  { slug: "bahasa-inggris", label: "B. Inggris", data: soalBing },
  { slug: "komputer", label: "Komputer", data: soalKomputer },
];

const TEMA_TIM = [
  { nama: "Tim Merah", hex: "#dc2626", bg: "#fef2f2", bgActive: "#fee2e2", border: "#fca5a5" },
  { nama: "Tim Biru", hex: "#2563eb", bg: "#eff6ff", bgActive: "#dbeafe", border: "#93c5fd" },
  { nama: "Tim Hijau", hex: "#16a34a", bg: "#f0fdf4", bgActive: "#dcfce7", border: "#86efac" },
  { nama: "Tim Kuning", hex: "#ca8a04", bg: "#fefce8", bgActive: "#fef9c3", border: "#fde047" },
];

const POIN_BENAR = 10;

function normalisasiSoal(rawData) {
  return rawData.map((item, idx) => ({
    id: item["ID SOAL"] || item.id || idx + 1,
    PERTANYAAN: item.PERTANYAAN || item.pertanyaan || "",
    A: item.A ?? item.a ?? "",
    B: item.B ?? item.b ?? "",
    C: item.C ?? item.c ?? "",
    D: item.D ?? item.d ?? "",
    "JAWABAN BENAR": item["JAWABAN BENAR"] || item.kunciJawaban || "A",
    PEMBAHASAN: item.PEMBAHASAN || item.pembahasan || "",
    gambar: item.gambar || item.GAMBAR || null,
  }));
}

// Acak urutan pilihan A/B/C/D per soal (aman untuk soal yang tidak merujuk huruf lain).
// avoidKey memastikan posisi jawaban benar berbeda dari tim sebelah (anti-contek).
function acakOpsiSoal(soal, avoidKey = null) {
  const keys = ["A", "B", "C", "D"];
  const rawOptions = keys.map((k) => String(soal[k] ?? ""));
  const hasLetterRef = rawOptions.some((txt) =>
    /semua benar|keduanya|\b[a-d]\s*(dan|,|&)\s*[a-d]\b/i.test(txt)
  );
  if (hasLetterRef) return soal;

  const items = keys.map((k) => ({
    val: soal[k],
    isCorrect: k === soal["JAWABAN BENAR"],
  }));

  let best = items;
  for (let attempt = 0; attempt < 8; attempt++) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const newCorrectKey = keys[shuffled.findIndex((it) => it.isCorrect)];
    best = shuffled;
    if (!avoidKey || newCorrectKey !== avoidKey) break;
  }

  const out = { ...soal };
  keys.forEach((k, i) => {
    out[k] = best[i].val;
    if (best[i].isCorrect) out["JAWABAN BENAR"] = k;
  });
  return out;
}

function formatDetik(detik) {
  if (detik === null || detik === undefined) return "-";
  const m = Math.floor(detik / 60);
  const s = detik % 60;
  return m > 0 ? `${m}m ${s}d` : `${s}d`;
}

export default function HalamanKuisBeregu() {
  const [phase, setPhase] = useState("setup"); // "setup" | "main" | "selesai"

  // SETUP STATE
  const [modeMain, setModeMain] = useState("bergantian"); // "bergantian" | "belah" | "balapan"
  const [mapelSlug, setMapelSlug] = useState("random");
  const [jumlahTim, setJumlahTim] = useState(2);
  const [namaTim, setNamaTim] = useState(TEMA_TIM.map((t) => t.nama));
  const [jumlahSoal, setJumlahSoal] = useState(10);
  const [detikPerSoal, setDetikPerSoal] = useState(30); // untuk balapan: dipakai sbg timer total (0 = off, else x3/total)

  // GAME STATE (UMUM)
  const [soalList, setSoalList] = useState([]);
  const [soalPerTim, setSoalPerTim] = useState([]); // Pilihan A/B/C/D teracak independen per tim
  const [indexSoal, setIndexSoal] = useState(0);
  const [tim, setTim] = useState([]);
  const [waktuHabis, setWaktuHabis] = useState(false);
  const [sisaWaktu, setSisaWaktu] = useState(30);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [waktuBerjalan, setWaktuBerjalan] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);

  // GAME STATE (MODE BERGANTIAN)
  const [giliran, setGiliran] = useState(0);
  const [jawabanTerpilih, setJawabanTerpilih] = useState(null);

  // GAME STATE (MODE LAYAR BELAH 1 SOAL)
  const [pilihanTim, setPilihanTim] = useState({});
  const [pemenangRonde, setPemenangRonde] = useState(null);

  // GAME STATE (MODE BALAPAN SOAL MANDIRI)
  const [balapanState, setBalapanState] = useState([
    { index: 0, feedback: null, dipilih: null, selesai: false, waktuSelesai: null },
    { index: 0, feedback: null, dipilih: null, selesai: false, waktuSelesai: null },
  ]);
  const [scratchpadTim, setScratchpadTim] = useState({ 0: false, 1: false });
  const balapanTimersRef = useRef([]);
  const waktuBerjalanRef = useRef(0);
  // Refs sinkron untuk multi-touch bersamaan (agar dua jari di milidetik yang sama tidak saling menimpa / delay)
  const belahRef = useRef({ choices: {}, winner: null });
  const balapanLockRef = useRef([false, false]);
  const balapanIdxRef = useRef([0, 0]);
  const waktuHabisRef = useRef(false);
  // Lacak posisi awal tiap jari (pointerId) untuk membedakan tap asli vs geser scroll
  const pointerStartsRef = useRef(new Map());
  const TAP_MOVE_THRESHOLD = 12;

  const handleTapStart = (e, isDisabled) => {
    if (isDisabled) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointerStartsRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  const handleTapEnd = (e, onTap, isDisabled) => {
    const start = pointerStartsRef.current.get(e.pointerId);
    pointerStartsRef.current.delete(e.pointerId);
    if (isDisabled || !start) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) <= TAP_MOVE_THRESHOLD) {
      onTap();
    }
  };

  const handleTapCancel = (e) => {
    pointerStartsRef.current.delete(e.pointerId);
  };

  useEffect(() => {
    waktuHabisRef.current = waktuHabis;
  }, [waktuHabis]);

  useEffect(() => {
    waktuBerjalanRef.current = waktuBerjalan;
  }, [waktuBerjalan]);

  const isEnglish = mapelSlug === "bahasa-inggris";
  const isBelah = modeMain === "belah";
  const isBalapan = modeMain === "balapan";
  const isDual = isBelah || isBalapan;
  const soalAktif = soalList[indexSoal];
  const soalAktifBergantian = soalPerTim[0]?.[indexSoal] || soalAktif;

  const rondeSelesai = isBelah
    ? pemenangRonde !== null || waktuHabis
    : jawabanTerpilih !== null || waktuHabis;

  // Musik latar looping saat permainan berlangsung (semua mode Kuis Beregu)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (phase === "main" && !isMuted) {
      audio.volume = 0.18;
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [phase, isMuted]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMuted) {
      audio.volume = 0.18;
      audio.play().catch(() => {});
      setIsMuted(false);
    } else {
      audio.pause();
      setIsMuted(true);
    }
  };

  // Cleanup timer transisi balapan saat unmount
  useEffect(() => {
    return () => {
      balapanTimersRef.current.forEach((t) => clearTimeout(t));
      balapanTimersRef.current = [];
      stopSpeaking();
    };
  }, []);

  // Preload gambar soal berikutnya (mode bergantian & belah)
  useEffect(() => {
    if (phase !== "main" || isBalapan) return;
    const nextSoal = soalList[indexSoal + 1];
    if (nextSoal?.gambar) {
      const img = new window.Image();
      img.src = nextSoal.gambar;
    }
    return () => stopSpeaking();
  }, [phase, isBalapan, soalList, indexSoal]);

  // Timer per soal (mode bergantian & belah)
  useEffect(() => {
    if (phase !== "main" || isBalapan || detikPerSoal === 0 || rondeSelesai) return;
    const timer = setInterval(() => {
      setSisaWaktu((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setWaktuHabis(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, isBalapan, detikPerSoal, rondeSelesai, indexSoal]);

  // Stopwatch untuk mode balapan (untuk catatan waktu selesai tiap tim)
  useEffect(() => {
    if (phase !== "main" || !isBalapan) return;
    const timer = setInterval(() => {
      setWaktuBerjalan((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, isBalapan]);

  // Otomatis pindah ke podium jika kedua tim sudah selesai di mode balapan
  useEffect(() => {
    if (phase !== "main" || !isBalapan) return;
    if (balapanState.length === 2 && balapanState[0].selesai && balapanState[1].selesai) {
      const t = setTimeout(() => {
        stopSpeaking();
        setPhase("selesai");
      }, 500);
      return () => clearTimeout(t);
    }
  }, [phase, isBalapan, balapanState]);

  const handlePilihMode = (mode) => {
    setModeMain(mode);
    if (mode === "belah" || mode === "balapan") setJumlahTim(2);
  };

  const mulaiPermainan = () => {
    balapanTimersRef.current.forEach((t) => clearTimeout(t));
    balapanTimersRef.current = [];
    stopSpeaking();

    const selectedMapel = MAPEL_LIST.find((m) => m.slug === mapelSlug) || MAPEL_LIST[0];
    const pool = normalisasiSoal(selectedMapel.data).sort(() => 0.5 - Math.random());
    const chosen = pool.slice(0, Math.min(pool.length, jumlahSoal));
    const totalTimFinal = modeMain === "belah" || modeMain === "balapan" ? 2 : jumlahTim;

    // Acak urutan pilihan A/B/C/D per tim sehingga tim kiri & kanan berbeda posisi jawaban (anti-contek)
    const perTim = Array.from({ length: totalTimFinal }, () => []);
    if (totalTimFinal === 2 && (modeMain === "belah" || modeMain === "balapan")) {
      chosen.forEach((soal) => {
        const s0 = acakOpsiSoal(soal);
        const s1 = acakOpsiSoal(soal, s0["JAWABAN BENAR"]);
        perTim[0].push(s0);
        perTim[1].push(s1);
      });
    } else {
      chosen.forEach((soal) => {
        const s = acakOpsiSoal(soal);
        for (let tIdx = 0; tIdx < totalTimFinal; tIdx++) perTim[tIdx].push(s);
      });
    }

    const timBaru = Array.from({ length: totalTimFinal }, (_, i) => ({
      id: i,
      nama: (namaTim[i] || TEMA_TIM[i].nama).trim() || TEMA_TIM[i].nama,
      skor: 0,
      benar: 0,
      salah: 0,
      waktuSelesai: null,
      tema: TEMA_TIM[i],
    }));

    setSoalList(chosen);
    setSoalPerTim(perTim);
    setTim(timBaru);
    setIndexSoal(0);
    setGiliran(0);
    setJawabanTerpilih(null);
    setPilihanTim({});
    setPemenangRonde(null);
    setWaktuHabis(false);
    setSisaWaktu(detikPerSoal);
    setWaktuBerjalan(0);
    waktuBerjalanRef.current = 0;
    waktuHabisRef.current = false;
    belahRef.current = { choices: {}, winner: null };
    balapanLockRef.current = [false, false];
    balapanIdxRef.current = [0, 0];
    setBalapanState([
      { index: 0, feedback: null, dipilih: null, selesai: false, waktuSelesai: null },
      { index: 0, feedback: null, dipilih: null, selesai: false, waktuSelesai: null },
    ]);
    setScratchpadTim({ 0: false, 1: false });
    setPhase("main");
  };

  // Handler mode Bergantian
  const handleJawabBergantian = (opsi) => {
    if (rondeSelesai || !soalAktifBergantian) return;
    setJawabanTerpilih(opsi);

    if (opsi === soalAktifBergantian["JAWABAN BENAR"]) {
      setTim((prev) =>
        prev.map((t, idx) =>
          idx === giliran ? { ...t, skor: t.skor + POIN_BENAR, benar: t.benar + 1 } : t
        )
      );
    } else {
      setTim((prev) =>
        prev.map((t, idx) => (idx === giliran ? { ...t, salah: t.salah + 1 } : t))
      );
    }
  };

  // Handler mode Adu Cepat 1 Soal (Rebutan) — atomik dengan ref agar multi-touch bersamaan akurat
  const handleJawabBelah = (teamIdx, opsi) => {
    const soalTim = soalPerTim[teamIdx]?.[indexSoal] || soalAktif;
    if (
      !soalTim ||
      waktuHabisRef.current ||
      belahRef.current.winner !== null ||
      belahRef.current.choices[teamIdx] !== undefined
    ) {
      return;
    }

    belahRef.current.choices[teamIdx] = opsi;
    const snapshot = { ...belahRef.current.choices };
    setPilihanTim(snapshot);

    if (opsi === soalTim["JAWABAN BENAR"]) {
      belahRef.current.winner = teamIdx;
      setPemenangRonde(teamIdx);
      setTim((prev) =>
        prev.map((t, idx) =>
          idx === teamIdx ? { ...t, skor: t.skor + POIN_BENAR, benar: t.benar + 1 } : t
        )
      );
    } else {
      setTim((prev) =>
        prev.map((t, idx) => (idx === teamIdx ? { ...t, salah: t.salah + 1 } : t))
      );
      if (snapshot[0] !== undefined && snapshot[1] !== undefined) {
        belahRef.current.winner = "seri";
        setPemenangRonde("seri");
      }
    }
  };

  // Handler mode Balapan Soal — kunci per tim dengan ref agar kedua tim bisa tap bersamaan tanpa delay
  const handleJawabBalapan = (teamIdx, opsi) => {
    if (balapanLockRef.current[teamIdx]) return;
    const curIdx = balapanIdxRef.current[teamIdx];
    if (curIdx >= soalList.length) return;
    const soalTim = soalPerTim[teamIdx]?.[curIdx] || soalList[curIdx];
    if (!soalTim) return;

    balapanLockRef.current[teamIdx] = true;
    const isBenar = opsi === soalTim["JAWABAN BENAR"];

    setBalapanState((prev) =>
      prev.map((s, i) =>
        i === teamIdx
          ? { ...s, dipilih: opsi, feedback: isBenar ? "benar" : "salah" }
          : s
      )
    );

    if (isBenar) {
      setTim((prev) =>
        prev.map((t, i) =>
          i === teamIdx ? { ...t, skor: t.skor + POIN_BENAR, benar: t.benar + 1 } : t
        )
      );
    } else {
      setTim((prev) =>
        prev.map((t, i) => (i === teamIdx ? { ...t, salah: t.salah + 1 } : t))
      );
    }

    // Jeda singkat agar feedback terlihat: benar lebih cepat (350ms), salah sedikit lebih lama (750ms)
    const delay = isBenar ? 350 : 750;
    const tid = setTimeout(() => {
      const nextIdx = curIdx + 1;
      const done = nextIdx >= soalList.length;
      const finishTime = done ? waktuBerjalanRef.current : null;

      balapanIdxRef.current[teamIdx] = done ? curIdx : nextIdx;
      balapanLockRef.current[teamIdx] = done;

      if (done) {
        setTim((prev) =>
          prev.map((t, i) =>
            i === teamIdx ? { ...t, waktuSelesai: finishTime } : t
          )
        );
      }

      setBalapanState((prev) =>
        prev.map((s, i) =>
          i === teamIdx
            ? {
                index: done ? curIdx : nextIdx,
                feedback: null,
                dipilih: null,
                selesai: done,
                waktuSelesai: finishTime,
              }
            : s
        )
      );
    }, delay);

    balapanTimersRef.current.push(tid);
  };

  const ubahSkorManual = (idx, delta) => {
    setTim((prev) =>
      prev.map((t, i) => (i === idx ? { ...t, skor: Math.max(0, t.skor + delta) } : t))
    );
  };

  const handleLanjut = () => {
    stopSpeaking();
    if (indexSoal >= soalList.length - 1) {
      setPhase("selesai");
      return;
    }
    setIndexSoal((prev) => prev + 1);
    setGiliran((prev) => (prev + 1) % tim.length);
    setJawabanTerpilih(null);
    setPilihanTim({});
    setPemenangRonde(null);
    belahRef.current = { choices: {}, winner: null };
    waktuHabisRef.current = false;
    setWaktuHabis(false);
    setSisaWaktu(detikPerSoal);
  };

  // ==========================================
  // 1. LAYAR SETUP
  // ==========================================
  if (phase === "setup") {
    const jumlahTimTampil = isDual ? 2 : jumlahTim;

    return (
      <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <Link
              href="/ujian"
              className="inline-flex items-center text-gray-500 hover:text-blue-600 font-bold mb-4 transition"
            >
              <ChevronLeft size={20} /> Kembali ke Menu Ujian
            </Link>
            <h1 className="text-3xl md:text-4xl font-black text-[#2E2856]">
              Kuis Beregu
            </h1>
            <p className="text-gray-500 mt-1 text-base md:text-lg">
              Pilih mode main sesuai kebutuhan kelasmu.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8 space-y-7">
            {/* MODE PERMAINAN (3 OPSI RAPI) */}
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-500 mb-3">
                Mode Bermain
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    id: "bergantian",
                    judul: "Bergantian",
                    tag: "2–4 Tim",
                    desc: "Menjawab sesuai giliran. Soal bisa dilempar ke tim lain.",
                  },
                  {
                    id: "belah",
                    judul: "Rebutan",
                    tag: "2 Tim",
                    desc: "Satu soal barengan, siapa paling cepat menjawab benar dapat poin.",
                  },
                  {
                    id: "balapan",
                    judul: "Lomba Cepat",
                    tag: "2 Tim",
                    desc: "Mengerjakan semua soal barengan di layar masing-masing sampai selesai.",
                  },
                ].map((opt) => {
                  const active = modeMain === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePilihMode(opt.id)}
                      style={
                        active
                          ? { backgroundColor: "#eff6ff", borderColor: "#2563eb", color: "#1e3a8a" }
                          : { backgroundColor: "#f8fafc", borderColor: "#e2e8f0", color: "#475569" }
                      }
                      className="p-4 rounded-xl border-2 text-left transition cursor-pointer flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-black text-base">{opt.judul}</p>
                        <span
                          style={
                            active
                              ? { backgroundColor: "#2563eb", color: "#ffffff" }
                              : { backgroundColor: "#e2e8f0", color: "#475569" }
                          }
                          className="text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0"
                        >
                          {opt.tag}
                        </span>
                      </div>
                      <p className="text-xs font-medium opacity-85 leading-relaxed">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MATA PELAJARAN */}
            <div className="pt-6 border-t border-gray-100">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-500 mb-3">
                Mata Pelajaran
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {MAPEL_LIST.map((m, idx) => {
                  const active = mapelSlug === m.slug;
                  return (
                    <button
                      key={m.slug}
                      type="button"
                      onClick={() => setMapelSlug(m.slug)}
                      style={
                        active
                          ? { backgroundColor: "#2563eb", borderColor: "#1d4ed8", color: "#ffffff" }
                          : { backgroundColor: "#f8fafc", borderColor: "#e2e8f0", color: "#334155" }
                      }
                      className={`min-h-12 px-3 py-2.5 rounded-xl border-2 font-bold text-sm transition cursor-pointer active:scale-95 ${
                        idx === 0 ? "col-span-2 sm:col-span-1" : ""
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TIM */}
            <div className="pt-6 border-t border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-500">
                  Peserta / Tim
                </h2>
                {!isDual ? (
                  <div className="inline-flex bg-gray-100 p-1 rounded-xl border border-gray-200">
                    {[2, 3, 4].map((n) => {
                      const active = jumlahTim === n;
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setJumlahTim(n)}
                          style={
                            active
                              ? { backgroundColor: "#2563eb", color: "#ffffff" }
                              : { backgroundColor: "transparent", color: "#475569" }
                          }
                          className="px-4 py-1.5 min-h-9 rounded-lg font-bold text-sm transition cursor-pointer"
                        >
                          {n} Tim
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className="text-xs font-bold text-gray-400">
                    Khusus 2 tim (Kiri & Kanan)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Array.from({ length: jumlahTimTampil }, (_, i) => {
                  const tema = TEMA_TIM[i];
                  return (
                    <div
                      key={i}
                      style={{ backgroundColor: tema.bg, borderColor: tema.border }}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl border-2"
                    >
                      <span
                        style={{ backgroundColor: tema.hex, color: "#ffffff" }}
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shrink-0"
                      >
                        {isDual ? (i === 0 ? "L" : "R") : i + 1}
                      </span>
                      <input
                        type="text"
                        maxLength={24}
                        value={namaTim[i]}
                        aria-label={`Nama Tim ${i + 1}`}
                        onChange={(e) => {
                          const next = [...namaTim];
                          next[i] = e.target.value;
                          setNamaTim(next);
                        }}
                        className="w-full bg-white rounded-lg px-3 py-2 font-bold text-gray-800 border border-gray-200 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* JUMLAH SOAL & TIMER */}
            <div className={`grid grid-cols-1 ${isBalapan ? "" : "md:grid-cols-2"} gap-6 pt-6 border-t border-gray-100`}>
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-500 mb-3">
                  Jumlah Soal
                </h2>
                <div className="grid grid-cols-5 bg-gray-100 p-1 rounded-xl border border-gray-200 gap-1">
                  {[6, 10, 12, 16, 20].map((n) => {
                    const active = jumlahSoal === n;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setJumlahSoal(n)}
                        style={
                          active
                            ? { backgroundColor: "#2563eb", color: "#ffffff" }
                            : { backgroundColor: "transparent", color: "#475569" }
                        }
                        className="py-2.5 min-h-11 rounded-lg font-bold text-sm cursor-pointer transition"
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!isBalapan && (
                <div>
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-500 mb-3">
                    Timer per Soal
                  </h2>
                  <div className="grid grid-cols-5 bg-gray-100 p-1 rounded-xl border border-gray-200 gap-1">
                    {[
                      { val: 0, label: "Off" },
                      { val: 15, label: "15s" },
                      { val: 30, label: "30s" },
                      { val: 45, label: "45s" },
                      { val: 60, label: "60s" },
                    ].map((opt) => {
                      const active = detikPerSoal === opt.val;
                      return (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setDetikPerSoal(opt.val)}
                          style={
                            active
                              ? { backgroundColor: "#2563eb", color: "#ffffff" }
                              : { backgroundColor: "transparent", color: "#475569" }
                          }
                          className="py-2.5 min-h-11 rounded-lg font-bold text-sm cursor-pointer transition"
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-100">
              <p className="text-xs sm:text-sm text-gray-500 font-medium">
                {isBalapan
                  ? `Jawaban benar +${POIN_BENAR} poin & langsung lanjut. Jawaban salah diberi jeda sebentar supaya tidak asal pencet.`
                  : isBelah
                    ? `Tim pertama yang menjawab benar mendapat +${POIN_BENAR} poin. Jika salah, tim lawan masih bisa menjawab.`
                    : `Jawaban benar bernilai +${POIN_BENAR} poin.`}
              </p>
              <button
                type="button"
                onClick={mulaiPermainan}
                style={{ backgroundColor: "#facc15", borderBottomColor: "#ca8a04", color: "#172554" }}
                className="w-full sm:w-auto px-10 py-3.5 min-h-12 rounded-full font-black text-base border-b-4 hover:brightness-95 active:scale-95 transition cursor-pointer shrink-0"
              >
                Mulai Kuis
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. LAYAR PEMENANG INTERAKTIF
  // ==========================================
  if (phase === "selesai") {
    return (
      <BereguResultView
        tim={tim}
        soalList={soalList}
        isBalapan={isBalapan}
        onPlayAgain={mulaiPermainan}
        onBackSetup={() => setPhase("setup")}
      />
    );
  }

  // ==========================================
  // 3A. MODE BALAPAN SOAL (2 TIM MANDIRI)
  // ==========================================
  if (isBalapan) {
    const salahSatuSelesai = balapanState[0]?.selesai || balapanState[1]?.selesai;

    return (
      <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
        <audio ref={audioRef} src="/backsound.mp3" loop />
        {/* Header Balapan */}
        <div className="bg-white border-b border-gray-200 px-4 md:px-8 py-3 sticky top-0 z-20">
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  balapanTimersRef.current.forEach((t) => clearTimeout(t));
                  balapanTimersRef.current = [];
                  setPhase("setup");
                }}
                className="min-h-10 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft size={16} /> Keluar
              </button>
              <span className="font-black text-[#2E2856] text-sm md:text-base">
                Lomba Cepat {soalList.length} Soal
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMusic}
                className="min-h-10 min-w-10 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center cursor-pointer transition"
                title={isMuted ? "Putar Musik" : "Matikan Musik"}
                aria-label={isMuted ? "Putar Musik" : "Matikan Musik"}
              >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <div
                style={{ backgroundColor: "#eff6ff", borderColor: "#bfdbfe", color: "#1d4ed8" }}
                className="min-h-10 px-3.5 rounded-xl font-mono font-black text-sm md:text-base flex items-center gap-1.5 border"
              >
                <Clock size={16} /> {formatDetik(waktuBerjalan)}
              </div>
              {salahSatuSelesai && (
                <button
                  type="button"
                  onClick={() => setPhase("selesai")}
                  style={{ backgroundColor: "#00CBB8", color: "#ffffff" }}
                  className="min-h-10 px-4 rounded-xl font-bold text-sm cursor-pointer hover:brightness-95"
                >
                  Lihat Hasil
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 2 PANEL BALAPAN MANDIRI — DIPISAH LEBAR AGAR TIDAK NYONTEK & TIDAK BERSENGGOLAN */}
        <div className="md:hidden mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold text-center">
          Mode Lomba Cepat lebih nyaman di layar besar atau HP posisi miring (landscape).
        </div>
        <main className="relative flex-1 w-full px-4 md:px-8 py-4 md:py-6 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 lg:gap-28">
          {/* Garis pemisah tengah samar */}
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute top-6 bottom-6 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-gray-300"
          />

          {tim.map((t, teamIdx) => {
            const st = balapanState[teamIdx];
            const soalTim = soalPerTim[teamIdx]?.[st.index] || soalList[st.index];
            const progressPct = st.selesai
              ? 100
              : (st.index / Math.max(1, soalList.length)) * 100;
            const padTerbuka = Boolean(scratchpadTim[teamIdx]);

            return (
              <div
                key={t.id}
                style={{
                  backgroundColor: st.selesai ? "#f0fdf4" : t.tema.bg,
                  borderColor: st.selesai ? "#16a34a" : t.tema.border,
                }}
                className="rounded-2xl border-2 p-4 md:p-5 flex flex-col gap-3"
              >
                {/* Header Panel Tim */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      style={{ backgroundColor: t.tema.hex, color: "#ffffff" }}
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shrink-0"
                    >
                      {teamIdx === 0 ? "L" : "R"}
                    </span>
                    <div className="min-w-0">
                      <p className="font-black text-base md:text-lg text-gray-900 truncate leading-tight">
                        {t.nama}
                      </p>
                      <p className="text-xs font-bold text-gray-500">
                        {st.selesai
                          ? `Selesai dalam ${formatDetik(st.waktuSelesai)}`
                          : `Soal ${st.index + 1} / ${soalList.length}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {!st.selesai && (
                      <button
                        type="button"
                        onClick={() =>
                          setScratchpadTim((prev) => ({ ...prev, [teamIdx]: !prev[teamIdx] }))
                        }
                        style={
                          padTerbuka
                            ? { backgroundColor: t.tema.hex, borderColor: t.tema.hex, color: "#ffffff" }
                            : { backgroundColor: "#ffffff", borderColor: t.tema.border, color: t.tema.hex }
                        }
                        className="min-h-9 px-3 rounded-lg border-2 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <PenTool size={14} /> Coret
                      </button>
                    )}
                    <div className="text-right">
                      <p className="text-2xl md:text-3xl font-black text-gray-900 leading-none">
                        {t.skor}
                      </p>
                      <p className="text-[11px] font-bold text-gray-500">
                        ✓{t.benar} ✗{t.salah}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar Tim */}
                <div className="w-full bg-white/90 h-2.5 rounded-full overflow-hidden border border-black/10">
                  <div
                    style={{
                      width: `${progressPct}%`,
                      backgroundColor: st.selesai ? "#16a34a" : t.tema.hex,
                      transition: "width 0.3s ease",
                    }}
                    className="h-2.5 rounded-full"
                  />
                </div>

                {/* Isi Panel: Selesai atau Soal Tim */}
                {st.selesai ? (
                  <div className="flex-1 bg-white rounded-xl border border-green-200 p-8 flex flex-col items-center justify-center text-center">
                    <div
                      style={{ backgroundColor: "#dcfce7", color: "#15803d" }}
                      className="w-16 h-16 rounded-full flex items-center justify-center mb-3"
                    >
                      <CheckCircle size={36} />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 mb-1">
                      {t.nama} Selesai!
                    </h3>
                    <p className="text-gray-500 text-sm font-medium mb-4">
                      Skor: <strong>{t.skor}</strong> ({t.benar} benar, {t.salah} salah) • Waktu: <strong>{formatDetik(st.waktuSelesai)}</strong>
                    </p>
                    <p className="text-xs font-bold text-gray-400">
                      Menunggu tim lawan menyelesaikan soal...
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 bg-white rounded-xl border border-gray-200 p-4 md:p-5 flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base md:text-xl font-bold text-[#2E2856] leading-snug whitespace-pre-line flex-1">
                        {soalTim?.PERTANYAAN}
                      </h2>
                      {isEnglish && soalTim && (
                        <button
                          type="button"
                          onClick={() => speakEnglish(soalTim.PERTANYAAN)}
                          aria-label="Dengarkan soal"
                          className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 shrink-0 cursor-pointer"
                        >
                          <Volume2 size={16} />
                        </button>
                      )}
                    </div>

                    {soalTim?.gambar && (
                      <div className="flex justify-center overflow-hidden rounded-xl border border-gray-200 bg-white p-2">
                        <img
                          src={soalTim.gambar}
                          alt="Ilustrasi soal"
                          style={{
                            maxHeight: padTerbuka ? "180px" : "240px",
                            width: "auto",
                            maxWidth: "100%",
                            objectFit: "contain",
                          }}
                        />
                      </div>
                    )}

                    {/* Corat-coret di dalam kotak tim masing-masing */}
                    {padTerbuka && (
                      <InlineScratchpad
                        accentColor={t.tema.hex}
                        onClose={() =>
                          setScratchpadTim((prev) => ({ ...prev, [teamIdx]: false }))
                        }
                      />
                    )}

                    {/* Status flash singkat */}
                    {st.feedback && (
                      <div
                        style={
                          st.feedback === "benar"
                            ? { backgroundColor: "#dcfce7", color: "#14532d" }
                            : { backgroundColor: "#fee2e2", color: "#991b1b" }
                        }
                        className="text-center font-black text-sm py-1.5 rounded-lg"
                      >
                        {st.feedback === "benar" ? `Benar! +${POIN_BENAR}` : "Salah! Lanjut soal berikutnya..."}
                      </div>
                    )}

                    {/* Pilihan A/B/C/D */}
                    <div className="grid grid-cols-1 gap-2.5 mt-auto">
                      {["A", "B", "C", "D"].map((opsi) => {
                        const isDipilih = st.dipilih === opsi;
                        const isKunci = soalTim && opsi === soalTim["JAWABAN BENAR"];

                        let btnStyle = {
                          backgroundColor: "#ffffff",
                          borderColor: "#cbd5e1",
                          color: "#1e293b",
                        };
                        let badgeStyle = {
                          backgroundColor: t.tema.hex,
                          color: "#ffffff",
                        };

                        if (st.feedback) {
                          if (isDipilih && st.feedback === "benar") {
                            btnStyle = {
                              backgroundColor: "#dcfce7",
                              borderColor: "#16a34a",
                              color: "#14532d",
                            };
                            badgeStyle = { backgroundColor: "#16a34a", color: "#ffffff" };
                          } else if (isDipilih && st.feedback === "salah") {
                            btnStyle = {
                              backgroundColor: "#fee2e2",
                              borderColor: "#dc2626",
                              color: "#7f1d1d",
                            };
                            badgeStyle = { backgroundColor: "#dc2626", color: "#ffffff" };
                          } else if (st.feedback === "salah" && isKunci) {
                            btnStyle = {
                              backgroundColor: "#f0fdf4",
                              borderColor: "#86efac",
                              color: "#14532d",
                            };
                          }
                        }

                        return (
                          <button
                            key={opsi}
                            type="button"
                            disabled={st.feedback !== null}
                            onPointerDown={(e) => handleTapStart(e, st.feedback !== null)}
                            onPointerUp={(e) => handleTapEnd(e, () => handleJawabBalapan(teamIdx, opsi), st.feedback !== null)}
                            onPointerCancel={handleTapCancel}
                            onClick={(e) => {
                              if (e.detail === 0 && st.feedback === null) handleJawabBalapan(teamIdx, opsi);
                            }}
                            style={btnStyle}
                            className={`touch-pan-y select-none p-3.5 min-h-14 rounded-xl border-2 font-bold text-left flex items-center gap-3 transition ${
                              st.feedback !== null ? "cursor-default" : "cursor-pointer active:scale-[0.98]"
                            }`}
                          >
                            <span
                              style={badgeStyle}
                              className="w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shrink-0"
                            >
                              {opsi}
                            </span>
                            <span className="text-sm md:text-base flex-1 leading-snug">
                              {soalTim?.[opsi]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </main>
      </div>
    );
  }

  // ==========================================
  // 3B. HEADER & TIMER (MODE BERGANTIAN & ADU CEPAT 1 SOAL)
  // ==========================================
  const timerPct = detikPerSoal > 0 ? (sisaWaktu / detikPerSoal) * 100 : 100;

  const renderHeader = () => (
    <>
      <audio ref={audioRef} src="/backsound.mp3" loop />
      <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPhase("setup")}
              className="min-h-10 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft size={16} /> Keluar
            </button>
            <span className="font-black text-[#2E2856] text-sm md:text-base">
              Soal {indexSoal + 1} / {soalList.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isEnglish && (
              <button
                type="button"
                onClick={() => speakEnglish(soalAktif.PERTANYAAN)}
                className="min-h-10 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 size={16} /> Dengarkan
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowScratchpad(true)}
              className="min-h-10 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <PenTool size={16} /> Corat-coret
            </button>
            <button
              type="button"
              onClick={toggleMusic}
              className="min-h-10 min-w-10 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center cursor-pointer transition"
              title={isMuted ? "Putar Musik" : "Matikan Musik"}
              aria-label={isMuted ? "Putar Musik" : "Matikan Musik"}
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            {detikPerSoal > 0 && (
              <div
                style={
                  sisaWaktu <= 5 && !rondeSelesai
                    ? { backgroundColor: "#fef2f2", borderColor: "#fecaca", color: "#dc2626" }
                    : { backgroundColor: "#eff6ff", borderColor: "#bfdbfe", color: "#1d4ed8" }
                }
                className="min-h-10 px-3.5 rounded-xl font-mono font-black text-sm md:text-base flex items-center gap-1.5 border"
              >
                <Clock size={16} /> {sisaWaktu}s
              </div>
            )}
          </div>
        </div>
      </div>

      {detikPerSoal > 0 && (
        <div className="w-full bg-gray-200 h-1.5">
          <div
            style={{
              width: `${timerPct}%`,
              backgroundColor: sisaWaktu <= 5 ? "#dc2626" : "#2563eb",
              transition: "width 1s linear",
            }}
            className="h-1.5"
          />
        </div>
      )}

      <ScratchpadModal
        isOpen={showScratchpad}
        onClose={() => setShowScratchpad(false)}
        title={`Corat-coret — Soal ${indexSoal + 1}`}
      />
    </>
  );

  // ==========================================
  // 3C. MODE ADU CEPAT 1 SOAL (KANAN–KIRI)
  // ==========================================
  if (isBelah) {
    const kunci = soalAktif["JAWABAN BENAR"];

    return (
      <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
        {renderHeader()}

        <main className="flex-1 w-full px-4 md:px-8 py-4 md:py-6 flex flex-col gap-5">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 md:p-6 text-center">
            <h2 className="text-xl md:text-3xl font-bold text-[#2E2856] leading-relaxed whitespace-pre-line">
              {soalAktif.PERTANYAAN}
            </h2>
            {soalAktif.gambar && (
              <div className="flex justify-center mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white p-2.5">
                <img
                  src={soalAktif.gambar}
                  alt="Ilustrasi soal"
                  style={{ maxHeight: "280px", width: "auto", maxWidth: "100%", objectFit: "contain" }}
                />
              </div>
            )}
          </div>

          <div className="relative w-full grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 lg:gap-28 flex-1">
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute top-2 bottom-2 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-gray-300"
            />
            {tim.map((t, teamIdx) => {
              const soalTim = soalPerTim[teamIdx]?.[indexSoal] || soalAktif;
              const kunciTim = soalTim["JAWABAN BENAR"];
              const pilih = pilihanTim[teamIdx];
              const timMenang = pemenangRonde === teamIdx;
              const timSalah = pilih !== undefined && pilih !== kunciTim;
              const terkunci = rondeSelesai || pilih !== undefined;

              return (
                <div
                  key={t.id}
                  style={{
                    backgroundColor: timMenang ? "#f0fdf4" : t.tema.bg,
                    borderColor: timMenang ? "#16a34a" : t.tema.border,
                  }}
                  className="rounded-2xl border-2 p-4 md:p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/10">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: t.tema.hex, color: "#ffffff" }}
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shrink-0"
                      >
                        {teamIdx === 0 ? "L" : "R"}
                      </span>
                      <span className="font-black text-lg text-gray-900 truncate">{t.nama}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-2xl font-black text-gray-900">{t.skor}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Kurangi 5 poin ${t.nama}`}
                          onClick={() => ubahSkorManual(teamIdx, -5)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 flex items-center justify-center cursor-pointer"
                        >
                          <Minus size={13} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Tambah 5 poin ${t.nama}`}
                          onClick={() => ubahSkorManual(teamIdx, 5)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 flex items-center justify-center cursor-pointer"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {timMenang && (
                    <div
                      style={{ backgroundColor: "#16a34a", color: "#ffffff" }}
                      className="text-center font-black text-sm py-2 rounded-xl"
                    >
                      Lebih cepat dan benar! +{POIN_BENAR} poin
                    </div>
                  )}
                  {timSalah && !rondeSelesai && (
                    <div
                      style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}
                      className="text-center font-bold text-sm py-2 rounded-xl"
                    >
                      Salah — menunggu tim lawan
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2.5 flex-1">
                    {["A", "B", "C", "D"].map((opsi) => {
                      const isKunci = opsi === kunciTim;
                      const isPilihan = pilih === opsi;

                      let btnStyle = {
                        backgroundColor: "#ffffff",
                        borderColor: "#cbd5e1",
                        color: "#1e293b",
                      };
                      let badgeStyle = { backgroundColor: t.tema.hex, color: "#ffffff" };

                      if (rondeSelesai && isKunci) {
                        btnStyle = {
                          backgroundColor: "#dcfce7",
                          borderColor: "#16a34a",
                          color: "#14532d",
                        };
                        badgeStyle = { backgroundColor: "#16a34a", color: "#ffffff" };
                      } else if (isPilihan && !isKunci) {
                        btnStyle = {
                          backgroundColor: "#fee2e2",
                          borderColor: "#dc2626",
                          color: "#7f1d1d",
                        };
                        badgeStyle = { backgroundColor: "#dc2626", color: "#ffffff" };
                      } else if (terkunci) {
                        btnStyle = {
                          backgroundColor: "#f8fafc",
                          borderColor: "#e2e8f0",
                          color: "#94a3b8",
                        };
                        badgeStyle = { backgroundColor: "#cbd5e1", color: "#475569" };
                      }

                      return (
                        <button
                          key={opsi}
                          type="button"
                          disabled={terkunci}
                          onPointerDown={(e) => handleTapStart(e, terkunci)}
                          onPointerUp={(e) => handleTapEnd(e, () => handleJawabBelah(teamIdx, opsi), terkunci)}
                          onPointerCancel={handleTapCancel}
                          onClick={(e) => {
                            if (e.detail === 0 && !terkunci) handleJawabBelah(teamIdx, opsi);
                          }}
                          style={btnStyle}
                          className={`touch-pan-y select-none p-4 min-h-16 rounded-xl border-2 font-bold text-left flex items-center gap-3 transition ${
                            terkunci ? "cursor-default" : "cursor-pointer active:scale-[0.98]"
                          }`}
                        >
                          <span
                            style={badgeStyle}
                            className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm shrink-0"
                          >
                            {opsi}
                          </span>
                          <span className="text-base md:text-lg flex-1">{soalTim[opsi]}</span>
                          {rondeSelesai && isKunci && <CheckCircle className="text-green-600 shrink-0" />}
                          {isPilihan && !isKunci && <XCircle className="text-red-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {rondeSelesai && (
            <div
              style={{ backgroundColor: "#fefce8", borderColor: "#fde047", color: "#422006" }}
              className="p-5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="font-black text-base mb-1">
                  {typeof pemenangRonde === "number"
                    ? `${tim[pemenangRonde]?.nama} paling cepat! (+${POIN_BENAR} poin)`
                    : waktuHabis
                      ? `Waktu habis. Jawaban benar: ${soalAktif[kunci]}`
                      : `Keduanya belum tepat. Jawaban benar: ${soalAktif[kunci]}`}
                </p>
                <p className="text-sm leading-relaxed">
                  {soalAktif.PEMBAHASAN || "Jawaban yang benar sudah ditandai warna hijau."}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLanjut}
                style={{ backgroundColor: "#2563eb", color: "#ffffff" }}
                className="inline-flex items-center justify-center gap-2 font-bold px-6 py-3.5 rounded-xl cursor-pointer hover:brightness-95 active:scale-95 transition shrink-0"
              >
                {indexSoal >= soalList.length - 1 ? "Lihat Pemenang" : (
                  <>Soal Berikutnya <ChevronRight size={20} /></>
                )}
              </button>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ==========================================
  // 3D. MODE BERGANTIAN
  // ==========================================
  const timAktif = tim[giliran];
  const isBenar = jawabanTerpilih === soalAktifBergantian["JAWABAN BENAR"];

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      {renderHeader()}

      <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3">
        <div className="max-w-5xl mx-auto">
          <div
            className={`grid gap-3 ${
              tim.length === 2
                ? "grid-cols-2"
                : tim.length === 3
                  ? "grid-cols-3"
                  : "grid-cols-2 md:grid-cols-4"
            }`}
          >
            {tim.map((t, idx) => {
              const aktif = idx === giliran;
              return (
                <div
                  key={t.id}
                  onClick={() => setGiliran(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setGiliran(idx);
                  }}
                  title="Klik untuk memindahkan giliran ke tim ini"
                  style={{
                    backgroundColor: aktif ? t.tema.bgActive : t.tema.bg,
                    borderColor: aktif ? t.tema.hex : t.tema.border,
                  }}
                  className="rounded-xl border-2 p-3 transition cursor-pointer select-none flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-sm md:text-base text-gray-900 truncate">
                      {t.nama}
                    </span>
                    {aktif && (
                      <span
                        style={{ backgroundColor: t.tema.hex, color: "#ffffff" }}
                        className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0"
                      >
                        Giliran
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl md:text-3xl font-black text-gray-900 leading-none">
                      {t.skor}
                    </span>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        aria-label={`Kurangi 5 poin ${t.nama}`}
                        onClick={() => ubahSkorManual(idx, -5)}
                        className="w-7 h-7 rounded-lg bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 flex items-center justify-center cursor-pointer"
                      >
                        <Minus size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Tambah 5 poin ${t.nama}`}
                        onClick={() => ubahSkorManual(idx, 5)}
                        className="w-7 h-7 rounded-lg bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 flex items-center justify-center cursor-pointer"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-center text-xs text-gray-400 font-semibold mt-2">
            Klik kartu tim untuk lempar giliran • Tombol +/- untuk bonus atau koreksi poin
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
            <span
              style={{ backgroundColor: timAktif?.tema.hex, color: "#ffffff" }}
              className="px-4 py-1 rounded-full text-xs md:text-sm font-black"
            >
              Giliran: {timAktif?.nama}
            </span>
          </div>

          <h2 className="text-xl md:text-3xl font-bold text-[#2E2856] text-center leading-relaxed mb-6 whitespace-pre-line">
            {soalAktif.PERTANYAAN}
          </h2>

          {soalAktif.gambar && (
            <div className="flex justify-center mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white p-3">
              <img
                src={soalAktif.gambar}
                alt="Ilustrasi soal"
                style={{ maxHeight: "320px", width: "auto", maxWidth: "100%", objectFit: "contain" }}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {["A", "B", "C", "D"].map((opsi) => {
              const isKunci = opsi === soalAktifBergantian["JAWABAN BENAR"];
              const isPilihan = jawabanTerpilih === opsi;

              let btnStyle = { backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#334155" };
              let badgeStyle = { backgroundColor: "#f1f5f9", color: "#475569" };

              if (rondeSelesai) {
                if (isKunci) {
                  btnStyle = { backgroundColor: "#f0fdf4", borderColor: "#16a34a", color: "#14532d" };
                  badgeStyle = { backgroundColor: "#16a34a", color: "#ffffff" };
                } else if (isPilihan && !isKunci) {
                  btnStyle = { backgroundColor: "#fef2f2", borderColor: "#dc2626", color: "#7f1d1d" };
                  badgeStyle = { backgroundColor: "#dc2626", color: "#ffffff" };
                } else {
                  btnStyle = { backgroundColor: "#f8fafc", borderColor: "#e2e8f0", color: "#94a3b8" };
                }
              }

              return (
                <button
                  key={opsi}
                  type="button"
                  disabled={rondeSelesai}
                  onClick={() => handleJawabBergantian(opsi)}
                  style={btnStyle}
                  className={`p-4 md:p-5 min-h-16 rounded-xl border-2 font-bold text-left flex items-center gap-3.5 transition ${
                    rondeSelesai ? "cursor-default" : "cursor-pointer hover:border-blue-400 active:scale-[0.99]"
                  }`}
                >
                  <span
                    style={badgeStyle}
                    className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm shrink-0"
                  >
                    {opsi}
                  </span>
                  <span className="text-base md:text-lg flex-1">{soalAktifBergantian[opsi]}</span>
                  {rondeSelesai && isKunci && <CheckCircle className="text-green-600 shrink-0" />}
                  {rondeSelesai && isPilihan && !isKunci && <XCircle className="text-red-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {rondeSelesai && (
            <div
              style={
                isBenar
                  ? { backgroundColor: "#f0fdf4", borderColor: "#86efac", color: "#14532d" }
                  : { backgroundColor: "#fefce8", borderColor: "#fde047", color: "#422006" }
              }
              className="mt-6 p-5 rounded-xl border-2"
            >
              <p className="font-black text-base md:text-lg mb-1">
                {waktuHabis && !jawabanTerpilih
                  ? `Waktu habis. Jawaban benar: ${soalAktifBergantian["JAWABAN BENAR"]}`
                  : isBenar
                    ? `Benar! ${timAktif?.nama} mendapat +${POIN_BENAR} poin.`
                    : `Kurang tepat. Jawaban benar: ${soalAktifBergantian["JAWABAN BENAR"]}`}
              </p>
              <p className="text-sm md:text-base mt-1 leading-relaxed">
                {soalAktif.PEMBAHASAN || "Jawaban yang benar sudah ditandai warna hijau."}
              </p>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleLanjut}
                  style={{ backgroundColor: "#2563eb", color: "#ffffff" }}
                  className="inline-flex items-center gap-2 font-bold px-6 py-3 rounded-xl cursor-pointer hover:brightness-95 active:scale-95 transition"
                >
                  {indexSoal >= soalList.length - 1 ? "Lihat Pemenang" : (
                    <>Soal Berikutnya <ChevronRight size={20} /></>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
