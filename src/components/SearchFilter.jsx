import React, { useState, useMemo } from 'react';
import { formatRupiah, PROPERTY_TYPES, matchFacility, matchVillaSearch } from '../data/initialData';
import SearchFilterPopupModal from './SearchFilterPopupModal';

export const POPULAR_FACILITIES = [
  { id: 'Private Pool', label: 'Private Pool', icon: 'fa-water-ladder', category: 'Utama' },
  { id: 'View Gunung', label: 'View Gunung', icon: 'fa-mountain-sun', category: 'Pemandangan' },
  { id: 'View Kebun Teh', label: 'View Kebun Teh', icon: 'fa-leaf', category: 'Pemandangan' },
  { id: 'Karaoke', label: 'Karaoke', icon: 'fa-microphone', category: 'Hiburan' },
  { id: 'Free Water Heater', label: 'Water Heater', icon: 'fa-temperature-arrow-up', category: 'Kenyamanan' },
  { id: 'Wifi 100Mbps', label: 'Wifi Cepat', icon: 'fa-wifi', category: 'Kenyamanan' },
  { id: 'Garden BBQ Area', label: 'Area BBQ', icon: 'fa-fire-burner', category: 'Outdoor' },
  { id: 'Dapur Ringkas', label: 'Dapur Masak', icon: 'fa-kitchen-set', category: 'Fasilitas' },
  { id: 'Api Unggun', label: 'Api Unggun', icon: 'fa-campground', category: 'Outdoor' },
  { id: 'Billiard', label: 'Billiard', icon: 'fa-circle-dot', category: 'Hiburan' },
  { id: 'Parkir Luas', label: 'Parkir Luas & Bus', icon: 'fa-square-parking', category: 'Akses' },
  { id: 'Playground', label: 'Playground Anak', icon: 'fa-child-reaching', category: 'Hiburan' },
  { id: 'Smart TV & Netflix', label: 'Smart TV / Netflix', icon: 'fa-tv', category: 'Hiburan' },
  { id: 'AC / Pendingin', label: 'AC / Air Conditioner', icon: 'fa-snowflake', category: 'Kenyamanan' },
  { id: 'Balkon Rooftop', label: 'Balkon Rooftop', icon: 'fa-cloud-sun', category: 'Pemandangan' },
];

export const FACILITY_CATEGORIES = [
  { id: 'all', label: 'Semua Kategori' },
  { id: 'Utama', label: 'Utama' },
  { id: 'Pemandangan', label: 'Pemandangan' },
  { id: 'Hiburan', label: 'Hiburan' },
  { id: 'Kenyamanan', label: 'Kenyamanan' },
  { id: 'Outdoor', label: 'Outdoor' },
  { id: 'Fasilitas', label: 'Dapur / Masak' },
  { id: 'Akses', label: 'Akses & Parkir' },
];

