export const hasEdgeWhitespace = (value: string): boolean => value !== value.trim();
export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const isStrongPassword = (value: string): boolean =>
  value.length >= 8 && /[^A-Za-z0-9\s]/.test(value);
export const whitespaceError = (
  value: string,
  label: string,
): { kind: string; message: string } | null => {
  if (value.trim() === '' && value !== '')
    return { kind: 'required', message: `${label} is required.` };
  return hasEdgeWhitespace(value)
    ? { kind: 'whitespace', message: `${label} must not start or end with whitespace.` }
    : null;
};
