/**
 * Zero-backend time-window passcode scheme.
 *
 * PRESENTATION RITUAL ONLY: This is NOT access control.
 * The SECRET constant ships in the client bundle and is publicly available.
 * Anyone with the bundle can derive valid passcodes.
 * Use this only to verify a user is standing at the laptop displaying the code,
 * not to authenticate or authorize access to sensitive operations.
 */

const SECRET = "kabel-presentation-2026"; // Embedded in bundle; not secret
const UNAMBIGUOUS_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No O/0/I/1
const CODE_LENGTH = 6;

export const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Compute the window index for a given timestamp.
 */
export function currentWindow(now: number = Date.now()): number {
  return Math.floor(now / WINDOW_MS);
}

/**
 * FNV-1a 32-bit hash algorithm (non-cryptographic, fast, deterministic).
 */
function fnv1a32(input: string): number {
  let hash = 2166136261; // FNV offset basis (32-bit)
  const prime = 16777619; // FNV prime (32-bit)

  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = (hash * prime) >>> 0; // Keep as 32-bit unsigned
  }

  return hash >>> 0; // Ensure unsigned
}

/**
 * Derive a 6-character uppercase passcode from a window index.
 * Uses FNV-1a hash to mix SECRET with window index.
 */
export function deriveCode(windowIndex: number): string {
  const input = `${SECRET}:${windowIndex}`;
  const hash = fnv1a32(input);

  let code = "";
  let remaining = hash;

  for (let i = 0; i < CODE_LENGTH; i++) {
    const index = remaining % UNAMBIGUOUS_ALPHABET.length;
    code += UNAMBIGUOUS_ALPHABET[index];
    remaining = Math.floor(remaining / UNAMBIGUOUS_ALPHABET.length);
  }

  return code;
}

/**
 * Verify a passcode against the current time, allowing for clock skew.
 * Accepts codes from the current, previous, and next window.
 * Case-insensitive and tolerant of spaces and hyphens.
 */
export function verifyCode(input: string, now: number = Date.now()): boolean {
  if (!input || typeof input !== "string") {
    return false;
  }

  // Normalize: uppercase, remove spaces and hyphens
  const normalized = input.toUpperCase().replace(/[\s\-]/g, "");

  // Check length
  if (normalized.length !== CODE_LENGTH) {
    return false;
  }

  // Check only valid characters
  for (const char of normalized) {
    if (!UNAMBIGUOUS_ALPHABET.includes(char)) {
      return false;
    }
  }

  // Get current window and check current, previous, and next
  const currentWin = currentWindow(now);
  const validWindows = [currentWin - 1, currentWin, currentWin + 1];

  for (const window of validWindows) {
    if (deriveCode(window) === normalized) {
      return true;
    }
  }

  return false;
}

/**
 * Time in milliseconds until the current window rotates to the next.
 * Returns a value in the range (0, WINDOW_MS].
 */
export function msUntilRotation(now: number = Date.now()): number {
  const nextWindowTime = (currentWindow(now) + 1) * WINDOW_MS;
  const remaining = nextWindowTime - now;
  return remaining > 0 ? remaining : WINDOW_MS; // Fallback for edge cases
}
