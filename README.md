# LIFE BRIDGE

A free, multilingual pathway to real-world help during a crisis. LIFE BRIDGE does not replace emergency services, clinicians, or qualified local organizations.

## Sprint 1

- React + TypeScript web app shell
- Cloudflare Worker API and D1 schema
- Portugal emergency-number seed (112)
- Isolated Cloudflare Workers AI adapter with deterministic safety fallback
- Unit tests and deployment configuration

## Local development

Requires Node.js 20+.

```sh
npm install
npm run dev
npm test
npm run build
```

## Cloudflare setup

1. Create a D1 database and replace the placeholder ID in `wrangler.toml`.
2. Apply migrations: `npx wrangler d1 migrations apply life-bridge --local`.
3. Configure the production database ID and apply with `--remote`.
4. Deploy with `npm run deploy`.
5. Configure the Workers AI binding named `AI` in Cloudflare before enabling the model adapter.

The app must never claim that emergency services or a human responder have been contacted unless an independently verified integration confirms it.

## Safety and privacy

Emergency instructions must work without login, AI, or backend availability. Crisis text is not persisted by this API. AI is navigation only, not diagnosis, therapy, or emergency dispatch. Do not add analytics, ads, or profiling to crisis flows. Complete a GDPR DPIA, retention schedule, threat model, accessibility review, and country-specific legal review before public launch.

See [docs/SAFETY-AND-PRIVACY.md](docs/SAFETY-AND-PRIVACY.md).
