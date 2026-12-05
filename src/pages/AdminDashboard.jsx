import React, { useState, useMemo } from 'react';
import { storage } from '../services/storage';
import { villaApi } from '../services/api';
import { formatRupiah, DEFAULT_BANNERS, DEFAULT_VILLAS, DEFAULT_SETTINGS, ADDONS_DATA } from '../data/initialData';
import { scrapeGoogleMaps } from '../services/scraper';

// =====================================================================
// DAFTAR AKUN ADMIN (tambahkan akun sub-admin baru di sini)
// =====================================================================
const ADMIN_ACCOUNTS = [
  {
    username: 'admin',
    password: 'sekala2026',
    role: 'superadmin',
    name: 'Super Admin',
    location: null, // null = akses semua lokasi
    emoji: '🛡️'
  },
  {
    username: 'admin.tawang',
    password: 'tawang2026',
    role: 'subadmin',
    name: 'Sub Admin Tawangmangu',
    location: 'Tawangmangu', // hanya bisa edit villa Tawangmangu
    emoji: '🏔️'
  }
];

// =====================================================================
// HELPER FORMAT RUPIAH TITIK RIBUAN INPUT (Misal: 1500000 -> 1.500.000)
// =====================================================================
export const formatRupiahInput = (val) => {
  if (val === '' || val === null || val === undefined) return '';
  const numStr = String(val).replace(/\D/g, '');
  if (!numStr) return '';
  return new Intl.NumberFormat('id-ID').format(parseInt(numStr, 10));
};

export const parseRupiahInput = (val) => {
  if (val === '' || val === null || val === undefined) return '';
  const cleaned = String(val).replace(/\D/g, '');
  return cleaned ? parseInt(cleaned, 10) : '';
};

