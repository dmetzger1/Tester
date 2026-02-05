## 2025-10-26 - Legacy Code Health Check
**Learning:** Performance optimizations can be blocked by latent runtime errors (e.g., `ReferenceError` from missing functions) that halt script execution before the target code runs.
**Action:** Always perform a "Health Check" (run app, check console) to verify the baseline is functional before optimizing. Fix blocking crashes first.
