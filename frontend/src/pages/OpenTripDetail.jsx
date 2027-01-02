import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  Backpack,
  BedDouble,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Heart,
  Images,
  Info,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Users,
  Utensils,
  X,
  XCircle,
} from 'lucide-react'
import {
  FadeInView,
  ParallaxSection,
  StaggerGrid,
  StaggerItem,
} from '@/components/motion'
import { TripCard } from '@/components/common/TripCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useWishlist } from '@/context/WishlistContext'
import { trips } from '@/data/trips'
import { schedules } from '@/data/schedules'
import { destinations } from '@/data/destinations'
import { testimonials } from '@/data/testimonials'
import { cn, formatRupiah } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const STATUS_VARIANTS = {
  'Pasti Berangkat': 'success',
  Favorit: 'default',
  'Sisa 3 Kursi': 'warning',
  Terbatas: 'warning',
  Penuh: 'error',
}

const IMAGE_CAPTIONS = {
  '/images/hero_padar_island.jpg': 'Panorama matahari terbit di puncak Pulau Padar',
  '/images/dest_labuan_bajo.jpg': 'Kapal phinisi berlayar di perairan Labuan Bajo',
  '/images/dest_pink_beach.jpg': 'Garis pantai pasir merah muda Pink Beach',
  '/images/dest_pulau_komodo.jpg': 'Jalur trekking Taman Nasional Komodo',
  '/images/dest_manta_point.jpg': 'Spot snorkeling perairan jernih Manta Point',
  '/images/dest_pulau_padar.jpg': 'Punggungan bukit savana Pulau Padar',
  '/images/dest_danau_kelimutu.jpg': 'Tiga warna kawah Danau Kelimutu saat pagi',
  '/images/dest_wae_rebo.jpg': 'Rumah adat Mbaru Niang di Desa Wae Rebo',
  '/images/dest_bukit_warinding.jpg': 'Hamparan perbukitan sabana Bukit Warinding',
  '/images/dest_laguna_weekuri.jpg': 'Laguna air asin jernih Weekuri di Sumba Barat Daya',
  '/images/dest_kepulauan_alor.jpg': 'Terumbu karang sehat di perairan Kepulauan Alor',
  '/images/dest_kupang_rote.jpg': 'Pesisir pasir putih Pantai Nembrala di Pulau Rote',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Pasir_timbul_raja_ampat.jpg?width=1200':
    'Gosong pasir putih timbul di tengah laut biru-toska (Pasir Timbul Meko)',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Senja_di_Larantuka.jpg?width=1200':
    'Pesisir senja Larantuka & Selat Adonara',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Pink_Beach%2C_Padar_Island%2C_Komodo_National_Park%2C_Indonesia%2C_20250822_1108_2683.jpg?width=1200':
    'Pasir karang bersemburat merah muda khas perairan NTT',
  'https://commons.wikimedia.org/wiki/Special:FilePath/South_coast_of_Flores_Island%2C_Indonesia%2C_20250824_1240_3138.jpg?width=1200':
    'Garis pantai alami kepulauan Flores Timur',
}

