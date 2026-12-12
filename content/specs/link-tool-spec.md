---
title: "Link Tool Spec"
description: "How to design a link tool: a small online tool (a calculator, chart maker, converter or viewer) whose whole input is in its address, so a person can change it and watch the result move and an AI agent can fill it from a link. Principles, decisions, numbered rules, a checklist and a skeleton."
date: 2026-12-11
weight: 4
spec_version: "0.3"
spec_status: "draft"
tags: ["link-tool", "tool", "ux", "calculator", "interactive", "spec", "principles", "accessibility"]
categories: ["specs"]
aliases: ["/specs/tool-spec/"]
---

A guide for designing a **link tool**: a small online tool (a calculator, a chart maker, a converter, a viewer, a checker) whose whole input lives in its address, so that a person can change it and watch the answer move, and an AI agent can fill it in from a link. It also says how to write the design down so it can be reviewed and tested.

It **does not cover** tools that work on a file you choose (a photo, a PDF), which have different rules (see the [Browser Tool Spec](/specs/browser-tool-spec/)), nor tools that need an account or a server of their own. It is general: [tools.eknath.dev](https://tools.eknath.dev/) is the worked example (Appendix C and D), not the standard.

**How to use it.**

1. Read the principles (section 1).
2. Make each decision in section 2. Take the recommended default or write your own, and say why.
3. Copy the skeleton (section 5) into your project and fill it in. That document is **your** tool's spec.
4. Test it against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`S-17`) so you can cite it in a review, link to it, and tick it off. IDs never change, even when rules are added.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Words you may not know are explained in plain language in Appendix B.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Design the tool described below using this spec. Go through section 2 and take the recommended default unless the tool needs otherwise, saying why in one line. Fill in the skeleton in section 6 completely, including one sample for every mode. Then test the result against every rule and checklist item and list each rule you could not meet, with the reason. Do not invent requirements the tool did not state: ask instead.

## 1. The principles

Each one holds whatever the tool is. When a rule is unclear, the principle decides.

| # | Principle | What it means for your tool | Why it matters |
|---|---|---|---|
| TP1 | **People edit, agents fill** | The same page and the same link serve both. A person changes things on the page; an agent builds the link | One tool, two kinds of visitor, no second version to keep in step |
| TP2 | **Two pages: about it, and use it** | A tool's own page says what it is and shows a sample with three actions (edit, preview, copy). The playground is the tool, with its input open | A visitor to a tool site came to use a tool, and a person who only wants to know what it does should not have to read an editor |
| TP3 | **One input, one truth** | The text form of the input (what the link carries) is the only truth. Editors are a view of it | Sharing, undo, agents and tests all work from one thing |
| TP4 | **Open on a working example** | The page never starts empty. A result is already on the screen | A person sees what the tool is for in one second |
| TP5 | **Every mode has a sample** | A tool with several modes shows one sample for each | A mode nobody can see is a mode nobody uses |
| TP6 | **Forgive the input, name the problem** | Odd input is tidied, and what could not be read is said in words | A person should never see a stack trace or a blank result |
| TP7 | **Private by default** | The data stays in the browser. Nothing is sent unless the tool must, and then it says so | People paste real work into tools |
| TP8 | **The same answer everywhere** | The page, the command line and the tests run the same function | A result you cannot reproduce is a result you cannot trust |
| TP9 | **Phone and keyboard are first-class** | It works at 390 px wide and without a mouse | Many visitors have only one of the two |
| TP10 | **Say what it cannot do** | Limits and non-goals are written on the page | An honest "no" saves a wasted hour |

## 2. Decisions to make

