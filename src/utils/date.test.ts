import { describe, expect, test } from "bun:test";
import { parseDateFromNode, toDateTimeLocalValue } from "./date";

describe("toDateTimeLocalValue", () => {
  test("returns a datetime-local compatible timestamp", () => {
    const date = new Date(2024, 4, 6, 7, 8);
    expect(toDateTimeLocalValue(date)).toBe("2024-05-06T07:08");
  });
});

describe("parseDateFromNode", () => {
  test("prefers the datetime attribute when present", () => {
    const node = {
      getAttribute: (name: string) => (name === "datetime" ? "2024-05-06T07:08:00.000Z" : null),
      textContent: "ignore me",
    } as unknown as HTMLElement;

    expect(parseDateFromNode(node).toISOString()).toBe("2024-05-06T07:08:00.000Z");
  });

  test("falls back to visible text when the datetime attribute is invalid", () => {
    const node = {
      getAttribute: () => "invalid",
      textContent: "7:08 AM · May 6, 2024",
    } as unknown as HTMLElement;

    expect(parseDateFromNode(node).getFullYear()).toBe(2024);
  });
});
