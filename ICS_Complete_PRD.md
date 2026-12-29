# Ideal Concept Solutions — Complete Product Requirements Document

Version: 1.0  
Date: 28 December 2026  
Status: Proposed implementation baseline for stakeholder review  
Product: ICS professional website, publishing catalogue and business administration platform  
Business owner: Ideal Concept Solutions / David Joshua Owulo  
Delivery lead: To be appointed by the commissioning team

## 1. Executive definition

Develop a responsive website and administration platform that presents Ideal Concept Solutions' professional expertise, generates qualified enquiries, organises educational products, promotes training and events, and supports brand partnership conversations.

The visual identity combines Kyma-informed editorial design with original interactive sound-console controls. The platform must remain useful without those effects and accessible across devices.

Launch commerce will use approved external sales pages, initially intended for Selar. The website manages discovery, product presentation, previews and outbound purchase links. External providers remain responsible for checkout, payment and purchased-content delivery unless a later integration explicitly changes that boundary.

## 2. Evidence and decision status

### Supplied sources

- Founder interview supplied in the conversation.
- ICS Corporate Profile (4).pdf and ICS Corporate Profile (6).pdf.
- Studio Grade 1 Technical Journal, Volume 1 Issue 2, Stage First.
- Mixing Fundamentals handbook.
- ICS_Website_Content_and_Console_Design.md.
- ICS_Kyma_Inspired_Design_System.md and fourteen concept mockups.

### Confirmed direction versus proposals

| Item | Status |
| --- | --- |
| Website, available educational products, future learning offers and brand opportunities | Requested by the commissioning user. |
| Sound-console identity and Kyma-informed visual direction | Requested creative direction. |
| Founder name, founding year and company services | Supplied company information. |
| Selar and potentially other external sales platforms | Requested business direction; actual listings not yet supplied. |
| Admin CMS, role model, workflow and analytics in this PRD | Proposed delivery requirements to make the product operable. |
| Resend email delivery | Proposed implementation choice; not evidence of an existing ICS account or integration. |
| Product prices, live listings, event dates and formal brand agreements | Unconfirmed; require business data before activation. |

No current provider pricing, API capability or account entitlement is asserted here. Implementation must verify official integration documentation for the versions and accounts selected.

## 3. Problem statement

ICS has professional experience, teaching material and a social audience, but needs a coherent digital destination that connects these assets to clear customer journeys. Visitors must be able to distinguish services, the StudioGrade1 philosophy, publications, learning programmes and partnership opportunities.

The business also needs manageable publishing, enquiry tracking and consent-aware audience development, so growth does not depend on changing code for every product or manually searching scattered messages.

## 4. Goals and success measures

| Goal | Measurement | Initial acceptance |
| --- | --- | --- |
| Generate useful enquiries | Persisted valid enquiries by category and source | Each accepted submission is traceable and actionable. |
| Help visitors discover resources | Catalogue visits, previews and outbound purchase clicks | All approved products have accurate information and working actions. |
| Support training demand | Programme enquiries and consented waitlist signups | Interest is attributable to the relevant programme or cohort. |
| Establish credibility | Project/role visibility and founder engagement | Public claims match approved sources. |
| Enable business operation | Publishing and enquiry tasks completed by staff | Owner can manage launch content without developer edits. |
| Preserve usability | Accessibility, mobile and performance checks | Critical journeys meet the release criteria in this PRD. |

Commercial conversion targets will be set after a 30-day measurement baseline. Do not invent a sales forecast from follower totals. Audience overlap prevents treating summed social followers as unique people.

## 5. Users and responsibilities

