import React from 'react';
import {
  ShoppingCart,
  Bus,
  ForkKnife,
  House,
  Folder,
  Package,
} from 'phosphor-react-native';

export interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
}

export interface PendingExpense {
  category: Category;
  amount: number;
  note: string;
  date: string;
}

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Produktlar', icon: ShoppingCart, color: '#4A90E2' },
  { id: '2', name: 'Transport', icon: Bus, color: '#FF6B6B' },
  { id: '3', name: 'Avqat', icon: ForkKnife, color: '#FFA500' },
  { id: '4', name: 'Kommunal', icon: House, color: '#9B59B6' },
  { id: '5', name: 'Ijara', icon: Folder, color: '#2ECC71' },
  { id: '6', name: 'Boshqa', icon: Package, color: '#95A5A6' },
];

export const getCategoryById = (id: string): Category | undefined => {
  return CATEGORIES.find(cat => cat.id === id);
};

export const getCategoryIcon = (categoryId: string) => {
  const category = getCategoryById(categoryId);
  return category?.icon || Package;
};
