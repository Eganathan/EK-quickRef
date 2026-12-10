---
outputs: ["HTML", "Markdown", "Skill"]
title: "Delivery and Release"
name: delivery-and-release
date: 2026-12-10T00:00:00Z
draft: false
description: "How to get reviewed work live safely in 9 steps: check, preview, push in order, wait, verify it is really live, record it, and know the way back."
skill_description: "Publish or release reviewed work, such as a website, a library, a service or an app update, safely and in the right order. Use when the user asks to ship, publish, deploy, push or release: confirm what is in the release and that it was reviewed, run the checks and a real look at the result, preview exactly what will be pushed, push in dependency order only with the owner's go-ahead, wait for the deploys, verify the live result with a real request, record what shipped, and keep a way back that never rewrites history or deletes the only copy. Every step has an output to write down and a guard to pass before moving on."
categories: ["skills"]
tags: ["skill", "release", "delivery", "ci-cd", "deploy", "git", "publishing"]
---

## Overview

This guide takes reviewed work from your machine to the people who use it, in nine steps: check it, preview it, push it in the right order, wait for it to deploy, prove it is really live, write down what shipped, and know how to undo it. You finish with a release you can describe plainly: what went out, what was and was not checked, and how to go back.

**Use it** whenever you publish: a website, a library, a service, or an app update. **Use [Code Review](/skills/code-review/) first** so everything in the release has been reviewed, and **[Test Strategy](/skills/test-strategy/)** to decide what the checks are.

Every step has three parts:

- **Do**: what to do.
- **Output**: what to write down.
- **Guard**: a check. If it fails, do not go on. Go back to the step it names.

The steps, in order: 0 Frame, 1 Ready, 2 Check, 3 Preview, 4 Go, 5 Wait, 6 Verify live, 7 Record, 8 The way back.

Two steps are where releases most often go wrong: **Verify live** (a green pipeline is not the same as a working page) and **The way back** (undoing in a way that loses work).

## Before You Begin

- Know what you are releasing and to whom: a site, a package, an app, and which environment (a test copy or the real one).
- Know how a release happens in this project: a script, a pipeline, a manual step. Find out before the day you need it.
- Have a way to look at the result as a user would: a browser, a phone, a real request.

## The Steps

### 0. Frame

*What exactly is going out, and where?*

- Write what is in the release in one sentence, and which environment it goes to.
- Say who will notice: every user, a few testers, nobody until a flag is turned on.
- Say what is **not** in this release, so nobody assumes it.

**Output:** a one-sentence summary, the target, and what is left out.
**Guard:** if you cannot say what is in it, do not push it. Find out first what is committed and not yet pushed.

### 1. Ready

*Is the work reviewed, committed and clean?*

- Everything in the release has been reviewed (see [Code Review](/skills/code-review/)).
- It is committed in small steps with messages that say what changed and why. Follow the project's rule for authorship and attribution.
- Nothing private is in it: no secrets, no personal data, no notes meant to stay internal, no draft pages by mistake.
- The working folder holds no change you do not know about. If something is left over, decide: commit it, or leave it out on purpose.

**Output:** the list of commits going out, and the list of files deliberately not included.
**Guard:** a release with an unreviewed or unexplained change, or anything private, stops here.

### 2. Check

*Does it build, pass, and look right?*

- Run the build and the tests. Run any other check the project has (generated files in sync, links, formatting).
- Open the changed pages or screens as a user would, at a desktop and a phone size, and click the main path.
- Look for things a build does not catch: wrong dates that hide a page, a missing image, a draft shown, an old link.

**Output:** the check results, and what you looked at by eye.
**Guard:** do not release on a failing check. "It passed on my machine" without the project's own check is not a pass.

### 3. Preview

*What exactly will be pushed, and in what order?*

- Run the release in its **preview mode** if it has one, or list the commits that are not yet pushed in each repository.
- Check the order: parts before the thing that points to them. A parent that references a new commit must go after the child that has it, or it points at nothing.
- Read the list as a stranger would. Is there a commit that should not be there?

