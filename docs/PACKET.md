# Agua en seguimiento
## Week 14 · Pricing build packet

**Isabella Zevada Vázquez · Operator · Team 8**

**14 November 2026 · Pre-build specification**

### 1. Problem and exact user

A condominium coordinator tracks leaks across WhatsApp and Excel. The committee needs to decide whether paying **$490 MXN for one month** buys enough improvement over an organized version of that workflow. The comparison must include the time spent setting up, entering updates, and checking that repairs actually resolved the leak.

Laura, a synthetic 54-year-old coordinator who uses WhatsApp, reads slowly, and has little time, is the primary user. She enters and retrieves scenarios. The authorized condominium administrator or committee member controls the budget. The household reports whether the leak persists and is the only source that can confirm resolution.

### 2. Success before the module closes

At the venture's real domain, Laura can sign in with Google, compare the same cases and period under WhatsApp + Excel and Site, see the monthly costs and buyer benefit, and reopen a saved scenario after signing out and back in. Each scenario keeps its inputs, evidence labels, pricing assumptions and calculation version. The result shows both the $490 renewal threshold and the 10:1 course target with plain-language explanations. A scenario with hypothetical inputs stays labeled as hypothetical. Payment and pricing activity never change case status.

### 3. Offer and decision rules

| Plan | Monthly price | Scope |
| --- | --- | --- |
| Free | $0 MXN | Five active cases plus one overflow slot. A seventh report stays visible as in WhatsApp, with no assigned owner or follow-up date. |
| Site · pilot focus | $490 MXN | One month, one condominium, 25 active cases, 30 minutes of setup and 15 minutes of support. Migration of 20 existing cases is quoted separately. |
| Program · offer reference | $1,490 MXN | Three sites, 100 active cases total and a combined view. |

Fix the Site price and scope before the buyer conversation. Log quote requested, written approval, payment received and renewal as separate events with a date and source category. A quote request is an interest signal. For the five-case free trial, compare matched cases first. Use conservative assumptions for comparable additional cases and test those assumptions before projecting at full capacity.

| Measure | Calculation or interpretation |
| --- | --- |
| Monthly labor value before plan | Sum across roles of (baseline minutes − Site minutes) × hourly MXN ÷ 60. Include entry, follow-up and updates in both workflows. Use separate rates for administration and coordination. |
| Other verified buyer benefit | Optional, attributable MXN with a source and period. Count each benefit once. Evidence of a repair alone does not establish a monetary amount. |
| Total buyer cost for first month | $490 + buyer setup labor + separately approved charges. Recurring buyer cost excludes one-time charges and includes any recurring charges. Provider setup and support labor are tracked separately. |
| First-month buyer value | Monthly labor value + other verified buyer benefit − first-month buyer cost. Show the recurring equivalent separately when first-month costs differ. |
| Benefit-to-cost ratio | (Monthly labor value + other verified buyer benefit) ÷ total first-month buyer cost. Show “Not calculable” when the denominator is zero. Show progress to 10:1 separately. Result is an estimate when any input is hypothetical. |
| Renewal rule | Monthly buyer value before the plan must cover recurring buyer cost, with household verification maintained. Record observed evidence before recommending a paid renewal. |
| Provider cost | Track founder setup, support, and retry minutes × provider hourly rate, plus direct delivery costs. Show cost and contribution separately from buyer value. |

**Synthetic fixture.** At $200 MXN/hour for both roles, administration saves 60 minutes and coordination adds 45 minutes. Labor value is $50 MXN and the first-month balance is −$440 MXN when all additional costs are zero. The ratio is 0.10×. The fixture is a calculation check.

### 4. Evidence and the shadow clause

Payment buys service and access. Repair reports and functional checks retain their date and source. Verified closure requires household confirmation with its date and channel, a dated repair and functional check under suitable water supply, and no continuing-loss report. A contradictory household report reopens the case even if a technician previously marked the repair as successful. Preserve unresolved and paused cases as unverified. Store scenario totals independently from the case history.

