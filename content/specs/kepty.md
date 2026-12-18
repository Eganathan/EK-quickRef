---
title: "Kepty Spec"
description: "Kepty: how an app orchestrates its data across channels (memory, storage, one or more remotes) and says how far each answer can be trusted: principles, the decisions every data layer makes, numbered rules, a checklist and a skeleton to fill in. For any client app, on any platform."
date: 2026-12-09
weight: 3
spec_version: "0.2"
spec_status: "draft"
tags: ["repository", "cache", "offline-first", "sync", "data-layer", "spec", "principles"]
categories: ["specs"]
---

**Kepty orchestrates data across channels, and every answer carries how far it can be trusted.** The channels are memory, local storage, one or more remote services, and changes waiting to be sent. Kepty decides which channel answers, when the channels catch up with each other, what a change makes stale, and which version wins when two disagree.

A guide for the part of an app that sits between **remote services** and a **local database**. Most apps that show server data grow the same bugs one screen at a time: old data, an empty list that was never fetched, the same request sent three times, a list that does not change after a save, and one account seeing another's data after a switch. This spec describes one small pattern that prevents them, and how to check that a design follows it.

It is not tied to a language, a framework or a platform. It applies to a phone app, a desktop app, a web app, or a shared codebase for several. Examples use an invented notes service.

**How to use it.**

1. Read the principles (section 1).
2. Read the operations (section 3) to see what the layer offers.
3. Make each decision in section 2. Take the recommended default or write your own, and say why.
4. Copy the skeleton (section 6) into your project and fill it in. That document is **your** data-layer spec.
5. Test it against the rules (section 4) and the checklist (section 5).

**How to read this spec.**

- Every rule has an ID (`P-22`) so you can cite it in a review, link to it, and tick it off. IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Words you may not know are explained in plain language in Appendix B.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Design the data layer for the app described below using this spec. Go through section 2 and take the recommended default unless the app needs otherwise, saying why in one line. Fill in the skeleton in section 7 completely. Then test the result against every rule and checklist item and list each rule you could not meet, with the reason. Do not invent requirements the app did not state: ask instead.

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
| DP13 | **One channel holds the truth** | For each kind of data, either the remote or the device is the source of truth, and the layer is told which. The other channels hold copies. | Who wins, and which way changes flow, follow from that one choice. |
| DP14 | **The record says what newer means** | Each kind of record compares two of its versions and, when neither is newer, may merge them. The layer never assumes a clock. | Servers order versions by time, counters, revisions or tags. Only the record knows which. |
| DP15 | **Trust is data** | Every answer carries where it came from, whether the truth has confirmed it, how old that confirmation is, what waits to be sent, and whether channels disagree. | A screen can show "not saved yet" or refuse to act on a disputed value, instead of guessing. |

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
| **Write order** | The remote first, then storage | Storage first, with the change marked to be sent (an outbox), for an app that must work offline or whose remote is slow. Follow P-78 to P-87. |
| **After a write** | Mark the item fresh only if the response is complete, otherwise store it and mark it dirty | Always mark dirty, the simplest and safest. |
| **Invalidation** | Declared keys, marked dirty in the same step as the write | Add a coarse "has anything changed on the server" check, for changes made by others. |
| **Concurrency** | One shared call per key, and a per-key version so an old response cannot mark a key fresh after a write | A plain lock held across the call, simpler but it blocks writers. |
| **Sessions** | Every call bound to the session, and a session number checked inside the storage transaction | Wait for running work to finish, with a timeout, which is not airtight. |
| **Lists** | Cursor paging in order, a refresh replaces the stored list | Offset paging, for small stable lists. |
| **Memory tier** | Off | On for a few hot keys, with immutable values. |
| **Source of truth** | The remote | The device, for an app that works without the remote and syncs a copy (then storage is written first, P-78 to P-87). |
| **What newer means** | The record's own version: a time, a counter or a revision, compared by the record | A tag that only says same or different: every difference is then "neither is newer". |
| **When neither version is newer** | The channel that holds the truth wins | Merge in the record (fill unknown fields from the other version), or ask the person, where a lost change would hurt. |
| **Integrity key from the server** | Use it when the server gives one (a revision, an ETag, a hash): send it with every write | Without one, the last writer wins, and concurrent edits on two devices can lose one of them. Say so. |
| **Trust a screen needs** | Where it came from and whether it waits to be sent | The full trust value (P-97), for data a person acts on, such as money or permissions. |
| **Result type** | A result of success or failure for calls, and a separate observed state with loading | One type for both, simpler but it mixes jobs. |
| **Failure causes** | Offline, timed out, not allowed, not found, refused, server, unknown outcome | A shorter list, if the app never reacts differently. |
| **Validation** | The layer validates stored data (freshness, page size, the shape of an answer). Input checks stay in the screen or domain layer. | Also validate input in the layer, only where one data layer serves several screens that must agree. |
| **Retries of a create** | An idempotency key on every create | Never retry automatically. |
| **Leaving a session** | One wipe path that ends the session first, then clears storage, runs every step and is safe to run twice | Keep other accounts' data, if keys and rows are scoped. |
| **Processes** | One process owns the storage | Several, only if locks and marks are shared. |
| **Logging** | Off cost-free, no personal data | A sampled diagnostic mode. |

