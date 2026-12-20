---
title: "Sheet as a Database (BYOB)"
description: "BYOB — bring your own backend: optional sync through a Google Sheet the user owns, running an Apps Script the user deployed. No account, no permissions page, no developer server. Principles, rules, quotas, cleanup and a checklist."
date: 2026-12-20
weight: 4
spec_version: "0.1"
spec_status: "draft"
tags: ["byob", "google-sheets", "apps-script", "sync", "privacy", "local-first", "spec"]
categories: ["specs"]
tool_embed: "https://tools.eknath.dev/flow/#steps=Copy+the+template+Sheet+-%3E+Deploy+the+script+as+yourself+-%3E+Paste+URL+and+token+-%3E+Encrypt+on+device+-%3E+Append+to+the+log+-%3E+Delta+sync+by+cursor+-%3E+Compact+and+archive&title=BYOB+sync%2C+end+to+end&mode=present"
tool_embed_title: "BYOB sync, end to end"
---

**BYOB: bring your own backend.** An app that is local-first by default may
offer optional sync through a Google Sheet the user owns, running an Apps
Script the user deployed. The developer runs no server, holds no user data,
and asks for no account and no permissions page.

This spec is the pattern behind Dhanika's planned sync and Hopper's short
links. It is a living draft: rules are added as real usage teaches them.

## 1. Principles

| # | Principle | What it means |
|---|-----------|---------------|
| 1 | The user owns the backend | Their Sheet, their script, their quota, their data. The developer can disappear and sync still works. |
| 2 | No trust-me page | No OAuth consent, no account. The user deploys the script as themselves and pastes a URL plus a secret token into the app. |
| 3 | Local is the source of truth | The on-device database answers every screen. The Sheet is a sync log, never the database the UI waits on. |
| 4 | Encrypt before upload | Sensitive payloads are encrypted on the device. The Sheet holds ciphertext, so a leaked link leaks nothing readable. |
| 5 | Append-only, then compact | The log only grows by appends. Cleanup is a designed compaction step, never ad-hoc deletion. |

## 2. The shape

- One template Sheet the user copies, with the Apps Script attached.
- The user deploys it as a web app, executing as themselves, and pastes the
  deployment URL and a secret token into the app.
- Each log row: record ID, device ID, timestamp, tombstone flag, ciphertext.
- Sync is delta-based: devices pull rows after a cursor, never the whole
  sheet. Writes are batched.
- Conflicts resolve by timestamp with tombstones for deletes; the rule is
  written down before the first sync ships, not after the first bug.

## 3. Rules

- **B-1** The script MUST validate the secret token server-side on every
  write. The deployment URL alone is a bearer secret and is never enough.
- **B-2** The token MUST NOT travel in the query string, where logs keep it.
- **B-3** The script MUST be append-only: no delete or overwrite endpoint.
  Compaction is a separate, explicit, user-visible operation.
- **B-4** Payloads containing user data MUST be encrypted on the device
  before upload. Metadata stays minimal: IDs and timestamps only.
- **B-5** The app MUST keep working fully offline and with sync off. Sync
  failure degrades freshness, never function, and never loses data.
- **B-6** Quota errors MUST surface as "sync paused", with the local data
  intact and a plain-language reason.
- **B-7** Tokens MUST be rotatable by the user without developer help.
- **B-8** Setup copy MUST explain Google's "anyone with the link" wording
  honestly: the link reaches the script, the token gates the writes, the
  ciphertext protects the data.

## 4. Quotas, honestly

Apps Script quotas are per user, and BYOB distributes them: every user
brings their own. Consumer accounts get 20,000 URL Fetch calls a day and
90 minutes of trigger runtime; Workspace gets 100,000 and 6 hours. Every
execution is capped at 6 minutes. Syncing every minute is about 1,440 calls
a day against the user's own 20,000 — comfortable, if writes are batched,
polling backs off, and executions stay short.

## 5. Growth and cleanup

- Never read the whole sheet: delta sync by cursor keeps reads small at any
  log size.
- Compact periodically: collapse the event log into live records, archive
  old years into separate tabs instead of deleting history.
- Partition by year when a tab grows past comfortable size; a personal
  finance log reaches tens of thousands of events only after years.
- Prefer soft UX guidance on tags and categories over hard caps; the log
  design, not user limits, carries the scale.

## 6. Checklist

- [ ] Template Sheet + script a non-developer can deploy in minutes
- [ ] Token validated server-side, rotatable, never in a URL
- [ ] Ciphertext only in the Sheet; metadata minimal
- [ ] Delta sync with cursor; batched writes; backoff polling
- [ ] Compaction and yearly archiving designed before launch
- [ ] Quota failure reads as "sync paused", never data loss
- [ ] Setup copy explains the link, the token and the encryption plainly

## 7. Open questions

- Real-world latency and cold-start behaviour at personal scale.
- The 10-million-cell Sheet limit as a multi-decade ceiling.
- When to graduate a user to a self-hosted backend such as PocketBase, and
  how migration keeps the same BYOB promise.
