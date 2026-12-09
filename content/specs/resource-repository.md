---
title: "Resource Repository Spec"
description: "How an app keeps a local copy of remote data without juggling: principles, the decisions every data layer makes, numbered rules, a checklist and a skeleton to fill in. For any client app, on any platform."
date: 2026-12-09
weight: 3
spec_version: "0.1"
spec_status: "draft"
tags: ["repository", "cache", "offline-first", "sync", "data-layer", "spec", "principles"]
categories: ["specs"]
---

A guide for the part of an app that sits between a **remote service** and a **local database**. Most apps that show server data grow the same bugs one screen at a time: old data, an empty list that was never fetched, the same request sent three times, a list that does not change after a save, and one account seeing another's data after a switch. This spec describes one small pattern that prevents them, and how to check that a design follows it.

It is not tied to a language, a framework or a platform. It applies to a phone app, a desktop app, a web app, or a shared codebase for several. Examples use an invented notes service.

**How to use it.**

1. Read the principles (section 1).
2. Make each decision in section 2. Take the recommended default or write your own, and say why.
3. Copy the skeleton (section 6) into your project and fill it in. That document is **your** data-layer spec.
4. Test it against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`P-17`) so you can cite it in a review, link to it, and tick it off. IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Words you may not know are explained in plain language in Appendix B.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Design the data layer for the app described below using this spec. Go through section 2 and take the recommended default unless the app needs otherwise, saying why in one line. Fill in the skeleton in section 6 completely. Then test the result against every rule and checklist item and list each rule you could not meet, with the reason. Do not invent requirements the app did not state: ask instead.

## 1. The principles

Each one holds whatever the app is. When a rule is unclear, the principle decides.

| # | Principle | What it means for your data layer | Why it matters |
|---|---|---|---|
| DP1 | **One owner per kind of data** | One repository owns each kind of data and its local storage. Everyone else asks that owner. | Two writers to one table is how a copy goes quietly wrong. |
| DP2 | **Freshness is data, not a guess** | For every resource, the layer records when it was fetched and whether anything has made it stale. | Without a record, "empty" and "never fetched" look the same. |
| DP3 | **The caller is the product** | Freshness, locking, sessions and retries are written once, in shared callers. A repository only describes its resources. | If a repository contains an "if offline", the pattern leaked. |
| DP4 | **Say what a write makes stale** | Every write names the other data it affects, at the write itself. | The commonest bug is "I saved it but the list did not change". |
| DP5 | **Storage answers, the remote validates** | Reads come from local storage when it is valid and go to the remote when it is not. | Screens stay fast and work offline. |
| DP6 | **One flight per key** | Many requests for the same data share one remote call. | Three screens opening at once should cost one request. |
| DP7 | **Work belongs to a session** | Calls are tied to the account that started them and end with it. | A late answer must never write into the next account. |
| DP8 | **Never hand out the cache** | What a caller receives cannot change what is stored. | A caller that edits the cache corrupts every other reader. |
| DP9 | **Say where the answer came from** | A result states whether it came from memory, storage, the remote, or a fallback after a failure. | A screen can then decide how much to trust it. |
| DP10 | **Failure is typed, cancellation is not failure** | A failure carries a cause the caller can act on. Being cancelled is never turned into one. | "Something went wrong" is not something a screen can handle. |
| DP11 | **Empty is an answer only after a fetch** | An empty list is a result only once the remote has said so. | Otherwise a screen flashes "nothing here" before it loads. |
| DP12 | **The contract is tested as tables** | The decisions are small tables of conditions and outcomes, and each row has a test. | The bugs hide in the rows nobody tried. |

## 2. Decisions to make

