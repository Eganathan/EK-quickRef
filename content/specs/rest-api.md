---
title: "REST API Spec"
description: "How to design the REST API of any service and check it afterwards: principles, the decisions every API makes, numbered rules, a checklist and a skeleton to fill in. Builds on the Table Spec."
date: 2026-12-09
weight: 2
spec_version: "0.1"
spec_status: "draft"
tags: ["rest", "api", "http", "spec", "principles"]
categories: ["specs"]
---

A guide for designing the **REST API** of any new project or service, and for writing the design down so it can be reviewed and checked. **It builds on the [Table Spec](/specs/table-spec/):** the tables, types, constraints, abilities and versions are defined there. This spec says how a caller reaches them over HTTP. Define the tables first.

It is not the spec of any one product. It gives you the principles, the decisions you have to make, and a skeleton to fill in for your own service. [NoCodeREST](https://projects.eknath.dev/projects/nocoderest/) is shown at the end as one worked example, not as the standard.

**How to use it.**

1. Read the principles (section 1).
2. Make each decision in section 2. Take the recommended default or write your own, and say why.
3. Copy the skeleton (section 5) into your own project and fill it in. That document is **your** API spec.
4. Test it against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`T-17`, `R-25`) so you can cite it in a review, link to it, and tick it off. IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- A rule marked "decision" follows the choice you made in section 2. Say the choice in your skeleton, and the rule then holds you to it.
- Words you may not know are explained in plain language in the appendix "Plain meanings".

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Design the REST API for the service described below using this spec. Go through section 2 and take the recommended default unless the service needs otherwise, saying why in one line. Fill in the skeleton in section 6 completely. Then test the result against every rule and checklist item and list each rule you could not meet, with the reason. Do not invent requirements the service did not state: ask instead.

## 1. The principles

Each one holds whatever the service is. When a rule is unclear, the principle decides.

| # | Principle | What it means for your API | Why it matters |
|---|---|---|---|
| RP1 | **Callers ask, they never instruct** | A request names what it wants. It never carries code, expressions or a query language | The service stays safe and predictable |
| RP2 | **Readable addresses** | An address says what it is, in words a person understands | People and agents can guess and check it |
| RP3 | **One shape in, one shape out** | Every answer has the same envelope, and every error the same shape | A client is written once |
| RP4 | **Safe to retry** | A request that is sent twice because the answer was lost makes one change | Networks fail, so clients must be able to retry |
| RP5 | **Safe to change together** | A change says which version it is based on, so two people cannot silently overwrite each other | Lost updates are silent and hard to find |
| RP6 | **Honest paging** | A page cursor is tied to its query and its data, and fails loudly if either changed | A reader never gets a quietly wrong list |
| RP7 | **Compatible by default** | A version in use does not change under a client. Breaking changes are explicit | Clients you do not control keep working |
| RP8 | **Least privilege** | Access is the intersection of every grant, and the default is no | One mistake does not expose everything |
| RP9 | **Say what you are** | The API describes itself in a form a program or an AI agent can read | Nothing has to be guessed or copied by hand |
| RP10 | **Say your limits** | Every bound (page size, request size, rate) is documented, and going over one gives a clear error | Surprises become outages |
| RP11 | **Be traceable** | Every request has an ID, and every change is recorded | A failure can be found and explained |
| RP12 | **Fail clearly and truthfully** | Real statuses, one error shape, and clients that pass the truth on | A hidden failure is worse than a visible one |

## 2. Decisions to make

