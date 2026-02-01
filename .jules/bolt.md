## 2026-02-01 - Legacy Code Silent Crashes
**Learning:** In vanilla JS apps, a single `ReferenceError` in an event listener setup (inside `DOMContentLoaded`) can silently abort the entire initialization block. This can prevent unrelated dynamic UI elements from rendering, making them appear "hidden" to tests.
**Action:** Always verify console logs for runtime errors immediately when elements are unexpectedly missing or hidden, before investigating CSS or logic deep dives.