Every data layer decides these, on purpose or by accident. Decide them on purpose, and write the answers in your skeleton. The default is what I recommend if you have no reason to choose otherwise.

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Freshness** | A mark per key for the current launch of the app, plus an optional time limit per key | Time limit only, for apps that stay open for days. Launch only, for data that nobody else changes. |
| **Read policy** | Storage first when fresh, the remote first when not | Answer from storage at once and refresh in the background (stale-while-revalidate), when a screen would rather show old data than wait. Remote only, for a lookup. |
| **When the remote fails** | Answer from storage, and say so with the cause | Strict, for data where an old copy is wrong (access, permissions): return the failure. |
| **Connectivity** | A hint that skips the remote when it says offline. When it says online, the attempt has a time budget. | Trust it fully, only where the platform gives a validated signal. |
| **Key** | Account, tenant, every parameter that changes the content, built by one function per kind of resource and encoded | Plain joined strings, only for a single-account app. |
| **What a tracker stores** | Key, launch mark, dirty flag, fetched time if a time limit is used, and for lists the page size and two cursors | More fields only when a rule reads them. |
| **Write order** | The remote first, then storage | Optimistic local write with an outbox, which is out of scope in this version. |
| **After a write** | Mark the item fresh only if the response is complete, otherwise store it and mark it dirty | Always mark dirty, the simplest and safest. |
| **Invalidation** | Declared keys, marked dirty in the same step as the write | Add a coarse "has anything changed on the server" check, for changes made by others. |
| **Concurrency** | One shared call per key, and a per-key version so an old response cannot mark a key fresh after a write | A plain lock held across the call, simpler but it blocks writers. |
| **Sessions** | Every call bound to the session, and a session number checked inside the storage transaction | Wait for running work to finish, with a timeout, which is not airtight. |
| **Lists** | Cursor paging in order, a refresh replaces the stored list | Offset paging, for small stable lists. |
| **Memory tier** | Off | On for a few hot keys, with immutable values. |
| **Result type** | A result of success or failure for calls, and a separate observed state with loading | One type for both, simpler but it mixes jobs. |
| **Failure causes** | Offline, timed out, not allowed, not found, refused, server, unknown outcome | A shorter list, if the app never reacts differently. |
| **Retries of a create** | An idempotency key on every create | Never retry automatically. |
| **Leaving a session** | One wipe path that ends the session first, then clears storage, runs every step and is safe to run twice | Keep other accounts' data, if keys and rows are scoped. |
| **Processes** | One process owns the storage | Several, only if locks and marks are shared. |
| **Logging** | Off cost-free, no personal data | A sampled diagnostic mode. |

## 3. The rules

These are what a data layer following this spec must do, whatever choices it made above. The words MUST, SHOULD and MAY mean what they mean in standards: required, expected unless you have a written reason, and a choice.

{{< tool name="diagram" title="The parts and who owns what" direction="lr" >}}
Screen -> Repository: asks
Repository -> Shared callers: describes a resource
Shared callers -> Local storage: reads and stores
Shared callers -> Remote service: fetches and sends
Shared callers -> Tracker: reads freshness
{{< /tool >}}

**Ownership and shape**

- **P-1.** Each kind of data MUST have exactly one owner, a repository, and only that owner reads or writes its local storage.
- **P-2.** Code that needs another owner's data MUST ask that owner, through a small interface. It MUST NOT open that storage.
- **P-3.** A repository MUST describe each resource: its key, the remote call, the local read, the local write and the mappers. It MUST NOT contain freshness, locking, session or retry logic, which belongs to the shared callers.
- **P-4.** A repository MUST receive app-wide state (current account, role) as a parameter or an interface. It MUST NOT read it from hidden global state.

**Keys**

- **P-5.** Every resource MUST have a key that names it and every parameter that changes its content: scope, parent ids, the item's id, filter, sort, language.
- **P-6.** A key MUST include the account and tenant scope.
- **P-7.** Keys MUST be built by one function per kind of resource, used by reads, writes and invalidation. A repository MUST NOT type a key by hand.
- **P-8.** Key parts MUST be encoded so that two different sets of parts cannot give the same key. Joining parts with a separator that can appear in a part is not enough.
- **P-9.** One key MUST NOT name two stored types. When a key's meaning changes, its text MUST change too (a version part), so old marks are not trusted.

**Freshness**

