<?php
require_once __DIR__ . '/config.php';

$tables = [
    'users' => ['name','email','password_hash','role'],
    'categories' => ['name','slug'],
    'diets' => ['name','slug'],
    'chefs' => ['name','bio','photo'],
    'recipes' => ['user_id','title','description','instructions','category_id','chef_id','cook_time','calories','servings','rating','votes','image'],
    'ingredients' => ['name'],
    'recipe_ingredients' => ['recipe_id','ingredient_id','amount'],
    'recipe_diets' => ['recipe_id','diet_id'],
    'collections' => ['title','description','image'],
    'collection_recipes' => ['collection_id','recipe_id'],
    'blog_posts' => ['title','content','author_id','image'],
    'favorites' => ['user_id','recipe_id'],
    'blog_favorites' => ['user_id','post_id'],
    'feedback_messages' => ['user_id','page_type','page_id','name','email','subject','message','rating'],
];

$views = [
    'view_recipes_by_category',
    'view_low_calorie_recipes',
    'view_fast_recipes',
    'view_chicken_recipes',
    'view_diet_recipes'
];

$action = $_POST['action'] ?? $_GET['action'] ?? 'table';
$table = $_POST['table'] ?? $_GET['table'] ?? 'users';

if ($action === 'tables') {
    json_response(['ok' => true, 'tables' => array_keys($tables), 'views' => $views]);
}

if ($action === 'view') {
    $view = $_GET['view'] ?? $views[0];

    if (!in_array($view, $views, true)) {
        json_response(['ok' => false, 'message' => 'Представление не найдено']);
    }

    $rows = db()->query("SELECT * FROM `$view` LIMIT 100")->fetchAll();
    json_response(['ok' => true, 'rows' => $rows]);
}

if (!isset($tables[$table])) {
    json_response(['ok' => false, 'message' => 'Таблица не найдена']);
}

$columns = $tables[$table];

if ($action === 'table') {
    $rows = db()->query("SELECT * FROM `$table` ORDER BY id DESC LIMIT 100")->fetchAll();
    json_response(['ok' => true, 'columns' => $columns, 'rows' => $rows]);
}

if ($action === 'delete') {
    $id = (int)($_POST['id'] ?? 0);
    $stmt = db()->prepare("DELETE FROM `$table` WHERE id = ?");
    $stmt->execute([$id]);
    json_response(['ok' => true, 'message' => 'Запись удалена']);
}

$values = [];
foreach ($columns as $column) {
    $values[$column] = trim($_POST[$column] ?? '');
}

if ($action === 'create') {
    $names = '`' . implode('`,`', $columns) . '`';
    $marks = implode(',', array_fill(0, count($columns), '?'));

    $stmt = db()->prepare("INSERT INTO `$table` ($names) VALUES ($marks)");
    $stmt->execute(array_values($values));

    json_response(['ok' => true, 'message' => 'Запись добавлена']);
}

if ($action === 'update') {
    $id = (int)($_POST['id'] ?? 0);
    $parts = [];

    foreach ($columns as $column) {
        $parts[] = "`$column` = ?";
    }

    $params = array_values($values);
    $params[] = $id;

    $stmt = db()->prepare("UPDATE `$table` SET " . implode(', ', $parts) . " WHERE id = ?");
    $stmt->execute($params);

    json_response(['ok' => true, 'message' => 'Запись изменена']);
}

json_response(['ok' => false, 'message' => 'Неизвестное действие']);