const TRIP_DETAILS = {
  '3h2n-sailing-labuan-bajo-komodo': {
    longSummary:
      'Rasakan pengalaman berlayar tiga hari dua malam di atas kapal phinisi kayu khas Sulawesi Selatan menyusuri gugusan pulau terbaik Taman Nasional Komodo. Perjalanan dirancang seimbang antara sesi trekking sunrise di puncak Pulau Padar, berjumpa satwa komodo bersama ranger lokal, hingga snorkeling santai di terumbu karang Pink Beach dan Manta Point.',
    highlights: [
      'Trekking matahari terbit di puncak ikonik tiga teluk Pulau Padar',
      'Mengamati komodo langsung di habitat alaminya didampingi ranger resmi',
      'Snorkeling di perairan jernih Pink Beach, Taka Makassar, dan Manta Point',
      'Sunset di Pulau Kalong sambil menyaksikan ribuan kelelawar melintas',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Labuan Bajo – Pulau Kelor – Manjarite – Pulau Kalong',
        summary: 'Penjemputan bandara/hotel, briefing keselamatan di pelabuhan, dan sailing pembuka.',
        items: [
          { time: '09.30', activity: 'Penjemputan peserta & registrasi di Pelabuhan Labuan Bajo' },
          { time: '11.00', activity: 'Trekking singkat ke puncak bukit Pulau Kelor & makan siang di kapal' },
          { time: '14.30', activity: 'Snorkeling pemula di terumbu dangkal perairan Manjarite' },
          { time: '17.30', activity: 'Menikmati sunset Pulau Kalong & makan malam di dek atas' },
        ],
      },
      {
        day: 2,
        title: 'Pulau Padar – Pink Beach – Pulau Komodo – Manta Point',
        summary: 'Hari puncak eksplorasi lanskap savana, pantai pasir merah muda, dan bawah laut.',
        items: [
          { time: '05.00', activity: 'Trekking sunrise menuju puncak Pulau Padar (estimasi 45 menit)' },
          { time: '08.30', activity: 'Sarapan di kapal & snorkeling santai di Pink Beach' },
          { time: '11.30', activity: 'Trekking jalur sedang di Pulau Komodo bersama ranger taman nasional' },
          { time: '14.30', activity: 'Berburu arus tenang di Taka Makassar & snorkeling Manta Point' },
          { time: '19.00', activity: 'Makan malam bersama & istirahat kabin ber-AC' },
        ],
      },
      {
        day: 3,
        title: 'Pulau Kanawa – Kembali ke Labuan Bajo',
        summary: 'Sesi berenang penutup sebelum bersandar kembali di Pelabuhan Labuan Bajo.',
        items: [
          { time: '07.00', activity: 'Sarapan pagi sambil berlayar mendekati Pulau Kanawa' },
          { time: '08.30', activity: 'Snorkeling dan bersantai di dermaga kayu Pulau Kanawa' },
          { time: '11.30', activity: 'Berlayar kembali menuju Pelabuhan Labuan Bajo' },
          { time: '12.30', activity: 'Pengantaran peserta ke bandara LBJ atau hotel area kota' },
        ],
      },
    ],
    includes: [
      'Antar-jemput Bandara LBJ / hotel area Labuan Bajo',
      'Kapal Phinisi superior ber-AC selama 3H2N',
      'Makan 7x prasmanan & kopi, teh, air mineral sepanjang pelayaran',
      'Peralatan snorkeling (masker, snorkel, fin) & pelampung',
      'Pemandu lokal bersertifikat & dokumentasi drone/kamera dasar',
    ],
    excludes: [
      'Tiket pesawat dari kota asal ke Labuan Bajo (LBJ)',
      'Tiket masuk kawasan Taman Nasional Komodo & jasa ranger lokal',
      'Pengeluaran pribadi, camilan tambahan, dan tip kru kapal (sukarela)',
      'Hotel sebelum atau sesudah tanggal sailing',
    ],
    transport: {
      name: 'Kapal Phinisi Superior 4 Kabin',
      capacity: '12–14 peserta + 4 kru kapal',
      cabin: 'Kabin sharing 2–4 orang ber-AC, kamar mandi air tawar',
      deck: 'Dek atas berkanopi, bean bag santai, area makan terbuka',
      safety: 'Jaket pelampung lengkap, radio maritim VHF, kotak P3K dasar',
    },
    packingTips: [
      'Dry bag 10–15L untuk melindungi ponsel dan kamera saat turun sekoci',
      'Sepatu atau sandal trekking dengan grip kuat untuk Pulau Padar',
      'Tabir surya ramah terumbu karang (reef-safe) dan kacamata hitam',
      'Pakaian cepat kering, handuk mikrofiber, dan jaket tipis untuk angin malam',
    ],
    reviews: [
      {
        id: 'rev-komodo-1',
        name: 'Nadia Pramesti',
        role: 'Mahasiswi, Surabaya',
        rating: 5,
        date: 'November 2026',
        comment:
          'Rute dan ritme kapalnya nyaman sekali, tidak terasa terburu-buru di Pulau Padar maupun Pink Beach. Kru kapal juga ramah dan makanan selama berlayar enak semua.',
      },
      {
        id: 'rev-komodo-2',
        name: 'Bima Mahendra',
        role: 'Pekerja Kantoran, Jakarta',
        rating: 5,
        date: 'Oktober 2026',
        comment:
          'Berangkat solo langsung dapat teman satu kabin yang asyik. Dokumentasi dan arahan dari guide lokal bikin spot snorkeling jadi lebih aman buat pemula.',
      },
    ],
  },
  '3h2n-eksplorasi-danau-kelimutu': {
    longSummary:
      'Jelajahi jantung Pulau Flores dengan rute darat yang tenang dari Bandara Ende menuju Desa Moni. Selain mengejar matahari terbit di tepi tiga kawah vulkanik Danau Kelimutu, kamu juga diajak singgah ke perkampungan adat Ende, air terjun tersembunyi, dan menikmati kopi hangat pegunungan Flores.',
    highlights: [
      'Sunrise magis menghadap tiga danau kawah vulkanik Kelimutu',
      'Bermalam santai di desa pegunungan Moni yang sejuk',
      'Kunjungan budaya ke Kampung Adat Wologai dan Situs Pengasingan Bung Karno',
      'Menikmati batu biru di Pantai Penggajawa dan kuliner khas Ende',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Ende – Pantai Penggajawa – Kampung Adat Wologai – Moni',
        summary: 'Penjemputan bandara, jelajah kota sejarah Ende, lalu menuju kaki Kelimutu.',
        items: [
          { time: '10.00', activity: 'Penjemputan di Bandara H. Hasan Aroeboesman, Ende' },
          { time: '11.30', activity: 'Makan siang lokal & singgah di Pantai Batu Biru Penggajawa' },
          { time: '14.30', activity: 'Eksplorasi arsitektur rumah adat di Kampung Wologai' },
          { time: '17.00', activity: 'Check-in penginapan di Desa Moni & makan malam hangat' },
        ],
      },
      {
        day: 2,
        title: 'Sunrise Danau Kelimutu – Air Terjun Murundao – Pemandian Air Panas',
        summary: 'Berangkat dini hari ke puncak kawah dilanjutkan relaksasi alam di sekitar Moni.',
        items: [
          { time: '04.00', activity: 'Berangkat dari Moni menuju gerbang pos Taman Nasional Kelimutu' },
          { time: '05.15', activity: 'Jalan kaki 25 menit ke titik pandang puncak & menikmati sunrise' },
          { time: '08.30', activity: 'Kembali ke penginapan untuk sarapan & istirahat sejenak' },
          { time: '13.00', activity: 'Kunjungan santai ke Air Terjun Murundao & air panas alami' },
          { time: '18.30', activity: 'Makan malam bersama & sesi cerita bersama warga lokal' },
        ],
      },
      {
        day: 3,
        title: 'Desa Moni – Situs Bung Karno – Bandara Ende',
        summary: 'Belanja kopi & tenun Ende sebelum pengantaran kepulangan.',
        items: [
          { time: '08.00', activity: 'Sarapan pagi & check-out penginapan Desa Moni' },
          { time: '10.00', activity: 'Singgah di Rumah Pengasingan Bung Karno & Taman Renungan' },
          { time: '12.00', activity: 'Makan siang & mampir pusat oleh-oleh kopi Flores' },
          { time: '14.00', activity: 'Pengantaran kembali ke Bandara Ende (ENE)' },
        ],
      },
    ],
    includes: [
      'Transportasi darat full AC selama 3H2N beserta BBM dan sopir lokal',
      'Penginapan 2 malam di Desa Moni (sharing 2 orang per kamar)',
      'Makan sesuai itinerary (2x sarapan, 3x makan siang, 2x makan malam)',
      'Tiket masuk wisatawan domestik Taman Nasional Kelimutu & kampung adat',
      'Pemandu lokal Flores & air mineral harian',
    ],
    excludes: [
      'Tiket pesawat menuju dan dari Bandara Ende (ENE)',
      'Makan tambahan di luar jadwal & pembelian tenun/oleh-oleh',
      'Pengeluaran pribadi dan tip pemandu/sopir (sukarela)',
    ],
    transport: {
      name: 'Toyota Innova / HiAce Commuter AC',
      capacity: '8–12 peserta menyesuaikan ukuran rombongan',
      cabin: 'Kursi reclining berjarak nyaman, bagasi atas/belakang rapi',
      deck: 'Penginapan guesthouse/homestay bersih dengan air panas di Moni',
      safety: 'Pengemudi berpengalaman jalur pegunungan Flores & P3K perjalanan',
    },
    packingTips: [
      'Jaket tahan angin atau fleece hangat karena suhu subuh Kelimutu 10–14°C',
      'Sepatu jalan nyaman dengan sol tidak licin untuk jalur tangga batu',
      'Senter kecil atau headlamp sebagai cadangan saat jalan subuh',
      'Uang tunai pecahan kecil untuk kopi lokal dan oleh-oleh di Moni',
    ],
    reviews: [
      {
        id: 'rev-kelimutu-1',
        name: 'Raka Pratama',
        role: 'Pekerja Kreatif, Bandung',
        rating: 5,
        date: 'November 2026',
        comment:
          'Berangkat subuh dari Moni super tertata dan dapat posisi sunrise terbaik sebelum ramai. Penginapan bersih, udara segar, dan guide banyak cerita sejarah Ende.',
      },
      {
        id: 'rev-kelimutu-2',
        name: 'Siti Wulandari',
        role: 'Mahasiswi, Malang',
        rating: 5,
        date: 'Oktober 2026',
        comment:
          'Cocok buat yang baru pertama ke Flores dan belum siap naik kapal lama. Semua jalur darat terasa ringan dan pemandangannya tidak ada habisnya.',
      },
    ],
  },
  '4h3n-sumba-barat-warinding-weekuri': {
    longSummary:
      'Empat hari menyusuri kontras alam Pulau Sumba dari pesisir barat daya hingga sabana timur. Mulai dari berenang di air asin sejernih kaca Laguna Weekuri, berjalan di antara atap tinggi kampung adat Ratenggaro, hingga mengejar senja keemasan di punggungan Bukit Warinding.',
    highlights: [
      'Berenang santai di kolam alami air asin Laguna Weekuri',
      'Mengunjungi rumah menara adat megalitik Kampung Ratenggaro & Praijing',
      'Menikmati sunset di hamparan savana Bukit Warinding dan Pantai Walakiri',
      'Singgah di air terjun bertingkat Lapopu atau Waimarang',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Tambolaka – Laguna Weekuri – Pantai Mandorak – Ratenggaro',
        summary: 'Eksplorasi tebing karang, laguna bening, dan kampung pesisir Sumba Barat Daya.',
        items: [
          { time: '11.00', activity: 'Penjemputan di Bandara Tambolaka (TMC) & makan siang' },
          { time: '13.30', activity: 'Berenang di Laguna Weekuri & foto tebing Pantai Mandorak' },
          { time: '16.30', activity: 'Kunjungan budaya & sunset di Kampung Adat Ratenggaro' },
          { time: '19.00', activity: 'Check-in hotel area Tambolaka & makan malam bersama' },
        ],
      },
      {
        day: 2,
        title: 'Kampung Praijing – Air Terjun Lapopu – Perjalanan ke Sumba Timur',
        summary: 'Menyeberangi perbukitan tengah Sumba menuju kawasan sabana Waingapu.',
        items: [
          { time: '08.00', activity: 'Sarapan & kunjungan pagi ke Kampung Adat Praijing' },
          { time: '10.30', activity: 'Trekking ringan 15 menit menuju Air Terjun Lapopu' },
          { time: '13.30', activity: 'Makan siang & perjalanan darat menuju Waingapu' },
          { time: '17.00', activity: 'Sunset keemasan di perbukitan Bukit Warinding' },
        ],
      },
      {
        day: 3,
        title: 'Bukit Tanarara – Air Terjun Waimarang – Pantai Walakiri',
        summary: 'Rute savana dramatis dan siluet pohon bakau menari di Pantai Walakiri.',
        items: [
          { time: '08.30', activity: 'Sarapan & berkendara menyusuri lanskap Bukit Tanarara' },
          { time: '11.30', activity: 'Bermain air di kolam alami Air Terjun Waimarang' },
          { time: '16.30', activity: 'Menunggu senja & siluet mangrove di Pantai Walakiri' },
          { time: '19.30', activity: 'Makan malam penutup di Waingapu' },
        ],
      },
      {
        day: 4,
        title: 'Sentra Tenun Ikat – Bukit Persaudaraan – Bandara Waingapu',
        summary: 'Mengenal proses pewarnaan alami tenun Sumba sebelum kembali pulang.',
        items: [
          { time: '08.00', activity: 'Sarapan & singgah di sentra tenun ikat tradisional' },
          { time: '10.00', activity: 'Foto pagi di Bukit Persaudaraan dekat kota Waingapu' },
          { time: '12.00', activity: 'Pengantaran menuju Bandara Umbu Mehang Kunda (WGP)' },
        ],
      },
    ],
    includes: [
      'Armada overland AC (Innova / HiAce) lengkap dengan BBM dan driver lokal',
      'Penginapan 3 malam di hotel bintang 2/3 area Tambolaka & Waingapu',
      'Makan sesuai jadwal perjalanan & air mineral sepanjang rute',
      'Tiket masuk seluruh destinasi wisata, parkir, dan donasi kampung adat',
      'Pemandu lokal Sumba sepanjang trip',
    ],
    excludes: [
      'Tiket pesawat datang ke Tambolaka (TMC) & pulang dari Waingapu (WGP)',
      'Sewa kain tenun atau sesi berkuda lokal di pantai/savana',
      'Pengeluaran pribadi, camilan perjalanan, dan tip kru (sukarela)',
    ],
    transport: {
      name: 'Overland MPV / HiAce Full AC',
      capacity: 'Maksimal 10 peserta per grup',
      cabin: 'Kursi nyaman untuk rute antar kabupaten 3–4 jam',
      deck: 'Hotel kota bersih di Tambolaka (1 malam) dan Waingapu (2 malam)',
      safety: 'Driver lokal hafal jalur sabana Sumba & perlengkapan P3K dasar',
    },
    packingTips: [
      'Pakaian ganti ekstra dan sandal anti slip untuk jalur air terjun',
      'Topi lebar, kacamata hitam, dan tabir surya karena terik sabana cukup tinggi',
      'Baterai cadangan/powerbank karena jarak antar destinasi cukup panjang',
      'Baju warna netral atau cerah untuk kontras lanskap sabana Warinding',
    ],
    reviews: [
      {
        id: 'rev-sumba-1',
        name: 'Aulia Rahmadani',
        role: 'Solo Traveler, Yogyakarta',
        rating: 5,
        date: 'November 2026',
        comment:
          'Ikut open trip ke Sumba jauh lebih hemat dibanding sewa mobil sendiri. Waktu sampai di Bukit Warinding pas sunset, warnanya luar biasa hangat.',
      },
      {
        id: 'rev-sumba-2',
        name: 'Dimas Saputra',
        role: 'Fotografer Hobi, Semarang',
        rating: 5,
        date: 'September 2026',
        comment:
          'Timing ke Ratenggaro dan Pantai Walakiri pas sekali dengan cahaya sore. Driver sekaligus guide lokal sangat sabar menunggu peserta foto.',
      },
    ],
  },
  '4h3n-snorkeling-island-hopping-alor': {
    longSummary:
      'Nikmati keheningan timur NTT di Taman Laut Pantar dan Kepulauan Alor yang dikenal memiliki salah satu terumbu karang tersehat di Indonesia. Selain island hopping dan snorkeling bersama kawanan ikan tropis, kamu akan diajak bermalam santai di tepi pantai dan belajar tradisi tenun Desa Takpala.',
    highlights: [
      'Snorkeling di taman karang jernih Pulau Kepa dan Pulau Pura',
      'Berburu spot ikan warna-warni di perairan Selat Pantar',
      'Interaksi hangat dan mengenal budaya tenun di Desa Adat Takpala',
      'Suasana pulau tenang jauh dari keramaian wisata massal',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Kalabahi – Pantai Batu Putih – Desa Adat Takpala',
        summary: 'Penjemputan di Kalabahi dilanjutkan jelajah darat dan budaya suku Abui.',
        items: [
          { time: '11.30', activity: 'Penjemputan di Bandara Mali / area Kalabahi' },
          { time: '13.00', activity: 'Makan siang ikan bakar segar & check-in penginapan' },
          { time: '15.30', activity: 'Kunjungan sore ke rumah tradisional Desa Adat Takpala' },
          { time: '17.30', activity: 'Sunset santai di pesisir Pantai Batu Putih' },
        ],
      },
      {
        day: 2,
        title: 'Island Hopping Pulau Kepa – Pulau Pura – Spot Terumbu Karang',
        summary: 'Seharian penuh menjelajah pulau kecil dan taman laut Selat Pantar.',
        items: [
          { time: '07.30', activity: 'Berangkat menggunakan perahu kayu menuju Pulau Kepa' },
          { time: '09.00', activity: 'Sesi snorkeling 2 titik di taman karang dangkal Kepa & Pura' },
          { time: '12.30', activity: 'Makan siang bersama di tepi pantai Pulau Kepa' },
          { time: '15.30', activity: 'Snorkeling santai penutup & kembali menuju Kalabahi' },
        ],
      },
      {
        day: 3,
        title: 'Pulau Ternate – Pantai Ling’al – Sunset Bukit Hulnani',
        summary: 'Menikmati sisi pantai pasir putih selatan Alor dan panorama teluk.',
        items: [
          { time: '08.00', activity: 'Perjalanan laut ke Pulau Ternate melihat pengrajin tenun' },
          { time: '11.00', activity: 'Berenang di perairan tenang Pantai Ling’al' },
          { time: '16.30', activity: 'Menutup hari dengan panorama laut dari Bukit Hulnani' },
        ],
      },
      {
        day: 4,
        title: 'Pasar Pagi Kalabahi – Bandara Mali',
        summary: 'Berburu tenun ikat dan kopi lokal sebelum penerbangan pulang.',
        items: [
          { time: '07.30', activity: 'Sarapan & singgah singkat di pusat oleh-oleh Kalabahi' },
          { time: '09.30', activity: 'Pengantaran peserta menuju Bandara Mali (ARD)' },
        ],
      },
    ],
    includes: [
      'Perahu island hopping & transportasi darat selama 4H3N',
      'Penginapan 3 malam di homestay/hotel nyaman area Kalabahi',
      'Makan sesuai itinerary & air mineral selama aktivitas laut',
      'Alat snorkeling standar (masker, snorkel, fin) & pelampung',
      'Retribusi taman laut & pemandu lokal Alor',
    ],
    excludes: [
      'Tiket pesawat ke/dari Bandara Mali, Alor (ARD)',
      'Sesi diving bersertifikat (opsional dengan biaya terpisah)',
      'Pengeluaran pribadi, oleh-oleh tenun, dan tip kru lokal',
    ],
    transport: {
      name: 'Perahu Motor Kayu Lokal + Mobil AC',
      capacity: 'Maksimal 10 peserta + pemandu selam permukaan',
      cabin: 'Homestay tepi laut/hotel kota bersih dengan kamar mandi dalam',
      deck: 'Perahu beratap dengan tangga naik laut dan ruang kering tas',
      safety: 'Pelampung standar untuk seluruh peserta & koordinasi cuaca lokal',
    },
    packingTips: [
      'Rash guard lengan panjang untuk kenyamanan snorkeling berjam-jam',
      'Masker snorkeling pribadi bila lebih nyaman dengan ukuran pas wajah',
      'Dry bag serta sandal air untuk area berkarang dangkal',
      'Kain pelapis ringan dan pakaian sopan untuk kunjungan Desa Takpala',
    ],
    reviews: [
      {
        id: 'rev-alor-1',
        name: 'Fajar Nugroho',
        role: 'Pecinta Snorkeling, Makassar',
        rating: 5,
        date: 'Oktober 2026',
        comment:
          'Air laut Alor benar-benar jernih dan karangnya masih sangat sehat. Ritme trip tenang, tidak kejar-kejaran waktu, dan warga lokalnya sangat menyambut.',
      },
      {
        id: 'rev-alor-2',
        name: 'Larasati Dewi',
        role: 'Peneliti Muda, Denpasar',
        rating: 5,
        date: 'September 2026',
        comment:
          'Kunjungan ke Desa Takpala jadi momen paling berkesan. Rasanya bukan sekadar liburan, tapi juga benar-benar mengenal tradisi asli Alor.',
      },
    ],
  },
  '2h1n-trekking-desa-adat-wae-rebo': {
    longSummary:
      'Perjalanan singkat namun mendalam melintasi perbukitan hijau Manggarai menuju Desa Adat Wae Rebo di ketinggian 1.200 mdpl. Kamu akan trekking menyusuri hutan tropis, disambut upacara adat Waelu’u, dan bermalam di dalam rumah kerucut tradisional Mbaru Niang bersama warga desa.',
    highlights: [
      'Trekking menembus hutan kabut Manggarai bersama pemandu lokal',
      'Menginap semalam di dalam rumah adat kerucut Mbaru Niang',
      'Upacara penyambutan adat Waelu’u dan mencicipi kopi Manggarai hangat',
      'Singgah di pemandangan sawah jaring laba-laba Cancar (Lodok)',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Labuan Bajo – Sawah Cancar – Desa Denge – Wae Rebo',
        summary: 'Perjalanan darat ke kaki gunung dilanjutkan trekking 2,5 jam menuju desa adat.',
        items: [
          { time: '06.00', activity: 'Penjemputan di hotel / meeting point Labuan Bajo' },
          { time: '09.30', activity: 'Singgah foto di Sawah Lodok (Spider Web Rice Field) Cancar' },
          { time: '12.30', activity: 'Makan siang di Desa Denge & persiapan awal trekking' },
          { time: '13.30', activity: 'Trekking jalur hutan tropis (±5 km, 2–3 jam) ke Wae Rebo' },
          { time: '16.30', activity: 'Upacara penyambutan adat, minum kopi lokal & bermalam di Mbaru Niang' },
        ],
      },
      {
        day: 2,
        title: 'Pagi Berkabut Wae Rebo – Turun Desa Denge – Labuan Bajo',
        summary: 'Menikmati suasana pagi tenang di antara 7 rumah adat sebelum kembali ke pesisir.',
        items: [
          { time: '06.30', activity: 'Menikmati pagi berkabut, sarapan & interaksi dengan warga' },
          { time: '09.00', activity: 'Trekking turun kembali menuju pos awal Desa Denge' },
          { time: '12.00', activity: 'Makan siang di Denge & perjalanan kembali ke Labuan Bajo' },
          { time: '17.30', activity: 'Tiba kembali di area hotel kota Labuan Bajo' },
        ],
      },
    ],
    includes: [
      'Transportasi mobil AC pulang-pergi Labuan Bajo – Desa Denge',
      'Ojek lokal menuju Pos 1 (menghemat waktu awal trekking)',
      'Donasi adat Waelu’u & menginap 1 malam di rumah adat Mbaru Niang',
      'Makan sesuai itinerary (makan siang, makan malam & sarapan desa)',
      'Pemandu lokal Manggarai berpengalaman',
    ],
    excludes: [
      'Tiket pesawat ke/dari Labuan Bajo',
      'Jasa porter pribadi untuk membawa tas selama trekking',
      'Pembelian kopi bubuk atau kerajinan tangan langsung dari warga',
    ],
    transport: {
      name: 'MPV / Mini Bus AC + Trekking Kaki',
      capacity: 'Maksimal 12 peserta per keberangkatan',
      cabin: 'Akomodasi tikar tenun, bantal, dan selimut hangat di Mbaru Niang',
      deck: 'Tanpa listrik penuh malam hari (lampu nyala terbatas) & sinyal minim',
      safety: 'Pemandu lokal mendampingi barisan depan dan belakang saat trekking',
    },
    packingTips: [
      'Ransel kecil (daypack) 20–30L saja — koper besar bisa dititipkan di hotel',
      'Jaket hangat atau hoodie karena udara malam desa cukup dingin',
      'Jas hujan ponco ringan & cover bag untuk antisipasi gerimis pegunungan',
      'Sepatu trekking nyaman, kaus kaki panjang, dan lampu senter/headlamp',
    ],
    reviews: [
      {
        id: 'rev-waerebo-1',
        name: 'Clara Santoso',
        role: 'Mahasiswi, Jakarta',
        rating: 5,
        date: 'Oktober 2026',
        comment:
          'Trekkingnya cukup menantang tapi terbayar lunas begitu sampai di atas melihat kabut turun di atas Mbaru Niang. Kopi panas buatan warga paling enak.',
      },
      {
        id: 'rev-waerebo-2',
        name: 'Hendro Wibowo',
        role: 'Pegawai Negeri, Kupang',
        rating: 5,
        date: 'September 2026',
        comment:
          'Pemandu sangat memperhatikan tempo peserta yang baru pertama kali mendaki. Pengaturan logistik dari Labuan Bajo sampai Denge rapi dan tepat waktu.',
      },
    ],
  },
  '2h1n-kupang-pulau-rote-nembrala': {
    longSummary:
      'Pelarian akhir pekan singkat ke ujung paling selatan Indonesia. Menyeberang dari Pelabuhan Tenau Kupang menuju Pulau Rote untuk bersantai di pasir putih Pantai Nembrala, melihat lanskap dari Bukit Mando’o, dan menutup perjalanan dengan kuliner se’i khas Kupang.',
    highlights: [
      'Menyeberangi Selat Pukuafu menuju pulau terselatan Indonesia',
      'Bersantai di pesisir pasir putih dan ombak tenang Pantai Nembrala',
      'Menikmati pemandangan bukit laut di Bukit Mando’o & Telaga Nirwana',
      'Wisata kuliner se’i khas Kupang dan sunset pesisir Lasiana',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Kupang – Kapal Cepat ke Rote – Bukit Mando’o – Pantai Nembrala',
        summary: 'Penyeberangan pagi dilanjutkan jelajah bukit selatan dan pantai Nembrala.',
        items: [
          { time: '07.30', activity: 'Berkumpul di Pelabuhan Tenau, Kupang & naik kapal cepat' },
          { time: '10.30', activity: 'Tiba di Pelabuhan Ba’a Rote & makan siang lokal' },
          { time: '13.30', activity: 'Panorama laut dari tangga puncak Bukit Mando’o' },
          { time: '16.00', activity: 'Check-in & menikmati sunset santai di Pantai Nembrala' },
        ],
      },
      {
        day: 2,
        title: 'Telaga Nirwana – Kembali ke Kupang – Kuliner Lokal',
        summary: 'Berenang pagi di perairan toska sebelum kapal kembali ke Kupang.',
        items: [
          { time: '07.30', activity: 'Sarapan & perjalanan menuju perairan jernih Telaga Nirwana' },
          { time: '10.30', activity: 'Kembali menuju Pelabuhan Ba’a untuk persiapan kapal pulang' },
          { time: '12.30', activity: 'Berlayar kembali ke Pelabuhan Tenau, Kupang' },
          { time: '15.30', activity: 'Makan sore se’i khas Kupang & trip selesai' },
        ],
      },
    ],
    includes: [
      'Tiket kapal cepat PP Pelabuhan Tenau (Kupang) – Pelabuhan Ba’a (Rote)',
      'Transportasi mobil AC selama jelajah Pulau Rote',
      'Penginapan 1 malam dekat area Pantai Nembrala',
      'Makan sesuai itinerary & air mineral harian',
      'Tiket masuk destinasi wisata & pemandu lokal Rote',
    ],
    excludes: [
      'Tiket pesawat ke/dari Bandara El Tari Kupang (KOE)',
      'Sewa papan selancar (surfing) di Pantai Nembrala',
      'Pengeluaran pribadi, camilan, dan tip pemandu lokal',
    ],
    transport: {
      name: 'Kapal Cepat Express Bahari + MPV AC',
      capacity: 'Maksimal 12 peserta per keberangkatan',
      cabin: 'Kabin penumpang kapal ber-AC + penginapan guesthouse tepi pantai',
      deck: 'Waktu tempuh penyeberangan laut sekitar 1,5 – 2 jam sekali jalan',
      safety: 'Perlengkapan keselamatan standar kapal penumpang & cuaca terpantau',
    },
    packingTips: [
      'Obat anti mabuk laut bila sensitif terhadap ombak Selat Pukuafu',
      'Pakaian pantai, topi, dan kacamata hitam untuk cuaca cerah Rote',
      'Uang tunai secukupnya karena ATM terbatas di sekitar Pantai Nembrala',
      'Sandal santai yang nyaman untuk pasir putih dan tangga Bukit Mando’o',
    ],
    reviews: [
      {
        id: 'rev-rote-1',
        name: 'Kevin Tanoto',
        role: 'Mahasiswa, Surabaya',
        rating: 5,
        date: 'Oktober 2026',
        comment:
          'Liburan dua hari yang terasa sangat segar. Pantai Nembrala masih sepi, airnya bening sekali, dan kapal cepat dari Kupang tepat waktu.',
      },
      {
        id: 'rev-rote-2',
        name: 'Mita Aryani',
        role: 'Karyawan Swasta, Kupang',
        rating: 4,
        date: 'Agustus 2026',
        comment:
          'Rute singkat dan sangat pas untuk akhir pekan. Semoga kuota berikutnya segera dibuka lagi supaya bisa mengajak teman kantor.',
      },
    ],
  },
  '3h2n-explore-pasir-timbul-meko-adonara': {
    longSummary:
      'Terletak di Dusun Meko, Desa Pledo, Kecamatan Witihama, Pulau Adonara, Kabupaten Flores Timur, Pasir Timbul Meko adalah gundukan pasir putih bersemburat merah muda di tengah laut biru-toska yang hanya muncul ke permukaan saat air laut surut. Perjalanan ini menggunakan perahu nelayan milik warga Suku Bajo di Dusun Meko sekaligus melengkapi rute pesisir Adonara dengan kunjungan ke Pantai Watotena di Desa Nelerereng dan kerajinan tenun ikat Kewatek khas masyarakat Lamaholot.',
    highlights: [
      'Berjalan santai di atas gosong Pasir Timbul Meko saat air laut surut',
      'Menyeberang menuju gosong pasir dengan perahu nelayan warga Suku Bajo di Dusun Meko',
      'Menikmati formasi batu vulkanik hitam di Pantai Watotena, Desa Nelerereng',
      'Melihat kerajinan kain tenun ikat Kewatek khas masyarakat Lamaholot Adonara',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Penyeberangan Larantuka & Pantai Watotena',
        summary: 'Tiba di Bandara Gewayantana Larantuka, menyeberang ke Pulau Adonara, dan eksplorasi Pantai Watotena.',
        items: [
          {
            time: 'Pagi',
            activity: 'Tiba di Bandara Gewayantana Larantuka & menuju Pelabuhan Larantuka',
          },
          {
            time: 'Siang',
            activity:
              'Menyeberang kapal motor menuju Tobilota (15 menit) atau Waiwerang (1 jam) di Pulau Adonara',
          },
          {
            time: 'Sore',
            activity:
              'Menikmati formasi batu vulkanik hitam di Pantai Watotena dan suasana sore pesisir',
          },
        ],
      },
      {
        day: 2,
        title: 'Eksplorasi Pasir Timbul Meko',
        summary: 'Perjalanan darat ke Dusun Meko (Witihama) dan penyeberangan saat air laut surut.',
        items: [
          {
            time: 'Pagi',
            activity: 'Perjalanan darat pagi menuju Dusun Meko, Kecamatan Witihama (1,5–2 jam)',
          },
          {
            time: 'Surut',
            activity:
              'Menyeberang perahu nelayan Suku Bajo saat air laut surut menuju Pasir Timbul Meko',
          },
          {
            time: 'Siang–Sore',
            activity:
              'Bersantai dan menikmati kejernihan perairan sekitar, lalu kembali beristirahat di Waiwerang',
          },
        ],
      },
      {
        day: 3,
        title: 'Kerajinan Tenun Lokal & Kembali',
        summary: 'Melihat kerajinan tenun ikat Kewatek khas masyarakat Lamaholot sebelum kembali.',
        items: [
          {
            time: 'Pagi',
            activity:
              'Waktu santai pagi sambil melihat kerajinan kain tenun ikat Kewatek khas masyarakat Lamaholot Adonara',
          },
          {
            time: 'Sore',
            activity: 'Menyeberang kembali menuju Larantuka',
          },
        ],
      },
    ],
    includes: [
      'Kapal Penyeberangan Larantuka – Pulau Adonara',
      'Perahu nelayan milik warga Suku Bajo di Dusun Meko',
      'Homestay di area Waiwerang selama 3H2M',
      'Makan sesuai rangkaian perjalanan',
    ],
    excludes: [
      'Tiket pesawat menuju dan dari Bandara Gewayantana Larantuka (LKA)',
      'Pengeluaran pribadi, camilan tambahan, dan pembelian kain tenun',
    ],
    transport: {
      name: 'Kapal Motor Penyeberangan + Perahu Nelayan Meko',
      capacity: 'Maksimal 12 peserta per keberangkatan',
      cabin: 'Homestay di Waiwerang',
      deck: '15 menit ke Tobilota atau 1 jam ke Waiwerang, lalu 1,5–2 jam darat ke Dusun Meko',
      safety: 'Mengikuti jadwal pasang surut air laut dan kondisi cuaca perairan setempat',
    },
    packingTips: [
      'Dry bag untuk melindungi ponsel dan barang bawaan saat naik perahu nelayan',
      'Air minum cukup karena tidak ada warung maupun toilet di atas gosong pasir timbul',
      'Sunblock, topi, dan alas kaki nyaman untuk pasir serta area batu pantai',
      'Datang pagi atau sore sesuai jadwal surut air laut agar hamparan pasir timbul terlihat luas',
    ],
    reviews: [],
  },
}

