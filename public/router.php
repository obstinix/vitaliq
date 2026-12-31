<?php

declare(strict_types=1);

$path = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
$file = realpath(__DIR__ . $path);

if ($file !== false && is_file($file) && str_starts_with($file, realpath(__DIR__ . '/assets') ?: "\0")) {
    return false;
}

require __DIR__ . '/index.php';
