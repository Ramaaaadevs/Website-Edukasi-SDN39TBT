// src/data/alur-belajar.js
import Image from "next/image";
// Import JSON Soal
import soalPecahan from "@/data/mtk-kelas5-pecahan.json";
import soalBingGreeting from "@/data/bing-kelas5-greeting.json";
import soalIpa from "@/data/soalIpa.json";
import soalKomputer from "@/data/komputer.json";
// Import Helper Baru
import { ambilSoalById } from "@/utils/ambilSoal";
import { PizzaFraction, BarFraction, StackedFraction } from "@/components/FractionVisual";

// =========================================
// DEFINISI ID SOAL (CONSTANTS)
// =========================================
// Tips: Ubah angka di dalam kurung [] sesuai "ID SOAL" di file JSON kamu.

// --- IDs Matematika ---
const MTK_PECAHAN_PENJUMLAHAN = [1, 3, 4];
const MTK_PECAHAN_PENGURANGAN = [8, 9, 10];
const MTK_PECAHAN_PERKALIAN = [12, 13, 14];
const MTK_PECAHAN_PEMBAGIAN = [15, 16, 17];
// --- IDs Bahasa Inggris ---
const BING_GREETING_L1 = [41, 42, 23];
const BING_INTRO_L2    = [40, 44, 51];
const BING_PARTING_L3  = [43, 55, 58];

