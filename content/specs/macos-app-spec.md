---
title: "macOS App Spec"
description: "What a Mac app must meet, and how to prove it: signing, notarization, Mac behaviour and a clean install."
date: 2026-12-25
weight: 15
spec_version: "0.1"
spec_status: "draft"
tags: ["macos", "desktop", "distribution", "spec"]
categories: ["specs"]
---

A guide to what a **Mac app** must meet before others install it, and how to prove each point: signing and notarization, the sandbox, Mac behaviour and installation. It leaves out kernel extensions, drivers and command-line tools (see the [Command Line Tool Spec](/specs/command-line-tool-spec/)).

**Status: draft.** Platform requirements come from the official pages in the references, checked on 25 December 2026; the other rules are good practice, not a standard. The spec has not yet been used on a real project, and none of its commands were run while writing it.

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 before you build.
3. Copy the skeleton (section 5) and fill it in.
4. Check the result against the rules (section 3) and the checklist (section 4), and hand it over as the [Handover Spec](/specs/handover-spec/) says.

**How to read this spec.**

- Every rule has an ID (`O-7`) so you can cite it in a review and tick it off. IDs never change.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Each rule says how to **prove** it. A command proves what it can; a screenshot needs someone to look; some things need a real device and a person.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Do the work described below to this spec. Take the recommended default in section 2 unless the job needs otherwise, saying why in one line. Fill in the skeleton in section 5. Then test the result against every rule and checklist item, show the proof for each, and list each rule you did not meet or could not prove, with the reason. Do not invent requirements or results: ask instead.

## 1. The principles

| # | Principle | What it means | Why it matters |
|---|---|---|---|
| OP1 | **It opens on a stranger's Mac** | Your own machine trusts what you built; others do not | Gatekeeper stops unsigned downloads |
| OP2 | **Behave like a Mac app** | Menus, shortcuts and windows do what people expect | Habits are the interface |
| OP3 | **Proof beats claims** | A rule is met when there is something to show: command output, a screenshot, a named device | "It works" without a check is a guess |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Distribution** | Direct download, signed with Developer ID and notarized | The Mac App Store, with the sandbox |
| **Processors** | Apple silicon and Intel (universal) | Apple silicon only, said on the download page |
| **Minimum macOS** | The last two or three major versions | Older for a named audience |

## 3. The rules

**Signing and delivery**

- **O-1.** Software distributed outside the Mac App Store MUST be signed with a Developer ID, use the hardened runtime and be notarized. *Prove:* `spctl --assess --verbose` on the built app, and the notary result.
- **O-2.** An app for the Mac App Store MUST enable the App Sandbox. *Prove:* its entitlements file.
- **O-3.** The downloaded file SHOULD be opened on a clean Mac or user account before release. *Prove:* what appeared on first open.
- **O-4.** The processors supported MUST match what the download says. *Prove:* `lipo -archs` on the program file.

**Mac behaviour**

- **O-5.** Standard menus and shortcuts, including Quit, Close and Settings, MUST work. *Prove:* try each.
- **O-6.** Windows SHOULD resize and remember their size, and be readable in light and dark. *Prove:* screenshots.
- **O-7.** The app MUST be usable with the keyboard and with VoiceOver. *Prove:* a pass with each.

**Files and permissions**

- **O-8.** The app MUST store its data in the user's Library folders, not inside the app bundle. *Prove:* where files appear after use.
- **O-9.** The app MUST ask only for the access it needs, say why, and work when refused. *Prove:* a run with each permission refused.

## 4. Conformance checklist

A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Signing and delivery: O-1 to O-4 are met, each with its proof shown
- [ ] C-02 Mac behaviour: O-5 to O-7 are met, each with its proof shown
- [ ] C-03 Files and permissions: O-8 to O-9 are met, each with its proof shown

## 5. The skeleton: your own project

```text
MAC APP: <name>        Minimum macOS:        Processors:
Distribution: Developer ID / App Store
Signing and notarization: <result, or not done and why>
Opened on a clean account: yes / no
Data stored at:        Permissions asked:
```

## 7. Appendix B: plain meanings

- **Notarization:** Apple's automated scan of signed software, giving a ticket Gatekeeper checks
- **Gatekeeper:** the part of macOS that decides whether a downloaded app may open
- **Hardened runtime:** extra protections an app opts into when signed

## 9. References

- Notarizing macOS software. https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution
- App Sandbox. https://developer.apple.com/documentation/security/app-sandbox
- Human Interface Guidelines. https://developer.apple.com/design/human-interface-guidelines/designing-for-macos

**Not covered yet:** automatic updates, installer packages and Mac App Store review rules beyond the sandbox.

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 | 2026-12-25 | First draft. |
