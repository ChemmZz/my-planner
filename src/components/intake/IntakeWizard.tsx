'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePlanner } from '@/components/planner/PlannerContext';
import StepCalendar from './StepCalendar';
import StepHabits from './StepHabits';
import StepTasks from './StepTasks';
import type { WizardStep } from '@/types/planner';

const STEP_LABELS = ['Calendar', 'Habits', 'Tasks'];

export default function IntakeWizard() {
  const [step, setStep] = useState<WizardStep>(1);
  const { completeWizard } = usePlanner();
  const router = useRouter();

  function handleFinish() {
    completeWizard();
    router.push('/checklist');
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 py-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Plan Your Day</h1>
        <p className="mt-1 text-sm text-gray-500">
          Step {step} of 3 — {STEP_LABELS[step - 1]}
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {STEP_LABELS.map((label, i) => {
          const stepNum = (i + 1) as WizardStep;
          const isActive = step === stepNum;
          const isDone = step > stepNum;
          return (
            <div key={label} className="flex items-center gap-2">
              {i > 0 && (
                <div
                  className={`h-0.5 w-8 rounded ${
                    isDone ? 'bg-indigo-400' : 'bg-gray-200'
                  }`}
                />
              )}
              <button
                onClick={() => setStep(stepNum)}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-indigo-500 text-white'
                    : isDone
                      ? 'bg-indigo-100 text-indigo-600'
                      : 'bg-gray-100 text-gray-400'
                }`}
              >
                {isDone ? (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  stepNum
                )}
              </button>
              <span
                className={`text-xs font-medium ${
                  isActive ? 'text-indigo-600' : 'text-gray-400'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Step content */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        {step === 1 && <StepCalendar />}
        {step === 2 && <StepHabits />}
        {step === 3 && <StepTasks />}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setStep((s) => Math.max(1, s - 1) as WizardStep)}
          disabled={step === 1}
          className={`rounded-lg px-5 py-2.5 text-sm font-medium transition-colors ${
            step === 1
              ? 'text-gray-300 cursor-not-allowed'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Back
        </button>

        {step < 3 ? (
          <button
            onClick={() => setStep((s) => Math.min(3, s + 1) as WizardStep)}
            className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-600"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleFinish}
            className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-600"
          >
            Start My Day
          </button>
        )}
      </div>
    </div>
  );
}
