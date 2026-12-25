import type { BookingInput, ReviewInput } from './types';

export function cleanText(value: string, max = 1000): string {
  return Array.from(value)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function validateBooking(input: BookingInput): Partial<Record<keyof BookingInput, string>> {
  const errors: Partial<Record<keyof BookingInput, string>> = {};
  const name = cleanText(input.full_name, 100);
  const phone = input.phone.replace(/[^\d+]/g, '');
  const email = cleanText(input.email, 160);

  if (name.length < 2) errors.full_name = 'Please enter your full name.';
  if (!/^\+?[0-9]{10,15}$/.test(phone)) errors.phone = 'Enter a valid 10–15 digit phone number.';
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.email = 'Enter a valid email address.';
  if (!input.service_id) errors.service_id = 'Please select a service.';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selected = new Date(`${input.preferred_date}T00:00:00`);
  if (!input.preferred_date || Number.isNaN(selected.getTime()) || selected < today) {
    errors.preferred_date = 'Please choose today or a future date.';
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.preferred_time)) {
    errors.preferred_time = 'Please choose a preferred time.';
  }
  if (cleanText(input.message, 1000).length > 1000) errors.message = 'Message is too long.';
  return errors;
}

export function validateReview(input: ReviewInput): Partial<Record<keyof ReviewInput, string>> {
  const errors: Partial<Record<keyof ReviewInput, string>> = {};
  if (cleanText(input.customer_name, 80).length < 2) {
    errors.customer_name = 'Please enter your name.';
  }
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors.rating = 'Please select a rating.';
  }
  if (cleanText(input.comment, 1000).length < 10) {
    errors.comment = 'Please write at least 10 characters.';
  }
  return errors;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Include both letters and numbers.';
  }
  return null;
}
