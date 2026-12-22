# FreeLLMAPI Refactor Plan

**Objective**: Reduce technical debt by breaking down "God files", improving type safety, and improving maintainability while preserving the single-user, self-hosted proxy gateway architecture.

**Status**: Updated after self-review

---

## Phase 1: High-Impact, Low-Risk Refactors

### 1.1. Extract Route Handlers from `proxy.ts` (Priority: HIGH)

**Problem**:
- `server/src/routes/proxy.ts` is **3359 lines** and violates Single Responsibility Principle.
- Handles chat completions, embeddings, image/video generation, fallback, caching, streaming, and idempotency in one file.

**Solution**:
Extract route handlers into domain-specific modules:

```
server/src/routes/
├── proxy.ts (reduced to ~500 lines - only route registration)
├── chat/
│   ├── index.ts (router)
│   ├── chat-completions.ts (POST /v1/chat/completions)
│   ├── embeddings.ts (POST /v1/embeddings)
│   └── moderation.ts (POST /v1/moderations)
├── media/
│   ├── index.ts (router)
│   ├── images.ts (POST /v1/images/generations)
│   ├── video.ts (POST /v1/videos/generations)
│   └── audio.ts (POST /v1/audio/transcriptions)
└── fallback/
    ├── index.ts (router)
    └── fallback.ts (POST /v1/fallback)
```

**Implementation Steps**:
1. Create `server/src/routes/chat/` directory.
2. Move `chat-completions.ts` handler logic from `proxy.ts` to `server/src/routes/chat/chat-completions.ts`.
3. Create router in `server/src/routes/chat/index.ts` that mounts the handler.
4. Repeat for embeddings and moderation.
5. Update imports in `app.ts` to use the new route structure.
6. Remove extracted code from `proxy.ts`.

**Benefits**:
- Reduces `proxy.ts` by ~80%.
- Each handler is now testable in isolation.
- Easier to add new endpoints (e.g., `tool_calls`).

**Verification**:
- Run `bun test` in `server/src/__tests__/routes/proxy.test.ts` to ensure no regression.
- Verify `/v1/chat/completions` still responds correctly via `curl`.

---

### 1.2. Extract `lib/fallback-loop.ts` into Domain Modules (Priority: HIGH)

**Problem**:
- `server/src/lib/fallback-loop.ts` is **1677 lines** and contains complex retry orchestration, error classification, and hedging logic.
- High cognitive complexity with nested try/catch/finally blocks and state management.
- 20 occurrences of `any` type.

**Solution**:
Extract into focused modules:

```
server/src/lib/fallback/
├── index.ts (orchestrator - ~200 lines)
├── strategy.ts (retry/hedge strategies - ~300 lines)
├── error-classification.ts (error type matching - ~250 lines)
├── state.ts (attempt state management - ~200 lines)
├── headers.ts (fallback/exhaustion headers - ~150 lines)
└── types.ts (shared types)
```

**Implementation Steps**:
1. Create `server/src/lib/fallback/` directory.
2. Extract `newFallbackState`, `runFallbackLoop` to `index.ts`.
3. Extract retry/hedge logic to `strategy.ts`.
4. Extract error classification helpers to `error-classification.ts`.
5. Extract attempt record state to `state.ts`.
6. Extract header helpers to `headers.ts`.
7. Update imports in `proxy.ts` and `router.ts`.

**Benefits**:
- Reduces `fallback-loop.ts` by ~75%.
- Makes retry logic testable in isolation.
- Easier to add new fallback strategies.

**Verification**:
- Run `bun test` in `server/src/__tests__/lib/fallback-loop.test.ts` (980 lines).
- Verify fallback behavior with `curl` against `/v1/chat/completions` with multiple keys.

---

### 1.3. Extract `lib/ratelimit.ts` into Domain Modules (Priority: HIGH)

**Problem**:
- `server/src/services/ratelimit.ts` is **1619 lines** and mixes rate limit checking, lease management, cooldown logic, and quota tracking.
- Central to all routing decisions - changes here affect the entire system.

**Solution**:
Extract into focused modules:

```
server/src/services/ratelimit/
├── index.ts (main service - ~200 lines)
├── limits.ts (RPM/RPD/TPM/TPD checking - ~300 lines)
├── leases.ts (concurrency lease management - ~250 lines)
├── cooldowns.ts (cooldown tracking and expiry - ~250 lines)
├── provider-quota.ts (provider-wide caps - ~200 lines)
└── types.ts (shared types)
```

