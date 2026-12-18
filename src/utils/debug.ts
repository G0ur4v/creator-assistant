export function debug(event: string, level: 'debug' | 'warn' | 'error' = 'debug') {
  if (level !== 'debug' || import.meta.env.DEV) console[level](`[Creator Desk] ${event}`)
}
