import React, { useState, useEffect, useRef } from 'react';

export default function FloatingActionBalloons({
  filters = {},
  displayCount = 0,
  isLanding = false,
  onClickFilter,
  onClickRekomendasi,
}) {
  const [pos, setPos] = useState({ x: null, y: null });
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const containerRef = useRef(null);

  // Ikuti tinggi keyboard virtual di HP menggunakan visualViewport
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const handleViewport = () => {
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardOffset(offset);
    };
    vv.addEventListener('resize', handleViewport);
    vv.addEventListener('scroll', handleViewport);
    return () => {
      vv.removeEventListener('resize', handleViewport);
      vv.removeEventListener('scroll', handleViewport);
    };
  }, []);

  // Bangun label dinamis sesuai apa yang dipilih & diketik user
  const getDynamicFilterLabel = () => {
    const parts = [];
    if (filters.search && filters.search.trim()) {
      parts.push(`"${filters.search.trim().slice(0, 14)}"`);
    }
    if (filters.location && filters.location !== 'all') {
      parts.push(filters.location);
    }
    if (filters.propertyType && filters.propertyType !== 'all') {
      parts.push(filters.propertyType.charAt(0).toUpperCase() + filters.propertyType.slice(1));
    }
    if (filters.minCapacity && Number(filters.minCapacity) > 0) {
      parts.push(`${filters.minCapacity}+ Pax`);
    }
    if (parts.length > 0) {
      return `${parts.join(' • ')} (${displayCount})`;
    }
    return isLanding ? `Jelajahi Katalog (${displayCount})` : `Sesuaikan Pilihan Villa (${displayCount})`;
  };

  // Drag handlers (Mouse & Touch)
  const startDrag = (clientX, clientY) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const currentX = pos.x !== null ? pos.x : (rect ? rect.left : window.innerWidth - 200);
    const currentY = pos.y !== null ? pos.y : (rect ? rect.top : window.innerHeight - 160);
    dragRef.current = {
      active: true,
      moved: false,
      startX: clientX,
      startY: clientY,
      origX: currentX,
      origY: currentY,
    };
  };

  useEffect(() => {
    const onMove = (clientX, clientY) => {
      if (!dragRef.current.active) return;
      const dx = clientX - dragRef.current.startX;
      const dy = clientY - dragRef.current.startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        dragRef.current.moved = true;
      }
      if (!dragRef.current.moved) return;

      const el = containerRef.current;
      const w = el ? el.offsetWidth : 180;
      const h = el ? el.offsetHeight : 90;
      const maxX = Math.max(8, window.innerWidth - w - 8);
      const maxY = Math.max(8, window.innerHeight - h - 8 - keyboardOffset);

      setPos({
        x: Math.min(maxX, Math.max(8, dragRef.current.origX + dx)),
        y: Math.min(maxY, Math.max(8, dragRef.current.origY + dy)),
      });
    };

    const handleMouseMove = (e) => onMove(e.clientX, e.clientY);
    const handleTouchMove = (e) => {
      if (dragRef.current.active && e.touches[0]) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handleEnd = () => {
      dragRef.current.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleEnd);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [keyboardOffset]);

  const stylePos = pos.x !== null && pos.y !== null
    ? { left: `${pos.x}px`, top: `${Math.max(8, pos.y - keyboardOffset)}px`, right: 'auto', bottom: 'auto' }
    : { bottom: `${(window.innerWidth < 640 ? 96 : 24) + keyboardOffset}px`, right: '16px' };

  const handleSafeClick = (cb) => {
    if (dragRef.current.moved) return;
    if (cb) cb();
  };

  return (
    <div
      ref={containerRef}
      style={stylePos}
      onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
      onTouchStart={(e) => e.touches[0] && startDrag(e.touches[0].clientX, e.touches[0].clientY)}
      className="fixed z-40 flex flex-col items-end gap-2 cursor-grab active:cursor-grabbing select-none touch-none transition-[bottom] duration-150"
      title="Geser balon ke mana saja"
    >
      {!isLanding && (
        <button
          type="button"
          onClick={() => handleSafeClick(onClickRekomendasi)}
          className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-black text-xs px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl shadow-xl border-2 border-brand-700 transition-transform flex items-center gap-1.5 sm:gap-2 hover:scale-105 active:scale-95 opacity-95 hover:opacity-100"
        >
          <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-amber-400 text-brand-950 flex items-center justify-center text-[10px] sm:text-xs">
            <i className="fa-solid fa-star"></i>
          </span>
          <span className="text-[11px] sm:text-xs font-bold">Rekomendasi</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => handleSafeClick(onClickFilter)}
        className="bg-amber-400 hover:bg-amber-300 text-brand-950 font-black text-xs px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl shadow-xl border-2 border-amber-500 transition-transform flex items-center gap-1.5 sm:gap-2 hover:scale-105 active:scale-95 group opacity-95 hover:opacity-100 max-w-[260px]"
      >
        <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-brand-950 text-amber-300 flex items-center justify-center text-[10px] sm:text-xs shrink-0">
          <i className={`fa-solid ${isLanding ? 'fa-compass' : 'fa-sliders'}`}></i>
        </span>
        <span className="text-[11px] sm:text-xs font-bold truncate">
          {getDynamicFilterLabel()}
        </span>
      </button>
    </div>
  );
}
