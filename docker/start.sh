#!/bin/sh
# Applies migrations, loads demo data once when DEMO_DATA=1, then serves the site.
set -e
php bin/migrate.php
if [ "$DEMO_DATA" = 1 ] && [ ! -f storage/cache/demo-seeded ]; then
  # The seeders refuse to run in production. DEMO_DATA=1 is the explicit choice to
  # have synthetic data here, so only these two commands run as "local". One per
  # line: joined with && a failure would be ignored and the site left empty.
  APP_ENV=local php bin/seed.php
  APP_ENV=local php bin/seed-platform.php
  touch storage/cache/demo-seeded
fi
chown -R www-data:www-data storage
exec apache2-foreground
