import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import type { Task } from '@/src/types/task';

type StatsCardProps = {
  label: string;
  value: number;
};

export function StatsCard({ label, value }: StatsCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

type TodayOverviewProps = {
  tasks: Task[];
};

export function TodayOverview({ tasks }: TodayOverviewProps) {
  const openTasks = tasks.filter((task) => !task.completed);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Today</Text>
      {openTasks.length === 0 ? (
        <Text style={styles.empty}>No open tasks. You are all caught up.</Text>
      ) : (
        openTasks.slice(0, 3).map((task) => (
          <Text key={task.id} style={styles.taskPreview}>
            • {task.title}
          </Text>
        ))
      )}
    </View>
  );
}

export function DashboardHeader() {
  return (
    <View style={styles.header}>
      <Text style={styles.title}>Dashboard</Text>
      <Text style={styles.subtitle}>Your productivity at a glance</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
    opacity: 0.7,
  },
  section: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  card: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
  },
  label: {
    marginTop: 4,
    opacity: 0.7,
  },
  empty: {
    opacity: 0.7,
  },
  taskPreview: {
    marginBottom: 6,
  },
});
