import type { StatusTone } from './types'

export function statusTone(status: string): StatusTone {
  const normalizedStatus = status.toLowerCase()

  if (normalizedStatus.includes('blocked') || normalizedStatus.includes('late')) {
    return 'danger'
  }

  if (normalizedStatus.includes('review') || normalizedStatus.includes('today')) {
    return 'warning'
  }

  if (normalizedStatus.includes('done') || normalizedStatus.includes('complete')) {
    return 'success'
  }

  return 'default'
}
