export const DEFAULT_BANNERS = [
  {
    id: 'ban-1',
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=80',
    hasText: true,
    badge: 'PROMO WEEKEND SPESIAL',
    title: 'Liburan Nyaman Rasa Rumah Sendiri.',
    subtitle: 'Sewa villa private pool, glamping kebun teh, & homestay Tawangmangu - Jogja. Bisa tambah paket BBQ siap bakar & Jeep tour!',
    btnText: 'Cek Katalog Unit',
    btnLink: '#katalog'
  },
  {
    id: 'ban-2',
    imageUrl: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1400&q=80',
    hasText: true,
    badge: 'EXTRA BONUS BBQ',
    title: 'Paket Staycation & Tour Jeep Kemuning',
    subtitle: 'Pilihan villa estetik dingin pegunungan & suasana syahdu Jogja. Booking sekarang gratis peminjaman alat panggang BBQ portable.',
    btnText: 'Tanya Jadwal WA',
    btnLink: 'https://wa.me/6281381669735'
  }
];

// Master Daerah & Sub-Kategori Akomodasi
export const DEFAULT_REGIONS = [
  {
    id: 'tawangmangu',
    name: 'Tawangmangu & Kemuning',
    badge: 'Pegunungan Lawu',
    types: [
      { id: 'villa', name: 'Villa', icon: 'fa-house-chimney-window' },
      { id: 'glamping', name: 'Glamping', icon: 'fa-campground' }
    ]
  },
  {
    id: 'yogyakarta',
    name: 'Yogyakarta & Sleman',
    badge: 'Kota & Kaliurang',
    types: [
      { id: 'villa', name: 'Villa', icon: 'fa-house-chimney-window' },
      { id: 'glamping', name: 'Glamping', icon: 'fa-campground' }
    ]
  }
];

export const PROPERTY_TYPES = [
  { id: 'all', label: 'Semua Kategori', icon: 'fa-layer-group' },
  { id: 'villa', label: 'Villa', icon: 'fa-house-chimney-window' },
  { id: 'glamping', label: 'Glamping', icon: 'fa-campground' }
];

