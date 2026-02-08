# Docker Setup and Troubleshooting

## Prerequisites

1. **Docker Desktop must be running**
   - On Windows: Open Docker Desktop application
   - Wait for it to fully start (whale icon in system tray should be steady)
   - If you see the error: `The system cannot find the file specified` → Docker Desktop is not running

## Starting Infrastructure

### From Root Directory

Make sure you're in the root directory (`C:\Users\Shai's Beast\Desktop\AI-stock-exchange`):

```bash
# Go to root if you're in a subdirectory
cd ../..

# Start Docker services
docker compose up -d
```

### Verify Docker Desktop is Running

**Windows:**
1. Look for Docker Desktop icon in system tray (bottom right)
2. If not running, open Docker Desktop from Start menu
3. Wait until it says "Docker Desktop is running"

**Check Docker status:**
```bash
docker ps
```

If this command works, Docker is running. If you get an error about the pipe, Docker Desktop is not running.

## Troubleshooting

### "The system cannot find the file specified"
- **Solution:** Start Docker Desktop application
- Wait 30-60 seconds for it to fully initialize
- Try `docker ps` to verify it's working

### "docker compose: command not found"
- **Solution:** Use `docker-compose` (with hyphen) instead of `docker compose`
- Or update Docker Desktop to latest version

### Port Already in Use

#### PostgreSQL Port Conflict (5432 → 5433)

**Issue:** PostgreSQL container can't start because port 5432 is already in use.

**Solution:** Updated `docker-compose.yml` to use port **5433** instead of **5432** for PostgreSQL.

**What Changed:**
- `docker-compose.yml` - Changed to port 5433
- `scripts/setup.ps1` - Updated DATABASE_URL
- `scripts/setup.sh` - Updated DATABASE_URL  
- `scripts/setup.js` - Updated DATABASE_URL
- `packages/utils/src/env.ts` - Updated default PGPORT

**Update your `.env` files:**
```env
DATABASE_URL=postgresql://trader:trader@localhost:5433/trader?schema=public
PGPORT=5433
```

**Restart containers:**
```bash
docker compose down
docker compose up -d
```

#### Other Port Conflicts

If ports 6379 (Redis) or 4222 (NATS) are already in use:
```bash
# Stop existing containers
docker compose down

# Or change ports in docker-compose.yml
```

## Services Started

After `docker compose up -d` succeeds, you should have:
- ✅ PostgreSQL on port 5433
- ✅ Redis on port 6379  
- ✅ NATS on port 4222

Check status:
```bash
docker compose ps
```

## Quick Fix for Port Conflicts

```bash
# Stop all containers
docker compose down

# Check what's using the port
netstat -ano | findstr :5432

# If it's another Docker container, stop it
docker ps
docker stop <container-id>

# Start again
docker compose up -d
```







