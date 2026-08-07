---
name: Sea-Shop mobile icons
description: Android icon-font loading requirement for the Sea-Shop Expo app.
---

The Expo app uses Ionicons and Feather from `@expo/vector-icons`. Their bundled fonts must be included in the root font-loading gate before the navigation tree renders.

**Why:** Android can render the screen before the vector icon font is ready, producing blank or missing glyphs even though the JavaScript bundle succeeds.

**How to apply:** When adding another Expo icon family, include its `.font` map in the root `useFonts` call and wait for it alongside the text fonts.