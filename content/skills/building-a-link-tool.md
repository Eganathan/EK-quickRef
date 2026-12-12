---
outputs: ["HTML", "Markdown", "Skill"]
title: "Building a Link Tool"
name: building-a-link-tool
date: 2026-12-10T00:00:00Z
draft: false
description: "How to build a link tool: a small online tool (a calculator, chart maker, converter or viewer) whose whole input is in its address, so people can edit it and agents can fill it from a link. 10 steps with a check at each, using the Link Tool Spec for the rules."
skill_description: "Add a new small web tool, or improve an existing one, so that a person can edit it and watch the result change and an AI agent can fill it from a link. Use when the user asks to build, add, review or improve a calculator, chart maker, converter, checker or viewer on a tools site: state who uses it and what modes it has, write the data and the pure logic, give it a sample for every mode and examples that pass and fail, make every list-like input a row editor with undo, choose the result view, lay out the page with the input first, make it work on a phone and by keyboard, write the article in the fixed order, and register and test it. Every step has an output to write down and a guard to pass before moving on."
aliases: ["/skills/writing-a-tool/"]
categories: ["skills"]
tags: ["skill", "tools", "ux", "interactive", "spec", "design", "testing"]
---

## Overview

This guide walks you through adding **one small online tool**, from the first sentence of what it is for to a tested page. You go through 10 short steps and finish with a tool that a person can *edit and watch*, an agent can *fill from a link*, and the project's tests can *run*. The rules live in the [Link Tool Spec](/specs/link-tool-spec/), and the checklist at its end is your final check. **The spec is the reference; this skill is the order of work.**

**Use it** when you add a tool, or when a tool you have feels tedious to use. **Use [High-Level Design](/skills/high-level-design/) first** if you are still deciding whether the thing should exist, and **[Technical Writing](/skills/technical-writing/)** for a long article around the tool.

Every step has three parts:

- **Do**: what to do.
- **Output**: what to write down or build.
- **Guard**: a check. If it fails, do not go on. Go back to the step it names.

The steps, in order: 0 Frame, 1 Contract, 2 Samples, 3 Logic, 4 Editing, 5 Result, 6 Page, 7 Phone and access, 8 Test, 9 Register and record.