| User | Primary need | Main journey |
| --- | --- | --- |
| Church/ministry leader | Suitable systems and trustworthy advice | Services → related work → enquiry. |
| Artist or production organiser | Clear technical production support | Projects/services → brief submission. |
| Sound engineer | Practical learning and professional development | Insights → publication/programme → preview or enquiry. |
| Worship/technical team leader | Organisational training | Training → team training enquiry. |
| Manufacturer/distributor | Relevant collaboration | Partnerships → company profile → partnership enquiry. |
| Publication customer | Understand and purchase a resource | Store → detail → approved external checkout. |
| Owner/admin | Accurate content and controlled access | Admin → publish/manage users/integrations. |
| Editor | Maintain approved content | Draft → preview → submit for publication. |
| Operations staff | Handle enquiries and learning interest | Inbox → assign → follow up → close. |

## 6. Scope and priorities

**P0** means required for release. **P1** is an enhancement following release. **Future** is deliberately excluded from the launch commitment.

### P0 scope

- Public page architecture and reusable detail templates.
- Interactive console with accessible alternatives.
- Product catalogue, approved sample previews and external purchase links.
- Training programmes, interest capture and confirmed-event publishing.
- Company, founder, portfolio and insights publishing.
- Contextual enquiries and partnership capture.
- Consented learning-list signup and unsubscribe handling.
- Authenticated admin, roles, media management, content workflow and enquiry inbox.
- Transactional email notification, operational logging and retry visibility.
- SEO foundations, privacy-aware analytics, security and operational handover.

### P1 enhancements

- On-site cross-content search beyond catalogue/category filtering.
- Content scheduling with timezone-aware publication jobs.
- Advanced attribution and consented campaign segmentation.
- Verified provider order synchronisation if officially supported and authorised.
- Team-licence product configuration and more advanced event integrations.

### Future scope

- Native checkout, internal payment processing, refunds and tax calculation.
- Public customer accounts, order library and self-hosted paid downloads.
- LMS, lesson progress, assessments, certificates and subscriptions.
- Community forums, memberships, mentorship scheduling and private messaging.
- Equipment marketplace or manufacturer inventory.
- Conference ticketing/check-in, exhibitor portals and sponsor fulfilment.
- SMS or automated WhatsApp campaigns.

A WhatsApp contact link may open a user-initiated conversation; it is not campaign automation. No future feature may be presented as functioning at launch.

## 7. Information architecture

| Route | Purpose | Publication rule |
| --- | --- | --- |
| `/` | Overview and channel navigation | Approved fixed page sections. |
| `/services` | Service categories | Five approved categories. |
| `/services/[slug]` | Service-specific detail | Published records only. |
| `/studio-grade-1` | Philosophy and learning connections | Seven documented pillars. |
| `/store` | Catalogue and filters | Publicly visible product states only. |
| `/store/[slug]` | Product detail | Preview, release-interest or purchase according to state. |
| `/training` | Learning overview | Approved programmes. |
| `/training/[slug]` | Programme detail | Published programme, independent of cohort availability. |
| `/projects` and `/projects/[slug]` | Portfolio and exact roles | Approved content and media rights. |
| `/about` | Company narrative | Approved company information. |
| `/about/david-joshua-owulo` | Founder profile | Verified biography and portrait. |
| `/insights` and `/insights/[slug]` | Articles | Published articles only. |
| `/partnerships` | Collaboration and enquiry | No unsupported endorsement claims. |
| `/events` and `/events/[slug]` | Confirmed events or honest empty state | Public events must contain confirmed logistics. |
| `/contact` | Contextual enquiry | Public form with durable submission. |
| `/privacy`, `/terms`, `/purchase-terms` | Policies | Approved policy text. |
| `/unsubscribe` | Preference action | Valid scoped token; no arbitrary email editing. |
| `/admin/*` | Staff operations | Authentication and server-side authorisation. |

Unknown slugs return a genuine 404. Draft URLs must not expose content. Changes to published slugs require redirects from old routes.

## 8. Core user journeys

### J1 — Service enquiry

Visitor reads a service, opens an enquiry with that category preselected, fills the required fields and submits. The platform validates server-side, stores the enquiry, records a notification job and confirms receipt. Staff receive an alert, assign an owner, add internal notes and track the enquiry to resolution.

