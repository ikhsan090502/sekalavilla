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
    if ($method === 'GET') {
        $rows = $pdo->query("SELECT * FROM villas WHERE is_active = 1 ORDER BY catalog_number ASC, created_at DESC")->fetchAll();
        $result = array_map(function($r) {
            return [
                'id' => $r['id'],
                'catalogNumber' => (int)$r['catalog_number'],
                'name' => $r['name'],
                'propertyType' => $r['property_type'],
                'category' => $r['category'],
                'location' => $r['location'],
                'subLocation' => $r['sub_location'],
                'capacity' => (int)$r['capacity'],
                'bedrooms' => (int)$r['bedrooms'],
                'price' => (int)$r['price'],
                'rating' => (float)$r['rating'],
                'badge' => $r['badge'],
                'image' => $r['image'],
                'images' => json_decode($r['images_json'] ?? '[]', true) ?: [],
                'features' => json_decode($r['features_json'] ?? '[]', true) ?: [],
                'desc' => $r['description']
            ];
        }, $rows);
        respond($result);
    }

    if ($method === 'POST') {
        $id = $input['id'] ?? ('v-' . time());
        $stmt = $pdo->prepare("INSERT INTO villas (id, catalog_number, name, property_type, category, location, sub_location, capacity, bedrooms, price, rating, badge, image, images_json, features_json, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            catalog_number=VALUES(catalog_number), name=VALUES(name), property_type=VALUES(property_type), category=VALUES(category),
            location=VALUES(location), sub_location=VALUES(sub_location), capacity=VALUES(capacity), bedrooms=VALUES(bedrooms),
            price=VALUES(price), rating=VALUES(rating), badge=VALUES(badge), image=VALUES(image),
            images_json=VALUES(images_json), features_json=VALUES(features_json), description=VALUES(description)");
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
            (float)($input['rating'] ?? 4.8),
            $input['badge'] ?? '',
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
// 4. REGIONS (?route=regions)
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
}

// ============================================================================
// 5. ARTICLES (?route=articles)
// ============================================================================
if ($path === 'articles') {
    if ($method === 'GET') {
        $rows = $pdo->query("SELECT * FROM articles ORDER BY created_at DESC")->fetchAll();
        $result = array_map(function($r) {
            return [
                'id' => $r['id'],
                'slug' => $r['slug'],
                'title' => $r['title'],
                'category' => $r['category'],
                'location' => $r['location'],
                'image' => $r['image'],
                'summary' => $r['summary'],
                'content' => $r['content'],
                'author' => $r['author'],
                'readingTime' => $r['reading_time'],
                'metaTitle' => $r['meta_title'],
                'metaDesc' => $r['meta_desc'],
                'focusKeyword' => $r['focus_keyword'],
                'tags' => json_decode($r['tags_json'] ?? '[]', true) ?: []
            ];
        }, $rows);
        respond($result);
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
