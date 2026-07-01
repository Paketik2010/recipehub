<?php
header('Content-Type: application/json; charset=utf-8');

$url = 'https://foodish-api.com/api/';
$response = @file_get_contents($url);

if ($response === false) {
    echo json_encode(['image' => './assets/pasta.png'], JSON_UNESCAPED_UNICODE);
    exit;
}

echo $response;
