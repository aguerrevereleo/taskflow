import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Schedules a local push notification for a task due date.
 * Returns the notification identifier for later cancellation.
 */
export async function scheduleTaskNotification(
  taskId: string,
  title: string,
  dueDate: number,
): Promise<string | undefined> {
  if (dueDate <= Date.now()) return undefined;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Task due',
      body: title,
      data: { taskId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(dueDate),
    },
  });

  return id;
}

export async function cancelTaskNotification(notificationId?: string): Promise<void> {
  if (!notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
