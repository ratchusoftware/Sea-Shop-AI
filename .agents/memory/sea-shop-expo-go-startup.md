---
name: Sea-Shop Expo Go startup
description: Expo Go compatibility constraints discovered while debugging Android startup.
---

The Sea-Shop app must boot in standard Expo Go without custom native-module initialization in the root layout. Use the stable tab navigator, built-in React Native keyboard components, and the text-font loading gate only.

**Why:** Expo Go can show a generic “Something went wrong” screen for native modules that require a custom development build, even when Metro bundling and web preview succeed. Root-level initialization makes the failure happen before useful app UI appears.

**How to apply:** Avoid reintroducing `react-native-keyboard-controller`, experimental native tabs, or a root-level vector-icon font gate unless the project intentionally switches to a custom Expo development build and verifies Android runtime behavior.