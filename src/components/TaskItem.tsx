import { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format, parseISO, isPast, isToday } from 'date-fns';
import type { Task, Priority } from '../types';
import { useTodoStore } from '../store';
import { PriorityBadge, PRIORITY_DOT_COLORS } from './PriorityBadge';

const PRIORITY_OPTIONS: Priority[] = ['low', 'medium', 'high', 'urgent'];

interface Props {
  task: Task;
}

export function TaskItem({ task }: Props) {
  const toggleTask = useTodoStore((s) => s.toggleTask);
  const updateTask = useTodoStore((s) => s.updateTask);
  const deleteTask = useTodoStore((s) => s.deleteTask);

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description);
  const [editPriority, setEditPriority] = useState<Priority>(task.priority);
  const [editDueDate, setEditDueDate] = useState(task.dueDate ?? '');
  const titleInputRef = useRef<HTMLInputElement>(null);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  useEffect(() => {
    if (editing) titleInputRef.current?.focus();
  }, [editing]);

  const saveEdit = () => {
    if (!editTitle.trim()) return;
    updateTask(task.id, {
      title: editTitle.trim(),
      description: editDesc.trim(),
      priority: editPriority,
      dueDate: editDueDate || null,
    });
    setEditing(false);
  };

  const cancelEdit = () => {
    setEditTitle(task.title);
    setEditDesc(task.description);
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate ?? '');
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit(); }
    if (e.key === 'Escape') cancelEdit();
  };

  const handleCheckboxKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === ' ') { e.preventDefault(); toggleTask(task.id); }
    if (e.key === 'Delete' || e.key === 'Backspace') deleteTask(task.id);
  };

  const dueDateLabel = (() => {
    if (!task.dueDate) return null;
    const date = parseISO(task.dueDate);
    if (isToday(date)) return { text: 'Today', urgent: true };
    if (isPast(date)) return { text: format(date, 'MMM d'), urgent: true };
    return { text: format(date, 'MMM d'), urgent: false };
  })();

  const priorityDot = PRIORITY_DOT_COLORS[task.priority];

  if (editing) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-white rounded-2xl border-2 border-violet-300 shadow-sm p-4 space-y-3"
      >
        <input
          ref={titleInputRef}
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full text-sm font-medium focus:outline-none"
          placeholder="Task title…"
        />
        <textarea
          value={editDesc}
          onChange={(e) => setEditDesc(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') cancelEdit(); }}
          placeholder="Description…"
          rows={2}
          className="w-full text-sm text-gray-600 focus:outline-none resize-none"
        />
        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
          <select
            value={editPriority}
            onChange={(e) => setEditPriority(e.target.value as Priority)}
            className="text-xs px-2 py-1 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-400 cursor-pointer"
          >
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
            ))}
          </select>
          <input
            type="date"
            value={editDueDate}
            onChange={(e) => setEditDueDate(e.target.value)}
            className="text-xs px-2 py-1 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-400 cursor-pointer"
          />
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={cancelEdit} className="text-sm px-3 py-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">Cancel</button>
          <button onClick={saveEdit} disabled={!editTitle.trim()} className="text-sm px-3 py-1.5 rounded-lg bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-40 transition-colors">Save</button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all flex items-start gap-3 px-4 py-3.5
        ${task.completed ? 'opacity-60' : ''}`}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="mt-0.5 text-gray-200 hover:text-gray-400 cursor-grab active:cursor-grabbing shrink-0 transition-colors opacity-0 group-hover:opacity-100"
        tabIndex={-1}
        aria-label="Drag to reorder"
      >
        <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
          <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z" />
        </svg>
      </button>

      {/* Checkbox */}
      <button
        onClick={() => toggleTask(task.id)}
        onKeyDown={handleCheckboxKeyDown}
        tabIndex={0}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        className="mt-0.5 shrink-0 focus:outline-none focus:ring-2 focus:ring-violet-400 rounded-full"
      >
        <span
          className={`flex items-center justify-center w-5 h-5 rounded-full border-2 transition-all
            ${task.completed
              ? 'bg-violet-600 border-violet-600'
              : 'border-gray-300 hover:border-violet-400'
            }`}
        >
          {task.completed && (
            <svg className="w-3 h-3 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          )}
        </span>
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2 flex-wrap">
          <span className={`text-sm font-medium leading-5 ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {task.title}
          </span>
          <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${priorityDot}`} title={task.priority} />
        </div>
        {task.description && (
          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed line-clamp-2">{task.description}</p>
        )}
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <PriorityBadge priority={task.priority} />
          {dueDateLabel && (
            <span className={`text-xs flex items-center gap-1 ${dueDateLabel.urgent ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
              <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
              {dueDateLabel.text}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5">
        <button
          onClick={() => setEditing(true)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 transition-colors"
          title="Edit"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
        </button>
        <button
          onClick={() => deleteTask(task.id)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          title="Delete (Del)"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}
