import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckSquare,
  Clock,
  Compass,
  Copy,
  Lightbulb,
  List,
  RotateCcw,
} from 'lucide-react'
import {
  FadeInView,
  ParallaxSection,
  StaggerGrid,
  StaggerItem,
} from '@/components/motion'
import { GuideCard } from '@/components/common/GuideCard'
import { TripCard } from '@/components/common/TripCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useWishlist } from '@/context/WishlistContext'
import { guides } from '@/data/guides'
import { trips } from '@/data/trips'
import { cn } from '@/lib/utils'

const CHECKLIST_STORAGE_KEY = 'timora_guide_checklist_v1'
const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const GUIDE_ARTICLES = {
  'panduan-pertama-kali-labuan-bajo-kelimutu': {
    sections: [
      {
        id: 'waktu-terbaik',
        heading: '1. Memilih Bulan Paling Cerah di Flores',
        paragraphs: [
          'Untuk kunjungan perdana ke Labuan Bajo dan Danau Kelimutu, jendela waktu paling nyaman berada pada bulan April hingga Oktober. Pada rentang ini curah hujan rendah, gelombang perairan Taman Nasional Komodo cenderung tenang, dan langit pagi di puncak Kelimutu lebih sering terbuka bersih.',
          'Jika ingin melihat perbukitan Pulau Padar berwarna hijau segar tanpa terlalu ramai, pilih akhir April hingga awal Juni. Sebaliknya, jika mengincar lanskap savana emas dramatis dan cuaca paling stabil untuk sailing phinisi, Juli sampai September adalah pilihan utama.',
        ],
        tip: 'Hindari memesan jadwal penerbangan pulang terlalu mepet dengan jam kapal bersandar di Labuan Bajo—sisakan jeda minimal 3–4 jam sebagai antisipasi cuaca.',
      },
      {
        id: 'rute-efisien',
        heading: '2. Menyusun Rute Labuan Bajo & Kelimutu Tanpa Bolak-Balik',
        paragraphs: [
          'Cara paling hemat waktu bagi pemula adalah menggabungkan perjalanan laut di barat dengan rute darat ke tengah Flores. Kamu bisa mendarat di Labuan Bajo (LBJ) untuk sailing 3H2N, lalu lanjut penerbangan singkat atau perjalanan darat lintas Flores menuju Ende (ENE) sebagai gerbang Danau Kelimutu.',
          'Jika waktu liburan terbatas 5–6 hari, ambil penerbangan langsung LBJ–ENE (atau sebaliknya) agar tidak habis di jalan raya lintas pegunungan. Bagi yang memiliki waktu 8 hari ke atas, perjalanan overland memberi Bonus singgah di Ruteng, Bajawa, dan kampung adat Bena.',
        ],
        highlights: [
          { label: 'Hari 1–3', value: 'Sailing Phinisi Labuan Bajo – Padar – Pink Beach – Komodo' },
          { label: 'Hari 4', value: 'Perjalanan LBJ menuju Ende, bermalam di Desa Moni' },
          { label: 'Hari 5', value: 'Sunrise Danau Kelimutu & kembali lewat Bandara ENE' },
        ],
      },
      {
        id: 'estimasi-bujet',
        heading: '3. Rincian Estimasi Biaya di Luar Tiket Pesawat',
        paragraphs: [
          'Biaya terbesar biasanya berasal dari paket sailing phinisi di Labuan Bajo dan tiket masuk kawasan taman nasional. Sementara di sisi Ende–Moni, biaya penginapan, makan lokal, dan transportasi darat jauh lebih bersahabat untuk kantong mahasiswa.',
          'Menyiapkan dana cadangan sekitar 10–15% dari total anggaran sangat disarankan untuk kopi lokal, oleh-oleh tenun, dan kebutuhan kecil di pelabuhan.',
        ],
        highlights: [
          { label: 'Open Trip Sailing 3H2N', value: 'Rp 2.450.000 – Rp 3.500.000 / pax' },
          { label: 'Tiket Kawasan TN Komodo', value: 'Menyesuaikan tarif resmi domestik & jasa ranger' },
          { label: 'Eksplorasi Kelimutu 2H1M–3H2N', value: 'Rp 450.000 – Rp 1.850.000 / pax' },
        ],
      },
    ],
    checklist: [
      { id: 'bk-1', label: 'Cek jadwal penerbangan masuk LBJ dan pulang lewat ENE (atau sebaliknya)' },
      { id: 'bk-2', label: 'Pastikan jeda minimal 3 jam antara kapal bersandar dan jam terbang' },
      { id: 'bk-3', label: 'Siapkan sepatu trekking untuk Padar serta jaket angin untuk Kelimutu' },
      { id: 'bk-4', label: 'Simpan salinan KTP digital dan uang tunai pecahan kecil' },
      { id: 'bk-5', label: 'Pilih sunscreen berlabel reef-safe sebelum berenang di Pink Beach' },
    ],
  },
  'cara-ke-danau-kelimutu-dari-bandara-ende': {
    sections: [
      {
        id: 'opsi-transport',
        heading: '1. Pilihan Transportasi dari Bandara Ende ke Desa Moni',
        paragraphs: [
          'Bandara H. Hasan Aroeboesman (ENE) terletak sangat dekat dengan pusat Kota Ende. Dari sini, titik bermalam terbaik untuk mengejar sunrise Danau Kelimutu adalah Desa Moni dengan waktu tempuh darat sekitar 1,5 jam melewati jalan perbukitan berliku yang mulus.',
          'Bagi solo traveler, pilihan paling ekonomis adalah menumpang bus lokal jurusan Maumere atau travel bersama dari terminal. Jika datang berombongan 3–5 orang atau ikut open trip, menyewa mobil lokal dengan sopir jauh lebih nyaman dan fleksibel.',
        ],
        highlights: [
          { label: 'Travel / Angkutan Umum', value: 'Paling hemat, berangkat mengikuti jadwal harian' },
          { label: 'Sewa Mobil + Sopir', value: 'Fleksibel singgah di Kampung Wologai & air terjun' },
          { label: 'Paket Open Trip', value: 'Termasuk jemput bandara, penginapan Moni, dan pemandu' },
        ],
      },
      {
        id: 'jam-sunrise',
        heading: '2. Jam Berangkat Ideal untuk Mengejar Sunrise',
        paragraphs: [
          'Dari penginapan di Desa Moni menuju area parkir gerbang Taman Nasional Kelimutu membutuhkan sekitar 25–30 menit berkendara. Setelah parkir, kamu masih perlu berjalan kaki santai melalui jalur tangga tertata selama 20–30 menit menuju titik pandang puncak.',
          'Berangkatlah paling lambat pukul 04.00 WITA agar sempat memilih posisi terbaik sebelum cahaya keemasan muncul di balik kawah dan kabut mulai naik.',
        ],
        tip: 'Suhu puncak Kelimutu sebelum matahari terbit dapat turun hingga 10–14°C disertai angin cukup kencang. Kenakan pakaian berlapis yang mudah dilepas saat matahari mulai hangat.',
      },
      {
        id: 'singgah-sekitar',
        heading: '3. Rekomendasi Tempat Singgah di Sepanjang Rute',
        paragraphs: [
          'Perjalanan kembali dari Desa Moni ke Bandara Ende tidak harus langsung lurus. Bila jadwal penerbangan masih sore, sempatkan mampir ke Pantai Batu Biru Penggajawa, Kampung Adat Wologai, atau Rumah Pengasingan Bung Karno di Kota Ende.',
        ],
      },
    ],
    checklist: [
      { id: 'kl-1', label: 'Konfirmasi penjemputan dari Bandara Ende (ENE) ke Desa Moni' },
      { id: 'kl-2', label: 'Siapkan jaket hangat, kupluk ringan, dan sepatu jalan anti slip' },
      { id: 'kl-3', label: 'Bawa senter kecil atau pastikan baterai ponsel penuh sebelum jam 04.00' },
      { id: 'kl-4', label: 'Sediakan uang tunai untuk tiket masuk lokal dan kopi hangat di Moni' },
    ],
  },
  'perbandingan-open-trip-vs-solo-traveling-sumba': {
    sections: [
      {
        id: 'kenapa-sumba-unik',
        heading: '1. Karakter Jarak dan Transportasi di Pulau Sumba',
        paragraphs: [
          'Berbeda dengan beberapa kota wisata di Jawa atau Bali, destinasi unggulan Pulau Sumba tersebar jauh dari ujung barat daya (Tambolaka, Laguna Weekuri, Ratenggaro) hingga timur (Waingapu, Bukit Warinding, Pantai Walakiri). Transportasi umum lintas kawasan masih sangat terbatas.',
          'Karena itu, keputusan antara ikut open trip atau berangkat solo sangat ditentukan oleh cara kamu membagi biaya sewa mobil beserta sopir lokal selama 3–4 hari.',
        ],
      },
      {
        id: 'hitung-biaya',
        heading: '2. Perbandingan Efisiensi Biaya & Energi',
        paragraphs: [
          'Untuk perjalanan berdua atau sendirian, menyewa kendaraan pribadi dari Tambolaka hingga drop-off Waingapu bisa terasa cukup tinggi. Sistem open trip memungkinkan biaya armada, BBM, dan pemandu dibagi rata bersama 6–10 peserta lain.',
          'Sementara itu, solo traveling dengan sewa motor hanya disarankan bagi pengendara berpengalaman yang nyaman menempuh jarak puluhan kilometer di bawah terik matahari dan memahami rute tanpa sinyal di beberapa ruas bukit.',
        ],
        highlights: [
          { label: 'Open Trip (1–2 orang)', value: 'Jauh lebih hemat, rute teratur, tinggal duduk menikmati jalan' },
          { label: 'Sewa Mobil Privat (4–6 orang)', value: 'Jadwal paling fleksibel dan biaya patungan mulai mendekati open trip' },
          { label: 'Solo Motor', value: 'Cocok untuk penjelajah berpengalaman dengan area cakupan terbatas' },
        ],
        tip: 'Gunakan tiket multi-city: mendarat di Tambolaka (TMC) dan pulang melalui Waingapu (WGP) agar tidak perlu menempuh jalur kembali 4–5 jam.',
      },
      {
        id: 'pilih-yang-pas',
        heading: '3. Kapan Sebaiknya Memilih Open Trip?',
        paragraphs: [
          'Jika ini pertama kalinya kamu menginjakkan kaki di Sumba, ingin efisiensi biaya, dan senang bertemu teman seperjalanan baru, open trip 4H3N adalah pilihan paling aman. Kamu tetap bisa menikmati tempo santai di setiap bukit savana dan laguna tanpa pusing mencari jalur alternatif.',
        ],
      },
    ],
    checklist: [
      { id: 'sb-1', label: 'Bandingkan harga tiket masuk TMC dan pulang WGP' },
      { id: 'sb-2', label: 'Hitung total biaya patungan sewa mobil vs harga open trip' },
      { id: 'sb-3', label: 'Siapkan topi, kacamata hitam, dan powerbank untuk perjalanan panjang' },
      { id: 'sb-4', label: 'Simpan peta offline rute Sumba Barat Daya ke Sumba Timur' },
    ],
  },
  'estimasi-budget-liburan-ke-alor': {
    sections: [
      {
        id: 'komponen-biaya',
        heading: '1. Komponen Utama Pengeluaran di Alor',
        paragraphs: [
          'Keunggulan utama Kepulauan Alor adalah suasananya yang tenang dan harga kebutuhan harian yang relatif bersahabat. Di luar tiket pesawat menuju Bandara Mali (ARD), pengeluaran terbesar berasal dari sewa perahu motor untuk island hopping melintasi Selat Pantar.',
          'Jika berangkat berkelompok atau lewat open trip, biaya sewa perahu kayu dan bahan bakar ke Pulau Kepa serta Pulau Pura menjadi sangat ringan.',
        ],
        highlights: [
          { label: 'Homestay / Penginapan Lokal', value: 'Rp 200.000 – Rp 450.000 / malam' },
          { label: 'Makan Harian Lokal', value: 'Rp 75.000 – Rp 120.000 / hari' },
          { label: 'Sewa Perahu Island Hopping', value: 'Lebih hemat bila patungan 6–10 peserta' },
        ],
      },
      {
        id: 'tips-hemat',
        heading: '2. Strategi Menghemat Bujet Ramah Mahasiswa',
        paragraphs: [
          'Memilih penginapan di area Kota Kalabahi atau homestay tepi laut Pulau Kepa membuat pengeluaran makan lebih terkendali sekaligus mendekatkanmu ke aktivitas warga. Untuk perlengkapan snorkeling, kamu bisa menyewa harian di dermaga Alor Kecil bila tidak ingin membawa dari rumah.',
        ],
        tip: 'Selalu bawa uang tunai yang cukup dari kota asal atau tarik di ATM Kota Kalabahi sebelum menyeberang ke pulau-pulau kecil.',
      },
      {
        id: 'alokasi-budaya',
        heading: '3. Sisihkan Dana untuk Pengalaman Budaya',
        paragraphs: [
          'Mengunjungi Desa Adat Takpala memberi kesempatan melihat langsung proses menenun ikat khas Alor. Sisihkan anggaran donasi adat yang wajar atau belilah kopi dan kain tenun langsung dari pengrajin setempat.',
        ],
      },
    ],
    checklist: [
      { id: 'al-1', label: 'Cek jadwal penerbangan transit Kupang (KOE) – Alor (ARD)' },
      { id: 'al-2', label: 'Tarik uang tunai saat berada di Kota Kalabahi' },
      { id: 'al-3', label: 'Siapkan anggaran khusus sewa alat snorkeling dan donasi desa adat' },
      { id: 'al-4', label: 'Bawa botol minum isi ulang dan rash guard lengan panjang' },
    ],
  },
  'checklist-packing-list-sailing-trekking-ntt': {
    sections: [
      {
        id: 'prinsip-ringkas',
        heading: '1. Prinsip Packing Ringkas untuk Pulau & Pegunungan',
        paragraphs: [
          'Perjalanan di NTT sering memadukan dua cuaca berbeda dalam satu minggu: panas terik pesisir serta angin dingin puncak bukit atau dataran tinggi. Membawa pakaian berlapis yang cepat kering jauh lebih efektif daripada menumpuk jaket tebal atau koper besar.',
          'Jika rencana perjalananmu mencakup kapal phinisi atau trekking desa adat seperti Wae Rebo, pilih tas ransel lunak (backpack) atau duffel bag karena lebih mudah disimpan di kabin maupun perahu.',
        ],
      },
      {
        id: 'perlengkapan-laut',
        heading: '2. Perlengkapan Wajib Rute Sailing & Snorkeling',
        paragraphs: [
          'Area laut di Taman Nasional Komodo, Alor, dan Pulau Rote memiliki paparan sinar matahari tinggi. Melindungi kulit sekaligus menjaga keselamatan terumbu karang menjadi prioritas utama.',
        ],
        highlights: [
          { label: 'Dry Bag 10–15L', value: 'Melindungi ponsel, dompet, dan kamera saat naik sekoci' },
          { label: 'Reef-safe Sunscreen', value: 'Melindungi kulit tanpa merusak ekosistem karang' },
          { label: 'Handuk Mikrofiber', value: 'Ringkas di tas dan kering lebih cepat di dek kapal' },
        ],
      },
      {
        id: 'perlengkapan-darat',
        heading: '3. Perlengkapan Wajib Trekking & Pagi Dingin',
        paragraphs: [
          'Untuk jalur Pulau Padar, Desa Adat Wae Rebo, maupun sunrise Danau Kelimutu, alas kaki yang kokoh serta sumber cahaya cadangan membuat perjalanan subuh terasa jauh lebih aman.',
        ],
        tip: 'Bungkus baju bersih di dalam kantong kedap air di dalam ransel agar tetap kering bila terkena percikan ombak atau gerimis pegunungan.',
      },
    ],
    checklist: [
      { id: 'pk-1', label: 'Ransel / duffel bag ringan (mudah masuk kabin kapal)' },
      { id: 'pk-2', label: 'Dry bag 10–15L dan pouch tahan air untuk ponsel' },
      { id: 'pk-3', label: 'Sepatu trekking anti slip dan sandal santai' },
      { id: 'pk-4', label: 'Jaket tahan angin, pakaian cepat kering, dan kaus kaki panjang' },
      { id: 'pk-5', label: 'Sunscreen reef-safe, topi lebar, dan kacamata hitam' },
      { id: 'pk-6', label: 'Obat pribadi, anti mabuk laut, dan plester luka kecil' },
    ],
  },
  'etika-berkunjung-ke-desa-adat-dan-konservasi': {
    sections: [
      {
        id: 'etika-desa',
        heading: '1. Menghormati Upacara dan Ruang Warga di Desa Adat',
        paragraphs: [
          'Desa adat di NTT seperti Wae Rebo, Kampung Wologai, Ratenggaro, hingga Takpala bukanlah museum kosong melainkan rumah hidup masyarakat setempat. Saat tiba, ikuti alur penyambutan resmi bersama pemandu atau tetua adat sebelum berkeliling.',
          'Kenakan pakaian sopan yang menutup bahu dan lutut, bicara dengan suara wajar, dan selalu tanyakan izin terlebih dahulu sebelum memotret warga dari jarak dekat atau menerbangkan drone.',
        ],
        tip: 'Tawarkan senyum dan sapaan ramah terlebih dulu. Interaksi tulus biasanya menghasilkan cerita lokal yang jauh lebih berkesan daripada sekadar mengejar foto.',
      },
      {
        id: 'konservasi-alam',
        heading: '2. Menjaga Terumbu Karang dan Jalur Trekking',
        paragraphs: [
          'Ekosistem laut di Taman Nasional Komodo dan Alor sangat sensitif terhadap sentuhan fisik maupun limbah plastik. Saat snorkeling, jaga jarak aman agar sirip renang (fin) tidak menyentuh karang dan jangan membuang sampah sekecil apa pun ke laut.',
          'Di darat, tetaplah berada di jalur trekking resmi dan hindari mengambil pasir, batu warna, atau cangkang kerang sebagai oleh-oleh.',
        ],
        highlights: [
          { label: 'Bawa Pulang Sampah', value: 'Sediakan kantong khusus sampah pribadi selama trip' },
          { label: 'Tanpa Coret & Ambil', value: 'Jangan mengambil pasir Pink Beach atau batu biru Penggajawa' },
          { label: 'Jarak Aman Satwa', value: 'Ikuti instruksi ranger saat berhadapan dengan komodo' },
        ],
      },
      {
        id: 'ekonomi-lokal',
        heading: '3. Mendukung Kehidupan Masyarakat Lokal',
        paragraphs: [
          'Pilih produk kopi, jajanan, dan kerajinan tenun ikat langsung dari warga desa. Pembelian yang adil tanpa menawar berlebihan membantu menjaga keberlanjutan tradisi serta ekonomi keluarga lokal di Nusa Tenggara Timur.',
        ],
      },
    ],
    checklist: [
      { id: 'et-1', label: 'Siapkan pakaian sopan untuk kunjungan rumah atau upacara adat' },
      { id: 'et-2', label: 'Bawa tumbler minum isi ulang dan kantong sampah pribadi' },
      { id: 'et-3', label: 'Pastikan tabir surya ramah karang (reef-safe) sebelum berenang' },
      { id: 'et-4', label: 'Sediakan uang tunai untuk membeli kopi atau karya lokal warga' },
    ],
  },
  'panduan-pulau-adonara-meko-watotena': {
    sections: [
      {
        id: 'akses-larantuka-adonara',
        heading: '1. Cara Menyeberang dari Larantuka ke Pulau Adonara',
        paragraphs: [
          'Gerbang udara utama menuju Pulau Adonara adalah Bandara Gewayantana di Larantuka (LKA), Kabupaten Flores Timur. Dari Pelabuhan Larantuka, penyeberangan menggunakan kapal motor rakyat menuju Pelabuhan Tobilota memakan waktu sekitar 15–20 menit, atau sekitar 1 jam bila langsung menuju Waiwerang.',
          'Setibanya di Adonara, kamu dapat menyewa kendaraan lokal atau mengikuti rute open trip untuk menyusuri jalan pesisir menuju Desa Nelerereng (Pantai Watotena) serta Dusun Meko di Kecamatan Witihama sebagai titik tolak perahu menuju gosong pasir timbul.',
        ],
        highlights: [
          { label: 'Bandara Tujuan', value: 'Bandara Gewayantana Larantuka (LKA)' },
          { label: 'Penyeberangan Laut', value: 'Kapal motor 15 menit (Tobilota) / 1 jam (Waiwerang)' },
          { label: 'Durasi Ideal', value: '2H1M hingga 3H2M termasuk tenun ikat Kewatek' },
        ],
      },
      {
        id: 'pasir-timbul-meko',
        heading: '2. Menyesuaikan Jadwal Air Surut di Pasir Timbul Meko',
        paragraphs: [
          'Pasir Timbul Meko adalah gundukan pasir putih bersemburat merah muda yang hanya muncul ke permukaan saat air laut surut. Karena tidak selalu terlihat sepanjang hari, koordinasikan jam berangkat perahu nelayan Suku Bajo di Dusun Meko dengan tabel pasang surut setempat.',
          'Datanglah pada pagi atau sore hari antara bulan April hingga Oktober agar cuaca cerah, ombak tenang, dan warna biru-toska perairan sekitar terlihat jernih.',
        ],
        tip: 'Tidak tersedia warung maupun toilet di atas gosong pasir timbul Meko. Siapkan air minum pribadi, dry bag untuk elektronik, topi, dan tabir surya reef-safe sebelum naik perahu.',
      },
      {
        id: 'pantai-watotena',
        heading: '3. Menggabungkan Rute dengan Pantai Watotena',
        paragraphs: [
          'Pantai Watotena di Desa Nelerereng menawarkan hamparan pasir putih yang berpadu kontras dengan gugusan batuan vulkanik hitam besar menyerupai perahu di tepi laut. Suasananya tenang dan sangat cocok dikunjungi pada sore hari sembari menunggu waktu istirahat di homestay sekitar Waiwerang.',
        ],
      },
    ],
    checklist: [
      { id: 'ad-1', label: 'Cek jadwal penerbangan ke Larantuka (LKA) dan kapal motor ke Tobilota' },
      { id: 'ad-2', label: 'Konfirmasi jam air surut setempat sebelum menyewa perahu ke Meko' },
      { id: 'ad-3', label: 'Bawa air minum, topi, dry bag, dan tabir surya reef-safe' },
      { id: 'ad-4', label: 'Gunakan alas kaki nyaman untuk berjalan di bebatuan Pantai Watotena' },
      { id: 'ad-5', label: 'Siapkan uang tunai pecahan kecil untuk sewa perahu dan kuliner lokal' },
    ],
  },
}

