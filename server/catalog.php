<?php
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? 'home';
$user = current_user();
$userId = $user ? (int)$user['id'] : 0;

function image_path(?string $value, string $fallback = 'assets/pasta.png'): string
{
    $value = trim((string)$value);
    return $value !== '' ? $value : $fallback;
}

if ($action === 'home') {
    $recipes = db()->query("SELECT
            r.id, r.title, r.image, r.calories, r.cook_time,
            c.name AS category_name,
            CASE WHEN f.id IS NULL THEN 0 ELSE 1 END AS is_favorite
        FROM recipes r
        JOIN categories c ON c.id = r.category_id
        LEFT JOIN favorites f ON f.recipe_id = r.id AND f.user_id = {$userId}
        ORDER BY r.rating DESC, r.id DESC
        LIMIT 9")->fetchAll();
    $categories = db()->query("SELECT id, name, slug FROM categories ORDER BY id")->fetchAll();
    $collection = db()->query("SELECT id, title, description, image FROM collections ORDER BY id LIMIT 1")->fetch();
    $post = db()->query("SELECT id, title, image FROM blog_posts ORDER BY id LIMIT 1")->fetch();
    $chef = db()->query("SELECT id, name, bio, photo FROM chefs ORDER BY id LIMIT 1")->fetch();

    json_response([
        'ok' => true,
        'recipes' => $recipes,
        'categories' => $categories,
        'collection' => $collection,
        'post' => $post,
        'chef' => $chef
    ]);
}

if ($action === 'collections') {
    $stmt = db()->query("\n        SELECT col.id, col.title, col.description, col.image, COUNT(cr.recipe_id) AS recipes_count\n        FROM collections col\n        LEFT JOIN collection_recipes cr ON cr.collection_id = col.id\n        GROUP BY col.id, col.title, col.description, col.image\n        ORDER BY col.id\n    ");
    json_response(['ok' => true, 'collections' => $stmt->fetchAll()]);
}

if ($action === 'chefs') {
    $stmt = db()->query("\n        SELECT ch.id, ch.name, ch.bio, ch.photo, COUNT(r.id) AS recipes_count, ROUND(AVG(r.rating), 1) AS rating\n        FROM chefs ch\n        LEFT JOIN recipes r ON r.chef_id = ch.id\n        GROUP BY ch.id, ch.name, ch.bio, ch.photo\n        ORDER BY ch.id\n    ");
    json_response(['ok' => true, 'chefs' => $stmt->fetchAll()]);
}

if ($action === 'blog') {
    $stmt = db()->prepare("
        SELECT p.id, p.title, p.content, p.image, ch.name AS author_name,
               CASE WHEN bf.id IS NULL THEN 0 ELSE 1 END AS is_favorite
        FROM blog_posts p
        JOIN chefs ch ON ch.id = p.author_id
        LEFT JOIN blog_favorites bf ON bf.post_id = p.id AND bf.user_id = ?
        ORDER BY p.id DESC
    ");
    $stmt->execute([$userId]);
    json_response(['ok' => true, 'posts' => $stmt->fetchAll()]);
}

if ($action === 'filters') {
    json_response([
        'ok' => true,
        'categories' => db()->query('SELECT name, slug FROM categories ORDER BY id')->fetchAll(),
        'diets' => db()->query('SELECT name, slug FROM diets ORDER BY id')->fetchAll(),
        'collections' => db()->query('SELECT title FROM collections ORDER BY id')->fetchAll(),
        'chefs' => db()->query('SELECT name FROM chefs ORDER BY id')->fetchAll(),
        'ingredients' => db()->query('SELECT name FROM ingredients ORDER BY id')->fetchAll()
    ]);
}

json_response(['ok' => false, 'message' => 'Неизвестное действие']);
