<?php
require_once __DIR__ . '/config.php';

$category = clean_string($_GET['category'] ?? '');
$diet = clean_string($_GET['diet'] ?? '');
$ingredient = clean_string($_GET['ingredient'] ?? '');
$collection = clean_string($_GET['collection'] ?? '');
$chef = clean_string($_GET['chef'] ?? '');
$query = clean_string($_GET['q'] ?? '');
$maxTime = (int)($_GET['time'] ?? 0);
$maxCalories = (int)($_GET['calories'] ?? 0);
$user = current_user();
$userId = $user ? (int)$user['id'] : 0;

$sql = "
    SELECT DISTINCT
        r.id,
        r.title,
        r.description,
        r.cook_time,
        r.calories,
        r.servings,
        r.rating,
        r.votes,
        r.image,
        c.name AS category_name,
        ch.name AS chef_name,
        CASE WHEN f.id IS NULL THEN 0 ELSE 1 END AS is_favorite
    FROM recipes r
    JOIN categories c ON c.id = r.category_id
    JOIN chefs ch ON ch.id = r.chef_id
    LEFT JOIN favorites f ON f.recipe_id = r.id AND f.user_id = ?
    LEFT JOIN recipe_ingredients ri ON ri.recipe_id = r.id
    LEFT JOIN ingredients i ON i.id = ri.ingredient_id
    LEFT JOIN recipe_diets rd ON rd.recipe_id = r.id
    LEFT JOIN diets d ON d.id = rd.diet_id
    LEFT JOIN collection_recipes cr ON cr.recipe_id = r.id
    LEFT JOIN collections col ON col.id = cr.collection_id
    WHERE 1 = 1
";

$params = [$userId];

if ($category !== '') {
    $sql .= ' AND (c.name LIKE ? OR c.slug LIKE ?)';
    $params[] = '%' . $category . '%';
    $params[] = '%' . $category . '%';
}

if ($diet !== '') {
    $sql .= ' AND (d.name LIKE ? OR d.slug LIKE ?)';
    $params[] = '%' . $diet . '%';
    $params[] = '%' . $diet . '%';
}

if ($ingredient !== '') {
    $sql .= ' AND (i.name LIKE ? OR r.title LIKE ? OR r.description LIKE ?)';
    $params[] = '%' . $ingredient . '%';
    $params[] = '%' . $ingredient . '%';
    $params[] = '%' . $ingredient . '%';
}

if ($collection !== '') {
    $sql .= ' AND (col.title LIKE ? OR col.description LIKE ?)';
    $params[] = '%' . $collection . '%';
    $params[] = '%' . $collection . '%';
}

if ($chef !== '') {
    $sql .= ' AND ch.name LIKE ?';
    $params[] = '%' . $chef . '%';
}

if ($query !== '') {
    $sql .= ' AND (r.title LIKE ? OR r.description LIKE ? OR i.name LIKE ? OR c.name LIKE ? OR ch.name LIKE ?)';
    $params[] = '%' . $query . '%';
    $params[] = '%' . $query . '%';
    $params[] = '%' . $query . '%';
    $params[] = '%' . $query . '%';
    $params[] = '%' . $query . '%';
}

if ($maxTime > 0) {
    $sql .= ' AND r.cook_time <= ?';
    $params[] = $maxTime;
}

if ($maxCalories > 0) {
    $sql .= ' AND r.calories <= ?';
    $params[] = $maxCalories;
}

$sql .= ' ORDER BY r.rating DESC, r.id DESC LIMIT 30';

$stmt = db()->prepare($sql);
$stmt->execute($params);

json_response(['ok' => true, 'recipes' => $stmt->fetchAll()]);
