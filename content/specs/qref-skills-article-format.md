---
title: "QRef: Skills Article Format"
description: "How a skill is published as an article on QuickRef (qref.eknath.dev): the file, the front matter, how the downloadable skill file is made from the page, what the test checks, and the steps from draft to live. The site-specific companion to the general Skill Format."
date: 2026-12-12
weight: 8
spec_version: "0.1"
spec_status: "draft"
tags: ["personal", "qref", "skill", "format", "publishing", "documentation"]
categories: ["specs"]
---

A guide to publishing a **skill as an article on QuickRef**: where the file goes, which front matter the page needs, how the downloadable skill file is made from the page, and what else must change in the same commit. It is for the owner's own use, and for any model or person working in this repository.

It **does not cover** what a skill says or how its steps are written: that is the general [Skill Format](/specs/skill-format/), which this spec cites by ID and does not repeat. It also does not cover specs (see [QRef: Specs Article Format](/specs/qref-specs-article-format/)).

**How to use it.**

1. Read the principles (section 1) and make the decisions (section 2).
2. Copy the front matter from the skeleton (section 5) into `sites/quickref/content/skills/<slug>.md`.
3. Write the skill with the Skill Format, then test it against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`W-4`). IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Words you may not know are explained in Appendix B.

**Using it with an AI agent.** Give the agent this page as Markdown and this instruction:

> Publish the skill described below as a QuickRef article using this spec. Fill in the skeleton in section 5, then run the tests. List each rule you could not meet, with the reason. Do not push: preview it and ask the owner first.

## 1. The principles

| # | Principle | What it means here | Why it matters |
|---|---|---|---|
| WP1 | **One text, two outputs** | The page is also the skill file: the file is cut from the page at the Quick Reference | What an agent loads and what a person reads cannot drift apart |
| WP2 | **The test is the gate** | A skills test checks every page against the Skill Format limits | A skill that an agent cannot load is found before it is published |
| WP3 | **Draft until the owner says** | A skill is previewed and approved before it is pushed | The owner decides what goes public |
| WP4 | **The record stays true** | The standards index, the project pages and Keel change in the same change | A list that is behind is worse than none |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **The file name** | The job as a slug, such as `building-a-link-tool` | A shorter slug, if nothing else could be meant by it |
| **The `name`** | The same as the slug | A different name, only if the slug would clash with an installed skill that already exists (for example `code-review`) |
| **A walkthrough** | None | `tool_embed` and `tool_embed_title`, to show a guided journey from the Tools site beside the page, only if that journey exists |
| **Hiding while unfinished** | `draft: true` | None, for a skill that is ready to preview |
| **The audience** | General | `personal` in the tags, and a title that names the site or tool (Skill Format, K-3) |

## 3. The rules

**The file and the front matter**

- **W-1.** A skill MUST be one Markdown file at `sites/quickref/content/skills/<slug>.md`, with a slug of lowercase letters, digits and hyphens.
- **W-2.** The front matter MUST have `outputs: ["HTML", "Markdown", "Skill"]`, `title`, `name`, `date` (as YYYY-MM-DDT00:00:00Z), `draft`, `description`, `skill_description`, `categories: ["skills"]` and `tags` that include `skill`.
- **W-3.** `description` MUST be one sentence for the skill cards. `skill_description` MUST be the description for agents, at most 1,024 characters, with no angle brackets.
- **W-4.** The `name` MUST use only lowercase letters, digits and hyphens, be at most 64 characters, and match the slug unless it would clash with a skill that already exists.
- **W-5.** A personal skill MUST have `personal` in its tags, and a title that follows Skill Format K-3.
- **W-6.** A skill that is renamed MUST keep its old address with `aliases`.
- **W-7.** `draft: true` MAY keep an unfinished skill out of the live build. A skill the owner has approved for publishing MUST NOT carry it.

**The page and the file**

