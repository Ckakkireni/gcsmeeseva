import { describe, expect, it } from "vitest";
import { findMenuItem, isExternalMenuItem } from "../../src/data/memberMenu.js";

describe("member menu external items", () => {
  it("marks Track PAN as external Protean status URL", () => {
    const item = findMenuItem("track-pan");
    expect(item).toBeTruthy();
    expect(isExternalMenuItem(item)).toBe(true);
    expect(item.href).toBe("https://tin.tin.proteantech.in/tan2/servlet/PanStatusTrack");
  });
});