Every API decides these, on purpose or by accident. Decide them on purpose, and write the answers in your skeleton. The default is what I recommend if you have no reason to choose otherwise.

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Address and version** | `/api/v1/{resource}`, the version in the address | A version header, if addresses must stay fixed |
| **Resource names** | Plural nouns in your naming style; nesting no deeper than two levels | Singular for a one-off resource such as `/me` |
| **Operations** | create `POST`, read `GET`, change `PATCH`, remove `DELETE`. `GET` never changes anything | `PUT` if you replace whole records |
| **Answer envelope** | `{ "data": … }` for one record; `{ "data": […], "page": {…} }` for a list | A bare record, if clients are few and you control them |
| **Error shape** | `{ "error": { "code", "message", "details", "request_id", "retryable" } }` | `application/problem+json` as a second form (RFC 9457) |
| **Status codes** | `201` created, `200` otherwise, `400` malformed, `401` no credential, `403` not allowed, `404` not found, `409` conflict, `412` version mismatch, `422` invalid value, `428` version missing, `429` too many, `5xx` server | `400` for invalid values too, if you prefer one code |
| **Retrying** | An `Idempotency-Key` on creates, remembered at least 24 hours | A client-chosen record ID |
| **Concurrent changes** | A record `revision` sent as `ETag` and required as `If-Match` on change and delete | Last write wins, only if overwrites are acceptable |
| **Paging** | Cursor paging, with a documented default and maximum page size | Offset paging, for small stable lists |
| **Search, filter, sort** | `q`, `filter.<field>`, `sort_by` and `sort_order`, only for declared abilities (see the Table Spec) | `sort=-created_at` style, if you prefer one parameter |
| **Partial change** | `PATCH` merges: fields sent change, fields left out stay, `null` clears only where allowed | JSON Patch, for list edits |
| **Long work** | `202` with an operation record to poll | Webhooks or events, when polling is too slow |
| **Bulk** | Not in version 1 | A separate operation, never an overload of the five |
| **Credentials** | Named keys, scoped to an operation set, shown once, stored as hashes, revocable | OAuth or OpenID Connect for users; sessions for a console |
| **Browsers (CORS)** | A written list of allowed origins | Any origin, only for public read-only data |
| **Rate limits** | A documented limit per credential, with `429` and `Retry-After` | None for a private API, written down |
| **Retiring a version** | `Deprecation` and `Sunset` headers well before, then a clear `VERSION_RETIRED` | |
| **Caching** | `ETag` on reads, `If-None-Match` answered with `304` | `Cache-Control` for public data |
| **Description** | An OpenAPI description, and a capabilities call | |
| **Tracing** | A request ID on every response, in a header | |

## 3. The rules

These are what an API following this spec must do, whatever choices it made above. The words MUST, SHOULD and MAY mean what they mean in standards: required, expected unless you have a written reason, and a choice.

{{< tool name="diagram" title="How the parts relate" direction="lr" >}}
Caller -> API: asks
API -> Table: reads and changes
Table -> Version: described by
{{< /tool >}}

**Addresses and operations**

- **R-1.** Every resource MUST have a stable, readable address. An address MUST NOT contain an internal ID where a name will do.
- **R-2.** Operations MUST map to HTTP methods by one fixed rule. A `GET` MUST NOT change anything.
- **R-3.** An operation that is not offered MUST answer "not allowed", not "not found", so a caller can tell the two apart.
- **R-4.** Work that takes long SHOULD answer `202` with a link to a record that can be polled.

**Requests and answers**

- **R-5.** Every successful answer MUST use the same envelope.
- **R-6.** A list MUST carry its paging information in the envelope. It MUST NOT include a total count unless counting is cheap and documented.
- **R-7.** A partial change MUST merge: what is sent changes, what is left out stays. `null` MUST clear a field only where the table allows it.
- **R-8.** Deleting a record that is already gone SHOULD answer "not found".
- **R-9.** A caller MUST NOT be able to write a field the system owns. An attempt MUST be refused, not ignored.
- **R-10.** A value that breaks the table's types or constraints MUST be refused with `422` and a detail for each field. An unknown field MUST be refused the same way.
- **R-11.** Exact numbers such as money MUST travel as integers in the smallest unit, or as strings. They MUST NOT travel as binary floating point.

**Errors**

- **R-12.** Every error MUST use one shape with a stable `code` for programs, a plain `message` for people, optional `details` naming each field, a `request_id`, and whether it is `retryable`.
- **R-13.** A client MUST branch on `code`, never on `message`.
- **R-14.** A request ID MUST be on every error and SHOULD be on every response.
- **R-15.** Statuses MUST mean the same everywhere. A client MUST be able to rely on the table in section 2.
- **R-16.** A client MUST pass on the real status and error. It MUST NOT turn a failure into a success, or invent a record or an empty list, to hide it.

**Paging**

- **R-17.** Every list MUST be paged, with a documented default and maximum page size.
- **R-18.** A cursor MUST be opaque, MUST be tied to the query and to the state of the data when the first page was read, and MUST NOT contain record values.
- **R-19.** If the data changed since the first page, the next page MUST fail with a clear conflict, and the client restarts. The API MUST say that this is "restart on change" and not a snapshot.
- **R-20.** A malformed or expired cursor, or a changed query on an old cursor, MUST fail with a clear error.
- **R-21.** An ordering MUST always come out the same: the chosen sort, then a fixed tie-break.

**Querying**

- **R-22.** Search, filter and sort MUST work only for abilities the table declares (see the Table Spec).
- **R-23.** An unknown parameter MUST be refused, not ignored.
- **R-24.** Query parameters MUST be documented and named consistently across every resource.

**Retrying and changing together**

