---
description: Reusable documentation standards for software repositories
applyTo: "**/*.{md,mdx,ts,tsx,js,mjs,cjs}"
---

# Documentation Standards

- Keep documentation accurate, concise, and written for its intended reader. Prefer user-facing language for setup and usage, and implementation-level detail only where it helps maintainers.
- Document setup prerequisites, supported runtime versions, configuration, common commands, and important limitations in the repository's established locations.
- For public APIs, document behavior, inputs, outputs, side effects, errors, and constraints when these are not clear from names and types. Follow the project's chosen API documentation format.
- Include runnable examples with safe, fictional values. Keep examples synchronized with actual interfaces and commands.
- Update relevant documentation when user-visible behavior, setup, configuration, or supported compatibility changes. Do not add work logs or duplicate details already maintained elsewhere.
- Keep comments focused on rationale, invariants, or non-obvious behavior; remove stale comments when changing the code they describe.
- Use the existing formatting, heading structure, and terminology. Avoid repository-specific architecture rules in shared guidance; put those in separate repository-specific instruction files.