- **P-10.** Freshness MUST be recorded per key in persistent storage. "Never fetched" MUST be distinguishable from "fetched and empty".
- **P-11.** A freshness mark MUST be written only after the data it describes is stored. A failed attempt MUST NOT mark a key "not fresh" while a good local copy exists.
- **P-12.** A tracker SHOULD hold only what a rule reads. A field nothing reads MUST NOT be persisted.
- **P-13.** A key is fresh when its tracker belongs to the current launch, is not dirty, and, if a time limit is set, is younger than it.
- **P-14.** A time limit MAY be set per key. It SHOULD be set for data that other people or devices change.
- **P-15.** A failure or a stop between any two storage steps MUST NOT leave a stale key marked fresh. Dirty marks MUST be written before the data they concern, and the fresh mark after it. Where the store allows, the steps SHOULD be one transaction.

**Reads**

One read, from the question to the answer. The labels are the conditions; the rules below say what each branch must do.

{{< tool name="diagram" title="One read, end to end" direction="tb" >}}
Ask for a key -> Fresh or offline?: inside the session, sharing one flight
Fresh or offline? -> Read storage: yes
Fresh or offline? -> Ask the remote: no (forced, dirty, stale, never fetched)
Read storage -> Answer from storage: found
Read storage -> Ask the remote: nothing usable stored
Ask the remote -> Store and mark fresh: success
Store and mark fresh -> Answer from the remote: done
Ask the remote -> Stored copy exists?: failure
Stored copy exists? -> Answer as a fallback: yes (says so, with the cause)
Stored copy exists? -> Return the failure: no
{{< /tool >}}

- **P-16.** A read MUST answer from storage when its key is fresh, or when the device is believed offline. Otherwise it MUST ask the remote.
- **P-17.** An empty stored collection with no tracker MUST NOT be returned as an answer.
- **P-18.** A successful remote answer MUST be mapped, stored and marked fresh before the read returns.
- **P-19.** When the remote fails and stored data exists, a read MAY answer from storage, and the result MUST say it is a fallback and carry the failure's cause.
- **P-20.** A fallback MUST NOT hide an authoritative failure such as removed access or a deleted resource. Such a failure MUST be returned, and the stored copy MAY be removed.
- **P-21.** Connectivity MUST be treated as a hint. A read that believes it is online MUST have a time budget, after which stored data is used.
- **P-22.** A read SHOULD be able to answer from storage at once and refresh in the background, for screens that prefer old data to waiting.
- **P-23.** A forced read MUST skip the freshness check and go to the remote. A refresh the user asks for MUST be forced.

**Writes**

- **P-24.** A write MUST ask the remote first. Storage MUST change only after the remote accepts.
- **P-25.** A write MUST declare every key it makes stale (lists, counts, parent summaries) at the write itself, and MUST mark them dirty in the same step that stores its result.
- **P-26.** After an accepted write with a complete response, the item's key MAY be marked fresh. After a partial or empty response, the merged row MUST be stored and the key marked dirty.
- **P-27.** Once the remote has accepted a write, the local step MUST finish even if the caller is cancelled.
- **P-28.** A local failure after the remote accepted a write MUST be reported and the affected keys marked dirty. The user MUST NOT be told that an accepted change failed.
- **P-29.** A create SHOULD carry an idempotency key, and an update SHOULD carry the revision it is based on. See the REST API Spec, R-25 to R-28.
- **P-30.** A delete MUST remove the row and the item's own tracker, and mark dependents dirty.

**Concurrency**

- **P-31.** Concurrent reads of one key MUST share one remote call. The others MUST receive its result, including a failure.
- **P-32.** A per-key version, raised by every write, MUST settle the order of a read and a write. A response that started before a write MUST NOT mark the key fresh after it.
- **P-33.** A layer MUST NOT hold a lock across a remote call in a way that blocks writers to that key for the length of the call.
- **P-34.** Locks taken together MUST be taken in one fixed order.
- **P-35.** A resource's own steps MUST NOT request the same key again, and MUST NOT wait for another resource's lock while holding one.

**Sessions**

- **P-36.** Every call MUST run inside a session (one account, one tenant). Ending the session MUST cancel its calls.
- **P-37.** A call ended by its session MUST end with a signal that callers can tell apart from their own cancellation.
- **P-38.** A storage write MUST check, inside its own transaction, that its session is still current. Work that cannot be cancelled MUST NOT write into the next account.
- **P-39.** Leaving a session MUST use one wipe path that is safe to run twice and runs every step even if one fails.
- **P-40.** Isolation between accounts MUST NOT rest on keys alone. Every stored row's identity MUST include its scope, or the stores MUST be separate.

