import React, { useState, useMemo } from 'react';
import { formatRupiah, matchFacility } from '../data/initialData';
import { POPULAR_FACILITIES, FACILITY_CATEGORIES } from './SearchFilter';

export default function SearchFilterPopupModal({
  isOpen,
  onClose,
  filters,
  setFilters,
  onReset,
  settings,
  villas = []
}) {
  // Input State internal yang disinkronkan dengan filters
  const [destination, setDestination] = useState(
    filters.location && filters.location !== 'all'
      ? (filters.location.toLowerCase().includes('tawangmangu') ? 'tawangmangu' : 'yogyakarta')
      : ''
  );

  const [subLocations, setSubLocations] = useState(() => {
    if (Array.isArray(filters.subLocations) && filters.subLocations.length > 0) {
      return filters.subLocations;
    }
    if (filters.subLocation && typeof filters.subLocation === 'string') {
      return filters.subLocation.split(',').map(s => s.trim()).filter(Boolean);
    }
    return [];
  });

  const [propertyType, setPropertyType] = useState(filters.propertyType && filters.propertyType !== 'all' ? filters.propertyType : 'villa');
  const [minCapacity, setMinCapacity] = useState(filters.capacity > 0 ? filters.capacity : '');
  const [maxCapacity, setMaxCapacity] = useState(filters.maxCapacity > 0 ? filters.maxCapacity : '');
  const [minBedrooms, setMinBedrooms] = useState(filters.bedrooms > 0 ? filters.bedrooms : '');
  const [maxBedrooms, setMaxBedrooms] = useState(filters.maxBedrooms > 0 ? filters.maxBedrooms : '');

  // Helper pemisah ribuan titik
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
    filters.minPrice > 0 ? formatNumberWithDots(filters.minPrice) : ''
  );
  const [maxPriceDisplay, setMaxPriceDisplay] = useState(
    filters.budget && filters.budget < 5000000 ? formatNumberWithDots(filters.budget) : ''
  );

  const [selectedFacilities, setSelectedFacilities] = useState(filters.facilities || []);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [searchLocationQuery, setSearchLocationQuery] = useState('');
  const [showFacilityModal, setShowFacilityModal] = useState(false);
  const [facilitySearchQuery, setFacilitySearchQuery] = useState('');
  const [selectedFacilityCategory, setSelectedFacilityCategory] = useState('all');

  const TOP_FACILITIES = useMemo(() => POPULAR_FACILITIES.slice(0, 6), []);
  const visibleFacilities = useMemo(() => {
    const topIds = TOP_FACILITIES.map(f => f.id);
    const extraSelected = POPULAR_FACILITIES.filter(f => selectedFacilities.includes(f.id) && !topIds.includes(f.id));
    return [...TOP_FACILITIES, ...extraSelected];
  }, [selectedFacilities, TOP_FACILITIES]);

  // Hitung live count unit yang cocok
  const liveCount = useMemo(() => {
    const baseMatches = villas.filter(v => {
      if (destination && destination !== 'all') {
        const loc = (v.location || '').toLowerCase();
        const dest = destination === 'tawangmangu' ? 'tawangmangu' : 'yogyakarta';
        if (!loc.includes(dest)) return false;
      }
      if (subLocations.length > 0) {
        const matchAny = subLocations.some(sub => {
          const s = sub.toLowerCase();
          return (v.name||'').toLowerCase().includes(s) || (v.location||'').toLowerCase().includes(s) || (v.subLocation||'').toLowerCase().includes(s) || (v.desc||'').toLowerCase().includes(s);
        });
        if (!matchAny) return false;
      }
      if (propertyType && propertyType !== 'all') {
        if ((v.propertyType || 'villa').toLowerCase() !== propertyType.toLowerCase()) return false;
      }
      const minCap = parseInt(minCapacity) || 0;
      const maxCap = parseInt(maxCapacity) || 0;
      if (minCap > 0 && (v.capacity || 0) < minCap) return false;
      if (maxCap > 0 && (v.capacity || 0) > maxCap) return false;

      const minBed = parseInt(minBedrooms) || 0;
      const maxBed = parseInt(maxBedrooms) || 0;
      if (minBed > 0 && (v.bedrooms || 1) < minBed) return false;
      if (maxBed > 0 && (v.bedrooms || 1) > maxBed) return false;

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

    if (selectedFacilities.length === 0) return baseMatches.length;

    const full = baseMatches.filter(v => {
      const feats = v.features || [];
      return selectedFacilities.every(fac => matchFacility(feats, fac));
    });
    if (full.length > 0) return full.length;

    const partial = baseMatches.filter(v => {
      const feats = v.features || [];
      return selectedFacilities.some(fac => matchFacility(feats, fac));
    });
    return partial.length;
  }, [villas, destination, subLocations, propertyType, minCapacity, maxCapacity, minBedrooms, maxBedrooms, minPriceDisplay, maxPriceDisplay, selectedFacilities]);

  const getFacilityCount = (facilityId) => {
    return villas.filter(v => {
      if (destination && destination !== 'all') {
        const loc = (v.location || '').toLowerCase();
        const dest = destination === 'tawangmangu' ? 'tawangmangu' : 'yogyakarta';
        if (!loc.includes(dest)) return false;
      }
      return matchFacility(v.features, facilityId);
    }).length;
  };

  const handleMinPriceChange = (e) => {
    setMinPriceDisplay(formatNumberWithDots(e.target.value));
  };

  const handleMaxPriceChange = (e) => {
    setMaxPriceDisplay(formatNumberWithDots(e.target.value));
  };

  const toggleFacility = (facilityId) => {
    setSelectedFacilities(prev => {
      const exists = prev.includes(facilityId);
      return exists ? prev.filter(id => id !== facilityId) : [...prev, facilityId];
    });
  };

  const toggleArea = (areaId) => {
    if (!areaId) {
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
    setFilters(prev => ({
      ...prev,
      location: destination === 'tawangmangu' ? 'Tawangmangu' : destination === 'yogyakarta' ? 'Yogyakarta' : 'all',
      subLocation: subLocations.join(', '),
      subLocations: subLocations,
      propertyType: propertyType,
      capacity: parseInt(minCapacity) || 0,
      maxCapacity: parseInt(maxCapacity) || 0,
      bedrooms: parseInt(minBedrooms) || 0,
      maxBedrooms: parseInt(maxBedrooms) || 0,
      minPrice: getRawNumber(minPriceDisplay),
      budget: getRawNumber(maxPriceDisplay) || 5000000,
      facilities: selectedFacilities
    }));
    onClose();
    setTimeout(() => {
      document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  // DAFTAR AREA KHUSUS TAWANGMANGU
  const TAWANGMANGU_AREAS = [
    { id: '', name: 'Semua Area Tawangmangu', desc: 'Tampilkan semua unit di Tawangmangu & Kemuning', icon: '🏔️', keywords: 'semua tawangmangu kemuning' },
    { id: 'Sekipan', name: 'Sekipan', desc: 'Kawasan Wisata Hutan Pinus, Sejuk & Banyak Spot Alam', icon: '🌲', keywords: 'sekipan pinus bukit' },
    { id: 'Tawangmangu Bawah', name: 'Tawangmangu Bawah', desc: 'Akses Mudah, Dekat Jalan Utama & Pasar Wisata', icon: '🏘️', keywords: 'tawangmangu bawah pasar jalan utama' },
    { id: 'Pancot', name: 'Pancot', desc: 'Kawasan Villa Tenang, Asri & Udara Dingin Lereng Lawu', icon: '🏡', keywords: 'pancot kalisoro dingin' },
    { id: 'Blumbang', name: 'Blumbang', desc: 'Dataran Tinggi Lereng Lawu, View Bukit & Ladang Hijau', icon: '⛰️', keywords: 'blumbang tinggi atas bukit' },
    { id: 'Kemuning', name: 'Kemuning / Ngargoyoso', desc: 'Hamparan Kebun Teh, Wisata Jeep Offroad & River Tubing', icon: '🍃', keywords: 'kemuning ngargoyoso teh kebun jeep' },
    { id: 'Grojogan Sewu', name: 'Grojogan Sewu / Kalisoro', desc: 'Dekat Kawasan Air Terjun & Wisata Populer', icon: '🌊', keywords: 'grojogan sewu air terjun kalisoro' },
  ];

  // DAFTAR AREA KHUSUS YOGYAKARTA
  const YOGYAKARTA_AREAS = [
    { id: '', name: 'Semua Area Yogyakarta', desc: 'Tampilkan semua unit di Yogyakarta & Sleman', icon: '🏛️', keywords: 'semua jogja yogyakarta' },
    { id: 'Kaliurang', name: 'Kaliurang & Pakem', desc: 'Lereng Gunung Merapi, Udara Sejuk Dingin & View Merapi', icon: '🌋', keywords: 'kaliurang pakem merapi dingin' },
    { id: 'Sleman', name: 'Sleman', desc: 'Kawasan Asri, Tenang & Dekat Sentra Kuliner Jogja', icon: '🌿', keywords: 'sleman kuliner asri' },
    { id: 'Kota', name: 'Pusat Kota & Malioboro', desc: 'Akses Dekat Stasiun Tugu, Keraton & Pusat Belanja', icon: '🛍️', keywords: 'kota malioboro stasiun tugu keraton' },
    { id: 'Bantul', name: 'Bantul & Prawirotaman', desc: 'Kawasan Artistik, Kafe Estetik & Suasana Santai', icon: '🎨', keywords: 'bantul prawirotaman kafe kasongan' },
    { id: 'Prambanan', name: 'Prambanan & Kalasan', desc: 'Dekat Kompleks Candi Megah & Akses Solo-Jogja', icon: '🛕', keywords: 'prambanan kalasan candi' },
  ];

  const currentAreaList = destination === 'tawangmangu'
    ? TAWANGMANGU_AREAS
    : destination === 'yogyakarta'
      ? YOGYAKARTA_AREAS
      : [];

  const filteredLocations = currentAreaList.filter(l => 
    l.name.toLowerCase().includes(searchLocationQuery.toLowerCase()) || 
    l.desc.toLowerCase().includes(searchLocationQuery.toLowerCase()) ||
    (l.keywords && l.keywords.toLowerCase().includes(searchLocationQuery.toLowerCase()))
  );

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-md flex items-start sm:items-center justify-center p-3 sm:p-5 pt-16 sm:pt-6 pb-20 overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-sand-100 hover:bg-sand-200 text-sand-800 flex items-center justify-center font-bold border border-sand-300 shadow-md transition"
          title="Tutup Form"
        >
          <i className="fa-solid fa-xmark text-sm"></i>
        </button>

        {/* CARD CONTAINER FORM PERSIS LANDING GATEWAY */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 sm:p-8 shadow-2xl border border-sand-200 space-y-5 sm:space-y-6 max-h-[85vh] sm:max-h-[88vh] overflow-y-auto">
          
          {/* HEADER FORM */}
          <div className="flex items-center gap-2.5 pb-3 border-b border-sand-100">
            <span className="w-10 h-10 rounded-2xl bg-brand-900 text-amber-300 flex items-center justify-center text-lg font-black shadow-sm shrink-0">
              <i className="fa-solid fa-sliders"></i>
            </span>
            <div>
              <h3 className="font-serif font-bold text-lg sm:text-xl text-brand-900 leading-tight">
                Sesuaikan Kriteria Villa & Glamping
              </h3>
              <p className="text-xs text-sand-600 mt-0.5">
                Pilih lokasi, kapasitas, kamar, dan fasilitas unit impian Anda
              </p>
            </div>
          </div>

          {/* STEP 1: PILIH LOKASI */}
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
              {destination && (
                <button
                  type="button"
                  onClick={() => {
                    setDestination('');
                    setSubLocations([]);
                  }}
                  className="text-xs text-brand-950 hover:text-brand-900 font-black flex items-center gap-1.5 transition bg-amber-400 hover:bg-amber-300 px-3 py-1.5 rounded-xl border border-amber-500 shadow-2xs active:scale-95"
                >
                  <i className="fa-solid fa-rotate-left text-xs"></i> 
                  <span>Ganti Lokasi</span>
                </button>
              )}
            </div>

            {/* JIKA BELUM PILIH DESTINASI */}
            {(!destination || destination === 'all') && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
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
              </div>
            )}

            {/* JIKA TAWANGMANGU DIPILIH */}
            {destination === 'tawangmangu' && (
              <div className="space-y-2 animate-in fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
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

                {/* TAMPILAN AREA YANG SUDAH DI-SELECT */}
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

            {/* JIKA YOGYAKARTA DIPILIH */}
            {destination === 'yogyakarta' && (
              <div className="space-y-2 animate-in fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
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

          {/* STEP 2: TIPE AKOMODASI (HANYA VILLA & GLAMPING) */}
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

          {/* STEP 3: INPUT RANGE KAPASITAS & KAMAR */}
          <div className="space-y-2">
            <label className="text-xs sm:text-sm font-black uppercase tracking-wider text-sand-900 block">
              <i className="fa-solid fa-users text-brand-700 mr-1.5"></i> 3. Tamu & Kamar Tidur (Ketik Bebas Angka)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-sand-700 font-bold block mb-1">
                  Berapa Jumlah Orang? (Min - Max)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      placeholder="Min (4)"
                      value={minCapacity}
                      onChange={(e) => setMinCapacity(e.target.value)}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-2.5 pr-8 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-2.5 pr-8 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-sand-500 font-bold pointer-events-none">
                      Org
                    </span>
                  </div>
                </div>
              </div>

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
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-2.5 pr-8 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-2.5 pr-8 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-sand-500 font-bold pointer-events-none">
                      Kmr
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STEP 4: BUDGET HARGA SEWA */}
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
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-8 pr-2.5 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-8 pr-2.5 py-1.5 sm:py-2 text-xs sm:text-sm text-sand-900 font-bold placeholder-sand-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          </div>

          {/* STEP 5: FASILITAS */}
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
                  Hapus Centang
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {visibleFacilities.map(fac => {
                const isSelected = selectedFacilities.includes(fac.id);
                const count = getFacilityCount(fac.id);
                return (
                  <button
                    key={fac.id}
                    type="button"
                    onClick={() => toggleFacility(fac.id)}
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

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFacilitySearchQuery('');
                  setSelectedFacilityCategory('all');
                  setShowFacilityModal(true);
                }}
                className="bg-sand-100 hover:bg-sand-200 text-sand-800 font-bold text-xs px-3 py-1.5 rounded-xl border border-sand-300 transition flex items-center gap-1.5"
              >
                <i className="fa-solid fa-sliders text-xs"></i>
                <span>Lihat Semua Fasilitas Lainnya ({POPULAR_FACILITIES.length})</span>
              </button>
            </div>

            {/* TOMBOL UTAMA TERAPKAN FILTER */}
            <div className="pt-3">
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-300 active:scale-[0.99] text-brand-950 font-black text-sm sm:text-base py-3 sm:py-3.5 px-6 rounded-2xl border-2 border-amber-500 shadow-lg transition-all flex items-center justify-center gap-2.5"
              >
                <i className="fa-solid fa-compass text-sm"></i>
                <span>Terapkan Filter ({liveCount} Villa Cocok)</span>
                <i className="fa-solid fa-arrow-right text-xs"></i>
              </button>
            </div>
          </div>

        </form>
      </div>

      {/* POPUP MODAL PILIH AREA WISATA */}
      {showLocationModal && (
        <div 
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowLocationModal(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-sand-200 space-y-4 max-h-[85vh] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-sand-200">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-400 text-brand-950 flex items-center justify-center text-xs shadow-xs font-black">
                  <i className="fa-solid fa-location-dot"></i>
                </span>
                <div>
                  <h3 className="font-serif font-bold text-base text-brand-900 leading-tight">
                    {destination === 'tawangmangu' ? 'Pilih Area Tawangmangu' : 'Pilih Area Yogyakarta'}
                  </h3>
                  <span className="text-xs text-sand-500 font-medium">
                    Bisa pilih lebih dari 1 area sekaligus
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

            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400 text-xs"></i>
              <input
                type="text"
                placeholder={destination === 'tawangmangu' ? 'Ketik nama area (misal: Sekipan, Pancot)...' : 'Ketik nama area (misal: Kaliurang, Sleman)...'}
                value={searchLocationQuery}
                onChange={(e) => setSearchLocationQuery(e.target.value)}
                className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm font-semibold text-sand-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="space-y-2 overflow-y-auto max-h-60 pr-1">
              {filteredLocations.map(loc => {
                const isSelected = loc.id === '' ? subLocations.length === 0 : subLocations.includes(loc.id);
                return (
                  <button
                    key={loc.name}
                    type="button"
                    onClick={() => toggleArea(loc.id)}
                    className={`w-full p-3 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      isSelected 
                        ? 'bg-amber-400 text-brand-950 border-amber-500 shadow-sm font-bold' 
                        : 'bg-sand-50 hover:bg-sand-100 text-sand-900 border-sand-200 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{loc.icon || '📍'}</span>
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
          </div>
        </div>
      )}

      {/* POPUP MODAL SEMUA FASILITAS */}
      {showFacilityModal && (
        <div 
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowFacilityModal(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-sand-200 max-h-[85vh] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-sand-200">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-brand-900 text-amber-300 flex items-center justify-center text-xs shadow-xs">
                  <i className="fa-solid fa-list-check"></i>
                </span>
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-brand-900 leading-tight">
                    Pilih Fasilitas Lengkap
                  </h3>
                  <span className="text-[11px] text-sand-500">
                    Filter fasilitas berdasarkan kategori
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
              </div>
            </div>

            <div className="pb-3 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {FACILITY_CATEGORIES.map(cat => {
                const isActive = selectedFacilityCategory === cat.id;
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
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto pr-1 py-1 space-y-2 max-h-60">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {POPULAR_FACILITIES
                  .filter(f => {
                    if (selectedFacilityCategory !== 'all' && f.category !== selectedFacilityCategory) return false;
                    if (facilitySearchQuery.trim()) {
                      const q = facilitySearchQuery.toLowerCase().trim();
                      return f.label.toLowerCase().includes(q);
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
                          <span className="text-xs font-bold">{fac.label}</span>
                        </div>
                        <i className={`fa-solid ${isSelected ? 'fa-square-check text-brand-950' : 'fa-square text-sand-300'} text-base`}></i>
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="pt-3 border-t border-sand-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSelectedFacilities([])}
                className="text-xs text-terracotta-600 font-bold hover:underline"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowFacilityModal(false)}
                className="bg-amber-400 hover:bg-amber-300 text-brand-950 font-black text-xs px-5 py-2.5 rounded-xl border border-amber-500 shadow-sm transition"
              >
                Terapkan ({selectedFacilities.length} Fasilitas)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
