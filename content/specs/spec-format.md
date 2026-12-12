---
title: "Spec Format"
description: "How to write a spec: what a spec is, the fixed order of its sections, how rules are written and numbered, how to keep it checkable, and how it changes over time. Use it to write or review any spec."
date: 2026-12-12
weight: 5
spec_version: "0.1"
spec_status: "draft"
tags: ["spec", "format", "writing", "standards", "documentation", "principles"]
categories: ["specs"]
---

A guide for writing a **spec**: a document that says what a good design of one kind of thing must do, in numbered rules that anyone can check. It says what a spec is for, what goes in it and in what order, how a rule is written, and how a spec changes over time without breaking the people who rely on it.

It is about the *form* of a spec, not about any one subject. Every other spec on this site follows it, and a spec you write for your own subject can too. It does not cover how to write a skill (see the [Skill Format](/specs/skill-format/)).

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 for your subject.
3. Copy the skeleton (section 5) and fill it in.
4. Test the result against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`F-7`) so you can cite it in a review and tick it off. IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Words you may not know are explained in Appendix B.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Write the spec described below using this spec. Go through section 2 and take the recommended default unless the subject needs otherwise, saying why in one line. Fill in the skeleton in section 5 completely. Then test the result against every rule and checklist item and list each rule you could not meet, with the reason. Do not invent requirements the subject did not state: ask instead.

## 1. The principles

Each one holds whatever the subject is. When a rule is unclear, the principle decides.

| # | Principle | What it means for a spec | Why it matters |
|---|---|---|---|
| FP1 | **General first** | A spec is for people who have never seen the project it came from. One product's choices go in an example, never in the rules | Other people can use it, and so can you in a year |
| FP2 | **Checkable** | Every rule can be answered yes or no by looking at the thing | A rule nobody can check is a wish |
| FP3 | **Stable IDs** | A rule's ID never changes and is never reused | A review, a test or a link that cites it keeps working |
| FP4 | **Reasons, not just rules** | Principles say why. Decisions say what you may choose instead | People follow what they understand, and can disagree on purpose |
| FP5 | **One subject** | A spec covers one thing and says what it leaves out | A spec that covers everything checks nothing |
| FP6 | **Plain words** | Short sentences, terms explained, no jargon for its own sake | A rule that is not understood is not followed |
| FP7 | **Tried before trusted** | A spec is filled in for a real case, and what that found is written down | The gaps show up in a dry run, not in someone else's project |
| FP8 | **Honest about its age** | A version, a status and a changes list say how much to trust it | A reader knows what is settled and what is still a guess |
| FP9 | **Readable by a machine** | The same page works for a person and for an AI agent | Agents will apply it, so it has to say what to do when unsure |
| FP10 | **Kept up to date** | What is learned goes into the spec in the same change | A spec that falls behind is worse than none |

## 2. Decisions to make

Every spec decides these, on purpose or by accident. Decide them on purpose, and write the answers in your skeleton. The default is what I recommend if you have no reason to choose otherwise.

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Subject and title** | "<Subject> Spec", with a subject specific enough to be unambiguous; "<Site or tool>: <Subject>" for a `personal` spec | A shorter name, if nothing else on the site could be confused with it |
| **Rule letter** | One capital letter that no other spec on the site uses | Two letters, if the site has more specs than letters |
| **Rule style** | MUST, SHOULD and MAY, in the sense of RFC 2119 and RFC 8174 | Plain "is" and "is not", for a short spec with no choices |
| **Sections** | The fixed order in F-5 | Fewer sections, when a section would be empty |
| **Principles** | Up to 12, each with what it means and why | Fewer, for a small subject |
| **Decisions** | A table with a recommended default for every choice a rule depends on | None, for a subject with no choices |
| **Checklist** | One item for every group of rules, numbered C-01 onwards | One item for each MUST rule, for a strict subject |
| **Worked example** | The skeleton filled in for one invented case, with a dry-run note | A real project, if it is labelled as one example |
| **Platform limits** | An appendix, if some platforms cannot keep some rules | None, if every rule can be kept everywhere |
| **Status** | `draft` until a real project has followed it | `stable` only after that, with the owner's sign-off |
| **Audience** | General: anyone may use it, and it names no product | `personal` tag, for a spec that is for its owner's own use and may name their products |
| **Companion skill** | One, if there is a process to follow | None, for a spec that is only a reference |

