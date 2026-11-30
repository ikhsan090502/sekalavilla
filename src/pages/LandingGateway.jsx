import React from 'react';
import { DEFAULT_REGIONS } from '../data/initialData';

const REGION_PRESETS = {
  tawangmangu: {
    locValue: 'Tawangmangu',
    iconClass: 'fa-mountain-sun',
    badgeLabel: 'Dingin & Sejuk',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
    desc: 'Lereng Gunung Lawu, Sekipan, Pancot, Blumbang, kebun teh Kemuning. Udara dingin & sejuk.'
  },
  yogyakarta: {
    locValue: 'Yogyakarta',
    iconClass: 'fa-landmark',
    badgeLabel: 'Asri & Wisata',
    image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
    desc: 'Kawasan Kaliurang, lereng Merapi, Sleman, & dekat kota. Nuansa estetik, tenang, & strategis.'
  }
};

export default function LandingGateway({ onSelectLocation, onSkip, settings, villas = [], regions = [] }) {
  const activeRegions = (regions && regions.length > 0) ? regions : DEFAULT_REGIONS;
  const waPhone = settings?.whatsappPhone || '6281381669735';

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
            className="text-[11px] sm:text-xs text-sand-700 hover:text-brand-900 font-bold transition flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-white hover:bg-sand-100 border border-sand-200 shadow-xs active:scale-95"
          >
            <span>Lewati & Lihat Semua Unit</span>
            <i className="fa-solid fa-arrow-right text-[10px] text-terracotta-600"></i>
          </button>
        </div>
      </header>

      {/* MAIN: PILIH LOKASI */}
      <main className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 w-full flex-1 flex flex-col justify-center">
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-10 space-y-2">
          <span className="bg-amber-100 text-brand-900 border border-amber-300 text-[10px] sm:text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 shadow-xs">
            <i className="fa-solid fa-map-location-dot text-brand-700"></i> Pilih Lokasi Liburan
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-brand-900 leading-tight">
            Mau Liburan ke Mana?
          </h1>
          <p className="text-xs sm:text-sm text-sand-600 leading-relaxed max-w-lg mx-auto">
            Tentukan tujuan liburan Anda untuk melihat katalog villa, glamping, dan homestay terverifikasi.
          </p>
        </div>

        {/* KARTU PILIHAN LOKASI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {activeRegions.map((reg) => {
            const idLow = (reg.id || '').toLowerCase();
            const preset = REGION_PRESETS[idLow] || {};
            const locValue = reg.locValue || preset.locValue || reg.name?.split(' ')[0] || reg.id;
            const locKey = locValue.toLowerCase();

            const unitCount = villas.filter(v => {
              const vLoc = (v.location || '').toLowerCase();
              if (idLow === 'yogyakarta') {
                return vLoc.includes('yogyakarta') || vLoc.includes('jogja');
              }
              return vLoc.includes(locKey);
            }).length;

            const imgUrl = reg.image || preset.image || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80';
            const badgeIcon = preset.iconClass || 'fa-location-dot';
            const badgeText = preset.badgeLabel || reg.badge || 'Destinasi';
            const descText = reg.desc || preset.desc || `Pilihan villa & glamping terbaik di kawasan ${reg.name}.`;
            const shortName = reg.name?.split('&')[0]?.trim() || locValue;

            return (
              <div 
                key={reg.id || locValue}
                onClick={() => onSelectLocation(locValue)}
                className="group cursor-pointer bg-white rounded-3xl border-2 border-sand-200 hover:border-amber-500 shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col justify-between hover:-translate-y-1.5 active:scale-[0.99]"
              >
                <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-brand-900">
                  <img 
                    src={imgUrl} 
                    alt={reg.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"></div>
                  
                  <span className="absolute top-3 left-3 bg-amber-400 text-brand-950 text-xs font-black px-3 py-1 rounded-full shadow-md inline-flex items-center gap-1.5 border border-amber-500">
                    <i className={`fa-solid ${badgeIcon} text-[10px]`}></i>
                    <span>{badgeText}</span>
                  </span>

                  <span className="absolute bottom-3 left-3 bg-brand-900/90 text-amber-300 text-xs font-black px-2.5 py-1 rounded-xl backdrop-blur-md border border-amber-400/40">
                    {unitCount} Unit Tersedia
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="font-serif font-bold text-lg sm:text-xl text-brand-900 leading-tight group-hover:text-terracotta-600 transition">
                      {reg.name}
                    </h2>
                    <p className="text-xs text-sand-600 mt-1.5 line-clamp-2 leading-relaxed font-medium">
                      {descText}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectLocation(locValue);
                    }}
                    className="mt-2 w-full bg-amber-400 group-hover:bg-amber-300 text-brand-950 font-black text-xs sm:text-sm py-2.5 px-4 rounded-xl border border-amber-500 shadow-sm flex items-center justify-center gap-2 transition active:scale-95"
                  >
                    <span>Pilih {shortName}</span>
                    <i className="fa-solid fa-arrow-right text-xs"></i>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3 VALUE UNGGULAN SEKALA VILLA (TRUST BADGES) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mt-8">
          <div className="bg-white border border-sand-200 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <i className="fa-solid fa-location-crosshairs text-xs sm:text-sm"></i>
            </span>
            <div>
              <strong className="text-xs text-brand-900 block">Free Antar Survey Villa</strong>
              <span className="text-[10px] text-sand-500">Bisa cek villa langsung ke lokasi bersama tim</span>
            </div>
          </div>

          <div className="bg-white border border-sand-200 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-brand-900 flex items-center justify-center shrink-0">
              <i className="fa-solid fa-fire-burner text-xs sm:text-sm"></i>
            </span>
            <div>
              <strong className="text-xs text-brand-900 block">Bonus Alat BBQ Portable</strong>
              <span className="text-[10px] text-sand-500">Peminjaman alat panggangan siap pakai</span>
            </div>
          </div>

          <div className="bg-white border border-sand-200 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <span className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <i className="fa-solid fa-shield-check text-xs sm:text-sm"></i>
            </span>
            <div>
              <strong className="text-xs text-brand-900 block">100% Host Terverifikasi</strong>
              <span className="text-[10px] text-sand-500">Harga langsung tanpa mark-up liar</span>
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
    </div>
  );
}