export const DEFAULT_VILLAS = [
  // 1. TAWANGMANGU - VILLA
  {
    id: 'sekala-tw-villa-1',
    catalogNumber: 1,
    name: 'Sekala Pine Resort Villa',
    propertyType: 'villa',
    category: 'Premium',
    location: 'Tawangmangu',
    capacity: 12,
    bedrooms: 4,
    price: 2500000,
    rating: 4.9,
    badge: 'Best Seller',
    image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80',
    ],
    features: ['Private Pool', 'View Gunung', 'Karaoke', 'Free Water Heater', 'Wifi 100Mbps', 'Garden BBQ Area', 'Dapur Ringkas', 'Parkir Luas'],
    desc: 'Villa eksklusif di kawasan Pancot Tawangmangu dengan view pegunungan Lawu yang memukau. Dilengkapi kolam renang privat, fasilitas karaoke lengkap, dan water heater untuk liburan keluarga besar.'
  },
  {
    id: 'sekala-tw-villa-2',
    catalogNumber: 2,
    name: 'Villa Nuansa Sekipan Tawangmangu',
    propertyType: 'villa',
    category: 'Standard',
    location: 'Tawangmangu',
    capacity: 10,
    bedrooms: 3,
    price: 1650000,
    rating: 4.8,
    badge: 'Private Pool',
    image: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Private Pool', 'View Gunung', 'Garden BBQ Area', 'Free Water Heater', 'Wifi 100Mbps', 'Karaoke', 'Dapur Ringkas', 'Parkir Luas'],
    desc: 'Villa sejuk di kawasan Sekipan Tawangmangu dengan private pool outdoor, balkon pemandangan bukit, dan area BBQ siap pakai.'
  },

  // 2. TAWANGMANGU - GLAMPING
  {
    id: 'sekala-tw-glamp-1',
    catalogNumber: 3,
    name: 'Sekala Cloud Glamping Kemuning',
    propertyType: 'glamping',
    category: 'Standard',
    location: 'Tawangmangu',
    capacity: 4,
    bedrooms: 1,
    price: 850000,
    rating: 4.9,
    badge: 'View Kebun Teh',
    image: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1499363536502-87642509e31b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1470246973918-29a93221c455?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['View Kebun Teh', 'View Gunung', 'Free Water Heater', 'Wifi 100Mbps', 'Garden BBQ Area', 'Api Unggun', 'Balkon Rooftop'],
    desc: 'Pengalaman menginap glamping mewah di tengah hamparan kebun teh Kemuning dengan pemandangan langsung Gunung Lawu. Kasur empuk, air hangat, dan api unggun.'
  },
  {
    id: 'sekala-tw-glamp-2',
    catalogNumber: 4,
    name: 'Sekala Lawu Dome Camp',
    propertyType: 'glamping',
    category: 'Budget',
    location: 'Tawangmangu',
    capacity: 4,
    bedrooms: 1,
    price: 650000,
    rating: 4.8,
    badge: 'Sensasi Dingin Lawu',
    image: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1506535772317-9fca71c959c6?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['View Gunung', 'Garden BBQ Area', 'Wifi 100Mbps', 'Free Water Heater', 'Api Unggun'],
    desc: 'Tenda dome estetik di kawasan Blumbang lereng Lawu beratap transparan untuk melihat bintang di malam hari. Lokasi sejuk dengan spot grill BBQ.'
  },

  // 3. TAWANGMANGU - HOMESTAY
  {
    id: 'sekala-tw-home-1',
    catalogNumber: 5,
    name: 'Sekala Lawu Lodge Homestay',
    propertyType: 'homestay',
    category: 'Standard',
    location: 'Tawangmangu',
    capacity: 15,
    bedrooms: 5,
    price: 1350000,
    rating: 4.8,
    badge: 'Kapasitas Besar',
    image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['View Gunung', 'Karaoke', 'Dapur Ringkas', 'Garden BBQ Area', 'Free Water Heater', 'Wifi 100Mbps', 'Parkir Luas', 'Smart TV & Netflix'],
    desc: 'Rumah homestay besar 5 kamar di area Tawangmangu Bawah dekat Grojogan Sewu dan pasar wisata. Fasilitas karaoke dan dapur masak lengkap.'
  },

  // 4. JOGJA - VILLA
  {
    id: 'sekala-jg-villa-1',
    catalogNumber: 6,
    name: 'Villa Sekala Heritage Jogja',
    propertyType: 'villa',
    category: 'Standard',
    location: 'Yogyakarta',
    capacity: 8,
    bedrooms: 3,
    price: 1750000,
    rating: 4.8,
    badge: 'Private Pool',
    image: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80',
    ],
    features: ['Private Pool', 'Karaoke', 'Garden BBQ Area', 'Wifi 100Mbps', 'Free Water Heater', 'Dapur Ringkas', 'AC / Pendingin', 'Parkir Luas', 'Smart TV & Netflix'],
    desc: 'Villa bergaya heritage modern di kawasan Sleman Yogyakarta. Cocok untuk staycation keluarga dengan kolam renang privat dan area outdoor BBQ.'
  },
  {
    id: 'sekala-jg-villa-2',
    catalogNumber: 7,
    name: 'Sekala Serenity Estate Jogja',
    propertyType: 'villa',
    category: 'Premium',
    location: 'Yogyakarta',
    capacity: 15,
    bedrooms: 5,
    price: 3200000,
    rating: 5.0,
    badge: 'Gathering Size',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1575517111839-3a3843ee7f5d?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Private Pool', 'Karaoke', 'Garden BBQ Area', 'Wifi 100Mbps', 'Free Water Heater', 'Billiard', 'Smart TV & Netflix', 'AC / Pendingin', 'Parkir Luas', 'Dapur Ringkas', 'Playground'],
    desc: 'Estate mewah berkapasitas besar di area Kaliurang Jogja. Kolam renang luas, gazebo santai, dan taman tropis yang sejuk.'
  },

  // 5. JOGJA - GLAMPING
  {
    id: 'sekala-jg-glamp-1',
    catalogNumber: 8,
    name: 'Sekala Merapi View Glamping',
    propertyType: 'glamping',
    category: 'Standard',
    location: 'Yogyakarta',
    capacity: 4,
    bedrooms: 1,
    price: 750000,
    rating: 4.8,
    badge: 'View Merapi Syahdu',
    image: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1499363536502-87642509e31b?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['View Gunung', 'Garden BBQ Area', 'Wifi 100Mbps', 'Free Water Heater', 'Api Unggun', 'Balkon Rooftop'],
    desc: 'Glamping estetik di lereng Merapi Kaliurang dengan view langsung puncak Merapi saat pagi hari. Udara sejuk dan area api unggun malam.'
  },

  // 6. JOGJA - HOMESTAY
  {
    id: 'sekala-jg-home-1',
    catalogNumber: 9,
    name: 'Sekala Omah Kayu Homestay Jogja',
    propertyType: 'homestay',
    category: 'Budget',
    location: 'Yogyakarta',
    capacity: 10,
    bedrooms: 3,
    price: 950000,
    rating: 4.7,
    badge: 'Hemat Rombongan',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1521401830884-6c03c1c87ebb?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Dapur Ringkas', 'Wifi 100Mbps', 'Parkir Luas', 'Free Water Heater', 'Karaoke', 'AC / Pendingin', 'Smart TV & Netflix'],
    desc: 'Homestay bernuansa kayu klasik dengan dapur lengkap, ruang keluarga luas, dan halaman parkir untuk 3 mobil di Yogyakarta.'
  }
];

