import { Pressable, StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import type { Task } from '@/src/types/task';

type TaskItemProps = {
  task: Task;
  onToggle: (id: string, completed: boolean) => void;
};

export function TaskItem({ task, onToggle }: TaskItemProps) {
  return (
    <Pressable onPress={() => onToggle(task.id, !task.completed)}>
      <View style={styles.item}>
        <Text style={[styles.title, task.completed && styles.completed]}>
          {task.completed ? '✓ ' : '○ '}
          {task.title}
        </Text>
        {task.notes ? <Text style={styles.notes}>{task.notes}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  completed: {
    opacity: 0.5,
    textDecorationLine: 'line-through',
  },
  notes: {
    marginTop: 4,
    opacity: 0.7,
  },
});
