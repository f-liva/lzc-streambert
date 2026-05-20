#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=== lzc-streambert: build .lpk ==="
cd "$SCRIPT_DIR"

lzc-cli project build

LPK=$(find . -maxdepth 1 -name "*.lpk" -type f | head -1)
echo
echo "Built: $LPK"
echo
echo "Install from PowerShell (WSL networking limitation):"
echo "  cp $LPK /mnt/c/Users/fede9/Desktop/"
echo "  lzc-cli app install C:\\Users\\fede9\\Desktop\\$(basename "$LPK")"
echo
echo "Logs:    lzc-cli app log cloud.lazycat.app.streambert"
echo
echo "NOTE: Configure TMDB_API_KEY in environment for full functionality"