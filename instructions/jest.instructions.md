---
description: Reusable testing practices for TypeScript and JavaScript projects that use Jest
applyTo: "**/*.{test,spec}.{js,cjs,mjs,ts,cts,mts}"
---

# Jest Testing Standards

Use these rules when Jest is the repository's test runner. The repository's existing test framework and configuration take precedence; do not add Jest solely to follow this file.

## Test design
- Test observable behavior and important contracts, not private implementation details or source text.
- Keep tests deterministic, isolated, and fast. Do not depend on test order, wall-clock timing, external services, or shared mutable state.
- Name tests for the scenario and expected result. Group related cases with `describe` and use a clear Arrange–Act–Assert structure.
- Cover normal behavior, meaningful boundary inputs, and failure paths. Prefer a few high-value cases over redundant assertions.
- Use real implementations for simple logic. Mock at external boundaries (network, filesystem, database, time) when needed; avoid mocking the code under test or internal behavior without a clear reason.

## Jest practices
- Use `jest.fn()` and `jest.spyOn()` for focused mocks and spies. Restore spies and reset state between tests where needed; choose `clearAllMocks`, `resetAllMocks`, or `restoreAllMocks` according to the desired semantics.
- Prefer typed mocks (`jest.Mocked<T>` and `jest.mocked(value)`) in TypeScript. Avoid `as any` to bypass mock typing.
- Await promises and use Jest's async matchers. Never leave asynchronous work unawaited; avoid arbitrary sleeps and open handles.
- Assert specific values and errors. For rejected promises, use `await expect(promise).rejects...`; assert important error types or messages where they form part of the contract.
- Use fake timers only when time behavior is under test, and restore real timers after each case.
- Avoid snapshots for complex or frequently changing output. If snapshots are appropriate, keep them small and review changes intentionally.

## Project integration
- Follow existing test file naming, setup files, module transforms, path aliases, and coverage configuration.
- Add tests only when requested or when the task explicitly requires coverage for a consumer-visible edge case; do not create tests that merely restate implementation details.
- Run the narrowest relevant Jest command first, then any broader project-defined check required for the change.

## Example

Mock an external boundary, reset it between tests, and assert the returned value or rejected error:

```typescript
interface User {
  id: string;
  name: string;
}

interface UserRepository {
  findById(id: string): Promise<User | undefined>;
}

async function getUser(repository: UserRepository, id: string): Promise<User | undefined> {
  return repository.findById(id);
}

describe('getUser', () => {
  const findById = jest.fn<UserRepository['findById']>();
  const repository = { findById };

  beforeEach(() => {
    findById.mockReset();
  });

  it('returns the matching user', async () => {
    const user = { id: 'user-123', name: 'Ada' };
    findById.mockResolvedValueOnce(user);

    await expect(getUser(repository, user.id)).resolves.toEqual(user);
    expect(findById).toHaveBeenCalledWith(user.id);
  });

  it('propagates repository failures', async () => {
    findById.mockRejectedValueOnce(new Error('Database unavailable'));

    await expect(getUser(repository, 'user-123'))
      .rejects.toThrow('Database unavailable');
  });
});
```
