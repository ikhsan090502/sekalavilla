<?php
// ============================================================
// API: VILLAS — GET semua villa / GET by ID / POST / PUT / DELETE
// ============================================================
require_once 'config.php';
setCorsHeaders();
$pdo = getDb();

$method = $_SERVER['REQUEST_METHOD'];
// Ambil ID dari URL: /api/villas.php?id=xxx
$id = $_GET['id'] ?? null;

switch ($method) {
    // ---- GET (semua villa atau satu villa) ----
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM villas WHERE id = ? AND isActive = 1");
            $stmt->execute([$id]);
            $villa = $stmt->fetch();
            if (!$villa) sendJson(['error' => 'Villa tidak ditemukan'], 404);
            $villa = decodeVillaJson($villa);
            sendJson($villa);
        }

        // Filter params
        $q        = strtolower(trim($_GET['q'] ?? $_GET['search'] ?? ''));
        $location = $_GET['location'] ?? 'all';
        $type     = $_GET['propertyType'] ?? 'all';
        $category = $_GET['category'] ?? 'all';
        $capacity = (int)($_GET['capacity'] ?? 0);
        $bedrooms = (int)($_GET['bedrooms'] ?? 0);
        $minPrice = (int)($_GET['minPrice'] ?? 0);
        $budget   = (int)($_GET['budget'] ?? 0);

        $sql    = "SELECT * FROM villas WHERE isActive = 1";
        $params = [];

        if ($location && $location !== 'all') {
            $sql .= " AND location = ?";
            $params[] = $location;
        }
        if ($type && $type !== 'all') {
            $sql .= " AND propertyType = ?";
            $params[] = $type;
        }
        if ($category && $category !== 'all') {
            $sql .= " AND category = ?";
            $params[] = $category;
        }
        if ($capacity > 0) {
            $sql .= " AND capacity >= ?";
            $params[] = $capacity;
        }
        if ($bedrooms > 0) {
            $sql .= " AND bedrooms >= ?";
            $params[] = $bedrooms;
        }
        if ($minPrice > 0) {
            $effectiveMin = max(0, $minPrice - min($minPrice * 0.15, 200000));
            $sql .= " AND price >= ?";
            $params[] = (int)$effectiveMin;
        }
        if ($budget > 0) {
            $effectiveMax = $budget + min($budget * 0.15, 250000);
            $sql .= " AND price <= ?";
            $params[] = (int)$effectiveMax;
        }

        $sql .= " ORDER BY sortOrder ASC, catalogNumber ASC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $villas = $stmt->fetchAll();
        $villas = array_map('decodeVillaJson', $villas);

        // Filter pencarian teks (cari di name, originalName, desc, location, subLocation, badge)
        if ($q !== '') {
            $villas = array_values(array_filter($villas, function($v) use ($q) {
                $name     = strtolower($v['name'] ?? '');
                $origName = strtolower($v['originalName'] ?? '');
                $desc     = strtolower($v['desc'] ?? '');
                $loc      = strtolower($v['location'] ?? '');
                $sub      = strtolower($v['subLocation'] ?? '');
                $badge    = strtolower($v['badge'] ?? '');
                $catNum   = (int)($v['catalogNumber'] ?? 0);
                $features = array_map('strtolower', $v['features'] ?? []);

                // Cek nomor katalog
                $qClean = preg_replace('/katalog|villa|glamping|homestay|resort|unit|nomor|no\.?|#/i', '', $q);
                $qClean = trim($qClean);
                if ($qClean !== '' && preg_match('/^\d+$/', $qClean) && (int)$qClean === $catNum) return true;

                // Cek teks
                if (str_contains($name, $q))     return true;
                if (str_contains($origName, $q)) return true;
                if (str_contains($sub, $q))      return true;
                if (str_contains($loc, $q))      return true;
                if (str_contains($badge, $q))    return true;
                if (str_contains($desc, $q))     return true;
                foreach ($features as $f) {
                    if (str_contains($f, $q) || str_contains($q, $f)) return true;
                }
                return false;
            }));
        }

        sendJson($villas);
        break;

    // ---- POST (tambah villa baru) ----
    case 'POST':
        $body = getBody();
        if (empty($body['id']) || empty($body['name'])) {
            sendJson(['error' => 'id dan name wajib diisi'], 400);
        }
        $stmt = $pdo->prepare("INSERT INTO villas
            (id, catalogNumber, name, originalName, hideName, propertyType, category, location, subLocation,
             capacity, bedrooms, price, priceFriday, priceWeekend, priceSunday, rating, badge, whatsapp,
             image, images, features, featuredFeature, `desc`, sortOrder)
            VALUES
            (:id,:catalogNumber,:name,:originalName,:hideName,:propertyType,:category,:location,:subLocation,
             :capacity,:bedrooms,:price,:priceFriday,:priceWeekend,:priceSunday,:rating,:badge,:whatsapp,
             :image,:images,:features,:featuredFeature,:desc,:sortOrder)");
        $stmt->execute(mapVilla($body));
        sendJson(['status' => 'created', 'id' => $body['id']], 201);
        break;

    // ---- PUT (update villa) ----
    case 'PUT':
        $body = getBody();
        $vid  = $id ?? ($body['id'] ?? null);
        if (!$vid) sendJson(['error' => 'id diperlukan'], 400);
        $stmt = $pdo->prepare("UPDATE villas SET
            catalogNumber=:catalogNumber, name=:name, originalName=:originalName, hideName=:hideName,
            propertyType=:propertyType, category=:category, location=:location, subLocation=:subLocation,
            capacity=:capacity, bedrooms=:bedrooms, price=:price,
            priceFriday=:priceFriday, priceWeekend=:priceWeekend, priceSunday=:priceSunday,
            rating=:rating, badge=:badge, whatsapp=:whatsapp,
            image=:image, images=:images, features=:features, featuredFeature=:featuredFeature,
            `desc`=:desc, sortOrder=:sortOrder
            WHERE id=:id");
        $data = mapVilla($body);
        $data[':id'] = $vid;
        $stmt->execute($data);
        sendJson(['status' => 'updated', 'id' => $vid]);
        break;

    // ---- DELETE (non-aktifkan villa) ----
    case 'DELETE':
        if (!$id) sendJson(['error' => 'id diperlukan'], 400);
        $stmt = $pdo->prepare("UPDATE villas SET isActive = 0 WHERE id = ?");
        $stmt->execute([$id]);
        sendJson(['status' => 'deleted', 'id' => $id]);
        break;

    default:
        sendJson(['error' => 'Method tidak didukung'], 405);
}

// Decode JSON fields dari DB
function decodeVillaJson($v) {
    $v['images']   = json_decode($v['images'] ?? '[]', true)   ?? [];
    $v['features'] = json_decode($v['features'] ?? '[]', true) ?? [];
    $v['hideName'] = (bool)$v['hideName'];
    $v['isActive'] = (bool)($v['isActive'] ?? true);
    $v['catalogNumber'] = (int)$v['catalogNumber'];
    $v['capacity']      = (int)$v['capacity'];
    $v['bedrooms']      = (int)$v['bedrooms'];
    $v['price']         = (int)$v['price'];
    $v['rating']        = (float)$v['rating'];
    if ($v['priceFriday'])  $v['priceFriday']  = (int)$v['priceFriday'];
    if ($v['priceWeekend']) $v['priceWeekend'] = (int)$v['priceWeekend'];
    if ($v['priceSunday'])  $v['priceSunday']  = (int)$v['priceSunday'];
    return $v;
}

// Map request body ke DB params
function mapVilla($body) {
    return [
        ':catalogNumber'  => (int)($body['catalogNumber'] ?? 1),
        ':name'           => $body['name'] ?? '',
        ':originalName'   => $body['originalName'] ?? ($body['name'] ?? ''),
        ':hideName'       => (int)(!empty($body['hideName'])),
        ':propertyType'   => $body['propertyType'] ?? 'villa',
        ':category'       => $body['category'] ?? 'Standard',
        ':location'       => $body['location'] ?? 'Tawangmangu',
        ':subLocation'    => $body['subLocation'] ?? '',
        ':capacity'       => (int)($body['capacity'] ?? 2),
        ':bedrooms'       => (int)($body['bedrooms'] ?? 1),
        ':price'          => (int)($body['price'] ?? 500000),
        ':priceFriday'    => $body['priceFriday']  ? (int)$body['priceFriday']  : null,
        ':priceWeekend'   => $body['priceWeekend'] ? (int)$body['priceWeekend'] : null,
        ':priceSunday'    => $body['priceSunday']  ? (int)$body['priceSunday']  : null,
        ':rating'         => (float)($body['rating'] ?? 4.8),
        ':badge'          => $body['badge'] ?? '',
        ':whatsapp'       => $body['whatsapp'] ?? '',
        ':image'          => $body['image'] ?? ($body['images'][0] ?? ''),
        ':images'         => json_encode($body['images'] ?? [], JSON_UNESCAPED_SLASHES),
        ':features'       => json_encode($body['features'] ?? [], JSON_UNESCAPED_UNICODE),
        ':featuredFeature'=> $body['featuredFeature'] ?? '',
        ':desc'           => $body['desc'] ?? '',
        ':sortOrder'      => (int)($body['sortOrder'] ?? 0),
    ];
}
