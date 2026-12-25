---
title: "Compose Multiplatform App Spec"
description: "What a shared-code Kotlin app must meet across its targets, and how to prove each one was checked."
date: 2026-12-25
weight: 13
spec_version: "0.1"
spec_status: "draft"
tags: ["kotlin", "compose-multiplatform", "mobile", "desktop", "spec"]
categories: ["specs"]
---

A guide to what a **Compose Multiplatform app** (one Kotlin codebase with a shared interface, built for several platforms) must meet, and how to prove it. It covers the shared code and what each change to it must be checked on. Each target's own rules are in the [Android](/specs/android-app-spec/), [iOS](/specs/ios-app-spec/), [macOS](/specs/macos-app-spec/), [Windows](/specs/windows-app-spec/) and [Web](/specs/web-app-spec/) specs. To build one, see [Compose Multiplatform](/skills/compose-multiplatform/).

**Status: draft.** Platform requirements come from the official pages in the references, checked on 25 December 2026; the other rules are good practice, not a standard. The spec has not yet been used on a real project, and none of its commands were run while writing it.

**How to use it.**

1. Read the principles (section 1).
2. Make the decisions in section 2 before you build.
3. Copy the skeleton (section 5) and fill it in.
4. Check the result against the rules (section 3) and the checklist (section 4), and hand it over as the [Handover Spec](/specs/handover-spec/) says.

**How to read this spec.**

- Every rule has an ID (`M-7`) so you can cite it in a review and tick it off. IDs never change.
- **MUST** means required. **SHOULD** means expected unless you write down why not. **MAY** means optional.
- Each rule says how to **prove** it. A command proves what it can; a screenshot needs someone to look; some things need a real device and a person.

**Using it with an AI agent.** Give the agent this page as Markdown (the **Markdown** button under the title) and this instruction:

> Do the work described below to this spec. Take the recommended default in section 2 unless the job needs otherwise, saying why in one line. Fill in the skeleton in section 5. Then test the result against every rule and checklist item, show the proof for each, and list each rule you did not meet or could not prove, with the reason. Do not invent requirements or results: ask instead.

## 1. The principles

| # | Principle | What it means | Why it matters |
|---|---|---|---|
| MP1 | **Every target is a product** | A change to shared code is a change to each app | A desktop build proves nothing about iOS |
| MP2 | **Shared by default, native where it matters** | Platform code is small and behind an interface | Two copies drift |
| MP3 | **Proof beats claims** | A rule is met when there is something to show: command output, a screenshot, a named device | "It works" without a check is a guess |

## 2. Decisions to make

| Decision | Recommended default | Other options, and when |
|---|---|---|
| **Targets shipped** | Written down in the README | Fewer: remove the targets you do not test |
| **First check after a change** | The desktop target, as the quickest to compile and test | Android, if there is no desktop target |
| **Web target** | Leave out unless needed | Kotlin/Wasm, knowing it is in Beta |

## 3. The rules

**Targets**

- **M-1.** Every target the project ships MUST compile after a change to shared code. *Prove:* each target's compile or build task, listed by name.
- **M-2.** Shared tests MUST pass on at least one target, and platform code MUST be tested on its own platform. *Prove:* `./gradlew desktopTest` or the project's task; list the tasks with `./gradlew tasks`.
- **M-3.** A target that was not built MUST be named as not built. *Prove:* the handover's "Not checked" line.

**Shared code**

- **M-4.** Common code MUST NOT use platform APIs; use `expect`/`actual` or an interface. *Prove:* every target compiles.
- **M-5.** A new dependency MUST support every shipped target. *Prove:* its published list of targets.
- **M-6.** Text, images and fonts SHOULD come from Compose resources. *Prove:* no platform resource is read from common code.

**Interface**

- **M-7.** Screens MUST work as a phone and, if shipped, as a resizable desktop window. *Prove:* a screenshot of each form.
- **M-8.** Desktop MUST work with keyboard and pointer, and phones MUST respect safe areas and back navigation. *Prove:* a pass on each.

**Stability**

- **M-9.** A feature that is not Stable on a target (Kotlin/Wasm web is Beta) MUST be named as such in the handover. *Prove:* the note.

## 4. Conformance checklist

A box left unticked is a gap, not necessarily a failure: write down why.

- [ ] C-01 Targets: M-1 to M-3 are met, each with its proof shown
- [ ] C-02 Shared code: M-4 to M-6 are met, each with its proof shown
- [ ] C-03 Interface: M-7 to M-8 are met, each with its proof shown
- [ ] C-04 Stability: M-9 is met, with its proof shown

## 5. The skeleton: your own project

```text
COMPOSE APP: <name>        Targets shipped:
Per target: <target>: <task>: passed / not built (why)
Shared tests: <task>
Screens checked: <phone / desktop window>
Platform code touched:
```

## 7. Appendix B: plain meanings

- **Target:** a platform the code is built for, such as Android or iOS
- **expect/actual:** Kotlin's way of declaring something in shared code and writing it per platform
- **Safe area:** the part of a phone screen not covered by cutouts or system gestures

## 9. References

- Supported platforms and their stability. https://kotlinlang.org/docs/multiplatform/supported-platforms.html
- Compose Multiplatform documentation. https://kotlinlang.org/docs/multiplatform/compose-multiplatform.html

**Not covered yet:** watchOS, tvOS and server targets, and publishing each app to its store.

## Changes

| Version | Date | What changed |
|---|---|---|
| 0.1 | 2026-12-25 | First draft. |
