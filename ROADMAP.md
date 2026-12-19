# Roadmap – ImmoLedger-Plugins

Ziel: Kunden finden und installieren den ImmoLedger-MCP direkt in Claude Code, Codex und ChatGPT Desktop, ohne
Download von der Website. Nur lesend, Daten bleiben beim Kunden.

## Erledigt
- 19.12.2026: Repo öffentlich auf GitHub; Installation direkt von GitHub per `/plugin marketplace add nikls12345/immoledger-plugins` geprüft.
- 19.12.2026: Marketplace für Claude Code (`.claude-plugin/marketplace.json`) und Codex/ChatGPT Desktop
  (`.agents/plugins/marketplace.json`), Plugin `immoledger` mit beiden Manifesten, `claude plugin validate --strict` grün.

## In Arbeit
- Lokal geprüft (19.12.2026): Installation in isoliertem Claude Code und Codex klappt, Server startet aus dem Plugin-Ordner. Offen: echtes Gespräch in deinem Claude Code / Codex, ChatGPT Desktop.

## Als Nächstes
- Einreichung im Anthropic-Verzeichnis: claude.ai/directory/manage → Submit new → Plugin bundle (bezahlter Plan, Prüfung).
- Offizielle MCP Registry: npm-Paket mit `mcpName`, dann `mcp-publisher` (Konten macht der Gründer).

## Ideen / später
- OpenAI-Verzeichnis: lokale MCP-Server nur für freigegebene Partner – erst mit Ansprechpartner bei OpenAI.
- Gemini CLI / Antigravity: Erweiterungsformat noch nicht geprüft.

## Offene Entscheidungen
- Lizenz: derzeit `LicenseRef-ImmoLedger` (Nutzung erlaubt, Weitergabe nicht). Offen wäre MIT.
