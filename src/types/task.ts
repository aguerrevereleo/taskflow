export type TaskPriority = 'low' | 'medium' | 'high';

export type Task = {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  priority: TaskPriority;
  /** Unix timestamp (ms) when the task is due. */
  dueDate: number;
  /** Maps the task to one of four radar quadrants. */
  categoryId: string;
  /** Expo notification identifier for due-date reminders. */
  notificationId?: string;
  createdAt: number;
  updatedAt: number;
};

export type CreateTaskInput = Pick<Task, 'title' | 'dueDate' | 'categoryId'> &
  Partial<Pick<Task, 'notes' | 'priority' | 'notificationId'>>;

export type UpdateTaskInput = Partial<
  Pick<Task, 'title' | 'notes' | 'completed' | 'priority' | 'dueDate' | 'categoryId' | 'notificationId'>
>;
