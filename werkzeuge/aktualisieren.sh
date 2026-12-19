#!/bin/sh
# Baut den ImmoLedger-MCP im Portal neu und legt ihn ins Plugin. Danach Version in beiden plugin.json erhöhen.
#   werkzeuge/aktualisieren.sh [Pfad zum Portal]   (Standard: ../Portal)
set -e
cd "$(dirname "$0")/.."
PORTAL="${1:-../Portal}"
node "$PORTAL/lokal/mcp-bauen.mts"
cp "$PORTAL/out-mcp/immoledger-mcp.mjs" plugins/immoledger/server/
echo "✓ Server aktualisiert ($(git -C "$PORTAL" log -1 --format=%h)). Version in plugins/immoledger/.claude-plugin/plugin.json und .codex-plugin/plugin.json erhöhen."
