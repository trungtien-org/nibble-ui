import { describe, expect, it } from "vitest";
import { cn } from "../lib/cn";

describe("cn utility", () => {
  it("merges conditional classes and resolves Tailwind conflicts", () => {
    const showBorder = true;
    const hideShadow = false;
    expect(cn("px-2 py-1", showBorder && "border-2", hideShadow && "shadow-lg", "px-4")).toBe(
      "py-1 border-2 px-4",
    );
  });
});
