---
title: "Browser Tool Spec"
description: "How to design a browser tool: a small online tool that works on a file you choose (a photo, a PDF, a document) entirely on your device, so the file is never uploaded. Principles, decisions, numbered rules, a checklist and a skeleton."
date: 2026-12-12
weight: 9
spec_version: "0.1"
spec_status: "draft"
tags: ["browser-tool", "tool", "privacy", "files", "pdf", "images", "spec", "principles", "accessibility"]
categories: ["specs"]
---

A guide for designing a **browser tool**: a small online tool that works on a file the visitor chooses (a photo, a PDF, a document) and does all of the work on their own device, so the file is never uploaded. Examples: removing the hidden details from a photo, putting pictures into a PDF, merging PDFs, resizing images, reading a QR code. It also says how to write the design down so it can be reviewed and tested.

It **does not cover** tools whose whole input is text in the address, which are a different kind (see the [Link Tool Spec](/specs/link-tool-spec/)), nor tools that need an account or a server to do their work. It is general: [tools.eknath.dev](https://tools.eknath.dev/browser/) is the worked example (Appendix C and D), not the standard.

**How to use it.**

1. Read the principles (section 1).
2. Make each decision in section 2. Take the recommended default or write your own, and say why.
3. Copy the skeleton (section 5) into your project and fill it in. That document is **your** tool's spec.
4. Test it against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`B-7`) so you can cite it in a review, link to it, and tick it off. IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Words you may not know are explained in plain language in Appendix B.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Design the browser tool described below using this spec. Go through section 2 and take the recommended default unless the tool needs otherwise, saying why in one line. Fill in the skeleton in section 5 completely. Then test the result against every rule and checklist item and list each rule you could not meet, with the reason. Do not invent requirements the tool did not state: ask instead.

## 1. The principles

Each one holds whatever the tool is. When a rule is unclear, the principle decides.

| # | Principle | What it means for your tool | Why it matters |
|---|---|---|---|
| BP1 | **The file stays on the device** | The work happens on the visitor's device, and nothing made from the file is sent anywhere | A person trusts a tool with a file only if that is true |
| BP2 | **Say it first, and prove it** | The promise is on the page before the file is chosen, and a test checks that the code cannot send anything | A promise that is only written is worth little |
| BP3 | **One page, the tool first** | The work surface is the first thing; the explanation comes after | Visitors came to do a job |
| BP4 | **A batch never fails as a whole** | Each file is handled and reported on its own | One bad file must not cost the rest |
| BP5 | **Show what happened, in numbers** | What was found, what changed, size before and after | The result can be trusted without opening it |
| BP6 | **Never freeze the page** | Work that takes time shows progress, and the page stays usable | A frozen page looks broken |
| BP7 | **Honest limits** | What the tool cannot do is written on the page | An honest "no" saves a wasted hour |
| BP8 | **Logic on bytes, checked by a real reader** | The work is plain functions on bytes, tested with real files and read back by an independent reader | The result is right, not just plausible |
| BP9 | **Outside code is kept, pinned and listed** | Third-party code is copied to our own site, version-pinned, licensed, listed and loaded only when needed | Convenience must not cost the privacy promise or the licence |
| BP10 | **Everyone can use it** | Keyboard, screen reader, phone | A tool that only some can operate is half a tool |
| BP11 | **Leave nothing behind** | The original is never changed; temporary data is released | A tool must not leave a mess on the device |

## 2. Decisions to make

