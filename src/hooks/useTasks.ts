import { useCallback, useEffect, useState } from 'react';

import { createTask, deleteTask, getAllTasks, updateTask } from '@/src/services/storage';
import type { CreateTaskInput, Task, UpdateTaskInput } from '@/src/types/task';

/**
 * Shared hook that connects task storage to React screens.
 */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      setTasks(await getAllTasks());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addTask = useCallback(
    async (input: CreateTaskInput) => {
      const task = await createTask(input);
      setTasks((current) => [task, ...current]);
      return task;
    },
    [],
  );

  const editTask = useCallback(async (id: string, input: UpdateTaskInput) => {
    const updated = await updateTask(id, input);
    if (!updated) return null;
    setTasks((current) => current.map((task) => (task.id === id ? updated : task)));
    return updated;
  }, []);

  const removeTask = useCallback(async (id: string) => {
    await deleteTask(id);
    setTasks((current) => current.filter((task) => task.id !== id));
  }, []);

  return {
    tasks,
    isLoading,
    refresh,
    addTask,
    editTask,
    removeTask,
  };
}
