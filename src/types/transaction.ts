import type React from 'react';

/**
 * Ekranda ko'rsatiladigan tranzaksiya.
 *
 * DB'dagi `Transaction`dan farqli — bu yerda ko'rsatishga tayyor qiymatlar
 * turadi (formatlangan sana, kategoriya ikonkasi). `useHomeScreen` DB
 * yozuvini shu ko'rinishga o'giradi.
 *
 * Bir xil interfeys komponentlarda takrorlanmasligi uchun shu yerda —
 * takrorlansa, biri ixtiyoriy (`type?`) biri majburiy (`type`) bo'lib
 * qolib, TypeScript ularni bog'lanmagan turlar deb hisoblaydi.
 */
export interface DisplayTransaction {
  id: string;
  type: string;
  category: string;
  categoryIcon: React.ComponentType<any>;
  name: string;
  amount: number;
  date: string;
  note: string;
  rawDate: string;
}