## 3. The operations

The layer offers a small set of **shared callers**. A repository does not implement reads and writes itself: it describes a resource, and picks the caller that fits. The names below are the pattern's own vocabulary; spell them the way your language prefers.

| Caller | Use it for | The repository supplies | What comes back |
|---|---|---|---|
| `singleGet` | One resource, kept by key | The key, the remote call, a local read, a local write, two mappers, an optional memory flag | A result of the resource |
| `singleWrite` | A create or an update | The remote call, a step that builds the stored row from the response, a local write, the item's key, the keys the write makes stale | A result of the stored row |
| `singleDelete` | Removing something | The item's key, the remote call, a local delete, the keys the delete makes stale | A result with nothing in it |
| `command` | Remote work with nothing to store: a check, a code to verify | The remote call | A result |
| `singleObserve` | A screen that follows stored data and wants it checked | The stored data as a stream, and a validate step (a `singleGet` of the same data) | A stream of results |
| `bulkGet` | One page of a list kept locally | The key, a cursor, a direction, a page size, a remote call that takes a cursor, a local read and write, two mappers, and a way to read the next and previous cursors | A page: data, cursors, and whether it came from storage |
| `bulkPager` | A screen list that is drawn from local storage | The key, a paging configuration, the stored list as a paging source, and a load-page step (a `bulkGet`) | A stream of paged data |
| `networkPager` | A list only the server has, such as search results | A call that reads one page from a start position, and optionally how to tell two rows are the same | A stream of paged data |

Everything below is behaviour that every caller shares, so it is written once. A repository that needs one of these to be different has found a gap in a caller, not a reason to write its own (P-5 and P-6).

### 3.1 `singleGet`: one cached read

It runs inside the session (P-46), takes the key's call so that concurrent readers share it (P-41), and then decides where to answer from.

| Condition | Where it answers first |
|---|---|
| The memory flag is off, or the read is forced | The remote |
| The device is believed offline | Storage, then the remote if nothing is stored |
| No tracker for the key | The remote |
| The tracker is dirty | The remote |
| The tracker belongs to an earlier launch, or its time limit has passed | The remote |
| The tracker is fresh | Storage |

Then, in order:

1. **From storage.** A stored value is returned through the mapper that builds what callers receive. An empty collection with no tracker is not an answer (P-22), so it falls through to the remote.
2. **From the remote.** On success the answer is mapped, stored and the tracker marked fresh in one step (P-23, P-20), and the remote answer is returned.
3. **On failure.** If storage has a copy, answer from it as a fallback and say so, with the cause (P-24). An authoritative failure such as removed access is returned instead (P-25). With nothing stored, the failure is returned.
4. **Cancellation** is never an answer: it is rethrown (P-65).

### 3.2 `singleWrite` and `singleDelete`

A write and a delete share one shape:

1. The remote call runs first, outside any lock (P-34).
2. On success, the layer takes the locks for every key involved, in one fixed order: the item's key and every key the write declared stale (P-44).
3. Under those locks, in one step: build the stored row from the response (merging a partial response with what is stored), store it, mark the item's key fresh only when the response was complete, and mark every declared key dirty (P-35, P-36). A delete removes the row and the item's own tracker instead (P-40).
4. If the local step fails after the remote accepted, the failure is reported and the keys are marked dirty (P-38). If the caller was cancelled after the remote accepted, the local step still finishes (P-37).

