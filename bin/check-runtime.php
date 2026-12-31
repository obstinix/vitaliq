<?php

declare(strict_types=1);

require dirname(__DIR__) . '/src/bootstrap.php';

use Vitaliq\Support\RuntimeCheck;

if (PHP_SAPI !== 'cli') {
    exit(1);
}

$result = RuntimeCheck::php();
fwrite($result['ok'] ? STDOUT : STDERR, ($result['ok'] ? 'OK: ' : 'VULNERABLE: ') . $result['message'] . PHP_EOL);
exit($result['ok'] ? 0 : 1);
