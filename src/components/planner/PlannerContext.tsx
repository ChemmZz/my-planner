'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type {
  CalendarInput,
  DeadlineType,
  EventType,
  FixedEvent,
  HabitItem,
  TaskCategoryId,
  TaskItem,
} from '@/types/planner';
import { DEFAULT_HABITS } from '@/lib/constants';
import { generateId } from '@/lib/utils';

// Timer state stored as timestamps so it survives tab switches
export interface TimerState {
  mode: 'work' | 'break';
  isRunning: boolean;
  startedAt: number | null;     // Date.now() when current run started
  accumulated: number;           // seconds accumulated before last pause
  workElapsed: number;           // total work seconds (for break calc)
  breakDuration: number;         // computed break seconds
  sessionCount: number;
  selectedTaskId: string | null;
}

interface PlannerActions {
  setCalendarMode: (mode: 'image' | 'text') => void;
  setCalendarImage: (blobUrl: string) => void;
  setCalendarText: (text: string) => void;
  setParsedEvents: (events: FixedEvent[]) => void;

  toggleHabit: (id: string) => void;

  addTask: (categoryId: TaskCategoryId, text: string) => void;
  removeTask: (id: string) => void;
  toggleTask: (id: string) => void;
  updateTaskText: (id: string, text: string) => void;
  setTaskDeadline: (id: string, type: DeadlineType, date?: string) => void;
  setTaskEventType: (id: string, eventType: EventType | undefined) => void;
  setTaskNote: (id: string, note: string) => void;

  scheduleTask: (id: string, day: number, startHour: number, endHour: number) => void;
  unscheduleTask: (id: string) => void;

  completeWizard: () => void;
  resetDay: () => void;

  // Timer
  timerStart: () => void;
  timerPause: () => void;
  timerFinishWork: () => void;
  timerReset: () => void;
  timerSetTask: (id: string | null) => void;
}

interface PlannerContextValue extends PlannerActions {
  calendarInput: CalendarInput;
  habits: HabitItem[];
  tasks: TaskItem[];
  wizardComplete: boolean;
  timer: TimerState;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider');
  return ctx;
}

const INITIAL_CALENDAR: CalendarInput = {
  mode: 'text',
  rawText: '',
  parsedEvents: [],
};

const INITIAL_TIMER: TimerState = {
  mode: 'work',
  isRunning: false,
  startedAt: null,
  accumulated: 0,
  workElapsed: 0,
  breakDuration: 0,
  sessionCount: 1,
  selectedTaskId: null,
};

export default function PlannerProvider({ children }: { children: ReactNode }) {
  const [calendarInput, setCalendarInput] = useState<CalendarInput>(INITIAL_CALENDAR);
  const [habits, setHabits] = useState<HabitItem[]>(
    DEFAULT_HABITS.map((h) => ({ ...h }))
  );
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [wizardComplete, setWizardComplete] = useState(false);
  const [timer, setTimer] = useState<TimerState>(INITIAL_TIMER);

  // Calendar
  const setCalendarMode = useCallback((mode: 'image' | 'text') => {
    setCalendarInput((prev) => ({ ...prev, mode }));
  }, []);
  const setCalendarImage = useCallback((blobUrl: string) => {
    setCalendarInput((prev) => ({ ...prev, imageUrl: blobUrl }));
  }, []);
  const setCalendarText = useCallback((text: string) => {
    setCalendarInput((prev) => ({ ...prev, rawText: text }));
  }, []);
  const setParsedEvents = useCallback((events: FixedEvent[]) => {
    setCalendarInput((prev) => ({ ...prev, parsedEvents: events }));
  }, []);

  // Habits
  const toggleHabit = useCallback((id: string) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, checked: !h.checked } : h))
    );
  }, []);

  // Tasks
  const addTask = useCallback((categoryId: TaskCategoryId, text: string) => {
    const task: TaskItem = {
      id: generateId(),
      categoryId,
      text,
      done: false,
      deadlineType: 'none',
    };
    setTasks((prev) => [...prev, task]);
  }, []);

  const removeTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }, []);

  const updateTaskText = useCallback((id: string, text: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text } : t))
    );
  }, []);

  const setTaskDeadline = useCallback(
    (id: string, type: DeadlineType, date?: string) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, deadlineType: type, deadlineDate: type === 'none' ? undefined : date }
            : t
        )
      );
    },
    []
  );

  const setTaskEventType = useCallback(
    (id: string, eventType: EventType | undefined) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, eventType } : t))
      );
    },
    []
  );

  const setTaskNote = useCallback((id: string, note: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, note } : t))
    );
  }, []);

  // Scheduling
  const scheduleTask = useCallback(
    (id: string, day: number, startHour: number, endHour: number) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, scheduledDay: day, scheduledStart: startHour, scheduledEnd: endHour }
            : t
        )
      );
    },
    []
  );

  const unscheduleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, scheduledDay: undefined, scheduledStart: undefined, scheduledEnd: undefined }
          : t
      )
    );
  }, []);

  // Wizard
  const completeWizard = useCallback(() => setWizardComplete(true), []);
  const resetDay = useCallback(() => {
    setCalendarInput(INITIAL_CALENDAR);
    setHabits(DEFAULT_HABITS.map((h) => ({ ...h })));
    setTasks([]);
    setWizardComplete(false);
  }, []);

  // Timer actions — store timestamps so elapsed can be recomputed on any tab
  const timerStart = useCallback(() => {
    setTimer((prev) => ({
      ...prev,
      isRunning: true,
      startedAt: Date.now(),
    }));
  }, []);

  const timerPause = useCallback(() => {
    setTimer((prev) => {
      const now = Date.now();
      const runSecs = prev.startedAt
        ? Math.round((now - prev.startedAt) / 1000)
        : 0;
      const newAccumulated = prev.accumulated + runSecs;
      return {
        ...prev,
        isRunning: false,
        startedAt: null,
        accumulated: newAccumulated,
        workElapsed: prev.mode === 'work' ? newAccumulated : prev.workElapsed,
      };
    });
  }, []);

  const timerFinishWork = useCallback(() => {
    setTimer((prev) => {
      const now = Date.now();
      const runSecs = prev.startedAt
        ? Math.round((now - prev.startedAt) / 1000)
        : 0;
      const totalWork = prev.accumulated + runSecs;
      return {
        ...prev,
        mode: 'break',
        isRunning: false,
        startedAt: null,
        accumulated: 0,
        workElapsed: totalWork,
        breakDuration: Math.ceil(totalWork * 0.2),
      };
    });
  }, []);

  const timerReset = useCallback(() => {
    setTimer((prev) => ({
      ...INITIAL_TIMER,
      sessionCount: prev.sessionCount,
      selectedTaskId: prev.selectedTaskId,
    }));
  }, []);

  const timerSetTask = useCallback((id: string | null) => {
    setTimer((prev) => ({ ...prev, selectedTaskId: id }));
  }, []);

  return (
    <PlannerContext.Provider
      value={{
        calendarInput,
        habits,
        tasks,
        wizardComplete,
        timer,
        setCalendarMode,
        setCalendarImage,
        setCalendarText,
        setParsedEvents,
        toggleHabit,
        addTask,
        removeTask,
        toggleTask,
        updateTaskText,
        setTaskDeadline,
        setTaskEventType,
        setTaskNote,
        scheduleTask,
        unscheduleTask,
        completeWizard,
        resetDay,
        timerStart,
        timerPause,
        timerFinishWork,
        timerReset,
        timerSetTask,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
}
