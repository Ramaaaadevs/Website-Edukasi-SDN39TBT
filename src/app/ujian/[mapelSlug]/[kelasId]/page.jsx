"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  AlertCircle,
  Volume2,
  VolumeX,
  PenTool,
  Flag,
  LayoutGrid,
  Lightbulb,
  User,
  CheckCircle,
  XCircle,
  RotateCcw,
} from "lucide-react";

import CustomSelect from "@/components/CustomSelect";
import ScratchpadModal from "@/components/ScratchpadModal";
import { speakEnglish, stopSpeaking } from "@/utils/englishSpeech";

// IMPORT DATA SOAL
import soalMtkPecahan from "@/data/mtk-kelas5-pecahan.json";
import soalBingGreeting from "@/data/bing-kelas5-greeting.json";
import soalIpa from "@/data/soalIpa.json";
import soalKomputer from "@/data/komputer.json";
import random from "@/data/random.json";

export default function HalamanUjianAkhir() {
  const { mapelSlug, kelasId } = useParams();
  const router = useRouter();
  const storageKey = `ujianProgres:${mapelSlug}:${kelasId}`;

  // STATE UTAMA
  const [soalPool, setSoalPool] = useState([]);
  const [soalUjian, setSoalUjian] = useState([]);
  const [indexSoal, setIndexSoal] = useState(0);
  const [jawabanUser, setJawabanUser] = useState({});
  const [raguRagu, setRaguRagu] = useState({});
  const [waktuSisa, setWaktuSisa] = useState(1200);
  const [loading, setLoading] = useState(true);

  // STATE KUSTOMISASI LOBBY
  const [jumlahSoal, setJumlahSoal] = useState(25);
  const [dropdownJumlah, setDropdownJumlah] = useState("25");
  const [waktuMenit, setWaktuMenit] = useState(20);
  const [dropdownWaktu, setDropdownWaktu] = useState("20");
  const [namaPeserta, setNamaPeserta] = useState("");
  const [modeDiskusi, setModeDiskusi] = useState(false);
  const [tampilPembahasan, setTampilPembahasan] = useState(false);
  const [savedDraft, setSavedDraft] = useState(null);

  // STATE AUDIO, UI & MODAL
  const [ujianDimulai, setUjianDimulai] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const audioRef = useRef(null);
  const confirmDialogRef = useRef(null);

  // REFS UNTUK MENCEGAH STALE CLOSURE SAAT TIMER HABIS
  const soalUjianRef = useRef([]);
  const jawabanUserRef = useRef({});
  const sudahSelesaiRef = useRef(false);
  const namaPesertaRef = useRef("");
  const isEnglish = mapelSlug === "bahasa-inggris";

  useEffect(() => {
    soalUjianRef.current = soalUjian;
  }, [soalUjian]);

  useEffect(() => {
    jawabanUserRef.current = jawabanUser;
  }, [jawabanUser]);

  useEffect(() => {
    namaPesertaRef.current = namaPeserta;
  }, [namaPeserta]);

  // MODAL KONFIRMASI SELESAI (<dialog>)
  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;
    if (showConfirm && !dialog.open) dialog.showModal();
    else if (!showConfirm && dialog.open) dialog.close();
  }, [showConfirm]);

  // LOGIC PILIH SOAL & CEK DRAFT AUTO-SAVE
  useEffect(() => {
    let rawData = [];
    const kelas = parseInt(kelasId);

    if (kelas === 5 || kelas === 6) {
      if (mapelSlug === "matematika") rawData = soalMtkPecahan;
      else if (mapelSlug === "bahasa-inggris") rawData = soalBingGreeting;
      else if (mapelSlug === "ipa") rawData = soalIpa;
      else if (mapelSlug === "komputer") rawData = soalKomputer;
      else if (mapelSlug === "random") rawData = random;
    }

    const timer = setTimeout(() => {
      if (rawData.length > 0) {
        const dataRapih = rawData.map((item, idx) => {
          const isArrayPilihan = Array.isArray(item.pilihan);
          let kunci = item["JAWABAN BENAR"] || item.kunciJawaban;

          if (isArrayPilihan && kunci.length > 1) {
            const indexJawaban = item.pilihan.indexOf(kunci);
            if (indexJawaban !== -1) kunci = ["A", "B", "C", "D"][indexJawaban];
          }

          return {
            id: item.id || idx,
            idSoalOriginal: item["ID SOAL"] || item.id || idx + 1,
            PERTANYAAN: item.PERTANYAAN || item.pertanyaan,
            A: isArrayPilihan ? item.pilihan[0] : item.A || item.a,
            B: isArrayPilihan ? item.pilihan[1] : item.B || item.b,
            C: isArrayPilihan ? item.pilihan[2] : item.C || item.c,
            D: isArrayPilihan ? item.pilihan[3] : item.D || item.d,
            "JAWABAN BENAR": kunci,
            PEMBAHASAN: item.PEMBAHASAN || item.pembahasan || "",
            gambar: item.gambar || item.GAMBAR || null,
          };
        });

        const acak = [...dataRapih].sort(() => 0.5 - Math.random());
        setSoalPool(acak);

        const limitSoal = mapelSlug === "random" ? 10 : 25;
        const finalLimit = Math.min(acak.length, limitSoal);
        setJumlahSoal(finalLimit);
        setDropdownJumlah([5, 10, 15, 20, 25].includes(finalLimit) ? String(finalLimit) : "semua");

        const durasiMenit = mapelSlug === "random" ? 15 : 20;
        setWaktuMenit(durasiMenit);
        setDropdownWaktu(String(durasiMenit));
      }

      // Cek draft tersimpan sebelumnya (misal listrik/browser refresh)
      try {
        const rawDraft = localStorage.getItem(storageKey);
        if (rawDraft) {
          const parsed = JSON.parse(rawDraft);
          if (parsed?.soalUjian?.length > 0 && parsed.waktuSisa > 5) {
            setSavedDraft(parsed);
          } else {
            localStorage.removeItem(storageKey);
          }
        }
      } catch {
        localStorage.removeItem(storageKey);
      }

      setLoading(false);
    }, 0);

    return () => clearTimeout(timer);
  }, [mapelSlug, kelasId, storageKey]);

  // AUTO-SAVE PROGRES UJIAN
  useEffect(() => {
    if (!ujianDimulai || sudahSelesaiRef.current || soalUjian.length === 0) return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          soalUjian,
          jawabanUser,
          raguRagu,
          indexSoal,
          waktuSisa,
          namaPeserta,
          modeDiskusi,
          savedAt: Date.now(),
        })
      );
    } catch {
      // Abaikan jika kuota storage penuh
    }
  }, [ujianDimulai, soalUjian, jawabanUser, raguRagu, indexSoal, waktuSisa, namaPeserta, modeDiskusi, storageKey]);

  // PRELOAD GAMBAR SOAL BERIKUTNYA
  useEffect(() => {
    if (!ujianDimulai) return;
    const nextSoal = soalUjian[indexSoal + 1];
    if (nextSoal?.gambar) {
      const img = new window.Image();
      img.src = nextSoal.gambar;
    }
    return () => stopSpeaking();
  }, [ujianDimulai, soalUjian, indexSoal]);

  // LOGIC MUSIK AUTOPLAY
  useEffect(() => {
    if (ujianDimulai && audioRef.current && !isMuted) {
      audioRef.current.volume = 0.18;
      audioRef.current.play().catch(() => {});
    }
  }, [ujianDimulai, isMuted]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isMuted) {
      audioRef.current.play().catch(() => {});
      setIsMuted(false);
    } else {
      audioRef.current.pause();
      setIsMuted(true);
    }
  };

  const handleSelesai = useCallback(() => {
    if (sudahSelesaiRef.current) return;
    const soalList = soalUjianRef.current;
    const jawabanMap = jawabanUserRef.current;
    if (!soalList || soalList.length === 0) return;

    sudahSelesaiRef.current = true;
    stopSpeaking();
    localStorage.removeItem(storageKey);

    let benar = 0;
    soalList.forEach((soal, idx) => {
      if (jawabanMap[idx] === soal["JAWABAN BENAR"]) benar++;
    });
    const skorAkhir = Math.round((benar / soalList.length) * 100);
    const pesertaBersih = namaPesertaRef.current.trim();

    const record = {
      mapelSlug,
      kelasId,
      babSlug: mapelSlug === "random" ? "Ujian Akhir Mode Random" : `Ujian Akhir Kelas ${kelasId}`,
      sumber: "ujian",
      namaPeserta: pesertaBersih,
      nilai: skorAkhir,
      benar,
      salah: soalList.length - benar,
      totalSoal: soalList.length,
      jawabanUser: jawabanMap,
      soalUjian: soalList,
      tanggal: new Date().toISOString(),
    };

    localStorage.setItem("hasilUjian", JSON.stringify(record));

    // Simpan ke riwayat / leaderboard lokal (max 30 entri)
    try {
      const prevRaw = localStorage.getItem("riwayatNilai60Kuiz");
      const prevList = prevRaw ? JSON.parse(prevRaw) : [];
      const entry = {
        nama: pesertaBersih || "Siswa",
        mapelSlug,
        kelasId,
        nilai: skorAkhir,
        benar,
        totalSoal: soalList.length,
        tanggal: record.tanggal,
      };
      localStorage.setItem("riwayatNilai60Kuiz", JSON.stringify([entry, ...prevList].slice(0, 30)));
    } catch {
      // Abaikan jika gagal menyimpan riwayat
    }

    router.push("/result");
  }, [mapelSlug, kelasId, router, storageKey]);

  // TIMER
  useEffect(() => {
    if (loading || !ujianDimulai) return;

    const timer = setInterval(() => {
      setWaktuSisa((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(() => handleSelesai(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, ujianDimulai, handleSelesai]);

  const formatWaktu = (s) =>
    `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  const formatJudul = (s) => (s ? s.replace(/-/g, " ").toUpperCase() : "");

  const handlePilihJawaban = (opsi) => {
    setJawabanUser((prev) => {
      const updated = { ...prev, [indexSoal]: opsi };
      jawabanUserRef.current = updated;
      return updated;
    });
  };

  const toggleRaguRagu = () => {
    setRaguRagu((prev) => ({
      ...prev,
      [indexSoal]: !prev[indexSoal],
    }));
  };

  const pindahKeSoal = (idx) => {
    setIndexSoal(idx);
    setTampilPembahasan(false);
  };

  const handleNext = () => {
    if (indexSoal < soalUjian.length - 1) {
      setIndexSoal(indexSoal + 1);
      setTampilPembahasan(false);
    }
  };

  const handlePrev = () => {
    if (indexSoal > 0) {
      setIndexSoal(indexSoal - 1);
      setTampilPembahasan(false);
    }
  };

  const handleMulaiUjian = () => {
    const limit = Math.min(soalPool.length, jumlahSoal);
    const chosen = soalPool.slice(0, limit);
    sudahSelesaiRef.current = false;
    localStorage.removeItem(storageKey);
    setSavedDraft(null);
    soalUjianRef.current = chosen;
    jawabanUserRef.current = {};
    setJawabanUser({});
    setRaguRagu({});
    setIndexSoal(0);
    setTampilPembahasan(false);
    setSoalUjian(chosen);
    setWaktuSisa(waktuMenit * 60);
    setUjianDimulai(true);
  };

  const handleLanjutkanDraft = () => {
    if (!savedDraft) return;
    sudahSelesaiRef.current = false;
    soalUjianRef.current = savedDraft.soalUjian;
    jawabanUserRef.current = savedDraft.jawabanUser || {};
    setSoalUjian(savedDraft.soalUjian);
    setJawabanUser(savedDraft.jawabanUser || {});
    setRaguRagu(savedDraft.raguRagu || {});
    setIndexSoal(savedDraft.indexSoal || 0);
    setWaktuSisa(savedDraft.waktuSisa || 60);
    setNamaPeserta(savedDraft.namaPeserta || "");
    setModeDiskusi(Boolean(savedDraft.modeDiskusi));
    setSavedDraft(null);
    setUjianDimulai(true);
  };

  const handleHapusDraft = () => {
    localStorage.removeItem(storageKey);
    setSavedDraft(null);
  };

  const handleDropdownJumlahChange = (val) => {
    setDropdownJumlah(val);
    if (val !== "kustom") {
      setJumlahSoal(val === "semua" ? soalPool.length : parseInt(val));
    }
  };

  const handleDropdownWaktuChange = (val) => {
    setDropdownWaktu(val);
    if (val !== "kustom") {
      setWaktuMenit(parseInt(val));
    }
  };

  if (loading) {
    return <div className="h-screen flex items-center justify-center font-bold text-gray-400">Menyiapkan Ujian...</div>;
  }

  if (soalPool.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="text-6xl mb-4 grayscale opacity-30">📂</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Soal Belum Tersedia</h2>
        <button onClick={() => router.back()} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition cursor-pointer">
          Kembali
        </button>
      </div>
    );
  }

  // ==========================================
  // TAMPILAN HALAMAN "READY" (LOBBY)
  // ==========================================
  if (!ujianDimulai) {
    const opsiJumlah = [
      ...[5, 10, 15, 20, 25]
        .filter((num) => num <= soalPool.length)
        .map((num) => ({ value: String(num), label: `${num} Soal` })),
      { value: "semua", label: `Semua (${soalPool.length} Soal)` },
      { value: "kustom", label: "Kustom Sendiri" },
    ];

    const opsiWaktu = [
      ...[5, 10, 15, 20, 25, 30].map((min) => ({ value: String(min), label: `${min} Menit` })),
      { value: "kustom", label: "Kustom Sendiri" },
    ];

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans">
        <div className="max-w-lg w-full bg-white rounded-[2.5rem] shadow-2xl p-7 md:p-10 text-center border-4 border-white ring-4 ring-blue-50 relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-t-[2.5rem]"></div>

          <div className="mb-6">
            <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto text-4xl mb-4 shadow-inner">
              🚀
            </div>
            <h1 className="text-3xl font-black text-[#2E2856] mb-1">SIAP UJIAN?</h1>
            <p className="text-gray-400 font-bold uppercase tracking-wider text-sm">
              {mapelSlug === "random" ? "MODE RANDOM" : `Kelas ${kelasId} • ${formatJudul(mapelSlug)}`}
            </p>
          </div>

          {/* Banner Lanjutkan Ujian yang sempat terputus */}
          {savedDraft && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 text-left">
              <p className="font-extrabold text-amber-900 text-sm mb-1">
                Ada ujian sebelumnya yang belum selesai!
              </p>
              <p className="text-xs text-amber-800 mb-3">
                Terjawab {Object.keys(savedDraft.jawabanUser || {}).length}/{savedDraft.soalUjian.length} soal • Sisa waktu {formatWaktu(savedDraft.waktuSisa)}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleLanjutkanDraft}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <RotateCcw size={16} /> Lanjutkan
                </button>
                <button
                  type="button"
                  onClick={handleHapusDraft}
                  className="px-4 py-2.5 rounded-xl bg-white border border-amber-200 text-amber-800 font-bold text-sm hover:bg-amber-100 cursor-pointer transition"
                >
                  Mulai Baru
                </button>
              </div>
            </div>
          )}

          <div className="bg-gray-50 rounded-2xl p-5 mb-7 border border-gray-100 text-left space-y-4">
            {/* Nama Siswa / Tim */}
            <div>
              <label htmlFor="namaPeserta" className="flex items-center gap-2 text-gray-700 mb-2 font-bold text-sm">
                <User className="text-indigo-500" size={18} />
                <span>Nama Siswa / Tim (Opsional):</span>
              </label>
              <input
                id="namaPeserta"
                type="text"
                maxLength={40}
                placeholder="Contoh: Tim A / Budi Kelas 5"
                value={namaPeserta}
                onChange={(e) => setNamaPeserta(e.target.value)}
                className="w-full bg-white border-2 border-gray-200 focus:border-blue-500 focus:outline-none rounded-2xl py-3 px-4 font-bold text-sm md:text-base text-gray-700 shadow-sm"
              />
            </div>

            {/* Kustomisasi Jumlah Soal */}
            <div className="pt-3 border-t border-gray-200">
              <div className="flex items-center gap-2 text-gray-700 mb-2">
                <FileText className="text-blue-500" size={18} />
                <span className="font-bold text-sm">Jumlah Soal:</span>
              </div>

              <CustomSelect
                value={dropdownJumlah}
                options={opsiJumlah}
                onChange={handleDropdownJumlahChange}
                themeColor="blue"
                ariaLabel="Pilih jumlah soal"
              />

              {dropdownJumlah === "kustom" && (
                <div className="flex items-center gap-2 mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <span className="text-xs font-bold text-blue-800">Atur Soal:</span>
                  <div className="flex items-center bg-white border border-blue-200 rounded-xl overflow-hidden shadow-inner">
                    <button
                      type="button"
                      onClick={() => setJumlahSoal((prev) => Math.max(1, prev - 1))}
                      className="px-3 py-2 bg-gray-50 hover:bg-blue-100/50 text-blue-800 font-extrabold border-r border-blue-200 cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={soalPool.length}
                      value={jumlahSoal}
                      onChange={(e) => {
                        let val = parseInt(e.target.value);
                        if (isNaN(val)) val = 1;
                        setJumlahSoal(Math.min(soalPool.length, Math.max(1, val)));
                      }}
                      className="w-12 text-center font-black text-sm text-gray-800 focus:outline-none bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => setJumlahSoal((prev) => Math.min(soalPool.length, prev + 1))}
                      className="px-3 py-2 bg-gray-50 hover:bg-blue-100/50 text-blue-800 font-extrabold border-l border-blue-200 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-blue-600 font-bold">Maks: {soalPool.length}</span>
                </div>
              )}
            </div>

            {/* Kustomisasi Durasi Waktu */}
            <div className="pt-3 border-t border-gray-200">
              <div className="flex items-center gap-2 text-gray-700 mb-2">
                <Clock className="text-orange-500" size={18} />
                <span className="font-bold text-sm">Durasi Waktu:</span>
              </div>

              <CustomSelect
                value={dropdownWaktu}
                options={opsiWaktu}
                onChange={handleDropdownWaktuChange}
                themeColor="orange"
                ariaLabel="Pilih durasi waktu"
              />

              {dropdownWaktu === "kustom" && (
                <div className="flex items-center gap-2 mt-3 p-3 bg-orange-50 rounded-xl border border-orange-100">
                  <span className="text-xs font-bold text-orange-800">Atur Waktu:</span>
                  <div className="flex items-center bg-white border border-orange-200 rounded-xl overflow-hidden shadow-inner">
                    <button
                      type="button"
                      onClick={() => setWaktuMenit((prev) => Math.max(1, prev - 1))}
                      className="px-3 py-2 bg-gray-50 hover:bg-orange-100/50 text-orange-800 font-extrabold border-r border-orange-200 cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={waktuMenit}
                      onChange={(e) => {
                        let val = parseInt(e.target.value);
                        if (isNaN(val)) val = 1;
                        setWaktuMenit(Math.min(180, Math.max(1, val)));
                      }}
                      className="w-12 text-center font-black text-sm text-gray-800 focus:outline-none bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => setWaktuMenit((prev) => Math.min(180, prev + 1))}
                      className="px-3 py-2 bg-gray-50 hover:bg-orange-100/50 text-orange-800 font-extrabold border-l border-orange-200 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-orange-600 font-bold">Menit</span>
                </div>
              )}
            </div>

            {/* Toggle Mode Diskusi Guru / Kelas */}
            <label className="flex items-center justify-between gap-3 pt-3 border-t border-gray-200 cursor-pointer select-none">
              <div className="flex items-start gap-2.5">
                <Lightbulb className="text-yellow-500 shrink-0 mt-0.5" size={18} />
                <div>
                  <span className="font-bold text-sm text-gray-700 block">Mode Diskusi Kelas</span>
                  <span className="text-xs text-gray-500">Tampilkan benar/salah & tombol pembahasan langsung tiap soal.</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={modeDiskusi}
                onChange={(e) => setModeDiskusi(e.target.checked)}
                className="w-6 h-6 accent-blue-600 shrink-0 cursor-pointer"
              />
            </label>

            <div className="flex items-start gap-3 text-gray-700 pt-3 border-t border-gray-200">
              <AlertCircle className="text-red-500 shrink-0" size={18} />
              <p className="text-xs text-gray-500 leading-relaxed">
                Progres jawaban otomatis tersimpan jika halaman sempat ter-refresh. Kerjakan dengan jujur ya!
              </p>
            </div>
          </div>

          <button
            onClick={handleMulaiUjian}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 min-h-14 rounded-2xl font-black text-xl shadow-lg shadow-blue-200 hover:from-blue-700 hover:to-indigo-700 active:scale-95 transition cursor-pointer"
          >
            MULAI SEKARANG ➔
          </button>

          <button
            onClick={() => router.back()}
            className="mt-4 text-gray-400 text-sm font-bold hover:text-gray-600 transition cursor-pointer py-2 px-4"
          >
            Batal / Kembali
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // TAMPILAN UJIAN (SOAL BERJALAN)
  // ==========================================
  const soalAktif = soalUjian[indexSoal];
  const progress = ((indexSoal + 1) / soalUjian.length) * 100;
  const totalTerjawab = Object.keys(jawabanUser).length;
  const totalRagu = Object.values(raguRagu).filter(Boolean).length;
  const totalKosong = soalUjian.length - totalTerjawab;
  const jawabanAktif = jawabanUser[indexSoal];

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      <audio ref={audioRef} src="/backsound.mp3" loop />

      {/* HEADER & CONTROLS */}
      <div className="bg-white px-3 sm:px-4 md:px-6 py-2.5 md:py-3 shadow-sm shrink-0 sticky top-0 z-20 border-b border-gray-100">
        <div className="flex items-center justify-between gap-2 max-w-5xl mx-auto">
          <div className="min-w-0">
            <span className="hidden sm:block text-xs text-gray-400 font-bold uppercase tracking-wider">
              {mapelSlug === "random" ? "Mode Random" : `Ujian Kelas ${kelasId}`}
              {namaPeserta.trim() ? ` • ${namaPeserta.trim()}` : ""}
            </span>
            <span className="text-sm sm:text-base md:text-lg font-black text-blue-900 capitalize truncate block">
              {mapelSlug.replace("-", " ")}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="min-h-9 sm:min-h-11 px-2 sm:px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 border bg-blue-50 text-blue-700 border-blue-200 select-none"
              title="Jumlah soal terjawab"
            >
              <LayoutGrid size={15} />
              <span>{totalTerjawab}/{soalUjian.length}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowScratchpad(true)}
              className="min-h-9 min-w-9 sm:min-h-11 sm:px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
              title="Papan Corat-coret"
              aria-label="Papan Corat-coret"
            >
              <PenTool size={16} />
              <span className="hidden sm:inline">Corat-coret</span>
            </button>

            <button
              type="button"
              onClick={toggleMusic}
              className="min-h-9 min-w-9 sm:min-h-11 sm:min-w-11 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition cursor-pointer"
              title={isMuted ? "Putar Musik" : "Matikan Musik"}
              aria-label={isMuted ? "Putar Musik" : "Matikan Musik"}
            >
              {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>

            <div
              className={`font-mono font-bold px-2.5 sm:px-3.5 py-1.5 min-h-9 sm:min-h-11 flex items-center rounded-xl border text-xs sm:text-sm md:text-base ${
                waktuSisa < 300
                  ? "bg-red-50 text-red-600 border-red-200 animate-pulse"
                  : "bg-blue-50 text-blue-600 border-blue-100"
              }`}
            >
              ⏰ {formatWaktu(waktuSisa)}
            </div>
          </div>
        </div>
      </div>

      <div className="w-full bg-gray-200 h-2 shrink-0">
        <div className="bg-blue-600 h-2 transition-all duration-300" style={{ width: `${progress}%` }}></div>
      </div>

      {/* PANEL NAVIGASI NOMOR SOAL — 1 baris scroll di HP, grid penuh di layar besar */}
      <div className="bg-white border-b-2 border-blue-100 px-3 sm:px-4 md:px-6 py-2.5 md:py-4 shadow-sm z-10">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 md:mb-3 text-[11px] sm:text-xs font-bold text-gray-500">
            <span className="hidden sm:inline">Pilih Nomor Soal:</span>
            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-green-500 inline-block"></span> Dijawab ({totalTerjawab})</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-yellow-400 inline-block"></span> Ragu ({totalRagu})</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-gray-200 inline-block"></span> Kosong ({totalKosong})</span>
            </div>
          </div>

          <div className="flex md:grid md:grid-cols-10 gap-1.5 md:gap-2 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
            {soalUjian.map((_, idx) => {
              const isActive = idx === indexSoal;
              const isAnswered = jawabanUser[idx] !== undefined;
              const isFlagged = Boolean(raguRagu[idx]);

              let cls = "bg-gray-100 text-gray-600 border-gray-200";
              if (isFlagged) cls = "bg-yellow-400 text-blue-950 border-yellow-500";
              else if (isAnswered) cls = "bg-green-500 text-white border-green-600";
              if (isActive) cls += " ring-3 ring-blue-300";

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => pindahKeSoal(idx)}
                  className={`shrink-0 min-w-10 h-10 md:min-w-0 md:min-h-11 rounded-xl font-black text-xs sm:text-sm border transition cursor-pointer ${cls}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <ScratchpadModal
        isOpen={showScratchpad}
        onClose={() => setShowScratchpad(false)}
        title={`Corat-coret — Soal ${indexSoal + 1}`}
      />

      {/* MODAL KONFIRMASI SELESAI (<dialog>) */}
      <dialog
        ref={confirmDialogRef}
        onClose={() => setShowConfirm(false)}
        className="m-auto w-[92vw] max-w-md rounded-3xl bg-white p-6 md:p-8 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm border-4 border-blue-100 text-center"
      >
        <h3 className="text-2xl font-black text-[#2E2856] mb-2">Kumpulkan Ujian?</h3>
        <p className="text-gray-500 text-sm md:text-base mb-6">
          Pastikan semua jawabanmu sudah dicek ya sebelum melihat nilai.
        </p>

        <div className="grid grid-cols-3 gap-2 mb-6 text-sm font-bold">
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-2xl p-3">
            <div className="text-2xl font-black">{totalTerjawab}</div>
            <div className="text-xs">Dijawab</div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-2xl p-3">
            <div className="text-2xl font-black">{totalRagu}</div>
            <div className="text-xs">Ragu</div>
          </div>
          <div className="bg-gray-100 border border-gray-200 text-gray-600 rounded-2xl p-3">
            <div className="text-2xl font-black">{totalKosong}</div>
            <div className="text-xs">Kosong</div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowConfirm(false)}
            className="flex-1 py-3.5 min-h-12 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer transition"
          >
            Cek Lagi
          </button>
          <button
            type="button"
            onClick={() => {
              setShowConfirm(false);
              handleSelesai();
            }}
            className="flex-1 py-3.5 min-h-12 rounded-2xl bg-[#00CBB8] hover:bg-teal-500 text-white font-black shadow-lg cursor-pointer transition"
          >
            Ya, Selesai!
          </button>
        </div>
      </dialog>

      {/* AREA SOAL */}
      <main className="flex-1 w-full flex flex-col justify-start items-center p-4 md:p-6 pt-6 md:pt-8">
        <div className="w-full max-w-4xl">
          <div className="mb-6 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
              <span className="inline-block bg-blue-100 text-blue-700 px-3.5 py-1.5 rounded-full text-xs md:text-sm font-bold">
                Soal {indexSoal + 1} / {soalUjian.length}
              </span>
              {modeDiskusi && (
                <span className="inline-block bg-yellow-100 text-yellow-800 px-3.5 py-1.5 rounded-full text-xs md:text-sm font-bold">
                  Mode Diskusi Aktif
                </span>
              )}
              {isEnglish && (
                <button
                  type="button"
                  onClick={() => speakEnglish(soalAktif.PERTANYAAN)}
                  className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3.5 py-1.5 rounded-full text-xs md:text-sm font-bold transition cursor-pointer"
                >
                  <Volume2 size={15} /> Dengarkan
                </button>
              )}
            </div>

            <h2 className="text-xl md:text-3xl font-bold text-[#2E2856] leading-relaxed mb-5 whitespace-pre-line">
              {soalAktif.PERTANYAAN}
            </h2>

            {soalAktif.gambar && (
              <div className="flex justify-center mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
                <img
                  src={soalAktif.gambar}
                  alt="Ilustrasi soal"
                  style={{ maxHeight: "320px", width: "auto", maxWidth: "100%", objectFit: "contain" }}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {["A", "B", "C", "D"].map((opsi) => {
              const isSelected = jawabanAktif === opsi;
              const isKunci = opsi === soalAktif["JAWABAN BENAR"];

              let btnStyle = "border-gray-200 bg-white hover:bg-gray-50 hover:border-blue-300 text-gray-700";
              let badgeStyle = "bg-gray-100 border-gray-200 text-gray-600";

              if (modeDiskusi && jawabanAktif) {
                if (isKunci) {
                  btnStyle = "border-green-500 bg-green-50 text-green-800 shadow-md ring-2 ring-green-200";
                  badgeStyle = "bg-green-600 text-white border-green-600";
                } else if (isSelected && !isKunci) {
                  btnStyle = "border-red-500 bg-red-50 text-red-800 shadow-md ring-2 ring-red-200";
                  badgeStyle = "bg-red-600 text-white border-red-600";
                }
              } else if (isSelected) {
                btnStyle = "border-blue-500 bg-blue-50 text-blue-800 shadow-md ring-2 ring-blue-200";
                badgeStyle = "bg-blue-600 text-white border-blue-600";
              }

              return (
                <button
                  key={opsi}
                  onClick={() => handlePilihJawaban(opsi)}
                  className={`p-3.5 sm:p-5 min-h-13 sm:min-h-16 rounded-2xl border-2 text-left font-bold transition active:scale-[0.99] flex items-center gap-3 sm:gap-4 w-full cursor-pointer ${btnStyle}`}
                >
                  <span
                    className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-black border ${badgeStyle}`}
                  >
                    {opsi}
                  </span>
                  <span className="text-base md:text-lg flex-1">{soalAktif[opsi]}</span>
                  {modeDiskusi && jawabanAktif && isKunci && <CheckCircle className="text-green-600 shrink-0" />}
                  {modeDiskusi && jawabanAktif && isSelected && !isKunci && <XCircle className="text-red-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* PANEL PEMBAHASAN LANGSUNG (MODE DISKUSI) */}
          {modeDiskusi && (
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setTampilPembahasan((prev) => !prev)}
                className="inline-flex items-center gap-2 bg-yellow-100 hover:bg-yellow-200 text-yellow-900 border border-yellow-300 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer transition"
              >
                <Lightbulb size={16} />
                {tampilPembahasan ? "Sembunyikan Pembahasan" : "Tampilkan Pembahasan"}
              </button>

              {tampilPembahasan && (
                <div className="mt-3 p-4 rounded-2xl bg-yellow-50 border-2 border-yellow-200 text-yellow-950">
                  <p className="font-black text-sm mb-1">
                    Kunci Jawaban: {soalAktif["JAWABAN BENAR"]} ({soalAktif[soalAktif["JAWABAN BENAR"]]})
                  </p>
                  <p className="text-sm md:text-base leading-relaxed">
                    {soalAktif.PEMBAHASAN || "Jawaban yang benar sudah ditandai warna hijau."}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TOMBOL NAVIGASI BAWAH — 1 baris rapi di HP */}
          <div className="mt-6 sm:mt-8 mb-8 grid grid-cols-3 sm:flex sm:justify-between items-center gap-2 sm:gap-3">
            <button
              onClick={handlePrev}
              disabled={indexSoal === 0}
              className={`min-h-12 sm:min-h-14 flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 rounded-2xl text-sm sm:text-base font-bold transition ${
                indexSoal === 0
                  ? "text-gray-300 cursor-not-allowed bg-gray-50 border border-gray-100"
                  : "text-gray-700 hover:bg-gray-100 border-2 border-gray-200 bg-white cursor-pointer active:scale-95"
              }`}
            >
              <ChevronLeft size={18} /> <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={toggleRaguRagu}
              className={`min-h-12 sm:min-h-14 flex items-center justify-center gap-1 sm:gap-2 px-2.5 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-sm sm:text-base font-bold border-2 transition cursor-pointer active:scale-95 ${
                raguRagu[indexSoal]
                  ? "bg-yellow-400 text-blue-950 border-yellow-500"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-yellow-50"
              }`}
            >
              <Flag size={16} />
              <span className="sm:hidden">{raguRagu[indexSoal] ? "Ragu ✓" : "Ragu"}</span>
              <span className="hidden sm:inline">{raguRagu[indexSoal] ? "Ditandai Ragu" : "Ragu-ragu"}</span>
            </button>

            {indexSoal === soalUjian.length - 1 ? (
              <button
                onClick={() => setShowConfirm(true)}
                className="min-h-12 sm:min-h-14 flex items-center justify-center bg-[#00CBB8] text-white px-3 sm:px-8 py-2.5 sm:py-3 rounded-2xl font-black text-sm sm:text-lg shadow-lg hover:bg-teal-500 active:scale-95 transition cursor-pointer"
              >
                <span className="sm:hidden">Selesai</span>
                <span className="hidden sm:inline">Selesai Ujian</span>
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="min-h-12 sm:min-h-14 flex items-center justify-center gap-1 sm:gap-2 bg-blue-600 text-white px-3 sm:px-8 py-2.5 sm:py-3 rounded-2xl font-black text-sm sm:text-lg shadow-lg hover:bg-blue-700 active:scale-95 transition cursor-pointer"
              >
                <span className="sm:hidden">Next</span>
                <span className="hidden sm:inline">Next Soal</span>
                <ChevronRight size={18} />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
