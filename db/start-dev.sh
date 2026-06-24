#!/bin/sh
set -e

service mariadb start

mysql -u myapps -pmyapps_dev_pw myapps_dev < "$(dirname "$0")/schema.sql" 2>/dev/null || {
  mysql -u root -e "
    CREATE DATABASE IF NOT EXISTS myapps_dev CHARACTER SET utf8mb4;
    CREATE USER IF NOT EXISTS 'myapps'@'localhost' IDENTIFIED BY 'myapps_dev_pw';
    GRANT ALL PRIVILEGES ON myapps_dev.* TO 'myapps'@'localhost';
    FLUSH PRIVILEGES;
  "
  mysql -u myapps -pmyapps_dev_pw myapps_dev < "$(dirname "$0")/schema.sql"
}

cd "$(dirname "$0")/../public"
php -S 127.0.0.1:8080
