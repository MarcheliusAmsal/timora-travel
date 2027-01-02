import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  Images,
  MapPin,
  Navigation,
  Plane,
  Share2,
  Sun,
  ThermometerSun,
  X,
} from 'lucide-react'
import { FadeInView, StaggerGrid, StaggerItem } from '@/components/motion'
import { DestinationCard } from '@/components/common/DestinationCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useWishlist } from '@/context/WishlistContext'
import { destinations } from '@/data/destinations'
import { trips } from '@/data/trips'
import { cn, formatRupiah } from '@/lib/utils'

const CINEMATIC_EASE = [0.22, 1, 0.36, 1]

const DAY_LABELS = [
  'HARI PERTAMA',
  'HARI KEDUA',
  'HARI KETIGA',
  'HARI KEEMPAT',
]

const REGION_DISPLAY_NAMES = {
  flores: 'Flores',
  adonara: 'Adonara',
  sumba: 'Sumba',
  alor: 'Alor',
  'kupang-rote': 'Kupang & Rote',
}

const DESTINATION_DETAILS = {
  'labuan-bajo-komodo': {
    editorialTitle: 'Berlayar di Antara Pulau Purba & Laut Toska Komodo',
    difficulty: 'Ringan – Sedang',
    meetingPoint: 'Pelabuhan Labuan Bajo',
    inclusions: 'Kabin phinisi, makan selama layar, alat snorkeling & ranger',
    paragraphs: [
      'Labuan Bajo menjadi gerbang utama menuju Taman Nasional Komodo di ujung barat Pulau Flores. Dari dermaga kota pesisir ini, kapal phinisi berangkat membelah selat tenang menuju gugusan pulau savana, pantai pasir merah muda, dan terumbu karang sehat yang membentang sejauh mata memandang.',
      'Dalam satu rangkaian perjalanan singkat, kamu bisa menyaksikan matahari terbit dari punggungan Pulau Padar, berjalan bersama ranger melihat komodo di habitat alaminya, hingga berenang santai di perairan jernih Manta Point bersama rombongan open trip.',
      'Dengan pilihan jadwal rutin setiap pekan serta fasilitas lengkap dari kapal phinisi hingga pemandu lokal, rute ini ramah untuk pelancong pemula maupun mahasiswa yang baru pertama kali menjelajahi Nusa Tenggara Timur.',
    ],
    gallery: [
      { src: '/images/dest_labuan_bajo.jpg', alt: 'Kapal phinisi berlayar di perairan Labuan Bajo' },
      { src: '/images/hero_padar_island.jpg', alt: 'Panorama sunrise puncak Pulau Padar' },
      { src: '/images/dest_pink_beach.jpg', alt: 'Pasir merah muda alami di Pink Beach' },
      { src: '/images/dest_pulau_komodo.jpg', alt: 'Habitat asli komodo di Pulau Komodo' },
      { src: '/images/dest_manta_point.jpg', alt: 'Perairan jernih untuk snorkeling di Manta Point' },
    ],
    itinerary: [
      {
        title: 'Pelayaran Pulau Kelor & Kalong',
        description:
          'Check-in kapal phinisi di pelabuhan, trekking singkat Pulau Kelor, snorkeling di Manjarite, lalu menutup senja di Pulau Kalong.',
      },
      {
        title: 'Padar, Pink Beach & Pulau Komodo',
        description:
          'Mengejar sunrise di puncak Pulau Padar, berenang di pasir merah muda, melihat komodo ditemani ranger, dan singgah di Manta Point.',
      },
      {
        title: 'Taka Makassar & Kembali ke Bajo',
        description:
          'Menikmati pulau pasir putih mungil Taka Makassar, snorkeling santai di Pulau Kanawa, lalu bersandar kembali di Labuan Bajo.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara LBJ',
        note: 'Terbang ke Labuan Bajo, lanjut 10–15 menit menuju dermaga pelabuhan.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Apr – Okt',
        note: 'Laut cenderung tenang dengan jarak pandang bawah air yang cerah.',
      },
      {
        category: 'Tips & Cuaca',
        value: 'Reef-Safe SPF',
        note: 'Bawa dry bag untuk elektronik dan patuhi jarak aman bersama ranger.',
      },
    ],
  },
  'pulau-padar': {
    editorialTitle: 'Tiga Teluk Ikonik dari Punggungan Bukit Pulau Padar',
    difficulty: 'Sedang',
    meetingPoint: 'Pelabuhan Labuan Bajo',
    inclusions: 'Kapal wisata, sarapan dek, air minum & tiket masuk kawasan',
    paragraphs: [
      'Pulau Padar adalah pulau ketiga terbesar di kawasan Taman Nasional Komodo yang terkenal dengan panorama dramatis tiga teluk melengkung dari satu titik pandang. Setiap teluk memiliki rona pasir berbeda—putih lembut, hitam vulkanik, dan sentuhan merah muda alami.',
      'Pendakian menuju puncak dilakukan melalui tangga kayu dan batu sekitar 30–45 menit. Saat musim peralihan bukit tampak hijau segar seperti permadani, lalu perlahan berubah keemasan ketika puncak kemarau tiba.',
      'Berkunjung sejak dini hari sebelum terik matahari memberikan pencahayaan sunrise yang lembut sekaligus suasana trekking yang jauh lebih sejuk dan nyaman.',
    ],
    gallery: [
      { src: '/images/dest_pulau_padar.jpg', alt: 'Punggungan bukit trekking Pulau Padar' },
      { src: '/images/hero_padar_island.jpg', alt: 'Matahari terbit di atas gugusan teluk Pulau Padar' },
      { src: '/images/dest_labuan_bajo.jpg', alt: 'Akses pelayaran phinisi dari Labuan Bajo' },
      { src: '/images/dest_pink_beach.jpg', alt: 'Pantai pasir merah muda di dekat rute Pulau Padar' },
    ],
    itinerary: [
      {
        title: 'Keberangkatan & Menuju Perairan Padar',
        description:
          'Berlayar dari Labuan Bajo menuju perairan Taman Nasional Komodo dan bermalam di teluk tenang agar siap mendaki saat subuh.',
      },
      {
        title: 'Sunrise Summit & Pantai Sekitar',
        description:
          'Trekking pukul 05.00 WITA ke puncak Padar, sarapan di atas dek, lalu lanjut berenang di Pink Beach dan sekitar Pulau Komodo.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara LBJ',
        note: 'Lanjut kapal phinisi 2,5–3 jam atau speed boat sekitar 1 jam dari Bajo.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Apr – Okt',
        note: 'Hijau segar di Apr–Jun, savana keemasan bebas kabut di Jul–Okt.',
      },
      {
        category: 'Tips & Cuaca',
        value: 'Sepatu Trekking',
        note: 'Bawa minimal 600 ml air minum karena jalur bukit terbuka dan tanpa warung.',
      },
    ],
  },
  'danau-kelimutu': {
    editorialTitle: 'Danau Kelimutu Tiga Warna di Atas Awan',
    difficulty: 'Ringan',
    meetingPoint: 'Bandara Ende (ENE)',
    inclusions: 'Penginapan Desa Moni, transportasi lokal, sarapan & tiket TNK',
    paragraphs: [
      'Tersembunyi di jantung Kabupaten Ende, Flores Tengah, Danau Kelimutu menyajikan fenomena geologi langka berupa tiga kawah vulkanik—Tiwu Ata Mbupu, Tiwu Nuwa Muri Koo Fai, dan Tiwu Ata Polo—yang warnanya dapat berubah dari biru toska, hijau zamrud, hingga cokelat pekat.',
      'Bagi masyarakat Lio setempat, ketiga danau ini bukan sekadar lanskap alam melainkan ruang sakral yang dijaga turun-temurun. Suasana sunyi berbalut kabut tipis menjelang matahari terbit menciptakan pengalaman hening yang sulit dilupakan.',
      'Berbasis di Desa Moni yang sejuk dan asri, perjalanan menuju Kelimutu mudah dipadukan dengan wisata air terjun Murundao, kebun kopi Flores, serta kunjungan kampung adat tradisional di lereng pegunungan Ende.',
    ],
    gallery: [
      { src: '/images/dest_danau_kelimutu.jpg', alt: 'Tiga kawah warna-warni Danau Kelimutu saat pagi hari' },
      { src: '/images/dest_wae_rebo.jpg', alt: 'Nuansa pegunungan dan tradisi rumah adat Flores' },
      { src: '/images/dest_labuan_bajo.jpg', alt: 'Rute perjalanan lintas Flores dari pesisir barat ke tengah' },
      { src: '/images/dest_bukit_warinding.jpg', alt: 'Lanskap sabana pegunungan khas Nusa Tenggara Timur' },
    ],
    itinerary: [
      {
        title: 'Tiba di Ende & Menginap di Moni',
        description:
          'Penjemputan di Bandara Ende, mampir ke pantai batu biru atau situs sejarah kota, lalu naik 1,5 jam ke Desa Moni untuk istirahat.',
      },
      {
        title: 'Sunrise Kelimutu & Budaya Lokal',
        description:
          'Berangkat pukul 04.00 WITA ke puncak Kelimutu, berjalan 25 menit menuju pos pandang, lanjut sarapan hangat dan mampir kampung adat Lio.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara ENE',
        note: 'Berkendara 1,5 jam ke Desa Moni melalui jalur perbukitan beraspal.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Mei – Sep',
        note: 'Langit pagi cenderung cerah sehingga warna tiga kawah terlihat jelas.',
      },
      {
        category: 'Tips & Cuaca',
        value: '10–14°C Pagi',
        note: 'Siapkan jaket hangat, senter kecil, dan jaga ketenangan di area kawah.',
      },
    ],
  },
  'pink-beach': {
    editorialTitle: 'Pantai Pasir Merah Muda di Tepi Laut Biru Flores',
    difficulty: 'Ringan',
    meetingPoint: 'Pelabuhan Labuan Bajo',
    inclusions: 'Kapal sailing/speed boat, alat snorkeling & makan siang dek',
    paragraphs: [
      'Pink Beach atau Pantai Merah menawarkan perpaduan alami pasir putih halus dan serpihan koral merah yang menghasilkan rona merah muda lembut saat tersiram ombak jernih Taman Nasional Komodo.',
      'Kontur pantainya yang landai dengan arus relatif tenang menjadikan lokasi ini ramah bagi pemula yang ingin berenang santai maupun menikmati terumbu karang dangkal tepat beberapa meter dari bibir pantai.',
      'Melangkah singkat ke punggungan bukit kecil di sisi pantai akan memperlihatkan gradasi warna laut biru tua, toska jernih, dan garis pasir merah muda yang begitu kontras di pagi hari.',
    ],
    gallery: [
      { src: '/images/dest_pink_beach.jpg', alt: 'Garis pantai pasir merah muda dan laut biru Pink Beach' },
      { src: '/images/dest_manta_point.jpg', alt: 'Spot bawah laut dekat kawasan Taman Nasional Komodo' },
      { src: '/images/dest_pulau_padar.jpg', alt: 'Gugusan bukit sekitar rute pelayaran Komodo' },
      { src: '/images/dest_labuan_bajo.jpg', alt: 'Kapal wisata bersandar di perairan Taman Nasional Komodo' },
    ],
    itinerary: [
      {
        title: 'Pelayaran Menuju Kawasan Komodo',
        description:
          'Berangkat dari Pelabuhan Labuan Bajo menuju rute barat pulau-pulau konservasi dengan pemberhentian pulau kecil berpasir jernih.',
      },
      {
        title: 'Snorkeling Dangkal & Bukit Foto',
        description:
          'Datang sebelum pukul 09.30 WITA saat pantai masih lengang untuk snorkeling, berenang santai, dan menaiki bukit pandang di tepi teluk.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara LBJ',
        note: 'Umumnya masuk dalam rute sailing 3H2N atau trip harian speed boat.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Apr – Okt',
        note: 'Kejernihan air optimal dan cahaya pagi menonjolkan rona merah muda.',
      },
      {
        category: 'Tips & Cuaca',
        value: 'Area Konservasi',
        note: 'Dilarang membawa pulang pasir dan gunakan sunscreen ramah koral.',
      },
    ],
  },
  'desa-adat-wae-rebo': {
    editorialTitle: 'Tujuh Rumah Kerucut Mbaru Niang di Pelukan Kabut',
    difficulty: 'Sedang',
    meetingPoint: 'Labuan Bajo',
    inclusions: 'Transportasi darat, menginap Mbaru Niang, makan malam & sarapan',
    paragraphs: [
      'Berada pada ketinggian sekitar 1.200 mdpl di pedalaman pegunungan Manggarai, Desa Adat Wae Rebo merawat tujuh rumah kerucut tradisional Mbaru Niang yang dikelilingi hutan lebat dan kabut pagi nan hening.',
      'Untuk mencapai desa ini, pengunjung menempuh trekking santai hingga menanjak menembus jalur hutan selama kurang lebih 2–3 jam dari Desa Denge. Setiap langkah terbayar lunas begitu atap ijuk tinggi muncul di balik lekukan bukit.',
      'Menginap satu malam bersama masyarakat setempat menghadirkan pengalaman budaya autentik—mulai dari upacara penyambutan Waelu’u, secangkir kopi Manggarai hangat di beranda, hingga percakapan santai di bawah langit penuh bintang.',
    ],
    gallery: [
      { src: '/images/dest_wae_rebo.jpg', alt: 'Tujuh rumah adat Mbaru Niang di Desa Adat Wae Rebo' },
      { src: '/images/dest_danau_kelimutu.jpg', alt: 'Panorama pegunungan hijau di Pulau Flores' },
      { src: '/images/dest_labuan_bajo.jpg', alt: 'Titik awal perjalanan darat menuju Wae Rebo' },
      { src: '/images/dest_bukit_warinding.jpg', alt: 'Perjalanan darat melintasi perbukitan hijau NTT' },
    ],
    itinerary: [
      {
        title: 'Labuan Bajo – Desa Denge & Trekking',
        description:
          'Perjalanan darat 4–5 jam menuju Desa Denge, lanjut naik ojek lokal ke Pos 1 dan trekking hutan sekitar 2,5 jam hingga upacara adat Waelu’u.',
      },
      {
        title: 'Kopi Pagi, Foto Desa & Sawah Cancar',
        description:
          'Menikmati kabut pagi di pelataran Mbaru Niang, sarapan bersama warga, turun kembali ke Denge, dan singgah di sawah jaring laba-laba Cancar.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara LBJ',
        note: 'Perjalanan darat 4–5 jam ke Denge lalu trekking kaki ±5 km.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Apr – Okt',
        note: 'Jalur hutan relatif kering dengan kabut pagi tipis yang memikat.',
      },
      {
        category: 'Tips & Cuaca',
        value: 'Daypack Ringan',
        note: 'Titipkan koper besar di hotel Bajo, bawa jaket hangat & powerbank.',
      },
    ],
  },
  'bukit-warinding': {
    editorialTitle: 'Hamparan Sabana Bergelombang di Jantung Sumba Timur',
    difficulty: 'Ringan',
    meetingPoint: 'Bandara Waingapu (WGP)',
    inclusions: 'Mobil AC overland, penginapan hotel, sarapan & pemandu lokal',
    paragraphs: [
      'Berjarak sekitar 30 menit berkendara dari Kota Waingapu, Bukit Warinding menawarkan bentang perbukitan sabana luas tanpa batas yang seolah mengalir mengikuti garis cakrawala Sumba Timur.',
      'Lanskap ini memiliki dua musim pesona berbeda: hijau segar seperti permadani beludru pada Januari hingga April, lalu berubah menjadi hamparan cokelat keemasan dramatis ketika puncak musim kemarau tiba.',
      'Waktu paling berkesan untuk berada di punggungan bukit adalah menjelang matahari terbenam, saat cahaya rendah membentuk bayangan berlapis di setiap lekukan lembah sabana.',
    ],
    gallery: [
      { src: '/images/dest_bukit_warinding.jpg', alt: 'Perbukitan sabana hijau bergelombang Bukit Warinding' },
      { src: '/images/dest_laguna_weekuri.jpg', alt: 'Destinasi ikonik lain di rute overland Pulau Sumba' },
      { src: '/images/dest_kupang_rote.jpg', alt: 'Nuansa pesisir hangat khas kepulauan selatan NTT' },
      { src: '/images/dest_pulau_padar.jpg', alt: 'Panorama punggungan bukit terbuka saat golden hour' },
    ],
    itinerary: [
      {
        title: 'Kedatangan Sumba Timur & Sunset Warinding',
        description:
          'Penjemputan di Bandara Waingapu, makan siang kuliner lokal, lalu menikmati golden hour di punggungan utama Bukit Warinding.',
      },
      {
        title: 'Air Terjun Tanggedu & Bukit Tanarara',
        description:
          'Menyusuri lanskap tebing kapur Tanggedu di pagi hari dan berhenti menikmati panorama sabana luas di jalur Bukit Tanarara.',
      },
      {
        title: 'Pantai Walakiri & Tenun Ikat',
        description:
          'Mengenal proses tenun ikat tradisional warga Sumba Timur dan menutup perjalanan dengan siluet mangrove menari di Pantai Walakiri.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara WGP',
        note: 'Terbang ke Waingapu lalu berkendara 30–45 menit ke lokasi bukit.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Mei – Okt',
        note: 'Sabana berubah keemasan dengan cuaca overland cerah dan kering.',
      },
      {
        category: 'Tips & Cuaca',
        value: 'Area Terbuka',
        note: 'Bawa topi, kacamata hitam, dan cukup air minum saat menyusuri bukit.',
      },
    ],
  },
  'laguna-weekuri': {
    editorialTitle: 'Laguna Air Asin Sejernih Kaca di Tepi Samudra Hindia',
    difficulty: 'Ringan',
    meetingPoint: 'Bandara Tambolaka (TMC)',
    inclusions: 'Transportasi overland, penginapan, makan sesuai rute & tiket',
    paragraphs: [
      'Laguna Weekuri di Sumba Barat Daya adalah kolam alami air asin berwarna hijau toska yang terbentuk dari rembesan ombak Samudra Hindia melalui celah karang besar. Permukaannya tenang terlindung tebing sehingga aman untuk berenang dan mengapung santai.',
      'Di sisi luar laguna, jembatan kayu sederhana mengantarkan pengunjung menyaksikan deburan ombak laut selatan yang menghantam karang—menciptakan kontras indah antara ketenangan laguna dan megahnya samudra.',
      'Lokasinya sangat mudah dirangkai dalam satu hari bersama Pantai Mandorak dan rumah beratap menara tinggi di Kampung Adat Ratenggaro.',
    ],
    gallery: [
      { src: '/images/dest_laguna_weekuri.jpg', alt: 'Laguna air asin jernih Weekuri dikelilingi tebing karang' },
      { src: '/images/dest_bukit_warinding.jpg', alt: 'Perbukitan sabana Sumba yang biasa dirangkai satu rute' },
      { src: '/images/dest_pink_beach.jpg', alt: 'Perairan dangkal biru toska yang ramah berenang' },
      { src: '/images/dest_kupang_rote.jpg', alt: 'Pesisir selatan yang tenang dan alami di NTT' },
    ],
    itinerary: [
      {
        title: 'Tambolaka – Kampung Ratenggaro',
        description:
          'Penjemputan di Bandara Tambolaka, makan siang lokal, dan kunjungan budaya ke deretan rumah adat atap tinggi Ratenggaro di tepi pantai.',
      },
      {
        title: 'Laguna Weekuri & Pantai Mandorak',
        description:
          'Berenang di kejernihan air asin Laguna Weekuri saat cahaya siang tinggi, lalu singgah berfoto di tebing karang Pantai Mandorak.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara TMC',
        note: 'Berkendara sekitar 1,5 jam ke barat menuju kawasan Kodi Utara.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Mei – Okt',
        note: 'Sinar matahari pukul 10.00–14.00 WITA membuat warna toska maksimal.',
      },
      {
        category: 'Tips & Cuaca',
        value: 'Baju Ganti',
        note: 'Bawa handuk kering serta sandal nyaman untuk jalur batu karang.',
      },
    ],
  },
  'kepulauan-alor': {
    editorialTitle: 'Taman Laut Selat Pantar & Desa Adat di Ujung Timur',
    difficulty: 'Sedang',
    meetingPoint: 'Kalabahi, Alor',
    inclusions: 'Perahu island hopping, alat snorkeling, homestay & makan lokal',
    paragraphs: [
      'Kepulauan Alor di ujung timur Nusa Tenggara Timur adalah surga tenang bagi pencinta bawah laut yang mencari suasana jauh dari keramaian. Taman Laut Selat Pantar menyimpan terumbu karang sehat dengan ratusan spesies ikan tropis di air sebening kristal.',
      'Di atas permukaan, perjalanan perahu kayu melewati pulau-pulau kecil seperti Kepa, Pura, dan Ternate terasa begitu damai dengan sambutan hangat masyarakat pesisir.',
      'Di daratan, kunjungan ke Desa Adat Takpala membuka jendela budaya tentang tradisi tenun ikat pewarna alami dan arsitektur rumah suku Abui yang masih lestari.',
    ],
    gallery: [
      { src: '/images/dest_kepulauan_alor.jpg', alt: 'Terumbu karang sehat di perairan biru Kepulauan Alor' },
      { src: '/images/dest_manta_point.jpg', alt: 'Aktivitas snorkeling di perairan jernih NTT' },
      { src: '/images/dest_wae_rebo.jpg', alt: 'Suasana kampung tradisional yang hangat di kawasan timur' },
      { src: '/images/dest_labuan_bajo.jpg', alt: 'Pengalaman island hopping menggunakan perahu kayu' },
    ],
    itinerary: [
      {
        title: 'Tiba di Kalabahi & Desa Takpala',
        description:
          'Check-in penginapan Kalabahi, dilanjutkan kunjungan sore ke Desa Adat Takpala untuk mengenal rumah tradisional dan tenun ikat warga.',
      },
      {
        title: 'Snorkeling Pulau Kepa & Selat Pantar',
        description:
          'Seharian menjelajah terumbu karang jernih di Pulau Kepa, Pulau Pura, dan spot tenang sekitar Taman Laut Selat Pantar.',
      },
      {
        title: 'Pantai Ling’al & Kuliner Pesisir',
        description:
          'Menikmati pasir putih tersembunyi di pesisir barat daya Alor sebelum kembali bersiap menuju penerbangan pulang esok hari.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara ARD',
        note: 'Transit via Kupang (KOE) ke Bandara Mali, lalu 25 menit ke Kalabahi.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Mar – Nov',
        note: 'Musim snorkeling terpanjang; laut paling tenang pada Apr–Jun.',
      },
      {
        category: 'Tips & Cuaca',
        value: 'Rash Guard',
        note: 'Siapkan baju renang lengan panjang dan uang tunai di pulau kecil.',
      },
    ],
  },
  'kupang-pulau-rote': {
    editorialTitle: 'Senja Tenang di Ujung Selatan Indonesia, Pulau Rote',
    difficulty: 'Ringan',
    meetingPoint: 'Pelabuhan Tenau, Kupang',
    inclusions: 'Tiket kapal cepat PP, penginapan Nembrala, transport & sarapan',
    paragraphs: [
      'Menyeberang singkat dari Pelabuhan Tenau Kupang mengantarkan kamu menuju Pulau Rote, titik paling selatan Nusantara yang tenang dan penuh pesona pesisir alami.',
      'Garis pantai pasir putih panjang di Nembrala, air sejernih kaca di Telaga Nirwana, hingga hamparan tebing hijau Bukit Mando’o membuat liburan akhir pekan terasa begitu menyegarkan.',
      'Sepulangnya ke Kota Kupang, perjalanan belum lengkap tanpa mencicipi kuliner lokal se’i serta berjalan santai di pesisir Pantai Lasiana saat matahari mulai turun.',
    ],
    gallery: [
      { src: '/images/dest_kupang_rote.jpg', alt: 'Pantai pasir putih Nembrala di Pulau Rote, NTT' },
      { src: '/images/dest_pink_beach.jpg', alt: 'Laut jernih dan garis pantai tenang khas timur Indonesia' },
      { src: '/images/dest_laguna_weekuri.jpg', alt: 'Suasana laguna dan pantai alami selatan NTT' },
      { src: '/images/dest_bukit_warinding.jpg', alt: 'Lanskap kering terbuka pesisir selatan Nusa Tenggara Timur' },
    ],
    itinerary: [
      {
        title: 'Kapal Cepat Kupang – Rote & Nembrala',
        description:
          'Penyeberangan Express Bahari 1,5–2 jam ke Pelabuhan Ba’a, lanjut menuju pesisir selatan untuk menikmati sunset Pantai Nembrala.',
      },
      {
        title: 'Telaga Nirwana, Bukit Mando’o & Se’i',
        description:
          'Pagi hari berenang di perairan jernih Telaga Nirwana, naik Bukit Mando’o, lalu kembali ke Kupang dan mencicipi kuliner se’i khas.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara KOE',
        note: 'Lanjut kapal cepat dari Pelabuhan Tenau selama 1,5–2 jam ke Ba’a.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Apr – Okt',
        note: 'Langit biru bersih dan jadwal penyeberangan laut lebih stabil.',
      },
      {
        category: 'Tips & Cuaca',
        value: 'Siapkan Tunai',
        note: 'ATM terbatas di Nembrala dan bawa obat anti mabuk laut bila perlu.',
      },
    ],
  },
  'pasir-timbul-meko': {
    editorialTitle: 'Pasir Timbul Meko, Gosong Pasir di Tengah Laut Adonara',
    difficulty: 'Mudah',
    meetingPoint: 'Bandara Gewayantana Larantuka / Pelabuhan Tobilota',
    inclusions: 'Kapal Penyeberangan, Perahu Nelayan Meko, Homestay Waiwerang & Makan',
    paragraphs: [
      'Terletak di Dusun Meko, Desa Pledo, Kecamatan Witihama, Pulau Adonara, Kabupaten Flores Timur, Pasir Timbul Meko adalah gundukan pasir putih bersemburat merah muda di tengah laut biru-toska yang hanya muncul ke permukaan saat air laut surut. Warna kemerahan lembut pada pasirnya berasal dari serpihan batu karang alami yang berpadu dengan perairan jernih berombak tenang.',
      'Perjalanan menuju gosong pasir ini ditempuh menggunakan perahu nelayan milik warga Suku Bajo di Dusun Meko. Pengunjung dapat berjalan santai di atas pasir timbul sebelum kembali tenggelam saat air pasang, sekaligus melengkapi perjalanan pesisir Adonara dengan kunjungan ke Pantai Watotena.',
    ],
    gallery: [
      {
        src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pasir_timbul_raja_ampat.jpg?width=1200',
        alt: 'Gosong pasir putih timbul di tengah laut biru-toska yang menggambarkan Pasir Timbul Meko',
      },
      {
        src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Senja_di_Larantuka.jpg?width=1200',
        alt: 'Pesisir senja Larantuka dan perairan Selat Adonara',
      },
      {
        src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pink_Beach%2C_Padar_Island%2C_Komodo_National_Park%2C_Indonesia%2C_20250822_1108_2683.jpg?width=1200',
        alt: 'Pasir karang bersemburat merah muda khas perairan Nusa Tenggara Timur',
      },
      {
        src: 'https://commons.wikimedia.org/wiki/Special:FilePath/South_coast_of_Flores_Island%2C_Indonesia%2C_20250824_1240_3138.jpg?width=1200',
        alt: 'Garis pantai alami kepulauan Flores Timur di sekitar Pulau Adonara',
      },
    ],
    itinerary: [
      {
        title: 'Penyeberangan Larantuka & Pantai Watotena',
        description:
          'Tiba di Bandara Gewayantana Larantuka, menyeberang kapal motor dari Pelabuhan Larantuka menuju Tobilota/Waiwerang di Pulau Adonara, lalu menikmati formasi batu vulkanik hitam di Pantai Watotena dan suasana sore pesisir.',
      },
      {
        title: 'Eksplorasi Pasir Timbul Meko',
        description:
          'Perjalanan darat pagi menuju Dusun Meko (Witihama), menyeberang perahu nelayan Suku Bajo saat air laut surut menuju Pasir Timbul Meko, bersantai dan menikmati kejernihan perairan sekitar, lalu kembali beristirahat di Waiwerang.',
      },
      {
        title: 'Kerajinan Tenun Lokal & Kembali',
        description:
          'Waktu santai pagi sambil melihat kerajinan kain tenun ikat Kewatek khas masyarakat Lamaholot Adonara, sebelum menyeberang kembali menuju Larantuka.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara Larantuka (LKA)',
        note: 'Seberang kapal motor 15 menit ke Tobilota atau 1 jam ke Waiwerang, lalu 1,5–2 jam darat ke Dusun Meko.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Apr – Okt (Air Surut)',
        note: 'Datang pagi atau sore sesuai jadwal surut air laut agar hamparan pasir timbul terlihat luas dan cuaca cerah.',
      },
      {
        category: 'Tips & Perlengkapan',
        value: 'Dry Bag & Air Minum',
        note: 'Tidak ada warung maupun toilet di atas gosong pasir timbul; bawa air minum, sunblock, topi, dan alas kaki.',
      },
    ],
  },
  'pantai-watotena': {
    editorialTitle: 'Pantai Watotena, Formasi Batu Vulkanik Pesisir Adonara',
    difficulty: 'Mudah',
    meetingPoint: 'Bandara Gewayantana Larantuka / Pelabuhan Tobilota',
    inclusions: 'Kapal Penyeberangan, Transport Lokal Adonara, Homestay & Makan',
    paragraphs: [
      'Terletak di Desa Nelerereng, Pulau Adonara, Kabupaten Flores Timur, Pantai Watotena dikenal dengan hamparan pasir putih yang berpadu dengan gugusan batuan vulkanik hitam besar menyerupai perahu di tepi pantai.',
      'Suasana pesisirnya tenang dengan perairan biru jernih dan sering dipadukan dalam satu rute perjalanan singkat menuju Pasir Timbul Meko.',
    ],
    gallery: [
      {
        src: 'https://commons.wikimedia.org/wiki/Special:FilePath/South_coast_of_Flores_Island%2C_Indonesia%2C_20250824_1240_3138.jpg?width=1200',
        alt: 'Garis pantai alami kepulauan Flores Timur di sekitar Pantai Watotena, Pulau Adonara',
      },
      {
        src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Senja_di_Larantuka.jpg?width=1200',
        alt: 'Panorama senja perairan Larantuka dan Selat Adonara',
      },
    ],
    itinerary: [
      {
        title: 'Penyeberangan & Pantai Watotena',
        description:
          'Tiba di Larantuka, menyeberang kapal motor menuju Pulau Adonara, lalu eksplorasi batu vulkanik dan pesisir Pantai Watotena hingga sore.',
      },
      {
        title: 'Pagi di Pesisir & Kembali ke Larantuka',
        description:
          'Menikmati suasana pagi santai di tepi pantai sebelum menyeberang kembali menuju Pelabuhan/Bandara Larantuka.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara Larantuka (LKA)',
        note: 'Seberang kapal motor menuju Tobilota/Waiwerang lalu lanjut perjalanan darat ke Desa Nelerereng.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Apr – Okt',
        note: 'Cuaca cerah dengan langit biru membuat kontras pasir putih dan batu vulkanik hitam tampak paling maksimal.',
      },
      {
        category: 'Tips & Perlengkapan',
        value: 'Alas Kaki Nyaman',
        note: 'Gunakan sandal gunung atau sepatu santai agar aman saat berjalan di sekitar bebatuan pantai.',
      },
    ],
  },
  'manta-point': {
    editorialTitle: 'Manta Point, Perairan Jernih Habitat Pari Manta Komodo',
    difficulty: 'Ringan – Sedang',
    meetingPoint: 'Pelabuhan Labuan Bajo',
    inclusions: 'Kapal phinisi / speed boat, alat snorkeling, pelampung & pemandu',
    paragraphs: [
      'Manta Point merupakan salah satu titik snorkeling paling ikonik di dalam kawasan Taman Nasional Komodo. Perairan dangkal berarus tenang di sini menjadi jalur makan alami pari manta (Mobula alfredi) yang sering melintas anggun di bawah permukaan air biru jernih.',
      'Kunjungan ke Manta Point biasanya dirangkai dalam perjalanan sailing 3H2N maupun one day trip speed boat dari Labuan Bajo bersama Taka Makassar, Pink Beach, dan Pulau Padar.',
    ],
    gallery: [
      { src: '/images/dest_manta_point.jpg', alt: 'Perairan biru jernih untuk snorkeling di Manta Point, TN Komodo' },
      { src: '/images/dest_pink_beach.jpg', alt: 'Pantai pasir merah muda Pink Beach di rute sailing Komodo' },
      { src: '/images/dest_pulau_padar.jpg', alt: 'Gugusan bukit sabana Pulau Padar di sekitar Manta Point' },
      { src: '/images/dest_labuan_bajo.jpg', alt: 'Kapal phinisi menuju titik snorkeling Taman Nasional Komodo' },
    ],
    itinerary: [
      {
        title: 'Pelayaran dari Labuan Bajo & Briefing',
        description:
          'Berangkat dari Pelabuhan Labuan Bajo menggunakan kapal phinisi atau speed boat, dilanjutkan pengarahan etika berenang di dekat satwa laut.',
      },
      {
        title: 'Snorkeling Manta Point & Taka Makassar',
        description:
          'Turun ke air dengan pelampung dan masker untuk mengamati pari manta dari jarak aman, lalu bersantai di pulau pasir timbul Taka Makassar.',
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: 'Bandara LBJ',
        note: 'Termasuk dalam rute sailing 3H2N atau trip harian speed boat dari Labuan Bajo.',
      },
      {
        category: 'Waktu Terbaik',
        value: 'Apr – Okt',
        note: 'Jarak pandang bawah laut cenderung cerah dan arus permukaan lebih bersahabat.',
      },
      {
        category: 'Tips & Etika',
        value: 'Jaga Jarak Aman',
        note: 'Hindari menyentuh atau menghalangi jalur berenang pari manta dan gunakan reef-safe sunscreen.',
      },
    ],
  },
}

