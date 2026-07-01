<?php
require_once __DIR__ . '/config.php';

$user = require_user();
$action = $_POST['action'] ?? $_GET['action'] ?? 'list';
$recipeId = (int)($_POST['recipe_id'] ?? $_GET['recipe_id'] ?? 0);

if ($action === 'list') {
    $stmt = db()->prepare("
        SELECT r.id, r.title, r.image, r.calories, r.cook_time
        FROM favorites f
        JOIN recipes r ON r.id = f.recipe_id
        WHERE f.user_id = ?
        ORDER BY f.id DESC
    ");
    $stmt->execute([$user['id']]);
    json_response(['ok' => true, 'favorites' => $stmt->fetchAll()]);
}

if ($recipeId <= 0) {
    json_response(['ok' => false, 'message' => 'Рецепт не найден']);
}

if ($action === 'add') {
    $stmt = db()->prepare('INSERT IGNORE INTO favorites (user_id, recipe_id) VALUES (?, ?)');
    $stmt->execute([$user['id'], $recipeId]);
    json_response(['ok' => true, 'message' => 'Добавлено в избранное']);
}

if ($action === 'delete') {
    $stmt = db()->prepare('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?');
    $stmt->execute([$user['id'], $recipeId]);
    json_response(['ok' => true, 'message' => 'Удалено из избранного']);
}

json_response(['ok' => false, 'message' => 'Неизвестное действие']);
