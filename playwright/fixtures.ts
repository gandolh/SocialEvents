import { join } from "node:path";
import { test as base, expect, type Page } from "@playwright/test";

export const NOW = new Date("2026-11-12T10:00:00.000Z");

export const SIZES = {
  desktop: { width: 1280, height: 800 },
  phone: { width: 390, height: 844 },
  small: { width: 360, height: 800 },
} as const;

export const stateOf = (user: string) => join(__dirname, ".output", `${user}.json`);

export type Theme = "light" | "dark";

export async function open(page: Page, path: string, theme: Theme = "light"): Promise<void> {
  const address = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": address });
  await page.clock.setFixedTime(NOW);
  await page.addInitScript((value) => localStorage.setItem("socialevents-theme", value), theme);
  await page.goto(path);
}

export const test = base;
export { expect };
