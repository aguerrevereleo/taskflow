import type { Category } from '@/src/types/category';

/** Four user-configurable radar quadrants. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'work', name: 'Work', color: '#4F8EF7' },
  { id: 'personal', name: 'Personal', color: '#F76B6B' },
  { id: 'health', name: 'Health', color: '#6BCB77' },
  { id: 'learning', name: 'Learning', color: '#C084FC' },
];

export function getCategoryById(categoryId: string): Category {
  return DEFAULT_CATEGORIES.find((category) => category.id === categoryId) ?? DEFAULT_CATEGORIES[0];
}

export function getCategoryIndex(categoryId: string): number {
  const index = DEFAULT_CATEGORIES.findIndex((category) => category.id === categoryId);
  return index === -1 ? 0 : index;
}
