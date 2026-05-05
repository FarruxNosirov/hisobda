/** Sonni ko'rsatish uchun formatlaydi: 12500000 → "12 500 000" */
export function formatAmount(value: number): string {
  return Math.round(value).toLocaleString('uz-UZ');
}

/** TextInput uchun: foydalanuvchi yozayotganda formatlaydi → "12 500 000" */
export function formatInput(text: string): string {
  const digits = text.replace(/\D/g, '');
  if (!digits) return '';
  return parseInt(digits, 10).toLocaleString('uz-UZ');
}

/** Formatlangan stringdan raqam oladi: "12 500 000" → 12500000 */
export function parseAmount(text: string): number {
  const digits = text.replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

/** Input validatsiyasi: 0 dan katta bo'lsa true */
export function isValidAmount(text: string): boolean {
  return parseAmount(text) > 0;
}