Two steps are where tools most often fall short: **Samples** (a mode nobody can see is a mode nobody uses) and **Editing** (a person who has to learn the tool's own syntax before trying anything leaves).

## Before You Begin

- Know the job: what someone changes, and what they watch change.
- Open the [Link Tool Spec](/specs/link-tool-spec/) beside you. It has the numbered rules (S-…) and the checklist (C-…) used below.
- Be able to run the project's tests and to open the page on a phone width.

## The Steps

### 0. Frame

*What is this tool for, and who edits it?*

- Write the job as one sentence: **when** someone has `<this>`, they use it to see `<that>`.
- Write a **Use it** and a **Skip it** line. Say which other tool is better for the Skip case.
- List the **modes**: every type, style, direction or preset the tool can work in.

**Output:** the sentence, the Use and Skip lines, and the list of modes.
**Guard:** if you cannot say what a person changes and what they watch change, it is not a tool yet. Go back to the idea.

### 1. Contract

*What goes in, and what comes out?*

- List the inputs: a name, a label, a type, and a one-line hint with an example for each (S-11).
- Name the **main input** (S-12), and decide which inputs are optional.
- Write the result's shape: `ok`, `summary`, `matches`, `notes`, `slots` and the `view` (S-3).
- Decide the limits: the most rows and characters, and what happens past them (S-7).

**Output:** an inputs table and the result's shape.
**Guard:** every input can be set from the link (S-8). An input that cannot is a different kind of tool.

### 2. Samples

*What will a visitor see first, in every mode?*

- Write one working example for the main case (S-20).
- Write **one sample for every mode** from step 0, each with a label and a one-line note (S-21).
- Write at least one example that **fails**, and what it should say (S-22).
- Use invented data only (S-23).

**Output:** a samples table (mode, label, link, expected result) and the failing examples.
**Guard:** a mode with no sample is not finished. The barcode tool shipped with seven types and one sample, and most types were never seen.

### 3. Logic

*How does the answer get worked out?*

- Write one function, `run(data, input, host)`, in one file with no imports (S-1, S-2). It is pure: the same input always gives the same result.
- Be forgiving: read pasted lists, bullets, different case, `1,000`, `40%` and `10^5` (S-10).
- Never throw. Bad input gives `ok: false` and a sentence that says what to fix (S-4).
- List what you adjusted in `notes` (S-5), and cut past the limits with a note (S-7).

**Output:** the logic file, and the examples running against it.
**Guard:** every example and sample from step 2 gives the result written next to it. Run them now, not at the end.

### 4. Editing

*Can a person change it without learning a syntax?*

- Make every list-like input a **row editor**: add a row, remove a row, edit the cells, with the text one click away (S-14).
- Make a cell with fixed answers a **choice**, not free text (S-16). If the columns come from the data, show their names above every cell (S-17).
- Give it **Undo**, **Reset to example** and **Clear** (S-18).
- Check the **round trip**: add a row and remove it, and the result must not change; opening the editor must not rewrite a line you did not touch (S-15).

**Output:** the editor definition, and a round-trip check on the real page.
**Guard:** a person can get from the opening example to their own data without typing the tool's syntax by hand.

### 5. Result

*What does the answer look like, and how is it shared?*

- Pick the **view** that draws it: a table, bars, a diagram, a list. Reuse one that exists; add a new one only with its text copy (S-24).
- Write the `summary` as a plain sentence a screen reader can use (S-25).
- Say problems in words, not only colour (S-27).
- Make sure a result can be shared as a link, an image and a data file (S-26).

**Output:** the view choice, the summary wording, and how problems are shown.
**Guard:** read the result with the colours turned off. If a problem is no longer clear, add words.

### 6. Page

*Where does everything go?*

- Give the tool **two pages** (S-29): its own page, with the properties, a sample card (Edit, Preview, Copy; several samples in one dropdown, S-47) and the article; and a playground with the input open beside the result, one column on a phone.
- Write the article in the fixed order (S-30): what it is for with a Skip line, what it checks or how it works, Inputs, From the command line, For agents. The samples live in the card, not in a list.
- Put related tools and related topics at the bottom of the tool's own page (S-48), and make links from before the playground existed open it (S-46).
- Use plain names on controls, and a title on any jargon (S-31).
- Make sure the article is complete without scripts (S-32).

**Output:** the article, the page front matter that turns on the layout, and the playground stub.
**Guard:** open both pages. The tool's own page must show a sample already drawn with its three actions, and Edit must open the playground with that sample.

### 7. Phone and access

*Does it work with a thumb and with a keyboard?*

- Open it at **390 px** wide. Nothing may scroll sideways, and a wide result scrolls inside its own box (S-28, S-33).
- Use the keyboard only: every control reachable, the focus visible, every field named (S-34).
- Check contrast in every theme (S-35) and the size of touch targets (S-36).

**Output:** a short note of what you checked and at which width.
**Guard:** a sideways scroll on a phone is a bug. Find the element that is too wide before moving on.

### 8. Test

*Will the next change keep it working?*

- The examples and samples run in the project's tests (S-41).
- Add a test for anything that was hard to get right (a tricky input, a limit, a round trip).
- If the tool can sit inside a report, check its entry in the report's list (S-42).

**Output:** passing tests, with the failing example among them.
**Guard:** break the logic on purpose and check a test fails. A test that cannot fail proves nothing.

### 9. Register and record

*Can anyone, human or agent, find it, and can you tell what changed?*

- Add it to the registry, the agent picker and the site's README list (S-43).
- Check the old links still work if you changed how an input is read (S-44).
- Fill the skeleton in the spec for this tool, run the **checklist** (C-01 to C-30), and write down each box you left unticked and why.
- Add a line to the changes list (S-45).

**Output:** the filled skeleton, the checklist with gaps explained, and the changes line.
**Guard:** an unticked box with no reason is a gap you have not looked at.

## One-Page Tool Template

```text
Tool:           <name>        Job: when <this>, use it to see <that>
Use it / Skip:  <one line each, and the better tool for Skip>
Modes:          <every type, style, direction or preset>
Inputs:         <name | label | type | hint with example> ... main input: <name>
Limits:         <rows, characters, what happens past them>
Result:         <view type> | summary: <sentence> | problems said in words: <yes>
Samples:        <one for every mode: label | note | link | expected result>
Fails:          <input | expected summary>
Editing:        <row editor columns | choices | undo, reset, clear>
Page:           input open beside the result, tool before article, article in the fixed order
Checked:        phone 390 px <ok>, keyboard <ok>, contrast <ok>, round trip <ok>
Registered:     registry <yes> picker <yes> README <yes> report list <yes or n/a>
Checklist gaps: <box and why>
```

## Worked Example: A Decision Table

```text
0 Frame        When an outcome depends on several yes/no conditions, use it to see that every combination is decided.
               Skip it: scoring options (use the decision matrix). One mode.
1 Contract     rows (list): first line names the conditions and the outcome; then Y | N | - | Outcome. Limits: 6 conditions, 80 rules.
2 Samples      "Can we ship it?" (4 rules, 3 conditions). Fails: one line only; a rule with "maybe".
3 Logic        Missing combinations and rules that disagree are flagged; "-" means either. A leading "-" must not be read as a bullet.
4 Editing      Row editor: the header row, then Yes/No/Either choices under each condition's name, "Add a rule", "Add a condition".
5 Result       A table. Flagged rows say "Needs a decision" in words.
6 Page         Own page with a sample card and its three actions; a playground with the input on the left, result on the right.
7 Phone        Found a 44 px sideways scroll: a screen-reader-only line outside its box. Fixed.
8 Test         The examples run, one fails on purpose; a real-browser round trip.
9 Register     Registry, agent picker, README, report list. Checklist: all ticked.
```

## Which Steps Matter Most

| Kind of tool | Lean on | Notes |
|---|---|---|
| A calculator with a few fields | Steps 3, 5, 7 | Forgiving numbers, a clear sentence, a phone layout |
| A list-based tool (rows of items) | Steps 2, 4 | The row editor and the round trip decide whether people use it |
| A tool with several types or styles | Step 2 | One sample per mode, each tested |
| A tool that draws a diagram or chart | Steps 5, 7 | A text summary and a result that scrolls inside its box |
| A tool that looks something up online | Steps 1, 6 | Flag the network, say so on the page, send only on a button (S-37) |

## If an AI Agent Runs This Skill

This section is written for AI agents. People can skip it.

- Ask what the tool is for and what its modes are. If you cannot ask, write your assumptions at the top and mark each one.
- Read the [Link Tool Spec](/specs/link-tool-spec/) and use its rule numbers when you explain a choice.
- Show each step's Output briefly, so the user sees the reasoning and can correct it early.
- Never invent a mode, a limit or an existing tool. Say "unknown" and how to find out.
- Use invented data in every sample. Never put a real name, key, address or account in one.
- Do not push or publish. Preview on the local site and ask first.
- Check the page in a real browser at phone width. Do not say "works on a phone" from the code alone.
- Report each checklist box you could not tick, with the reason.
- If a guard fails and you cannot recover, stop and report where and why.

## Quick Reference

| Step | Output | Guard |
|---|---|---|
| 0 Frame | Job, Use and Skip lines, modes | No change-and-watch: not a tool |
| 1 Contract | Inputs table, result shape, limits | Every input settable from the link |
| 2 Samples | One sample per mode, failing examples | A mode with no sample is unfinished |
| 3 Logic | One pure file, examples passing | Never throws; examples pass now |
| 4 Editing | Row editor, choices, undo, round trip | A person can start without learning the syntax |
| 5 Result | View, summary, problems in words | Still clear with colour off |
| 6 Page | Two pages, fixed article order, sample card | Edit opens the playground with the sample |
| 7 Phone and access | Checks at 390 px, keyboard, contrast | No sideways scroll |
| 8 Test | Passing tests, one that fails on purpose | A test that cannot fail proves nothing |
| 9 Register and record | Filled skeleton, checklist, changes line | No unticked box without a reason |

## See Also

- [Link Tool Spec](/specs/link-tool-spec/) - the numbered rules, decisions, checklist and skeleton used in these steps
- [Test Strategy](/skills/test-strategy/) - planning the tests in step 8
- [API Design](/skills/api-design/) - for a tool that also needs an API
- [Technical Writing](/skills/technical-writing/) - for the article around the tool
- [Tools](https://tools.eknath.dev/) - the site these rules came from
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) - the accessibility criteria behind step 7
