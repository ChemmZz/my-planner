'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import TimerCircle from './TimerCircle';
import TimerControls from './TimerControls';
import TaskPicker from './TaskPicker';

export default function PomodoroView() {
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0); // seconds elapsed in current phase
  const [workElapsed, setWorkElapsed] = useState(0); // total work seconds this session
  const [breakDuration, setBreakDuration] = useState(0); // calculated break time
  const [sessionCount, setSessionCount] = useState(1);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const accumulatedRef = useRef(0); // accumulated seconds before last pause

  // Tick every 250ms when running
  useEffect(() => {
    if (!isRunning) return;

    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const current = accumulatedRef.current + Math.round((now - startTimeRef.current!) / 1000);

      if (mode === 'break' && current >= breakDuration) {
        // Break over
        clearInterval(interval);
        setIsRunning(false);
        setMode('work');
        setElapsed(0);
        setWorkElapsed(0);
        setBreakDuration(0);
        accumulatedRef.current = 0;
        startTimeRef.current = null;
        setSessionCount((s) => s + 1);
      } else {
        setElapsed(current);
        if (mode === 'work') {
          setWorkElapsed(current);
        }
      }
    }, 250);

    return () => clearInterval(interval);
  }, [isRunning, mode, breakDuration]);

  const handleStart = useCallback(() => {
    startTimeRef.current = Date.now();
    setIsRunning(true);
  }, []);

  const handlePause = useCallback(() => {
    setIsRunning(false);
    accumulatedRef.current = elapsed;
    startTimeRef.current = null;
  }, [elapsed]);

  const handleFinishWork = useCallback(() => {
    setIsRunning(false);
    const brkTime = Math.ceil(workElapsed * 0.2);
    setBreakDuration(brkTime);
    setMode('break');
    setElapsed(0);
    accumulatedRef.current = 0;
    startTimeRef.current = null;
  }, [workElapsed]);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    setMode('work');
    setElapsed(0);
    setWorkElapsed(0);
    setBreakDuration(0);
    accumulatedRef.current = 0;
    startTimeRef.current = null;
  }, []);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-8 py-12">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Deep Focus Timer</h1>
        <p className="mt-1 text-sm text-gray-500">
          Work as long as you need. Break = 20% of your focus time.
        </p>
      </div>

      <TimerCircle
        elapsed={elapsed}
        totalBreak={mode === 'break' ? breakDuration : undefined}
        mode={mode}
      />

      <TimerControls
        isRunning={isRunning}
        mode={mode}
        workElapsed={workElapsed}
        onStart={handleStart}
        onPause={handlePause}
        onFinishWork={handleFinishWork}
        onReset={handleReset}
        sessionCount={sessionCount}
      />

      <div className="w-full max-w-xs">
        <TaskPicker selectedTaskId={selectedTaskId} onSelect={setSelectedTaskId} />
      </div>
    </div>
  );
}