function getFallbackDetail(trip) {
  return {
    longSummary: trip.summary,
    highlights: [
      `Eksplorasi lanskap utama di kawasan ${trip.region}`,
      'Didampingi pemandu lokal berpengalaman sepanjang perjalanan',
      'Kombinasi jadwal santai yang cocok untuk solo traveler maupun rombongan',
      'Transparansi fasilitas, titik kumpul, dan estimasi biaya dari awal',
    ],
    itinerary: [
      {
        day: 1,
        title: `Penjemputan di ${trip.meetingPoint} & Pembukaan Trip`,
        summary: 'Registrasi rombongan, briefing keamanan, dan kunjungan pembuka.',
        items: [
          { time: '09.00', activity: `Berkumpul di titik temu ${trip.meetingPoint}` },
          { time: '12.00', activity: 'Makan siang bersama & sesi perkenalan peserta' },
          { time: '15.00', activity: `Eksplorasi sorotan pertama wilayah ${trip.region}` },
        ],
      },
      {
        day: 2,
        title: `Hari Penuh Jelajah ${trip.region}`,
        summary: 'Rangkaian rute utama menikmati alam dan budaya lokal.',
        items: [
          { time: '06.00', activity: 'Aktivitas pagi menikmati panorama terbaik' },
          { time: '12.30', activity: 'Istirahat & makan siang menu lokal' },
          { time: '17.00', activity: `Kembali menuju ${trip.meetingPoint}` },
        ],
      },
    ],
    includes: [
      'Transportasi lokal selama rangkaian open trip',
      'Makan sesuai itinerary & air mineral harian',
      'Tiket masuk wisata domestik & pemandu lokal',
    ],
    excludes: [
      `Tiket pesawat menuju dan dari ${trip.meetingPoint}`,
      'Pengeluaran pribadi dan tip kru lapangan',
    ],
    transport: {
      name: 'Transportasi Terkurasi Sesuai Rute',
      capacity: `Maksimal ${trip.maxQuota} peserta`,
      cabin: 'Akomodasi bersih dengan sistem kamar sharing nyaman',
      deck: 'Rute disesuaikan kondisi cuaca dan pasang surut setempat',
      safety: 'Pemandu lokal berlisensi & kotak P3K perjalanan dasar',
    },
    packingTips: [
      'Pakaian ringan cepat kering & jaket tipis untuk angin malam',
      'Sepatu/sandal nyaman untuk aktivitas luar ruang',
      'Tabir surya, kacamata hitam, dan obat pribadi',
    ],
    reviews: testimonials.slice(0, 2).map((item) => ({
      id: item.id,
      name: item.name,
      role: item.role,
      rating: item.rating,
      date: 'November 2026',
      comment: item.quote,
    })),
  }
}

