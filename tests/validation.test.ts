import { describe, expect, it } from "vitest";
import {
  isValidSlug,
  normalizeSquadName,
  normalizeUsername,
  normalizeUsernames,
} from "../supabase/functions/wrap/validation";

describe("normalizeUsername", () => {
  it("accepts valid GitHub logins", () => {
    expect(normalizeUsername("rahul")).toBe("rahul");
    expect(normalizeUsername("  @SatyamKryo ")).toBe("satyamkryo");
    expect(normalizeUsername("a")).toBe("a");
    expect(normalizeUsername("a-b-c")).toBe("a-b-c");
    expect(normalizeUsername("user123")).toBe("user123");
  });
  it("rejects invalid logins", () => {
    expect(normalizeUsername("")).toBeNull();
    expect(normalizeUsername("-abc")).toBeNull();
    expect(normalizeUsername("abc-")).toBeNull();
    expect(normalizeUsername("a--b")).toBeNull();
    expect(normalizeUsername("has space")).toBeNull();
    expect(normalizeUsername("bad/slash")).toBeNull();
    expect(normalizeUsername("a".repeat(40))).toBeNull();
    expect(normalizeUsername("../../etc")).toBeNull();
    expect(normalizeUsername(123)).toBeNull();
    expect(normalizeUsername("emoji😀")).toBeNull();
  });
  it("strips zero-width characters", () => {
    expect(normalizeUsername("rah\u200bul")).toBe("rahul");
  });
});

describe("normalizeSquadName", () => {
  it("trims and collapses whitespace", () => {
    expect(normalizeSquadName("  The   Merge   Conflicts ")).toBe("The Merge Conflicts");
  });
  it("strips control characters", () => {
    expect(normalizeSquadName("A\u0000B\nC")).toBe("A B C");
  });
  it("clamps to 40 chars", () => {
    expect(normalizeSquadName("x".repeat(100))?.length).toBe(40);
  });
  it("rejects markup and empty names", () => {
    expect(normalizeSquadName("<script>alert(1)</script>")).toBeNull();
    expect(normalizeSquadName("   ")).toBeNull();
    expect(normalizeSquadName(42)).toBeNull();
  });
  it("allows unicode names", () => {
    expect(normalizeSquadName("टीम विकेट")).toBe("टीम विकेट");
  });
});

describe("normalizeUsernames", () => {
  it("dedupes and keeps order", () => {
    const r = normalizeUsernames(["Rahul", "priya", "rahul"]);
    expect(r.usernames).toEqual(["rahul", "priya"]);
    expect(r.error).toBeUndefined();
  });
  it("enforces 2..8", () => {
    expect(normalizeUsernames(["a"]).error).toBe("too_few_users");
    expect(normalizeUsernames(["a", "b", "c", "d", "e", "f", "g", "h", "i"]).error).toBe("too_many_users");
    expect(normalizeUsernames("notarray").error).toBe("invalid_usernames");
  });
  it("reports the bad username", () => {
    const r = normalizeUsernames(["ok", "bad name"]);
    expect(r.error).toBe("invalid_username");
    expect(r.bad).toBe("bad name");
  });
});

describe("isValidSlug", () => {
  it("accepts generated slugs and rejects junk", () => {
    expect(isValidSlug("abcde23456")).toBe(true);
    expect(isValidSlug("../../x")).toBe(false);
    expect(isValidSlug("ABC")).toBe(false);
    expect(isValidSlug("")).toBe(false);
    expect(isValidSlug(null)).toBe(false);
  });
});
