import type { TaskCategory, HabitItem } from '@/types/planner';

export const CATEGORIES: TaskCategory[] = [
  { id: 'class-se', group: 'Classes', label: 'Software Engineering', color: '#6366f1' },
  { id: 'class-bds', group: 'Classes', label: 'Build, Design, Ship', color: '#8b5cf6' },
  { id: 'class-pe', group: 'Classes', label: 'Program Eval.', color: '#a78bfa' },
  { id: 'work-gradlounge', group: 'Work', label: 'GradLounge', color: '#f59e0b' },
  { id: 'work-demography', group: 'Work', label: 'Demography Workshop', color: '#f97316' },
  { id: 'personal-study', group: 'Personal Study', label: 'Personal Study', color: '#10b981' },
  { id: 'job-application', group: 'Job Application', label: 'Job Application', color: '#3b82f6' },
  { id: 'other', group: 'Other', label: 'Other', color: '#6b7280' },
];

export const CATEGORY_GROUPS = [...new Set(CATEGORIES.map((c) => c.group))];

export const DEFAULT_HABITS: HabitItem[] = [
  { id: 'habit-gym', label: 'Gym today?', checked: false },
  { id: 'habit-reading', label: 'Reading today?', checked: false },
];

export const TIMELINE_START_HOUR = 7;
export const TIMELINE_END_HOUR = 23;
export const HOUR_HEIGHT_PX = 80;

export const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
