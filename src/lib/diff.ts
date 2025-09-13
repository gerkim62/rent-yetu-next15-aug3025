function diffObjects<T extends Record<string, unknown>>(before: T, after: T): string {
  const changes: string[] = []

  for (const key of Object.keys(after) as (keyof T)[]) {
    const oldVal = before[key]
    const newVal = after[key]

    if (oldVal !== newVal) {
      changes.push(`${String(key)}: ${oldVal} -> ${newVal}`)
    }
  }

  return changes.join("\n")
}
