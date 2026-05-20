# lzc-streambert

Web-based streaming server for movies, TV series, and anime, packaged for Lazycat NAS.

## What is StreamBert Web?

This is a **web-based alternative** to the original StreamBert Electron desktop app. Since Lazycat NAS runs containers without display servers (X11/Wayland), a pure Electron app cannot be containerized directly. This implementation:

- Provides a browser-accessible web interface at `https://streambert.chronos.heiyu.space`
- Streams content from VidSrc (movies/TV) and TMDB API
- Supports movies, TV series, and anime via the same sources
- Runs as a Node.js/Express server in a Docker container

**Note**: This is a simplified web reimplementation, not a direct containerization of the upstream Electron app.

## Architecture

```
Browser → Lazycat OIDC → https://streambert.chronos.heiyu.space
                              ↓
                         Node.js/Express Server (Container)
                              ↓
         ┌──────────────────┼──────────────────┐
         ↓                  ↓                  ↓
      TMDB API          VidSrc Embed        AllManga (planned)
      (metadata)        (video streams)     (anime sources)
```

## Limitations

- **No desktop app**: Browser-only interface (Lazycat containers are headless)
- **TMDB API Key required**: Must configure `TMDB_API_KEY` environment variable
- **Simplified sources**: Currently only VidSrc streaming (no AllManga scraping yet)
- **No download feature**: Browser-based streaming only (no local file downloads)
- **GPL-3.0 upstream**: Original app is GPL-3.0, this wrapper is MIT

## Prerequisites

- Lazycat NAS with LCMD client running
- `lzc-cli` ≥2.0.5 (for LPK v2 builds)
- Docker daemon running (for image builds)
- `gh` CLI authenticated as `f-liva` (for repo creation)
- **TMDB API Key**: Get free at https://www.themoviedb.org/settings/api

## Build & Release

### 1. Build Docker image

```bash
cd /home/fede9/Progetti/lzc-streambert/docker/
docker build -t fliva/lzc-streambert:1.0.0 -t fliva/lzc-streambert:latest .
docker push fliva/lzc-streambert:1.0.0
docker push fliva/lzc-streambert:latest
```

### 2. Build .lpk

```bash
cd /home/fede9/Progetti/lzc-streambert/streambert-lzc/
./install.sh
# Output: cloud.lazycat.app.streambert-v1.0.0.lpk
```

### 3. Install on chronos

```bash
cp streambert-lzc/cloud.lazycat.app.streambert-v1.0.0.lpk /mnt/c/Users/fede9/Desktop/
powershell.exe -Command "lzc-cli app install C:\Users\fede9\Desktop\cloud.lazycat.app.streambert-v1.0.0.lpk" 2>&1
powershell.exe -Command "lzc-cli app status cloud.lazycat.app.streambert" 2>&1
```

## Configuration

### TMDB API Key (REQUIRED)

Without a TMDB API key, the app will show "TMDB_API_KEY not configured" and search/trending won't work.

**Option 1: Set via Lazycat web UI**
1. Go to https://developer.lazycat.cloud/manage/
2. Find StreamBert Web app
3. Edit environment variables
4. Add `TMDB_API_KEY=your_key_here`

**Option 2: Set via SSH (direct LAN access)**
```bash
SSHPASS='3TMKanIs8BhLS01J' sshpass -e ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
  root@192.168.8.115 \
  "lzc-docker inspect cloudlazycatappstreambert-streambert-1 --format '{{json .Config.Env}}' | jq"
```

Then edit the container env via `lzc-docker compose` in `/lzcapp/var/`.

## Usage

1. Open `https://streambert.chronos.heiyu.space` in browser
2. Login Lazycat OIDC (auto)
3. Browse trending, search movies/TV/anime
4. Click any item to stream via VidSrc embed

## Useful Commands

```bash
# Status
powershell.exe -Command "lzc-cli app status cloud.lazycat.app.streambert" 2>&1

# Logs (may show "not yet realized" bug in 2.0.5)
powershell.exe -Command "lzc-cli app log cloud.lazycat.app.streambert" 2>&1

# Direct logs via SSH LAN
SSHPASS='3TMKanIs8BhLS01J' sshpass -e ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
  root@192.168.8.115 "lzc-docker logs --tail 100 -f cloudlazycatappstreambert-streambert-1"

# Uninstall (DESTROYS /lzcapp/var/data)
powershell.exe -Command "lzc-cli app uninstall cloud.lazycat.app.streambert" 2>&1

# Restart
SSHPASS='3TMKanIs8BhLS01J' sshpass -e ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
  root@192.168.8.115 "lzc-docker restart cloudlazycatappstreambert-streambert-1"
```

## Release Metadata (for Lazycat Store)

| Field | Value |
|-------|-------|
| **Package ID** | `cloud.lazycat.app.streambert` |
| **Version** | `1.0.0` |
| **Display Name** | `StreamBert Web` |
| **Short Description** | Web-based streaming for movies, TV series and anime |
| **Long Description** | Browser-accessible streaming server for movies, TV series, and anime. Streams from VidSrc using TMDB metadata. Configure TMDB_API_KEY for full functionality. |
| **Author** | `Federico Liva` |
| **License** | `MIT` (wrapper) + `GPL-3.0` (upstream StreamBert) |
| **Homepage** | `https://github.com/f-liva/lzc-streambert` |
| **Category** | `Media` |
| **Permissions** | `net.internet` (required), `net.lan` (optional) |
| **Screenshots** | (See upstream: https://github.com/truelockmc/streambert) |

## Legal Disclaimer

**IMPORTANT**: This application is for educational and personal use only.

- Does not host, store, or distribute any copyrighted content
- All content is sourced from third-party providers (VidSrc, TMDB)
- Users are solely responsible for ensuring they have legal rights to access content
- Developer does not endorse or encourage copyright infringement
- Must comply with applicable laws in your jurisdiction

## License

- **Wrapper**: MIT License
- **Upstream**: GPL-3.0 License (StreamBert by truelockmc)
- **Attribution**: This is a web reimplementation, not a direct port

## Upstream

Original StreamBert Electron app: https://github.com/truelockmc/streambert

## Troubleshooting

### "TMDB_API_KEY not configured" warning
The app works but metadata search won't function. Get a free key at https://www.themoviedb.org/settings/api and configure it in Lazycat.

### Streaming embed shows "Video not available"
VidSrc source may be temporarily down or the content ID is invalid. Try a different title or check VidSrc status.

### Cannot access via browser
Check Lazycat OIDC login and verify subdomain `streambert.chronos.heiyu.space` is routed correctly.