import { describe, expect, test } from "bun:test";
import { formatCompactCount, parseCountInput } from "./count";

describe("parseCountInput", () => {
  test("accepts compact suffixes and separators", () => {
    expect(parseCountInput("1.2k")).toBe(1_200);
    expect(parseCountInput("9,876")).toBe(9_876);
    expect(parseCountInput("3B")).toBe(3_000_000_000);
  });

  test("rejects empty and invalid values", () => {
    expect(parseCountInput("")).toBeNull();
    expect(parseCountInput("abc")).toBeNull();
  });
});

describe("formatCompactCount", () => {
  test("formats counts using x style suffixes", () => {
    expect(formatCompactCount(999)).toBe("999");
    expect(formatCompactCount(1_200)).toBe("1.2K");
    expect(formatCompactCount(245_000)).toBe("245K");
    expect(formatCompactCount(2_500_000)).toBe("2.5M");
  });
});
