/**
 * F-13 login throttling rules (DEC-53). Pure functions: no clock, no database.
 *
 * - A failure counts while it is less than 15 minutes old (a failure of exactly
 *   15:00 no longer counts).
 * - The 5th counted failure is still answered 401 and starts a 15-minute lock
 *   (lockedUntil = the time of that attempt + 15 minutes).
 * - While locked an attempt is blocked, nothing is recorded and the lock is not extended.
 * - At lockedUntil the lock and the old failures are gone.
 * - failedAt never holds more than 5 timestamps.
 */
export const MAX_FAILURES = 5;
export const WINDOW_MS = 15 * 60 * 1000;
export const LOCK_MS = 15 * 60 * 1000;

export interface ThrottleState {
  failedAt: Date[];
  lockedUntil: Date | null;
}

export type AttemptOutcome =
  | { blocked: true }
  | { blocked: false; state: ThrottleState };

/**
 * Decides one login attempt for an email, counted before the password is checked.
 * Returns `{ blocked: true }` while locked; otherwise the state to store after this
 * attempt is recorded as a failure. The input state is never changed.
 */
export function registerFailedAttempt(
  state: ThrottleState | null,
  now: Date
): AttemptOutcome {
  const nowMs = now.getTime();

  if (state?.lockedUntil && nowMs < state.lockedUntil.getTime()) {
    return { blocked: true };
  }

  // A lock that has ended takes the failures that caused it with it.
  const lockEnded = state?.lockedUntil != null;
  const previous = lockEnded || !state ? [] : state.failedAt;

  const counted = previous
    .filter((failedAt) => nowMs - failedAt.getTime() < WINDOW_MS)
    .map((failedAt) => new Date(failedAt.getTime()));
  counted.push(new Date(nowMs));

  const failedAt = counted.slice(-MAX_FAILURES);
  const lockedUntil = failedAt.length >= MAX_FAILURES ? new Date(nowMs + LOCK_MS) : null;

  return { blocked: false, state: { failedAt, lockedUntil } };
}
