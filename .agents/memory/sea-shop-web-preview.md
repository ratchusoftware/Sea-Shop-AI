---
name: Sea-Shop web preview
description: Workflow-level troubleshooting rule for the Sea-Shop web artifact.
---

The Sea-Shop web preview depends on the managed web workflow actually listening on its artifact-configured port. A workflow can report “running” while the Vite process is absent or stale, producing a blank/broken preview URL.

**Why:** The browser preview failure was caused by the web service not listening, not by the storefront UI or Vite routing. Restarting the exact managed artifact workflow restored the page.

**How to apply:** When the preview is blank, probe the configured local port and inspect the managed workflow log before changing application code. Restart the existing `artifacts/sea-shop: web` workflow when the port is not responding.