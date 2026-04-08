'use client';

import { useRef, useState } from 'react';
import { usePlanner } from '@/components/planner/PlannerContext';
import { parseManualEvents } from '@/lib/utils';
import { formatHour } from '@/lib/utils';

export default function StepCalendar() {
  const {
    calendarInput,
    setCalendarMode,
    setCalendarImage,
    setCalendarText,
    setParsedEvents,
  } = usePlanner();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setCalendarImage(url);
    setParseError(null);
    setIsParsing(true);

    try {
      const { parseCalendarImage } = await import('@/lib/parseCalendarImage');
      const events = await parseCalendarImage(file);

      if (events.length > 0) {
        setParsedEvents(events);
      } else {
        setParseError('Could not read text from this image. Try a clearer screenshot or type events manually.');
      }
    } catch {
      setParseError('Failed to process image. Try a different screenshot or type events manually.');
    } finally {
      setIsParsing(false);
    }
  }

  function handleTextChange(text: string) {
    setCalendarText(text);
    setParsedEvents(parseManualEvents(text));
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">
        What&apos;s on your calendar today?
      </h2>
      <p className="text-sm text-gray-500">
        Upload a screenshot of your calendar or type your fixed events.
      </p>

      {/* Mode toggle */}
      <div className="flex gap-2">
        {(['text', 'image'] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => setCalendarMode(mode)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              calendarInput.mode === mode
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {mode === 'text' ? 'Type Events' : 'Upload Screenshot'}
          </button>
        ))}
      </div>

      {calendarInput.mode === 'text' ? (
        <div className="space-y-2">
          <textarea
            value={calendarInput.rawText || ''}
            onChange={(e) => handleTextChange(e.target.value)}
            rows={6}
            placeholder={"Class 9-10:30\nMeeting 2-3pm\nGym 5:30-6:30"}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 placeholder-gray-400 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
          />
          {calendarInput.parsedEvents.length > 0 && (
            <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
              Parsed {calendarInput.parsedEvents.length} event(s)
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div
            onClick={() => !isParsing && inputRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed bg-white p-8 text-center transition-colors ${
              isParsing ? 'border-indigo-300' : 'border-gray-300 hover:border-indigo-300'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            {isParsing ? (
              <div className="flex flex-col items-center gap-2">
                <svg className="h-6 w-6 animate-spin text-indigo-500" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <p className="text-sm text-indigo-600 font-medium">Reading your calendar...</p>
                <p className="text-xs text-gray-400">This may take a few seconds</p>
              </div>
            ) : (
              <>
                <svg className="mx-auto mb-2 h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-gray-500">Click to upload a screenshot</p>
                <p className="mt-1 text-xs text-gray-400">OCR will extract events automatically</p>
              </>
            )}
          </div>

          {calendarInput.imageUrl && (
            <img
              src={calendarInput.imageUrl}
              alt="Calendar screenshot"
              className="max-h-64 rounded-xl border border-gray-200 object-contain"
            />
          )}

          {parseError && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-700">
              {parseError}
            </div>
          )}

          {/* Show parsed events */}
          {calendarInput.parsedEvents.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500">
                Found {calendarInput.parsedEvents.length} event(s):
              </p>
              <div className="space-y-1">
                {calendarInput.parsedEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="flex items-center gap-2 rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs text-indigo-700"
                  >
                    <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">{evt.title}</span>
                    <span className="text-indigo-400">
                      {formatHour(evt.startHour)} – {formatHour(evt.endHour)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