- **W-8.** The sections MUST be in the order of the Skill Format (K-7). The skill file is cut from the page at the line `## Quick Reference`, so everything an agent needs MUST come before it, including the agent section.
- **W-9.** The page MUST be under 500 lines. The skill file is served at `/skills/<slug>/skill.md`, and the page offers Copy link, Download and an install command with no extra work.

**Tests and publishing**

- **W-10.** `npm test` in the QuickRef site, and at the repository root, MUST pass before the change is committed. `tests/skills.test.mjs` checks every rule in W-2 to W-4, W-8 and W-9.
- **W-11.** A new or changed skill MUST be previewed locally and seen by the owner before it is pushed, and pushed in the day's one publish.
- **W-12.** In the same change, the skill MUST be added to, or updated in, `docs/standards/README.md` and in the skill lists and counts on the project pages (QRef: Skills, and QuickRef). A test fails if the standards index is behind.
- **W-13.** A Keel changelog row MUST record the change.

## 4. Conformance checklist

- [ ] C-01 The file is `content/skills/<slug>.md` with a clean slug
- [ ] C-02 The front matter has every key in W-2, with the right date form
- [ ] C-03 `description` is one sentence and `skill_description` is at most 1,024 characters with no angle brackets
- [ ] C-04 The `name` is valid and matches the slug, or the clash is written down
- [ ] C-05 A personal skill has `personal` and a title that names the site or tool
- [ ] C-06 A renamed skill keeps its old address
- [ ] C-07 `draft: true` is on while unfinished, and off when the owner has approved it
- [ ] C-08 Everything an agent needs comes before `## Quick Reference`
- [ ] C-09 The page is under 500 lines
- [ ] C-10 `npm test` passes in QuickRef and at the root
- [ ] C-11 It was previewed locally and the owner has seen it before it is pushed
- [ ] C-12 The standards index, the project pages and the Keel changelog are updated in the same change

## 5. The skeleton: a skill article

```text
---
outputs: ["HTML", "Markdown", "Skill"]
title: "<Verb-ing and the thing>"          (a personal skill: "<Site or tool>: <Job>")
name: <slug>
date: YYYY-MM-DDT00:00:00Z
draft: true                                (remove when the owner has approved it)
description: "<one sentence for the cards>"
skill_description: "<what it does and when to use it, at most 1,024 characters, no angle brackets>"
categories: ["skills"]
tags: ["skill", "<subject>"]               (add "personal" for a personal skill)
aliases: ["/skills/<old-slug>/"]           (only if renamed)
---

## Overview  ...  ## Before You Begin  ...  ## The Steps  ...
## If an AI Agent Runs This Skill  ...  ## Quick Reference  ...  ## See Also
(the sections of the Skill Format, K-7)

Registered in the same change: the standards index, the skill list and count on the project pages, a Keel changelog row.
```

## 6. Appendix B: plain meanings

- **Skill file:** the downloadable text of a skill, with its name and description at the top, made from the page.
- **Slug:** the lowercase, hyphenated name used in a file name and in the page's address.
- **Alias:** an extra address that sends visitors to a page's new address.
- **Preview:** the local copy of the site, shown on this computer only, used to look at a change before it is published.

## 7. Appendix C: a worked example

Adding the skill "Building a Link Tool".

**What the dry run found.** The skills test had not existed yet, so a skill without an agent section passed the build. Writing the test (now W-10) found three older skills with no agent section. The skill was also first called "Writing a Tool", which did not say which kind of tool; it was renamed, and its old address kept with an alias (W-6).

## 8. References

- **The Skill Format** (`/specs/skill-format/`): the rules for writing a skill, cited by ID here. This spec adds only what is particular to QuickRef.
- **The site's tests**: `sites/quickref/tests/skills.test.mjs` is the source of W-2 to W-4, W-8 and W-9.

<!-- LATER: (1) a test that the skill lists on the project pages match the skills on the site; (2) say how a skill's tried-on-real-work status is recorded (Skill Format K-24). -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-12 | First draft. Written from adding thirteen skills to the site and from the gaps the skills test found. 4 principles, 13 rules, a 12-item checklist and a skeleton. |