export default function SearchFilter({ 
  filters, 
  setFilters, 
  onReset,
  onOpenGateway,
  settings,
  villas = []
}) {
  const [popupModalOpen, setPopupModalOpen] = useState(false);

  // Hitung fasilitas terpilih
  const selectedFacilities = filters.facilities || [];

  // Hitung berapa kriteria aktif dari matcher / filter
  const hasCustomMatcher = (filters.location && filters.location !== 'all') || 
                           (filters.subLocations && filters.subLocations.length > 0) ||
                           (filters.subLocation && filters.subLocation !== '') ||
                           (filters.capacity && filters.capacity > 0) || 
                           (filters.maxCapacity && filters.maxCapacity > 0) || 
                           (filters.bedrooms && filters.bedrooms > 0) || 
                           (filters.maxBedrooms && filters.maxBedrooms > 0) || 
                           (filters.minPrice && filters.minPrice > 0) || 
                           (filters.budget && filters.budget < 5000000) ||
                           (filters.propertyType && filters.propertyType !== 'all') ||
                           (filters.facilities && filters.facilities.length > 0);

  // Hitung berapa unit villa yang cocok secara LIVE
  const modalLiveCount = useMemo(() => {
    return (villas || []).filter(v => {
      if (filters.search && !matchVillaSearch(v, filters.search)) {
        return false;
      }
      if (filters.propertyType && filters.propertyType !== 'all') {
        const pType = (v.propertyType || 'villa').toLowerCase();
        if (pType !== filters.propertyType.toLowerCase()) return false;
      }
      if (filters.location && filters.location !== 'all') {
        const loc = (v.location || '').toLowerCase();
        if (!loc.includes(filters.location.toLowerCase())) return false;
      }
      const activeSubLocs = (filters.subLocations && filters.subLocations.length > 0)
        ? filters.subLocations
        : (filters.subLocation ? filters.subLocation.split(',').map(s => s.trim()).filter(Boolean) : []);
      if (activeSubLocs.length > 0) {
        const matchAnySubLoc = activeSubLocs.some(subLoc => {
          const sub = subLoc.toLowerCase().trim();
          return (v.name||'').toLowerCase().includes(sub) || (v.location||'').toLowerCase().includes(sub) || (v.subLocation||'').toLowerCase().includes(sub);
        });
        if (!matchAnySubLoc) return false;
      }
      if (filters.capacity > 0 && (v.capacity || 0) < filters.capacity) return false;
      if (filters.maxCapacity > 0 && (v.capacity || 0) > filters.maxCapacity) return false;
      if (filters.bedrooms > 0 && (v.bedrooms || 1) < filters.bedrooms) return false;
      if (filters.maxBedrooms > 0 && (v.bedrooms || 1) > filters.maxBedrooms) return false;
      if (filters.minPrice > 0 && (v.price || 0) < filters.minPrice * 0.85) return false;
      if (filters.budget < 5000000 && (v.price || 0) > filters.budget * 1.15) return false;
      if (selectedFacilities.length > 0) {
        const hasMatch = selectedFacilities.some(fac => matchFacility(v.features, fac));
        if (!hasMatch) return false;
      }
      return true;
    }).length;
  }, [villas, filters, selectedFacilities]);

  const activeSubLocations = (filters.subLocations && filters.subLocations.length > 0)
    ? filters.subLocations
    : (filters.subLocation ? filters.subLocation.split(',').map(s => s.trim()).filter(Boolean) : []);

  return (
    <section id="search-filter-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-3 sm:-mt-6 relative z-20">
      
      {/* 1 TOMBOL UTAMA UNTUK MEMUNCULKAN POPUP FORM (PERSIS LANDING GATEWAY) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-sand-200 text-center space-y-4">
        
        {/* Badges Ringkasan Kriteria yang Sedang Aktif (Jika Ada) */}
        {hasCustomMatcher && (
          <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-3.5 sm:p-4 text-left space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-brand-900 flex items-center gap-1.5">
                <i className="fa-solid fa-circle-check text-emerald-600"></i>
                <span>Filter Kriteria yang Sedang Aktif ({modalLiveCount} Villa Cocok):</span>
              </span>
              <button
                type="button"
                onClick={onReset}
                className="text-xs text-terracotta-600 hover:text-terracotta-700 font-bold hover:underline flex items-center gap-1"
              >
                <i className="fa-solid fa-trash-can text-[10px]"></i>
                <span>Hapus Filter</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {filters.location && filters.location !== 'all' && (
                <span className="bg-white text-brand-950 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-300 shadow-2xs">
                  <i className="fa-solid fa-location-dot mr-1"></i>{filters.location}
                </span>
              )}
              {activeSubLocations.length > 0 && activeSubLocations.map(subLoc => (
                <span key={subLoc} className="bg-amber-400 text-brand-950 text-xs font-black px-2.5 py-1 rounded-lg border border-amber-500 shadow-2xs">
                  <i className="fa-solid fa-map-pin mr-1"></i>Area: {subLoc}
                </span>
              ))}
              {filters.propertyType && filters.propertyType !== 'all' && (
                <span className="bg-white text-brand-950 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-300 capitalize shadow-2xs">
                  <i className="fa-solid fa-house mr-1"></i>{filters.propertyType}
                </span>
              )}
              {(filters.capacity > 0 || filters.maxCapacity > 0) && (
                <span className="bg-white text-brand-950 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-300 shadow-2xs">
                  👥 {filters.capacity > 0 && filters.maxCapacity > 0 
                      ? `${filters.capacity} - ${filters.maxCapacity} Orang`
                      : filters.capacity > 0 ? `Min. ${filters.capacity} Orang` : `Maks. ${filters.maxCapacity} Orang`}
                </span>
              )}
              {(filters.bedrooms > 0 || filters.maxBedrooms > 0) && (
                <span className="bg-white text-brand-950 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-300 shadow-2xs">
                  🛏️ {filters.bedrooms > 0 && filters.maxBedrooms > 0 
                      ? `${filters.bedrooms} - ${filters.maxBedrooms} Kamar`
                      : filters.bedrooms > 0 ? `Min. ${filters.bedrooms} Kamar` : `Maks. ${filters.maxBedrooms} Kamar`}
                </span>
              )}
              {(filters.minPrice > 0 || filters.budget < 5000000) && (
                <span className="bg-white text-brand-950 text-xs font-bold px-2.5 py-1 rounded-lg border border-amber-300 shadow-2xs">
                  💰 {filters.minPrice > 0 ? formatRupiah(filters.minPrice) : 'Rp 0'} - {formatRupiah(filters.budget)}
                </span>
              )}
              {selectedFacilities.length > 0 && (
                <span className="bg-amber-400 text-brand-950 text-xs font-black px-2.5 py-1 rounded-lg border border-amber-500 shadow-2xs">
                  <i className="fa-solid fa-star mr-1"></i>{selectedFacilities.length} Fasilitas
                </span>
              )}
            </div>
          </div>
        )}

        {/* Konten & Tombol Utama */}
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
            onClick={() => setPopupModalOpen(true)}
            className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-brand-950 font-black text-sm sm:text-base px-8 py-4 rounded-2xl border-2 border-amber-500 shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2.5 active:scale-95"
          >
            <i className="fa-solid fa-sliders"></i>
            <span>Mulai Cari Villa Sesuai Kriteria</span>
            <i className="fa-solid fa-arrow-right text-xs"></i>
          </button>

          {/* Tombol Konsultasi WhatsApp di luar popup */}
          {(() => {
            const locName = filters.location !== 'all' ? filters.location : 'Tawangmangu & Yogyakarta';
            const subLocText = (filters.subLocations && filters.subLocations.length > 0)
              ? filters.subLocations.join(', ')
              : (filters.subLocation || '');
            const detailLoc = subLocText ? `${locName} (${subLocText})` : locName;
            
            let hargaText = 'Semua Rentang Harga';
            if (filters.minPrice > 0 && filters.budget && filters.budget < 5000000) {
              hargaText = `${formatRupiah(filters.minPrice)} - ${formatRupiah(filters.budget)}`;
            } else if (filters.minPrice > 0) {
              hargaText = `Mulai ${formatRupiah(filters.minPrice)}`;
            } else if (filters.budget && filters.budget < 5000000) {
              hargaText = `Maksimal ${formatRupiah(filters.budget)}`;
            }

            let capText = 'Bebas';
            if (filters.capacity > 0 && filters.maxCapacity > 0) {
              capText = `${filters.capacity} - ${filters.maxCapacity} orang`;
            } else if (filters.capacity > 0) {
              capText = `Min. ${filters.capacity} orang`;
            } else if (filters.maxCapacity > 0) {
              capText = `Maks. ${filters.maxCapacity} orang`;
            }

            let bedText = 'Bebas';
            if (filters.bedrooms > 0 && filters.maxBedrooms > 0) {
              bedText = `${filters.bedrooms} - ${filters.maxBedrooms} kamar`;
            } else if (filters.bedrooms > 0) {
              bedText = `Min. ${filters.bedrooms} kamar`;
            } else if (filters.maxBedrooms > 0) {
              bedText = `Maks. ${filters.maxBedrooms} kamar`;
            }

            const facText = (filters.facilities && filters.facilities.length > 0)
              ? filters.facilities.join(', ')
              : 'Bebas';

            const waPhone = filters.location === 'Yogyakarta'
              ? (settings?.whatsappPhoneJogja || settings?.whatsappPhone || '6281381669735')
              : (settings?.whatsappPhoneTawangmangu || settings?.whatsappPhone || '6281381669735');

            const message = encodeURIComponent([
              'Halo Admin Sekala Villa',
              `Rekomendasi villa di ${locName}`,
              `- harga : ${hargaText}`,
              `- kapasitas : ${capText}`,
              `- kamar tidur : ${bedText}`,
              `- lokasi : ${detailLoc}`,
              `- fasilitas : ${facText}`,
              'Boleh minta rekomendasi alternatif atau promo terbaru?'
            ].join('\n'));

            return (
              <a
                href={`https://wa.me/${waPhone}?text=${message}`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm sm:text-base px-6 py-4 rounded-2xl shadow-lg hover:shadow-emerald-700/30 transition flex items-center justify-center gap-2.5 active:scale-95 border border-emerald-700"
                title="Konsultasikan pilihan atau kriteria Anda langsung ke WhatsApp CS"
              >
                <i className="fa-brands fa-whatsapp text-lg text-emerald-200"></i>
                <span>Tanya / Kirim ke WA</span>
              </a>
            );
          })()}
        </div>
      </div>

      {/* POPUP MODAL SESUAI FORM LANDING GATEWAY */}
      <SearchFilterPopupModal
        isOpen={popupModalOpen}
        onClose={() => setPopupModalOpen(false)}
        filters={filters}
        setFilters={setFilters}
        onReset={onReset}
        settings={settings}
        villas={villas}
      />

    </section>
  );
}
