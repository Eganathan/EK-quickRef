---
outputs: ["HTML", "Markdown", "Skill"]
title: "Building a Browser Tool"
name: building-a-browser-tool
date: 2026-12-12T00:00:00Z
draft: false
description: "How to build a browser tool: a small online tool that works on a file you choose, entirely on your device, so the file is never uploaded. 10 steps with a check at each, using the Browser Tool Spec for the rules."
skill_description: "Build a small online tool that works on a file the visitor chooses (a photo, a PDF, a document) entirely in the browser, so the file never leaves the device. Use when the user asks to add or review a tool such as an image resizer, a PDF merger or splitter, a metadata remover, a watermark or stamp tool or a QR reader: state the promise and what the tool cannot do, decide whether to write the code or use a pinned open-source library kept on the site, write the logic as plain functions on bytes, handle every file on its own, build the page with the tool first, show progress and limits, test with real files read back by an independent reader, prove that no script can send anything, and record the credits. Every step has an output to write down and a guard to pass before moving on."
categories: ["skills"]
tags: ["skill", "browser-tool", "privacy", "files", "pdf", "images", "testing"]
---

## Overview

This guide walks you through building **one browser tool**: a small online tool that works on a file the visitor chooses and does all of its work on their own device. You go through 10 short steps and finish with a tool that makes one promise, **your file never leaves your device**, and keeps it in a way that a test can check. The rules live in the [Browser Tool Spec](/specs/browser-tool-spec/), and the checklist at its end is your final check. **The spec is the reference; this skill is the order of work.**

**Use it** when you add or review a tool that takes a file: an image resizer, a PDF merger, a metadata remover, a watermark tool, a QR reader. **Use [Building a Link Tool](/skills/building-a-link-tool/) instead** when the whole input is text in the address, and **[Test Strategy](/skills/test-strategy/)** to plan the tests in step 7.

**Status: a draft.** It was written from five browser tools and has not yet been used on a PDF tool built on a library.

Every step has three parts:

- **Do**: what to do.
- **Output**: what to write down or build.
- **Guard**: a check. If it fails, do not go on. Go back to the step it names.

The steps, in order: 0 Frame, 1 The approach, 2 The logic, 3 The files, 4 The page, 5 Time and limits, 6 Access and phone, 7 Test with real files, 8 Prove the promise, 9 Record and publish.

Two steps are where these tools most often go wrong: **The approach** (a library chosen for convenience can break the promise or the licence) and **Test with real files** (a result that looks right can still be a broken file).

## Before You Begin

- Know the job in one sentence and the file types it takes.
- Open the [Browser Tool Spec](/specs/browser-tool-spec/) beside you. It has the numbered rules (B-…) and the checklist (C-…) used below.
- Have real files of each type to test with, including a damaged one, and, for a PDF tool, a program that reads PDFs independently.

## The Steps

### 0. Frame

*What does this tool do, and what does it promise?*

- Write the job as one sentence: **when** someone has `<this kind of file>`, they use it to get `<that>`.
- Write the **promise**, one plain line (B-1, B-2): for example "On your device: nothing is uploaded".
- Write what the tool **cannot do**: the formats and sizes it will not handle (B-11).
- Write a **Use it** and a **Skip it** line, and name the better tool for the Skip case.

**Output:** the sentence, the promise line, the cannot-do list and the Use and Skip lines.
**Guard:** if you cannot say what it cannot do, you have not finished thinking about it. Go back and ask what a visitor will try that will not work.

### 1. The approach

*Write the code, or use a library?*

- For a small job (pictures, metadata, a small PDF written from scratch) write the code yourself.
- For a large and risky job (reading and rewriting existing PDFs, drawing PDF pages) a **pinned open-source library** is allowed (B-5), only if all of these hold: its licence allows it, it is copied into your own site, the version is pinned, and it is loaded only by the tools that need it and only when needed.
- Never load code, fonts or images from another site at run time (B-6).
- Add the library to the **credits**: name, version, licence, source and size (B-7).

**Output:** the choice, and for a library its credits entry.
**Guard:** if the page would fetch anything from another address at run time, redesign it so that it does not.

### 2. The logic

*What is the work, as plain functions on bytes?*

- Write the work as **plain functions** that take bytes and options and return bytes and a report, in a module **separate from the page** (B-21).
- Make no network call and touch no page element in this module.
- Return what was found, what changed and the sizes, so the page can show them (B-13).
- Never change the original: always return a new file (B-14).

