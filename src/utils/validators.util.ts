export function isRequired(value: string): boolean {
  return value.trim().length > 0;
}

export function isEmail(value: string): boolean {
  return /^\S+@\S+\.\S+$/.test(value);
}

export function hasMinLength(value: string, min: number): boolean {
  return value.trim().length >= min;
}