### J2 — Publication discovery and purchase

Visitor filters the catalogue, opens a detail page, views approved sample material and selects Buy only if an active approved external listing exists. The site records an outbound click and opens the intended provider. Purchase, access and refunds occur under that provider's actual arrangements. The website does not claim a completed purchase from a redirect or click.

### J3 — Training interest

Visitor selects a programme, reads outcomes and delivery information, and either follows confirmed external registration or submits interest. Waitlist signup records programme/cohort and consent separately. Unconfirmed cohorts show no fabricated date or available seats.

### J4 — Partnership lead

Brand representative reads collaboration formats and submits objectives, organisation and contact details. The record is classified Partnership and visible to authorised staff. A requested company profile is delivered only from an approved asset.

### J5 — Staff publishing

Editor creates a draft, attaches cleared media, adds metadata and previews it. Owner/admin reviews and publishes. Invalid product availability, missing event logistics or absent image rights blocks relevant publication. Revisions are attributable and recoverable.

## 9. Functional requirements and acceptance criteria

### FR-01 — Shared navigation and page shell — P0

- Fixed readable header, complete menu, footer and current-page state.
- Logo returns home; all primary routes can be accessed without console dragging.
- Menu locks background scroll, manages focus, closes with Escape and restores focus.

**Acceptance:** A keyboard-only visitor can open the menu, reach every main page and close it. Phone users encounter no clipped navigation or full-page horizontal overflow.

### FR-02 — Console interaction — P0

- Channel selection updates the preview and a separate route action.
- Knobs use bounded labelled choices; faders use meaningful bounded values.
- Visible equivalent tabs/buttons exist for every custom drag action.
- Simple View reduces ornamentation without losing content; preference persists locally.
- Reset only affects console selectors.
- Reduced-motion preference stops looping decorative activity and complex movement.

**Acceptance:** Keyboard, touch and pointer produce equivalent selected states. Reset preserves filled forms. No meter claims to be actual audio or live analytics. No autoplay audio exists.

### FR-03 — Services and contextual enquiry — P0

- Manage five launch service categories and optional detail pages.
- Service actions preselect category and record an approved source ID.
- Project examples link back to related services.

**Acceptance:** Selecting a service enquiry does not submit automatically; the visitor can change the category before sending. Source metadata is validated and cannot alter arbitrary application destinations.

### FR-04 — Company and founder content — P0

- Manage mission, vision, values, history and founder biography.
- Portrait and qualifications require approved source records.
- Facts and metrics include internal source reference and verification date.

**Acceptance:** Generated mockup timelines, portraits, geographic coordinates and alternative business claims are not silently published.

### FR-05 — Portfolio — P0

- Filter by Recording, Mixing & Mastering, Live Sound, Broadcast and Installations.
- Every project contains title, exact role, approved summary and relevant service relationship.
- Optional fields: lead artist/client, date, location and approved media.
- Distinguish direct client engagement from contributing to a production featuring an artist.

**Acceptance:** Filters update the list and return a useful empty state. A project cannot publish without an explicit role. Media must be marked approved or illustrative as appropriate.

### FR-06 — Product catalogue and detail — P0

Launch records: Mixing Fundamentals; Stage First, Volume 1 Issue 2, December 2026. Their initial public state is Preview Only or Coming Soon until approved files/listings are provided.

| State | Public listing | Primary action |
| --- | --- | --- |
| Draft | Hidden | None |
| Coming Soon | Visible if approved | Register Interest |
| Preview Only | Visible | Preview; optional interest capture |
| Available | Visible | Buy on named provider; Preview optional |
| Archived | Removed from catalogue | Existing URL shows unavailable information when safe; no purchase |

