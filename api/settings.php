<?php
// ============================================================
// API: SETTINGS — GET/POST semua settings (key-value)
// ============================================================
require_once 'config.php';
setCorsHeaders();
$pdo = getDb();

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $pdo->query("SELECT `key`, `value` FROM settings");
        $rows = $stmt->fetchAll();
        $result = [];
        foreach ($rows as $row) {
            $val = $row['value'];
            $decoded = json_decode($val, true);
            $result[$row['key']] = ($decoded !== null) ? $decoded : $val;
        }
        sendJson($result);
        break;

    case 'POST':
    case 'PUT':
        $body = getBody();
        $stmt = $pdo->prepare("INSERT INTO settings (`key`, `value`) VALUES (:k, :v)
            ON DUPLICATE KEY UPDATE `value` = :v2");
        foreach ($body as $k => $v) {
            $encoded = is_array($v) ? json_encode($v, JSON_UNESCAPED_UNICODE) : (string)$v;
            $stmt->execute([':k' => $k, ':v' => $encoded, ':v2' => $encoded]);
        }
        sendJson(['status' => 'saved']);
        break;

    default:
        sendJson(['error' => 'Method tidak didukung'], 405);
}
