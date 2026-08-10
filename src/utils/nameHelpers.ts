/**
 * "Akmal Akmalov" → { firstName: 'Akmal', familyName: 'Akmalov' }
 *
 * Ro'yxatdan o'tishda ism va familiya bitta maydonda so'raladi (maydon
 * kamroq bo'lsin uchun), backend esa ularni alohida saqlaydi.
 * Bitta so'z yozilsa — familiya bo'sh qoladi.
 */
export function splitFullName(full: string): {
  firstName: string;
  familyName: string;
} {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  const firstName = (parts[0] ?? '').slice(0, 50);
  const familyName = parts.slice(1).join(' ').slice(0, 50);
  return { firstName, familyName };
}