function getFallbackDestinationDetail(destination, primaryTrip) {
  return {
    editorialTitle: destination.name,
    difficulty: primaryTrip?.physicalLevel || 'Ringan – Sedang',
    meetingPoint: primaryTrip?.meetingPoint || destination.gateway,
    inclusions: 'Transportasi lokal, penginapan, sarapan & pemandu sesuai jadwal',
    paragraphs: [
      destination.summary,
      `Terletak di kawasan ${destination.regionLabel}, ${destination.shortName} menghadirkan perpaduan lanskap alam khas Nusa Tenggara Timur yang paling ideal dinikmati selama ${destination.duration}.`,
    ],
    gallery: [
      { src: destination.image, alt: destination.imageAlt || destination.name },
      { src: '/images/hero_padar_island.jpg', alt: 'Lanskap kepulauan Nusa Tenggara Timur' },
      { src: '/images/dest_bukit_warinding.jpg', alt: 'Hamparan sabana Nusa Tenggara Timur' },
      { src: '/images/dest_pink_beach.jpg', alt: 'Pantai jernih Nusa Tenggara Timur' },
    ],
    itinerary: [
      {
        title: `Kedatangan & Eksplorasi Awal ${destination.shortName}`,
        description: `Penjemputan melalui gerbang ${destination.gateway}, menuju area penginapan di ${destination.regionLabel}, lalu eksplorasi titik utama pertama.`,
      },
      {
        title: 'Sorotan Utama & Kepulangan',
        description: `Menikmati pagi terbaik di ${destination.highlights?.[0] || destination.shortName} sebelum perjalanan kembali menuju titik kumpul awal.`,
      },
    ],
    accessTips: [
      {
        category: 'Akses / Bandara',
        value: destination.gateway,
        note: `Lanjutkan perjalanan darat atau laut menuju kawasan ${destination.regionLabel}.`,
      },
      {
        category: 'Waktu Terbaik',
        value: destination.bestSeason,
        note: 'Cuaca cenderung cerah dan ideal untuk aktivitas luar ruang.',
      },
      {
        category: 'Tips & Cuaca',
        value: 'Perlengkapan Ringan',
        note: 'Bawa pakaian nyaman, tabir surya ramah lingkungan, dan uang tunai.',
      },
    ],
  }
}

