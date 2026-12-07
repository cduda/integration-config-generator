---
description: Reusable standards for Node.js applications and command-line tools
applyTo: "**/*.{js,cjs,mjs,ts,cts,mts}"
---

# Node.js Standards

- Follow the Node.js version and module format declared by the repository (`engines`, package metadata, and compiler configuration). Do not introduce APIs unsupported by the supported runtime.
- Use the existing package manager, lockfile, scripts, and dependency conventions. Add dependencies only when they provide meaningful value; prefer maintained, established packages.
- Keep executable entry points thin: parse arguments/configuration, validate inputs, invoke reusable logic, and report failures with a non-zero exit code.
- Treat environment variables, command-line arguments, files, and network responses as untrusted input. Validate them at the boundary and produce actionable errors without exposing secrets.
- Use `node:` specifiers for built-in modules where consistent with the project. Prefer asynchronous filesystem and network APIs for work that could block the event loop.
- Manage files, streams, sockets, child processes, and other resources with explicit cleanup, including failure paths. Respect cancellation and backpressure when relevant.
- Do not block the event loop with long synchronous work in server or interactive applications. For CPU-heavy work, use suitable worker/process mechanisms only when justified.
- Keep process-specific behavior (signals, exit codes, console output) at the application boundary; keep reusable modules free of unnecessary process-global state.
- Avoid logging sensitive values. Never commit credentials or generated secrets; use documented configuration mechanisms and safe example values.
- Test observable behavior using the repository's chosen test runner. Do not change the runner or runtime requirements as a side effect of unrelated work.
