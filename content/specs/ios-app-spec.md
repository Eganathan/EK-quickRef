---
title: "iOS App Spec"
description: "What an iPhone or iPad app must meet, and how to prove it: build tools, App Review basics, privacy and screens."
date: 2026-12-25
weight: 14
spec_version: "0.1"
spec_status: "draft"
tags: ["ios", "app-store", "mobile", "spec"]
categories: ["specs"]
---

A guide to what an **iOS or iPadOS app** must meet before release, and how to prove each point: the build tools Apple requires, the App Review rules that most often matter, privacy, screens and behaviour. It leaves out in-app purchase rules, kids and health categories, watchOS and tvOS. Read the App Review Guidelines themselves before a first release.

**Status: draft.** Platform requirements come from the official pages in the references, checked on 25 December 2026; the other rules are good practice, not a standard. The spec has not yet been used on a real project, and none of its commands were run while writing it.

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 before you build.
3. Copy the skeleton (section 5) and fill it in.
4. Check the result against the rules (section 3) and the checklist (section 4), and hand it over as the [Handover Spec](/specs/handover-spec/) says.

**How to read this spec.**

- Every rule has an ID (`I-7`) so you can cite it in a review and tick it off. IDs never change.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Each rule says how to **prove** it. A command proves what it can; a screenshot needs someone to look; some things need a real device and a person.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Do the work described below to this spec. Take the recommended default in section 2 unless the job needs otherwise, saying why in one line. Fill in the skeleton in section 5. Then test the result against every rule and checklist item, show the proof for each, and list each rule you did not meet or could not prove, with the reason. Do not invent requirements or results: ask instead.

## 1. The principles

| # | Principle | What it means | Why it matters |
|---|---|---|---|
| IP1 | **The device is the test** | The simulator shows layout; hardware shows behaviour | Camera, notifications and speed differ |
| IP2 | **Review is a reader** | A reviewer must be able to reach every feature | What they cannot open is rejected |
| IP3 | **Proof beats claims** | A rule is met when there is something to show: command output, a screenshot, a named device | "It works" without a check is a guess |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Minimum iOS version** | The last two major versions, checked against your users | Older for a named audience |
| **Devices** | iPhone, smallest and largest current sizes | iPad as well, if you ship for it |
| **Delivery to testers** | TestFlight | Ad hoc builds for a few known devices |

## 3. The rules

**Build and submit**

- **I-1.** Uploads to App Store Connect MUST be built with Xcode 26 or later and an iOS 26 SDK or later (since 28 April 2026). *Prove:* the Xcode version used.
- **I-2.** A release MUST be built for a device, not only the simulator; signing is set up by the account owner. *Prove:* an archive, or a note that signing is missing.
- **I-3.** A submission MUST be final, with no placeholder content, and tested on a device for bugs and stability. *Prove:* the device and what was tried.
- **I-4.** An app with a login MUST give App Review a demo account or demo mode. *Prove:* the review notes.

**Accounts and privacy**

- **I-5.** An app that lets people create an account MUST let them start deleting it inside the app. *Prove:* the screen.
- **I-6.** The app MUST declare collected data and required-reason APIs in a privacy manifest, including for third-party SDKs that need one. *Prove:* the privacy manifest file.
- **I-7.** Each permission MUST have a purpose string that says why, and the app MUST work when it is refused. *Prove:* the Info.plist entries and a run with each refused.

**Screens and input**

- **I-8.** Buttons MUST have a hit region of at least 44 by 44 points. *Prove:* the accessibility inspector.
- **I-9.** Content MUST respect safe areas on every supported size. *Prove:* screenshots on the smallest and largest.
- **I-10.** Larger text, dark appearance and VoiceOver MUST keep the app usable. *Prove:* a screenshot of each and a VoiceOver pass.

**Honesty**

- **I-11.** Anything checked only in the simulator MUST be said to be so. *Prove:* the handover.

## 4. Conformance checklist

A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Build and submit: I-1 to I-4 are met, each with its proof shown
- [ ] C-02 Accounts and privacy: I-5 to I-7 are met, each with its proof shown
- [ ] C-03 Screens and input: I-8 to I-10 are met, each with its proof shown
- [ ] C-04 Honesty: I-11 is met, with its proof shown

## 5. The skeleton: your own project

```text
IOS APP: <name>        Minimum iOS:        Xcode:
Build: <scheme and destination>        Tests:
Tried on: <device, or simulator only>
Account: demo login / deletion screen / none
Privacy manifest: <file>        Permissions: <each and why>
Needs a real device:
```

## 7. Appendix B: plain meanings

- **Point:** Apple's size unit, independent of screen density
- **TestFlight:** Apple's service for sending test builds to testers
- **Scheme:** the Xcode setting that says what to build and run

## 9. References

- SDK minimum requirements. https://developer.apple.com/news/upcoming-requirements/
- App Review Guidelines: 2.1 and 5.1.1(v). https://developer.apple.com/app-store/review/guidelines/
- Account deletion. https://developer.apple.com/support/offering-account-deletion-in-your-app
- Privacy manifest files. https://developer.apple.com/documentation/bundleresources/privacy-manifest-files
- Buttons: hit region. https://developer.apple.com/design/human-interface-guidelines/buttons

**Not covered yet:** purchases and subscriptions, widgets, extensions, and universal links.

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 | 2026-12-25 | First draft. |
