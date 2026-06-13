import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_CATEGORIES } from '@/src/constants/categories';
import { cancelTaskNotification, scheduleTaskNotification } from '@/src/services/notifications/taskNotifications';
import type { CreateTaskInput, Task, UpdateTaskInput } from '@/src/types/task';

const TASKS_STORAGE_KEY = '@taskflow/tasks';

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function defaultDueDate(): number {
  return Date.now() + 7 * 24 * 60 * 60 * 1000;
}

function normalizeTask(raw: Partial<Task> & { dueDate?: number | string }): Task {
  const now = Date.now();
  let dueDate = now + 7 * 24 * 60 * 60 * 1000;

  if (typeof raw.dueDate === 'number') {
    dueDate = raw.dueDate;
  } else if (typeof raw.dueDate === 'string') {
    dueDate = new Date(raw.dueDate).getTime();
  }

  const categoryId =
    raw.categoryId && DEFAULT_CATEGORIES.some((category) => category.id === raw.categoryId)
      ? raw.categoryId
      : DEFAULT_CATEGORIES[0].id;

  return {
    id: raw.id ?? createId(),
    title: raw.title ?? 'Untitled task',
    notes: raw.notes,
    completed: raw.completed ?? false,
    priority: raw.priority ?? 'medium',
    dueDate,
    categoryId,
    notificationId: raw.notificationId,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : now,
  };
}

export async function getAllTasks(): Promise<Task[]> {
  const raw = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw) as Array<Partial<Task> & { dueDate?: number | string }>;
  return parsed.map(normalizeTask);
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const now = Date.now();
  const task: Task = {
    id: createId(),
    title: input.title,
    notes: input.notes,
    completed: false,
    priority: input.priority ?? 'medium',
    dueDate: input.dueDate,
    categoryId: input.categoryId,
    notificationId: input.notificationId,
    createdAt: now,
    updatedAt: now,
  };

  task.notificationId = await scheduleTaskNotification(task.id, task.title, task.dueDate);

  const tasks = await getAllTasks();
  await saveTasks([task, ...tasks]);
  return task;
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<Task | null> {
  const tasks = await getAllTasks();
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return null;

  const previous = tasks[index];
  const updated: Task = {
    ...previous,
    ...input,
    updatedAt: Date.now(),
  };

  if (input.completed && !previous.completed) {
    await cancelTaskNotification(previous.notificationId);
    updated.notificationId = undefined;
  }

  if (
    (input.dueDate !== undefined || input.title !== undefined) &&
    !updated.completed
  ) {
    await cancelTaskNotification(previous.notificationId);
    updated.notificationId = await scheduleTaskNotification(
      updated.id,
      updated.title,
      updated.dueDate,
    );
  }

  tasks[index] = updated;
  await saveTasks(tasks);
  return updated;
}

export async function deleteTask(id: string): Promise<void> {
  const tasks = await getAllTasks();
  const task = tasks.find((item) => item.id === id);
  if (task) {
    await cancelTaskNotification(task.notificationId);
  }
  await saveTasks(tasks.filter((item) => item.id !== id));
}

export async function clearAllTasks(): Promise<void> {
  const tasks = await getAllTasks();
  await Promise.all(tasks.map((task) => cancelTaskNotification(task.notificationId)));
  await AsyncStorage.removeItem(TASKS_STORAGE_KEY);
}

export async function seedSampleTasksIfEmpty(): Promise<Task[]> {
  const existing = await getAllTasks();
  if (existing.length > 0) return existing;

  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  const samples: CreateTaskInput[] = [
    { title: 'Ship radar dashboard', categoryId: 'work', dueDate: now + 2 * day, notes: 'Polish blip interactions.' },
    { title: 'Morning run', categoryId: 'health', dueDate: now + 1 * day },
    { title: 'Read TypeScript patterns', categoryId: 'learning', dueDate: now + 12 * day },
    { title: 'Plan weekend trip', categoryId: 'personal', dueDate: now + 25 * day },
    { title: 'Quarterly review deck', categoryId: 'work', dueDate: now + 45 * day },
    { title: 'Renew passport', categoryId: 'personal', dueDate: now + 75 * day },
    { title: 'Stretch routine', categoryId: 'health', dueDate: now + 5 * day },
    { title: 'Expo Router deep dive', categoryId: 'learning', dueDate: now + 18 * day },
  ];

  for (const sample of samples) {
    await createTask(sample);
  }

  return getAllTasks();
}
