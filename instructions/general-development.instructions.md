---
description: Cross-cutting development principles for maintainable and secure software
applyTo: "**/*"
---

# General Development Practices

## Change scope and design
- Understand the existing code and follow established project conventions before changing structure.
- Make the smallest complete change that solves the underlying problem. Update directly affected callers, documentation, and existing tests.
- Keep modules cohesive and dependencies explicit. Avoid needless indirection, duplicated implementations, speculative features, and compatibility shims that are no longer needed.
- Preserve backwards compatibility unless a breaking change is requested or required; document user-visible changes.

## Correctness and maintainability
- Validate data where it enters the system; keep validation rules close to the boundary and business invariants explicit.
- Prefer clear control flow and meaningful names over cleverness. Comments should explain intent, constraints, or non-obvious tradeoffs.
- Handle errors at the level that can make a meaningful decision. Preserve useful context and never swallow failures silently.
- Consider empty, invalid, boundary, and failure inputs appropriate to the changed behavior.

## Security and privacy
- Treat external input as untrusted. Apply context-appropriate validation, authorization, and output encoding.
- Keep credentials and sensitive configuration out of source code, logs, examples, and generated artifacts. Follow least privilege and use trusted platform/library security features.
- Avoid unsafe deserialization, command construction, path handling, and dynamic evaluation. Use parameterized APIs when interacting with databases or shells.
- Do not collect or expose more personal or confidential data than required.

## Dependencies and performance
- Prefer existing dependencies and platform APIs. Evaluate maintenance, licensing, security, and bundle/runtime impact before adding a dependency.
- Avoid unnecessary work, allocations, and I/O, but do not trade clarity for speculative optimization. Measure when performance is a requirement.
- Clean up resources and temporary artifacts. Keep generated files and local secrets out of version control unless the project explicitly requires them.

## Verification and delivery
- Run the narrowest project-defined checks that cover the change after the final edit. Do not claim checks that were not run.
- Do not broaden a change to fix unrelated pre-existing issues. Report relevant failures and their scope.
- Keep documentation and examples consistent with actual commands, configuration, and behavior.

## Examples

Validate data at the boundary and use parameterized APIs rather than building commands from input:

```typescript
// Good: validate external data, then pass it as a parameter.
function parsePageSize(value: string | null): number {
  if (value === null || !/^\d+$/.test(value)) {
    throw new Error('Page size must be a positive integer');
  }

  const pageSize = Number(value);
  if (!Number.isSafeInteger(pageSize) || pageSize < 1) {
    throw new Error('Page size must be a positive integer');
  }
  return pageSize;
}

const pageSize = parsePageSize(request.query.pageSize);
const rows = await database.query(
  'SELECT id, name FROM records WHERE owner_id = @ownerId',
  { ownerId },
);
```

```typescript
// Avoid: interpolating untrusted values into a query.
const rows = await database.query(
  `SELECT * FROM records WHERE owner_id = '${ownerId}'`,
);
```
