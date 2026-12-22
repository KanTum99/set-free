# server/src

## OVERVIEW
Main server codebase: HTTP routes, providers, database, services, and utilities.

## STRUCTURE
```
server/src/
├── lib/           # Shared utilities and helpers
├── providers/     # LLM and integration providers
├── routes/        # HTTP API handlers
├── db/            # Database schema and migrations
├── services/      # Business logic and compression
├── middleware/    # Request middleware
├── scripts/       # Utility scripts
├── docs/          # Documentation
└── __tests__/     # Test suite
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Entry | `index.ts` | Main server entry |
| DB | `db/migrations` | SQL/TS migration files |
| Testing | `__tests__/` | Vitest-based test suite |

## CONVENTIONS
- Idempotent migrations using `ON CONFLICT ... DO NOTHING`
- Providers implement standard interfaces for pluggable model interaction
- Functional composition pattern in services
- Express-compatible middleware patterns
- High reference count: 1566+ exports via index files

## ANTI-PATTERNS
- Transient 404 must NEVER retire a healthy model
- Cloud metadata addresses and link-local ranges: ALWAYS blocked
- Terminal finish_reason, ALWAYS present: calls win over a sloppy finish
- Null context_window means 'unknown' and is NEVER filtered

## COMMANDS
```bash
# Development
bun run dev
# Testing
bun test
# Build
bun run build
```