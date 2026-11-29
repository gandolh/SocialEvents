---
summary: The design questions that are still open (none since 2026-11-28: no cover images, bcrypt kept)
updated: 2026-11-28
---

# Open questions

Only genuinely unresolved items. Delete each the moment it's answered.

Nothing is open.

Settled 2026-11-28, in the owner's grill of open questions:

- **Event cover images: none.** The owner's call. The approved redesign of
  2026-11-13 ("the open invitation") shows events through their category
  colour, and the Stitch mock-up's photo banner predates it. No image field,
  no upload, no generated banner.
- **bcrypt's native build: kept.** A technical call. bcrypt 6.0.0 ships
  prebuilt binaries (`node_modules/bcrypt/prebuilds/linux-x64` among them),
  so a deploy needs no node-gyp, and `bcryptjs` is not needed.
