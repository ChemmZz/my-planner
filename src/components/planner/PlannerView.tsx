'use client';

import { useState, useEffect } from 'react';
import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import { usePlanner } from '@/components/planner/PlannerContext';
import { CATEGORIES, CATEGORY_GROUPS, DAY_LABELS, TIMELINE_START_HOUR, TIMELINE_END_HOUR } from '@/lib/constants';
import { formatHour, getCurrentDayOfWeek, getWeekDates } from '@/lib/utils';
import DraggableTask from './DraggableTask';
import DroppableWeekSlot from './DroppableWeekSlot';

export default function PlannerView() {
  const { tasks, calendarInput, scheduleTask, toggleTask } = usePlanner();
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

  const unscheduled = tasks.filter((t) => t.scheduledDay === undefined);
  const scheduled = tasks.filter((t) => t.scheduledDay !== undefined);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const slotId = over.id as string;
    const match = slotId.match(/^slot-(\d+)-(\d+)$/);
    if (!match) return;

    const day = parseInt(match[1]);
    const hour = parseInt(match[2]);
    scheduleTask(active.id as string, day, hour, hour + 1);
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="space-y-4 py-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Drag & Drop Planner
            <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-600">
              beta
            </span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Drag tasks onto the grid. Already-placed tasks can be moved to a new slot.
          </p>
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

        <div className="flex gap-4">
          {/* Left: unscheduled tasks */}
          <div className="w-64 flex-shrink-0 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Tasks
            </h3>
            {unscheduled.length === 0 ? (
              <p className="text-xs text-gray-400">All tasks are scheduled!</p>
            ) : (
              <div className="space-y-2">
                {CATEGORY_GROUPS.map((group) => {
                  const groupCats = CATEGORIES.filter((c) => c.group === group);
                  const groupTasks = unscheduled.filter((t) =>
                    groupCats.some((c) => c.id === t.categoryId)
                  );
                  if (groupTasks.length === 0) return null;
                  return (
                    <div key={group} className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase text-gray-400">{group}</p>
                      {groupTasks.map((task) => (
                        <DraggableTask
                          key={task.id}
                          task={task}
                          onToggleDone={() => toggleTask(task.id)}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: weekly grid */}
          <div className="flex-1 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="min-w-[700px]">
              {/* Day headers */}
              <div className="grid grid-cols-[50px_repeat(7,1fr)] border-b border-gray-200">
                <div className="p-2" />
                {DAY_LABELS.map((label, i) => (
                  <div
                    key={label}
                    className={`p-2 text-center text-[10px] font-semibold ${
                      i === today ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500'
                    }`}
                  >
                    <div>{label}</div>
                    <div className="text-[9px] text-gray-400">{weekDates[i]}</div>
                  </div>
                ))}
              </div>

              {/* Grid body */}
              <div className="grid grid-cols-[50px_repeat(7,1fr)]">
                {/* Hour labels */}
                <div>
                  {hours.map((h) => (
                    <div
                      key={h}
                      className="flex items-start justify-end pr-1 text-[9px] text-gray-400"
                      style={{ height: 80 }}
                    >
                      {formatHour(h)}
                    </div>
                  ))}
                </div>

                {/* Day columns */}
                {DAY_LABELS.map((_, dayIdx) => (
                  <div
                    key={dayIdx}
                    className={`border-l border-gray-100 ${
                      dayIdx === today ? 'bg-indigo-50/30' : ''
                    }`}
                  >
                    {hours.map((h) => {
                      const slotTasks = scheduled.filter(
                        (t) => t.scheduledDay === dayIdx && t.scheduledStart === h
                      );
                      const slotEvents = calendarInput.parsedEvents.filter(
                        (e) => e.dayOfWeek === dayIdx && Math.floor(e.startHour) === h
                      );

                      return (
                        <DroppableWeekSlot key={h} day={dayIdx} hour={h}>
                          {slotEvents.map((evt) => (
                            <div
                              key={evt.id}
                              className="mx-0.5 mt-0.5 overflow-hidden rounded border border-indigo-200 bg-indigo-50 px-1 py-0.5 text-[9px] font-medium text-indigo-700"
                            >
                              {evt.title}
                            </div>
                          ))}
                          {/* Scheduled tasks are draggable so they can be moved */}
                          {slotTasks.map((task) => (
                            <DraggableTask
                              key={task.id}
                              task={task}
                              compact
                              onToggleDone={() => toggleTask(task.id)}
                            />
                          ))}
                        </DroppableWeekSlot>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DndContext>
  );
}
