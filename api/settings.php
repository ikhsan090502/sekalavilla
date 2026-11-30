<?php
// ============================================================
// API: SETTINGS — GET/POST semua settings (key-value)
// Termasuk: nomor WhatsApp, promo, template pesan, dll
// ============================================================
require_once 'config.php';
setCorsHeaders();
$pdo = getDb();

$method = $_SERVER['REQUEST_METHOD'];
$key    = $_GET['key'] ?? null; // GET single key: /api/settings?key=whatsappPhone

switch ($method) {
    case 'GET':
        if ($key) {
            $stmt = $pdo->prepare("SELECT `value` FROM settings WHERE `key` = ?");
            $stmt->execute([$key]);
            $row = $stmt->fetch();
            if (!$row) sendJson(null);
            $v = $row['value'];
            $decoded = json_decode($v, true);
            sendJson($decoded !== null ? $decoded : $v);
        }

        $stmt = $pdo->query("SELECT `key`, `value` FROM settings");
        $rows = $stmt->fetchAll();
        $result = [];
        foreach ($rows as $row) {
            $decoded = json_decode($row['value'], true);
            $result[$row['key']] = ($decoded !== null) ? $decoded : $row['value'];
        }
        sendJson($result);
        break;

    case 'POST':
    case 'PUT':
        $body = getBody();
        if (empty($body)) sendJson(['error' => 'Body kosong'], 400);

        $stmt = $pdo->prepare(
            "INSERT INTO settings (`key`, `value`) VALUES (:k, :v)
             ON DUPLICATE KEY UPDATE `value` = :v2"
        );
        $saved = [];
        foreach ($body as $k => $v) {
            $encoded = is_array($v) || is_object($v)
                ? json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
                : (string)$v;
            $stmt->execute([':k' => $k, ':v' => $encoded, ':v2' => $encoded]);
            $saved[] = $k;
        }
        sendJson(['status' => 'saved', 'keys' => $saved]);
        break;

    case 'DELETE':
        if (!$key) sendJson(['error' => 'key diperlukan'], 400);
        $stmt = $pdo->prepare("DELETE FROM settings WHERE `key` = ?");
        $stmt->execute([$key]);
        sendJson(['status' => 'deleted', 'key' => $key]);
        break;

    default:
        sendJson(['error' => 'Method tidak didukung'], 405);
}
