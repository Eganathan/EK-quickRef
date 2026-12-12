---
title: "Table Spec"
description: "How to design the tables of any service, and how to write them down so they can be checked: principles, the decisions every data model makes, numbered rules, a checklist and a skeleton to fill in. Read this first; the REST API Spec builds on it."
date: 2026-12-09
weight: 1
spec_version: "0.1"
spec_status: "draft"
tags: ["table", "database", "schema", "data-model", "spec", "principles"]
categories: ["specs"]
---

A guide for designing the **tables** of any new project or service, and for writing the design down so it can be reviewed and checked. A table says what exists, what is allowed and what can be asked. An API only exposes it, which is why this spec comes before the [REST API Spec](/specs/rest-api/).

It is not the spec of any one product. It gives you the principles, the decisions you have to make, and a skeleton to fill in for your own service. [NoCodeREST](https://projects.eknath.dev/projects/nocoderest/) is shown at the end as one worked example, not as the standard.

**How to use it.**

1. Read the principles (section 1).
2. Make each decision in section 2. Take the recommended default or write your own, and say why.
3. Copy the skeleton (section 5) into your own project and fill it in. That document is **your** table spec.
4. Test it against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`T-17`, `R-25`) so you can cite it in a review, link to it, and tick it off. IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- A rule marked "decision" follows the choice you made in section 2. Say the choice in your skeleton, and the rule then holds you to it.
- Words you may not know are explained in plain language in the appendix "Plain meanings".

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Design the tables for the service described below using this spec. Go through section 2 and take the recommended default unless the service needs otherwise, saying why in one line. Fill in the skeleton in section 6 completely. Then test the result against every rule and checklist item and list each rule you could not meet, with the reason. Do not invent requirements the service did not state: ask instead.

## 1. The principles

Each one holds whatever the service is. When a rule is unclear, the principle decides.

| # | Principle | What it means for your tables | Why it matters |
|---|---|---|---|
| TP1 | **Say what exists, in a document** | Every table has one written definition. Nothing about how it behaves lives only in code | It can be reviewed, versioned, checked and shown to a client |
| TP2 | **Names for people, identifiers for machines** | Fields have a stable internal ID. The name people read can change without breaking anyone | Renaming must never corrupt data or clients |
| TP3 | **Typed and strict** | Each field has one type, and a wrong value is refused, never guessed | Silent conversion hides bugs until they are expensive |
| TP4 | **Declare every ability** | Required, unique, searchable, filterable and sortable are all written per field. What is not declared is not offered | Protects speed and privacy, and tells clients what is possible |
| TP5 | **Constraints are data, not code** | Defaults and checks are plain values and rules, not formulas run for each caller | Behaviour stays predictable and safe |
| TP6 | **Plan for change** | Records outlive definitions. Most changes only add. A breaking change is explicit and migrated | Old clients and old data keep working |
| TP7 | **Links are explicit and safe** | A link names its target, cannot dangle, and cannot leak that a hidden record exists | Relationships are where data quietly breaks |
| TP8 | **Access belongs to the table** | Who may do what is declared with the data, and the default is nobody | Security that lives elsewhere gets forgotten |
| TP9 | **Bound everything** | Every size and count has a written limit | Unbounded fields become outages and bills |
| TP10 | **Do not marry a storage engine** | The design says what the data is, not how it is stored | You can move from a sheet to SQL without redesigning |
| TP11 | **Say what you guarantee** | The design states what is all-or-nothing, what happens when two writes meet, and when a write is safe, and says plainly what it does *not* promise | Nobody should assume transactions that are not there |

## 2. Decisions to make

