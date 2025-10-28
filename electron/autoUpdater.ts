import { autoUpdater } from 'electron-updater';
import { BrowserWindow, dialog } from 'electron';
import log from 'electron-log';

// Logging konfigurieren
log.transports.file.level = 'info';
autoUpdater.logger = log;

export class AppUpdater {
  private mainWindow: BrowserWindow | null = null;

  constructor() {
    // Auto-Updater Konfiguration
    autoUpdater.autoDownload = false; // Manuelles Download-Bestätigung
    autoUpdater.autoInstallOnAppQuit = true;

    this.setupEventListeners();
  }

  setMainWindow(window: BrowserWindow) {
    this.mainWindow = window;
  }

  private setupEventListeners() {
    // Update verfügbar
    autoUpdater.on('update-available', (info) => {
      log.info('Update verfügbar:', info);

      if (this.mainWindow) {
        this.mainWindow.webContents.send('update-available', {
          version: info.version,
          releaseDate: info.releaseDate,
          releaseNotes: info.releaseNotes,
        });
      }

      // Zeige Dialog
      dialog.showMessageBox({
        type: 'info',
        title: 'Update verfügbar',
        message: `Version ${info.version} ist verfügbar!`,
        detail: 'Möchten Sie das Update jetzt herunterladen?',
        buttons: ['Ja', 'Später'],
      }).then((result) => {
        if (result.response === 0) {
          autoUpdater.downloadUpdate();
        }
      });
    });

    // Kein Update verfügbar
    autoUpdater.on('update-not-available', (info) => {
      log.info('Kein Update verfügbar:', info);

      if (this.mainWindow) {
        this.mainWindow.webContents.send('update-not-available');
      }
    });

    // Download-Fortschritt
    autoUpdater.on('download-progress', (progressObj) => {
      let logMessage = `Download-Geschwindigkeit: ${progressObj.bytesPerSecond}`;
      logMessage += ` - Heruntergeladen ${progressObj.percent}%`;
      logMessage += ` (${progressObj.transferred}/${progressObj.total})`;
      log.info(logMessage);

      if (this.mainWindow) {
        this.mainWindow.webContents.send('download-progress', {
          percent: progressObj.percent,
          transferred: progressObj.transferred,
          total: progressObj.total,
        });
      }
    });

    // Update heruntergeladen
    autoUpdater.on('update-downloaded', (info) => {
      log.info('Update heruntergeladen:', info);

      if (this.mainWindow) {
        this.mainWindow.webContents.send('update-downloaded', {
          version: info.version,
        });
      }

      // Zeige Dialog
      dialog.showMessageBox({
        type: 'info',
        title: 'Update bereit',
        message: 'Update wurde heruntergeladen',
        detail: 'Die App wird beim nächsten Neustart aktualisiert. Möchten Sie jetzt neu starten?',
        buttons: ['Jetzt neu starten', 'Später'],
      }).then((result) => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall();
        }
      });
    });

    // Fehler
    autoUpdater.on('error', (error) => {
      log.error('Update-Fehler:', error);

      if (this.mainWindow) {
        this.mainWindow.webContents.send('update-error', {
          message: error.message,
        });
      }

      dialog.showErrorBox(
        'Update-Fehler',
        `Fehler beim Update-Prozess: ${error.message}`
      );
    });
  }

  // Manuelle Update-Prüfung
  checkForUpdates() {
    log.info('Prüfe auf Updates...');
    autoUpdater.checkForUpdates();
  }

  // Automatische Update-Prüfung beim Start
  checkForUpdatesOnStartup() {
    // Warte 10 Sekunden nach dem Start
    setTimeout(() => {
      this.checkForUpdates();
    }, 10000);
  }
}
