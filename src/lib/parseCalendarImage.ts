import { parseManualEvents } from './utils';
import type { FixedEvent } from '@/types/planner';

export async function parseCalendarImage(file: File): Promise<FixedEvent[]> {
  const Tesseract = await import('tesseract.js');
  const { data } = await Tesseract.recognize(file, 'eng');
  const text = data.text.trim();

  if (!text) return [];

  return parseManualEvents(text);
}
