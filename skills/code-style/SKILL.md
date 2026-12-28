---
name: code-style
description: Apply JG's C# and .NET service coding preferences when writing or reviewing C# code, especially when asked to follow JG's style. Preserve repository conventions and keep changes limited to the requested behavior; use architectural and testing patterns only where they fit the project.
---

# JG Code Style

Use these preferences for new or modified C# code. They describe JG's preferred style; repository-specific instructions and the user's current request determine how they apply.

## Scope and existing repositories

- Read representative code and applicable repository guidance before editing.
- Make the smallest change that completes the requested behavior. Preserve existing public contracts, stored formats, schedules, and consumers unless a change is necessary and justified.
- Apply style to the code being changed. Do not reformat, rename, modernize, or restructure unrelated code.
- Retain established spellings such as `Persistance`, `Utilties`, and `occured` when modifying existing names or messages. Do not introduce those spellings as requirements for new repositories.
- Treat folder layouts, DTO naming, and test-fixture examples below as project conventions to adapt, not reasons to add layers or ceremony.

## C# conventions

- Use explicit constructors with injected dependencies stored in private `_camelCase` fields. Use `ILogger<T>` in services.
- Name methods with PascalCase domain verbs. Prefer no `Async` suffix in JG-style code; retain framework-required names and established repository conventions.
- Use camelCase locals, PascalCase constants, and uppercase acronyms such as `DTO`, `JSON`, `CSV`, `URL`, and `HPC` in new JG-style identifiers.
- Application services have matching `IName` interfaces and `Name` implementations. Pure static helpers and value types do not need service interfaces.
- Prefer file-scoped namespaces for new files. Leave existing block-scoped namespaces alone.
- Match filenames to types. Prefer one public type per file; small companion types used only by the containing feature may share a file.
- Use enums for closed sets, with `Unknown` or `None` only when it is a meaningful default. Preserve existing serialized names and numeric values. Digit-leading cycle names may use `_00z`.
- Use classes for mutable entities, request models, and configuration; records for immutable snapshots; sealed records for owned value objects when appropriate.
- Follow the repository's DTO naming. In repos that reserve `DTO` for persisted documents, keep that distinction. Elsewhere, choose names that explain the type's role without adding or removing suffixes mechanically.
- Use meaningful property defaults. Follow existing model conventions for required references and nullability rather than adding `null!` indiscriminately.
- Follow `.editorconfig`: otherwise use four spaces, Allman braces, blank lines between logical phases, and no trailing commas in collection initializers.
- Use existing implicit usings and nullable settings. Avoid unrelated import reordering or project-wide setting changes.

## Methods and comments

Keep methods under 50 lines, normally 10–40, including inline comments. Extract cohesive helpers when a method grows; make helpers static when they do not use instance state.

A method may exceed 50 lines only when a deliberate review finds that its sequential, tightly coupled orchestration would become harder to follow if split. Keep that exception narrow, mark meaningful phases with concise `// Phase N:` comments, and explain the reason in the change description. Do not call this an unconditional hard cap elsewhere.

- Explain why with a one-line inline comment. Use two lines only when a constraint and example genuinely need them; longer explanations belong in a contract summary or clearer code.
- Document every interface method and each non-trivial public service method with concise XML contract facts. Prefer a one-line `<summary>`; add `<param>` and `<returns>` only when useful.
- Avoid empty XML placeholders and comments that narrate obvious code. Preserve commented-out code when it records a still-relevant decision.
- Use short `// TODO:` comments for actual unfinished work.

## Architecture and composition

Match the existing repository first. A small project with `Services/` does not need a folder migration to apply this skill.

For a new service that benefits from layering, prefer vertical slices with:

- `Application/`: service interfaces, inbound request models, and application-only types.
- `Domain/`: entities, domain values, and configuration POCOs.
- `Infrastructure/`: interface implementations, persistence, and integration code.
- Presentation: `Endpoints.cs` plus static `Functions` handlers, Razor, or message handlers as appropriate.

Only create layers the project needs. Infrastructure implements application contracts; application contracts must not depend on infrastructure implementations.

- Prefer top-level `Program.cs` and a short list of named DI registration groups, such as `AddServices`, `AddCosmosServices`, and `AddServer`. Do not force a fixed number of groups.
- Prefer `MapEndpoints(this WebApplication app)` for minimal APIs and `/health-check` for a new health endpoint. Preserve established routes.
- Match existing configuration binding. JG's POCO pattern binds via `configuration.Bind(nameof(T), instance)` and registers the instance as a singleton; retain `IOptions<T>` where the project already uses it. Register and resolve the same configuration shape.
- Keep container and partition metadata with persisted types when that is the repository's convention.
- Keep implementation details internal when possible. Use `InternalsVisibleTo` only when tests need internal access; do not make types public solely for tests.