Every tool decides these, on purpose or by accident. Decide them on purpose, and write the answers in your skeleton. The default is what I recommend if you have no reason to choose otherwise.

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Where the data lives** | In the link after `#`, so it stays in the browser | A query string `?name=value` as well, for tools whose links are shared by hand |
| **The logic** | One pure function in one file, no imports | A server call, only if the answer needs the network (flag it) |
| **Input types** | Text, number, a list of lines, a choice | A file, for a tool that works on one (a different kind of tool) |
| **Editing a list** | A row editor with the text one click away | Text only, for free-form text such as a pasted email |
| **Layout** | Two pages: the tool's own page (properties, a sample card on the right, related tools and topics at the bottom) and a playground (input open on the left, result on the right); one column on a phone | One page with the editor in the article, for a site with very few tools |
| **Samples** | One for every mode, each with a label and a note, chosen from one dropdown | One, if the tool has one mode |
| **Result** | One `view` of a known type, plus a plain-text summary | A new view type, if the page is taught to draw it |
| **Limits** | A written maximum for rows and characters, cut with a note | A hard error, if cutting would mislead |
| **Network** | None | Flagged `network`, with a button, if the answer needs it |
| **Sharing** | A link, a view-only link, an image and a data file | Embed in another page, where the tool is safe to embed |
| **Undo** | Step back through changes; edits typed together count as one | None, for a tool with one field |
| **Accessibility** | WCAG 2.2 AA, keyboard, screen-reader summary | Stricter, where the audience needs it |
| **Article** | The fixed order in S-30 | Shorter, for a tool that explains itself |
| **Versioning** | A spec version and a changes list; old links keep working | Break old links only with a note on the page |

## 3. The rules

These are what a tool following this spec must do, whatever choices it made above. The words MUST, SHOULD and MAY mean what they mean in standards: required, expected unless you have a written reason, and a choice.

**Files and contract**

- **S-1.** A tool MUST be three things and no more: its data (a JSON file), its logic (one file with no imports) and its article.
- **S-2.** The logic MUST export one function, `run(data, input, host)`. It MUST be pure: the same input gives the same result, and it changes nothing outside itself.
- **S-3.** A result MUST have `ok`, `input`, `summary` (a plain sentence), `matches` (a list of `id`, `label` and `detail`), `notes` and `slots`, and, when `ok`, a `view` that says what to draw.
- **S-4.** Input that cannot be used MUST give `ok: false` and a `summary` that says what to fix. The function MUST NOT throw.
- **S-5.** What the tool adjusted (duplicates merged, long items shortened, empty values dropped) MUST be listed in `notes`.
- **S-6.** Every tool MUST accept the optional text slots (`title`, `description`, `summary`, `legend`, `note`). An empty slot MUST draw nothing.
- **S-7.** A tool MUST have written limits (rows, characters). Past a limit it MUST cut and say so in `notes`, not fail silently.

**Inputs**

- **S-8.** Every input MUST be settable from the link, and the page MUST keep the link in step with what is typed.
- **S-9.** The data MUST go after `#`, so it stays in the browser and is never sent to a server.
- **S-10.** Input MUST be forgiving: a pasted Markdown list, bullets, different case, extra spaces, quotes around items with commas, `1,000`, `40%` and `10^5` are read, not refused.
- **S-11.** Every input MUST have a label and a one-line hint with an example. A text input with its own syntax MUST have line checks that name the wrong line and say what is allowed there.
- **S-12.** The data MUST name its main input, and the registry MUST list every input with its name and label.

**Editing**

- **S-13.** The result MUST update as the person changes any input. There MUST be no submit button.
- **S-14.** A list-like input (one item per line, cells split by a mark) MUST have a row editor: add a row, remove a row, edit the cells. The text form MUST be one click away.
- **S-15.** The text MUST stay the truth. Opening the row editor MUST NOT rewrite a line that was not touched, and adding a row and then removing it MUST leave the result unchanged.
- **S-16.** A cell with a fixed set of answers MUST be a choice, not free text.
- **S-17.** When the columns come from the data (a header line, or another input), they MUST follow it, and the column names MUST be shown above every cell.
- **S-18.** A tool MUST have Undo, Reset to example and Clear. Undo MUST step back through changes; changes typed within a moment of each other MUST count as one.
- **S-19.** An input with its own syntax SHOULD have buttons that write the syntax for the person.

**Samples and examples**

- **S-20.** The page MUST open on a working example with its result already drawn. It MUST NOT open on an empty form.
- **S-21.** A tool with several modes (a type, a style, a direction, a preset) MUST have a sample for each mode, each with a label and a one-line note.
- **S-22.** Every example and every sample MUST be run by the tests and give the result written next to it. An input that fails MUST have an example that gives `ok: false`.
- **S-23.** Samples MUST use invented data: no real names, keys, addresses or accounts.

**Results**

