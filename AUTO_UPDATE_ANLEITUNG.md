# 🔄 Auto-Update Anleitung

## ✅ Implementierte Features

Die App verfügt jetzt über ein vollständiges **automatisches Update-System** mit electron-updater.

### Features

1. **Automatische Update-Prüfung**
   - Prüft 10 Sekunden nach App-Start auf neue Versionen
   - Nur in Production-Builds aktiv (nicht im Dev-Modus)

2. **Benutzerfreundliche Benachrichtigungen**
   - Update verfügbar → Dialog + Download-Bestätigung
   - Download-Fortschritt → Prozentanzeige in Echtzeit
   - Update heruntergeladen → Installation beim nächsten Start
   - Fehlerbehandlung mit aussagekräftigen Meldungen

3. **Visuelle Update-Anzeige**
   - Update-Notification unten rechts in der App
   - Animierte Slide-Up-Effekte
   - Fortschrittsbalken während des Downloads
   - Version-Checker (klickbar für manuelle Prüfung)

4. **Logging**
   - Vollständiges Logging aller Update-Events
   - Hilfreich für Debugging und Support

## 🚀 Setup für Auto-Updates

### 1. GitHub Repository einrichten

1. **Repository erstellen**
   ```bash
   # Auf GitHub ein neues Repository erstellen
   # z.B. "azubi-berichtsheft"
   ```

2. **electron-builder.yml anpassen**
   ```yaml
   publish:
     provider: github
     owner: IHR_GITHUB_USERNAME    # <-- Hier Ihren GitHub-Username eintragen!
     repo: azubi-berichtsheft       # <-- Repository-Name
     releaseType: release
   ```

3. **GitHub Token generieren**
   - Gehe zu GitHub → Settings → Developer settings → Personal access tokens
   - Erstelle ein neues Token mit `repo` Rechten
   - Speichere das Token sicher!

### 2. Erste Version veröffentlichen

1. **Version in package.json setzen**
   ```json
   {
     "version": "1.0.0"
   }
   ```

2. **App bauen**
   ```bash
   npm run build
   npm run package:win
   ```

3. **Release auf GitHub erstellen**
   ```bash
   # Mit GitHub CLI (gh)
   gh release create v1.0.0 release/*.exe --title "Version 1.0.0" --notes "Erste Version"

   # Oder manuell:
   # - Gehe zu GitHub → Releases → "Draft a new release"
   # - Tag: v1.0.0
   # - Titel: Version 1.0.0
   # - Lade die .exe Datei hoch
   # - Klicke auf "Publish release"
   ```

### 3. Updates veröffentlichen

**Workflow für neue Versionen:**

1. **Code-Änderungen machen**
   ```bash
   # Neue Features implementieren
   ```

2. **Version erhöhen**
   ```json
   {
     "version": "1.1.0"  // Von 1.0.0 → 1.1.0
   }
   ```

3. **App bauen und publishen**
   ```bash
   npm run build
   npm run package:win

   # Mit electron-builder publishen (empfohlen)
   set GH_TOKEN=YOUR_GITHUB_TOKEN
   npm run package:win -- --publish always
   ```

   Oder manuell:
   ```bash
   # Release auf GitHub erstellen
   gh release create v1.1.0 release/*.exe --title "Version 1.1.0" --notes "Neue Features:\n- PDF-Export\n- Auto-Save"
   ```

4. **Benutzer erhalten automatisch das Update!**
   - App prüft beim Start auf neue Version
   - Zeigt Update-Benachrichtigung
   - Lädt Update herunter
   - Installiert beim nächsten Neustart

## 📋 Update-Prozess aus Benutzer-Sicht

1. **App startet** → Prüft automatisch auf Updates (10 Sek. Verzögerung)

2. **Update verfügbar**
   - Dialog erscheint: "Version X.X.X ist verfügbar!"
   - Benutzer klickt "Ja" zum Download

3. **Download läuft**
   - Notification unten rechts zeigt Fortschritt
   - Fortschrittsbalken + Prozentanzeige

4. **Update heruntergeladen**
   - Grüne Notification: "Update bereit!"
   - Dialog: "Jetzt neu starten" oder "Später"

5. **Neustart**
   - Update wird automatisch installiert
   - App startet mit neuer Version

## 🛠️ Entwicklung & Testing

### Lokales Testen

**WICHTIG:** Auto-Updates funktionieren NUR in Production-Builds!

```bash
# Dev-Modus (keine Updates)
npm run dev

# Production-Build testen
npm run build
npm run package:win
# Dann .exe aus release/ starten
```

