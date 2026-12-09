---
title: "REST API Spec"
description: "How to design a REST API for any product and check it afterwards: eleven principles, 56 numbered rules, a conformance checklist and two profiles."
date: 2026-12-09
spec_version: "0.1"
spec_status: "draft"
tags: ["rest", "api", "spec", "design", "nocoderest"]
categories: ["specs"]
---


A spec for designing a REST API for any product, and for checking one afterwards. It carries the promises of NoCodeREST, written so that anyone can follow them without knowing that project. Where this spec adds something NoCodeREST did not say, the rule is marked **(new)**.

**How to use it.** Read the principles, fill in the API card at the end for your own product, then test it against the conformance checklist. The words MUST, SHOULD and MAY are used in the usual sense: MUST is required, SHOULD is expected unless you have a written reason, and MAY is a choice.

## 1. The principles

Everything below follows from these eleven promises: ten from NoCodeREST, and one new. When a rule is unclear, the principle decides.

| # | Principle | In one line |
|---|---|---|
| P1 | **Definitions are data, not code** | A table, its fields and its access are declared and interpreted. Callers never send code or query language |
| P2 | **Readable, stable names** | URLs use human names. Internal IDs stay internal |
| P3 | **Declared, not assumed** | A field can be searched, filtered or sorted only if it was declared so. Anything else is refused |
| P4 | **One shape in, one shape out** | Every answer has the same envelope, and every error has the same shape |
| P5 | **Safe to retry** | A create that is sent twice makes one record |
| P6 | **Safe to change together** | An update says which version it is based on, so two people cannot silently overwrite each other |
| P7 | **Honest paging** | A page cursor is tied to its query and its data, and fails loudly if either changed |
| P8 | **Compatible by default** | Published versions do not change under a client. Breaking changes are explicit |
| P9 | **Least privilege** | Access is the intersection of every grant, and the default is no |
| P10 | **Describe yourself** | The API explains itself in a form an AI agent can read |
| P11 | **Limits are written down (new)** | Every bound (page size, field size, request rate) is documented, and exceeding one gives a clear error |

## 2. Resources and names

A **resource** is a kind of record, such as `notes` or `orders`. It has typed fields.

{{< tool name="diagram" title="How the parts relate" direction="lr" >}}
Project -> Resource: has many
Resource -> Version: published as
Caller -> Version: calls
{{< /tool >}}

- **R-1.** Resource and field names MUST be lowercase `snake_case`, start with a letter and be unique within their project. URLs use these names, never internal IDs.
- **R-2.** Resource names in URLs SHOULD be plural nouns (`/notes`). Nesting SHOULD go no deeper than two levels.
- **R-3.** Every record MUST have these fields, owned by the platform and never writable by a caller: `id`, `created_at`, `updated_at`, `revision`.
- **R-4.** An `id` MUST be opaque to callers. It SHOULD be unique and not guessable in order. **(new)**
- **R-5.** Timestamps MUST be RFC 3339 in UTC. Dates without a time MUST be calendar dates (`2026-12-09`).
- **R-6.** Types come from a small fixed list: text, email, integer, decimal, boolean, date, and bounded objects. A value of the wrong type MUST be rejected, not converted. Unknown fields MUST be rejected.
- **R-7.** Money and other exact numbers SHOULD be integers in the smallest unit, or decimals sent as strings. They MUST NOT be binary floating point. **(new)**

## 3. Operations and URLs

The base is `/api/v{version}/{project}/{resource}`. Five operations exist. Each can be switched off per resource.

| Operation | Request | Success | Notes |
|---|---|---|---|
| Create | `POST /` | `201` and the full record | Carries an `Idempotency-Key` |
| Get | `GET /{id}` | `200` and the full record | Carries an `ETag` |
| List | `GET /` | `200` and a page | Paging, sorting, search, filters |
| Update | `PATCH /{id}` | `200` and the full record | Carries `If-Match` |
| Delete | `DELETE /{id}` | `200` and `{ id, deleted: true }` | Carries `If-Match` |

- **R-8.** A disabled operation MUST answer `403`, not `404`, so a caller can tell "not allowed" from "not there".
- **R-9.** Bulk operations are not part of version 1. An API MAY add them later as their own operation, not by overloading these.
- **R-10.** Work that takes long (a report, an import) SHOULD answer `202` with a link to an operation record that can be polled. **(new)**