- **S-24.** A result MUST be a view of a known type. A new type MUST be added to the page that draws it and to the text copy of results in the same change.
- **S-25.** A result MUST have a plain-text equivalent: the `summary` for a screen reader, and a Markdown copy.
- **S-26.** A result MUST be shareable: a link that reopens it, a view-only link, an image and a data file.
- **S-27.** A problem a result finds MUST be said in words, not only shown by colour.
- **S-28.** A result wider than the screen MUST scroll inside its own box and show that it scrolls. It MUST NOT widen the page.

**Page and layout**

- **S-29.** A tool MUST have two pages that link to each other: its own page (properties, a sample and the article) and a playground (the tool alone). In the playground the input MUST be open on one side and the result in view on the other; on a phone the input comes first, then the result.
- **S-30.** The article MUST follow one order: what it is for (with a "Skip it" line), what it checks or how it works, Inputs, From the command line, For agents. The samples are in the sample card, not in a list in the article.
- **S-31.** A control MUST use a plain word for what it does. Jargon MUST have a title that explains it.
- **S-32.** The article MUST be complete without JavaScript. The form MUST stay hidden until it runs, and a notice MUST say what is missing.

**Phone, keyboard and access**

- **S-33.** The page MUST NOT scroll sideways at 390 px wide.
- **S-34.** Every control MUST be reachable and usable by keyboard, have a visible label or an accessible name, and show where the focus is.
- **S-35.** Text and controls MUST meet WCAG 2.2 AA contrast in every theme the site offers.
- **S-36.** Touch targets SHOULD be at least 24 by 24 CSS pixels, and 44 where there is room.

**Privacy and safety**

- **S-37.** A tool MUST NOT send input anywhere unless it needs the network to answer. If it does, it MUST be flagged, say so on the page, and send only when the person presses a button.
- **S-38.** Text that comes from a link MUST be shown as text, never run as markup.
- **S-39.** A tool MUST NOT contain secrets, personal data or real accounts in its data, samples or article.
- **S-40.** Compact links MUST be read with hard limits on size when expanded, so a hostile link cannot hang the page.

**Tests and change**

- **S-41.** A tool MUST have examples in its data, and the project's tests MUST run all of them.
- **S-42.** A tool that can sit inside a report MUST be listed with its main input, and a test MUST check the list.
- **S-43.** A new tool MUST appear in the registry, in the picker an agent reads (`llms.txt`) and in the site's README list.
- **S-44.** A change to how a tool reads its input MUST keep old links working, or say on the page what changed.
- **S-45.** This spec and each tool MUST have a version and a changes list that is kept up to date.

**Pages (added in 0.2)**

