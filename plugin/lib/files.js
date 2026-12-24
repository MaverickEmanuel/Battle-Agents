import { readdirSync } from 'node:fs'
import { join } from 'node:path'

// Every .jsonl file below a folder. A tool that isn't installed has none.
export function jsonlFiles(root) {
  try {
    return readdirSync(root, { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile() && entry.name.endsWith('.jsonl'))
      .map(entry => join(entry.parentPath, entry.name))
  } catch { return [] }
}

export const sum = (...values) => values.reduce((n, v) => n + (Number.isFinite(v) && v > 0 ? v : 0), 0)
