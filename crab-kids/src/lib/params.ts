export function parsePositiveInt(value: string | null | undefined) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function parseEnum<T extends string>(
  value: string | null | undefined,
  allowed: readonly T[],
) {
  return value && allowed.includes(value as T) ? (value as T) : undefined;
}

export function labelFor(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