The write is where invalidation lives: a repository that forgets to list a dependent key has a list that does not change after a save.

### 3.3 `command`

Remote work with nothing to store. It runs inside the session, so a sign-out or account switch cancels it and its answer never reaches the next account. It has no key, so it is not shared: two identical commands both reach the remote (P-7).

### 3.4 `singleObserve`

The reactive form of `singleGet`. The repository supplies the stored data as a stream and a validate step.

- Each stored value arrives as a success.
- The validate step runs **once per observation**, alongside the stream, and it is an ordinary `singleGet` of the same key (P-31). If it fails, one failure is sent as well, and the stored values keep coming (P-68).
- A stored list that is **empty before validation finishes** is not an answer yet. It arrives as a loading state carrying the empty list, then as a success once checked, so a screen can tell "nothing yet" from "nothing there" (P-69).
- A screen that handles refresh errors itself can take just the stored values.

### 3.5 Lists and pagination

A list is read **in order**. That one rule removes a whole class of corrupted state.

**The terms.**

- **Cursor:** the marker for where a page starts. A list that pages by number uses the number as its cursor.
- **Direction:** *refresh* (start the list over), *append* (the page after the last one), *prepend* (the page before the first).
- **Frontier:** the cursor at an end of what is stored: the next-page cursor at the bottom, the previous-page cursor at the top.
- **List tracker:** one record per list key holding the page size, the two frontier cursors, the launch mark and the dirty flag (P-56).

**`bulkGet` decides like this:**

| Direction | Goes to the remote when | The list tracker is updated |
|---|---|---|
| Refresh | The list was not already fetched in this launch with this page size, or it is dirty, or the read is forced, or storage has nothing | Reset: cursors, launch mark, page size |
| Append | The cursor is the stored frontier (or the read is forced, or it is a new launch) | Only if it is the frontier: the next cursor moves forward |
| Prepend | The cursor is the frontier at the top | Only if it is the frontier: the previous cursor moves back |

Further details:

- **Any other stored cursor** is answered from storage, never fetched. A forced fetch of one stores its rows but does not move the frontier (P-57).
- A **dirty list blocks only a refresh**. Older pages stay served from storage (P-58).
- A **refresh replaces** the stored list, and a later page is added to it. The caller tells the repository's local write which it is (P-52).
- A page fetched **without a current tracker** is stored but not tracked, so it cannot make older data look fresh (P-53).
- A **different page size** is a different list (P-56), and a changed filter or sort is a different key (P-30).
- A refresh the user asks for **must be forced**, or it is answered from storage when the list was already loaded this launch (P-28).

**`bulkPager`** puts a paging component on top of `bulkGet`. The list a screen draws comes from storage; every page that fills it is one `bulkGet`, so a list brings no paging rules of its own. Its adapter asks only for the first page and for the cursor the previous page returned. It never asks for an earlier page, and a list with no next cursor is at its end (P-59). A refresh answered from storage still hands back the frontier, so an adapter built after a rotation or a restart learns where the list ends (P-54). A failure reaches the pager with its cause (P-61).

{{< tool name="sequence" title="Scrolling a stored list to its next page" >}}
Screen -> Pager: reached the end of the stored list
Pager -> bulkGet: append, with the cursor the last page returned
bulkGet -> Tracker: is this cursor the frontier?
Tracker --> bulkGet: yes
bulkGet -> Remote: fetch the page after the cursor
Remote --> bulkGet: the page and its next cursor
bulkGet -> Storage: add the page
bulkGet -> Tracker: move the frontier forward
bulkGet --> Pager: success, with the new cursor
Pager --> Screen: the stored list now has more rows
{{< /tool >}}

**`networkPager`** serves a list with no table behind it, such as search results (P-55). It reads one page from the server's own next start, not "last start plus the size I asked for", because servers trim requests to their own maximum. A row the server moved between two reads is shown once, by its id (P-60). A refresh starts again from the first page. It does not claim to be cached.

### 3.6 Validation

