import React from 'react';
import {
  ShoppingCart,
  Bus,
  ForkKnife,
  House,
  Folder,
  Package,
  Wallet,
  Gift,
  Briefcase,
  CurrencyCircleDollar,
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

// Chiqim kategoriyalari
export const CATEGORIES: Category[] = [
  { id: '1', name: 'Produktlar', icon: ShoppingCart, color: '#4A90E2' },
  { id: '2', name: 'Transport', icon: Bus, color: '#FF6B6B' },
  { id: '3', name: 'Avqat', icon: ForkKnife, color: '#FFA500' },
  { id: '4', name: 'Kommunal', icon: House, color: '#9B59B6' },
  { id: '5', name: 'Ijara', icon: Folder, color: '#2ECC71' },
  { id: '6', name: 'Boshqa', icon: Package, color: '#95A5A6' },
];

// Kirim kategoriyalari
export const INCOME_CATEGORIES: Category[] = [
  { id: 'i1', name: 'Oylik', icon: Wallet, color: '#2ECC71' },
  { id: 'i2', name: 'Bonus', icon: Gift, color: '#F39C12' },
  { id: 'i3', name: 'Freelance', icon: Briefcase, color: '#3498DB' },
  { id: 'i4', name: 'Boshqa daromad', icon: CurrencyCircleDollar, color: '#1ABC9C' },
];

export const getCategoryById = (id: string): Category | undefined => {
  return CATEGORIES.find(cat => cat.id === id)
    || INCOME_CATEGORIES.find(cat => cat.id === id);
};

export const getCategoryIcon = (categoryId: string) => {
  const category = getCategoryById(categoryId);
  return category?.icon || Package;
};
