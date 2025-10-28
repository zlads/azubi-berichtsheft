export interface WeekEntry {
  id: string;
  year: number;
  weekNumber: number;
  startDate: string;
  endDate: string;
  department: string;
  activities: DayActivity[];
}

export interface DayActivity {
  date: string;
  description: string;
  hours: number;
}

export type ViewMode = 'list' | 'form' | 'print';