function getFallbackArticle(guide) {
  return {
    sections: [
      {
        id: 'ringkasan',
        heading: 'Ringkasan Panduan Lapangan',
        paragraphs: [
          guide.excerpt,
          'Gunakan panduan ini sebagai referensi awal sebelum mencocokkan tanggal keberangkatan dengan cuaca musiman NTT serta jadwal open trip yang tersedia di Timora.',
        ],
      },
      {
        id: 'langkah-persiapan',
        heading: 'Langkah Persiapan Praktis',
        paragraphs: [
          'Pastikan tiket pesawat menuju gerbang bandara utama sudah disiapkan dengan jeda waktu aman, pisahkan anggaran transportasi lokal dengan tiket udara, dan jaga etika wisata selama berada di kawasan konservasi maupun desa adat.',
        ],
      },
    ],
    checklist: [
      { id: 'fb-1', label: 'Cek musim terbaik dan prakiraan cuaca daerah tujuan' },
      { id: 'fb-2', label: 'Bawa botol minum isi ulang dan perlengkapan pribadi' },
      { id: 'fb-3', label: 'Simpan destinasi pilihan ke Wishlist sebelum memesan' },
    ],
  }
}

function readStoredChecklistMap() {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeStoredChecklist(slug, ids) {
  try {
    const current = readStoredChecklistMap()
    const next = { ...current, [slug]: ids }
    window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next))
  } catch {
    return undefined
  }
}

