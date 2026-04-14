import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { useTodoStore } from '../store';
import type { Task, Filters } from '../types';
import { TaskItem } from './TaskItem';
import { AddTaskForm } from './AddTaskForm';
import { EmptyState } from './EmptyState';

function applyFilters(tasks: Task[], filters: Filters): Task[] {
  return tasks.filter((t) => {
    if (filters.status === 'active' && t.completed) return false;
    if (filters.status === 'completed' && !t.completed) return false;
    if (filters.priority !== 'all' && t.priority !== filters.priority) return false;
    if (filters.listId !== 'all' && t.listId !== filters.listId) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

interface GroupProps {
  listId: string;
  tasks: Task[];
  showListLabel: boolean;
}

function TaskGroup({ listId, tasks, showListLabel }: GroupProps) {
  const list = useTodoStore((s) => s.lists.find((l) => l.id === listId));
  const reorderTasks = useTodoStore((s) => s.reorderTasks);
  const lists = useTodoStore((s) => s.lists);
  const filters = useTodoStore((s) => s.filters);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const sorted = [...tasks].sort((a, b) => a.order - b.order);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over || active.id === over.id) return;
    const oldIndex = sorted.findIndex((t) => t.id === active.id);
    const newIndex = sorted.findIndex((t) => t.id === over.id);
    const newOrder = arrayMove(sorted, oldIndex, newIndex);
    reorderTasks(listId, newOrder.map((t) => t.id));
  };

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  const isFiltered = filters.status !== 'all' || filters.priority !== 'all' || !!filters.search;

  return (
    <div className="space-y-2">
      {showListLabel && list && (
        <div className="flex items-center gap-2 px-1 pt-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: list.color }} />
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{list.name}</span>
          <span className="text-xs text-gray-400">({tasks.length})</span>
        </div>
      )}

      {tasks.length === 0 ? (
        <EmptyState hasFilters={isFiltered} />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(e) => setActiveId(e.active.id as string)}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={sorted.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {sorted.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          </SortableContext>
          <DragOverlay>
            {activeTask && (
              <div className="drag-overlay">
                <TaskItem task={activeTask} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      )}

      {!isFiltered && (
        <AddTaskInline listId={listId} lists={lists.filter((l) => l.id === listId)} />
      )}
    </div>
  );
}

function AddTaskInline({ listId, lists }: { listId: string; lists: { id: string; name: string; color: string; order: number }[] }) {
  const [adding, setAdding] = useState(false);

  if (adding) {
    return <AddTaskForm defaultListId={listId} onClose={() => setAdding(false)} lists={lists} />;
  }

  return (
    <button
      onClick={() => setAdding(true)}
      className="w-full flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-dashed border-gray-200 text-sm text-gray-400 hover:text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition-all group"
    >
      <svg className="w-4 h-4 group-hover:text-violet-500 transition-colors" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
      </svg>
      Add task
    </button>
  );
}

export function TaskList() {
  const tasks = useTodoStore((s) => s.tasks);
  const lists = useTodoStore((s) => s.lists);
  const filters = useTodoStore((s) => s.filters);

  const filtered = applyFilters(tasks, filters);
  const showAllLists = filters.listId === 'all';

  if (showAllLists) {
    const sortedLists = [...lists].sort((a, b) => a.order - b.order);
    const hasAnyTasks = filtered.length > 0;
    const isFiltered = filters.status !== 'all' || filters.priority !== 'all' || !!filters.search;

    if (!hasAnyTasks && isFiltered) {
      return (
        <div className="p-4">
          <EmptyState hasFilters={true} />
        </div>
      );
    }

    return (
      <div className="p-4 space-y-6">
        {sortedLists.map((list) => {
          const listTasks = filtered.filter((t) => t.listId === list.id);
          if (isFiltered && listTasks.length === 0) return null;
          return (
            <TaskGroup
              key={list.id}
              listId={list.id}
              tasks={listTasks}
              showListLabel={true}
            />
          );
        })}
      </div>
    );
  }

  const listTasks = filtered.filter((t) => t.listId === filters.listId);
  return (
    <div className="p-4">
      <TaskGroup
        listId={filters.listId as string}
        tasks={listTasks}
        showListLabel={false}
      />
    </div>
  );
}
