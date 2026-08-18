import { describe, it, expect } from "vitest";
import {
  WINDOW_MS,
  currentWindow,
  deriveCode,
  verifyCode,
  msUntilRotation,
} from "./passcode";

describe("passcode", () => {
  describe("currentWindow", () => {
    it("returns Math.floor(now / WINDOW_MS)", () => {
      expect(currentWindow(0)).toBe(0);
      expect(currentWindow(WINDOW_MS / 2)).toBe(0);
      expect(currentWindow(WINDOW_MS - 1)).toBe(0);
      expect(currentWindow(WINDOW_MS)).toBe(1);
      expect(currentWindow(WINDOW_MS * 2 + 500)).toBe(2);
    });
  });

  describe("deriveCode", () => {
    it("is deterministic", () => {
      const code1 = deriveCode(0);
      const code2 = deriveCode(0);
      expect(code1).toBe(code2);
    });

    it("returns exactly 6 characters", () => {
      for (let i = 0; i < 200; i++) {
        expect(deriveCode(i)).toHaveLength(6);
      }
    });

    it("only uses the unambiguous alphabet", () => {
      const allowedChars = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]+$/;
      for (let i = 0; i < 200; i++) {
        const code = deriveCode(i);
        expect(code).toMatch(allowedChars);
      }
    });

    it("produces high distinctness over 500 windows", () => {
      const codes = new Set<string>();
      for (let i = 0; i < 500; i++) {
        codes.add(deriveCode(i));
      }
      const uniquePercentage = (codes.size / 500) * 100;
      expect(uniquePercentage).toBeGreaterThan(95);
    });

    it("produces different codes for different windows", () => {
      const code0 = deriveCode(0);
      const code1 = deriveCode(1);
      const code2 = deriveCode(2);
      expect(code0).not.toBe(code1);
      expect(code1).not.toBe(code2);
      expect(code0).not.toBe(code2);
    });
  });

  describe("verifyCode", () => {
    it("accepts code from current window", () => {
      const now = WINDOW_MS * 5 + 1000;
      const currentWin = Math.floor(now / WINDOW_MS);
      const code = deriveCode(currentWin);
      expect(verifyCode(code, now)).toBe(true);
    });

    it("accepts code from previous window", () => {
      const now = WINDOW_MS * 5 + 1000;
      const prevWin = Math.floor(now / WINDOW_MS) - 1;
      const code = deriveCode(prevWin);
      expect(verifyCode(code, now)).toBe(true);
    });

    it("accepts code from next window", () => {
      const now = WINDOW_MS * 5 + 1000;
      const nextWin = Math.floor(now / WINDOW_MS) + 1;
      const code = deriveCode(nextWin);
      expect(verifyCode(code, now)).toBe(true);
    });

    it("rejects code from 5 windows ago", () => {
      const now = WINDOW_MS * 5 + 1000;
      const oldWin = Math.floor(now / WINDOW_MS) - 5;
      const code = deriveCode(oldWin);
      expect(verifyCode(code, now)).toBe(false);
    });

    it("is case-insensitive", () => {
      const now = WINDOW_MS * 5 + 1000;
      const currentWin = Math.floor(now / WINDOW_MS);
      const code = deriveCode(currentWin);
      expect(verifyCode(code.toLowerCase(), now)).toBe(true);
      expect(verifyCode(code.toUpperCase(), now)).toBe(true);
      expect(
        verifyCode(
          code.substring(0, 3).toUpperCase() +
            code.substring(3).toLowerCase(),
          now
        )
      ).toBe(true);
    });

    it("ignores spaces", () => {
      const now = WINDOW_MS * 5 + 1000;
      const currentWin = Math.floor(now / WINDOW_MS);
      const code = deriveCode(currentWin);
      expect(verifyCode(code.substring(0, 3) + " " + code.substring(3), now))
        .toBe(true);
      expect(verifyCode(" " + code + " ", now)).toBe(true);
      expect(verifyCode(code.split("").join(" "), now)).toBe(true);
    });

    it("ignores hyphens", () => {
      const now = WINDOW_MS * 5 + 1000;
      const currentWin = Math.floor(now / WINDOW_MS);
      const code = deriveCode(currentWin);
      expect(verifyCode(code.substring(0, 3) + "-" + code.substring(3), now))
        .toBe(true);
      expect(verifyCode(code.split("").join("-"), now)).toBe(true);
    });

    it("rejects empty string", () => {
      expect(verifyCode("", WINDOW_MS * 5)).toBe(false);
    });

    it("rejects wrong length", () => {
      expect(verifyCode("ABC", WINDOW_MS * 5)).toBe(false);
      expect(verifyCode("ABCDEFGH", WINDOW_MS * 5)).toBe(false);
    });

    it("rejects invalid characters", () => {
      expect(verifyCode("ABCDEI", WINDOW_MS * 5)).toBe(false); // I not allowed
      expect(verifyCode("ABCDE0", WINDOW_MS * 5)).toBe(false); // 0 not allowed
      expect(verifyCode("ABCDEO", WINDOW_MS * 5)).toBe(false); // O not allowed
    });

    it("rejects garbage", () => {
      expect(verifyCode("!!!!!!!", WINDOW_MS * 5)).toBe(false);
      expect(verifyCode("      ", WINDOW_MS * 5)).toBe(false);
    });
  });

  describe("msUntilRotation", () => {
    it("returns a value in (0, WINDOW_MS]", () => {
      for (let offset = 0; offset < WINDOW_MS; offset += 1000) {
        const ms = msUntilRotation(WINDOW_MS * 5 + offset);
        expect(ms).toBeGreaterThan(0);
        expect(ms).toBeLessThanOrEqual(WINDOW_MS);
      }
    });

    it("returns WINDOW_MS at the start of a window", () => {
      const ms = msUntilRotation(WINDOW_MS * 5);
      expect(ms).toBeCloseTo(WINDOW_MS, 0);
    });

    it("returns close to 0 near end of window", () => {
      const ms = msUntilRotation(WINDOW_MS * 5 + WINDOW_MS - 100);
      expect(ms).toBeCloseTo(100, 0);
    });
  });
});
