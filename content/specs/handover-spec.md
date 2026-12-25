---
title: "Handover Spec"
description: "What finished work must come with: it builds, it was checked, it can be run or previewed, and gaps are named."
date: 2026-12-25
weight: 10
spec_version: "0.1"
spec_status: "draft"
tags: ["handover", "readiness", "quality", "agents", "spec"]
categories: ["specs"]
---

A guide for **handing over finished work**, by a person or an AI agent, to whoever will use or approve it. It says what must be true and what must come with the work. It does not say how to build or test any particular platform: the platform specs do that. The steps are in [Handing Over Finished Work](/skills/handing-over-work/).

**Status: draft.** These rules are a working practice, not a standard. The spec has not yet been used on real work.

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 before you build.
3. Copy the skeleton (section 5) and fill it in.
4. Check the handover against the rules (section 3) and the checklist (section 4).

**How to read this spec.**

- Every rule has an ID (`H-7`) so you can cite it in a review and tick it off. IDs never change.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Each rule says how to **prove** it. A command proves what it can; a screenshot needs someone to look; some things need a real device and a person.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Do the work described below to this spec. Take the recommended default in section 2 unless the job needs otherwise, saying why in one line. Fill in the skeleton in section 5. Then test the result against every rule and checklist item, show the proof for each, and list each rule you did not meet or could not prove, with the reason. Do not invent requirements or results: ask instead.

## 1. The principles

| # | Principle | What it means | Why it matters |
|---|---|---|---|
| HP1 | **The reader can run it** | The work arrives with one way to run or preview it | What cannot be tried is taken on trust |
| HP2 | **Proof beats claims** | Every "done" points at output, a screen or a person who looked | "It works" without a check is a guess |
| HP3 | **Gaps are said** | What was not checked is written down as plainly as what was | A silent gap is found by a user |
| HP4 | **Nothing surprising** | Nothing was published, sent or deleted that was not asked for | Trust is lost once |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **How to try it** | One command that builds and starts it | A link to a preview; a button in your tool; an installable file for a device |
| **Proof of the change** | Output of the project's check, plus a screenshot for anything visible | A recording, for movement; a real-device note, for hardware |
| **Where the report goes** | Where the work was asked for | A pull request description, for reviewed code |

## 3. The rules

**Ready to hand over**

- **H-1.** The work MUST do what was asked, with each requirement of the request marked done or not done. *Prove:* the list beside the request.
- **H-2.** The project MUST build from a clean checkout with its documented command. *Prove:* run it and quote the last lines.
- **H-3.** The project's checks (tests, lint, type check) MUST be run after the last change. *Prove:* the command and its result.
- **H-4.** A failing or skipped check MUST be named with its reason, and MUST NOT be described as passing. *Prove:* the report names it.

**Run and preview**

- **H-5.** The handover MUST give one command, link or button that runs or previews the result. *Prove:* it is in the report.
- **H-6.** The person handing over MUST try that command or link themselves, or say that they did not. *Prove:* what they saw.
- **H-7.** Where the change can be seen, the handover SHOULD show it, or name the exact screen to open. *Prove:* a screenshot with the screen named.
- **H-8.** Setup the reader needs (a variable, a migration, a permission) MUST be listed in order, with secrets by name only. *Prove:* the list.

**The report**

- **H-9.** The report MUST say what was checked and how, and what was not checked. *Prove:* both headings are there, even when one says "nothing".
- **H-10.** The report MUST list what needs a person: a real device, a visual judgement or a decision. *Prove:* the list, or "nothing".
- **H-11.** The report MUST say what changed, including anything removed. *Prove:* the changed areas, matching the diff.
- **H-12.** The report MUST say how to undo the change. *Prove:* the revert command or the steps.

**Safety**

- **H-13.** The work and the report MUST NOT contain secrets or personal data, and test data MUST be invented. *Prove:* a secret scan, or a search of the diff.
- **H-14.** Nothing MUST be published, pushed, sent or deleted unless it was asked for, and what was is listed. *Prove:* the list of actions taken.

## 4. Conformance checklist

A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Ready to hand over: H-1 to H-4 are met, each with its proof shown
- [ ] C-02 Run and preview: H-5 to H-8 are met, each with its proof shown
- [ ] C-03 The report: H-9 to H-12 are met, each with its proof shown
- [ ] C-04 Safety: H-13 to H-14 are met, each with its proof shown

## 5. The skeleton: your own project

```text
HANDOVER: <work>        Date:
Asked for: <each requirement>: done / not done (why)
Run or preview it: <command or link>        Tried it: yes (what I saw) / no (why)
Setup needed: <steps, or none>
Checked: <command>: <result>
Not checked: <what and why>
Needs you: <device, look, decision, or nothing>
Changed: <areas>        Removed: <or nothing>
Undo: <how>
Published or sent: <or nothing>
```

## 7. Appendix B: plain meanings

- **Clean checkout:** a fresh copy of the project with no leftover files from your own work
- **Preview:** a running copy of the result that can be looked at before it is released

## 8. Appendix C: a worked example

An invented job: add a "copy link" button to a notes page. Dry run: filling this in showed that "how to undo" is easy to forget, so it has its own line.

```text
HANDOVER: copy link button        Date: 2026-12-25
Asked for: button on each note: done. Works on phones: not checked (no device).
Run or preview it: npm run dev, then open /notes/1        Tried it: yes, the link was copied
Setup needed: none
Checked: npm test: 42 passed
Not checked: Safari on iPhone
Needs you: tap the button on your phone
Changed: note page, its style        Removed: nothing
Undo: revert the one commit
Published or sent: nothing
```

## 9. References

- [Spec Format](/specs/spec-format/): how this spec is put together.
- RFC 2119 and RFC 8174: the meaning of MUST, SHOULD and MAY. https://www.rfc-editor.org/rfc/rfc2119

**Not covered yet:** service-level rollout (feature flags, staged release) and formal sign-off roles.

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 | 2026-12-25 | First draft. |
