<?php
require_once __DIR__ . '/config.php';

$user = current_user();
if (!$user) {
    json_response(['ok' => false, 'message' => 'Пользователь не авторизован']);
}

$userId = (int)$user['id'];

$favRecipes = db()->prepare("
    SELECT r.id, r.title, r.image, r.calories, r.cook_time
    FROM favorites f
    JOIN recipes r ON r.id = f.recipe_id
    WHERE f.user_id = ?
    ORDER BY f.id DESC
");
$favRecipes->execute([$userId]);

$favPosts = db()->prepare("
    SELECT p.id, p.title, p.image, p.author_id, ch.name AS author_name, ch.photo AS author_photo
    FROM blog_favorites bf
    JOIN blog_posts p ON p.id = bf.post_id
    JOIN chefs ch ON ch.id = p.author_id
    WHERE bf.user_id = ?
    ORDER BY bf.id DESC
");
$favPosts->execute([$userId]);

$favoriteRecipes = $favRecipes->fetchAll();
$favoritePosts = $favPosts->fetchAll();

json_response([
    'ok' => true,
    'user' => [
        'id' => $userId,
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role']
    ],
    'counts' => [
        'favorite_recipes' => count($favoriteRecipes),
        'favorite_posts' => count($favoritePosts)
    ],
    'favorite_recipes' => $favoriteRecipes,
    'favorite_posts' => $favoritePosts
]);