**Lists**

- **P-41.** A list MUST be read in order: the first page, then the page after the last cursor returned. A request for any other cursor MUST be refused or treated as a restart.
- **P-42.** A refresh of the first page MUST replace the stored list. A later page MUST be added to it.
- **P-43.** A page stored without a current tracker MUST NOT make older data look fresh.
- **P-44.** A refresh answered from storage MUST still tell the pager where the list ends.
- **P-45.** A result the server owns, with no local table (search results), MAY be read straight through, and MUST NOT claim to be cached.

**Results and errors**

- **P-46.** A call MUST return a success or a failure. A loading state belongs to what a screen observes, not to what a call returns.
- **P-47.** A result MUST say where it came from: memory, storage, the remote, or a fallback.
- **P-48.** A failure MUST carry a cause the caller can act on, and whether retrying a create is safe: refused, no answer, or outcome unknown.
- **P-49.** Cancellation MUST never be turned into a failure. Only recoverable exceptions are caught.
- **P-50.** Failures MUST be classified by one function, with one value for "unknown" and no side effect on the screen or the account.
- **P-51.** An empty result MUST be a success with an empty value, not a failure.

**Observed reads**

- **P-52.** An observed read MUST emit stored values as they change, and validate against the remote once per observation. A failed validation MUST be reported alongside the stored values, not instead of them.
- **P-53.** An observed list that is empty and not yet validated MUST be distinguishable from one that is empty and checked.

**Memory tier (if used)**

- **P-54.** A memory tier MUST NOT decide freshness. A hit MUST require the same tracker state as storage.
- **P-55.** Stored values MUST be immutable, or copied on the way out. A caller MUST NOT receive a value shared with the cache.
- **P-56.** A change made outside the owner MUST invalidate the memory tier.

**Testing and operation**

- **P-57.** The decision tables MUST be tested against fakes of the clock, connectivity, storage and remote, with a fault injected between every pair of storage steps.
- **P-58.** The clock, the scheduler and connectivity MUST be injectable.
- **P-59.** Logging MUST cost nothing when off and MUST NOT include personal data, or keys that embed it.
- **P-60.** A caught failure that is not returned to the caller MUST be reported.
- **P-61.** The pattern assumes one process owns the storage. Where several do, marks and locks MUST be shared or the data kept apart. Background work that touches the data MUST run inside the session.

## 4. Conformance checklist

Test a data layer against these. A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Each kind of data has one owner, and no other code opens its storage
- [ ] C-02 Every key includes the scope and every parameter, and comes from one function
- [ ] C-03 Two different sets of key parts cannot make the same key
- [ ] C-04 "Never fetched" and "fetched and empty" give different answers
- [ ] C-05 A read of a fresh key makes no remote call, and a read of a dirty key makes one
- [ ] C-06 A forced read always goes to the remote
- [ ] C-07 Three simultaneous reads of one key cause one remote call, and all three get the result
- [ ] C-08 A failed shared call gives all waiting readers the failure, not one remote call each
- [ ] C-09 A failure with stored data answers from storage and says it is a fallback
- [ ] C-10 A removed-access answer is returned, not hidden by stored data
- [ ] C-11 A write marks its declared keys dirty in the same step as its result
- [ ] C-12 A write with a partial response marks the item dirty, not fresh
- [ ] C-13 A write cancelled after the remote accepted still finishes locally
- [ ] C-14 A response that began before a write cannot mark the key fresh after it
- [ ] C-15 A failure between any two storage steps leaves nothing stale marked fresh
- [ ] C-16 Ending a session cancels its calls with a distinct signal
- [ ] C-17 A write that finishes after its session ended is refused inside the transaction
- [ ] C-18 Switching accounts never shows the previous account's data
- [ ] C-19 A list is read in order, and a refresh replaces the stored list
- [ ] C-20 A refresh the user asks for goes to the remote
- [ ] C-21 Empty lists are never shown before the first fetch completes
- [ ] C-22 Cancellation is never reported as a failure
- [ ] C-23 A result says where it came from, and a failure says what caused it
- [ ] C-24 Every decision table has a test for each row, with faults injected between storage steps

