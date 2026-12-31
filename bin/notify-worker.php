<?php

declare(strict_types=1);

require dirname(__DIR__) . '/src/bootstrap.php';

use Vitaliq\Core\App;
use Vitaliq\Core\Config;
use Vitaliq\Core\Database;
use Vitaliq\Services\AppointmentService;
use Vitaliq\Services\DeliveryService;

if (PHP_SAPI !== 'cli') {
    exit(1);
}
$config = Config::fromEnv();
$app = new App($config, new Database($config['db']));
$reminders = $app->service(AppointmentService::class)->sendReminders(24);
$stats = $app->service(DeliveryService::class)->process(200);
fwrite(STDOUT, sprintf(
    "Reminders: %d. Deliveries: %d sent, %d written locally, %d to retry, %d failed.\n",
    $reminders, $stats['sent'], $stats['simulated'], $stats['retry'], $stats['failed']
));
