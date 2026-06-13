import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import { useTasks } from '@/src/hooks/useTasks';

import { DashboardHeader, StatsCard, TodayOverview } from './DashboardWidgets';

export function DashboardScreen() {
  const { tasks, isLoading } = useTasks();

  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const open = total - completed;

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <DashboardHeader />
      <View style={styles.statsRow}>
        <StatsCard label="Open" value={open} />
        <StatsCard label="Done" value={completed} />
        <StatsCard label="Total" value={total} />
      </View>
      <TodayOverview tasks={tasks} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
});