export const DEFAULT_SETTINGS = {
  whatsappPhone: '6281381669735', // Fallback Utama
  whatsappTawangmangu: '6281381669735', // Admin Area Tawangmangu
  whatsappJogja: '6281381669735', // Admin Area Yogyakarta
  whatsappBBQ: '6281381669735', // PIC Layanan BBQ
  whatsappJeep: '6281381669735', // PIC Wisata Jeep Kemuning
  whatsappPS: '6281381669735', // PIC Rental PS
  whatsappCatering: '6281381669735', // PIC Catering
  waTemplateVilla: `Halo Admin Sekala Villa! 🖐️\nSaya tertarik booking unit ini:\n\n📌 *Nama:* {villa_name}\n🏷️ *Tipe:* {property_type}\n📍 *Lokasi:* {location}\n👥 *Kapasitas:* {capacity} Pax\n💰 *Mulai Dari:* {price_start} / malam\n✨ *Fasilitas Utama:* {facilities}\n\nApakah unit ini ready untuk tanggal rencana saya kak? Mohon infonya, terima kasih!`,
  waTemplateAddon: `Halo Admin Sekala Villa! 🖐️\nSaya mau pesan paket layanan:\n\n🎁 *Paket:* {addon_name}\n💰 *Harga:* {price}\n\nBoleh diinfokan ketersediaan jadwalnya kak? Terima kasih!`,
  
  // Deskripsi Lengkap Unit ON/OFF Global
  showVillaDescription: true,

  // Promo Popup Settings
  promoEnabled: true,
  promoTitle: 'Diskon Rp 150.000 + Free Alat BBQ Set!',
  promoSubtitle: 'Khusus booking minggu ini melalui website resmi Sekala Villa! Dapatkan potongan langsung sewa unit di Tawangmangu & Jogja plus bonus free peminjaman alat grill BBQ.',
  promoCode: 'SEKALAADS150',
  promoDiscount: 'Rp 150.000 + Bonus Free Alat BBQ Set',
  promoImageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80'
};

