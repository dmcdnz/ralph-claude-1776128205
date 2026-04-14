import { useState } from 'react';
import { useTodoStore } from '../store';
import type { TaskList } from '../types';

const LIST_COLORS = [
  '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b',
  '#ef4444', '#ec4899', '#06b6d4', '#84cc16',
];

interface NewListFormProps {
  onClose: () => void;
}

function NewListForm({ onClose }: NewListFormProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(LIST_COLORS[0]);
  const addList = useTodoStore((s) => s.addList);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addList(name.trim(), color);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="p-3 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3">
      <input
        autoFocus
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="List name…"
        className="w-full text-sm px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400"
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      />
      <div className="flex gap-1.5 flex-wrap">
        {LIST_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setColor(c)}
            className="w-5 h-5 rounded-full transition-transform hover:scale-110"
            style={{ backgroundColor: c, outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: '2px' }}
          />
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!name.trim()}
          className="flex-1 text-sm py-1.5 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-40 transition-colors"
        >
          Add
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex-1 text-sm py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

interface ListItemProps {
  list: TaskList;
  count: number;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function ListItem({ list, count, isActive, onSelect, onDelete }: ListItemProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all group
        ${isActive
          ? 'bg-violet-50 text-violet-700'
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        }`}
    >
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: list.color }}
      />
      <span className="flex-1 text-sm font-medium truncate">{list.name}</span>
      {hovered && !isActive ? (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="text-gray-400 hover:text-red-500 transition-colors p-0.5 rounded"
          title="Delete list"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      ) : (
        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center
          ${isActive ? 'bg-violet-100 text-violet-700' : 'bg-gray-100 text-gray-500'}`}>
          {count}
        </span>
      )}
    </button>
  );
}

export function Sidebar() {
  const lists = useTodoStore((s) => s.lists);
  const tasks = useTodoStore((s) => s.tasks);
  const activeSidebarListId = useTodoStore((s) => s.activeSidebarListId);
  const setActiveSidebarList = useTodoStore((s) => s.setActiveSidebarList);
  const deleteList = useTodoStore((s) => s.deleteList);
  const [showNewForm, setShowNewForm] = useState(false);

  const sortedLists = [...lists].sort((a, b) => a.order - b.order);

  const countFor = (listId: string) =>
    tasks.filter((t) => t.listId === listId && !t.completed).length;

  const totalActive = tasks.filter((t) => !t.completed).length;

  return (
    <aside className="flex flex-col h-full p-4 gap-1">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-3 py-3 mb-2">
        <div className="w-8 h-8 rounded-xl bg-violet-600 flex items-center justify-center shrink-0">
          <svg className="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <span className="text-base font-bold text-gray-900">Todos</span>
      </div>

      {/* All Tasks */}
      <button
        onClick={() => setActiveSidebarList('all')}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all
          ${activeSidebarListId === 'all'
            ? 'bg-violet-50 text-violet-700'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
      >
        <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-gray-400" />
        <span className="flex-1 text-sm font-medium">All Tasks</span>
        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center
          ${activeSidebarListId === 'all' ? 'bg-violet-100 text-violet-700' : 'bg-gray-100 text-gray-500'}`}>
          {totalActive}
        </span>
      </button>

      <div className="my-2 border-t border-gray-100" />

      {/* Lists */}
      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-1">
        Lists
      </div>

      {sortedLists.map((list) => (
        <ListItem
          key={list.id}
          list={list}
          count={countFor(list.id)}
          isActive={activeSidebarListId === list.id}
          onSelect={() => setActiveSidebarList(list.id)}
          onDelete={() => deleteList(list.id)}
        />
      ))}

      {showNewForm ? (
        <NewListForm onClose={() => setShowNewForm(false)} />
      ) : (
        <button
          onClick={() => setShowNewForm(true)}
          className="flex items-center gap-2 px-3 py-2 mt-1 rounded-xl text-sm text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-all"
        >
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          New list
        </button>
      )}
    </aside>
  );
}
