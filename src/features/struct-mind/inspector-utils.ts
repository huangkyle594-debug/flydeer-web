export function sharedValue<T>(values: T[]): T | undefined {
  if (values.length === 0) return undefined
  return values.every((value) => value === values[0]) ? values[0] : undefined
}

export function asNumber(value: string, fallback: number) {
  const next = Number(value)
  return Number.isFinite(next) ? next : fallback
}
