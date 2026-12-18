import { describe, expect, it } from "vitest";
import { errorCopy } from "../src/lib/errorCopy";

describe("wrap error copy", () => {
  it("names the unknown user", () => {
    expect(errorCopy("unknown_user", "ghost").sub).toContain("@ghost");
  });
  it("gives both rate-limit codes the breather title", () => {
    expect(errorCopy("rate_limited").title).toBe("GitHub needs a breather");
    expect(errorCopy("github_rate_limited").title).toBe("GitHub needs a breather");
  });
  it("says when the squad is too small", () => {
    expect(errorCopy("too_few_users").title).toBe("Squad's too small");
  });
  it("falls back to the breather for unknown codes", () => {
    expect(errorCopy("nonsense").title).toBe("GitHub needs a breather");
  });
});
