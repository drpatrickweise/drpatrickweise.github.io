# 🐕 Hundetracker

Live GPS-Tracking für zwei Windhunde – gehostet auf GitHub Pages, Daten via HiveMQ MQTT.

## Features

- 📍 **Live-Karte** (OpenStreetMap / Leaflet) mit Windhund-Icons (braun & weiß)
- 🗺️ **Pfadverlauf** der letzten Stunde für jeden Hund
- 🔒 **Login** für 2 Benutzer (ohne Backend, mit bcrypt-Passwort-Hashes)
- 📱 **Mobile-first** Design (Angular Material)
- 🔄 **Echtzeit** per MQTT WebSockets (HiveMQ Cloud)
- 🤫 Zugangsdaten **nie im Source-Code** – nur via GitHub Actions Secrets

---

## Setup & Deployment

### 1. Passwort-Hashes generieren

```bash
node scripts/generate-hash.mjs EuerPasswort
```

Den ausgegebenen Hash für das GitHub Secret verwenden.

### 2. GitHub Actions Secrets anlegen

Im GitHub Repository unter **Settings → Secrets and variables → Actions** folgende Secrets anlegen:

| Secret | Beispiel | Beschreibung |
|--------|----------|--------------|
| `MQTT_URL` | `wss://abc123.s1.eu.hivemq.cloud:8884/mqtt` | HiveMQ Cloud WebSocket URL |
| `MQTT_USERNAME` | `mein-user` | HiveMQ Benutzername (read-only empfohlen) |
| `MQTT_PASSWORD` | `***` | HiveMQ Passwort |
| `USER1_NAME` | `patrick` | Login-Benutzername Person 1 |
| `USER1_HASH` | `$2a$12$...` | bcrypt-Hash des Passworts von Person 1 |
| `USER2_NAME` | `anna` | Login-Benutzername Person 2 |
| `USER2_HASH` | `$2a$12$...` | bcrypt-Hash des Passworts von Person 2 |
| `TRACKER1_NAME` | `Bruno` | Anzeigename Hund 1 (braun) |
| `TRACKER2_NAME` | `Stella` | Anzeigename Hund 2 (weiß) |

### 3. GitHub Pages aktivieren

Unter **Settings → Pages**:
- **Source**: Deploy from a branch
- **Branch**: `gh-pages` / `/ (root)`

### 4. Deployment auslösen

```bash
git init
git remote add origin https://github.com/drpatrickweise/drpatrickweise.github.io.git
git add .
git commit -m "feat: initial Hundetracker app"
git push -u origin main
```

Der GitHub Actions Workflow baut die App, injiziert die Secrets und deployt auf `gh-pages`.

---

## MQTT Payload Format

Topics: `hunde/tracker1/gps`, `hunde/tracker2/gps`

```json
{"lat": 48.123456, "lon": 11.654321, "dev": "DEVICE_ID"}
```

---

## Sicherheitskonzept

- MQTT-Credentials sind **read-only** (nur Subscribe) → minimaler Schaden bei Exposition
- Login-Passwörter als **bcrypt-Hashes** (cost=12) → resistent gegen Brute-Force
- Credentials **nicht im Source-Code** (`environment.prod.ts` via `.gitignore` ausgeschlossen)
- Im JS-Bundle nach dem Build vorhanden – unvermeidlicher Kompromiss ohne Backend

---

## Lokale Entwicklung

```bash
npm install
ng serve
# → http://localhost:4200 (Platzhalterwerte, kein echter MQTT)
```

---

## Tech-Stack

| | |
|---|---|
| Framework | Angular 21 (Standalone) |
| Karte | Leaflet.js + OpenStreetMap |
| MQTT | mqtt.js v5 (WebSocket) |
| Passwort | bcryptjs |
| UI | Angular Material 21 |
| CI/CD | GitHub Actions → gh-pages |

