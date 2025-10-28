import { useState } from 'react';
import { WeekEntry, ViewMode } from './types';
import { useStore } from './hooks/useStore';
import { EntryList } from './components/EntryList';
import { WeekForm } from './components/WeekForm';
import { PrintView } from './components/PrintView';
import { UpdateNotification } from './components/UpdateNotification';

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingEntry, setEditingEntry] = useState<WeekEntry | undefined>(undefined);
  const [printEntry, setPrintEntry] = useState<WeekEntry | undefined>(undefined);

  const { entries, loading, addEntry, updateEntry, deleteEntry } = useStore();

  const handleNewEntry = () => {
    setEditingEntry(undefined);
    setViewMode('form');
  };

  const handleEditEntry = (entry: WeekEntry) => {
    setEditingEntry(entry);
    setViewMode('form');
  };

  const handleSaveEntry = async (entry: WeekEntry) => {
    try {
      if (editingEntry) {
        await updateEntry(entry.id, entry);
      } else {
        await addEntry(entry);
      }
      setViewMode('list');
      setEditingEntry(undefined);
    } catch (error) {
      console.error('Fehler beim Speichern:', error);
      alert('Fehler beim Speichern des Eintrags');
    }
  };

  const handleDeleteEntry = async (id: string) => {
    try {
      await deleteEntry(id);
    } catch (error) {
      console.error('Fehler beim Löschen:', error);
      alert('Fehler beim Löschen des Eintrags');
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setEditingEntry(undefined);
  };

  const handlePrintSingle = (entry: WeekEntry) => {
    setPrintEntry(entry);
    setViewMode('print');
  };

  const handlePrintAll = () => {
    setPrintEntry(undefined);
    setViewMode('print');
  };

  const handleClosePrint = () => {
    setViewMode('list');
    setPrintEntry(undefined);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Lade Daten...</div>
      </div>
    );
  }

  if (viewMode === 'print') {
    return (
      <PrintView entries={entries} onClose={handleClosePrint} singleEntry={printEntry} />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b no-print">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Azubi Berichtsheft</h1>
              <p className="text-sm text-gray-600 mt-1">
                Ausbildungsnachweise digital verwalten
              </p>
            </div>
            {viewMode === 'list' && (
              <div className="flex gap-2">
                {entries.length > 0 && (
                  <button onClick={handlePrintAll} className="btn btn-secondary">
                    Alle drucken
                  </button>
                )}
                <button onClick={handleNewEntry} className="btn btn-primary">
                  + Neuer Eintrag
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {viewMode === 'list' && (
          <EntryList
            entries={entries}
            onEdit={handleEditEntry}
            onDelete={handleDeleteEntry}
            onPrint={handlePrintSingle}
          />
        )}

        {viewMode === 'form' && (
          <WeekForm
            onSave={handleSaveEntry}
            onCancel={handleCancel}
            editEntry={editingEntry}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            Azubi Berichtsheft v1.0.0 - Alle Daten werden lokal gespeichert
          </p>
        </div>
      </footer>

      {/* Update Notification */}
      <UpdateNotification />
    </div>
  );
}

export default App;
