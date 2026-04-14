export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type FilterStatus = 'all' | 'active' | 'completed';

export interface Task {
  id: string;
  listId: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null; // ISO date string
  createdAt: string;
  order: number;
}

export interface TaskList {
  id: string;
  name: string;
  color: string;
  order: number;
}

export interface Filters {
  status: FilterStatus;
  priority: Priority | 'all';
  listId: string | 'all';
  search: string;
}
