# Etapa 1: build do React
FROM node:22-alpine AS frontend
WORKDIR /web
COPY web/package*.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

# Etapa 2: Apache + PHP servindo o React e a API
FROM php:8.3-apache

RUN apt-get update \
    && apt-get install -y libpq-dev \
    && docker-php-ext-install pdo_pgsql \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

ENV PORT=80
RUN sed -i 's/Listen 80/Listen ${PORT}/' /etc/apache2/ports.conf
COPY deploy/apache.conf /etc/apache2/sites-available/000-default.conf

COPY --from=frontend /web/dist/ /var/www/html/
COPY api/ /var/www/html/api/
