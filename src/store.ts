import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, TaskList, Filters, Priority, FilterStatus } from './types';

interface TodoStore {
  tasks: Task[];
  lists: TaskList[];
  filters: Filters;
  activeSidebarListId: string | 'all';

  // List actions
  addList: (name: string, color: string) => void;
  updateList: (id: string, updates: Partial<Pick<TaskList, 'name' | 'color'>>) => void;
  deleteList: (id: string) => void;
  reorderLists: (ids: string[]) => void;

  // Task actions
  addTask: (listId: string, title: string, description?: string, dueDate?: string | null, priority?: Priority) => void;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  reorderTasks: (listId: string, ids: string[]) => void;

  // Filter actions
  setFilter: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  resetFilters: () => void;

  // Sidebar
  setActiveSidebarList: (id: string | 'all') => void;
}

const DEFAULT_LISTS: TaskList[] = [
  { id: 'personal', name: 'Personal', color: '#8b5cf6', order: 0 },
  { id: 'work', name: 'Work', color: '#3b82f6', order: 1 },
  { id: 'shopping', name: 'Shopping', color: '#10b981', order: 2 },
];

const DEFAULT_TASKS: Task[] = [
  {
    id: 'demo-1',
    listId: 'work',
    title: 'Review Q2 roadmap',
    description: 'Go through the product roadmap and add comments before the team meeting.',
    completed: false,
    priority: 'high',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    order: 0,
  },
  {
    id: 'demo-2',
    listId: 'work',
    title: 'Send weekly update',
    description: '',
    completed: true,
    priority: 'medium',
    dueDate: null,
    createdAt: new Date().toISOString(),
    order: 1,
  },
  {
    id: 'demo-3',
    listId: 'personal',
    title: 'Book dentist appointment',
    description: '',
    completed: false,
    priority: 'low',
    dueDate: null,
    createdAt: new Date().toISOString(),
    order: 0,
  },
  {
    id: 'demo-4',
    listId: 'shopping',
    title: 'Buy groceries',
    description: 'Milk, eggs, bread, coffee, avocados',
    completed: false,
    priority: 'urgent',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    order: 0,
  },
];

const DEFAULT_FILTERS: Filters = {
  status: 'all' as FilterStatus,
  priority: 'all',
  listId: 'all',
  search: '',
};

function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

export const useTodoStore = create<TodoStore>()(
  persist(
    (set) => ({
      tasks: DEFAULT_TASKS,
      lists: DEFAULT_LISTS,
      filters: DEFAULT_FILTERS,
      activeSidebarListId: 'all',

      addList: (name, color) =>
        set((state) => ({
          lists: [
            ...state.lists,
            { id: generateId(), name, color, order: state.lists.length },
          ],
        })),

      updateList: (id, updates) =>
        set((state) => ({
          lists: state.lists.map((l) => (l.id === id ? { ...l, ...updates } : l)),
        })),

      deleteList: (id) =>
        set((state) => ({
          lists: state.lists.filter((l) => l.id !== id),
          tasks: state.tasks.filter((t) => t.listId !== id),
          activeSidebarListId:
            state.activeSidebarListId === id ? 'all' : state.activeSidebarListId,
        })),

      reorderLists: (ids) =>
        set((state) => ({
          lists: ids.map((id, order) => {
            const list = state.lists.find((l) => l.id === id)!;
            return { ...list, order };
          }),
        })),

      addTask: (listId, title, description = '', dueDate = null, priority = 'medium') =>
        set((state) => {
          const listTasks = state.tasks.filter((t) => t.listId === listId);
          return {
            tasks: [
              ...state.tasks,
              {
                id: generateId(),
                listId,
                title,
                description,
                completed: false,
                priority,
                dueDate: dueDate ?? null,
                createdAt: new Date().toISOString(),
                order: listTasks.length,
              },
            ],
          };
        }),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),

      reorderTasks: (listId, ids) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.listId !== listId) return t;
            const order = ids.indexOf(t.id);
            return order === -1 ? t : { ...t, order };
          }),
        })),

      setFilter: (key, value) =>
        set((state) => ({
          filters: { ...state.filters, [key]: value },
        })),

      resetFilters: () =>
        set({ filters: DEFAULT_FILTERS }),

      setActiveSidebarList: (id) =>
        set((state) => ({
          activeSidebarListId: id,
          filters: { ...state.filters, listId: id },
        })),
    }),
    { name: 'todo-app-storage' }
  )
);