## 5. Appendix A: where the pattern meets a platform

The rules do not change between platforms, but the pressure points do. Say how your platform handles each in your skeleton.

| Concern | Why it matters | What to write down |
|---|---|---|
| **How long the app lives** | On a phone the system can stop the app at any time, so a "launch" is short and every key is checked often. On a desktop or a web tab it can stay open for days, so a time limit matters more. | The freshness choice (section 2) and the time limits. |
| **Connectivity signal** | Platform flags say "a network exists", not "the server is reachable". | The time budget for a read that thinks it is online. |
| **Threads and main thread** | Storage and network work must not run on the thread that draws the screen. | Where the callers run, and that the dispatcher is injectable (P-58). |
| **Background work** | A worker started by the system can finish after the user signed out. | That it runs inside the session (P-61). |
| **Several processes** | A second process, such as an extension or a service, cannot share in-memory locks. | The one process that owns storage (P-61). |
| **Storage capabilities** | Not every store has transactions, or can hold the tracker next to the data. | How P-15 is met: one transaction, or an order that makes a crash harmless. |
| **Cancellation model** | Platforms differ in how a stopped task is signalled. | How a session end differs from a caller's own cancellation (P-37). |

## 6. The skeleton: your own data-layer spec

Copy this into your project and fill it in. The decisions come from section 2; write the default or your own choice, and one line of reasoning.

```text
DATA LAYER SPEC FOR: <app name>        Version:        Owner:        Date:

1. DECISIONS
Freshness (launch, time limit, both):
Read policy (storage first, stale-while-revalidate, remote only):
When the remote fails (fallback, strict):
Connectivity and the read time budget:
Key rules (scope, parameters, encoding, version part):
What a tracker stores:
Write order and after-a-write freshness:
Invalidation (declared keys, coarse server check):
Concurrency (shared call, per-key version):
Sessions (what ends one, how a stale write is refused):
Lists (paging style, refresh behaviour):
Memory tier (off or on, which keys):
Result types (call result, observed state):
Failure causes:
Retries of a create (idempotency key):
Leaving a session (wipe path):
Processes and background work:
Logging:
Platform limits and how this design copes:

2. RESOURCES  (one row each)
| Resource | Key | Remote call | Local read and write | Time limit | Notes |

3. WRITES  (one row each)
| Write | Remote call | Stores | Marks dirty (keys) | Fresh after? |

4. LISTS
| List | Paging | Page size | Cursor field | Refresh replaces? |

5. TESTS
The decision tables covered, and the faults injected:
```

## 7. Appendix B: plain meanings

- **Resource:** one thing the app reads from a server and keeps a copy of: a profile, one note, the list of labels, one page of results.
- **Key:** a text that names one resource and everything that changes it. The same key always means the same stored data.
- **Repository:** the one place that owns a kind of data and its local storage.
- **Caller:** a shared function that carries out one behaviour, such as a cached read, for every repository.
- **Tracker:** a saved record per key of when it was fetched and whether anything has made it stale.
- **Launch mark:** a value made once each time the app starts. A key fetched under the current mark is fresh.
- **Dirty:** marked stale by a write. A dirty key is fetched again on its next read.
- **Time limit (TTL):** how long a key stays fresh, even without a write.
- **Stale-while-revalidate:** answering from storage at once, then refreshing in the background.
- **Single flight:** many requests for the same thing sharing one remote call.
- **Session:** the lifetime of one signed-in account and tenant.
- **Session number (epoch):** a counter that changes when a session ends, so late work can tell it is too late.
- **Fallback:** an answer from storage after the remote failed.
- **Cursor:** a marker for where the next page of a list starts.
- **Idempotency key:** a label on a create so that sending it twice makes one record.
- **Immutable:** cannot be changed once made.

## 8. Appendix C: a worked example

A filled-in skeleton for an invented notes service with labels and notes. The sketch shows decisions and rows, not code, so it reads the same on any platform.

