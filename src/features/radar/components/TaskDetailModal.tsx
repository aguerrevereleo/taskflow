import { Modal, Pressable, StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import { getCategoryById } from '@/src/constants/categories';
import { formatDueDate } from '@/src/features/radar/utils/radarGeometry';
import type { Task } from '@/src/types/task';

type TaskDetailModalProps = {
  task: Task | null;
  visible: boolean;
  isCompleting: boolean;
  onClose: () => void;
  onComplete: (taskId: string) => void;
};

export function TaskDetailModal({
  task,
  visible,
  isCompleting,
  onClose,
  onComplete,
}: TaskDetailModalProps) {
  if (!task) return null;

  const category = getCategoryById(task.categoryId);

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={[styles.categoryPill, { backgroundColor: category.color }]}>
            <Text style={styles.categoryText}>{category.name}</Text>
          </View>

          <Text style={styles.title}>{task.title}</Text>

          {task.notes ? <Text style={styles.notes}>{task.notes}</Text> : null}

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Due</Text>
            <Text style={styles.metaValue}>{formatDueDate(task.dueDate)}</Text>
          </View>

          <Pressable
            style={[styles.completeButton, { backgroundColor: category.color }, isCompleting && styles.disabled]}
            disabled={isCompleting}
            onPress={() => onComplete(task.id)}>
            <Text style={styles.completeLabel}>{isCompleting ? 'Completing…' : 'Complete Task'}</Text>
          </Pressable>

          <Pressable style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeLabel}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  card: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
  },
  categoryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  notes: {
    fontSize: 16,
    opacity: 0.75,
    marginBottom: 16,
    lineHeight: 22,
  },
  metaRow: {
    marginBottom: 24,
  },
  metaLabel: {
    fontSize: 12,
    opacity: 0.6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  completeButton: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  completeLabel: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.7,
  },
  closeButton: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  closeLabel: {
    fontSize: 16,
    opacity: 0.7,
  },
});
