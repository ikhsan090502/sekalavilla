<?php
// ============================================================
// API: ARTICLES
// ============================================================
require_once 'config.php';
setCorsHeaders();
$pdo = getDb();

$method = $_SERVER['REQUEST_METHOD'];
$id = $_GET['id'] ?? null;

switch ($method) {
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM articles WHERE id = ?");
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            if (!$row) sendJson(['error' => 'Artikel tidak ditemukan'], 404);
            sendJson($row);
        }
        try {
            $stmt = $pdo->query("SELECT * FROM articles WHERE isActive = 1 ORDER BY publishedAt DESC");
        } catch (Exception $e) {
            $stmt = $pdo->query("SELECT * FROM articles ORDER BY publishedAt DESC");
        }
        sendJson($stmt->fetchAll());
        break;

    case 'POST':
        $body = getBody();
        $stmt = $pdo->prepare("INSERT INTO articles (id, title, content, image, category)
            VALUES (:id, :title, :content, :image, :category)");
        $stmt->execute([
            ':id'       => $body['id'] ?? ('article-' . time()),
            ':title'    => $body['title'] ?? '',
            ':content'  => $body['content'] ?? '',
            ':image'    => $body['image'] ?? '',
            ':category' => $body['category'] ?? 'Panduan Wisata',
        ]);
        sendJson(['status' => 'created'], 201);
        break;

    case 'PUT':
        $body = getBody();
        $aid  = $id ?? ($body['id'] ?? null);
        if (!$aid) sendJson(['error' => 'id diperlukan'], 400);
        $stmt = $pdo->prepare("UPDATE articles SET title=:title, content=:content, image=:image, category=:category WHERE id=:id");
        $stmt->execute([
            ':title'    => $body['title'] ?? '',
            ':content'  => $body['content'] ?? '',
            ':image'    => $body['image'] ?? '',
            ':category' => $body['category'] ?? '',
            ':id'       => $aid,
        ]);
        sendJson(['status' => 'updated']);
        break;

    case 'DELETE':
        if (!$id) sendJson(['error' => 'id diperlukan'], 400);
        try {
            $stmt = $pdo->prepare("UPDATE articles SET isActive = 0 WHERE id = ?");
        } catch (Exception $e) {
            $stmt = $pdo->prepare("DELETE FROM articles WHERE id = ?");
        }
        $stmt->execute([$id]);
        sendJson(['status' => 'deleted']);
        break;

    default:
        sendJson(['error' => 'Method tidak didukung'], 405);
}
