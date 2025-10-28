import { useState, useMemo } from 'react';
import { WeekEntry } from '../types';
import { formatDate } from '../utils/dateUtils';
import { exportWeekToPDF, exportMultipleWeeksToPDF } from '../utils/pdfExport';

interface EntryListProps {
  entries: WeekEntry[];
  onEdit: (entry: WeekEntry) => void;
  onDelete: (id: string) => void;
  onPrint: (entry: WeekEntry) => void;
}

export const EntryList: React.FC<EntryListProps> = ({
  entries,
  onEdit,
  onDelete,
  onPrint,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [selectedEntries, setSelectedEntries] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  // Extrahiere eindeutige Jahre und Abteilungen für Filter
  const years = useMemo(() => {
    const uniqueYears = [...new Set(entries.map((e) => e.year))];
    return uniqueYears.sort((a, b) => b - a);
  }, [entries]);

  const departments = useMemo(() => {
    const uniqueDepts = [...new Set(entries.map((e) => e.department))];
    return uniqueDepts.sort();
  }, [entries]);

  // Gefilterte Einträge
  const filteredEntries = useMemo(() => {
    return entries
      .filter((entry) => {
        const matchesSearch =
          searchTerm === '' ||
          entry.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
          entry.activities.some((activity) =>
            activity.description.toLowerCase().includes(searchTerm.toLowerCase())
          );

        const matchesYear = filterYear === 'all' || entry.year === Number(filterYear);
        const matchesDepartment =
          filterDepartment === 'all' || entry.department === filterDepartment;

        return matchesSearch && matchesYear && matchesDepartment;
      })
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.weekNumber - a.weekNumber;
      });
  }, [entries, searchTerm, filterYear, filterDepartment]);

  const getTotalHours = (entry: WeekEntry): number => {
    return entry.activities.reduce((sum, activity) => sum + activity.hours, 0);
  };

  const handleDeleteClick = (entry: WeekEntry) => {
    if (
      window.confirm(
        `Möchten Sie den Eintrag für KW ${entry.weekNumber}/${entry.year} wirklich löschen?`
      )
    ) {
      onDelete(entry.id);
    }
  };

  const handleExportPDF = (entry: WeekEntry) => {
    exportWeekToPDF(entry);
  };

  const toggleSelection = (id: string) => {
    const newSelection = new Set(selectedEntries);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedEntries(newSelection);
  };

  const handleExportMultiplePDF = () => {
    const entriesToExport = entries.filter((e) => selectedEntries.has(e.id));
    if (entriesToExport.length > 0) {
      exportMultipleWeeksToPDF(entriesToExport);
      setIsSelectionMode(false);
      setSelectedEntries(new Set());
    }
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedEntries(new Set());
  };

  const selectAll = () => {
    setSelectedEntries(new Set(filteredEntries.map((e) => e.id)));
  };

  const deselectAll = () => {
    setSelectedEntries(new Set());
  };

  return (
    <div className="space-y-6">
      {/* Suche und Filter */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Suche</label>
            <input
              type="text"
              className="input"
              placeholder="Durchsuchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Jahr</label>
            <select
              className="input"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
            >
              <option value="all">Alle Jahre</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Abteilung</label>
            <select
              className="input"
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
            >
              <option value="all">Alle Abteilungen</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {filteredEntries.length} von {entries.length} Einträgen
          </div>
          <div className="flex gap-2">
            {!isSelectionMode ? (
              <button
                onClick={toggleSelectionMode}
                className="btn btn-secondary text-sm"
                disabled={filteredEntries.length === 0}
              >
                Mehrere als PDF
              </button>
            ) : (
              <>
                <button onClick={selectAll} className="btn btn-secondary text-sm">
                  Alle auswählen
                </button>
                <button onClick={deselectAll} className="btn btn-secondary text-sm">
                  Abwählen
                </button>
                <button
                  onClick={handleExportMultiplePDF}
                  className="btn btn-primary text-sm"
                  disabled={selectedEntries.size === 0}
                >
                  {selectedEntries.size} als PDF exportieren
                </button>
                <button onClick={toggleSelectionMode} className="btn btn-secondary text-sm">
                  Abbrechen
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Einträge Liste */}
      {filteredEntries.length === 0 ? (
        <div className="card text-center text-gray-500">
          <p className="text-lg">Keine Einträge gefunden</p>
          <p className="text-sm mt-2">
            {entries.length === 0
              ? 'Erstellen Sie Ihren ersten Wocheneintrag'
              : 'Versuchen Sie andere Suchbegriffe oder Filter'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className={`card hover:shadow-lg transition-shadow ${
                isSelectionMode && selectedEntries.has(entry.id)
                  ? 'ring-2 ring-blue-500'
                  : ''
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div className="flex items-center gap-3">
                  {isSelectionMode && (
                    <input
                      type="checkbox"
                      checked={selectedEntries.has(entry.id)}
                      onChange={() => toggleSelection(entry.id)}
                      className="w-5 h-5 cursor-pointer"
                    />
                  )}
                  <div>
                    <h3 className="text-xl font-bold">
                      KW {entry.weekNumber}/{entry.year}
                    </h3>
                    <p className="text-gray-600">
                      {formatDate(entry.startDate)} - {formatDate(entry.endDate)}
                    </p>
                  </div>
                </div>
                <div className="mt-2 md:mt-0">
                  <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    {entry.department}
                  </span>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-semibold mb-2">Tätigkeiten:</h4>
                <div className="space-y-2">
                  {entry.activities
                    .filter((a) => a.description.trim() !== '')
                    .map((activity, idx) => (
                      <div key={idx} className="text-sm text-gray-700">
                        <span className="font-medium">
                          {formatDate(activity.date)}:
                        </span>{' '}
                        {activity.description.substring(0, 100)}
                        {activity.description.length > 100 && '...'}
                        <span className="ml-2 text-gray-500">
                          ({activity.hours}h)
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 items-center justify-between border-t pt-4">
                <div className="font-semibold">
                  Gesamt: {getTotalHours(entry).toFixed(1)} Stunden
                </div>
                {!isSelectionMode && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleExportPDF(entry)}
                      className="btn btn-secondary text-sm"
                    >
                      Als PDF
                    </button>
                    <button
                      onClick={() => onPrint(entry)}
                      className="btn btn-secondary text-sm"
                    >
                      Drucken
                    </button>
                    <button
                      onClick={() => onEdit(entry)}
                      className="btn btn-primary text-sm"
                    >
                      Bearbeiten
                    </button>
                    <button
                      onClick={() => handleDeleteClick(entry)}
                      className="btn btn-danger text-sm"
                    >
                      Löschen
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