// Artikel / Blog Awal dengan Kelengkapan SEO
export const DEFAULT_ARTICLES = [
  {
    id: 'art-1',
    slug: 'tips-staycation-seru-tawangmangu',
    title: '5 Tips Staycation Seru & Dingin di Tawangmangu Bersama Keluarga',
    category: 'Panduan Wisata',
    location: 'Tawangmangu',
    date: '12 Nov 2026',
    author: 'Tim Sekala',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=80',
    summary: 'Rekomendasi persiapan menginap di kaki Gunung Lawu mulai dari pilihan villa private pool hingga perlengkapan BBQ hangat.',
    content: `Liburan di Tawangmangu selalu menghadirkan sensasi kesegaran khas pegunungan Lawu yang sejuk berkabut. Bagi Anda yang berencana staycation bersama rombongan atau keluarga tercinta, berikut beberapa tips penting:

1. **Pilih Villa dengan Fasilitas Water Heater & Pemanas**
Suhu malam di Tawangmangu dan Kemuning bisa turun drastis hingga 16°C. Pastikan memilih villa Sekala yang sudah dilengkapi shower air panas dan selimut tebal ekstra.

2. **Siapkan Momen BBQ Siap Bakar di Halaman**
Suasana dingin malam pegunungan sangat pas ditemani aroma harum daging panggang. Layanan paket BBQ Sekala Villa sudah membawakan kompor grill, arang batok, dan bumbu marinasi langsung di villa Anda.

3. **Nikmati Wisata Alam & Tour Jeep Kemuning**
Pagi hari adalah waktu terbaik menikmati sunrise kebun teh. Cobalah sensasi seru jelajah lereng Lawu dengan armada Jeep 4x4 Sekala Adventure.`,
    // SEO Fields
    metaTitle: '5 Tips Staycation Tawangmangu Terbaik & Nyaman | Sekala Villa',
    metaDesc: 'Panduan lengkap liburan dan sewa villa di Tawangmangu Lawu. Tips memilih fasilitas water heater, paket BBQ, hingga rute jeep kebun teh.',
    focusKeyword: 'villa tawangmangu, staycation tawangmangu',
    canonicalUrl: '',
    readingTime: '3 Menit Baca',
    tags: ['Tawangmangu', 'Staycation', 'Villa Keluarga', 'Wisata Lawu']
  },
  {
    id: 'art-2',
    slug: 'rekomendasi-glamping-estetik-jogja',
    title: 'Sensasi Glamping Romantis di Jogja dengan Pemandangan Gagah Merapi',
    category: 'Rekomendasi Akomodasi',
    location: 'Yogyakarta',
    date: '10 Nov 2026',
    author: 'Admin Sekala',
    image: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1000&q=80',
    summary: 'Ingin liburan dengan konsep tenda mewah tanpa ribet? Ini alasan glamping Kaliurang Merapi jadi favorit pasangan dan keluarga muda.',
    content: `Glamping (Glamorous Camping) menawarkan perpaduan sempurna antara petualangan alam terbuka dengan kenyamanan kasur empuk hotel bintang lima.

Kawasan Kaliurang Sleman kini menjadi destinasi primadona bagi wisatawan Jogja yang mendambakan udara segar jauh dari hiruk-pikuk pusat kota. Suara gemerisik pohon pinus dan pemandangan megah puncak Merapi di pagi hari dijamin bikin pikiran rileks dan tenang kembali.`,
    // SEO Fields
    metaTitle: 'Glamping Romantis View Merapi Kaliurang Jogja | Sekala Villa',
    metaDesc: 'Rekomendasi glamping aesthetic di lereng Merapi Kaliurang Jogja. Suasana syahdu, api unggun, dan fasilitas lengkap untuk liburan.',
    focusKeyword: 'glamping jogja, glamping merapi kaliurang',
    canonicalUrl: '',
    readingTime: '2 Menit Baca',
    tags: ['Jogja', 'Glamping', 'Merapi', 'Kaliurang']
  },
  {
    id: 'art-3',
    slug: 'paket-bbq-siap-bakar-villa-tawangmangu',
    title: 'Serunya Pesta BBQ di Dinginnya Malam Villa Tawangmangu: Praktis & Siap Bakar',
    category: 'Tips & Trik Staycation',
    location: 'Tawangmangu',
    date: '13 Nov 2026',
    author: 'Tim Kuliner Sekala',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80',
    summary: 'Tak perlu repot bawa panggangan dan bumbu marinasi dari rumah. Simak rahasia sukses acara BBQ keluarga di villa tanpa ribet!',
    content: `Menginap di villa pegunungan seperti Tawangmangu dan Kemuning kurang lengkap rasanya jika belum mengadakan acara bakar-bakar daging di halaman.

**Mengapa Memilih Paket BBQ Siap Bakar Sekala Villa?**
1. **Daging Berkualitas Premium:** Irisan daging US Shortplate tipis bercampur bumbu marinasi gurih meresap sampai ke serat daging.
2. **Peralatan Lengkap Siap Pakai:** Kami membawakan kompor grill portable anti-lengket, gas portable, piring saji, penjepit daging, hingga arang batok tanpa asap pedih.
3. **Diantar Tepat Waktu Langsung ke Villa:** Anda cukup memesan paket melalui WhatsApp, dan tim Sekala siap mengantarkan paket sebelum jam makan malam tiba.`,
    metaTitle: 'Paket BBQ Villa Tawangmangu Siap Bakar Praktis | Sekala Villa',
    metaDesc: 'Sewa villa Tawangmangu makin asyik dengan paket BBQ siap bakar lengkap panggangan, arang, daging slice US beef, & bumbu gurih khas Sekala.',
    focusKeyword: 'paket bbq tawangmangu, bbq villa siap bakar',
    canonicalUrl: '',
    readingTime: '4 Menit Baca',
    tags: ['BBQ Villa', 'Tawangmangu', 'Kuliner Liburan', 'Gathering']
  }
];

