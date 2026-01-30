## 2025-01-30 - Legacy Code Crashes
**Learning:** Legacy codebases may have "dead" event listeners that reference missing functions. These can cause `ReferenceError` during `DOMContentLoaded`, silently halting the entire script execution.
**Action:** Always wrap event listener attachments for potentially missing functions with `typeof func !== 'undefined'` checks instead of commenting them out or removing them, to preserve intent while fixing the crash.
