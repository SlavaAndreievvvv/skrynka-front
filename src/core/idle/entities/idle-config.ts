/** Lock the vault after 5 minutes without user activity. */
export const IDLE_TIMEOUT_MS = 5 * 60_000

/** High-frequency events (mousemove, scroll) restart the timer at most this often. */
export const ACTIVITY_THROTTLE_MS = 1_000

export const ACTIVITY_EVENTS = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'] as const
