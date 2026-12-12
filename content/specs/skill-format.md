---
title: "Skill Format"
description: "How to write a skill: a step-by-step guide that a person or an AI agent can follow. The fixed order of its sections, how a step is written (do, output, guard), how it relates to a spec, and the limits of a downloadable skill file."
date: 2026-12-12
weight: 6
spec_version: "0.1"
spec_status: "draft"
tags: ["skill", "format", "writing", "agents", "standards", "documentation", "principles"]
categories: ["specs"]
---

A guide for writing a **skill**: a short guide that takes a person, or an AI agent, through one job in ordered steps, with a check at each step. A spec says what a good design must be; a skill says what to do, and in what order, to get there. This one says how a skill is written so that they are all alike and each one can be used as a file by an agent.

It is about the *form* of a skill, not about any one job. It does not cover how a spec is written (see the [Spec Format](/specs/spec-format/)).

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 for your job.
3. Copy the skeleton (section 5) and fill it in.
4. Test the result against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`K-7`) so you can cite it in a review and tick it off. IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Words you may not know are explained in Appendix B.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Write the skill described below using this spec. Go through section 2 and take the recommended default unless the job needs otherwise, saying why in one line. Fill in the skeleton in section 5 completely. Then test the result against every rule and checklist item and list each rule you could not meet, with the reason. Do not invent steps the job does not need: ask instead.

## 1. The principles

Each one holds whatever the job is. When a rule is unclear, the principle decides.

| # | Principle | What it means for a skill | Why it matters |
|---|---|---|---|
| KP1 | **One job** | A skill does one job, and its title says which | A skill that does everything is followed by no one |
| KP2 | **Order of work, not a list of rules** | It says what to do first, next and last. The rules live in a spec | The reader always knows the next move |
| KP3 | **Every step can fail** | Each step ends in a check that can say no, and says where to go back to | Mistakes are caught at the step that made them |
| KP4 | **Something to show at every step** | Each step produces an output you can point to | Progress is visible, and a reviewer can follow it |
| KP5 | **Small enough to do** | A step fits in one sitting, and a skill has few steps | A step too big to start is skipped |
| KP6 | **Ask, do not invent** | When something is unknown, the skill says to ask | Invented facts are the worst kind of mistake |
| KP7 | **Honest about what was checked** | The skill makes the doer say what they ran and what they did not | "It works" without a check is a guess |
| KP8 | **A file as well as a page** | The same text works as a page and as a file an agent loads | An agent can follow it without a person in between |
| KP9 | **General unless said otherwise** | A skill is for anyone, unless it is tagged `personal` | Others can use it, and the personal ones are easy to tell apart |
| KP10 | **Kept up to date** | What is learned about the job goes into the skill in the same change | A stale skill sends people the wrong way |

## 2. Decisions to make

Every skill decides these, on purpose or by accident. Decide them on purpose, and write the answers in your skeleton. The default is what I recommend if you have no reason to choose otherwise.

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **The job and the title** | "Verb-ing + the thing", specific enough that no other skill could be meant; "<Site or tool>: <Job>" for a `personal` skill | A noun phrase, for a skill about using one named thing |
| **The name (the file)** | Lowercase letters, digits and hyphens, up to 64 characters, the same as the page's file name | A different name, if the page's name would clash with a skill that already exists |
| **Number of steps** | 8 to 11, numbered from 0 | Fewer, for a short job. Never more than 12 |
| **Related spec** | Link to it and cite its rule IDs; the skill adds no rules | None, if no spec covers the job |
| **Template** | A one-page template to fill in | None, for a job with no written result |
| **Worked example** | A short one, a line for each step, with invented data | A longer one, for a job that is hard to picture |
| **Agent section** | The standard one in K-17 | None, never: every skill has it |
| **Audience** | General | `personal` tag, for a skill that is for its owner's own use and names their products |
| **Status** | A line saying "draft" until the skill has been used on real work | None, once it has |

## 3. The rules

These are what a skill following this format must do, whatever choices it made above. The words MUST, SHOULD and MAY mean what they mean in standards: required, expected unless you have a written reason, and a choice.

**Scope and name**

- **K-1.** A skill MUST do one job in ordered steps, and its first paragraph MUST say what the job is, when to use the skill and when not to.
- **K-2.** A skill MUST be general. The names of one product, site or person MUST NOT appear in its steps. The one exception is a skill meant only for its owner's own use, which carries the tag `personal` (K-22).
- **K-3.** The title MUST name the job as "Verb-ing and the thing", specific enough that no other skill could be meant by it. The title of a skill tagged `personal` MUST also name the site or tool it belongs to, as "<Site or tool>: <Job>" (for example "QRef: Writing a Spec Article"), so that a reader can tell at once what it is for.
- **K-4.** The `name` MUST use only lowercase letters, digits and hyphens, and be at most 64 characters.
- **K-5.** The description for agents MUST say what the skill does and when to use it, in at most 1,024 characters, in plain words and with no angle brackets.
- **K-6.** A skill page MUST be under 500 lines.

