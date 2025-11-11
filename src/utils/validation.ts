/**
 * Validation helpers used across forms.
 */

export const isEmail = (email: string): boolean =>
  /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email);

export const isUsernameValid = (username: string): boolean =>
  /^[a-zA-Z0-9_]{3,30}$/.test(username);

export const passwordStrength = (password: string): {
  score: number;
  message: string;
} => {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const message =
    score <= 2 ? 'Weak' : score === 3 ? 'Fair' : score === 4 ? 'Good' : 'Strong';

  return { score, message };
};
