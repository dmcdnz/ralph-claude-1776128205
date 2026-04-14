import { useTodoStore } from '../store';

interface Props {
  onMobileMenuToggle: () => void;
  mobileMenuOpen: boolean;
}

export function Header({ onMobileMenuToggle, mobileMenuOpen }: Props) {
  const lists = useTodoStore((s) => s.lists);
  const activeSidebarListId = useTodoStore((s) => s.activeSidebarListId);
  const tasks = useTodoStore((s) => s.tasks);

  const currentList = activeSidebarListId !== 'all'
    ? lists.find((l) => l.id === activeSidebarListId)
    : null;

  const listTasks = activeSidebarListId === 'all'
    ? tasks
    : tasks.filter((t) => t.listId === activeSidebarListId);

  const active = listTasks.filter((t) => !t.completed).length;
  const total = listTasks.length;

  const title = currentList?.name ?? 'All Tasks';
  const color = currentList?.color;

  return (
    <header className="flex items-center gap-3 px-4 py-4 border-b border-gray-100 bg-white shrink-0">
      {/* Mobile menu button */}
      <button
        onClick={onMobileMenuToggle}
        className="md:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? (
          <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        )}
      </button>

      {color && <span className="w-3 h-3 rounded-full shrink-0 hidden sm:block" style={{ backgroundColor: color }} />}

      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-bold text-gray-900 truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-1 text-sm text-gray-400 shrink-0">
        <span className="font-semibold text-gray-700">{active}</span>
        <span>/ {total} remaining</span>
      </div>
    </header>
  );
}