Every data model decides these, on purpose or by accident. Decide them on purpose, and write the answers in your skeleton. The default is what I recommend if you have no reason to choose otherwise.

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Name style** | Lowercase `snake_case`, starts with a letter, at most 40 characters | `camelCase` if your clients are all JavaScript |
| **ID format** | Opaque, unique, never reused, not guessable in order (UUID or ULID) | Short readable IDs if people type them |
| **System fields** | `id`, `created_at`, `updated_at`, `revision`, owned by the platform | Add `deleted_at` if you use soft delete |
| **Time format** | RFC 3339 in UTC; calendar dates as `2026-12-09` | Local times only when the zone is part of the meaning |
| **Types** | A small fixed list: text, integer, decimal, boolean, date, timestamp, choice, bounded JSON, reference | Add `email` or `url` as formats of text |
| **Text length** | A documented limit per field (for example 240 by default, 4,096 at most) | Larger for long-form text, with its own type |
| **Money** | Integer in the smallest unit, plus a currency | Decimal sent as a string |
| **Empty values** | `required` means a non-null value is present. Optional fields may be null. `null` and "left out" are told apart | Treat them the same when your clients cannot tell |
| **Defaults** | A literal value, used only when the field is left out | Never a formula |
| **Uniqueness** | Scalar fields only, within one table | Within a tenant, when you host several |
| **Abilities** | All off until declared per field | Allow filter by default on small tables |
| **Search** | Case-insensitive substring on the fields declared searchable | Prefix search, or full text, when you need ranking |
| **Filters** | Equality, combined with AND | Ranges, lists of values and null checks, each declared |
| **Relations** | Link to a record in the same service; refuse to delete a linked record | Cascade or clear the link, written per relation |
| **Deleting** | Remove the values, keep a tombstone, state the retention | Hard delete if nothing refers back |
| **Changing a definition** | Draft, then reviewed, then a numbered version that never changes; versions share the records | One live definition, with the owner responsible for compatibility |
| **Tenancy** | Say what scopes names and uniqueness (the table, the project, the tenant) | |
| **Access** | The operations a table offers, who may read, who may add, and a row rule: all rows visible; each record owned by its creator; or anyone may add but only the owner reads (a feedback box) | Roles or sharing, when you need them |
| **Atomicity** | One write to one record is all-or-nothing. A write across several records is **not offered** | All-or-nothing across records, only if your store really supports it |
| **Consistency** | Every constraint (type, required, unique, link, limit) is checked before a write is acknowledged | Check later and repair, only for data that may be briefly wrong |
| **Two writers at once** | Optimistic: each record has a revision; the second writer from the same starting point gets a conflict | Locks, when conflicts are common |
| **What a reader sees** | Never half a record. A list read across pages restarts if the data changed | A snapshot of one moment, if your store gives it |
| **Durability** | A write is acknowledged only once it survives a restart. Written backup frequency and recovery time | Faster acknowledgement with a stated risk of loss, for data that can be redone |
| **Sensitive fields** | Marked, never searchable, never logged | |
| **Limits** | Fields per table, tables per project, versions kept, written down | |

## 3. The rules

These are what a design following this spec must do, whatever choices it made above. The words MUST, SHOULD and MAY mean what they mean in standards: required, expected unless you have a written reason, and a choice.

{{< tool name="diagram" title="The model" direction="lr" >}}
Service -> Table: has many
Table -> Field: has many
Table -> Record: holds
Table -> Version: described by
{{< /tool >}}

**Definitions**

- **T-1.** Every table MUST have one written definition that contains everything affecting its behaviour: fields, types, constraints, abilities, operations and access. Behaviour MUST NOT depend on anything outside it.
- **T-2.** A definition SHOULD be valid against a published schema, so a program can check it before it is used.
- **T-3.** A definition MUST be reviewed by a person before it takes effect, with a plain explanation of what it changes.

**Names and identifiers**

- **T-4.** Names MUST follow your naming decision and be unique within their scope. Names the system uses MUST be refused.
- **T-5.** Every field MUST have a stable ID that never changes. A label MUST be changeable without changing any name or any stored value.
- **T-6.** Every record MUST have system fields (at least an ID, a created time, a changed time and a revision). A caller MUST NOT be able to write them.
- **T-7.** A record ID MUST be opaque and unique, MUST NOT be reused, and SHOULD NOT be guessable in order.
- **T-8.** Timestamps MUST use one documented format, in UTC.

**Types**

- **T-9.** Each field MUST have one type from your fixed list. A value of the wrong type MUST be refused, not converted. An unknown field MUST be refused.
- **T-10.** `required`, `default` and `null` MUST behave as your decision says, and the same way everywhere.
- **T-11.** Exact numbers such as money MUST NOT use binary floating point.
- **T-12.** Every text and structured value MUST have a documented limit. A structured value MUST be bounded in depth, count and size.

**Constraints**

- **T-13.** A default MUST be a literal of the field's type and MUST apply only when the field is left out.
- **T-14.** A unique rule MUST hold even when two writes arrive at once. A duplicate MUST fail with a conflict. Many records MAY have no value.
- **T-15.** A sensitive field MUST NOT be searchable and MUST NOT appear in logs.

**Abilities**

