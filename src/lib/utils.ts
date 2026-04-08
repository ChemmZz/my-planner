import type { FixedEvent } from '@/types/planner';

export function generateId(): string {
  return crypto.randomUUID();
}

export function formatHour(h: number): string {
  const hours = Math.floor(h);
  const mins = Math.round((h - hours) * 60);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const display = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  return `${display}:${mins.toString().padStart(2, '0')} ${suffix}`;
}

/** Returns 0=Mon .. 6=Sun for today */
export function getCurrentDayOfWeek(): number {
  const d = new Date().getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  return d === 0 ? 6 : d - 1;
}

/** Returns an array of 7 ISO date strings (Mon–Sun) for the current week */
export function getWeekDates(): string[] {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day; // offset to get Monday
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split('T')[0];
  });
}

/** Best-effort parser: one event per line, e.g. "Class 9-10:30" */
export function parseManualEvents(text: string): FixedEvent[] {
  const lines = text.split('\n').filter((l) => l.trim());
  const today = getCurrentDayOfWeek();

  return lines.map((line) => {
    const timeMatch = line.match(
      /(\d{1,2})(?::(\d{2}))?\s*(?:am|pm)?\s*[-–]\s*(\d{1,2})(?::(\d{2}))?\s*(?:am|pm)?/i
    );

    let startHour = 9;
    let endHour = 10;

    if (timeMatch) {
      const sh = parseInt(timeMatch[1]);
      const sm = parseInt(timeMatch[2] || '0');
      const eh = parseInt(timeMatch[3]);
      const em = parseInt(timeMatch[4] || '0');
      startHour = sh + sm / 60;
      endHour = eh + em / 60;
      if (endHour <= startHour) endHour = startHour + 1;
    }

    const title = line.replace(
      /\d{1,2}(?::\d{2})?\s*(?:am|pm)?\s*[-–]\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)?/i,
      ''
    ).trim() || line.trim();

    return {
      id: generateId(),
      title,
      startHour,
      endHour,
      dayOfWeek: today,
    };
  });
}