**Output:** the logic module, runnable in Node.
**Guard:** run it on a real file with no browser. If it needs the page to run, it is not separate yet.

### 3. The files

*What happens with many files, and with a bad one?*

- Handle each file on its own and report on it on its own (B-12).
- For a bad or unsupported file, write a message that says which file and what to do (B-15). The other files still run.
- Name each result from the original with a suffix, and offer Download all for a batch (B-13).
- Release temporary data: object addresses, canvases, buffers (B-18).

**Output:** the per-file handling, the messages and the naming rule.
**Guard:** put a good file, a damaged file and an empty file in one batch. The good one must still come out.

### 4. The page

*What does a visitor see first?*

- Put the **promise and the title** first, then the **work surface**: a drop zone that is also a keyboard-operable file chooser, the files, the options and the result (B-8, B-9).
- Offer a **sample file** the page makes itself (B-10), so a visitor can see the result before trusting a real file.
- Then write what the tool does and keeps, what it cannot do and how it works.
- Put the promise indicator on the tool's card or link as well (B-2).

**Output:** the page and its article.
**Guard:** open it. Before anything is chosen, can a visitor read the promise and press "try a sample"?

### 5. Time and limits

*What if the file is big?*

- Write the limits: file size, pages or pixels (B-17), and the message past them.
- Show **progress** (a bar and a sentence, announced to screen readers) for any step over about a second, and keep the page usable (B-16). Move heavy work off the main thread.
- Check that nothing about a file ends up in the address or is remembered (B-19). Ask for the camera, the microphone or the clipboard only on a button press, and explain why (B-20).

**Output:** the limits, the progress and the checks on state.
**Guard:** give it a file past the limit. It must say so clearly, not hang.

### 6. Access and phone

*Does it work with a thumb and with a keyboard?*

- Open it at **390 px** wide. Nothing may scroll sideways, and touch targets are large enough (B-24).
- Use the keyboard only: every control reachable, the focus visible, results and errors announced (B-25).
- Check contrast in every theme (B-26).

**Output:** a short note of what you checked and at which width.
**Guard:** a sideways scroll on a phone is a bug. Find the element that is too wide before moving on.

### 7. Test with real files

*Is the result right, and not only plausible?*

- Test each supported type with a real or generated file, a damaged file and an empty input (B-22).
- **Read the output back with a program that did not write it**: a validator, a viewer or a different library (B-23). For a PDF, a tool such as poppler's `pdfinfo` and `pdftotext`; for a picture, a canvas or a decoder.
- Add a test for anything that was hard to get right.

**Output:** passing tests, each with how the result was read back.
**Guard:** break the logic on purpose and check that a test fails. A test that cannot fail proves nothing.

### 8. Prove the promise

*Can the tool send anything?*

- Run the **privacy check**: a test that reads every script of the tool and fails on a network call, an address to load from, or code imported from elsewhere (B-3). Third-party code in its own folder is listed in the credits, not scanned.
- If you can, record network requests while the tool runs on a sample file and check that none are made after the page has loaded (B-3).
- Check the tool still works with the connection off (B-4).

**Output:** the privacy test passing, and the recorded-network result if you ran one.
**Guard:** put a network call in on purpose and check that the test fails. A check that cannot fail is not a check.

### 9. Record and publish

*Can anyone see what it does and what it uses?*

- Fill in the skeleton in the spec for this tool and run the **checklist** (C-01 to C-24). Write down each box you left unticked and why.
- Update the credits for any third-party code, and the project's list of tools.
- Preview it and use it with your own files. Check it again in a second browser.
- Publish it only when the owner has said to.

**Output:** the filled skeleton, the checklist with gaps explained, and the credits.
**Guard:** an unticked box with no reason is a gap you have not looked at.

## One-Page Template

```text
Tool:           <name>        Job: when someone has <file>, they get <that>
Promise:        <the exact line>
Cannot do:      <formats, sizes, features>        Use it / Skip it: <one line each, and the better tool>
Approach:       <own code | library, version, licence, where it lives>
Logic:          <module, functions on bytes, runs in Node, never changes the original>
Files:          <per file: report, message for a bad file, result name, Download all>
Page:           promise and title, drop zone and chooser, sample file, files, options, then the explanation
Limits:         <size, pages, pixels> and the message past them
Progress:       <bar and sentence for steps over a second>
Checked:        phone 390 px <ok>, keyboard <ok>, contrast <ok>
Tests:          <each type, a damaged file, an empty input> read back by <program>
Privacy check:  <test passing> <network recorded, none after load>
Credits:        <third-party code with version and licence, or none>
Checklist gaps: <box and why>
```

