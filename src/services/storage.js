import { DEFAULT_BANNERS, DEFAULT_VILLAS, DEFAULT_SETTINGS, DEFAULT_REGIONS, DEFAULT_ARTICLES } from '../data/initialData';

const KEY_BANNERS = 'SEKALA_BANNERS';
const KEY_VILLAS = 'SEKALA_VILLAS';
const KEY_SETTINGS = 'SEKALA_SETTINGS';
const KEY_REGIONS = 'SEKALA_REGIONS';
const KEY_ARTICLES = 'SEKALA_ARTICLES';
const KEY_AUTH = 'SEKALA_ADMIN_AUTH';

export const storage = {
  getBanners: () => {
    try {
      const raw = localStorage.getItem(KEY_BANNERS);
      return raw ? JSON.parse(raw) : DEFAULT_BANNERS;
    } catch {
      return DEFAULT_BANNERS;
    }
  },
  saveBanners: (data) => {
    localStorage.setItem(KEY_BANNERS, JSON.stringify(data));
  },

  getVillas: () => {
    try {
      const raw = localStorage.getItem(KEY_VILLAS);
      if (!raw) return DEFAULT_VILLAS;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_VILLAS;
      // Sinkronkan features & originalName dari DEFAULT_VILLAS agar pencarian nama asli tetap bisa
      return parsed.map(v => {
        const def = DEFAULT_VILLAS.find(d => d.id === v.id);
        if (def) {
          const patch = {};
          // Selalu simpan nama asli DEFAULT sebagai originalName (untuk pencarian tersembunyi)
          if (def.name) patch.originalName = def.name;
          // Sinkronkan features jika dari default dan lebih sedikit
          if (!v.features || v.features.length < def.features.length) {
            patch.features = def.features;
          }
          return Object.keys(patch).length > 0 ? { ...v, ...patch } : v;
        }
        return v;
      });
    } catch {
      return DEFAULT_VILLAS;
    }
  },
  saveVillas: (data) => {
    localStorage.setItem(KEY_VILLAS, JSON.stringify(data));
  },

  getRegions: () => {
    try {
      const raw = localStorage.getItem(KEY_REGIONS);
      return raw ? JSON.parse(raw) : DEFAULT_REGIONS;
    } catch {
      return DEFAULT_REGIONS;
    }
  },
  saveRegions: (data) => {
    localStorage.setItem(KEY_REGIONS, JSON.stringify(data));
  },

  getArticles: () => {
    try {
      const raw = localStorage.getItem(KEY_ARTICLES);
      if (!raw) return DEFAULT_ARTICLES;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ARTICLES;
      // Sinkronkan field location dari DEFAULT_ARTICLES jika artikel belum punya location
      return parsed.map(a => {
        if (!a.location) {
          const def = DEFAULT_ARTICLES.find(d => d.id === a.id || d.slug === a.slug);
          if (def && def.location) return { ...a, location: def.location };
          // Tebak dari judul/tags/konten
          const text = `${a.title || ''} ${(a.tags || []).join(' ')} ${a.content || ''}`.toLowerCase();
          if (text.includes('jogja') || text.includes('yogyakarta') || text.includes('kaliurang') || text.includes('merapi')) {
            return { ...a, location: 'Yogyakarta' };
          }
          return { ...a, location: 'Tawangmangu' };
        }
        return a;
      });
    } catch {
      return DEFAULT_ARTICLES;
    }
  },
  saveArticles: (data) => {
    localStorage.setItem(KEY_ARTICLES, JSON.stringify(data));
  },

  getSettings: () => {
    try {
      const raw = localStorage.getItem(KEY_SETTINGS);
      return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
  saveSettings: (data) => {
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(data));
  },

  isAuth: () => localStorage.getItem(KEY_AUTH) === 'true',
  setAuth: (val) => localStorage.setItem(KEY_AUTH, val ? 'true' : 'false')
};
