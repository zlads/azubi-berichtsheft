import { WeekEntry } from '../types';
import { formatDate, getDayName } from '../utils/dateUtils';

interface PrintViewProps {
  entries: WeekEntry[];
  onClose: () => void;
  singleEntry?: WeekEntry;
}

export const PrintView: React.FC<PrintViewProps> = ({
  entries,
  onClose,
  singleEntry,
}) => {
  const entriesToPrint = singleEntry ? [singleEntry] : entries;

  const handlePrint = async () => {
    if (window.electronAPI) {
      await window.electronAPI.print();
    } else {
      window.print();
    }
  };

  const getTotalHours = (entry: WeekEntry): number => {
    return entry.activities.reduce((sum, activity) => sum + activity.hours, 0);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Toolbar - nur am Bildschirm sichtbar */}
      <div className="no-print bg-gray-100 p-4 sticky top-0 z-10 border-b">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h2 className="text-lg font-semibold">Druckvorschau</h2>
          <div className="flex gap-2">
            <button onClick={handlePrint} className="btn btn-primary">
              Drucken
            </button>
            <button onClick={onClose} className="btn btn-secondary">
              Schließen
            </button>
          </div>
        </div>
      </div>

      {/* Druckinhalt */}
      <div className="max-w-4xl mx-auto p-8">
        {entriesToPrint
          .sort((a, b) => {
            if (a.year !== b.year) return a.year - b.year;
            return a.weekNumber - b.weekNumber;
          })
          .map((entry, index) => (
            <div
              key={entry.id}
              className={index > 0 ? 'page-break' : ''}
              style={{ marginBottom: '2rem' }}
            >
              {/* Header */}
              <div className="border-b-2 border-gray-800 pb-4 mb-6">
                <h1 className="text-2xl font-bold mb-2">Ausbildungsnachweis</h1>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Kalenderwoche:</strong> {entry.weekNumber}/{entry.year}
                  </div>
                  <div>
                    <strong>Zeitraum:</strong> {formatDate(entry.startDate)} -{' '}
                    {formatDate(entry.endDate)}
                  </div>
                  <div className="col-span-2">
                    <strong>Abteilung/Bereich:</strong> {entry.department}
                  </div>
                </div>
              </div>

              {/* Tätigkeiten */}
              <div className="mb-6">
                <h2 className="text-lg font-bold mb-4">Ausgeführte Tätigkeiten</h2>
                <table className="w-full border-collapse border border-gray-400">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-400 px-3 py-2 text-left w-32">
                        Tag/Datum
                      </th>
                      <th className="border border-gray-400 px-3 py-2 text-left">
                        Tätigkeiten
                      </th>
                      <th className="border border-gray-400 px-3 py-2 text-center w-24">
                        Stunden
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {entry.activities.map((activity, idx) => (
                      <tr key={idx}>
                        <td className="border border-gray-400 px-3 py-2 align-top">
                          <div className="font-medium">{getDayName(activity.date)}</div>
                          <div className="text-sm text-gray-600">
                            {formatDate(activity.date)}
                          </div>
                        </td>
                        <td className="border border-gray-400 px-3 py-2">
                          <div className="whitespace-pre-wrap">
                            {activity.description || '-'}
                          </div>
                        </td>
                        <td className="border border-gray-400 px-3 py-2 text-center align-top">
                          {activity.hours > 0 ? activity.hours : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-100 font-bold">
                      <td className="border border-gray-400 px-3 py-2" colSpan={2}>
                        Gesamtstunden
                      </td>
                      <td className="border border-gray-400 px-3 py-2 text-center">
                        {getTotalHours(entry).toFixed(1)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Unterschriften */}
              <div className="mt-12 grid grid-cols-2 gap-8">
                <div>
                  <div className="border-t border-gray-400 pt-2">
                    <p className="text-sm text-center">Datum, Unterschrift Auszubildende/r</p>
                  </div>
                </div>
                <div>
                  <div className="border-t border-gray-400 pt-2">
                    <p className="text-sm text-center">Datum, Unterschrift Ausbilder/in</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};
