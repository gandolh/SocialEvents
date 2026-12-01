import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env["SOCIALEVENTS_URL"] ?? "http://localhost:3009";

export default defineConfig({
  testDir: "./tests",
  outputDir: join(__dirname, ".output/results"),
  globalSetup: "./global-setup.ts",
  workers: 2,
  fullyParallel: false,
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    locale: "en-US",
    timezoneId: "UTC",
    colorScheme: "light",
    storageState: join(__dirname, ".output/alex.json"),
  },
});
