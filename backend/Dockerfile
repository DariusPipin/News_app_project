FROM php:8.4-cli

RUN apt-get update && apt-get install -y \
    zip \
    unzip \
    git \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:latest /usr/bin/composer /usr/local/bin/composer

WORKDIR /usr/src/myapp

COPY composer.json ./
RUN composer update --no-interaction --no-dev --no-scripts

COPY . .

RUN mkdir -p var/cache var/log

CMD ["php", "-S", "0.0.0.0:8000", "-t", "public"]
