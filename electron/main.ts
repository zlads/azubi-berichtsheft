import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import Store from 'electron-store';
import { AppUpdater } from './autoUpdater';

const store = new Store();
const updater = new AppUpdater();

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Setze Main-Window für Auto-Updater
  updater.setMainWindow(mainWindow);
}

app.whenReady().then(() => {
  createWindow();

  // Prüfe auf Updates beim Start (nur in Production)
  if (process.env.NODE_ENV !== 'development') {
    updater.checkForUpdatesOnStartup();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers für Store-Operationen
ipcMain.handle('store-get', (_event, key: string) => {
  return store.get(key);
});

ipcMain.handle('store-set', (_event, key: string, value: any) => {
  store.set(key, value);
  return true;
});

ipcMain.handle('store-delete', (_event, key: string) => {
  store.delete(key);
  return true;
});

ipcMain.handle('store-clear', () => {
  store.clear();
  return true;
});

// Print Handler
ipcMain.handle('print', async () => {
  if (mainWindow) {
    try {
      await mainWindow.webContents.print({});
      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
  return { success: false, error: 'No window available' };
});

// Update Handler
ipcMain.handle('check-for-updates', () => {
  updater.checkForUpdates();
  return true;
});

ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});
