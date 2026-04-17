import { describe, expect, test } from "bun:test";
import { getCopyRenderPresets } from "./copy";

describe("getCopyRenderPresets", () => {
  test("returns labeled presets with concrete dimensions", () => {
    const target = {
      getBoundingClientRect: () => ({ height: 900, width: 600 }),
    } as unknown as HTMLElement;

    const presets = getCopyRenderPresets(target);
    expect(presets.length).toBeGreaterThanOrEqual(2);
    expect(presets[0]?.label).toBe("Standard");
    expect(presets[0]?.canvasWidth).toBe(600);
    expect(presets[0]?.canvasHeight).toBe(900);
  });

  test("deduplicates clamped presets", () => {
    const target = {
      getBoundingClientRect: () => ({ height: 3200, width: 3200 }),
    } as unknown as HTMLElement;

    const presets = getCopyRenderPresets(target);
    const uniqueSizes = new Set(
      presets.map((preset) => `${preset.canvasWidth}x${preset.canvasHeight}`),
    );

    expect(uniqueSizes.size).toBe(presets.length);
  });
});
