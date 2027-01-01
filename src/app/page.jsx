"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Credit from "@/components/Credit"; 
import Image from "next/image";

export default function Beranda() {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    // Cek apakah user sudah pernah melihat popup pembaruan ini
    const hasSeen = localStorage.getItem("hasSeenMaintenancePopupV2");
    if (!hasSeen) {
      const timer = setTimeout(() => setShowPopup(true), 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClosePopup = () => {
    localStorage.setItem("hasSeenMaintenancePopupV2", "true");
    setShowPopup(false);
  };

  return (
    <div className="home-container">
      {/* POPUP PEMBARUAN APLIKASI (Hanya muncul 1 kali) */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md p-4 transition-all duration-300">
          <div className="bg-white rounded-[2rem] shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col border-4 border-white ring-8 ring-blue-50/50 transform transition-all duration-300 overflow-hidden">
            
            {/* Header dengan Gradasi Ceria (shrink-0) */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-center text-white relative shrink-0">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
              <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-indigo-400/20 rounded-full blur-xl"></div>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto text-2xl mb-2 backdrop-blur-sm shadow-inner animate-bounce">
                📢
              </div>
              <h3 className="text-xl md:text-2xl font-black tracking-tight">Kabar Gembira! ✨</h3>
              <p className="text-white/80 text-xs md:text-sm font-semibold mt-1">Aplikasi 60KUIZ Sudah Diperbarui</p>
              <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold backdrop-blur-sm">
                Pembaruan: 1 Januari 2027
              </span>
            </div>

            {/* Konten Scrollable untuk Murid, Guru, & Orang Tua (flex-1 overflow-y-auto) */}
            <div className="p-6 md:p-8 space-y-5 text-gray-700 overflow-y-auto flex-1 text-left">
              <p className="text-center font-bold text-[#2E2856] text-sm md:text-base leading-relaxed">
                Halo Ayah/Bunda, Bapak/Ibu Guru, dan Sahabat Juara! Kami telah melakukan pembaruan seru agar belajar jadi makin menyenangkan:
              </p>

              <div className="space-y-4">
                {/* Poin 1: Kuis Beregu */}
                <div className="flex gap-3 items-start">
                  <div className="bg-amber-100 text-amber-700 w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0 font-bold shadow-sm">
                    🏆
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[#2E2856] text-sm md:text-base">Fitur Baru: Kuis Beregu</h4>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5">Sekarang bisa lomba seru antartim dengan 3 mode: Bergantian (2–4 tim), Rebutan, dan Lomba Cepat kanan–kiri yang bisa ditekan bersamaan dengan pilihan jawaban teracak.</p>
                  </div>
                </div>

                {/* Poin 2: Mapel Komputer & Bank Soal Baru */}
                <div className="flex gap-3 items-start">
                  <div className="bg-blue-100 text-blue-600 w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0 font-bold shadow-sm">
                    💻
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[#2E2856] text-sm md:text-base">Mapel Komputer Lengkap & Soal Bergambar</h4>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5">Materi dan kuis Komputer kini tersedia lengkap (Berpikir Komputasional, Ms. Word, Excel & Internet Aman). Soal Matematika juga ditambah diagram bergambar.</p>
                  </div>
                </div>

                {/* Poin 3: Materi & Bahasa Lebih Pas untuk SD */}
                <div className="flex gap-3 items-start">
                  <div className="bg-green-100 text-green-700 w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0 font-bold shadow-sm">
                    📚
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[#2E2856] text-sm md:text-base">Materi & Soal Lebih Mudah Dipahami</h4>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5">Materi Pecahan kini memakai ilustrasi visual, bab Reading & Grammar Bahasa Inggris lengkap dengan tombol Dengarkan, dan beberapa soal IPA yang terlalu sulit sudah disederhanakan untuk kelas 5 & 6.</p>
                  </div>
                </div>

                {/* Poin 4: Corat-coret & Tampilan Kelas */}
                <div className="flex gap-3 items-start">
                  <div className="bg-purple-100 text-purple-700 w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0 font-bold shadow-sm">
                    ✏️
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[#2E2856] text-sm md:text-base">Papan Corat-coret & Kontrol Layar Kelas</h4>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5">Tersedia papan corat-coret langsung di layar (termasuk di kotak masing-masing tim saat Lomba Cepat), daftar nomor soal selalu tampil, Mode Diskusi Kelas, serta tombol ukuran teks A/A+ dan Layar Penuh.</p>
                  </div>
                </div>

                {/* Poin 5: Stabilitas & Rekap Nilai */}
                <div className="flex gap-3 items-start">
                  <div className="bg-teal-100 text-teal-700 w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0 font-bold shadow-sm">
                    ⚡
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[#2E2856] text-sm md:text-base">Lebih Lancar, Aman & Nyaman di HP</h4>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5">Tampilan HP lebih rapi dan proporsional, progres ujian otomatis tersimpan jika halaman ter-refresh, serta tersedia skor terbaik lokal dan unduh rekap nilai (CSV).</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tombol Mulai Tetap di Bawah (shrink-0) */}
            <div className="p-6 pt-4 text-center shrink-0 border-t border-gray-100 bg-gray-50 rounded-b-[2rem]">
              <button
                onClick={handleClosePopup}
                className="w-full bg-gradient-to-r from-yellow-400 to-amber-400 hover:from-yellow-500 hover:to-amber-500 text-blue-950 font-black py-3 md:py-4 rounded-xl md:rounded-2xl text-base md:text-lg shadow-lg hover:scale-102 hover:shadow-xl transition-all cursor-pointer text-center mb-3"
              >
                Siap, Ayo Belajar! 🚀
              </button>
              <span className="text-[10px] md:text-[11px] text-gray-400 font-bold block">
                Salam hangat dari Tim KKN PPM Kelompok 60 ITERA 2026 💙
              </span>
            </div>

          </div>
        </div>
      )}
      
      {/* BAGIAN TENGAH (HERO) */}
      <main className="hero-wrapper">
        <div className="hero-grid">
          
          {/* KOLOM KIRI: Teks & Tombol */}
          <div className="hero-text-col">
            <div>
              <h1 className="hero-title-primary">
                Halo Juara Cilik!
              </h1>
              <h2 className="hero-title-secondary">
                Ayo Main Sambil Belajar!
              </h2>
            </div>

            <p className="hero-desc">
              Pilih mata pelajaran yang ingin kamu pelajari, baca materi dan 
              selesaikan soal yang diberikan, dan dapatkan nilai yang paling tinggi!
            </p>

            <div>
              <Link href="/modul" className="nav-btn-highlight">
                MULAI BELAJAR
              </Link>
            </div>
          </div>

          {/* KOLOM KANAN: Tempat Gambar */}
          <div className="hero-img-col" >
                <Image src="/images/anak juara 1_1.png" width={600} height={600} alt="Hero" />     
          </div>

        </div>
      </main>

      {/* FOOTER */}
      <Credit />

    </div>
  );
}