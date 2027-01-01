"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, PenTool, LayoutGrid, Volume2, VolumeX } from "lucide-react";
import ScratchpadModal from "@/components/ScratchpadModal";
import { speakEnglish, stopSpeaking } from "@/utils/englishSpeech"; 

// ==========================================
// 1. PERBAIKAN IMPORT (Tambahkan soalIpa)
// ==========================================
import soalMtkPecahan from "@/data/mtk-kelas5-pecahan.json";
import soalBingGreeting from "@/data/bing-kelas5-greeting.json"; 
import soalIpa from "@/data/soalIpa.json";
import soalKomputer from "@/data/komputer.json";

export default function HalamanEvaluasi() {
  const { mapelSlug, babSlug } = useParams();
  const router = useRouter();

  const [soalUjian, setSoalUjian] = useState([]);
  const [indexSoal, setIndexSoal] = useState(0);
  const [jawabanUser, setJawabanUser] = useState({});
  const [loading, setLoading] = useState(true);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const confirmDialogRef = useRef(null);
  const audioRef = useRef(null);
  const isEnglish = mapelSlug === "bahasa-inggris" || mapelSlug === "vocab";

  useEffect(() => {
    if (!loading && soalUjian.length > 0 && audioRef.current && !isMuted) {
      audioRef.current.volume = 0.2;
      audioRef.current.play().catch(() => {});
    }
  }, [loading, soalUjian.length, isMuted]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isMuted) {
      audioRef.current.volume = 0.2;
      audioRef.current.play().catch(() => {});
      setIsMuted(false);
    } else {
      audioRef.current.pause();
      setIsMuted(true);
    }
  };

  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;
    if (showConfirm && !dialog.open) dialog.showModal();
    else if (!showConfirm && dialog.open) dialog.close();
  }, [showConfirm]);

  useEffect(() => {
    const nextSoal = soalUjian[indexSoal + 1];
    if (nextSoal?.gambar) {
      const img = new window.Image();
      img.src = nextSoal.gambar;
    }
    return () => stopSpeaking();
  }, [soalUjian, indexSoal]);

  // ==========================================
  // 2. PERBAIKAN LOGIKA PILIH DATA
  // ==========================================
  useEffect(() => {
    let rawData = [];

    // Cek slug URL agar data yang diambil sesuai mapelnya
    if (mapelSlug === 'bahasa-inggris' || mapelSlug === 'vocab') {
       rawData = soalBingGreeting;
    } 
    else if (mapelSlug === 'matematika') {
       rawData = soalMtkPecahan;
    } 
    else if (mapelSlug === 'ipa') {
       rawData = soalIpa;
    }
    else if (mapelSlug === 'komputer') {
       rawData = soalKomputer;
    }
    else {
       // Default fallback jika mapel tidak dikenali (bisa dikosongkan atau default ke mtk)
       console.log("Mapel tidak dikenal, load default");
       rawData = []; 
    }

    const timer = setTimeout(() => {
      if (rawData.length > 0) {
      // NORMALISASI DATA (LOGIKA ASLI KAMU, TIDAK SAYA UBAH)
      const dataRapih = rawData.map((item, index) => {
        const isArray = Array.isArray(item.pilihan);
        
        // Deteksi kunci jawaban (support format array index atau string huruf)
        let kunci = item["JAWABAN BENAR"] || item.kunciJawaban;
        if (isArray && kunci && kunci.length > 1) {
             const idxKunci = item.pilihan.indexOf(kunci);
             if (idxKunci !== -1) kunci = ["A","B","C","D"][idxKunci];
        }

        return {
          id: item.id || index,
          idSoalOriginal: item["ID SOAL"] || item.id || (index + 1),
          PERTANYAAN: item.PERTANYAAN || item.pertanyaan,
          // Normalisasi opsi A,B,C,D
          A: isArray ? item.pilihan[0] : (item.A || item.a),
          B: isArray ? item.pilihan[1] : (item.B || item.b),
          C: isArray ? item.pilihan[2] : (item.C || item.c),
          D: isArray ? item.pilihan[3] : (item.D || item.d),
          "JAWABAN BENAR": kunci,
          PEMBAHASAN: item.PEMBAHASAN || item.pembahasan || "",
          gambar: item.gambar || item.GAMBAR || null,
          bab: item.bab || null
        };
      });

      // Filter berdasarkan Bab (Mata Pelajaran & Topik)
      let dataSesuaiBab = dataRapih;
      
      if (mapelSlug === 'matematika') {
        if (babSlug === 'pecahan') {
          dataSesuaiBab = dataRapih.filter(item =>
            (item.idSoalOriginal >= 1 && item.idSoalOriginal <= 18) ||
            (item.idSoalOriginal >= 43 && item.idSoalOriginal <= 48) ||
            (item.idSoalOriginal >= 71 && item.idSoalOriginal <= 74)
          );
        } else if (babSlug === 'perbandingan') {
          dataSesuaiBab = dataRapih.filter(item =>
            (item.idSoalOriginal >= 19 && item.idSoalOriginal <= 24) ||
            (item.idSoalOriginal >= 49 && item.idSoalOriginal <= 56) ||
            (item.idSoalOriginal >= 75 && item.idSoalOriginal <= 76)
          );
        } else if (babSlug === 'bangun-ruang') {
          dataSesuaiBab = dataRapih.filter(item =>
            (item.idSoalOriginal >= 25 && item.idSoalOriginal <= 34) ||
            (item.idSoalOriginal >= 57 && item.idSoalOriginal <= 62) ||
            (item.idSoalOriginal >= 77 && item.idSoalOriginal <= 80)
          );
        } else if (babSlug === 'fpb-kpk') {
          dataSesuaiBab = dataRapih.filter(item =>
            (item.idSoalOriginal >= 35 && item.idSoalOriginal <= 42) ||
            (item.idSoalOriginal >= 63 && item.idSoalOriginal <= 70) ||
            (item.idSoalOriginal >= 81 && item.idSoalOriginal <= 82)
          );
        }
      } else if (mapelSlug === 'komputer') {
        const filtered = dataRapih.filter(item => item.bab === babSlug);
        if (filtered.length > 0) dataSesuaiBab = filtered;
      } else if (mapelSlug === 'ipa') {
        const ipaCategories = {
          "makhluk-hidup": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 31, 32, 33, 34, 35, 36, 37, 43, 44, 45, 46, 47, 48, 49, 51, 52, 53, 55, 56, 59, 63, 64, 65, 66, 67, 69, 71, 73, 74, 76, 77, 83, 84, 85, 86, 87, 88, 96, 98, 99],
          "benda-sifat": [16, 17, 18, 19, 20, 21, 38, 39, 40, 41, 42, 57, 60, 70, 75, 78, 79, 80, 81, 89, 91, 92, 97],
          "gaya-energi": [22, 23, 24, 25, 26, 27, 28, 29, 30, 50, 54, 58, 61, 62, 68, 72, 82, 90, 93, 94, 95, 100]
        };
        const allowedIds = ipaCategories[babSlug] || [];
        if (allowedIds.length > 0) {
          dataSesuaiBab = dataRapih.filter(item => allowedIds.includes(item.idSoalOriginal));
        }
      } else if (mapelSlug === 'bahasa-inggris' || mapelSlug === 'vocab') {
        if (babSlug === 'vocab') {
          dataSesuaiBab = dataRapih.filter(item => item.idSoalOriginal >= 1 && item.idSoalOriginal <= 55);
        } else if (babSlug === 'reading') {
          dataSesuaiBab = dataRapih.filter(item =>
            (item.idSoalOriginal >= 56 && item.idSoalOriginal <= 75) ||
            (item.idSoalOriginal >= 132 && item.idSoalOriginal <= 135)
          );
        } else if (babSlug === 'grammar') {
          dataSesuaiBab = dataRapih.filter(item =>
            (item.idSoalOriginal >= 76 && item.idSoalOriginal <= 131) ||
            (item.idSoalOriginal >= 136 && item.idSoalOriginal <= 140)
          );
        }
      }

      // Prioritaskan hingga 4 soal bergambar agar Evaluasi Bab selalu ada kuis gambarnya
      const bergambar = dataSesuaiBab.filter(item => item.gambar).sort(() => 0.5 - Math.random());
      const teksSaja = dataSesuaiBab.filter(item => !item.gambar).sort(() => 0.5 - Math.random());
      const maxSoal = Math.min(dataSesuaiBab.length, 10);
      const ambilGambar = bergambar.slice(0, Math.min(bergambar.length, 4));
      const sisaSlot = Math.max(0, maxSoal - ambilGambar.length);
      const campuran = [...ambilGambar, ...teksSaja.slice(0, sisaSlot)].sort(() => 0.5 - Math.random());
      setSoalUjian(campuran);
      }

      setLoading(false);
    }, 0);

    return () => clearTimeout(timer);
  }, [mapelSlug, babSlug]); // Dependency mapelSlug agar berubah saat ganti mapel

  // ==========================================
  // SISA KODE KE BAWAH TIDAK DIUBAH (SAMA SEPERTI ASLIMU)
  // ==========================================

  const handlePilihJawaban = (val) => {
    setJawabanUser({ ...jawabanUser, [indexSoal]: val });
  };

  const handleNext = () => {
    if (indexSoal < soalUjian.length - 1) setIndexSoal(indexSoal + 1);
  };

  const handlePrev = () => {
    if (indexSoal > 0) setIndexSoal(indexSoal - 1);
  };

  const handleSelesai = () => {
    if (soalUjian.length === 0) return;
    let benar = 0;
    soalUjian.forEach((soal, idx) => {
       if (jawabanUser[idx] === soal["JAWABAN BENAR"]) benar++;
    });

    stopSpeaking();
    const namaBab = babSlug ? `Evaluasi ${babSlug.replace(/-/g, " ")}` : "Evaluasi Bab";

    // Simpan hasil untuk halaman Result
    localStorage.setItem("hasilUjian", JSON.stringify({
      mapelSlug,
      babSlug: namaBab,
      babSlugRaw: babSlug,
      sumber: "evaluasi",
      nilai: Math.round((benar / soalUjian.length) * 100),
      benar,
      salah: soalUjian.length - benar,
      totalSoal: soalUjian.length,
      jawabanUser,
      soalUjian
    }));

    router.push("/result");
  };

  if (loading) return <div className="h-screen flex items-center justify-center text-gray-400 font-bold">Menyiapkan Soal...</div>;
  if (soalUjian.length === 0) return <div className="h-screen flex items-center justify-center text-gray-500">Soal tidak ditemukan untuk mapel ini.</div>;

  const soalAktif = soalUjian[indexSoal];
  const totalTerjawab = Object.keys(jawabanUser).length;
  const totalKosong = soalUjian.length - totalTerjawab;

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      <audio ref={audioRef} src="/backsound.mp3" loop />
      {/* HEADER */}
      <div className="bg-white px-4 md:px-6 py-3 shadow-sm sticky top-0 z-20 flex flex-wrap justify-between items-center gap-2">
         <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Evaluasi Bab</span>
            <h1 className="text-base md:text-lg font-bold text-blue-900 capitalize">{babSlug?.replace(/-/g, " ") || mapelSlug}</h1>
         </div>
         <div className="flex items-center gap-2">
            <div
              className="min-h-10 px-3 rounded-xl font-bold text-sm flex items-center gap-1.5 border bg-blue-50 text-blue-700 border-blue-200 select-none"
              title="Jumlah soal terjawab"
            >
              <LayoutGrid size={16} /> {totalTerjawab}/{soalUjian.length}
            </div>
            <button
              type="button"
              onClick={() => setShowScratchpad(true)}
              className="min-h-10 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-sm flex items-center gap-1.5 cursor-pointer transition"
            >
              <PenTool size={16} /> <span className="hidden sm:inline">Corat-coret</span>
            </button>
            <button
              type="button"
              onClick={toggleMusic}
              className="min-h-10 min-w-10 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition cursor-pointer"
              title={isMuted ? "Putar Musik" : "Matikan Musik"}
              aria-label={isMuted ? "Putar Musik" : "Matikan Musik"}
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <div className="text-sm font-bold bg-blue-50 text-blue-600 px-3 py-2 rounded-xl border border-blue-100">
               {indexSoal + 1} / {soalUjian.length}
            </div>
         </div>
      </div>

      <div className="bg-white border-b-2 border-blue-100 px-3 sm:px-4 md:px-6 py-2.5 md:py-4 shadow-sm">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 md:mb-3 text-[11px] sm:text-xs font-bold text-gray-500">
            <span className="hidden sm:inline">Pilih Nomor Soal:</span>
            <div className="flex flex-wrap gap-3">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-green-500 inline-block"></span> Dijawab ({totalTerjawab})</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-gray-200 inline-block"></span> Kosong ({totalKosong})</span>
            </div>
          </div>
          <div className="flex md:grid md:grid-cols-10 gap-1.5 md:gap-2 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
            {soalUjian.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setIndexSoal(idx)}
                className={`shrink-0 min-w-10 h-10 md:min-w-0 md:min-h-11 rounded-xl font-black text-xs sm:text-sm border cursor-pointer transition ${
                  jawabanUser[idx] ? "bg-green-500 text-white border-green-600" : "bg-gray-100 text-gray-600 border-gray-200"
                } ${idx === indexSoal ? "ring-3 ring-blue-300" : ""}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ScratchpadModal
        isOpen={showScratchpad}
        onClose={() => setShowScratchpad(false)}
        title={`Corat-coret — Soal ${indexSoal + 1}`}
      />

      <dialog
        ref={confirmDialogRef}
        onClose={() => setShowConfirm(false)}
        className="m-auto w-[92vw] max-w-md rounded-3xl bg-white p-6 md:p-8 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm border-4 border-blue-100 text-center"
      >
        <h3 className="text-2xl font-black text-[#2E2856] mb-2">Kumpulkan Evaluasi?</h3>
        <p className="text-gray-500 text-sm mb-6">
          Terjawab <strong className="text-green-600">{totalTerjawab}</strong> dari <strong>{soalUjian.length}</strong> soal ({totalKosong} belum dijawab).
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowConfirm(false)}
            className="flex-1 py-3 min-h-12 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
          >
            Cek Lagi
          </button>
          <button
            type="button"
            onClick={() => {
              setShowConfirm(false);
              handleSelesai();
            }}
            className="flex-1 py-3 min-h-12 rounded-2xl bg-[#00CBB8] hover:bg-teal-500 text-white font-black shadow-lg cursor-pointer"
          >
            Ya, Selesai!
          </button>
        </div>
      </dialog>

      <main className="flex-1 max-w-3xl mx-auto w-full p-6 pb-28 flex flex-col justify-center">
        <h2 className="text-xl md:text-2xl font-bold text-[#2E2856] mb-4 text-center leading-relaxed whitespace-pre-line">
           {soalAktif.PERTANYAAN}
        </h2>
        {isEnglish && (
          <div className="flex justify-center mb-6">
            <button
              type="button"
              onClick={() => speakEnglish(soalAktif.PERTANYAAN)}
              className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-4 py-2 rounded-full text-sm font-bold cursor-pointer transition"
            >
              <Volume2 size={16} /> Dengarkan
            </button>
          </div>
        )}

        {soalAktif.gambar && (
          <div className="flex justify-center mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
            <img
              src={soalAktif.gambar}
              alt="Pertanyaan"
              style={{ maxHeight: "320px", width: "auto", maxWidth: "100%", objectFit: "contain" }}
              loading="lazy"
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {["A", "B", "C", "D"].map((opsi) => (
            <button
              key={opsi}
              onClick={() => handlePilihJawaban(opsi)}
              className={`p-4 rounded-xl border-2 text-left font-bold transition-all flex items-center gap-3
                ${jawabanUser[indexSoal] === opsi 
                  ? "border-blue-500 bg-blue-50 text-blue-700 shadow-md" 
                  : "border-gray-200 bg-white hover:bg-gray-50 text-gray-600"
                }
              `}
            >
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm border 
                 ${jawabanUser[indexSoal] === opsi ? "bg-blue-600 text-white border-blue-600" : "bg-gray-100 border-gray-200 text-gray-500"}
              `}>
                {opsi}
              </span>
              <span className="text-lg">{soalAktif[opsi]}</span>
            </button>
          ))}
        </div>
      </main>

      <div className="fixed bottom-0 w-full bg-white p-4 border-t border-gray-100 flex justify-center z-20">
         <div className="max-w-3xl w-full flex justify-between items-center gap-4">
            <button 
              onClick={handlePrev}
              disabled={indexSoal === 0}
              className={`flex-1 py-3 rounded-xl font-bold border transition ${indexSoal === 0 ? "text-gray-300 border-gray-100" : "text-gray-600 border-gray-200 hover:bg-gray-50"}`}
            >
              <ChevronLeft size={20} className="inline mr-1"/> Prev
            </button>

            {indexSoal === soalUjian.length - 1 ? (
              <button onClick={() => setShowConfirm(true)} className="flex-1 py-3.5 min-h-12 rounded-xl font-black bg-[#00CBB8] text-white shadow-lg hover:bg-teal-500 transition cursor-pointer">
                Selesai
              </button>
            ) : (
              <button onClick={handleNext} className="flex-1 py-3.5 min-h-12 rounded-xl font-bold bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition cursor-pointer flex items-center justify-center gap-1">
                Next <ChevronRight size={20} />
              </button>
            )}
         </div>
      </div>
    </div>
  );
}