import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, Line, Path, Text as SvgText, TextPath } from 'react-native-svg';

import { DEFAULT_CATEGORIES } from '@/src/constants/categories';
import { RadarBlip } from '@/src/features/radar/components/RadarBlip';
import { TaskDetailModal } from '@/src/features/radar/components/TaskDetailModal';
import {
  createQuadrantLabelArcPath,
  createRadarLayout,
  layoutBlips,
} from '@/src/features/radar/utils/radarGeometry';
import { seedSampleTasksIfEmpty } from '@/src/services/storage/taskStorage';
import { useTasks } from '@/src/hooks/useTasks';
import type { Task } from '@/src/types/task';

export function RadarScreen() {
  const { width, height } = useWindowDimensions();
  const { tasks, isLoading, editTask, refresh } = useTasks();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [completingIds, setCompletingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    seedSampleTasksIfEmpty().then(() => refresh());
  }, [refresh]);

  const layout = useMemo(() => createRadarLayout(width, height, -24), [width, height]);

  const categoryColors = useMemo(
    () => Object.fromEntries(DEFAULT_CATEGORIES.map((category) => [category.id, category.color])),
    [],
  );

  const blips = useMemo(
    () => layoutBlips(tasks, layout, categoryColors),
    [tasks, layout, categoryColors],
  );

  const handleComplete = useCallback(
    async (taskId: string) => {
      setCompletingIds((current) => new Set(current).add(taskId));

      await new Promise((resolve) => setTimeout(resolve, 450));
      await editTask(taskId, { completed: true });

      setCompletingIds((current) => {
        const next = new Set(current);
        next.delete(taskId);
        return next;
      });
      setSelectedTask(null);
    },
    [editTask],
  );

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Svg width={width} height={height - 80}>
        <Defs>
          {DEFAULT_CATEGORIES.map((category, index) => (
            <Path
              key={category.id}
              id={`quadrant-path-${index + 1}`}
              d={createQuadrantLabelArcPath(layout, index)}
              fill="none"
            />
          ))}
        </Defs>

        {[layout.r1, layout.r2, layout.r3].map((radius) => (
          <Circle
            key={radius}
            cx={layout.cx}
            cy={layout.cy}
            r={radius}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.5}
            fill="none"
          />
        ))}

        <Line
          x1={layout.cx - layout.r3}
          y1={layout.cy}
          x2={layout.cx + layout.r3}
          y2={layout.cy}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={1}
        />
        <Line
          x1={layout.cx}
          y1={layout.cy - layout.r3}
          x2={layout.cx}
          y2={layout.cy + layout.r3}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={1}
        />

        <Circle cx={layout.cx} cy={layout.cy} r={4} fill="rgba(255,255,255,0.85)" />

        {DEFAULT_CATEGORIES.map((category, index) => (
          <SvgText
            key={category.id}
            fill={category.color}
            fontSize={13}
            fontWeight="700"
            letterSpacing={0.8}
            textAnchor="middle">
            <TextPath
              href={`#quadrant-path-${index + 1}`}
              xlinkHref={`#quadrant-path-${index + 1}`}
              startOffset="50%"
              textAnchor="middle">
              {category.name.toUpperCase()}
            </TextPath>
          </SvgText>
        ))}

        {blips.map((blip) => (
          <RadarBlip
            key={blip.taskId}
            x={blip.x}
            y={blip.y}
            color={blip.color}
            isCompleting={completingIds.has(blip.taskId)}
            onPress={() => {
              const task = tasks.find((item) => item.id === blip.taskId);
              if (task) setSelectedTask(task);
            }}
          />
        ))}
      </Svg>

      <TaskDetailModal
        task={selectedTask}
        visible={selectedTask !== null}
        isCompleting={selectedTask ? completingIds.has(selectedTask.id) : false}
        onClose={() => setSelectedTask(null)}
        onComplete={handleComplete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1220',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B1220',
  },
});
