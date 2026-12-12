---
outputs: ["HTML", "Markdown", "Skill"]
title: "Writing a Spec or a Skill"
name: writing-a-spec-or-skill
date: 2026-12-12T00:00:00Z
draft: false
description: "How to write a new spec (rules to check a design against) or a new skill (steps to follow), decide which one you need, try it on a real case, test it and keep it up to date: 10 steps with a check at each."
skill_description: "Write a new spec, a new skill or both, for any subject. Use when the user asks to document how something should be designed or done so that others and AI agents can follow it: decide whether the subject needs rules to check (a spec), steps to follow (a skill) or both, decide who it is for, gather real cases first, write principles and decisions, write rules that can be answered yes or no, turn them into a checklist and a skeleton or a set of steps with an output and a guard, fill it in for a real case to find the gaps, add the tests, publish it as a draft with a changes list, and keep it up to date as you learn. Every step has an output to write down and a guard to pass before moving on."
categories: ["skills"]
tags: ["skill", "spec", "writing", "standards", "documentation", "format"]
---

## Overview

This guide takes you through writing **one new standard**: a spec, a skill, or both. A **spec** is rules that a design can be checked against. A **skill** is steps, in order, with a check at each. You go through 10 short steps and finish with a draft that has been tried on a real case, has a test, and says how much to trust it.

The forms themselves are defined in two specs: the [Spec Format](/specs/spec-format/) and the [Skill Format](/specs/skill-format/). **The formats are the reference; this skill is the order of work.** It cites their rules by ID and adds none of its own.

**Use it** whenever you want to write down how something should be done so that other people, and AI agents, can follow it. **Use [Technical Writing](/skills/technical-writing/) instead** for an article that explains something, and a cheatsheet for a list of commands.

**Status: a draft.** It was written from how the specs and skills on this site were made, and it has been used on a few of them.

Every step has three parts:

- **Do**: what to do.
- **Output**: what you have afterwards.
- **Guard**: a check. If it fails, do not go on. Go back to the step it names.

The steps, in order: 0 Choose the form, 1 Choose the audience, 2 Gather real cases, 3 Principles and decisions, 4 Rules or steps, 5 Checklist, skeleton and template, 6 Dry run, 7 Test, 8 Publish as a draft, 9 Keep it up to date.

Two steps are where this job most often goes wrong: **Gather real cases** (a standard written from nothing is a guess) and **Dry run** (the gaps only show when you fill it in).

## Before You Begin

- Know the subject in one sentence, and who will use the result.
- Be able to read the specs and skills that already exist, so that you do not write a second one for the same thing.
- Have a way to run the tests for the pages and to preview them before they are published.

## The Steps

### 0. Choose the form

*What does this subject need: rules, steps, or both?*

- Ask: is there a **design** that others will make and that you want to check? That is a spec.
- Ask: is there a **process** that someone, or an agent, has to carry out, in an order? That is a skill.
- Many subjects need both: the spec says what a good design is, the skill says how to get there (Spec Format, F-28).
- If it is a list of commands or facts to look up, it is a cheatsheet, not either of these.
- Say the subject in one sentence. If you need "and", it is two subjects (F-1, K-1): split it.

**Output:** the form (spec, skill, both or neither) and the one-sentence subject.
**Guard:** if the subject needs "and", split it before going on.

### 1. Choose the audience

*Is it for everyone, or only for you?*

- By default a standard is **general**: it names no product, site or person in its rules or steps (F-2, K-2).
- If it is meant only for your own use, tag it `personal` (F-22, K-22). It may then name your own things.
- Say it in the first paragraph, so a reader knows at once.

**Output:** the audience, and the tag if it is personal.
**Guard:** a general standard that names one product in its rules is not general. Move the product into an example.

### 2. Gather real cases

*What has actually been done, and what went wrong?*

- Find two or three real cases of the subject: things that were built or done, good and bad.
- Read what already exists, here and elsewhere. Note what to reuse and where you disagree.
- List the things that went wrong. Each one is a candidate for a rule or a guard.
- If there are no real cases, do the thing once by hand first.

**Output:** a list of real cases, what each did well, and what went wrong.
**Guard:** a standard written with no real case behind it is a guess. Do the work once before you write rules about it.

