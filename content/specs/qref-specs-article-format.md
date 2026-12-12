---
title: "QRef: Specs Article Format"
description: "How a spec is published as an article on QuickRef (qref.eknath.dev): the file, the front matter, the rule letter and the three places it must be registered, the line formats the page and the tests read, and the steps from draft to live. The site-specific companion to the general Spec Format."
date: 2026-12-12
weight: 7
spec_version: "0.1"
spec_status: "draft"
tags: ["personal", "qref", "spec", "format", "publishing", "documentation"]
categories: ["specs"]
---

A guide to publishing a **spec as an article on QuickRef**: where the file goes, which front matter the page needs, which line formats the page and the tests read, and what else must change in the same commit. It is for the owner's own use, and for any model or person working in this repository.

It **does not cover** what a spec says or how its rules are written: that is the general [Spec Format](/specs/spec-format/), which this spec cites by ID and does not repeat. It also does not cover skills (see [QRef: Skills Article Format](/specs/qref-skills-article-format/)).

**How to use it.**

1. Read the principles (section 1) and make the decisions (section 2).
2. Copy the front matter from the skeleton (section 5) into `sites/quickref/content/specs/<slug>.md`.
3. Write the spec with the Spec Format, then test it against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`Q-7`). IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Words you may not know are explained in Appendix B.

**Using it with an AI agent.** Give the agent this page as Markdown and this instruction:

> Publish the spec described below as a QuickRef article using this spec. Fill in the skeleton in section 5, register the rule letter in every place section 3 names, then run the tests. List each rule you could not meet, with the reason. Do not push: preview it and ask the owner first.

## 1. The principles

| # | Principle | What it means here | Why it matters |
|---|---|---|---|
| QP1 | **The page and the tests read the same lines** | A rule is `- **X-12.** …` and a checklist item is `- [ ] C-01 …`; nothing else is read as one | A spec that looks right but breaks the format fails the tests, or links wrongly |
| QP2 | **A new letter is registered everywhere in one change** | The rule letter is added to the tests, the page script and the standards index together | A spec can build and still be silently unlinked or untested |
| QP3 | **Reading order is the weight** | Each spec has a unique weight; lower comes first | The Specs list reads from the foundations upwards |
| QP4 | **Draft until the owner says** | A spec is previewed and approved before it is pushed | The owner decides what goes public |
| QP5 | **The record stays true** | The standards index, project pages and Keel change in the same change | A list that is behind is worse than none |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **The file name** | The subject as a slug: lowercase letters, digits, hyphens | A shorter slug, if nothing else could be meant by it |
| **The rule letter** | One capital letter not used by another spec (see the standards index) | Two letters, if the single letters run out |
| **The weight** | The next free number | A lower number, only to insert a spec before others on purpose |
| **Hiding while unfinished** | `draft: true` in the front matter | None, for a spec that is ready to preview |
| **The audience** | General | `personal` in the tags, and a title that names the site or tool (Spec Format, F-3) |

## 3. The rules

**The file**

- **Q-1.** A spec MUST be one Markdown file at `sites/quickref/content/specs/<slug>.md`, with a slug of lowercase letters, digits and hyphens.
- **Q-2.** A spec that is not ready MAY carry `draft: true`, which keeps it out of the live build. A spec the owner has approved for publishing MUST NOT.

**The front matter**

- **Q-3.** The front matter MUST have `title`, `description`, `date` (as YYYY-MM-DD), `weight`, `spec_version`, `spec_status` (draft, stable or deprecated), `tags` and `categories: ["specs"]`.
- **Q-4.** The `weight` MUST be unique among the specs. It sets the reading order, lowest first.
- **Q-5.** The tags MUST include `spec`. A personal spec MUST include `personal`, and its title MUST follow Spec Format F-3.
- **Q-6.** A spec that is renamed MUST keep its old address with `aliases`.

**The rule letter**

- **Q-7.** A new rule letter MUST be registered in the same change in four places: the map `prefixOf` in `sites/quickref/tests/specs.test.mjs`, both rule patterns in that test (the letter lists in square brackets), the rule-link pattern in `sites/quickref/themes/quickref/static/js/app.js`, and the table in `docs/standards/README.md`.
- **Q-8.** The letter MUST NOT be one that another spec already uses.

**The lines the page and tests read**