export default function AdminDashboard({ onBackToSite, onDataChanged }) {
  // Cek user tersimpan di localStorage
  const getSavedUser = () => {
    try {
      const raw = localStorage.getItem('SEKALA_ADMIN_USER');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  };

  const savedUser = getSavedUser();
  const [isLoggedIn, setIsLoggedIn] = useState(storage.isAuth() && Boolean(savedUser));
  const [currentUser, setCurrentUser] = useState(savedUser);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [activeTab, setActiveTab] = useState('villas');

  // Helper: apakah user boleh edit villa ini?
  const canEditVilla = (villa) => {
    if (!currentUser || currentUser.role === 'superadmin' || !currentUser.location) return true;
    const loc = (villa.location || '').toLowerCase();
    const userLoc = (currentUser.location || '').toLowerCase();
    return loc.includes(userLoc);
  };

  // Helper: apakah super admin?
  const isSuperAdmin = !currentUser || currentUser.role === 'superadmin';
  const [toastMsg, setToastMsg] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Storage States
  const [banners, setBanners] = useState(storage.getBanners());
  const [villas, setVillas] = useState(storage.getVillas());
  const [adminLocFilter, setAdminLocFilter] = useState('all');
  const [regions, setRegions] = useState(storage.getRegions());
  const [articles, setArticles] = useState(storage.getArticles());
  const [settings, setSettings] = useState(storage.getSettings());

  // Article Modal States
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [articleLocFilter, setArticleLocFilter] = useState('all');
  const [articleSearchQuery, setArticleSearchQuery] = useState('');
  const [articleForm, setArticleForm] = useState({
    title: '',
    category: 'Panduan Wisata',
    location: isSuperAdmin ? 'Tawangmangu' : (currentUser?.location || 'Tawangmangu'),
    image: '',
    imagePosition: 'top-full',
    summary: '',
    content: '',
    author: 'Admin Sekala',
    metaTitle: '',
    metaDesc: '',
    focusKeyword: '',
    tagsText: '',
    readingTime: '3 Menit'
  });
  const [articleImgDragging, setArticleImgDragging] = React.useState(false);
  const [articleImgUploading, setArticleImgUploading] = React.useState(false);

  // Region / Type Custom Form State
  const [newRegionName, setNewRegionName] = useState('');
  const [newRegionBadge, setNewRegionBadge] = useState('');
  const [selectedRegionForType, setSelectedRegionForType] = useState('tawangmangu');
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeIcon, setNewTypeIcon] = useState('fa-house');

  // Banner Modal
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [bannerLocFilter, setBannerLocFilter] = useState('all');
  const [bannerSearchQuery, setBannerSearchQuery] = useState('');
  const [bannerImgDragging, setBannerImgDragging] = useState(false);
  const [bannerForm, setBannerForm] = useState({
    imageUrl: '',
    location: 'Semua Lokasi',
    hasText: true,
    badge: '',
    title: '',
    subtitle: '',
    btnText: '',
    btnLink: ''
  });

  // Villa / Accommodation Modal
  const [villaModalOpen, setVillaModalOpen] = useState(false);
  const [editingVilla, setEditingVilla] = useState(null);
  const [deleteConfirmVilla, setDeleteConfirmVilla] = useState(null);
  const [villaSearchQuery, setVillaSearchQuery] = useState('');
  // Generic delete confirm modal (artikel, banner, daerah, tipe)
  const [deleteConfirmData, setDeleteConfirmData] = useState(null);
  const [villaForm, setVillaForm] = useState({
    name: '',
    hideName: true,
    catalogNumber: 1,
    propertyType: 'villa', // villa | glamping | homestay
    category: 'Standard',  // Budget | Standard | Premium
    location: 'Tawangmangu',
    subLocation: '',
    capacity: 8,
    bedrooms: 3,
    price: 1500000,
    priceFriday: '',
    priceWeekend: '',
    priceSunday: '',
    rating: 4.8,
    badge: '',
    whatsapp: '', // Nomor WA khusus unit jika ada
    imagesText: '',
    features: ['Private Pool'],
    featuredFeature: '', // Fasilitas utama pilihan yang ditampilkan di kartu 2 baris
    desc: ''
  });

  // Scraper Google Maps States
  const [scraperModalOpen, setScraperModalOpen] = useState(false);
  const [scraperInput, setScraperInput] = useState('');
  const [isScraping, setIsScraping] = useState(false);
  const [scrapedResult, setScrapedResult] = useState(null);
  const [scraperError, setScraperError] = useState('');

  // Promo Form State
  const [promoImgDragging, setPromoImgDragging] = useState(false);
  const [promoForm, setPromoForm] = useState({
    promoEnabled: settings.promoEnabled !== false,
    location: settings.promoLocation || 'Semua Lokasi',
    promoTitle: settings.promoTitle || 'Diskon Rp 150.000 + Free Alat BBQ Set!',
    promoSubtitle: settings.promoSubtitle || 'Khusus booking minggu ini melalui website resmi Sekala Villa!',
    promoCode: settings.promoCode || 'SEKALAADS150',
    promoDiscount: settings.promoDiscount || 'Rp 150.000 + Bonus Free Alat BBQ Set',
    promoImageUrl: settings.promoImageUrl || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80'
  });

  // State Pengaturan Tampilan Deskripsi Unit
  const [showVillaDescription, setShowVillaDescription] = useState(settings.showVillaDescription !== false);

  // WA Settings Form State
  const [waPhone, setWaPhone] = useState(settings.whatsappPhone || '6281381669735');
  const [waTawangmangu, setWaTawangmangu] = useState(settings.whatsappTawangmangu || '6281381669735');
  const [waJogja, setWaJogja] = useState(settings.whatsappJogja || '6281381669735');
  const [branchWhatsapps, setBranchWhatsapps] = useState(Array.isArray(settings.branchWhatsapps) ? settings.branchWhatsapps : []);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchPhone, setNewBranchPhone] = useState('');
  const [waBBQ, setWaBBQ] = useState(settings.whatsappBBQ || '6281381669735');
  const [waJeep, setWaJeep] = useState(settings.whatsappJeep || '6281381669735');
  const [waPS, setWaPS] = useState(settings.whatsappPS || '6281381669735');
  const [waCatering, setWaCatering] = useState(settings.whatsappCatering || '6281381669735');
  const [waTemplateVilla, setWaTemplateVilla] = useState(settings.waTemplateVilla || '');
  const [waTemplateAddon, setWaTemplateAddon] = useState(settings.waTemplateAddon || '');

  // Add-Ons & Rekomendasi States
  const [customAddons, setCustomAddons] = useState(() => {
    if (Array.isArray(settings?.customAddons) && settings.customAddons.length > 0) {
      return settings.customAddons;
    }
    const list = [];
    Object.entries(ADDONS_DATA || {}).forEach(([catId, catObj]) => {
      (catObj.packages || []).forEach(pkg => {
        list.push({
          ...pkg,
          category: catId,
          location: 'Semua Lokasi',
          isRecommended: pkg.tag?.toLowerCase().includes('best') || pkg.tag?.toLowerCase().includes('favorit') || false
        });
      });
    });
    return list;
  });
  const [addonModalOpen, setAddonModalOpen] = useState(false);
  const [editingAddon, setEditingAddon] = useState(null);
  const [addonLocFilter, setAddonLocFilter] = useState('all');
  const [addonCatFilter, setAddonCatFilter] = useState('all');
  const [addonForm, setAddonForm] = useState({
    name: '',
    category: 'catering',
    customCategory: '',
    location: 'Tawangmangu',
    price: 150000,
    tag: 'Best Seller',
    summary: '',
    itemsText: '',
    isRecommended: true
  });

  // Sub-Accounts Management States
  const [subAccounts, setSubAccounts] = useState(() => {
    const saved = settings?.subAccounts;
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return ADMIN_ACCOUNTS.filter(a => a.role !== 'superadmin').map(a => ({
      ...a,
      permissions: ['villas', 'regions']
    }));
  });
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [accountStep, setAccountStep] = useState(1);
  const [accountLocFilter, setAccountLocFilter] = useState('all');
  const [accountSearchQuery, setAccountSearchQuery] = useState('');
  const [accountForm, setAccountForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    name: '',
    email: '',
    whatsapp: '',
    entity: 'sekala',
    location: 'Tawangmangu',
    emoji: 'Admin Cabang',
    permissions: ['villas', 'regions']
  });

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const allAccounts = [ADMIN_ACCOUNTS[0], ...subAccounts];
    const account = allAccounts.find(
      a => a.username === username.trim() && a.password === password
    );
    if (account) {
      storage.setAuth(true);
      localStorage.setItem('SEKALA_ADMIN_USER', JSON.stringify(account));
      setCurrentUser(account);
      setIsLoggedIn(true);
      setLoginError(false);
      // Set default active tab sesuai hak akses
      if (account.role !== 'superadmin') {
        const perms = Array.isArray(account.permissions) && account.permissions.length > 0
          ? account.permissions
          : ['villas', 'regions'];
        setActiveTab(perms[0]);
      } else {
        setActiveTab('villas');
      }
      triggerToast(`Selamat datang, ${account.name}! ${account.emoji}`);
    } else {
      setLoginError(true);
    }
  };

  // SUB-ACCOUNT HANDLERS
  const handleOpenAddAccount = () => {
    setEditingAccount(null);
    setAccountStep(1);
    setAccountForm({
      username: '',
      password: '',
      confirmPassword: '',
      name: '',
      email: '',
      whatsapp: '',
      entity: 'sekala',
      location: regions[0]?.name?.split(' ')[0] || 'Tawangmangu',
      emoji: 'Admin Cabang',
      permissions: ['villas', 'regions']
    });
    setAccountModalOpen(true);
  };

  const handleOpenEditAccount = (acc) => {
    setEditingAccount(acc);
    setAccountStep(1);
    setAccountForm({
      username: acc.username || '',
      password: acc.password || '',
      confirmPassword: acc.password || '',
      name: acc.name || '',
      email: acc.email || '',
      whatsapp: acc.whatsapp || '',
      entity: acc.entity || 'sekala',
      location: acc.location || 'all',
      emoji: acc.emoji || 'Admin Cabang',
      permissions: Array.isArray(acc.permissions) ? acc.permissions : ['villas', 'regions']
    });
    setAccountModalOpen(true);
  };

  const toggleAccountPermission = (permId) => {
    setAccountForm(prev => {
      const exists = prev.permissions.includes(permId);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter(p => p !== permId)
          : [...prev.permissions, permId]
      };
    });
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    const uname = accountForm.username.trim().toLowerCase();
    if (!uname || !accountForm.password || !accountForm.name.trim()) {
      triggerToast('⚠️ Username, password, dan nama wajib diisi!');
      return;
    }
    if (uname === 'admin') {
      triggerToast('⚠️ Username "admin" khusus untuk Super Admin!');
      return;
    }
    if (accountForm.permissions.length === 0) {
      triggerToast('⚠️ Pilih minimal 1 menu yang bisa dikelola!');
      return;
    }

    const newAcc = {
      id: editingAccount?.id || ('sub-' + Date.now()),
      username: uname,
      password: accountForm.password,
      role: 'subadmin',
      name: accountForm.name.trim(),
      email: accountForm.email?.trim() || '',
      whatsapp: accountForm.whatsapp?.trim() || '',
      entity: accountForm.entity || 'sekala',
      location: accountForm.location === 'all' ? null : accountForm.location,
      emoji: accountForm.emoji || 'Admin Cabang',
      permissions: accountForm.permissions
    };

    let updated;
    if (editingAccount) {
      if (uname !== editingAccount.username && subAccounts.some(a => a.username === uname)) {
        triggerToast('⚠️ Username sudah digunakan akun lain!');
        return;
      }
      updated = subAccounts.map(a => a.username === editingAccount.username ? newAcc : a);
    } else {
      if (subAccounts.some(a => a.username === uname)) {
        triggerToast('⚠️ Username sudah digunakan!');
        return;
      }
      updated = [...subAccounts, newAcc];
    }

    setSubAccounts(updated);
    const updatedSettings = { ...settings, subAccounts: updated };
    setSettings(updatedSettings);
    storage.saveSettings(updatedSettings);
    await villaApi.saveSettings(updatedSettings);
    setAccountModalOpen(false);
    triggerToast(`✅ Sub-akun "${newAcc.name}" berhasil disimpan!`);
  };

  const handleDeleteAccount = (acc) => {
    setDeleteConfirmData({
      type: 'account',
      title: 'Hapus Sub-Akun Admin?',
      desc: `Akun "${acc.name}" (@${acc.username}) tidak akan bisa login lagi ke dashboard.`,
      onConfirm: async () => {
        const updated = subAccounts.filter(a => a.username !== acc.username);
        setSubAccounts(updated);
        const updatedSettings = { ...settings, subAccounts: updated };
        setSettings(updatedSettings);
        storage.saveSettings(updatedSettings);
        await villaApi.saveSettings(updatedSettings);
        triggerToast(`✅ Sub-akun "${acc.name}" dihapus.`);
        setDeleteConfirmData(null);
      }
    });
  };

  // ADD-ONS & REKOMENDASI HANDLERS
  const handleOpenAddAddon = () => {
    setEditingAddon(null);
    setAddonForm({
      name: '',
      category: 'catering',
      customCategory: '',
      location: isSuperAdmin ? 'Tawangmangu' : (currentUser?.location || 'Tawangmangu'),
      price: 150000,
      tag: 'Rekomendasi',
      summary: '',
      itemsText: '',
      isRecommended: true
    });
    setAddonModalOpen(true);
  };

  const handleOpenEditAddon = (item) => {
    setEditingAddon(item);
    const isStandardCat = ['bbq', 'catering', 'rental', 'jeep', 'ps'].includes(item.category);
    setAddonForm({
      name: item.name || '',
      category: isStandardCat ? item.category : 'custom',
      customCategory: isStandardCat ? '' : (item.categoryLabel || item.category || ''),
      location: item.location || 'Semua Lokasi',
      price: item.price || 0,
      tag: item.tag || '',
      summary: item.summary || '',
      itemsText: Array.isArray(item.items) ? item.items.join('\n') : '',
      isRecommended: Boolean(item.isRecommended)
    });
    setAddonModalOpen(true);
  };

  const handleSaveAddon = async (e) => {
    e.preventDefault();
    if (!addonForm.name.trim()) {
      triggerToast('⚠️ Nama paket add-on wajib diisi!');
      return;
    }
    const finalCat = addonForm.category === 'custom'
      ? (addonForm.customCategory.trim().toLowerCase().replace(/[^a-z0-9]/g, '-') || 'lainnya')
      : addonForm.category;
    const finalCatLabel = addonForm.category === 'custom'
      ? (addonForm.customCategory.trim() || 'Lainnya')
      : undefined;

    const newItem = {
      id: editingAddon?.id || ('addon-' + Date.now()),
      name: addonForm.name.trim(),
      category: finalCat,
      categoryLabel: finalCatLabel,
      location: addonForm.location || 'Semua Lokasi',
      price: parseInt(addonForm.price, 10) || 0,
      tag: addonForm.tag.trim() || 'Paket',
      summary: addonForm.summary.trim(),
      items: addonForm.itemsText.split('\n').map(s => s.trim()).filter(Boolean),
      isRecommended: Boolean(addonForm.isRecommended)
    };

    const updated = editingAddon
      ? customAddons.map(a => a.id === editingAddon.id ? newItem : a)
      : [newItem, ...customAddons];

    setCustomAddons(updated);
    const updatedSettings = { ...settings, customAddons: updated };
    setSettings(updatedSettings);
    storage.saveSettings(updatedSettings);
    await villaApi.saveSettings(updatedSettings);
    onDataChanged();
    setAddonModalOpen(false);
    triggerToast(`✅ Add-On "${newItem.name}" berhasil disimpan!`);
  };

  const handleDeleteAddon = (item) => {
    setDeleteConfirmData({
      type: 'addon',
      title: 'Hapus Paket Add-On?',
      desc: `Paket "${item.name}" (${item.location}) akan dihapus permanen.`,
      onConfirm: async () => {
        const updated = customAddons.filter(a => a.id !== item.id);
        setCustomAddons(updated);
        const updatedSettings = { ...settings, customAddons: updated };
        setSettings(updatedSettings);
        storage.saveSettings(updatedSettings);
        await villaApi.saveSettings(updatedSettings);
        onDataChanged();
        triggerToast(`✅ Add-On "${item.name}" dihapus.`);
        setDeleteConfirmData(null);
      }
    });
  };

  const handleLogout = () => {
    storage.setAuth(false);
    localStorage.removeItem('SEKALA_ADMIN_USER');
    setCurrentUser(null);
    setIsLoggedIn(false);
  };

  // REGION & SUB-ADMIN TIPE AKOMODASI HANDLERS
  const handleAddRegion = (e) => {
    e.preventDefault();
    if (!newRegionName.trim() || !newRegionBadge.trim()) {
      triggerToast('⚠️ Nama Daerah dan Badge Tag Wilayah wajib diisi!');
      return;
    }
    const rId = newRegionName.toLowerCase().replace(/[^a-z0-9]/g, '-').trim() || ('reg-' + Date.now());
    if (regions.some(r => r.id === rId || r.name.toLowerCase() === newRegionName.trim().toLowerCase())) {
      triggerToast('⚠️ Daerah dengan nama tersebut sudah ada!');
      return;
    }
    const newReg = {
      id: rId,
      name: newRegionName.trim(),
      badge: newRegionBadge.trim() || 'Destinasi Baru',
      image: '',
      imageEnabled: false,
      types: [
        { id: 'villa', name: 'Villa', icon: 'fa-house-chimney-window' },
        { id: 'glamping', name: 'Glamping', icon: 'fa-campground' }
      ]
    };
    const updated = [...regions, newReg];
    setRegions(updated);
    storage.saveRegions(updated);
    villaApi.saveRegion(newReg);
    onDataChanged();
    setNewRegionName('');
    setNewRegionBadge('');
    triggerToast(`✅ Daerah "${newReg.name}" berhasil ditambahkan!`);
  };

  const handleAddTypeToRegion = (e) => {
    e.preventDefault();
    if (!newTypeName.trim()) return;
    const tId = newTypeName.toLowerCase().replace(/[^a-z0-9]/g, '-').trim() || ('type-' + Date.now());
    let targetReg = null;
    const updated = regions.map(r => {
      if (r.id === selectedRegionForType) {
        targetReg = {
          ...r,
          types: [...r.types, { id: tId, name: newTypeName.trim(), icon: newTypeIcon }]
        };
        return targetReg;
      }
      return r;
    });
    setRegions(updated);
    storage.saveRegions(updated);
    if (targetReg) villaApi.saveRegion(targetReg);
    onDataChanged();
    setNewTypeName('');
    triggerToast(`✅ Tipe akomodasi "${newTypeName}" berhasil ditambahkan ke daerah!`);
  };

  const handleDeleteTypeFromRegion = (regId, typeId) => {
    setDeleteConfirmData({
      type: 'region-type',
      title: 'Hapus Tipe Akomodasi?',
      desc: 'Tipe akomodasi ini akan dihapus dari daerah tersebut.',
      onConfirm: () => {
        let targetReg = null;
        const updated = regions.map(r => {
          if (r.id === regId) {
            targetReg = { ...r, types: r.types.filter(t => t.id !== typeId) };
            return targetReg;
          }
          return r;
        });
        setRegions(updated);
        storage.saveRegions(updated);
        if (targetReg) villaApi.saveRegion(targetReg);
        onDataChanged();
        triggerToast('Tipe akomodasi dihapus.');
        setDeleteConfirmData(null);
      }
    });
  };

  const handleDeleteRegion = (r) => {
    setDeleteConfirmData({
      type: 'region',
      title: 'Hapus Daerah?',
      desc: `Daerah "${r.name}" beserta semua tipe akomodasinya akan dihapus permanen.`,
      onConfirm: () => {
        const updated = regions.filter(reg => reg.id !== r.id);
        setRegions(updated);
        storage.saveRegions(updated);
        villaApi.deleteRegion(r.id);
        onDataChanged();
        triggerToast(`Daerah "${r.name}" berhasil dihapus! ✅`);
        setDeleteConfirmData(null);
      }
    });
  };

  const handleRegionImageUpload = async (regId, file) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      triggerToast('⚠️ File melebihi 3 MB!');
      return;
    }
    triggerToast('⏳ Mengunggah foto daerah...');
    try {
      const res = await villaApi.uploadPhoto(file);
      if (res && res.url) {
        const updated = regions.map(r => r.id === regId ? { ...r, image: res.url } : r);
        setRegions(updated);
        storage.saveRegions(updated);
        villaApi.saveRegion(updated.find(r => r.id === regId));
        onDataChanged();
        triggerToast('Foto daerah berhasil diunggah! ✅');
        return;
      }
    } catch (err) {
      console.warn('Upload foto daerah gagal:', err);
    }
    // Fallback DataURL
    const reader = new FileReader();
    reader.onload = (evt) => {
      const updated = regions.map(r => r.id === regId ? { ...r, image: evt.target.result } : r);
      setRegions(updated);
      storage.saveRegions(updated);
      villaApi.saveRegion(updated.find(r => r.id === regId));
      onDataChanged();
      triggerToast('Foto daerah disimpan (lokal).');
    };
    reader.readAsDataURL(file);
  };

  const toggleRegionImage = (regId) => {
    const updated = regions.map(r => r.id === regId ? { ...r, imageEnabled: !r.imageEnabled } : r);
    setRegions(updated);
    storage.saveRegions(updated);
    villaApi.saveRegion(updated.find(r => r.id === regId));
    onDataChanged();
  };

  // BANNER HANDLERS
  const openAddBanner = () => {
    setEditingBanner(null);
    setBannerForm({
      imageUrl: '',
      hasText: true,
      badge: 'PROMO WEEKEND SPESIAL',
      title: '',
      subtitle: '',
      btnText: 'Cek Unit',
      btnLink: '#katalog'
    });
    setBannerModalOpen(true);
  };

  const openEditBanner = (b) => {
    setEditingBanner(b);
    setBannerForm({ ...b });
    setBannerModalOpen(true);
  };

  const handleBannerFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      alert(`File "${file.name}" melebihi 3 MB.`);
      return;
    }
    try {
      const res = await villaApi.uploadPhoto(file);
      if (res && res.url) {
        setBannerForm(prev => ({ ...prev, imageUrl: res.url }));
        triggerToast('Foto banner berhasil diunggah! ✅');
        return;
      }
    } catch (err) {
      console.warn('Upload API banner gagal, gunakan DataURL lokal:', err);
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setBannerForm(prev => ({ ...prev, imageUrl: event.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBanner = (e) => {
    e.preventDefault();
    if (!bannerForm.imageUrl) {
      alert('Pilih gambar atau masukkan URL gambar banner!');
      return;
    }
    let updated;
    let savedItem;
    if (editingBanner) {
      savedItem = { ...bannerForm, id: editingBanner.id };
      updated = banners.map(b => b.id === editingBanner.id ? savedItem : b);
    } else {
      savedItem = { ...bannerForm, id: 'ban-' + Date.now() };
      updated = [...banners, savedItem];
    }
    setBanners(updated);
    storage.saveBanners(updated);
    villaApi.saveBanner(savedItem);
    onDataChanged();
    setBannerModalOpen(false);
    triggerToast('Banner berhasil disimpan ke server! ✅');
  };

  const deleteBanner = (id, title) => {
    setDeleteConfirmData({
      type: 'banner',
      title: 'Hapus Banner Ini?',
      desc: `Banner${title ? ` "${title}"` : ''} akan dihapus permanen dari website.`,
      onConfirm: () => {
        const updated = banners.filter(b => b.id !== id);
        setBanners(updated);
        storage.saveBanners(updated);
        villaApi.deleteBanner(id);
        onDataChanged();
        triggerToast('Banner berhasil dihapus! ✅');
        setDeleteConfirmData(null);
      }
    });
  };

  // Deteksi nomor katalog yang kosong / belum ada villanya
  const missingCatalogNumbers = useMemo(() => {
    const existingNums = new Set(villas.map(v => parseInt(v.catalogNumber)).filter(n => !isNaN(n) && n > 0));
    const maxNum = Math.max(0, ...Array.from(existingNums));
    const missing = [];
    for (let i = 1; i <= maxNum; i++) {
      if (!existingNums.has(i)) {
        missing.push(i);
      }
    }
    return missing;
  }, [villas]);

  // VILLA / UNIT HANDLERS
  const openAddVilla = () => {
    setEditingVilla(null);
    const existingNums = new Set(villas.map(v => parseInt(v.catalogNumber)).filter(n => !isNaN(n) && n > 0));
    const maxCat = villas.reduce((max, v) => Math.max(max, parseInt(v.catalogNumber) || 0), 0);
    
    // Utamakan nomor kosong yang belum ada unitnya jika tersedia
    let nextCat = 1;
    for (let i = 1; i <= maxCat; i++) {
      if (!existingNums.has(i)) {
        nextCat = i;
        break;
      }
    }
    if (nextCat === 1 && existingNums.has(1)) {
      nextCat = maxCat + 1;
    }

    setVillaForm({
      name: '',
      hideName: true,
      catalogNumber: nextCat,
      propertyType: 'villa',
      category: 'Standard',
      location: isSuperAdmin ? 'Tawangmangu' : (currentUser?.location || 'Tawangmangu'),
      subLocation: '',
      capacity: 8,
      bedrooms: 3,
      price: 1500000,
      priceFriday: '',
      priceWeekend: '',
      priceSunday: '',
      rating: 4.8,
      badge: '',
      whatsapp: '',
      imagesText: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
      features: ['Private Pool', 'View Gunung', 'Karaoke'],
      featuredFeature: 'Private Pool',
      desc: ''
    });
    setVillaModalOpen(true);
  };

  const openEditVilla = (v) => {
    setEditingVilla(v);
    setVillaForm({
      name: v.name,
      hideName: Boolean(v.hideName),
      catalogNumber: v.catalogNumber || 1,
      propertyType: v.propertyType || 'villa',
      category: v.category || 'Standard',
      location: v.location,
      subLocation: v.subLocation || '',
      capacity: v.capacity,
      bedrooms: v.bedrooms,
      price: v.price,
      priceFriday: v.priceFriday || '',
      priceWeekend: v.priceWeekend || '',
      priceSunday: v.priceSunday || '',
      rating: v.rating,
      badge: v.badge || '',
      whatsapp: v.whatsapp || '',
      imagesText: (v.images || [v.image]).join('\n'),
      features: v.features || [],
      featuredFeature: v.featuredFeature || (v.features && v.features[0]) || '',
      desc: v.desc || ''
    });
    setVillaModalOpen(true);
  };

  const toggleFeature = (feat) => {
    setVillaForm(prev => {
      const exists = prev.features.includes(feat);
      return {
        ...prev,
        features: exists ? prev.features.filter(f => f !== feat) : [...prev.features, feat]
      };
    });
  };

  const handleSaveVilla = async (e) => {
    e.preventDefault();
    const imgs = villaForm.imagesText.trim().split('\n').map(s => s.trim()).filter(Boolean);
    const mainImg = imgs[0] || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80';

    const maxCat = villas.reduce((max, v) => Math.max(max, parseInt(v.catalogNumber) || 0), 0);
    const resolvedCat = parseInt(villaForm.catalogNumber) || (editingVilla ? (editingVilla.catalogNumber || 1) : (maxCat + 1));

    const itemData = {
      id: editingVilla ? editingVilla.id : ('sekala-' + Date.now()),
      name: villaForm.name.trim(),
      hideName: Boolean(villaForm.hideName),
      catalogNumber: resolvedCat,
      propertyType: villaForm.propertyType,
      category: villaForm.category,
      location: villaForm.location,
      subLocation: (villaForm.subLocation || '').trim(),
      capacity: parseInt(villaForm.capacity) || 2,
      bedrooms: parseInt(villaForm.bedrooms) || 1,
      price: parseInt(villaForm.price) || 500000,
      priceFriday: villaForm.priceFriday ? parseInt(villaForm.priceFriday) : null,
      priceWeekend: villaForm.priceWeekend ? parseInt(villaForm.priceWeekend) : null,
      priceSunday: villaForm.priceSunday ? parseInt(villaForm.priceSunday) : null,
      rating: parseFloat(villaForm.rating) || 4.8,
      badge: villaForm.badge.trim(),
      whatsapp: villaForm.whatsapp ? villaForm.whatsapp.trim() : '',
      image: mainImg,
      images: imgs.length ? imgs : [mainImg],
      features: villaForm.features,
      featuredFeature: villaForm.featuredFeature || (villaForm.features && villaForm.features[0]) || '',
      desc: villaForm.desc.trim()
    };

    let updated;
    if (editingVilla) {
      updated = villas.map(v => v.id === editingVilla.id ? itemData : v);
    } else {
      updated = [itemData, ...villas];
    }

    setVillas(updated);
    storage.saveVillas(updated);
    // Simpan ke MySQL via API & reload data
    await villaApi.saveVilla(itemData, !editingVilla);
    if (onDataChanged) await onDataChanged();
    setVillaModalOpen(false);
    triggerToast('Data unit berhasil disimpan & disinkronkan ke server! ✅');
  };

  const confirmDeleteVilla = (v) => {
    if (!v) return;
    const catNum = v.catalogNumber || 1;
    const updated = villas.filter(item => item.id !== v.id);
    setVillas(updated);
    storage.saveVillas(updated);
    // Hapus dari MySQL via API
    villaApi.deleteVilla(v.id);
    onDataChanged();
    setDeleteConfirmVilla(null);
    triggerToast(`Unit "${v.name}" berhasil dihapus. Nomor katalog #${String(catNum).padStart(2, '0')} kini kosong/tersedia.`);
  };

  // GOOGLE MAPS AUTO SCRAPER HANDLERS
  const handleRunScraper = async (overrideQuery) => {
    const q = overrideQuery || scraperInput;
    if (!q || !q.trim()) {
      setScraperError('Silakan masukkan nama tempat atau link Google Maps!');
      return;
    }
    setScraperError('');
    setIsScraping(true);
    setScrapedResult(null);
    try {
      const res = await scrapeGoogleMaps(q);
      setScrapedResult(res);
    } catch (err) {
      setScraperError(err.message || 'Gagal menarik data dari Google Maps.');
    } finally {
      setIsScraping(false);
    }
  };

  const handleSaveScrapedUnit = async () => {
    if (!scrapedResult) return;
    const updated = [scrapedResult, ...villas];
    setVillas(updated);
    storage.saveVillas(updated);
    await villaApi.saveVilla(scrapedResult, true);
    if (onDataChanged) await onDataChanged();
    setScraperModalOpen(false);
    setScrapedResult(null);
    setScraperInput('');
    triggerToast(`✅ Unit "${scrapedResult.name}" berhasil ditarik & disinkronkan ke server!`);
  };

  // PROMO SETTINGS HANDLER
  const handleSavePromo = (e) => {
    e.preventDefault();
    const updated = {
      ...settings,
      promoEnabled: promoForm.promoEnabled,
      promoTitle: promoForm.promoTitle,
      promoSubtitle: promoForm.promoSubtitle,
      promoCode: promoForm.promoCode,
      promoDiscount: promoForm.promoDiscount,
      promoImageUrl: promoForm.promoImageUrl
    };
    setSettings(updated);
    storage.saveSettings(updated);
    // Simpan ke MySQL
    villaApi.saveSettings(updated);
    onDataChanged();
    triggerToast('Pengaturan popup promo berhasil disimpan!');
  };

  // WA SETTINGS HANDLER
  const handleSaveWA = (e) => {
    e.preventDefault();
    const updated = {
      ...settings,
      showVillaDescription: Boolean(showVillaDescription),
      whatsappPhone: waPhone.trim(),
      whatsappTawangmangu: waTawangmangu.trim(),
      whatsappJogja: waJogja.trim(),
      branchWhatsapps,
      whatsappBBQ: waBBQ.trim(),
      whatsappJeep: waJeep.trim(),
      whatsappPS: waPS.trim(),
      whatsappCatering: waCatering.trim(),
      waTemplateVilla,
      waTemplateAddon
    };
    setSettings(updated);
    storage.saveSettings(updated);
    // Simpan nomor WA ke MySQL
    villaApi.saveSettings(updated);
    onDataChanged();
    triggerToast('Pengaturan website & WhatsApp berhasil disimpan! ✅');
  };

  // ARTICLE HANDLERS
  const handleOpenAddArticle = () => {
    setEditingArticle(null);
    setArticleForm({
      title: '',
      category: 'Panduan Wisata',
      location: currentUser?.location || 'Tawangmangu',
      image: '',
      imagePosition: 'top-full',
      summary: '',
      content: '',
      author: currentUser?.name || 'Admin Sekala',
      metaTitle: '',
      metaDesc: '',
      focusKeyword: '',
      tagsText: (currentUser?.location || 'Tawangmangu') + ', Villa, Wisata',
      readingTime: '3 Menit'
    });
    setArticleModalOpen(true);
  };

  const handleOpenEditArticle = (art) => {
    setEditingArticle(art);
    setArticleForm({
      title: art.title || '',
      category: art.category || 'Panduan Wisata',
      location: art.location || currentUser?.location || 'Tawangmangu',
      image: art.image || '',
      imagePosition: art.imagePosition || 'top-full',
      summary: art.summary || '',
      content: art.content || '',
      author: art.author || 'Admin Sekala',
      metaTitle: art.metaTitle || '',
      metaDesc: art.metaDesc || '',
      focusKeyword: art.focusKeyword || '',
      tagsText: Array.isArray(art.tags) ? art.tags.join(', ') : (art.tagsText || ''),
      readingTime: art.readingTime || '3 Menit'
    });
    setArticleModalOpen(true);
  };

  const handleDeleteArticle = (id, title) => {
    setDeleteConfirmData({
      type: 'article',
      title: 'Hapus Artikel Ini?',
      desc: `Artikel${title ? ` "${title}"` : ''} akan dihapus permanen. Konten tidak bisa dipulihkan.`,
      onConfirm: () => {
        const filtered = articles.filter(a => a.id !== id);
        setArticles(filtered);
        storage.saveArticles(filtered);
        villaApi.deleteArticle(id);
        onDataChanged();
        triggerToast('Artikel berhasil dihapus! ✅');
        setDeleteConfirmData(null);
      }
    });
  };

  const handleSaveArticle = (e) => {
    e.preventDefault();
    if (!articleForm.title.trim()) {
      alert('Judul artikel wajib diisi!');
      return;
    }

    const slug = articleForm.title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const today = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());
    const tags = articleForm.tagsText.split(',').map(t => t.trim()).filter(Boolean);

    const articleData = {
      title: articleForm.title.trim(),
      category: articleForm.category,
      location: articleForm.location || currentUser?.location || 'Tawangmangu',
      image: articleForm.image.trim(),
      imagePosition: articleForm.imagePosition || 'top-full',
      summary: articleForm.summary.trim(),
      content: articleForm.content.trim(),
      author: articleForm.author.trim() || 'Admin Sekala',
      metaTitle: articleForm.metaTitle.trim() || `${articleForm.title.trim()} | Sekala Villa`,
      metaDesc: articleForm.metaDesc.trim() || articleForm.summary.trim(),
      focusKeyword: articleForm.focusKeyword.trim(),
      tags,
      readingTime: articleForm.readingTime || '3 Menit',
      slug
    };

    if (editingArticle) {
      const updatedItem = {
        ...editingArticle,
        ...articleData
      };
      const updated = articles.map(a => a.id === editingArticle.id ? updatedItem : a);
      setArticles(updated);
      storage.saveArticles(updated);
      villaApi.saveArticle(updatedItem, false);
      triggerToast('Artikel & SEO berhasil diperbarui! ✅');
    } else {
      const newArt = {
        id: 'art-' + Date.now(),
        ...articleData,
        date: today
      };
      const updated = [newArt, ...articles];
      setArticles(updated);
      storage.saveArticles(updated);
      villaApi.saveArticle(newArt, true);
      triggerToast('Artikel baru & SEO berhasil ditambahkan! ✅');
    }

    setArticleModalOpen(false);
    onDataChanged();
  };

  // LOGIN SCREEN
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-brand-900 flex items-center justify-center p-4">
        <div className="bg-sand-50 rounded-3xl max-w-sm w-full p-8 shadow-2xl border border-sand-200">
          <div className="text-center mb-6">
            <span className="w-12 h-12 bg-amber-400 text-brand-900 rounded-2xl flex items-center justify-center mx-auto text-xl font-bold shadow-md mb-3">
              <i className="fa-solid fa-lock"></i>
            </span>
            <h1 className="font-serif text-2xl font-bold text-brand-900">Admin Sekala Villa</h1>
            <p className="text-xs text-sand-800 mt-1">Dashboard Pengelolaan Sistem</p>
          </div>

          {loginError && (
            <div className="bg-rose-100 border border-rose-300 text-rose-800 text-xs p-3 rounded-xl mb-4 font-semibold">
              Username atau password salah! Periksa kembali.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Username</label>
              <input
                type="text"
                value={username}
                placeholder="Masukkan username"
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-white border border-sand-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-700"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Password</label>
              <input
                type="password"
                value={password}
                placeholder="Masukkan password"
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-white border border-sand-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-700"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs py-3 rounded-xl shadow transition"
            >
              Masuk Dashboard
            </button>
          </form>

          <button
            onClick={onBackToSite}
            className="w-full text-center text-xs text-sand-800 hover:text-brand-900 font-bold mt-4 block"
          >
            ← Kembali ke Website
          </button>
        </div>
      </div>
    );
  }

  // TABS CONFIGURATION — sub-admin sesuai permissions yang diberikan
  const ALL_TABS = [
    { id: 'villas', label: 'Katalog Unit Akomodasi', icon: 'fa-house-chimney-window', superOnly: false },
    { id: 'regions', label: 'Kelola Daerah & Tipe', icon: 'fa-map-location-dot', superOnly: false },
    { id: 'addons', label: 'Kelola Add-Ons & Rekomendasi', icon: 'fa-gift', superOnly: false },
    { id: 'articles', label: 'Kelola Artikel & Halaman', icon: 'fa-newspaper', superOnly: false },
    { id: 'banners', label: 'Banner Iklan Slider', icon: 'fa-image', superOnly: false },
    { id: 'promo', label: 'Pengaturan Popup Promo', icon: 'fa-tags', superOnly: false },
    { id: 'whatsapp', label: 'Nomor WhatsApp & Template', icon: 'fa-whatsapp', brand: true, superOnly: false },
    { id: 'accounts', label: 'Kelola Sub-Akun Admin', icon: 'fa-users-gear', superOnly: true },
    { id: 'api', label: 'Koneksi REST API VPS', icon: 'fa-code', superOnly: true },
  ];
  const tabs = ALL_TABS.filter(t => {
    if (isSuperAdmin) return true;
    if (t.superOnly) return false;
    const perms = Array.isArray(currentUser?.permissions) ? currentUser.permissions : ['villas', 'regions'];
    return perms.includes(t.id);
  });

  return (
    <div className="min-h-screen bg-sand-100 flex flex-col md:flex-row">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-800 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-emerald-600 animate-in fade-in slide-in-from-top-2">
          <i className="fa-solid fa-circle-check text-amber-300"></i>
          <span>{toastMsg}</span>
        </div>
      )}

      {/* SIDEBAR DESKTOP */}
      <aside className="w-64 bg-brand-900 text-white p-5 hidden md:flex flex-col justify-between shrink-0 shadow-xl">
        <div>
          <div className="flex items-center gap-3 pb-5 border-b border-brand-800 mb-5">
            <span className="w-10 h-10 rounded-2xl bg-amber-400 text-brand-900 flex items-center justify-center font-bold text-lg shadow shrink-0">
              <i className="fa-solid fa-user-shield text-sm"></i>
            </span>
            <div className="min-w-0">
              <h2 className="font-serif font-bold text-sm text-amber-50 leading-tight truncate">
                {currentUser?.name || 'Admin'}
              </h2>
              <span className={`text-[10px] font-bold flex items-center gap-1 mt-0.5 ${isSuperAdmin ? 'text-emerald-400' : 'text-amber-300'}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shrink-0"></span>
                {isSuperAdmin ? 'Super Admin — Semua Lokasi' : `Sub Admin — ${currentUser?.location}`}
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {tabs.map(t => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full px-4 py-3 rounded-2xl font-bold text-xs transition flex items-center gap-3 text-left ${
                    active
                      ? 'bg-amber-400 text-slate-950 shadow-md font-extrabold'
                      : 'text-sand-200 hover:bg-white/10'
                  }`}
                >
                  <i className={`fa-${t.brand ? 'brands' : 'solid'} ${t.icon} text-sm w-4 ${active ? 'text-slate-950' : 'text-amber-400'}`}></i>
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-brand-800 space-y-2">
          <button
            onClick={onBackToSite}
            className="w-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-arrow-up-right-from-square"></i> Lihat Website
          </button>
          <button
            onClick={handleLogout}
            className="w-full bg-rose-950/60 hover:bg-rose-900 text-rose-300 text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </div>
      </aside>

      {/* TOPBAR MOBILE */}
      <div className="md:hidden bg-brand-900 text-white p-4 flex items-center justify-between sticky top-0 z-40 shadow-md">
        <span className="font-serif font-bold text-base text-amber-50 flex items-center gap-2">
          <i className="fa-solid fa-shield-halved text-amber-400"></i> Sekala Admin
        </span>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="text-white p-2 rounded-lg bg-white/10"
        >
          <i className="fa-solid fa-bars text-lg"></i>
        </button>
      </div>

      {/* MOBILE DRAWER */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden flex">
          <div className="w-64 bg-brand-900 text-white p-5 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-brand-800 mb-4">
                <span className="font-serif font-bold text-base text-amber-50">Menu Navigasi</span>
                <button onClick={() => setMobileSidebarOpen(false)} className="text-white">
                  <i className="fa-solid fa-xmark text-lg"></i>
                </button>
              </div>
              <nav className="space-y-1">
                {tabs.map(t => (
                  <button
                    key={t.id}
                    onClick={() => { setActiveTab(t.id); setMobileSidebarOpen(false); }}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 text-left ${
                      activeTab === t.id ? 'bg-amber-400 text-slate-950' : 'text-sand-200'
                    }`}
                  >
                    <i className={`fa-${t.brand ? 'brands' : 'solid'} ${t.icon} w-4`}></i>
                    <span>{t.label}</span>
                  </button>
                ))}
              </nav>
            </div>
            <div className="space-y-2">
              <button onClick={onBackToSite} className="w-full bg-white/10 text-white text-xs font-bold py-2 rounded-xl">
                Lihat Website
              </button>
              <button onClick={handleLogout} className="w-full bg-rose-900 text-rose-300 text-xs font-bold py-2 rounded-xl">
                Logout
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileSidebarOpen(false)}></div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
        
        {/* ========================================================= */}
        {/* TAB 1: KATALOG VILLA / GLAMPING / HOMESTAY                */}
        {/* ========================================================= */}
        {activeTab === 'villas' && (
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-sand-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="bg-brand-100 text-brand-900 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-block mb-1">
                  Katalog Unit
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
                  Kelola Villa, Glamping & Homestay
                </h2>
                <p className="text-xs text-sand-800 mt-1">
                  {isSuperAdmin
                    ? 'Semua lokasi — Tawangmangu & Yogyakarta.'
                    : `Khusus lokasi ${currentUser?.location}. Villa lokasi lain bisa dilihat tapi tidak bisa diedit.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {isSuperAdmin && (
                  <button
                    onClick={() => { setScraperModalOpen(true); setScrapedResult(null); setScraperError(''); }}
                    className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-2xl shadow transition flex items-center gap-2"
                  >
                    <i className="fa-solid fa-wand-magic-sparkles text-brand-900"></i>
                    <span>Tarik Otomatis dari Maps</span>
                  </button>
                )}
                <button
                  onClick={openAddVilla}
                  className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-4 py-2.5 rounded-2xl shadow transition flex items-center gap-2"
                >
                  <i className="fa-solid fa-plus"></i>
                  {isSuperAdmin ? 'Tambah Manual' : `+ Tambah Unit ${currentUser?.location}`}
                </button>
              </div>
            </div>

            {/* Filter Lokasi Dinamis (Sesuai daftar regions di database/API) */}
            <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-2xl border border-sand-200 shadow-xs">
              <span className="text-[11px] font-bold text-sand-600 uppercase tracking-wider px-2 flex items-center gap-1.5">
                <i className="fa-solid fa-filter text-brand-800"></i> Filter Lokasi:
              </span>
              <button
                type="button"
                onClick={() => setAdminLocFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  adminLocFilter === 'all'
                    ? 'bg-brand-900 text-amber-300 shadow-sm'
                    : 'bg-sand-100 text-sand-700 hover:bg-sand-200'
                }`}
              >
                <span>Semua Lokasi</span>
                <span className={`px-2 py-0.5 rounded-md text-[11px] font-black ${adminLocFilter === 'all' ? 'bg-black text-amber-300 border border-amber-400/40' : 'bg-sand-200 text-sand-900'}`}>
                  {villas.length}
                </span>
              </button>

              {regions.map((reg) => {
                const regKey = (reg.id === 'yogyakarta' ? 'yogyakarta' : (reg.name?.split('&')[0]?.trim() || reg.id)).toLowerCase();
                const regLabel = reg.name?.split('&')[0]?.trim() || reg.name;
                const count = villas.filter(v => {
                  const vLoc = (v.location || '').toLowerCase();
                  if (reg.id === 'yogyakarta') return vLoc.includes('yogyakarta') || vLoc.includes('jogja');
                  return vLoc.includes(regKey);
                }).length;
                const isActive = adminLocFilter === reg.id;

                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setAdminLocFilter(reg.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-brand-900 text-amber-300 shadow-sm'
                        : 'bg-sand-100 text-sand-700 hover:bg-sand-200'
                    }`}
                  >
                    <i className="fa-solid fa-location-dot text-[10px]"></i>
                    <span>{regLabel}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-black ${isActive ? 'bg-black text-amber-300 border border-amber-400/40' : 'bg-sand-200 text-sand-900'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Notifikasi Nomor Katalog Kosong / Belum Ada Villanya */}
            {missingCatalogNumbers.length > 0 && (
              <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-amber-400 text-brand-950 flex items-center justify-center font-black text-sm shrink-0 shadow-2xs">
                    <i className="fa-solid fa-tag"></i>
                  </span>
                  <div>
                    <strong className="text-amber-950 font-bold text-xs sm:text-sm block">
                      Ada {missingCatalogNumbers.length} Nomor Katalog Kosong / Belum Ada Unitnya:
                    </strong>
                    <span className="text-amber-800 text-[11px]">
                      Nomor ini siap dipakai kembali saat Anda menambahkan villa baru.
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 items-center">
                  {missingCatalogNumbers.map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        openAddVilla();
                        setVillaForm(prev => ({ ...prev, catalogNumber: n }));
                      }}
                      className="bg-white hover:bg-amber-200 text-brand-950 font-black text-xs px-2.5 py-1 rounded-xl border border-amber-400 shadow-2xs transition flex items-center gap-1 active:scale-95"
                      title="Klik untuk gunakan nomor kosong ini"
                    >
                      <span>#{String(n).padStart(2, '0')}</span>
                      <i className="fa-solid fa-plus text-[10px] text-amber-600"></i>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pencarian Cepat Unit Katalog */}
            <div className="bg-white p-3 sm:p-4 rounded-2xl border border-sand-200 flex items-center gap-3">
              <i className="fa-solid fa-magnifying-glass text-sand-400 text-sm ml-1"></i>
              <input
                type="text"
                value={villaSearchQuery}
                onChange={e => setVillaSearchQuery(e.target.value)}
                placeholder="Cari nomor katalog (mis: 3), nama villa, atau lokasi..."
                className="w-full bg-transparent text-xs font-semibold text-brand-900 focus:outline-none"
              />
              {villaSearchQuery && (
                <button
                  type="button"
                  onClick={() => setVillaSearchQuery('')}
                  className="text-sand-400 hover:text-sand-700 text-xs px-2"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {villas
                .filter(v => {
                  if (adminLocFilter !== 'all') {
                    const targetReg = regions.find(r => r.id === adminLocFilter);
                    const regKey = (targetReg?.id === 'yogyakarta' ? 'yogyakarta' : (targetReg?.name?.split('&')[0]?.trim() || adminLocFilter)).toLowerCase();
                    const vLoc = (v.location || '').toLowerCase();
                    if (adminLocFilter === 'yogyakarta') {
                      if (!vLoc.includes('yogyakarta') && !vLoc.includes('jogja')) return false;
                    } else if (!vLoc.includes(regKey)) {
                      return false;
                    }
                  }
                  if (villaSearchQuery.trim()) {
                    const q = villaSearchQuery.toLowerCase().trim();
                    const matchName = (v.name || '').toLowerCase().includes(q);
                    const matchNum = String(v.catalogNumber || '').includes(q.replace(/[^0-9]/g, '') || '___');
                    const matchLoc = (v.location || '').toLowerCase().includes(q) || (v.subLocation || '').toLowerCase().includes(q);
                    if (!matchName && !matchNum && !matchLoc) return false;
                  }
                  return true;
                })
                .sort((a, b) => (parseInt(a.catalogNumber) || 999) - (parseInt(b.catalogNumber) || 999))
                .map(v => {
                const pType = v.propertyType || 'villa';
                const typeLabel = pType === 'glamping' ? 'Glamping' : (pType === 'homestay' ? 'Homestay' : 'Villa');
                const typeIcon = pType === 'glamping' ? 'fa-campground' : (pType === 'homestay' ? 'fa-people-roof' : 'fa-house-chimney-window');
                const editable = canEditVilla(v);

                return (
                  <div key={v.id} className={`bg-white rounded-3xl border overflow-hidden shadow-sm flex flex-col justify-between transition ${editable ? 'border-sand-200' : 'border-sand-100 opacity-75'}`}>
                    <div>
                      <div className="relative aspect-[4/3] bg-sand-200 overflow-hidden">
                        <img src={v.image || (v.images && v.images[0])} alt={v.name} className="w-full h-full object-cover" />
                        
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                          <span className="bg-amber-400 text-brand-950 text-[10px] font-black px-2.5 py-1 rounded-full shadow border border-amber-500 flex items-center gap-1">
                            #{String(v.catalogNumber || 1).padStart(2, '0')}
                          </span>
                          <span className="bg-brand-900 text-amber-300 text-[10px] font-bold px-2.5 py-1 rounded-full shadow flex items-center gap-1">
                            <i className={`fa-solid ${typeIcon}`}></i> {typeLabel}
                          </span>
                          <span className="bg-white/90 text-sand-900 text-[10px] font-bold px-2 py-1 rounded-full shadow">
                            {v.category || 'Standard'}
                          </span>
                        </div>

                        <span className="absolute top-3 right-3 bg-white/95 text-sand-900 text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                          <i className="fa-solid fa-star text-amber-500"></i> {v.rating}
                        </span>

                        <span className="absolute bottom-2.5 left-2.5 bg-slate-950/75 backdrop-blur text-white text-[10px] px-2.5 py-0.5 rounded-lg">
                          <i className="fa-solid fa-location-dot me-1 text-emerald-400"></i> {v.location}
                        </span>
                      </div>

                      <div className="p-4 space-y-2">
                        <h3 className="font-serif font-bold text-base text-brand-900 leading-snug">{v.name}</h3>
                        <div className="flex items-center gap-3 text-xs text-sand-800">
                          <span><i className="fa-solid fa-users text-brand-700 me-1"></i> {v.capacity} Pax</span>
                          <span><i className="fa-solid fa-bed text-brand-700 me-1"></i> {v.bedrooms} Kamar</span>
                        </div>
                        <div className="pt-2 text-xs">
                          <span className="text-[10px] uppercase font-bold text-sand-800 block">Mulai Dari</span>
                          <strong className="text-sm font-extrabold text-brand-800">{formatRupiah(v.price)}</strong> / malam
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 border-t border-sand-100 flex items-center justify-end gap-2">
                      {!editable ? (
                        <span className="text-[10px] text-sand-400 font-bold italic flex items-center gap-1 w-full justify-center py-1">
                          <i className="fa-solid fa-lock text-sand-300"></i> Hanya bisa dilihat — bukan lokasi Anda
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => openEditVilla(v)}
                            className="bg-sand-200 hover:bg-sand-300 text-sand-900 font-bold text-xs px-3 py-1.5 rounded-xl transition"
                          >
                            <i className="fa-solid fa-pen-to-square me-1"></i> Edit
                          </button>
                          <button
                            onClick={() => setDeleteConfirmVilla(v)}
                            className="bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs px-3 py-1.5 rounded-xl transition"
                          >
                            <i className="fa-solid fa-trash me-1"></i> Hapus
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: BANNER IKLAN SLIDER                                */}
        {/* ========================================================= */}
                {/* ========================================================= */}
        {/* TAB SUB-ADMIN: KELOLA DAERAH & TIPE AKOMODASI             */}
        {/* ========================================================= */}
        {activeTab === 'regions' && (
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-sand-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="bg-brand-100 text-brand-900 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-block mb-1">
                  Sub-Admin Pengaturan Daerah
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
                  Kelola Tipe Akomodasi per Daerah
                </h2>
                <p className="text-xs text-sand-800 mt-1">
                  Atur daerah (Tawangmangu, Jogja, dll) dan sub-tipe akomodasi (Villa, Glamping, Homestay). Setiap kombinasi otomatis memiliki halaman khusus (New Page) dan sub-menu di katalog.
                </p>
              </div>
            </div>

            {/* FORM 1: TAMBAH DAERAH BARU */}
            <div className="bg-white p-6 rounded-3xl border border-sand-200 shadow-sm space-y-4">
              <h3 className="font-serif font-bold text-base text-brand-900 flex items-center gap-2">
                <i className="fa-solid fa-location-dot text-rose-600"></i>
                <span>Tambah Daerah Baru</span>
              </h3>
              <form onSubmit={handleAddRegion} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Nama Daerah *</label>
                  <input
                    type="text"
                    required
                    value={newRegionName}
                    onChange={e => setNewRegionName(e.target.value)}
                    placeholder="Contoh: Malang & Batu"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Badge Tag Wilayah</label>
                  <input
                    type="text"
                    value={newRegionBadge}
                    onChange={e => setNewRegionBadge(e.target.value)}
                    placeholder="Contoh: Dingin & Pegunungan"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-700"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs py-2.5 px-4 rounded-xl shadow transition flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-plus"></i> Tambah Daerah
                  </button>
                </div>
              </form>
            </div>

            {/* FORM 2: TAMBAH TIPE AKOMODASI KE DAERAH */}
            <div className="bg-white p-6 rounded-3xl border border-sand-200 shadow-sm space-y-4">
              <h3 className="font-serif font-bold text-base text-brand-900 flex items-center gap-2">
                <i className="fa-solid fa-tags text-amber-500"></i>
                <span>Tambah Tipe Akomodasi Khusus ke Daerah</span>
              </h3>
              <form onSubmit={handleAddTypeToRegion} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Pilih Daerah Target *</label>
                  <select
                    value={selectedRegionForType}
                    onChange={e => setSelectedRegionForType(e.target.value)}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-700"
                  >
                    {regions.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Nama Tipe Akomodasi *</label>
                  <input
                    type="text"
                    required
                    value={newTypeName}
                    onChange={e => setNewTypeName(e.target.value)}
                    placeholder="Contoh: Cabin Kayu / Treehouse"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Pilih Ikon FontAwesome</label>
                  <select
                    value={newTypeIcon}
                    onChange={e => setNewTypeIcon(e.target.value)}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-700"
                  >
                    <option value="fa-house-chimney-window">Villa (Rumah Mewah)</option>
                    <option value="fa-campground">Glamping (Tenda Camp)</option>
                    <option value="fa-people-roof">Homestay (Rombongan)</option>
                    <option value="fa-tree">Cabin / Alam</option>
                    <option value="fa-bed">Kamar / Suite</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-xl shadow transition flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-plus"></i> Tambah Tipe
                  </button>
                </div>
              </form>
            </div>

            {/* DAFTAR DAERAH & TIPE YANG SUDAH ADA */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {regions.map(r => (
                <div key={r.id} className="bg-white rounded-3xl border border-sand-200 shadow-sm overflow-hidden">
                  {/* Foto Daerah (jika ada & aktif) */}
                  {r.image && r.imageEnabled && (
                    <div className="relative h-32 bg-sand-200 overflow-hidden">
                      <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-900/70 to-transparent" />
                      <div className="absolute bottom-2 left-3 text-white">
                        <span className="font-serif font-bold text-sm drop-shadow">{r.name}</span>
                        <span className="block text-[10px] text-amber-300 font-semibold">{r.badge}</span>
                      </div>
                    </div>
                  )}

                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-sand-100 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-brand-900 text-amber-300 flex items-center justify-center text-sm font-bold shadow-xs">
                          <i className="fa-solid fa-location-dot"></i>
                        </span>
                        <div>
                          <h4 className="font-serif font-bold text-base text-brand-900 leading-snug">{r.name}</h4>
                          <span className="text-[10px] text-sand-500 font-semibold">{r.badge}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] bg-sand-100 text-sand-800 font-bold px-2 py-0.5 rounded-md">
                          {r.types.length} Tipe
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteRegion(r)}
                          className="w-7 h-7 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 flex items-center justify-center transition text-xs"
                          title="Hapus daerah ini"
                        >
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    </div>

                    {/* Upload Foto Daerah */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-extrabold text-sand-400 uppercase tracking-wider block">Foto Cover Daerah:</span>
                      <div className="flex items-center gap-2">
                        <label className="flex-1 cursor-pointer">
                          <div className="bg-sand-50 border border-sand-200 hover:border-brand-700 rounded-xl px-3 py-2 text-[11px] font-semibold text-sand-700 flex items-center gap-2 transition">
                            <i className="fa-solid fa-image text-brand-700"></i>
                            <span>{r.image ? 'Ganti Foto' : 'Upload Foto Daerah'}</span>
                            <span className="text-[9px] text-sand-500 ml-auto">Maks 3MB</span>
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => handleRegionImageUpload(r.id, e.target.files?.[0])}
                          />
                        </label>
                        {r.image && (
                          <button
                            type="button"
                            onClick={() => toggleRegionImage(r.id)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold transition border ${
                              r.imageEnabled
                                ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                                : 'bg-sand-100 border-sand-200 text-sand-600'
                            }`}
                            title={r.imageEnabled ? 'Sembunyikan foto' : 'Tampilkan foto'}
                          >
                            <i className={`fa-solid ${r.imageEnabled ? 'fa-eye' : 'fa-eye-slash'} text-xs`}></i>
                            {r.imageEnabled ? 'ON' : 'OFF'}
                          </button>
                        )}
                      </div>
                      {r.image && (
                        <div className="h-16 rounded-xl overflow-hidden border border-sand-200 bg-sand-100">
                          <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    {/* Sub-Tipe */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-extrabold text-sand-400 uppercase tracking-wider block">Sub-Tipe Akomodasi:</span>
                      <div className="grid grid-cols-1 gap-2">
                        {r.types.map(t => (
                          <div
                            key={t.id}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-sand-50 border border-sand-200 text-xs"
                          >
                            <span className="flex items-center gap-2 font-bold text-brand-900">
                              <i className={`fa-solid ${t.icon} text-brand-700 w-4`}></i>
                              <span>{t.name}</span>
                            </span>

                            <button
                              type="button"
                              onClick={() => handleDeleteTypeFromRegion(r.id, t.id)}
                              className="w-6 h-6 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-700 flex items-center justify-center transition text-[10px]"
                              title="Hapus tipe ini"
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'banners' && (
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-sand-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-block mb-1">
                  Hero Header
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
                  Banner Iklan Slider
                </h2>
                <p className="text-xs text-sand-800 mt-1">
                  Slide banner promo di bagian atas website. Mendukung upload gambar langsung atau input URL.
                </p>
              </div>
              <button
                onClick={openAddBanner}
                className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-5 py-3 rounded-2xl shadow transition flex items-center gap-2 shrink-0"
              >
                <i className="fa-solid fa-plus"></i> Tambah Banner Baru
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {banners.map((b, i) => (
                <div key={b.id || i} className="bg-white rounded-3xl border border-sand-200 overflow-hidden shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="relative h-44 bg-sand-200 overflow-hidden">
                      <img src={b.imageUrl} alt={b.title || 'Banner'} className="w-full h-full object-cover" />
                      {b.badge && (
                        <span className="absolute top-3 left-3 bg-amber-400 text-slate-950 text-[10px] font-extrabold px-3 py-1 rounded-full shadow">
                          {b.badge}
                        </span>
                      )}
                      <span className="absolute top-3 right-3 bg-slate-950/70 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                        {b.hasText ? 'Mode Gambar + Teks' : 'Banner Grafis Murni'}
                      </span>
                    </div>

                    <div className="p-5 space-y-2">
                      <h3 className="font-serif font-bold text-lg text-brand-900">
                        {b.title || <span className="italic text-sand-400 text-sm">Tanpa Teks Headline</span>}
                      </h3>
                      {b.subtitle && <p className="text-xs text-sand-700 line-clamp-2">{b.subtitle}</p>}
                    </div>
                  </div>

                  <div className="p-4 border-t border-sand-100 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-lg">
                      {b.location || 'Semua Lokasi'}
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href="#hero-banner"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs px-3 py-1.5 rounded-xl transition"
                      >
                        <i className="fa-solid fa-arrow-up-right-from-square me-1"></i> Preview
                      </a>
                      <button
                        onClick={() => openEditBanner(b)}
                        className="bg-sand-200 hover:bg-sand-300 text-sand-900 font-bold text-xs px-3 py-1.5 rounded-xl transition"
                      >
                        <i className="fa-solid fa-pen-to-square me-1"></i> Edit
                      </button>
                      <button
                        onClick={() => deleteBanner(b.id, b.title)}
                        className="bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs px-3 py-1.5 rounded-xl transition"
                      >
                        <i className="fa-solid fa-trash me-1"></i> Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: PENGATURAN POPUP PROMO                            */}
        {/* ========================================================= */}
        {activeTab === 'promo' && (
          <div className="max-w-3xl space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-sand-200 shadow-sm">
              <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-block mb-1">
                Ads Pop-Up
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
                Pengaturan Popup Promo
              </h2>
              <p className="text-xs text-sand-800 mt-1">
                Atur isi popup diskon yang otomatis muncul saat calon tamu membuka website pertama kali.
              </p>
            </div>

            <form onSubmit={handleSavePromo} className="bg-white p-6 rounded-3xl border border-sand-200 shadow-sm space-y-4">
              {/* Toggle ON/OFF */}
              <div className="flex items-center justify-between p-4 bg-sand-50 rounded-2xl border border-sand-200">
                <div>
                  <h4 className="font-bold text-sm text-brand-900">Aktifkan Popup Promo</h4>
                  <p className="text-xs text-sand-700">Muncul setelah 1.5 detik halaman utama dimuat</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promoForm.promoEnabled}
                    onChange={e => setPromoForm({ ...promoForm, promoEnabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-sand-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-sand-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-400"></div>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Judul Headline Promo *</label>
                <input
                  type="text"
                  required
                  value={promoForm.promoTitle}
                  onChange={e => setPromoForm({ ...promoForm, promoTitle: e.target.value })}
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Deskripsi Singkat *</label>
                <textarea
                  rows="3"
                  required
                  value={promoForm.promoSubtitle}
                  onChange={e => setPromoForm({ ...promoForm, promoSubtitle: e.target.value })}
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Kode Voucher Promo *</label>
                  <input
                    type="text"
                    required
                    value={promoForm.promoCode}
                    onChange={e => setPromoForm({ ...promoForm, promoCode: e.target.value.toUpperCase() })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-mono font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Teks Diskon / Bonus *</label>
                  <input
                    type="text"
                    required
                    value={promoForm.promoDiscount}
                    onChange={e => setPromoForm({ ...promoForm, promoDiscount: e.target.value })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">URL Gambar Header Modal</label>
                <input
                  type="url"
                  value={promoForm.promoImageUrl}
                  onChange={e => setPromoForm({ ...promoForm, promoImageUrl: e.target.value })}
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              {promoForm.promoImageUrl && (
                <div className="h-32 rounded-2xl overflow-hidden border border-sand-200">
                  <img src={promoForm.promoImageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-6 py-3 rounded-xl shadow transition"
                >
                  Simpan Pengaturan Promo
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: ARTIKEL & HALAMAN MANAGEMENT                      */}
        {/* ========================================================= */}
        {activeTab === 'articles' && (
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-sand-200 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <span className="bg-brand-100 text-brand-900 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-block mb-1">
                  Konten & Edukasi Wisata
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
                  Manajemen Artikel & Wisata
                </h2>
                <p className="text-xs text-sand-800 mt-1">
                  Artikel dibagi berdasarkan lokasi (Tawangmangu / Yogyakarta). Setiap admin hanya dapat mengelola artikel lokasinya sendiri.
                </p>
              </div>
              <button
                onClick={handleOpenAddArticle}
                className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-5 py-3 rounded-2xl shadow transition flex items-center justify-center gap-2 shrink-0"
              >
                <i className="fa-solid fa-plus"></i>
                <span>{isSuperAdmin ? 'Tulis Artikel Baru' : `+ Artikel ${currentUser?.location}`}</span>
              </button>
            </div>

            {/* Filter artikel per lokasi */}
            {isSuperAdmin && (
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: '🗺️ Semua Lokasi' },
                  { id: 'Tawangmangu', label: '🏔️ Tawangmangu' },
                  { id: 'Yogyakarta', label: '🏛️ Yogyakarta' }
                ].map(opt => {
                  const count = opt.id === 'all'
                    ? articles.length
                    : articles.filter(a => (a.location || '').toLowerCase().includes(opt.id.toLowerCase())).length;
                  const isActive = (articleLocFilter || 'all') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setArticleLocFilter(opt.id)}
                      className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition border ${
                        isActive ? 'bg-amber-400 text-brand-950 border-amber-500 shadow-sm' : 'bg-white text-sand-700 border-sand-200 hover:bg-sand-100'
                      }`}
                    >
                      {opt.label}
                      <span className={`text-[10px] px-1.5 rounded-full font-black leading-5 ${isActive ? 'bg-brand-950 text-amber-300' : 'bg-sand-200 text-sand-700'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Pencarian Artikel */}
            <div className="bg-white p-3 sm:p-4 rounded-2xl border border-sand-200 flex items-center gap-3">
              <i className="fa-solid fa-magnifying-glass text-sand-400 text-sm ml-1"></i>
              <input
                type="text"
                value={articleSearchQuery}
                onChange={e => setArticleSearchQuery(e.target.value)}
                placeholder="Cari judul artikel, kategori, atau lokasi..."
                className="w-full bg-transparent text-xs font-semibold text-brand-900 focus:outline-none"
              />
              {articleSearchQuery && (
                <button
                  type="button"
                  onClick={() => setArticleSearchQuery('')}
                  className="text-sand-400 hover:text-sand-700 text-xs px-2"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </div>

            {/* List Artikel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {articles
                .filter(art => {
                  // Sub-admin: hanya artikel lokasinya
                  if (!isSuperAdmin && currentUser?.location) {
                    const loc = (art.location || '').toLowerCase();
                    if (!loc.includes(currentUser.location.toLowerCase())) return false;
                  }
                  // Super admin: filter per tab
                  if (articleLocFilter && articleLocFilter !== 'all') {
                    const loc = (art.location || '').toLowerCase();
                    if (!loc.includes(articleLocFilter.toLowerCase())) return false;
                  }
                  if (articleSearchQuery.trim()) {
                    const q = articleSearchQuery.toLowerCase().trim();
                    const matchTitle = (art.title || '').toLowerCase().includes(q);
                    const matchCat = (art.category || '').toLowerCase().includes(q);
                    const matchLoc = (art.location || '').toLowerCase().includes(q);
                    if (!matchTitle && !matchCat && !matchLoc) return false;
                  }
                  return true;
                })
                .map((art) => {
                  const artLocRaw = art.location || 'Tawangmangu';
                  const isJogja = artLocRaw.toLowerCase().includes('yogyakarta') || artLocRaw.toLowerCase().includes('jogja');
                  return (
                    <div key={art.id} className="bg-white rounded-3xl border border-sand-200 p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-sand-100">
                          <img src={art.image} alt={art.title} className="w-full h-full object-cover" />
                          <span className="absolute top-2.5 left-2.5 bg-brand-900/90 text-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full backdrop-blur">
                            {art.category}
                          </span>
                          {/* Badge Lokasi di gambar */}
                          <span className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            isJogja ? 'bg-sky-50/90 text-sky-800 border-sky-300' : 'bg-amber-50/90 text-amber-900 border-amber-300'
                          }`}>
                            {isJogja ? '🏛️ Yogyakarta' : '🏔️ Tawangmangu'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-sand-500 font-semibold block">{art.date} • {art.author}</span>
                          <h3 className="font-serif font-bold text-base text-brand-900 line-clamp-2 mt-1">
                            {art.title}
                          </h3>
                          <p className="text-xs text-sand-700 line-clamp-2 mt-1">
                            {art.summary}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-sand-100 flex items-center justify-end gap-2 mt-4">
                        <a
                          href={`?article=${art.slug || art.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                        >
                          <i className="fa-solid fa-arrow-up-right-from-square text-[11px]"></i> Preview
                        </a>
                        <button
                          onClick={() => handleOpenEditArticle(art)}
                          className="bg-sand-100 hover:bg-sand-200 text-brand-900 font-bold text-xs px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                        >
                          <i className="fa-solid fa-pen-to-square text-[11px]"></i> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(art.id, art.title)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                        >
                          <i className="fa-solid fa-trash text-[11px]"></i> Hapus
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: WHATSAPP SETTINGS                                 */}
        {/* ========================================================= */}
        {activeTab === 'whatsapp' && (
          <div className="max-w-3xl space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-sand-200 shadow-sm">
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-block mb-1">
                WhatsApp Multi-Admin & Layanan
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
                Pengaturan Nomor WhatsApp & Template Pesan
              </h2>
              <p className="text-xs text-sand-800 mt-1">
                Atur nomor WhatsApp yang berbeda untuk setiap cabang daerah (Tawangmangu & Jogja) serta setiap divisi layanan (BBQ, Jeep, PS, Catering).
              </p>
            </div>

            <form onSubmit={handleSaveWA} className="bg-white p-6 rounded-3xl border border-sand-200 shadow-sm space-y-6">
              
              {/* PENGATURAN TAMPILAN GLOBAL: ON/OFF DESKRIPSI LENGKAP UNIT */}
              <div className="flex items-center justify-between p-4 bg-amber-50/80 rounded-2xl border border-amber-300/80">
                <div>
                  <h4 className="font-bold text-sm text-brand-900 flex items-center gap-1.5">
                    <i className="fa-solid fa-align-left text-amber-600"></i>
                    <span>Tampilkan "Deskripsi Lengkap Unit" di Popup Detail</span>
                  </h4>
                  <p className="text-xs text-sand-700 mt-0.5">
                    Jika di-OFF-kan, bagian teks deskripsi panjang pada seluruh unit villa akan disembunyikan di popup detail (hanya menampilkan fasilitas & harga).
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-4">
                  <input
                    type="checkbox"
                    checked={showVillaDescription}
                    onChange={e => setShowVillaDescription(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-sand-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-sand-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>

              {/* BAGIAN 1: NOMOR PER DAERAH & PUSAT */}
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-brand-900 border-b border-sand-200 pb-2 flex items-center gap-2">
                  <i className="fa-solid fa-map-location-dot text-brand-700"></i>
                  <span>Nomor Admin per Cabang Wilayah</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-sand-800 mb-1">
                      📍 Admin Area Tawangmangu & Kemuning *
                    </label>
                    <input
                      type="text"
                      required
                      value={waTawangmangu}
                      onChange={e => setWaTawangmangu(e.target.value)}
                      placeholder="6281381669735"
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-[10px] text-sand-500 mt-1 block">Otomatis dipakai jika tamu booking unit di Tawangmangu</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sand-800 mb-1">
                      📍 Admin Area Yogyakarta & Sleman *
                    </label>
                    <input
                      type="text"
                      required
                      value={waJogja}
                      onChange={e => setWaJogja(e.target.value)}
                      placeholder="6281381669735"
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-[10px] text-sand-500 mt-1 block">Otomatis dipakai jika tamu booking unit di Yogyakarta</span>
                  </div>
                </div>

                {/* Nomor Admin Cabang / Daerah Lainnya (Dinamis) */}
                <div className="bg-sand-50 p-4 sm:p-5 rounded-2xl border border-sand-200 space-y-4">
                  <div className="flex items-center justify-between border-b border-sand-200 pb-2.5">
                    <div>
                      <strong className="text-xs font-bold uppercase text-brand-900 block">
                        Nomor Admin Cabang / Daerah Lainnya
                      </strong>
                      <span className="text-[11px] text-sand-600">
                        Atur nomor WhatsApp admin per daerah (misal: Bali, Malang, Bandung).
                      </span>
                    </div>
                    <span className="text-[10px] font-bold bg-white border border-sand-200 text-brand-900 px-2.5 py-1 rounded-lg">
                      {branchWhatsapps.length} Cabang
                    </span>
                  </div>

                  {branchWhatsapps.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {branchWhatsapps.map((bw, idx) => (
                        <div key={bw.id || idx} className="bg-white p-3 rounded-xl border border-sand-200 space-y-2 shadow-2xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase text-sand-500">Cabang #{idx + 1}</span>
                            <button
                              type="button"
                              onClick={() => setBranchWhatsapps(branchWhatsapps.filter((_, i) => i !== idx))}
                              className="w-6 h-6 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center text-[10px] transition"
                              title="Hapus cabang ini"
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                          <input
                            type="text"
                            value={bw.branch}
                            onChange={e => {
                              const updated = branchWhatsapps.map((item, i) => i === idx ? { ...item, branch: e.target.value } : item);
                              setBranchWhatsapps(updated);
                            }}
                            placeholder="Nama Cabang (mis: Bali)"
                            className="w-full bg-sand-50 border border-sand-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-brand-900"
                          />
                          <input
                            type="text"
                            value={bw.phone}
                            onChange={e => {
                              const updated = branchWhatsapps.map((item, i) => i === idx ? { ...item, phone: e.target.value } : item);
                              setBranchWhatsapps(updated);
                            }}
                            placeholder="628..."
                            className="w-full bg-sand-50 border border-sand-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-brand-900"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      value={newBranchName}
                      onChange={e => setNewBranchName(e.target.value)}
                      placeholder="Nama Cabang / Daerah (mis: Bali)"
                      className="sm:w-1/3 bg-white border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={newBranchPhone}
                      onChange={e => setNewBranchPhone(e.target.value)}
                      placeholder="Nomor WA (mis: 628123456789)"
                      className="flex-1 bg-white border border-sand-200 rounded-xl px-3 py-2 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newBranchName.trim() || !newBranchPhone.trim()) {
                          triggerToast('⚠️ Isi nama cabang dan nomor WA!');
                          return;
                        }
                        setBranchWhatsapps([
                          ...branchWhatsapps,
                          { id: 'bw-' + Date.now(), branch: newBranchName.trim(), phone: newBranchPhone.trim() }
                        ]);
                        setNewBranchName('');
                        setNewBranchPhone('');
                      }}
                      className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-4 py-2 rounded-xl transition shrink-0"
                    >
                      + Tambah Cabang
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">
                    🏢 Nomor WhatsApp Admin Utama / Pusat (Fallback) *
                  </label>
                  <input
                    type="text"
                    required
                    value={waPhone}
                    onChange={e => setWaPhone(e.target.value)}
                    placeholder="6281381669735"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-sand-500 mt-1 block">Dipakai untuk tombol Hubungi Admin di Header & Footer</span>
                </div>
              </div>

              {/* BAGIAN 2: NOMOR PIC ADD-ONS */}
              <div className="space-y-4 pt-2">
                <h3 className="font-bold text-sm text-brand-900 border-b border-sand-200 pb-2 flex items-center gap-2">
                  <i className="fa-solid fa-bell-concierge text-brand-700"></i>
                  <span>Nomor PIC Layanan Add-Ons</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-sand-800 mb-1">
                      🥩 PIC Paket BBQ Siap Bakar *
                    </label>
                    <input
                      type="text"
                      required
                      value={waBBQ}
                      onChange={e => setWaBBQ(e.target.value)}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sand-800 mb-1">
                      🚙 PIC Wisata Jeep Adventure Kemuning *
                    </label>
                    <input
                      type="text"
                      required
                      value={waJeep}
                      onChange={e => setWaJeep(e.target.value)}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sand-800 mb-1">
                      🎮 PIC Rental PlayStation Delivery *
                    </label>
                    <input
                      type="text"
                      required
                      value={waPS}
                      onChange={e => setWaPS(e.target.value)}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sand-800 mb-1">
                      🍱 PIC Catering Rombongan / Prasmanan *
                    </label>
                    <input
                      type="text"
                      required
                      value={waCatering}
                      onChange={e => setWaCatering(e.target.value)}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl px-4 py-2.5 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* BAGIAN 3: TEMPLATE PESAN */}
              <div className="space-y-4 pt-2">
                <h3 className="font-bold text-sm text-brand-900 border-b border-sand-200 pb-2 flex items-center gap-2">
                  <i className="fa-solid fa-comment-dots text-brand-700"></i>
                  <span>Format Pesan Otomatis (Template)</span>
                </h3>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Template Booking Unit *</label>
                  <p className="text-[10px] text-sand-600 mb-2">Tag yang bisa dipakai: <code>{'{villa_name}'}</code>, <code>{'{property_type}'}</code>, <code>{'{location}'}</code>, <code>{'{capacity}'}</code>, <code>{'{price_start}'}</code>, <code>{'{facilities}'}</code></p>
                  <textarea
                    rows="5"
                    required
                    value={waTemplateVilla}
                    onChange={e => setWaTemplateVilla(e.target.value)}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Template Pesan Add-On (BBQ / Jeep / PS / Catering) *</label>
                  <p className="text-[10px] text-sand-600 mb-2">Tag yang bisa dipakai: <code>{'{addon_name}'}</code>, <code>{'{price}'}</code></p>
                  <textarea
                    rows="3"
                    required
                    value={waTemplateAddon}
                    onChange={e => setWaTemplateAddon(e.target.value)}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-6 py-3 rounded-xl shadow transition"
                >
                  Simpan Semua Pengaturan WhatsApp
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: REST API VPS INTEGRATION INFO                     */}
        {/* ========================================================= */}
        {/* ========================================================= */}
        {/* TAB: KELOLA ADD-ONS & REKOMENDASI PER DAERAH              */}
        {/* ========================================================= */}
        {activeTab === 'addons' && (
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-sand-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="bg-terracotta-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-block mb-1">
                  Layanan Ekstra & Rekomendasi
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
                  Kelola Add-Ons & Rekomendasi per Daerah
                </h2>
                <p className="text-xs text-sand-800 mt-1">
                  Atur paket Catering, Rental, BBQ, Jeep, atau layanan tambahan lainnya yang berbeda-beda untuk setiap daerah (Tawangmangu, Yogyakarta, Bali, dll).
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddAddon}
                className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-4 py-2.5 rounded-xl shadow transition flex items-center gap-2 shrink-0 self-start sm:self-center"
              >
                <i className="fa-solid fa-plus"></i>
                <span>Tambah Add-On Baru</span>
              </button>
            </div>

            {/* Filter Lokasi & Kategori */}
            <div className="bg-white p-4 rounded-2xl border border-sand-200 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-sand-600 uppercase">Lokasi:</span>
                <select
                  value={addonLocFilter}
                  onChange={e => setAddonLocFilter(e.target.value)}
                  className="bg-sand-50 border border-sand-200 rounded-xl px-3 py-1.5 text-xs font-bold text-brand-900"
                >
                  <option value="all">Semua Lokasi</option>
                  <option value="Semua Lokasi">Umum (Semua Lokasi)</option>
                  <option value="Tawangmangu">Tawangmangu</option>
                  <option value="Yogyakarta">Yogyakarta</option>
                  <option value="Bali">Bali</option>
                  {regions
                    .filter(r => !['tawangmangu', 'yogyakarta', 'jogja', 'bali'].some(k => r.name.toLowerCase().includes(k)))
                    .map(r => (
                      <option key={r.id} value={r.name}>{r.name}</option>
                    ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-sand-600 uppercase">Kategori:</span>
                <select
                  value={addonCatFilter}
                  onChange={e => setAddonCatFilter(e.target.value)}
                  className="bg-sand-50 border border-sand-200 rounded-xl px-3 py-1.5 text-xs font-bold text-brand-900"
                >
                  <option value="all">Semua Kategori</option>
                  <option value="catering">Catering</option>
                  <option value="rental">Rental & Transport</option>
                  <option value="bbq">Katalog BBQ</option>
                  <option value="jeep">Wisata Jeep</option>
                  <option value="ps">Sewa PlayStation</option>
                </select>
              </div>
            </div>

            {/* Daftar Add-Ons */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {customAddons
                .filter(a => {
                  if (addonLocFilter !== 'all' && (a.location || 'Semua Lokasi').toLowerCase() !== addonLocFilter.toLowerCase()) return false;
                  if (addonCatFilter !== 'all' && a.category !== addonCatFilter) return false;
                  if (!isSuperAdmin && currentUser?.location) {
                    const loc = (a.location || 'Semua Lokasi').toLowerCase();
                    if (loc !== 'semua lokasi' && !loc.includes(currentUser.location.toLowerCase())) return false;
                  }
                  return true;
                })
                .map(item => (
                  <div key={item.id} className="bg-white rounded-3xl p-5 border border-sand-200 shadow-sm flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="bg-sand-100 text-brand-900 text-[10px] font-extrabold px-2.5 py-0.5 rounded-md uppercase">
                          {item.categoryLabel || item.category}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {item.isRecommended && (
                            <span className="bg-amber-400 text-brand-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                              ⭐ Rekomendasi
                            </span>
                          )}
                          <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                            📍 {item.location || 'Semua Lokasi'}
                          </span>
                        </div>
                      </div>
                      <h3 className="font-serif font-bold text-base text-brand-900">{item.name}</h3>
                      <p className="text-xs text-sand-700 line-clamp-2">{item.summary}</p>
                      <div className="text-sm font-black text-brand-800">{formatRupiah(item.price)}</div>
                    </div>

                    <div className="pt-3 border-t border-sand-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEditAddon(item)}
                        className="bg-sand-100 hover:bg-sand-200 text-brand-900 font-bold text-xs px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                      >
                        <i className="fa-solid fa-pen-to-square text-[11px]"></i> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddon(item)}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                      >
                        <i className="fa-solid fa-trash text-[11px]"></i> Hapus
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB: KELOLA SUB-AKUN ADMIN & BATASAN AKSES                */}
        {/* ========================================================= */}
        {activeTab === 'accounts' && isSuperAdmin && (
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-sand-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="bg-brand-100 text-brand-900 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-block mb-1">
                  Super Admin Control
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
                  Kelola Sub-Akun Admin
                </h2>
                <p className="text-xs text-sand-800 mt-1">
                  Buat akun admin cabang atau tim, atur batasan lokasi daerah, dan tentukan menu apa saja yang boleh dikelola.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddAccount}
                className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-4 py-2.5 rounded-xl shadow transition flex items-center gap-2 shrink-0 self-start sm:self-center"
              >
                <i className="fa-solid fa-user-plus"></i>
                <span>Buat Sub-Akun Baru</span>
              </button>
            </div>

            {/* Filter Daerah & Pencarian Sub-Akun */}
            <div className="bg-white p-3 sm:p-4 rounded-2xl border border-sand-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-sand-600 uppercase shrink-0">Daerah:</span>
                <select
                  value={accountLocFilter}
                  onChange={e => setAccountLocFilter(e.target.value)}
                  className="bg-sand-50 border border-sand-200 rounded-xl px-3 py-1.5 text-xs font-bold text-brand-900"
                >
                  <option value="all">Semua Daerah</option>
                  <option value="semua">Akses Semua Lokasi</option>
                  <option value="Tawangmangu">Tawangmangu</option>
                  <option value="Yogyakarta">Yogyakarta</option>
                  <option value="Bali">Bali</option>
                  {regions
                    .filter(r => !['tawangmangu', 'yogyakarta', 'jogja', 'bali'].some(k => r.name.toLowerCase().includes(k)))
                    .map(r => (
                      <option key={r.id} value={r.name}>{r.name}</option>
                    ))}
                </select>
              </div>
              <div className="flex-1 flex items-center gap-2 bg-sand-50 border border-sand-200 rounded-xl px-3 py-1.5">
                <i className="fa-solid fa-magnifying-glass text-sand-400 text-xs"></i>
                <input
                  type="text"
                  value={accountSearchQuery}
                  onChange={e => setAccountSearchQuery(e.target.value)}
                  placeholder="Cari nama, username, atau daerah sub-akun..."
                  className="w-full bg-transparent text-xs font-semibold text-brand-900 focus:outline-none"
                />
                {accountSearchQuery && (
                  <button type="button" onClick={() => setAccountSearchQuery('')} className="text-sand-400 hover:text-sand-700 text-xs">
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                )}
              </div>
            </div>

            {/* Daftar Akun */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Super Admin Card */}
              <div className="bg-gradient-to-br from-brand-900 to-slate-900 text-white rounded-3xl p-5 shadow-md border border-brand-800 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center text-base shadow">
                      <i className="fa-solid fa-shield-halved"></i>
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-base text-white">Super Admin</h3>
                      <span className="text-xs text-amber-300 font-mono">@admin</span>
                    </div>
                  </div>
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2.5 py-1 rounded-full">
                    Akses Penuh
                  </span>
                </div>
                <p className="text-xs text-sand-300 leading-relaxed">
                  Pemilik utama sistem. Memiliki akses penuh ke seluruh lokasi, katalog, artikel, banner, pengaturan WhatsApp, dan manajemen sub-akun.
                </p>
              </div>

              {/* Sub-Admin Cards */}
              {subAccounts
                .filter(acc => {
                  if (accountLocFilter === 'semua' && acc.location) return false;
                  if (accountLocFilter !== 'all' && accountLocFilter !== 'semua') {
                    if (!acc.location || !acc.location.toLowerCase().includes(accountLocFilter.toLowerCase())) return false;
                  }
                  if (accountSearchQuery.trim()) {
                    const q = accountSearchQuery.toLowerCase().trim();
                    const matchName = (acc.name || '').toLowerCase().includes(q);
                    const matchUser = (acc.username || '').toLowerCase().includes(q);
                    const matchLoc = (acc.location || 'Semua Lokasi').toLowerCase().includes(q);
                    if (!matchName && !matchUser && !matchLoc) return false;
                  }
                  return true;
                })
                .map((acc, idx) => {
                const perms = Array.isArray(acc.permissions) ? acc.permissions : ['villas', 'regions'];
                const permLabels = {
                  villas: 'Katalog Unit',
                  regions: 'Daerah & Tipe',
                  addons: 'Add-Ons',
                  articles: 'Artikel',
                  banners: 'Banner',
                  promo: 'Popup Promo',
                  whatsapp: 'WhatsApp'
                };
                const roleTitle = acc.emoji && !['👤', '🏔️', '🏛️', '🏡', '⭐', '🧑‍💼'].includes(acc.emoji)
                  ? acc.emoji
                  : `Sub Admin #${idx + 1}`;
                return (
                  <div key={acc.username} className="bg-white rounded-3xl p-5 shadow-sm border border-sand-200 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-sand-100 border border-sand-200 flex items-center justify-center text-sm font-black text-brand-900">
                            {idx + 1}
                          </div>
                          <div>
                            <h3 className="font-serif font-bold text-base text-brand-900">{acc.name}</h3>
                            <span className="text-[11px] text-sand-600 font-semibold block">{roleTitle} &bull; <span className="font-mono">@{acc.username}</span></span>
                          </div>
                        </div>
                        <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-full">
                          {acc.location ? acc.location : 'Semua Lokasi'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold uppercase text-sand-500 block mb-1.5">
                          Menu yang Dikelola:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {perms.map(p => (
                            <span key={p} className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                              {permLabels[p] || p}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-sand-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEditAccount(acc)}
                        className="bg-sand-100 hover:bg-sand-200 text-brand-900 font-bold text-xs px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                      >
                        <i className="fa-solid fa-pen-to-square text-[11px]"></i> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAccount(acc)}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                      >
                        <i className="fa-solid fa-trash text-[11px]"></i> Hapus
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-sand-200 shadow-sm">
              <span className="bg-brand-100 text-brand-900 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-block mb-1">
                Integrasi Backend VPS
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-brand-900">
                Koneksi REST API ke VPS
              </h2>
              <p className="text-xs text-sand-800 mt-1">
                Karena website ini 100% menggunakan React JS di frontend, menghubungkan ke server VPS sangat praktis via JSON REST API (tanpa PHP).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm space-y-2">
                <span className="bg-blue-100 text-blue-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded">GET /api/villas</span>
                <h4 className="font-bold text-sm text-brand-900">Mengambil Data Katalog Unit</h4>
                <p className="text-xs text-sand-700 leading-relaxed">
                  Endpoint di VPS yang merespon daftar unit dengan field <code>propertyType: 'villa' | 'glamping' | 'homestay'</code>, <code>price</code>, <code>location</code>, dan array <code>images</code>.
                </p>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm space-y-2">
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded">GET /api/banners</span>
                <h4 className="font-bold text-sm text-brand-900">Mengambil Slider Hero</h4>
                <p className="text-xs text-sand-700 leading-relaxed">
                  Endpoint untuk gambar banner iklan aktif, badge teks, dan link aksi tujuan.
                </p>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm space-y-2">
                <span className="bg-amber-100 text-amber-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded">GET /api/settings</span>
                <h4 className="font-bold text-sm text-brand-900">Pengaturan Promo & WA</h4>
                <p className="text-xs text-sand-700 leading-relaxed">
                  Endpoint untuk status popup promo (ON/OFF), kode promo, dan nomor WhatsApp CS.
                </p>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm space-y-2">
                <span className="bg-purple-100 text-purple-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded">CORS Allowed</span>
                <h4 className="font-bold text-sm text-brand-900">Izin Akses Domain</h4>
                <p className="text-xs text-sand-700 leading-relaxed">
                  Pastikan server VPS mengizinkan header <code>Access-Control-Allow-Origin: *</code> agar React dapat mengambil data tanpa diblokir browser.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ========================================================= */}
      {/* MODAL FORM VILLA / GLAMPING / HOMESTAY                    */}
      {/* ========================================================= */}
      {villaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-sand-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-sand-100">
              <h3 className="font-serif font-bold text-lg text-brand-900">
                {editingVilla ? 'Edit Unit Akomodasi' : 'Tambah Unit Akomodasi Baru'}
              </h3>
              <button onClick={() => setVillaModalOpen(false)} className="text-sand-400 hover:text-sand-900">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            <form onSubmit={handleSaveVilla} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Nama Unit *</label>
                  <input
                    type="text"
                    required
                    value={villaForm.name}
                    onChange={e => setVillaForm({ ...villaForm, name: e.target.value })}
                    placeholder="Contoh: Sekala Pine Resort Villa"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">No. Urut Katalog *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={villaForm.catalogNumber || ''}
                    onChange={e => setVillaForm({ ...villaForm, catalogNumber: parseInt(e.target.value) || '' })}
                    placeholder="10"
                    className="w-full bg-amber-50 border-2 border-amber-400 rounded-xl px-3 py-2 text-xs font-black text-brand-950 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  {missingCatalogNumbers.length > 0 && (
                    <div className="text-[10px] text-sand-600 mt-1 flex flex-wrap items-center gap-1">
                      <span className="font-semibold text-amber-900">Kosong:</span>
                      {missingCatalogNumbers.map(n => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setVillaForm(prev => ({ ...prev, catalogNumber: n }))}
                          className="bg-amber-200 hover:bg-amber-300 text-brand-950 font-black px-1.5 py-0.5 rounded text-[10px] border border-amber-400 transition"
                          title="Klik untuk gunakan nomor kosong ini"
                        >
                          #{String(n).padStart(2, '0')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* TIPE AKOMODASI */}
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Tipe Akomodasi *</label>
                  <select
                    value={villaForm.propertyType}
                    onChange={e => setVillaForm({ ...villaForm, propertyType: e.target.value })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-700"
                  >
                    <option value="villa">🏰 Villa</option>
                    <option value="glamping">🏕️ Glamping</option>
                    <option value="homestay">🏠 Homestay Rombongan</option>
                  </select>
                </div>

                {/* KELAS HARGA */}
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Kategori Kelas *</label>
                  <select
                    value={villaForm.category}
                    onChange={e => setVillaForm({ ...villaForm, category: e.target.value })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-700"
                  >
                    <option value="Budget">Budget Friendly</option>
                    <option value="Standard">Standard Pool</option>
                    <option value="Premium">Premium / Gathering</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Lokasi *</label>
                  <select
                    value={villaForm.location}
                    onChange={e => setVillaForm({ ...villaForm, location: e.target.value })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold"
                  >
                    <option value="Tawangmangu">Tawangmangu</option>
                    <option value="Yogyakarta">Yogyakarta</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Area / Penanda</label>
                  <input
                    type="text"
                    value={villaForm.subLocation || ''}
                    onChange={e => setVillaForm({ ...villaForm, subLocation: e.target.value })}
                    placeholder="Sekipan / Pancot / Kemuning"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Kapasitas Pax *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={villaForm.capacity}
                    onChange={e => setVillaForm({ ...villaForm, capacity: e.target.value })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Jml Kamar</label>
                  <input
                    type="number"
                    min="1"
                    value={villaForm.bedrooms}
                    onChange={e => setVillaForm({ ...villaForm, bedrooms: e.target.value })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Harga Weekday / Malam *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-sand-500">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={villaForm.price ? new Intl.NumberFormat('id-ID').format(villaForm.price) : ''}
                      onChange={e => {
                        const raw = e.target.value.replace(/\D/g, '');
                        setVillaForm({ ...villaForm, price: raw ? parseInt(raw, 10) : '' });
                      }}
                      placeholder="1.500.000"
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-8 pr-3 py-2 text-xs font-bold text-brand-900"
                    />
                  </div>
                </div>
              </div>

              {/* Harga Jumat, Weekend, Minggu + Toggle Sembunyikan Nama */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-sand-50 p-3.5 rounded-2xl border border-sand-200">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-sand-800 mb-1">Harga Jumat (Opsional)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-sand-500">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="1.750.000"
                      value={villaForm.priceFriday ? new Intl.NumberFormat('id-ID').format(villaForm.priceFriday) : ''}
                      onChange={e => {
                        const raw = e.target.value.replace(/\D/g, '');
                        setVillaForm({ ...villaForm, priceFriday: raw ? parseInt(raw, 10) : '' });
                      }}
                      className="w-full bg-white border border-sand-200 rounded-xl pl-8 pr-3 py-2 text-xs font-bold text-brand-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-sand-800 mb-1">Harga Weekend / Sabtu</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-sand-500">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="2.200.000"
                      value={villaForm.priceWeekend ? new Intl.NumberFormat('id-ID').format(villaForm.priceWeekend) : ''}
                      onChange={e => {
                        const raw = e.target.value.replace(/\D/g, '');
                        setVillaForm({ ...villaForm, priceWeekend: raw ? parseInt(raw, 10) : '' });
                      }}
                      className="w-full bg-white border border-sand-200 rounded-xl pl-8 pr-3 py-2 text-xs font-bold text-brand-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-sand-800 mb-1">Harga Minggu (Opsional)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-sand-500">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="1.800.000"
                      value={villaForm.priceSunday ? new Intl.NumberFormat('id-ID').format(villaForm.priceSunday) : ''}
                      onChange={e => {
                        const raw = e.target.value.replace(/\D/g, '');
                        setVillaForm({ ...villaForm, priceSunday: raw ? parseInt(raw, 10) : '' });
                      }}
                      className="w-full bg-white border border-sand-200 rounded-xl pl-8 pr-3 py-2 text-xs font-bold text-brand-900"
                    />
                  </div>
                </div>
              </div>

              {/* Toggle On/Off Sembunyikan Nama Villa */}
              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50 border border-amber-300 cursor-pointer">
                <div>
                  <span className="text-xs font-black text-brand-900 block">Sembunyikan Nama Villa di Katalog</span>
                  <span className="text-[11px] text-sand-700">Jika aktif, nama unit tidak tampil di kartu, tetapi tetap bisa dicari lewat kolom pencarian & seluruh harga (Weekday/Jumat/Weekend/Minggu) ditampilkan.</span>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(villaForm.hideName)}
                  onChange={e => setVillaForm({ ...villaForm, hideName: e.target.checked })}
                  className="w-5 h-5 rounded text-brand-900 ml-3 shrink-0"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Badge Tag Promo (Opsional)</label>
                  <input
                    type="text"
                    value={villaForm.badge}
                    onChange={e => setVillaForm({ ...villaForm, badge: e.target.value })}
                    placeholder="Contoh: Best Seller / View Kebun Teh / Free BBQ"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">
                    Nomor WhatsApp Khusus Unit Ini (Opsional)
                  </label>
                  <input
                    type="text"
                    value={villaForm.whatsapp || ''}
                    onChange={e => setVillaForm({ ...villaForm, whatsapp: e.target.value })}
                    placeholder="Contoh: 6281234567890 (Kosongkan jika ikut nomor daerah)"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-mono"
                  />
                  <span className="text-[10px] text-sand-500 mt-0.5 block">Jika diisi, pesan booking unit ini akan langsung masuk ke nomor ini</span>
                </div>
              </div>

              {/* Checklist Fasilitas */}
              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-2">Pilih Fasilitas</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {['Private Pool', 'View Gunung', 'View Kebun Teh', 'Karaoke', 'Free Water Heater', 'Wifi 100Mbps', 'Garden BBQ Area', 'Dapur Ringkas', 'Parkir Luas'].map(f => {
                    const checked = villaForm.features.includes(f);
                    return (
                      <label key={f} className="flex items-center gap-2 p-2 rounded-xl bg-sand-50 border border-sand-200 text-xs font-medium cursor-pointer hover:bg-sand-100">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFeature(f)}
                          className="rounded text-brand-900"
                        />
                        <span>{f}</span>
                      </label>
                    );
                  })}
                </div>

                {/* Pilih 1 Fasilitas Utama yang Ditampilkan di Kartu Katalog 2 Baris */}
                {villaForm.features.length > 0 && (
                  <div className="mt-3 p-3 rounded-2xl bg-amber-50 border border-amber-300">
                    <label className="block text-xs font-black text-brand-900 mb-1">
                      ⭐ Fasilitas Utama yang Tampil di Kartu Katalog 2 Baris
                    </label>
                    <span className="text-[11px] text-sand-600 block mb-2">
                      Pilih 1 fasilitas yang paling menarik untuk ditampilkan di kartu (sisanya akan menjadi badge +X):
                    </span>
                    <select
                      value={villaForm.featuredFeature || villaForm.features[0] || ''}
                      onChange={e => setVillaForm({ ...villaForm, featuredFeature: e.target.value })}
                      className="w-full bg-white border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      {villaForm.features.map(f => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-bold uppercase text-sand-800">Galeri Foto (1 Baris = 1 URL, Rasio 4:3) *</label>
                  <label className="cursor-pointer bg-brand-900 hover:bg-brand-800 text-amber-300 text-[11px] font-bold px-3 py-1.5 rounded-xl transition inline-flex items-center gap-1.5 shadow-xs">
                    <i className="fa-solid fa-cloud-arrow-up"></i>
                    <span>Upload File Foto</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="hidden"
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []);
                        if (!files.length) return;
                        for (const file of files) {
                          if (file.size > 3 * 1024 * 1024) {
                            alert(`File "${file.name}" melebihi 3 MB.`);
                            continue;
                          }
                          try {
                            const res = await villaApi.uploadPhoto(file);
                            if (res && res.url) {
                              setVillaForm(prev => ({
                                ...prev,
                                imagesText: prev.imagesText ? `${prev.imagesText.trim()}\n${res.url}` : res.url
                              }));
                              triggerToast(`Foto "${file.name}" berhasil diunggah! ✅`);
                              continue;
                            }
                          } catch (err) {
                            console.warn('Upload API gagal, gunakan fallback:', err);
                          }
                          // Fallback DataURL lokal jika API upload offline
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (reader.result) {
                              setVillaForm(prev => ({
                                ...prev,
                                imagesText: prev.imagesText ? `${prev.imagesText.trim()}\n${reader.result}` : reader.result
                              }));
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows="3"
                  required
                  value={villaForm.imagesText}
                  onChange={e => setVillaForm({ ...villaForm, imagesText: e.target.value })}
                  placeholder="https://images.unsplash.com/...&#10;atau klik tombol Upload File Foto di atas"
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Deskripsi Singkat *</label>
                <textarea
                  rows="3"
                  required
                  value={villaForm.desc}
                  onChange={e => setVillaForm({ ...villaForm, desc: e.target.value })}
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs leading-relaxed"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2 border-t border-sand-100">
                <button
                  type="button"
                  onClick={() => setVillaModalOpen(false)}
                  className="bg-sand-200 text-sand-800 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-sand-300 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-6 py-2.5 rounded-xl shadow transition"
                >
                  Simpan Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL FORM BANNER SLIDER                                  */}
      {/* ========================================================= */}
      {bannerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-sand-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-sand-100">
              <h3 className="font-serif font-bold text-lg text-brand-900">
                {editingBanner ? 'Edit Banner Slider' : 'Tambah Banner Slider'}
              </h3>
              <button onClick={() => setBannerModalOpen(false)} className="text-sand-400 hover:text-sand-900">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="space-y-4">
              {/* Gambar: Upload File atau Masukkan URL */}
              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Pilih File Gambar Banner</label>
                {/* Info ukuran banner */}
                <div className="mb-2 p-2.5 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-2">
                  <i className="fa-solid fa-circle-info text-blue-600 text-sm mt-0.5 shrink-0"></i>
                  <div className="text-[11px] text-blue-900 leading-relaxed">
                    <strong className="block font-bold">Panduan Ukuran Banner:</strong>
                    <span>Ukuran ideal: <strong>1400 × 560 px</strong> (rasio 5:2) atau <strong>1920 × 768 px</strong> (rasio 2.5:1)</span>
                    <span className="block mt-0.5">Format: JPG / WebP / PNG &bull; Maks. <strong>3 MB</strong> &bull; Mode landscape (horizontal)</span>
                  </div>
                </div>
                {/* Daerah / Lokasi Banner */}
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Daerah / Lokasi Banner</label>
                  <select
                    value={bannerForm.location || 'Semua Lokasi'}
                    onChange={e => setBannerForm({ ...bannerForm, location: e.target.value })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900 mb-3"
                  >
                    <option value="Semua Lokasi">Semua Lokasi (Umum)</option>
                    <option value="Tawangmangu">Tawangmangu</option>
                    <option value="Yogyakarta">Yogyakarta</option>
                    <option value="Bali">Bali</option>
                    {regions
                      .filter(r => !['tawangmangu', 'yogyakarta', 'jogja', 'bali'].some(k => r.name.toLowerCase().includes(k)))
                      .map(r => (
                        <option key={r.id} value={r.name}>{r.name}</option>
                      ))}
                  </select>
                </div>

                {/* Drag & Drop Upload Banner */}
                <div
                  onDragOver={e => { e.preventDefault(); setBannerImgDragging(true); }}
                  onDragLeave={() => setBannerImgDragging(false)}
                  onDrop={e => {
                    e.preventDefault();
                    setBannerImgDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleBannerFileUpload({ target: { files: [file] } });
                  }}
                  className={`border-2 border-dashed rounded-2xl p-4 text-center transition ${
                    bannerImgDragging ? 'border-brand-700 bg-brand-50' : 'border-sand-300 bg-sand-50 hover:border-brand-500'
                  }`}
                >
                  <label className="cursor-pointer block py-2">
                    <i className="fa-solid fa-cloud-arrow-up text-brand-700 text-xl mb-1 block"></i>
                    <span className="text-xs font-bold text-sand-800 block">Drag & drop foto banner di sini</span>
                    <span className="text-[10px] text-sand-500">atau klik untuk pilih file (JPG/WebP/PNG, Maks 3MB)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-[10px] text-sand-500 mt-1">Atau masukkan URL gambar langsung di bawah ini:</p>
                <input
                  type="url"
                  value={bannerForm.imageUrl}
                  onChange={e => setBannerForm({ ...bannerForm, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs mt-1"
                />
              </div>

              {bannerForm.imageUrl && (
                <div className="h-32 rounded-2xl overflow-hidden border border-sand-200 bg-sand-100">
                  <img src={bannerForm.imageUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Mode Teks */}
              <div className="flex items-center gap-2 p-3 bg-sand-50 rounded-xl border border-sand-200">
                <input
                  type="checkbox"
                  id="bannerHasText"
                  checked={bannerForm.hasText}
                  onChange={e => setBannerForm({ ...bannerForm, hasText: e.target.checked })}
                  className="rounded text-brand-900"
                />
                <label htmlFor="bannerHasText" className="text-xs font-bold text-brand-900 cursor-pointer">
                  Tampilkan Teks Judul & Tombol di Atas Banner
                </label>
              </div>

              {bannerForm.hasText && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Badge Teks (Opsional)</label>
                    <input
                      type="text"
                      value={bannerForm.badge}
                      onChange={e => setBannerForm({ ...bannerForm, badge: e.target.value })}
                      placeholder="PROMO WEEKEND SPESIAL"
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Headline Utama</label>
                    <input
                      type="text"
                      value={bannerForm.title}
                      onChange={e => setBannerForm({ ...bannerForm, title: e.target.value })}
                      placeholder="Liburan Nyaman Rasa Rumah Sendiri."
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Subteks Deskripsi</label>
                    <textarea
                      rows="2"
                      value={bannerForm.subtitle}
                      onChange={e => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Teks Tombol</label>
                      <input
                        type="text"
                        value={bannerForm.btnText}
                        onChange={e => setBannerForm({ ...bannerForm, btnText: e.target.value })}
                        placeholder="Cek Unit"
                        className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Link Tombol</label>
                      <input
                        type="text"
                        value={bannerForm.btnLink}
                        onChange={e => setBannerForm({ ...bannerForm, btnLink: e.target.value })}
                        placeholder="#katalog"
                        className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-2 justify-end pt-2 border-t border-sand-100">
                <button
                  type="button"
                  onClick={() => setBannerModalOpen(false)}
                  className="bg-sand-200 text-sand-800 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-sand-300 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-6 py-2.5 rounded-xl shadow transition"
                >
                  Simpan Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ========================================================= */}
      {/* MODAL ARTIKEL & HALAMAN WISATA                            */}
      {/* ========================================================= */}
      {articleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-sand-200 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-sand-100">
              <h3 className="font-serif font-bold text-lg text-brand-900">
                {editingArticle ? 'Edit Artikel Wisata' : 'Tulis Artikel / Halaman Baru'}
              </h3>
              <button
                onClick={() => setArticleModalOpen(false)}
                className="w-8 h-8 rounded-full bg-sand-100 text-sand-800 hover:bg-sand-200 flex items-center justify-center transition"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Judul Artikel *</label>
                <input
                  type="text"
                  required
                  value={articleForm.title}
                  onChange={e => setArticleForm({ ...articleForm, title: e.target.value })}
                  placeholder="Contoh: 5 Rekomendasi Villa Private Pool di Tawangmangu untuk Gathering"
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Kategori Artikel *</label>
                  <select
                    value={articleForm.category}
                    onChange={e => setArticleForm({ ...articleForm, category: e.target.value })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold text-brand-900"
                  >
                    <option value="Panduan Wisata">Panduan Wisata</option>
                    <option value="Rekomendasi Akomodasi">Rekomendasi Akomodasi</option>
                    <option value="Tips & Trik Staycation">Tips & Trik Staycation</option>
                    <option value="Promo & Berita">Promo & Berita</option>
                  </select>
                </div>
                {/* Lokasi Artikel */}
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">📍 Lokasi / Destinasi *</label>
                  <select
                    value={articleForm.location || 'Tawangmangu'}
                    onChange={e => setArticleForm({ ...articleForm, location: e.target.value })}
                    disabled={!isSuperAdmin}
                    className={`w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold text-brand-900 ${!isSuperAdmin ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                    <option value="Tawangmangu">🏔️ Tawangmangu & Kemuning</option>
                    <option value="Yogyakarta">🏛️ Yogyakarta & Sleman</option>
                    <option value="Semua Lokasi">🗺️ Semua Lokasi (Umum)</option>
                  </select>
                  {!isSuperAdmin && (
                    <p className="text-[10px] text-sand-500 mt-1 font-semibold">
                      Lokasi otomatis sesuai akun Anda ({currentUser?.location})
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Penulis / Author</label>
                  <input
                    type="text"
                    value={articleForm.author}
                    onChange={e => setArticleForm({ ...articleForm, author: e.target.value })}
                    placeholder="Admin Sekala"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-2">
                  Foto Cover Artikel <span className="text-sand-400 normal-case font-normal">(Opsional)</span>
                </label>

                {/* Drag & Drop Zone */}
                <div
                  onDragOver={e => { e.preventDefault(); setArticleImgDragging(true); }}
                  onDragLeave={() => setArticleImgDragging(false)}
                  onDrop={async e => {
                    e.preventDefault();
                    setArticleImgDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (!file || !file.type.startsWith('image/')) return;
                    if (file.size > 3 * 1024 * 1024) { triggerToast('⚠️ File melebihi 3 MB!'); return; }
                    setArticleImgUploading(true);
                    try {
                      const res = await villaApi.uploadPhoto(file);
                      if (res?.url) setArticleForm(prev => ({ ...prev, image: res.url }));
                    } catch { } finally { setArticleImgUploading(false); }
                  }}
                  className={`border-2 border-dashed rounded-2xl p-4 text-center transition ${
                    articleImgDragging ? 'border-brand-700 bg-brand-50' : 'border-sand-300 bg-sand-50 hover:border-brand-500'
                  }`}
                >
                  {articleImgUploading ? (
                    <div className="py-3 flex flex-col items-center gap-2">
                      <i className="fa-solid fa-spinner fa-spin text-brand-700 text-xl"></i>
                      <span className="text-xs text-sand-600 font-semibold">Mengunggah foto...</span>
                    </div>
                  ) : articleForm.image ? (
                    <div className="relative">
                      <img src={articleForm.image} alt="Cover" className="w-full max-h-40 object-cover rounded-xl mx-auto" />
                      <button
                        type="button"
                        onClick={() => setArticleForm(prev => ({ ...prev, image: '' }))}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs shadow"
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block py-3">
                      <div className="flex flex-col items-center gap-1.5">
                        <i className="fa-solid fa-cloud-arrow-up text-brand-700 text-2xl"></i>
                        <span className="text-xs font-bold text-sand-700">Drag & drop foto di sini</span>
                        <span className="text-[10px] text-sand-500">atau klik untuk pilih file (JPG/PNG/WebP, Maks 3MB)</span>
                        <span className="text-[10px] text-sand-400">Ukuran ideal: <strong>1200×630px</strong> atau 16:9</span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async e => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          if (file.size > 3 * 1024 * 1024) { triggerToast('⚠️ File melebihi 3 MB!'); return; }
                          setArticleImgUploading(true);
                          try {
                            const res = await villaApi.uploadPhoto(file);
                            if (res?.url) setArticleForm(prev => ({ ...prev, image: res.url }));
                            else {
                              const reader = new FileReader();
                              reader.onload = ev => setArticleForm(prev => ({ ...prev, image: ev.target.result }));
                              reader.readAsDataURL(file);
                            }
                          } catch {
                            const reader = new FileReader();
                            reader.onload = ev => setArticleForm(prev => ({ ...prev, image: ev.target.result }));
                            reader.readAsDataURL(file);
                          } finally { setArticleImgUploading(false); }
                        }}
                      />
                    </label>
                  )}
                </div>

                {/* URL manual fallback */}
                <input
                  type="url"
                  value={articleForm.image}
                  onChange={e => setArticleForm({ ...articleForm, image: e.target.value })}
                  placeholder="Atau masukkan URL gambar langsung: https://..."
                  className="w-full mt-2 bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-700 font-mono text-sand-700"
                />
              </div>

              {/* Pilihan Posisi Banner */}
              {articleForm.image && (
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-2">Posisi Gambar di Artikel</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'top-full', icon: 'fa-image', label: 'Atas Penuh', desc: 'Banner lebar penuh' },
                      { value: 'top-left', icon: 'fa-align-left', label: 'Kiri', desc: 'Float kiri, teks kanan' },
                      { value: 'top-right', icon: 'fa-align-right', label: 'Kanan', desc: 'Float kanan, teks kiri' },
                    ].map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setArticleForm({ ...articleForm, imagePosition: opt.value })}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition text-center ${
                          articleForm.imagePosition === opt.value
                            ? 'border-brand-700 bg-brand-50 text-brand-900'
                            : 'border-sand-200 bg-sand-50 text-sand-600 hover:border-sand-400'
                        }`}
                      >
                        <i className={`fa-solid ${opt.icon} text-base`}></i>
                        <span className="text-[10px] font-black uppercase">{opt.label}</span>
                        <span className="text-[9px] font-medium">{opt.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Ringkasan Singkat (Summary) *</label>
                <textarea
                  rows="2"
                  required
                  value={articleForm.summary}
                  onChange={e => setArticleForm({ ...articleForm, summary: e.target.value })}
                  placeholder="Ringkasan 1-2 kalimat yang tampil di kartu artikel..."
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Isi Lengkap Artikel *</label>
                <p className="text-[10px] text-sand-500 mb-1">Tuliskan konten artikel secara detail (bisa menggunakan spasi dan baris baru untuk paragraf).</p>
                <textarea
                  rows="8"
                  required
                  value={articleForm.content}
                  onChange={e => setArticleForm({ ...articleForm, content: e.target.value })}
                  placeholder="Tulis paragraf artikel disini..."
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs leading-relaxed"
                />
              </div>

              {/* =================================================== */}
              {/* PANEL PENGATURAN SEO & SEARCH ENGINE OPTIMIZATION   */}
              {/* =================================================== */}
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-emerald-200/80 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-emerald-700 text-white flex items-center justify-center text-xs">
                      <i className="fa-solid fa-magnifying-glass"></i>
                    </span>
                    <strong className="text-xs text-emerald-950 font-bold uppercase tracking-wide">
                      Pengaturan SEO Google (Search Engine Optimization)
                    </strong>
                  </div>
                  <span className="text-[10px] bg-emerald-200 text-emerald-900 font-extrabold px-2 py-0.5 rounded-full">
                    SEO Rank Booster
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-sand-800 mb-1">
                      Meta Title Google (Maks 60 Karakter)
                    </label>
                    <input
                      type="text"
                      value={articleForm.metaTitle}
                      onChange={e => setArticleForm({ ...articleForm, metaTitle: e.target.value })}
                      placeholder="Contoh: 7 Rekomendasi Villa Private Pool di Tawangmangu Murah | Sekala"
                      className="w-full bg-white border border-sand-300 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                    <div className="flex justify-between text-[10px] text-sand-500 mt-0.5">
                      <span>Judul yang muncul di hasil pencarian Google & tab browser</span>
                      <span className={(articleForm.metaTitle || '').length > 60 ? 'text-amber-600 font-bold' : 'text-sand-400'}>
                        {(articleForm.metaTitle || '').length} / 60
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-sand-800 mb-1">
                      Meta Description Google (Maks 155-160 Karakter)
                    </label>
                    <textarea
                      rows="2"
                      value={articleForm.metaDesc}
                      onChange={e => setArticleForm({ ...articleForm, metaDesc: e.target.value })}
                      placeholder="Ringkasan persuasif dengan kata kunci villa/glamping yang membuat orang klik di Google..."
                      className="w-full bg-white border border-sand-300 rounded-xl p-2.5 text-xs"
                    />
                    <div className="flex justify-between text-[10px] text-sand-500 mt-0.5">
                      <span>Snippet deskripsi yang muncul di bawah judul pada pencarian Google</span>
                      <span className={(articleForm.metaDesc || '').length > 160 ? 'text-amber-600 font-bold' : 'text-sand-400'}>
                        {(articleForm.metaDesc || '').length} / 160
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-sand-800 mb-1">
                        Fokus Kata Kunci (Keywords SEO)
                      </label>
                      <input
                        type="text"
                        value={articleForm.focusKeyword}
                        onChange={e => setArticleForm({ ...articleForm, focusKeyword: e.target.value })}
                        placeholder="villa tawangmangu, sewa villa private pool"
                        className="w-full bg-white border border-sand-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-sand-800 mb-1">
                        Perkiraan Durasi Baca (Reading Time)
                      </label>
                      <input
                        type="text"
                        value={articleForm.readingTime}
                        onChange={e => setArticleForm({ ...articleForm, readingTime: e.target.value })}
                        placeholder="3 Menit Baca"
                        className="w-full bg-white border border-sand-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-sand-800 mb-1">
                      Tag / Topik Terkait (Pisahkan dengan tanda koma)
                    </label>
                    <input
                      type="text"
                      value={articleForm.tagsText}
                      onChange={e => setArticleForm({ ...articleForm, tagsText: e.target.value })}
                      placeholder="Tawangmangu, Private Pool, BBQ, Keluarga"
                      className="w-full bg-white border border-sand-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>

                  {/* PREVIEW HASIL GOOGLE SEARCH SNIPPET */}
                  <div className="bg-white rounded-xl p-3 border border-sand-200 mt-2">
                    <span className="text-[9px] font-extrabold uppercase text-sand-400 block mb-1">
                      Simulasi Preview di Google:
                    </span>
                    <span className="text-xs text-emerald-800 font-medium block truncate">
                      https://sekalavilla.com › artikel › {articleForm.title ? articleForm.title.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 30) : 'judul-artikel'}
                    </span>
                    <h4 className="text-sm font-bold text-blue-700 hover:underline cursor-pointer leading-snug">
                      {articleForm.metaTitle || articleForm.title || 'Judul Artikel Anda di Google'}
                    </h4>
                    <p className="text-[11px] text-sand-600 line-clamp-2 mt-0.5">
                      {articleForm.metaDesc || articleForm.summary || 'Deskripsi meta artikel Anda akan ditampilkan seperti ini di hasil pencarian Google.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-sand-100">
                <button
                  type="button"
                  onClick={() => setArticleModalOpen(false)}
                  className="bg-sand-200 text-sand-800 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-sand-300 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-6 py-2.5 rounded-xl shadow transition"
                >
                  Simpan Artikel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL AUTO SCRAPER GOOGLE MAPS                            */}
      {/* ========================================================= */}
      {scraperModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-sand-200 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-sand-100">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-400 text-brand-900 flex items-center justify-center text-sm font-bold shadow">
                  <i className="fa-solid fa-wand-magic-sparkles"></i>
                </span>
                <div>
                  <h3 className="font-serif font-bold text-lg text-brand-900 leading-tight">
                    Tarik Data Otomatis dari Google Maps
                  </h3>
                  <p className="text-[10px] text-sand-600">Ekstrak nama, tipe, foto & fasilitas filter secara instan</p>
                </div>
              </div>
              <button 
                onClick={() => setScraperModalOpen(false)} 
                className="text-sand-400 hover:text-sand-900"
              >
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1.5">
                  Link Google Maps atau Nama Tempat *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={scraperInput}
                    onChange={(e) => setScraperInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleRunScraper(); }}
                    placeholder="Contoh: The Noman Tawangmangu, Bilby Villa, atau paste link maps.app.goo.gl..."
                    className="flex-1 bg-sand-50 border border-sand-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    onClick={() => handleRunScraper()}
                    disabled={isScraping}
                    className="bg-amber-400 hover:bg-amber-500 disabled:bg-sand-200 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow transition flex items-center gap-1.5 shrink-0"
                  >
                    {isScraping ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin"></i>
                        <span>Menarik Data...</span>
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-bolt"></i>
                        <span>Tarik Data</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Contoh Cepat Klik 1 Kali */}
              <div>
                <span className="text-[10px] font-bold text-sand-500 block mb-1">
                  Atau klik contoh tempat populer di bawah:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'The Noman Tawangmangu',
                    'Bilby Villa Tawangmangu',
                    'Villa Nuansa Sekipan',
                    'Rumah Atsiri Glamping',
                    'Bohemian Jogja Villas',
                    'Ubu Villa Jogja',
                    'Barokah Homestay Tawangmangu'
                  ].map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => {
                        setScraperInput(example);
                        handleRunScraper(example);
                      }}
                      className="bg-sand-100 hover:bg-sand-200 text-sand-800 text-[10px] font-semibold px-2.5 py-1 rounded-lg transition"
                    >
                      + {example}
                    </button>
                  ))}
                </div>
              </div>

              {scraperError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl font-medium flex items-center gap-2">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  <span>{scraperError}</span>
                </div>
              )}

              {/* HASIL PREVIEW SCRAPING */}
              {scrapedResult && (
                <div className="bg-sand-50 border border-amber-300 rounded-2xl p-4 space-y-3 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-sand-200 pb-2">
                    <span className="text-[10px] font-extrabold uppercase text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <i className="fa-solid fa-check"></i> Data Berhasil Diekstrak
                    </span>
                    <span className="text-xs font-bold text-amber-700">
                      ★ {scrapedResult.rating} Google Review
                    </span>
                  </div>

                  <div className="flex gap-3 items-start">
                    <img
                      src={scrapedResult.image}
                      alt={scrapedResult.name}
                      className="w-20 h-20 rounded-xl object-cover border border-sand-200 shrink-0"
                    />
                    <div className="space-y-1 min-w-0 flex-1">
                      <h4 className="font-serif font-bold text-sm text-brand-900 leading-tight">
                        {scrapedResult.name}
                      </h4>
                      <div className="flex items-center gap-2 text-[10px] text-sand-700">
                        <span className="font-bold text-brand-800">
                          {scrapedResult.propertyType === 'glamping' ? '🏕️ Glamping' : (scrapedResult.propertyType === 'homestay' ? '🏠 Homestay' : '🏰 Villa')}
                        </span>
                        <span>•</span>
                        <span>📍 {scrapedResult.location}</span>
                        <span>•</span>
                        <span>👥 {scrapedResult.capacity} Pax</span>
                      </div>
                    </div>
                  </div>

                  {/* Fasilitas Terdeteksi */}
                  <div>
                    <span className="text-[10px] font-bold text-sand-800 uppercase block mb-1">
                      Fasilitas Terdeteksi (Otomatis Masuk Filter):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {scrapedResult.features.map((f, i) => (
                        <span key={i} className="bg-emerald-700 text-white text-[9px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                          <i className="fa-solid fa-check text-[8px]"></i> {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Input Harga yang bisa disesuaikan sebelum simpan */}
                  <div className="pt-2 border-t border-sand-200 flex items-center justify-between gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-sand-800 block">
                        Harga Sewa / Malam
                      </label>
                      <input
                        type="number"
                        value={scrapedResult.price}
                        onChange={(e) => setScrapedResult({ ...scrapedResult, price: parseInt(e.target.value) || 0 })}
                        className="bg-white border border-sand-300 rounded-lg px-2.5 py-1 text-xs font-bold text-brand-900 w-36"
                      />
                    </div>
                    <button
                      onClick={handleSaveScrapedUnit}
                      className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-5 py-2.5 rounded-xl shadow transition flex items-center gap-1.5"
                    >
                      <i className="fa-solid fa-floppy-disk"></i>
                      <span>Simpan ke Katalog</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* ========================================================= */}
      {/* MODAL KONFIRMASI HAPUS VILLA (PERINGATAN NOMOR KATALOG)   */}
      {/* ========================================================= */}
      {deleteConfirmVilla && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setDeleteConfirmVilla(null)}
        >
          <div 
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-sand-200 space-y-4 animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center text-xl shrink-0 shadow-xs">
                <i className="fa-solid fa-triangle-exclamation"></i>
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-brand-900 leading-tight">
                  Konfirmasi Hapus Unit Villa
                </h3>
                <p className="text-xs text-sand-600 mt-0.5">
                  Peringatan ketersediaan nomor katalog
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-sand-50 border border-sand-200 space-y-2 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-sand-200">
                <span className="text-sand-600 font-semibold">Nomor Katalog:</span>
                <span className="bg-amber-400 text-brand-950 font-black px-2.5 py-0.5 rounded-lg text-xs shadow-2xs">
                  #{String(deleteConfirmVilla.catalogNumber || 1).padStart(2, '0')}
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-sand-200">
                <span className="text-sand-600 font-semibold">Nama Unit:</span>
                <strong className="text-brand-900 text-right truncate max-w-[200px]">
                  {deleteConfirmVilla.name}
                </strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sand-600 font-semibold">Lokasi & Area:</span>
                <span className="text-sand-800 font-medium">
                  {deleteConfirmVilla.location} {deleteConfirmVilla.subLocation ? `(${deleteConfirmVilla.subLocation})` : ''}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-[11px] text-amber-950 leading-relaxed flex items-start gap-2.5">
              <i className="fa-solid fa-circle-info text-amber-600 text-sm mt-0.5 shrink-0"></i>
              <div>
                <strong className="block font-bold">Catatan Nomor Katalog:</strong>
                <p className="mt-0.5">
                  Jika unit ini dihapus, nomor katalog <strong>#{String(deleteConfirmVilla.catalogNumber || 1).padStart(2, '0')}</strong> akan berstatus <strong>KOSONG (Belum Ada Unitnya)</strong> dan bisa diisi kembali kapan saja saat Anda menambahkan villa baru.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmVilla(null)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-sand-100 hover:bg-sand-200 text-sand-800 font-bold text-xs transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => confirmDeleteVilla(deleteConfirmVilla)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md hover:shadow-lg transition flex items-center justify-center gap-1.5 active:scale-95"
              >
                <i className="fa-solid fa-trash-can text-xs"></i>
                <span>Ya, Hapus Unit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL FORM TAMBAH / EDIT ADD-ON & REKOMENDASI             */}
      {/* ========================================================= */}
      {addonModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAddonModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-sand-200 max-h-[92vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-sand-100">
              <h3 className="font-serif font-bold text-lg text-brand-900">
                {editingAddon ? 'Edit Paket Add-On' : 'Tambah Paket Add-On Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setAddonModalOpen(false)}
                className="w-8 h-8 rounded-full bg-sand-100 text-sand-800 hover:bg-sand-200 flex items-center justify-center transition"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveAddon} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Nama Paket Add-On *</label>
                <input
                  type="text"
                  required
                  value={addonForm.name}
                  onChange={e => setAddonForm({ ...addonForm, name: e.target.value })}
                  placeholder="Contoh: Catering Nasi Jinggo Bali / Sewa Motor NMAX"
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Kategori *</label>
                  <select
                    value={addonForm.category}
                    onChange={e => setAddonForm({ ...addonForm, category: e.target.value })}
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900"
                  >
                    <option value="catering">🍽️ Catering</option>
                    <option value="rental">🚗 Rental & Transport</option>
                    <option value="bbq">🔥 Katalog BBQ</option>
                    <option value="jeep">🚙 Wisata Jeep</option>
                    <option value="ps">🎮 Sewa PlayStation</option>
                    <option value="custom">➕ Kategori Baru (Custom)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">📍 Daerah / Lokasi *</label>
                  <select
                    value={addonForm.location}
                    onChange={e => setAddonForm({ ...addonForm, location: e.target.value })}
                    disabled={!isSuperAdmin}
                    className={`w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900 ${!isSuperAdmin ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                    <option value="Semua Lokasi">🌍 Semua Lokasi</option>
                    <option value="Tawangmangu">🏔️ Tawangmangu</option>
                    <option value="Yogyakarta">🏛️ Yogyakarta</option>
                    <option value="Bali">🏝️ Bali</option>
                    {regions
                      .filter(r => !['tawangmangu', 'yogyakarta', 'jogja', 'bali'].some(k => r.name.toLowerCase().includes(k)))
                      .map(r => (
                        <option key={r.id} value={r.name}>📍 {r.name}</option>
                      ))}
                  </select>
                </div>
              </div>

              {addonForm.category === 'custom' && (
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Nama Kategori Baru *</label>
                  <input
                    type="text"
                    required
                    value={addonForm.customCategory}
                    onChange={e => setAddonForm({ ...addonForm, customCategory: e.target.value })}
                    placeholder="Contoh: Dekorasi Romantic / Spa & Massage"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Harga Paket *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-sand-500">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={addonForm.price ? new Intl.NumberFormat('id-ID').format(addonForm.price) : ''}
                      onChange={e => {
                        const raw = e.target.value.replace(/\D/g, '');
                        setAddonForm({ ...addonForm, price: raw ? parseInt(raw, 10) : '' });
                      }}
                      placeholder="150.000"
                      className="w-full bg-sand-50 border border-sand-200 rounded-xl pl-8 pr-3 py-2 text-xs font-bold text-brand-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Label / Tag</label>
                  <input
                    type="text"
                    value={addonForm.tag}
                    onChange={e => setAddonForm({ ...addonForm, tag: e.target.value })}
                    placeholder="Best Seller / Porsi 10 Pax"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Ringkasan Singkat *</label>
                <textarea
                  rows="2"
                  required
                  value={addonForm.summary}
                  onChange={e => setAddonForm({ ...addonForm, summary: e.target.value })}
                  placeholder="Deskripsi singkat paket yang tampil di kartu..."
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Rincian Isi Paket (1 baris per item)</label>
                <textarea
                  rows="4"
                  value={addonForm.itemsText}
                  onChange={e => setAddonForm({ ...addonForm, itemsText: e.target.value })}
                  placeholder={"1x Alat Grill Portable\n2kg Daging Slice\nFree Delivery ke Villa"}
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl p-3 text-xs font-mono"
                />
              </div>

              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50 border border-amber-300 cursor-pointer">
                <div>
                  <span className="text-xs font-black text-brand-900 block">⭐ Tampilkan di Section Rekomendasi</span>
                  <span className="text-[11px] text-sand-700">Jika aktif, paket ini akan muncul di section Rekomendasi sesuai lokasinya.</span>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(addonForm.isRecommended)}
                  onChange={e => setAddonForm({ ...addonForm, isRecommended: e.target.checked })}
                  className="w-5 h-5 rounded text-brand-900 ml-3 shrink-0"
                />
              </label>

              <div className="flex gap-2 justify-end pt-3 border-t border-sand-100">
                <button
                  type="button"
                  onClick={() => setAddonModalOpen(false)}
                  className="bg-sand-200 text-sand-800 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-sand-300 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-6 py-2.5 rounded-xl shadow transition"
                >
                  Simpan Add-On
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL FORM BUAT / EDIT SUB-AKUN ADMIN                     */}
      {/* ========================================================= */}
      {accountModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAccountModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-sand-200 max-h-[92vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-sand-100">
              <h3 className="font-serif font-bold text-lg text-brand-900">
                {editingAccount ? 'Edit Sub-Akun Admin' : 'Buat Sub-Akun Admin Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                className="w-8 h-8 rounded-full bg-sand-100 text-sand-800 hover:bg-sand-200 flex items-center justify-center transition"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Nama Lengkap *</label>
                  <input
                    type="text"
                    required
                    value={accountForm.name}
                    onChange={e => setAccountForm({ ...accountForm, name: e.target.value })}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Jabatan / Urutan</label>
                  <input
                    type="text"
                    value={accountForm.emoji === '👤' ? '' : accountForm.emoji}
                    onChange={e => setAccountForm({ ...accountForm, emoji: e.target.value })}
                    placeholder="Contoh: Admin Cabang 1 / PIC Jogja"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-semibold text-brand-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Username Login *</label>
                  <input
                    type="text"
                    required
                    value={accountForm.username}
                    onChange={e => setAccountForm({ ...accountForm, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                    placeholder="contoh: admin.jogja"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-sand-800 mb-1">Password *</label>
                  <input
                    type="text"
                    required
                    value={accountForm.password}
                    onChange={e => setAccountForm({ ...accountForm, password: e.target.value })}
                    placeholder="Minimal 6 karakter"
                    className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              {/* Batasan Lokasi */}
              <div>
                <label className="block text-xs font-bold uppercase text-sand-800 mb-1">
                  📍 Batasan Lokasi Daerah yang Dikelola *
                </label>
                <select
                  value={accountForm.location || 'all'}
                  onChange={e => setAccountForm({ ...accountForm, location: e.target.value })}
                  className="w-full bg-sand-50 border border-sand-200 rounded-xl px-3 py-2 text-xs font-bold text-brand-900"
                >
                  <option value="all">🌍 Semua Lokasi (Bebas semua daerah)</option>
                  <option value="Tawangmangu">🏔️ Hanya Tawangmangu</option>
                  <option value="Yogyakarta">🏛️ Hanya Yogyakarta</option>
                  {regions
                    .filter(r => !['tawangmangu', 'yogyakarta', 'jogja'].some(k => r.name.toLowerCase().includes(k)))
                    .map(r => (
                      <option key={r.id} value={r.name}>📍 Hanya {r.name}</option>
                    ))}
                </select>
                <p className="text-[10px] text-sand-500 mt-1">
                  Sub-admin hanya bisa menambah/mengedit/menghapus unit villa & artikel di lokasi yang dipilih.
                </p>
              </div>

              {/* Batasan Menu / Apa yang Dikelola */}
              <div className="bg-sand-50 p-4 rounded-2xl border border-sand-200 space-y-2.5">
                <label className="block text-xs font-bold uppercase text-brand-900">
                  🔐 Hak Akses Menu (Apa yang Bisa Dikelola):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'villas', label: 'Katalog Unit Villa', icon: 'fa-house-chimney-window', desc: 'Tambah/edit/hapus unit' },
                    { id: 'regions', label: 'Daerah & Tipe', icon: 'fa-map-location-dot', desc: 'Atur daerah & foto' },
                    { id: 'addons', label: 'Add-Ons & Rekomendasi', icon: 'fa-gift', desc: 'Catering, rental, BBQ per daerah' },
                    { id: 'articles', label: 'Artikel & Halaman', icon: 'fa-newspaper', desc: 'Tulis & edit artikel' },
                    { id: 'banners', label: 'Banner Slider', icon: 'fa-image', desc: 'Ubah banner promo atas' },
                    { id: 'promo', label: 'Popup Promo', icon: 'fa-tags', desc: 'Atur popup diskon' },
                    { id: 'whatsapp', label: 'WhatsApp & Template', icon: 'fa-whatsapp', desc: 'Ubah nomor & pesan WA' },
                  ].map(perm => {
                    const checked = accountForm.permissions.includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                          checked
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-white border-sand-200 text-sand-700 hover:bg-sand-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAccountPermission(perm.id)}
                          className="mt-0.5 rounded text-emerald-700"
                        />
                        <div className="leading-tight">
                          <span className="text-xs font-bold block">
                            <i className={`fa-solid ${perm.icon} mr-1 text-brand-700`}></i>
                            {perm.label}
                          </span>
                          <span className="text-[10px] text-sand-500">{perm.desc}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-sand-100">
                <button
                  type="button"
                  onClick={() => setAccountModalOpen(false)}
                  className="bg-sand-200 text-sand-800 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-sand-300 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-brand-900 hover:bg-brand-800 text-amber-300 font-bold text-xs px-6 py-2.5 rounded-xl shadow transition"
                >
                  Simpan Sub-Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL KONFIRMASI HAPUS GENERIK (artikel, banner, daerah)  */}
      {/* ========================================================= */}
      {deleteConfirmData && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setDeleteConfirmData(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-sand-200 space-y-4 animate-in zoom-in-95 duration-150"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <i className="fa-solid fa-triangle-exclamation text-rose-600 text-lg"></i>
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-brand-900 leading-tight">{deleteConfirmData.title}</h3>
                <p className="text-xs text-sand-600 mt-1 leading-relaxed">{deleteConfirmData.desc}</p>
              </div>
            </div>

            {/* Warning box */}
            <div className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl">
              <i className="fa-solid fa-circle-exclamation text-rose-500 text-sm mt-0.5 shrink-0"></i>
              <p className="text-[11px] text-rose-900 font-semibold leading-relaxed">
                Tindakan ini <strong>tidak dapat dibatalkan</strong>. Data yang dihapus tidak bisa dipulihkan kembali.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDeleteConfirmData(null)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-sand-100 hover:bg-sand-200 text-sand-800 font-bold text-xs transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={deleteConfirmData.onConfirm}
                className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs shadow transition flex items-center justify-center gap-1.5"
              >
                <i className="fa-solid fa-trash-can text-xs"></i>
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