### 3. Principles and decisions

*What is always true, and what is the reader free to choose?*

- For a spec: write up to 12 **principles**, each with what it means and why it matters (F-6). Then a **decisions table** with a recommended default for every choice a rule will depend on (F-7).
- For a skill: write the **job** in a sentence, what it produces, and the one or two steps where it goes wrong (K-8). Then the decisions: title, name, number of steps, related spec, template (Skill Format, section 2).
- Take the principles from the things that went wrong in step 2.

**Output:** the principles and decisions, or the job and its decisions.
**Guard:** each principle has a "why". A principle with no reason is an opinion.

### 4. Rules or steps

*What exactly must be true, or done?*

- For a spec: write **rules**, one requirement each, with MUST, SHOULD or MAY, grouped under short headings, numbered in order and never reused (F-8 to F-13). Each rule must be checkable: someone can say yes or no by looking (F-10).
- For a skill: write **steps** numbered from 0, no more than 12, each with a question, a Do, an Output and a Guard that can fail and says where to go back (K-9 to K-14).
- If a spec exists for the subject, a skill cites its rule IDs and adds no rules (K-15, K-16).

**Output:** the rules, or the steps.
**Guard:** read each rule or guard and ask "how would I check this?". If you cannot say, rewrite it as a number or a test.

### 5. Checklist, skeleton and template

*How will someone use it on their own work?*

- For a spec: a **checklist** of yes-or-no tests numbered from C-01, covering the MUST rules (F-14, F-15), and a **skeleton** to fill in (F-16).
- For a skill: a one-page **template**, a short **worked example** with a line for each step, a "which steps matter most" table, and the **agent section** (K-17, K-19).
- Use invented data in every example (F-18, K-18).

**Output:** the checklist and skeleton, or the template, example and agent section.
**Guard:** a MUST rule with no checklist item, or a step with no line in the example, is a gap. Fill it or write down why.

### 6. Dry run

*Does it hold up when someone uses it?*

- Fill in the skeleton, or follow the steps, for one real case from step 2. Write down every place it was unclear, missing or wrong.
- Fix the standard for each one, and write what the dry run found and what changed (F-17).
- If you can, ask a second person, or an AI agent with no other context, to try it and watch where they stop.

**Output:** a dry-run note: what it found and what changed.
**Guard:** a dry run that found nothing was not a real one. Try a harder case.

### 7. Test

*Will it stay in the shape it is meant to have?*

- Add or run the automatic checks for the form: rule and checklist numbering, required front matter, every cited ID exists (F-27), and for a skill the name, description length, line count, sections and steps (K-25).
- Check the limits of the downloadable skill file (K-4 to K-6).
- Check every link and every rule ID that you mention.

**Output:** passing tests.
**Guard:** break something on purpose (a skipped rule number) and check that a test fails. A test that cannot fail proves nothing.

### 8. Publish as a draft

*How much should a reader trust it?*

- Give it a **0.x version** and the status **draft**, with a **changes table** that says what it is and what it was built from (F-22 to F-24).
- Add a line near the top if a skill has not yet been used on real work (K-24).
- Preview it, and ask the owner before it goes live.
- Add it to your project's list of standards, with its version, so that anyone who joins can find it.

**Output:** a draft with a version, a status and a changes row, previewed.
**Guard:** it is not published until the owner has seen it. A draft is allowed to be incomplete, but not to look finished.

### 9. Keep it up to date

*What happens when you learn something new?*

- Whenever real use finds a gap or a mistake, **change the standard in the same piece of work** that found it. Do not work around it and leave the standard wrong.
- Add a row to the changes table, raise the version when a rule is added or changed (F-23), and keep every rule ID in place (F-13).
- Move a spec to `stable` only after a real project has followed it and the owner has signed it off.
- Look back at each standard now and then: is it still true, still used, still the right size?

**Output:** the standard changed, with a changes row and a version.
**Guard:** a standard that is behind the practice is worse than none. If you worked around it, fix it now.

## One-Page Template