export function DestinationDetail() {
  const { slug } = useParams()
  const destination = useMemo(
    () => destinations.find((item) => item.slug === slug),
    [slug],
  )

  if (!destination) {
    return (
      <div className="bg-surface overflow-x-clip py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col gap-14">
          <FadeInView className="rounded-3xl bg-white border border-outline-subtle p-8 md:p-12 shadow-[var(--shadow-coastal)] text-center max-w-2xl mx-auto flex flex-col items-center gap-4">
            <Badge variant="soft" className="px-3.5 py-1.5">
              <Compass className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              Destinasi Tidak Ditemukan
            </Badge>
            <h1 className="font-headline text-headline-lg text-ink">
              Halaman destinasi tidak tersedia
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted">
              Maaf, destinasi{' '}
              <code className="text-ink font-semibold">{slug}</code> belum terdaftar di
              katalog saat ini. Silakan jelajahi pilihan destinasi NTT lainnya di bawah
              ini.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/destinasi">
                <Button>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Kembali ke Katalog Destinasi</span>
                </Button>
              </Link>
              <Link to="/open-trip">
                <Button variant="secondary">Lihat Jadwal Open Trip</Button>
              </Link>
            </div>
          </FadeInView>

          <section className="flex flex-col gap-6">
            <h2 className="font-headline text-headline-md text-ink">
              Destinasi Populer NTT
            </h2>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.slice(0, 3).map((item) => (
                <StaggerItem key={item.id}>
                  <DestinationCard destination={item} className="h-full" />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        </div>
      </div>
    )
  }

  return <DestinationDetailContent key={destination.slug} destination={destination} />
}

function DestinationDetailContent({ destination }) {
  const shouldReduceMotion = useReducedMotion()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(max-width: 767px)').matches
  })

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (event) => setIsMobile(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const relatedTrips = useMemo(() => {
    const exact = trips.filter((trip) => trip.destinationId === destination.id)
    if (exact.length > 0) return exact
    const regionKey = destination.filterRegion.toLowerCase()
    const byRegion = trips.filter((trip) =>
      trip.region.toLowerCase().includes(regionKey),
    )
    if (byRegion.length > 0) return byRegion
    if (regionKey === 'flores') {
      return trips.filter((trip) =>
        ['labuan bajo', 'kelimutu', 'flores'].some((kw) =>
          trip.region.toLowerCase().includes(kw),
        ),
      )
    }
    return []
  }, [destination])

  const primaryTrip = relatedTrips[0] || null

  const detail = useMemo(
    () =>
      DESTINATION_DETAILS[destination.slug] ||
      getFallbackDestinationDetail(destination, primaryTrip),
    [destination, primaryTrip],
  )

  const regionDisplayName =
    REGION_DISPLAY_NAMES[destination.filterRegion] || destination.regionLabel

  const relatedDestinations = useMemo(() => {
    const sameRegion = destinations.filter(
      (item) =>
        item.slug !== destination.slug &&
        item.filterRegion === destination.filterRegion,
    )
    const otherRegions = destinations.filter(
      (item) =>
        item.slug !== destination.slug &&
        item.filterRegion !== destination.filterRegion,
    )
    return [...sameRegion, ...otherRegions].slice(0, 3)
  }, [destination.slug, destination.filterRegion])

  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const toastTimerRef = useRef(null)

  const heroParallaxRef = useRef(null)
  const mistyBandRef = useRef(null)

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroParallaxRef,
    offset: ['start end', 'end start'],
  })
  const { scrollYProgress: mistyProgress } = useScroll({
    target: mistyBandRef,
    offset: ['start end', 'end start'],
  })

  const disableParallax = shouldReduceMotion || isMobile
  const heroParallaxY = useTransform(
    heroProgress,
    [0, 1],
    disableParallax ? [0, 0] : [-24, 24],
  )
  const mistyParallaxY = useTransform(
    mistyProgress,
    [0, 1],
    disableParallax ? [0, 0] : [-38, 38],
  )

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (lightboxIndex === null) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null)
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % detail.gallery.length,
        )
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + detail.gallery.length) % detail.gallery.length,
        )
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [lightboxIndex, detail.gallery.length])

  const showToast = (message) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('')
      toastTimerRef.current = null
    }, 2600)
  }

  const handleShare = async () => {
    const shareUrl = window.location.href
    const sharePayload = {
      title: `${destination.name} — Timora`,
      text: `Lihat informasi lengkap dan estimasi open trip ${destination.name} di Timora.`,
      url: shareUrl,
    }

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(sharePayload)
        return
      } catch (err) {
        if (err && err.name === 'AbortError') return
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl)
      showToast('Tautan disalin')
    } catch {
      showToast('Salin tautan dari bilah alamat browser')
    }
  }

  const activePhoto = detail.gallery[activeGalleryIndex] || detail.gallery[0]
  const thumbItems = useMemo(() => {
    const list = detail.gallery.slice(1, 4).map((item, idx) => ({
      ...item,
      realIndex: idx + 1,
    }))
    if (list.length < 3 && detail.gallery.length > 0) {
      return detail.gallery.slice(0, 3).map((item, idx) => ({
        ...item,
        realIndex: idx,
      }))
    }
    return list
  }, [detail.gallery])

  const wishlisted = isWishlisted(destination.id)
  const displayPrice = primaryTrip?.price
    ? formatRupiah(primaryTrip.price)
    : destination.priceLabel
  const priceLabelHeading = primaryTrip?.price ? 'HARGA MULAI' : 'ESTIMASI BIAYA'
  const showPerPerson = Boolean(primaryTrip?.price) || /rp/i.test(displayPrice)
  const openTripLink = primaryTrip
    ? `/open-trip?wilayah=${encodeURIComponent(primaryTrip.region)}`
    : `/open-trip?q=${encodeURIComponent(destination.shortName)}`

  const tipIcons = [Plane, Sun, ThermometerSun]

  return (
    <div className="bg-surface overflow-x-clip flex flex-col">
      {/* 1. Compact Breadcrumb */}
      <div className="max-w-[1200px] mx-auto w-full px-4 sm:px-6 pt-5 pb-3.5 md:pt-7 md:pb-4">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-label text-[13px] text-ink-muted"
        >
          <Link to="/" className="hover:text-primary transition-colors">
            Beranda
          </Link>
          <span aria-hidden="true" className="text-outline">
            /
          </span>
          <Link to="/destinasi" className="hover:text-primary transition-colors">
            Destinasi
          </Link>
          <span aria-hidden="true" className="text-outline">
            /
          </span>
          <span className="text-ink font-semibold truncate max-w-[240px] sm:max-w-none">
            {destination.shortName || destination.name}
          </span>
        </nav>
      </div>

      {/* 2. Gallery Hero Grid (1 Main Panorama + 3 Thumbnails) */}
      <section className="max-w-[1200px] mx-auto w-full px-4 sm:px-6">
        <div
          ref={heroParallaxRef}
          className="group relative w-full aspect-[4/3] sm:aspect-[16/9] md:aspect-[16/8] rounded-2xl md:rounded-3xl overflow-hidden bg-surface-tint shadow-[0_14px_38px_-14px_rgba(15,41,66,0.16)]"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(activeGalleryIndex)}
            aria-label={`Buka pratinjau foto ${activePhoto.alt}`}
            className="relative w-full h-full block cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activePhoto.src}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.32, ease: CINEMATIC_EASE }}
                className="absolute inset-0"
              >
                <motion.img
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  style={{
                    y: heroParallaxY,
                    scale: disableParallax ? 1 : 1.09,
                  }}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] will-change-transform"
                />
              </motion.div>
            </AnimatePresence>

            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/40 via-ink/10 to-transparent"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => setLightboxIndex(activeGalleryIndex)}
            className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 rounded-full bg-white/85 hover:bg-white backdrop-blur-md border border-white/90 text-ink px-4 py-2 font-label text-[13px] font-semibold shadow-sm transition-colors duration-150 cursor-pointer"
          >
            <Images className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Lihat Galeri ({detail.gallery.length})</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 mt-3 sm:mt-4 mb-1.5">
          <span className="font-label text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
            Sorotan Rute &amp; Sekitarnya
          </span>
        </div>

        <div
          className={cn(
            'grid gap-2.5 sm:gap-4',
            thumbItems.length === 2 ? 'grid-cols-2' : 'grid-cols-3',
          )}
        >
          {thumbItems.map((img, idx) => {
            const isActive = activeGalleryIndex === img.realIndex
            const hasMoreOverlay = idx === 2 && detail.gallery.length > 4
            return (
              <button
                key={`${img.src}-${idx}`}
                type="button"
                onClick={() =>
                  hasMoreOverlay
                    ? setLightboxIndex(img.realIndex)
                    : setActiveGalleryIndex(img.realIndex)
                }
                aria-label={`Tampilkan foto: ${img.alt}`}
                aria-pressed={isActive}
                className={cn(
                  'group relative aspect-[16/10] rounded-xl md:rounded-2xl overflow-hidden bg-surface-tint cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  isActive
                    ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface shadow-md'
                    : 'border border-outline-subtle/70 opacity-90 hover:opacity-100',
                )}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                />
                {hasMoreOverlay && (
                  <span className="absolute inset-0 bg-ink/45 backdrop-blur-[2px] flex items-center justify-center text-white font-label text-[13px] sm:text-[14px] font-semibold">
                    +{detail.gallery.length - 3} Foto
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. Editorial Zone + Atmospheric Misty Backdrop + Glassmorphism */}
      <section
        ref={mistyBandRef}
        className="relative w-full mt-8 md:mt-10 pt-2 pb-14 md:pb-20"
      >
        {/* Atmospheric Misty Backdrop (strictly isolated overflow-hidden media layer) */}
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <motion.img
            src={destination.image}
            alt=""
            style={{
              y: mistyParallaxY,
              scale: disableParallax ? 1.04 : 1.12,
            }}
            className="w-full h-full object-cover object-center opacity-[0.26] md:opacity-[0.34] saturate-[0.82] will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-surface via-white/30 to-surface" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-surface via-surface/75 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-surface via-surface/85 to-transparent" />
        </div>

        {/* Asymmetric 2-column grid (mobile: Title -> Glass Card -> About/Itinerary/Tips; desktop: Title + Content on left, Sticky Card spanning both rows on right) */}
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Block A: Solid White Title Card (strictly top of left column) */}
          <div className="order-1 lg:col-span-8 lg:col-start-1 lg:row-start-1">
            <FadeInView duration={0.55}>
              <div className="rounded-2xl md:rounded-3xl bg-white border border-slate-200/60 shadow-[0_12px_32px_rgba(15,40,75,0.07)] p-6 sm:p-8 md:p-9 flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-tint text-primary border border-primary/15 px-3 py-1 font-label text-[12px] font-semibold">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {destination.regionLabel}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-surface text-ink-muted border border-outline-subtle px-3 py-1 font-label text-[12px] font-medium">
                    {destination.category}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-surface text-ink-muted border border-outline-subtle px-3 py-1 font-label text-[12px] font-medium">
                    Tingkat {detail.difficulty}
                  </span>
                </div>

                <h1 className="font-display text-[30px] leading-[1.18] sm:text-[38px] md:text-[42px] font-bold text-ink tracking-[-0.02em] text-balance">
                  {detail.editorialTitle}
                </h1>
              </div>
            </FadeInView>
          </div>

          {/* Block B: Floating Sticky Glassmorphism Pricing & Action Card */}
          <aside className="order-2 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 self-start w-full">
            <div className="rounded-3xl bg-white/70 backdrop-blur-xl border border-slate-200/70 shadow-[0_12px_40px_rgba(15,40,75,0.08)] p-5 md:p-6 flex flex-col gap-5">
              <div className="flex flex-col gap-1 px-1">
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {priceLabelHeading}
                </span>
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="font-headline text-[28px] sm:text-[32px] font-bold text-primary leading-tight tabular-nums">
                    {displayPrice}
                  </span>
                  {showPerPerson && (
                    <span className="font-body text-[14px] text-ink-muted">/ orang</span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-white/90 divide-y divide-slate-200/70 overflow-hidden">
                <div className="grid grid-cols-2 divide-x divide-slate-200/70">
                  <div className="p-3.5 sm:p-4 flex flex-col gap-1">
                    <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                      <Clock className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      Durasi
                    </span>
                    <span className="font-title text-[14px] sm:text-[15px] font-semibold text-ink">
                      {destination.duration}
                    </span>
                  </div>

                  <div className="p-3.5 sm:p-4 flex flex-col gap-1">
                    <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      Lokasi
                    </span>
                    <span className="font-title text-[14px] sm:text-[15px] font-semibold text-ink leading-snug">
                      {destination.regionLabel}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 sm:p-4 flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                    <Navigation className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                    Titik Kumpul
                  </span>
                  <span className="font-title text-[14px] sm:text-[15px] font-semibold text-ink">
                    {detail.meetingPoint}
                  </span>
                </div>

                <div className="p-3.5 sm:p-4 flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                    <Briefcase className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                    Termasuk
                  </span>
                  <span className="font-body text-[13.5px] leading-relaxed text-ink/90">
                    {detail.inclusions}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <motion.button
                  type="button"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                  onClick={() => toggleWishlist(destination.id)}
                  aria-pressed={wishlisted}
                  className={cn(
                    'w-full inline-flex items-center justify-center gap-2 rounded-full h-12 px-5 font-label text-[14.5px] font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                    wishlisted
                      ? 'bg-primary-hover text-white shadow-[0_8px_22px_-6px_rgba(31,90,150,0.5)]'
                      : 'bg-primary hover:bg-primary-hover text-white shadow-[0_8px_22px_-6px_rgba(40,108,176,0.45)] hover:-translate-y-0.5',
                  )}
                >
                  <motion.span
                    key={wishlisted ? 'saved' : 'unsaved'}
                    initial={shouldReduceMotion ? false : { scale: 0.72 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 18 }}
                    className="inline-flex"
                  >
                    <Heart
                      className={cn('w-4 h-4', wishlisted && 'fill-white')}
                      aria-hidden="true"
                    />
                  </motion.span>
                  <span>
                    {wishlisted ? 'Tersimpan di Wishlist' : 'Simpan ke Wishlist'}
                  </span>
                </motion.button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full h-12 px-5 bg-white/70 hover:bg-white/95 border border-primary/25 text-ink hover:text-primary font-label text-[14.5px] font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Share2 className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>Bagikan Info ke Teman</span>
                </button>
              </div>

              <Link
                to={openTripLink}
                className="inline-flex items-center justify-center gap-1.5 font-label text-[13px] font-semibold text-primary hover:underline pt-0.5"
              >
                <span>Lihat jadwal open trip terkait</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          {/* Block C: Tentang Destinasi + Itinerary Glass Cards + Akses & Tips Glass Cards */}
          <div className="order-3 lg:col-span-8 lg:col-start-1 lg:row-start-2 flex flex-col gap-8 md:gap-10">
            {/* Tentang Destinasi */}
            <FadeInView duration={0.55}>
              <article className="rounded-2xl bg-white/65 backdrop-blur-[2px] border border-white/80 shadow-[0_6px_24px_rgba(15,40,75,0.04)] p-5 md:p-6 flex flex-col gap-4">
                <h2 className="font-headline text-[26px] sm:text-[30px] leading-tight font-bold text-ink">
                  Tentang Destinasi
                </h2>
                <div className="flex flex-col gap-3.5 max-w-prose">
                  {detail.paragraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="font-body text-[15.5px] sm:text-[16px] leading-[1.75] text-ink/90"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            </FadeInView>

            {/* Ringkasan Itinerary Open Trip */}
            <section className="flex flex-col gap-5">
              <FadeInView duration={0.5}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-headline text-[26px] sm:text-[30px] leading-tight font-bold text-ink">
                    Ringkasan Itinerary Open Trip
                  </h2>
                  {destination.duration && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 backdrop-blur-md border border-white/85 px-3.5 py-1 font-label text-[12px] font-semibold text-primary shadow-sm">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {destination.duration}
                    </span>
                  )}
                </div>
              </FadeInView>

              <StaggerGrid
                staggerDelay={0.08}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
              >
                {detail.itinerary.map((step, idx) => (
                  <StaggerItem key={step.title} className="h-full">
                    <div className="h-full rounded-2xl bg-white/75 backdrop-blur-md border border-slate-200/70 shadow-[0_8px_24px_rgba(15,40,75,0.06)] p-5 flex flex-col gap-3 transition-transform duration-200 hover:-translate-y-0.5">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-xl bg-primary text-white font-title text-[15px] font-bold flex items-center justify-center shrink-0 shadow-sm tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="font-label text-[11px] font-semibold uppercase tracking-[0.1em] text-primary">
                          {DAY_LABELS[idx] || `HARI KE-${idx + 1}`}
                        </span>
                      </div>
                      <h3 className="font-title text-[17px] leading-snug font-semibold text-ink">
                        {step.title}
                      </h3>
                      <p className="font-body text-[14px] leading-relaxed text-on-surface-muted">
                        {step.description}
                      </p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </section>

            {/* Akses & Tips Perjalanan */}
            <section className="flex flex-col gap-5">
              <FadeInView duration={0.5}>
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-soft-mist/90 border border-white/80 text-primary flex items-center justify-center shrink-0 shadow-sm">
                    <Compass className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-headline text-[24px] sm:text-[28px] leading-tight font-bold text-ink">
                    Akses &amp; Tips Perjalanan
                  </h2>
                </div>
              </FadeInView>

              <StaggerGrid
                staggerDelay={0.07}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5"
              >
                {detail.accessTips.map((tip, idx) => {
                  const IconComponent = tipIcons[idx % tipIcons.length]
                  return (
                    <StaggerItem key={tip.category} className="h-full">
                      <div className="h-full rounded-2xl bg-white/75 backdrop-blur-md border border-slate-200/70 shadow-[0_8px_24px_rgba(15,40,75,0.06)] p-4 sm:p-5 flex flex-col gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-soft-mist/85 text-primary flex items-center justify-center shrink-0">
                          <IconComponent className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="font-label text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted mt-0.5">
                          {tip.category}
                        </span>
                        <p className="font-title text-[16px] font-bold text-ink leading-snug">
                          {tip.value}
                        </p>
                        <p className="font-body text-[13.5px] leading-relaxed text-on-surface-muted">
                          {tip.note}
                        </p>
                      </div>
                    </StaggerItem>
                  )
                })}
              </StaggerGrid>
            </section>
          </div>
        </div>
      </section>

      {/* 4. Destinasi Lain di {Region} */}
      <section className="bg-surface border-t border-outline-subtle/70 py-14 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col gap-8">
          <FadeInView duration={0.5}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-script text-xl md:text-2xl text-primary leading-snug pr-1">
                  Lanjutkan perjalananmu
                </span>
                <h2 className="font-headline text-[28px] sm:text-[32px] leading-tight font-bold text-ink">
                  Destinasi Lain di {regionDisplayName}
                </h2>
                <p className="font-body text-[15px] text-on-surface-muted">
                  Inspirasi spot sekitar yang mudah dirangkai dalam satu perjalanan NTT.
                </p>
              </div>
              <Link
                to="/destinasi"
                className="inline-flex items-center gap-1.5 font-label text-[14px] font-semibold text-primary hover:underline shrink-0"
              >
                <span>Lihat Semua Destinasi</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </FadeInView>

          <StaggerGrid
            staggerDelay={0.07}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {relatedDestinations.map((item) => (
              <StaggerItem key={item.id}>
                <DestinationCard destination={item} className="h-full rounded-2xl" />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="share-toast"
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[65] inline-flex items-center gap-2 rounded-full bg-ink text-white px-5 py-2.5 font-label text-[13.5px] font-medium shadow-lg"
          >
            <Check className="w-4 h-4 text-soft-mist" aria-hidden="true" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            key="destination-lightbox"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Galeri Foto Destinasi"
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
              <div className="relative w-full aspect-[16/10] max-h-[70vh] rounded-xl overflow-hidden bg-ink">
                <motion.img
                  key={detail.gallery[lightboxIndex].src}
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                  src={detail.gallery[lightboxIndex].src}
                  alt={detail.gallery[lightboxIndex].alt}
                  className="w-full h-full object-contain"
                />

                {detail.gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Foto sebelumnya"
                      onClick={() =>
                        setLightboxIndex(
                          (prev) =>
                            (prev - 1 + detail.gallery.length) % detail.gallery.length,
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
                        setLightboxIndex((prev) => (prev + 1) % detail.gallery.length)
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
                  {detail.gallery[lightboxIndex].alt}
                </p>
                <span className="font-label text-label-md text-white/75 tabular-nums shrink-0">
                  {lightboxIndex + 1} / {detail.gallery.length}
                </span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
                {detail.gallery.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Tampilkan foto ${idx + 1}`}
                    className={cn(
                      'w-16 h-11 rounded-md overflow-hidden border-2 shrink-0 transition-opacity cursor-pointer',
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
