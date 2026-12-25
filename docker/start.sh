#!/bin/sh
# Applies migrations, loads demo data once when DEMO_DATA=1, then serves the site.
set -e
php bin/migrate.php
if [ "$DEMO_DATA" = 1 ] && [ ! -f storage/cache/demo-seeded ]; then
  php bin/seed.php && php bin/seed-platform.php && touch storage/cache/demo-seeded
fi
chown -R www-data:www-data storage
exec apache2-foreground
