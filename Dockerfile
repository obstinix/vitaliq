FROM composer:2 AS packages
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --no-autoloader --ignore-platform-reqs
COPY src ./src
RUN composer dump-autoload --no-dev --classmap-authoritative

FROM php:8.4-apache
RUN docker-php-ext-install pdo_mysql && a2enmod rewrite headers \
  && sed -ri 's#/var/www/html#/app/public#g' /etc/apache2/sites-available/000-default.conf \
  && printf '<Directory /app/public>\n  AllowOverride All\n  Require all granted\n</Directory>\nServerTokens Prod\n' > /etc/apache2/conf-enabled/vitaliq.conf \
  && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
WORKDIR /app
COPY . .
COPY --from=packages /app/vendor ./vendor
RUN php bin/check-runtime.php && chown -R www-data:www-data storage && chmod +x docker/start.sh
EXPOSE 80
CMD ["docker/start.sh"]
