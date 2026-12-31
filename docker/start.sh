#!/bin/sh
set -e
php bin/migrate.php
if [ "$DEMO_DATA" = 1 ] && [ ! -f storage/cache/demo-seeded ]; then
  APP_ENV=local php bin/seed.php
  APP_ENV=local php bin/seed-platform.php
  touch storage/cache/demo-seeded
fi
chown -R www-data:www-data storage
exec apache2-foreground