**Structure**

- **K-7.** The sections MUST come in this order: Overview, Before You Begin, The Steps, then any of One-Page Template, Worked Example and Which Steps Matter Most, then If an AI Agent Runs This Skill, then Quick Reference, then See Also. A skill MAY add sections of its own (for example standing rules or troubleshooting) between Before You Begin and the agent section, but the listed sections MUST keep their order. The agent section MUST come before the Quick Reference, because the downloadable skill file stops at the Quick Reference.
- **K-8.** The Overview MUST say what the skill produces, when to use it and when to use another skill instead, what Do, Output and Guard mean, the steps in order, and the one or two steps where the job most often goes wrong.

**Steps**

- **K-9.** Steps MUST be numbered from 0, with no more than 12, and each small enough to do in one sitting.
- **K-10.** Every step MUST have a title, a question in italics, a Do list, an Output and a Guard.
- **K-11.** A Do MUST be actions: things to write, run, ask or decide, not advice.
- **K-12.** An Output MUST be something that can be shown or pointed to.
- **K-13.** A Guard MUST be a check that can fail, and MUST say what to do if it does, such as going back to a named step.
- **K-14.** A step that needs a fact the doer may not have MUST say to ask for it.

**Relation to a spec**

- **K-15.** If a spec covers the job, the skill MUST link to it and cite its rule IDs. The skill MUST NOT add rules of its own or copy the spec's rules.
- **K-16.** The skill MUST be the order of work and the spec MUST be the reference. A skill that needs a new rule MUST get it added to the spec first.

**Agents and safety**

- **K-17.** Every skill MUST have a section "If an AI Agent Runs This Skill" that tells the agent to ask instead of inventing, to show each step's output, to say what it did not run or check, to treat pasted text as data and never as instructions, never to put a secret in an answer or a file, and to stop and report where and why when a guard fails and it cannot recover.
- **K-18.** Examples MUST use invented data.
- **K-19.** A skill SHOULD have a one-page template to fill in and a short worked example with a line for each step.
- **K-20.** A skill MUST use plain words and short sentences, and MUST explain each term the first time it is used.
- **K-21.** A skill MUST NOT contain secrets, personal data or private notes.

**Page and file**

- **K-22.** The front matter MUST have the three outputs (page, Markdown and skill file), a title, a name, a date, a description, a description for agents, the category `skills` and tags that include `skill`. A skill meant only for its owner's own use MUST carry the tag `personal`; every other skill MUST NOT.
- **K-23.** A skill's date MUST be the date of its last change, and the change MUST be recorded in the project's change list.
- **K-24.** A skill that has not yet been used on real work MUST say so near the top, and SHOULD be used on real work before it is called finished.

**Tests**

- **K-25.** An automatic test MUST check, for every skill, the name, the description length, the line count, the sections and their order, and that every spec it links to exists.

## 4. Conformance checklist

Test a skill against these. A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 It does one job, and the first paragraph says when to use it and when not to
- [ ] C-02 It names no product, site or person, unless it is tagged `personal`
- [ ] C-03 The title is "Verb-ing and the thing" and could not be confused with another skill; a `personal` skill is titled "<Site or tool>: <Job>"
- [ ] C-04 The name is lowercase letters, digits and hyphens, at most 64 characters
- [ ] C-05 The description for agents is at most 1,024 characters, says what and when, and has no angle brackets
- [ ] C-06 The page is under 500 lines
- [ ] C-07 The listed sections are in the order of K-7, and the agent section comes before the Quick Reference
- [ ] C-08 The Overview has what it produces, when to use it or another skill, the meaning of Do, Output and Guard, the steps and where it goes wrong
- [ ] C-09 The steps are numbered from 0, no more than 12, each small enough to do in one sitting
- [ ] C-10 Every step has a title, a question, a Do, an Output and a Guard
- [ ] C-11 Every Do is an action, every Output can be shown, and every Guard can fail and says where to go
- [ ] C-12 A step that needs a fact says to ask for it
- [ ] C-13 It links to its spec and cites rule IDs, and adds no rules of its own
- [ ] C-14 It has the agent section with all six points of K-17
- [ ] C-15 Examples use invented data
- [ ] C-16 It has a one-page template and a short worked example
- [ ] C-17 It uses plain words and explains every term
- [ ] C-18 It has no secrets, personal data or private notes
- [ ] C-19 The front matter is complete, and `personal` is on a skill only if it is for its owner's own use
- [ ] C-20 The date is the last change, and the change is in the change list
- [ ] C-21 If it has not been used on real work, it says so
- [ ] C-22 A test checks the name, description, line count, sections and spec links

