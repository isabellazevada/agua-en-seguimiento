# Local verification record

## Executed

15 automated domain-rule tests passed using Node's built-in runner:
- Required fields and whitespace handling.
- Valid pending record and explicit complete closure.
- No implicit verified closure on ordinary save.
- Missing, failed, inconclusive or unreachable verification.
- Continued loss triggers reopening and requires a reason.
- Invalid, future and out-of-order evidence dates.
- Text type/length limits and invalid statuses.

See tests/rules.test.mjs. These tests exercise application rules,
not a live Supabase database or field repair outcomes.

Production compilation also passed with `npm run build` (Next.js 16.4.3).
Local HTTP/browser smoke testing was not completed in this environment.

## Still required

- Live Google sign-in, persistent save/reload and account isolation.
- SQL constraints and RLS against real Supabase test accounts.
- Browser usability, keyboard and mobile walkthrough.
- Actual deployed mechanical test/fix/redeploy evidence.
- Fresh-chat synthetic persona test and documented retest.
- Real coordinator baseline comparison; no measured 10:1 claim.

No deployment, user interview, physical repair or persona result
has been invented. Record actual results as they occur.

## Week 14 local mechanical pass

- Production build and the 20 automated tests passed.
- The calculator and cases routes returned HTTP 200. The pricing API returned HTTP 401 for anonymous reads and writes.
- A DOM test rendered the Site fixture ($50 before the fee, -$440 after, 0.10×), saved it in demo mode, reopened it and rejected an event without a date.
- An isolated PostgreSQL test applied the migration. The owner could read the scenario and its events. Another identity could read neither and could not attach a decision event. Anonymous access was denied.
- Inspection found the calculator link was hidden on mobile by an existing positional CSS rule. The link was moved outside those hidden positions, and the production markup and route were checked again. A visual mobile browser test remains open.
- Production Google OAuth, cloud reload, real-domain deployments, and the fresh-chat persona test remain open.

## Week 14 synthetic persona pass

Laura, a synthetic condominium coordinator, reviewed three preview screenshots. She correctly identified that the simulated Site scenario fell MXN 440 short, but paused at the pre-fee savings and the ratio. The main confusion was seeing “Guardar escenario” in a demo that discards changes on reload. She also had difficulty distinguishing two same-name saved rows. The screenshots did not show a reload and reopen.

The demo button now says “Guardar solo para esta prueba,” with a Google sign-in hint when available. The empty list explains that demo entries can be opened until reload. The signed-in button still says “Guardar escenario.” Live persona retest pending.


## Week 15 — observed checks, 21 November 2026
Student supplied screenshots of production distribution page, H-002 demo, reopening after fictional WhatsApp report, blocked verified closure, two history versions, temporary storage warning, and pricing example ($50 gross benefit, -$440 net, 0.10x). Synthetic Laura in a separate chat understood manual capture but reported two-click access confusion and technical-versus-household verification ambiguity. Commits ad819f7 and e629c45 clarify no-account access and add an H-002 explanation. Student screenshots confirm both revised texts live; two-click flow remains. No independent post-change persona comprehension test, real outreach, engagement metrics, cloud persistence or new automated test run claimed. Distribution results remain pending; original chat must be retained.

## Week 16 — 29 November 2026

| Check | Expected | Observed |
| --- | --- | --- |
| Core task, new browser tab with no app sign-in | Open the fictional demo, save a next action and see it on the case list. | H-002 opened without Google. The list showed “Llamar al hogar ficticio cuando vuelva el agua” after save. H-002 stayed pending. Reload returned to the entry page and a new demo restored the original action. |
| Safe failure, H-002 with adequate supply unchecked and household confirmation pending | Keep closure unavailable and save pending. | The close button was disabled before and after save. The app confirmed temporary storage. On the retest, the technical-success hint was also hidden when adequate supply was unchecked. |
| Safe failure, Week 15 creative process | The evidence check rejects an unsupported integration claim before approval. | In a private desk check, compared a deliberately unsupported integration draft with the actual manual UI workflow, the published distribution copy and the Week 15 claim gate. Rejected the draft because no reproducible capture by integration existed. The corrected wording, “El equipo registra los avisos de WhatsApp y la app organiza el seguimiento”, matched the screens and passed the evidence check. The test draft was kept private. The existing gate worked. |
| Keyboard access | Enter on demo start and on a case moves focus to the opened detail. | Before: focus went to the document after demo entry and stayed on the H-001 list button after opening the case. After: Enter on demo entry focused the H-002 heading, and Enter on H-001 focused the H-001 heading. Repeated on the public production release. |

Security pass: GET requests to /api/cases and /api/pricing without credentials returned 401. The source uses the public Supabase publishable key and verifies user tokens before accessing owner records. The tracked application source references configuration variables for connection values. The SQL migrations enable RLS on case, event, history and pricing tables. The 28 Node tests covered malformed inputs, lengths and the closure rules. The isolated PostgreSQL test passed migration, acceptance, history, event restrictions, cross-owner RLS and version checks. The demo uses labeled fictional data. Production OAuth and RLS with two test accounts were outside this verification.

Production retest: 7b95f6b. The public /about route shows the five defense sections. This accessibility test is keyboard evidence. A narrow-screen viewport and real coordinator shift remain unverified. Preserve Week 15's separate synthetic persona exchange. A new fresh-chat persona test and Week 16 recording are still pending.
