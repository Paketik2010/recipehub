<?php
require_once __DIR__ . '/config.php';

$action = $_POST['action'] ?? $_GET['action'] ?? '';

if ($action === 'status') {
    $user = current_user();
    json_response(['ok' => true, 'user' => $user]);
}

if ($action === 'logout') {
    session_destroy();
    json_response(['ok' => true, 'message' => 'Вы вышли из аккаунта']);
}

$email = clean_string($_POST['email'] ?? '');
$password = (string)($_POST['password'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(['ok' => false, 'message' => 'Введите корректный email']);
}

if ($password === '') {
    json_response(['ok' => false, 'message' => 'Введите пароль']);
}

if ($action === 'register') {
    $name = clean_string($_POST['name'] ?? '');
    $repeat = (string)($_POST['password_repeat'] ?? '');

    if ($name === '') {
        json_response(['ok' => false, 'message' => 'Введите имя']);
    }

    if (mb_strlen($password) < 6) {
        json_response(['ok' => false, 'message' => 'Пароль должен быть от 6 символов']);
    }

    if ($password !== $repeat) {
        json_response(['ok' => false, 'message' => 'Пароли не совпадают']);
    }

    $stmt = db()->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);

    if ($stmt->fetch()) {
        json_response(['ok' => false, 'message' => 'Такой email уже зарегистрирован']);
    }

    $stmt = db()->prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
    $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), 'user']);

    $_SESSION['user_id'] = (int)db()->lastInsertId();

    json_response(['ok' => true, 'message' => 'Аккаунт создан']);
}

if ($action === 'login') {
    $stmt = db()->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    $ok = $user && (
        password_verify($password, $user['password_hash']) ||
        hash('sha256', $password) === $user['password_hash']
    );

    if (!$ok) {
        json_response(['ok' => false, 'message' => 'Неверный email или пароль']);
    }

    $_SESSION['user_id'] = (int)$user['id'];

    json_response(['ok' => true, 'message' => 'Вход выполнен']);
}

json_response(['ok' => false, 'message' => 'Неизвестное действие']);