**Implementation Steps**:
1. Create `server/src/services/ratelimit/` directory.
2. Extract rate limit checking to `limits.ts`.
3. Extract lease management to `leases.ts`.
4. Extract cooldown logic to `cooldowns.ts`.
5. Extract provider quota to `provider-quota.ts`.
6. Update imports in `router.ts` and `keys.ts`.

**Benefits**:
- Reduces `ratelimit.ts` by ~75%.
- Makes rate limit logic testable in isolation.
- Easier to modify quota algorithms.

**Verification**:
- Run `bun test` in `server/src/__tests__/services/ratelimit.test.ts` (if exists).
- Verify rate limit headers in `/v1/chat/completions` responses.

---

### 1.4. Extract Route Handlers from `keys.ts` (Priority: MEDIUM)

**Problem**:
- `server/src/routes/keys.ts` is **1996 lines**. Contains CRUD, validation, health checks, and export/import logic mixed together.

**Solution**:
Extract keys-specific services:

```
server/src/services/keys/
├── index.ts (main service - ~200 lines)
├── validation.ts (key validation logic - ~150 lines)
├── health.ts (health check logic - ~200 lines)
├── export.ts (export/import logic - ~250 lines)
└── quota.ts (quota management - ~150 lines)
```

**Implementation Steps**:
1. Create `server/src/services/keys/` directory.
2. Move validation logic to `validation.ts`.
3. Move health check logic to `health.ts`.
4. Move export/import logic to `export.ts`.
5. Move quota logic to `quota.ts`.
6. Update imports in `keys.ts` and `app.ts`.

**Benefits**:
- Reduces `keys.ts` by ~70%.
- Easier to test key validation and health checks independently.

**Verification**:
- Run `bun test` in `server/src/__tests__/routes/keys.test.ts`.
- Verify `/api/keys` endpoints still work.

---

### 1.5. Extract Scoring Logic from `router.ts` (Priority: HIGH)

**Problem**:
- `server/src/services/router.ts` is **2570 lines** and mixes routing strategy, scoring, penalty decay, and key selection.

**Solution**:
Extract scoring and strategy logic into separate modules:

```
server/src/services/routing/
├── index.ts (router service - ~300 lines)
├── scoring.ts (scoring algorithms - ~400 lines)
├── strategy/
│   ├── index.ts
│   ├── priority.ts
│   ├── balanced.ts
│   ├── smartest.ts
│   ├── fastest.ts
│   └── custom.ts
├── penalties.ts (penalty decay logic - ~200 lines)
└── key-selection.ts (key selection strategy - ~150 lines)
```

**Implementation Steps**:
1. Create `server/src/services/routing/` directory.
2. Extract scoring functions to `server/src/services/routing/scoring.ts`.
3. Extract penalty management to `server/src/services/routing/penalties.ts`.
4. Extract key selection to `server/src/services/routing/key-selection.ts`.
5. Extract each strategy to its own file in `server/src/services/routing/strategy/`.
6. Update imports in `router.ts` to use the new modules.
7. Remove extracted code from `router.ts`.

**Benefits**:
- Reduces `router.ts` by ~60%.
- Easier to add new routing strategies (e.g., `reliability-first`).
- Scoring algorithms can be unit-tested independently.

**Verification**:
- Run `bun test` in `server/src/__tests__/services/router.test.ts`.
- Verify routing decisions are unchanged by comparing routing logs.

---

### 1.6. Extract Large Library Files (Priority: MEDIUM)

**Problem**:
- `server/src/lib/proxy.ts` is **1154 lines** - HTTP proxy dispatch logic.
- `server/src/services/media.ts` is **1560 lines** - image/video/audio generation.
- `server/src/services/catalog-sync.ts` is **1284 lines** - catalog synchronization.
- `server/src/lib/error-classify.ts` is **760 lines** with 21 `any` usages.

**Solution**:
Extract each into domain-focused modules (similar pattern to above).

**Implementation Steps**:
1. For each file, identify logical boundaries.
2. Create subdirectories under `server/src/lib/` or `server/src/services/`.
3. Extract modules and update imports.
4. Add unit tests for extracted logic.

**Benefits**:
- Reduces cognitive load per file.
- Improves testability.
- Easier to maintain.

**Verification**:
- Run relevant test files.
- Verify functionality with `curl` against endpoints.

---

## Phase 2: Type Safety Improvements

### 2.1. Eliminate `any` in `server/src` (Priority: HIGH)

