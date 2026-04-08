'use client';

import { useState, useEffect } from 'react';
import { usePlanner } from '@/components/planner/PlannerContext';
import { CATEGORIES, DAY_LABELS, TIMELINE_START_HOUR, TIMELINE_END_HOUR, HOUR_HEIGHT_PX } from '@/lib/constants';
import { formatHour, getCurrentDayOfWeek, getWeekDates } from '@/lib/utils';

export default function WeeklyView() {
  const { calendarInput, tasks } = usePlanner();
  const [today, setToday] = useState(0);
  const [weekDates, setWeekDates] = useState<string[]>(Array(7).fill(''));

  useEffect(() => {
    setToday(getCurrentDayOfWeek());
    setWeekDates(getWeekDates());
  }, []);
  const hours = Array.from(
    { length: TIMELINE_END_HOUR - TIMELINE_START_HOUR },
    (_, i) => TIMELINE_START_HOUR + i
  );

  return (
    <div className="space-y-4 py-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Weekly View</h1>
        <p className="mt-1 text-sm text-gray-500">Your week at a glance.</p>
      </div>

      {/* Calendar screenshot reference */}
      {calendarInput.imageUrl && (
        <details className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-800">
            Your calendar screenshot (reference)
          </summary>
          <div className="border-t border-gray-100 p-4">
            <img
              src={calendarInput.imageUrl}
              alt="Calendar screenshot"
              className="max-h-80 rounded-xl border border-gray-200 object-contain"
            />
          </div>
        </details>
      )}

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="min-w-[800px]">
          {/* Day headers */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-gray-200">
            <div className="p-2" />
            {DAY_LABELS.map((label, i) => (
              <div
                key={label}
                className={`p-2 text-center text-xs font-semibold ${
                  i === today ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500'
                }`}
              >
                <div>{label}</div>
                <div className="text-[10px] text-gray-400">{weekDates[i]}</div>
              </div>
            ))}
          </div>

          {/* Time grid */}
          <div className="relative grid grid-cols-[60px_repeat(7,1fr)]">
            {/* Hour labels */}
            <div>
              {hours.map((h) => (
                <div
                  key={h}
                  className="flex items-start justify-end pr-2 text-[10px] text-gray-400"
                  style={{ height: HOUR_HEIGHT_PX }}
                >
                  {formatHour(h)}
                </div>
              ))}
            </div>

            {/* Day columns */}
            {DAY_LABELS.map((_, dayIdx) => (
              <div
                key={dayIdx}
                className={`relative border-l border-gray-100 ${
                  dayIdx === today ? 'bg-indigo-50/30' : ''
                }`}
                style={{ height: hours.length * HOUR_HEIGHT_PX }}
              >
                {/* Hour lines */}
                {hours.map((h) => (
                  <div
                    key={h}
                    className="absolute left-0 right-0 border-t border-gray-100"
                    style={{ top: (h - TIMELINE_START_HOUR) * HOUR_HEIGHT_PX }}
                  />
                ))}

                {/* Fixed events */}
                {calendarInput.parsedEvents
                  .filter((e) => e.dayOfWeek === dayIdx)
                  .map((evt) => {
                    const top = (evt.startHour - TIMELINE_START_HOUR) * HOUR_HEIGHT_PX;
                    const height = (evt.endHour - evt.startHour) * HOUR_HEIGHT_PX;
                    return (
                      <div
                        key={evt.id}
                        className="absolute left-1 right-1 overflow-hidden rounded-md border border-indigo-200 bg-indigo-50 px-1.5 py-1 text-[10px] font-medium text-indigo-700"
                        style={{ top, height, minHeight: 20 }}
                      >
                        {evt.title}
                      </div>
                    );
                  })}

                {/* Scheduled tasks */}
                {tasks
                  .filter(
                    (t) =>
                      t.scheduledDay === dayIdx &&
                      t.scheduledStart !== undefined
                  )
                  .map((task) => {
                    const cat = CATEGORIES.find((c) => c.id === task.categoryId);
                    const top =
                      (task.scheduledStart! - TIMELINE_START_HOUR) * HOUR_HEIGHT_PX;
                    const height =
                      ((task.scheduledEnd || task.scheduledStart! + 1) -
                        task.scheduledStart!) *
                      HOUR_HEIGHT_PX;
                    return (
                      <div
                        key={task.id}
                        className="absolute left-1 right-1 overflow-hidden rounded-md border px-1.5 py-1 text-[10px] font-medium"
                        style={{
                          top,
                          height,
                          minHeight: 20,
                          backgroundColor: `${cat?.color}15`,
                          borderColor: `${cat?.color}40`,
                          color: cat?.color,
                        }}
                      >
                        {task.text || '(untitled)'}
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Unscheduled tasks */}
      {tasks.filter((t) => t.scheduledDay === undefined).length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Unscheduled Tasks
          </h3>
          <div className="flex flex-wrap gap-2">
            {tasks
              .filter((t) => t.scheduledDay === undefined)
              .map((task) => {
                const cat = CATEGORIES.find((c) => c.id === task.categoryId);
                return (
                  <div
                    key={task.id}
                    className="rounded-lg border px-3 py-1.5 text-xs font-medium"
                    style={{
                      borderColor: `${cat?.color}40`,
                      color: cat?.color,
                      backgroundColor: `${cat?.color}10`,
                    }}
                  >
                    {task.text || '(untitled)'}
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