function getQuotaBadgeVariant(schedule) {
  if (schedule.isFull) return 'error'
  if (schedule.remainingSeats <= 3) return 'warning'
  return 'soft'
}

export function OpenTripDetail() {
  const { slug } = useParams()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const trip = useMemo(() => trips.find((item) => item.slug === slug), [slug])

  if (!trip) {
    return (
      <div className="bg-surface overflow-x-clip py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-14">
          <FadeInView className="rounded-xl bg-surface-card border border-outline-subtle p-8 md:p-12 shadow-[var(--shadow-coastal)] text-center max-w-2xl mx-auto flex flex-col items-center gap-4">
            <Badge variant="soft" className="px-3.5 py-1.5">
              <Compass className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              Paket Tidak Ditemukan
            </Badge>
            <h1 className="font-headline text-headline-lg text-ink">
              Paket open trip tidak tersedia
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted">
              Maaf, alamat paket <code className="text-ink font-semibold">{slug}</code> tidak
              ditemukan dalam katalog saat ini. Silakan pilih jadwal open trip NTT lainnya di
              bawah ini.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/open-trip">
                <Button>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Kembali ke Jadwal Open Trip</span>
                </Button>
              </Link>
              <Link to="/destinasi">
                <Button variant="secondary">Lihat Semua Destinasi</Button>
              </Link>
            </div>
          </FadeInView>

          <section className="flex flex-col gap-6">
            <h2 className="font-headline text-headline-md text-ink">
              Rekomendasi Paket Populer
            </h2>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.slice(0, 3).map((item) => (
                <StaggerItem key={item.id}>
                  <TripCard
                    trip={item}
                    wishlisted={isWishlisted(item.id)}
                    onToggleWishlist={toggleWishlist}
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        </div>
      </div>
    )
  }

  return <OpenTripDetailContent key={trip.slug} trip={trip} />
}

function OpenTripDetailContent({ trip }) {
  const shouldReduceMotion = useReducedMotion()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const detail = useMemo(
    () => TRIP_DETAILS[trip.slug] || getFallbackDetail(trip),
    [trip],
  )

  const tripSchedules = useMemo(
    () => schedules.filter((item) => item.tripId === trip.id),
    [trip.id],
  )

  const galleryImages = useMemo(() => {
    const combined = [trip.image, ...(Array.isArray(trip.gallery) ? trip.gallery : [])]
    const unique = [...new Set(combined)]
    if (unique.length < 3) {
      const extras = Object.keys(IMAGE_CAPTIONS).filter((url) => !unique.includes(url))
      unique.push(...extras.slice(0, 3 - unique.length))
    }
    return unique.map((src) => ({
      src,
      alt: IMAGE_CAPTIONS[src] || trip.imageAlt || trip.title,
    }))
  }, [trip])

  const relatedDestination = useMemo(() => {
    const exactMatch = destinations.find((item) => item.id === trip.destinationId)
    if (exactMatch) return exactMatch
    const regionText = trip.region.toLowerCase()
    return (
      destinations.find((item) => regionText.includes(item.filterRegion)) ||
      destinations[0]
    )
  }, [trip])

  const relatedTrips = useMemo(
    () => trips.filter((item) => item.slug !== trip.slug).slice(0, 3),
    [trip.slug],
  )

  const [selectedScheduleId, setSelectedScheduleId] = useState(() => {
    const firstAvailable =
      tripSchedules.find((item) => !item.isFull) || tripSchedules[0] || null
    return firstAvailable ? firstAvailable.id : ''
  })
  const [participants, setParticipants] = useState(1)
  const [paymentScheme, setPaymentScheme] = useState('dp')
  const [openDay, setOpenDay] = useState(1)
  const [expandAllDays, setExpandAllDays] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [copiedNotice, setCopiedNotice] = useState(false)

  useEffect(() => {
    if (lightboxIndex === null) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null)
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % galleryImages.length,
        )
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + galleryImages.length) % galleryImages.length,
        )
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [lightboxIndex, galleryImages.length])

  const wishlisted = isWishlisted(trip.id)
  const statusVariant = STATUS_VARIANTS[trip.status] || 'soft'
  const selectedSchedule =
    tripSchedules.find((item) => item.id === selectedScheduleId) || tripSchedules[0] || null
  const isScheduleFull = Boolean(selectedSchedule?.isFull) || trip.status === 'Penuh'
  const maxSelectable = selectedSchedule && !selectedSchedule.isFull
    ? Math.max(1, selectedSchedule.remainingSeats)
    : trip.maxQuota
  const safeParticipants = Math.min(participants, maxSelectable)
  const unitPrice = selectedSchedule ? selectedSchedule.price : trip.price
  const totalEstimate = unitPrice * safeParticipants
  const dpEstimate = Math.round(totalEstimate * 0.3)
  const payableNow = paymentScheme === 'dp' ? dpEstimate : totalEstimate

  const bookingParams = new URLSearchParams()
  if (selectedSchedule) bookingParams.set('jadwal', selectedSchedule.id)
  bookingParams.set('peserta', String(safeParticipants))
  bookingParams.set('skema', paymentScheme)
  const bookingUrl = `/booking/${trip.slug}?${bookingParams.toString()}`

  const handleCopyTripInfo = async () => {
    const scheduleText = selectedSchedule ? selectedSchedule.dateLabel : trip.scheduleSummary
    const summaryText = [
      `Halo admin Timora, saya tertarik dengan paket:`,
      `- Paket: ${trip.title}`,
      `- Jadwal: ${scheduleText}`,
      `- Peserta: ${safeParticipants} orang`,
      `- Skema: ${paymentScheme === 'dp' ? 'DP 30%' : 'Lunas 100%'}`,
      `- Estimasi Total: ${formatRupiah(totalEstimate)}`,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(summaryText)
      setCopiedNotice(true)
      window.setTimeout(() => setCopiedNotice(false), 2600)
    } catch {
      setCopiedNotice(false)
    }
  }

  const isDayOpen = (dayNumber) => expandAllDays || openDay === dayNumber

  return (
    <div className="bg-surface overflow-x-clip flex flex-col">
      <ParallaxSection
        src={trip.image}
        alt={trip.imageAlt || trip.title}
        strength={42}
        scale={1.1}
        mobileStrengthFactor={0}
        className="w-full min-h-[420px] md:min-h-[500px] flex items-end"
        overlay={
          <div
            className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/50 to-ink/25"
            aria-hidden="true"
          />
        }
      >
        <div className="max-w-7xl mx-auto w-full px-6 pt-16 pb-10 md:pb-14 flex flex-col gap-5 text-white">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-label text-label-md text-white/85"
          >
            <Link to="/" className="hover:text-white hover:underline">
              Beranda
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/open-trip" className="hover:text-white hover:underline">
              Open Trip
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-semibold truncate max-w-[260px] sm:max-w-none">
              {trip.title}
            </span>
          </nav>

          <FadeInView duration={0.55} className="flex flex-col gap-4 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2.5">
              {trip.status && <Badge variant={statusVariant}>{trip.status}</Badge>}
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 font-label text-label-md text-white">
                {trip.category}
              </span>
              {trip.reviewCount > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 font-label text-label-md text-white tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  <span className="font-semibold">{trip.rating.toFixed(1)}</span>
                  <span className="text-white/80">({trip.reviewCount} ulasan)</span>
                </span>
              )}
            </div>

            <span className="font-script text-xl md:text-2xl text-soft-mist leading-snug pr-1">
              Rincian perjalanan terkurasi
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white text-balance">
              {trip.title}
            </h1>

            <p className="font-body text-body-lg text-white/90 max-w-2xl leading-relaxed">
              {trip.summary}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-1 font-label text-label-lg text-white/95">
              <span className="inline-flex items-center gap-2">
                <Clock className="w-4 h-4 text-soft-mist shrink-0" aria-hidden="true" />
                <span>{trip.duration}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-soft-mist shrink-0" aria-hidden="true" />
                <span>Meeting point {trip.meetingPoint}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="w-4 h-4 text-soft-mist shrink-0" aria-hidden="true" />
                <span>Maks. {trip.maxQuota} peserta</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-4 h-4 text-soft-mist shrink-0" aria-hidden="true" />
                <span>{trip.scheduleSummary}</span>
              </span>
            </div>
          </FadeInView>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <motion.button
              type="button"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              onClick={() => toggleWishlist(trip.id)}
              aria-pressed={wishlisted}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-lg border transition-colors duration-150 cursor-pointer',
                wishlisted
                  ? 'bg-primary border-primary text-white hover:bg-primary-hover'
                  : 'bg-white/15 border-white/35 text-white backdrop-blur-sm hover:bg-white/25',
              )}
            >
              <Heart
                className={cn('w-4 h-4', wishlisted && 'fill-white')}
                aria-hidden="true"
              />
              <span>{wishlisted ? 'Tersimpan di Wishlist' : 'Simpan ke Wishlist'}</span>
            </motion.button>

            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 bg-white text-ink hover:bg-soft-mist font-label text-label-lg transition-colors duration-150 shadow-sm cursor-pointer"
            >
              <Images className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>Lihat Semua Foto ({galleryImages.length})</span>
            </button>
          </div>
        </div>
      </ParallaxSection>

      <section className="max-w-7xl mx-auto w-full px-6 pt-8 pb-4">
        <FadeInView duration={0.55}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="group relative md:col-span-7 aspect-[16/10] md:aspect-auto md:min-h-[320px] rounded-lg overflow-hidden bg-surface-tint border border-outline-subtle cursor-pointer text-left"
            >
              <img
                src={galleryImages[0].src}
                alt={galleryImages[0].alt}
                className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-3.5 left-3.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-sm font-label text-label-md text-ink shadow-sm">
                {galleryImages[0].alt}
              </span>
            </button>

            <div className="md:col-span-5 grid grid-cols-2 gap-3.5">
              {galleryImages.slice(1, 5).map((img, idx) => {
                const realIndex = idx + 1
                const isLastVisible = idx === 3 && galleryImages.length > 5
                return (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setLightboxIndex(realIndex)}
                    className={cn(
                      'group relative aspect-[4/3] md:aspect-auto md:min-h-[152px] rounded-lg overflow-hidden bg-surface-tint border border-outline-subtle cursor-pointer',
                      galleryImages.length === 3 && 'col-span-2',
                    )}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                    />
                    {isLastVisible && (
                      <div className="absolute inset-0 bg-ink/55 flex items-center justify-center">
                        <span className="font-label text-label-lg text-white">
                          +{galleryImages.length - 4} Foto
                        </span>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </FadeInView>
      </section>

      <section className="max-w-7xl mx-auto w-full px-6 py-8 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8 flex flex-col gap-10">
            <FadeInView duration={0.5}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="rounded-lg bg-surface-card border border-outline-subtle p-4 shadow-[var(--shadow-coastal)] flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-ink-muted">
                    <Clock className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    Durasi
                  </span>
                  <span className="font-title text-title-md text-ink">{trip.duration}</span>
                </div>

                <div className="rounded-lg bg-surface-card border border-outline-subtle p-4 shadow-[var(--shadow-coastal)] flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-ink-muted">
                    <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    Titik Kumpul
                  </span>
                  <span className="font-title text-title-md text-ink">{trip.meetingPoint}</span>
                </div>

                <div className="rounded-lg bg-surface-card border border-outline-subtle p-4 shadow-[var(--shadow-coastal)] flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-ink-muted">
                    <Users className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    Kuota Maks.
                  </span>
                  <span className="font-title text-title-md text-ink tabular-nums">
                    {trip.maxQuota} Peserta
                  </span>
                </div>

                <div className="rounded-lg bg-surface-card border border-outline-subtle p-4 shadow-[var(--shadow-coastal)] flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-ink-muted">
                    <Compass className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    Level Fisik
                  </span>
                  <span className="font-title text-title-md text-ink">{trip.physicalLevel}</span>
                </div>
              </div>
            </FadeInView>

            <FadeInView duration={0.55}>
              <article className="rounded-xl bg-surface-card border border-outline-subtle p-6 md:p-8 shadow-[var(--shadow-coastal)] flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                    Ringkasan Perjalanan
                  </span>
                  <h2 className="font-headline text-headline-lg text-ink">
                    Gambaran Pengalaman
                  </h2>
                </div>

                <p className="font-body text-body-lg text-on-surface-muted leading-relaxed">
                  {detail.longSummary}
                </p>

                <div className="pt-2 border-t border-outline-subtle flex flex-col gap-3">
                  <h3 className="font-title text-title-lg text-ink">Sorotan Utama Paket</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {detail.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 rounded-md bg-surface-tint/60 border border-outline-subtle/70 p-3.5 font-body text-body-md text-ink"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-primary shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {relatedDestination && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 rounded-md bg-soft-mist/45 border border-primary/15 px-4 py-3">
                    <span className="font-body text-body-md text-on-soft-mist">
                      Ingin tahu akses bandara, musim terbaik, dan etika lokal di{' '}
                      <strong className="font-semibold">{relatedDestination.shortName}</strong>?
                    </span>
                    <Link
                      to={`/destinasi/${relatedDestination.slug}`}
                      className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline shrink-0"
                    >
                      <span>Lihat Info Destinasi</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </article>
            </FadeInView>

            <FadeInView duration={0.55}>
              <section
                id="itinerary"
                className="rounded-xl bg-surface-card border border-outline-subtle p-6 md:p-8 shadow-[var(--shadow-coastal)] flex flex-col gap-6"
              >
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                      Rencana Perjalanan
                    </span>
                    <h2 className="font-headline text-headline-lg text-ink">
                      Itinerary Harian ({detail.itinerary.length} Hari)
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandAllDays((prev) => !prev)}
                    className="font-label text-label-lg text-primary hover:underline cursor-pointer"
                  >
                    {expandAllDays ? 'Tutup Semua Hari' : 'Buka Semua Hari'}
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  {detail.itinerary.map((dayItem) => {
                    const expanded = isDayOpen(dayItem.day)
                    return (
                      <div
                        key={dayItem.day}
                        className={cn(
                          'rounded-lg border transition-colors duration-150',
                          expanded
                            ? 'border-primary/40 bg-surface-tint/35'
                            : 'border-outline-subtle bg-surface',
                        )}
                      >
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => {
                            if (expandAllDays) {
                              setExpandAllDays(false)
                              setOpenDay(dayItem.day)
                              return
                            }
                            setOpenDay((prev) =>
                              prev === dayItem.day ? null : dayItem.day,
                            )
                          }}
                          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                            <span className="shrink-0 inline-flex items-center justify-center rounded-full bg-primary text-on-primary font-label text-label-md font-semibold px-3 py-1 tabular-nums">
                              Hari {dayItem.day}
                            </span>
                            <div className="min-w-0">
                              <h3 className="font-title text-title-md text-ink">
                                {dayItem.title}
                              </h3>
                              <p className="font-body text-body-md text-on-surface-muted mt-0.5">
                                {dayItem.summary}
                              </p>
                            </div>
                          </div>

                          <ChevronDown
                            className={cn(
                              'w-5 h-5 text-ink-muted shrink-0 transition-transform duration-200',
                              expanded && 'rotate-180 text-primary',
                            )}
                            aria-hidden="true"
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {expanded && (
                            <motion.div
                              key={`day-${dayItem.day}`}
                              initial={
                                shouldReduceMotion
                                  ? false
                                  : { opacity: 0, y: -6 }
                              }
                              animate={{ opacity: 1, y: 0 }}
                              exit={
                                shouldReduceMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, y: -4 }
                              }
                              transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                              className="px-5 pb-5 pt-1 border-t border-outline-subtle/70"
                            >
                              <ol className="flex flex-col gap-3 pt-3">
                                {dayItem.items.map((step) => (
                                  <li
                                    key={`${dayItem.day}-${step.time}`}
                                    className="flex items-start gap-3.5 font-body text-body-md"
                                  >
                                    <span className="w-14 shrink-0 font-label text-label-md font-semibold text-primary tabular-nums pt-0.5">
                                      {step.time}
                                    </span>
                                    <span className="w-2 h-2 rounded-full bg-sky-accent shrink-0 mt-2" />
                                    <span className="text-on-surface">{step.activity}</span>
                                  </li>
                                ))}
                              </ol>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>
              </section>
            </FadeInView>

            <FadeInView duration={0.55}>
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-success/10 text-success flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <h2 className="font-headline text-headline-md text-ink">
                      Sudah Termasuk
                    </h2>
                  </div>

                  <ul className="flex flex-col gap-2.5">
                    {detail.includes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 font-body text-body-md text-on-surface"
                      >
                        <Check
                          className="w-4 h-4 text-success shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-error/10 text-error flex items-center justify-center">
                      <XCircle className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <h2 className="font-headline text-headline-md text-ink">
                      Belum Termasuk
                    </h2>
                  </div>

                  <ul className="flex flex-col gap-2.5">
                    {detail.excludes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 font-body text-body-md text-on-surface-muted"
                      >
                        <XCircle
                          className="w-4 h-4 text-error/80 shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </FadeInView>

            <FadeInView duration={0.55}>
              <section className="rounded-xl bg-surface-card border border-outline-subtle p-6 md:p-8 shadow-[var(--shadow-coastal)] flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-soft-mist text-primary flex items-center justify-center shrink-0">
                    <Anchor className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                      Armada &amp; Akomodasi
                    </span>
                    <h2 className="font-headline text-headline-md text-ink">
                      {detail.transport.name}
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-md bg-surface p-4 border border-outline-subtle flex items-start gap-3">
                    <Users className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-label text-label-md text-ink-muted">Kapasitas Grup</p>
                      <p className="font-body text-body-md font-medium text-ink">
                        {detail.transport.capacity}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-md bg-surface p-4 border border-outline-subtle flex items-start gap-3">
                    <BedDouble
                      className="w-4 h-4 text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-label text-label-md text-ink-muted">Kabin / Penginapan</p>
                      <p className="font-body text-body-md font-medium text-ink">
                        {detail.transport.cabin}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-md bg-surface p-4 border border-outline-subtle flex items-start gap-3">
                    <Utensils className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-label text-label-md text-ink-muted">Fasilitas Ruang</p>
                      <p className="font-body text-body-md font-medium text-ink">
                        {detail.transport.deck}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-md bg-surface p-4 border border-outline-subtle flex items-start gap-3">
                    <ShieldCheck
                      className="w-4 h-4 text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-label text-label-md text-ink-muted">Keselamatan</p>
                      <p className="font-body text-body-md font-medium text-ink">
                        {detail.transport.safety}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </FadeInView>

            {tripSchedules.length > 0 && (
              <FadeInView duration={0.55}>
                <section
                  id="jadwal-keberangkatan"
                  className="rounded-xl bg-surface-card border border-outline-subtle p-6 md:p-8 shadow-[var(--shadow-coastal)] flex flex-col gap-5"
                >
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                      Kalender Terdekat
                    </span>
                    <h2 className="font-headline text-headline-md text-ink">
                      Jadwal Keberangkatan Tersedia
                    </h2>
                  </div>

                  <div className="flex flex-col gap-3">
                    {tripSchedules.map((sch) => {
                      const active = selectedSchedule?.id === sch.id
                      return (
                        <div
                          key={sch.id}
                          className={cn(
                            'rounded-lg border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-150',
                            active
                              ? 'border-primary bg-surface-tint/60'
                              : 'border-outline-subtle bg-surface',
                          )}
                        >
                          <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-title text-title-md text-ink tabular-nums">
                                {sch.dateLabel}
                              </span>
                              <Badge variant={getQuotaBadgeVariant(sch)}>
                                {sch.statusLabel}
                              </Badge>
                            </div>
                            <p className="font-body text-body-md text-on-surface-muted inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                              <span>{sch.meetingPoint}</span>
                            </p>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-4">
                            <span className="font-title text-title-md text-ink tabular-nums">
                              {formatRupiah(sch.price)}
                            </span>
                            <Button
                              variant={active ? 'default' : 'outline'}
                              size="sm"
                              disabled={sch.isFull}
                              onClick={() => {
                                setSelectedScheduleId(sch.id)
                                setParticipants((prev) =>
                                  Math.min(prev, Math.max(1, sch.remainingSeats)),
                                )
                              }}
                            >
                              {sch.isFull
                                ? 'Penuh'
                                : active
                                  ? 'Terpilih'
                                  : 'Pilih Tanggal'}
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </section>
              </FadeInView>
            )}

            <FadeInView duration={0.55}>
              <section className="rounded-xl bg-surface-tint/70 border border-outline-subtle p-6 md:p-7 flex flex-col gap-4">
                <div className="flex items-center gap-2.5">
                  <Backpack className="w-5 h-5 text-primary" aria-hidden="true" />
                  <h2 className="font-headline text-headline-md text-ink">
                    Perlengkapan yang Disarankan
                  </h2>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {detail.packingTips.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-2.5 font-body text-body-md text-ink"
                    >
                      <Check
                        className="w-4 h-4 text-primary shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </FadeInView>

            {detail.reviews.length > 0 && (
              <FadeInView duration={0.55}>
                <section
                  id="ulasan"
                  className="rounded-xl bg-surface-card border border-outline-subtle p-6 md:p-8 shadow-[var(--shadow-coastal)] flex flex-col gap-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                        Cerita Peserta
                      </span>
                      <h2 className="font-headline text-headline-md text-ink">
                        Ulasan Perjalanan
                      </h2>
                    </div>

                    <div className="flex items-center gap-3 rounded-lg bg-surface-tint border border-outline-subtle px-4 py-2.5">
                      <span className="font-headline text-headline-md text-ink tabular-nums">
                        {trip.rating.toFixed(1)}
                      </span>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <span className="font-label text-label-md text-on-surface-muted tabular-nums">
                          {trip.reviewCount} ulasan terverifikasi
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {detail.reviews.map((review) => (
                      <article
                        key={review.id}
                        className="rounded-lg bg-surface border border-outline-subtle p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: review.rating }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                            <span className="font-label text-label-md text-ink-muted">
                              {review.date}
                            </span>
                          </div>
                          <p className="font-body text-body-md text-on-surface leading-relaxed">
                            “{review.comment}”
                          </p>
                        </div>

                        <div className="pt-3 border-t border-outline-subtle">
                          <p className="font-title text-title-md text-ink">{review.name}</p>
                          <p className="font-label text-label-md text-ink-muted">
                            {review.role}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </FadeInView>
            )}
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-[92px] flex flex-col gap-4">
            <div className="rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-filter)] flex flex-col gap-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-outline-subtle">
                <div>
                  <p className="font-label text-label-md text-on-surface-muted">
                    Harga per peserta
                  </p>
                  <p className="font-headline text-headline-lg text-ink tabular-nums">
                    {formatRupiah(unitPrice)}
                    <span className="font-body text-body-md font-normal text-on-surface-muted">
                      {' '}
                      / pax
                    </span>
                  </p>
                </div>
                {trip.status && <Badge variant={statusVariant}>{trip.status}</Badge>}
              </div>

              {tripSchedules.length > 0 && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md font-semibold text-ink">
                    Pilih Jadwal Keberangkatan
                  </span>
                  <select
                    value={selectedScheduleId}
                    onChange={(event) => {
                      const nextId = event.target.value
                      setSelectedScheduleId(nextId)
                      const nextSchedule = tripSchedules.find((s) => s.id === nextId)
                      if (nextSchedule && !nextSchedule.isFull) {
                        setParticipants((prev) =>
                          Math.min(prev, Math.max(1, nextSchedule.remainingSeats)),
                        )
                      }
                    }}
                    className="w-full rounded-md border border-outline-subtle bg-surface px-3.5 py-2.5 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    {tripSchedules.map((sch) => (
                      <option key={sch.id} value={sch.id}>
                        {sch.dateLabel} — {sch.statusLabel}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-label text-label-md font-semibold text-ink">
                    Jumlah Peserta
                  </p>
                  <p className="font-label text-label-md text-on-surface-muted">
                    {isScheduleFull
                      ? 'Slot jadwal ini penuh'
                      : `Maks. ${maxSelectable} kursi tersisa`}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-outline-subtle bg-surface p-1">
                  <button
                    type="button"
                    aria-label="Kurangi peserta"
                    disabled={safeParticipants <= 1 || isScheduleFull}
                    onClick={() => setParticipants((prev) => Math.max(1, prev - 1))}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-ink hover:bg-surface-hover disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-6 text-center font-title text-title-md text-ink tabular-nums">
                    {safeParticipants}
                  </span>
                  <button
                    type="button"
                    aria-label="Tambah peserta"
                    disabled={safeParticipants >= maxSelectable || isScheduleFull}
                    onClick={() =>
                      setParticipants((prev) => Math.min(maxSelectable, prev + 1))
                    }
                    className="w-8 h-8 rounded-full flex items-center justify-center text-ink hover:bg-surface-hover disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md font-semibold text-ink">
                  Skema Pembayaran
                </span>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-surface border border-outline-subtle">
                  <button
                    type="button"
                    onClick={() => setPaymentScheme('dp')}
                    className={cn(
                      'rounded-full py-2 font-label text-label-md font-semibold transition-colors cursor-pointer',
                      paymentScheme === 'dp'
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-ink-muted hover:text-ink',
                    )}
                  >
                    DP 30%
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentScheme('full')}
                    className={cn(
                      'rounded-full py-2 font-label text-label-md font-semibold transition-colors cursor-pointer',
                      paymentScheme === 'full'
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-ink-muted hover:text-ink',
                    )}
                  >
                    Lunas 100%
                  </button>
                </div>
              </div>

              <div className="rounded-lg bg-surface-tint/60 border border-outline-subtle p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between font-body text-body-md text-on-surface-muted tabular-nums">
                  <span>
                    {formatRupiah(unitPrice)} × {safeParticipants} pax
                  </span>
                  <span className="text-ink font-medium">{formatRupiah(totalEstimate)}</span>
                </div>
                <div className="pt-2 border-t border-outline-subtle flex items-center justify-between">
                  <span className="font-label text-label-lg text-ink">
                    {paymentScheme === 'dp' ? 'Estimasi DP Sekarang' : 'Total Estimasi'}
                  </span>
                  <span className="font-title text-title-lg font-semibold text-primary tabular-nums">
                    {formatRupiah(payableNow)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                {isScheduleFull ? (
                  <Link to="/open-trip">
                    <Button variant="secondary" size="lg" className="w-full">
                      Lihat Jadwal Lainnya
                    </Button>
                  </Link>
                ) : (
                  <Link to={bookingUrl}>
                    <Button size="lg" className="w-full">
                      <span>Lanjut ke Booking</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleCopyTripInfo}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-outline-subtle bg-surface-card hover:border-primary hover:text-primary text-ink font-label text-label-lg h-11 px-5 transition-colors duration-150 cursor-pointer"
                >
                  {copiedNotice ? (
                    <>
                      <Check className="w-4 h-4 text-success" aria-hidden="true" />
                      <span className="text-success">Ringkasan Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Salin Info untuk WhatsApp</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(trip.id)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full text-ink-muted hover:text-primary hover:bg-surface-hover font-label text-label-md h-10 px-4 transition-colors duration-150 cursor-pointer"
                >
                  <Heart
                    className={cn('w-4 h-4', wishlisted && 'fill-primary text-primary')}
                    aria-hidden="true"
                  />
                  <span>
                    {wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist Saya'}
                  </span>
                </button>
              </div>

              <div className="pt-3 border-t border-outline-subtle flex flex-col gap-2 font-label text-label-md text-on-surface-muted">
                <p className="inline-flex items-center gap-2">
                  <CalendarCheck2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span>Reschedule gratis hingga H-14 keberangkatan</span>
                </p>
                <p className="inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span>Bisa daftar sendiri (solo traveler) maupun grup</span>
                </p>
                <p className="inline-flex items-center gap-2">
                  <Info className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span>Harga bersifat estimasi referensi per peserta</span>
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-surface-card border border-outline-subtle p-5 flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-title-md text-ink">Lihat Wishlist Kamu</p>
                <p className="font-label text-label-md text-on-surface-muted">
                  Bandingkan destinasi pilihan bersama teman
                </p>
              </div>
              <Link
                to="/wishlist"
                className="font-label text-label-lg text-primary hover:underline shrink-0"
              >
                Buka →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-outline-subtle bg-surface-tint/45 py-14">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md uppercase tracking-[0.08em] text-primary font-semibold">
                Eksplorasi Lainnya
              </span>
              <h2 className="font-headline text-headline-lg text-ink">
                Paket Open Trip Terkait
              </h2>
            </div>
            <Link
              to="/open-trip"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
            >
              <span>Lihat Semua Open Trip</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedTrips.map((item) => (
              <StaggerItem key={item.id}>
                <TripCard
                  trip={item}
                  wishlisted={isWishlisted(item.id)}
                  onToggleWishlist={toggleWishlist}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            key="trip-lightbox"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Galeri Foto Open Trip"
            className="fixed inset-0 z-[70] bg-ink/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              type="button"
              aria-label="Tutup galeri foto"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div
              className="relative max-w-5xl w-full flex flex-col items-center gap-4"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative w-full aspect-[16/10] max-h-[70vh] rounded-lg overflow-hidden bg-ink">
                <motion.img
                  key={galleryImages[lightboxIndex].src}
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                  src={galleryImages[lightboxIndex].src}
                  alt={galleryImages[lightboxIndex].alt}
                  className="w-full h-full object-contain"
                />

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Foto sebelumnya"
                      onClick={() =>
                        setLightboxIndex(
                          (prev) =>
                            (prev - 1 + galleryImages.length) % galleryImages.length,
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-ink/65 hover:bg-ink/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Foto berikutnya"
                      onClick={() =>
                        setLightboxIndex((prev) => (prev + 1) % galleryImages.length)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-ink/65 hover:bg-ink/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-white px-1">
                <p className="font-body text-body-md text-white/90">
                  {galleryImages[lightboxIndex].alt}
                </p>
                <span className="font-label text-label-md text-white/75 tabular-nums shrink-0">
                  {lightboxIndex + 1} / {galleryImages.length}
                </span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Tampilkan foto ${idx + 1}`}
                    className={cn(
                      'w-16 h-11 rounded-sm overflow-hidden border-2 shrink-0 transition-opacity cursor-pointer',
                      idx === lightboxIndex
                        ? 'border-white opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-90',
                    )}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
