import { SaveStatus } from '../hooks/useAutoSave';

interface SaveIndicatorProps {
  status: SaveStatus;
  lastSaved: Date | null;
}

export const SaveIndicator: React.FC<SaveIndicatorProps> = ({ status, lastSaved }) => {
  const getStatusText = () => {
    switch (status) {
      case 'saving':
        return 'Wird gespeichert...';
      case 'saved':
        return 'Gespeichert';
      case 'error':
        return 'Fehler beim Speichern';
      default:
        return '';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'saving':
        return 'text-blue-600';
      case 'saved':
        return 'text-green-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-500';
    }
  };

  const getIcon = () => {
    switch (status) {
      case 'saving':
        return (
          <svg
            className="animate-spin h-4 w-4"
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
        );
      case 'saved':
        return (
          <svg
            className="h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'error':
        return (
          <svg
            className="h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  if (status === 'idle' && !lastSaved) return null;

  return (
    <div className={`flex items-center gap-2 text-sm ${getStatusColor()}`}>
      {getIcon()}
      <span>{getStatusText()}</span>
      {status === 'idle' && lastSaved && (
        <span className="text-gray-500 text-xs">
          Zuletzt gespeichert: {lastSaved.toLocaleTimeString('de-DE')}
        </span>
      )}
    </div>
  );
};
