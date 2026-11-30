import { storage } from './storage';
import { matchFacility, matchVillaSearch } from '../data/initialData';

// =========================================================================
// 🔗 KONFIGURASI REST API VPS SEKALA VILLA
// =========================================================================
// 1. Jika URL ini masih kosong (''), website otomatis memakai data lokal (offline).
// 2. Saat REST API dari VPS sudah ada, CUKUP MASUKKAN URL VPS DI BAWAH INI:
//    Contoh: 'https://api.domainvpskamu.com/api' atau 'http://103.150.xxx.xxx:8000/api'
// =========================================================================
export const API_BASE_URL = import.meta.env.VITE_API_URL || '';

// Header opsional (misal butuh API Key dari VPS)
const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

/**
 * Normalisasi data villa dari API agar sesuai dengan komponen React
 */
function buildApiUrl(endpoint, params = {}) {
  // Jika endpoint diawali slash, hilangkan
  const ep = endpoint.replace(/^\//, '');
  const query = new URLSearchParams(params);

  // Jika API_BASE_URL mengandung /api, kita dukung route query (?route=xxx) sebagai format fleksibel Hostinger/cPanel
  const hasRouteSupport = API_BASE_URL.includes('/api');
  if (hasRouteSupport) {
    const [pathPart, directQuery] = ep.split('?');
    if (directQuery) {
      const sp = new URLSearchParams(directQuery);
      for (const [k, v] of sp.entries()) query.append(k, v);
    }
    query.set('route', pathPart);
    return `${API_BASE_URL}/index.php?${query.toString()}`;
  }

  const qs = query.toString() ? `?${query.toString()}` : '';
  return `${API_BASE_URL}/${ep}${qs}`;
}
function normalizeVilla(item) {
  if (!item) return null;
  return {
    id: item.id || `v-${Math.random()}`,
    catalogNumber: item.catalogNumber || item.catalog_number || item.no_katalog || null,
    name: item.name || item.nama || 'Unit Sekala',
    // Normalisasi Tipe: villa / glamping / homestay
    propertyType: (item.propertyType || item.property_type || item.type || item.tipe || 'villa').toLowerCase(),
    category: item.category || item.kategori || 'Standard',
    location: item.location || item.lokasi || 'Tawangmangu',
    subLocation: item.subLocation || item.sub_location || '',
    capacity: parseInt(item.capacity || item.kapasitas || 4),
    bedrooms: parseInt(item.bedrooms || item.kamar || 1),
    price: parseInt(item.price || item.harga || item.price_start || 500000),
    priceFriday: item.priceFriday ? parseInt(item.priceFriday) : null,
    priceWeekend: item.priceWeekend ? parseInt(item.priceWeekend) : null,
    priceSunday: item.priceSunday ? parseInt(item.priceSunday) : null,
    rating: parseFloat(item.rating || 4.8),
    badge: item.badge || item.label || '',
    whatsapp: item.whatsapp || '',
    image: item.image || item.foto_utama || (item.images && item.images[0]) || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800',
    images: Array.isArray(item.images) ? item.images : (item.image ? [item.image] : []),
    features: Array.isArray(item.features || item.fasilitas) ? (item.features || item.fasilitas) : [],
    featuredFeature: item.featuredFeature || item.featured_feature || '',
    desc: item.desc || item.description || item.deskripsi || ''
  };
}

export const villaApi = {
  isConfigured() {
    return Boolean(API_BASE_URL && API_BASE_URL.trim() !== '');
  },

  async getVillas(filters = {}) {
    // 1. JIKA REST API VPS AKTIF
    if (this.isConfigured()) {
      try {
        const query = new URLSearchParams();
        
        if (filters.search && filters.search.trim()) {
          query.append('q', filters.search.trim());
          query.append('search', filters.search.trim());
        }
        if (filters.propertyType && filters.propertyType !== 'all') {
          query.append('type', filters.propertyType);
          query.append('property_type', filters.propertyType);
        }
        if (filters.location && filters.location !== 'all') {
          query.append('location', filters.location);
        }
        if (filters.category && filters.category !== 'all') {
          query.append('category', filters.category);
        }
        if (filters.capacity && filters.capacity > 0) {
          query.append('min_capacity', filters.capacity);
        }
        if (filters.budget) {
          query.append('max_price', filters.budget);
        }
        if (filters.facilities && filters.facilities.length > 0) {
          filters.facilities.forEach(fac => query.append('facility', fac));
        } else if (filters.facility && filters.facility !== 'all') {
          query.append('facility', filters.facility);
        }

        const url = buildApiUrl('villas', Object.fromEntries(query.entries()));
        const res = await fetch(url, { headers: DEFAULT_HEADERS });
        
        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
        
        const json = await res.json();
        const rawList = Array.isArray(json) ? json : (json.data || []);
        if (rawList.length > 0) {
          return rawList.map(normalizeVilla);
        }
        // Jika dari API database masih 0 unit, gunakan fallback data lokal agar katalog langsung tampil lengkap
        console.info('ℹ️ Data API kosong, menggunakan data lokal');
      } catch (err) {
        console.warn('⚠️ Gagal terhubung ke REST API VPS, menggunakan fallback lokal:', err.message);
      }
    }

    // 2. FALLBACK LOKAL (Jika API belum ada atau gagal dihubungi)
    const all = storage.getVillas();
    return all.filter(v => {
      // Filter Pencarian Teks & Nomor Katalog Cerdas (Real-time)
      if (filters.search && !matchVillaSearch(v, filters.search)) {
        return false;
      }

      if (filters.propertyType && filters.propertyType !== 'all') {
        const pType = (v.propertyType || 'villa').toLowerCase();
        if (pType !== filters.propertyType.toLowerCase()) return false;
      }
      if (filters.location && filters.location !== 'all' && v.location !== filters.location) return false;
      if (filters.category && filters.category !== 'all' && (v.category || 'Standard') !== filters.category) return false;
      if (filters.capacity && filters.capacity > 0 && v.capacity < filters.capacity) return false;
      if (filters.bedrooms && filters.bedrooms > 0 && (v.bedrooms || 1) < filters.bedrooms) return false;
      // Toleransi harga mendekati (±15% atau maks 200-250rb)
      if (filters.minPrice && filters.minPrice > 0) {
        const minTolerance = Math.min(filters.minPrice * 0.15, 200000);
        const effectiveMin = Math.max(0, filters.minPrice - minTolerance);
        if (v.price < effectiveMin) return false;
      }
      if (filters.budget && filters.budget > 0) {
        const maxTolerance = Math.min(filters.budget * 0.15, 250000);
        const effectiveMax = filters.budget + maxTolerance;
        if (v.price > effectiveMax) return false;
      }
      
      // Filter Multi-select Facilities (Bisa pilih banyak fasilitas sekaligus)
      if (filters.facilities && Array.isArray(filters.facilities) && filters.facilities.length > 0) {
        const itemFeatures = v.features || [];
        const hasAny = filters.facilities.some(selectedFac => matchFacility(itemFeatures, selectedFac));
        if (!hasAny) return false;
      } else if (filters.facility && filters.facility !== 'all') {
        const hasFac = matchFacility(v.features, filters.facility);
        if (!hasFac) return false;
      }
      return true;
    });
  },

  async getBanners() {
    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('banners');
        const res = await fetch(url, { headers: DEFAULT_HEADERS });
        if (res.ok) {
          const json = await res.json();
          return Array.isArray(json) ? json : (json.data || []);
        }
      } catch (err) {
        console.warn('⚠️ Gagal fetch banner dari VPS, menggunakan fallback:', err.message);
      }
    }
    return storage.getBanners();
  },

  async getSettings() {
    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('settings');
        const res = await fetch(url, { headers: DEFAULT_HEADERS });
        if (res.ok) {
          const json = await res.json();
          return json.data || json;
        }
      } catch (err) {
        console.warn('⚠️ Gagal fetch settings dari VPS, menggunakan fallback:', err.message);
      }
    }
    return storage.getSettings();
  },

  async saveBanner(bannerData) {
    const all = storage.getBanners ? storage.getBanners() : [];
    const exists = all.some(b => b.id === bannerData.id);
    const updated = exists ? all.map(b => b.id === bannerData.id ? bannerData : b) : [...all, bannerData];
    if (storage.saveBanners) storage.saveBanners(updated);

    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('banners');
        await fetch(url, {
          method: 'POST',
          headers: DEFAULT_HEADERS,
          body: JSON.stringify(bannerData)
        });
      } catch (err) {
        console.warn('⚠️ Gagal simpan banner ke API:', err.message);
      }
    }
    return updated;
  },

  async deleteBanner(id) {
    const all = storage.getBanners ? storage.getBanners() : [];
    const updated = all.filter(b => b.id !== id);
    if (storage.saveBanners) storage.saveBanners(updated);

    if (this.isConfigured()) {
      try {
        const url = buildApiUrl(`banners?id=${encodeURIComponent(id)}`);
        await fetch(url, {
          method: 'DELETE',
          headers: DEFAULT_HEADERS
        });
      } catch (err) {
        console.warn('⚠️ Gagal hapus banner ke API:', err.message);
      }
    }
    return updated;
  },

  async saveRegion(regionData) {
    const all = storage.getRegions ? storage.getRegions() : [];
    const exists = all.some(r => r.id === regionData.id);
    const updated = exists ? all.map(r => r.id === regionData.id ? regionData : r) : [...all, regionData];
    if (storage.saveRegions) storage.saveRegions(updated);

    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('regions');
        await fetch(url, {
          method: 'POST',
          headers: DEFAULT_HEADERS,
          body: JSON.stringify(regionData)
        });
      } catch (err) {
        console.warn('⚠️ Gagal simpan region ke API:', err.message);
      }
    }
    return updated;
  },

  async deleteRegion(id) {
    const all = storage.getRegions ? storage.getRegions() : [];
    const updated = all.filter(r => r.id !== id);
    if (storage.saveRegions) storage.saveRegions(updated);

    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('regions', { id });
        await fetch(url, {
          method: 'DELETE',
          headers: DEFAULT_HEADERS,
          body: JSON.stringify({ id })
        });
      } catch (err) {
        console.warn('⚠️ Gagal hapus region ke API:', err.message);
      }
    }
    return updated;
  },

  async getRegions() {
    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('regions');
        const res = await fetch(url, { headers: DEFAULT_HEADERS });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json) && json.length > 0) return json;
        }
      } catch (err) {
        console.warn('⚠️ Gagal fetch regions dari API:', err.message);
      }
    }
    return storage.getRegions ? storage.getRegions() : [];
  },

  // =========================================================================
  // SAVE / UPDATE ke database (CMS Admin)
  // =========================================================================

  async saveVilla(villaData, isNew = false) {
    // Selalu simpan ke localStorage sebagai cache
    const all = storage.getVillas();
    const updated = isNew
      ? [villaData, ...all.filter(v => v.id !== villaData.id)]
      : all.map(v => v.id === villaData.id ? villaData : v);
    storage.saveVillas(updated);

    // Kirim ke API jika tersedia
    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('villas');
        const res = await fetch(url, {
          method: 'POST',
          headers: DEFAULT_HEADERS,
          body: JSON.stringify(villaData),
        });
        if (!res.ok) console.warn('⚠️ Gagal simpan villa ke API:', await res.text());
      } catch (err) {
        console.warn('⚠️ Gagal simpan villa ke API:', err.message);
      }
    }
    return updated;
  },

  async deleteVilla(id) {
    const all = storage.getVillas();
    const updated = all.filter(v => v.id !== id);
    storage.saveVillas(updated);

    if (this.isConfigured()) {
      try {
        const url = buildApiUrl(`villas?id=${encodeURIComponent(id)}`);
        await fetch(url, {
          method: 'DELETE',
          headers: DEFAULT_HEADERS,
        });
      } catch (err) {
        console.warn('⚠️ Gagal hapus villa dari API:', err.message);
      }
    }
    return updated;
  },

  async saveSettings(settingsObj) {
    // Simpan ke localStorage
    storage.saveSettings(settingsObj);

    // Kirim ke API
    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('settings');
        const res = await fetch(url, {
          method: 'POST',
          headers: DEFAULT_HEADERS,
          body: JSON.stringify(settingsObj),
        });
        if (!res.ok) console.warn('⚠️ Gagal simpan settings ke API:', await res.text());
      } catch (err) {
        console.warn('⚠️ Gagal simpan settings ke API:', err.message);
      }
    }
    return settingsObj;
  },

  async saveArticle(article, isNew = false) {
    const all = storage.getArticles ? storage.getArticles() : [];
    const updated = isNew
      ? [article, ...all.filter(a => a.id !== article.id)]
      : all.map(a => a.id === article.id ? article : a);
    if (storage.saveArticles) storage.saveArticles(updated);

    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('articles');
        await fetch(url, {
          method: 'POST',
          headers: DEFAULT_HEADERS,
          body: JSON.stringify(article),
        });
      } catch (err) {
        console.warn('⚠️ Gagal simpan artikel ke API:', err.message);
      }
    }
    return updated;
  },

  async deleteArticle(id) {
    const all = storage.getArticles ? storage.getArticles() : [];
    const updated = all.filter(a => a.id !== id);
    if (storage.saveArticles) storage.saveArticles(updated);

    if (this.isConfigured()) {
      try {
        const url = buildApiUrl(`articles?id=${encodeURIComponent(id)}`);
        await fetch(url, {
          method: 'DELETE',
          headers: DEFAULT_HEADERS,
        });
      } catch (err) {
        console.warn('⚠️ Gagal hapus artikel dari API:', err.message);
      }
    }
    return updated;
  },

  async getArticles() {
    if (this.isConfigured()) {
      try {
        const url = buildApiUrl('articles');
        const res = await fetch(url, { headers: DEFAULT_HEADERS });
        if (res.ok) {
          const json = await res.json();
          return Array.isArray(json) ? json : (json.data || []);
        }
      } catch (err) {
        console.warn('⚠️ Gagal fetch artikel dari API:', err.message);
      }
    }
    return storage.getArticles ? storage.getArticles() : [];
  },

  async uploadPhoto(file) {
    const formData = new FormData();
    formData.append('file', file);
    const url = buildApiUrl('upload');
    const res = await fetch(url, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Gagal upload' }));
      throw new Error(err.error || 'Gagal upload');
    }
    return await res.json();
  },
};