- Store title, type, author, summary, intended reader, contents, edition and approved cover.
- Price and currency are optional display data with a verification timestamp; omit them until confirmed.
- An Available state requires an approved HTTPS checkout URL and provider name.
- Any displayed purchase terms must correspond to the actual offer.

**Acceptance:** No guessed price, false scarcity, fake reviews or missing-link Buy button. Purchase links resolve only to an allowed provider destination and avoid open redirects.

### FR-07 — Previews and file access — P0

- Only approved sample assets are public previews.
- Store file purpose: public image, public sample, restricted source or approved public profile.
- Full paid resources are not exposed through public storage, metadata or a preview route.
- Provide a readable preview and an accessible link where the format allows.

**Acceptance:** An anonymous visitor cannot retrieve restricted originals by guessing asset IDs or changing a sample URL. Original publication source PDFs remain private unless explicitly authorised for public distribution.

### FR-08 — External commerce boundary — P0

- Provide provider-specific, admin-managed purchase links.
- Track outbound actions without collecting payment data.
- Customer support text identifies who handles the actual purchase and delivery.
- Never show internal order history or payment confirmation without verified integration.

**Acceptance:** Outbound purchase clicks appear as clicks, not revenue or orders. Returning from checkout does not grant access on this website.

### FR-09 — Training programmes and cohorts — P0

- Programme content: title, audience, prerequisites, outcomes, curriculum and enquiry action.
- Cohort content: confirmed delivery format, timezone, dates, location/link, fees when approved and registration method.
- A programme may publish without a cohort; its action becomes Enquire or Join Interest List.
- No accredited or certificate claims absent approved basis and defined award criteria.

**Acceptance:** Past or cancelled cohorts cannot offer active registration. Programme interest is attributable without enrolling the user or charging them.

### FR-10 — Events — P0

- Event lifecycle: Draft, Planned, Open, Closed, Completed, Cancelled.
- Planned events may show a generic announcement without false logistics.
- Open events require confirmed start/end, timezone, format, registration method and relevant venue or access information.
- Store times in a normalised form and display the named timezone.

**Acceptance:** Registration closes at the configured time. Cancellation status replaces the registration CTA. Empty event lists show updates/hosting enquiry actions.

### FR-11 — Insights — P0

- Article title, slug, excerpt, body, author, category, approved images and publication date.
- Draft, review and published states; scheduled publishing is P1.
- Production listing excludes planned-topic placeholders.

**Acceptance:** Published content has valid headings and readable figures. Draft previews are authenticated or use revocable, time-limited scoped access.

### FR-12 — Enquiries — P0

Required: name, email, enquiry category and message. Optional: organisation, phone, location, timeframe and budget. Suggested limits: name 120 characters; organisation 160; email 254; phone 40; message 5,000. Validate consistently server-side and provide visible client guidance.

- Persist submissions before showing success.
- Use a client submission identifier and server-side deduplication to prevent double-click duplicates, while allowing genuinely new enquiries.
- Store category, source entity, timestamps and workflow status.
- Apply accessible spam prevention and server-side rate controls.
- No attachments at launch, reducing unnecessary file-handling complexity.

**Acceptance:** Accepted submissions survive an email outage. Database failure shows a retryable error and preserves entered fields. Duplicate retries return the existing accepted result without generating repeat notification jobs.

### FR-13 — Email and delivery — P0

- Proposed provider: Resend, behind a replaceable server-side email adapter.
- Staff alert and receipt acknowledgement use approved templates.
- Write an outbox/job record with the accepted enquiry, then send asynchronously.
- Record pending, sent, failed and retry-exhausted states. Retry transient failures with bounded backoff; show unresolved failures to staff.
- Prevent untrusted user text from changing email recipients, headers or HTML structure.
- Sender domain and environment credentials must be configured before production sending.

**Acceptance:** Email failure does not erase an enquiry or make a false delivery claim. No secret appears in browser bundles or admin UI. Replayed jobs do not intentionally resend completed notification types.

### FR-14 — Subscribers and consent — P0