- **T-16.** Search, filter and sort MUST each be declared per field and off until declared.
- **T-17.** A request for an ability that is not declared MUST be refused. A service MUST NOT accept caller-written queries or code.
- **T-18.** An ability is not permission. A field that can be filtered is still hidden from anyone who may not read it.
- **T-19.** An ordering MUST always come out the same: the chosen sort, then a fixed tie-break, with empty values in a fixed place.
- **T-20.** Indexes are an implementation matter. The definition declares abilities, and the service makes them work.

**Relations**

- **T-21.** A relation MUST name its target table, and the target MUST exist when the link is written.
- **T-22.** A link MUST be allowed under the rules of both tables, and MUST NOT reveal that a record the caller cannot read exists.
- **T-23.** Deleting a record that something still links to MUST be refused, unless your relation decision says otherwise in writing.
- **T-24.** Following a link when reading MUST be bounded in depth and in how many records come back.

**Operations and access**

- **T-25.** A table MUST declare which operations exist. An operation that is not declared does not exist.
- **T-26.** Access MUST be declared with the table, and the default MUST be no access. A table that anyone may add to MUST also state its abuse limits: how many adds, how large, how often.
- **T-27.** Policy MUST narrow from the top down. A lower level MUST NOT restore what a higher level removed, and the effective permission is the intersection of all of them.
- **T-28.** A row rule MUST come from a small fixed set that you list, for example all rows visible, each record owned by whoever created it, or anyone may add but only the owner may read (a feedback box, where the sender is anonymous and so owns nothing).

**Change**

- **T-29.** A definition MUST be a draft until it takes effect. A version that has taken effect MUST NOT change under a client.
- **T-30.** Versions of one table MUST share the same records. So a change that would make versions disagree about a record is breaking. Adding an optional field, a label, an ability or an operation is compatible. Removing or renaming a field, changing a type, making a field required, or narrowing a limit is breaking.
- **T-31.** A breaking change MUST NOT take effect silently. It MUST be refused until an explicit migration is run.
- **T-32.** An identity (a version number, a field ID) MUST NOT be reused. A retired version MUST be refused with a clear error.
- **T-33.** Deleting a record, and how long backups and tombstones are kept, MUST be written down.

**Guarantees**

- **T-34.** Atomicity: one write to one record MUST be all-or-nothing. Either every field changes or none does, even if the service stops halfway.
- **T-35.** A write that touches several records MUST either be all-or-nothing, or MUST be declared as not offered or not guaranteed. It MUST NOT be silently partial.
- **T-36.** Consistency: every constraint (types, required, unique, links, limits) MUST be checked before a write is acknowledged. A write that would break one MUST be refused and MUST leave the data unchanged.
- **T-37.** Isolation: two writes to the same record that start from the same state MUST NOT both succeed. One wins and the other receives a conflict. Unique and link checks MUST hold even then (T-14, T-23).
- **T-38.** A reader MUST NOT see half a record. The design MUST say whether a read across several pages sees one moment (a snapshot) or restarts when the data changed.
- **T-39.** Durability: a write MUST NOT be acknowledged until it is stored where it survives a restart. Backup frequency and the time to recover MUST be written down.
- **T-40.** A design MUST state its guarantees in one place: what is atomic, what is isolated, what is durable, and what is explicitly **not** guaranteed.

**Limits**

- **T-41.** Every limit MUST be documented: fields per table, tables per service, text length, versions kept.
- **T-42.** Going over a limit MUST fail with an error that names the limit.

## 4. Conformance checklist

Test a table design against these. A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Every table has one written definition, and nothing it does lives only in code
- [ ] C-02 Names follow the naming decision, are unique, and reserved names are refused
- [ ] C-03 Changing a label changes no name and no stored value
- [ ] C-04 System fields exist and cannot be written
- [ ] C-05 An unknown field and a value of the wrong type are refused, not converted
- [ ] C-06 Required, default and null behave as written
- [ ] C-07 A duplicate in a unique field fails, even for two writes at once
- [ ] C-08 Only declared abilities work for search, filter and sort
- [ ] C-09 A link needs an existing target, and a linked target cannot be deleted
- [ ] C-10 Access is declared with the table, and the default is no access. If anyone may add, abuse limits are written down
- [ ] C-11 A sensitive field is not searchable and not logged
- [ ] C-12 A version in use never changes, and a compatible change keeps old clients working
- [ ] C-13 A breaking change is refused until a migration is run
- [ ] C-14 Every limit is documented, and going over it names the limit
- [ ] C-15 Stopping the service in the middle of a write leaves the record whole, either old or new
- [ ] C-16 A write that breaks a constraint is refused and changes nothing
- [ ] C-17 Two writers from the same state: one wins, the other gets a conflict
- [ ] C-18 A write that was acknowledged is still there after a restart
- [ ] C-19 The guarantees, and what is not guaranteed, are written down

