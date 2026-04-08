export type TaskCategoryId =
  | 'class-se'
  | 'class-bds'
  | 'class-pe'
  | 'work-gradlounge'
  | 'work-demography'
  | 'personal-study'
  | 'job-application'
  | 'other';

export interface TaskCategory {
  id: TaskCategoryId;
  group: 'Classes' | 'Work' | 'Personal Study' | 'Job Application' | 'Other';
  label: string;
  color: string;
}

export interface FixedEvent {
  id: string;
  title: string;
  startHour: number;
  endHour: number;
  dayOfWeek: number; // 0=Mon .. 6=Sun
}

export interface HabitItem {
  id: string;
  label: string;
  checked: boolean;
}

export type DeadlineType = 'none' | 'soft' | 'hard';

export type EventType = 'productive' | 'social' | 'flexible';

export interface TaskItem {
  id: string;
  categoryId: TaskCategoryId;
  text: string;
  done: boolean;
  deadlineType: DeadlineType;
  deadlineDate?: string;
  eventType?: EventType;
  note?: string;
  scheduledDay?: number;
  scheduledStart?: number;
  scheduledEnd?: number;
}

export type WizardStep = 1 | 2 | 3;

export interface CalendarInput {
  mode: 'image' | 'text';
  imageUrl?: string;
  rawText?: string;
  parsedEvents: FixedEvent[];
}

export interface PlannerState {
  calendarInput: CalendarInput;
  habits: HabitItem[];
  tasks: TaskItem[];
  wizardComplete: boolean;
}
