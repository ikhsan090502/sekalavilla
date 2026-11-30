<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = isset($_GET['route']) ? trim($_GET['route'], '/') : '';
$pdo = getDB();
$input = json_decode(file_get_contents('php://input'), true) ?? [];

function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// ============================================================================
// 1. LOGIN ADMIN (POST ?route=login)
// ============================================================================
if ($path === 'login' && $method === 'POST') {
    $username = trim($input['username'] ?? '');
    $password = $input['password'] ?? '';

    $stmt = $pdo->prepare("SELECT id, username, password_hash, role, name, location FROM admin_users WHERE username = ? LIMIT 1");
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    if ($user && ($password === $user['password_hash'] || password_verify($password, $user['password_hash']))) {
        unset($user['password_hash']);
        respond(['success' => true, 'user' => $user]);
    }
    respond(['success' => false, 'error' => 'Username atau password salah'], 401);
}

// ============================================================================
// 2. UPLOAD FOTO KE SERVER DENGAN VALIDASI KETAT (POST ?route=upload)
// ============================================================================
if ($path === 'upload' && $method === 'POST') {
    if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
        respond(['error' => 'File tidak ditemukan atau gagal di-upload'], 400);
    }

    // 1. Batasi ukuran maksimal 3 MB
    $maxSize = 3 * 1024 * 1024;
    if ($_FILES['file']['size'] > $maxSize) {
        respond(['error' => 'Ukuran foto terlalu besar. Maksimal 3 MB.'], 400);
    }

    // 2. Validasi ekstensi
    $ext = strtolower(pathinfo($_FILES['file']['name'], PATHINFO_EXTENSION));
    $allowedExt = ['jpg', 'jpeg', 'png', 'webp'];
    if (!in_array($ext, $allowedExt)) {
        respond(['error' => 'Format file harus JPG, JPEG, PNG, atau WEBP'], 400);
    }

    // 3. Validasi isi gambar asli (mencegah file PHP/script disamarkan jadi .jpg)
    $imgInfo = @getimagesize($_FILES['file']['tmp_name']);
    $allowedMime = ['image/jpeg', 'image/png', 'image/webp'];
    if ($imgInfo === false || !in_array($imgInfo['mime'], $allowedMime)) {
        respond(['error' => 'File bukan gambar yang valid'], 400);
    }

    $uploadDir = dirname(__DIR__) . '/uploads/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
        // Blokir eksekusi PHP di dalam folder uploads demi keamanan
        file_put_contents($uploadDir . '.htaccess', "<FilesMatch \"\\.(php|phtml|php3|php4|php5|pl|py|jsp|asp|sh|cgi)$\">\n  Require all denied\n</FilesMatch>\n");
    }

    $filename = 'sekala_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    if (move_uploaded_file($_FILES['file']['tmp_name'], $uploadDir . $filename)) {
        respond(['success' => true, 'url' => '/uploads/' . $filename]);
    }
    respond(['error' => 'Gagal menyimpan file'], 500);
}

