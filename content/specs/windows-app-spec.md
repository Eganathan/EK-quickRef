---
title: "Windows App Spec"
description: "What a Windows desktop app must meet, and how to prove it: signing, scaling, input, install and data."
date: 2026-12-25
weight: 16
spec_version: "0.1"
spec_status: "draft"
tags: ["windows", "desktop", "distribution", "spec"]
categories: ["specs"]
---

A guide to what a **Windows desktop app** must meet before others install it, and how to prove each point: signing, display scaling, input, installing and where data goes. It leaves out drivers, services and games, and the Microsoft Store's listing rules.

**Status: draft.** Platform requirements come from the official pages in the references, checked on 25 December 2026; the other rules are good practice, not a standard. The spec has not yet been used on a real project, and none of its commands were run while writing it.

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 before you build.
3. Copy the skeleton (section 5) and fill it in.
4. Check the result against the rules (section 3) and the checklist (section 4), and hand it over as the [Handover Spec](/specs/handover-spec/) says.

**How to read this spec.**

- Every rule has an ID (`D-7`) so you can cite it in a review and tick it off. IDs never change.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Each rule says how to **prove** it. A command proves what it can; a screenshot needs someone to look; some things need a real device and a person.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Do the work described below to this spec. Take the recommended default in section 2 unless the job needs otherwise, saying why in one line. Fill in the skeleton in section 5. Then test the result against every rule and checklist item, show the proof for each, and list each rule you did not meet or could not prove, with the reason. Do not invent requirements or results: ask instead.

## 1. The principles

| # | Principle | What it means | Why it matters |
|---|---|---|---|
| DP1 | **Trusted before it runs** | The package is signed by a certificate the machine trusts | Windows warns about or refuses the rest |
| DP2 | **Every screen scale** | Text stays sharp when a window moves between monitors | Mixed scaling is common |
| DP3 | **Proof beats claims** | A rule is met when there is something to show: command output, a screenshot, a named device | "It works" without a check is a guess |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Packaging** | MSIX | An installer such as MSI, for needs MSIX cannot meet |
| **Processors** | x64, and Arm64 if your framework supports it | x64 only, said on the download page |
| **Minimum Windows** | A version still supported by Microsoft | Older for a named audience |

## 3. The rules

**Delivery**

- **D-1.** The package or installer MUST be signed with a certificate trusted on the user's machine; an MSIX package cannot be installed otherwise. *Prove:* the signature's properties, and an install on a machine that does not have your certificate.
- **D-2.** Install, upgrade and uninstall MUST work on a clean machine or virtual machine. *Prove:* what was installed, upgraded and left behind.
- **D-3.** A build or test not done on Windows MUST be said to be not done. *Prove:* the handover.

**Screen and input**

- **D-4.** A desktop app SHOULD be per-monitor DPI aware. *Prove:* move the window between displays with different scales.
- **D-5.** Touch targets SHOULD be at least 40 by 40 effective pixels where touch is used. *Prove:* measure the smallest.
- **D-6.** Every action MUST work from the keyboard and have a name Narrator can read. *Prove:* a pass with each.
- **D-7.** Light, dark and contrast themes MUST stay readable. *Prove:* a screenshot of each.

**Files**

- **D-8.** User data MUST go under the user's AppData or documents, not the program folder. *Prove:* where files appear after use.
- **D-9.** Paths with spaces, long paths and names differing only in case MUST be handled. *Prove:* a test with each.

## 4. Conformance checklist

A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Delivery: D-1 to D-3 are met, each with its proof shown
- [ ] C-02 Screen and input: D-4 to D-7 are met, each with its proof shown
- [ ] C-03 Files: D-8 to D-9 are met, each with its proof shown

## 5. The skeleton: your own project

```text
WINDOWS APP: <name>        Minimum Windows:        Processors:
Package:        Signed with:
Clean install / upgrade / uninstall: <results>
Scales checked:        Themes checked:
Not done on Windows:
```

## 7. Appendix B: plain meanings

- **DPI aware:** the app redraws itself for each screen's scale, not stretched as a picture
- **Effective pixel:** Windows' scale-independent size unit
- **Narrator:** the screen reader built into Windows

## 9. References

- MSIX signing. https://learn.microsoft.com/en-us/windows/msix/package/signing-package-overview
- High DPI desktop apps. https://learn.microsoft.com/en-us/windows/win32/hidpi/high-dpi-desktop-application-development-on-windows
- Touch interactions: target sizes. https://learn.microsoft.com/en-us/windows/apps/design/input/touch-interactions

**Not covered yet:** the Microsoft Store, automatic updates, services and drivers.

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 | 2026-12-25 | First draft. |
