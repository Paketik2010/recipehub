<?php
require_once __DIR__ . '/config.php';

$name = clean_string($_POST['name'] ?? '');
$email = clean_string($_POST['email'] ?? '');
$subject = clean_string($_POST['subject'] ?? '');
$message = clean_string($_POST['message'] ?? '');
$pageType = clean_string($_POST['page_type'] ?? 'page');
$pageId = (int)($_POST['page_id'] ?? 0);
$rating = (int)($_POST['rating'] ?? 5);
$user = current_user();

if ($name === '' || $email === '' || $subject === '' || $message === '') {
    json_response(['ok' => false, 'message' => 'Заполните все поля']);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(['ok' => false, 'message' => 'Введите корректный email']);
}

if ($rating < 1 || $rating > 5) {
    $rating = 5;
}

$stmt = db()->prepare('INSERT INTO feedback_messages (user_id, page_type, page_id, name, email, subject, message, rating) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
$stmt->execute([$user['id'] ?? null, $pageType, $pageId, $name, $email, $subject, $message, $rating]);

json_response(['ok' => true, 'message' => 'Сообщение отправлено']);
