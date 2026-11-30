import React, { useState, useMemo, useEffect, useRef } from 'react';
import { formatRupiah, matchFacility } from '../data/initialData';
import { POPULAR_FACILITIES, FACILITY_CATEGORIES } from '../components/SearchFilter';

export default function LandingGateway({ onComplete, onSkip, settings, initialFilters = {}, villas = [] }) {
  const [formModalOpen, setFormModalOpen] = useState(false);
  // Input State: Destinasi (Wajib memilih salah satu destinasi: tawangmangu / yogyakarta)
  const [destination, setDestination] = useState(
    initialFilters.location && initialFilters.location !== 'all'
      ? (initialFilters.location.toLowerCase().includes('tawangmangu') ? 'tawangmangu' : 'yogyakarta')
      : ''
  );
  const [subLocations, setSubLocations] = useState(() => {
    if (Array.isArray(initialFilters.subLocations) && initialFilters.subLocations.length > 0) {
      return initialFilters.subLocations;
    }
    if (initialFilters.subLocation && typeof initialFilters.subLocation === 'string') {
      return initialFilters.subLocation.split(',').map(s => s.trim()).filter(Boolean);
    }
    return [];
  });
  const [propertyType, setPropertyType] = useState(initialFilters.propertyType || 'all');
  
  // Custom Typed Inputs (Persist dari history sebelumnya)
  const [minCapacity, setMinCapacity] = useState(initialFilters.capacity > 0 ? initialFilters.capacity : '');
  const [maxCapacity, setMaxCapacity] = useState(initialFilters.maxCapacity > 0 ? initialFilters.maxCapacity : '');
  const [minBedrooms, setMinBedrooms] = useState(initialFilters.bedrooms > 0 ? initialFilters.bedrooms : '');
  const [maxBedrooms, setMaxBedrooms] = useState(initialFilters.maxBedrooms > 0 ? initialFilters.maxBedrooms : '');
  
  // Helper memformat angka dengan pemisah ribuan titik (contoh: 1500000 -> 1.500.000)
  const formatNumberWithDots = (val) => {
    if (!val && val !== 0) return '';
    const cleanDigits = val.toString().replace(/\D/g, '');
    if (!cleanDigits) return '';
    return new Intl.NumberFormat('id-ID').format(parseInt(cleanDigits, 10));
  };

  const getRawNumber = (str) => {
    if (!str) return 0;
    const cleanDigits = str.toString().replace(/\D/g, '');
    return parseInt(cleanDigits, 10) || 0;
  };

  const [minPriceDisplay, setMinPriceDisplay] = useState(
    initialFilters.minPrice > 0 ? formatNumberWithDots(initialFilters.minPrice) : ''
  );
  const [maxPriceDisplay, setMaxPriceDisplay] = useState(
    initialFilters.budget && initialFilters.budget < 5000000 ? formatNumberWithDots(initialFilters.budget) : ''
  );

  // Fasilitas di Landing Page
  const [selectedFacilities, setSelectedFacilities] = useState(initialFilters.facilities || []);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [searchLocationQuery, setSearchLocationQuery] = useState('');
  const [showFacilityModal, setShowFacilityModal] = useState(false);
  const [facilitySearchQuery, setFacilitySearchQuery] = useState('');
  const [selectedFacilityCategory, setSelectedFacilityCategory] = useState('all');
  const [showFacilityReminder, setShowFacilityReminder] = useState(false);

  // Floating Draggable Balloon State (Balon Melayang Live Count)
  // Posisi default: pojok kanan bawah (akan dihitung setelah mount)
  const [balloonPos, setBalloonPos] = useState({ x: -1, y: -1 }); // -1 = belum dihitung
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [balloonDismissed, setBalloonDismissed] = useState(false);

  // Hitung posisi awal balon setelah mount (pojok kanan bawah, di atas nav mobile)
  useEffect(() => {
    const initBalloon = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setBalloonPos({ x: w - 170, y: h - 110 });
      dragStartRef.current = { startX: 0, startY: 0, initialX: w - 170, initialY: h - 110 };
    };
    initBalloon();
    window.addEventListener('resize', initBalloon);
    return () => window.removeEventListener('resize', initBalloon);
  }, []);

  // Deteksi virtual keyboard mobile / focus input agar balon tidak menutupi keyboard
  useEffect(() => {
    const handleFocus = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        setIsKeyboardOpen(true);
      }
    };
    const handleBlur = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        setTimeout(() => {
          if (!document.activeElement || !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
            setIsKeyboardOpen(false);
          }
        }, 150);
      }
    };

    window.addEventListener('focusin', handleFocus);
    window.addEventListener('focusout', handleBlur);

    // Deteksi resize viewport (misal keyboard Android/iOS muncul)
    const handleVisualViewportResize = () => {
      if (window.visualViewport) {
        const heightDiff = window.innerHeight - window.visualViewport.height;
        if (heightDiff > 150) {
          setIsKeyboardOpen(true);
        } else {
          setIsKeyboardOpen(false);
        }
      }
    };
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleVisualViewportResize);
    }

    return () => {
      window.removeEventListener('focusin', handleFocus);
      window.removeEventListener('focusout', handleBlur);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleVisualViewportResize);
      }
    };
  }, []);

  // Handler Drag & Drop Balon (Mouse & Touch)
  const handleTouchStartBalloon = (e) => {
    const touch = e.touches[0];
    dragStartRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      initialX: balloonPos.x,
      initialY: balloonPos.y
    };
    setIsDragging(true);
  };

  const handleTouchMoveBalloon = (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const dx = touch.clientX - dragStartRef.current.startX;
    const dy = touch.clientY - dragStartRef.current.startY;
    const maxX = window.innerWidth - 150;
    const maxY = window.innerHeight - 80;
    const newX = Math.max(10, Math.min(maxX, dragStartRef.current.initialX + dx));
    const newY = Math.max(10, Math.min(maxY, dragStartRef.current.initialY + dy));
    setBalloonPos({ x: newX, y: newY });
  };

  const handleTouchEndBalloon = () => {
    setIsDragging(false);
  };

  const handleMouseDownBalloon = (e) => {
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: balloonPos.x,
      initialY: balloonPos.y
    };
    setIsDragging(true);

    const handleMouseMove = (moveEvent) => {
      const dx = moveEvent.clientX - dragStartRef.current.startX;
      const dy = moveEvent.clientY - dragStartRef.current.startY;
      const maxX = window.innerWidth - 160;
      const maxY = window.innerHeight - 80;
      const newX = Math.max(10, Math.min(maxX, dragStartRef.current.initialX + dx));
      const newY = Math.max(10, Math.min(maxY, dragStartRef.current.initialY + dy));
      setBalloonPos({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Fasilitas Utama yang selalu tampil di baris depan + fasilitas terpilih (6 Teratas persis Halaman Utama)
  const TOP_FACILITIES = useMemo(() => POPULAR_FACILITIES.slice(0, 6), []);
  const visibleFacilities = useMemo(() => {
    const topIds = TOP_FACILITIES.map(f => f.id);
    const extraSelected = POPULAR_FACILITIES.filter(f => selectedFacilities.includes(f.id) && !topIds.includes(f.id));
    return [...TOP_FACILITIES, ...extraSelected];
  }, [selectedFacilities, TOP_FACILITIES]);

  // Hitung jumlah villa yang cocok secara LIVE berdasarkan filter saat ini
  const liveCount = useMemo(() => {
    const baseMatches = villas.filter(v => {
      // Location
      if (destination !== 'all') {
        const loc = (v.location || '').toLowerCase();
        const dest = destination === 'tawangmangu' ? 'tawangmangu' : 'yogyakarta';
        if (!loc.includes(dest)) return false;
      }
      // Sub-locations
      if (subLocations.length > 0) {
        const matchAny = subLocations.some(sub => {
          const s = sub.toLowerCase();
          return (v.name||'').toLowerCase().includes(s) || (v.location||'').toLowerCase().includes(s) || (v.subLocation||'').toLowerCase().includes(s) || (v.desc||'').toLowerCase().includes(s);
        });
        if (!matchAny) return false;
      }
      // Property type
      if (propertyType !== 'all') {
        if ((v.propertyType || 'villa').toLowerCase() !== propertyType.toLowerCase()) return false;
      }
      // Capacity
      const minCap = parseInt(minCapacity) || 0;
      const maxCap = parseInt(maxCapacity) || 0;
      if (minCap > 0 && (v.capacity || 0) < minCap) return false;
      if (maxCap > 0 && (v.capacity || 0) > maxCap) return false;
      // Bedrooms
      const minBed = parseInt(minBedrooms) || 0;
      const maxBed = parseInt(maxBedrooms) || 0;
      if (minBed > 0 && (v.bedrooms || 1) < minBed) return false;
      if (maxBed > 0 && (v.bedrooms || 1) > maxBed) return false;
      // Price
      const rawMin = getRawNumber(minPriceDisplay);
      const rawMax = getRawNumber(maxPriceDisplay);
      if (rawMin > 0) {
        const tol = Math.min(rawMin * 0.15, 200000);
        if ((v.price || 0) < rawMin - tol) return false;
      }
      if (rawMax > 0) {
        const tol = Math.min(rawMax * 0.15, 250000);
        if ((v.price || 0) > rawMax + tol) return false;
      }
      return true;
    });

    if (selectedFacilities.length === 0) {
      return baseMatches.length;
    }

    // Cek yang punya SEMUA fasilitas
    const full = baseMatches.filter(v => {
      const feats = v.features || [];
      return selectedFacilities.every(fac => matchFacility(feats, fac));
    });

    if (full.length > 0) return full.length;

    // Jika tidak ada yang 100% lengkap, hitung yang punya minimal 1 fasilitas terpilih
    const partial = baseMatches.filter(v => {
      const feats = v.features || [];
      return selectedFacilities.some(fac => matchFacility(feats, fac));
    });

    return partial.length;
  }, [villas, destination, subLocations, propertyType, minCapacity, maxCapacity, minBedrooms, maxBedrooms, minPriceDisplay, maxPriceDisplay, selectedFacilities]);

  // Hitung jumlah unit yang memiliki fasilitas tertentu
  const getFacilityCount = (facilityId) => {
    return villas.filter(v => {
      if (destination !== 'all') {
        const loc = (v.location || '').toLowerCase();
        const dest = destination === 'tawangmangu' ? 'tawangmangu' : 'yogyakarta';
        if (!loc.includes(dest)) return false;
      }
      return matchFacility(v.features, facilityId);
    }).length;
  };

  const handleMinPriceChange = (e) => {
    const formatted = formatNumberWithDots(e.target.value);
    setMinPriceDisplay(formatted);
  };

  const handleMaxPriceChange = (e) => {
    const formatted = formatNumberWithDots(e.target.value);
    setMaxPriceDisplay(formatted);
  };

  const toggleFacility = (facilityId) => {
    setSelectedFacilities(prev => {
      const exists = prev.includes(facilityId);
      return exists ? prev.filter(id => id !== facilityId) : [...prev, facilityId];
    });
  };

  const selectAllFacilities = () => {
    const allIds = POPULAR_FACILITIES.map(f => f.id);
    setSelectedFacilities(allIds);
  };

  const clearAllFacilities = () => {
    setSelectedFacilities([]);
  };

  // Toggle Pilihan Area (Multi-select)
  const toggleArea = (areaId) => {
    if (!areaId) {
      // Klik 'Semua Area' -> reset subLocations
      setSubLocations([]);
      return;
    }
    setSubLocations(prev => {
      const exists = prev.includes(areaId);
      return exists ? prev.filter(a => a !== areaId) : [...prev, areaId];
    });
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();

    // 1. CEK LOKASI TERLEBIH DAHULU (WAJIB NOMOR 1)
    if (!destination || destination === '') {
      setSearchLocationQuery('');
      setShowLocationModal(true);
      document.getElementById('step-1-lokasi')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // 2. SETELAH LOKASI TERPILIH, BARU CEK FASILITAS
    if (selectedFacilities.length === 0 && !showFacilityReminder) {
      // Langsung buka modal fasilitas jika belum pilih fasilitas
      setFacilitySearchQuery('');
      setSelectedFacilityCategory('all');
      setShowFacilityModal(true);
      setShowFacilityReminder(true); // tandai sudah pernah diingatkan
      return;
    }

    // 3. SEMUA VALIDASI SELESAI -> BUKA KATALOG
    setShowFacilityReminder(false);
    onComplete({
      location: destination === 'tawangmangu' ? 'Tawangmangu' : destination === 'yogyakarta' ? 'Yogyakarta' : 'all',
      subLocation: subLocations.join(', '),
      subLocations: subLocations,
      propertyType: propertyType,
      capacity: parseInt(minCapacity) || 0,
      maxCapacity: parseInt(maxCapacity) || 0,
      bedrooms: parseInt(minBedrooms) || 0,
      maxBedrooms: parseInt(maxBedrooms) || 0,
      minPrice: getRawNumber(minPriceDisplay),
      maxPrice: getRawNumber(maxPriceDisplay),
      facilities: selectedFacilities
    });
  };

  const waPhone = destination === 'yogyakarta' 
    ? (settings?.whatsappPhoneJogja || settings?.whatsappPhone || '6281381669735')
    : (settings?.whatsappPhoneTawangmangu || settings?.whatsappPhone || '6281381669735');

  // Kirim Kriteria ke WhatsApp Admin sesuai format resmi
  const handleSendToWA = () => {
    const locName = destination === 'tawangmangu' 
      ? 'Tawangmangu' 
      : destination === 'yogyakarta' 
        ? 'Yogyakarta' 
        : 'Tawangmangu & Yogyakarta';

    const detailLoc = subLocations.length > 0 
      ? `${locName} (${subLocations.join(', ')})`
      : (destination !== 'all' ? locName : 'Semua Lokasi');

    let hargaText = 'Semua Rentang Harga';
    if (minPriceDisplay && maxPriceDisplay) {
      hargaText = `Rp ${minPriceDisplay} - Rp ${maxPriceDisplay}`;
    } else if (minPriceDisplay) {
      hargaText = `Mulai Rp ${minPriceDisplay}`;
    } else if (maxPriceDisplay) {
      hargaText = `Maksimal Rp ${maxPriceDisplay}`;
    }

    let capText = 'Bebas';
    if (minCapacity && maxCapacity) {
      capText = `${minCapacity} - ${maxCapacity} orang`;
    } else if (minCapacity) {
      capText = `Min. ${minCapacity} orang`;
    } else if (maxCapacity) {
      capText = `Maks. ${maxCapacity} orang`;
    }

    let bedText = 'Bebas';
    if (minBedrooms && maxBedrooms) {
      bedText = `${minBedrooms} - ${maxBedrooms} kamar`;
    } else if (minBedrooms) {
      bedText = `Min. ${minBedrooms} kamar`;
    } else if (maxBedrooms) {
      bedText = `Maks. ${maxBedrooms} kamar`;
    }

    const facText = selectedFacilities.length > 0 
      ? selectedFacilities.join(', ') 
      : 'Bebas';

    const messageLines = [
      'Halo Admin Sekala Villa',
      `Rekomendasi villa di ${locName}`,
      `- harga : ${hargaText}`,
      `- kapasitas : ${capText}`,
      `- kamar tidur : ${bedText}`,
      `- lokasi : ${detailLoc}`,
      `- fasilitas : ${facText}`,
      'Boleh minta rekomendasi alternatif atau promo terbaru?'
    ];

    const message = encodeURIComponent(messageLines.join('\n'));
    window.open(`https://wa.me/${waPhone}?text=${message}`, '_blank');
  };

  // DAFTAR AREA KHUSUS TAWANGMANGU (SEKIPAN, PANCOT, BLUMBANG, DLL)
  const TAWANGMANGU_AREAS = [
    { id: '', name: 'Semua Area Tawangmangu', desc: 'Tampilkan semua unit di Tawangmangu & Kemuning', icon: '🏔️', keywords: 'semua tawangmangu kemuning' },
    { id: 'Sekipan', name: 'Sekipan', desc: 'Kawasan Wisata Hutan Pinus, Sejuk & Banyak Spot Alam', icon: '🌲', keywords: 'sekipan pinus bukit' },
    { id: 'Tawangmangu Bawah', name: 'Tawangmangu Bawah', desc: 'Akses Mudah, Dekat Jalan Utama & Pasar Wisata', icon: '🏘️', keywords: 'tawangmangu bawah pasar jalan utama' },
    { id: 'Pancot', name: 'Pancot', desc: 'Kawasan Villa Tenang, Asri & Udara Dingin Lereng Lawu', icon: '🏡', keywords: 'pancot kalisoro dingin' },
    { id: 'Blumbang', name: 'Blumbang', desc: 'Dataran Tinggi Lereng Lawu, View Bukit & Ladang Hijau', icon: '⛰️', keywords: 'blumbang tinggi atas bukit' },
    { id: 'Kemuning', name: 'Kemuning / Ngargoyoso', desc: 'Hamparan Kebun Teh, Wisata Jeep Offroad & River Tubing', icon: '🍃', keywords: 'kemuning ngargoyoso teh kebun jeep' },
    { id: 'Grojogan Sewu', name: 'Grojogan Sewu / Kalisoro', desc: 'Dekat Kawasan Air Terjun & Wisata Populer', icon: '🌊', keywords: 'grojogan sewu air terjun kalisoro' },
  ];

  // DAFTAR AREA KHUSUS YOGYAKARTA (KALIURANG, SLEMAN, DLL)
  const YOGYAKARTA_AREAS = [
    { id: '', name: 'Semua Area Yogyakarta', desc: 'Tampilkan semua unit di Yogyakarta & Sleman', icon: '🏛️', keywords: 'semua jogja yogyakarta' },
    { id: 'Kaliurang', name: 'Kaliurang & Pakem', desc: 'Lereng Gunung Merapi, Udara Sejuk Dingin & View Merapi', icon: '🌋', keywords: 'kaliurang pakem merapi dingin' },
    { id: 'Sleman', name: 'Sleman', desc: 'Kawasan Asri, Tenang & Dekat Sentra Kuliner Jogja', icon: '🌿', keywords: 'sleman kuliner asri' },
    { id: 'Kota', name: 'Pusat Kota & Malioboro', desc: 'Akses Dekat Stasiun Tugu, Keraton & Pusat Belanja', icon: '🛍️', keywords: 'kota malioboro stasiun tugu keraton' },
    { id: 'Bantul', name: 'Bantul & Prawirotaman', desc: 'Kawasan Artistik, Kafe Estetik & Suasana Santai', icon: '🎨', keywords: 'bantul prawirotaman kafe kasongan' },
    { id: 'Prambanan', name: 'Prambanan & Kalasan', desc: 'Dekat Kompleks Candi Megah & Akses Solo-Jogja', icon: '🛕', keywords: 'prambanan kalasan candi' },
  ];

  // DAFTAR DESTINASI KETIKA PILIH SEMUA
  const ALL_DESTINATIONS = [
    { id: 'all', name: 'Semua Lokasi', desc: 'Tampilkan semua unit di Tawangmangu & Yogyakarta', icon: '🗺️', keywords: 'semua all tawangmangu yogyakarta jogja' },
    { id: 'tawangmangu', name: 'Tawangmangu & Kemuning', desc: 'Lereng Gunung Lawu, Kebun Teh, Grojogan Sewu, Dingin & Asri', icon: '🏔️', keywords: 'tawangmangu kemuning lawu grojogan karanganyar ngargoyoso' },
    { id: 'yogyakarta', name: 'Yogyakarta & Sleman', desc: 'Kaliurang Merapi View, Prambanan & Dekat Pusat Kota Jogja', icon: '🏛️', keywords: 'yogyakarta jogja kaliurang sleman merapi prambanan bantul kota' },
  ];

  const currentAreaList = destination === 'tawangmangu'
    ? TAWANGMANGU_AREAS
    : destination === 'yogyakarta'
      ? YOGYAKARTA_AREAS
      : ALL_DESTINATIONS;

  const filteredLocations = currentAreaList.filter(l => 
    l.name.toLowerCase().includes(searchLocationQuery.toLowerCase()) || 
    l.desc.toLowerCase().includes(searchLocationQuery.toLowerCase()) ||
    (l.keywords && l.keywords.toLowerCase().includes(searchLocationQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-sand-50 text-sand-900 flex flex-col justify-between relative overflow-hidden font-sans">
      
      {/* Background Ambience Warm Neutral khas Sekala Villa */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-200/50 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 -right-32 w-96 h-96 bg-brand-200/40 rounded-full blur-3xl"></div>
      </div>

      {/* TOP BAR: LOGO & FAST ACTION */}
      <header className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-4 sm:py-5 flex items-center justify-between border-b border-sand-200/80 bg-white/70 backdrop-blur-md">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-900 text-amber-300 flex items-center justify-center text-lg sm:text-xl font-serif font-black shadow-md">
            S
          </div>
          <div>
            <span className="font-serif text-lg sm:text-2xl font-bold tracking-tight text-brand-900 leading-none block">
              SEKALA
            </span>
            <span className="text-[8px] sm:text-[9px] uppercase tracking-widest text-terracotta-600 font-extrabold">
              Villa & Stays
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSkip}
            className="text-[11px] sm:text-xs text-sand-700 hover:text-brand-900 font-bold transition flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-white hover:bg-sand-100 border border-sand-200 shadow-xs"
          >
            <span>Lewati & Lihat Semua Unit</span>
            <i className="fa-solid fa-arrow-right text-[10px] text-terracotta-600"></i>
          </button>
        </div>
      </header>

      {/* MAIN INTERACTIVE MATCHER FORM */}
      <main className="relative z-10 max-w-3xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-8 space-y-1 sm:space-y-2">
          <span className="bg-amber-100 text-brand-900 border border-amber-300 text-[10px] sm:text-xs font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 shadow-xs">
            <i className="fa-solid fa-sliders text-terracotta-600"></i> Smart Trip Matcher
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-brand-900 leading-tight">
            Cari Tempat Menginap Sesuai Kebutuhan Anda
          </h1>
          <p className="text-xs sm:text-sm text-sand-600 leading-relaxed max-w-lg mx-auto">
            Pilih lokasi, kapasitas, jumlah kamar, dan fasilitas. Sistem langsung menyajikan villa atau glamping yang paling cocok.
          </p>
        </div>

        {/* LIVE COUNTER — tampil mencolok di atas form, sticky saat scroll */}
        {villas.length > 0 && (
          <div className="sticky top-0 z-20 -mx-3.5 sm:-mx-6 lg:-mx-8 px-3.5 sm:px-6 lg:px-8 py-2 bg-brand-900/95 backdrop-blur-sm shadow-lg mb-4 flex items-center justify-between gap-2">
            <span className="text-xs text-amber-300 font-bold flex items-center gap-1.5">
              <i className="fa-solid fa-sliders text-amber-400"></i>
              Sesuaikan pilihan untuk hasil terbaik
            </span>
            <span className="flex items-center gap-2">
              <span className="text-xs text-white font-bold">Ditemukan:</span>
              <span className={`font-black text-sm px-3 py-1 rounded-full border ${liveCount > 0 ? 'bg-amber-400 text-brand-950 border-amber-500' : 'bg-terracotta-600 text-white border-terracotta-700'}`}>
                {liveCount} Villa {liveCount === 0 ? '😔' : '✓'}
              </span>
            </span>
          </div>
        )}

        {/* 1 TOMBOL UTAMA UNTUK MEMUNCULKAN POPUP FORM */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-sand-200 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-900 text-amber-300 flex items-center justify-center text-2xl mx-auto shadow-md">
            <i className="fa-solid fa-magnifying-glass-location"></i>
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
              Temukan Villa & Glamping Impian Anda
            </h2>
            <p className="text-xs sm:text-sm text-sand-600 leading-relaxed">
              Pilih destinasi, jumlah tamu, kamar, dan fasilitas yang diinginkan dalam hitungan detik.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setFormModalOpen(true)}
              className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-brand-950 font-black text-sm sm:text-base px-8 py-4 rounded-2xl border-2 border-amber-500 shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2.5 active:scale-95"
            >
              <i className="fa-solid fa-sliders"></i>
              <span>Mulai Cari Villa Sesuai Kriteria</span>
              <i className="fa-solid fa-arrow-right text-xs"></i>
            </button>
          </div>
        </div>

        {/* POPUP MODAL FORM DENGAN LATAR BELAKANG BLUR */}
        {formModalOpen && (
          <div
            onClick={() => setFormModalOpen(false)}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-start sm:items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl my-auto"
            >
              <button
                type="button"
                onClick={() => setFormModalOpen(false)}
                className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-sand-100 hover:bg-sand-200 text-sand-800 flex items-center justify-center font-bold border border-sand-300 shadow-sm transition"
                title="Tutup Form"
              >
                <i className="fa-solid fa-xmark text-sm"></i>
              </button>

              {/* CARD CONTAINER PUTIH ELEGAN (WARNA PERSIS HALAMAN UTAMA) */}
              <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 sm:p-8 shadow-2xl border border-sand-200 space-y-5 sm:space-y-6 max-h-[90vh] overflow-y-auto">
          
          {/* STEP 1: PILIH LOKASI (WAJIB NOMOR 1 SEBELUM FASILITAS) */}
          <div id="step-1-lokasi" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <label className="text-xs sm:text-sm font-black uppercase tracking-wider text-sand-900 block">
                  <i className="fa-solid fa-location-dot text-brand-700 mr-1.5"></i> 1. Pilih Lokasi Liburan
                </label>
                {!destination && (
                  <span className="text-[10px] bg-amber-400 text-brand-950 font-black px-2.5 py-0.5 rounded-full border border-amber-500 shadow-2xs animate-pulse">
                    Wajib Dipilih
                  </span>
                )}
              </div>
              {destination ? (
                <button
                  type="button"
                  onClick={() => {
                    setDestination('');
                    setSubLocations([]);
                  }}
                  className="text-xs text-brand-950 hover:text-brand-900 font-black flex items-center gap-1.5 transition bg-amber-400 hover:bg-amber-300 px-3 py-1.5 rounded-xl border border-amber-500 shadow-2xs active:scale-95"
                  title="Ganti pilihan destinasi liburan Anda"
                >
                  <i className="fa-solid fa-rotate-left text-xs"></i> 
                  <span>Ganti Lokasi</span>
                </button>
              ) : (
                <span className="text-xs text-sand-500 font-semibold italic">
                  Pilih salah satu di bawah:
                </span>
              )}
            </div>

            {/* JIKA BELUM PILIH DESTINASI: TAMPILKAN 2 KARTU DESTINASI UTAMA YANG MENGUNDANG */}
            {(!destination || destination === 'all') && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 animate-in fade-in">
                  {/* 1. TAWANGMANGU & KEMUNING */}
                  <button
                    type="button"
                    onClick={() => {
                      setDestination('tawangmangu');
                      setSubLocations([]);
                    }}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 flex items-center justify-between group active:scale-95 ${
                      destination === 'tawangmangu'
                        ? 'bg-amber-400 text-brand-950 border-amber-500 shadow-md font-black scale-[1.01]'
                        : 'bg-sand-50 hover:bg-amber-50 hover:border-amber-400 text-sand-900 border-sand-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-brand-900/10 text-brand-900 flex items-center justify-center text-lg shrink-0"><i className="fa-solid fa-mountain-sun"></i></span>
                      <div>
                        <strong className="text-sm sm:text-base block leading-tight text-brand-900">
                          Tawangmangu & Kemuning
                        </strong>
                        <span className="text-[11px] block text-sand-600 font-semibold mt-0.5">
                          Dingin Lereng Lawu • Sekipan, Pancot, Kebun Teh
                        </span>
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-sand-200 group-hover:bg-amber-400 text-brand-950 flex items-center justify-center text-xs font-black transition">
                      <i className="fa-solid fa-arrow-right"></i>
                    </span>
                  </button>

                  {/* 2. YOGYAKARTA & SLEMAN */}
                  <button
                    type="button"
                    onClick={() => {
                      setDestination('yogyakarta');
                      setSubLocations([]);
                    }}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 flex items-center justify-between group active:scale-95 ${
                      destination === 'yogyakarta'
                        ? 'bg-amber-400 text-brand-950 border-amber-500 shadow-md font-black scale-[1.01]'
                        : 'bg-sand-50 hover:bg-amber-50 hover:border-amber-400 text-sand-900 border-sand-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-brand-900/10 text-brand-900 flex items-center justify-center text-lg shrink-0"><i className="fa-solid fa-landmark"></i></span>
                      <div>
                        <strong className="text-sm sm:text-base block leading-tight text-brand-900">
                          Yogyakarta & Sleman
                        </strong>
                        <span className="text-[11px] block text-sand-600 font-semibold mt-0.5">
                          Kaliurang & Merapi • Asri, Sejuk & Dekat Kota
                        </span>
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-sand-200 group-hover:bg-amber-400 text-brand-950 flex items-center justify-center text-xs font-black transition">
                      <i className="fa-solid fa-arrow-right"></i>
                    </span>
                  </button>
                </div>

                {/* Opsi alternatif jika ingin melihat semua */}
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDestination('all');
                      setSubLocations([]);
                    }}
                    className="text-xs text-sand-600 hover:text-brand-900 font-semibold transition hover:underline"
                  >
                    Atau tampilkan Semua Destinasi (Tawangmangu & Jogja Sekaligus) →
                  </button>
                </div>
              </div>
            )}

            {/* JIKA TAWANGMANGU DIPILIH: JOGJA HILANG AGAR FOKUS, MUNCUL PILIHAN AREA (MULTI-SELECT) */}
            {destination === 'tawangmangu' && (
              <div className="space-y-2 animate-in fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  {/* 1. KOTA TERPILIH: TAWANGMANGU */}
                  <div className="p-3.5 rounded-2xl border-2 text-left bg-amber-400 text-brand-950 border-amber-500 shadow-sm font-black flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-brand-900/10 text-brand-900 flex items-center justify-center text-base shrink-0"><i className="fa-solid fa-mountain-sun"></i></span>
                      <div>
                        <strong className="text-sm sm:text-base block leading-tight">Tawangmangu & Kemuning</strong>
                        <span className="text-[11px] block text-brand-900 font-semibold">
                          Destinasi Terpilih (Lereng Lawu)
                        </span>
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-brand-950 text-amber-300 flex items-center justify-center text-xs font-bold">
                      <i className="fa-solid fa-check"></i>
                    </span>
                  </div>

                  {/* 2. TOMBOL PILIH AREA SPESIFIK (BISA MULTI-PILIH) */}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchLocationQuery('');
                      setShowLocationModal(true);
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-left transition flex items-center justify-between shadow-xs group ${
                      subLocations.length > 0 
                        ? 'border-amber-500 bg-amber-100 text-brand-950 font-black' 
                        : 'border-dashed border-amber-500 bg-amber-50 hover:bg-amber-100 text-brand-900'
                    }`}
                    title="Klik untuk memilih area di Tawangmangu (bisa pilih lebih dari 1)"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-amber-400 text-brand-950 flex items-center justify-center text-sm font-bold shadow-2xs group-hover:scale-105 transition-transform border border-amber-500">
                        <i className="fa-solid fa-map-pin text-sm"></i>
                      </span>
                      <div>
                        <strong className="text-xs sm:text-sm block leading-tight">
                          Pilih Area Wisata
                        </strong>
                        <span className="text-[11px] block text-amber-900 font-semibold">
                          {subLocations.length > 0 ? subLocations.join(', ') : 'Sekipan, Pancot, Blumbang, Kemuning...'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-brand-950 text-xs font-bold bg-white/70 px-2 py-1 rounded-lg border border-amber-300">
                      <span>{subLocations.length > 0 ? `${subLocations.length} Dipilih` : 'Pilih'}</span>
                      <i className="fa-solid fa-chevron-right text-[10px]"></i>
                    </div>
                  </button>
                </div>

                {/* TAMPILAN AREA YANG SUDAH DI-SELECT (BADGES CHIPS LENGKAP) */}
                {subLocations.length > 0 && (
                  <div className="p-3 bg-amber-50/90 rounded-2xl border border-amber-300 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-950 flex items-center gap-1.5">
                        <i className="fa-solid fa-circle-check text-emerald-600"></i>
                        <span>Area terpilih ({subLocations.length}):</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSubLocations([])}
                        className="text-xs text-terracotta-600 hover:text-terracotta-700 hover:underline font-bold"
                      >
                        Reset Pilihan Area
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {subLocations.map(areaName => (
                        <span 
                          key={areaName}
                          className="bg-amber-400 text-brand-950 text-xs sm:text-sm font-extrabold px-3 py-1 rounded-xl border border-amber-500 flex items-center gap-2 shadow-2xs"
                        >
                          <span className="inline-flex items-center gap-1"><i className="fa-solid fa-location-dot text-[10px]"></i> {areaName}</span>
                          <button
                            type="button"
                            onClick={() => toggleArea(areaName)}
                            className="w-4 h-4 rounded-full bg-brand-950/20 hover:bg-brand-950 hover:text-amber-300 flex items-center justify-center text-[10px] transition"
                            title={`Hapus ${areaName}`}
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* JIKA YOGYAKARTA DIPILIH: TAWANGMANGU HILANG AGAR FOKUS, MUNCUL PILIHAN AREA (MULTI-SELECT) */}
            {destination === 'yogyakarta' && (
              <div className="space-y-2 animate-in fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  {/* 1. KOTA TERPILIH: YOGYAKARTA */}
                  <div className="p-3.5 rounded-2xl border-2 text-left bg-amber-400 text-brand-950 border-amber-500 shadow-sm font-black flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-brand-900/10 text-brand-900 flex items-center justify-center text-base shrink-0"><i className="fa-solid fa-landmark"></i></span>
                      <div>
                        <strong className="text-sm sm:text-base block leading-tight">Yogyakarta & Sleman</strong>
                        <span className="text-[11px] block text-brand-900 font-semibold">
                          Destinasi Terpilih (Merapi View & Kota)
                        </span>
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-brand-950 text-amber-300 flex items-center justify-center text-xs font-bold">
                      <i className="fa-solid fa-check"></i>
                    </span>
                  </div>

                  {/* 2. TOMBOL PILIH AREA SPESIFIK JOGJA */}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchLocationQuery('');
                      setShowLocationModal(true);
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-left transition flex items-center justify-between shadow-xs group ${
                      subLocations.length > 0 
                        ? 'border-amber-500 bg-amber-100 text-brand-950 font-black' 
                        : 'border-dashed border-amber-500 bg-amber-50 hover:bg-amber-100 text-brand-900'
                    }`}
                    title="Klik untuk memilih area spesifik di Yogyakarta"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-amber-400 text-brand-950 flex items-center justify-center text-sm font-bold shadow-2xs group-hover:scale-105 transition-transform border border-amber-500">
                        <i className="fa-solid fa-map-pin text-sm"></i>
                      </span>
                      <div>
                        <strong className="text-xs sm:text-sm block leading-tight">
                          Pilih Area Wisata
                        </strong>
                        <span className="text-[11px] block text-amber-900 font-semibold">
                          {subLocations.length > 0 ? subLocations.join(', ') : 'Kaliurang, Sleman, Malioboro...'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-brand-950 text-xs font-bold bg-white/70 px-2 py-1 rounded-lg border border-amber-300">
                      <span>{subLocations.length > 0 ? `${subLocations.length} Dipilih` : 'Pilih'}</span>
                      <i className="fa-solid fa-chevron-right text-[10px]"></i>
                    </div>
                  </button>
                </div>

                {/* TAMPILAN AREA YANG SUDAH DI-SELECT JOGJA */}
                {subLocations.length > 0 && (
                  <div className="p-3 bg-amber-50/90 rounded-2xl border border-amber-300 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-950 flex items-center gap-1.5">
                        <i className="fa-solid fa-circle-check text-emerald-600"></i>
                        <span>Area terpilih ({subLocations.length}):</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSubLocations([])}
                        className="text-xs text-terracotta-600 hover:text-terracotta-700 hover:underline font-bold"
                      >
                        Reset Pilihan Area
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {subLocations.map(areaName => (
                        <span 
                          key={areaName}
                          className="bg-amber-400 text-brand-950 text-xs sm:text-sm font-extrabold px-3 py-1 rounded-xl border border-amber-500 flex items-center gap-2 shadow-2xs"
                        >
                          <span className="inline-flex items-center gap-1"><i className="fa-solid fa-location-dot text-[10px]"></i> {areaName}</span>
                          <button
                            type="button"
                            onClick={() => toggleArea(areaName)}
                            className="w-4 h-4 rounded-full bg-brand-950/20 hover:bg-brand-950 hover:text-amber-300 flex items-center justify-center text-[10px] transition"
                            title={`Hapus ${areaName}`}
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* STEP 2: TIPE AKOMODASI (VILLA / GLAMPING) */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-black uppercase tracking-wider text-sand-900 block">
              <i className="fa-solid fa-house-chimney text-brand-700 mr-1.5"></i> 2. Konsep Akomodasi
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'villa', label: 'Villa Privat', icon: 'fa-house-chimney-window' },
                { id: 'glamping', label: 'Glamping', icon: 'fa-campground' }
              ].map(t => {
                const active = propertyType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPropertyType(t.id)}
                    className={`p-2.5 sm:p-3 rounded-2xl border-2 text-center transition flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 ${
                      active
                        ? 'bg-amber-400 text-brand-950 border-amber-500 font-black shadow-sm scale-[1.02]'
                        : 'bg-sand-50 hover:bg-sand-100 text-sand-800 border-sand-200 font-bold text-xs'
                    }`}
                  >
                    <i className={`fa-solid ${t.icon} text-sm ${active ? 'text-brand-950' : 'text-brand-700'}`}></i>
                    <span className="text-xs sm:text-sm font-bold">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 3: INPUT RANGE KAPASITAS ORANG & RANGE JUMLAH KAMAR */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-black uppercase tracking-wider text-sand-900 block">
              <i className="fa-solid fa-users text-brand-700 mr-1.5"></i> 3. Kapasitas Tamu & Jumlah Kamar (Range)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Range Berapa Orang */}
              <div>
                <label className="text-xs text-sand-700 font-bold block mb-1">
                  Berapa Orang? (Min - Max)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      placeholder="Min (4)"
                      value={minCapacity}
                      onChange={(e) => setMinCapacity(e.target.value)}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-2.5 pr-8 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-sand-500 font-bold pointer-events-none">
                      Org
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      placeholder="Max (10)"
                      value={maxCapacity}
                      onChange={(e) => setMaxCapacity(e.target.value)}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-2.5 pr-8 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-sand-500 font-bold pointer-events-none">
                      Org
                    </span>
                  </div>
                </div>
              </div>

              {/* Range Kamar Tidur */}
              <div>
                <label className="text-xs text-sand-700 font-bold block mb-1">
                  Jumlah Kamar Tidur? (Min - Max)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      placeholder="Min (2)"
                      value={minBedrooms}
                      onChange={(e) => setMinBedrooms(e.target.value)}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-2.5 pr-8 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-sand-500 font-bold pointer-events-none">
                      Kmr
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      placeholder="Max (4)"
                      value={maxBedrooms}
                      onChange={(e) => setMaxBedrooms(e.target.value)}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-2.5 pr-8 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-sand-500 font-bold pointer-events-none">
                      Kmr
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STEP 4: RANGE BUDGET HARGA SEWA */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-black uppercase tracking-wider text-sand-900 block">
              <i className="fa-solid fa-tag text-brand-700 mr-1.5"></i> 4. Budget Sewa / Malam (Opsional)
            </label>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-sand-400 font-bold">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Min (500.000)"
                  value={minPriceDisplay}
                  onChange={handleMinPriceChange}
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-8 pr-2.5 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>

              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-sand-400 font-bold">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Max (2.500.000)"
                  value={maxPriceDisplay}
                  onChange={handleMaxPriceChange}
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-8 pr-2.5 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>
          </div>

          {/* STEP 5: PILIHAN FASILITAS DI LANDING PAGE (DISAMAKAN PERSIS HALAMAN UTAMA) */}
          <div className="pt-3 border-t border-sand-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-black text-sand-900 uppercase tracking-wider">
                  <i className="fa-solid fa-check-double text-emerald-600 mr-1"></i> 
                  Fasilitas Favorit (Bisa Multi-Pilih):
                </span>
                {selectedFacilities.length > 0 && (
                  <span className="text-xs bg-amber-400 text-brand-950 font-black px-2.5 py-0.5 rounded-full border border-amber-500 shadow-xs">
                    {selectedFacilities.length} dipilih
                  </span>
                )}
              </div>
              {selectedFacilities.length > 0 && (
                <button 
                  type="button"
                  onClick={() => setSelectedFacilities([])}
                  className="text-xs text-terracotta-600 hover:text-terracotta-700 font-bold hover:underline"
                >
                  Hapus Centang Fasilitas
                </button>
              )}
            </div>

            {/* FASILITAS FAVORIT + SEMUA YANG SEDANG TERPILIH (CHIPS AKTIF KUNING CERAH) */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {visibleFacilities.map(fac => {
                const isSelected = selectedFacilities.includes(fac.id);
                const count = getFacilityCount(fac.id);
                return (
                  <button
                    key={fac.id}
                    type="button"
                    onClick={() => {
                      toggleFacility(fac.id);
                      setShowFacilityReminder(false);
                    }}
                    className={`px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 border-2 ${
                      isSelected 
                        ? 'bg-amber-400 text-brand-950 border-amber-500 font-black shadow-sm scale-105' 
                        : 'bg-sand-50 text-sand-800 border-sand-200 hover:bg-sand-100'
                    }`}
                  >
                    <i className={`fa-solid ${isSelected ? 'fa-square-check text-brand-950' : (fac.icon || 'fa-tag')} text-xs ${!isSelected ? 'text-emerald-700' : ''}`}></i>
                    <span>{fac.label}</span>
                    {count > 0 && (
                      <span className={`text-[10px] font-bold ${isSelected ? 'text-brand-950/80' : 'text-sand-400'}`}>
                        ({count})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* BARIS TERPISAH KHUSUS BUTTON AKSI: WA (KIRI) & SEMUA FILTER (KANAN) - PERSIS HALAMAN UTAMA */}
            <div className="pt-3 border-t border-sand-100 grid grid-cols-2 gap-2.5 sm:flex sm:justify-between sm:items-center">
              {/* KIRI: Kirim Hasil ke WA */}
              <button
                type="button"
                onClick={handleSendToWA}
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold py-2.5 px-3.5 rounded-2xl shadow-sm transition flex items-center justify-center gap-2 text-xs sm:text-sm border border-emerald-700"
                title="Kirim kriteria filter langsung ke WhatsApp CS Sekala Villa"
              >
                <i className="fa-brands fa-whatsapp text-base text-white"></i>
                <span className="truncate">Kirim Hasil ke WA</span>
              </button>

              {/* KANAN: Buka Popup Semua Filter Berdasarkan Kategori */}
              <button
                type="button"
                onClick={() => {
                  setFacilitySearchQuery('');
                  setSelectedFacilityCategory('all');
                  setShowFacilityModal(true);
                  setShowFacilityReminder(false);
                }}
                className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 active:scale-95 text-brand-950 font-black py-2.5 px-3.5 rounded-2xl shadow-sm transition flex items-center justify-center gap-2 text-xs sm:text-sm border-2 border-amber-500"
                title="Buka popup semua filter fasilitas lengkap berdasarkan kategori"
              >
                <i className="fa-solid fa-sliders text-xs"></i>
                <span className="truncate">Semua Filter</span>
                <span className="bg-white text-brand-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                  {liveCount} Villa
                </span>
              </button>
            </div>

            {/* TOMBOL UTAMA BUKA KATALOG (BESAR & JELAS) */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-300 active:scale-[0.99] text-brand-950 font-black text-sm sm:text-base py-3 sm:py-3.5 px-6 rounded-2xl border-2 border-amber-500 shadow-lg transition-all flex items-center justify-center gap-2.5"
              >
                <i className="fa-solid fa-compass text-sm"></i>
                <span>Buka Katalog Unit ({liveCount} Villa Siap Booking)</span>
                <i className="fa-solid fa-arrow-right text-xs"></i>
              </button>
            </div>
          </div>

          {/* NOTE & LIVE COUNT — di bawah tombol aksi, mencolok */}
          {villas.length > 0 && (
            <div className={`rounded-2xl p-3 flex items-center justify-between gap-2 border-2 ${liveCount > 0 ? 'bg-emerald-50 border-emerald-300' : 'bg-terracotta-50 border-terracotta-300'}`}>
              <div className="flex items-start gap-2 flex-1">
                <i className={`fa-solid mt-0.5 text-sm ${liveCount > 0 ? 'fa-circle-check text-emerald-600' : 'fa-circle-exclamation text-terracotta-600'}`}></i>
                <span className="text-xs font-bold text-sand-900">
                  {liveCount > 0
                    ? <>Ditemukan <strong className="text-emerald-700">{liveCount} villa</strong> sesuai pilihan Anda — klik <em>Buka Katalog</em> untuk melihat!</>
                    : <>Belum ada villa yang cocok. <span className="text-terracotta-700">Coba ubah harga, kapasitas, atau lokasi</span> agar pilihan lebih banyak.</>
                  }
                </span>
              </div>
              <span className={`font-black text-lg shrink-0 ${liveCount > 0 ? 'text-emerald-600' : 'text-terracotta-600'}`}>
                {liveCount}
              </span>
            </div>
          )}

          {/* POPUP — jika sudah pernah diingatkan pilih fasilitas & masih kosong → kasih opsi lewati */}
          {showFacilityReminder && selectedFacilities.length === 0 && !showFacilityModal && (
            <div className="p-3 bg-amber-50 border-2 border-amber-400 rounded-2xl text-sm text-brand-950 flex items-center gap-3">
              <i className="fa-solid fa-lightbulb text-amber-500 shrink-0"></i>
              <span className="flex-1 text-xs font-bold">Belum pilih fasilitas — atau langsung buka katalog?</span>
              <button
                type="button"
                onClick={() => {
                  setShowFacilityReminder(false);
                  onComplete({
                    location: destination === 'tawangmangu' ? 'Tawangmangu' : destination === 'yogyakarta' ? 'Yogyakarta' : 'all',
                    subLocation: subLocations.join(', '),
                    subLocations: subLocations,
                    propertyType: propertyType,
                    capacity: parseInt(minCapacity) || 0,
                    maxCapacity: parseInt(maxCapacity) || 0,
                    bedrooms: parseInt(minBedrooms) || 0,
                    maxBedrooms: parseInt(maxBedrooms) || 0,
                    minPrice: getRawNumber(minPriceDisplay),
                    maxPrice: getRawNumber(maxPriceDisplay),
                    facilities: []
                  });
                }}
                className="bg-amber-400 text-brand-950 font-black text-xs px-3 py-1.5 rounded-xl border border-amber-500 hover:bg-amber-300 transition shrink-0 active:scale-95"
              >
                Lewati →
              </button>
            </div>
          )}

              </form>
            </div>
          </div>
        )}

        {/* 3 VALUE UNGGULAN SEKALA VILLA (TRUST BADGES) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mt-4 sm:mt-6">
          <div className="bg-white border border-sand-200 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <i className="fa-solid fa-location-crosshairs text-xs sm:text-sm"></i>
            </span>
            <div>
              <strong className="text-xs text-brand-900 block">Free Antar Survey Villa</strong>
              <span className="text-[10px] text-sand-500">Bisa cek villa langsung ke lokasi bersama tim Sekala</span>
            </div>
          </div>

          <div className="bg-white border border-sand-200 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-brand-900 flex items-center justify-center shrink-0">
              <i className="fa-solid fa-fire-burner text-xs sm:text-sm"></i>
            </span>
            <div>
              <strong className="text-xs text-brand-900 block">Bonus Alat BBQ Portable</strong>
              <span className="text-[10px] text-sand-500">Peminjaman alat panggangan siap pakai selama menginap</span>
            </div>
          </div>

          <div className="bg-white border border-sand-200 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <span className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <i className="fa-solid fa-shield-check text-xs sm:text-sm"></i>
            </span>
            <div>
              <strong className="text-xs text-brand-900 block">100% Host Terverifikasi</strong>
              <span className="text-[10px] text-sand-500">Harga langsung tanpa mark-up liar & jaminan kebersihan</span>
            </div>
          </div>
        </div>

      </main>

      {/* FOOTER GATEWAY */}
      <footer className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-4 text-center text-xs text-sand-600 border-t border-sand-200 bg-white/50 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>&copy; 2026 Sekala Villa Management. Tawangmangu & Yogyakarta.</span>
        <a 
          href={`https://wa.me/${waPhone}?text=Halo%20Admin%20Sekala%20Villa,%20mau%20konsultasi%20rekomendasi%20villa`}
          target="_blank"
          rel="noreferrer"
          className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1.5"
        >
          <i className="fa-brands fa-whatsapp text-sm text-emerald-600"></i> Butuh Rekomendasi Cepat? Chat CS WA
        </a>
      </footer>

      {/* POPUP MODAL PILIH DAERAH (MULTI-SELECT CHECKBOX) */}
      {showLocationModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowLocationModal(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-sand-200 space-y-4 max-h-[85vh] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-sand-200">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-400 text-brand-950 border border-amber-500 flex items-center justify-center text-xs shadow-xs font-black">
                  <i className="fa-solid fa-map-location-dot"></i>
                </span>
                <div>
                  <h3 className="font-serif font-bold text-base text-brand-900 leading-tight">
                    {destination === 'tawangmangu' 
                      ? 'Pilih Area Tawangmangu' 
                      : destination === 'yogyakarta'
                        ? 'Pilih Area Yogyakarta'
                        : '1. Wajib Pilih Lokasi Terlebih Dahulu'}
                  </h3>
                  <span className="text-xs text-sand-500 font-medium">
                    {destination && destination !== 'all' 
                      ? 'Bisa pilih lebih dari 1 area sekaligus' 
                      : 'Pilih kota tujuan Anda sebelum memilih fasilitas'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationModal(false)}
                className="w-8 h-8 rounded-full bg-sand-100 hover:bg-sand-200 text-sand-800 flex items-center justify-center transition"
              >
                <i className="fa-solid fa-xmark text-sm"></i>
              </button>
            </div>

            {/* Input Search Daerah */}
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400 text-xs"></i>
              <input
                type="text"
                placeholder={
                  destination === 'tawangmangu'
                    ? 'Ketik nama area (misal: Sekipan, Pancot, Blumbang)...'
                    : destination === 'yogyakarta'
                      ? 'Ketik nama area (misal: Kaliurang, Sleman, Malioboro)...'
                      : 'Ketik nama destinasi...'
                }
                value={searchLocationQuery}
                onChange={(e) => setSearchLocationQuery(e.target.value)}
                className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm font-semibold text-sand-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Daftar Pilihan Daerah (Multi-select) */}
            <div className="space-y-2 overflow-y-auto max-h-60 pr-1">
              {filteredLocations.map(loc => {
                const isSelected = (!destination || destination === 'all')
                  ? destination === loc.id 
                  : (loc.id === '' ? subLocations.length === 0 : subLocations.includes(loc.id));

                return (
                  <button
                    key={loc.name}
                    type="button"
                    onClick={() => {
                      if (!destination || destination === 'all') {
                        setDestination(loc.id);
                        setSubLocations([]);
                        setShowLocationModal(false);
                      } else {
                        toggleArea(loc.id);
                      }
                    }}
                    className={`w-full p-3 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      isSelected 
                        ? 'bg-amber-400 text-brand-950 border-amber-500 shadow-sm font-bold' 
                        : 'bg-sand-50 hover:bg-sand-100 text-sand-900 border-sand-200 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">
                        {loc.icon || (loc.id === 'tawangmangu' ? '🏔️' : loc.id === 'yogyakarta' ? '🏛️' : '🗺️')}
                      </span>
                      <div>
                        <strong className="text-xs sm:text-sm block leading-tight">{loc.name}</strong>
                        <span className={`text-[10px] sm:text-[11px] block ${isSelected ? 'text-brand-900 font-semibold' : 'text-sand-500'}`}>
                          {loc.desc}
                        </span>
                      </div>
                    </div>
                    <i className={`fa-solid ${isSelected ? 'fa-square-check text-brand-950' : 'fa-square text-sand-300'} text-lg`}></i>
                  </button>
                );
              })}
            </div>

            {/* Modal Footer dengan Aksi Terapkan */}
            {destination && destination !== 'all' && (
              <div className="pt-3 border-t border-sand-200 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSubLocations([])}
                  className="text-xs text-terracotta-600 hover:text-terracotta-700 font-bold px-3 py-2 rounded-xl hover:bg-sand-100 transition"
                >
                  Reset / Pilih Semua
                </button>
                <button
                  type="button"
                  onClick={() => setShowLocationModal(false)}
                  className="bg-amber-400 hover:bg-amber-300 text-brand-950 border border-amber-500 font-black text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-sm transition"
                >
                  Terapkan ({subLocations.length > 0 ? `${subLocations.length} Area` : 'Semua Area'})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* POPUP MODAL PILIH SEMUA FASILITAS (DISAMAKAN PERSIS HALAMAN UTAMA) */}
      {showFacilityModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowFacilityModal(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-sand-200 max-h-[85vh] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="flex items-center justify-between pb-3 border-b border-sand-200">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-brand-900 text-amber-300 flex items-center justify-center text-xs shadow-xs">
                  <i className="fa-solid fa-list-check"></i>
                </span>
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-brand-900 leading-tight flex items-center gap-2">
                    <span>Pilih Fasilitas Unit</span>
                    <span className="text-xs bg-amber-400 text-brand-950 font-black px-2 py-0.5 rounded-full border border-amber-500 shadow-2xs">
                      {liveCount} Villa Cocok
                    </span>
                  </h3>
                  <span className="text-[11px] text-sand-500">
                    Filter fasilitas berdasarkan kategori atau nama (angka menunjukkan unit tersedia)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFacilityModal(false)}
                className="w-8 h-8 rounded-full bg-sand-100 hover:bg-sand-200 text-sand-800 flex items-center justify-center transition"
              >
                <i className="fa-solid fa-xmark text-sm"></i>
              </button>
            </div>

            {/* Pencarian Fasilitas Cepat */}
            <div className="py-2.5">
              <div className="relative">
                <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400 text-xs"></i>
                <input
                  type="text"
                  placeholder="Ketik cari fasilitas (misal: AC, Dapur, Billiard)..."
                  value={facilitySearchQuery}
                  onChange={(e) => setFacilitySearchQuery(e.target.value)}
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-9 pr-8 py-2 text-xs font-semibold text-sand-900 focus:outline-none focus:ring-1 focus:ring-brand-700 placeholder-sand-400"
                />
                {facilitySearchQuery && (
                  <button
                    type="button"
                    onClick={() => setFacilitySearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sand-400 hover:text-sand-700 text-xs"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                )}
              </div>
            </div>

            {/* TAB VIEW SEMUA KATEGORI FASILITAS */}
            <div className="pb-3 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {FACILITY_CATEGORIES.map(cat => {
                const isActive = selectedFacilityCategory === cat.id;
                const countSelected = cat.id === 'all'
                  ? selectedFacilities.length
                  : selectedFacilities.filter(id => {
                      const f = POPULAR_FACILITIES.find(item => item.id === id);
                      return f && f.category === cat.id;
                    }).length;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedFacilityCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition flex items-center gap-1.5 border-2 shrink-0 ${
                      isActive
                        ? 'bg-amber-400 text-brand-950 border-amber-500 shadow-xs'
                        : 'bg-sand-50 hover:bg-sand-100 text-sand-800 border-sand-200'
                    }`}
                  >
                    <span>{cat.label}</span>
                    {countSelected > 0 && (
                      <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                        isActive ? 'bg-brand-950 text-amber-300' : 'bg-sand-200 text-sand-800'
                      }`}>
                        {countSelected}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* List Fasilitas (Scrollable Grid) */}
            <div className="flex-1 overflow-y-auto pr-1 py-1 space-y-2 max-h-60">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {POPULAR_FACILITIES
                  .filter(f => {
                    if (selectedFacilityCategory !== 'all' && f.category !== selectedFacilityCategory) return false;
                    if (facilitySearchQuery.trim()) {
                      const q = facilitySearchQuery.toLowerCase().trim();
                      return f.label.toLowerCase().includes(q) || (f.category && f.category.toLowerCase().includes(q));
                    }
                    return true;
                  })
                  .map(fac => {
                    const isSelected = selectedFacilities.includes(fac.id);
                    return (
                      <button
                        key={fac.id}
                        type="button"
                        onClick={() => toggleFacility(fac.id)}
                        className={`p-3 rounded-2xl text-xs font-bold text-left transition flex items-center justify-between border-2 ${
                          isSelected 
                            ? 'bg-amber-400 text-brand-950 border-amber-500 shadow-sm font-black' 
                            : 'bg-sand-50 text-sand-800 border-sand-200 hover:bg-sand-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <i className={`fa-solid ${fac.icon || 'fa-tag'} text-sm ${isSelected ? 'text-brand-950' : 'text-emerald-700'}`}></i>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="block leading-tight">{fac.label}</span>
                              <span className={`text-[10px] font-bold ${isSelected ? 'text-brand-950' : 'text-sand-500'}`}>
                                ({getFacilityCount(fac.id)} unit)
                              </span>
                            </div>
                            {fac.category && (
                              <span className={`text-[9px] uppercase tracking-wider block font-semibold ${isSelected ? 'text-brand-900' : 'text-sand-400'}`}>
                                {fac.category}
                              </span>
                            )}
                          </div>
                        </div>
                        <i className={`fa-solid ${isSelected ? 'fa-square-check text-brand-950' : 'fa-square text-sand-300'} text-base`}></i>
                      </button>
                    );
                  })}
              </div>

              {POPULAR_FACILITIES.filter(f => {
                if (selectedFacilityCategory !== 'all' && f.category !== selectedFacilityCategory) return false;
                if (facilitySearchQuery.trim()) {
                  const q = facilitySearchQuery.toLowerCase().trim();
                  return f.label.toLowerCase().includes(q) || (f.category && f.category.toLowerCase().includes(q));
                }
                return true;
              }).length === 0 && (
                <div className="text-center py-8 text-sand-400 text-xs">
                  <i className="fa-solid fa-triangle-exclamation text-xl mb-1 block"></i>
                  Fasilitas "{facilitySearchQuery}" tidak ditemukan.
                </div>
              )}
            </div>

            {/* Footer Modal: Ringkasan & Tombol Terapkan */}
            <div className="pt-3 mt-3 border-t border-sand-200 flex items-center justify-between">
              <div className="text-xs">
                {selectedFacilities.length > 0 ? (
                  <span className="font-black text-brand-900">
                    <strong className="text-brand-950">{selectedFacilities.length}</strong> fasilitas dipilih
                  </span>
                ) : (
                  <span className="text-sand-500 font-semibold">Belum ada fasilitas</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllFacilities}
                  className="text-xs text-brand-900 font-bold hover:underline px-1.5 py-1"
                >
                  Pilih Semua
                </button>
                <span className="text-sand-300">•</span>
                {selectedFacilities.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFacilities}
                    className="text-xs text-terracotta-600 font-bold hover:underline px-1.5 py-1"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowFacilityModal(false)}
                  className="bg-amber-400 hover:bg-amber-300 text-brand-950 font-black text-xs px-5 py-2.5 rounded-xl border border-amber-500 shadow-sm transition active:scale-95"
                >
                  Terapkan ({selectedFacilities.length} Fasilitas)
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* BALON MELAYANG (FLOATING DRAGGABLE LIVE COUNT BALLOON)   */}
      {/* ========================================================= */}
      {!balloonDismissed && !isKeyboardOpen && balloonPos.x >= 0 && (
        <div
          style={{
            position: 'fixed',
            left: `${balloonPos.x}px`,
            top: `${balloonPos.y}px`,
            zIndex: 9999,
            transition: isDragging ? 'none' : 'left 0.2s ease-out, top 0.2s ease-out',
            touchAction: 'none'
          }}
          className="select-none animate-in fade-in zoom-in-95 duration-200"
        >
          <div
            onMouseDown={handleMouseDownBalloon}
            onTouchStart={handleTouchStartBalloon}
            onTouchMove={handleTouchMoveBalloon}
            onTouchEnd={handleTouchEndBalloon}
            className={`group flex items-center gap-2 px-3.5 py-2.5 rounded-full shadow-2xl border-2 transition-transform active:scale-95 cursor-grab active:cursor-grabbing backdrop-blur-md ${
              liveCount > 0
                ? 'bg-brand-900/95 border-amber-400 text-white shadow-brand-900/40 ring-2 ring-amber-400/50'
                : 'bg-stone-900/95 border-terracotta-500 text-stone-200 shadow-stone-900/40'
            }`}
          >
            {/* Titik Ikon Drag */}
            <span className="text-amber-400 text-xs opacity-75 group-hover:opacity-100">
              <i className="fa-solid fa-grip-vertical"></i>
            </span>

            {/* Konten Utama Balon: Klik untuk Langsung Buka Form/Katalog */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (!formModalOpen) {
                  setFormModalOpen(true);
                } else {
                  // Jika form sudah terbuka, submit / buka katalog
                  const fakeEvent = { preventDefault: () => {} };
                  handleSubmit(fakeEvent);
                }
              }}
              className="flex items-center gap-2 cursor-pointer"
              title="Klik untuk melihat villa yang cocok atau ubah kriteria"
            >
              <div className="flex flex-col text-left">
                <span className="text-[9px] uppercase tracking-wider text-amber-300 font-extrabold leading-none">
                  Live Tersedia
                </span>
                <span className="text-xs font-black tracking-tight flex items-center gap-1 mt-0.5">
                  <strong className="text-amber-400 text-sm font-black">{liveCount}</strong> Villa
                  <i className="fa-solid fa-arrow-right text-[10px] text-amber-300"></i>
                </span>
              </div>
            </div>

            {/* Tombol Tutup Mini */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setBalloonDismissed(true);
              }}
              className="w-5 h-5 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center text-[10px] transition ml-1 shrink-0"
              title="Tutup Balon"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}