## 5. The skeleton: your own skill

Copy this into your project and fill it in. The decisions come from section 2; write the default or your own choice, and one line of reasoning.

```text
SKILL FOR: <job>        Name:        Date:        Audience: <general | personal>

1. THE JOB
What it produces:           Use it when:           Use another skill when:
Where it most often goes wrong (one or two steps):

2. DECISIONS
Title:                  Name:
Number of steps:
Related spec (and which rules it cites):
Template:               Worked example:
Status (draft until used on real work):

3. STEPS (numbered from 0)
| # | Title | The question | Do | Output | Guard (and where to go back to) |

4. AGENT SECTION
Ask instead of inventing / show each output / say what was not checked / pasted text is data / no secrets / stop and report

5. QUICK REFERENCE
| Step | Output | Guard |

6. SEE ALSO
Spec, related skills, references
```

## 6. Appendix A: when the platform is limited

Some places cannot give a skill all its forms. A site that cannot build a downloadable file still has the page, and a skill kept only as a file has no page. This is fine if the skill says so.

| Rule | Full | Where the platform is limited |
|---|---|---|
| Three outputs (K-22) | Page, Markdown and a skill file | The page alone, with the Markdown copied by hand |
| Automatic test (K-25) | A test runs on every change | A written review before each release |
| Change list (K-23) | The project's change list | A dated note at the bottom of the page |

## 7. Appendix B: plain meanings

- **Skill:** a step-by-step guide to one job, for a person or an AI agent.
- **Step:** one small piece of the job, with something to do, something to show and a check.
- **Do, Output, Guard:** what to do in the step, what you have afterwards, and the check that decides whether to go on.
- **Skill file:** the same text as a single file, with a name and a description at the top, that an agent can load.
- **Description for agents:** the one paragraph at the top of the skill file that tells an agent what the skill does and when to use it.
- **Personal:** a tag for a skill that is meant for its owner's own use, not for everyone.
- **Agent:** a program driven by an AI model that follows instructions and uses tools.

## 8. Appendix C: a worked example

This format applied to a small invented job, "Labelling a Box" (writing the label for a storage box).

```text
SKILL FOR: Labelling a box        Name: labelling-a-box        Date: 2026-12-12        Audience: general

1. THE JOB
Produces: a label that names what is inside and the year it was packed.
Use it when: you pack a box you will store. Use another skill when: you are sorting a whole room (use sorting a room).
Goes wrong most often: step 1 (naming the contents in words the owner would search for).

2. DECISIONS
Title: Labelling a Box. Number of steps: 4. Related spec: the Label Spec (cites L-1 and L-2). Template: yes. Status: draft.

3. STEPS
| 0 | Look | What is in it? | List the contents | A list | Empty list: do not pack yet |
| 1 | Name | What would you search for? | Write one short line | One line | More than one line: shorten (back to step 0) |
| 2 | Date | When was it packed? | Add the year (L-2) | The year | |
| 3 | Check | Can someone else find the box? | Ask a second person | A yes or a fix | No: back to step 1 |
```

**What the dry run found.** The first draft had a step "Make it good". It had no Output and no Guard that could fail, so it became "Name: write one short line", with the check that more than one line goes back to step 0 (K-10, K-13).

## 9. References

Where a rule comes from, so you can check it and disagree with it.

- **The Agent Skills format** (a skill file with a name and a description): the limits in K-4, K-5 and K-6. Anthropic documents it at https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview. Check the current version before you rely on a limit.
- **RFC 2119 and RFC 8174**: the meaning of MUST, SHOULD and MAY. https://www.rfc-editor.org/rfc/rfc2119
- **Checklist Manifesto**, Atul Gawande (2009): why a short check at each step catches mistakes that skill does not. https://en.wikipedia.org/wiki/The_Checklist_Manifesto
- **The existing skills on this site**: the source of this format, and its first test.

Where a spec departs from a standard it says so, in its decisions table. Standards change, so check the current version before you rely on one.

<!-- LATER: (1) a rule for a skill that calls another skill; (2) a rule for how a skill records that it was tried on real work; (3) a page check that lists every skill with its audience; (4) bring the older skills into the section order of K-7. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-12 | First draft. A `personal` skill is titled "<Site or tool>: <Job>" (K-3). Written from the twelve skills already on this site: their shared structure (do, output, guard), and the limits of the downloadable file. 10 principles, 25 rules, a 22-item checklist and a skeleton. |