"Validation" means two different things, and the layer does only one of them.

| Kind | What it checks | Where it lives |
|---|---|---|
| **Validating stored data** | Is what is stored still good to show? | The data layer: the freshness check (P-18), the unconfirmed-empty check (P-22), the page size and key of a list (P-29, P-30), an observed read's validate step (P-31), and the shape of a remote answer before it is stored (P-32). |
| **Validating input** | Is what the user typed acceptable? | The screen or domain layer, not the data layer (P-33). |

When the **server** refuses a write because of invalid fields, the layer passes that on as a typed failure with the detail per field, so a screen can show it next to the field (P-33, and the REST API Spec's R-10).

### 3.7 The helpers every caller uses

Callers lean on a few shared capabilities that a repository receives by being part of the layer:

- **Key calls:** one lock or shared call per key, and an ordered way to take several for a write (P-41, P-44).
- **Mark fresh and mark dirty:** the only places that write a tracker.
- **Invalidate from outside a write:** for a push message or a change made elsewhere (P-9).
- **The failure classifier and the safe call:** turn any exception from a remote call into a typed failure, and rethrow cancellation (P-65, P-66).
- **Timing and logging around each step**, free when off (P-75).
- **The launch mark and the clock**, read through an interface so tests can control them (P-74).

## 4. The rules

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

**Operations**

- **P-5.** The layer MUST offer one shared caller for each kind of work: a cached single read, a paged read, a write, a delete, a command (remote work with nothing to store), an observed read, and a pager adapter for a stored list and for a list only the server has. A repository MUST use them as they are.
- **P-6.** A repository MUST NOT wrap a caller or re-implement one. If a caller cannot express a need, the caller MUST be changed once, for everyone.
- **P-7.** A command MUST still run inside the session. It does not share a call: two identical commands both reach the remote.
- **P-8.** Each caller MUST carry its contract as a comment on the function itself (what a mapper must do, what a lock may hold). That comment is the specification of record, and a separate document MUST NOT contradict it.
- **P-9.** The layer MUST offer a way to mark a key dirty from outside a write, such as a push message or a change made elsewhere. It MUST take the key's lock while doing so.

**Keys**

- **P-10.** Every resource MUST have a key that names it and every parameter that changes its content: scope, parent ids, the item's id, filter, sort, language.
- **P-11.** A key MUST include the account and tenant scope.
- **P-12.** Keys MUST be built by one function per kind of resource, used by reads, writes and invalidation. A repository MUST NOT type a key by hand.
- **P-13.** Key parts MUST be encoded so that two different sets of parts cannot give the same key. Joining parts with a separator that can appear in a part is not enough.
- **P-14.** One key MUST NOT name two stored types. When a key's meaning changes, its text MUST change too (a version part), so old marks are not trusted.

**Freshness**

- **P-15.** Freshness MUST be recorded per key in persistent storage. "Never fetched" MUST be distinguishable from "fetched and empty".
- **P-16.** A freshness mark MUST be written only after the data it describes is stored. A failed attempt MUST NOT mark a key "not fresh" while a good local copy exists.
- **P-17.** A tracker SHOULD hold only what a rule reads. A field nothing reads MUST NOT be persisted.
- **P-18.** A key is fresh when its tracker belongs to the current launch, is not dirty, and, if a time limit is set, is younger than it.
- **P-19.** A time limit MAY be set per key. It SHOULD be set for data that other people or devices change.
- **P-20.** A failure or a stop between any two storage steps MUST NOT leave a stale key marked fresh. Dirty marks MUST be written before the data they concern, and the fresh mark after it. Where the store allows, the steps SHOULD be one transaction.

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

- **P-21.** A read MUST answer from storage when its key is fresh, or when the device is believed offline. Otherwise it MUST ask the remote.
- **P-22.** An empty stored collection with no tracker MUST NOT be returned as an answer.
- **P-23.** A successful remote answer MUST be mapped, stored and marked fresh before the read returns.
- **P-24.** When the remote fails and stored data exists, a read MAY answer from storage, and the result MUST say it is a fallback and carry the failure's cause.
- **P-25.** A fallback MUST NOT hide an authoritative failure such as removed access or a deleted resource. Such a failure MUST be returned, and the stored copy MAY be removed.
- **P-26.** Connectivity MUST be treated as a hint. A read that believes it is online MUST have a time budget, after which stored data is used.
- **P-27.** A read SHOULD be able to answer from storage at once and refresh in the background, for screens that prefer old data to waiting.
- **P-28.** A forced read MUST skip the freshness check and go to the remote. A refresh the user asks for MUST be forced.

**Validation**

- **P-29.** Stored data MUST be validated before it is trusted: the freshness check (P-18), the unconfirmed-empty check, and, for a list, the page size and parameters it was fetched with.
- **P-30.** A change of page size, filter or sort MUST give a different key, or invalidate the list, so a list fetched with other parameters is never served as current.
- **P-31.** An observed read's validation MUST be an ordinary cached read of the same key, not a separate path, so there is one set of freshness rules.
- **P-32.** A remote answer MUST be checked to have the shape its mapper needs. A malformed answer MUST become a failure and MUST NOT store half a row.
- **P-33.** A write refused because of invalid fields MUST come back as a typed failure with the detail per field (see the REST API Spec, R-10). Input checks that need no server MUST stay in the screen or domain layer, not in the data layer.

**Writes**

- **P-34.** A write MUST ask the remote first. Storage MUST change only after the remote accepts.
- **P-35.** A write MUST declare every key it makes stale (lists, counts, parent summaries) at the write itself, and MUST mark them dirty in the same step that stores its result.
- **P-36.** After an accepted write with a complete response, the item's key MAY be marked fresh. After a partial or empty response, the merged row MUST be stored and the key marked dirty.
- **P-37.** Once the remote has accepted a write, the local step MUST finish even if the caller is cancelled.
- **P-38.** A local failure after the remote accepted a write MUST be reported and the affected keys marked dirty. The user MUST NOT be told that an accepted change failed.
- **P-39.** A create SHOULD carry an idempotency key, and an update SHOULD carry the revision it is based on. See the REST API Spec, R-25 to R-28.
- **P-40.** A delete MUST remove the row and the item's own tracker, and mark dependents dirty.

**Concurrency**

- **P-41.** Concurrent reads of one key MUST share one remote call. The others MUST receive its result, including a failure.
- **P-42.** A per-key version, raised by every write, MUST settle the order of a read and a write. A response that started before a write MUST NOT mark the key fresh after it.
- **P-43.** A layer MUST NOT hold a lock across a remote call in a way that blocks writers to that key for the length of the call.
- **P-44.** Locks taken together MUST be taken in one fixed order.
- **P-45.** A resource's own steps MUST NOT request the same key again, and MUST NOT wait for another resource's lock while holding one.

**Sessions**

- **P-46.** Every call MUST run inside a session (one account, one tenant). Ending the session MUST cancel its calls.
- **P-47.** A call ended by its session MUST end with a signal that callers can tell apart from their own cancellation.
- **P-48.** A storage write MUST check, inside its own transaction, that its session is still current. Work that cannot be cancelled MUST NOT write into the next account.
- **P-49.** Leaving a session MUST use one wipe path that is safe to run twice and runs every step even if one fails.
- **P-50.** Isolation between accounts MUST NOT rest on keys alone. Every stored row's identity MUST include its scope, or the stores MUST be separate.

**Lists**

- **P-51.** A list MUST be read in order: the first page, then the page after the last cursor returned. A request for any other cursor MUST be refused or treated as a restart.
- **P-52.** A refresh of the first page MUST replace the stored list. A later page MUST be added to it.
- **P-53.** A page stored without a current tracker MUST NOT make older data look fresh.
- **P-54.** A refresh answered from storage MUST still tell the pager where the list ends.
- **P-55.** A result the server owns, with no local table (search results), MAY be read straight through, and MUST NOT claim to be cached.
- **P-56.** A list's tracker MUST record the page size it was fetched with. A different page size MUST be treated as a different list.
- **P-57.** The remote MUST be asked only for the page after the stored frontier. A request for any other stored cursor MUST be answered from storage, and a forced fetch of one MUST store its rows without moving the frontier.
- **P-58.** A dirty list MUST block only a refresh. Older pages stay served from storage, because fetching them out of order would scramble the stored positions.
- **P-59.** A pager adapter MUST ask only for the first page and for the cursor the previous page returned. It MUST NOT ask for an earlier page, and a list with no next cursor is at its end.
- **P-60.** A list only the server has MUST be read one page at a time from the server's own next start, MUST show a row the server moved between two reads only once (by id), and a refresh MUST start from the first page.
- **P-61.** A failure on a page MUST reach the pager with its cause, not only a message, so a list can tell "offline" from "not allowed".

**Results and errors**

- **P-62.** A call MUST return a success or a failure. A loading state belongs to what a screen observes, not to what a call returns.
- **P-63.** A result MUST say where it came from: memory, storage, the remote, or a fallback.
- **P-64.** A failure MUST carry a cause the caller can act on, and whether retrying a create is safe: refused, no answer, or outcome unknown.
- **P-65.** Cancellation MUST never be turned into a failure. Only recoverable exceptions are caught.
- **P-66.** Failures MUST be classified by one function, with one value for "unknown" and no side effect on the screen or the account.
- **P-67.** An empty result MUST be a success with an empty value, not a failure.

**Observed reads**

- **P-68.** An observed read MUST emit stored values as they change, and validate against the remote once per observation. A failed validation MUST be reported alongside the stored values, not instead of them.
- **P-69.** An observed list that is empty and not yet validated MUST be distinguishable from one that is empty and checked.

**Memory tier (if used)**

- **P-70.** A memory tier MUST NOT decide freshness. A hit MUST require the same tracker state as storage.
- **P-71.** Stored values MUST be immutable, or copied on the way out. A caller MUST NOT receive a value shared with the cache.
- **P-72.** A change made outside the owner MUST invalidate the memory tier.

**Testing and operation**

- **P-73.** The decision tables MUST be tested against fakes of the clock, connectivity, storage and remote, with a fault injected between every pair of storage steps.
- **P-74.** The clock, the scheduler and connectivity MUST be injectable.
- **P-75.** Logging MUST cost nothing when off and MUST NOT include personal data, or keys that embed it.
- **P-76.** A caught failure that is not returned to the caller MUST be reported.
- **P-77.** The pattern assumes one process owns the storage. Where several do, marks and locks MUST be shared or the data kept apart. Background work that touches the data MUST run inside the session.

**Writes that wait (if storage is written first)**

For an app whose screens save locally and never wait for the remote, such as a personal app that syncs with a sheet or another device. Read P-78 to P-87 instead of the write rules above for those writes.

- **P-78.** A write MUST land in storage first, and storage MUST mark the record as waiting in the same transaction. The mark SHOULD be made by storage itself, such as a trigger, so that no code path can forget it.
- **P-79.** Every record MUST have an ID that is the same on every device and never changes, apart from any local row number. A backup MUST keep it, or a restored device sends everything again.
- **P-80.** A change MUST carry a time that is later than the version it replaces, even when the clock was set back: the larger of now and that version's time plus one.
- **P-81.** A deletion MUST be kept as a mark (a tombstone) until the remote has it. Deleting the row alone loses the deletion.
- **P-82.** A waiting mark MUST be cleared only for the version that was sent, and only after an answer says it arrived. A change made while it was on its way stays waiting. Sending the same change twice MUST do no harm.
- **P-83.** The remote MUST order changes by when they arrived, and a device asks for everything after the last one it has. Asking for "changed after" a device's time misses what an offline device sends late.
- **P-84.** An answer in parts MUST be stored in one transaction once all parts are there, as a part can name a record from a later one.
- **P-85.** One sync MUST run at a time. Changes SHOULD be sent a few seconds after the last one, and when the app opens, comes back or is left. A person MUST be able to sync by hand and see how much waits.
- **P-86.** A sync SHOULD compare counts and totals with the remote before it says "in sync", and fetch everything once when they differ.
- **P-87.** Clearing a device or restoring a backup MUST let go of the remote first, so that it never clears the remote.

**Channels and the truth**

- **P-88.** A kind of data MUST name its channels: an optional memory tier, its storage, one or more remotes, and, when storage is written first, the changes waiting to be sent. Only the shared callers move data between channels.
- **P-89.** A kind of data MUST name the channel that holds the truth: a remote, or the device. A read, a write and a conflict follow from it: a remote truth is written first and wins; a device truth is written to storage first (P-78) and its remotes receive copies.
- **P-90.** With more than one remote, each MUST be named and kept apart in the trackers and the waiting marks, so that one remote being in step says nothing about another.

**Records: what newer means, and merging**

Every kind of record implements one interface. Only `compare` is required. Shown in Kotlin; any language has the same four parts:

```kotlin
interface Record<Id, Self : Record<Id, Self>> {
    val id: Id                           // any type the app uses; the same on every channel (P-79)
    val deleted: Boolean                 // kept as a mark until every channel has it (P-81)
    fun compare(other: Self): Order      // Newer, Older, Same or Concurrent: the record says what newer means
    fun merge(other: Self): Self? = null // only for Concurrent; null asks the person
}

// A time, a counter or a revision:  Order.of(updatedAt, other.updatedAt)
// A tag that only says same or not: if (etag == other.etag) Order.Same else Order.Concurrent
```

- **P-91.** The layer MUST NOT decide which of two versions is newer. It MUST ask the record, which answers Newer, Older, Same, or Concurrent when neither came from the other.
- **P-92.** On Newer or Older the newer version MUST be kept whole. On Same nothing changes, so a version that arrives twice does no harm. Only Concurrent reaches `merge`.
- **P-93.** When neither version is newer and `merge` gives no result, the channel that holds the truth MUST win, unless the record's policy asks the person. The goal is less work for the app, not settling every conflict: servers have the same limits.
- **P-94.** A merge that fills fields from the other version SHOULD tell a field that is unknown (left out of a partial answer) from a field that was cleared on purpose. Otherwise a cleared value comes back.
- **P-95.** `compare` SHOULD give opposite answers both ways round (if a is newer than b, b is older than a), and `merge` SHOULD give the same result in either order. A test of a few pairs per record is enough.
- **P-96.** A deletion is a version like any other: it MUST be compared and can lose to a newer change, unless the record says a deletion always wins.

**Trust**

- **P-97.** Every answer MUST carry a trust value: the channel it came from; whether the truth has confirmed this version; when it last did; how many changes wait to be sent; whether channels disagree; and whether an integrity check failed.
- **P-98.** The trust value MUST be folded into one level a screen can act on: **Verified** (confirmed by the truth within its time limit), **Fresh** (from storage within its time limit), **Unconfirmed** (changed here, not yet confirmed), **Stale** (past its time limit or a fallback after a failure), **Disputed** (channels disagree and no merge settled it).
- **P-99.** When the server gives an integrity key for a record (a revision, an ETag, a hash), the layer MUST keep it with the record and send it with a write. The server's answer decides: accepted, ours stands; refused because the record changed, the record's policy takes theirs or asks. A record whose key does not match MUST NOT be shown as Verified.
- **P-100.** Trust MUST be computed by the layer, in one place, from the trackers and the waiting marks. A screen MUST NOT work it out from parts.

## 5. Conformance checklist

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
- [ ] C-25 Every kind of work uses a shared caller, and no repository wraps one
- [ ] C-26 A list fetched with a new page size, filter or sort is never served as the old list
- [ ] C-27 Asking for a stored cursor that is not the frontier never moves the frontier
- [ ] C-28 A malformed remote answer becomes a failure and stores nothing
- [ ] C-29 An observed read shows stored data at once, and reports a failed validation alongside it
- [ ] C-30 A list only the server has shows a moved row once
- [ ] C-31 A push message or outside change marks its key dirty, under the key's lock
- [ ] C-32 A write refused for invalid fields returns the detail per field
- [ ] C-33 If storage is written first: a lost answer, an offline device and a changed clock lose nothing, and two devices end up the same (P-78 to P-87)
- [ ] C-34 Each kind of data names its channels and which one holds the truth
- [ ] C-35 Every record implements `compare`, and the layer never compares versions itself
- [ ] C-36 When neither version is newer, the truth wins unless the record's policy merges or asks
- [ ] C-37 A server's integrity key is kept with the record and sent with each write; a refusal follows the record's policy
- [ ] C-38 Every answer carries a trust level, computed by the layer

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
Channels per kind of data, and which one holds the truth:
What newer means for each record (time, counter, revision, tag):
When neither version is newer (the truth wins, merge, or ask):
Integrity key from the server (revision, ETag, hash, or none):
Trust a screen needs (origin and waiting, or the full value):
Result types (call result, observed state):
Failure causes:
Validation (what the layer checks, what stays outside):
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

## 7. Appendix A: where the pattern meets a platform

The rules do not change between platforms, but the pressure points do. Say how your platform handles each in your skeleton.

| Concern | Why it matters | What to write down |
|---|---|---|
| **How long the app lives** | On a phone the system can stop the app at any time, so a "launch" is short and every key is checked often. On a desktop or a web tab it can stay open for days, so a time limit matters more. | The freshness choice (section 2) and the time limits. |
| **Connectivity signal** | Platform flags say "a network exists", not "the server is reachable". | The time budget for a read that thinks it is online. |
| **Threads and main thread** | Storage and network work must not run on the thread that draws the screen. | Where the callers run, and that the dispatcher is injectable (P-74). |
| **Background work** | A worker started by the system can finish after the user signed out. | That it runs inside the session (P-77). |
| **Several processes** | A second process, such as an extension or a service, cannot share in-memory locks. | The one process that owns storage (P-77). |
| **Storage capabilities** | Not every store has transactions, or can hold the tracker next to the data. | How P-20 is met: one transaction, or an order that makes a crash harmless. |
| **Cancellation model** | Platforms differ in how a stopped task is signalled. | How a session end differs from a caller's own cancellation (P-47). |

## 8. Appendix B: plain meanings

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

## 9. Appendix C: a worked example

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

## 10. References

Where an idea comes from, so you can check it and disagree with it.

- **Martin Fowler, "Repository"** (Patterns of Enterprise Application Architecture): the idea of one place that owns a kind of data. https://martinfowler.com/eaaCatalog/repository.html
- **Android Developers, "Build an offline-first app"**: a local source of truth and a network source behind a repository. https://developer.android.com/topic/architecture/data-layer/offline-first
- **Store** (Mobile Native Foundation): an existing library that joins a fetcher, a source of truth and a validator. This spec is vendor-neutral and does not depend on it. https://store.mobilenativefoundation.org/docs/concepts/store5/validator.md
- **RFC 5861, HTTP Cache-Control Extensions for Stale Content**: the origin of stale-while-revalidate. https://www.rfc-editor.org/rfc/rfc5861.txt
- **RFC 9111, HTTP Caching**: how freshness and validation work on the wire. https://www.rfc-editor.org/rfc/rfc9111.txt
- **REST API Spec** (this site): idempotency keys and revisions for writes, R-25 to R-28. See [REST API Spec](/specs/rest-api/).
- **Table Spec** (this site): the guarantees a store can make, T-34 to T-40, which P-20 and P-48 lean on. See [Table Spec](/specs/table-spec/).

Where a spec departs from a standard it says so, in its decisions table. Standards change, so check the current version before you rely on one.

<!-- LATER: (0) a dry-run note (Spec Format F-17): the spec has not yet been filled in for a real data layer; (1) an example for every rule; (2) a Kotlin and Android profile as a separate page, and a library built from the decision tables as tests; (3) check every reference link again before calling this stable; (4) fill the skeleton in for a second real case before moving status from draft to stable; (5) decide the final name of this spec. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.2 (draft) | 2026-12-18 | Kepty now orchestrates data across channels, with a trust value on every answer. Added principles DP13 to DP15; decisions for the source of truth, what newer means, conflicts and trust; rules P-88 to P-100 (channels and the truth, records with `compare` and `merge`, the server's integrity key, trust); checklist C-34 to C-38; and their lines in the skeleton. No earlier rule changed. |
| 0.1 (draft) | 2026-12-18 | Added writes that wait (an outbox): P-78 to P-87 and C-33, from building sync with a Google Sheet in Dhanika. No other rule changed. |
| 0.1 (draft) | 2026-12-12 | Sections reordered to follow the Spec Format (F-5): the skeleton comes before the appendices. No rule was changed or renumbered. |
| 0.1 (draft) | 2026-12-09 | First draft. Working title. Added the operations (single get, write, delete, command, observe, bulk get and the two pagers), pagination, validation and the shared helpers. |
