# Release Metadata for Lazycat Store

## App Information

| Field | Value |
|-------|-------|
| **Package ID** | `cloud.lazycat.app.streambert` |
| **Version** | `1.0.0` |
| **Display Name** | `StreamBert Web` |
| **Short Description (EN)** | Web-based streaming for movies, TV series and anime |
| **Short Description (IT)** | Streaming web per film, serie TV e anime |
| **Short Description (ZH)** | 基于Web的电影、电视剧和动漫流媒体 |
| **Long Description** | Browser-accessible streaming server for movies, TV series, and anime. Streams from VidSrc using TMDB metadata. Configure TMDB_API_KEY for full functionality. |
| **Author** | `Federico Liva` |
| **License** | `MIT` (wrapper) + `GPL-3.0` (upstream StreamBert) |
| **Homepage** | `https://github.com/f-liva/lzc-streambert` |
| **Category** | `Media` |
| **Keywords** | streaming, movies, tv, anime, vidsrc, tmdb, video |

## Permissions

| Permission | Required/Optional | Description |
|------------|-------------------|-------------|
| `net.internet` | Required | Access TMDB API and VidSrc streaming servers |
| `net.lan` | Optional | LAN access for local streaming (not currently used) |

## Screenshots

Use screenshots from upstream StreamBert project:
- https://github.com/truelockmc/streambert/blob/main/screenshots/trending.png
- https://github.com/truelockmc/streambert/blob/main/screenshots/movie.png
- https://github.com/truelockmc/streambert/blob/main/screenshots/series.png
- https://github.com/truelockmc/streambert/blob/main/screenshots/anime.png

**Note**: These show the Electron desktop UI; web UI is similar but browser-based.

## Configuration

### Required Environment Variable

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `TMDB_API_KEY` | string | (empty) | TMDB API Read Access Token - get free at https://www.themoviedb.org/settings/api |

**Without this key, the app shows "TMDB_API_KEY not configured" and metadata search won't work.**

### Optional Environment Variables

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `PORT` | integer | `3000` | Server port (internal use only) |
| `NODE_ENV` | string | `production` | Node.js environment |

## Dependencies

| Component | Version | Source |
|-----------|---------|--------|
| Node.js | 22-alpine | Docker Hub |
| Express | 4.18.2 | npm |
| Axios | 1.6.0 | npm |
| CORS | 2.8.5 | npm |
| FFmpeg | (system) | Alpine Linux |

## External Services

| Service | Purpose | Authentication |
|---------|---------|----------------|
| TMDB API | Movie/TV metadata, search | API key required |
| VidSrc | Video streaming embeds | No auth |
| AniList | Anime metadata (planned) | No auth |

## Features

✅ **Implemented**:
- Web-based UI (browser access)
- Trending movies/TV shows
- Search functionality
- Movie streaming (VidSrc)
- TV series streaming (VidSrc)
- Season/episode selection
- Anime discovery via TMDB genres

⏳ **Planned**:
- AllManga anime streaming (requires scraper)
- Download functionality (requires server-side ffmpeg + storage)
- User library/watch history
- Subtitle support

❌ **Not applicable** (Electron desktop features):
- Desktop notifications
- System tray integration
- Local file system access
- Desktop keyboard shortcuts

## Technical Details

- **Runtime**: Node.js 22-alpine (Docker container)
- **Framework**: Express.js web server
- **Frontend**: Vanilla HTML/CSS/JavaScript (no frameworks)
- **Streaming**: VidSrc embed iframes
- **Metadata**: TMDB API v3 REST
- **Architecture**: Single-service container (no sidecars)

## Installation Size

- **Docker image**: ~150MB (node:22-alpine base)
- **LPK package**: ~4.5KB (metadata only)
- **Container disk**: ~250MB (with npm modules)

## Network Access

Outbound connections:
- `api.themoviedb.org:443` - TMDB API
- `vidsrc.xyz:443` - Video streams
- `graphql.anilist.co:443` - AniList (planned)

No inbound ports exposed to internet (Lazycat reverse proxy handles routing).

## Troubleshooting Common Issues

### "TMDB_API_KEY not configured"
**Solution**: Configure environment variable in Lazycat app settings. Get free key at https://www.themoviedb.org/settings/api

### Streaming embed shows "Video not available"
**Cause**: VidSrc source down or invalid content ID
**Solution**: Try different title, check https://vidsrc.xyz status

### Cannot access via browser
**Cause**: Lazycat OIDC login required or subdomain misrouted
**Solution**: Login to Lazycat, verify `streambert.chronos.heiyu.space` DNS

### Search returns no results
**Cause**: TMDB API not configured
**Solution**: Set TMDB_API_KEY environment variable

## Legal Compliance

⚠️ **IMPORTANT NOTICE**:

This application is for educational and personal use only. Users must:
- Ensure they have legal rights to access content
- Comply with applicable copyright laws in their jurisdiction
- Understand content is sourced from third-party providers

The developer:
- Does NOT host, store, or distribute copyrighted content
- Does NOT endorse copyright infringement
- Does NOT profit from copyrighted material

**Attribution**: This is a web reimplementation of StreamBert (GPL-3.0), not a direct port.

## Upstream References

- **Original app**: https://github.com/truelockmc/streambert
- **License**: GPL-3.0
- **Discussions**: https://github.com/truelockmc/streambert/discussions

## Support

- **Issues**: https://github.com/f-liva/lzc-streambert/issues
- **Documentation**: https://github.com/f-liva/lzc-streambert/blob/main/README.md

## Changelog

### v1.0.0 (2026-05-20)
- Initial release
- Web-based streaming via VidSrc
- TMDB metadata integration
- Trending/search functionality
- Movie/TV series streaming
- Anime discovery via TMDB genres