## Worked Example: Remove Location Data

```text
0 Frame        When someone has a photo, they get a copy without where it was taken. Promise: "On your device: nothing is
               uploaded". Cannot do: HEIC and WebP (it says to convert them). Skip it: if the picture itself shows something private.
1 Approach     Own code: the job is small. No library.
2 Logic        Functions on bytes in their own module, run in Node on a generated photo. The original is never changed.
3 Files        Each photo on its own row; a cut-short file says so; a batch with one bad photo still cleans the others.
4 Page         Promise and title, drop zone, "try a sample" (a tiny photo with a made-up location), then the explanation.
5 Limits       No progress needed (instant); HEIC and WebP refused with a message.
6 Phone        390 px: no sideways scroll; the drop zone is also a button.
7 Test         A JPEG with a GPS block, a PNG with text chunks, a cut-short file; read back with the same parser and a canvas.
               Found while testing: removing every block also removed the photo's rotation, so it now keeps that.
8 Prove        A test scans the scripts: no network call, no address, no outside import. Breaking it on purpose made it fail.
9 Record       Checklist run; no third-party code to credit; previewed with a real photo before publishing.
```

## Which Steps Matter Most

| Kind of tool | Lean on | Notes |
|---|---|---|
| Pictures (resize, crop, convert, watermark) | Steps 2, 3, 7 | The browser draws the picture; check the saved file and the rotation |
| PDFs written from nothing (text or pictures to PDF) | Steps 2, 7 | Read the file back with a real PDF reader |
| PDFs read and rewritten (merge, split, rotate, stamp) | Steps 1, 5, 7, 8 | A library, its credits, big files, and a read-back by another program |
| A tool that uses the camera or clipboard | Steps 0, 5 | Ask on a button, and say why |
| A tool for sensitive files | Steps 0, 8 | The promise, and a test that proves it |

## If an AI Agent Runs This Skill

This section is written for AI agents. People can skip it.

- Ask what the job is, which file types it takes and what it must not do. If you cannot ask, write your assumptions at the top and mark each one.
- Show each step's Output briefly, so the user sees the reasoning and can correct it early.
- **Never add code that sends a file or anything made from it anywhere, and never load code from another site.** If a library is needed, keep it on the site, pin it and list it, and ask first.
- Test with generated files, never with a real person's file, and say what you ran and what you did not. Do not say a tool works on a phone or in another browser unless you ran it there.
- Never put a real person's photo, file or data in a test or an example.
- Do not publish. Preview it and ask the owner first.
- If a guard fails and you cannot recover, stop and report where and why.

## Quick Reference

| Step | Output | Guard |
|---|---|---|
| 0 Frame | Job, promise line, cannot-do list | If you cannot say what it cannot do, think again |
| 1 The approach | Own code or a pinned library, with credits | Nothing fetched from another address at run time |
| 2 The logic | Plain functions on bytes, runnable in Node | It runs without the page |
| 3 The files | Per-file handling, messages, names | A bad file does not stop the rest |
| 4 The page | Promise first, drop zone, sample file | A visitor can read the promise and try a sample |
| 5 Time and limits | Limits, progress, state checks | A file past the limit says so, not hangs |
| 6 Access and phone | Checks at 390 px, keyboard, contrast | No sideways scroll |
| 7 Test with real files | Passing tests, read back by another program | A test that cannot fail proves nothing |
| 8 Prove the promise | The privacy test passing | A check that cannot fail is not a check |
| 9 Record and publish | Filled skeleton, checklist, credits | No unticked box without a reason |

## See Also

- [Browser Tool Spec](/specs/browser-tool-spec/) - the numbered rules, decisions, checklist and skeleton used in these steps
- [Building a Link Tool](/skills/building-a-link-tool/) and the [Link Tool Spec](/specs/link-tool-spec/) - the other kind of tool, whose input is text in the address
- [Test Strategy](/skills/test-strategy/) - planning the tests in step 7
- [Code Review](/skills/code-review/) - reviewing the code that handles people's files
- [Writing a Spec or a Skill](/skills/writing-a-spec-or-skill/) - how this pair was made
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) - the accessibility criteria behind step 6
