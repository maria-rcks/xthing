import { describe, expect, test } from "bun:test";
import { isTransparent } from "./color";

describe("isTransparent", () => {
  test("treats transparent keywords as transparent", () => {
    expect(isTransparent(null)).toBe(true);
    expect(isTransparent("transparent")).toBe(true);
  });

  test("detects rgba alpha values", () => {
    expect(isTransparent("rgba(15, 20, 25, 0)")).toBe(true);
    expect(isTransparent("rgba(15, 20, 25, 0.25)")).toBe(false);
  });

  test("keeps opaque rgb colors opaque", () => {
    expect(isTransparent("rgb(15, 20, 25)")).toBe(false);
  });
});