## 5. The skeleton: your own table spec

Copy this into your project and fill it in. The decisions come from section 2; write the default or your own choice, and one line of reasoning.

```text
TABLE SPEC FOR: <service name>        Version:        Owner:        Date:

1. DECISIONS
Name style:
ID format:
System fields:
Time format:
Types allowed:
Text limit:
Money:
Empty values (required, optional, null):
Defaults:
Uniqueness scope:
Abilities (default, search, filters):
Relations (what happens on delete):
Deleting (and retention):
Changing a definition:
Tenancy (what scopes names):
Access (operations, who reads, who adds, row rule):
Sensitive fields:
Limits:
Guarantees (atomic, consistent, isolated, durable) and what is NOT guaranteed:
Platform limits and how this design copes:

2. TABLES  (one card each)
Table name / label / purpose:
| Field | Label | Type | Required | Default | Unique | Search | Filter | Sort | Sensitive | Notes |
Relations:
Operations that exist:
Who may read / add / row rule:

3. CHANGES
How a breaking change is announced and run:
```

## 6. Appendix A: when the platform is limited

Some platforms cannot keep every rule. This is fine if the design says so openly. Example: tables kept in a Google Sheet and served by a Google script (Sheetrest), where a tab is a table and two small tabs hold the definition.

| Rule | Full | On a sheet |
|---|---|---|
| Stable field IDs (T-5) | A separate ID | None: the column heading is the field, so **renaming a heading is a breaking change** |
| Types (T-9) | Your full list | Text, number, yes/no, date, choice |
| Versions (T-29 to T-32) | Draft, then versions that never change | One live definition; the owner keeps changes compatible |
| Unique (T-14) | Enforced by the store | Checked by the script under a lock |
| Relations (T-21 to T-24) | Yes | Not offered |
| Access (T-28) | A row rule | A table is public or owner-only as a whole |
| Atomicity (T-34) | The store rolls back | A lock keeps two requests apart, but **there is no rollback**: if the script stops midway, a record can be half written. Keep each write to one row, and say so |
| Durability (T-39) | The store's own promise | Google's: a saved row stays, but recovery time is not yours to set |

## 7. Appendix B: plain meanings

- **Atomic:** all of it happens or none of it does. Never half.
- **Revision:** a number on each record that goes up with every change, so two people editing the same record can be told apart.
- **Optimistic conflict:** both people edit freely; the second to save is told "someone changed it first" instead of silently overwriting.
- **Tombstone:** a small marker left where a record was deleted, so you can tell "deleted" from "never existed".
- **Soft delete:** marking a record deleted instead of removing it.
- **Snapshot:** a read that sees the data as it was at one moment.
- **Cascade:** deleting one record automatically deleting the records that link to it.
- **Tenant:** one customer or owner whose data must stay apart from the others.
- **Breaking change:** a change that would make an existing client or stored record stop working.
- **Migration:** a planned, explicit step that moves existing records to a new shape.
- **Sensitive field:** a field whose value must be protected, such as an email address.

## 8. Appendix C: a worked example

A filled-in skeleton for a real case: the `feedback` table of Sheetrest, where anyone can send a message anonymously and only the owner reads it. It was filled in using nothing but this spec. **Notice what it had to say about the platform**, because a Google Sheet cannot do everything a database can.