## 4. Envelopes

- **R-11.** A single record is `{ "data": { ... } }`.
- **R-12.** A list is `{ "data": [ ... ], "page": { "next_cursor", "has_more", "page_size" } }`.
- **R-13.** A list MUST NOT include a total count unless counting is cheap and the API documents it. **(new)**
- **R-14.** PATCH uses merge semantics: a field that is sent changes, a field that is left out stays. An explicit `null` clears a field only if the field allows null. **(new)**
- **R-15.** Delete removes the record's values and MAY keep a tombstone. A second DELETE of the same record SHOULD answer `404`. **(new)**

## 5. Errors

Every error uses one shape. NoCodeREST had only `code` and `message`; this spec adds what a client needs to act. **(new)**

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Two fields are not valid.",
    "details": [
      { "field": "title", "reason": "too_long", "limit": 240 },
      { "field": "due", "reason": "not_a_date" }
    ],
    "request_id": "req_01HZX...",
    "retryable": false
  }
}
```

- **R-16.** `code` is a stable, upper-case word for programs. `message` is plain English for people and MAY change. A client MUST branch on `code`, never on `message`.
- **R-17.** `details` is optional. When a request fails because of specific fields, it MUST name each field and the reason.
- **R-18.** `request_id` MUST be on every error and SHOULD be on every response, in a header as well. It is how a failure is traced.
- **R-19.** `retryable` says whether the same request may succeed later without changes.
- **R-20.** An API MAY also offer `application/problem+json` (RFC 9457) as a second form of the same error.

The status codes mean the same everywhere.

| Status | Meaning | Typical `code` |
|---|---|---|
| `400` | The request could not be understood | `MALFORMED_REQUEST` |
| `401` | No valid credential | `UNAUTHENTICATED` |
| `403` | A valid credential, but not allowed (including a disabled operation) | `FORBIDDEN` |
| `404` | No such resource or record | `NOT_FOUND` |
| `409` | A conflict with current data: duplicate value, or the result set changed | `UNIQUE_CONFLICT`, `RESULT_SET_CHANGED` |
| `412` | `If-Match` does not match the record's current version | `REVISION_MISMATCH` |
| `422` | Understood, but a value is not valid | `VALIDATION_FAILED` |
| `428` | `If-Match` was required and missing | `PRECONDITION_REQUIRED` |
| `429` | Too many requests | `RATE_LIMITED` |
| `5xx` | The server failed, not the request | `INTERNAL_ERROR`, `UNAVAILABLE` |

- **R-21.** A client MUST relay the real status and error. It MUST NOT turn a failure into a success, or invent a local record or an empty list, to hide it. **(from the NoCodeREST agent skill)**

## 6. Paging

- **R-22.** Every list MUST be paged. The default page size and the maximum MUST be documented (NoCodeREST: 20 and 50).
- **R-23.** A cursor MUST be opaque and signed. It MUST bind the query (search, filters, sort), the data revision at the first page, and the last record. A cursor MUST NOT contain record values.
- **R-24.** If the data changed since the first page, the next page MUST fail with `409 RESULT_SET_CHANGED`, and the client restarts. This is "restart on change", not a snapshot, and the API MUST say so.
- **R-25.** A malformed or expired cursor MUST fail with a clear error. Changing the query while using a cursor MUST also fail.
- **R-26.** Results MUST be ordered deterministically: the chosen sort, then the record `id` as the final tie-break. Nulls sort last.

## 7. Query abilities

- **R-27.** Each field is declared searchable, filterable or sortable. These are abilities, not permissions: declaring a field filterable does not let anyone see it.
- **R-28.** Parameters are `q` (search), `filter.<field>` (equality), `sort_by` and `sort_order`. Search is a case-insensitive substring match across the searchable fields. Filters combine with AND.
- **R-29.** An unknown parameter, an undeclared field or an unsupported sort MUST be rejected. There is no query language and no caller-supplied SQL.
- **R-30.** Ranges, `in` lists and null checks MAY be added as declared abilities. **(new)**
- **R-31.** An API MAY offer `fields=` to return fewer fields. **(new)**

## 8. Retrying and changing together

{{< tool name="sequence" title="Retrying and changing together" >}}
Client -> API: POST create, Idempotency-Key K
API --> Client: 201 and the record (answer is lost)
Client -> API: POST create again, same key K
API --> Client: 201 and the SAME record, nothing new made
Client -> API: GET the record
API --> Client: 200, ETag version 1
Client -> API: PATCH with If-Match version 1
API --> Client: 200, version 2
Client -> API: PATCH again with If-Match version 1
API --> Client: 412 REVISION_MISMATCH
{{< /tool >}}

- **R-32.** A create MUST accept an `Idempotency-Key`. Repeating a create with the same key and the same body MUST return the original result and MUST NOT make a second record.
- **R-33.** The same key with a different body MUST fail with `422 IDEMPOTENCY_KEY_REUSED`. A key SHOULD be remembered for at least 24 hours. **(new)**
- **R-34.** After an uncertain answer (a timeout), a client MUST check what exists before it retries, and MUST reuse the same key. It MUST NOT make a new key for the same logical create.
- **R-35.** Every record carries a `revision` that starts at 1 and rises with each change, exposed as an `ETag`.
- **R-36.** Update and delete MUST require `If-Match`. A missing header answers `428`. A mismatch answers `412`.
- **R-37.** A read MAY accept `If-None-Match` and answer `304` when nothing changed. **(new)**

## 9. Versions

- **R-38.** A published version is immutable. Drafts change freely. Publishing is a deliberate step, and the first version is reviewed like every later one.
- **R-39.** Versions of one resource share one set of records. So a change that would make old and new versions disagree about the data is breaking.
- **R-40.** These changes are compatible: a new optional field, a new label, a new query ability, a new operation. These are breaking: removing or renaming a field, changing a type, making a field required. A breaking change needs a new, explicit migration, never a silent one.
- **R-41.** A version that is being retired SHOULD send `Deprecation` and `Sunset` headers well before it stops. After that it answers with a clear `VERSION_RETIRED`. **(new)**

## 10. Access

- **R-42.** The answer to "may this call do this?" is the intersection of the credential, the project, the credential's own ceiling, the published version, the inherited policy, the row rule, and the limits. If any says no, the answer is no.
- **R-43.** Policy narrows from the top down (platform, organization, project, folder, resource). A child MUST NOT restore what a parent removed.
- **R-44.** Credentials are named, scoped to a project and an operation set, shown once, and stored only as hashes. They SHOULD be revocable at once and SHOULD be rotatable. **(new)**
- **R-45.** There MUST NOT be an unrestricted master key for customers.
- **R-46.** An API for the browser MUST state its CORS rules. It SHOULD allow only the origins it was given. **(new)**
- **R-47.** Roles claimed by an outside identity provider MUST be ignored. The API owns its own roles.

## 11. Validation and limits

- **R-48.** Every bound MUST be written down: field count, text length, request size, page size, requests per period. **(new)**
- **R-49.** A request over a bound MUST fail with a clear error that names the bound.
- **R-50.** An API MUST rate limit and answer `429` with `Retry-After`. It MAY add limit headers. **(new)**

## 12. Seeing what happened (new)

- **R-51.** Every response carries a request ID. Every change is recorded with who or what made it, when and on which record, and the log never holds secrets or whole payloads.
- **R-52.** An API SHOULD have a health address that needs no credential and shows no data.
- **R-53.** Usage SHOULD be countable per credential, so a runaway client is found.

## 13. Describing itself

- **R-54.** An API MUST publish an OpenAPI description of exactly what it accepts and returns.
- **R-55.** An API SHOULD answer a "capabilities" request that tells a caller, in one call, what this credential may do, which resources exist, and their declared abilities and limits.
- **R-56.** Every rule that has an observable result SHOULD have an example request and response in the documentation. **(new)**

## 14. Conformance checklist

Test an API against these. A box left unchecked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Names are snake_case and URLs use names, not IDs
- [ ] C-02 Platform fields cannot be written by a caller
- [ ] C-03 A value of the wrong type is rejected, not converted
- [ ] C-04 Every answer uses the envelope; every error uses the one shape with code and request_id
- [ ] C-05 A disabled operation answers 403
- [ ] C-06 Lists are paged, with documented default and maximum
- [ ] C-07 A changed query with an old cursor fails
- [ ] C-08 Data changed between pages gives 409 RESULT_SET_CHANGED
- [ ] C-09 An undeclared filter, sort or parameter is rejected
- [ ] C-10 The same create twice with one key makes one record
- [ ] C-11 The same key with another body is refused
- [ ] C-12 Update and delete without If-Match give 428; a stale one gives 412
- [ ] C-13 A new optional field does not break an old client
- [ ] C-14 A call with no credential gets 401; a credential without the right scope gets 403
- [ ] C-15 One tenant cannot reach another's data by changing an ID in the URL
- [ ] C-16 Every bound is documented and exceeding it gives a clear error
- [ ] C-17 Rate limiting answers 429 with Retry-After
- [ ] C-18 The OpenAPI description matches what the API really does
- [ ] C-19 Logs hold no secrets and no whole payloads

## 15. Profiles

A **profile** says which rules an API keeps in full and which it keeps in a reduced form, and says so openly.

- **Full.** Every rule above. This is what NoCodeREST aimed at.
- **Lite.** For APIs that cannot set HTTP statuses or read request headers, such as one built on a Google Sheet and Google Apps Script (Sheetrest).

How Lite differs, so nobody is surprised:

| Rule | Full | Lite |
|---|---|---|
| Status codes (R-8, section 5) | Real HTTP statuses | Always `200`. The body says `ok: true` or `ok: false` with the error code. A client MUST check `ok`, not the status |
| Headers (`Idempotency-Key`, `If-Match`, `ETag`) | Headers | Sent in the request body and returned in the answer body, because the script cannot read headers |
| Update and delete | `PATCH` and `DELETE` | Not offered to outside callers. The owner edits records directly. A `POST` with a `method` field is the fallback |
| Concurrency (R-36) | `If-Match` | Only on owner updates, using the `revision` field |
| Paging (R-24) | Signed cursors | A cursor with a version stamp; same promise |
| Rate limiting (R-50) | `429` | A daily cap and an `ok: false`, `RATE_LIMITED` answer |
| Credentials (R-44) | Scoped keys | None. Public tables or owner-only tables, nothing between |

## 16. The API card

Copy this, fill it in for your product, and keep it with the API. It is the one page that says what your API promises.

```text
API CARD
Name:
Owner:
Base address:                       /api/v1/{project}/{resource}
Profile:                            Full or Lite
Status of this version:             draft, stable, deprecated (date)