For the pilot, track the share of material WhatsApp changes entered within two business hours and before action, decisions made with outdated information, minutes by role, and family-confirmed outcomes. Record “unknown” when evidence is missing.

### 5. Image-generated mockup

![Concept for the pricing calculator. The figures are synthetic and the build uses separate hourly rates by role.](pricing-mockup.webp)

### 6. Feature flow

```mermaid
flowchart TD
  A["Sign in and enter matched inputs"] --> B{"Inputs valid?"}
  B -- "No" --> C["Show field errors"] --> A
  B -- "Yes" --> D["Calculate cost, benefit and ratio"]
  D --> E["Show assumptions and evidence status"]
  E --> F["Save scenario"]
  F --> G["Reopen and compare"]
```

```mermaid
flowchart TD
  subgraph L["Coordinator"]
    L1["Enter matched case totals"]
    L2["Review and save scenario"]
    L3["Record buyer response and evidence"]
  end
  subgraph S["Application"]
    S1["Validate and calculate"]
    S2["Save under signed-in owner"]
  end
  subgraph B["Budget owner"]
    B1["Review offer and evidence"]
    B2["Request quote, approve, pay or renew"]
  end
  L1 --> S1 --> L2 --> S2 --> B1 --> B2 --> L3
```

### 7. Benchmark

The strongest existing benchmark I found for the pricing feature is MaintainX's maintenance ROI calculator, which estimates gains from labor productivity and avoided downtime. Agua localizes that approach to one Mexican condominium by comparing its own WhatsApp + Excel baseline against a $490 MXN monthly pilot with attributable household evidence. [MaintainX ROI calculator](https://webflow.getmaintainx.com/roi-calculator)

### 8. Three-year view

In three years, administrators could compare follow-up costs and household-verified outcomes across sites. Coordinators could see which cases need action and keep their existing contact channel with households. Committees could use the same evidence to decide which sites to renew or expand.

### 9. Scope and architecture

This week covers matched workflow comparisons, saved scenarios and the Site pilot decision log. Deferred work includes checkout, invoicing, automated WhatsApp ingestion, bulk migration, Program rollups and AI-generated valuations.

| Layer | Existing stack and addition |
| --- | --- |
| Interface and hosting | Existing Next.js/React app on Vercel free tier. Add a Spanish pricing route and update the existing navigation. |
| Calculation | Shared deterministic JavaScript function. Validate in the UI and server. Store currency in cents and round only at documented calculation boundaries. |
| Identity and data | Supabase Google Auth and owner-scoped RLS for scenario and decision records, including write checks. Reuse the signed-in user's access token. |
| Validation | Reject invalid numbers, missing required inputs and mismatched periods. Bound minutes, rates and text length. Use fixed evidence categories and server-assigned ownership. |
| Security and demo | Use invented data labeled on screen. Keep secrets out of Git and configure server secrets in Vercel. Reuse the existing closure rules and avoid collecting household details in scenarios. |

### 10. Test and release plan

| Check | Expected result |
| --- | --- |
| Synthetic example | $50 before plan, −$440 after plan and 0.10×. |
| Cost and threshold boundaries | Different role rates, setup and migration change the expected totals. At equal benefit and cost the balance is $0 and the ratio is 1.00×. At $4,900 on $490 cost the ratio is 10.00×. |
| Invalid inputs and persistence | Reject negative raw minutes and rates, blank required fields and mismatched periods. Save and reload with the same inputs and outputs. |
| Privacy | Signed-out save is blocked. A second signed-in account cannot read or change another owner's scenario or decision events. |
| Shadow clause | A technician's favorable test and paid status leave verification pending until household confirmation. A later report of continued leakage reopens the case. |
| Mechanical pass | Use deployment 1 at the real domain. Record an observed defect, correction, commit, deployment 2 and retest. |
| Synthetic persona pass | In a fresh chat, show Laura each live screen in order. Ask her to compare, save and reopen a scenario and explain the result in her own words. Log her confusion and fix the worst issue. |

