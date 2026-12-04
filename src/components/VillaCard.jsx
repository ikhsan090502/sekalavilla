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

  const unitLabel = `Katalog ${typeLabel} No ${String(villa.catalogNumber || 1).padStart(2, '0')}`;

  const handleCekTanggalWA = (e) => {
    e.stopPropagation();
    const msgLines = [
      `Halo Admin Sekala Villa! 🖐️`,
      `Saya ingin cek ketersediaan tanggal untuk unit ini:`,
      ``,
      `📌 *Unit:* ${unitLabel}`,
      `📍 *Lokasi:* ${villa.location}${villa.subLocation ? ` (${villa.subLocation})` : ''}`,
      `👥 *Kapasitas:* ${villa.capacity} Pax`,
      `💰 *Harga Mulai:* ${formatRupiah(priceInfo.minPrice)} / malam`,
      ``,
      `Boleh cek tanggal yang masih available? Terima kasih! 🙏`
    ];
    const loc = (villa.location || '').toLowerCase();
    let phone = villa.whatsapp || '';
    if (!phone && Array.isArray(settings?.branchWhatsapps)) {
      const matched = settings.branchWhatsapps.find(b => b.branch && loc.includes(b.branch.toLowerCase()));
      if (matched?.phone) phone = matched.phone;
    }
    if (!phone) {
      if (loc.includes('tawangmangu')) phone = settings?.whatsappTawangmangu || settings?.whatsappPhoneTawangmangu || settings?.whatsappPhone || '6281381669735';
      else if (loc.includes('yogya') || loc.includes('jogja')) phone = settings?.whatsappJogja || settings?.whatsappPhoneJogja || settings?.whatsappPhone || '6281381669735';
      else phone = settings?.whatsappPhone || '6281381669735';
    }
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msgLines.join('\n'))}`, '_blank');
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-sand-200 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer group ${
        isLarge ? 'md:grid md:grid-cols-12 md:items-stretch' : ''
      }`}
    >
      {/* ── FOTO ── */}
      <div className={`relative overflow-hidden bg-sand-200 ${
        isLarge ? 'h-52 sm:h-64 md:h-full md:col-span-5' : 'h-48 sm:h-56'
      }`}>
        <img
          src={villa.image || (villa.images && villa.images[0])}
          alt={unitLabel}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Badge atas-kiri */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 flex-wrap">
          {isLarge && catNum && (
            <span className="bg-amber-400 text-brand-950 text-[11px] font-black px-2 py-0.5 rounded-full shadow-md flex items-center gap-1 border border-amber-500">
              Katalog {catNum}
            </span>
          )}
          <span className="bg-slate-950/80 backdrop-blur text-amber-300 text-[11px] font-extrabold px-2 py-0.5 rounded-full shadow flex items-center gap-1">
            <i className={`fa-solid ${typeIcon} text-[10px]`}></i> {typeLabel}
          </span>
          <span className={`${catColor} text-[11px] font-bold px-2 py-0.5 rounded-full shadow`}>
            {categoryBadge}
          </span>
        </div>

        {/* Rating kanan-atas */}
        <span className="absolute top-2.5 right-2.5 bg-white/95 text-sand-900 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
          <i className="fa-solid fa-star text-amber-500 text-[10px]"></i> {villa.rating}
        </span>

        {/* Lokasi kiri-bawah (Area penanda di atas lokasi utama agar tidak terpotong di mobile) */}
        <div className="absolute bottom-2 left-2 flex flex-col items-start gap-1 max-w-[65%]">
          {villa.subLocation && (
            <span className="bg-emerald-600/95 backdrop-blur text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md shadow leading-tight">
              {villa.subLocation}
            </span>
          )}
          <span className="bg-slate-950/80 backdrop-blur text-white text-[10px] font-medium px-2 py-0.5 rounded-lg flex items-center gap-1 leading-tight">
            <i className="fa-solid fa-location-dot text-emerald-400 text-[9px]"></i>
            <span>{villa.location}</span>
          </span>
        </div>

        {/* Foto count kanan-bawah */}
        <span className="absolute bottom-2 right-2 bg-white/95 text-sand-900 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow">
          <i className="fa-solid fa-images text-brand-700 text-[10px]"></i>
          {(villa.images || []).length} Foto
        </span>
      </div>

      {/* ── KONTEN ── */}
      <div className={`p-3 sm:p-5 flex-1 flex flex-col justify-between gap-2 sm:gap-3 ${
        isLarge ? 'md:col-span-7 md:p-6' : ''
      }`}>
        <div className="space-y-2">
          {/* Judul + badge #01 */}
          <div className="flex items-start gap-1.5 sm:gap-2">
            <span className="bg-amber-400 text-brand-950 text-[10px] sm:text-[11px] font-black px-1.5 py-0.5 rounded-md sm:rounded-lg border border-amber-500 shadow-sm shrink-0 mt-0.5 leading-none">
              #{String(villa.catalogNumber || 1).padStart(2, '0')}
            </span>
            <h3 className={`font-serif font-bold text-brand-900 leading-snug group-hover:text-brand-700 transition flex-1 ${
              isLarge ? 'text-lg sm:text-2xl' : 'text-xs sm:text-lg'
            }`}>
              {unitLabel}
            </h3>
          </div>

          {/* Kapasitas & kamar */}
          <div className="flex items-center gap-2.5 text-[11px] sm:text-xs text-sand-700 font-semibold">
            <span className="flex items-center gap-1">
              <i className="fa-solid fa-users text-brand-700 text-[10px]"></i>
              Max {villa.capacity} Pax
            </span>
            <span className="flex items-center gap-1">
              <i className="fa-solid fa-bed text-brand-700 text-[10px]"></i>
              {villa.bedrooms} Kamar
            </span>
          </div>

          {/* Fasilitas */}
          <div className="flex flex-wrap items-center gap-1.5">
            {isLarge ? (
              <>
                {(villa.features || []).slice(0, 5).map((f, i) => (
                  <span key={i} className="bg-sand-100 text-sand-800 text-[11px] font-semibold px-2 py-0.5 rounded-lg">
                    {f}
                  </span>
                ))}
                {(villa.features || []).length > 5 && (
                  <span className="text-[11px] text-sand-600 font-bold px-1">
                    +{(villa.features || []).length - 5}
                  </span>
                )}
              </>
            ) : (() => {
              const allFeats = villa.features || [];
              const primaryFeat = villa.featuredFeature && allFeats.includes(villa.featuredFeature)
                ? villa.featuredFeature : allFeats[0];
              const remainingCount = primaryFeat ? allFeats.length - 1 : allFeats.length;
              return (
                <>
                  {primaryFeat && (
                    <span className="bg-sand-100 text-sand-800 text-[11px] font-bold px-2 py-0.5 rounded-lg border border-sand-200 flex items-center gap-1">
                      <i className="fa-solid fa-circle-check text-emerald-600 text-[9px]"></i>
                      {primaryFeat}
                    </span>
                  )}
                  {remainingCount > 0 && (
                    <span className="bg-amber-100 text-brand-950 text-[11px] font-black px-2 py-0.5 rounded-lg border border-amber-300">
                      +{remainingCount}
                    </span>
                  )}
                </>
              );
            })()}
          </div>
        </div>

        {/* ── HARGA & TOMBOL ── */}
        <div className="space-y-2 pt-2.5 border-t border-sand-100">
          {/* Daftar Harga (toggle atau langsung) */}
          {isLarge ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px] bg-sand-50 p-2 rounded-xl border border-sand-200">
              {[
                { label: 'Weekday', price: priceInfo.weekdayPrice, badge: 'Harga Weekday' },
                { label: 'Jumat',   price: priceInfo.fridayPrice,  badge: 'Harga Jumat' },
                { label: 'Weekend', price: priceInfo.weekendPrice, badge: 'Harga Weekend' },
                { label: 'Minggu',  price: priceInfo.sundayPrice,  badge: 'Harga Minggu' },
              ].map(({ label, price, badge }) => (
                <div key={label} className={`text-center p-1.5 rounded-lg transition ${
                  priceInfo.isSpecificDate && priceInfo.dayBadge === badge
                    ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''
                }`}>
                  <span className="text-sand-500 font-bold block">{label}</span>
                  <strong className="text-brand-900 font-black">{formatRupiah(price)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setShowPriceList(prev => !prev); }}
                className="w-full text-[10px] sm:text-[11px] font-bold text-brand-900 bg-sand-50 hover:bg-sand-100 py-1.5 px-2 rounded-xl border border-sand-200 transition flex items-center justify-between"
              >
                <span className="flex items-center gap-1">
                  <i className="fa-solid fa-tags text-amber-500 text-[10px]"></i>
                  <span>Daftar Harga</span>
                </span>
                <span className="text-[9px] text-sand-500 flex items-center gap-1 font-semibold">
                  <span>{showPriceList ? 'Tutup' : '4 Tarif'}</span>
                  <i className={`fa-solid ${showPriceList ? 'fa-chevron-up' : 'fa-chevron-down'} text-[8px]`}></i>
                </span>
              </button>

              {showPriceList && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="grid grid-cols-2 gap-1 text-[9px] sm:text-[10px] bg-sand-50 p-1.5 rounded-xl border border-sand-200 mt-1.5"
                >
                  {[
                    { label: 'Weekday', price: priceInfo.weekdayPrice, badge: 'Harga Weekday' },
                    { label: 'Jumat',   price: priceInfo.fridayPrice,  badge: 'Harga Jumat' },
                    { label: 'Weekend', price: priceInfo.weekendPrice, badge: 'Harga Weekend' },
                    { label: 'Minggu',  price: priceInfo.sundayPrice,  badge: 'Harga Minggu' },
                  ].map(({ label, price, badge }) => (
                    <div key={label} className={`text-center p-1 rounded-lg transition ${
                      priceInfo.isSpecificDate && priceInfo.dayBadge === badge
                        ? 'bg-amber-300 text-brand-950 font-black ring-1 ring-amber-400' : ''
                    }`}>
                      <span className="text-sand-500 font-bold block text-[8px]">{label}</span>
                      <strong className="text-brand-900 font-black">{formatRupiah(price)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Harga display + tombol WA (Vertikal di layar kecil/grid 2 kolom agar tidak bertabrakan) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1">
            <div className="min-w-0">
              {priceInfo.isSpecificDate ? (
                <>
                  <span className="text-[9px] uppercase font-black text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded inline-block mb-0.5">
                    {priceInfo.dayBadge}
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm sm:text-lg font-black text-brand-900">
                      {formatRupiah(priceInfo.displayPrice)}
                    </span>
                    <span className="text-[9px] text-sand-500">/malam</span>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-[8px] sm:text-[9px] uppercase font-bold text-sand-500 block leading-tight">
                    Range Harga / Malam
                  </span>
                  <div className="flex items-baseline gap-1 flex-wrap">
                    <span className="text-xs sm:text-base font-black text-brand-900 leading-tight">
                      {priceInfo.minPrice === priceInfo.maxPrice
                        ? formatRupiah(priceInfo.minPrice)
                        : `${formatRupiah(priceInfo.minPrice)} – ${formatRupiah(priceInfo.maxPrice)}`}
                    </span>
                    <span className="text-[9px] text-sand-500">/malam</span>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleCekTanggalWA}
              className="w-full sm:w-auto justify-center bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-[11px] font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm border border-emerald-800 shrink-0"
              title={`Cek Tanggal ${unitLabel}`}
            >
              <i className="fa-brands fa-whatsapp text-sm text-emerald-200"></i>
              <span>Cek Tanggal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