**Output:** the exact list of what will be pushed, per repository, in order.
**Guard:** a surprise in the preview is the reason the step exists. Resolve it before going on.

### 4. Go

*Has the owner said to push?*

- Publishing is hard to undo and visible to others. Do it only when the owner says to, in this session. Approval for one release is not approval for the next.
- Keep to the project's rhythm. If the rule is one publish a day to save pipeline time, commit as you go and push once.
- Push in the order from step 3. Stop at the first failure and do not push the rest.

**Output:** a record of the go-ahead and what was pushed, in order.
**Guard:** no go-ahead, no push. An automated tool that waits for approval is not to be bypassed by doing its steps by hand.

### 5. Wait

*Did the deploys finish, and did they succeed?*

- Wait for each deploy to finish. A push is not a release until the deploy is done.
- If a deploy is still running, check again a few minutes later. Re-running a safe release step should do nothing the second time.
- If a deploy fails, read why. Fix forward with a new commit, or go back (step 8). Do not push again blindly.

**Output:** the result of each deploy.
**Guard:** "pushed" is not "deployed". Do not tell anyone it is live until the deploy has succeeded.

### 6. Verify live

*Is the real thing working, as a user sees it?*

- Make a real request to the changed address and check the answer, not only the status. Open the page and look.
- Check that what should be hidden is hidden: drafts, private notes, internal links.
- Check the new content or feature, one old page that should be unchanged, and the search or list that should include the new item.
- If it is not there, think about the usual causes before re-pushing: a build setting, a date in the future, a cache, a wrong branch or source setting.

**Output:** what you checked live, with the addresses.
**Guard:** a green pipeline with an unchecked live page is a guess. Do at least one real request.

### 7. Record

*Can someone tell later what shipped and what did not?*

- Mark the work done in the tracker, with the changelog line in plain words.
- Update anything that points at the release: a recent list, a version number, release notes, pointers.
- Tell the owner plainly: what went out, what was checked, what was **not** checked, and anything left to do.

**Output:** the changelog entry, the updated pointers, and a short report.
**Guard:** an honest report names the gaps. Do not write "all checked" if you did not check on a phone.

### 8. The way back

*If this is wrong, how do I undo it without losing anything?*

- Know the last good version before you push, and how to return to it.
- Undo with a **new commit that reverses the change** (a revert), so history stays honest and nothing is lost. Do not rewrite shared history or force-push over it.
- Before deleting or resetting anything, look at what it holds. **Never remove the only copy of work.** Commit or back it up first.
- Prefer a switch: a new feature starts off, or behind a flag, so going back is turning it off.

**Output:** the last good version, the undo steps, and any switch.
**Guard:** if the only way back is to rewrite history or delete a folder, you do not have a way back. Find a safer one before you push.

## Things That Go Wrong

| What happened | Why | What to do |
|---|---|---|
| A site's pages show raw source files | The host was set to publish the folder as it is, not the built site | Switch the host to deploy from the pipeline that builds it |
| A new page is missing from the live site | The page is dated in the future for the build's clock, or marked as a draft | Check the date (in the build's time zone) and the draft flag |
| A parent project points at a commit that does not exist | The parent was pushed before the child | Push the child first, then the parent |
| Work was lost while "cleaning up" | A command emptied a folder that held the only copy | Commit or back up first; check what the command removes |
| A deploy is green but the page is old | A cache, or the wrong source or branch | Check the deploy's source, then clear or wait out the cache |
| The release ships something private | Nobody looked at the list before pushing | The preview step, and a look at the list as a stranger |

## One-Page Release Template

```text
Release:        <one sentence> | Target: <environment> | Left out: <list>
Ready:          reviewed <yes> | commits <list> | private content checked <yes> | left-over files <list, on purpose>
Checks:         build <result> | tests <result> | other checks <result> | looked at: <desktop, phone, main path>
Preview:        <repository: commits to push, in order>
Go:             <who said go, when> | pushed: <order>
Deploys:        <each: succeeded | failed | still running>
Live check:     <address: real request, result> | hidden things still hidden <yes> | old page unchanged <yes>
Record:         changelog <line> | pointers updated <list> | not checked: <list>
Way back:       last good <version> | undo: <revert commit> | switch: <flag or off by default>
```