Capture the Packet commit before implementation. At session close, update DECISIONS.md with decisions and tomorrow's first move, then commit and push. Record the deployment URLs and test evidence. The Week 14 Crystal Ball Brief, final team ratification and real grading domain still need confirmation against the course materials.


---

# Week 15 · Distribution — Pre-build addendum
**19 November 2026 · Isabella Zevada Vázquez · Team 8 · Planning before implementation**

## Problem, exact audience, success and scope
The primary audience is a Mexican condominium or small community-program coordinator who repeatedly reconciles WhatsApp reports with Excel, loses time finding the responsible person or next action, and has someone available to manually enter messages. A budget owner is a secondary decision-maker. The venture does not automatically read WhatsApp. The household alone confirms whether the problem is resolved.

Week 15 success means: three finished on-brand assets across at least two formats; six planned concepts in three recurring series; a public, evaluator-accessible venture page with a clear next step to the synthetic demo and an optional, privacy-conscious interest flow; two assets actually shown to intended-audience people; and honestly logged outcomes, including zeros. No audience contact, clicks, captures or deployments are claimed at pre-build stage.

Scope cut: no automated WhatsApp ingestion, purchased reach, bulk posting, new payment integration, public household data, or unverified claim that the tool prevents leaks. Keep the existing pricing and cases workflows intact. No real contact data in the public demo.

## Positioning and evidence boundaries
**Positioning:** “Menos información perdida. Más seguimiento verificable.” A coordinator can organize manually captured reports by owner, next action, date and verification status. Evidence: existing synthetic H-002 workflow, Week 13 case-follow-up UI and Week 14 pricing fixture. These demonstrate behavior, not proven real-world savings or user adoption. **Promise withheld:** “Detectamos todas las fugas automáticamente” or “evitamos todos los cierres incorrectos.”

Three voice rules: (1) clear, practical Mexican Spanish; (2) explain what depends on manual capture and family verification; (3) show concrete next actions without fear, hype or invented metrics. Rewrite weak line “Nunca pierdas otra fuga” to “Después de registrar un aviso, consulta quién sigue y qué falta verificar.”

Palette: deep teal #164E53, aqua #BCE8DD, warm ivory #FAF8F2, amber #B66C21, ink #182B2B. Hierarchy: large semibold headline, medium descriptive subhead, compact readable body and clear CTA. Reusable layout: small series label → one problem or example → three-step visual → single CTA. WhatsApp/Excel references and plain Spanish reflect the Mexican audience without implying WhatsApp integration.

## Six concepts and three finished assets
| Series | Concept | Status/format |
| --- | --- | --- |
| Problemas reales | ¿Dónde quedó el siguiente paso? | Finish: square visual card |
| Problemas reales | Un mensaje recibido no es un caso cerrado | Purposeful headline sketch |
| Así funciona | WhatsApp manual → responsable → verificación | Finish: three-panel walkthrough |
| Así funciona | Asignado ≠ aceptado ≠ verificado | Purposeful headline sketch |
| Prueba y confianza | Prueba H-002 con datos inventados | Finish: short landing-page explainer |
| Prueba y confianza | ¿Cuándo gana Excel mejorado? | Purposeful comparison sketch |

**Realistic synthetic input → method → useful output:** Input (fictional WhatsApp message): “La llave sigue tirando agua después de la visita.” Research role checks the product's actual states; writing role creates a factual one-sentence next step; visual role formats a status card; claims role checks no automatic detection or verified closure is asserted; style role checks Spanish, contrast and CTA; human approves or revises. Output: “H-002 · Pérdida continúa · Reabrir seguimiento · Responsable por confirmar · No verificado.” This is a content demonstration using invented input, not a real WhatsApp integration.