// ============================================================================
// 3. VILLAS CRUD (?route=villas)
// ============================================================================
if ($path === 'villas') {
    // Pastikan kolom-kolom baru tersedia secara dinamis jika belum ada
    try {
        $cols = $pdo->query("SHOW COLUMNS FROM villas")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array('price_friday', $cols)) $pdo->exec("ALTER TABLE villas ADD COLUMN price_friday INT DEFAULT NULL");
        if (!in_array('price_weekend', $cols)) $pdo->exec("ALTER TABLE villas ADD COLUMN price_weekend INT DEFAULT NULL");
        if (!in_array('price_sunday', $cols)) $pdo->exec("ALTER TABLE villas ADD COLUMN price_sunday INT DEFAULT NULL");
        if (!in_array('whatsapp', $cols)) $pdo->exec("ALTER TABLE villas ADD COLUMN whatsapp VARCHAR(50) DEFAULT ''");
        if (!in_array('hide_name', $cols)) $pdo->exec("ALTER TABLE villas ADD COLUMN hide_name TINYINT(1) DEFAULT 0");
        if (!in_array('featured_feature', $cols)) $pdo->exec("ALTER TABLE villas ADD COLUMN featured_feature VARCHAR(100) DEFAULT ''");
    } catch (Exception $e) {}

    if ($method === 'GET') {
        $rows = $pdo->query("SELECT * FROM villas WHERE is_active = 1 ORDER BY catalog_number ASC, created_at DESC")->fetchAll();
        $result = array_map(function($r) {
            return [
                'id' => $r['id'],
                'catalogNumber' => (int)($r['catalog_number'] ?? 1),
                'name' => $r['name'],
                'propertyType' => $r['property_type'] ?? 'villa',
                'category' => $r['category'] ?? 'Standard',
                'location' => $r['location'] ?? 'Tawangmangu',
                'subLocation' => $r['sub_location'] ?? '',
                'capacity' => (int)($r['capacity'] ?? 4),
                'bedrooms' => (int)($r['bedrooms'] ?? 1),
                'price' => (int)($r['price'] ?? 500000),
                'priceFriday' => isset($r['price_friday']) && $r['price_friday'] !== null ? (int)$r['price_friday'] : null,
                'priceWeekend' => isset($r['price_weekend']) && $r['price_weekend'] !== null ? (int)$r['price_weekend'] : null,
                'priceSunday' => isset($r['price_sunday']) && $r['price_sunday'] !== null ? (int)$r['price_sunday'] : null,
                'rating' => (float)($r['rating'] ?? 4.8),
                'badge' => $r['badge'] ?? '',
                'whatsapp' => $r['whatsapp'] ?? '',
                'hideName' => (bool)($r['hide_name'] ?? false),
                'featuredFeature' => $r['featured_feature'] ?? '',
                'image' => $r['image'] ?? '',
                'images' => json_decode($r['images_json'] ?? '[]', true) ?: [],
                'features' => json_decode($r['features_json'] ?? '[]', true) ?: [],
                'desc' => $r['description'] ?? ''
            ];
        }, $rows);
        respond($result);
    }

    if ($method === 'POST') {
        $id = $input['id'] ?? ('v-' . time());
        
        $stmt = $pdo->prepare("INSERT INTO villas (
            id, catalog_number, name, property_type, category, location, sub_location, 
            capacity, bedrooms, price, price_friday, price_weekend, price_sunday, 
            rating, badge, whatsapp, hide_name, featured_feature, image, images_json, features_json, description
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            catalog_number=VALUES(catalog_number), name=VALUES(name), property_type=VALUES(property_type), 
            category=VALUES(category), location=VALUES(location), sub_location=VALUES(sub_location), 
            capacity=VALUES(capacity), bedrooms=VALUES(bedrooms), price=VALUES(price), 
            price_friday=VALUES(price_friday), price_weekend=VALUES(price_weekend), price_sunday=VALUES(price_sunday),
            rating=VALUES(rating), badge=VALUES(badge), whatsapp=VALUES(whatsapp), 
            hide_name=VALUES(hide_name), featured_feature=VALUES(featured_feature),
            image=VALUES(image), images_json=VALUES(images_json), features_json=VALUES(features_json), description=VALUES(description)");

        $pFriday = isset($input['priceFriday']) && $input['priceFriday'] !== '' ? (int)$input['priceFriday'] : null;
        $pWeekend = isset($input['priceWeekend']) && $input['priceWeekend'] !== '' ? (int)$input['priceWeekend'] : null;
        $pSunday = isset($input['priceSunday']) && $input['priceSunday'] !== '' ? (int)$input['priceSunday'] : null;

        $stmt->execute([
            $id,
            (int)($input['catalogNumber'] ?? 1),
            $input['name'] ?? 'Unit Sekala',
            $input['propertyType'] ?? 'villa',
            $input['category'] ?? 'Standard',
            $input['location'] ?? 'Tawangmangu',
            $input['subLocation'] ?? '',
            (int)($input['capacity'] ?? 4),
            (int)($input['bedrooms'] ?? 1),
            (int)($input['price'] ?? 500000),
            $pFriday,
            $pWeekend,
            $pSunday,
            (float)($input['rating'] ?? 4.8),
            $input['badge'] ?? '',
            $input['whatsapp'] ?? '',
            !empty($input['hideName']) ? 1 : 0,
            $input['featuredFeature'] ?? '',
            $input['image'] ?? '',
            json_encode($input['images'] ?? []),
            json_encode($input['features'] ?? []),
            $input['desc'] ?? ''
        ]);
        respond(['success' => true, 'id' => $id]);
    }

    if ($method === 'DELETE') {
        $id = $_GET['id'] ?? ($input['id'] ?? '');
        $stmt = $pdo->prepare("DELETE FROM villas WHERE id = ?");
        $stmt->execute([$id]);
        respond(['success' => true]);
    }
}