## 3. The rules

These are what a spec following this format must do, whatever choices it made above. The words MUST, SHOULD and MAY mean what they mean in standards: required, expected unless you have a written reason, and a choice.

**Scope and audience**

- **F-1.** A spec MUST cover one subject, and its first paragraph MUST say what it covers and what it leaves out.
- **F-2.** A spec MUST be general. The names of one product, site or person MUST NOT appear in its principles, decisions or rules. They belong in an example or an appendix that says it is one example. The one exception is a spec meant only for its owner's own use, which carries the tag `personal` (F-22).
- **F-3.** The title MUST name the subject and the kind, as "<Subject> Spec", specific enough that no other spec could be meant by it. The title of a spec tagged `personal` MUST also name the site or tool it belongs to, as "<Site or tool>: <Subject>" (for example "QRef: Specs Article Format"), so that a reader can tell at once what it is for.
- **F-4.** A spec MUST say how to use it (steps) and how to read it (IDs and the meaning of MUST, SHOULD and MAY).

**Structure**

- **F-5.** The sections MUST come in this order: introduction, how to use, how to read, using it with an AI agent, then the numbered sections 1 Principles, 2 Decisions, 3 Rules, 4 Conformance checklist, 5 The skeleton, then lettered appendices (A when the platform is limited, B plain meanings, C a worked example, D how a real project decided), then References, then Changes. A spec MAY add one section of its own between Decisions and Rules when its subject has something to list that is neither (for example the operations a layer offers). A section with nothing to say MAY be left out, but the order MUST NOT change.
- **F-6.** Principles MUST be a table of number, principle, what it means and why it matters, with IDs unique within the spec.
- **F-7.** Decisions MUST be a table of the decision, a recommended default and the other options with when to use them. Every choice that a rule depends on MUST be in it.

**Rules**

- **F-8.** Every rule MUST have an ID made of the spec's one letter and a number, numbered 1, 2, 3 in order of appearance. An ID MUST NOT be renumbered or reused.
- **F-9.** A rule MUST state one requirement in one or two sentences, using MUST, SHOULD or MAY.
- **F-10.** A rule MUST be checkable: another person can say yes or no by looking at the thing. A rule such as "be fast" MUST be written as a number or a test.
- **F-11.** Rules MUST be grouped under short bold headings, so a reader can find the group they need.
- **F-12.** A rule that follows from a decision MUST say which choice it applies to, so that the choice made in the skeleton holds the design to it.
- **F-13.** A new rule MUST be added at the end. A rule that is no longer wanted MUST stay in place, marked "Retired in" a version, so that every ID still means something.

**Checklist and skeleton**

- **F-14.** The checklist MUST be a list of yes-or-no tests numbered C-01 onwards, each one tickable. Every MUST rule SHOULD be covered by at least one item.
- **F-15.** The checklist MUST say that an unticked box is a gap, not necessarily a failure, and that each gap needs a written reason.
- **F-16.** A spec MUST give a skeleton that the reader copies and fills in to write their own spec of the subject.

**Examples**

- **F-17.** A spec SHOULD include a worked example that fills in the skeleton, and a dry-run note that says what filling it in found and what changed in the spec because of it.
- **F-18.** An example MUST use invented data, or a real project that is labelled as one example and is public.
- **F-19.** A spec MUST NOT contain secrets, personal data or private notes.

**Language**

- **F-20.** A spec MUST use plain words and short sentences, and MUST explain each term the first time it is used or in the plain-meanings appendix.
- **F-21.** A spec MUST include the instruction for an AI agent from section 0 of this format, adapted to its subject. It MUST tell the agent to ask instead of inventing a requirement, and to list each rule it could not meet.