How safe a retry or a change is depends on the guarantees the table states (T-34 to T-40). An API cannot promise more than its tables do.

{{< tool name="sequence" title="Retrying and changing together" >}}
Client -> API: create, with a retry key K
API --> Client: created (the answer is lost)
Client -> API: create again, same key K
API --> Client: the SAME record, nothing new made
Client -> API: read the record
API --> Client: the record, at version 1
Client -> API: change it, based on version 1
API --> Client: changed, now version 2
Client -> API: change again, still based on version 1
API --> Client: refused: version mismatch
{{< /tool >}}

- **R-25.** A create MUST be safe to retry. Repeating it with the same retry key and the same body MUST return the original result and MUST NOT make a second record.
- **R-26.** The same key with a different body MUST be refused. A key SHOULD be remembered for at least 24 hours.
- **R-27.** After an uncertain answer (a timeout), a client MUST check what exists before it retries, and MUST reuse the same key. It MUST NOT make a new key for the same logical create.
- **R-28.** A change or a delete MUST say which version of the record it is based on. A missing version MUST be refused with "precondition required", and a stale one with "precondition failed".
- **R-29.** A read MAY be conditional and answer "not modified" when nothing changed.

**Versions**

- **R-30.** The address MUST name one version of the table definitions. A version in use MUST NOT change under a client.
- **R-31.** What counts as compatible or breaking comes from the Table Spec (T-30). A breaking change MUST be a new version.
- **R-32.** A version that is being retired SHOULD announce it well before it stops, and after that MUST answer with a clear `VERSION_RETIRED`.

**Access**

- **R-33.** Access MUST be refused unless something allows it. The effective permission MUST be the intersection of the credential, its own ceiling, the table's declared access and any inherited policy.
- **R-34.** Credentials MUST be named, limited to what they need, shown once, stored only as hashes, revocable at once and SHOULD be rotatable.
- **R-35.** There MUST NOT be an unrestricted master credential for customers.
- **R-36.** An API used from a browser MUST state its CORS rules, and SHOULD allow only the origins it was given.
- **R-37.** Roles claimed by an outside identity provider MUST be ignored. The API owns its own roles.

**Limits and fairness**

- **R-38.** Every bound MUST be documented: page size, request size, field sizes, requests per period.
- **R-39.** A request over a bound MUST fail with an error that names the bound.
- **R-40.** An API MUST rate limit, and MUST answer `429` with `Retry-After`.
- **R-41.** A resource that anyone may add to without signing in MUST have abuse controls, written down: a size limit, caps per hour and per day, a way to hold suspect entries aside for the owner, and a way to tighten them when under attack.

**Seeing what happened**

- **R-42.** Every change MUST be recorded with who or what made it, when, and on which record. The record MUST NOT hold secrets or whole payloads.
- **R-43.** An API SHOULD have a health address that needs no credential and shows no data.
- **R-44.** Usage SHOULD be countable per credential, so a runaway client is found.

**Describing itself**

- **R-45.** An API MUST publish a machine-readable description of exactly what it accepts and returns.
- **R-46.** An API SHOULD answer a capabilities call: in one request, what this credential may do and which resources and limits apply.
- **R-47.** Every rule with an observable result SHOULD have an example request and answer in the documentation.

## 4. Conformance checklist

Test an API against these. A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Addresses are readable and contain names, not internal IDs
- [ ] C-02 System-owned fields cannot be written
- [ ] C-03 A value of the wrong type is refused with `422` and the field named
- [ ] C-04 Every answer uses the envelope, and every error uses the one shape with a code and a request ID
- [ ] C-05 An operation that is not offered answers "not allowed"
- [ ] C-06 Lists are paged, with a documented default and maximum
- [ ] C-07 A changed query with an old cursor fails
- [ ] C-08 Data changed between pages gives a clear conflict
- [ ] C-09 An undeclared filter, sort or parameter is refused
- [ ] C-10 The same create twice with one key makes one record
- [ ] C-11 The same key with another body is refused
- [ ] C-12 A change without a version is refused; a stale one is refused
- [ ] C-13 A new optional field does not break an old client
- [ ] C-14 No credential gives `401`; a credential without the right scope gives `403`
- [ ] C-15 One tenant cannot reach another's data by changing an ID in the address
- [ ] C-16 Every bound is documented, and going over it names the bound
- [ ] C-17 Rate limiting answers `429` with `Retry-After`, and an anyone-may-add resource has written abuse controls
- [ ] C-18 The machine-readable description matches what the API really does
- [ ] C-19 Logs hold no secrets and no whole payloads

