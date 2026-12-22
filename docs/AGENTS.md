# DOCS

**OVERVIEW**
Documentation for FreeLLM API, including API specs, provider integration, and project architecture.

**STRUCTURE**
docs/
├── api/          # API interface definitions
├── clients/      # SDK and client integration guides
├── en/           # English documentation
├── zh-cn/        # Chinese documentation
├── architecture.md   # High-level system design
├── OVERVIEW.md     # Project introduction
└── README.md       # Entry point

**WHERE TO LOOK**
| Task | Location | Notes |
|------|----------|-------|
| API Specs | ./api/ | Detailed interface definitions |
| Clients | ./clients/ | SDK and client integration guides |
| Translations | ./en/, ./zh-cn/ | Language-specific documentation |
| Architecture | ./architecture.md | High-level system design |

**CONVENTIONS**
- Use Markdown for documentation.
- Maintain consistency across translations using placeholders where appropriate.
- Use relative paths for internal links.
- Keep API descriptions consistent with OpenAPI specs in ./api/.

**ANTI-PATTERNS**
- Do not store API keys or secrets in any documentation files.
- Avoid absolute file paths in code examples; use project-relative paths.
- Do not duplicate documentation across translations; use shared source of truth.

**COMMANDS**
```bash
# Build docs
npm run docs:build

# Check links
npm run docs:check-links

# Lint markdown
npm run docs:lint
```

**NOTES**
- Translations are managed manually; update both en/ and zh-cn/ when changing content.
- API spec changes should be reflected in ./api/ before updating references.
- Images should be placed in respective language directories.
