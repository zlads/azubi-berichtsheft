import jsPDF from 'jspdf';
import { WeekEntry } from '../types';
import { formatDate, getDayName } from './dateUtils';

export interface PDFOptions {
  companyName?: string;
  traineeName?: string;
  traineeYear?: string;
}

export function exportWeekToPDF(
  entry: WeekEntry,
  options: PDFOptions = {}
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;

  let yPosition = margin;

  // Header - Logo-Platz und Titel
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Ausbildungsnachweis', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 15;

  // Firmeninformationen
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  if (options.companyName) {
    doc.text(`Unternehmen: ${options.companyName}`, margin, yPosition);
    yPosition += 6;
  }
  if (options.traineeName) {
    doc.text(`Auszubildende/r: ${options.traineeName}`, margin, yPosition);
    yPosition += 6;
  }
  if (options.traineeYear) {
    doc.text(`Ausbildungsjahr: ${options.traineeYear}`, margin, yPosition);
    yPosition += 6;
  }

  yPosition += 5;

  // Kalenderwoche und Zeitraum
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Kalenderwoche: ${entry.weekNumber}/${entry.year}`, margin, yPosition);
  yPosition += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Zeitraum: ${formatDate(entry.startDate)} - ${formatDate(entry.endDate)}`,
    margin,
    yPosition
  );
  yPosition += 6;

  doc.text(`Abteilung/Bereich: ${entry.department}`, margin, yPosition);
  yPosition += 10;

  // Tätigkeiten Tabelle
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Ausgeführte Tätigkeiten:', margin, yPosition);
  yPosition += 7;

  // Tabellen-Header
  const colWidths = {
    date: 35,
    day: 25,
    description: contentWidth - 35 - 25 - 20,
    hours: 20,
  };

  doc.setFillColor(240, 240, 240);
  doc.rect(margin, yPosition - 5, contentWidth, 8, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Datum', margin + 2, yPosition);
  doc.text('Tag', margin + colWidths.date + 2, yPosition);
  doc.text('Tätigkeiten', margin + colWidths.date + colWidths.day + 2, yPosition);
  doc.text(
    'Std.',
    margin + colWidths.date + colWidths.day + colWidths.description + 2,
    yPosition
  );

  yPosition += 8;

  // Tabellen-Inhalt
  doc.setFont('helvetica', 'normal');

  const totalHours = entry.activities.reduce((sum, activity) => sum + activity.hours, 0);

  for (const activity of entry.activities) {
    const rowHeight = 12;

    // Prüfe ob Platz für nächste Zeile, sonst neue Seite
    if (yPosition + rowHeight > pageHeight - 40) {
      doc.addPage();
      yPosition = margin;
    }

    // Zeile zeichnen
    const startY = yPosition - 4;

    // Border
    doc.setDrawColor(200, 200, 200);
    doc.rect(margin, startY, contentWidth, rowHeight);

    // Vertikale Linien
    doc.line(margin + colWidths.date, startY, margin + colWidths.date, startY + rowHeight);
    doc.line(
      margin + colWidths.date + colWidths.day,
      startY,
      margin + colWidths.date + colWidths.day,
      startY + rowHeight
    );
    doc.line(
      margin + colWidths.date + colWidths.day + colWidths.description,
      startY,
      margin + colWidths.date + colWidths.day + colWidths.description,
      startY + rowHeight
    );

    // Inhalt
    doc.text(formatDate(activity.date), margin + 2, yPosition);
    doc.text(getDayName(activity.date), margin + colWidths.date + 2, yPosition);

    // Tätigkeitsbeschreibung mit Zeilenumbruch
    const description = activity.description || '-';
    const lines = doc.splitTextToSize(description, colWidths.description - 4);
    doc.text(lines[0] || '-', margin + colWidths.date + colWidths.day + 2, yPosition);

    const hours = activity.hours > 0 ? activity.hours.toString() : '-';
    doc.text(
      hours,
      margin + colWidths.date + colWidths.day + colWidths.description + 2,
      yPosition
    );

    yPosition += rowHeight;
  }

  // Gesamtstunden
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, yPosition, contentWidth, 8, 'F');
  doc.text('Gesamtstunden:', margin + 2, yPosition + 5);
  doc.text(
    totalHours.toFixed(1),
    margin + colWidths.date + colWidths.day + colWidths.description + 2,
    yPosition + 5
  );

  yPosition += 15;

  // Unterschriften
  yPosition = Math.max(yPosition, pageHeight - 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  const signatureWidth = (contentWidth - 20) / 2;

  // Linke Unterschrift
  doc.line(margin, yPosition, margin + signatureWidth, yPosition);
  doc.text('Datum, Unterschrift Auszubildende/r', margin, yPosition + 5);

  // Rechte Unterschrift
  const rightStart = margin + signatureWidth + 20;
  doc.line(rightStart, yPosition, rightStart + signatureWidth, yPosition);
  doc.text('Datum, Unterschrift Ausbilder/in', rightStart, yPosition + 5);

  // Dateiname erstellen
  const filename = `Berichtsheft_KW${entry.weekNumber}_${entry.year}.pdf`;

  // PDF speichern
  doc.save(filename);
}

