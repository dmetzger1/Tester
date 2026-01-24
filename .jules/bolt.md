# BOLT'S JOURNAL ⚡

## 2026-01-24 - [Fix Before Optimize]
**Learning:** Performance optimizations are impossible to verify if the baseline application crashes on load. Always verify the application runs *before* applying the optimization, even if it requires a small bug fix first. In this case, undefined event handlers were crashing the app, hiding the unoptimized DOM generation.
**Action:** Include a "Health Check" step in the Profile phase to ensure the app is fundamentally functional.

## 2026-01-24 - [DocumentFragment Batching]
**Learning:** Batching DOM insertions using `DocumentFragment` is a classic optimization that also significantly improves code readability when refactoring from condensed one-liners.
**Action:** Look for loops appending directly to the DOM and refactor them to use fragments.