export const ADDONS_DATA = {
  bbq: {
    title: "Katalog Paket BBQ Siap Bakar",
    subtitle: "Termasuk kompor/alat grill portable, arang batok, bumbu marinasi, & saus khas Sekala.",
    note: "Alat grill dipinjamkan gratis selama masa sewa paket.",
    packages: [
      {
        id: 'bbq-1',
        name: 'BBQ Paket Berdua / Couple',
        price: 175000,
        tag: 'Porsi 2 Pax',
        summary: '250 gr Daging Beef Sliced + Sosis + Saus BBQ & Blackpepper',
        details: [
          '250 gram Daging US Beef Shortplate Sliced',
          '2 Pcs Sosis Sapi Jumbo & Bakso Ikan',
          '1 Set Kompor Gas Portable + Pan Grill Anti Lengket',
          '1 Kaleng Gas Portable Baru',
          'Saus Signature BBQ & Saus Sambal Pedas Manis'
        ]
      },
      {
        id: 'bbq-2',
        name: 'BBQ Paket Family Seru (4-6 Pax)',
        price: 295000,
        tag: 'Paling Laris',
        summary: '500 gr US Shortplate + Bakso/Sosis + Bumbu Lengkap',
        details: [
          '500 gram US Shortplate Sliced Premium',
          '250 gram Bakso Sapi Grill & Sosis Jumbo',
          '1 Set Alat Panggangan BBQ Portable Large',
          '2 Pack Arang Batok Kelapa + Margarin',
          'Saus Blackpepper, Teriyaki, & Sambal Pedas Khas Sekala'
        ]
      },
      {
        id: 'bbq-3',
        name: 'BBQ Paket Premium Gathering (10+ Pax)',
        price: 450000,
        tag: 'Porsi Rombongan',
        summary: '1 Kg Meltique Wagyu & Shortplate + Jagung + Drink',
        details: [
          '1000 gram Meltique Wagyu & Shortplate Sliced',
          '500 gram Sosis & Bakso Grill Complete',
          '4 Pcs Jagung Manis Siap Panggang',
          'Alat Grill Double Pan + Arang Melimpah',
          'Bonus Drink (1 Pitcher Teh Manis)'
        ]
      }
    ]
  },
  jeep: {
    title: "Wisata Offroad Jeep Adventure",
    subtitle: "Jelajah kebun teh & terabas sungai. Kapasitas max 4-5 orang per unit Jeep.",
    note: "Penjemputan siap langsung dari halaman villa.",
    packages: [
      {
        id: 'jeep-1',
        name: 'Jeep Short Trip Kemuning',
        price: 350000,
        tag: 'Durasi ± 1.5 Jam',
        summary: 'Jelajah Kebun Teh, Spot Foto Panoramic, & Kebun Strawberry',
        details: [
          '1 Unit Armada Offroad Jeep 4x4 (Max 4-5 Pax)',
          'Driver Berpengalaman & Fuel (BBM)',
          'Rute: Spot Kebun Teh Kemuning & View Pegunungan',
          'Free Dokumentasi Foto HP oleh Driver'
        ]
      },
      {
        id: 'jeep-2',
        name: 'Jeep Medium Offroad River Kemuning',
        price: 500000,
        tag: 'Durasi ± 2.5 Jam',
        summary: 'Sensasi Terabas Sungai Kali Pucung & Telaga Madirda',
        details: [
          'Armada Jeep 4x4 Spec Offroad Basah',
          'Rute Extreme: Sungai Kali Pucung & Telaga Madirda',
          'Driver & Guide Berpengalaman',
          'Fasilitas Jas Hujan / Mantol saat Musim Hujan'
        ]
      }
    ]
  },
  ps: {
    title: "Sewa PlayStation Delivery to Villa",
    subtitle: "Diantarkan & langsung di-setting di Smart TV unit Villa Anda. Pengantaran FREE.",
    note: "Sewa dihitung per 24 Jam.",
    packages: [
      {
        id: 'ps-1',
        name: 'Sewa PlayStation 4 Pro',
        price: 125000,
        tag: 'Rental 24 Jam',
        summary: 'Console PS4 Pro + 2 Stik Wireless + Puluhan Game Terinstal',
        details: [
          'Unit Console PS4 Pro 1TB HDD',
          '2 Stik Wireless DualShock 4',
          'Game: EA FC24/PES, GTA V, Tekken 7, CTR, Mortal Kombat'
        ]
      },
      {
        id: 'ps-2',
        name: 'Sewa PlayStation 5 Disc Edition',
        price: 250000,
        tag: 'Next-Gen 4K',
        summary: 'Console PS5 + 2 Stik DualSense Wireless + Game Terbaru',
        details: [
          'Unit Console PS5 Disc Edition',
          '2 Stik DualSense Wireless Controller',
          'Game: EA FC 24, Spiderman 2, Mortal Kombat 1'
        ]
      }
    ]
  },
  catering: {
    title: "Catering & Consumsi Rombongan",
    subtitle: "Masakan rumahan khas Nusantara diantar hangat tepat pada jam makan Anda.",
    note: "Minimal order 10 Porsi/Box.",
    packages: [
      {
        id: 'cat-1',
        name: 'Paket Prasmanan Nusantara',
        price: 35000,
        tag: 'Harga Per Porsi',
        summary: 'Menu Prasmanan Lengkap: Lauk Utama + Sayur + Es Buah',
        details: [
          'Nasi Putih Pulen',
          'Lauk Utama: Ayam Goreng Lengkuas / Rendang Sapi / Ikan Bakar',
          'Lauk Pendamping: Tahu Tempe & Sayur Capcay / Sop',
          'Sambal, Kerupuk, Buah Potong & Es Sup Buah'
        ]
      }
    ]
  }
};