Every browser tool decides these, on purpose or by accident. Decide them on purpose, and write the answers in your skeleton. The default is what I recommend if you have no reason to choose otherwise.

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **The promise** | A plain line near the title, such as "On your device: nothing is uploaded" | A longer statement, for a tool that uses the camera or the clipboard |
| **The pages** | One page: the tool, then the explanation | A separate page about the tool, only for a tool with a lot to explain |
| **Own code or a library** | Own code, for a small job (pictures, metadata, a small PDF) | An open-source library kept on our own site, for a large and risky job (reading and rewriting PDFs, drawing PDF pages) |
| **Where the library lives** | A folder of our own, with a pinned version, its licence and a credits entry | Never a link to another site at run time |
| **A sample** | A file the page makes itself, offered by a button | A downloadable sample, if the page cannot make one |
| **Many files** | A list, each file on its own row, with Download all | One file at a time, for a tool that joins files into one |
| **The result** | A new file offered for download, named from the original with a suffix | Showing it in the page too, for a tool whose point is to read |
| **Limits** | A written maximum for file size, pages or pixels, with a message past it | A hard refusal, if a larger file would hang the device |
| **Progress** | A bar and a sentence for any step over a second | Only a sentence, for a step that cannot be measured |
| **Heavy work** | Off the main thread when it takes more than a few seconds | On the main thread, with progress, for short work |
| **Remembering** | Options only, on the device | Nothing, for a tool with no options |
| **Offline** | Works after the page has loaded | Needs a connection, only for a tool that loads a large library on first use (and says so) |
| **Camera or clipboard** | Asked for on a button press, for that action only | Not used |
| **Article** | The fixed order in B-7 | Shorter, for a tool that explains itself |
| **Versioning** | A spec version and a changes list | None, for an internal tool |

## 3. The rules

These are what a browser tool following this spec must do, whatever choices it made above. The words MUST, SHOULD and MAY mean what they mean in standards: required, expected unless you have a written reason, and a choice.

**The promise**

- **B-1.** A browser tool MUST do its work on the visitor's device, and MUST NOT send the file, or anything made from it, to any server.
- **B-2.** The page MUST say so, in plain words and near the title, before the file is chosen, and the cards or links that lead to it SHOULD carry the same indicator.
- **B-3.** An automatic check MUST fail if any script of the tool can send anything: a network call, an address to load from, or code imported from elsewhere. Another automatic check SHOULD run the tool on a sample file with network requests recorded and fail on any made after the page has loaded.
- **B-4.** The tool SHOULD keep working with the connection off once its page has loaded.

**Outside code**

- **B-5.** A tool MAY use third-party code where writing it would be large and risky, but only if its licence allows it, it is copied into our own site, its version is pinned, and it is loaded only by the tools that need it and only when needed.
- **B-6.** A page MUST NOT load code, fonts, images or data from another site at run time.
- **B-7.** The name, version, licence, source address and size of every piece of third-party code MUST be listed in a credits file in the project and on the site.

**The page**

- **B-8.** The page MUST come in this order: the promise and the title, the work surface (a drop zone and a file chooser, the files, the options and the result), then what it does and keeps, what it cannot do and how it works, then related tools.
- **B-9.** A drop zone MUST also work as a keyboard-operable file chooser.
- **B-10.** The page MUST offer a sample file that it makes itself, so a visitor can see the result before trusting a real file.
- **B-11.** The article MUST state what the tool cannot do, including the formats and sizes it does not handle.

**Files and results**

- **B-12.** Each file MUST be handled and reported on its own. A file that cannot be handled MUST say which file and why, and the other files MUST still be processed.
- **B-13.** A result MUST show what was found or changed and the size before and after, and MUST be offered as a download named from the original with a suffix. A tool that works on several files SHOULD offer Download all.
- **B-14.** The original file MUST NOT be changed or deleted. The result MUST be a new file.
- **B-15.** An unsupported or damaged file MUST give a message that says what to do about it.

**Work that takes time**

- **B-16.** A step that takes more than about a second MUST show progress (a bar and a sentence, announced to screen readers) and MUST NOT freeze the page. Heavy work SHOULD run off the main thread.
- **B-17.** A tool MUST have written limits for file size, pages or pixels, and MUST say clearly when a file is past one.
- **B-18.** Temporary data (object addresses, canvases, buffers) MUST be released when it is no longer needed and when the page closes.

**State**

- **B-19.** Nothing about a file MUST go in the address or be remembered. A tool MAY remember its options, on the device only.
- **B-20.** Use of the camera, the microphone or the clipboard MUST be requested only when the visitor presses a button, only for that action, and MUST be explained on the page.

**Logic and tests**

- **B-21.** The work MUST be done by plain functions on bytes, in a module separate from the page, so that it can be tested without a browser.
- **B-22.** Every tool MUST be tested with real or generated files for each type it supports, a damaged file and an empty input, and the result MUST be read back by an independent reader where one exists.
- **B-23.** A tool that makes a new file in a standard format MUST be checked with a program that did not write it (a validator, a viewer or a different library).

