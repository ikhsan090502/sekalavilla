import React from 'react';
import { formatRupiah, formatCatalogNumber, getVillaPriceForDate } from '../data/initialData';

export default function VillaCard({ villa, onClick, checkInDate, isLarge = false, settings }) {
  const [showPriceList, setShowPriceList] = React.useState(false);

  const categoryBadge = villa.category || 'Standard';
  const catColor = categoryBadge === 'Budget' 
    ? 'bg-amber-500 text-slate-950' 
    : (categoryBadge === 'Premium' ? 'bg-brand-900 text-amber-300' : 'bg-emerald-700 text-white');

  const pType = villa.propertyType || 'villa';
  const typeLabel = pType === 'glamping' ? 'Glamping' : (pType === 'homestay' ? 'Homestay' : 'Villa');
  const typeIcon = pType === 'glamping' ? 'fa-campground' : (pType === 'homestay' ? 'fa-people-roof' : 'fa-house-chimney-window');

  const catNum = villa.catalogNumber ? formatCatalogNumber(villa.catalogNumber) : null;
  const priceInfo = getVillaPriceForDate(villa, checkInDate);

  // Label tampilan unit (sembunyikan nama asli jika hideName aktif)
  const unitLabel = villa.hideName
    ? `${typeLabel} #${String(villa.catalogNumber || 1).padStart(2, '0')}`
    : villa.name;

  // Handler tombol Cek Tanggal via WA
  const handleCekTanggalWA = (e) => {
    e.stopPropagation();
    const catNo = villa.catalogNumber ? `#${String(villa.catalogNumber).padStart(2, '0')} ` : '';
    const displayName = unitLabel;
    const msgLines = [
      `Halo Admin Sekala Villa! 🖐️`,
      `Saya ingin cek ketersediaan tanggal untuk unit ini:`,
      ``,
      `📌 *Unit:* ${catNo}${displayName}`,
      `📍 *Lokasi:* ${villa.location}${villa.subLocation ? ` (${villa.subLocation})` : ''}`,
      `👥 *Kapasitas:* ${villa.capacity} Pax`,
      `💰 *Harga Mulai:* ${formatRupiah(priceInfo.minPrice)} / malam`,
      ``,
      `Boleh cek tanggal yang masih available? Terima kasih! 🙏`
    ];
    const loc = (villa.location || '').toLowerCase();
    let phone = villa.whatsapp || '';
    if (!phone) {
      if (loc.includes('tawangmangu')) phone = '6281381669735';
      else if (loc.includes('yogya') || loc.includes('jogja')) phone = '6281381669735';
      else phone = '6281381669735';
    }
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msgLines.join('\n'))}`, '_blank');
  };

  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-3xl overflow-hidden border border-sand-200 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer group ${
        isLarge ? 'md:grid md:grid-cols-12 md:items-stretch' : ''
      }`}
    >
      <div className={`relative overflow-hidden bg-sand-200 ${
        isLarge ? 'h-64 sm:h-72 md:h-full md:col-span-5' : 'h-56'
      }`}>
        <img 
          src={villa.image || (villa.images && villa.images[0])} 
          alt={unitLabel} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
        
        <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
          {/* Untuk 1 Baris (isLarge), tampilkan No Katalog di sini. Untuk 2 Baris, dipindah ke area judul */}
          {isLarge && catNum && (
            <span className="bg-amber-400 text-brand-950 text-xs font-black px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 border border-amber-500 tracking-wide">
              Katalog {catNum}
            </span>
          )}
          <span className="bg-slate-950/80 backdrop-blur text-amber-300 text-xs font-extrabold px-2.5 py-1 rounded-full shadow flex items-center gap-1">
            <i className={`fa-solid ${typeIcon}`}></i> {typeLabel}
          </span>
          <span className={`${catColor} text-xs font-bold px-2.5 py-1 rounded-full shadow`}>
            {categoryBadge}
          </span>
        </div>

        <span className="absolute top-3 right-3 bg-white/95 text-sand-900 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
          <i className="fa-solid fa-star text-amber-500"></i> {villa.rating}
        </span>

        <span className="absolute bottom-2.5 left-2.5 bg-slate-950/80 backdrop-blur text-white text-xs font-medium px-3 py-1 rounded-lg max-w-[65%] truncate">
          <i className="fa-solid fa-location-dot me-1 text-emerald-400"></i> {villa.location}{villa.subLocation ? ` • ${villa.subLocation}` : ''}
        </span>

        <span className="absolute bottom-2.5 right-2.5 bg-white/95 text-sand-900 text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow">
          <i className="fa-solid fa-images text-brand-700"></i> {(villa.images || []).length} Foto
        </span>
      </div>

      <div className={`p-5 flex-1 flex flex-col justify-between space-y-4 ${
        isLarge ? 'md:col-span-7 md:p-6' : ''
      }`}>
        <div>
          {/* Judul Villa & Badge No Katalog (Untuk 2 Baris ditaruh di sini) */}
          <div className="flex items-start gap-2">
            {!isLarge && catNum && (
              <span className="bg-amber-400 text-brand-950 text-xs font-black px-2 py-0.5 rounded-lg border border-amber-500 shadow-2xs shrink-0 mt-0.5">
                #{String(villa.catalogNumber || 1).padStart(2, '0')}
              </span>
            )}
            <h3 className={`font-serif font-bold text-brand-900 leading-snug group-hover:text-brand-700 transition flex-1 ${
              isLarge ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
            }`}>
              {unitLabel}</h3>
          </div>

          <div className="flex items-center gap-3.5 text-xs sm:text-sm text-sand-800 font-semibold my-2.5">
            <span><i className="fa-solid fa-users text-brand-700 me-1"></i> Max {villa.capacity} Pax</span>
            <span><i className="fa-solid fa-bed text-brand-700 me-1"></i> {villa.bedrooms} Kamar</span>
          </div>

          {/* FASILITAS:
              - Jika 2 Baris (isLarge false): Tampilkan CUMAN 1 fasilitas (yang diatur dari CMS / featuredFeature) + badge "+X"
              - Jika 1 Baris (isLarge true): Tampilkan hingga 5 fasilitas
          */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            {isLarge ? (
              <>
                {(villa.features || []).slice(0, 5).map((f, i) => (
                  <span key={i} className="bg-sand-100 text-sand-800 text-xs font-semibold px-2.5 py-1 rounded-lg">
                    {f}
                  </span>
                ))}
                {(villa.features || []).length > 5 && (
                  <span className="text-xs text-sand-800 font-bold px-1.5 py-1">
                    +{(villa.features || []).length - 5}
                  </span>
                )}
              </>
            ) : (
              (() => {
                const allFeats = villa.features || [];
                const primaryFeat = villa.featuredFeature && allFeats.includes(villa.featuredFeature)
                  ? villa.featuredFeature
                  : allFeats[0];
                const remainingCount = primaryFeat ? allFeats.length - 1 : allFeats.length;

                return (
                  <>
                    {primaryFeat && (
                      <span className="bg-sand-100 text-sand-800 text-xs font-bold px-2.5 py-1 rounded-lg border border-sand-200 flex items-center gap-1">
                        <i className="fa-solid fa-circle-check text-emerald-600 text-[10px]"></i>
                        <span>{primaryFeat}</span>
                      </span>
                    )}
                    {remainingCount > 0 && (
                      <span className="bg-amber-100 text-brand-950 text-xs font-black px-2 py-0.5 rounded-lg border border-amber-300 shadow-2xs">
                        +{remainingCount}
                      </span>
                    )}
                  </>
                );
              })()
            )}
          </div>
        </div>

        <div className="pt-3.5 border-t border-sand-100 space-y-2.5">
          {/* TABEL 4 TIER HARGA / DAFTAR HARGA:
              - Jika 1 Baris (isLarge true): Tampilkan grid 4 kolom langsung
              - Jika 2 Baris (isLarge false): Tampilkan tombol toggle ringkas "Daftar Harga"
          */}
          {isLarge ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px] bg-sand-50 p-2 rounded-xl border border-sand-200">
              <div className={`text-center p-1 rounded-lg transition ${priceInfo.isSpecificDate && priceInfo.dayBadge === 'Harga Weekday' ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''}`}>
                <span className="text-sand-500 font-bold block">Weekday</span>
                <strong className="text-brand-900 font-black">{formatRupiah(priceInfo.weekdayPrice)}</strong>
              </div>
              <div className={`text-center p-1 rounded-lg transition ${priceInfo.isSpecificDate && priceInfo.dayBadge === 'Harga Jumat' ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''}`}>
                <span className="text-sand-500 font-bold block">Jumat</span>
                <strong className="text-brand-900 font-black">{formatRupiah(priceInfo.fridayPrice)}</strong>
              </div>
              <div className={`text-center p-1 rounded-lg transition ${priceInfo.isSpecificDate && priceInfo.dayBadge === 'Harga Weekend' ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''}`}>
                <span className="text-sand-500 font-bold block">Weekend</span>
                <strong className="text-brand-900 font-black">{formatRupiah(priceInfo.weekendPrice)}</strong>
              </div>
              <div className={`text-center p-1 rounded-lg transition ${priceInfo.isSpecificDate && priceInfo.dayBadge === 'Harga Minggu' ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''}`}>
                <span className="text-sand-500 font-bold block">Minggu</span>
                <strong className="text-brand-900 font-black">{formatRupiah(priceInfo.sundayPrice)}</strong>
              </div>
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPriceList(prev => !prev);
                }}
                className="w-full text-[11px] font-bold text-brand-900 hover:text-brand-950 bg-sand-50 hover:bg-sand-100 py-1.5 px-2.5 rounded-xl border border-sand-200 transition flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-tags text-amber-500 text-xs"></i>
                  <span>Daftar Harga</span>
                </span>
                <span className="text-[10px] text-sand-500 font-semibold flex items-center gap-1">
                  <span>{showPriceList ? 'Tutup' : 'Lihat 4 Tarif'}</span>
                  <i className={`fa-solid ${showPriceList ? 'fa-chevron-up' : 'fa-chevron-down'} text-[9px]`}></i>
                </span>
              </button>

              {showPriceList && (
                <div 
                  onClick={(e) => e.stopPropagation()}
                  className="grid grid-cols-2 gap-1 text-[10px] bg-sand-50 p-2 rounded-xl border border-sand-200 mt-1.5 animate-in fade-in"
                >
                  <div className={`text-center p-1 rounded-lg transition ${priceInfo.isSpecificDate && priceInfo.dayBadge === 'Harga Weekday' ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''}`}>
                    <span className="text-sand-500 font-bold block">Weekday</span>
                    <strong className="text-brand-900 font-black">{formatRupiah(priceInfo.weekdayPrice)}</strong>
                  </div>
                  <div className={`text-center p-1 rounded-lg transition ${priceInfo.isSpecificDate && priceInfo.dayBadge === 'Harga Jumat' ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''}`}>
                    <span className="text-sand-500 font-bold block">Jumat</span>
                    <strong className="text-brand-900 font-black">{formatRupiah(priceInfo.fridayPrice)}</strong>
                  </div>
                  <div className={`text-center p-1 rounded-lg transition ${priceInfo.isSpecificDate && priceInfo.dayBadge === 'Harga Weekend' ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''}`}>
                    <span className="text-sand-500 font-bold block">Weekend</span>
                    <strong className="text-brand-900 font-black">{formatRupiah(priceInfo.weekendPrice)}</strong>
                  </div>
                  <div className={`text-center p-1 rounded-lg transition ${priceInfo.isSpecificDate && priceInfo.dayBadge === 'Harga Minggu' ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''}`}>
                    <span className="text-sand-500 font-bold block">Minggu</span>
                    <strong className="text-brand-900 font-black">{formatRupiah(priceInfo.sundayPrice)}</strong>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div>
              {priceInfo.isSpecificDate ? (
                <>
                  <span className="text-[10px] uppercase font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md inline-block mb-0.5">
                    {priceInfo.dayBadge} ({priceInfo.dayName})
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-base sm:text-lg font-black text-brand-900">
                      {formatRupiah(priceInfo.displayPrice)}
                    </span>
                    <span className="text-[10px] font-medium text-sand-600">/malam</span>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-[10px] uppercase font-bold text-sand-600 block">
                    Range Harga / Malam
                  </span>
                  <div className="flex items-baseline gap-1 flex-wrap">
                    <span className="text-sm sm:text-base font-black text-brand-900 leading-tight">
                      {priceInfo.minPrice === priceInfo.maxPrice 
                        ? formatRupiah(priceInfo.minPrice) 
                        : `${formatRupiah(priceInfo.minPrice)} - ${formatRupiah(priceInfo.maxPrice)}`}
                    </span>
                    <span className="text-[10px] font-medium text-sand-600">/malam</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Tombol Cek Tanggal via WA */}
              <button
                type="button"
                onClick={handleCekTanggalWA}
                className="bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-xs font-bold px-2.5 py-2.5 rounded-xl transition flex items-center gap-1 shadow-sm border border-emerald-800 shrink-0"
                title={`Cek Tanggal ${unitLabel}`}
              >
                <i className="fa-brands fa-whatsapp text-sm text-emerald-200"></i>
                <span className="hidden sm:inline">Cek Tanggal</span>
              </button>
              {/* Tombol Detail */}
              <span className="bg-amber-400 hover:bg-amber-300 text-brand-950 text-xs sm:text-sm font-extrabold px-3.5 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-sm border border-amber-500 shrink-0">
                <i className="fa-solid fa-eye text-xs"></i> Detail
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
