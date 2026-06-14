---
description: Generate, test, and review ONE module from its LLD (gated). Use when you want a single module, not the whole flow.
---
Module: $ARGUMENTS

Run Phase 2 of the factory for just this one module:
1. **design-parser** extracts this module's contract + acceptance criteria from
   docs/lld. Present it and STOP for approval (plan mode).
2. **implementer** writes the code.
3. **test-author** writes tests from the acceptance criteria.
4. **verifier** runs `node scripts/verify.mjs`. If it fails, loop back to step 2.
5. **reviewer** reviews the diff vs the contract. If issues, loop back to step 2.
6. Summarize and STOP for approval before any commit.
