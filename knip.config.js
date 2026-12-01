import preset from "./vendor/house-style/knip.json" with { type: "json" };

export default {
  ...preset,
  workspaces: {
    ".": {
      entry: ["scripts/*.mjs", "playwright/global-setup.ts", "playwright/tests/*.spec.ts"],
    },
  },
};
