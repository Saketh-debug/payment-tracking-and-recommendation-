export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

export type Category =
  | 'Food'
  | 'Transport'
  | 'Essentials'
  | 'Entertainment'
  | 'Health'
  | 'Education'
  | 'Shopping'
  | 'Bills'
  | 'Other';

type CategoryPriority = Record<Category, Priority>;

export const CATEGORY_PRIORITIES: CategoryPriority = {
  Bills: 'HIGH',
  Essentials: 'HIGH',
  Health: 'HIGH',
  Education: 'MEDIUM',
  Transport: 'MEDIUM',
  Food: 'MEDIUM',
  Shopping: 'LOW',
  Entertainment: 'LOW',
  Other: 'LOW',
};
