FROM php:8.2-cli

# 1. Install system dependencies required by Composer (zip/unzip)
RUN apt-get update && apt-get install -y \
    zip \
    unzip \
    git \
    && rm -rf /var/lib/apt/lists/*

# 2. Install Composer by copying it from the official image (Cleanest method)
COPY --from=composer:latest /usr/bin/composer /usr/local/bin/composer

COPY . /usr/src/myapp
WORKDIR /usr/src/myapp

# 3. GraphQL setup
RUN composer require webonyx/graphql-php

# .ENV setup
RUN composer require vlucas/phpdotenv

CMD [ "php", "-S", "0.0.0.0:8000" ]