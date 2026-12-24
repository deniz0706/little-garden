# Temporary integration QA: PR #167 + PR #170

This branch validates the combined hidden-tab rendering and storage-hardening changes.

- PR #170 is the base implementation for save recovery, guarded preferences, and private-letter storage.
- PR #167 contributes hidden-tab animation-loop suspension and skips Canvas redraws while the document is hidden.
- The combined `app.js` was assembled with both sets of changes present.
- `scripts/test_growth.mjs` and `scripts/test_reduced_motion.mjs` come from PR #167.
- The storage regression tests and validation workflow come from PR #170.

This is a temporary integration-only branch. It is not a product merge decision. Device acceptance, OS-level process termination, and real browser quota/eviction behavior remain outside automated CI.

CI trigger: documentation-only follow-up commit to ensure the combined validation workflow is scheduled.
