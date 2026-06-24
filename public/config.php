<?php

$pdo = new PDO(
    'mysql:host=127.0.0.1;dbname=myapps_dev;charset=utf8mb4',
    'myapps',
    'myapps_dev_pw',
    [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]
);
