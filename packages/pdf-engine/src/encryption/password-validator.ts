import { PROTECT_PDF_PASSWORD_POLICY } from "@pdftoolkit/config";
import type { ProcessingErrorCode } from "@pdftoolkit/types";

export interface PasswordValidationResult {
  valid: boolean;
  errorCode?: ProcessingErrorCode;
  message?: string;
  utf8ByteLength: number;
}

const CHARSET_LOWER = "abcdefghijkmnpqrstuvwxyz";
const CHARSET_UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const CHARSET_DIGITS = "23456789";
const CHARSET_SYMBOLS = "!@#$%^&*-_=+";
const ALL_CHARS =
  CHARSET_LOWER + CHARSET_UPPER + CHARSET_DIGITS + CHARSET_SYMBOLS;

function randomIndex(max: number): number {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== "function") {
    throw new Error(
      "Cryptographically secure random generator is unavailable.",
    );
  }
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  while (true) {
    cryptoObj.getRandomValues(buf);
    const val = buf[0]!;
    if (val < limit) return val % max;
  }
}

export class PDFPasswordManager {
  static getUtf8ByteLength(password: string): number {
    return new TextEncoder().encode(password).length;
  }

  static validateNewPassword(
    password: string,
    confirmPassword: string,
  ): PasswordValidationResult {
    const utf8ByteLength = this.getUtf8ByteLength(password);

    if ([...password].length < PROTECT_PDF_PASSWORD_POLICY.minLength) {
      return {
        valid: false,
        errorCode: "PASSWORD_LENGTH_EXCEEDED",
        message: `Password must be at least ${PROTECT_PDF_PASSWORD_POLICY.minLength} characters long.`,
        utf8ByteLength,
      };
    }

    if ([...password].length > PROTECT_PDF_PASSWORD_POLICY.maxLength) {
      return {
        valid: false,
        errorCode: "PASSWORD_LENGTH_EXCEEDED",
        message: `Password cannot exceed ${PROTECT_PDF_PASSWORD_POLICY.maxLength} characters.`,
        utf8ByteLength,
      };
    }

    if (utf8ByteLength > PROTECT_PDF_PASSWORD_POLICY.maxUtf8Bytes) {
      return {
        valid: false,
        errorCode: "PASSWORD_LENGTH_EXCEEDED",
        message: `Password encoded length (${utf8ByteLength} UTF-8 bytes) exceeds the ${PROTECT_PDF_PASSWORD_POLICY.maxUtf8Bytes}-byte PDF AES-256 limit. Shorten or use fewer multi-byte characters.`,
        utf8ByteLength,
      };
    }

    if (password !== confirmPassword) {
      return {
        valid: false,
        errorCode: "PASSWORD_MISMATCH",
        message: "Password and confirmation password do not match.",
        utf8ByteLength,
      };
    }

    return {
      valid: true,
      utf8ByteLength,
    };
  }

  static generateSecurePassword(length = 16): string {
    const clampedLen = Math.min(
      PROTECT_PDF_PASSWORD_POLICY.maxLength,
      Math.max(PROTECT_PDF_PASSWORD_POLICY.minLength, length),
    );
    const chars: string[] = [
      CHARSET_LOWER[randomIndex(CHARSET_LOWER.length)]!,
      CHARSET_UPPER[randomIndex(CHARSET_UPPER.length)]!,
      CHARSET_DIGITS[randomIndex(CHARSET_DIGITS.length)]!,
      CHARSET_SYMBOLS[randomIndex(CHARSET_SYMBOLS.length)]!,
    ];

    for (let i = chars.length; i < clampedLen; i++) {
      chars.push(ALL_CHARS[randomIndex(ALL_CHARS.length)]!);
    }

    // Fisher-Yates shuffle with CSPRNG
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      const tmp = chars[i]!;
      chars[i] = chars[j]!;
      chars[j] = tmp;
    }

    return chars.join("");
  }

  /**
   * Generates a distinct, non-empty owner password so user passwords and owner
   * permission controls remain properly separated per QPDF/PDF 2.0 best practices.
   */
  static generateDistinctOwnerPassword(userPassword: string): string {
    let candidate = this.generateSecurePassword(24);
    while (candidate === userPassword) {
      candidate = this.generateSecurePassword(24);
    }
    return candidate;
  }
}
