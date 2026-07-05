# BayernRP Manager

Discord-Bot zur Team- und RP-Verwaltung für Roleplay-Server (BayernRP, CityRP, LifeRP, Fraktionen, Polizei/Feuerwehr/Rettungsdienst-RP).

## 📦 Enthaltene Befehle

| Befehl | Beschreibung |
|---|---|
| `/rpstart [text]` | Startet das RP, individueller Text möglich |
| `/rpstop [text]` | Beendet das RP, individueller Text möglich |
| `/spieler [anzahl]` | Setzt die Spielerzahl, aktualisiert Bot-Status automatisch |
| `/uprank [mitglied] [neue_rolle] [alte_rolle] [text]` | Befördert per **Rollenvergabe** |
| `/downrank [mitglied] [neue_rolle] [alte_rolle] [text]` | Degradiert per **Rollenvergabe** |
| `/teamwarn [mitglied] [grund] [text]` | Verwarnt ein Teammitglied, zählt Verwarnungen |
| `/teamkick [mitglied] [rolle] [grund] [text]` | Entfernt ein Teammitglied per **Rollenentzug** |
| `/teameinstellen [mitglied] [rolle] [text]` | Stellt neues Mitglied ein per **Rollenvergabe** |
| `/wartezimmer aufnehmen` / `ablehnen` | Wartezimmer-Verwaltung |
| `/ankuendigung [titel] [text] [farbe] [channel]` | Frei anpassbares Ankündigungs-Embed |
| `/dashboard` | Übersicht über RP-Status, Spielerzahl, Verwarnungen |

Alle Team-Befehle loggen automatisch in den konfigurierten Log-Channel.

## ⚙️ Einrichtung

### 1. Bot im Discord Developer Portal anlegen
1. Gehe zu https://discord.com/developers/applications
2. "New Application" → Namen vergeben
3. Unter **Bot** → "Reset Token" → Token kopieren (geheim halten!)
4. Unter **Bot** → aktiviere **Server Members Intent**
5. Unter **OAuth2 → URL Generator**: Scopes `bot` und `applications.commands` anhaken, Berechtigungen: mindestens `Manage Roles`, `Manage Guild`, `Send Messages`, `Embed Links`. Mit generiertem Link den Bot auf deinen Server einladen.

### 2. Projekt konfigurieren
1. `.env.example` zu `.env` umbenennen und ausfüllen:
   - `DISCORD_TOKEN` – dein Bot-Token
   - `CLIENT_ID` – Application ID aus dem Developer Portal
   - `GUILD_ID` – (optional) deine Server-ID für schnelles Testen
2. In `config.json` folgende IDs eintragen:
   - `logChannelId` – Channel-ID, in dem Team-Logs erscheinen sollen
   - `announceChannelId` – Standard-Channel für Ankündigungen (optional, aktuell informativ)

### 3. Lokal installieren & starten
```bash
npm install
npm run deploy   # registriert die Slash-Commands bei Discord
npm start        # startet den Bot
```

### 4. Deployment auf Railway
1. Repository (ohne `.env`!) zu GitHub pushen oder Projektordner direkt bei Railway hochladen.
2. Bei Railway: "New Project" → "Deploy from GitHub repo" (oder lokalen Ordner hochladen).
3. Unter **Variables** die gleichen Werte wie in `.env` eintragen (`DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID`).
4. Start Command: `npm start` (wird meist automatisch erkannt).
5. Einmalig **Deploy Commands** ausführen: entweder lokal `npm run deploy` laufen lassen (bevor der Bot online geht) oder als einmaligen Railway-Job.

## 📁 Projektstruktur
```
bayernrp-manager/
├── commands/          # alle Slash-Commands
├── utils/             # Helper (State, Presence, Logger)
├── data/state.json    # persistente Daten (RP-Status, Spielerzahl, Verwarnungen)
├── config.json        # IDs & Design-Einstellungen
├── index.js           # Bot-Start
├── deploy-commands.js # Command-Registrierung
└── .env               # Zugangsdaten (nicht teilen!)
```

## 🔒 Sicherheit
- `.env` niemals hochladen/teilen (steht in `.gitignore`).
- Bei Verdacht auf einen geleakten Token: im Developer Portal sofort "Reset Token".

## 🛠️ Erweiterungsideen
- Persistenter Speicher via Datenbank (aktuell einfache JSON-Datei – bei mehreren Servern gleichzeitig ggf. auf SQLite/PostgreSQL umstellen)
- Automatische Rollen-basierte Berechtigungsprüfung statt Discord-Permissions
- Web-Dashboard (aktuell nur `/dashboard`-Befehl als Text-Übersicht)
