# Azubi Berichtsheft Desktop-App

Eine moderne Desktop-Anwendung zur Verwaltung von Ausbildungsnachweisen (Berichtsheften) mit Electron, React und TypeScript.

## Features

✅ **Wocheneinträge erstellen und verwalten**
- Kalenderwoche und Jahr auswählen
- Automatische Berechnung des Wochenzeitraums
- Tätigkeiten für jeden Wochentag erfassen
- Arbeitsstunden pro Tag tracken
- Abteilung/Bereich zuordnen

✅ **Übersicht & Verwaltung**
- Liste aller Einträge nach Kalenderwochen sortiert
- Suche nach Tätigkeiten und Abteilungen
- Filter nach Jahr und Abteilung
- Einträge bearbeiten und löschen

✅ **Druckfunktion**
- Professionelle Druckansicht im klassischen Berichtsheft-Format
- Einzelne Wochen oder alle Einträge drucken
- Optimiert für DIN A4

✅ **Datensicherheit**
- Alle Daten werden lokal gespeichert
- Keine Cloud-Verbindung erforderlich
- Volle Kontrolle über die eigenen Daten

## Tech-Stack

- **Electron** - Desktop-App Framework
- **React 18** - UI-Framework
- **TypeScript** - Typsicheres JavaScript
- **TailwindCSS** - Modernes Styling
- **Electron-Store** - Lokale Datenspeicherung
- **Vite** - Schneller Build-Prozess

## Installation & Start

### Voraussetzungen

- Node.js (Version 18 oder höher)
- npm oder yarn

### Schritt 1: Dependencies installieren

```bash
npm install
```

### Schritt 2: App im Entwicklungsmodus starten

```bash
npm run dev
```

Die App startet automatisch im Entwicklungsmodus mit Hot-Reload.

## Build & Packaging

### Für Windows

```bash
npm run package:win
```

Die fertige `.exe` Datei befindet sich dann im `release` Ordner.

### Für macOS

```bash
npm run package:mac
```

Die fertige `.dmg` Datei befindet sich dann im `release` Ordner.

### Für Linux

```bash
npm run package:linux
```

Die fertige `.AppImage` Datei befindet sich dann im `release` Ordner.

### Für alle Plattformen

```bash
npm run package
```

## Projektstruktur

```
BerichtsHeftAPP/
├── electron/              # Electron Main Process
│   ├── main.ts           # Hauptprozess mit IPC-Handlern
│   └── preload.ts        # Preload-Script für sichere API
├── src/                  # React Frontend
│   ├── components/       # React-Komponenten
│   │   ├── EntryList.tsx    # Übersichtsliste
│   │   ├── WeekForm.tsx     # Formular für Einträge
│   │   └── PrintView.tsx    # Druckansicht
│   ├── hooks/            # Custom React Hooks
│   │   └── useStore.ts      # Datenspeicherung Hook
│   ├── types/            # TypeScript Definitionen
│   │   ├── index.ts         # Haupt-Types
│   │   └── global.d.ts      # Globale Definitionen
│   ├── utils/            # Hilfsfunktionen
│   │   └── dateUtils.ts     # Datums-Utilities
│   ├── App.tsx           # Haupt-App-Komponente
│   ├── main.tsx          # React Entry Point
│   └── index.css         # TailwindCSS Styles
├── package.json          # Dependencies & Scripts
├── tsconfig.json         # TypeScript Config
├── vite.config.ts        # Vite Config
├── tailwind.config.js    # TailwindCSS Config
└── README.md             # Diese Datei
```

## Verwendung

### 1. Neuen Eintrag erstellen

1. Klicke auf "+ Neuer Eintrag"
2. Wähle Jahr und Kalenderwoche
3. Gib die Abteilung ein
4. Beschreibe die Tätigkeiten für jeden Tag
5. Trage die Arbeitsstunden ein
6. Klicke auf "Eintrag erstellen"

### 2. Einträge suchen und filtern

- Nutze das Suchfeld, um nach Tätigkeiten oder Abteilungen zu suchen
- Filter nach Jahr oder Abteilung über die Dropdown-Menüs
- Die Liste wird automatisch aktualisiert

### 3. Einträge bearbeiten

1. Klicke in der Liste auf "Bearbeiten"
2. Ändere die gewünschten Informationen
3. Klicke auf "Änderungen speichern"

### 4. Einträge löschen

1. Klicke auf "Löschen"
2. Bestätige die Sicherheitsabfrage

### 5. Drucken

**Einzelnen Eintrag:**
- Klicke in der Liste auf "Drucken" beim gewünschten Eintrag

**Alle Einträge:**
- Klicke oben rechts auf "Alle drucken"

In der Druckvorschau:
- Prüfe die Darstellung
- Klicke auf "Drucken" und wähle deinen Drucker
- Oder speichere als PDF

## Datenspeicherung

Alle Daten werden lokal auf deinem Computer gespeichert:

**Windows:**
```
C:\Users\<Username>\AppData\Roaming\azubi-berichtsheft\
```

**macOS:**
```
~/Library/Application Support/azubi-berichtsheft/
```

**Linux:**
```
~/.config/azubi-berichtsheft/
```

## Entwicklung

### Verfügbare Scripts

- `npm run dev` - Startet die App im Entwicklungsmodus
- `npm run build` - Erstellt einen Production-Build
- `npm run package` - Erstellt ausführbare Dateien für alle Plattformen
- `npm run package:win` - Nur für Windows
- `npm run package:mac` - Nur für macOS
- `npm run package:linux` - Nur für Linux

### Technische Details

**Electron IPC:**
Die App nutzt Electron's IPC (Inter-Process Communication) für sichere Kommunikation zwischen Frontend und Backend:
- Store-Operationen (get, set, delete, clear)
- Druckfunktion

**State Management:**
React Hooks für lokales State-Management, kein zusätzliches Framework notwendig.

**Styling:**
TailwindCSS mit Custom-Components für konsistentes Design und responsive Layouts.

## Troubleshooting

### App startet nicht

1. Lösche `node_modules` und installiere neu:
   ```bash
   rm -rf node_modules
   npm install
   ```

2. Stelle sicher, dass Node.js Version 18+ installiert ist:
   ```bash
   node --version
   ```

### Daten gehen verloren

Die Daten werden automatisch gespeichert. Bei Problemen:
1. Prüfe die Konsole auf Fehlermeldungen
2. Stelle sicher, dass der App Schreibrechte im Benutzerverzeichnis hat

### Druckfunktion funktioniert nicht

1. Im Entwicklungsmodus: `window.print()` wird verwendet
2. In der gepackten App: Electron's native Print-API
3. Prüfe, ob ein Drucker verfügbar ist oder speichere als PDF

## Lizenz

MIT License

## Support

Bei Fragen oder Problemen erstelle ein Issue im Repository oder kontaktiere den Entwickler.

---

Viel Erfolg mit deiner Ausbildung! 📚✨