## Async and cancellation

- Use asynchronous I/O and avoid `.Result` or `.Wait()`.
- Put `CancellationToken` last and pass it to supported async calls, including EF queries and saves. Do not default it on service interfaces; framework entry points may require a default.
- Prefer sequential awaits. Use `Task.WhenAll` when operations are independent and concurrency has a clear benefit.
- Let requested cancellation propagate. Do not report normal cancellation as an operational error.

## Failures and logging

Let failures remain visible to callers unless the operation intentionally tolerates them. Do not turn a failed database or API request into a successful empty result.

- Catch where the failure can be handled, translated into the existing API contract, or isolated from independent sibling work. Avoid catches in helpers that merely repeat boundary logging.
- Catch a specific exception when it changes handling. Use `Exception ex` at a genuine operation boundary that must handle remaining failures.
- Continue after logging only when partial success is intentional and the caller can distinguish it from complete success.
- Preserve retry and failure signals for background jobs, message handlers, and transactional callers. Use `throw;` when rethrowing.
- Log an exception once at the boundary responsible for reporting it. When logging a caught exception, pass the exception and include `ex.GetType().Name` in the message body:

  ```csharp
  _logger.LogError(ex, "Report retrieval failed [{ExceptionType}] for {ReportId}",
      ex.GetType().Name, reportId);
  ```

- Use `LogDebug` for routine breadcrumbs, `LogInformation` for operational milestones, `LogWarning` for recoverable degradation, `LogError` for failures, and `LogCritical` when the service cannot continue.
- Prefer named structured placeholders. Keep positional placeholders in existing messages when changing them would create unrelated churn.
- Strip control characters and CR/LF from user-controlled strings before logging them. Use the repository's sanitizer when available.
- Use the project's established error representation. Do not introduce custom exception hierarchies or result/monad frameworks solely for style.
- A missing record may be an intentional no-op in an update; decide from the contract. Do not conceal infrastructure failures as missing records.

## UTC clock

Use one registered UTC clock source for application code that needs the current time. Reuse the existing clock abstraction; avoid scattered `DateTime.Now`, `DateTime.UtcNow`, or `DateTimeOffset.Now` calls in new service logic.

JG's default is:

```csharp
services.AddSingleton<Func<DateTime>>(() => DateTime.UtcNow);
```

Inject `Func<DateTime> getCurrentDateTime`, store it as `_getCurrentDateTime`, and call that delegate when needed. An existing `TimeProvider` or `IDateTimeProvider` is equally suitable; do not add a competing clock.

Keep application times in UTC. Convert to local time at presentation or formatting boundaries. Do not rewrite unrelated legacy time logic during a narrow change.

## Testing

Use the repository's established framework. For a new JG-style test project, prefer xUnit plus Shouldly and hand-written stubs over mocking libraries.

- Organize tests under `Tests/<ProjectName>.UnitTests/` by subject, with reusable doubles under `TestDoubles/`. Follow existing spelling and casing in established repos.
- Use a real DI container with in-memory configuration when testing service composition or integration behavior. An `IAsyncLifetime` base fixture and per-feature dependency replacements fit those tests; pure-function tests should construct their inputs directly.
- Test observable behavior, meaningful boundaries, cancellation, and compatibility where affected. Do not add tests that merely repeat implementation details or verify formatting changes.
- Prefer `MethodName_ShouldDoX_IfCondition` for unit tests and behavior narratives for end-to-end or UI tests.
- Put AAA comments on the first test when they clarify the pattern. One concept per test is the goal; related assertions may establish that concept together.
- Use shared xUnit and Shouldly imports when that is the project's pattern.
- Run the checks appropriate to the change and report material limits, such as stubbed dependencies or a different runtime used for local execution.

## Conditional infrastructure patterns

Apply these only when the project already uses the technology:

- EF Core/Cosmos: preserve partition keys and document formats; follow existing context-factory and interface registration patterns, and pass cancellation tokens.
- Hangfire/message buses: preserve retry behavior, queue priorities, and concurrency controls.
- Dapr: follow existing component files, CloudEvents, and subscription-handler wiring.
- Serilog/Datadog: follow the existing composition root and logging configuration.
- Razor/UI: follow the local component and code-behind conventions; service-field naming does not mandate renaming component state.

Do not introduce a framework, dependency, layer, or repository-wide migration simply because it appears in these examples.