**Versions and change**

- **F-22.** A spec's front matter MUST have a title, a description, a date, a weight, a spec version, a status of draft, stable or deprecated, and tags. A spec meant only for its owner's own use MUST carry the tag `personal`, so that a reader knows it is not general; every other spec MUST NOT.
- **F-23.** A spec MUST stay at a 0.x version and the status draft until a real project has followed it and the owner has signed it off. Adding or loosening a rule raises the minor version; tightening or removing a rule after 1.0 raises the major version.
- **F-24.** A spec MUST end with a changes table: version, date, and what changed and why. Every edit MUST add a row.
- **F-25.** A spec MUST list where its rules come from in a References section, and say where it departs from a standard.
- **F-26.** A spec SHOULD record what it does not cover yet in a hidden comment or a short list, so that a gap is never silent.

**Tests and companions**

- **F-27.** A spec MUST have an automatic test that checks the front matter, that rules and checklist items are numbered in order, and that every rule it mentions exists.
- **F-28.** A spec with a process to follow SHOULD have a companion skill. The skill MUST link to the spec and use its rule IDs, and MUST NOT add rules of its own. The spec MUST NOT contain a step-by-step procedure.

## 4. Conformance checklist

Test a spec against these. A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 The first paragraph says what the spec covers and what it leaves out
- [ ] C-02 No product, site or person is named in the principles, decisions or rules, unless the spec is tagged `personal`
- [ ] C-03 The title is "<Subject> Spec" and could not be confused with another spec; a `personal` spec is titled "<Site or tool>: <Subject>"
- [ ] C-04 It says how to use it and how to read it
- [ ] C-05 The sections are in the order of F-5, with at most one added section of its own between Decisions and Rules
- [ ] C-06 Principles and decisions are tables of the form in F-6 and F-7
- [ ] C-07 Every rule has an ID, in order, one requirement each, with MUST, SHOULD or MAY
- [ ] C-08 Every rule can be answered yes or no by looking at the thing
- [ ] C-09 Rules are grouped under short headings, and a rule that follows a decision names the choice
- [ ] C-10 No rule has been renumbered or reused; retired rules are marked in place
- [ ] C-11 The checklist is numbered in order and every item is tickable
- [ ] C-12 Every MUST rule is covered by a checklist item, or the gap is written down
- [ ] C-13 It has a skeleton to fill in
- [ ] C-14 It has a worked example and a dry-run note, with invented or clearly labelled data
- [ ] C-15 It has no secrets, personal data or private notes
- [ ] C-16 It uses plain words, and every term is explained
- [ ] C-17 It has the instruction for an AI agent
- [ ] C-18 The front matter is complete, the version and status are honest, and `personal` is on a spec only if it is for its owner's own use
- [ ] C-19 It has a changes table, and the last edit is in it
- [ ] C-20 It has References, and says where it departs from a standard
- [ ] C-21 It says what it does not cover yet
- [ ] C-22 A test checks its numbering and its mentions
- [ ] C-23 A companion skill exists, if there is a process, and uses the spec's IDs

## 5. The skeleton: your own spec

Copy this into your project and fill it in. The decisions come from section 2; write the default or your own choice, and one line of reasoning.

```text
SPEC FOR: <subject>        Version:        Status:        Rule letter:        Date:

1. SCOPE
What it covers:                          What it leaves out:
Who it is for:

2. DECISIONS
Title:
Rule letter:
Rule style:
Sections left out, and why:
Number of principles:
Checklist style:
Worked example (invented or a labelled real project):
Platform limits:
Companion skill:

3. PRINCIPLES
| # | Principle | What it means | Why it matters |

4. DECISIONS FOR THE SUBJECT
| Decision | Recommended default | Other options, and when |

5. RULES
Group heading
- <LETTER>-1. <One requirement, with MUST, SHOULD or MAY.>

6. CHECKLIST
[ ] C-01 <a yes-or-no test>

7. EXAMPLE AND DRY RUN
What filling it in found, and what changed in the spec:

8. CHANGES
| Version | Date | What changed and why |
```