**Access and phone**

- **B-24.** The page MUST work at 390 px wide without scrolling sideways, with touch targets of at least 24 by 24 CSS pixels.
- **B-25.** Every control MUST be reachable and usable by keyboard, have an accessible name and show where the focus is. Results and errors MUST be announced.
- **B-26.** Text and controls MUST meet WCAG 2.2 AA contrast in every theme the site offers.

## 4. Conformance checklist

Test a tool against these. A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 The work is done on the device, and nothing is sent anywhere
- [ ] C-02 The promise is near the title, before the file is chosen, and on the cards that lead to the tool
- [ ] C-03 A test fails if a script can use the network or load outside code
- [ ] C-04 A browser run with network requests recorded shows none after load, or the gap is written down
- [ ] C-05 It works with the connection off once loaded, or says it does not
- [ ] C-06 Every piece of third-party code is on our own site, pinned, licensed and listed in the credits
- [ ] C-07 Nothing is loaded from another site at run time
- [ ] C-08 The page is in the order of B-8, with a keyboard-operable file chooser
- [ ] C-09 A sample file made by the page is offered
- [ ] C-10 The limits and what it cannot do are on the page
- [ ] C-11 Each file is handled and reported on its own, and a bad file does not stop the rest
- [ ] C-12 The result shows what changed and the sizes, and is a download with a clear name
- [ ] C-13 The original is never changed
- [ ] C-14 A damaged or unsupported file gets a message that says what to do
- [ ] C-15 A step over a second shows progress and the page stays usable
- [ ] C-16 There are written limits, and a clear message past them
- [ ] C-17 Temporary data is released
- [ ] C-18 Nothing about a file is in the address or remembered
- [ ] C-19 Camera, microphone and clipboard are asked for on a button press, and explained
- [ ] C-20 The logic is plain functions on bytes, in its own module
- [ ] C-21 There are tests with real or generated files for each type, a damaged file and an empty input
- [ ] C-22 The output is read back by a program that did not write it
- [ ] C-23 The page works at 390 px without scrolling sideways, with large enough targets
- [ ] C-24 It works by keyboard, results and errors are announced, and contrast passes in every theme

## 5. The skeleton: your own spec of a browser tool

Copy this into your project and fill it in. The decisions come from section 2; write the default or your own choice, and one line of reasoning.

```text
BROWSER TOOL SPEC FOR: <tool name>        Version:        Owner:        Date:

1. PURPOSE
Use it when:                          Skip it when:
File types it takes:                  What it makes:

2. DECISIONS
The promise (the exact line):
Own code or a library (which, which version, which licence):
Where the library lives:
The sample file (what the page makes):
Many files:
The result (name, download):
Limits (size, pages, pixels) and the message past them:
Progress and heavy work:
Remembering:
Offline:
Camera, microphone, clipboard:

3. WHAT IT DOES AND DOES NOT DO
| It does | It keeps | It cannot do |

4. TESTS
| Type | File | Expected | Read back by |

5. CREDITS
| Third-party code | Version | Licence | Source | Size |

6. CHANGES
Where changes are announced:
```

## 6. Appendix A: when the platform is limited

