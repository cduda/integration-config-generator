---
description: Reusable TypeScript coding standards for Node.js and other TypeScript projects
applyTo: "**/*.ts"
---

# TypeScript Standards

## Type safety
- Let the compiler infer obvious local types; explicitly type public function parameters and return values when it improves the contract.
- Prefer `unknown` over `any`; narrow unknown values with type guards before use. Avoid unsafe casts and non-null assertions unless an invariant is established nearby.
- Model data with interfaces, type aliases, unions, and generics. Use utility types where they clarify rather than obscure intent.
- Represent optional values intentionally. Use `?.` and `??` when their nullish semantics are correct; do not conflate valid falsy values with missing values.
- Keep compiler strictness enabled where practical; do not silence errors with broad exclusions or `@ts-ignore`.

## Design and implementation
- Keep functions and modules focused. Prefer small composable functions and composition over deep inheritance.
- Keep side effects at clear boundaries; prefer deterministic functions for transformations and business rules.
- Use `const` by default, immutable inputs where practical, and explicit mutation only when it is simpler and safe.
- Follow the repository's module system, naming, formatting, and existing architecture. Avoid introducing new patterns without a concrete need.
- Add abstractions only when they reduce real duplication or clarify a stable concept.

## Asynchronous code and errors
- Prefer `async`/`await` for readable asynchronous control flow. Await or return promises so errors propagate correctly.
- Run independent asynchronous work concurrently with `Promise.all`; use sequential awaits when operations depend on one another.
- Catch errors only when adding context, translating to a meaningful domain error, recovering, or handling at a boundary. Never silently discard failures.
- Narrow caught values (`catch (error: unknown)`) before accessing properties. Preserve the original cause when wrapping errors if supported by the runtime.
- Apply timeouts, cancellation, retries, and resource cleanup according to the operation's contract; do not add blanket retries.

## Runtime and security
- Validate untrusted input at system boundaries and distinguish validation from trusted internal types.
- Do not log secrets, credentials, tokens, or unnecessary personal data. Keep secrets out of source control and use the repository's configuration mechanism.
- Use established cryptographic and security libraries; do not implement cryptography yourself.
- Avoid unnecessary allocation, copying, or repeated computation on hot paths, while keeping code clear.

## Documentation
- Document exported APIs when behavior, constraints, or usage are not clear from types and names. Keep comments and examples accurate.
- Update documentation when changing user-visible behavior or setup. Do not add comments that merely restate the code.