export function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

export function formatCatalogNumber(num) {
  const n = parseInt(num) || 1;
  return `#${String(n).padStart(2, '0')}`;
}

// Helper cerdas mencocokkan fasilitas (dengan normalisasi dan alias)
export function matchFacility(villaFeatures = [], targetFacility = '') {
  if (!targetFacility) return true;
  const target = targetFacility.toLowerCase().trim();
  
  // Keyword aliases
  let keywords = [];
  if (target.includes('pool') || target.includes('kolam')) keywords = ['pool', 'kolam'];
  else if (target.includes('gunung')) keywords = ['gunung'];
  else if (target.includes('teh') || target.includes('kebun')) keywords = ['kebun teh', 'teh'];
  else if (target.includes('karaoke')) keywords = ['karaoke'];
  else if (target.includes('heater') || target.includes('air panas')) keywords = ['heater', 'air panas'];
  else if (target.includes('wifi') || target.includes('internet')) keywords = ['wifi', 'internet'];
  else if (target.includes('bbq') || target.includes('barbeque')) keywords = ['bbq', 'barbeque'];
  else if (target.includes('dapur') || target.includes('masak') || target.includes('kitchen')) keywords = ['dapur', 'masak', 'kitchen'];
  else if (target.includes('unggun')) keywords = ['unggun'];
  else if (target.includes('billiard') || target.includes('biliar')) keywords = ['billiard', 'biliar'];
  else if (target.includes('parkir') || target.includes('bus')) keywords = ['parkir', 'bus'];
  else if (target.includes('playground') || target.includes('anak')) keywords = ['playground', 'anak'];
  else if (target.includes('tv') || target.includes('netflix')) keywords = ['tv', 'netflix'];
  else if (target.includes('ac') || target.includes('pendingin')) keywords = ['ac', 'pendingin', 'air conditioner'];
  else if (target.includes('balkon') || target.includes('rooftop')) keywords = ['balkon', 'rooftop'];
  else keywords = [target];

  return (villaFeatures || []).some(f => {
    const fLow = (f || '').toLowerCase();
    if (fLow.includes(target) || target.includes(fLow)) return true;
    return keywords.some(k => fLow.includes(k));
  });
}