### Update-Test durchführen

1. **Erste Version bauen und publishen**
   ```bash
   # package.json → "version": "1.0.0"
   npm run package:win
   gh release create v1.0.0 release/*.exe
   ```

2. **App installieren und starten**
   - .exe ausführen
   - App sollte "keine Updates" melden

3. **Neue Version erstellen**
   ```bash
   # package.json → "version": "1.0.1"
   # Code-Änderung machen (z.B. Text ändern)
   npm run package:win
   gh release create v1.0.1 release/*.exe
   ```

4. **Alte App neu starten**
   - Update-Dialog sollte erscheinen!
   - Download testen
   - Installation testen

### Manuell Updates prüfen

In der App unten rechts auf die Version klicken → Prüft sofort auf Updates

## ⚙️ Konfiguration

### Update-Intervall ändern

In `electron/autoUpdater.ts`:

```typescript
checkForUpdatesOnStartup() {
  setTimeout(() => {
    this.checkForUpdates();
  }, 10000); // 10 Sekunden → anpassen nach Bedarf
}
```

### Auto-Download deaktivieren

In `electron/autoUpdater.ts`:

```typescript
constructor() {
  autoUpdater.autoDownload = false; // false = manuelle Bestätigung
  autoUpdater.autoInstallOnAppQuit = true;
}
```

### Alternative Update-Server

Statt GitHub können auch andere Provider genutzt werden:

```yaml
# electron-builder.yml
publish:
  # Generic Server
  provider: generic
  url: https://your-server.com/updates

  # Amazon S3
  provider: s3
  bucket: my-bucket

  # Weitere: siehe electron-updater Docs
```

## 🔧 Troubleshooting

### "Keine Updates verfügbar" obwohl neue Version existiert

**Prüfen:**
- Ist die Version in package.json höher als die installierte?
- Existiert das GitHub Release mit korrektem Tag (vX.X.X)?
- Ist die .exe im Release hochgeladen?
- Ist `owner` und `repo` in electron-builder.yml korrekt?

### Update schlägt fehl

**Logs prüfen:**
- Windows: `%USERPROFILE%\AppData\Roaming\azubi-berichtsheft\logs\`
- Electron DevTools Console (im Dev-Modus)

**Häufige Fehler:**
- GitHub Rate Limit → Token verwenden
- Netzwerkprobleme → Firewall prüfen
- Signierung fehlt → Code-Signing für Production empfohlen

### Updates im Dev-Modus testen?

**Nicht möglich!** Updates sind nur in Production-Builds aktiv.

Workaround:
```typescript
// In electron/main.ts temporär ändern:
if (process.env.NODE_ENV !== 'development') {
  updater.checkForUpdatesOnStartup();
}
// zu:
updater.checkForUpdatesOnStartup(); // Immer aktiv
```

## 📚 Weitere Ressourcen

- [electron-updater Dokumentation](https://www.electron.build/auto-update)
- [electron-builder Publishing](https://www.electron.build/configuration/publish)
- [GitHub Releases API](https://docs.github.com/en/rest/releases)

## 🎯 Best Practices

1. **Semantic Versioning nutzen**
   - MAJOR.MINOR.PATCH (z.B. 1.2.3)
   - MAJOR: Breaking Changes
   - MINOR: Neue Features
   - PATCH: Bugfixes

2. **Release Notes schreiben**
   ```bash
   gh release create v1.1.0 release/*.exe \
     --title "Version 1.1.0" \
     --notes "
   ## Neue Features
   - PDF-Export
   - Auto-Save

   ## Bugfixes
   - Datumsfehler behoben
   "
   ```

3. **Beta-Testing**
   ```yaml
   publish:
     channel: beta  # Separate Beta-Channel
   ```

4. **Code-Signing für Production**
   - Windows: Authenticode-Zertifikat
   - macOS: Apple Developer Account
   - Vermeidet Sicherheitswarnungen

## ✨ Zusammenfassung

Die App hat jetzt ein **vollständiges Auto-Update-System**:

✅ Automatische Update-Prüfung beim Start
✅ Benutzerfreundliche UI mit Fortschrittsanzeige
✅ GitHub als Update-Server
✅ Einfaches Veröffentlichen neuer Versionen
✅ Logging für Debugging

**Nächste Schritte:**
1. GitHub Repository erstellen
2. Username in electron-builder.yml eintragen
3. Erste Version publishen
4. Updates testen!

---

Viel Erfolg mit den Auto-Updates! 🚀
