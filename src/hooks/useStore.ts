import { useState, useEffect, useCallback } from 'react';
import { WeekEntry } from '../types';

const STORAGE_KEY = 'berichtsheft-entries';

export function useStore() {
  const [entries, setEntries] = useState<WeekEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Lade Einträge beim Start
  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = useCallback(async () => {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.store.get(STORAGE_KEY);
        setEntries(data || []);
      } else {
        // Fallback für Entwicklung ohne Electron
        const data = localStorage.getItem(STORAGE_KEY);
        setEntries(data ? JSON.parse(data) : []);
      }
    } catch (error) {
      console.error('Fehler beim Laden der Einträge:', error);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveEntries = useCallback(async (newEntries: WeekEntry[]) => {
    try {
      if (window.electronAPI) {
        await window.electronAPI.store.set(STORAGE_KEY, newEntries);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newEntries));
      }
      setEntries(newEntries);
    } catch (error) {
      console.error('Fehler beim Speichern der Einträge:', error);
      throw error;
    }
  }, []);

  const addEntry = useCallback(
    async (entry: WeekEntry) => {
      const newEntries = [...entries, entry];
      await saveEntries(newEntries);
    },
    [entries, saveEntries]
  );

  const updateEntry = useCallback(
    async (id: string, updatedEntry: WeekEntry) => {
      const newEntries = entries.map((entry) =>
        entry.id === id ? updatedEntry : entry
      );
      await saveEntries(newEntries);
    },
    [entries, saveEntries]
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      const newEntries = entries.filter((entry) => entry.id !== id);
      await saveEntries(newEntries);
    },
    [entries, saveEntries]
  );

  const getEntryById = useCallback(
    (id: string): WeekEntry | undefined => {
      return entries.find((entry) => entry.id === id);
    },
    [entries]
  );

  return {
    entries,
    loading,
    addEntry,
    updateEntry,
    deleteEntry,
    getEntryById,
    reloadEntries: loadEntries,
  };
}
