'use client';

import { usePlanner } from '@/components/planner/PlannerContext';

export default function StepHabits() {
  const { habits, toggleHabit } = usePlanner();

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Daily Habits</h2>
      <p className="text-sm text-gray-500">
        Toggle the habits you want to include today.
      </p>

      <div className="grid grid-cols-2 gap-3">
        {habits.map((habit) => (
          <button
            key={habit.id}
            onClick={() => toggleHabit(habit.id)}
            className={`flex items-center gap-3 rounded-xl border-2 px-4 py-4 text-left text-sm font-medium transition-all ${
              habit.checked
                ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            }`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs transition-colors ${
                habit.checked
                  ? 'border-indigo-500 bg-indigo-500 text-white'
                  : 'border-gray-300'
              }`}
            >
              {habit.checked && (
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </span>
            {habit.label}
          </button>
        ))}
      </div>
    </div>
  );
}