- Learning-list subscription requires a separate affirmative opt-in.
- Record consent text/version, source and timestamp; implement confirmation of email ownership for marketing subscriptions.
- Normalised email uniqueness prevents duplicate active records.
- Unsubscribe via scoped signed token; maintain suppression even if a CSV is later imported.
- Enquiry acknowledgement is separate from marketing subscription.

**Acceptance:** Sending an enquiry without opt-in creates no marketing subscriber. Pending subscriptions receive no campaigns. Unsubscribed addresses stay suppressed until a new explicit reconfirmed signup.

### FR-15 — Partnership capture — P0

- Capture organisation, representative contact, collaboration category and objectives.
- Use enquiry infrastructure and Partnership classification.
- Profile request uses an approved public document or a staff follow-up.

**Acceptance:** No automatic manufacturer affiliation is inferred from a lead or a submitted organisation name.

### FR-16 — Content administration — P0

- Searchable list/edit screens for services, projects, products, programmes, cohorts, events, articles, site sections and policies.
- Draft → In Review → Published → Archived workflow with visible state.
- Required-field and publication-rule validation.
- Owner/admin publishes; editor submits for review.
- Version history records author, time and changed fields; restoration creates a new revision.
- Warn about unsaved edits and reject stale saves with a clear conflict response.

**Acceptance:** Content remains after refresh and deployment. Editors cannot publish by calling an API directly. Concurrent edits never silently overwrite a newer saved version.

### FR-17 — Media library — P0

- Store approved file types with size limits; recommended initial limits: 10MB images, 25MB preview PDFs.
- Validate MIME and file signatures; reject executable uploads and unsafe active content.
- Capture alt text, caption, rights source/status, owner, purpose and public/private visibility.
- Restrict launch browser uploads to safe image formats and reviewed PDFs; do not allow arbitrary SVG/HTML uploads.

**Acceptance:** A file's privacy is enforced by storage/API permissions, not a hidden UI control. Images intended as client evidence require rights approval; restricted files cannot appear in public search or metadata.

### FR-18 — Enquiry operations — P0

Statuses: New, Assigned, In Progress, Awaiting Client, Closed Won, Closed Lost, Spam. Require an assignee for Assigned and later active workflow states. Record internal notes and status changes with author/time. Allow filtering by category, state, owner and date.

**Acceptance:** Only authorised roles can read contact details. Notes remain internal. Closing a record does not imply payment or signed contract. Destructive actions and exports are audited.

### FR-19 — Analytics and reporting — P0

Track appropriate events: page view, menu/channel selection, service enquiry start, preview open, outbound purchase click, enquiry accepted and subscription confirmed. Retain source entity IDs without sending names, messages, emails or phone numbers to analytics.

- Dashboard distinguishes submissions, clicks and confirmed subscriptions.
- No revenue metric until verified order data exists.
- Exclude preview/admin traffic where feasible.
- Honour configured consent requirements; essential website use must not depend on marketing analytics.

**Acceptance:** Test clicks never appear as successful orders. Contact fields do not enter analytics events, URLs or page titles. Unknown attribution stays unknown rather than guessed.

## 10. Roles and permissions

| Capability | Owner/Admin | Editor | Operations |
| --- | --- | --- | --- |
| Manage users, roles and integrations | Yes | No | No |
| Create/edit content drafts | Yes | Yes | No |
| Publish/archive content | Yes | No | No |
| View approved content/media | Yes | Yes | As needed |
| Read and manage enquiries | Yes | No | Yes |
| Export enquiries/subscribers | Yes | No | No by default |
| Manage subscriber status | Yes | No | Limited operational access |
| View audit history | Full | Own content history | Relevant enquiry history |
| Change access or retention policy | Yes | No | No |

Use managed authentication with second-factor support for privileged access. No public registration. Every protected operation checks role and record access on the server. Hidden navigation alone is insufficient authorisation.

