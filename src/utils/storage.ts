import { useState } from 'react'
import { debug } from './debug'

const prefix = 'creator-desk:'
const errorEvent = `${prefix}storage-error`

function fail(event: string) {
  debug(event, 'error')
  window.dispatchEvent(new Event(errorEvent))
}

export function useLocalStorage<T>(key: string, initial: T) {
  const [state, setState] = useState(() => {
    if (typeof window === 'undefined') return { value: initial, unavailable: false }
    try {
      const saved = localStorage.getItem(prefix + key)
      const value: T = saved === null ? initial : JSON.parse(saved)
      return { value, unavailable: false }
    } catch {
      debug('Local storage read failed', 'error')
      return { value: initial, unavailable: true }
    }
  })
  function update(next: T) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(next))
      setState({ value: next, unavailable: false })
    } catch {
      setState({ value: next, unavailable: true })
      fail('Local storage write failed')
    }
  }
  return [state.value, update, state.unavailable] as const
}

export function clearLocalData() {
  try {
    for (let index = localStorage.length - 1; index >= 0; index--) {
      const key = localStorage.key(index)
      if (key?.startsWith(prefix)) localStorage.removeItem(key)
    }
    debug('Local data cleared')
    return true
  } catch {
    fail('Local storage clear failed')
    return false
  }
}

export function nextInvoiceNumber(current: number) {
  try {
    const latest = Number(localStorage.getItem(`${prefix}invoice-number`))
    const next = Math.max(Number.isSafeInteger(latest) ? latest : 0, current) + 1
    localStorage.setItem(`${prefix}invoice-number`, String(next))
    debug('Invoice sequence advanced')
    return next
  } catch {
    fail('Invoice sequence update failed')
    return null
  }
}

export { errorEvent }
