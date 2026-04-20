import { Category } from './priorities';

export interface CategoryInfo {
  name: Category;
  icon: any; // using any for simplicity before @expo/vector-icons
  color: string;
}

export const CATEGORIES: Record<Category, CategoryInfo> = {
  Food: { name: 'Food', icon: 'restaurant', color: '#FACC15' },
  Transport: { name: 'Transport', icon: 'directions-car', color: '#60A5FA' },
  Essentials: { name: 'Essentials', icon: 'shopping-cart', color: '#4ADE80' },
  Entertainment: { name: 'Entertainment', icon: 'movie', color: '#F87171' },
  Health: { name: 'Health', icon: 'local-hospital', color: '#4ADE80' },
  Education: { name: 'Education', icon: 'school', color: '#60A5FA' },
  Shopping: { name: 'Shopping', icon: 'shopping-bag', color: '#F87171' },
  Bills: { name: 'Bills', icon: 'receipt', color: '#4ADE80' },
  Other: { name: 'Other', icon: 'category', color: '#9A9A9A' },
};