- **S-46.** A link made before the playground existed (the tool's own address with data in it) MUST open the playground with the same data.
- **S-47.** The sample card MUST offer Edit (opens the playground with that sample), Preview (the result alone) and Copy (the playground link). A tool with several samples MUST offer them in one dropdown, not a row of buttons, and picking one MUST change all three actions.
- **S-48.** Related tools and related topics MUST sit at the bottom of a tool's own page, tools first. The playground MUST NOT be listed, searched or put in the sitemap.

## 4. Conformance checklist

Test a tool against these. A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 The tool is one data file, one logic file with no imports, and one article
- [ ] C-02 The same input gives the same result in the page, the command line and the tests
- [ ] C-03 Bad input gives `ok: false` and says what to fix, never an error screen
- [ ] C-04 Adjusted input is listed in `notes`, and the limits are written down
- [ ] C-05 Every input can be set from the link, and the link follows what is typed
- [ ] C-06 The data is after `#` and nothing is sent to a server
- [ ] C-07 Pasted lists, bullets, `1,000`, `40%` and `10^5` are read
- [ ] C-08 Every input has a label and a hint, and a wrong line is named
- [ ] C-09 The result updates as you type, with no submit button
- [ ] C-10 Every list-like input has a row editor, with the text one click away
- [ ] C-11 Adding a row and removing it leaves the result unchanged
- [ ] C-12 Fixed answers are choices, and data-driven columns show their names
- [ ] C-13 Undo, Reset to example and Clear all work
- [ ] C-14 The page opens on a working example with its result drawn
- [ ] C-15 There is a sample for every mode, and every sample runs in the tests
- [ ] C-16 Examples include one that fails and gives `ok: false`
- [ ] C-17 The samples contain no real names, keys or addresses
- [ ] C-18 The result has a plain-text summary, and problems are said in words
- [ ] C-19 The result can be shared as a link, an image and a data file
- [ ] C-20 A wide result scrolls inside its own box
- [ ] C-21 The playground has the input open beside the result (stacked on a phone), and links back to the tool's own page
- [ ] C-22 The article follows the fixed order without a samples list, and is complete without JavaScript
- [ ] C-23 The controls have plain names, and jargon has a title
- [ ] C-24 The page does not scroll sideways at 390 px
- [ ] C-25 Everything works by keyboard, with a visible focus
- [ ] C-26 Contrast meets WCAG 2.2 AA in every theme
- [ ] C-27 A tool that needs the network is flagged, says so, and sends only on a button
- [ ] C-28 Text from a link is shown as text, and compact links have size limits
- [ ] C-29 The tool is in the registry, the agent picker and the README, and in the report's list if embeddable
- [ ] C-30 Old links still work after a change, and the version and changes list are updated
- [ ] C-31 A link with data in it, made before the playground existed, opens the playground with that data
- [ ] C-32 The sample card has Edit, Preview and Copy, and several samples are in one dropdown
- [ ] C-33 Related tools and topics are at the bottom; the playground is not listed, searched or in the sitemap

## 5. The skeleton: your own spec of a link tool

Copy this into your project and fill it in. The decisions come from section 2; write the default or your own choice, and one line of reasoning.

```text
TOOL SPEC FOR: <tool name>        Version:        Owner:        Date:

1. PURPOSE
Use it when:                          Skip it when:
Who uses it (people, agents, both):

2. DECISIONS
Where the data lives:
The logic (file, pure?):
Input types:
Editing a list (row editor or text):
Layout:
Samples (one for every mode):
Result view:
Limits (rows, characters) and what happens past them:
Network (none, or flagged and why):
Sharing:
Undo:
Accessibility target:
Article order:
Versioning:

3. INPUTS
| Name | Label | Type | Hint with an example | Check |

4. MODES AND SAMPLES
| Mode | Sample label | Sample link | Expected result |

5. EXAMPLES THAT FAIL
| Input | Expected summary |

6. CHANGES
Where changes are announced:
How old links are kept working:
```

## 6. Appendix A: when the platform is limited

Some places cannot keep every rule. A site that is only plain pages with no scripting cannot update a result as you type; a tool inside a chat window may not have a link to share. This is fine if the design says so openly. Say it in your skeleton and tell visitors how to cope.

| Rule | Full | Where scripting or links are not available |
|---|---|---|
| Update as you type (S-13) | The result redraws on every change | A form with one button, and the result below it |
| Undo (S-18) | Steps back through changes | Reset to example only |
| Sharing (S-26) | A link, an image and a data file | The text copy of the result |
| Keyboard (S-34) | Everything reachable | The platform's own controls only |

## 7. Appendix B: plain meanings

- **Pure function:** a function whose answer depends only on what you give it, and that changes nothing else. Because of that, the page, the command line and a test get the same answer.
- **Fragment:** the part of a web address after `#`. A browser does not send it to the server, which is why data kept there stays on your device.
- **Slot:** an optional piece of text (title, description, summary, legend, note) that any tool can show.
- **View:** the instruction in a result that says what to draw (a table, a bar chart, a diagram).
- **Row editor:** an input shown as real rows and cells instead of a block of text. The text is still what the link carries.
- **Mode:** a way a tool can work, chosen by a setting such as a type, a style or a direction.
- **Sample:** a ready example that opens the tool in one mode, so a visitor can see it working.
- **Registry:** a machine-readable list of every tool, its inputs and an example link, for agents.
- **Round trip:** changing something and changing it back, and getting exactly what you started with.

## 8. Appendix C: a worked example

The **decision table** tool, filled into the skeleton.

```text
TOOL SPEC FOR: Decision table        Version: 0.1        Date: 2026-12-11

1. PURPOSE
Use it when: an outcome depends on several yes/no conditions and every combination must be decided.
Skip it when: you are scoring options (use a decision matrix).
Who uses it: people and agents.

2. DECISIONS
Where the data lives: after # (rows); logic: one pure file.
Editing a list: row editor. The first line is the header, the conditions are columns of Yes/No/Either choices.
Layout: edit first. Samples: one (it has one mode). Result: a table, with flagged rows.
Limits: 6 conditions (64 combinations), 80 rules; cut with a note.
Network: none. Undo: yes.

3. INPUTS
| rows | Rules: first line names the conditions and the outcome | list | Paid | In stock | Outcome, then Y | Y | Ship | needs 2 conditions and an outcome |

4. MODES AND SAMPLES
| (one mode) | Can we ship it? | the example link | 4 rules over 3 conditions, every combination has one outcome |

5. EXAMPLES THAT FAIL
| only one line | Write a header line and at least one rule |
| a rule with "maybe" | use Y, N or - for each condition |
```

**What the dry run found.** Four things, now fixed in the tool or the spec: a rule starting with `-` (meaning "either") was read as a list bullet and refused; a new condition added in the row editor had to add a column to *every* rule, which needed a rule of its own (S-17); the column names were not shown above the Yes/No choices, so a person had to match them by position; and the result page overflowed a phone by 44 px because a screen-reader-only line sat outside its box (S-28, S-33).

## 9. Appendix D: how tools.eknath.dev decided

One site's choices, as an example of filling in section 2. They are not the standard.

| Decision | This site's choice |
|---|---|
| Data | After `#`, with `?name=value` also read; long data compressed into the link |
| Logic | One `logic.mjs` per tool, run by the page, a command-line script and the tests |
| Layout | A page flag, `page_style: playground`, gives the tool its own page (properties, sample card, related tools and topics) and a playground at `/tools/<id>/play/` (a small stub page) |
| Editing | A row editor for list-like inputs, with Rows and Text one click apart; Undo, Reset and Clear |
| Samples | `samples` in the data file, one for each mode, in one dropdown on the tool's own page; one `example_link` for a tool with one mode |
| Result | A `view` of a known type; a result bar with Download, Embed, Preview and More |
| Network | One tool (a domain check) is flagged and looks up only on a button |
| Registry | `/index.json`, `llms.txt` and a README list; the report tool embeds other tools by name |
| Tests | Every example and sample runs in `npm test`; the browser checks for a sideways scroll on a phone were run by hand |

## 10. References

Where a rule comes from, so you can check it and disagree with it.

- **RFC 2119 and RFC 8174**: the meaning of MUST, SHOULD and MAY (and why they are capitals).
- **RFC 3986, section 3.5**: the fragment of a web address, which is why data after `#` is not sent to a server (S-9). https://www.rfc-editor.org/rfc/rfc3986#section-3.5
- **WCAG 2.2**: the accessibility success criteria behind S-33 to S-36, including contrast and target size. https://www.w3.org/TR/WCAG22/
- **MDN, Progressive enhancement**: why the article must work without scripts (S-32). https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement
- **tools.eknath.dev**: the source of these rules and of the examples in Appendix C and D. https://tools.eknath.dev/

Where a spec departs from a standard it says so, in its decisions table. Standards change, so check the current version before you rely on one.

<!-- LATER: (1) a page check that runs the phone-width test automatically; (2) a rule and a check for drag-and-drop editing; (3) a rule for tools that work on files (the browser tools area); (4) check every reference link again before calling this stable. -->

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.3 (draft) | 2026-12-12 | Points to the Browser Tool Spec for tools that work on a file. No rule changed. |
| 0.3 (draft) | 2026-12-12 | Renamed from "Tool Spec" to "Link Tool Spec" so the scope is clear, and made general: the intro says what it covers and leaves out, and the sections follow the Spec Format (F-5). No rule changed or was renumbered. |
| 0.2 (draft) | 2026-12-11 | Two pages per tool: the tool's own page with a sample card (S-29, S-30 changed; S-46 to S-48 added, checklist C-31 to C-33), because a visitor who only wants to know what a tool does should not meet an editor first. |
| 0.1 (draft) | 2026-12-11 | First draft. Written from an audit of 30 tools and the rollout of an edit-first layout and row editors. 10 principles, 45 rules, a 30-item checklist and a skeleton. |