```text
DATA LAYER SPEC FOR: Notes        Version: 0.1        Owner: example        Date: 2026-12-09

1. DECISIONS
Freshness:               launch mark plus a time limit of 30 minutes on labels and settings
Read policy:             storage first when fresh; the notes list answers from storage at once and refreshes
When the remote fails:   fallback with cause; strict for "shared with me" (access can be removed)
Connectivity:            hint; a read that thinks it is online waits at most 6 seconds when it has stored data
Key rules:               account + workspace + every parameter, encoded, with a version part
What a tracker stores:   key, launch mark, dirty, fetched time; lists add page size and two cursors
Write order:             remote first; after a create the item is stored and marked dirty (the server returns only an id)
Invalidation:            a write lists the keys it makes stale
Concurrency:             one shared call per key, with a per-key version
Sessions:                every call bound; stores check the session number in the transaction
Lists:                   cursor paging in order; a refresh replaces the stored list
Memory tier:             off
Result types:            call result; observed state with loading for the notes list
Retries of a create:     an idempotency key on create note
Leaving a session:       one wipe path, safe to run twice
Platform limits:         the app can be stopped at any time, so the launch mark is short-lived

2. RESOURCES
| Labels of a workspace | labels/{account}/{workspace} | list labels | table labels | 30 min | |
| One note              | note/{account}/{workspace}/{id} | get note | table notes | none | |
| Notes list            | notes/{account}/{workspace}/{filter} | page of notes | table notes + list tracker | none | cursor paging |
| Shared with me        | shared/{account} | list shared | table shared | none | strict on failure |

3. WRITES
| Create note | post note | the note | notes list for each filter | no (only an id came back) |
| Edit note   | patch note, with its revision | the note | notes list | yes (full note returned) |
| Delete note | delete note | removes row and tracker | notes list | not applicable |
| Create label | post label | the label | labels | no |

4. LISTS
| Notes | cursor, in order | 30 | next-cursor | yes |

5. TESTS
Every row of the read decision table; two readers of one key; a write while a read is in flight;
a session ending during a write; a fault between storing a page and marking it fresh.
```

{{< tool name="sequence" title="Creating a note while the list is open" >}}
Screen -> Repository: create a note
Repository -> Remote: create (with an idempotency key)
Remote --> Repository: accepted, only an id
Repository -> Storage: store the note, mark the notes list dirty
Repository --> Screen: success (from the remote)
Screen -> Repository: read the notes list
Repository -> Remote: fetch the first page (the list is dirty)
Remote --> Repository: the page
Repository -> Storage: replace the stored list, mark it fresh
Repository --> Screen: success (the new list)
{{< /tool >}}

## 9. References

Where an idea comes from, so you can check it and disagree with it.

- **Martin Fowler, "Repository"** (Patterns of Enterprise Application Architecture): the idea of one place that owns a kind of data. https://martinfowler.com/eaaCatalog/repository.html
- **Android Developers, "Build an offline-first app"**: a local source of truth and a network source behind a repository. https://developer.android.com/topic/architecture/data-layer/offline-first
- **Store** (Mobile Native Foundation): an existing library that joins a fetcher, a source of truth and a validator. This spec is vendor-neutral and does not depend on it. https://store.mobilenativefoundation.org/docs/concepts/store5/validator.md
- **RFC 5861, HTTP Cache-Control Extensions for Stale Content**: the origin of stale-while-revalidate. https://www.rfc-editor.org/rfc/rfc5861.txt
- **RFC 9111, HTTP Caching**: how freshness and validation work on the wire. https://www.rfc-editor.org/rfc/rfc9111.txt
- **REST API Spec** (this site): idempotency keys and revisions for writes, R-25 to R-28. See [REST API Spec](/specs/rest-api/).
- **Table Spec** (this site): the guarantees a store can make, T-34 to T-40, which P-15 and P-38 lean on. See [Table Spec](/specs/table-spec/).

Where a spec departs from a standard it says so, in its decisions table. Standards change, so check the current version before you rely on one.

<!-- LATER: (1) an example for every rule; (2) a Kotlin and Android profile as a separate page, and a library built from the decision tables as tests; (3) check every reference link again before calling this stable; (4) fill the skeleton in for a second real case before moving status from draft to stable; (5) decide the final name of this spec. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-09 | First draft. Working title. |