## 11. Administration inventory

| Area | Required screens |
| --- | --- |
| Access | Sign-in, second-factor when enabled, recovery using provider flow, session expiry, access denied. |
| Overview | New enquiries, content status, email failures and honest activity summaries. |
| Content | Type list, new/edit, preview, review, revision history and publication errors. |
| Media | Upload, list/filter, detail, rights/access fields and deletion safeguards. |
| Leads | Inbox, enquiry detail, notes, assignment and status history. |
| Audience | Subscribers, confirmation/suppression state and restricted export. |
| Delivery | Email/job status and authorised retry. |
| Settings | Company details, contact destinations, navigation, allowed providers and analytics settings. |
| Security | Owner-only user/role management and audit viewer. |

## 12. Data model

All mutable records use stable IDs, creation/update timestamps and optimistic version fields where editing occurs. Publishable records include state, slug, owner, source/approval notes and revision history.

| Entity | Key fields / relationships |
| --- | --- |
| StaffUser | Auth provider ID, display name, role, enabled status. |
| SiteSettings | Contact details, navigation, social URLs, default metadata, policy references. |
| Service | Title, slug, summary, body, scope, related project IDs. |
| Project | Title, exact roles, client/artist when approved, date/location, service IDs, media IDs. |
| Product | Title, type, author, edition, description, availability, provider, checkout URL, optional price/currency, verification date, cover/sample asset IDs. |
| TrainingProgramme | Audience, prerequisites, outcomes, curriculum, enquiry category. |
| Cohort | Programme ID, schedule/timezone, format, logistics, registration state and destination. |
| Event | Title, schedule/timezone, lifecycle, location, registration destination and terms. |
| Article | Title, excerpt, body, author, category and publication date. |
| MediaAsset | Storage key, MIME, size, purpose, visibility, rights state, caption and alt text. |
| Enquiry | Contact fields, category, source, state, assigned user, deduplication key. |
| EnquiryNote | Enquiry ID, author, body and timestamp; private only. |
| Subscriber | Normalised email, confirmation status, consent evidence and suppression. |
| Interest | Subscriber/enquiry relationship, product/programme/event source and interest category. |
| EmailJob | Template, destination reference, business-event key, attempts, next retry and delivery state. |
| ContentRevision | Entity type/ID, version, changed data, author and reason. |
| AuditEvent | Actor, action, target, outcome and timestamp, with sensitive-data minimisation. |

Do not store payment cards. Do not create Order or Enrollment records from purchase-link clicks. Prices should use integer minor units plus currency if implemented, never ambiguous floating-point amounts.

## 13. Architecture and integration responsibilities

The implementation stack is not fixed by this PRD. Use a maintainable application with server-rendered or statically generated public pages, a relational persistence layer, object storage, managed staff authentication and a server-side email job mechanism. Choose providers according to the delivery team's existing workflow and budget; record any provider-dependent limitations.

| System | Responsibility |
| --- | --- |
| ICS application | Content, public presentation, enquiries, consent records, administrative workflow and outbound attribution. |
| External sales provider | Hosted checkout and the provider's actual payment/delivery/support arrangements. |
| Email service | Sending and delivery feedback according to configured capability. |
| Storage | Enforced asset visibility and controlled access to private originals. |
| Managed authentication | Staff identity and supported second-factor/recovery controls. |
| Analytics | Aggregate behavioural measurement under approved configuration. |

Launch does not depend on a Selar API or webhook. Any later order integration requires documented capability verification, authorisation, authenticated callbacks, replay-safe processing and reconciliation before revenue or access claims are enabled.

## 14. Security and data handling