## 5. The skeleton: your own API spec

Copy this into your project and fill it in. The decisions come from section 2; write the default or your own choice, and one line of reasoning.

```text
API SPEC FOR: <service name>        Version:        Owner:        Date:
Builds on the table spec at:

1. DECISIONS
Address and version:
Resource names:
Operations and methods:
Answer envelope:
Error shape:
Status codes:
Retrying (key, how long kept):
Concurrent changes:
Paging (style, default and maximum size):
Search, filter, sort (parameters):
Partial change:
Long work:
Bulk:
Credentials:
Browsers (CORS):
Rate limits:
Retiring a version:
Caching:
Description (and where it lives):
Tracing:
Platform limits and how this design copes:

2. RESOURCES
| Resource | Table | Operations | Who may use it |

3. LIMITS
Page size default and maximum:
Largest request:
Requests per minute, per day:

4. ERRORS SPECIFIC TO THIS API
| Code | Status | When |

5. CHANGES
Where changes are announced:
How long a retired version keeps answering:
```

## 6. Appendix A: when the platform is limited

Some platforms cannot keep every rule, such as an API built on a Google Sheet and a Google script (Sheetrest), which cannot set HTTP statuses or read request headers. This is fine if the design says so openly. Say it in your skeleton, and tell clients how to cope.

| Rule | Full | On a script that cannot set statuses or read headers |
|---|---|---|
| Statuses (R-15) | Real HTTP statuses | Always `200`. The body says `ok: true` or `ok: false` with the error code. A client MUST check `ok`, not the status |
| Retry key and version (R-25, R-28) | Headers | Sent in the request body and returned in the answer body |
| Change and delete (R-2) | `PATCH` and `DELETE` for any caller | Not offered to outside callers. The owner edits records directly |
| Paging (R-19) | Signed cursors | A cursor with a version stamp; same promise |
| Rate limiting (R-40) | `429` | A daily cap, and `ok: false` with `RATE_LIMITED` |
| Credentials (R-34) | Scoped keys | None: tables are public, or owner-only |

## 7. Appendix B: plain meanings

- **Idempotency key:** a unique label the client puts on a create. Send the same label twice and the API makes one record, so retrying is safe.
- **ETag:** a label for the current version of a record, returned on a read.
- **If-Match:** the client sends the ETag back on a change, meaning "only change it if it is still this version".
- **Precondition failed or required:** the version did not match, or was not sent.
- **Envelope:** the fixed outer shape every answer has, such as `data` and `page`.
- **Cursor:** a marker for "where the next page starts", opaque to the client.
- **CORS:** the browser rule on which websites may call your API from a page.
- **Scope:** what a credential is allowed to do, such as read only.
- **Rate limit:** a cap on how many requests are allowed in a period.
- **Idempotent:** doing it twice has the same effect as doing it once.

## 8. Appendix C: a worked example

A filled-in skeleton for the `feedback` API of Sheetrest, built on the filled-in table spec in the Table Spec's Appendix C. It runs on a Google script, so it uses the sheet column of Appendix A.

```text
API SPEC FOR: Sheetrest, feedback        Version: 0.1        Owner: Eknath        Date: 2026-12-09
Builds on the table spec at: Table Spec, Appendix C

1. DECISIONS
Address and version:   one script address; the table named in the request: table=feedback
Resource names:        feedback
Operations and methods: add a message: POST. List and read: owner only
Answer envelope:       always HTTP 200. Body: { ok, data } or { ok:false, error }   (platform limit)
Error shape:           { ok:false, error: { code, message, details, request_id, retryable } }
Status codes:          not available. Use error.code: VALIDATION_FAILED, RATE_LIMITED, NOT_ALLOWED, SERVER_ERROR
Retrying:              a key sent in the body, remembered 24 hours
Concurrent changes:    only the owner edits, so no version needed; the owner sees the latest row
Paging:                owner list, 50 per page, a cursor with a version stamp
Search, filter, sort:  owner only: filter.status, filter.kind, newest first
Partial change:        owner may change status only
Long work:             none
Bulk:                  none
Credentials:           none for adding. The owner signs in with Google; owner calls are on the other deployment
Browsers (CORS):       the site that hosts the form, as far as a script allows
Rate limits:           20 adds an hour and 200 a day for the whole table; over the cap gives ok:false RATE_LIMITED
Retiring a version:    not applicable, one live version
Caching:               none
Description (where):   ?describe returns an OpenAPI file
Tracing:               request_id in the body
Platform limits:       see Appendix A. No HTTP statuses, no headers, no rollback

2. RESOURCES
| Resource | Table    | Operations                       | Who may use it |
| feedback | feedback | create (public); list, get, update, delete (owner) | anyone adds, owner reads |

3. LIMITS
Page size default and maximum: 50 and 100
Largest request: 4 KB
Requests per minute, per day: 20 adds an hour, 200 a day

4. ERRORS SPECIFIC TO THIS API
| Code            | Status | When |
| RATE_LIMITED    | 200 (ok:false) | the hourly or daily cap is reached |
| HELD_FOR_REVIEW | 200 (ok:true)  | the entry looked like spam and was put aside; the sender is told it was received |

5. CHANGES
Where changes are announced: the Sheetrest changelog
How long a retired version keeps answering: not applicable
```

