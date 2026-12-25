---
title: "Android App Spec"
description: "What an Android app must meet, and how to prove it: release build, Google Play rules, screens and behaviour."
date: 2026-12-25
weight: 12
spec_version: "0.1"
spec_status: "draft"
tags: ["android", "google-play", "mobile", "spec"]
categories: ["specs"]
---

A guide to what an **Android app** must meet before release, and how to prove each point: the build, Google Play's technical rules, screens, input and behaviour. It leaves out store listing text, payments and policy areas such as health or finance apps. To run whole user journeys on an emulator, see [Android Testing](/skills/android-testing/).

**Status: draft.** Platform requirements come from the official pages in the references, checked on 25 December 2026; the other rules are good practice, not a standard. The spec has not yet been used on a real project, and none of its commands were run while writing it.

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 before you build.
3. Copy the skeleton (section 5) and fill it in.
4. Check the result against the rules (section 3) and the checklist (section 4), and hand it over as the [Handover Spec](/specs/handover-spec/) says.

**How to read this spec.**

- Every rule has an ID (`A-7`) so you can cite it in a review and tick it off. IDs never change.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Each rule says how to **prove** it. A command proves what it can; a screenshot needs someone to look; some things need a real device and a person.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Do the work described below to this spec. Take the recommended default in section 2 unless the job needs otherwise, saying why in one line. Fill in the skeleton in section 5. Then test the result against every rule and checklist item, show the proof for each, and list each rule you did not meet or could not prove, with the reason. Do not invent requirements or results: ask instead.

## 1. The principles

| # | Principle | What it means | Why it matters |
|---|---|---|---|
| AP1 | **Test what you ship** | The release build is the one that is tried | Code shrinking can break what a debug build does not |
| AP2 | **Real devices tell the truth** | Camera, notifications, background work and speed are tried on hardware | An emulator forgives |
| AP3 | **Proof beats claims** | A rule is met when there is something to show: command output, a screenshot, a named device | "It works" without a check is a guess |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Minimum Android version** | What your users have, checked in the store's device figures | Lower only for a named audience |
| **Screens** | Phone portrait first, then landscape and large screens | Tablet first for a tablet product |
| **Release format** | Android App Bundle | An APK for direct distribution |

## 3. The rules

**Build**

- **A-1.** The release build MUST succeed. *Prove:* `./gradlew bundleRelease` or `assembleRelease` and its output.
- **A-2.** Unit tests MUST pass. *Prove:* `./gradlew testDebugUnitTest`, or the project's own task.
- **A-3.** The release build, with code shrinking on, MUST be run on a device or emulator before release. *Prove:* the device and what was tried.
- **A-4.** Signing keys and secrets MUST NOT be in the repository. *Prove:* search the tracked files.

**Google Play rules**

- **A-5.** New apps and updates MUST target Android 16 (API level 36) or higher (from 31 August 2026; Wear OS, Auto, TV and XR differ). *Prove:* `targetSdk` in the build file.
- **A-6.** A new app MUST be published as an Android App Bundle. *Prove:* the bundle file.
- **A-7.** An app targeting Android 15 or higher MUST support 16 KB memory pages on 64-bit devices. *Prove:* `zipalign -c -P 16 -v 4 app.apk`, or the APK Analyzer.
- **A-8.** The app MUST ask only for permissions it uses, when it needs them, and keep working when one is refused. *Prove:* the manifest, and a run with each refused.

**Screens and input**

- **A-9.** Content MUST NOT be hidden behind system bars or screen cutouts when drawn edge to edge. *Prove:* screenshots with gesture and three-button navigation.
- **A-10.** Touch targets MUST be at least 48 by 48 dp. *Prove:* layout inspector or an accessibility scan.
- **A-11.** Controls without text MUST have a label a screen reader can speak. *Prove:* a pass with TalkBack.
- **A-12.** Rotation, the largest font size and dark theme MUST keep content usable. *Prove:* a screenshot of each.

**Behaviour**

- **A-13.** The main thread MUST NOT block; input unanswered for 5 seconds raises an Application Not Responding error. *Prove:* no network or disk work on the main thread.
- **A-14.** What the user typed MUST survive rotation and the app being closed by the system. *Prove:* turn on "Don't keep activities" and return.
- **A-15.** Anything not tried on a real device MUST be listed as such. *Prove:* the list in the handover.

## 4. Conformance checklist

A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Build: A-1 to A-4 are met, each with its proof shown
- [ ] C-02 Google Play rules: A-5 to A-8 are met, each with its proof shown
- [ ] C-03 Screens and input: A-9 to A-12 are met, each with its proof shown
- [ ] C-04 Behaviour: A-13 to A-15 are met, each with its proof shown

## 5. The skeleton: your own project

```text
ANDROID APP: <name>        minSdk:        targetSdk:
Build: <task>        Tests: <task>
Release build tried on: <device or emulator>
Screens checked: <size, navigation, font, theme>
Permissions: <each, and what happens when refused>
Needs a real device:
```

## 7. Appendix B: plain meanings

- **dp:** density-independent pixel, a size that looks alike on different screens
- **Code shrinking:** removing and renaming unused code in a release build (R8)
- **Edge to edge:** the app draws under the status and navigation bars

## 9. References

- Target API level rules. https://developer.android.com/google/play/requirements/target-sdk
- 16 KB page sizes. https://developer.android.com/guide/practices/page-sizes
- Android App Bundle. https://developer.android.com/guide/app-bundle
- Android 15 behaviour changes (edge to edge). https://developer.android.com/about/versions/15/behavior-changes-15
- Accessibility and touch targets. https://developer.android.com/guide/topics/ui/accessibility/apps
- Not responding errors. https://developer.android.com/topic/performance/vitals/anr

**Not covered yet:** Wear OS, TV and Auto, in-app payments, and store listing rules.

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 | 2026-12-25 | First draft. |
