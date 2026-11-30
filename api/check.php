<?php
// ============================================================
// API: CHECK — Cek status koneksi DB & versi API
// ============================================================
require_once 'config.php';
setCorsHeaders();

try {
    $pdo = getDb();
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);

    // Hitung villa aktif (handle jika kolom isActive belum ada)
    $villaCount = 0;
    if (in_array('villas', $tables)) {
        try {
            $villaCount = (int)$pdo->query("SELECT COUNT(*) FROM villas WHERE isActive=1")->fetchColumn();
        } catch (Exception $e) {
            $villaCount = (int)$pdo->query("SELECT COUNT(*) FROM villas")->fetchColumn();
        }
    }

    sendJson([
        'status'     => 'ok',
        'version'    => '1.1.0',
        'database'   => DB_NAME,
        'tables'     => $tables,
        'villaCount' => $villaCount,
        'timestamp'  => date('Y-m-d H:i:s'),
        'message'    => 'API Sekala Villa berjalan normal ✅'
    ]);
} catch (Exception $e) {
    sendJson(['status' => 'error', 'message' => $e->getMessage()], 500);
}
