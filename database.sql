-- ============================================================================
-- DATABASE SCHEMA SEKALA VILLA (MySQL / MariaDB - Siap Import phpMyAdmin Hostinger)
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+07:00";

-- ----------------------------------------------------------------------------
-- 1. TABEL REGIONS (Master Daerah / Destinasi)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `regions` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `badge` VARCHAR(100) DEFAULT NULL,
  `image` TEXT DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `types_json` JSON DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `regions` (`id`, `name`, `badge`, `description`, `types_json`) VALUES
('tawangmangu', 'Tawangmangu & Kemuning', 'Pegunungan Lawu', 'Lereng Gunung Lawu, Sekipan, Pancot, Blumbang, kebun teh Kemuning. Udara dingin & sejuk.', '[{"id":"villa","name":"Villa","icon":"fa-house-chimney-window"},{"id":"glamping","name":"Glamping","icon":"fa-campground"}]'),
('yogyakarta', 'Yogyakarta & Sleman', 'Kota & Kaliurang', 'Kawasan Kaliurang, lereng Merapi, Sleman, & dekat kota. Nuansa estetik, tenang, & strategis.', '[{"id":"villa","name":"Villa","icon":"fa-house-chimney-window"},{"id":"glamping","name":"Glamping","icon":"fa-campground"}]')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- ----------------------------------------------------------------------------
-- 2. TABEL VILLAS (Katalog Villa, Glamping & Homestay)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `villas` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `catalog_number` INT NOT NULL DEFAULT 1,
  `name` VARCHAR(150) NOT NULL,
  `property_type` ENUM('villa', 'glamping', 'homestay') NOT NULL DEFAULT 'villa',
  `category` VARCHAR(50) NOT NULL DEFAULT 'Standard',
  `location` VARCHAR(100) NOT NULL,
  `sub_location` VARCHAR(100) DEFAULT NULL,
  `capacity` INT NOT NULL DEFAULT 4,
  `bedrooms` INT NOT NULL DEFAULT 1,
  `price` BIGINT NOT NULL DEFAULT 500000,
  `rating` DECIMAL(3,1) NOT NULL DEFAULT 4.8,
  `badge` VARCHAR(100) DEFAULT NULL,
  `image` TEXT NOT NULL,
  `images_json` JSON DEFAULT NULL,
  `features_json` JSON DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_location` (`location`),
  INDEX `idx_catalog_number` (`catalog_number`),
  INDEX `idx_property_type` (`property_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. TABEL ARTICLES (Artikel Wisata & Panduan per Lokasi)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `articles` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `slug` VARCHAR(180) NOT NULL UNIQUE,
  `title` VARCHAR(200) NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Panduan Wisata',
  `location` VARCHAR(100) NOT NULL DEFAULT 'Tawangmangu',
  `image` TEXT DEFAULT NULL,
  `summary` TEXT DEFAULT NULL,
  `content` LONGTEXT NOT NULL,
  `author` VARCHAR(100) DEFAULT 'Admin Sekala',
  `reading_time` VARCHAR(30) DEFAULT '3 Menit',
  `meta_title` VARCHAR(200) DEFAULT NULL,
  `meta_desc` TEXT DEFAULT NULL,
  `focus_keyword` VARCHAR(120) DEFAULT NULL,
  `tags_json` JSON DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_article_location` (`location`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. TABEL BANNERS (Banner Iklan Slider)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `banners` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `image_url` TEXT NOT NULL,
  `has_text` TINYINT(1) NOT NULL DEFAULT 1,
  `badge` VARCHAR(100) DEFAULT NULL,
  `title` VARCHAR(200) DEFAULT NULL,
  `subtitle` TEXT DEFAULT NULL,
  `btn_text` VARCHAR(80) DEFAULT 'Cek Katalog Unit',
  `btn_link` VARCHAR(255) DEFAULT '#katalog',
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. TABEL ADMIN_USERS (Akun Super Admin & Sub Admin Lokasi)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(60) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('superadmin', 'subadmin') NOT NULL DEFAULT 'subadmin',
  `name` VARCHAR(100) NOT NULL,
  `location` VARCHAR(100) DEFAULT NULL COMMENT 'NULL = akses semua lokasi',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Catatan: Ganti password_hash dengan password_hash() PHP (Bcrypt) saat produksi
INSERT INTO `admin_users` (`username`, `password_hash`, `role`, `name`, `location`) VALUES
('admin', 'sekala2026', 'superadmin', 'Super Admin', NULL),
('admin.tawang', 'tawang2026', 'subadmin', 'Sub Admin Tawangmangu', 'Tawangmangu')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- ----------------------------------------------------------------------------
-- 6. TABEL SETTINGS (Pengaturan WhatsApp, Promo, dll)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `settings` (
  `setting_key` VARCHAR(80) NOT NULL PRIMARY KEY,
  `setting_value` TEXT DEFAULT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `settings` (`setting_key`, `setting_value`) VALUES
('whatsappPhone', '6281381669735'),
('promoCode', 'SEKALAWEEKEND'),
('promoDiscount', 'Diskon Rp 150.000')
ON DUPLICATE KEY UPDATE `setting_value` = VALUES(`setting_value`);