**Problem**:
- **357** occurrences of `any` in `server/src` (non-test code).
- Highest concentrations: `proxy.ts` (27), `keys.ts` (26), `anthropic.ts` (25), `error-classify.ts` (21), `fallback-loop.ts` (20).

**Solution**:
Replace `any` with proper types:

1. **`proxy.ts`** (27 occurrences):
   - Replace `any` in `req.body` with `ChatCompletionRequest` from `shared/types.ts`.
   - Replace `any` in error handling with `Error` or custom error types.
   - Replace `any` in streaming response with `ChatCompletionChunk`.

2. **`keys.ts`** (26 occurrences):
   - Replace `any` in API key creation/update with `ApiKeyCreate` and `ApiKeyUpdate` types.
   - Replace `any` in export/import with proper interfaces.

3. **`anthropic.ts`** (25 occurrences):
   - Replace `any` in request body with `AnthropicMessageRequest` (if it exists).
   - Replace `any` in response with `AnthropicMessageResponse`.

4. **`error-classify.ts`** (21 occurrences):
   - Replace `any` in error matching with proper error type guards.
   - Add specific error type definitions.

5. **`fallback-loop.ts`** (20 occurrences):
   - Replace `any` in attempt records with `AttemptRecord` type.
   - Replace `any` in error handling with typed errors.

**Implementation Steps**:
1. Run `grep -rn "\bany\b" server/src --include="*.ts" --exclude="*.test.ts" | grep -v "// "` to list all occurrences.
2. For each occurrence:
   - Identify the context.
   - Create or use an existing proper type.
   - Replace `any` with the proper type.
   - Run TypeScript compiler to verify no errors.

**Benefits**:
- Eliminates type safety issues.
- Improves IDE autocompletion and static analysis.
- Reduces runtime errors.

**Verification**:
- Run `bun run typecheck` (if available).
- Run `bun test` to ensure no tests break.
- Run ESLint with `@typescript-eslint/no-explicit-any` rule enabled.

---

### 2.2. Add Missing Type Definitions (Priority: MEDIUM)

**Problem**:
- Some error handling uses `any` or `unknown` when specific error types exist.

**Solution**:
1. Create `server/src/lib/errors.ts` with custom error types:
   - `RoutingError`
   - `RateLimitError`
   - `ProviderUnavailableError`
   - `KeyValidationError`

2. Use these types instead of `any` in error handling.

**Implementation Steps**:
1. Define error classes in `server/src/lib/errors.ts`.
2. Update error handling in `proxy.ts`, `router.ts`, and `keys.ts`.
3. Update test expectations accordingly.

**Benefits**:
- Better error reporting and debugging.
- Easier to catch specific error cases.

---

## Phase 3: CLI & Desktop Refactors

### 3.1. Extract Tools Configuration from `tools.ts` (Priority: MEDIUM)

**Problem**:
- `cli/src/tools.ts` is **1174 lines**. Contains configuration for all supported tools.

**Solution**:
Extract tools into individual files:

```
cli/src/tools/
├── index.ts (main exports - ~100 lines)
├── claude/
│   ├── index.ts
│   └── setup.ts
├── codex/
│   ├── index.ts
│   └── setup.ts
├── opencode/
│   ├── index.ts
│   └── setup.ts
└── ... (other tools)
```

**Implementation Steps**:
1. Create `cli/src/tools/` directory.
2. Extract each tool's configuration to its own file.
3. Update imports in `cli/src/tools.ts`.

**Benefits**:
- Reduces `tools.ts` by ~80%.
- Easier to add new tools.

**Verification**:
- Run `freellmapi --help` to verify output.
- Run `freellmapi setup-claude --help` to verify tool works.

---

## Phase 4: Documentation & Testing

### 4.1. Add Unit Tests for Extracted Modules (Priority: MEDIUM)

**Problem**:
- Extracted modules lack unit tests.

**Solution**:
1. Add tests for `server/src/services/routing/scoring.ts`.
2. Add tests for `server/src/services/routing/penalties.ts`.
3. Add tests for `server/src/services/keys/validation.ts`.
4. Add tests for extracted route handlers.

**Implementation Steps**:
1. Create test files in `server/src/__tests__/services/routing/`.
2. Create test files in `server/src/__tests__/routes/chat/`.
3. Run tests to verify behavior.

**Benefits**:
- Improves code maintainability.
- Reduces regression risk.

**Verification**:
- Run `bun test` to ensure all tests pass.
- Run coverage report to verify new tests.

---

### 4.2. Add Integration Tests for Refactored Routes (Priority: MEDIUM)

**Problem**:
- Integration tests are scattered and incomplete.

