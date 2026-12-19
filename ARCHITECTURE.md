# Architektur – ImmoLedger-Plugins

```
Claude Code / Codex / ChatGPT Desktop ──stdio──► node server/immoledger-mcp.mjs ──liest──► OneDrive/Apps/ImmoLedger/full_backup_data.json
```

| Datei | Aufgabe |
|---|---|
| `.claude-plugin/marketplace.json` | Marketplace für Claude Code (`/plugin marketplace add`) |
| `.agents/plugins/marketplace.json` | Marketplace für Codex und ChatGPT Desktop (mit `policy` und `category`) |
| `plugins/immoledger/.claude-plugin/plugin.json` | Claude-Manifest, Option `datei` (`userConfig`, Typ `file`) |
| `plugins/immoledger/.mcp.json` | MCP-Start für Claude Code: `${CLAUDE_PLUGIN_ROOT}`, `IMMOLEDGER_DATEI=${user_config.datei}` |
| `plugins/immoledger/.codex-plugin/plugin.json`, `codex-mcp.json` | Codex-Manifest (`interface`), MCP-Start mit relativen Pfaden und `cwd: "."` (Codex 19.12.2026 ersetzt `${PLUGIN_ROOT}` nicht; Arbeitsordner gilt relativ zum Plugin) |
| `plugins/immoledger/server/immoledger-mcp.mjs` | Gebauter MCP aus dem Portal (`lib/mcp/server.ts`, `lokal/mcp-bauen.mts`), keine Abhängigkeiten |
| `werkzeuge/aktualisieren.sh` | Server neu bauen und übernehmen |

- **Kein KI-Aufruf im Plugin:** Die KI ist das Programm des Kunden; `claude-usage` betrifft das Plugin nicht.
- **Sicherheit:** nur lesend, keine Netzwerkverbindung, Ausgabe verdeckt wie im Chat des Portals. Kein Port.
- **Quelle der Wahrheit** für die Werkzeuge ist das Portal; hier liegt nur der gebaute Stand.
