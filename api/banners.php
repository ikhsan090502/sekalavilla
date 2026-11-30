<?php
// ============================================================
// API: BANNERS
// ============================================================
require_once 'config.php';
setCorsHeaders();
$pdo = getDb();

$method = $_SERVER['REQUEST_METHOD'];
$id = $_GET['id'] ?? null;

switch ($method) {
    case 'GET':
        $stmt = $pdo->query("SELECT * FROM banners WHERE isActive = 1 ORDER BY sortOrder ASC");
        sendJson($stmt->fetchAll());
        break;

    case 'POST':
        $body = getBody();
        $stmt = $pdo->prepare("INSERT INTO banners (id, image, title, subtitle, sortOrder)
            VALUES (:id, :image, :title, :subtitle, :sortOrder)");
        $stmt->execute([
            ':id'        => $body['id'] ?? ('banner-' . time()),
            ':image'     => $body['image'] ?? '',
            ':title'     => $body['title'] ?? '',
            ':subtitle'  => $body['subtitle'] ?? '',
            ':sortOrder' => (int)($body['sortOrder'] ?? 0),
        ]);
        sendJson(['status' => 'created'], 201);
        break;

    case 'PUT':
        $body = getBody();
        $bid  = $id ?? ($body['id'] ?? null);
        if (!$bid) sendJson(['error' => 'id diperlukan'], 400);
        $stmt = $pdo->prepare("UPDATE banners SET image=:image, title=:title, subtitle=:subtitle, sortOrder=:sortOrder WHERE id=:id");
        $stmt->execute([':image'=>$body['image']??'',':title'=>$body['title']??'',':subtitle'=>$body['subtitle']??'',':sortOrder'=>(int)($body['sortOrder']??0),':id'=>$bid]);
        sendJson(['status' => 'updated']);
        break;

    case 'DELETE':
        if (!$id) sendJson(['error' => 'id diperlukan'], 400);
        $stmt = $pdo->prepare("UPDATE banners SET isActive = 0 WHERE id = ?");
        $stmt->execute([$id]);
        sendJson(['status' => 'deleted']);
        break;

    default:
        sendJson(['error' => 'Method tidak didukung'], 405);
}