export function GuideDetail() {
  const { slug } = useParams()
  const guide = useMemo(() => guides.find((item) => item.slug === slug), [slug])

  if (!guide) {
    return (
      <div className="bg-surface overflow-x-clip py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-14">
          <FadeInView className="rounded-xl bg-surface-card border border-outline-subtle p-8 md:p-12 shadow-[var(--shadow-coastal)] text-center max-w-2xl mx-auto flex flex-col items-center gap-4">
            <Badge variant="soft" className="px-3.5 py-1.5">
              <Compass className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              Artikel Tidak Ditemukan
            </Badge>
            <h1 className="font-headline text-headline-lg text-ink">
              Panduan wisata tidak tersedia
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted">
              Maaf, artikel <code className="text-ink font-semibold">{slug}</code> tidak
              ditemukan. Silakan pilih panduan perjalanan NTT lainnya di bawah ini.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/panduan">
                <Button>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Kembali ke Panduan</span>
                </Button>
              </Link>
              <Link to="/open-trip">
                <Button variant="secondary">Lihat Jadwal Open Trip</Button>
              </Link>
            </div>
          </FadeInView>

          <section className="flex flex-col gap-6">
            <h2 className="font-headline text-headline-md text-ink">
              Panduan Populer NTT
            </h2>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {guides.slice(0, 3).map((item) => (
                <StaggerItem key={item.id}>
                  <GuideCard guide={item} className="h-full" />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        </div>
      </div>
    )
  }

  return <GuideDetailContent key={guide.slug} guide={guide} />
}

function GuideDetailContent({ guide }) {
  const { isWishlisted, toggleWishlist } = useWishlist()

  const article = useMemo(
    () => GUIDE_ARTICLES[guide.slug] || getFallbackArticle(guide),
    [guide],
  )

  const [checkedIds, setCheckedIds] = useState(() => {
    const map = readStoredChecklistMap()
    const saved = map[guide.slug]
    return Array.isArray(saved) ? saved : []
  })
  const [copiedLink, setCopiedLink] = useState(false)

  const relatedGuides = useMemo(
    () => guides.filter((item) => item.slug !== guide.slug).slice(0, 3),
    [guide.slug],
  )

  const relatedTrips = useMemo(() => {
    const text = `${guide.title} ${guide.excerpt}`.toLowerCase()
    const matched = trips.filter((trip) =>
      trip.region
        .toLowerCase()
        .split(/[&,\s]+/)
        .some((token) => token.length > 3 && text.includes(token)),
    )
    return (matched.length >= 2 ? matched : trips).slice(0, 3)
  }, [guide])

  const validChecklistIds = useMemo(
    () => new Set(article.checklist.map((item) => item.id)),
    [article.checklist],
  )
  const activeCheckedCount = checkedIds.filter((id) => validChecklistIds.has(id)).length
  const progress =
    article.checklist.length > 0
      ? activeCheckedCount / article.checklist.length
      : 0

  const toggleItem = (id) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
      writeStoredChecklist(guide.slug, next)
      return next
    })
  }

  const resetChecklist = () => {
    setCheckedIds([])
    writeStoredChecklist(guide.slug, [])
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 2400)
    } catch {
      setCopiedLink(false)
    }
  }

  return (
    <div className="bg-surface overflow-x-clip flex flex-col">
      <ParallaxSection
        src={guide.image}
        alt={guide.imageAlt || guide.title}
        strength={28}
        scale={1.08}
        mobileStrengthFactor={0}
        className="w-full min-h-[380px] md:min-h-[440px] flex items-end"
        overlay={
          <div
            className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/55 to-ink/25"
            aria-hidden="true"
          />
        }
      >
        <div className="max-w-7xl mx-auto w-full px-6 pt-14 pb-10 md:pb-14 flex flex-col gap-5 text-white">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-label text-label-md text-white/85"
          >
            <Link to="/" className="hover:text-white hover:underline">
              Beranda
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/panduan" className="hover:text-white hover:underline">
              Panduan
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-semibold">{guide.category}</span>
          </nav>

          <FadeInView duration={0.5} className="flex flex-col gap-4 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="default">{guide.category}</Badge>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 font-label text-label-md text-white">
                <Clock className="w-3.5 h-3.5 text-soft-mist" aria-hidden="true" />
                <span>{guide.readTime}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 font-label text-label-md text-white">
                <Calendar className="w-3.5 h-3.5 text-soft-mist" aria-hidden="true" />
                <span>Diperbarui {guide.updatedAt}</span>
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white text-balance">
              {guide.title}
            </h1>

            <p className="font-body text-body-lg text-white/90 max-w-2xl leading-relaxed">
              {guide.excerpt}
            </p>
          </FadeInView>
        </div>
      </ParallaxSection>

      <section className="max-w-7xl mx-auto w-full px-6 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <article className="lg:col-span-8 flex flex-col gap-10">
            <div className="rounded-xl bg-surface-card border border-outline-subtle p-6 sm:p-8 md:p-10 shadow-[var(--shadow-coastal)] flex flex-col gap-9">
              {article.sections.map((section) => (
                <FadeInView key={section.id} duration={0.45}>
                  <section
                    id={section.id}
                    className="flex flex-col gap-4 max-w-[68ch] scroll-mt-24"
                  >
                    <h2 className="font-headline text-headline-md sm:text-headline-lg text-ink">
                      {section.heading}
                    </h2>

                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="font-body text-body-lg text-on-surface leading-[1.78]"
                      >
                        {paragraph}
                      </p>
                    ))}

                    {Array.isArray(section.highlights) && section.highlights.length > 0 && (
                      <div className="mt-1 rounded-lg bg-surface border border-outline-subtle divide-y divide-outline-subtle">
                        {section.highlights.map((row) => (
                          <div
                            key={row.label}
                            className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
                          >
                            <span className="font-label text-label-lg text-ink">
                              {row.label}
                            </span>
                            <span className="font-body text-body-md text-on-surface-muted sm:text-right">
                              {row.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.tip && (
                      <div className="mt-1 rounded-lg bg-surface-tint/75 border border-primary/20 p-4 flex items-start gap-3">
                        <Lightbulb
                          className="w-5 h-5 text-primary shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <p className="font-body text-body-md text-ink leading-relaxed">
                          <strong className="font-semibold">Tips Timora: </strong>
                          {section.tip}
                        </p>
                      </div>
                    )}
                  </section>
                </FadeInView>
              ))}
            </div>

            <FadeInView duration={0.45}>
              <section
                id="checklist-artikel"
                className="rounded-xl bg-surface-card border border-outline-subtle p-6 sm:p-8 shadow-[var(--shadow-coastal)] flex flex-col gap-5 scroll-mt-24"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-soft-mist text-primary flex items-center justify-center shrink-0">
                      <CheckSquare className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-headline text-headline-md text-ink">
                        Checklist Persiapan Artikel Ini
                      </h2>
                      <p className="font-label text-label-md text-on-surface-muted mt-0.5 tabular-nums">
                        {activeCheckedCount} dari {article.checklist.length} selesai —
                        tersimpan otomatis di browser
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={resetChecklist}
                    className="inline-flex items-center gap-1.5 font-label text-label-md text-ink-muted hover:text-primary cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="w-full h-2 rounded-full bg-surface-tint overflow-hidden">
                  <motion.div
                    aria-hidden="true"
                    className="h-full w-full bg-primary origin-left rounded-full"
                    initial={false}
                    animate={{ scaleX: progress }}
                    transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                  />
                </div>

                <ul className="flex flex-col gap-2.5">
                  {article.checklist.map((item) => {
                    const checked = checkedIds.includes(item.id)
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => toggleItem(item.id)}
                          className={cn(
                            'w-full rounded-lg border px-4 py-3 flex items-start gap-3 text-left transition-colors duration-150 cursor-pointer',
                            checked
                              ? 'bg-surface-tint/65 border-primary/35'
                              : 'bg-surface border-outline-subtle hover:border-primary/30',
                          )}
                        >
                          <span
                            className={cn(
                              'w-5 h-5 rounded-sm border shrink-0 mt-0.5 flex items-center justify-center transition-colors',
                              checked
                                ? 'bg-primary border-primary text-white'
                                : 'bg-white border-outline',
                            )}
                          >
                            {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                          </span>
                          <span
                            className={cn(
                              'font-body text-body-md transition-colors',
                              checked ? 'text-ink-muted line-through' : 'text-ink',
                            )}
                          >
                            {item.label}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            </FadeInView>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <Link to="/panduan">
                <Button variant="outline">
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Semua Panduan Wisata</span>
                </Button>
              </Link>

              <Button variant="secondary" onClick={handleCopyLink}>
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-success" aria-hidden="true" />
                    <span className="text-success">Tautan Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Salin Tautan Artikel</span>
                  </>
                )}
              </Button>
            </div>
          </article>

          <aside className="lg:col-span-4 lg:sticky lg:top-[92px] flex flex-col gap-5">
            <div className="rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
              <div className="flex items-center gap-2 text-ink">
                <List className="w-4 h-4 text-primary" aria-hidden="true" />
                <h2 className="font-title text-title-md">Daftar Isi</h2>
              </div>

              <nav aria-label="Daftar isi artikel" className="flex flex-col gap-1.5">
                {article.sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="rounded-md px-3 py-2 font-body text-body-md text-on-surface-muted hover:text-primary hover:bg-surface-hover transition-colors"
                  >
                    {section.heading}
                  </a>
                ))}
                <a
                  href="#checklist-artikel"
                  className="rounded-md px-3 py-2 font-body text-body-md text-on-surface-muted hover:text-primary hover:bg-surface-hover transition-colors"
                >
                  Checklist Persiapan
                </a>
              </nav>
            </div>

            <div className="rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary font-label text-label-md font-semibold">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Info Artikel</span>
              </div>
              <dl className="flex flex-col gap-2 font-body text-body-md">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-on-surface-muted">Kategori</dt>
                  <dd className="font-medium text-ink text-right">{guide.category}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-on-surface-muted">Waktu baca</dt>
                  <dd className="font-medium text-ink">{guide.readTime}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-on-surface-muted">Pembaruan</dt>
                  <dd className="font-medium text-ink">{guide.updatedAt}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl bg-surface-tint border border-outline-subtle p-6 flex flex-col gap-3">
              <p className="font-script text-[26px] leading-snug pr-1 font-semibold text-primary">
                Ingin lebih praktis?
              </p>
              <p className="font-body text-body-md text-on-surface-muted">
                Bandingkan paket open trip NTT dengan rute, titik kumpul, dan estimasi biaya
                yang sudah tertata rapi.
              </p>
              <Link to="/open-trip" className="pt-1">
                <Button className="w-full">
                  <span>Lihat Jadwal Open Trip</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-outline-subtle bg-surface-tint/45 py-14">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-12">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                  Bacaan Berikutnya
                </span>
                <h2 className="font-headline text-headline-lg text-ink">
                  Panduan Lainnya
                </h2>
              </div>
              <Link
                to="/panduan"
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
              >
                <span>Lihat Semua Panduan</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <StaggerGrid
              staggerDelay={0.07}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {relatedGuides.map((item) => (
                <StaggerItem key={item.id}>
                  <GuideCard guide={item} className="h-full" />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>

          <div className="flex flex-col gap-6 pt-2 border-t border-outline-subtle/70">
            <div className="flex flex-wrap items-end justify-between gap-4 pt-6">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                  Rencana Perjalanan
                </span>
                <h2 className="font-headline text-headline-lg text-ink">
                  Paket Open Trip Terkait
                </h2>
              </div>
              <Link
                to="/open-trip"
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
              >
                <span>Lihat Semua Trip</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <StaggerGrid
              staggerDelay={0.07}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {relatedTrips.map((trip) => (
                <StaggerItem key={trip.id}>
                  <TripCard
                    trip={trip}
                    wishlisted={isWishlisted(trip.id)}
                    onToggleWishlist={toggleWishlist}
                    className="h-full"
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>
    </div>
  )
}
