# Deployment Guide

## Architecture

```
Internet -> Cloudflare Tunnel -> Nginx (VM, port 80)
                                   |
                                   ├── /api/*  ->  localhost:35010  (API Docker container)
                                   └── /*      ->  localhost:35000  (UI Docker container)
```

- **VM:** Ubuntu 24.04 LTS on Hyper-V (accessible via `ubuntu@100.70.30.35` over Tailscale)
- **Domain:** `https://irv.sh`
- **Ingress:** Cloudflare Tunnel (`cloudflared` systemd service) -> native Nginx -> Docker containers
- **Orchestration:** Docker Compose with 2 containers (UI + API)
- **Data:** SQLite at `/home/ubuntu/.milotic/database.sqlite`

## Server Layout

```
/home/ubuntu/
├── .milotic/
│   └── database.sqlite           # Persistent data (bind-mounted into API container)
└── Workspace/github.com/irvingdinh/milotic/
    ├── docker-compose.yml
    ├── api/
    │   ├── Dockerfile
    │   └── .env                  # Production secrets (NOT synced via rsync)
    └── ui/
        ├── Dockerfile
        └── nginx.conf
```

## Infrastructure (managed natively on VM)

These are pre-installed and managed separately from the application:

- **Cloudflare Tunnel** — `cloudflared` systemd service, routes `irv.sh` to localhost:80
- **Nginx 1.24** — site config at `/etc/nginx/sites-available/irv.sh`, routes `/api/*` to :35010 and `/*` to :35000

## Docker Containers

| Container | Image Base | Port Mapping | Purpose |
| --------- | ---------- | ------------ | ------- |
| `milotic-api-1` | `node:22-slim` | 35010:35010 | NestJS API with SQLite |
| `milotic-ui-1` | `nginx:alpine` | 35000:80 | Static React build served by Nginx |

The API uses Node.js (not Bun) at runtime because `better-sqlite3` requires native Node.js bindings. Bun is used during the build stage for fast dependency installation.

## Prerequisites (one-time server setup)

1. **Docker Engine** — installed via official Docker APT repository
2. **Cloudflare Tunnel** — `cloudflared` systemd service pointing `irv.sh` to localhost:80
3. **Nginx** — site config routing `/api/*` to :35010, `/*` to :35000
4. **Data directory** — `mkdir -p /home/ubuntu/.milotic`
5. **Production secrets** — create `api/.env` on the server:

```env
FIREBASE_SERVICE_ACCOUNT="<base64-encoded service account JSON>"
JWT_SECRET="<strong random string>"
COOKIE_SECURE=true
COOKIE_DOMAIN=irv.sh
```

## Deploying

From your local machine:

```sh
make deploy
```

This runs:

1. **rsync** — pushes source code to the server, excluding `.git`, `node_modules`, `dist`, `.env`, `.playwright-cli`, and `.idea`
2. **docker compose up -d --build** — rebuilds images and restarts containers on the server

Only containers whose images actually changed are restarted (~5 seconds downtime). If nothing changed, containers keep running with zero downtime. This is achieved by `provenance: false` in `docker-compose.yml` which disables Docker BuildKit attestation metadata that would otherwise generate unique image SHAs on every build.

### What rsync skips

- `.git/` — not needed on server
- `node_modules/` and `dist/` — rebuilt inside Docker
- `.env` — production secrets stay on the server, never overwritten
- `.playwright-cli/` and `.idea/` — development artifacts

### First deploy

The very first deploy takes longer (~2 minutes) because Docker pulls base images and compiles `better-sqlite3`. Subsequent deploys use Docker layer caching and typically complete in ~15 seconds.

## Nginx Site Config (VM)

Located at `/etc/nginx/sites-available/irv.sh`:

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name irv.sh;

    location /api/ {
        proxy_pass http://127.0.0.1:35010;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:35000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Environment Variables

| Variable | Required | Value in Production |
| -------- | -------- | ------------------- |
| `FIREBASE_SERVICE_ACCOUNT` | Yes | Base64-encoded service account JSON |
| `JWT_SECRET` | Yes | Strong random string (generated once) |
| `HOST` | Set by Compose | `0.0.0.0` (binds to all interfaces in Docker) |
| `DATA_DIR` | Set by Compose | `/data` (mapped to `/home/ubuntu/.milotic` on host) |
| `COOKIE_SECURE` | Yes | `true` |
| `COOKIE_DOMAIN` | Yes | `irv.sh` |
| `COOKIE_SAMESITE` | No | Default: `lax` |
| `PORT` | No | Default: `35010` |