```text
TABLE SPEC FOR: Sheetrest, feedback        Version: 0.1        Owner: Eknath        Date: 2026-12-09

1. DECISIONS
Name style:            snake_case (default)
ID format:             opaque random ID made by the script (default)
System fields:         id, created_at, updated_at (default). No revision: only the owner edits
Time format:           RFC 3339, UTC (default)
Types allowed:         text, choice
Text limit:            message 2000 characters, contact 240. Reason: a note, not an essay
Money:                 not used
Empty values:          message required; contact optional; null and left-out treated the same (a sheet cell cannot tell)
Defaults:              kind "other", status "new"
Uniqueness scope:      none. Repeat messages are spam control, not a unique rule
Abilities:             owner may filter on status and kind and sort by created_at. Nothing is public. No search
Relations:             none
Deleting (retention):  the owner deletes the row. No tombstone. Kept until the owner deletes it
Changing a definition: one live definition; the owner keeps changes compatible
Tenancy:               one sheet per owner
Access:                operations: create, list, get, update, delete. Anyone: create only. Owner: all.
                       Row rule: anyone may add, only the owner reads
Sensitive fields:      contact
Limits:                5 fields, 2000 characters, abuse limits per hour and per day (see the API spec)
Guarantees:            a write is one new row, added under a lock, so two writes cannot collide.
                       NOT guaranteed: rollback (a stopped script can leave one half-written row),
                       exact duplicate detection when many arrive at the same moment
Platform limits:       sheet, so see Appendix A. Renaming a column heading is a breaking change

2. TABLES
Table: feedback / Feedback / what visitors tell me, anonymously
| Field   | Label   | Type   | Required | Default | Unique | Search | Filter | Sort | Sensitive | Notes |
| message | Message | text   | yes      |         | no     | no     | no     | no   | no        | up to 2000 |
| contact | Contact | text   | no       |         | no     | no     | no     | no   | yes       | up to 240, optional reply address |
| kind    | Kind    | choice | no       | other   | no     | no     | yes    | no   | no        | idea, bug, praise, other |
| status  | Status  | choice | no       | new     | no     | no     | yes    | no   | no        | new, read, done. Only the owner may set it |
Relations: none
Operations that exist: create, list, get, update, delete
Who may read / add / row rule: owner reads; anyone adds; anyone may add, only the owner reads

3. CHANGES
A breaking change (a renamed or removed column) is announced in the changelog and run by hand by the owner.
```

**What the dry run found.** Three gaps, now fixed above: the row rules had no "anyone adds, only the owner reads" option, so the feedback case did not fit; a table anyone can add to had no rule requiring abuse limits (T-26 now does); and the guarantees on a platform without rollback needed saying out loud, which is what the Guarantees line is for.

## 9. Appendix D: how NoCodeREST decided

NoCodeREST was a prototype that let people design tables and publish an API from them. It is the source of these principles. Its own choices were one way to fill in section 2, shown here as an example and not as the standard.

| Decision | What NoCodeREST chose |
|---|---|
| Name style | `^[a-z][a-z0-9_]{0,39}$`, unique across the project, folders optional and never in an address |
| ID and labels | A UUID per field; a label can change without renaming the property |
| System fields | `id`, `created_at`, `updated_at`, `revision` |
| Types | text, email, integer, decimal, boolean, date, object, relation, file |
| Text length | 240 by default, 1 to 4,096 allowed |
| Defaults | A literal, applied only to an omitted property |
| Uniqueness | Scalar fields, across every version of the table |
| Abilities | Searchable (text and email only), filterable (equality) and sortable, per field |
| Relations | Same project; restrict on delete, never cascade |
| Changing | Editable drafts; immutable published versions sharing one set of records; a breaking change returns `SCHEMA_MIGRATION_REQUIRED` |
| Access | Five operations per table; public rows or owner-only rows; policy narrowing from platform to table |
| Guarantees | Single-record conditional writes checked against the record's revision; one winner when two writers meet. It **did not** promise multi-record transactions, and warned against assuming them |
| Limits (prototype) | Ten fields per table, ten tables per folder, three versions kept |

## 10. References

Where a rule comes from, so you can check it and disagree with it.

- **RFC 2119 and RFC 8174**: the meaning of MUST, SHOULD and MAY (and why they are capitals).
- **RFC 3339**: *Date and Time on the Internet: Timestamps*, the format used for time (T-8).
- **Haerder and Reuter, "Principles of Transaction-Oriented Database Recovery"** (ACM Computing Surveys, 1983): where the word ACID comes from, behind the guarantees (T-34 to T-40).
- **OWASP Application Security Verification Standard (ASVS)**: a long, numbered list of security requirements, useful next to T-15, T-26 and T-27. https://owasp.org/www-project-application-security-verification-standard/
- **NoCodeREST** (archived, with its OpenAPI contract): the source of the principles and of the example in Appendix D. https://projects.eknath.dev/projects/nocoderest/

Where a spec departs from a standard it says so, in its decisions table. Standards change, so check the current version before you rely on one.

<!-- LATER: (1) a worked example for every rule; (2) a JSON Schema for a table definition (T-2); (3) the steps of a migration (T-31); (4) check every reference link again before calling this stable; (5) fill the skeleton in for a second real case before moving status from draft to stable. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-12 | Sections reordered to follow the Spec Format (F-5): the skeleton comes before the appendices. No rule was changed or renumbered. |
| 0.1 (draft) | 2026-12-09 | First draft. Principles and rules distilled from NoCodeREST; its product choices moved to a worked example. Added: how to read it, agent instructions, plain meanings, a filled-in example, and an anyone-adds row rule found by trying it |
