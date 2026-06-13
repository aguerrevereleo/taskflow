import { getCategoryIndex } from '@/src/constants/categories';
import type { Task } from '@/src/types/task';

export type RadarLayout = {
  cx: number;
  cy: number;
  maxRadius: number;
  r1: number;
  r2: number;
  r3: number;
  minRadius: number;
};

export type BlipPosition = {
  taskId: string;
  x: number;
  y: number;
  radius: number;
  angle: number;
  color: string;
  ring: number;
};

/** Strict quadrant boundaries in degrees (5° padding from each axis). */
export const QUADRANT_ANGLE_BOUNDS_DEG = [
  { start: 5, end: 85 }, // Category 1 — Work
  { start: 95, end: 175 }, // Category 2 — Personal
  { start: 185, end: 265 }, // Category 3 — Health
  { start: 275, end: 355 }, // Category 4 — Learning
] as const;

export const LABEL_RADIUS_PADDING = 15;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function createRadarLayout(width: number, height: number, verticalOffset = 0): RadarLayout {
  const cx = width / 2;
  const cy = height / 2 + verticalOffset;
  const maxRadius = Math.min(width, height) * 0.38;

  return {
    cx,
    cy,
    maxRadius,
    r1: maxRadius * 0.33,
    r2: maxRadius * 0.66,
    r3: maxRadius,
    minRadius: maxRadius * 0.06,
  };
}

export function getQuadrantAngleBounds(categoryIndex: number) {
  const bounds = QUADRANT_ANGLE_BOUNDS_DEG[categoryIndex] ?? QUADRANT_ANGLE_BOUNDS_DEG[0];

  return {
    startDeg: bounds.start,
    endDeg: bounds.end,
    startRad: degreesToRadians(bounds.start),
    endRad: degreesToRadians(bounds.end),
  };
}

export function polarToCartesian(cx: number, cy: number, radius: number, angleRadians: number) {
  return {
    x: cx + radius * Math.cos(angleRadians),
    y: cy + radius * Math.sin(angleRadians),
  };
}

/** One 90° outer-rim arc per quadrant for curved labels. */
export function createQuadrantLabelArcPath(
  layout: RadarLayout,
  categoryIndex: number,
  radiusPadding = LABEL_RADIUS_PADDING,
): string {
  const { startDeg, endDeg, startRad, endRad } = getQuadrantAngleBounds(categoryIndex);
  const radius = layout.r3 + radiusPadding;
  const start = polarToCartesian(layout.cx, layout.cy, radius, startRad);
  const end = polarToCartesian(layout.cx, layout.cy, radius, endRad);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;

  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export function daysUntilDue(dueDate: number, now = Date.now()): number {
  return (dueDate - now) / MS_PER_DAY;
}

export function dueDateToRadius(days: number, layout: RadarLayout): { radius: number; ring: number } {
  if (days <= 0) {
    return { radius: layout.minRadius, ring: 0 };
  }
  if (days <= 7) {
    const t = days / 7;
    return { radius: layout.minRadius + t * (layout.r1 - layout.minRadius), ring: 0 };
  }
  if (days <= 30) {
    const t = (days - 7) / 23;
    return { radius: layout.r1 + t * (layout.r2 - layout.r1), ring: 1 };
  }
  if (days <= 60) {
    const t = (days - 30) / 30;
    return { radius: layout.r2 + t * (layout.r3 - layout.r2), ring: 2 };
  }
  return { radius: layout.r3, ring: 3 };
}

type SpreadGroupKey = `${string}:${number}`;

/**
 * Places blips inside their category quadrant using strict degree boundaries.
 * X = CenterX + radius * cos(angle), Y = CenterY + radius * sin(angle)
 */
export function layoutBlips(
  tasks: Task[],
  layout: RadarLayout,
  categoryColors: Record<string, string>,
  now = Date.now(),
): BlipPosition[] {
  const openTasks = tasks.filter((task) => !task.completed);
  const groups = new Map<SpreadGroupKey, Task[]>();

  for (const task of openTasks) {
    const days = daysUntilDue(task.dueDate, now);
    const { ring } = dueDateToRadius(days, layout);
    const key: SpreadGroupKey = `${task.categoryId}:${ring}`;
    const bucket = groups.get(key) ?? [];
    bucket.push(task);
    groups.set(key, bucket);
  }

  const positions: BlipPosition[] = [];

  for (const [key, groupedTasks] of groups.entries()) {
    const [categoryId, ringValue] = key.split(':');
    const categoryIndex = getCategoryIndex(categoryId);
    const { startRad, endRad } = getQuadrantAngleBounds(categoryIndex);
    const span = endRad - startRad;

    const sorted = [...groupedTasks].sort((a, b) => a.dueDate - b.dueDate);
    const count = sorted.length;

    sorted.forEach((task, index) => {
      const days = daysUntilDue(task.dueDate, now);
      const { radius, ring } = dueDateToRadius(days, layout);
      const angle =
        count === 1 ? (startRad + endRad) / 2 : startRad + ((index + 0.5) / count) * span;
      const { x, y } = polarToCartesian(layout.cx, layout.cy, radius, angle);

      positions.push({
        taskId: task.id,
        x,
        y,
        radius,
        angle,
        color: categoryColors[categoryId] ?? '#FFFFFF',
        ring: ringValue ? Number(ringValue) : ring,
      });
    });
  }

  return positions;
}

export function formatDueDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
