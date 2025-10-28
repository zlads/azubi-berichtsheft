import { useState, useEffect } from 'react';
import { UpdateInfo, DownloadProgress } from '../types/global';

export const UpdateNotification: React.FC = () => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgress | null>(null);
  const [updateDownloaded, setUpdateDownloaded] = useState(false);
  const [appVersion, setAppVersion] = useState<string>('');

  useEffect(() => {
    if (!window.electronAPI?.updates) return;

    // Hole App-Version
    window.electronAPI.updates.getAppVersion().then(setAppVersion);

    // Update verfügbar
    window.electronAPI.updates.onUpdateAvailable((info) => {
      setUpdateAvailable(true);
      setUpdateInfo(info);
      setDownloading(true);
    });

    // Kein Update
    window.electronAPI.updates.onUpdateNotAvailable(() => {
      setUpdateAvailable(false);
    });

    // Download-Fortschritt
    window.electronAPI.updates.onDownloadProgress((progress) => {
      setDownloadProgress(progress);
    });

    // Update heruntergeladen
    window.electronAPI.updates.onUpdateDownloaded((info) => {
      setDownloading(false);
      setUpdateDownloaded(true);
      setUpdateInfo(info);
    });

    // Fehler
    window.electronAPI.updates.onUpdateError((error) => {
      console.error('Update-Fehler:', error);
      setDownloading(false);
      setUpdateAvailable(false);
    });
  }, []);

  const handleCheckUpdates = () => {
    if (window.electronAPI?.updates) {
      window.electronAPI.updates.checkForUpdates();
    }
  };

  if (!window.electronAPI?.updates) {
    return null; // Kein Electron-Kontext (z.B. Browser)
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Update verfügbar - Download läuft */}
      {updateAvailable && downloading && (
        <div className="card bg-blue-50 border border-blue-200 max-w-sm animate-slide-up">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg
                className="animate-spin h-6 w-6 text-blue-600"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-blue-900">Update wird heruntergeladen</h4>
              <p className="text-sm text-blue-700 mt-1">
                Version {updateInfo?.version}
              </p>
              {downloadProgress && (
                <div className="mt-2">
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${downloadProgress.percent}%` }}
                    />
                  </div>
                  <p className="text-xs text-blue-600 mt-1">
                    {downloadProgress.percent.toFixed(0)}%
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Update heruntergeladen */}
      {updateDownloaded && (
        <div className="card bg-green-50 border border-green-200 max-w-sm animate-slide-up">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg
                className="h-6 w-6 text-green-600"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-green-900">Update bereit!</h4>
              <p className="text-sm text-green-700 mt-1">
                Version {updateInfo?.version} wurde heruntergeladen.
              </p>
              <p className="text-xs text-green-600 mt-2">
                Das Update wird beim nächsten Neustart installiert.
              </p>
            </div>
            <button
              onClick={() => setUpdateDownloaded(false)}
              className="text-green-600 hover:text-green-800"
            >
              <svg
                className="h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Version-Info und Check-Button (immer sichtbar) */}
      {!updateAvailable && !updateDownloaded && (
        <div className="text-right">
          <button
            onClick={handleCheckUpdates}
            className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
          >
            <span>Version {appVersion}</span>
            <svg
              className="h-3 w-3"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};