```text
Subject:        <one sentence, no "and">        Form: <spec | skill | both>
Audience:       <general | personal>
Real cases:     <two or three, with what went wrong>
Principles:     <each with why>   Decisions: <with defaults>      (spec)
Job and steps:  <job, produces, steps from 0, output and guard for each>   (skill)
Rules:          <one requirement each, checkable, numbered, never reused>
Checklist:      <yes-or-no tests, C-01 onwards>
Skeleton or template:   <to be filled in by the reader>
Dry run:        <what it found and what changed>
Tests:          <numbering, front matter, limits, links>
Published:      <version, status, changes row, previewed, owner has seen it>
Kept up to date by: <who changes it, and when>
```

## Worked Example: Writing a Spec for Labelling Boxes

An invented subject.

```text
0 Form         Rules to check a label against, and a way to do it: both. Subject: the text on a storage box label.
1 Audience     General.
2 Real cases   Three boxes: "stuff" (not findable), "Kitchen - baking tins, 2024" (found in seconds), "misc" (wrong year).
3 Principles   Findable (a label names the contents in words you would search for), with the reason.
4 Rules        L-1 names the contents in one short line (checkable); L-2 shows the year packed.
5 Checklist    C-01 and C-02, one for each rule. A skeleton to fill in for a room.
6 Dry run      "Clear label" could not be checked, so it became "one short line naming the contents".
7 Test         Numbering checked; a skipped rule number made the test fail.
8 Publish      0.1 draft, a changes row, previewed. The owner saw it.
9 Keep it up   A year later a box said "winter things". The rule now says what counts as a name for the contents. Version 0.2.
```

## Which Steps Matter Most

| What you are writing | Lean on | Notes |
|---|---|---|
| A spec for a new kind of design | Steps 2, 4, 6 | Real cases, rules that can be checked, a dry run |
| A skill for a job someone repeats | Steps 4, 5, 6 | Small steps, guards that can fail, a real run-through |
| A spec and a skill for the same subject | Steps 0, 4 | Rules in the spec, order of work in the skill, nothing repeated |
| Updating an existing standard | Steps 7, 9 | Keep every ID, add a changes row, raise the version |
| A personal standard for your own use | Step 1 | The `personal` tag, and no pretending it is general |

## If an AI Agent Runs This Skill

This section is written for AI agents. People can skip it.

- Ask what the subject is, who it is for, and what real cases exist. If you cannot ask, write your assumptions at the top and mark each one. Do not invent a requirement or a case.
- Read the existing specs and skills first, and say what you reused and what you left out.
- Show each step's Output briefly, so the owner sees the reasoning and can correct it early.
- Say what you ran and what you did not. A dry run you did not do is not a dry run.
- Never put a secret, a key or private information in a spec or a skill. Use invented data in examples.
- Do not publish. Preview it and ask the owner first.
- If a guard fails and you cannot recover, stop and report where and why.

## Quick Reference

| Step | Output | Guard |
|---|---|---|
| 0 Choose the form | Spec, skill, both or neither; one subject | "And" in the subject: split it |
| 1 Choose the audience | General, or `personal` | A general standard names no product in its rules |
| 2 Gather real cases | Cases, and what went wrong | No real case: do it once by hand first |
| 3 Principles and decisions | Principles with reasons, decisions with defaults | A principle with no reason is an opinion |
| 4 Rules or steps | Checkable rules, or steps with guards | Can you say how to check it? |
| 5 Checklist, skeleton, template | Checklist and skeleton, or template and example | Every MUST rule or step is covered |
| 6 Dry run | What it found and what changed | A dry run that finds nothing was not real |
| 7 Test | Passing tests | A test that cannot fail proves nothing |
| 8 Publish as a draft | Version, status, changes row, previewed | Not live until the owner has seen it |
| 9 Keep it up to date | Changed in the same work, with a version | Never work around a wrong standard |

## See Also

- [Spec Format](/specs/spec-format/) - the form of a spec, with the rules cited in these steps
- [Skill Format](/specs/skill-format/) - the form of a skill
- [Link Tool Spec](/specs/link-tool-spec/) and [Building a Link Tool](/skills/building-a-link-tool/) - a spec and its skill, as an example of the pair
- [Technical Writing](/skills/technical-writing/) - for an article that explains something
- [Problem Solving](/skills/problem-solving/) - for the hard part of any of these steps
