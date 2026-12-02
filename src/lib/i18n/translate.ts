import { ZH, ZH_PATTERNS } from './zh'

/** Chinese for an English UI string; unknown strings come back unchanged. Outer spaces are kept. */
export function toZh(s: string): string {
  const core = s.trim()
  if (!core) return s
  const key = core.replace(/\s+/g, ' ')
  let out = Object.prototype.hasOwnProperty.call(ZH, key) ? ZH[key] : undefined
  if (out === undefined) {
    for (const [re, f] of ZH_PATTERNS) {
      const m = key.match(re)
      if (m) {
        out = f(m, toZh)
        break
      }
    }
  }
  if (out === undefined) return s
  const at = s.indexOf(core)
  return s.slice(0, at) + out + s.slice(at + core.length)
}