## Worked Example: Publishing a Documentation Site

An invented site with a docs repository, a theme shared between sites, and a parent project that points at the site.

```text
0 Frame        Two new guides and a fixed link go to the live docs site. Not in this release: the half-written API page.
1 Ready        Guides reviewed. Committed in the docs repo and the parent. The half-written API page is marked draft,
               and a left-over notes file is deliberately not committed.
2 Check        Build and tests pass. The shared theme check passes. Looked at both guides on a laptop and a phone.
3 Preview      docs: 2 commits to push. Parent: 1 commit, which updates the pointer to the docs repo.
               Order: docs first, then the parent.
4 Go           Owner says "push". Docs pushed, then the parent.
5 Wait         The docs deploy succeeds. The parent has nothing to deploy.
6 Verify live  Requested both guide addresses: 200, and the text is the new text. The draft API page is not
               reachable. The old guide still loads. The docs search finds the new guides.
7 Record       Changelog lines marked live. Told the owner: not checked on a tablet.
8 Way back     Last good is the previous docs commit. Undo is a revert commit. Nothing is deleted.
```

## Which Steps Matter Most

| Kind of release | Lean on | Notes |
|---|---|---|
| A static site | Steps 3, 6 | Order of repositories, and the live check for dates, drafts and caches |
| A library or package | Steps 2, 4, 8 | Versioning, no way to un-publish, a fix goes out as a new version |
| A service | Steps 5, 6, 8 | Deploy health, a real request, and a switch to turn it off |
| A mobile app update | Steps 2, 4, 8 | Review times, staged rollout, and no way to force users back |
| A tiny fix | Steps 1, 6 | Still check it is the only change, and that it is live |

## If an AI Agent Runs This Skill

This section is written for AI agents. People can skip it.

- **Never push, publish or deploy without the owner's go-ahead in this session.** Approval for an earlier release does not carry over.
- Always preview first, and show the list. If the project has an approval-gated tool, use it and do not do its steps by hand.
- Do not add attribution lines to commits unless the project allows it. Follow the project's written rules.
- Do not create new branches, rewrite history, force-push, or delete folders to "clean up" unless the owner has said to.
- Never print or commit a secret. Never publish private notes, personal data or internal content.
- Report what was checked and what was **not**. Do not say "live" until a real request showed it.
- If a check or a deploy fails and you cannot recover, stop and report where and why.

## Quick Reference

| Step | Output | Guard |
|---|---|---|
| 0 Frame | What goes out, where, what is left out | Cannot say what is in it: stop |
| 1 Ready | Reviewed commits, nothing private | Unreviewed or private content stops here |
| 2 Check | Build, tests, a look at the result | No release on a failing check |
| 3 Preview | Exact list, in order | A surprise must be resolved |
| 4 Go | The owner's go-ahead, push in order | No go-ahead, no push |
| 5 Wait | Each deploy's result | Pushed is not deployed |
| 6 Verify live | Real requests and a look | A green pipeline alone is a guess |
| 7 Record | Changelog, pointers, honest report | Name the gaps |
| 8 The way back | Last good version, a revert, a switch | Never rewrite history or delete the only copy |

## See Also

- [Code Review](/skills/code-review/) - the step before this one
- [Test Strategy](/skills/test-strategy/) - what the checks in step 2 should cover
- [Working with Keel](/skills/working-with-keel/) - recording the release in a tracker
- [Semantic Versioning](https://semver.org/) - A way to number versions so callers know what changed
- [Keep a Changelog](https://keepachangelog.com/) - A format for release notes
- [Google SRE Book: Release Engineering](https://sre.google/sre-book/release-engineering/) - Free chapter on releasing safely