/**
 * Helper pencarian cerdas & real-time untuk Villa:
 * Mendukung pencarian presisi berdasarkan:
 * - Nomor katalog / unit: "3", "03", "#3", "#03", "villa 3", "villa no 3", "villa no. 3", "villa nomor 3", "no 3", "v3", dll.
 * - Nama villa, sub-lokasi, kota, deskripsi, badge
 * - Fasilitas yang dimiliki unit
 * - Pencarian multi-kata kombinasi (misal: "villa no 3 kemuning", "private pool noman")
 */
export function matchVillaSearch(v, rawQuery) {
  if (!rawQuery || typeof rawQuery !== 'string' || !rawQuery.trim()) return true;
  const q = rawQuery.toLowerCase().trim();

  const name = (v.name || '').toLowerCase();
  // originalName = nama asli DEFAULT_VILLAS (selalu bisa dicari meski hideName = true)
  const originalName = (v.originalName || '').toLowerCase();
  const desc = (v.desc || '').toLowerCase();
  const loc = (v.location || '').toLowerCase();
  const subLoc = (v.subLocation || '').toLowerCase();
  const badge = (v.badge || '').toLowerCase();
  const features = (v.features || []).map(f => (f || '').toLowerCase());
  const catNum = v.catalogNumber !== undefined && v.catalogNumber !== null ? parseInt(v.catalogNumber, 10) : null;

  // 1. Ekstrak apakah query adalah pencarian nomor unit murni
  // Pola seperti: "3", "03", "#3", "#03", "katalog no 3", "nomor 3", "no 3", "villa no 3", "katalog 3", "unit 3"
  const cleanedQueryForNum = q
    .replace(/katalog/gi, '')
    .replace(/villa/gi, '')
    .replace(/glamping/gi, '')
    .replace(/homestay/gi, '')
    .replace(/resort/gi, '')
    .replace(/unit/gi, '')
    .replace(/nomor/gi, '')
    .replace(/no\./gi, '')
    .replace(/no/gi, '')
    .replace(/#/g, '')
    .replace(/^v/i, '')
    .trim();

  const isPureNumberSearch = cleanedQueryForNum !== '' && /^\d+$/.test(cleanedQueryForNum);

  if (isPureNumberSearch) {
    const targetCatNum = parseInt(cleanedQueryForNum, 10);
    // Jika nomor katalog cocok persis, langsung cocok!
    if (catNum !== null && catNum === targetCatNum) {
      return true;
    }
    // Jika tidak cocok nomor katalog, hanya cocok jika nama villa memang mengandung query teks tersebut
    // (JANGAN mencocokkan features/desc agar tidak tertukar dengan teks "Wifi 100Mbps" atau "3 kamar")
    if (name.includes(q)) {
      return true;
    }
    return false;
  }

  // 2. Cek apakah query persis substring dari Nama Villa, Nama Asli, Sub-lokasi, Lokasi, atau Badge
  if (name.includes(q) || originalName.includes(q) || subLoc.includes(q) || loc.includes(q) || badge.includes(q)) {
    return true;
  }

  // 3. Cek apakah query ada di fasilitas (misal: "private pool", "karaoke", "water heater")
  if (features.some(f => f.includes(q) || q.includes(f))) {
    return true;
  }

  // 4. Cek apakah ada di deskripsi
  if (desc.includes(q)) {
    return true;
  }

  // 5. Pencarian Multi-Kata Kombinasi (misal: "villa no 3 kemuning", "kemuning pool", "lawu private pool")
  const words = q.split(/\s+/).filter(w => w.length > 0);
  if (words.length > 1) {
    // Cari apakah salah satu kata mengindikasikan nomor katalog (misal: "3", "#3", "no.3")
    let targetNumInWords = null;
    const nonNumberWords = [];

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const wClean = w.replace(/#/g, '').replace(/no\./gi, '').replace(/no/gi, '').replace(/^v/i, '').trim();
      if (wClean !== '' && /^\d+$/.test(wClean)) {
        targetNumInWords = parseInt(wClean, 10);
      } else if (!['katalog', 'villa', 'glamping', 'unit', 'no', 'nomor', 'di'].includes(w)) {
        nonNumberWords.push(w);
      }
    }

    // Jika ada nomor target dalam kata-kata pencarian (misal "villa no 3 kemuning")
    if (targetNumInWords !== null) {
      if (catNum !== targetNumInWords && !name.includes(String(targetNumInWords))) {
        return false;
      }
    }

    // Semua kata non-nomor lainnya harus cocok dengan nama, lokasi, fasilitas, atau deskripsi
    if (nonNumberWords.length > 0) {
      const allNonNumMatch = nonNumberWords.every(word => {
        return (
          name.includes(word) ||
          originalName.includes(word) ||
          subLoc.includes(word) ||
          loc.includes(word) ||
          badge.includes(word) ||
          desc.includes(word) ||
          features.some(f => f.includes(word))
        );
      });
      if (allNonNumMatch) return true;
    } else if (targetNumInWords !== null && catNum === targetNumInWords) {
      return true;
    }
  }

  return false;
}

/**
 * Helper untuk menghitung 4 tier harga villa (Weekday, Jumat, Weekend, Minggu)
 * dan menentukan range harga atau harga spesifik jika ada tanggal yang dipilih.
 */
export function getVillaPriceForDate(villa, dateString) {
  if (!villa) return { displayPrice: 0, minPrice: 0, maxPrice: 0, weekdayPrice: 0, fridayPrice: 0, weekendPrice: 0, sundayPrice: 0 };
  const weekdayPrice = parseInt(villa.price) || 500000;
  const fridayPrice = parseInt(villa.priceFriday) || Math.round(weekdayPrice * 1.15);
  const weekendPrice = parseInt(villa.priceWeekend) || Math.round(weekdayPrice * 1.35);
  const sundayPrice = parseInt(villa.priceSunday) || Math.round(weekdayPrice * 1.1);

  const minPrice = Math.min(weekdayPrice, fridayPrice, weekendPrice, sundayPrice);
  const maxPrice = Math.max(weekdayPrice, fridayPrice, weekendPrice, sundayPrice);

  if (!dateString) {
    return {
      isSpecificDate: false,
      minPrice,
      maxPrice,
      weekdayPrice,
      fridayPrice,
      weekendPrice,
      sundayPrice,
      displayPrice: minPrice,
      dayBadge: null,
      dayName: 'Semua Hari (Range Harga)'
    };
  }

  // Parse YYYY-MM-DD
  const parts = String(dateString).split('-');
  let d;
  if (parts.length === 3) {
    d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  } else {
    d = new Date(dateString);
  }
  const day = d.getDay(); // 0 = Minggu, 5 = Jumat, 6 = Sabtu

  if (day === 5) {
    return {
      isSpecificDate: true,
      dayName: 'Jumat',
      dayBadge: 'Harga Jumat',
      displayPrice: fridayPrice,
      minPrice,
      maxPrice,
      weekdayPrice,
      fridayPrice,
      weekendPrice,
      sundayPrice
    };
  }
  if (day === 6) {
    return {
      isSpecificDate: true,
      dayName: 'Sabtu (Weekend)',
      dayBadge: 'Harga Weekend',
      displayPrice: weekendPrice,
      minPrice,
      maxPrice,
      weekdayPrice,
      fridayPrice,
      weekendPrice,
      sundayPrice
    };
  }
  if (day === 0) {
    return {
      isSpecificDate: true,
      dayName: 'Minggu',
      dayBadge: 'Harga Minggu',
      displayPrice: sundayPrice,
      minPrice,
      maxPrice,
      weekdayPrice,
      fridayPrice,
      weekendPrice,
      sundayPrice
    };
  }
  return {
    isSpecificDate: true,
    dayName: 'Weekday',
    dayBadge: 'Harga Weekday',
    displayPrice: weekdayPrice,
    minPrice,
    maxPrice,
    weekdayPrice,
    fridayPrice,
    weekendPrice,
    sundayPrice
  };
}
