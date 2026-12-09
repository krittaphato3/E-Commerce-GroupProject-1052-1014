import { describe, it, expect } from "vitest";
import {
  LOCK_MS,
  MAX_FAILURES,
  WINDOW_MS,
  registerFailedAttempt,
  type ThrottleState,
} from "./loginThrottleRules.js";

const MINUTE = 60_000;
const T0 = new Date("2030-01-01T10:00:00.000Z");

function at(offsetMs: number): Date {
  return new Date(T0.getTime() + offsetMs);
}

function stateWith(offsetsMs: number[], lockedUntil: Date | null = null): ThrottleState {
  return { failedAt: offsetsMs.map(at), lockedUntil };
}

function times(state: ThrottleState): number[] {
  return state.failedAt.map((date) => date.getTime() - T0.getTime());
}

describe("F-13 login throttle rules (AC-136 to AC-138)", () => {
  it("TEST-138: the constants are 5 failures, a 15-minute window and a 15-minute lock", () => {
    expect(MAX_FAILURES).toBe(5);
    expect(WINDOW_MS).toBe(15 * MINUTE);
    expect(LOCK_MS).toBe(15 * MINUTE);
  });

  it("TEST-138: the first failure for an email with no stored state is recorded and does not lock", () => {
    const outcome = registerFailedAttempt(null, at(0));

    expect(outcome.blocked).toBe(false);
    if (outcome.blocked) return;
    expect(times(outcome.state)).toEqual([0]);
    expect(outcome.state.lockedUntil).toBeNull();
  });

  it.each([
    {
      name: "4 failures inside the window and a 5th at 12 minutes lock",
      prior: [0, 3 * MINUTE, 6 * MINUTE, 9 * MINUTE],
      now: 12 * MINUTE,
      locks: true,
    },
    {
      name: "a 5th failure 1 ms before the first one is 15 minutes old still locks",
      prior: [0, 4 * MINUTE, 8 * MINUTE, 12 * MINUTE],
      now: 15 * MINUTE - 1,
      locks: true,
    },
    {
      name: "a failure exactly 15:00 old no longer counts, so the 5th does not lock",
      prior: [0, 4 * MINUTE, 8 * MINUTE, 12 * MINUTE],
      now: 15 * MINUTE,
      locks: false,
    },
    {
      name: "failures spread so that no 5 fall within 15 minutes do not lock",
      prior: [0, 5 * MINUTE, 10 * MINUTE, 15 * MINUTE],
      now: 20 * MINUTE,
      locks: false,
    },
    {
      name: "only 3 earlier failures plus the new one do not lock",
      prior: [0, MINUTE, 2 * MINUTE],
      now: 3 * MINUTE,
      locks: false,
    },
  ])("TEST-138: $name", ({ prior, now, locks }) => {
    const outcome = registerFailedAttempt(stateWith(prior), at(now));

    // The 5th failure itself is never blocked: it still answers 401 (DEC-53).
    expect(outcome.blocked).toBe(false);
    if (outcome.blocked) return;

    if (locks) {
      expect(outcome.state.lockedUntil?.getTime()).toBe(at(now).getTime() + LOCK_MS);
      expect(outcome.state.failedAt).toHaveLength(MAX_FAILURES);
    } else {
      expect(outcome.state.lockedUntil).toBeNull();
    }
  });

  it("TEST-138: a failure exactly 15:00 old is dropped and one 14:59.999 old is kept", () => {
    const outcome = registerFailedAttempt(
      stateWith([0, 4 * MINUTE, 8 * MINUTE]),
      at(15 * MINUTE)
    );

    expect(outcome.blocked).toBe(false);
    if (outcome.blocked) return;
    expect(times(outcome.state)).toEqual([4 * MINUTE, 8 * MINUTE, 15 * MINUTE]);

    const kept = registerFailedAttempt(stateWith([0]), at(15 * MINUTE - 1));
    expect(kept.blocked).toBe(false);
    if (kept.blocked) return;
    expect(times(kept.state)).toEqual([0, 15 * MINUTE - 1]);
  });

  it("TEST-138: while locked the attempt is blocked and nothing is recorded or extended", () => {
    const lockedUntil = at(15 * MINUTE);
    const state = stateWith([0, MINUTE, 2 * MINUTE, 3 * MINUTE, 4 * MINUTE], lockedUntil);

    const during = registerFailedAttempt(state, at(5 * MINUTE));
    const lastMillisecond = registerFailedAttempt(state, at(15 * MINUTE - 1));

    expect(during).toEqual({ blocked: true });
    expect(lastMillisecond).toEqual({ blocked: true });
    expect(state.lockedUntil?.getTime()).toBe(lockedUntil.getTime());
    expect(state.failedAt).toHaveLength(5);
  });

  it("TEST-138: at lockedUntil the lock and the old failures are gone", () => {
    const lockedUntil = at(15 * MINUTE);
    const state = stateWith([0, MINUTE, 2 * MINUTE, 3 * MINUTE, 4 * MINUTE], lockedUntil);

    const outcome = registerFailedAttempt(state, lockedUntil);

    expect(outcome.blocked).toBe(false);
    if (outcome.blocked) return;
    expect(times(outcome.state)).toEqual([15 * MINUTE]);
    expect(outcome.state.lockedUntil).toBeNull();
  });

  it("TEST-138: failedAt never holds more than 5 timestamps, even from an over-full stored state", () => {
    const overFull = stateWith([MINUTE, 2 * MINUTE, 3 * MINUTE, 4 * MINUTE, 5 * MINUTE, 6 * MINUTE, 7 * MINUTE]);

    const outcome = registerFailedAttempt(overFull, at(8 * MINUTE));

    expect(outcome.blocked).toBe(false);
    if (outcome.blocked) return;
    expect(outcome.state.failedAt.length).toBeLessThanOrEqual(MAX_FAILURES);
    expect(outcome.state.lockedUntil?.getTime()).toBe(at(8 * MINUTE).getTime() + LOCK_MS);
  });

  it("TEST-138: the function is pure and does not change its input", () => {
    const state = stateWith([0, MINUTE]);
    const snapshot = JSON.stringify(state);

    registerFailedAttempt(state, at(2 * MINUTE));

    expect(JSON.stringify(state)).toBe(snapshot);
  });
});