- Server-side validation and output sanitisation for all public/admin inputs.
- Parameterised database access; least-privilege roles; strict media visibility.
- CSRF protection where applicable, secure cookies and session expiry.
- Server-side rate controls on public forms and sign-in; accessible challenge escalation if necessary.
- No credentials in public code, logs, Markdown content or exposed settings.
- Allowlisted external purchase/registration URLs; no open redirects.
- Restrict rich content embeds to vetted sources; no arbitrary scripts in CMS content.
- Audit sensitive admin changes and restrict access to exports.
- No personal contact data in analytics payloads or email error logs.
- Owner-approved retention and deletion process, including backup ageing and suppression records.

Proposed retention baseline for review: unconverted closed enquiries for 12 months after closure; active enquiries while required; operational delivery logs for 90 days; audit metadata for 12 months. Final retention must be agreed before production policy publication. The business must define how client records with contractual obligations are handled separately.

## 15. Non-functional requirements

| Area | Acceptance target |
| --- | --- |
| Accessibility | WCAG 2.2 AA target for critical journeys, including keyboard and screen-reader checks. |
| Responsive | Validate 390px, 834px and 1440px widths, with narrow reflow and 200% zoom checks. |
| Performance | Field targets when data exists: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 at the 75th percentile. Before launch use representative lab checks and report the test conditions. |
| Motion | Native scroll; reduced-motion support; no required animation to access content. |
| Reliability | Accepted forms are persisted independently of email delivery. Jobs recover after restart. |
| Availability | Proposed 99.5% monthly application target, subject to selected hosting and support arrangements. |
| Recovery | Proposed daily backup, recovery point ≤24h and recovery time ≤1 business day, demonstrated before acceptance or explicitly revised for provider limits. |
| SEO | Unique metadata, canonical URLs, sitemap, robots controls, descriptive routes and valid structured data only for real content. |
| Maintainability | Reusable components, documented configuration, migration process and automated checks for critical business rules. |
| Compatibility | Test current stable mainstream Chrome, Safari, Firefox and Edge, including iOS Safari and Android Chrome. Record exact tested versions. |

Performance targets are design/engineering acceptance goals, not an assertion that current infrastructure achieves them.

## 16. Failure and edge-case behaviour

| Condition | Required response |
| --- | --- |
| Email service unavailable | Keep enquiry accepted, queue notification and surface staff warning. |
| Persistence unavailable | No false success; keep form text and provide retry/contact fallback. |
| Double submission/retry | Return the existing acceptance for the same submission identifier. |
| Product link absent or disabled | Remove purchase CTA and show preview/interest state. |
| External provider unavailable | Keep accurate listing; provide support route and operational warning if known. |
| Invalid preview asset | Show useful fallback; do not expose private original. |
| No articles/events | Honest empty state with relevant enquiry/signup action. |
| Expired cohort | Registration closed; retain accurate programme information. |
| Stale admin save | Conflict message with recovery options; do not overwrite silently. |
| Unapproved image | Prevent publication as client evidence. |
| User loses admin access | Reject subsequent protected operations and clear relevant session state. |
| Analytics blocked | Core website, forms and checkout links continue to work. |
| Duplicate subscriber | Preserve current consent/suppression state; no unsolicited reactivation. |

## 17. Validation and test plan

### Critical automated checks

- Authorisation boundaries for owner, editor and operations, including direct API attempts.
- Product availability and checkout URL validation.
- Public versus restricted media access.
- Enquiry persistence, deduplication and outbox behaviour during email failure.
- Subscriber confirmation, unsubscribe and suppression.
- Draft visibility, publish validation and revision conflict handling.
- Event/cohort registration eligibility around configured boundaries.

### Journey testing

- Keyboard and touch navigation through menu and console alternatives.
- Service → enquiry → inbox assignment → closure.
- Product → sample preview → correct outbound provider.
- Programme → interest capture with and without marketing opt-in.
- Partnership → correct classification and staff visibility.
- Editor draft → owner review → public page, with rollback as a new revision.
- Mobile content reading, zoom, reduced motion and form errors.

### Business review

