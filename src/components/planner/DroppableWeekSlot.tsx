'use client';

import { useDroppable } from '@dnd-kit/core';
import { formatHour } from '@/lib/utils';

interface DroppableWeekSlotProps {
  day: number;
  hour: number;
  children?: React.ReactNode;
}

export default function DroppableWeekSlot({ day, hour, children }: DroppableWeekSlotProps) {
  const droppableId = `slot-${day}-${hour}`;
  const { isOver, setNodeRef } = useDroppable({ id: droppableId });

  return (
    <div
      ref={setNodeRef}
      className={`relative border-t border-gray-100 transition-colors ${
        isOver ? 'bg-indigo-50' : ''
      }`}
      style={{ height: 80 }}
      title={formatHour(hour)}
    >
      {children}
    </div>
  );
}