**Solution**:
1. Add integration tests for `/v1/chat/completions` in `server/src/__tests__/integration/full-flow.test.ts`.
2. Add integration tests for `/api/keys` in `server/src/__tests__/routes/keys.test.ts`.
3. Add integration tests for `/v1/fallback` in `server/src/__tests__/routes/fallback.test.ts`.

**Implementation Steps**:
1. Write tests that hit the actual endpoints.
2. Verify responses match expected behavior.
3. Add cleanup logic to reset state between tests.

**Benefits**:
- Ensures refactored code works end-to-end.
- Improves confidence in refactoring.

**Verification**:
- Run `bun test` in `server/src/__tests__/integration/`.
- Run `bun test` in `server/src/__tests__/routes/`.

---

## Phase 5: Documentation Updates

### 5.1. Update Architecture Documentation (Priority: LOW)

**Problem**:
- Architecture docs exist but don't reflect the new structure.

**Solution**:
1. Update `docs/en/architecture/00-high-level-index.md`.
2. Add diagrams showing the new module structure.
3. Update API documentation to reflect new endpoints.

**Implementation Steps**:
1. Draw new architecture diagram.
2. Update docs with new structure.
3. Update OpenAPI spec if needed.

**Benefits**:
- Improves onboarding for new contributors.
- Reduces confusion about code structure.

**Verification**:
- Verify docs match actual code structure.
- Run `bun test` to ensure no regression.

---

## Summary

### Expected Outcomes

1. **Reduced File Sizes**:
   - `proxy.ts`: 3359 lines → ~500 lines (85% reduction)
   - `router.ts`: 2570 lines → ~300 lines (88% reduction)
   - `keys.ts`: 1996 lines → ~600 lines (70% reduction)
   - `fallback-loop.ts`: 1677 lines → ~200 lines (88% reduction)
   - `ratelimit.ts`: 1619 lines → ~200 lines (88% reduction)
   - `tools.ts`: 1174 lines → ~100 lines (91% reduction)

2. **Improved Type Safety**:
   - Eliminates 357 occurrences of `any` in `server/src`.
   - Adds proper type definitions for errors and requests.

3. **Better Maintainability**:
   - Each module has a single responsibility.
   - Easier to add new features.
   - Easier to test individual components.

4. **No Breaking Changes**:
   - All refactoring preserves the public API.
   - All existing tests pass.
   - No changes to database schema.

### Risk Assessment

**Low Risk**:
- Phase 1 refactors are isolated to route handlers and services.
- No changes to database schema or core routing logic.
- All refactors preserve the public API.

**Medium Risk**:
- Phase 2 type safety changes may introduce compilation errors.
- Need to carefully replace `any` with proper types.
- May need to update test expectations.

**Low Risk**:
- Phase 3 and 4 refactors are in CLI and testing, which are less critical for the core API.

### Timeline

- **Phase 1**: 3-4 days (expanded scope)
- **Phase 2**: 2-3 days
- **Phase 3**: 1 day
- **Phase 4**: 1-2 days
- **Phase 5**: 0.5 day

**Total**: 7-10 days

---

## Appendix: File-by-File Changes

### Files to Create

**Server**:
- `server/src/routes/chat/`
- `server/src/services/routing/`
- `server/src/services/routing/strategy/`
- `server/src/services/keys/`
- `server/src/lib/fallback/`
- `server/src/services/ratelimit/`
- `server/src/lib/errors.ts`

**CLI**:
- `cli/src/tools/`

### Files to Modify

**Server**:
- `server/src/routes/proxy.ts` (reduce from 3359 to ~500 lines)
- `server/src/services/router.ts` (reduce from 2570 to ~300 lines)
- `server/src/routes/keys.ts` (reduce from 1996 to ~600 lines)
- `server/src/lib/fallback-loop.ts` (reduce from 1677 to ~200 lines)
- `server/src/services/ratelimit.ts` (reduce from 1619 to ~200 lines)
- `server/src/app.ts` (update imports)
- `server/src/index.ts` (update imports)

**CLI**:
- `cli/src/tools.ts` (reduce from 1174 to ~100 lines)
- `cli/src/index.ts` (update imports)

**Shared**:
- `shared/types.ts` (add new types if needed)

### Files to Delete

None (all extracted code is moved, not deleted).

---

## References

- [Architecture Documentation](docs/en/architecture/00-high-level-index.md)
- [OpenAPI Spec](server/src/docs/openapi.ts)
- [Existing Tests](server/src/__tests__/)