## 6. Appendix A: when the platform is limited

A spec written as a plain page on a site with no scripting cannot have a changing checklist or a test run at once. That is fine if the spec says so. Say it in the skeleton and tell the reader how to cope.

| Rule | Full | Where the platform is limited |
|---|---|---|
| Automatic test (F-27) | A test runs on every change | A written review by a second person before each release |
| Companion skill (F-28) | A skill on the same site | A link to a skill elsewhere |
| Hidden comment for gaps (F-26) | A comment in the source | A short "not covered yet" list on the page |

## 7. Appendix B: plain meanings

- **Spec:** a document that says what a good design of one kind of thing must do, in rules that can be checked.
- **Rule ID:** a letter and a number (such as `F-7`) that names one rule for good, so a review or a test can point at it.
- **MUST, SHOULD, MAY:** required, expected unless you write down why not, and optional. They come from RFC 2119.
- **Checklist:** the rules turned into yes-or-no questions that you tick.
- **Skeleton:** a blank outline that you fill in to write your own spec of the subject.
- **Dry run:** filling the skeleton in for a real case to see what the spec missed.
- **Draft:** a spec that has not yet been followed by a real project. Treat it as a good guess.
- **Companion skill:** a step-by-step guide that applies the spec, written for a person or an agent.
- **Personal:** a tag for a spec or skill that is meant for its owner's own use, not for everyone. It may name the owner's products and sites.

## 8. Appendix C: a worked example

This format applied to a small invented subject, "Label Spec" (how to write the labels on a storage box).

```text
SPEC FOR: Label        Version: 0.1        Status: draft        Rule letter: L        Date: 2026-12-12

1. SCOPE
Covers: the text on a storage box label. Leaves out: the label's printing and the box's shelf.
For: anyone who labels boxes.

2. DECISIONS
Title: Label Spec. Rule letter: L. Rule style: MUST, SHOULD, MAY. Sections left out: Appendix A (every rule can be kept anywhere).
Principles: 4. Worked example: this one (invented). Companion skill: none.

3. PRINCIPLES
| LP1 | Findable | A label names what is inside in the words the owner would search for | People find the box without opening it |

5. RULES
Content
- L-1. A label MUST name the contents in one short line.
- L-2. A label SHOULD show the year the box was packed.

6. CHECKLIST
[ ] C-01 Every label names its contents in one short line
[ ] C-02 Every label shows the year it was packed

7. EXAMPLE AND DRY RUN
The first draft had the rule "a label must be clear". It could not be checked, so it became L-1: one short line naming the contents.
```

**What the dry run found.** A rule such as "a label must be clear" could not be answered yes or no, which is what F-10 is for. The fix was to name what the check looks at (one short line, naming the contents).

## 9. References

Where a rule comes from, so you can check it and disagree with it.

- **RFC 2119 and RFC 8174**: the meaning of MUST, SHOULD and MAY (and why they are capitals). https://www.rfc-editor.org/rfc/rfc2119
- **Semantic Versioning**: the idea behind raising a minor or a major version (F-23). https://semver.org/
- **Keep a Changelog**: a format for a changes list (F-24). https://keepachangelog.com/
- **The existing specs on this site** (the Table Spec, REST API Spec, Kepty Spec and Link Tool Spec): the source of this format, and its first test.

Where a spec departs from a standard it says so, in its decisions table. Standards change, so check the current version before you rely on one.

<!-- LATER: (1) a page check that lists the specs and their versions on one page; (2) a rule for a spec that depends on another (the REST API Spec builds on the Table Spec); (3) a rule for translating a spec; (4) bring the Table Spec, REST API Spec and Kepty Spec into the section order of F-5. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-12 | First draft. A `personal` spec is titled "<Site or tool>: <Subject>" (F-3). Written from the four specs already on this site: their shared structure, and what each did differently. 10 principles, 28 rules, a 23-item checklist and a skeleton. |
