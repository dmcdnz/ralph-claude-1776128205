import { useState, useRef, useEffect } from 'react';
import { useTodoStore } from '../store';
import type { Priority, TaskList } from '../types';

const PRIORITY_OPTIONS: { value: Priority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: 'text-slate-500' },
  { value: 'medium', label: 'Medium', color: 'text-blue-500' },
  { value: 'high', label: 'High', color: 'text-orange-500' },
  { value: 'urgent', label: 'Urgent', color: 'text-red-500' },
];

interface Props {
  defaultListId?: string;
  onClose?: () => void;
  lists: TaskList[];
}

export function AddTaskForm({ defaultListId, onClose, lists }: Props) {
  const addTask = useTodoStore((s) => s.addTask);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [listId, setListId] = useState(defaultListId ?? lists[0]?.id ?? '');
  const [expanded, setExpanded] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (defaultListId) setListId(defaultListId);
  }, [defaultListId]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim() || !listId) return;
    addTask(listId, title.trim(), description.trim(), dueDate || null, priority);
    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority('medium');
    setExpanded(false);
    titleRef.current?.focus();
    onClose?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSubmit();
    if (e.key === 'Escape') onClose?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden task-enter"
    >
      <div className="p-4 space-y-3">
        <input
          ref={titleRef}
          type="text"
          value={title}
          onChange={(e) => { setTitle(e.target.value); if (e.target.value) setExpanded(true); }}
          onFocus={() => setExpanded(true)}
          onKeyDown={handleKeyDown}
          placeholder="Task title…"
          className="w-full text-sm font-medium placeholder-gray-400 focus:outline-none bg-transparent"
        />

        {expanded && (
          <>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)…"
              rows={2}
              className="w-full text-sm text-gray-600 placeholder-gray-400 focus:outline-none resize-none bg-transparent"
            />
            <div className="flex flex-wrap gap-2 pt-1 border-t border-gray-100">
              {/* List selector */}
              <select
                value={listId}
                onChange={(e) => setListId(e.target.value)}
                className="text-xs px-2 py-1 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-gray-50 text-gray-600 cursor-pointer"
              >
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>

              {/* Priority */}
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="text-xs px-2 py-1 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-gray-50 text-gray-600 cursor-pointer"
              >
                {PRIORITY_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>

              {/* Due date */}
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="text-xs px-2 py-1 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-gray-50 text-gray-600 cursor-pointer"
              />
            </div>
          </>
        )}
      </div>

      {expanded && (
        <div className="flex justify-end gap-2 px-4 pb-3">
          <button
            type="button"
            onClick={() => { setExpanded(false); setTitle(''); onClose?.(); }}
            className="text-sm px-3 py-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim()}
            className="text-sm px-4 py-1.5 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-40 transition-colors"
          >
            Add task
          </button>
        </div>
      )}
    </form>
  );
}
