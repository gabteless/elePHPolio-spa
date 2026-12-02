<?php

$dsn = sprintf(
    'pgsql:host=%s;port=%s;dbname=%s;sslmode=%s',
    getenv('DB_HOST') ?: 'localhost',
    getenv('DB_PORT') ?: '5432',
    getenv('DB_NAME') ?: 'elepholio_spa',
    getenv('DB_SSLMODE') ?: 'prefer'
);

$pdo = new PDO($dsn, getenv('DB_USER') ?: 'postgres', getenv('DB_PASSWORD') ?: 'postgres', [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
]);

$pdo->exec("SET TIME ZONE 'America/Sao_Paulo'");
