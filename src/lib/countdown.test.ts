import { describe, expect, it } from "vitest";
import { seasonalEvent } from "@/content/seasonal";
import { getProduct } from "@/lib/catalog";
import { countdownText, daysUntil } from "./countdown";

const event = { month: 2, day: 14, showDaysBefore: 45 };
const at = (iso: string) => daysUntil(event, new Date(iso));

describe("daysUntil", () => {
  it("counts calendar days in Argentina, whatever the time", () => {
    expect(at("2027-01-02T12:00:00-03:00")).toBe(43);
    expect(at("2027-02-13T00:00:00-03:00")).toBe(1);
    expect(at("2027-02-13T23:59:00-03:00")).toBe(1);
    // Already the 14th in UTC, still the 13th in Buenos Aires.
    expect(at("2027-02-14T01:00:00Z")).toBe(1);
  });

  it("stays up for the whole day and hides the next one", () => {
    expect(at("2027-02-14T23:59:00-03:00")).toBe(0);
    expect(at("2027-02-15T00:00:00-03:00")).toBeNull();
  });

  it("comes back every year, across the year change", () => {
    expect(at("2027-12-30T12:00:00-03:00")).toBeNull();
    expect(at("2027-12-31T12:00:00-03:00")).toBe(45);
    expect(at("2028-01-01T12:00:00-03:00")).toBe(44);
  });
});

it("writes the countdown in singular, plural and on the day", () => {
  expect([43, 1, 0].map(countdownText)).toEqual(["Faltan 43 días.", "Falta 1 día.", "¡Es hoy!"]);
});

it("links to published products", () => {
  for (const slug of seasonalEvent.productSlugs) expect(getProduct(slug)).toBeDefined();
});
