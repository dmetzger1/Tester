## 2024-05-23 - Scope Creep vs. Broken State
**Learning:** When a legacy codebase has missing functions causing runtime errors, fully implementing them to fix the crash is considered scope creep if the task is a specific optimization.
**Action:** Instead of implementing the missing features, remove the broken event listeners or stub the functions to prevent the crash without adding new logic.
