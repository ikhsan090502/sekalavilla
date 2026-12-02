import React, { useState, useEffect, useMemo } from 'react';
import { ADDONS_DATA, formatRupiah } from '../data/initialData';

const DEFAULT_CATEGORIES = [
  { id: 'bbq', label: 'Katalog BBQ', icon: 'fa-fire-burner' },
  { id: 'catering', label: 'Catering', icon: 'fa-utensils' },
  { id: 'rental', label: 'Rental & Transport', icon: 'fa-car' },
  { id: 'jeep', label: 'Wisata Jeep', icon: 'fa-truck-monster' },
  { id: 'ps', label: 'Sewa PlayStation', icon: 'fa-gamepad' },
];

// Konversi ADDONS_DATA bawaan menjadi flat array agar seragam dengan customAddons dari CMS
function getDefaultAddonsList() {
  const list = [];
  Object.entries(ADDONS_DATA).forEach(([catId, catObj]) => {
    (catObj.packages || []).forEach(pkg => {
      list.push({
        ...pkg,
        category: catId,
        location: 'Semua Lokasi',
        isRecommended: pkg.tag?.toLowerCase().includes('best') || pkg.tag?.toLowerCase().includes('favorit') || false,
      });
    });
  });
  return list;
}

export default function AddonsSection({ settings, activeLocation = 'all', regions = [] }) {
  const [selectedLoc, setSelectedLoc] = useState(activeLocation || 'all');
  const [activeTab, setActiveTab] = useState('bbq');
  const [selectedAddon, setSelectedAddon] = useState(null);

  // Sinkronkan filter lokasi saat user mengganti filter utama di atas
  useEffect(() => {
    setSelectedLoc(activeLocation || 'all');
  }, [activeLocation]);

  // Gabungkan data dari CMS (settings.customAddons) atau fallback ke default
  const allAddons = useMemo(() => {
    if (Array.isArray(settings?.customAddons) && settings.customAddons.length > 0) {
      return settings.customAddons;
    }
    return getDefaultAddonsList();
  }, [settings?.customAddons]);

  // Daftar lokasi unik untuk filter pill
  const locationOptions = useMemo(() => {
    const base = ['Tawangmangu', 'Yogyakarta', 'Bali'];
    const fromRegions = (regions || []).map(r => r.name.split('&')[0].trim());
    const fromAddons = allAddons
      .map(a => a.location)
      .filter(l => l && l !== 'Semua Lokasi');
    const merged = Array.from(new Set([...base, ...fromRegions, ...fromAddons]));
    return merged;
  }, [regions, allAddons]);

  // Filter add-ons berdasarkan lokasi yang dipilih
  const locationFilteredAddons = useMemo(() => {
    if (!selectedLoc || selectedLoc === 'all') return allAddons;
    const target = selectedLoc.toLowerCase();
    return allAddons.filter(a => {
      const loc = (a.location || 'Semua Lokasi').toLowerCase();
      return loc === 'semua lokasi' || loc.includes(target) || target.includes(loc);
    });
  }, [allAddons, selectedLoc]);

  // Rekomendasi khusus lokasi yang sedang dipilih
  const recommendedAddons = useMemo(() => {
    const recs = locationFilteredAddons.filter(a => a.isRecommended);
    if (recs.length > 0) return recs.slice(0, 6);
    return locationFilteredAddons.slice(0, 3);
  }, [locationFilteredAddons]);

  // Kategori yang tersedia (default + custom dari CMS)
  const categories = useMemo(() => {
    const catMap = new Map(DEFAULT_CATEGORIES.map(c => [c.id, c]));
    locationFilteredAddons.forEach(a => {
      if (a.category && !catMap.has(a.category)) {
        catMap.set(a.category, {
          id: a.category,
          label: a.categoryLabel || a.category.charAt(0).toUpperCase() + a.category.slice(1),
          icon: 'fa-gift',
        });
      }
    });
    return Array.from(catMap.values()).filter(c =>
      locationFilteredAddons.some(a => a.category === c.id)
    );
  }, [locationFilteredAddons]);

  // Pastikan activeTab selalu valid sesuai kategori yang tersedia
  useEffect(() => {
    if (categories.length > 0 && !categories.some(c => c.id === activeTab)) {
      setActiveTab(categories[0].id);
    }
  }, [categories, activeTab]);

  const activePackages = useMemo(
    () => locationFilteredAddons.filter(a => a.category === activeTab),
    [locationFilteredAddons, activeTab]
  );

  // Tentukan nomor WhatsApp sesuai tipe add-on & cabang lokasi
  const getAddonPhone = (type, locText) => {
    const loc = (locText || '').toLowerCase();
    if (loc && loc !== 'semua lokasi' && Array.isArray(settings?.branchWhatsapps)) {
      const matched = settings.branchWhatsapps.find(b => b.branch && loc.includes(b.branch.toLowerCase()));
      if (matched?.phone) return matched.phone;
    }
    switch (type) {
      case 'bbq': return settings?.whatsappBBQ || settings?.whatsappPhone || '6281381669735';
      case 'jeep': return settings?.whatsappJeep || settings?.whatsappPhone || '6281381669735';
      case 'ps': return settings?.whatsappPS || settings?.whatsappPhone || '6281381669735';
      case 'catering': return settings?.whatsappCatering || settings?.whatsappPhone || '6281381669735';
      default: return settings?.whatsappPhone || '6281381669735';
    }
  };

  const handleOrderWA = (pkg) => {
    const template = settings?.waTemplateAddon ||
      `Halo Admin Sekala Villa! 🖐️\nSaya mau pesan paket layanan:\n\n🎁 *Paket:* {addon_name}\n📍 *Lokasi:* {location}\n💰 *Harga:* {price}\n\nBoleh diinfokan alur pemesanan dan ketersediaannya kak? Terima kasih!`;

    const locText = pkg.location && pkg.location !== 'Semua Lokasi'
      ? pkg.location
      : (selectedLoc !== 'all' ? selectedLoc : 'Semua Lokasi');

    const text = template
      .replace(/{addon_name}/g, pkg.name)
      .replace(/{location}/g, locText)
      .replace(/{price}/g, formatRupiah(pkg.price));

    const targetPhone = getAddonPhone(pkg.category || activeTab, locText);
    window.open(`https://wa.me/${targetPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const activeCatMeta = ADDONS_DATA[activeTab];

  return (
    <section id="addons-section" className="bg-sand-100 py-12 sm:py-20 border-t border-sand-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* ========================================================= */}
        {/* SECTION REKOMENDASI BERDASARKAN LOKASI                    */}
        {/* ========================================================= */}
        <div id="rekomendasi-section" className="scroll-mt-24">
          <div className="bg-gradient-to-br from-brand-900 via-brand-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-brand-800 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="bg-amber-400 text-brand-950 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 mb-2">
                  <i className="fa-solid fa-star"></i>
                  Rekomendasi Pilihan {selectedLoc !== 'all' ? `di ${selectedLoc}` : 'Semua Lokasi'}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                  Rekomendasi Add-Ons & Layanan Liburan
                </h2>
                <p className="text-sand-300 text-xs sm:text-sm mt-1">
                  Pilihan catering, rental, BBQ, & wisata terbaik yang disesuaikan dengan lokasi menginap Anda.
                </p>
              </div>

              {/* Filter Lokasi Cepat */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedLoc('all')}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition ${
                    selectedLoc === 'all'
                      ? 'bg-amber-400 text-brand-950 shadow'
                      : 'bg-white/10 text-sand-200 hover:bg-white/20'
                  }`}
                >
                  🌍 Semua
                </button>
                {locationOptions.map(loc => {
                  const isActive = selectedLoc.toLowerCase() === loc.toLowerCase();
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setSelectedLoc(loc)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition ${
                        isActive
                          ? 'bg-amber-400 text-brand-950 shadow'
                          : 'bg-white/10 text-sand-200 hover:bg-white/20'
                      }`}
                    >
                      📍 {loc}
                    </button>
                  );
                })}
              </div>
            </div>

            {recommendedAddons.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recommendedAddons.map(pkg => (
                  <div
                    key={pkg.id}
                    className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:bg-white/15 transition"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase">
                          {pkg.tag || pkg.category}
                        </span>
                        <span className="text-[10px] text-emerald-300 font-bold">
                          📍 {pkg.location || 'Semua Lokasi'}
                        </span>
                      </div>
                      <h3 className="font-bold text-white text-sm sm:text-base">{pkg.name}</h3>
                      <p className="text-sand-300 text-xs mt-1 line-clamp-2">{pkg.summary}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <span className="text-amber-300 font-black text-sm">{formatRupiah(pkg.price)}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedAddon(pkg)}
                          className="bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-xl transition"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOrderWA(pkg)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1"
                        >
                          <i className="fa-brands fa-whatsapp"></i> Pesan
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center text-xs text-sand-300">
                Belum ada rekomendasi khusus untuk lokasi <strong>{selectedLoc}</strong>. Silakan pilih lokasi lain atau lihat katalog di bawah.
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* KATALOG LENGKAP ADD-ONS PER KATEGORI                      */}
        {/* ========================================================= */}
        <div>
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="bg-terracotta-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider inline-block mb-2">
              Layanan Ekstra Liburan
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-brand-900">Detail Katalog Add-Ons</h2>
            <p className="text-sand-800 text-xs sm:text-sm mt-2">
              Pilih kategori di bawah untuk melihat rincian isi menu, harga, & pesan langsung via WhatsApp
              {selectedLoc !== 'all' ? ` untuk area ${selectedLoc}` : ''}.
            </p>
          </div>

          {/* Tab Buttons */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-8 pb-2 border-b border-sand-200 justify-start sm:justify-center">
            {categories.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? 'bg-brand-900 text-amber-300 shadow'
                    : 'bg-white text-sand-800 border border-sand-200 hover:bg-sand-200'
                }`}
              >
                <i className={`fa-solid ${tab.icon}`}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Active Pane */}
          <div className="space-y-6">
            {activeCatMeta && (
              <div className="bg-white p-4 rounded-2xl border border-sand-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-sand-800">
                <div>
                  <strong className="font-bold text-brand-900 text-sm block">{activeCatMeta.title}</strong>
                  <span>{activeCatMeta.subtitle}</span>
                </div>
                <span className="bg-amber-100 text-amber-900 font-extrabold px-3 py-1 rounded-lg shrink-0">{activeCatMeta.note}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activePackages.map(pkg => (
                <div key={pkg.id} className="bg-white rounded-3xl p-5 border border-sand-200 shadow-sm flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="bg-sand-100 text-sand-900 text-[10px] font-extrabold px-2.5 py-0.5 rounded uppercase">
                        {pkg.tag || 'Paket'}
                      </span>
                      <span className="text-[10px] font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md">
                        📍 {pkg.location || 'Semua Lokasi'}
                      </span>
                    </div>
                    <h3 className="font-bold text-brand-900 text-base">{pkg.name}</h3>
                    <p className="text-sand-800 text-xs mt-1 leading-relaxed">{pkg.summary}</p>
                  </div>

                  <div>
                    <div className="text-brand-800 font-extrabold text-base mb-3">{formatRupiah(pkg.price)}</div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setSelectedAddon(pkg)}
                        className="w-full bg-sand-200 hover:bg-sand-300 text-sand-900 font-bold text-xs py-2.5 rounded-xl transition"
                      >
                        Detail Isi
                      </button>
                      <button
                        onClick={() => handleOrderWA(pkg)}
                        className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 rounded-xl transition shadow flex items-center justify-center gap-1"
                      >
                        <i className="fa-brands fa-whatsapp"></i> Tanya WA
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Detail Add-On */}
      {selectedAddon && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedAddon(null); }}
        >
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-sand-200 relative p-6 space-y-4">
            <button
              onClick={() => setSelectedAddon(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-sand-100 text-sand-800 hover:bg-sand-200 flex items-center justify-center transition"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
                  {selectedAddon.tag || 'Paket'}
                </span>
                <span className="text-[11px] font-bold text-brand-700">
                  📍 {selectedAddon.location || 'Semua Lokasi'}
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-brand-900">{selectedAddon.name}</h3>
              <p className="text-brand-800 font-black text-lg mt-1">{formatRupiah(selectedAddon.price)}</p>
            </div>

            {selectedAddon.items && selectedAddon.items.length > 0 && (
              <div className="bg-sand-50 p-4 rounded-2xl border border-sand-200">
                <h4 className="font-bold text-xs uppercase tracking-wider text-sand-800 mb-2">Rincian Isi Paket:</h4>
                <ul className="space-y-1.5 text-xs text-sand-900">
                  {selectedAddon.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <i className="fa-solid fa-check text-emerald-600 mt-0.5"></i>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              onClick={() => {
                handleOrderWA(selectedAddon);
                setSelectedAddon(null);
              }}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-3 rounded-xl shadow transition flex items-center justify-center gap-2"
            >
              <i className="fa-brands fa-whatsapp text-base"></i> Pesan Paket Ini via WhatsApp
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