Some browsers cannot do everything. A tool may rely on a feature that only some have (for example, reading a QR code with the browser's own reader, or opening a photo format the browser cannot show). This is fine if the tool says so openly.

| Rule | Full | Where the browser lacks a feature |
|---|---|---|
| Heavy work off the main thread (B-16) | A worker does it | Work in small steps on the main thread, with progress |
| Offline (B-4) | Works once loaded | Needs a connection to load a large library the first time |
| A format (B-15) | The browser opens it | A message that says to convert it first |
| A device feature (B-20) | The browser offers it | A message that says which browsers can |

## 7. Appendix B: plain meanings

- **Browser tool:** a small online tool that works on a file you choose, on your own device.
- **Drop zone:** the area where you drop a file, which also opens the file chooser.
- **Batch:** several files chosen at once.
- **Metadata:** details stored inside a file that are not part of the picture or text, such as where a photo was taken.
- **Third-party code:** code written by someone else that your tool uses.
- **Pinned version:** a library copied at one exact version, so it cannot change under you.
- **Worker:** a separate thread of the browser that does heavy work without freezing the page.
- **Independent reader:** a program that did not make a file and reads it back to prove it is right.

## 8. Appendix C: a worked example

The **remove location data** tool, filled into the skeleton.

```text
BROWSER TOOL SPEC FOR: Remove location data        Version: 0.1        Date: 2026-12-12

1. PURPOSE
Use it when: you will share a photo and want to remove where it was taken, the camera and the time.
Skip it when: the picture itself shows something private (a street sign, a face).
File types: JPEG and PNG. Makes: a copy of the same picture without the hidden details.

2. DECISIONS
The promise: "On your device: nothing is uploaded".
Own code or a library: own code (the job is small; no library needed).
The sample file: a tiny picture with a made-up location, made by the page.
Many files: a list, each on its own row.
The result: the same picture, byte for byte except the hidden blocks, named photo-clean.jpg.
Limits: HEIC and WebP are refused with a message that says to convert them.
Progress: not needed, the work is instant.
Remembering: nothing.

4. TESTS
| JPEG with a GPS block | a hand-made file | location found and gone, picture bytes unchanged, rotation kept | read back by the same parser, and by a canvas |
| PNG with text and Exif chunks | generated | the chunks gone | read back by the parser |
| damaged file | cut short | a message that names the problem, nothing returned | |
```

**What the dry run found.** Three things, now fixed in the tool or the spec: removing every hidden block also removed a phone photo's rotation, so photos turned sideways (the tool now writes back a tiny block holding only the rotation); the QR scanner hid a Wi-Fi password behind a button but showed it in the raw text underneath (B-13 says to show what changed, and a result must not leak what the page promises to hide); and a quick check of the page's code found that nothing in it could send a file, which became B-3 so that it stays true.

## 9. Appendix D: how tools.eknath.dev decided

One site's choices, as an example of filling in section 2. They are not the standard.

| Decision | This site's choice |
|---|---|
| The promise | A green "On your device" mark on every card and under every title |
| Own code or a library | Own code for pictures, metadata, a small PDF writer and the QR reader (the browser's own); open-source libraries for reading and rewriting PDFs and drawing PDF pages, kept in one folder of the site |
| The privacy test | A test reads every script and fails on a network call, an address or an outside import (`tests/privacy.test.mjs`) |
| The pages | One page for each tool; an area on the home page and an address, `/browser/`, that lists them |
| Progress | A shared bar and sentence (`progress()` in the shared helpers) |
| The tests | Generated files; PDFs read back with poppler's `pdfinfo`, `pdftotext` and `pdftoppm`; pictures and QR codes in a real browser |

## 10. References

Where a rule comes from, so you can check it and disagree with it.

- **RFC 2119 and RFC 8174**: the meaning of MUST, SHOULD and MAY (and why they are capitals).
- **MDN, Using files from web applications**: how a page reads a file the visitor chooses without uploading it (B-1). https://developer.mozilla.org/en-US/docs/Web/API/File_API/Using_files_from_web_applications
- **MDN, Using Web Workers**: heavy work off the main thread (B-16). https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers
- **WCAG 2.2**: the accessibility criteria behind B-24 to B-26, including contrast and target size. https://www.w3.org/TR/WCAG22/
- **pdf-lib** (MIT licence) and **PDF.js** (Apache-2.0 licence): two open-source libraries for reading, writing and drawing PDFs, as examples of the kind of code B-5 allows. https://pdf-lib.js.org/ and https://mozilla.github.io/pdf.js/
- **tools.eknath.dev**: the source of these rules and of the examples in Appendix C and D. https://tools.eknath.dev/browser/

Where a spec departs from a standard it says so, in its decisions table. Standards change, so check the current version before you rely on one.

<!-- LATER: (1) a recorded-network browser check that runs on every tool (B-3 second half); (2) a dry-run note from a PDF tool built on a library; (3) a rule for a tool that needs a large language or model file (OCR); (4) a rule for tools that join or compare several files; (5) check every reference link again before calling this stable. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 (draft) | 2026-12-12 | First draft. Written from five browser tools (remove location data, image to PDF, text to PDF, resize and compress, QR scanner) and the privacy test. 11 principles, 26 rules, a 24-item checklist and a skeleton. |
