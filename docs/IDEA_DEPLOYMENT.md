# Deployment Plan

## Target Environment

- **Server:** Ubuntu 24.04 LTS VM on Hyper-V (11 cores, 8GB RAM, 122GB disk)
- **SSH:** `ubuntu@100.70.30.35` (via Tailscale)
- **Domain:** `https://irv.sh`
- **Ingress:** Cloudflare Tunnel, installed natively on the VM (managed separately from the app)
- **Tenant model:** Single-tenant, only Milotic runs on this server

## Architecture

| Component         | Choice                                                                 |
| ----------------- | ---------------------------------------------------------------------- |
| Orchestration     | Docker Compose                                                         |
| Gateway           | Nginx container: `/api/*` -> API container, `*` -> UI container        |
| API               | Bun in Docker, running NestJS production build                         |
| UI                | Separate Nginx container serving static build (swappable to SSR later) |
| Database          | SQLite on a Docker volume                                              |
| Deployments       | Simple restart (`docker compose up -d --build`), brief downtime is OK  |

## Routing

- `irv.sh/api/*` -> Gateway (Nginx) -> API container (port 35010)
- `irv.sh/*` -> Gateway (Nginx) -> UI container (port 80)

Cloudflare Tunnel points `irv.sh` to the Gateway container's exposed port.

## Compose Stack

3 containers:

1. **Gateway** (Nginx) - Routes `/api/*` to API, `*` to UI. The only container exposing a port to the host.
2. **UI** (Nginx) - Serves static build files. Isolated behind the gateway. Can be swapped to a Bun/Node SSR container later (e.g. Next.js) with zero Compose changes — just update the UI Dockerfile.
3. **API** (Bun) - Runs the NestJS production build. Isolated behind the gateway.

## Deployment Workflow

### Push code to server (rsync, no Git on server)

```sh
rsync -avz --delete \
  --filter=':- .gitignore' \
  --exclude='.git' \
  ./ ubuntu@100.70.30.35:/home/ubuntu/Workspace/github.com/irvingdinh/milotic/
```

- `--filter=':- .gitignore'` respects `.gitignore` rules at each directory level (skips node_modules, dist, .env, .playwright-cli, etc.)
- `--exclude='.git'` skips the .git directory itself
- `--delete` removes files on the server that no longer exist locally
- Only source code, config files, Dockerfiles, and Compose config get pushed

### Rebuild and restart on server

```sh
ssh ubuntu@100.70.30.35 'cd /home/ubuntu/Workspace/github.com/irvingdinh/milotic && docker compose up -d --build'
```

### Combined as a single Makefile target

```makefile
deploy:
	rsync -avz --delete \
		--filter=':- .gitignore' \
		--exclude='.git' \
		./ ubuntu@100.70.30.35:/home/ubuntu/Workspace/github.com/irvingdinh/milotic/
	ssh ubuntu@100.70.30.35 'cd /home/ubuntu/Workspace/github.com/irvingdinh/milotic && docker compose up -d --build'
```

## Server Path

```
/home/ubuntu/Workspace/github.com/irvingdinh/milotic/
```

## Environment Variables (API)

| Variable                   | Required | Notes                                    |
| -------------------------- | -------- | ---------------------------------------- |
| `FIREBASE_SERVICE_ACCOUNT` | Yes      | Base64-encoded Firebase service account   |
| `JWT_SECRET`               | Yes      | Must set a strong value in production     |
| `HOST`                     | No       | Default: `127.0.0.1`                     |
| `PORT`                     | No       | Default: `35010`                         |
| `DATA_DIR`                 | No       | Default: `~/.milotic`                    |
| `COOKIE_SECURE`            | No       | Should be `true` in production            |
| `COOKIE_DOMAIN`            | No       | Set to `irv.sh`                          |
| `COOKIE_SAMESITE`          | No       | Default: `lax`                           |

## What Still Needs to Be Built

- [ ] `api/Dockerfile` (multi-stage: install deps -> build -> Bun runtime)
- [ ] `ui/Dockerfile` (multi-stage: install deps -> `bun run build` -> Nginx serving static files)
- [ ] `gateway/nginx.conf` for path-based routing (gateway -> UI or API)
- [ ] `docker-compose.yml` with 3 services (gateway, ui, api) and SQLite volume
- [ ] `.env` file on the server with production secrets
- [ ] `make deploy` target in the Makefile
- [ ] Cloudflare Tunnel config pointing `irv.sh` to Nginx's exposed port
