# Safety and privacy baseline

## Product boundary
LIFE BRIDGE provides navigation to human and public services. It is not an emergency dispatch service, medical provider, therapist, diagnostic system, or substitute for professional care.

## Crisis handling
- Emergency information must remain available without login, AI, D1, or network access in the production PWA.
- The UI must state that tapping a phone link opens the dialer and does not notify responders.
- AI must never be the sole risk detector. Deterministic escalation rules and human-reviewed evaluations are required.
- The assistant must not provide self-harm methods, medication instructions, diagnoses, or claims that a person has been contacted.
- Human Bridge requires verified organizations, safeguarding policies, trained personnel, incident reporting, and special protections for minors before activation.
- No direct volunteer-to-anonymous-user messaging in the initial release.

## Data minimization
- Crisis assessment text is not persisted by this API.
- Do not log request bodies, prompts, model output, or sensitive query strings.
- No third-party analytics, advertising pixels, or behavioral profiling in crisis journeys.
- If contact details are introduced, separate identity and case data, define purpose-specific retention, and implement access controls and deletion.
- Use TLS, strict origin controls, rate limiting, abuse protection, and managed secrets.

## GDPR / EU launch gate
Before public launch, complete a DPIA, identify controller/processor roles and lawful bases, provide transparent notices, implement data-subject rights, assess international transfers, execute processor agreements, and document retention/deletion. Review GDPR, ePrivacy, Portuguese law, child safeguarding, accessibility, and emergency-service obligations with qualified counsel.

## AI launch gate
Workers AI integration in this sprint is a constrained prototype only. Before enabling for real users: conduct multilingual red-team and safeguarding review; validate escalation for crisis and overdose across supported languages; add rate limits and incident response; verify country-aware emergency guidance; keep deterministic fallback and clear AI disclosure. Do not treat this prototype as approved for live crisis use.

## Known limitations
- Portugal is the only seeded country. Verify official data and wording before production.
- No verified local organizations or human responder workflow is active.
- Offline caching/service worker is not yet implemented.
- No account system or personal-data collection is implemented.
- The AI adapter is not approved for live crisis use until launch gates are met.