export const databaseAlurBelajar = {
  // =========================================
  // MATEMATIKA
  // =========================================
  
  // --- PECAHAN ---
  "pecahan": [
    {
      tipe: "materi",
      judul: "1. Apa itu Pecahan?",
      isi: (
        <div className="space-y-5 text-gray-700 text-lg leading-relaxed">
          <p>Bayangkan kamu punya <strong>1 loyang pizza</strong>. Kalau dipotong jadi <strong>4 bagian sama besar</strong>, lalu kamu ambil 1 potong, nilainya adalah:</p>
          <div className="flex flex-wrap items-center justify-center gap-8 bg-orange-50 p-6 rounded-2xl border border-orange-200">
            <PizzaFraction total={4} terisi={1} color="#f97316" label="1 dari 4 potong" />
            <div className="flex items-center gap-4">
              <StackedFraction atas={1} bawah={4} color="text-orange-700" size="lg" />
              <div className="text-sm sm:text-base space-y-1">
                <p>Angka atas = <strong>Pembilang</strong> (bagian yang diambil)</p>
                <p>Angka bawah = <strong>Penyebut</strong> (jumlah seluruh potongan)</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 bg-blue-50 p-4 rounded-2xl border border-blue-200">
            <PizzaFraction total={4} terisi={2} color="#3b82f6" size={88} label="2/4 (setengah)" />
            <PizzaFraction total={2} terisi={1} color="#10b981" size={88} label="1/2 (setengah)" />
            <p className="text-sm text-blue-900 font-bold max-w-xs">
              Ternyata 2/4 sama besar dengan 1/2! Pecahan seperti ini disebut <strong>pecahan senilai</strong>.
            </p>
          </div>
        </div>
      ),
    },
    {
      tipe: "materi",
      judul: "2. Penjumlahan Pecahan",
      isi: (
        <div className="space-y-5 text-gray-700 text-lg">
          <div className="bg-blue-50 p-5 rounded-2xl border border-blue-200 space-y-3">
            <p className="font-bold text-blue-900">A. Jika penyebutnya sudah sama → langsung jumlahkan atasnya:</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <BarFraction total={5} terisi={1} color="bg-blue-500" label="1/5" />
              <span className="text-2xl font-black text-blue-900">+</span>
              <BarFraction total={5} terisi={2} color="bg-sky-500" label="2/5" />
              <span className="text-2xl font-black text-blue-900">=</span>
              <BarFraction total={5} terisi={3} color="bg-green-500" label="3/5" />
            </div>
          </div>
          <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200 space-y-2">
            <p className="font-bold text-amber-900">B. Jika penyebutnya berbeda → samakan dulu (pakai KPK):</p>
            <div className="flex flex-wrap items-center justify-center gap-2 text-lg font-bold">
              <StackedFraction atas={2} bawah={5} />
              <span>+</span>
              <StackedFraction atas={1} bawah={4} />
              <span>=</span>
              <StackedFraction atas={8} bawah={20} color="text-amber-700" />
              <span>+</span>
              <StackedFraction atas={5} bawah={20} color="text-amber-700" />
              <span>=</span>
              <StackedFraction atas={13} bawah={20} color="text-green-700" />
            </div>
            <p className="text-sm text-gray-600 text-center">Penyebut 5 dan 4 disamakan jadi <strong>20</strong>, lalu atasnya ikut dikali supaya nilainya tetap sama.</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Cek Pemahaman Penjumlahan",
      soal: ambilSoalById(soalPecahan, [71, 3, 4]), 
    },
    {
      tipe: "materi",
      judul: "3. Pengurangan Pecahan",
      isi: (
        <div className="space-y-5 text-gray-700 text-lg">
          <p>Caranya sama persis seperti penjumlahan: pastikan penyebutnya sama, lalu kurangi pembilangnya saja.</p>
          <div className="bg-red-50 p-5 rounded-2xl border border-red-200 flex flex-col items-center gap-3">
            <BarFraction total={4} terisi={3} crossedFrom={2} color="bg-orange-500" label="Punya 3/4, diambil 1/4" />
            <div className="flex flex-wrap items-center justify-center gap-2 font-bold">
              <StackedFraction atas={3} bawah={4} />
              <span>−</span>
              <StackedFraction atas={1} bawah={4} />
              <span>=</span>
              <StackedFraction atas={2} bawah={4} color="text-green-700" />
              <span>=</span>
              <StackedFraction atas={1} bawah={2} color="text-green-700" />
            </div>
            <p className="text-sm text-gray-600">Kalau hasilnya masih bisa diperkecil (2/4 → 1/2), jangan lupa disederhanakan ya!</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Cek Pemahaman Pengurangan",
      soal: ambilSoalById(soalPecahan, [72, 8, 9]), 
    },
    {
      tipe: "materi",
      judul: "4. Perkalian Pecahan",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Perkalian pecahan paling gampang: <strong>atas kali atas, bawah kali bawah</strong>. Tidak perlu menyamakan penyebut!</p>
          <div className="bg-purple-50 p-5 rounded-2xl border border-purple-200 flex flex-wrap items-center justify-center gap-2 font-bold">
            <StackedFraction atas={3} bawah={4} color="text-purple-800" size="lg" />
            <span className="text-2xl">×</span>
            <StackedFraction atas={2} bawah={5} color="text-purple-800" size="lg" />
            <span className="text-2xl">=</span>
            <StackedFraction atas="3 × 2" bawah="4 × 5" color="text-blue-700" />
            <span className="text-2xl">=</span>
            <StackedFraction atas={6} bawah={20} color="text-green-700" size="lg" />
            <span className="text-2xl">=</span>
            <StackedFraction atas={3} bawah={10} color="text-green-700" size="lg" />
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Cek Pemahaman Perkalian",
      soal: ambilSoalById(soalPecahan, MTK_PECAHAN_PERKALIAN),
    },
    {
      tipe: "materi",
      judul: "5. Pembagian Pecahan",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Trik mudah: <strong>ubah tanda bagi (:) jadi kali (×), lalu balik pecahan kedua</strong>.</p>
          <div className="bg-teal-50 p-5 rounded-2xl border border-teal-200 flex flex-wrap items-center justify-center gap-2 font-bold">
            <StackedFraction atas={3} bawah={4} color="text-teal-800" size="lg" />
            <span className="text-2xl">:</span>
            <StackedFraction atas={1} bawah={2} color="text-teal-800" size="lg" />
            <span className="text-2xl">=</span>
            <StackedFraction atas={3} bawah={4} color="text-blue-700" size="lg" />
            <span className="text-2xl">×</span>
            <StackedFraction atas={2} bawah={1} color="text-orange-600" size="lg" />
            <span className="text-2xl">=</span>
            <StackedFraction atas={6} bawah={4} color="text-green-700" size="lg" />
            <span className="text-2xl">=</span>
            <span className="text-2xl font-black text-green-700">1</span>
            <StackedFraction atas={1} bawah={2} color="text-green-700" />
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Cek Pemahaman Pembagian",
      soal: ambilSoalById(soalPecahan, MTK_PECAHAN_PEMBAGIAN),
    },
    {
      tipe: "selesai",
      judul: "Bab Pecahan Selesai!",
      isi: "Keren! Kamu sudah paham penjumlahan, pengurangan, perkalian, dan pembagian pecahan. Siap ikut evaluasi?",
    }
  ],

  // --- PERBANDINGAN ---
  "perbandingan": [
    {
      tipe: "materi",
      judul: "Apa itu Perbandingan?",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Perbandingan adalah membandingkan dua nilai atau lebih dari suatu besaran yang sejenis.</p>
          <p>Contoh: Umur Andi 10 tahun, Budi 15 tahun. Perbandingannya <strong>10 : 15</strong> atau <strong>2 : 3</strong>.</p>
        </div>
      ),
    },
    {
      tipe: "materi",
      judul: "Satuan Berbeda",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Jika satuannya beda, samakan dulu! Contoh: 1 meter dan 50 cm diubah meter jadi 100 cm dulu.</p>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Cek Pemahaman",
      // Di kode lama kamu pakai soalPecahan, pastikan nanti diganti soalPerbandingan jika sudah ada
      soal: ambilSoalById(soalPecahan, [76, 21, 23]), 
    },
    {
      tipe: "materi",
      judul: "Skala",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Skala = Jarak Peta : Jarak Sebenarnya.</p>
          <p>Contoh: 1 : 100.000 artinya 1 cm di peta = 1 km jarak asli.</p>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan Skala",
      soal: ambilSoalById(soalPecahan, [75, 19, 20]), 
    },
    {
      tipe: "selesai",
      judul: "Materi Selesai",
      isi: "Materi perbandingan selesai dipelajari.",
    }
  ],

  // --- BANGUN RUANG ---
// --- BANGUN RUANG ---
  "bangun-ruang": [
    // --- SESI 1: KUBUS ---
    {
      tipe: "materi",
      judul: "1. Mengenal Kubus",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>
            <strong>Kubus</strong> adalah bangun ruang yang istimewa karena semua rusuknya sama panjang dan semua sisinya berbentuk persegi. 
          </p>
          
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
            <h4 className="font-bold text-blue-800 mb-2">Ciri-ciri Kubus:</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li>Memiliki <strong>6 sisi</strong> berbentuk persegi.</li>
              <li>Memiliki <strong>12 rusuk</strong> yang sama panjang.</li>
              <li>Memiliki <strong>8 titik sudut</strong>.</li>
            </ul>
          </div>

          <div className="bg-green-50 p-4 rounded-xl border border-green-200 text-center">
            <p className="font-bold text-green-800">Rumus Volume Kubus:</p>
            <p className="text-2xl font-mono mt-2">V = s × s × s</p>
            <p className="text-sm text-gray-500 mt-1">(s = panjang rusuk)</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan: Volume Kubus",
      soal: ambilSoalById(soalPecahan, [77, 26, 31]), 
    },

    // --- SESI 2: BALOK ---
    {
      tipe: "materi",
      judul: "2. Mengenal Balok",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>
            <strong>Balok</strong> mirip seperti kardus sepatu atau kotak pasta gigi. Sisinya berbentuk persegi panjang. 
          </p>

          <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
            <h4 className="font-bold text-orange-800 mb-2">Komponen Balok:</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>p</strong> = Panjang (sisi terpanjang)</li>
              <li><strong>l</strong> = Lebar (sisi miring/pendek)</li>
              <li><strong>t</strong> = Tinggi (sisi tegak)</li>
            </ul>
          </div>

          <div className="bg-purple-50 p-4 rounded-xl border border-purple-200 text-center">
            <p className="font-bold text-purple-800">Rumus Volume Balok:</p>
            <p className="text-2xl font-mono mt-2">V = p × l × t</p>
            <p className="text-sm text-gray-500 mt-1">(Panjang × Lebar × Tinggi)</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan: Volume Balok",
      soal: ambilSoalById(soalPecahan, [78, 80, 34]), 
    },

    // --- SELESAI ---
    {
      tipe: "selesai",
      judul: "Bab Bangun Ruang Selesai!",
      isi: "Kamu sudah menguasai Kubus dan Balok. Siap untuk Evaluasi?",
    },
  ],
    // --- FPB & KPK ---
  "fpb-kpk": [
    // --- SESI 1: PERPANGKATAN (DASAR) ---
    {
      tipe: "materi",
      judul: "1. Bilangan Pangkat",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Sebelum masuk ke FPB & KPK, kita harus paham pangkat.</p>
          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200 text-center">
            <p className="font-bold text-indigo-900">Apa itu Pangkat?</p>
            <p>Perkalian berulang dari bilangan yang sama.</p>
            <p className="text-2xl font-mono mt-2">4² = 4 × 4 = 16</p>
            <p className="text-2xl font-mono">5² = 5 × 5 = 25</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan Pangkat Dua",
      soal: ambilSoalById(soalPecahan, [35, 36]), 
    },

    // --- SESI 2: FAKTOR PRIMA (POHON FAKTOR) ---
    {
      tipe: "materi",
      judul: "2. Pohon Faktor & Bilangan Prima",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Untuk mencari FPB/KPK, kita gunakan <strong>Pohon Faktor</strong>.</p>
          <p>Ingat <strong>Bilangan Prima</strong> (hanya bisa dibagi 1 dan dirinya sendiri):</p>
          <div className="flex gap-2 justify-center font-bold text-white">
            <span className="bg-red-400 p-2 rounded-full w-10 h-10 flex items-center justify-center">2</span>
            <span className="bg-red-400 p-2 rounded-full w-10 h-10 flex items-center justify-center">3</span>
            <span className="bg-red-400 p-2 rounded-full w-10 h-10 flex items-center justify-center">5</span>
            <span className="bg-red-400 p-2 rounded-full w-10 h-10 flex items-center justify-center">7</span>
          </div>
          <p className="text-sm text-gray-500 text-center mt-2">*Bagi terus angka dengan bilangan prima ini sampai habis!</p>
        </div>
      ),
    },

    // --- SESI 3: KPK ---
    {
      tipe: "materi",
      judul: "3. KPK (Si Serakah)",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p><strong>KPK (Kelipatan Persekutuan Terkecil)</strong>.</p>
          <p>Cara Mengingat: <strong>KPK itu SERAKAH!</strong></p>
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 text-center font-mono text-sm">
            <p className="font-sans font-bold text-blue-800 mb-2">Contoh Pohon Faktor (12):</p>
            <div className="inline-flex flex-col items-center gap-1">
              <span className="bg-blue-600 text-white px-3 py-1 rounded-full font-bold">12</span>
              <span className="text-blue-400">↙ &nbsp; ↘</span>
              <div className="flex gap-6">
                <span className="bg-red-500 text-white px-2.5 py-0.5 rounded-full font-bold">2</span>
                <span className="bg-blue-200 text-blue-900 px-2.5 py-0.5 rounded-full font-bold">6</span>
              </div>
              <span className="text-blue-400 pl-8">↙ &nbsp; ↘</span>
              <div className="flex gap-4 pl-8">
                <span className="bg-red-500 text-white px-2.5 py-0.5 rounded-full font-bold">2</span>
                <span className="bg-red-500 text-white px-2.5 py-0.5 rounded-full font-bold">3</span>
              </div>
            </div>
            <p className="font-sans text-gray-600 mt-2">Faktorisasi prima 12 = <strong>2² × 3</strong></p>
          </div>
          <ul className="bg-green-50 p-4 rounded-xl border border-green-200 list-decimal pl-5 space-y-2">
            <li>Tulis semua faktorisasi prima.</li>
            <li>Ambil <strong>SEMUA</strong> angka.</li>
            <li>Jika angkanya sama, ambil pangkat yang <strong>TERBESAR</strong>.</li>
          </ul>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan Mencari KPK",
      soal: ambilSoalById(soalPecahan, [38, 40]), 
    },

    // --- SESI 4: FPB ---
    {
      tipe: "materi",
      judul: "4. FPB (Si Pemilih)",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p><strong>FPB (Faktor Persekutuan Terbesar)</strong>.</p>
          <p>Cara Mengingat: <strong>FPB itu PEMILIH!</strong></p>
          <ul className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 list-decimal pl-5 space-y-2">
            <li>Tulis semua faktorisasi prima.</li>
            <li>Hanya ambil angka yang <strong>SAMA/KEMBAR</strong> saja.</li>
            <li>Ambil pangkat yang <strong>TERKECIL</strong>.</li>
          </ul>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan Mencari FPB",
      soal: ambilSoalById(soalPecahan, [81, 82, 39]), 
    },

    // --- SELESAI ---
    {
      tipe: "selesai",
      judul: "Bab FPB & KPK Selesai!",
      isi: "Sekarang kamu sudah jago matematika dasar! Siap ujian?",
    }
  ],

 // =========================================
  // IPA (ILMU PENGETAHUAN ALAM)
  // =========================================

  // --- 1. MAKHLUK HIDUP & LINGKUNGAN ---
  "makhluk-hidup": [
    {
      tipe: "materi",
      judul: "1. Apa itu Ekosistem?",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Ekosistem adalah tempat berlangsungnya hubungan timbal balik antara makhluk hidup (biotik) dan lingkungannya (abiotik).</p>
          <p>Contoh: Ekosistem sawah, sungai, atau hutan.</p>
          <div className="flex justify-center my-6">
            <Image src="/img-ipa/MHL.jpeg" alt="Ekosistem" width={500} height={300} className="rounded-xl shadow-lg border border-gray-200"/>
          </div>
        </div>
      ),
    },
    {
      tipe: "materi",
      judul: "2. Rantai Makanan",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Di dalam ekosistem, terjadi proses makan dan dimakan yang disebut <strong>Rantai Makanan</strong>.</p>
          <ul className="list-disc pl-5 space-y-2 bg-green-50 p-4 rounded-xl border border-green-200">
             <li>🌱 <strong>Produsen</strong>: Tumbuhan (membuat makanan sendiri).</li>
             <li>🦁 <strong>Konsumen</strong>: Hewan (memakan tumbuhan/hewan lain).</li>
             <li>🍄 <strong>Pengurai</strong>: Jamur/Bakteri (menguraikan sisa makhluk hidup).</li>
          </ul>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Kuis Ekosistem",
      soal: ambilSoalById(soalIpa, [6, 8, 9, 32]), 
    },
    {
      tipe: "selesai",
      judul: "Modul Selesai",
      isi: "Hebat! Kamu makin paham tentang alam sekitar.",
    }
  ],

  // --- 2. BENDA & SIFATNYA ---
  "benda-sifat": [
    {
      tipe: "materi",
      judul: "1. Tiga Wujud Benda",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Benda di sekitar kita dikelompokkan menjadi 3 wujud:</p>
          <div className="grid grid-cols-3 gap-4 text-center font-bold my-6">
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl">
              <div className="text-4xl mb-2">🪨</div>
              <div className="text-amber-900">Padat</div>
              <div className="text-xs font-normal text-gray-500 mt-1">Batu, kayu, buku</div>
            </div>
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl">
              <div className="text-4xl mb-2">💧</div>
              <div className="text-blue-900">Cair</div>
              <div className="text-xs font-normal text-gray-500 mt-1">Air, minyak, susu</div>
            </div>
            <div className="bg-gray-100 border border-gray-300 p-4 rounded-2xl">
              <div className="text-4xl mb-2">💨</div>
              <div className="text-gray-800">Gas</div>
              <div className="text-xs font-normal text-gray-500 mt-1">Udara, uap, asap</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      tipe: "materi",
      judul: "2. Sifat-Sifat Benda",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <ul className="list-disc pl-5 space-y-3">
            <li><strong>Padat:</strong> Bentuknya tetap, tidak mengikuti wadah (Contoh: Batu, Kayu).</li>
            <li><strong>Cair:</strong> Mengalir, bentuk mengikuti wadah (Contoh: Air, Minyak).</li>
            <li><strong>Gas:</strong> Mengisi seluruh ruangan, menekan ke segala arah (Contoh: Udara, Asap).</li>
          </ul>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Tebak Sifat Benda",
      soal: ambilSoalById(soalIpa, [17, 19, 39]), 
    },
    {
      tipe: "selesai",
      judul: "Modul Selesai",
      isi: "Mantap! Lanjut ke materi energi ya!",
    }
  ],

  // --- 3. GAYA & ENERGI ---
  "gaya-energi": [
    {
      tipe: "materi",
      judul: "1. Apa itu Gaya?",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Gaya adalah tarikan atau dorongan yang dapat mengubah gerak atau bentuk benda.</p>
          <p>Salah satu yang paling umum adalah <strong>Gaya Magnet</strong> . Magnet memiliki dua kutub: Utara (U) dan Selatan (S).</p>
        </div>
      ),
    },
    {
      tipe: "materi",
      judul: "2. Sumber Energi",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Energi tidak dapat diciptakan atau dimusnahkan, tapi bisa berubah bentuk.</p>
          <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
            <p className="font-bold mb-2">Sumber Energi Terbesar:</p>
            <p>☀️ <strong>Matahari</strong> adalah sumber energi utama (panas & cahaya) bagi bumi. Tumbuhan butuh matahari untuk fotosintesis.</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Kuis Energi",
      soal: ambilSoalById(soalIpa, [22, 23, 54]), 
    },
    {
      tipe: "selesai",
      judul: "Modul Selesai",
      isi: "Kamu sudah belajar dasar gaya dan energi.",
    }
  ],
  // =========================================
  // BAHASA INGGRIS
  // =========================================
  
  "vocab": [ 
    // --- SESI 1: GREETING & TIME ---
    {
      tipe: "materi",
      judul: "1. Greeting & Time",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p><strong>Greeting</strong> adalah sapaan. Ucapkan sesuai waktunya ya:</p>
          <ul className="space-y-2 bg-blue-50 p-4 rounded-xl border border-blue-200">
            <li>🌅 <strong>Good Morning</strong>: Pagi (06.00 - 12.00)</li>
            <li>☀️ <strong>Good Afternoon</strong>: Siang/Sore (12.00 - 18.00)</li>
            <li>🌙 <strong>Good Evening</strong>: Malam (saat bertemu)</li>
            <li>😴 <strong>Good Night</strong>: Malam (saat mau tidur/pisah)</li>
          </ul>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 1: Sapaan Dasar",
      // SEBELUM: soalBingGreeting.slice(0, 3)
      soal: ambilSoalById(soalBingGreeting, BING_GREETING_L1), 
    },

    // --- SESI 2: INTRODUCTION ---
    {
      tipe: "materi",
      judul: "2. Introduction & Daily Expressions",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Cara memperkenalkan diri dalam Bahasa Inggris:</p>
          <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 text-yellow-900">
            <p><strong>&ldquo;Hello, my name is Budi.&rdquo;</strong> (Halo, nama saya Budi)</p>
            <p><strong>&ldquo;I am 10 years old.&rdquo;</strong> (Saya umur 10 tahun)</p>
            <p><strong>&ldquo;I like playing football.&rdquo;</strong> (Saya suka main bola)</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 2: Perkenalan & Ungkapan Sehari-hari",
      soal: ambilSoalById(soalBingGreeting, BING_INTRO_L2), 
    },

    // --- SESI 3: PARTING ---
    {
      tipe: "materi",
      judul: "3. Parting & Wishes (Perpisahan & Ucapan)",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Jika ingin berpisah, ucapkan:</p>
          <ul className="grid grid-cols-2 gap-2 font-semibold text-center">
            <li className="bg-red-50 p-2 rounded border border-red-100">Good Bye 👋</li>
            <li className="bg-red-50 p-2 rounded border border-red-100">See you later 🔜</li>
            <li className="bg-red-50 p-2 rounded border border-red-100">Take care ❤️</li>
            <li className="bg-red-50 p-2 rounded border border-red-100">Nice to meet you 🤝</li>
          </ul>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 3: Salam Perpisahan & Ucapan",
      // SEBELUM: soalBingGreeting.slice(6, 9)
      soal: ambilSoalById(soalBingGreeting, BING_PARTING_L3), 
    },

    // --- SELESAI ---
    {
      tipe: "selesai",
      judul: "Materi Greeting Selesai!",
      isi: "Good job! Kamu sudah siap untuk ujian akhir.",
    }
  ],

  // --- MATERI READING ---
  "reading": [
    {
      tipe: "materi",
      judul: "1. Membaca Cerita Pendek",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Saat membaca teks Bahasa Inggris, kamu tidak harus tahu arti setiap kata. Cukup cari <strong>kata kuncinya</strong> dulu:</p>
          <ul className="space-y-2 bg-orange-50 p-4 rounded-xl border border-orange-200">
            <li><strong>Who</strong> (siapa) → cari nama orang atau tokohnya.</li>
            <li><strong>Where</strong> (di mana) → cari nama tempat (school, park, kitchen).</li>
            <li><strong>When</strong> (kapan) → cari waktu (morning, Saturday, yesterday).</li>
            <li><strong>What</strong> (apa) → cari kegiatan atau benda yang dibicarakan.</li>
          </ul>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 1: Cari Informasi di Teks",
      soal: ambilSoalById(soalBingGreeting, [132, 134, 135]),
    },
    {
      tipe: "materi",
      judul: "2. Kegiatan Sehari-hari & Kebiasaan Baik",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Banyak bacaan sekolah menceritakan kegiatan harian, seperti merapikan kelas, menjaga kebersihan, dan hidup rukun.</p>
          <div className="bg-green-50 p-4 rounded-xl border border-green-200 space-y-2">
            <p><strong>Clean the classroom together</strong> = membersihkan kelas bersama.</p>
            <p><strong>Help and respect</strong> = saling membantu dan menghormati.</p>
            <p><strong>Healthy habit</strong> = kebiasaan hidup sehat.</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 2: Memahami Pesan Cerita",
      soal: ambilSoalById(soalBingGreeting, [66, 67, 133]),
    },
    {
      tipe: "selesai",
      judul: "Materi Reading Selesai!",
      isi: "Bagus sekali! Kamu sudah makin lancar menangkap isi bacaan Bahasa Inggris.",
    }
  ],

  // --- MATERI GRAMMAR ---
  "grammar": [
    {
      tipe: "materi",
      judul: "1. Kebiasaan (Present) & Lampau (Past)",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Bentuk kata kerja berubah tergantung <strong>kapan</strong> kejadiannya:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
              <p className="font-bold text-blue-900 mb-1">Setiap Hari (Present)</p>
              <p className="text-sm text-gray-600 mb-2">Kalau subjeknya <em>he / she / my brother</em>, tambahkan <strong>-s/-es</strong>.</p>
              <p className="font-mono text-sm">He <strong>goes</strong> to school every day.</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
              <p className="font-bold text-purple-900 mb-1">Sudah Lewat (Past)</p>
              <p className="text-sm text-gray-600 mb-2">Ciri waktunya: <em>yesterday, last week</em>. Pakai kata kerja lampau (Verb 2).</p>
              <p className="font-mono text-sm">We <strong>played</strong> football yesterday.</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 1: Present & Past Tense",
      soal: ambilSoalById(soalBingGreeting, [136, 137, 100]),
    },
    {
      tipe: "materi",
      judul: "2. Perbandingan & Kata Penghubung",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Untuk membandingkan dua hal, kata sifat pendek biasanya ditambah <strong>-er + than</strong>.</p>
          <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 space-y-2">
            <p>Contoh: The elephant is <strong>bigger than</strong> the rabbit.</p>
            <p>Untuk menghubungkan sebab dan akibat, gunakan <strong>so</strong> (jadi/sehingga).</p>
            <p>Untuk benda lebih dari satu, gunakan <strong>are</strong> dan akhiran <strong>-s</strong> (three apples).</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 2: Perbandingan & Kalimat",
      soal: ambilSoalById(soalBingGreeting, [138, 139, 140]),
    },
    {
      tipe: "selesai",
      judul: "Materi Grammar Selesai!",
      isi: "Keren! Dasar tata bahasa Inggris kamu makin kuat. Yuk lanjut ke evaluasi!",
    }
  ],

  // =========================================
  // KOMPUTER
  // =========================================

  "berpikir-komputasional": [
    {
      tipe: "materi",
      judul: "1. Apa itu Berpikir Komputasional?",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Berpikir komputasional bukan berarti berpikir seperti robot, tapi cara <strong>menyelesaikan masalah secara rapi, logis, dan teratur</strong>.</p>
          <p>Ada <strong>4 pilar utama</strong> yang gampang diingat:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-base">
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
              <p className="font-bold text-blue-900">1. Dekomposisi</p>
              <p className="text-sm text-gray-600">Memecah masalah besar menjadi bagian kecil biar gampang dikerjakan.</p>
            </div>
            <div className="bg-green-50 p-4 rounded-xl border border-green-200">
              <p className="font-bold text-green-900">2. Pengenalan Pola</p>
              <p className="text-sm text-gray-600">Mencari hal yang berulang atau mirip, seperti deret angka atau tanda mau hujan.</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
              <p className="font-bold text-purple-900">3. Abstraksi</p>
              <p className="text-sm text-gray-600">Fokus pada hal penting saja, abaikan detail yang tidak perlu.</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
              <p className="font-bold text-orange-900">4. Algoritma</p>
              <p className="text-sm text-gray-600">Menyusun langkah kerja secara berurutan dari awal sampai selesai.</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 1: Kenali 4 Pilar",
      soal: ambilSoalById(soalKomputer, [2, 6, 7]),
    },
    {
      tipe: "materi",
      judul: "2. Contoh di Kehidupan Sehari-hari",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Tanpa sadar, setiap hari kamu sudah memakai berpikir komputasional:</p>
          <ul className="list-disc pl-5 space-y-2 bg-indigo-50 p-4 rounded-xl border border-indigo-200">
            <li>Membagi tugas piket kelas menjadi menyapu, mengepel, dan menghapus papan = <strong>Dekomposisi</strong>.</li>
            <li>Melihat pola jadwal macet tiap jam 07.00 = <strong>Pengenalan Pola</strong>.</li>
            <li>Menggambar denah rumah tanpa menggambar warna bantal = <strong>Abstraksi</strong>.</li>
            <li>Mengikuti resep memasak mi instan langkah demi langkah = <strong>Algoritma</strong>.</li>
          </ul>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 2: Tebak Penerapannya",
      soal: ambilSoalById(soalKomputer, [10, 15, 24]),
    },
    {
      tipe: "selesai",
      judul: "Bab Berpikir Komputasional Selesai!",
      isi: "Mantap! Sekarang kamu siap memecahkan masalah dengan lebih teratur.",
    }
  ],

  "pengolah-kata": [
    {
      tipe: "materi",
      judul: "1. Mengenal Aplikasi Pengolah Kata",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p><strong>Microsoft Word</strong> adalah aplikasi untuk mengetik dan merapikan dokumen teks seperti surat, cerita, atau tugas sekolah.</p>
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 space-y-2">
            <p><strong>Bold (B)</strong> = menebalkan huruf.</p>
            <p><strong>Italic (I)</strong> = memiringkan huruf.</p>
            <p><strong>Underline (U)</strong> = memberi garis bawah.</p>
            <p><strong>Font Size</strong> = mengubah ukuran huruf.</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 1: Merapikan Huruf",
      soal: ambilSoalById(soalKomputer, [27, 28, 29]),
    },
    {
      tipe: "materi",
      judul: "2. Mengatur Halaman & Tombol Cepat",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Supaya tugas makin cepat dan rapi, ingat beberapa fitur penting ini:</p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-base">
            <li className="bg-green-50 p-3 rounded-xl border border-green-200"><strong>Ctrl + S</strong>: Menyimpan dokumen.</li>
            <li className="bg-yellow-50 p-3 rounded-xl border border-yellow-200"><strong>Undo (Ctrl + Z)</strong>: Membatalkan langkah terakhir.</li>
            <li className="bg-purple-50 p-3 rounded-xl border border-purple-200"><strong>Insert</strong>: Memasukkan gambar, tabel, dan nomor halaman.</li>
            <li className="bg-orange-50 p-3 rounded-xl border border-orange-200"><strong>Layout</strong>: Mengatur Margins & Portrait/Landscape.</li>
          </ul>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 2: Pintas & Pengaturan",
      soal: ambilSoalById(soalKomputer, [32, 33, 35]),
    },
    {
      tipe: "selesai",
      judul: "Bab Pengolah Kata Selesai!",
      isi: "Hebat! Kamu sudah siap mengetik tugas dengan rapi di komputer.",
    }
  ],

  "angka-internet": [
    {
      tipe: "materi",
      judul: "1. Dasar Pengolah Angka (Excel)",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p><strong>Microsoft Excel</strong> dipakai untuk membuat tabel nilai dan menghitung angka otomatis.</p>
          <div className="bg-green-50 p-4 rounded-xl border border-green-200 space-y-2">
            <p>Kotak pertemuan kolom (huruf) dan baris (angka) disebut <strong>Cell / Sel</strong> (contoh: B3).</p>
            <p>Setiap rumus wajib diawali tanda sama dengan <strong>(=)</strong>.</p>
            <p className="font-mono text-sm bg-white p-2 rounded border">=SUM(A1:A5) → menjumlahkan data</p>
            <p className="font-mono text-sm bg-white p-2 rounded border">=AVERAGE(B1:B4) → mencari rata-rata</p>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 1: Kenali Excel",
      soal: ambilSoalById(soalKomputer, [43, 44, 45]),
    },
    {
      tipe: "materi",
      judul: "2. Perangkat Komputer & Internet Aman",
      isi: (
        <div className="space-y-4 text-gray-700 text-lg">
          <p>Komputer terdiri dari <strong>hardware</strong> (bagian yang bisa disentuh seperti keyboard, mouse, monitor, CPU) dan <strong>software</strong> (aplikasi di dalamnya).</p>
          <div className="bg-red-50 p-4 rounded-xl border border-red-200 space-y-2">
            <p className="font-bold text-red-800">Tips Aman di Internet:</p>
            <ul className="list-disc pl-5 text-base space-y-1">
              <li>Jangan bagikan <strong>password, kode OTP, atau alamat lengkap</strong> ke orang asing.</li>
              <li>Pakai password yang kuat (campuran huruf besar, kecil, angka, dan simbol).</li>
              <li>Jangan langsung percaya berita aneh atau pesan hadiah — cek dulu dan tanya guru atau orang tua.</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      tipe: "kuis",
      judul: "Latihan 2: Perangkat & Keamanan Internet",
      soal: ambilSoalById(soalKomputer, [49, 53, 55]),
    },
    {
      tipe: "selesai",
      judul: "Bab Angka & Internet Selesai!",
      isi: "Keren! Kamu sudah paham dasar Excel, perangkat komputer, dan cara aman berinternet.",
    }
  ],

  // --- DEFAULT ---
  "default": [
    {
      tipe: "materi",
      judul: "Materi Belum Tersedia",
      isi: <p>Mohon maaf, materi untuk bab ini sedang disusun oleh guru.</p>
    },
    {
      tipe: "selesai",
      judul: "Kembali",
      isi: "Silakan pilih materi lain.",
    }
  ]
};