<?php
require_once __DIR__ . '/config.php';

$user = require_user();
$action = $_POST['action'] ?? $_GET['action'] ?? 'list';
$postId = (int)($_POST['post_id'] ?? $_GET['post_id'] ?? 0);

if ($action === 'list') {
    $stmt = db()->prepare("
        SELECT p.id, p.title, p.image, ch.name AS author_name
        FROM blog_favorites bf
        JOIN blog_posts p ON p.id = bf.post_id
        JOIN chefs ch ON ch.id = p.author_id
        WHERE bf.user_id = ?
        ORDER BY bf.id DESC
    ");
    $stmt->execute([$user['id']]);
    json_response(['ok' => true, 'posts' => $stmt->fetchAll()]);
}

if ($postId <= 0) {
    json_response(['ok' => false, 'message' => 'Статья не найдена']);
}

if ($action === 'add') {
    $stmt = db()->prepare('INSERT IGNORE INTO blog_favorites (user_id, post_id) VALUES (?, ?)');
    $stmt->execute([$user['id'], $postId]);
    json_response(['ok' => true, 'message' => 'Статья добавлена в избранное']);
}

if ($action === 'delete') {
    $stmt = db()->prepare('DELETE FROM blog_favorites WHERE user_id = ? AND post_id = ?');
    $stmt->execute([$user['id'], $postId]);
    json_response(['ok' => true, 'message' => 'Статья удалена из избранного']);
}

json_response(['ok' => false, 'message' => 'Неизвестное действие']);
