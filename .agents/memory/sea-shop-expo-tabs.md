---
name: Sea-Shop Expo tabs
description: Stable tab-navigation constraint for the Sea-Shop Expo app.
---

The shared Sea-Shop tab layout uses the classic Expo Router `Tabs` navigator with Feather icons on all platforms. Experimental `NativeTabs`, `SymbolView`, and liquid-glass imports are not part of the startup path.

**Why:** Expo Go Android can fail before rendering when experimental iOS tab modules are imported from a shared layout, even if the code conditionally avoids rendering them. The Android export can still succeed while the runtime shows “Something went wrong.”

**How to apply:** Keep experimental iOS-only navigation in a separately loaded platform-specific module, or use the stable classic tabs for the shared app layout.