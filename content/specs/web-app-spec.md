---
title: "Web App Spec"
description: "What a web app or site must meet, and how to prove it: build, layout, access, speed and behaviour."
date: 2026-12-25
weight: 11
spec_version: "0.1"
spec_status: "draft"
tags: ["web", "accessibility", "performance", "spec"]
categories: ["specs"]
---

A guide to what a **web app or site** must meet before it is called finished, and how to prove each point. It covers what runs in a browser: build, layout, access, speed and behaviour. It leaves out server and API design (see the [REST API Spec](/specs/rest-api/)) and single-file browser tools, which have the [Browser Tool Spec](/specs/browser-tool-spec/).

**Status: draft.** Platform requirements come from the official pages in the references, checked on 25 December 2026; the other rules are good practice, not a standard. The spec has not yet been used on a real project, and none of its commands were run while writing it.

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 before you build.
3. Copy the skeleton (section 5) and fill it in.
4. Check the result against the rules (section 3) and the checklist (section 4), and hand it over as the [Handover Spec](/specs/handover-spec/) says.

**How to read this spec.**

- Every rule has an ID (`E-7`) so you can cite it in a review and tick it off. IDs never change.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Each rule says how to **prove** it. A command proves what it can; a screenshot needs someone to look; some things need a real device and a person.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Do the work described below to this spec. Take the recommended default in section 2 unless the job needs otherwise, saying why in one line. Fill in the skeleton in section 5. Then test the result against every rule and checklist item, show the proof for each, and list each rule you did not meet or could not prove, with the reason. Do not invent requirements or results: ask instead.

## 1. The principles

| # | Principle | What it means | Why it matters |
|---|---|---|---|
| EP1 | **Every screen, every input** | A narrow phone, a wide desktop, a keyboard and a finger | You do not choose how people arrive |
| EP2 | **Measured, not felt** | Contrast, size and speed are numbers | Your eyes and your machine are not everyone's |
| EP3 | **Proof beats claims** | A rule is met when there is something to show: command output, a screenshot, a named device | "It works" without a check is a guess |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Browsers** | Current Chrome, Safari, Firefox and Edge | A named older browser, when your users have it |
| **Widths to check** | 360 and 1280 CSS pixels, and 320 for reflow | Your own breakpoints as well |
| **Accessibility target** | WCAG 2.2 level AA | AAA for specific content |
| **Themes** | Follow the system's light or dark | One theme, written down as a choice |

## 3. The rules

**Build and release**

- **E-1.** The production build MUST succeed with the documented command and no errors. *Prove:* the command and its output.
- **E-2.** Production MUST be served over HTTPS. *Prove:* the live address.
- **E-3.** Code sent to the browser MUST NOT contain a secret. *Prove:* search the built files for key names and tokens.

**Layout and access**

- **E-4.** Text MUST have a contrast of at least 4.5:1, or 3:1 for large text. *Prove:* a contrast checker, in each theme.
- **E-5.** Pages MUST work at 320 CSS pixels wide without scrolling sideways, except content that needs two dimensions, such as a table or map. *Prove:* screenshots with device emulation at 320 and 360.
- **E-6.** Every action MUST be reachable with a keyboard, with a visible focus. *Prove:* tab through the changed screens.
- **E-7.** Pointer targets MUST be at least 24 by 24 CSS pixels or be spaced as WCAG 2.5.8 allows. *Prove:* measure the smallest in the browser's inspector.
- **E-8.** Images MUST have text alternatives and form fields MUST have labels. *Prove:* the browser's accessibility panel.

**Speed**

- **E-9.** Main pages SHOULD reach a Largest Contentful Paint of 2.5 s or less, an Interaction to Next Paint of 200 ms or less and a Cumulative Layout Shift of 0.1 or less, at the 75th percentile. *Prove:* field data if you have it; a lab run if not, saying which.

**Behaviour**

- **E-10.** Changed pages MUST NOT log errors to the browser console. *Prove:* open the console and use the page.
- **E-11.** Anything that loads MUST have loading, empty and error states. *Prove:* screenshots, with the network off for the error.
- **E-12.** Both themes MUST be readable if the site has them. *Prove:* a screenshot of each.
- **E-13.** Existing addresses MUST keep working or redirect. *Prove:* request the old addresses.

## 4. Conformance checklist

A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Build and release: E-1 to E-3 are met, each with its proof shown
- [ ] C-02 Layout and access: E-4 to E-8 are met, each with its proof shown
- [ ] C-03 Speed: E-9 is met, with its proof shown
- [ ] C-04 Behaviour: E-10 to E-13 are met, each with its proof shown

## 5. The skeleton: your own project

```text
WEB APP: <name>        Build command:        Preview command:
Browsers:        Widths checked:        Themes:
Changed pages:
Proof: build output / screenshots at 320, 360, 1280 / keyboard pass / console clean
Speed: <numbers, field or lab>
Not checked:
```

## 7. Appendix B: plain meanings

- **CSS pixel:** the size unit a web page is laid out in, not the screen's physical pixels
- **Reflow:** content rearranging to fit a narrow width
- **Percentile:** the 75th percentile is the value three visits in four do better than

## 9. References

- WCAG 2.2: contrast, reflow, keyboard, focus and target size. https://www.w3.org/TR/WCAG22/
- Core Web Vitals: the speed thresholds. https://web.dev/articles/vitals

**Not covered yet:** search engine listing, offline use, translation and security headers.

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 | 2026-12-25 | First draft. |
