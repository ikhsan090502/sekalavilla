<?php
// ============================================================
// API: CHECK — Cek status koneksi DB & versi API
// ============================================================
require_once 'config.php';
setCorsHeaders();

try {
    $pdo = getDb();
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    $villaCount = in_array('villas', $tables)
        ? (int)$pdo->query("SELECT COUNT(*) FROM villas WHERE isActive=1")->fetchColumn()
        : 0;

    sendJson([
        'status'     => 'ok',
        'version'    => '1.0.0',
        'database'   => DB_NAME,
        'tables'     => $tables,
        'villaCount' => $villaCount,
        'timestamp'  => date('Y-m-d H:i:s'),
    ]);
} catch (Exception $e) {
    sendJson(['status' => 'error', 'message' => $e->getMessage()], 500);
}
