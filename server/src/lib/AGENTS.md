# server/src/lib

## OVERVIEW
Shared library utilities providing core infrastructure primitives used across the server. Includes TypeScript helpers, budget tracking, telemetry, and provider-specific clients.

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| LLM clients | `anthropic-documents.ts`, `anthropic-web-search.ts` | Direct Anthropic API wrappers |
| Budget & billing | `budget.ts`, `budget-alerts.ts` | Spend tracking and alerting |
| Retries & errors | `attempt-trace.ts`, `with-retries.ts` | Exponential backoff, circuit breaker |
| App metadata | `app-version.ts`, `model-pricing.ts` | Version info and pricing |
| CLI / scripts | `service-liveness.ts`, `analytics*` | Dev tooling and monitoring |
| Schema types | `types.ts` | Shared TypeScript interfaces |

## CONVENTIONS
- All functions are pure functional with explicit error handling.
- Budget tracking uses `budget.ts` with `BudgetTracker` class for limit enforcement.
- LLM clients expose `createClient` factory with config injection.
- Telemetry follows OpenTelemetry patterns with custom spans.
- Testability: All singletons are injected or exported as factories.
- No global state; configuration passed explicitly.

## STRUCTURE
```
lib/
├── anthropic-documents.ts     # Anthropic document parsing
├── anthropic-web-search.ts    # Web search integration
├── app-version.ts             # Semver + git SHA
├── attempt-trace.ts           # Retry tracing with backoff
├── budget.ts                  # Token/USD budget tracking
├── budget-alerts.ts           # Webhook/email alerts
├── crypto-helpers.ts          # Hash, HMAC, signing
├── model-pricing.ts           # Per-model cost lookup
├── service-liveness.ts        # Health check utilities
├── with-retries.ts            # Retry decorator
└── types.ts                   # Shared interfaces
```

## UNIQUE PATTERNS
- `attempt-trace.ts` logs retry attempts with duration/backoff metrics.
- `budget.ts` exposes `trackUsage()` that throws on limit breach.
- Provider clients return `Promise<T>` with consistent error shape.