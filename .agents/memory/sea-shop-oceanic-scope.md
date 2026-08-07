---
name: Sea-Shop Oceanic scope
description: Design-system extraction boundaries and approval gate for Sea-Shop consumers.
---

Sea-Shop Oceanic is the shared visual language for the existing Sea-Shop web and
Expo products. It owns tokenized foundations and reusable UI primitives; product
layouts, data-fetching behavior, and seafood-specific compositions remain in
consuming artifacts until explicitly migrated.

**Why:** The source application already has a broad reusable primitive library,
but applying the new package to app screens before review would make the
design-system approval gate ineffective and could erase app-specific behavior.

**How to apply:** Treat the presented design-system preview as the review point.
Only migrate web, Expo, or mockup surfaces after the user explicitly approves
the system and names the target surface.