Owner approves copy, credits, claims, product previews, media rights, contact routes and policies. Verify email sender and notification recipient with controlled test submissions. Confirm production product/registration links without making an unrequested purchase.

## 18. Delivery and release gates

These are execution milestones, not separate fragmented products. The expected outcome is one integrated launch release.

| Gate | Required evidence |
| --- | --- |
| Content readiness | Approved copy, product states, media rights, contact details and policy text. |
| Design readiness | Accepted shared components, key responsive layouts and interaction rules. |
| Functional readiness | CMS, persistence, forms, roles, email jobs and external links work together. |
| Quality readiness | Critical tests, accessibility checks and representative performance checks completed. |
| Operational readiness | Owner access, backups/restore exercise, monitoring and support responsibility documented. |
| Release readiness | Production configuration verified; final issues classified and accepted by commissioning owner. |

Do not publish or change public DNS merely because this PRD exists. Deployment approval and account access follow the commissioning user's actual instruction.

## 19. Launch content and asset checklist

- Approved ICS identity files and consistent Studio Grade 1 naming.
- Founder portrait and final biography.
- Five approved service records.
- Selected project records with exact roles and cleared images.
- Two publication records, approved cover files and approved sample extracts.
- Live product provider links only if purchase has been activated.
- Programme information; confirmed cohorts/events only where available.
- Verified company address, telephone, email and social URLs.
- Approved contact destinations, sender identity and email templates.
- Approved legal/purchase terms and consent wording.
- Credentials and integrations configured securely in the selected environment.

Missing commercial data blocks only the relevant public action, not unrelated content. For example, a product can launch in Preview Only mode without a checkout link.

## 20. Risks and mitigation

| Risk | Mitigation |
| --- | --- |
| Console effects obscure the business offer | Keep a clear hero CTA, normal navigation and Simple View. |
| Large graphics damage mobile performance | Responsive media, restrained effects and no heavy continuous rendering. |
| Generated mockups introduce inaccurate claims | Documents govern wording; owner reviews all published content. |
| Product files are not commercially ready | Use Preview Only/Coming Soon and explicit activation gates. |
| Brand discussions are mistaken for endorsements | Require documented agreement before publishing affiliation. |
| Enquiry alerts fail | Durable storage, email outbox, retry and admin failure visibility. |
| Paid content leaks through previews | Separate public samples from restricted originals and test permissions. |
| Scope expands into an LMS or ticketing system | Keep launch external-commerce boundaries and require explicit change control. |

## 21. Decisions required before launch

| Decision | Proposed default | Blocking effect |
| --- | --- | --- |
| Domain and hosting ownership | Business-controlled accounts | Production launch only. |
| Final stack and operating budget | Use delivery team's maintainable existing workflow | Engineering procurement/configuration. |
| Product commercial readiness | Preview Only until approved | Purchase activation. |
| Sales providers and URLs | Selar first, approved additional providers later | External purchase actions. |
| Sender domain and staff recipients | Business-owned sender and named recipients | Production email delivery. |
| Roles and staff identities | Owner + editor + operations, least privilege | Staff provisioning. |
| Final media and portrait | Approved assets; labelled placeholders during staging | Evidence-rich public presentation. |
| Marketing consent and retention | Separate opt-in, confirmation and documented retention | Campaign launch and final policy. |
| Training/event logistics | Enquiry/waitlist until confirmed | Registration activation. |
| Support responsibility | Named business and technical contacts | Operational handover. |

No unresolved question authorises fabrication. Build reversible structure and honest states while the relevant decision is pending.

## 22. Definition of done

The launch is complete when public pages and reusable templates are implemented; approved content is loaded; the console is functional and accessible; products and learning offers reflect actual availability; accepted enquiries persist and reach staff workflows; email failure is recoverable; administrative permissions are enforced; public previews do not leak restricted material; critical tests pass; policy and consent behaviour match operations; backups and ownership are handed over; and remaining enhancements are documented without being presented as delivered features.
