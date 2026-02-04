## 2024-05-23 - Critical Health Check
**Learning:** Legacy JavaScript code without a build system often hides critical `ReferenceError` crashes (e.g., missing functions in event listeners) that halt `DOMContentLoaded` execution entirely. These errors must be fixed ("Health Check") before any optimization can be verified.
**Action:** Always run a basic execution test (e.g., check if dynamic elements are generated) before optimizing. Guard event listeners with `typeof` checks if functions might be missing.
