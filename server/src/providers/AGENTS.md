# server/src/providers

## OVERVIEW
Provider implementations for various LLM APIs and third-party services. All providers conform to a common interface defined in `base.ts`, enabling pluggable model selection at runtime.

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Base interface | `base.ts` | Abstract `Provider` class with `completion`, `embedding`, `stream` |
| Anthropic | `anthropic.ts` | `createAnthropicProvider` factory |
| OpenAI | `openai.ts` | Chat/completions, embeddings, audio |
| Google | `google.ts` | Gemini, Imagen, Vertex AI |
| OpenAI-compat | `openai-compat.ts` | Generic OpenAI-compatible endpoints |
| Aicide | `aclide.ts` | Custom provider for Aicide platform |
| Airforce | `airforce.ts` | Airforce GPU inference backend |
| Apinex | `apinex.ts` | Apinex inference service |
| Groq | `groq.ts` | Groq LPU inference |
| Replicate | `replicate.ts` | Replicate API for open models |
| Together AI | `togetherai.ts` | Together AI API wrapper |
| Vertex AI | `vertexai.ts` | Google Cloud Vertex AI |

## CONVENTIONS
- Every provider exports `create<Name>Provider(config)` factory function.
- Config objects are validated via `zod` schemas in provider files.
- Streaming uses `AsyncIterable<Chunk>` with `chunk.type` discriminator.
- Error handling maps provider-specific errors to common `ProviderError` hierarchy.
- Rate limiting is provider-local; global rate limits enforced in `services/`.
- `index.ts` re-exports all providers for unified import: `from 'providers'`.
- Tests mock providers via `test-utils/providers.ts`.

## STRUCTURE
```
providers/
├── base.ts                  # Abstract base class + error types
├── anthropic.ts             # Anthropic Claude API
├── openai.ts                # OpenAI Chat, Embeddings, Audio
├── google.ts                # Google Gemini, Imagen, Vertex
├── openai-compat.ts         # Generic OpenAI-compatible endpoints
├── aclide.ts                # Aicide proprietary API
├── airforce.ts              # Airforce GPU backend
├── apinex.ts                # Apinex inference
├── groq.ts                  # Groq LPU
├── replicate.ts             # Replicate API
├── togetherai.ts            # Together AI
├── vertexai.ts              # Google Vertex AI
├── index.ts                 # Unified exports
└── test-utils/
    └── providers.ts         # Mock providers for tests
```

## ANTI-PATTERNS (PROVIDER-SPECIFIC)
- **Never** call provider APIs directly without timeout/cancellation.
- **Never** hardcode API keys in code; use `process.env` only.
- **Never** stream without backpressure handling.
- **Never** assume `usage` field exists on provider responses.
- **Never** mix streaming and non-streaming responses in same call.

## COMMANDS
```bash
# Update provider typings
bun run scripts:generate-provider-types
# Run provider contract tests
bun test providers
```