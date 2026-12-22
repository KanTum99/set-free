# server/src DB

## OVERVIEW
Database schema, migrations, and access layer.

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Migrations | `db/migrations` | SQL/TS migration files |
| Query Layer | `db/` | Access layer |

## CONVENTIONS
- Idempotent migrations using `ON CONFLICT`.