| Role | Input | Output | Quality gate |
| --- | --- | --- | --- |
| Research | Prior packet, case rules, audience hypothesis | Evidence and audience brief | Separate observed vs hypothetical |
| Writing | Approved brief | Headline, body, CTA | No absolute promises |
| Visual production | Copy, palette and layout | Two graphic formats and page asset | Readable mobile contrast |
| Claim checking | Finished draft and working product | Claims ledger | Every feature claim reproducible |
| Style review | Asset and voice rules | Revision notes | Plain Mexican Spanish |
| Revision + human approval | Feedback and evidence | Publishable asset | Human sign-off before distribution |

## Distribution test, metrics and decision rule
Channel: targeted, opt-in WhatsApp outreach to two or more coordinators who match the exact user profile; do not send household data. Show two different finished assets and one working next-action URL. Log only aggregate delivered, viewed (when knowable), link clicks (when measurable), opt-ins, and qualitative feedback without names, phone numbers or screenshots of private messages. Unknown is not zero. **Pre-test expectation (hypothesis):** the three-step example will make manual capture clearer than a generic claim. **Actual results: pending real outreach.** Keep the asset if people correctly explain the next step and at least one takes a meaningful action; revise if they assume automatic detection or cannot identify the CTA. No fabricated engagement.

## Architecture, security and testing
Reuse Next.js/React, Vercel and existing Supabase authenticated case/scenario flows with RLS. New public marketing content must be static or use a carefully validated opt-in mechanism; the first version can route to the already-working synthetic demo without storing personal information. Never expose keys, real household records or private contact data. Limit input types and lengths for any future capture form, require explicit consent and access controls. Keep existing five-commit and two-deployment history rather than generating artificial commits.

Mechanical test: load public page and both CTAs signed out; verify demo uses fictional data, pricing remains intact, mobile rendering, keyboard navigation, claim boundaries and no exposed secrets. Reproduce, fix and retest only actual failures. Persona test: in a fresh chat, ask a research-grounded **synthetic** Laura to walk through the page, open the demo, identify who acts next and explain whether WhatsApp is read automatically. Record her confusion and revision; simulation is separate from real distribution evidence.

## Mermaid workflow with actors
```mermaid
flowchart TD
  A[Coordinator sees invited content] --> B[Opens public venture page]
  B --> C[Reads manual-capture disclosure]
  C --> D[Opens synthetic H-002 demo]
  D --> E[Tries follow-up and verification states]
  E --> F{Wants a pilot conversation?}
  F -- No --> G[Leave without sharing data]
  F -- Yes --> H[Use consent-based contact path when available]
  I[Human reviewer] --> J[Approve claims and asset]
  J --> A
  K[Research and writing roles] --> L[Visual and claims review]
  L --> I
```

## Mockup, global benchmark/local adaptation, three-year direction
Visual mockup specification: ivory landing page with teal headline, three-step status illustration, amber “sin verificar” tag, and one prominent “Probar demo ficticia” CTA. Existing Week 14 image-generated pricing mockup remains preserved; a Week 15 image-generated mockup must be added before calling this requirement complete.

Global reference: maintenance workflow and ROI education (existing MaintainX benchmark); local adaptation: Spanish, Mexican pesos, coordinator-led WhatsApp capture, and family-confirmed closure. This is an adaptation hypothesis, not evidence of local demand.

Three-year direction: an evidence-based outreach and onboarding process for multiple sites, with repeatable content, verified coordinator adoption and buyer renewal comparisons; automation of intake only after permission, security and reliability are demonstrated.

## Release and evidence checklist
Preserve original build conversation, historical commits and deploys. Before grading: verify production and preview URLs; capture screenshots of actual tests and real distribution, if performed; update DECISIONS.md; prepare PACKET, PERSONA, full BUILDCHAT and 3:30 DEMO. Mark unexecuted steps as pending, not passed.


