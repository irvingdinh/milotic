# Operations Guide

## Routine Operations

### View container status

```sh
ssh ubuntu@100.70.30.35 'cd ~/Workspace/github.com/irvingdinh/milotic && docker compose ps'
```

### View logs

```sh
# API logs
ssh ubuntu@100.70.30.35 'docker logs milotic-api-1 --tail 50'

# UI logs
ssh ubuntu@100.70.30.35 'docker logs milotic-ui-1 --tail 50'

# Follow logs in real-time
ssh ubuntu@100.70.30.35 'docker logs milotic-api-1 -f'
```

### Restart containers

```sh
ssh ubuntu@100.70.30.35 'cd ~/Workspace/github.com/irvingdinh/milotic && docker compose restart'

# Restart only the API
ssh ubuntu@100.70.30.35 'docker restart milotic-api-1'
```

### Stop everything

```sh
ssh ubuntu@100.70.30.35 'cd ~/Workspace/github.com/irvingdinh/milotic && docker compose down'
```

### Start everything

```sh
ssh ubuntu@100.70.30.35 'cd ~/Workspace/github.com/irvingdinh/milotic && docker compose up -d'
```

## Database

### Location

SQLite database lives on the host at `/home/ubuntu/.milotic/database.sqlite`. It is bind-mounted into the API container at `/data/database.sqlite`.

### Inspect the database

```sh
ssh ubuntu@100.70.30.35 'sqlite3 /home/ubuntu/.milotic/database.sqlite ".tables"'
ssh ubuntu@100.70.30.35 'sqlite3 /home/ubuntu/.milotic/database.sqlite "SELECT count(*) FROM urls;"'
```

### Backup

```sh
# Manual backup
ssh ubuntu@100.70.30.35 'cp /home/ubuntu/.milotic/database.sqlite /home/ubuntu/.milotic/database.sqlite.bak'

# Download to local machine
scp ubuntu@100.70.30.35:/home/ubuntu/.milotic/database.sqlite ./database-backup.sqlite
```

### Restore from backup

```sh
# Stop API first to avoid write conflicts
ssh ubuntu@100.70.30.35 'docker stop milotic-api-1'
ssh ubuntu@100.70.30.35 'cp /home/ubuntu/.milotic/database.sqlite.bak /home/ubuntu/.milotic/database.sqlite'
ssh ubuntu@100.70.30.35 'docker start milotic-api-1'
```

## Secrets Management

Production secrets are in `api/.env` on the server at:

```
/home/ubuntu/Workspace/github.com/irvingdinh/milotic/api/.env
```

This file is **never synced by rsync** (it's gitignored). To update secrets:

```sh
ssh ubuntu@100.70.30.35 'vim ~/Workspace/github.com/irvingdinh/milotic/api/.env'
# Then restart the API
ssh ubuntu@100.70.30.35 'docker restart milotic-api-1'
```

## Nginx (VM gateway)

### Check config

```sh
ssh ubuntu@100.70.30.35 'sudo nginx -t'
```

### Reload after config change

```sh
ssh ubuntu@100.70.30.35 'sudo systemctl reload nginx'
```

### View access logs

```sh
ssh ubuntu@100.70.30.35 'sudo tail -f /var/log/nginx/access.log'
```

## Cloudflare Tunnel

### Check status

```sh
ssh ubuntu@100.70.30.35 'sudo systemctl status cloudflared'
```

### Restart

```sh
ssh ubuntu@100.70.30.35 'sudo systemctl restart cloudflared'
```

## Docker Maintenance

### Clean up unused images

After multiple deploys, old images accumulate. Clean them periodically:

```sh
ssh ubuntu@100.70.30.35 'docker image prune -f'
```

### Clean up everything (unused images, networks, build cache)

```sh
ssh ubuntu@100.70.30.35 'docker system prune -f'
```

### Check disk usage

```sh
ssh ubuntu@100.70.30.35 'docker system df'
```

## Troubleshooting

### API won't start

1. Check logs: `docker logs milotic-api-1`
2. Common causes:
   - Missing `api/.env` on server
   - Invalid `FIREBASE_SERVICE_ACCOUNT` (must be valid base64-encoded JSON)
   - Port 35010 already in use

### UI returns 502 Bad Gateway

1. Check if the UI container is running: `docker compose ps`
2. Check UI logs: `docker logs milotic-ui-1`
3. Check Nginx config: `sudo nginx -t`

### irv.sh is unreachable

Check the chain in order:

1. **Cloudflare Tunnel:** `sudo systemctl status cloudflared`
2. **Nginx:** `sudo systemctl status nginx` and `curl -s http://localhost:80`
3. **Docker containers:** `docker compose ps`
4. **API health:** `curl -s http://localhost:35010/api/auth`
5. **UI health:** `curl -s http://localhost:35000`

### Database is locked

SQLite can only handle one writer at a time. If you see "database is locked" errors:

1. Stop any direct sqlite3 sessions
2. Restart the API: `docker restart milotic-api-1`

### Recovering from a bad deploy

If a deploy breaks the app:

```sh
# On your local machine, check out the last working commit
git log --oneline -5
git checkout <working-commit>

# Re-deploy the working version
make deploy

# Go back to your branch
git checkout -
```

## Health Checks

Quick verification that everything is operational:

```sh
# Full chain test (internet -> cloudflare -> nginx -> containers)
curl -s -o /dev/null -w "%{http_code}" https://irv.sh
# Expected: 200

# API test
curl -s https://irv.sh/api/auth
# Expected: {"data":null}

# Direct container tests (from server)
ssh ubuntu@100.70.30.35 'curl -s http://localhost:35000 | head -1'
# Expected: <!doctype html>

ssh ubuntu@100.70.30.35 'curl -s http://localhost:35010/api/auth'
# Expected: {"data":null}
```
