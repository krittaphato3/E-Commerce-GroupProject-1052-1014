import { prisma } from "../db/prisma.js";
import { registerFailedAttempt } from "../services/loginThrottleRules.js";

export const loginThrottleRepository = {
  /**
   * Counts one login attempt for the email before its password is checked (DEC-53).
   * Returns true when the email is locked, in which case nothing is recorded.
   *
   * The email's row is created if missing and locked with SELECT ... FOR UPDATE inside a
   * short transaction, so parallel attempts for one email are counted one at a time and
   * cannot get more than 5 password checks. The transaction ends before bcrypt runs.
   * The application clock supplies the time (never the database clock), read after the
   * row lock is held so attempts are ordered the way they were counted.
   */
  registerAttempt(email: string, now: () => Date): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        INSERT INTO "LoginThrottle" ("email", "failedAt")
        VALUES (${email}, ARRAY[]::TIMESTAMP(3)[])
        ON CONFLICT ("email") DO NOTHING
      `;
      await tx.$queryRaw`SELECT "email" FROM "LoginThrottle" WHERE "email" = ${email} FOR UPDATE`;

      const stored = await tx.loginThrottle.findUniqueOrThrow({ where: { email } });
      const outcome = registerFailedAttempt(
        { failedAt: stored.failedAt, lockedUntil: stored.lockedUntil },
        now()
      );

      if (outcome.blocked) {
        return true;
      }

      await tx.loginThrottle.update({
        where: { email },
        data: { failedAt: { set: outcome.state.failedAt }, lockedUntil: outcome.state.lockedUntil },
      });
      return false;
    });
  },

  /** A successful login removes the email's counter, so only consecutive failures add up. */
  async clear(email: string): Promise<void> {
    await prisma.loginThrottle.deleteMany({ where: { email } });
  },
};
