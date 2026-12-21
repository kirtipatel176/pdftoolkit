import { PHASE3_SECURITY_LIMITS } from "@pdftoolkit/config";

interface AttemptRecord {
  attempts: number;
  lockedUntilMs: number | null;
}

/** In-memory UI cooldown only. Reloading clears it, so this is not an access control. */
export class PasswordAttemptManager {
  private records = new Map<string, AttemptRecord>();

  getRemainingAttempts(documentKey: string, now = Date.now()): number {
    const rec = this.records.get(documentKey);
    if (!rec) return PHASE3_SECURITY_LIMITS.maxPasswordAttemptsPerDocument;
    if (rec.lockedUntilMs !== null && now >= rec.lockedUntilMs) {
      this.records.delete(documentKey);
      return PHASE3_SECURITY_LIMITS.maxPasswordAttemptsPerDocument;
    }
    return Math.max(
      0,
      PHASE3_SECURITY_LIMITS.maxPasswordAttemptsPerDocument - rec.attempts,
    );
  }

  isLocked(documentKey: string, now = Date.now()): boolean {
    const rec = this.records.get(documentKey);
    if (!rec || rec.lockedUntilMs === null) return false;
    if (now >= rec.lockedUntilMs) {
      this.records.delete(documentKey);
      return false;
    }
    return true;
  }

  recordFailedAttempt(
    documentKey: string,
    now = Date.now(),
  ): { remainingAttempts: number; lockedUntilMs: number | null } {
    const current = this.records.get(documentKey) ?? {
      attempts: 0,
      lockedUntilMs: null,
    };
    const nextAttempts = current.attempts + 1;
    const lockedUntilMs =
      nextAttempts >= PHASE3_SECURITY_LIMITS.maxPasswordAttemptsPerDocument
        ? now + PHASE3_SECURITY_LIMITS.passwordRetryCooldownSeconds * 1000
        : null;

    this.records.set(documentKey, {
      attempts: nextAttempts,
      lockedUntilMs,
    });

    return {
      remainingAttempts: Math.max(
        0,
        PHASE3_SECURITY_LIMITS.maxPasswordAttemptsPerDocument - nextAttempts,
      ),
      lockedUntilMs,
    };
  }

  clearAttempts(documentKey: string): void {
    this.records.delete(documentKey);
  }
}

export class PDFPasswordHandler {
  constructor(private readonly attemptManager: PasswordAttemptManager) {}

  /**
   * Validates password format and attempt limits without ever logging or
   * persisting the password value.
   */
  async verifyWithEngine(params: {
    documentKey: string;
    password: string;
    engineVerifier?: (pw: string) => Promise<boolean>;
  }): Promise<{
    verified: boolean;
    locked: boolean;
    remainingAttempts: number;
    reason?: string;
  }> {
    if (this.attemptManager.isLocked(params.documentKey)) {
      return {
        verified: false,
        locked: true,
        remainingAttempts: 0,
        reason: "Password attempt limit reached. Please wait 60 seconds.",
      };
    }

    if (!params.password) {
      return {
        verified: false,
        locked: false,
        remainingAttempts: this.attemptManager.getRemainingAttempts(
          params.documentKey,
        ),
        reason: "Password cannot be empty.",
      };
    }

    if (!params.engineVerifier) {
      const state = this.attemptManager.recordFailedAttempt(params.documentKey);
      return {
        verified: false,
        locked: state.lockedUntilMs !== null,
        remainingAttempts: state.remainingAttempts,
        reason: "Decryption engine is unavailable.",
      };
    }

    const ok = await params.engineVerifier(params.password);
    if (ok) {
      this.attemptManager.clearAttempts(params.documentKey);
      return {
        verified: true,
        locked: false,
        remainingAttempts:
          PHASE3_SECURITY_LIMITS.maxPasswordAttemptsPerDocument,
      };
    }

    const state = this.attemptManager.recordFailedAttempt(params.documentKey);
    return {
      verified: false,
      locked: state.lockedUntilMs !== null,
      remainingAttempts: state.remainingAttempts,
      reason: "Incorrect PDF password.",
    };
  }
}