## Week 15 — observed checks, 21 November 2026
Student supplied screenshots of production distribution page, H-002 demo, reopening after fictional WhatsApp report, blocked verified closure, two history versions, temporary storage warning, and pricing example ($50 gross benefit, -$440 net, 0.10x). Synthetic Laura in a separate chat understood manual capture but reported two-click access confusion and technical-versus-household verification ambiguity. Commits ad819f7 and e629c45 clarify no-account access and add an H-002 explanation. Student screenshots confirm both revised texts live; two-click flow remains. No independent post-change persona comprehension test, real outreach, engagement metrics, cloud persistence or new automated test run claimed. Distribution results remain pending; original chat must be retained.

## Week 16 · Hardening · Isabella Zevada

### Prioridad y alcance

Laura, coordinadora mexicana de 54 años con poco tiempo para leer, coteja avisos de familias en WhatsApp con su lista de seguimiento en Excel. Un aviso tardío puede dejar a un hogar esperando o provocar un cierre con información anterior. Investigar primero los avisos que cambian el estado o la siguiente acción y quedan fuera de pendientes. Cambiar la prioridad al traspaso si el aviso ya era visible a tiempo y una persona disponible lo recibió demasiado tarde para actuar.

Éxito en la demo: abrir un caso ficticio en un navegador limpio, guardar una siguiente acción y comprobar que una reparación sin suministro adecuado o sin confirmación familiar sigue sin verificarse. En un piloto, medir el tiempo completo desde WhatsApp hasta la decisión, avisos fuera de dos horas hábiles o posteriores a una decisión, y errores de cierre frente a Excel mejorado. Si ambos métodos empatan, conservar Excel. El alcance se limita a endurecer y probar el flujo existente y actualizar la defensa, sin funciones nuevas.

El stack sigue siendo Next.js, React y Vercel, con demo en memoria. En la modalidad autenticada, Supabase Auth y el API validan sesión y datos; las políticas RLS protegen registros por propietario. Se conserva el [mockup generado del seguimiento](week13/assets/mockup.png) como referencia del flujo en prueba.

### Tres comprobaciones

1. Navegador limpio: entrar sin cuenta, abrir H-002, guardar una acción de ejemplo y verificar el estado.
2. Fallo seguro: con datos ficticios, intentar cerrar sin confirmación y sin suministro adecuado. En privado, pasar al proceso creativo de Week 15 un borrador que afirme detectar fugas automáticamente por WhatsApp. La revisión debe exigir evidencia reproducible, bloquear la afirmación y aceptar una corrección que describa captura manual.
3. Restricción realista: en pantalla estrecha y por teclado, comprobar que se puede encontrar el detalle, identificar el bloqueo y operar el guardado. Registrar esperado y observado en TEST_RESULTS.md.

```mermaid
flowchart TD
  A["Familia: envía aviso por WhatsApp"] --> B["Coordinadora: captura y acuerda acción"]
  B --> C["Responsable: acepta el seguimiento"]
  C --> D["Técnico: prueba con suministro adecuado"]
  D --> E{"Prueba satisfactoria y confirmación del hogar"}
  E -- "Pendiente" --> F["App: conserva el caso abierto"]
  E -- "Documentadas" --> G["Coordinadora: confirma cierre"]
  G --> H["App: reabre si la familia reporta que sigue la fuga"]
```

mWater sirve como referencia para separar seguimiento y resolución. La adaptación local conserva WhatsApp como canal familiar y hace explícitas la aceptación del traspaso y la confirmación del hogar. A tres años, el producto podría comparar tiempos y resultados verificados entre sitios, condicionado a evidencia de valor frente a Excel y a acceso por rol para cualquier expansión.

**Shadow clause.** A escala, un cierre prematuro puede ocultar hogares afectados y desviar visitas. El cierre exige una reparación registrada, una prueba satisfactoria con suministro adecuado y confirmación familiar con fecha y canal. Ante una contradicción, el caso se reabre. El caso simulado H-004 («ya no sale agua, pero no tenemos agua en la casa») sigue pendiente hasta restablecer el suministro, repetir la prueba y obtener confirmación.
