"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, Maximize2, Minimize2, Type } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [largeText, setLargeText] = useState(false);

  useEffect(() => {
    const savedScale = localStorage.getItem("fontScaleLg") === "true";
    if (savedScale) {
      document.documentElement.classList.add("font-scale-lg");
      const timer = setTimeout(() => setLargeText(true), 0);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => setIsOpen(false);

  const toggleLargeText = () => {
    setLargeText((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("font-scale-lg", next);
      localStorage.setItem("fontScaleLg", String(next));
      return next;
    });
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Abaikan jika browser/IFP tidak mengizinkan fullscreen API
    }
  };

  return (
    <nav className="navbar-container relative">
      <div className="navbar-content">
        
        {/* LOGO KIRI */}
        <Link href="/" className="nav-logo" onClick={closeMenu}>
          <span className="shrink-0"><Image src="/images/IconLogo.png" alt="Logo" width={42} height={42} className="md:w-14 md:h-14 w-10 h-10" /></span> 
          <span>60KUIZ</span>
        </Link>

        {/* MENU DESKTOP (Tersembunyi di Mobile) */}
        <div className="hidden md:flex items-center gap-3 lg:gap-5">
          <Link href="/" className="nav-link">
            Beranda
          </Link>
          
          <Link href="/modul" className="nav-link">
            Belajar Materi
          </Link>

          <Link href="/beregu" className="nav-link">
            Kuis Beregu
          </Link>
          
          <Link href="/ujian" className="nav-btn-highlight">
            Ujian Akhir
          </Link>

          <Link href="/about" className="nav-link">
            Tentang Kami
          </Link>

          {/* Kontrol khusus Smartboard / IFP */}
          <div className="flex items-center gap-1.5 pl-2 border-l border-gray-200">
            <button
              type="button"
              onClick={toggleLargeText}
              aria-label={largeText ? "Kecilkan ukuran teks" : "Perbesar ukuran teks"}
              aria-pressed={largeText}
              title={largeText ? "Ukuran Teks: Besar (klik untuk Normal)" : "Ukuran Teks: Normal (klik untuk Besar)"}
              className={`min-h-10 px-3 rounded-xl font-black text-xs flex items-center gap-1 border transition cursor-pointer active:scale-95 ${
                largeText
                  ? "bg-blue-600 text-white border-blue-700"
                  : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              <Type size={16} />
              <span>{largeText ? "A+" : "A"}</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Keluar layar penuh" : "Mode layar penuh"}
              title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
              className="min-h-10 min-w-10 rounded-xl bg-gray-100 text-gray-700 border border-gray-200 hover:bg-blue-50 hover:text-blue-700 flex items-center justify-center transition cursor-pointer active:scale-95"
            >
              {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
          </div>
        </div>

        {/* TOMBOL MOBILE */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleLargeText}
            aria-label={largeText ? "Kecilkan ukuran teks" : "Perbesar ukuran teks"}
            className={`min-h-10 px-2.5 rounded-xl font-black text-xs flex items-center gap-1 border transition cursor-pointer ${
              largeText
                ? "bg-blue-600 text-white border-blue-700"
                : "bg-gray-100 text-gray-700 border-gray-200"
            }`}
          >
            <Type size={15} />
            <span>{largeText ? "A+" : "A"}</span>
          </button>

          <button 
            onClick={toggleMenu}
            className="p-2 text-blue-900 hover:bg-gray-100 rounded-xl transition cursor-pointer"
            aria-label="Toggle Menu"
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

      </div>

      {/* DROPDOWN MENU MOBILE */}
      {isOpen && (
        <div className="absolute top-[100%] left-0 w-full bg-white border-b-4 border-blue-100 shadow-lg md:hidden flex flex-col p-6 gap-4 z-50 animate-in slide-in-from-top-5 duration-200">
          <Link 
            href="/" 
            className="text-lg font-bold text-gray-600 hover:text-blue-600 py-2 border-b border-gray-100 transition"
            onClick={closeMenu}
          >
            Beranda
          </Link>
          
          <Link 
            href="/modul" 
            className="text-lg font-bold text-gray-600 hover:text-blue-600 py-2 border-b border-gray-100 transition"
            onClick={closeMenu}
          >
            Belajar Materi
          </Link>

          <Link 
            href="/beregu" 
            className="text-lg font-bold text-gray-600 hover:text-blue-600 py-2 border-b border-gray-100 transition"
            onClick={closeMenu}
          >
            Kuis Beregu
          </Link>

          <Link 
            href="/about" 
            className="text-lg font-bold text-gray-600 hover:text-blue-600 py-2 border-b border-gray-100 transition"
            onClick={closeMenu}
          >
            Tentang Kami
          </Link>
          
          <Link 
            href="/ujian" 
            className="w-full text-center bg-yellow-400 text-blue-950 py-3 rounded-xl font-bold shadow-md hover:bg-yellow-500 active:translate-y-0.5 border-b-4 border-yellow-600 transition"
            onClick={closeMenu}
          >
            Ujian Akhir
          </Link>

          <button
            type="button"
            onClick={() => {
              toggleFullscreen();
              closeMenu();
            }}
            className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold border border-gray-200 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            <span>{isFullscreen ? "Keluar Layar Penuh" : "Mode Layar Penuh"}</span>
          </button>
        </div>
      )}
    </nav>
  );
}