RESOURCES
| Name | Fields (name: type, required?) | Operations | Who may use it |

QUERY ABILITIES
| Resource.field | Search | Filter | Sort |

LIMITS
Page size default and maximum:
Largest field:
Largest request:
Requests per minute, per day:
Idempotency keys remembered for:

ACCESS
Credentials and scopes:
Browser origins allowed (CORS):

ERRORS SPECIFIC TO THIS API
| Code | Status | When |

CONTACT AND CHANGES
Where changes are announced:
How long a retired version keeps answering:
```

## 17. Where this came from, and what is new

The ten principles and rules R-1 to R-47 come from the NoCodeREST API standard, its decisions register and its agent skill, with the product-specific parts (organizations, plans, files, billing) removed. The rules marked **(new)** fill gaps that a general spec needs. What was added:

- Error shape: details, request_id and retryable added (R-16 to R-20)
- Rate limiting and 429 added (R-50)
- Idempotency detail added: key reuse, how long it is kept (R-33)
- Conditional reads with If-None-Match and 304 added (R-37)
- PATCH null and merge rules added (R-14)
- Deletion: 404 on a repeat added (R-15)
- Ranges, in lists and sparse fields offered as options (R-30, R-31)
- Long-running work with 202 offered (R-10)
- Deprecation and Sunset headers added (R-41)
- Credential rotation and CORS added (R-44, R-46)
- Observability: request IDs, audit, health (R-51 to R-53)
- A Lite profile, so Sheetrest is honest about what it cannot do (section 15)
- Examples for each rule: still to write (R-56)

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-09 | First draft from the NoCodeREST standard, with the additions marked **(new)** |
