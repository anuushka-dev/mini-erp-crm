#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Keep the development database credentials stable across restarts.
if [[ ! -e .env ]]; then
  (
    umask 077
    set -C
    sed -e "s/^POSTGRES_PASSWORD=$/POSTGRES_PASSWORD=$(openssl rand -hex 32)/" \
        -e "s/^JWT_SECRET=$/JWT_SECRET=$(openssl rand -hex 32)/" .env.example > .env
  )
fi
exec docker compose up --build
