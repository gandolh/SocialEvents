import { houseStyle } from "./vendor/house-style/eslint.config.js";

export default [
  ...houseStyle({
    root: import.meta.dirname,
    web: "client/src",
    server: "server/src",
    console: ["server/src/server.ts", "server/src/db/migrate.ts", "server/src/seed/seed.ts", "server/src/config.ts"],
    env: ["server/src/config.ts"],
    tailwind: { css: "client/src/styles/index.css", order: true },
    ignores: ["data/**", "client/dist-types/**", "playwright/.output/**"],
  }),
];