export function exportMultipleWeeksToPDF(
  entries: WeekEntry[],
  options: PDFOptions = {}
): void {
  if (entries.length === 0) return;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;

  // Sortiere Einträge nach Jahr und KW
  const sortedEntries = [...entries].sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return a.weekNumber - b.weekNumber;
  });

  sortedEntries.forEach((entry, index) => {
    if (index > 0) {
      doc.addPage();
    }

    let yPosition = margin;

    // Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Ausbildungsnachweis', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    // Firmeninformationen
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    if (options.companyName) {
      doc.text(`Unternehmen: ${options.companyName}`, margin, yPosition);
      yPosition += 6;
    }
    if (options.traineeName) {
      doc.text(`Auszubildende/r: ${options.traineeName}`, margin, yPosition);
      yPosition += 6;
    }
    if (options.traineeYear) {
      doc.text(`Ausbildungsjahr: ${options.traineeYear}`, margin, yPosition);
      yPosition += 6;
    }

    yPosition += 5;

    // Kalenderwoche und Zeitraum
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Kalenderwoche: ${entry.weekNumber}/${entry.year}`, margin, yPosition);
    yPosition += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(
      `Zeitraum: ${formatDate(entry.startDate)} - ${formatDate(entry.endDate)}`,
      margin,
      yPosition
    );
    yPosition += 6;

    doc.text(`Abteilung/Bereich: ${entry.department}`, margin, yPosition);
    yPosition += 10;

    // Tätigkeiten Tabelle
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Ausgeführte Tätigkeiten:', margin, yPosition);
    yPosition += 7;

    // Tabellen-Header
    const colWidths = {
      date: 35,
      day: 25,
      description: contentWidth - 35 - 25 - 20,
      hours: 20,
    };

    doc.setFillColor(240, 240, 240);
    doc.rect(margin, yPosition - 5, contentWidth, 8, 'F');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Datum', margin + 2, yPosition);
    doc.text('Tag', margin + colWidths.date + 2, yPosition);
    doc.text('Tätigkeiten', margin + colWidths.date + colWidths.day + 2, yPosition);
    doc.text(
      'Std.',
      margin + colWidths.date + colWidths.day + colWidths.description + 2,
      yPosition
    );

    yPosition += 8;

    // Tabellen-Inhalt
    doc.setFont('helvetica', 'normal');

    const totalHours = entry.activities.reduce((sum, activity) => sum + activity.hours, 0);

    for (const activity of entry.activities) {
      const rowHeight = 12;

      // Border
      doc.setDrawColor(200, 200, 200);
      doc.rect(margin, yPosition - 4, contentWidth, rowHeight);

      // Vertikale Linien
      doc.line(
        margin + colWidths.date,
        yPosition - 4,
        margin + colWidths.date,
        yPosition - 4 + rowHeight
      );
      doc.line(
        margin + colWidths.date + colWidths.day,
        yPosition - 4,
        margin + colWidths.date + colWidths.day,
        yPosition - 4 + rowHeight
      );
      doc.line(
        margin + colWidths.date + colWidths.day + colWidths.description,
        yPosition - 4,
        margin + colWidths.date + colWidths.day + colWidths.description,
        yPosition - 4 + rowHeight
      );

      // Inhalt
      doc.text(formatDate(activity.date), margin + 2, yPosition);
      doc.text(getDayName(activity.date), margin + colWidths.date + 2, yPosition);

      const description = activity.description || '-';
      const lines = doc.splitTextToSize(description, colWidths.description - 4);
      doc.text(lines[0] || '-', margin + colWidths.date + colWidths.day + 2, yPosition);

      const hours = activity.hours > 0 ? activity.hours.toString() : '-';
      doc.text(
        hours,
        margin + colWidths.date + colWidths.day + colWidths.description + 2,
        yPosition
      );

      yPosition += rowHeight;
    }

    // Gesamtstunden
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, yPosition, contentWidth, 8, 'F');
    doc.text('Gesamtstunden:', margin + 2, yPosition + 5);
    doc.text(
      totalHours.toFixed(1),
      margin + colWidths.date + colWidths.day + colWidths.description + 2,
      yPosition + 5
    );

    yPosition += 15;

    // Unterschriften
    yPosition = Math.max(yPosition, pageHeight - 50);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    const signatureWidth = (contentWidth - 20) / 2;

    doc.line(margin, yPosition, margin + signatureWidth, yPosition);
    doc.text('Datum, Unterschrift Auszubildende/r', margin, yPosition + 5);

    const rightStart = margin + signatureWidth + 20;
    doc.line(rightStart, yPosition, rightStart + signatureWidth, yPosition);
    doc.text('Datum, Unterschrift Ausbilder/in', rightStart, yPosition + 5);
  });

  // Dateiname für mehrere Wochen
  const firstEntry = sortedEntries[0];
  const lastEntry = sortedEntries[sortedEntries.length - 1];
  const filename = `Berichtsheft_KW${firstEntry.weekNumber}-${lastEntry.weekNumber}_${firstEntry.year}.pdf`;

  doc.save(filename);
}