// ============================================================================
// 4. BANNERS (?route=banners)
// ============================================================================
if ($path === 'banners') {
    if ($method === 'GET') {
        $rows = $pdo->query("SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, created_at DESC")->fetchAll();
        $result = array_map(function($r) {
            return [
                'id' => $r['id'],
                'imageUrl' => $r['image_url'] ?? ($r['image'] ?? ''),
                'title' => $r['title'] ?? '',
                'subtitle' => $r['subtitle'] ?? '',
                'buttonText' => $r['button_text'] ?? '',
                'buttonLink' => $r['button_link'] ?? '',
                'hasText' => (bool)($r['has_text'] ?? false)
            ];
        }, $rows);
        respond($result);
    }

    if ($method === 'POST') {
        $id = $input['id'] ?? ('ban-' . time());
        // Buat tabel jika belum ada
        try {
            $pdo->exec("CREATE TABLE IF NOT EXISTS banners (
                id VARCHAR(100) PRIMARY KEY,
                image_url TEXT,
                title VARCHAR(255) DEFAULT '',
                subtitle VARCHAR(255) DEFAULT '',
                button_text VARCHAR(100) DEFAULT '',
                button_link VARCHAR(255) DEFAULT '',
                has_text TINYINT(1) DEFAULT 0,
                sort_order INT DEFAULT 0,
                is_active TINYINT(1) DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
        } catch (Exception $e) {}

        $stmt = $pdo->prepare("INSERT INTO banners (id, image_url, title, subtitle, button_text, button_link, has_text)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            image_url=VALUES(image_url), title=VALUES(title), subtitle=VALUES(subtitle),
            button_text=VALUES(button_text), button_link=VALUES(button_link), has_text=VALUES(has_text)");
        $stmt->execute([
            $id,
            $input['imageUrl'] ?? ($input['image'] ?? ''),
            $input['title'] ?? '',
            $input['subtitle'] ?? '',
            $input['buttonText'] ?? '',
            $input['buttonLink'] ?? '',
            !empty($input['hasText']) ? 1 : 0
        ]);
        respond(['success' => true, 'id' => $id]);
    }

    if ($method === 'DELETE') {
        $id = $_GET['id'] ?? ($input['id'] ?? '');
        $stmt = $pdo->prepare("DELETE FROM banners WHERE id = ?");
        $stmt->execute([$id]);
        respond(['success' => true]);
    }
}

// ============================================================================
// 5. REGIONS (?route=regions)
// ============================================================================
if ($path === 'regions') {
    if ($method === 'GET') {
        $rows = $pdo->query("SELECT * FROM regions ORDER BY created_at ASC")->fetchAll();
        $result = array_map(function($r) {
            return [
                'id' => $r['id'],
                'name' => $r['name'],
                'badge' => $r['badge'],
                'image' => $r['image'],
                'desc' => $r['description'],
                'types' => json_decode($r['types_json'] ?? '[]', true) ?: []
            ];
        }, $rows);
        respond($result);
    }

    if ($method === 'POST') {
        $id = $input['id'] ?? ('reg-' . time());
        $stmt = $pdo->prepare("INSERT INTO regions (id, name, badge, image, description, types_json)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            name=VALUES(name), badge=VALUES(badge), image=VALUES(image),
            description=VALUES(description), types_json=VALUES(types_json)");
        $stmt->execute([
            $id,
            $input['name'] ?? '',
            $input['badge'] ?? '',
            $input['image'] ?? '',
            $input['desc'] ?? '',
            json_encode($input['types'] ?? [])
        ]);
        respond(['success' => true, 'id' => $id]);
    }

    if ($method === 'DELETE') {
        $id = $_GET['id'] ?? ($input['id'] ?? '');
        $stmt = $pdo->prepare("DELETE FROM regions WHERE id = ?");
        $stmt->execute([$id]);
        respond(['success' => true]);
    }
}

// ============================================================================
// 5. ARTICLES (?route=articles)
// ============================================================================
if ($path === 'articles') {
    // Auto-migrate: tambah kolom image_position jika belum ada
    try {
        $cols = $pdo->query("SHOW COLUMNS FROM articles")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array('image_position', $cols)) {
            $pdo->exec("ALTER TABLE articles ADD COLUMN image_position VARCHAR(20) DEFAULT 'top-full'");
        }
    } catch (Exception $e) {}

    if ($method === 'GET') {
        $rows = $pdo->query("SELECT * FROM articles ORDER BY created_at DESC")->fetchAll();
        $result = array_map(function($r) {
            return [
                'id'            => $r['id'],
                'slug'          => $r['slug'],
                'title'         => $r['title'],
                'category'      => $r['category'],
                'location'      => $r['location'],
                'image'         => $r['image'],
                'imagePosition' => $r['image_position'] ?? 'top-full',
                'summary'       => $r['summary'],
                'content'       => $r['content'],
                'author'        => $r['author'],
                'readingTime'   => $r['reading_time'],
                'metaTitle'     => $r['meta_title'],
                'metaDesc'      => $r['meta_desc'],
                'focusKeyword'  => $r['focus_keyword'],
                'tags'          => json_decode($r['tags_json'] ?? '[]', true) ?: []
            ];
        }, $rows);
        respond($result);
    }

    if ($method === 'POST') {
        $id   = $input['id'] ?? ('art-' . time());
        $slug = $input['slug'] ?? (strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $input['title'] ?? ''))));
        $stmt = $pdo->prepare("INSERT INTO articles (id, slug, title, category, location, image, image_position, summary, content, author, reading_time, meta_title, meta_desc, focus_keyword, tags_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            slug=VALUES(slug), title=VALUES(title), category=VALUES(category), location=VALUES(location),
            image=VALUES(image), image_position=VALUES(image_position),
            summary=VALUES(summary), content=VALUES(content), author=VALUES(author),
            reading_time=VALUES(reading_time), meta_title=VALUES(meta_title), meta_desc=VALUES(meta_desc),
            focus_keyword=VALUES(focus_keyword), tags_json=VALUES(tags_json)");
        $stmt->execute([
            $id,
            $slug,
            $input['title']        ?? '',
            $input['category']     ?? 'Panduan Wisata',
            $input['location']     ?? 'Tawangmangu',
            $input['image']        ?? '',
            $input['imagePosition'] ?? 'top-full',
            $input['summary']      ?? '',
            $input['content']      ?? '',
            $input['author']       ?? 'Admin Sekala',
            $input['readingTime']  ?? '3 Menit',
            $input['metaTitle']    ?? '',
            $input['metaDesc']     ?? '',
            $input['focusKeyword'] ?? '',
            json_encode($input['tags'] ?? [])
        ]);
        respond(['success' => true, 'id' => $id]);
    }

    if ($method === 'DELETE') {
        $id = $_GET['id'] ?? ($input['id'] ?? '');
        $stmt = $pdo->prepare("DELETE FROM articles WHERE id = ?");
        $stmt->execute([$id]);
        respond(['success' => true]);
    }
}

// ============================================================================
// 6. SETTINGS (?route=settings)
// ============================================================================
if ($path === 'settings') {
    if ($method === 'GET') {
        $rows = $pdo->query("SELECT setting_key, setting_value FROM settings")->fetchAll();
        $out = [];
        foreach ($rows as $r) {
            $val = $r['setting_value'];
            $dec = json_decode($val, true);
            $out[$r['setting_key']] = ($dec !== null) ? $dec : $val;
        }
        respond($out);
    }

    if ($method === 'POST' || $method === 'PUT') {
        $stmt = $pdo->prepare("INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
            ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
        foreach ($input as $k => $v) {
            $val = is_array($v) || is_object($v) ? json_encode($v, JSON_UNESCAPED_UNICODE) : (string)$v;
            $stmt->execute([$k, $val]);
        }
        respond(['success' => true, 'message' => 'Settings berhasil disimpan']);
    }
}

respond(['error' => 'Endpoint tidak ditemukan'], 404);