**What the dry run found.** The spec had no rule for a resource anyone may add to without signing in. R-47 now requires written abuse controls. The anonymous case also showed that "held for review" must look like success to the sender, so a spammer learns nothing; that is stated in the example, and is worth turning into a rule once we see it again.

## 9. Appendix D: how NoCodeREST decided

NoCodeREST was a prototype that let people design tables and publish a REST API from them. It is the source of these principles. Its own choices were one way to fill in section 2, shown here as an example and not as the standard.

| Decision | What NoCodeREST chose |
|---|---|
| Address | `/api/v{version}/{project}/{table_name}`; folders never in an address |
| Operations | Five per table, each can be switched off; a disabled one answers `403` |
| Envelope | `data`; a list adds `page` with `next_cursor`, `has_more`, `page_size` |
| Errors | `{ "error": { "code", "message" } }` only, which is why this spec adds details, a request ID and a retry hint |
| Retrying | An `Idempotency-Key` on every create |
| Concurrent changes | `If-Match` on change and delete; `428` when missing, `412` when stale |
| Paging | Signed cursors tied to the query and the data; `409 RESULT_SET_CHANGED` restarts; 20 per page, 50 at most |
| Query | `q`, `filter.<field>`, `sort_by`, `sort_order`; undeclared ones refused |
| Versions | Published versions never change; a retired one answers `VERSION_RETIRED` |
| Credentials | Named, scoped keys with `data.read` and `data.write`; never a master key; roles from outside providers ignored |
| Description | An OpenAPI file and a capabilities call, plus an agent skill |

## 10. References

Where a rule comes from, so you can check it and disagree with it.

- **RFC 9110, HTTP Semantics**: methods, status codes, `ETag`, `If-Match` and conditional requests (R-2, R-28, R-29).
- **RFC 6585, Additional HTTP Status Codes**: `428 Precondition Required` and `429 Too Many Requests` (R-28, R-40).
- **RFC 9111, HTTP Caching**: how conditional reads and caching behave (R-29).
- **RFC 9457, Problem Details for HTTP APIs**: a standard error format. This spec uses its own error shape and allows this as a second form (section 2).
- **RFC 7396, JSON Merge Patch**: the merge behaviour of a partial change (R-7).
- **RFC 8594, The Sunset HTTP Header Field** and **RFC 9745, The Deprecation HTTP Response Header Field**: announcing the end of a version (R-32).
- **The Idempotency-Key HTTP Header Field** (an IETF Internet-Draft of the HTTP API working group, not yet a final standard; check its current status): the retry key (R-25, R-26).
- **OpenAPI Specification 3.1**: the machine-readable description (R-44). https://spec.openapis.org/oas/v3.1.0.html
- **OWASP API Security Top 10 (2023)**: the common ways APIs are attacked, useful next to R-33 to R-37 and R-41. https://owasp.org/API-Security/editions/2023/en/0x00-header/
- **RFC 2119 and RFC 8174**: MUST, SHOULD and MAY.
- **NoCodeREST** (archived, with its OpenAPI contract): the source of the principles and of the example in Appendix D. https://projects.eknath.dev/projects/nocoderest/

Where a spec departs from a standard it says so, in its decisions table. Standards change, so check the current version before you rely on one.

<!-- LATER: (1) a request and answer example for every rule (R-47 asks for it, so this spec should too); (2) a rule for "held for review looks like success to the sender" once the anonymous feedback build confirms it; (3) check every reference link again before calling this stable; (4) fill the skeleton in for a second real case before moving status from draft to stable. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-12 | Sections reordered to follow the Spec Format (F-5): the skeleton comes before the appendices. No rule was changed or renumbered. |
| 0.1 (draft) | 2026-12-09 | First draft. Principles and rules distilled from NoCodeREST; its product choices moved to a worked example. Added: how to read it, agent instructions, plain meanings, a filled-in example, and the abuse-controls rule found by trying it |
