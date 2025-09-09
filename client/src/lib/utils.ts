import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatDistanceToNow as originalFormatDistanceToNow } from "date-fns"
import { ru, enUS } from "date-fns/locale"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Get the locale based on the current language
export function getDateLocale() {
  const language = localStorage.getItem('language') || 'en';
  return language === 'ru' ? ru : enUS;
}

// Localized formatDistanceToNow
export function formatDistanceToNow(date: Date, options?: any) {
  return originalFormatDistanceToNow(date, {
    ...options,
    locale: getDateLocale()
  });
}
