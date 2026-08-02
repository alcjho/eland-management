#!/bin/sh
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
SELECT 'CREATE DATABASE authdb' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'authdb')\gexec
SELECT 'CREATE DATABASE elanddb' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'elanddb')\gexec
SELECT 'CREATE DATABASE mediadb' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'mediadb')\gexec
EOSQL
