import React, { useState, useEffect, useMemo } from 'react';
import { villaApi } from './services/api';
import { storage } from './services/storage';
import { matchFacility, matchVillaSearch } from './data/initialData';
import Header from './components/Header';
import BannerSlider from './components/BannerSlider';
import SearchFilter from './components/SearchFilter';
import VillaCard from './components/VillaCard';
import VillaDetailModal from './components/VillaDetailModal';
import AddonsSection from './components/AddonsSection';
import ArticlesSection from './components/ArticlesSection';
import ArticleDetailModal from './components/ArticleDetailModal';
import LocationSelectModal from './components/LocationSelectModal';
import PromoModal from './components/PromoModal';
import MobileBottomNav from './components/MobileBottomNav';
import Footer from './components/Footer';
import AdminDashboard from './pages/AdminDashboard';
import RegionCatalogPage from './pages/RegionCatalogPage';
import ArticlePage from './pages/ArticlePage';
import LandingGateway from './pages/LandingGateway';

export default function App() {
  const checkIsAdminURL = () => {
    return (
      window.location.hash === '#admin' ||
      window.location.search.includes('admin') ||
      window.location.pathname.endsWith('/admin')
    );
  };

  const getArticleSlugFromURL = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get('article');
  };

  const checkHasEnteredSite = () => {
    // Lewati hanya jika membuka halaman admin atau artikel spesifik
    if (checkIsAdminURL() || getArticleSlugFromURL()) return true;
    return false; // Selalu tampilkan landing gateway terlebih dahulu saat masuk
  };

  const [view, setView] = useState(checkIsAdminURL() ? 'admin' : 'site');
  const [showLandingGateway, setShowLandingGateway] = useState(!checkHasEnteredSite());
  const [currentArticleSlug, setCurrentArticleSlug] = useState(getArticleSlugFromURL());
  // State Halaman Daerah (New Page): { active: boolean, regionId: 'tawangmangu' }
  const [regionPage, setRegionPage] = useState({
    active: false,
    regionId: 'tawangmangu'
  });

  const [banners, setBanners] = useState(storage.getBanners());
  const [villas, setVillas] = useState([]);
  const [regions, setRegions] = useState(storage.getRegions());
  const [articles, setArticles] = useState(storage.getArticles());
  const [loadingVillas, setLoadingVillas] = useState(true);
  const [settings, setSettings] = useState(storage.getSettings());

  const [selectedVilla, setSelectedVilla] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [gridCols, setGridCols] = useState(2); // 1 | 2 kolom katalog
  const [autoOpenFilterModal, setAutoOpenFilterModal] = useState(false);

  const [filters, setFilters] = useState({
    propertyType: 'all', // 'all' | 'villa' | 'glamping'
    location: 'all',
    subLocation: '', // Sekipan, Pancot, Blumbang, Kemuning, Kaliurang, dll
    subLocations: [], // Multi-select array area (e.g. ['Sekipan', 'Pancot'])
    category: 'all',
    capacity: 0, // Min kapasitas orang
    maxCapacity: 0, // Max kapasitas orang
    bedrooms: 0, // Min kamar tidur
    maxBedrooms: 0, // Max kamar tidur
    minPrice: 0,
    budget: 5000000,
    facilities: [], // multi-select fasilitas
    search: '',
    checkInDate: '' // Tanggal rencana menginap (opsional)
  });

  // Listener URL Routing (#admin, ?article=slug) & Browser Back Button ke Landing Page
  useEffect(() => {
    // Tandai initial landing gateway jika dibuka
    if (showLandingGateway) {
      try {
        window.history.replaceState({ screen: 'gateway' }, '', window.location.pathname);
      } catch {}
    }

    const handleUrlChange = (e) => {
      const artSlug = getArticleSlugFromURL();
      setCurrentArticleSlug(artSlug);

      if (checkIsAdminURL()) {
        setView('admin');
        setRegionPage(prev => ({ ...prev, active: false }));
      } else {
        setView('site');
        // Jika tombol Back HP / Browser ditekan (popstate tanpa hash section) dan kembali ke state gateway
        const isSectionHash = window.location.hash && window.location.hash !== '#admin';
        if (e?.type === 'popstate' && !isSectionHash && !checkIsAdminURL() && !artSlug && (!e?.state || e?.state?.screen === 'gateway')) {
          setShowLandingGateway(true);
          setLocationModalOpen(false);
          setRegionPage(prev => ({ ...prev, active: false }));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };
    window.addEventListener('hashchange', handleUrlChange);
    window.addEventListener('popstate', handleUrlChange);
    return () => {
      window.removeEventListener('hashchange', handleUrlChange);
      window.removeEventListener('popstate', handleUrlChange);
    };
  }, [showLandingGateway]);

  // Fetch Banners, Settings, Regions di awal
  useEffect(() => {
    async function loadMeta() {
      try {
        const [b, s] = await Promise.all([
          villaApi.getBanners(),
          villaApi.getSettings()
        ]);
        if (b && b.length) setBanners(b);
        if (s) setSettings(s);
        setRegions(storage.getRegions());
      } catch (err) {
        console.error('Error loading meta:', err);
      }
    }
    loadMeta();
  }, []);

  // Fetch Data Unit setiap kali Filter berubah (Real-time & instan)
  useEffect(() => {
    let isMounted = true;
    async function loadVillas() {
      // Hanya aktifkan spinner jika memanggil remote API VPS agar pencarian lokal real-time tanpa flicker
      if (villaApi.isConfigured()) {
        setLoadingVillas(true);
      }
      try {
        const data = await villaApi.getVillas(filters);
        if (isMounted) setVillas(data);
      } catch (err) {
        console.error('Error loading villas from API:', err);
      } finally {
        if (isMounted) setLoadingVillas(false);
      }
    }

    loadVillas();
    return () => { isMounted = false; };
  }, [filters]);

  const reloadData = async () => {
    setLoadingVillas(true);
    try {
      const data = await villaApi.getVillas(filters);
      setVillas(data);
      const b = await villaApi.getBanners();
      setBanners(b);
      const s = await villaApi.getSettings();
      setSettings(s);
      const r = await villaApi.getRegions();
      setRegions(r);
      const a = await villaApi.getArticles();
      setArticles(a);
    } catch (err) {
      console.warn('Gagal reload data dari API:', err);
    } finally {
      setLoadingVillas(false);
    }
  };

  // Popup memilih lokasi lama dinonaktifkan karena alur baru sudah langsung memilih lokasi di Landing Page
  useEffect(() => {
    setLocationModalOpen(false);
  }, [showLandingGateway, filters.location]);

  const handleResetFilters = () => {
    setFilters({
      propertyType: 'all',
      location: 'all',
      subLocation: '',
      subLocations: [],
      category: 'all',
      capacity: 0,
      maxCapacity: 0,
      bedrooms: 0,
      maxBedrooms: 0,
      minPrice: 0,
      budget: 5000000,
      facilities: [],
      search: '',
      checkInDate: ''
    });
  };

  const handleFilterLocation = (loc) => {
    handleResetFilters();
    setFilters(prev => ({ ...prev, location: loc }));
    document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBackToSite = () => {
    if (window.location.hash === '#admin') {
      window.location.hash = '';
    } else if (window.location.search.includes('admin')) {
      window.history.pushState(null, '', window.location.pathname);
    }
    setView('site');
    setRegionPage(prev => ({ ...prev, active: false }));
  };

  // BUKA HALAMAN BARU BERDASARKAN DAERAH (Langsung menampilkan Villa & Glamping)
  const handleOpenRegionPage = (regionId) => {
    setRegionPage({
      active: true,
      regionId
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseRegionPage = () => {
    setRegionPage(prev => ({ ...prev, active: false }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter unit yang tampil di homepage
  const displayVillas = useMemo(() => {
    const filtered = villas.filter(v => {
      // 1. Search text & Nomor Katalog Cerdas (Real-time)
      if (filters.search && !matchVillaSearch(v, filters.search)) {
        return false;
      }
      // 2. Property type
      if (filters.propertyType !== 'all') {
        const pType = (v.propertyType || 'villa').toLowerCase();
        if (pType !== filters.propertyType.toLowerCase()) return false;
      }
      // 3. Location
      if (filters.location !== 'all') {
        const loc = (v.location || '').toLowerCase();
        if (!loc.includes(filters.location.toLowerCase())) return false;
      }
      // 3B. Sub-location (Sekipan, Pancot, Blumbang, Kemuning, Kaliurang, dll) - Multi-select
      const activeSubLocs = (filters.subLocations && filters.subLocations.length > 0)
        ? filters.subLocations
        : (filters.subLocation ? filters.subLocation.split(',').map(s => s.trim()).filter(Boolean) : []);

      if (activeSubLocs.length > 0) {
        const matchAnySubLoc = activeSubLocs.some(subLoc => {
          const sub = subLoc.toLowerCase().trim();
          const matchName = (v.name || '').toLowerCase().includes(sub);
          const matchDesc = (v.desc || '').toLowerCase().includes(sub);
          const matchLoc = (v.location || '').toLowerCase().includes(sub);
          const matchSub = (v.subLocation || '').toLowerCase().includes(sub);
          return matchName || matchDesc || matchLoc || matchSub;
        });
        if (!matchAnySubLoc) return false;
      }
      // 4. Category
      if (filters.category && filters.category !== 'all') {
        if ((v.category || 'Standard') !== filters.category) return false;
      }
      // 5. Capacity (range orang: min kapasitas & max kapasitas)
      if (filters.capacity && filters.capacity > 0) {
        if ((v.capacity || 0) < filters.capacity) return false;
      }
      if (filters.maxCapacity && filters.maxCapacity > 0) {
        // Jika tamu mencari maksimal kapasitas (misal: rombongan maks 10 orang),
        // kita berikan toleransi fleksibel agar villa berkapasitas pas atau sedikit di atasnya tetap tampil
        if ((v.capacity || 0) > filters.maxCapacity) return false;
      }
      // 5B. Bedrooms (range kamar tidur: min & max kamar)
      if (filters.bedrooms && filters.bedrooms > 0) {
        if ((v.bedrooms || 1) < filters.bedrooms) return false;
      }
      if (filters.maxBedrooms && filters.maxBedrooms > 0) {
        if ((v.bedrooms || 1) > filters.maxBedrooms) return false;
      }
      // 6. Range Harga: Fleksibel dengan toleransi harga mendekati (±15% atau 150rb)
      // Jika tamu mencari minPrice (misal 1jt), unit yang harganya mendekati (misal 850rb - 900rb) tetap dimasukkan
      if (filters.minPrice && filters.minPrice > 0) {
        const minTolerance = Math.min(filters.minPrice * 0.15, 200000); // toleransi 15% atau maks 200rb
        const effectiveMin = Math.max(0, filters.minPrice - minTolerance);
        if ((v.price || 0) < effectiveMin) return false;
      }
      // Jika tamu mencari batas maksimal budget (misal 1jt), unit yang sedikit di atasnya (misal 1.1jt) atau di bawahnya tetap masuk
      if (filters.budget && filters.budget > 0) {
        const maxTolerance = Math.min(filters.budget * 0.15, 250000); // toleransi 15% atau maks 250rb
        const effectiveMax = filters.budget + maxTolerance;
        if ((v.price || 0) > effectiveMax) return false;
      }
      return true;
    });

    // 7. Multi-select Facilities (Smart Matching: 100% match didahulukan, jika tidak ada tampilkan yang paling banyak cocok)
    if (filters.facilities && Array.isArray(filters.facilities) && filters.facilities.length > 0) {
      const fullMatches = filtered.filter(v => {
        const itemFeatures = v.features || [];
        return filters.facilities.every(selectedFac => matchFacility(itemFeatures, selectedFac));
      });

      if (fullMatches.length > 0) {
        return fullMatches;
      }

      // Fallback: Tampilkan unit yang memiliki minimal 1 fasilitas cocok, diurutkan terbanyak
      return filtered
        .map(v => {
          const itemFeatures = v.features || [];
          const count = filters.facilities.filter(selectedFac => matchFacility(itemFeatures, selectedFac)).length;
          return { villa: v, matchCount: count };
        })
        .filter(item => item.matchCount > 0)
        .sort((a, b) => b.matchCount - a.matchCount)
        .map(item => item.villa);
    }

    return filtered;
  }, [villas, filters]);

  // Judul dinamis katalog sesuai tipe yang dipilih
  const getCatalogHeading = () => {
    switch(filters.propertyType) {
      case 'villa': return 'Katalog Unit Villa';
      case 'glamping': return 'Katalog Glamping';
      default: return 'Katalog Semua Unit Pilihan Sekala';
    }
  };

  // 1. TAMPILKAN DASHBOARD ADMIN
  if (view === 'admin') {
    return (
      <AdminDashboard 
        onBackToSite={handleBackToSite} 
        onDataChanged={reloadData}
      />
    );
  }

  // Mundur ke Landing Gateway
  const handleOpenLandingGateway = () => {
    setShowLandingGateway(true);
    setLocationModalOpen(false);
    setSelectedVilla(null);
    setRegionPage(prev => ({ ...prev, active: false }));
    try {
      window.history.pushState({ screen: 'gateway' }, '', window.location.pathname);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 1A. TAMPILKAN LANDING GATEWAY INTERAKTIF (SEBELUM MASUK HALAMAN UTAMA)
  if (showLandingGateway && !currentArticleSlug && !regionPage.active) {
    return (
      <LandingGateway
        settings={settings}
        villas={villas}
        regions={regions}
        onSelectLocation={(chosenLoc) => {
          handleResetFilters();
          setFilters(prev => ({
            ...prev,
            location: chosenLoc,
            subLocation: '',
            subLocations: []
          }));
          sessionStorage.setItem('SEKALA_ENTERED_GATEWAY', 'true');
          try {
            window.history.pushState({ screen: 'homepage' }, '', window.location.pathname);
          } catch {}
          setShowLandingGateway(false);
          // Set autoOpenFilterModal agar popup kriteria langsung muncul di halaman utama
          setAutoOpenFilterModal(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSkip={() => {
          // Ketika melewati landing page tanpa memilih lokasi
          handleResetFilters();
          sessionStorage.setItem('SEKALA_ENTERED_GATEWAY', 'true');
          try {
            window.history.pushState({ screen: 'homepage' }, '', window.location.pathname);
          } catch {}
          setShowLandingGateway(false);
          setAutoOpenFilterModal(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // 1B. TAMPILKAN HALAMAN ARTIKEL SENDIRI (JIKA DIBUKA DI TAB BARU ?article=slug)
  if (currentArticleSlug) {
    const matchedArticle = articles.find(
      a => a.slug === currentArticleSlug || a.id === currentArticleSlug
    ) || articles[0];

    return (
      <ArticlePage
        article={matchedArticle}
        settings={settings}
        onBack={() => {
          window.history.pushState(null, '', window.location.pathname);
          setCurrentArticleSlug(null);
        }}
        onNavigateHome={() => {
          window.history.pushState(null, '', window.location.pathname);
          setCurrentArticleSlug(null);
        }}
      />
    );
  }

  // 2. TAMPILKAN NEW PAGE DAERAH & SUB-MENU (JIKA DIBUKA)
  if (regionPage.active) {
    return (
      <div className="min-h-screen bg-sand-50 text-sand-900 font-sans">
        <Header 
          settings={settings} 
          regions={regions} 
          onOpenRegionPage={handleOpenRegionPage}
          onHomeClick={handleCloseRegionPage}
        />
        <main>
          <RegionCatalogPage
            regionId={regionPage.regionId}
            villas={villas}
            regions={regions}
            onSelectVilla={setSelectedVilla}
            onBack={handleCloseRegionPage}
            onNavigate={(rId) => setRegionPage({ active: true, regionId: rId })}
          />
        </main>
        <Footer />
        <MobileBottomNav settings={settings} />
        {selectedVilla && (
          <VillaDetailModal 
            villa={selectedVilla} 
            settings={settings} 
            onClose={() => setSelectedVilla(null)} 
          />
        )}
      </div>
    );
  }

  // 3. TAMPILKAN HOMEPAGE UTAMA
  return (
    <div className="min-h-screen bg-sand-50 text-sand-900 font-sans">
      {/* Header dengan Sub-menu Katalog Daerah & Tombol Landing Gateway */}
      <Header 
        settings={settings} 
        regions={regions}
        onOpenRegionPage={handleOpenRegionPage}
        onOpenGateway={handleOpenLandingGateway}
        onHomeClick={() => {
          handleResetFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main>
        {/* Banner Slider */}
        <BannerSlider 
          banners={banners} 
          onFilterLocation={handleFilterLocation}
        />

        {/* Pemilih Daerah (New Page) & Tab Kategori */}
        <SearchFilter 
          filters={filters} 
          setFilters={setFilters} 
          onReset={handleResetFilters}
          settings={settings}
          villas={villas}
          onOpenGateway={handleOpenLandingGateway}
          autoOpenFilter={autoOpenFilterModal}
        />

        {/* Katalog Villa */}
        <section id="katalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-3">
            <div>
              <span className="text-terracotta-600 font-bold text-[10px] uppercase tracking-widest block">
                Rekomendasi Terverifikasi
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-900">
                {getCatalogHeading()}
              </h2>
            </div>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Toggle Grid Layout (1 Baris Besar / 2 Baris Ringkas) */}
                <div className="flex items-center bg-sand-100 rounded-xl p-1 border border-sand-200 shrink-0">
                  <button
                    onClick={() => setGridCols(1)}
                    title="Tampilan 1 Baris (Besar)"
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                      gridCols === 1 
                        ? 'bg-brand-900 text-amber-300 shadow' 
                        : 'text-sand-600 hover:text-sand-900'
                    }`}
                  >
                    <i className="fa-solid fa-square text-xs"></i>
                    <span className="text-[11px] font-extrabold">1 Baris (Besar)</span>
                  </button>
                  <button
                    onClick={() => setGridCols(2)}
                    title="Tampilan 2 Baris (Ringkas)"
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                      gridCols === 2 
                        ? 'bg-brand-900 text-amber-300 shadow' 
                        : 'text-sand-600 hover:text-sand-900'
                    }`}
                  >
                    <i className="fa-solid fa-table-cells text-xs"></i>
                    <span className="text-[11px] font-extrabold">2 Baris</span>
                  </button>
                </div>

                {/* Badge Ditemukan Unit (Muncul di kanan toggle pada layar besar) */}
                <span className="hidden lg:inline-flex text-xs font-black bg-amber-400 text-brand-950 border-2 border-amber-500 px-3 py-1.5 rounded-xl shadow-xs shrink-0 whitespace-nowrap">
                  {displayVillas.length} Unit
                </span>
              </div>

              {/* Cari by Nama / No. Katalog (Lebih Besar & Panjang ke Kanan di Mobile) */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64 md:w-72">
                  <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-sand-500 text-xs sm:text-sm pointer-events-none"></i>
                  <input
                    type="text"
                    value={filters.search}
                    onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    placeholder="Cari no. villa / nama (misal: 3, villa no 3)..."
                    className="w-full pl-9 pr-8 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-xl border border-sand-300 bg-white text-sand-900 placeholder-sand-400 shadow-xs focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-300/40"
                  />
                  {filters.search && (
                    <button
                      onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sand-400 hover:text-sand-700 w-5 h-5 flex items-center justify-center rounded-full hover:bg-sand-100"
                    >
                      <i className="fa-solid fa-xmark text-xs"></i>
                    </button>
                  )}
                </div>

                <span className="lg:hidden text-xs font-black bg-amber-400 text-brand-950 border border-amber-500 px-2.5 py-2.5 rounded-xl shadow-xs shrink-0 whitespace-nowrap">
                  {displayVillas.length} Unit
                </span>
              </div>
            </div>
          </div>

          {/* Kondisi Loading vs Konten */}
          {loadingVillas ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-sand-200 p-8 shadow-sm">
              <i className="fa-solid fa-spinner fa-spin text-3xl text-brand-800 mb-3 block"></i>
              <p className="text-xs font-bold text-sand-800">Memuat data unit akomodasi...</p>
            </div>
          ) : displayVillas.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-sand-200 p-6 sm:p-8 shadow-sm">
              <i className="fa-solid fa-building-circle-exclamation text-4xl text-amber-500 mb-3 block"></i>
              <h3 className="text-base sm:text-lg font-serif font-bold text-sand-900">Unit Tidak Ditemukan</h3>
              <p className="text-sand-600 text-xs sm:text-sm mt-1 mb-4 max-w-md mx-auto leading-relaxed">
                Belum ada villa atau glamping yang cocok dengan budget atau kriteria ini. <strong>Silakan coba rubah rentang harga/kamar</strong> atau konsultasikan langsung ke CS kami.
              </p>
              
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button 
                  onClick={() => {
                    const el = document.getElementById('search-filter-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-5 py-2.5 rounded-xl shadow transition flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-sliders text-xs"></i>
                  <span>Rubah Kriteria & Harga</span>
                </button>

                <button 
                  onClick={handleResetFilters}
                  className="bg-sand-100 hover:bg-sand-200 text-sand-800 font-bold text-xs px-4 py-2.5 rounded-xl border border-sand-300 transition"
                >
                  Hapus Filter
                </button>

                {/* Kirim konsultasi ke WA ketika unit tidak ditemukan */}
                <a
                  href={`https://wa.me/${filters.location === 'Yogyakarta' ? (settings?.whatsappPhoneJogja || settings?.whatsappPhone || '6281381669735') : (settings?.whatsappPhoneTawangmangu || settings?.whatsappPhone || '6281381669735')}?text=${encodeURIComponent([
                    'Halo Admin Sekala Villa',
                    `Rekomendasi villa di ${filters.location !== 'all' ? filters.location : 'Tawangmangu & Yogyakarta'}`,
                    `- harga : ${filters.minPrice > 0 ? (filters.budget < 5000000 ? `Rp ${filters.minPrice} - Rp ${filters.budget}` : `Mulai Rp ${filters.minPrice}`) : (filters.budget < 5000000 ? `Maksimal Rp ${filters.budget}` : 'Semua Rentang Harga')}`,
                    `- kapasitas : ${filters.capacity > 0 ? (filters.maxCapacity > 0 ? `${filters.capacity} - ${filters.maxCapacity} orang` : `Min. ${filters.capacity} orang`) : (filters.maxCapacity > 0 ? `Maks. ${filters.maxCapacity} orang` : 'Bebas')}`,
                    `- kamar tidur : ${filters.bedrooms > 0 ? (filters.maxBedrooms > 0 ? `${filters.bedrooms} - ${filters.maxBedrooms} kamar` : `Min. ${filters.bedrooms} kamar`) : (filters.maxBedrooms > 0 ? `Maks. ${filters.maxBedrooms} kamar` : 'Bebas')}`,
                    `- lokasi : ${filters.subLocation ? `${filters.location} (${filters.subLocation})` : (filters.location !== 'all' ? filters.location : 'Semua Lokasi')}`,
                    `- fasilitas : ${filters.facilities && filters.facilities.length > 0 ? filters.facilities.join(', ') : 'Bebas'}`,
                    'Boleh minta rekomendasi alternatif atau promo terbaru?'
                  ].join('\n'))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow transition flex items-center gap-1.5"
                >
                  <i className="fa-brands fa-whatsapp text-sm"></i>
                  <span>Tanya Rekomendasi ke WA</span>
                </a>
              </div>
            </div>
          ) : (
            <div className={`grid gap-3 sm:gap-6 items-start ${
              gridCols === 1 ? 'grid-cols-1' : 'grid-cols-2'
            }`}>
              {displayVillas.map(item => (
                <VillaCard 
                  key={item.id} 
                  villa={item} 
                  checkInDate={filters.checkInDate}
                  isLarge={gridCols === 1}
                  onClick={() => setSelectedVilla(item)} 
                />
              ))}
            </div>
          )}
        </section>

        {/* Add-Ons & Rekomendasi Section */}
        <AddonsSection settings={settings} activeLocation={filters.location} regions={regions} />

        {/* Artikel & Panduan Wisata Section */}
        <ArticlesSection 
          articles={articles} 
          onSelectArticle={setSelectedArticle} 
        />

        {/* FAQ Section */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-900 text-center mb-6">
            Informasi & Pertanyaan Umum
          </h2>
          <div className="space-y-3">
            <details className="bg-white rounded-2xl border border-sand-200 p-4 group">
              <summary className="font-bold text-brand-900 text-xs sm:text-sm cursor-pointer flex justify-between items-center">
                Apa perbedaan Villa, Glamping, dan Homestay di Sekala?
                <i className="fa-solid fa-chevron-down text-xs group-open:rotate-180 transition me-1"></i>
              </summary>
              <p className="text-sand-800 text-xs mt-2 leading-relaxed">
                <strong>Villa:</strong> Hunian privat eksklusif dengan kolam renang pribadi dan karaoke.<br/>
                <strong>Glamping:</strong> Pengalaman berkemah mewah di pegunungan dengan kasur empuk dan view alam.<br/>
                <strong>Homestay:</strong> Rumah nyaman berkapasitas besar dengan harga hemat untuk keluarga & rombongan.
              </p>
            </details>

            <details className="bg-white rounded-2xl border border-sand-200 p-4 group">
              <summary className="font-bold text-brand-900 text-xs sm:text-sm cursor-pointer flex justify-between items-center">
                Bagaimana alur booking unit atau paket add-on?
                <i className="fa-solid fa-chevron-down text-xs group-open:rotate-180 transition me-1"></i>
              </summary>
              <p className="text-sand-800 text-xs mt-2 leading-relaxed">
                Klik tombol <strong>"Pesan via WA"</strong> di unit atau paket yang Anda pilih. Format pesan WhatsApp akan otomatis terisi lengkap dengan rincian unit. Admin CS siap membantu ketersediaan tanggal dan booking.
              </p>
            </details>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Mobile Nav */}
      <MobileBottomNav settings={settings} onOpenGateway={handleOpenLandingGateway} />

      {/* Floating Action Buttons di Pojok Kanan Bawah: Rekomendasi + Scroll Naik ke Filter */}
      <div className="fixed bottom-24 sm:bottom-6 right-4 sm:right-6 z-30 flex flex-col items-end gap-2 animate-in fade-in">
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('rekomendasi-section') || document.getElementById('addons-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-black text-xs px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl shadow-xl border-2 border-brand-700 transition-all flex items-center gap-1.5 sm:gap-2 hover:scale-105 active:scale-95 group opacity-95 hover:opacity-100"
          title="Lihat Rekomendasi & Add-Ons Berdasarkan Lokasi"
        >
          <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-amber-400 text-brand-950 flex items-center justify-center text-[10px] sm:text-xs">
            <i className="fa-solid fa-star"></i>
          </span>
          <span className="text-[11px] sm:text-xs font-bold">
            Rekomendasi
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('search-filter-section');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="bg-amber-400 hover:bg-amber-300 text-brand-950 font-black text-xs px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl shadow-xl border-2 border-amber-500 transition-all flex items-center gap-1.5 sm:gap-2 hover:scale-105 active:scale-95 group opacity-90 hover:opacity-100"
          title="Sesuaikan Pilihan Villa Anda"
        >
          <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-brand-950 text-amber-300 flex items-center justify-center text-[10px] sm:text-xs group-hover:-translate-y-0.5 transition-transform">
            <i className="fa-solid fa-arrow-up"></i>
          </span>
          <span className="hidden xs:inline sm:inline text-xs font-bold">
            Sesuaikan Pilihan Villa ({displayVillas.length})
          </span>
          <span className="inline xs:hidden sm:hidden text-[11px] font-black">
            Filter ({displayVillas.length})
          </span>
        </button>
      </div>

      {/* Villa Detail Modal (1:1 aspect ratio) */}
      {selectedVilla && (
        <VillaDetailModal 
          villa={selectedVilla} 
          settings={settings} 
          checkInDate={filters.checkInDate}
          onClose={() => setSelectedVilla(null)} 
        />
      )}

      {selectedArticle && (
        <ArticleDetailModal 
          article={selectedArticle} 
          onClose={() => setSelectedArticle(null)} 
        />
      )}

      {/* Popup Memilih Lokasi (Menggantikan Promo Modal, Wajib saat Melewati Landing Page) */}
      <LocationSelectModal 
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onSelectLocation={(locName) => {
          handleResetFilters();
          setFilters(prev => ({
            ...prev,
            location: locName,
            subLocation: '',
            subLocations: []
          }));
          setLocationModalOpen(false);
          // Scroll halus ke katalog
          setTimeout(() => {
            document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
          }, 150);
        }}
        villas={villas}
        regions={regions}
        settings={settings}
        isMandatory={true}
      />
    </div>
  );
}
