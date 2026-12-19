# ImmoLedger-Plugins

Frag deinen ImmoLedger-Verwaltungsbestand direkt in **Claude Code**, **Codex** oder **ChatGPT Desktop**:
„Wer ist mit der Miete im Rückstand?“, „Welche Wohnungen stehen leer?“, „Was steht nächste Woche an?“.
Das Plugin bringt den ImmoLedger-MCP mit – dieselben Auskünfte wie Bodo, der Assistent im ImmoLedger-Portal.

- **Nur lesend.** Ändern geht weiter nur im Portal, mit Entwurf und Bestätigung.
- **Deine Daten bleiben bei dir.** Der MCP läuft auf deinem PC und liest die `full_backup_data.json` aus deinem
  OneDrive (Ordner `Apps/ImmoLedger`). Nichts geht an ImmoLedger.
- **Verdeckt:** IBANs, Geburtsdaten, Telefonnummern, Steuer-IDs und E-Mail-Adressen, bevor etwas an die KI geht.

Voraussetzungen: Node.js 18 oder neuer, und das OneDrive-Programm synchronisiert deinen Ordner `Apps/ImmoLedger`.

## Claude Code

```
/plugin marketplace add nikls12345/immoledger-plugins
/plugin install immoledger@immoledger
```

Beim Installieren fragt Claude Code nach der ImmoLedger-Datei. Leer lassen, wenn OneDrive am üblichen Ort liegt.
Ändern später: `/plugin` → ImmoLedger → Optionen.

## Codex und ChatGPT Desktop

```
codex plugin marketplace add nikls12345/immoledger-plugins
```

Danach in der ChatGPT-Desktop-App unter Plugins „ImmoLedger“ installieren. Liegt die Datei nicht am üblichen Ort,
die Umgebungsvariable `IMMOLEDGER_DATEI` auf den Pfad der `full_backup_data.json` setzen.

## Claude Desktop

Lieber die Erweiterung `immoledger.mcpb` von [immoledger.de/ki-verbinden](https://immoledger.de/ki-verbinden#mcp)
per Doppelklick installieren.

## Werkzeuge

Unter anderem: Rückstände, offene Zahlungen, Mieterauskunft, Mietsoll je Monat, Leerstand, Kaution, Vertragsende,
Termine, Prüfungen, offene Mängel, Dokumente, Nebenkosten (Umlage, Vorschau, Regeln), WEG, Häuser, Suche und
der Stand des Bestands.

Hilfe: [immoledger.de/ki-verbinden](https://immoledger.de/ki-verbinden). Lizenz: siehe `LICENSE`.
