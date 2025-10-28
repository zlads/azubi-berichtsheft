import { useState, useEffect, useMemo } from 'react';
import { WeekEntry, DayActivity } from '../types';
import {
  getWeekNumber,
  getWeekDates,
  formatDateForInput,
  getDayName,
  formatDate,
  getWeekDaysArray,
} from '../utils/dateUtils';
import { useAutoSave } from '../hooks/useAutoSave';
import { SaveIndicator } from './SaveIndicator';

interface WeekFormProps {
  onSave: (entry: WeekEntry) => void;
  onCancel: () => void;
  editEntry?: WeekEntry;
}

export const WeekForm: React.FC<WeekFormProps> = ({
  onSave,
  onCancel,
  editEntry,
}) => {
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [weekNumber, setWeekNumber] = useState<number>(getWeekNumber(new Date()));
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [department, setDepartment] = useState<string>('');
  const [activities, setActivities] = useState<DayActivity[]>([]);

  useEffect(() => {
    if (editEntry) {
      setYear(editEntry.year);
      setWeekNumber(editEntry.weekNumber);
      setStartDate(editEntry.startDate);
      setEndDate(editEntry.endDate);
      setDepartment(editEntry.department);
      setActivities(editEntry.activities);
    } else {
      updateWeekDates(year, weekNumber);
    }
  }, [editEntry]);

  const updateWeekDates = (year: number, week: number) => {
    const dates = getWeekDates(year, week);
    const start = formatDateForInput(dates.start);
    const end = formatDateForInput(dates.end);
    setStartDate(start);
    setEndDate(end);

    // Initialisiere Aktivitäten für jeden Tag
    const days = getWeekDaysArray(start);
    setActivities(
      days.map((date) => ({
        date,
        description: '',
        hours: 0,
      }))
    );
  };

  const handleYearChange = (newYear: number) => {
    setYear(newYear);
    updateWeekDates(newYear, weekNumber);
  };

  const handleWeekChange = (newWeek: number) => {
    setWeekNumber(newWeek);
    updateWeekDates(year, newWeek);
  };

  const handleActivityChange = (index: number, field: keyof DayActivity, value: string | number) => {
    const newActivities = [...activities];
    newActivities[index] = { ...newActivities[index], [field]: value };
    setActivities(newActivities);
  };

  // Erstelle aktuellen Entry für Auto-Save
  const currentEntry = useMemo<WeekEntry>(
    () => ({
      id: editEntry?.id || `${Date.now()}-${Math.random()}`,
      year,
      weekNumber,
      startDate,
      endDate,
      department,
      activities,
    }),
    [editEntry?.id, year, weekNumber, startDate, endDate, department, activities]
  );

  // Auto-Save Setup (nur bei bestehenden Einträgen)
  const { status, lastSaved } = useAutoSave({
    data: currentEntry,
    onSave: async (entry) => {
      await onSave(entry);
    },
    delay: 3000,
    enabled: !!editEntry, // Nur bei Bearbeitung aktivieren
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(currentEntry);
  };

  const totalHours = activities.reduce((sum, activity) => sum + activity.hours, 0);

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {editEntry ? 'Eintrag bearbeiten' : 'Neuer Wocheneintrag'}
          </h2>
          {editEntry && <SaveIndicator status={status} lastSaved={lastSaved} />}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2">Jahr</label>
            <input
              type="number"
              className="input"
              value={year}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              min="2000"
              max="2100"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Kalenderwoche</label>
            <input
              type="number"
              className="input"
              value={weekNumber}
              onChange={(e) => handleWeekChange(Number(e.target.value))}
              min="1"
              max="53"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Abteilung</label>
            <input
              type="text"
              className="input"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="z.B. IT-Abteilung"
              required
            />
          </div>
        </div>

        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-gray-700">
            <strong>Zeitraum:</strong> {formatDate(startDate)} - {formatDate(endDate)}
          </p>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4">Tätigkeiten</h3>
          <div className="space-y-4">
            {activities.map((activity, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium">
                      {getDayName(activity.date)} - {formatDate(activity.date)}
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium">Stunden:</label>
                      <input
                        type="number"
                        className="w-20 px-2 py-1 border border-gray-300 rounded"
                        value={activity.hours}
                        onChange={(e) =>
                          handleActivityChange(index, 'hours', Number(e.target.value))
                        }
                        min="0"
                        max="24"
                        step="0.5"
                      />
                    </div>
                  </div>
                  <textarea
                    className="input"
                    rows={3}
                    value={activity.description}
                    onChange={(e) =>
                      handleActivityChange(index, 'description', e.target.value)
                    }
                    placeholder="Beschreibung der Tätigkeiten..."
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6 p-4 bg-gray-100 rounded-lg">
          <p className="text-lg font-semibold">
            Gesamtstunden der Woche: {totalHours.toFixed(1)} Stunden
          </p>
        </div>

        <div className="flex gap-4">
          {!editEntry && (
            <button type="submit" className="btn btn-primary flex-1">
              Eintrag erstellen
            </button>
          )}
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            {editEntry ? 'Zurück zur Übersicht' : 'Abbrechen'}
          </button>
        </div>
        {editEntry && (
          <p className="mt-4 text-sm text-gray-500 text-center">
            Änderungen werden automatisch gespeichert
          </p>
        )}
      </form>
    </div>
  );
};