- **Q-9.** A rule MUST be a list item that starts with its bold ID and a full stop, as `- **X-12.** text`. A checklist item MUST be a list item as `- [ ] C-01 text`.
- **Q-10.** A code block MUST NOT contain a line that begins `- [ ] C-` or `- **X-`, because the tests would read it as a real item. In examples, write `[ ] C-01` without the leading dash.
- **Q-11.** A spec MUST NOT add scripts or styles of its own. The page already gives rule IDs as links, a Markdown copy, a print view and a copy-link button.
- **Q-12.** The Markdown copy (`/specs/<slug>/index.md`) is what an agent is given, so a spec MUST read well as plain Markdown, without raw HTML.

**Tests and publishing**

- **Q-13.** `npm test` in the QuickRef site, and at the repository root, MUST pass before the change is committed.
- **Q-14.** A new or changed spec MUST be previewed locally and seen by the owner before it is pushed, and pushed in the day's one publish.
- **Q-15.** In the same change, the spec MUST be added to, or updated in, the tables in `docs/standards/README.md`, with its version, status and audience. A test fails if it is not.
- **Q-16.** In the same change, any page that counts or lists the specs MUST be updated.
- **Q-17.** A Keel changelog row MUST record the change.

## 4. Conformance checklist

- [ ] C-01 The file is `content/specs/<slug>.md` with a clean slug
- [ ] C-02 `draft: true` is on while unfinished, and off when the owner has approved it
- [ ] C-03 The front matter has every key in Q-3, with the date as YYYY-MM-DD
- [ ] C-04 The weight is unique and in the right place in the reading order
- [ ] C-05 The tags include `spec`; a personal spec has `personal` and a title that names the site or tool
- [ ] C-06 A renamed spec keeps its old address
- [ ] C-07 A new letter is in the test map, both test patterns, the page script and the standards index
- [ ] C-08 No other spec uses the letter
- [ ] C-09 Rules and checklist items use the exact line formats, and no code block contains one
- [ ] C-10 It adds no scripts or styles, and reads well as plain Markdown
- [ ] C-11 `npm test` passes in QuickRef and at the root
- [ ] C-12 It was previewed locally and the owner has seen it before it is pushed
- [ ] C-13 The standards index, any page that counts the specs and the Keel changelog are updated in the same change

## 5. The skeleton: a spec article

```text
---
title: "<Subject> Spec"                      (a personal spec: "<Site or tool>: <Subject>")
description: "<one or two sentences: what it covers>"
date: YYYY-MM-DD
weight: <next free number>
spec_version: "0.1"
spec_status: "draft"
tags: ["<subject>", "spec", "principles"]   (add "personal" for a personal spec)
categories: ["specs"]
draft: true                                  (remove when the owner has approved it)
aliases: ["/specs/<old-slug>/"]              (only if renamed)
---

<introduction: what it covers and what it leaves out>
<how to use, how to read, using it with an AI agent>
## 1. The principles  ...  ## Changes
(the sections of the Spec Format, F-5)

Registered in the same change: rule letter in the spec test (prefixOf and two patterns), the page script, the standards index.
```

## 6. Appendix B: plain meanings

- **Slug:** the lowercase, hyphenated name used in a file name and in the page's address.
- **Weight:** a number in the front matter that decides the order of a list: the lowest comes first.
- **Rule letter:** the one capital letter a spec's rule IDs start with (the `S` in `S-14`).
- **Preview:** the local copy of the site, shown on this computer only, used to look at a change before it is published.
- **Alias:** an extra address that sends visitors to a page's new address.

## 7. Appendix C: a worked example

Adding the Link Tool Spec, with the rule letter `S`.

**What the dry run found.** The page built, but the spec test failed: the letter `S` was not in the test's pattern, so its rules were not counted. Once the test passed, the rule IDs on the page still did not become links, because the page script has its own list of letters. Both gaps became Q-7, which now names every place to change. A third gap: a checklist example inside a code block, written as `- [ ] C-01`, was counted as a real item and broke the numbering test. That became Q-10.

## 8. References

- **The Spec Format** (`/specs/spec-format/`): the rules for writing a spec, cited by ID here. This spec adds only what is particular to QuickRef.
- **The site's tests**: `sites/quickref/tests/specs.test.mjs` is the source of Q-7, Q-9 and Q-10.

<!-- LATER: (1) a single list of rule letters in one place instead of four; (2) a test that the rule letters in the page script, the spec test and the standards index agree. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-12 | First draft. Written from adding six specs to the site, and from the three gaps the Link Tool Spec and the Spec Format found. 5 principles, 17 rules, a 13-item checklist and a skeleton. |
