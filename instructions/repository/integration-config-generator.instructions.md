---
description: Repository-specific guidance for the integration configuration generator
applyTo: "src/**/*.ts, test/**/*.ts, templates/**/*.json, examples/**/*.json"
---

# Integration Configuration Generator

- This project is a local TypeScript CLI that generates customer-specific workflow JSON from a shared template. It is not an API client, does not make network requests, and does not use AI at runtime.
- Keep reusable generation and validation logic in `src/generator.ts`; keep command-line parsing and file I/O in `src/cli.ts` unless the architecture is deliberately changed.
- Treat templates and customer configuration as data. Validate input structure and supported values before generation; update existing examples and tests when changing the configuration contract.
- Preserve the CLI's safe output behavior: do not overwrite an existing output unless the caller explicitly opts in with `--force`.
- Keep examples fictional and credential-free. Do not add real customer endpoints, secrets, or credentials.
- Follow the package scripts and current Node.js test runner; Jest is not currently configured in this repository.
