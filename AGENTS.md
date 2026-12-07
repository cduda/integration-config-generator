# Development Instructions

Apply the shared standards in `instructions/` and the repository-specific standards in `instructions/repository/` when they match the files or task being changed.

## Shared standards

- `instructions/general-development.instructions.md` — cross-cutting design, security, and verification practices
- `instructions/nodejs.instructions.md` — Node.js runtime, CLI, dependencies, and resource handling
- `instructions/typescript.instructions.md` — TypeScript type safety and implementation practices
- `instructions/documentation.instructions.md` — documentation and API comment practices
- `instructions/jest.instructions.md` — Jest guidance only for repositories that use Jest

The repository's package manifest, lockfile, configuration, and existing conventions are authoritative for supported runtimes, tools, and commands. Shared guidance must not override them.

## Repository-specific guidance

Add standards unique to this repository as separate Markdown instruction files under `instructions/repository/`. Keep them focused on domain behavior, architecture, APIs, deployment, or tools that are not universal. Add or update a bullet here so contributors know when the file applies. Do not add repository-specific assumptions to shared instruction files.

For this repository, see `instructions/repository/integration-config-generator.instructions.md`.
